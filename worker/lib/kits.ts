import {
  computeKitDeltaE,
  DEDUP_MATCHING_PRESET_THRESHOLD,
  DEDUP_OKLAB_DELTA_E_THRESHOLD,
  validateTasteKit,
  type TasteKitV1,
} from '../../src/core/schema';
import type { AuthenticatedUser, WorkerEnv } from '../types';
import { resolveSessionUser } from './auth';
import {
  buildClearSessionCookie,
  isTrademarkBlocked,
  isValidSlug,
  jsonResponse,
  MIN_ACCOUNT_AGE_SECONDS,
  verifyCsrf,
} from './security';

const MAX_LIFETIME_SLUGS = 25;
const MAX_ACTIVE_KITS = 20;
const MAX_PUBLISHES_PER_DAY = 3;
const MAX_EDITS_PER_DAY = 10;
const MAX_REPORTS_PER_DAY = 5;
const QUARANTINE_REPORT_THRESHOLD = 3;
const DAY_SECONDS = 24 * 60 * 60;

const VALID_REPORT_REASONS = new Set([
  'impersonation',
  'spam',
  'broken_contrast',
  'inappropriate',
]);

interface KitRow {
  slug: string;
  author_github_id: number | null;
  author_handle: string;
  tier: 'official' | 'curated' | 'community';
  status: 'published' | 'quarantined' | 'unpublished';
  version: number;
  name: string;
  summary: string;
  license: 'CC0-1.0';
  forked_from: string | null;
  payload_json: string;
  created_at: number;
  updated_at: number;
}

export interface ApiKitRecord {
  kit: TasteKitV1;
  tier: 'official' | 'curated' | 'community';
  status: 'published' | 'quarantined' | 'unpublished';
  version: number;
  createdAt: number;
  updatedAt: number;
}

function nowSeconds(env: WorkerEnv): number {
  return env.nowEpoch ? env.nowEpoch() : Math.floor(Date.now() / 1000);
}

function isSubmissionsPaused(env: WorkerEnv): boolean {
  return String(env.SUBMISSIONS_PAUSED || '').toLowerCase() === 'true';
}

function rowToApiRecord(row: KitRow): ApiKitRecord {
  const parsed = JSON.parse(row.payload_json) as TasteKitV1;
  const displayAuthor =
    row.author_github_id === null && row.tier === 'community'
      ? 'Former contributor'
      : row.author_handle;
  return {
    kit: {
      ...parsed,
      author: displayAuthor,
    },
    tier: row.tier,
    status: row.status,
    version: row.version,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function verifyTurnstileToken(
  token: unknown,
  env: WorkerEnv
): Promise<{ ok: boolean; error?: string }> {
  if (!env.TURNSTILE_SECRET_KEY) return { ok: true };
  if (typeof token !== 'string' || token.trim().length < 4) {
    return { ok: false, error: 'Missing Cloudflare Turnstile verification token' };
  }

  const fetchImpl = env.fetchFn ?? fetch;
  const res = await fetchImpl('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      secret: env.TURNSTILE_SECRET_KEY,
      response: token.trim(),
    }),
  });

  if (!res.ok) {
    return { ok: false, error: 'Turnstile verification request failed' };
  }
  const data = (await res.json()) as { success?: boolean };
  if (!data.success) {
    return { ok: false, error: 'Turnstile verification failed' };
  }
  return { ok: true };
}

