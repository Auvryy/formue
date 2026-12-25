import { KIT_SLUG_REGEX } from '../../src/core/schema';

export const SESSION_COOKIE_NAME = '__Host-fm_session';
export const OAUTH_STATE_COOKIE_NAME = 'fm_oauth_state';
export const SESSION_TTL_SECONDS = 14 * 24 * 60 * 60; // 14 days
export const OAUTH_STATE_TTL_SECONDS = 600; // 10 minutes
export const MIN_ACCOUNT_AGE_SECONDS = 30 * 24 * 60 * 60; // 30 days strict gate

const TRADEMARK_TERMS = [
  'formue',
  'official',
  'vercel',
  'linear',
  'stripe',
  'github',
  'cloudflare',
  'apple',
  'google',
  'openai',
  'anthropic',
  'claude',
  'shadcn',
  'tailwind',
];

export function normalizeOrigin(origin: string): string {
  return origin.trim().replace(/\/+$/, '');
}

export function randomHex(byteLength = 32): string {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function sha256Base64Url(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', data);
  let binary = '';
  for (const byte of new Uint8Array(digest)) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export async function computeBanHash(pepper: string, githubId: number): Promise<string> {
  return sha256Hex(`${pepper}:${githubId}`);
}

export function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export function parseCookies(cookieHeader: string | null): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) out[key] = val;
  }
  return out;
}

export function buildSessionCookie(rawToken: string, maxAge = SESSION_TTL_SECONDS): string {
  return `${SESSION_COOKIE_NAME}=${rawToken}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${maxAge}`;
}

export function buildClearSessionCookie(): string {
  return `${SESSION_COOKIE_NAME}=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0`;
}

export function buildOAuthStateCookie(value: string, maxAge = OAUTH_STATE_TTL_SECONDS): string {
  return `${OAUTH_STATE_COOKIE_NAME}=${value}; HttpOnly; Secure; SameSite=Lax; Path=/api/auth/callback; Max-Age=${maxAge}`;
}

export function buildClearOAuthStateCookie(): string {
  return `${OAUTH_STATE_COOKIE_NAME}=; HttpOnly; Secure; SameSite=Lax; Path=/api/auth/callback; Max-Age=0`;
}

export function verifyCsrf(
  request: Request,
  siteOrigin: string,
  requireJsonContentType = true
): { ok: boolean; error?: string } {
  const expectedOrigin = normalizeOrigin(siteOrigin);
  const origin = request.headers.get('Origin');
  if (!origin || normalizeOrigin(origin) !== expectedOrigin) {
    return { ok: false, error: 'Invalid or missing Origin header' };
  }

  const secFetchSite = request.headers.get('Sec-Fetch-Site');
  if (secFetchSite && secFetchSite !== 'same-origin') {
    return { ok: false, error: 'Cross-site request blocked by Sec-Fetch-Site' };
  }

  if (requireJsonContentType) {
    const contentType = (request.headers.get('Content-Type') || '').toLowerCase();
    if (!contentType.startsWith('application/json')) {
      return { ok: false, error: 'Content-Type must be application/json' };
    }
  }

  return { ok: true };
}

export function isValidSlug(slug: string): boolean {
  return KIT_SLUG_REGEX.test(slug);
}

export function isTrademarkBlocked(slug: string, name: string): boolean {
  const slugLower = slug.toLowerCase();
  const nameLower = name.toLowerCase();
  for (const term of TRADEMARK_TERMS) {
    const slugTokens = slugLower.split('-');
    if (slugTokens.includes(term) || slugLower === term) return true;
    const wordRe = new RegExp(`\\b${term}\\b`, 'i');
    if (wordRe.test(nameLower)) return true;
  }
  return false;
}

export function jsonResponse(
  body: unknown,
  status = 200,
  headers: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...headers,
    },
  });
}

export function buildEdgeCsp(pathname: string): string {
  const isSubmit = pathname === '/submit' || pathname.startsWith('/submit/');
  const scriptSrc = isSubmit
    ? "script-src 'self' https://challenges.cloudflare.com"
    : "script-src 'self'";
  const frameSrc = isSubmit
    ? "frame-src https://challenges.cloudflare.com"
    : "frame-src 'none'";

  return [
    "default-src 'self'",
    scriptSrc,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data:",
    "connect-src 'self'",
    frameSrc,
    "frame-ancestors 'none'",
    "form-action 'self'",
    "base-uri 'self'",
    "object-src 'none'",
  ].join('; ');
}
