import { KIT_SLUG_REGEX } from './schema';
import { MAX_HASH_TOKEN_BYTES } from './urlCodec';

export type AppView = 'landing' | 'kits' | 'workbench' | 'submit' | 'account' | 'privacy';

export interface ParsedHashRoute {
  view: AppView;
  kitSlug: string | null;
  token: string | null;
  isLegacy: boolean;
}

export interface RouteDescriptor {
  view: AppView;
  kitSlug?: string | null;
  token?: string | null;
}

/**
 * Parses canonical routes (`#/`, `#/kits`, `#/workbench?kit=&t=`, `#/submit`, `#/account`, `#/privacy`)
 * and normalizes legacy hashes (`#workbench`, `#t=<token>`). Rejects malformed slugs or >2KB tokens.
 */
export function parseHashRoute(hash: string): ParsedHashRoute {
  const raw = (hash || '').trim();
  if (!raw || raw === '#' || raw === '#/') {
    return { view: 'landing', kitSlug: null, token: null, isLegacy: false };
  }

  // Legacy `#t=<token>`
  if (raw.startsWith('#t=')) {
    const token = raw.slice(3);
    const validToken = token.length > 0 && token.length <= MAX_HASH_TOKEN_BYTES ? token : null;
    return { view: 'workbench', kitSlug: null, token: validToken, isLegacy: true };
  }

  // Legacy `#workbench` (with optional query)
  if (raw === '#workbench' || raw.startsWith('#workbench?')) {
    const queryStr = raw.includes('?') ? raw.slice(raw.indexOf('?') + 1) : '';
    const params = new URLSearchParams(queryStr);
    const rawKit = params.get('kit');
    const rawToken = params.get('t');
    return {
      view: 'workbench',
      kitSlug: rawKit && KIT_SLUG_REGEX.test(rawKit) ? rawKit : null,
      token:
        rawToken && rawToken.length > 0 && rawToken.length <= MAX_HASH_TOKEN_BYTES
          ? rawToken
          : null,
      isLegacy: true,
    };
  }

  // Canonical `#/...`
  const withoutHash = raw.startsWith('#') ? raw.slice(1) : raw;
  const qIndex = withoutHash.indexOf('?');
  const pathPart =
    (qIndex === -1 ? withoutHash : withoutHash.slice(0, qIndex)).replace(/\/+$/, '') || '/';
  const queryPart = qIndex === -1 ? '' : withoutHash.slice(qIndex + 1);

  if (pathPart === '/kits') {
    return { view: 'kits', kitSlug: null, token: null, isLegacy: false };
  }
  if (pathPart === '/submit') {
    return { view: 'submit', kitSlug: null, token: null, isLegacy: false };
  }
  if (pathPart === '/account') {
    return { view: 'account', kitSlug: null, token: null, isLegacy: false };
  }
  if (pathPart === '/privacy') {
    return { view: 'privacy', kitSlug: null, token: null, isLegacy: false };
  }

  if (pathPart === '/workbench') {
    const params = new URLSearchParams(queryPart);
    const rawKit = params.get('kit');
    const rawToken = params.get('t');
    return {
      view: 'workbench',
      kitSlug: rawKit && KIT_SLUG_REGEX.test(rawKit) ? rawKit : null,
      token:
        rawToken && rawToken.length > 0 && rawToken.length <= MAX_HASH_TOKEN_BYTES
          ? rawToken
          : null,
      isLegacy: false,
    };
  }

  return { view: 'landing', kitSlug: null, token: null, isLegacy: false };
}

/**
 * Formats canonical hash routes (`#/`, `#/kits`, `#/workbench`, `#/submit`, `#/account`, `#/privacy`).
 */
export function formatHashRoute(route: RouteDescriptor): string {
  if (route.view === 'landing') return '#/';
  if (route.view === 'kits') return '#/kits';
  if (route.view === 'submit') return '#/submit';
  if (route.view === 'account') return '#/account';
  if (route.view === 'privacy') return '#/privacy';

  const params = new URLSearchParams();
  if (route.token && route.token.length <= MAX_HASH_TOKEN_BYTES) {
    params.set('t', route.token);
  } else if (route.kitSlug && KIT_SLUG_REGEX.test(route.kitSlug)) {
    params.set('kit', route.kitSlug);
  }

  const query = params.toString();
  return query ? `#/workbench?${query}` : '#/workbench';
}