export async function enforceWriteGuards(
  request: Request,
  env: WorkerEnv
): Promise<{ ok: true; user: AuthenticatedUser } | { ok: false; response: Response }> {
  // 1. Kill-switch
  if (isSubmissionsPaused(env)) {
    return {
      ok: false,
      response: jsonResponse(
        {
          error: 'Web submissions are temporarily paused. Use GitHub PR submission in registry/kits/.',
        },
        503,
        { 'Cache-Control': 'no-store' }
      ),
    };
  }

  // 2. CSRF checks
  const csrf = verifyCsrf(request, env.SITE_ORIGIN, true);
  if (!csrf.ok) {
    return {
      ok: false,
      response: jsonResponse({ error: csrf.error }, 403, { 'Cache-Control': 'no-store' }),
    };
  }

  // 3. Valid session + ban tombstone check
  const session = await resolveSessionUser(request, env);
  if (session.status === 'banned') {
    return {
      ok: false,
      response: jsonResponse({ error: 'Account is suspended from formue submissions' }, 403, {
        'Set-Cookie': buildClearSessionCookie(),
        'Cache-Control': 'no-store',
      }),
    };
  }
  if (session.status !== 'ok') {
    return {
      ok: false,
      response: jsonResponse({ error: 'Authentication required' }, 401, {
        'Cache-Control': 'no-store',
      }),
    };
  }

  // 4. Strict >= 30-day GitHub account age gate (never bypassed by repo count)
  const now = nowSeconds(env);
  if (now - session.user.ghCreatedAt < MIN_ACCOUNT_AGE_SECONDS) {
    return {
      ok: false,
      response: jsonResponse(
        {
          error:
            'GitHub accounts must be at least 30 days old for instant web publishing. Newer accounts can still contribute via human-reviewed GitHub PR.',
        },
        403,
        { 'Cache-Control': 'no-store' }
      ),
    };
  }

  return { ok: true, user: session.user };
}

async function countRecentActions(
  env: WorkerEnv,
  githubId: number,
  action: 'publish' | 'edit' | 'report',
  now: number
): Promise<number> {
  const row = await env.DB.prepare(
    `SELECT COUNT(*) AS count FROM rate_events
     WHERE github_id = ? AND action = ? AND created_at >= ?`
  )
    .bind(githubId, action, now - DAY_SECONDS)
    .first<{ count: number }>();
  return Number(row?.count ?? 0);
}

/**
 * Indexed pigeonhole SQL pre-filter: if >= 4 of 6 presets match, at least one of
 * (sidebar, card, table_preset) MUST match. Runs exact OKLab ΔE only on matched rows.
 */
async function checkD1NearDuplicates(
  env: WorkerEnv,
  candidate: TasteKitV1,
  excludeSlug?: string
): Promise<{ ok: boolean; error?: string }> {
  const cfg = candidate.config;
  const rows = await env.DB.prepare(
    `SELECT slug, payload_json FROM kits
     WHERE status = 'published'
       AND (sidebar = ? OR card = ? OR table_preset = ?)
       AND (
         (CASE WHEN sidebar = ? THEN 1 ELSE 0 END) +
         (CASE WHEN card = ? THEN 1 ELSE 0 END) +
         (CASE WHEN table_preset = ? THEN 1 ELSE 0 END) +
         (CASE WHEN control = ? THEN 1 ELSE 0 END) +
         (CASE WHEN density = ? THEN 1 ELSE 0 END) +
         (CASE WHEN font_pairing = ? THEN 1 ELSE 0 END)
       ) >= ?`
  )
    .bind(
      cfg.sidebar,
      cfg.card,
      cfg.table,
      cfg.sidebar,
      cfg.card,
      cfg.table,
      cfg.control,
      cfg.density,
      cfg.fontPairing,
      DEDUP_MATCHING_PRESET_THRESHOLD
    )
    .all<{ slug: string; payload_json: string }>();

  for (const row of rows.results) {
    if (excludeSlug && row.slug === excludeSlug) continue;
    const other = JSON.parse(row.payload_json) as TasteKitV1;
    const delta = computeKitDeltaE(candidate.config, other.config);
    if (delta.isNearDuplicate) {
      return {
        ok: false,
        error: `Near-duplicate of existing kit "${row.slug}" (${delta.matchingPresets}/6 presets match; OKLab ΔE light=${delta.lightMeanDeltaE.toFixed(4)}, dark=${delta.darkMeanDeltaE.toFixed(4)} < ${DEDUP_OKLAB_DELTA_E_THRESHOLD})`,
      };
    }
  }

  return { ok: true };
}

