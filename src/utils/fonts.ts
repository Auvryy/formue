import type { FontPairingId } from '../presets/types';

/**
 * Static hardcoded allowlist of extra workbench Google Font pairings.
 * Landing (`#/`) and Gallery (`#/kits`) load only Inter, JetBrains Mono, and Newsreader;
 * extra workbench pairings are lazy-loaded strictly on workbench entry.
 */
const WORKBENCH_FONT_URLS: Partial<Record<FontPairingId, string>> = {
  'geometric-product':
    'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600&display=swap',
  'technical-plex':
    'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600&display=swap',
  'modern-display':
    'https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=Space+Grotesk:wght@500;600&display=swap',
  'monograph-instrument':
    'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap',
  'tactile-fraunces':
    'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap',
  'placard-archivo':
    'https://fonts.googleapis.com/css2?family=Archivo:wght@500;600;700&family=DM+Sans:wght@400;500;600&display=swap',
};

const loadedIds = new Set<FontPairingId>();

export function ensureFontPairingLoaded(id: FontPairingId): void {
  if (typeof document === 'undefined') return;
  if (loadedIds.has(id)) return;
  const href = WORKBENCH_FONT_URLS[id];
  if (!href) {
    loadedIds.add(id);
    return;
  }

  const existing = document.querySelector(`link[data-formue-font="${id}"]`);
  if (existing) {
    loadedIds.add(id);
    return;
  }

  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = href;
  link.setAttribute('data-formue-font', id);
  document.head.appendChild(link);
  loadedIds.add(id);
}

export function ensureAllWorkbenchFontsLoaded(): void {
  (Object.keys(WORKBENCH_FONT_URLS) as FontPairingId[]).forEach((id) => {
    ensureFontPairingLoaded(id);
  });
}
