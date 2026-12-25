import type { AuthenticatedUser, WorkerEnv } from '../types';
import {
  buildClearOAuthStateCookie,
  buildClearSessionCookie,
  buildOAuthStateCookie,
  buildSessionCookie,
  computeBanHash,
  constantTimeEqual,
  jsonResponse,
  normalizeOrigin,
  OAUTH_STATE_COOKIE_NAME,
  parseCookies,
  randomHex,
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  sha256Base64Url,
  sha256Hex,
  verifyCsrf,
} from './security';

const ALLOWED_RETURN_HASHES = new Set(['#/submit', '#/account', '#/kits', '#/workbench']);

function nowSeconds(env: WorkerEnv): number {
  return env.nowEpoch ? env.nowEpoch() : Math.floor(Date.now() / 1000);
}

export type SessionLookupResult =
  | { status: 'ok'; user: AuthenticatedUser; tokenHash: string }
  | { status: 'banned' }
  | { status: 'anonymous' };

export async function resolveSessionUser(
  request: Request,
  env: WorkerEnv
): Promise<SessionLookupResult> {
  const cookies = parseCookies(request.headers.get('Cookie'));
  const rawToken = cookies[SESSION_COOKIE_NAME];
  if (!rawToken || !/^[0-9a-f]{64}$/i.test(rawToken)) {
    return { status: 'anonymous' };
  }

  const tokenHash = await sha256Hex(rawToken);
  const now = nowSeconds(env);

  const row = await env.DB.prepare(
    `SELECT s.github_id AS githubId, s.expires_at AS expiresAt,
            u.handle AS handle, u.gh_created_at AS ghCreatedAt
     FROM sessions s
     INNER JOIN users u ON u.github_id = s.github_id
     WHERE s.token_hash = ?`
  )
    .bind(tokenHash)
    .first<{
      githubId: number;
      expiresAt: number;
      handle: string;
      ghCreatedAt: number;
    }>();

  if (!row || row.expiresAt <= now) {
    return { status: 'anonymous' };
  }

  const banHash = await computeBanHash(env.BAN_PEPPER, row.githubId);
  const banned = await env.DB.prepare(
    `SELECT identity_hash FROM banned_identities WHERE identity_hash = ?`
  )
    .bind(banHash)
    .first();

  if (banned) {
    // Immediately revoke all active sessions for banned identity
    await env.DB.prepare(`DELETE FROM sessions WHERE github_id = ?`).bind(row.githubId).run();
    return { status: 'banned' };
  }

  return {
    status: 'ok',
    tokenHash,
    user: {
      githubId: row.githubId,
      handle: row.handle,
      ghCreatedAt: row.ghCreatedAt,
    },
  };
}

export async function handleGithubAuthStart(
  request: Request,
  env: WorkerEnv
): Promise<Response> {
  const url = new URL(request.url);
  const requestedReturn = url.searchParams.get('returnTo') || '#/account';
  const safeReturn = ALLOWED_RETURN_HASHES.has(requestedReturn) ? requestedReturn : '#/account';

  const state = randomHex(32);
  const codeVerifier = randomHex(32);
  const codeChallenge = await sha256Base64Url(codeVerifier);
  const redirectUri = `${normalizeOrigin(env.SITE_ORIGIN)}/api/auth/callback`;

  const ghUrl = new URL('https://github.com/login/oauth/authorize');
  ghUrl.searchParams.set('client_id', env.GITHUB_CLIENT_ID);
  ghUrl.searchParams.set('redirect_uri', redirectUri);
  ghUrl.searchParams.set('scope', ''); // Zero repo permissions: public profile only
  ghUrl.searchParams.set('state', state);
  ghUrl.searchParams.set('code_challenge', codeChallenge);
  ghUrl.searchParams.set('code_challenge_method', 'S256');

  const statePayload = `${state}.${codeVerifier}.${encodeURIComponent(safeReturn)}`;

  return new Response(null, {
    status: 302,
    headers: {
      Location: ghUrl.toString(),
      'Set-Cookie': buildOAuthStateCookie(statePayload),
      'Cache-Control': 'no-store',
    },
  });
}