export async function handleListKits(request: Request, env: WorkerEnv): Promise<Response> {
  const url = new URL(request.url);
  const tierFilter = url.searchParams.get('tier');
  const query =
    tierFilter === 'community' || tierFilter === 'official' || tierFilter === 'curated'
      ? env.DB.prepare(
          `SELECT * FROM kits WHERE status = 'published' AND tier = ? ORDER BY created_at DESC`
        ).bind(tierFilter)
      : env.DB.prepare(`SELECT * FROM kits WHERE status = 'published' ORDER BY created_at DESC`);

  const rows = await query.all<KitRow>();
  const items = rows.results.map(rowToApiRecord);

  return jsonResponse({ items }, 200, {
    'Cache-Control': 'public, max-age=60, s-maxage=60, stale-while-revalidate=300',
  });
}

export async function handleGetKit(slug: string, env: WorkerEnv): Promise<Response> {
  // Pre-D1 slug regex guard: rejects invalid probes before hitting D1
  if (!isValidSlug(slug)) {
    return jsonResponse({ error: 'Invalid kit slug' }, 400, {
      'Cache-Control': 'public, s-maxage=60',
    });
  }

  const row = await env.DB.prepare(`SELECT * FROM kits WHERE slug = ?`).bind(slug).first<KitRow>();
  if (!row || row.status === 'quarantined') {
    return jsonResponse({ error: 'Kit not found' }, 404, {
      'Cache-Control': 'public, s-maxage=60',
    });
  }

  if (row.status === 'unpublished') {
    return jsonResponse({ error: 'Kit was unpublished by its contributor' }, 410, {
      'Cache-Control': 'public, s-maxage=60',
    });
  }

  return jsonResponse(rowToApiRecord(row), 200, {
    'Cache-Control': 'public, max-age=60, s-maxage=60, stale-while-revalidate=300',
  });
}

export async function handleListMyKits(request: Request, env: WorkerEnv): Promise<Response> {
  const session = await resolveSessionUser(request, env);
  if (session.status === 'banned') {
    return jsonResponse({ error: 'Account suspended' }, 403, {
      'Set-Cookie': buildClearSessionCookie(),
      'Cache-Control': 'no-store',
    });
  }
  if (session.status !== 'ok') {
    return jsonResponse({ error: 'Authentication required' }, 401, {
      'Cache-Control': 'no-store',
    });
  }

  const rows = await env.DB.prepare(
    `SELECT * FROM kits WHERE author_github_id = ? ORDER BY updated_at DESC`
  )
    .bind(session.user.githubId)
    .all<KitRow>();

  return jsonResponse({ items: rows.results.map(rowToApiRecord) }, 200, {
    'Cache-Control': 'no-store',
  });
}

