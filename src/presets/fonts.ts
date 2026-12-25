import type { FontPairing } from './types';

export const FONT_PAIRINGS: FontPairing[] = [
  {
    id: 'swiss-grotesque',
    name: 'Swiss Neo-Grotesque',
    vibe: 'Neutral, clinical, ultra-legible UI standard',
    headingFont: 'Inter',
    bodyFont: 'Inter',
    monoFont: 'JetBrains Mono',
    headingCss: '"Inter", system-ui, -apple-system, sans-serif',
    bodyCss: '"Inter", system-ui, -apple-system, sans-serif',
    monoCss: '"JetBrains Mono", ui-monospace, monospace',
    headingTracking: '-0.02em',
  },
  {
    id: 'geometric-product',
    name: 'Geometric Product',
    vibe: 'Refined geometric headings with crisp body clarity',
    headingFont: 'Plus Jakarta Sans',
    bodyFont: 'Inter',
    monoFont: 'JetBrains Mono',
    headingCss: '"Plus Jakarta Sans", "Inter", system-ui, sans-serif',
    bodyCss: '"Inter", system-ui, -apple-system, sans-serif',
    monoCss: '"JetBrains Mono", ui-monospace, monospace',
    headingTracking: '-0.025em',
  },
  {
    id: 'technical-plex',
    name: 'Technical Precision',
    vibe: 'Engineered, authoritative IBM Plex system',
    headingFont: 'IBM Plex Sans',
    bodyFont: 'IBM Plex Sans',
    monoFont: 'IBM Plex Mono',
    headingCss: '"IBM Plex Sans", system-ui, sans-serif',
    bodyCss: '"IBM Plex Sans", system-ui, sans-serif',
    monoCss: '"IBM Plex Mono", ui-monospace, monospace',
    headingTracking: '-0.015em',
  },
  {
    id: 'editorial-software',
    name: 'Editorial Software',
    vibe: 'Warm optical serif headers paired with crisp sans UI',
    headingFont: 'Newsreader',
    bodyFont: 'Inter',
    monoFont: 'JetBrains Mono',
    headingCss: '"Newsreader", Georgia, serif',
    bodyCss: '"Inter", system-ui, -apple-system, sans-serif',
    monoCss: '"JetBrains Mono", ui-monospace, monospace',
    headingTracking: '-0.015em',
  },
  {
    id: 'modern-display',
    name: 'Modern Technical',
    vibe: 'Architectural Space Grotesk titles with DM Sans body',
    headingFont: 'Space Grotesk',
    bodyFont: 'DM Sans',
    monoFont: 'JetBrains Mono',
    headingCss: '"Space Grotesk", system-ui, sans-serif',
    bodyCss: '"DM Sans", system-ui, sans-serif',
    monoCss: '"JetBrains Mono", ui-monospace, monospace',
    headingTracking: '-0.03em',
  },
];

export function getFontPairing(id: FontPairing['id']): FontPairing {
  return FONT_PAIRINGS.find((f) => f.id === id) ?? FONT_PAIRINGS[0];
}