export async function handleGithubAuthCallback(
  request: Request,
  env: WorkerEnv
): Promise<Response> {
  const url = new URL(request.url);
  const code = url.searchParams.get('code') || '';
  const stateParam = url.searchParams.get('state') || '';
  const cookies = parseCookies(request.headers.get('Cookie'));
  const stateCookie = cookies[OAUTH_STATE_COOKIE_NAME] || '';

  const clearStateHeader = buildClearOAuthStateCookie();
  if (!code || !stateParam || !stateCookie) {
    return jsonResponse({ error: 'Missing OAuth callback parameters' }, 400, {
      'Set-Cookie': clearStateHeader,
      'Cache-Control': 'no-store',
    });
  }

  const parts = stateCookie.split('.');
  if (parts.length !== 3) {
    return jsonResponse({ error: 'Malformed OAuth state cookie' }, 400, {
      'Set-Cookie': clearStateHeader,
      'Cache-Control': 'no-store',
    });
  }

  const [expectedState, codeVerifier, encodedReturn] = parts;
  if (!constantTimeEqual(stateParam, expectedState)) {
    return jsonResponse({ error: 'OAuth state mismatch' }, 403, {
      'Set-Cookie': clearStateHeader,
      'Cache-Control': 'no-store',
    });
  }

  const decodedReturn = decodeURIComponent(encodedReturn);
  const safeReturn = ALLOWED_RETURN_HASHES.has(decodedReturn) ? decodedReturn : '#/account';
  const fetchImpl = env.fetchFn ?? fetch;

  // Exchange authorization code + PKCE code_verifier + client_secret
  const tokenRes = await fetchImpl('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      client_id: env.GITHUB_CLIENT_ID,
      client_secret: env.GITHUB_CLIENT_SECRET,
      code,
      code_verifier: codeVerifier,
      redirect_uri: `${normalizeOrigin(env.SITE_ORIGIN)}/api/auth/callback`,
    }),
  });

  if (!tokenRes.ok) {
    return jsonResponse({ error: 'GitHub token exchange failed' }, 502, {
      'Set-Cookie': clearStateHeader,
      'Cache-Control': 'no-store',
    });
  }

  const tokenData = (await tokenRes.json()) as { access_token?: string; error?: string };
  if (!tokenData.access_token) {
    return jsonResponse({ error: tokenData.error || 'Missing GitHub access token' }, 401, {
      'Set-Cookie': clearStateHeader,
      'Cache-Control': 'no-store',
    });
  }

  // Fetch public GitHub profile and immediately discard access_token (never persisted)
  const userRes = await fetchImpl('https://api.github.com/user', {
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${tokenData.access_token}`,
      'User-Agent': 'formue-auth',
    },
  });

  if (!userRes.ok) {
    return jsonResponse({ error: 'Failed to fetch GitHub profile' }, 502, {
      'Set-Cookie': clearStateHeader,
      'Cache-Control': 'no-store',
    });
  }

  const ghUser = (await userRes.json()) as {
    id?: number;
    login?: string;
    created_at?: string;
  };
  if (
    typeof ghUser.id !== 'number' ||
    typeof ghUser.login !== 'string' ||
    typeof ghUser.created_at !== 'string'
  ) {
    return jsonResponse({ error: 'Incomplete GitHub profile payload' }, 502, {
      'Set-Cookie': clearStateHeader,
      'Cache-Control': 'no-store',
    });
  }

  const ghCreatedAt = Math.floor(Date.parse(ghUser.created_at) / 1000);
  if (!Number.isFinite(ghCreatedAt)) {
    return jsonResponse({ error: 'Invalid GitHub created_at timestamp' }, 502, {
      'Set-Cookie': clearStateHeader,
      'Cache-Control': 'no-store',
    });
  }

  // Check ban-evasion tombstone before creating any session
  const banHash = await computeBanHash(env.BAN_PEPPER, ghUser.id);
  const banned = await env.DB.prepare(
    `SELECT identity_hash FROM banned_identities WHERE identity_hash = ?`
  )
    .bind(banHash)
    .first();

  if (banned) {
    return jsonResponse({ error: 'Account is suspended from formue submissions' }, 403, {
      'Set-Cookie': clearStateHeader,
      'Cache-Control': 'no-store',
    });
  }

  const now = nowSeconds(env);
  const rawSessionToken = randomHex(32);
  const sessionTokenHash = await sha256Hex(rawSessionToken);
  const expiresAt = now + SESSION_TTL_SECONDS;

  // Atomic handle-rename defense + user upsert + max-5-session eviction + new session insert
  await env.DB.batch([
    env.DB.prepare(
      `UPDATE users
       SET handle = 'former-' || github_id
       WHERE lower(handle) = lower(?) AND github_id != ?`
    ).bind(ghUser.login, ghUser.id),
    env.DB.prepare(
      `INSERT INTO users (github_id, handle, gh_created_at, created_at)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(github_id) DO UPDATE SET
         handle = excluded.handle,
         gh_created_at = excluded.gh_created_at`
    ).bind(ghUser.id, ghUser.login, ghCreatedAt, now),
    env.DB.prepare(
      `DELETE FROM sessions
       WHERE token_hash IN (
         SELECT token_hash FROM sessions
         WHERE github_id = ?
         ORDER BY created_at DESC
         LIMIT -1 OFFSET 4
       )`
    ).bind(ghUser.id),
    env.DB.prepare(
      `INSERT INTO sessions (token_hash, github_id, created_at, expires_at)
       VALUES (?, ?, ?, ?)`
    ).bind(sessionTokenHash, ghUser.id, now, expiresAt),
  ]);

  const headers = new Headers({
    Location: `${normalizeOrigin(env.SITE_ORIGIN)}/${safeReturn}`,
    'Cache-Control': 'no-store',
  });
  headers.append('Set-Cookie', clearStateHeader);
  headers.append('Set-Cookie', buildSessionCookie(rawSessionToken));

  return new Response(null, { status: 302, headers });
}

export async function handleGetMe(request: Request, env: WorkerEnv): Promise<Response> {
  const session = await resolveSessionUser(request, env);
  if (session.status === 'banned') {
    return jsonResponse({ authenticated: false, user: null, error: 'Account suspended' }, 403, {
      'Set-Cookie': buildClearSessionCookie(),
      'Cache-Control': 'no-store',
    });
  }
  if (session.status === 'anonymous') {
    return jsonResponse({ authenticated: false, user: null }, 200, {
      'Cache-Control': 'no-store',
    });
  }

  return jsonResponse(
    {
      authenticated: true,
      user: {
        githubId: session.user.githubId,
        handle: session.user.handle,
        initial: session.user.handle.charAt(0).toUpperCase(),
        ghCreatedAt: session.user.ghCreatedAt,
      },
    },
    200,
    { 'Cache-Control': 'no-store' }
  );
}

export async function handleLogout(request: Request, env: WorkerEnv): Promise<Response> {
  const csrf = verifyCsrf(request, env.SITE_ORIGIN, true);
  if (!csrf.ok) {
    return jsonResponse({ error: csrf.error }, 403, { 'Cache-Control': 'no-store' });
  }

  const session = await resolveSessionUser(request, env);
  if (session.status === 'ok') {
    await env.DB.prepare(`DELETE FROM sessions WHERE token_hash = ?`).bind(session.tokenHash).run();
  }

  return jsonResponse({ ok: true }, 200, {
    'Set-Cookie': buildClearSessionCookie(),
    'Cache-Control': 'no-store',
  });
}

export async function handleDeleteMe(request: Request, env: WorkerEnv): Promise<Response> {
  const csrf = verifyCsrf(request, env.SITE_ORIGIN, true);
  if (!csrf.ok) {
    return jsonResponse({ error: csrf.error }, 403, { 'Cache-Control': 'no-store' });
  }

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

  // Atomic wipe: revoke sessions, detach published CC0-1.0 kits, delete user row
  await env.DB.batch([
    env.DB.prepare(`DELETE FROM sessions WHERE github_id = ?`).bind(session.user.githubId),
    env.DB.prepare(
      `UPDATE kits
       SET author_github_id = NULL, author_handle = 'Former contributor'
       WHERE author_github_id = ?`
    ).bind(session.user.githubId),
    env.DB.prepare(`DELETE FROM users WHERE github_id = ?`).bind(session.user.githubId),
  ]);

  return jsonResponse({ ok: true }, 200, {
    'Set-Cookie': buildClearSessionCookie(),
    'Cache-Control': 'no-store',
  });
}

/**
 * Utility used by maintainer moderation actions: inserts a ban tombstone keyed by
 * SHA-256(BAN_PEPPER || github_id) and revokes all active sessions atomically.
 */
export async function banUserIdentity(env: WorkerEnv, githubId: number): Promise<void> {
  const banHash = await computeBanHash(env.BAN_PEPPER, githubId);
  const now = nowSeconds(env);
  await env.DB.batch([
    env.DB.prepare(
      `INSERT OR REPLACE INTO banned_identities (identity_hash, banned_at) VALUES (?, ?)`
    ).bind(banHash, now),
    env.DB.prepare(`DELETE FROM sessions WHERE github_id = ?`).bind(githubId),
  ]);
}