export async function handleSubmitKit(request: Request, env: WorkerEnv): Promise<Response> {
  const guard = await enforceWriteGuards(request, env);
  if (!guard.ok) return guard.response;
  const { user } = guard;

  let body: { kit?: unknown; turnstileToken?: unknown };
  try {
    body = (await request.json()) as { kit?: unknown; turnstileToken?: unknown };
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body' }, 400, {
      'Cache-Control': 'no-store',
    });
  }

  const turnstile = await verifyTurnstileToken(body.turnstileToken, env);
  if (!turnstile.ok) {
    return jsonResponse({ error: turnstile.error }, 403, { 'Cache-Control': 'no-store' });
  }

  if (!body.kit || typeof body.kit !== 'object' || Array.isArray(body.kit)) {
    return jsonResponse({ error: 'Missing kit object' }, 400, { 'Cache-Control': 'no-store' });
  }

  // Force authoritative handle from verified GitHub session
  const candidateInput = { ...(body.kit as Record<string, unknown>), author: user.handle };
  const validation = validateTasteKit(candidateInput);
  if (!validation.ok || !validation.value) {
    return jsonResponse({ error: 'Kit validation failed', details: validation.errors }, 422, {
      'Cache-Control': 'no-store',
    });
  }

  const kit = validation.value;
  if (isTrademarkBlocked(kit.slug, kit.name)) {
    return jsonResponse(
      { error: 'Kit slug or name uses a reserved or trademarked term' },
      422,
      { 'Cache-Control': 'no-store' }
    );
  }

  const now = nowSeconds(env);

  // Enforce quotas & 24h publish rate limit
  const [recentPublishes, lifetimeRow, activeRow, existingSlug] = await Promise.all([
    countRecentActions(env, user.githubId, 'publish', now),
    env.DB.prepare(`SELECT COUNT(*) AS count FROM kits WHERE author_github_id = ?`)
      .bind(user.githubId)
      .first<{ count: number }>(),
    env.DB.prepare(
      `SELECT COUNT(*) AS count FROM kits WHERE author_github_id = ? AND status = 'published'`
    )
      .bind(user.githubId)
      .first<{ count: number }>(),
    env.DB.prepare(`SELECT slug FROM kits WHERE slug = ?`).bind(kit.slug).first(),
  ]);

  if (existingSlug) {
    return jsonResponse({ error: `Slug "${kit.slug}" is already reserved` }, 409, {
      'Cache-Control': 'no-store',
    });
  }
  if (recentPublishes >= MAX_PUBLISHES_PER_DAY) {
    return jsonResponse({ error: 'Daily publish limit reached (max 3 per 24h)' }, 429, {
      'Cache-Control': 'no-store',
    });
  }
  if (Number(lifetimeRow?.count ?? 0) >= MAX_LIFETIME_SLUGS) {
    return jsonResponse({ error: 'Lifetime created-slug quota reached (max 25)' }, 429, {
      'Cache-Control': 'no-store',
    });
  }
  if (Number(activeRow?.count ?? 0) >= MAX_ACTIVE_KITS) {
    return jsonResponse({ error: 'Active published kit quota reached (max 20)' }, 429, {
      'Cache-Control': 'no-store',
    });
  }

  const dedup = await checkD1NearDuplicates(env, kit);
  if (!dedup.ok) {
    return jsonResponse({ error: dedup.error }, 409, { 'Cache-Control': 'no-store' });
  }

  const cfg = kit.config;
  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO kits (
        slug, author_github_id, author_handle, tier, status, version, name, summary, license, forked_from,
        sidebar, card, table_preset, control, density, font_pairing, payload_json, created_at, updated_at
      ) VALUES (?, ?, ?, 'community', 'published', 1, ?, ?, 'CC0-1.0', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind(
      kit.slug,
      user.githubId,
      user.handle,
      kit.name,
      kit.summary,
      kit.forkedFrom ?? null,
      cfg.sidebar,
      cfg.card,
      cfg.table,
      cfg.control,
      cfg.density,
      cfg.fontPairing,
      JSON.stringify(kit),
      now,
      now
    ),
    env.DB.prepare(
      `INSERT INTO rate_events (github_id, action, created_at) VALUES (?, 'publish', ?)`
    ).bind(user.githubId, now),
  ]);

  return jsonResponse(
    {
      kit,
      tier: 'community',
      status: 'published',
      version: 1,
      createdAt: now,
      updatedAt: now,
    },
    201,
    { 'Cache-Control': 'no-store' }
  );
}

