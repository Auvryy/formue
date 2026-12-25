import { useEffect, useState } from 'react';
import { DEFAULT_CONFIG, type TasteConfig } from '../presets';
import { formatHashRoute, parseHashRoute } from '../core/routeCodec';
import { decodeTasteToken, encodeTasteToken } from '../core/urlCodec';

export function useTasteConfig(syncToUrl = true) {
  const [config, setConfig] = useState<TasteConfig>(() => {
    if (typeof window !== 'undefined') {
      const parsed = parseHashRoute(window.location.hash);
      if (parsed.token) {
        const decoded = decodeTasteToken(parsed.token);
        if (decoded) return decoded;
      }
    }
    return structuredClone(DEFAULT_CONFIG);
  });

  useEffect(() => {
    if (!syncToUrl) return;
    const token = encodeTasteToken(config);
    const nextHash = formatHashRoute({ view: 'workbench', token });
    if (nextHash && window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash);
    }
  }, [config, syncToUrl]);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashRoute(window.location.hash);
      if (parsed.token) {
        const decoded = decodeTasteToken(parsed.token);
        if (decoded) setConfig(decoded);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const resetConfig = () => {
    setConfig(structuredClone(DEFAULT_CONFIG));
  };

  return { config, setConfig, resetConfig };
}
