import type { ThemePreset, ThemeStyleId } from './types';

export const THEME_PRESETS: ReadonlyArray<ThemePreset> = [
  {
    id: 'minimalist',
    name: 'Minimalist',
    shortLabel: 'Minimal',
    defaultCard: 'crisp-border',
    defaultControl: 'subtle',
    specRule:
      'Keep surfaces flat and editorial with crisp 1px hairline borders (`border-line`), quiet elevation, and disciplined typographic contrast.',
    cssHint: 'bg-surface border border-line shadow-none',
  },
  {
    id: 'tonal',
    name: 'Soft Tonal',
    shortLabel: 'Tonal',
    defaultCard: 'flat-tint',
    defaultControl: 'pill',
    specRule:
      'Apply soft tonal surface tinting toward `accent`, 18px rounded containers, pill buttons and chips, and soft tonal lift.',
    cssHint: 'rounded-[18px] bg-surface border border-line/60 shadow-sm',
  },
  {
    id: 'skeuomorphic',
    name: 'Skeuomorphic',
    shortLabel: 'Skeuo',
    defaultCard: 'soft-elevated',
    defaultControl: 'subtle',
    specRule:
      'Use tactile top-edge bevel highlights, gentle vertical surface sheen gradients, crisp framed borders, and softly recessed inputs.',
    cssHint: 'border border-line bg-surface shadow-sm',
  },
  {
    id: 'neubrutalist',
    name: 'Neubrutalist',
    shortLabel: 'Brutalist',
    defaultCard: 'brutalist',
    defaultControl: 'sharp',
    specRule:
      'Enforce 0px square corners, heavy 2px `border-ink` outlines, hard zero-blur 4px offset shadows, and crisp 2px active press translation.',
    cssHint: 'rounded-none border-2 border-ink bg-surface shadow-card',
  },
  {
    id: 'glassmorphic',
    name: 'Glassmorphic',
    shortLabel: 'Glass',
    defaultCard: 'crisp-border',
    defaultControl: 'rounded',
    specRule:
      'Layer translucent frosted panels (`backdrop-blur-md`) over a soft accent-tinted ambient backdrop with crisp luminous borders and readable ink contrast.',
    cssHint: 'bg-surface/75 backdrop-blur-md border border-line',
  },
  {
    id: 'bento',
    name: 'Soft Bento',
    shortLabel: 'Bento',
    defaultCard: 'flat-tint',
    defaultControl: 'rounded',
    specRule:
      'Compose plush 20px squircle modular tiles with matte tonal fills, 14px rounded inner media frames, and calm airy elevation.',
    cssHint: 'rounded-[20px] bg-surface-muted border border-line/70 shadow-sm',
  },
  {
    id: 'claymorphic',
    name: 'Playful Clay',
    shortLabel: 'Clay',
    defaultCard: 'soft-elevated',
    defaultControl: 'pill',
    specRule:
      'Build inflated 22px pillow containers with soft outer-and-inner shading, 16px chunky bottom-lip buttons, and plush rounded inputs.',
    cssHint: 'rounded-[22px] bg-surface border border-line/50 shadow-md',
  },
  {
    id: 'terminal',
    name: 'Retro Terminal',
    shortLabel: 'Terminal',
    defaultCard: 'crisp-border',
    defaultControl: 'sharp',
    specRule:
      'Enforce 0px architectural corners, monospace typography across headings, controls, and badges, hairline grid framing, and inverted active states.',
    cssHint: 'rounded-none font-mono border border-line bg-surface',
  },
];

export function getThemePreset(id?: ThemeStyleId): ThemePreset {
  return THEME_PRESETS.find((t) => t.id === id) ?? THEME_PRESETS[0];
}
