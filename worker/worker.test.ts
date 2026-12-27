import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { describe, expect, it } from 'vitest';
import { COLOR_PALETTES, FONT_PAIRINGS } from '../src/presets';
import type { D1Database, D1PreparedStatement, WorkerEnv } from './types';
import { handleWorkerRequest, handleWorkerScheduled } from './index';
import { banUserIdentity } from './lib/auth';
import { buildSeedSql } from '../scripts/seed-d1.mjs';

const SITE_ORIGIN = 'https://formue.dev';
const NOW = 1_800_000_000;
const DAY = 24 * 60 * 60;

function createInMemoryD1(): D1Database {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec('PRAGMA foreign_keys = ON;');
  const migration1 = readFileSync(join(process.cwd(), 'migrations', '0001_initial.sql'), 'utf8');
  const migration2 = readFileSync(
    join(process.cwd(), 'migrations', '0002_addon_pr_queue.sql'),
    'utf8'
  );
  sqlite.exec(migration1);
  sqlite.exec(migration2);
  sqlite.exec(buildSeedSql());

  const makeStmt = (query: string, params: unknown[] = []): D1PreparedStatement => ({
    bind(...values: unknown[]) {
      return makeStmt(query, values);
    },
    async first<T = Record<string, unknown>>(colName?: string) {
      const row = sqlite.prepare(query).get(...(params as never[])) as
        | Record<string, unknown>
        | undefined;
      if (!row) return null;
      if (colName) return (row[colName] as T) ?? null;
      return row as T;
    },
    async all<T = Record<string, unknown>>() {
      const rows = sqlite.prepare(query).all(...(params as never[])) as T[];
      return { results: rows };
    },
    async run() {
      const info = sqlite.prepare(query).run(...(params as never[]));
      return { success: true, meta: { changes: Number(info.changes ?? 0) } };
    },
  });

  return {
    prepare(query: string) {
      return makeStmt(query);
    },
    async batch<T = unknown>(statements: D1PreparedStatement[]) {
      sqlite.exec('BEGIN');
      try {
        const results: T[] = [];
        for (const stmt of statements) {
          results.push((await stmt.run()) as T);
        }
        sqlite.exec('COMMIT');
        return results;
      } catch (err) {
        sqlite.exec('ROLLBACK');
        throw err;
      }
    },
  };
}

