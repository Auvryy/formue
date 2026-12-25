import { DEFAULT_CONFIG } from '../../src/presets';
import { compileSkillMd, SKILL_MAX_LINES } from '../../src/core/compilers';
import { validateDomainAddon } from '../../src/core/schema';
import type { WorkerEnv } from '../types';
import { enforceWriteGuards, verifyTurnstileToken } from './kits';
import { isTrademarkBlocked, jsonResponse } from './security';

export const MAX_OPEN_ADDON_PRS_PER_USER = 1;
export const MAX_OPEN_ADDON_PRS_GLOBAL = 15;

function nowSeconds(env: WorkerEnv): number {
  return env.nowEpoch ? env.nowEpoch() : Math.floor(Date.now() / 1000);
}

/**
 * Lane 2 Firewall: Natural-language domain add-ons are executable LLM text and
 * NEVER publish directly to live D1. Validates schema + worst-case SKILL.md budget,
 * enforces strict Bot PR Queue Caps (1/user, 15 global), and records a pending_review PR.
 */
export async function handleSubmitAddon(request: Request, env: WorkerEnv): Promise<Response> {
  const guard = await enforceWriteGuards(request, env);
  if (!guard.ok) return guard.response;
  const { user } = guard;

  let body: { addon?: unknown; turnstileToken?: unknown };
  try {
    body = (await request.json()) as { addon?: unknown; turnstileToken?: unknown };
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body' }, 400, {
      'Cache-Control': 'no-store',
    });
  }

  const turnstile = await verifyTurnstileToken(body.turnstileToken, env);
  if (!turnstile.ok) {
    return jsonResponse({ error: turnstile.error }, 403, { 'Cache-Control': 'no-store' });
  }

  if (!body.addon || typeof body.addon !== 'object' || Array.isArray(body.addon)) {
    return jsonResponse({ error: 'Missing addon object' }, 400, { 'Cache-Control': 'no-store' });
  }

  const candidateInput = { ...(body.addon as Record<string, unknown>), author: user.handle };
  const validation = validateDomainAddon(candidateInput);
  if (!validation.ok || !validation.value) {
    return jsonResponse({ error: 'Domain add-on validation failed', details: validation.errors }, 422, {
      'Cache-Control': 'no-store',
    });
  }

  const addon = validation.value;
  if (isTrademarkBlocked(addon.slug, addon.name)) {
    return jsonResponse(
      { error: 'Add-on slug or name uses a reserved or trademarked term' },
      422,
      { 'Cache-Control': 'no-store' }
    );
  }

  // Enforce worst-case <= 100-line SKILL.md budget with all built-in bans + 5 custom bans
  const worstCaseConfig = {
    ...DEFAULT_CONFIG,
    customBans: Array.from({ length: 5 }, (_, i) => `Local custom guardrail rule ${i + 1}.`),
  };
  const skillLines = compileSkillMd(worstCaseConfig, { kitName: 'Worst Case', addon })
    .trimEnd()
    .split('\n').length;
  if (skillLines > SKILL_MAX_LINES) {
    return jsonResponse(
      { error: `Compiled SKILL.md with add-on exceeds ${SKILL_MAX_LINES}-line cap (${skillLines})` },
      422,
      { 'Cache-Control': 'no-store' }
    );
  }

  // Enforce Bot PR Queue Caps (1 open PR/user, 15 open PRs globally)
  const [userOpenRow, globalOpenRow, existingSlug] = await Promise.all([
    env.DB.prepare(
      `SELECT COUNT(*) AS count FROM addon_pr_queue WHERE author_github_id = ? AND status = 'pending_review'`
    )
      .bind(user.githubId)
      .first<{ count: number }>(),
    env.DB.prepare(`SELECT COUNT(*) AS count FROM addon_pr_queue WHERE status = 'pending_review'`)
      .first<{ count: number }>(),
    env.DB.prepare(`SELECT slug FROM addon_pr_queue WHERE slug = ?`).bind(addon.slug).first(),
  ]);

  if (existingSlug) {
    return jsonResponse({ error: `Add-on slug "${addon.slug}" is already queued or taken` }, 409, {
      'Cache-Control': 'no-store',
    });
  }
  if (Number(userOpenRow?.count ?? 0) >= MAX_OPEN_ADDON_PRS_PER_USER) {
    return jsonResponse(
      { error: 'You already have 1 open domain add-on PR pending review (max 1 per contributor)' },
      429,
      { 'Cache-Control': 'no-store' }
    );
  }
  if (Number(globalOpenRow?.count ?? 0) >= MAX_OPEN_ADDON_PRS_GLOBAL) {
    return jsonResponse(
      { error: 'Domain add-on review queue is full (15 open PRs). Please retry once queue drains.' },
      429,
      { 'Cache-Control': 'no-store' }
    );
  }

  const now = nowSeconds(env);
  const prUrl =
    env.BOT_GITHUB_REPO && /^[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+$/.test(env.BOT_GITHUB_REPO)
      ? `https://github.com/${env.BOT_GITHUB_REPO}/pulls?q=is%3Apr+${encodeURIComponent(addon.slug)}`
      : null;

  await env.DB.prepare(
    `INSERT INTO addon_pr_queue (
      slug, author_github_id, author_handle, status, pr_url, payload_json, created_at, updated_at
    ) VALUES (?, ?, ?, 'pending_review', ?, ?, ?, ?)`
  )
    .bind(addon.slug, user.githubId, user.handle, prUrl, JSON.stringify(addon), now, now)
    .run();

  return jsonResponse(
    {
      ok: true,
      status: 'pending_review',
      slug: addon.slug,
      prUrl,
      message:
        'Queued for human security review. Natural-language domain add-ons publish only after PR approval.',
    },
    202,
    { 'Cache-Control': 'no-store' }
  );
}