export async function handlePatchKit(
  slug: string,
  request: Request,
  env: WorkerEnv
): Promise<Response> {
  if (!isValidSlug(slug)) {
    return jsonResponse({ error: 'Invalid kit slug' }, 400, { 'Cache-Control': 'no-store' });
  }

  const guard = await enforceWriteGuards(request, env);
  if (!guard.ok) return guard.response;
  const { user } = guard;

  const existing = await env.DB.prepare(`SELECT * FROM kits WHERE slug = ?`)
    .bind(slug)
    .first<KitRow>();
  if (!existing) {
    return jsonResponse({ error: 'Kit not found' }, 404, { 'Cache-Control': 'no-store' });
  }
  if (existing.author_github_id !== user.githubId) {
    return jsonResponse({ error: 'Only the kit author can edit this kit' }, 403, {
      'Cache-Control': 'no-store',
    });
  }
  if (existing.tier !== 'community') {
    return jsonResponse({ error: 'Curated and official kits cannot be edited via web API' }, 403, {
      'Cache-Control': 'no-store',
    });
  }
  if (existing.status === 'quarantined') {
    return jsonResponse(
      { error: 'Quarantined kits are locked pending moderation review' },
      403,
      { 'Cache-Control': 'no-store' }
    );
  }
  if (existing.status !== 'published') {
    return jsonResponse({ error: 'Unpublished kits cannot be edited' }, 410, {
      'Cache-Control': 'no-store',
    });
  }

  let body: { name?: unknown; summary?: unknown; config?: unknown; turnstileToken?: unknown };
  try {
    body = (await request.json()) as {
      name?: unknown;
      summary?: unknown;
      config?: unknown;
      turnstileToken?: unknown;
    };
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body' }, 400, {
      'Cache-Control': 'no-store',
    });
  }

  const turnstile = await verifyTurnstileToken(body.turnstileToken, env);
  if (!turnstile.ok) {
    return jsonResponse({ error: turnstile.error }, 403, { 'Cache-Control': 'no-store' });
  }

  const now = nowSeconds(env);
  const recentEdits = await countRecentActions(env, user.githubId, 'edit', now);
  if (recentEdits >= MAX_EDITS_PER_DAY) {
    return jsonResponse({ error: 'Daily edit limit reached (max 10 per 24h)' }, 429, {
      'Cache-Control': 'no-store',
    });
  }

  const prevKit = JSON.parse(existing.payload_json) as TasteKitV1;
  // Immutable fields: slug, license, forkedFrom, tier
  const merged = {
    schema: prevKit.schema,
    slug: existing.slug,
    name: body.name ?? prevKit.name,
    summary: body.summary ?? prevKit.summary,
    author: user.handle,
    license: 'CC0-1.0',
    forkedFrom: existing.forked_from,
    config: body.config ?? prevKit.config,
  };

  const validation = validateTasteKit(merged);
  if (!validation.ok || !validation.value) {
    return jsonResponse({ error: 'Kit validation failed', details: validation.errors }, 422, {
      'Cache-Control': 'no-store',
    });
  }

  const updatedKit = validation.value;
  if (isTrademarkBlocked(updatedKit.slug, updatedKit.name)) {
    return jsonResponse({ error: 'Kit name uses a reserved or trademarked term' }, 422, {
      'Cache-Control': 'no-store',
    });
  }

  const dedup = await checkD1NearDuplicates(env, updatedKit, existing.slug);
  if (!dedup.ok) {
    return jsonResponse({ error: dedup.error }, 409, { 'Cache-Control': 'no-store' });
  }

  const nextVersion = existing.version + 1;
  const cfg = updatedKit.config;
  await env.DB.batch([
    env.DB.prepare(
      `UPDATE kits SET
        author_handle = ?, version = ?, name = ?, summary = ?,
        sidebar = ?, card = ?, table_preset = ?, control = ?, density = ?, font_pairing = ?,
        payload_json = ?, updated_at = ?
       WHERE slug = ?`
    ).bind(
      user.handle,
      nextVersion,
      updatedKit.name,
      updatedKit.summary,
      cfg.sidebar,
      cfg.card,
      cfg.table,
      cfg.control,
      cfg.density,
      cfg.fontPairing,
      JSON.stringify(updatedKit),
      now,
      existing.slug
    ),
    env.DB.prepare(
      `INSERT INTO rate_events (github_id, action, created_at) VALUES (?, 'edit', ?)`
    ).bind(user.githubId, now),
  ]);

  return jsonResponse(
    {
      kit: updatedKit,
      tier: existing.tier,
      status: existing.status,
      version: nextVersion,
      createdAt: existing.created_at,
      updatedAt: now,
    },
    200,
    { 'Cache-Control': 'no-store' }
  );
}