function makeEnv(
  db: D1Database,
  overrides: Partial<WorkerEnv> = {},
  mockUsers: Record<string, { id: number; login: string; created_at: string }> = {}
): WorkerEnv {
  return {
    DB: db,
    SITE_ORIGIN,
    GITHUB_CLIENT_ID: 'gh-client-id',
    GITHUB_CLIENT_SECRET: 'gh-client-secret',
    BAN_PEPPER: 'test-pepper-secret',
    SUBMISSIONS_PAUSED: 'false',
    nowEpoch: () => NOW,
    fetchFn: (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url === 'https://github.com/login/oauth/access_token') {
        const parsed = JSON.parse(String(init?.body || '{}')) as { code?: string };
        return new Response(JSON.stringify({ access_token: `tok-${parsed.code}` }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      if (url === 'https://api.github.com/user') {
        const auth = new Headers(init?.headers).get('Authorization') || '';
        const code = auth.replace('Bearer tok-', '');
        const profile = mockUsers[code];
        if (!profile) return new Response('Not Found', { status: 401 });
        return new Response(JSON.stringify(profile), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      if (url === 'https://challenges.cloudflare.com/turnstile/v0/siteverify') {
        const parsed = JSON.parse(String(init?.body || '{}')) as { response?: string };
        return new Response(JSON.stringify({ success: parsed.response === 'valid-turnstile' }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      throw new Error(`Unexpected fetch URL in test: ${url}`);
    }) as typeof fetch,
    ...overrides,
  };
}

async function loginAs(env: WorkerEnv, code: string): Promise<string> {
  const startRes = await handleWorkerRequest(
    new Request(`${SITE_ORIGIN}/api/auth/github?returnTo=%23%2Fsubmit`),
    env
  );
  expect(startRes.status).toBe(302);
  const location = new URL(startRes.headers.get('Location')!);
  const state = location.searchParams.get('state')!;
  const stateCookie = startRes.headers.get('Set-Cookie')!.split(';')[0];

  const cbRes = await handleWorkerRequest(
    new Request(`${SITE_ORIGIN}/api/auth/callback?code=${code}&state=${state}`, {
      headers: { Cookie: stateCookie },
    }),
    env
  );
  expect(cbRes.status).toBe(302);
  const setCookies = cbRes.headers.getSetCookie();
  const sessionCookie = setCookies.find((c) => c.startsWith('__Host-fm_session='))!;
  expect(sessionCookie).toContain('HttpOnly');
  expect(sessionCookie).toContain('Secure');
  expect(sessionCookie).toContain('SameSite=Lax');
  return sessionCookie.split(';')[0];
}

function makeValidCommunityKit(overrides: Partial<Record<string, unknown>> = {}) {
  return {
    schema: 'formue/v1',
    slug: 'cobalt-workbench',
    name: 'Cobalt Workbench',
    summary: 'Distinct crisp blueprint workspace with elevated cards and cobalt accents.',
    author: 'alice',
    license: 'CC0-1.0',
    forkedFrom: 'pumice-desk',
    config: {
      sidebar: 'floating-rail',
      card: 'soft-elevated',
      table: 'bordered-grid',
      control: 'pill',
      density: 'spacious',
      fontPairing: FONT_PAIRINGS[0].id,
      paletteId: COLOR_PALETTES[2].id,
      defaultPreviewMode: 'light',
      bannedRuleIds: ['no-ai-gradients', 'no-pure-black'],
      colors: structuredClone(COLOR_PALETTES[2].colors),
    },
    ...overrides,
  };
}

describe('V2 Cloudflare Worker Auth, Lifecycle & Moderation', () => {
  it('supports GitHub PKCE OAuth, handle-rename defense, 5-session cap, and self-delete detachment', async () => {
    const db = createInMemoryD1();
    const oldDate = new Date((NOW - 90 * DAY) * 1000).toISOString();
    const env = makeEnv(db, {}, {
      'alice-1': { id: 101, login: 'alice', created_at: oldDate },
      'bob-stole-handle': { id: 202, login: 'alice', created_at: oldDate },
    });

    const cookies: string[] = [];
    let tick = NOW;
    env.nowEpoch = () => ++tick;
    for (let i = 0; i < 6; i++) {
      cookies.push(await loginAs(env, 'alice-1'));
    }

    const oldestMe = await handleWorkerRequest(
      new Request(`${SITE_ORIGIN}/api/auth/me`, { headers: { Cookie: cookies[0] } }),
      env
    );
    expect((await oldestMe.json()).authenticated).toBe(false);

    const newestMe = await handleWorkerRequest(
      new Request(`${SITE_ORIGIN}/api/auth/me`, { headers: { Cookie: cookies[5] } }),
      env
    );
    const newestJson = await newestMe.json();
    expect(newestJson.authenticated).toBe(true);
    expect(newestJson.user.handle).toBe('alice');

    const pubRes = await handleWorkerRequest(
      new Request(`${SITE_ORIGIN}/api/submit`, {
        method: 'POST',
        headers: {
          Cookie: cookies[5],
          Origin: SITE_ORIGIN,
          'Sec-Fetch-Site': 'same-origin',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ kit: makeValidCommunityKit() }),
      }),
      env
    );
    expect(pubRes.status).toBe(201);

    const bobCookie = await loginAs(env, 'bob-stole-handle');
    const bobMe = await handleWorkerRequest(
      new Request(`${SITE_ORIGIN}/api/auth/me`, { headers: { Cookie: bobCookie } }),
      env
    );
    expect((await bobMe.json()).user.handle).toBe('alice');

    const delRes = await handleWorkerRequest(
      new Request(`${SITE_ORIGIN}/api/auth/me`, {
        method: 'DELETE',
        headers: {
          Cookie: cookies[5],
          Origin: SITE_ORIGIN,
          'Content-Type': 'application/json',
        },
      }),
      env
    );
    expect(delRes.status).toBe(200);

    const kitRes = await handleWorkerRequest(
      new Request(`${SITE_ORIGIN}/api/kits/cobalt-workbench`),
      env
    );
    expect(kitRes.status).toBe(200);
    expect((await kitRes.json()).kit.author).toBe('Former contributor');

    env.nowEpoch = () => tick + 30 * DAY;
    await handleWorkerScheduled(env);
    const bobAfterCron = await handleWorkerRequest(
      new Request(`${SITE_ORIGIN}/api/auth/me`, { headers: { Cookie: bobCookie } }),
      env
    );
    expect((await bobAfterCron.json()).authenticated).toBe(false);
  });

  it('enforces ban tombstones surviving deletion, >=30d account age, CSRF, kill-switch, trademark, and OKLab dedup', async () => {
    const db = createInMemoryD1();
    const freshDate = new Date((NOW - 5 * DAY) * 1000).toISOString();
    const matureDate = new Date((NOW - 120 * DAY) * 1000).toISOString();
    const env = makeEnv(db, { TURNSTILE_SECRET_KEY: 'ts-secret' }, {
      burner: { id: 301, login: 'freshdev', created_at: freshDate },
      mature: { id: 302, login: 'veteran', created_at: matureDate },
    });

    const burnerCookie = await loginAs(env, 'burner');
    const matureCookie = await loginAs(env, 'mature');

    const burnerRes = await handleWorkerRequest(
      new Request(`${SITE_ORIGIN}/api/submit`, {
        method: 'POST',
        headers: {
          Cookie: burnerCookie,
          Origin: SITE_ORIGIN,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ kit: makeValidCommunityKit(), turnstileToken: 'valid-turnstile' }),
      }),
      env
    );
    expect(burnerRes.status).toBe(403);

    const csrfRes = await handleWorkerRequest(
      new Request(`${SITE_ORIGIN}/api/submit`, {
        method: 'POST',
        headers: {
          Cookie: matureCookie,
          Origin: 'https://evil.example',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ kit: makeValidCommunityKit(), turnstileToken: 'valid-turnstile' }),
      }),
      env
    );
    expect(csrfRes.status).toBe(403);

    env.SUBMISSIONS_PAUSED = 'true';
    const pausedRes = await handleWorkerRequest(
      new Request(`${SITE_ORIGIN}/api/submit`, {
        method: 'POST',
        headers: {
          Cookie: matureCookie,
          Origin: SITE_ORIGIN,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ kit: makeValidCommunityKit(), turnstileToken: 'valid-turnstile' }),
      }),
      env
    );
    expect(pausedRes.status).toBe(503);
    env.SUBMISSIONS_PAUSED = 'false';

    const tmRes = await handleWorkerRequest(
      new Request(`${SITE_ORIGIN}/api/submit`, {
        method: 'POST',
        headers: {
          Cookie: matureCookie,
          Origin: SITE_ORIGIN,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          kit: makeValidCommunityKit({ slug: 'vercel-clone', name: 'Vercel Clone' }),
          turnstileToken: 'valid-turnstile',
        }),
      }),
      env
    );
    expect(tmRes.status).toBe(422);

    const officialSeed = JSON.parse(
      readFileSync(join(process.cwd(), 'registry', 'kits', 'pumice-desk.json'), 'utf8')
    );
    const cloneRes = await handleWorkerRequest(
      new Request(`${SITE_ORIGIN}/api/submit`, {
        method: 'POST',
        headers: {
          Cookie: matureCookie,
          Origin: SITE_ORIGIN,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          kit: { ...officialSeed, slug: 'mono-copy', name: 'Mono Copy' },
          turnstileToken: 'valid-turnstile',
        }),
      }),
      env
    );
    expect(cloneRes.status).toBe(409);

    await banUserIdentity(env, 302);
    const bannedMe = await handleWorkerRequest(
      new Request(`${SITE_ORIGIN}/api/auth/me`, { headers: { Cookie: matureCookie } }),
      env
    );
    expect((await bannedMe.json()).authenticated).toBe(false);

    const startRes = await handleWorkerRequest(
      new Request(`${SITE_ORIGIN}/api/auth/github`),
      env
    );
    const state = new URL(startRes.headers.get('Location')!).searchParams.get('state')!;
    const stateCookie = startRes.headers.get('Set-Cookie')!.split(';')[0];
    const reLoginRes = await handleWorkerRequest(
      new Request(`${SITE_ORIGIN}/api/auth/callback?code=mature&state=${state}`, {
        headers: { Cookie: stateCookie },
      }),
      env
    );
    expect(reLoginRes.status).toBe(403);
  });

  it('handles kit edit (version bump), 3-reporter quarantine lock, official immunity, and soft-delete 410', async () => {
    const db = createInMemoryD1();
    const matureDate = new Date((NOW - 180 * DAY) * 1000).toISOString();
    const env = makeEnv(db, {}, {
      author: { id: 401, login: 'author', created_at: matureDate },
      rep1: { id: 402, login: 'rep1', created_at: matureDate },
      rep2: { id: 403, login: 'rep2', created_at: matureDate },
      rep3: { id: 404, login: 'rep3', created_at: matureDate },
    });

    const authorCookie = await loginAs(env, 'author');
    const r1 = await loginAs(env, 'rep1');
    const r2 = await loginAs(env, 'rep2');
    const r3 = await loginAs(env, 'rep3');

    const kit1 = makeValidCommunityKit({ slug: 'cobalt-one', name: 'Cobalt One' });
    const kit2 = makeValidCommunityKit({
      slug: 'plum-two',
      name: 'Plum Two',
      config: {
        ...makeValidCommunityKit().config,
        sidebar: 'compact-icon',
        card: 'minimal-hairline',
        table: 'card-row',
        control: 'sharp',
        density: 'compact',
        fontPairing: FONT_PAIRINGS[3].id,
        bannedRuleIds: ['no-ai-gradients'],
      },
    });

    for (const kit of [kit1, kit2]) {
      const res = await handleWorkerRequest(
        new Request(`${SITE_ORIGIN}/api/submit`, {
          method: 'POST',
          headers: {
            Cookie: authorCookie,
            Origin: SITE_ORIGIN,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ kit }),
        }),
        env
      );
      expect(res.status).toBe(201);
    }

    const patchRes = await handleWorkerRequest(
      new Request(`${SITE_ORIGIN}/api/kits/cobalt-one`, {
        method: 'PATCH',
        headers: {
          Cookie: authorCookie,
          Origin: SITE_ORIGIN,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name: 'Cobalt One Revised' }),
      }),
      env
    );
    expect(patchRes.status).toBe(200);
    expect((await patchRes.json()).version).toBe(2);

    for (const [idx, cookie] of [r1, r2, r3].entries()) {
      const repRes = await handleWorkerRequest(
        new Request(`${SITE_ORIGIN}/api/kits/cobalt-one/report`, {
          method: 'POST',
          headers: { Cookie: cookie, Origin: SITE_ORIGIN, 'Content-Type': 'application/json' },
          body: JSON.stringify({ reason: 'spam' }),
        }),
        env
      );
      expect(repRes.status).toBe(200);
      expect((await repRes.json()).quarantined).toBe(idx === 2);
    }

    for (const method of ['PATCH', 'DELETE'] as const) {
      const lockRes = await handleWorkerRequest(
        new Request(`${SITE_ORIGIN}/api/kits/cobalt-one`, {
          method,
          headers: {
            Cookie: authorCookie,
            Origin: SITE_ORIGIN,
            'Content-Type': 'application/json',
          },
          body: method === 'PATCH' ? JSON.stringify({ name: 'Try Edit' }) : undefined,
        }),
        env
      );
      expect(lockRes.status).toBe(403);
    }
    expect(
      (await handleWorkerRequest(new Request(`${SITE_ORIGIN}/api/kits/cobalt-one`), env)).status
    ).toBe(404);

    for (const cookie of [r1, r2, r3]) {
      const res = await handleWorkerRequest(
        new Request(`${SITE_ORIGIN}/api/kits/pumice-desk/report`, {
          method: 'POST',
          headers: { Cookie: cookie, Origin: SITE_ORIGIN, 'Content-Type': 'application/json' },
          body: JSON.stringify({ reason: 'spam' }),
        }),
        env
      );
      expect((await res.json()).quarantined).toBe(false);
    }
    expect(
      (await handleWorkerRequest(new Request(`${SITE_ORIGIN}/api/kits/pumice-desk`), env))
        .status
    ).toBe(200);

    const unpubRes = await handleWorkerRequest(
      new Request(`${SITE_ORIGIN}/api/kits/plum-two`, {
        method: 'DELETE',
        headers: {
          Cookie: authorCookie,
          Origin: SITE_ORIGIN,
          'Content-Type': 'application/json',
        },
      }),
      env
    );
    expect(unpubRes.status).toBe(200);
    expect(
      (await handleWorkerRequest(new Request(`${SITE_ORIGIN}/api/kits/plum-two`), env)).status
    ).toBe(410);

    expect(
      (await handleWorkerRequest(new Request(`${SITE_ORIGIN}/api/kits/INVALID_SLUG!!`), env))
        .status
    ).toBe(400);
  });

  it('enforces Lane 2 addon PR queue caps (1/user, 15 global), hex ban, public creator profiles, and dynamic OG SVG cards', async () => {
    const db = createInMemoryD1();
    const matureDate = new Date((NOW - 120 * DAY) * 1000).toISOString();
    const mockUsers: Record<string, { id: number; login: string; created_at: string }> = {};
    for (let i = 1; i <= 16; i++) {
      mockUsers[`dev${i}`] = { id: 500 + i, login: `dev${i}`, created_at: matureDate };
    }
    const env = makeEnv(db, { BOT_GITHUB_REPO: 'Auvryy/formue' }, mockUsers);

    const dev1Cookie = await loginAs(env, 'dev1');

    const hexAddonRes = await handleWorkerRequest(
      new Request(`${SITE_ORIGIN}/api/addons/submit`, {
        method: 'POST',
        headers: { Cookie: dev1Cookie, Origin: SITE_ORIGIN, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          addon: {
            schema: 'formue-addon/v1',
            slug: 'bad-hex-addon',
            name: 'Bad Hex Addon',
            summary: 'Contains forbidden raw hex color literal.',
            author: 'dev1',
            license: 'CC0-1.0',
            rules: ['Never hardcode #FF00AA inside rules.'],
          },
        }),
      }),
      env
    );
    expect(hexAddonRes.status).toBe(422);

    const okAddonRes = await handleWorkerRequest(
      new Request(`${SITE_ORIGIN}/api/addons/submit`, {
        method: 'POST',
        headers: { Cookie: dev1Cookie, Origin: SITE_ORIGIN, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          addon: {
            schema: 'formue-addon/v1',
            slug: 'chart-readability',
            name: 'Chart Readability',
            summary: 'Guardrails for dense financial and telemetry charts.',
            author: 'dev1',
            license: 'CC0-1.0',
            rules: ['Keep axis labels tabular-nums and never rotate tick labels diagonally.'],
          },
        }),
      }),
      env
    );
    expect(okAddonRes.status).toBe(202);
    expect((await okAddonRes.json()).status).toBe('pending_review');

    const secondUserPr = await handleWorkerRequest(
      new Request(`${SITE_ORIGIN}/api/addons/submit`, {
        method: 'POST',
        headers: { Cookie: dev1Cookie, Origin: SITE_ORIGIN, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          addon: {
            schema: 'formue-addon/v1',
            slug: 'second-addon-same-user',
            name: 'Second Addon',
            summary: 'Should hit the 1 open PR per contributor cap.',
            author: 'dev1',
            license: 'CC0-1.0',
            rules: ['Keep chart legends aligned at the top-right corner.'],
          },
        }),
      }),
      env
    );
    expect(secondUserPr.status).toBe(429);

    for (let i = 2; i <= 15; i++) {
      const c = await loginAs(env, `dev${i}`);
      const r = await handleWorkerRequest(
        new Request(`${SITE_ORIGIN}/api/addons/submit`, {
          method: 'POST',
          headers: { Cookie: c, Origin: SITE_ORIGIN, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            addon: {
              schema: 'formue-addon/v1',
              slug: `addon-slot-${i}`,
              name: `Addon Slot ${i}`,
              summary: 'Queue capacity verification add-on rule set.',
              author: `dev${i}`,
              license: 'CC0-1.0',
              rules: ['Use tabular-nums for all aligned numeric figures.'],
            },
          }),
        }),
        env
      );
      expect(r.status).toBe(202);
    }

    const dev16Cookie = await loginAs(env, 'dev16');
    const overflowRes = await handleWorkerRequest(
      new Request(`${SITE_ORIGIN}/api/addons/submit`, {
        method: 'POST',
        headers: { Cookie: dev16Cookie, Origin: SITE_ORIGIN, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          addon: {
            schema: 'formue-addon/v1',
            slug: 'addon-slot-16',
            name: 'Addon Slot 16',
            summary: 'Should trigger the global 15 open PR cap.',
            author: 'dev16',
            license: 'CC0-1.0',
            rules: ['Keep empty state CTAs concise and single-action.'],
          },
        }),
      }),
      env
    );
    expect(overflowRes.status).toBe(429);

    const officialProfile = await handleWorkerRequest(
      new Request(`${SITE_ORIGIN}/api/users/formue`),
      env
    );
    expect(officialProfile.status).toBe(200);
    const officialData = await officialProfile.json();
    expect(officialData.handle).toBe('formue');
    expect(officialData.items.length).toBe(12);

    expect(
      (await handleWorkerRequest(new Request(`${SITE_ORIGIN}/api/users/bad--handle`), env)).status
    ).toBe(400);

    const ogSvgRes = await handleWorkerRequest(
      new Request(`${SITE_ORIGIN}/og/pumice-desk.svg`),
      env
    );
    expect(ogSvgRes.status).toBe(200);
    expect(ogSvgRes.headers.get('Content-Type')).toContain('image/svg+xml');
    const svgBody = await ogSvgRes.text();
    expect(svgBody).toContain('Pumice Desk');
    expect(svgBody).not.toContain('<script');

    const ogHtmlRes = await handleWorkerRequest(
      new Request(`${SITE_ORIGIN}/kits/pumice-desk`),
      env
    );
    expect(ogHtmlRes.status).toBe(200);
    const htmlBody = await ogHtmlRes.text();
    expect(htmlBody).toContain('https://formue.dev/og/pumice-desk.svg');
    expect(htmlBody).toContain('https://formue.dev/#/kits/pumice-desk');
  });
});
