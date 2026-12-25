import { useEffect, useState } from 'react';
import {
  CARD_PRESETS,
  CONTROL_PRESETS,
  DEFAULT_CONFIG,
  DENSITY_PRESETS,
  FONT_PAIRINGS,
  SIDEBAR_PRESETS,
  TABLE_PRESETS,
  type TasteConfig,
} from '../presets';

const HASH_PREFIX = '#t=';

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(encoded: string): string {
  const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function encodeConfigToHash(config: TasteConfig): string {
  try {
    return `${HASH_PREFIX}${toBase64Url(JSON.stringify(config))}`;
  } catch {
    return '';
  }
}

export function decodeConfigFromHash(hash: string): TasteConfig | null {
  if (!hash || !hash.startsWith(HASH_PREFIX)) return null;
  try {
    const raw = fromBase64Url(hash.slice(HASH_PREFIX.length));
    const parsed = JSON.parse(raw) as Partial<TasteConfig>;
    if (!parsed || typeof parsed !== 'object') return null;

    const sidebarValid = SIDEBAR_PRESETS.some((p) => p.id === parsed.sidebar);
    const cardValid = CARD_PRESETS.some((p) => p.id === parsed.card);
    const tableValid = TABLE_PRESETS.some((p) => p.id === parsed.table);
    const controlValid = CONTROL_PRESETS.some((p) => p.id === parsed.control);
    const densityValid = DENSITY_PRESETS.some((p) => p.id === parsed.density);
    const fontValid = FONT_PAIRINGS.some((p) => p.id === parsed.fontPairing);

    return {
      sidebar: sidebarValid && parsed.sidebar ? parsed.sidebar : DEFAULT_CONFIG.sidebar,
      card: cardValid && parsed.card ? parsed.card : DEFAULT_CONFIG.card,
      table: tableValid && parsed.table ? parsed.table : DEFAULT_CONFIG.table,
      control: controlValid && parsed.control ? parsed.control : DEFAULT_CONFIG.control,
      density: densityValid && parsed.density ? parsed.density : DEFAULT_CONFIG.density,
      fontPairing: fontValid && parsed.fontPairing ? parsed.fontPairing : DEFAULT_CONFIG.fontPairing,
      paletteId: typeof parsed.paletteId === 'string' ? parsed.paletteId : DEFAULT_CONFIG.paletteId,
      colors: {
        light: { ...DEFAULT_CONFIG.colors.light, ...(parsed.colors?.light ?? {}) },
        dark: { ...DEFAULT_CONFIG.colors.dark, ...(parsed.colors?.dark ?? {}) },
      },
      previewMode: parsed.previewMode === 'light' || parsed.previewMode === 'dark'
        ? parsed.previewMode
        : DEFAULT_CONFIG.previewMode,
      bannedRuleIds: Array.isArray(parsed.bannedRuleIds)
        ? parsed.bannedRuleIds.filter((id): id is string => typeof id === 'string')
        : [...DEFAULT_CONFIG.bannedRuleIds],
      customBans: Array.isArray(parsed.customBans)
        ? parsed.customBans.filter((b): b is string => typeof b === 'string')
        : [],
    };
  } catch {
    return null;
  }
}

export function useTasteConfig(syncToUrl = true) {
  const [config, setConfig] = useState<TasteConfig>(() => {
    if (typeof window !== 'undefined') {
      const fromHash = decodeConfigFromHash(window.location.hash);
      if (fromHash) return fromHash;
    }
    return structuredClone(DEFAULT_CONFIG);
  });

  useEffect(() => {
    if (!syncToUrl) return;
    const hash = encodeConfigToHash(config);
    if (hash && window.location.hash !== hash) {
      window.history.replaceState(null, '', hash);
    }
  }, [config, syncToUrl]);

  useEffect(() => {
    const onHashChange = () => {
      const decoded = decodeConfigFromHash(window.location.hash);
      if (decoded) setConfig(decoded);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const resetConfig = () => {
    setConfig(structuredClone(DEFAULT_CONFIG));
  };

  return { config, setConfig, resetConfig };
}
