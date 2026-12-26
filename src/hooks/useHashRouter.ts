import { useCallback, useEffect, useState } from 'react';
import {
  formatHashRoute,
  parseHashRoute,
  type AppView,
  type ParsedHashRoute,
  type RouteDescriptor,
} from '../core/routeCodec';

function readCurrentRoute(): ParsedHashRoute {
  if (typeof window === 'undefined') {
    return {
      view: 'landing',
      kitSlug: null,
      addonSlug: null,
      creatorHandle: null,
      token: null,
      isLegacy: false,
    };
  }
  return parseHashRoute(window.location.hash);
}

export function useHashRouter() {
  const [route, setRoute] = useState<ParsedHashRoute>(readCurrentRoute);

  useEffect(() => {
    const sync = () => setRoute(readCurrentRoute());
    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', sync);
    return () => {
      window.removeEventListener('hashchange', sync);
      window.removeEventListener('popstate', sync);
    };
  }, []);

  const navigate = useCallback((next: RouteDescriptor, options?: { replace?: boolean }) => {
    const nextHash = formatHashRoute(next);
    if (typeof window !== 'undefined') {
      const targetUrl =
        next.view === 'landing'
          ? `${window.location.pathname}${window.location.search}#/`
          : `${window.location.pathname}${window.location.search}${nextHash}`;
      if (options?.replace) {
        window.history.replaceState(null, '', targetUrl);
      } else {
        window.history.pushState(null, '', targetUrl);
      }
      if (!options?.replace) {
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      }
    }
    setRoute(parseHashRoute(nextHash));
  }, []);

  const replaceHash = useCallback((next: RouteDescriptor) => {
    const nextHash = formatHashRoute(next);
    if (typeof window !== 'undefined' && window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash);
    }
  }, []);

  const goHome = useCallback(() => navigate({ view: 'landing' }), [navigate]);
  const goKits = useCallback(() => navigate({ view: 'kits' }), [navigate]);
  const goKitDetail = useCallback(
    (kitSlug: string) => navigate({ view: 'kit-detail', kitSlug }),
    [navigate]
  );
  const goCreator = useCallback(
    (creatorHandle: string) => navigate({ view: 'creator', creatorHandle }),
    [navigate]
  );
  const goSubmit = useCallback(() => navigate({ view: 'submit' }), [navigate]);
  const goAccount = useCallback(() => navigate({ view: 'account' }), [navigate]);
  const goPrivacy = useCallback(() => navigate({ view: 'privacy' }), [navigate]);
  const goWorkbench = useCallback(
    (kitSlug?: string | null) =>
      navigate({ view: 'workbench', kitSlug: kitSlug ?? null }),
    [navigate]
  );

  return {
    route,
    view: route.view as AppView,
    navigate,
    replaceHash,
    goHome,
    goKits,
    goKitDetail,
    goCreator,
    goSubmit,
    goAccount,
    goPrivacy,
    goWorkbench,
  };
}