export async function handleDeleteKit(
  slug: string,
  request: Request,
  env: WorkerEnv
): Promise<Response> {
  if (!isValidSlug(slug)) {
    return jsonResponse({ error: 'Invalid kit slug' }, 400, { 'Cache-Control': 'no-store' });
  }

  const guard = await enforceWriteGuards(request, env);
  if (!guard.ok) return guard.response;
  const { user } = guard;

  const existing = await env.DB.prepare(`SELECT * FROM kits WHERE slug = ?`)
    .bind(slug)
    .first<KitRow>();
  if (!existing) {
    return jsonResponse({ error: 'Kit not found' }, 404, { 'Cache-Control': 'no-store' });
  }
  if (existing.author_github_id !== user.githubId) {
    return jsonResponse({ error: 'Only the kit author can unpublish this kit' }, 403, {
      'Cache-Control': 'no-store',
    });
  }
  if (existing.tier !== 'community') {
    return jsonResponse({ error: 'Curated and official kits cannot be unpublished here' }, 403, {
      'Cache-Control': 'no-store',
    });
  }
  if (existing.status === 'quarantined') {
    return jsonResponse(
      { error: 'Quarantined kits are locked pending moderation review' },
      403,
      { 'Cache-Control': 'no-store' }
    );
  }

  const now = nowSeconds(env);
  await env.DB.prepare(`UPDATE kits SET status = 'unpublished', updated_at = ? WHERE slug = ?`)
    .bind(now, slug)
    .run();

  return jsonResponse({ ok: true, slug, status: 'unpublished' }, 200, {
    'Cache-Control': 'no-store',
  });
}

export async function handleReportKit(
  slug: string,
  request: Request,
  env: WorkerEnv
): Promise<Response> {
  if (!isValidSlug(slug)) {
    return jsonResponse({ error: 'Invalid kit slug' }, 400, { 'Cache-Control': 'no-store' });
  }

  const guard = await enforceWriteGuards(request, env);
  if (!guard.ok) return guard.response;
  const { user } = guard;

  let body: { reason?: unknown };
  try {
    body = (await request.json()) as { reason?: unknown };
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body' }, 400, {
      'Cache-Control': 'no-store',
    });
  }

  if (typeof body.reason !== 'string' || !VALID_REPORT_REASONS.has(body.reason)) {
    return jsonResponse(
      { error: 'reason must be impersonation, spam, broken_contrast, or inappropriate' },
      400,
      { 'Cache-Control': 'no-store' }
    );
  }

  const existing = await env.DB.prepare(`SELECT * FROM kits WHERE slug = ?`)
    .bind(slug)
    .first<KitRow>();
  if (!existing || existing.status !== 'published') {
    return jsonResponse({ error: 'Kit not found' }, 404, { 'Cache-Control': 'no-store' });
  }

  const now = nowSeconds(env);
  const recentReports = await countRecentActions(env, user.githubId, 'report', now);
  if (recentReports >= MAX_REPORTS_PER_DAY) {
    return jsonResponse({ error: 'Daily report limit reached (max 5 per 24h)' }, 429, {
      'Cache-Control': 'no-store',
    });
  }

  await env.DB.batch([
    env.DB.prepare(
      `INSERT OR IGNORE INTO kit_reports (kit_slug, reporter_github_id, reason, created_at)
       VALUES (?, ?, ?, ?)`
    ).bind(slug, user.githubId, body.reason, now),
    env.DB.prepare(
      `INSERT INTO rate_events (github_id, action, created_at) VALUES (?, 'report', ?)`
    ).bind(user.githubId, now),
  ]);

  const countRow = await env.DB.prepare(
    `SELECT COUNT(*) AS count FROM kit_reports WHERE kit_slug = ?`
  )
    .bind(slug)
    .first<{ count: number }>();

  const reportCount = Number(countRow?.count ?? 0);
  let quarantined = false;

  // Curated & official kits are immune to auto-quarantine
  if (existing.tier === 'community' && reportCount >= QUARANTINE_REPORT_THRESHOLD) {
    await env.DB.prepare(
      `UPDATE kits SET status = 'quarantined', updated_at = ? WHERE slug = ? AND tier = 'community'`
    )
      .bind(now, slug)
      .run();
    quarantined = true;
  }

  return jsonResponse({ ok: true, quarantined }, 200, { 'Cache-Control': 'no-store' });
}
