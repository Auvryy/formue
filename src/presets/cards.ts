import type { CardPreset } from './types';

export const CARD_PRESETS: CardPreset[] = [
  {
    id: 'crisp-border',
    name: 'Crisp 1px Border',
    shortLabel: '1px Border',
    description: 'Flat surface elevated only by a sharp 1px structural hairline.',
    radiusPx: 8,
    specRule:
      'Style cards with `bg-surface`, a crisp 1px border (`border border-line`), `rounded-card` (8px), and `shadow-none`.',
    cssHint: 'rounded-card border border-line bg-surface shadow-none',
  },
  {
    id: 'flat-tint',
    name: 'Flat Surface Tint',
    shortLabel: 'Flat Tint',
    description: 'Borderless muted surface contrast that separates regions calmly.',
    radiusPx: 10,
    specRule:
      'Style cards as borderless containers using `bg-surface-muted` with `rounded-card` (10px), `border-0`, and `shadow-none`.',
    cssHint: 'rounded-card border-0 bg-surface-muted shadow-none',
  },
  {
    id: 'soft-elevated',
    name: 'Soft Elevated',
    shortLabel: 'Soft Elevated',
    description: 'Crisp single-stop hairline elevation paired with a whisper-thin 1px border.',
    radiusPx: 10,
    specRule:
      'Style cards with `bg-surface`, a crisp 1px border (`border border-line`), `rounded-card` (10px), and tight single-stop `shadow-xs` hairline elevation via `shadow-card` (zero heavy blur or glow).',
    cssHint: 'rounded-card border border-line bg-surface shadow-card',
  },
  {
    id: 'brutalist',
    name: 'Brutalist Hard-Edge',
    shortLabel: 'Hard-Edge',
    description: 'Zero-radius architectural blocks with crisp solid borders and hard offset.',
    radiusPx: 0,
    specRule:
      'Style cards with `rounded-card` (0px), a crisp high-contrast solid border (`border border-ink`), `bg-surface`, and a tokenized 3px zero-blur hard-offset `shadow-card`.',
    cssHint: 'rounded-card border border-ink bg-surface shadow-card',
  },
  {
    id: 'minimal-hairline',
    name: 'Minimal Hairline Divider',
    shortLabel: 'Hairline',
    description: 'Frameless editorial blocks separated strictly by 1px top rules.',
    radiusPx: 0,
    specRule:
      'Avoid boxed card chrome. Render content directly on `bg-canvas` separated by 1px top hairline dividers (`border-t border-line`) and generous vertical breathing room.',
    cssHint: 'rounded-none border-t border-line border-x-0 border-b-0 bg-transparent px-0 shadow-none',
  },
];

export function getCardPreset(id: CardPreset['id']): CardPreset {
  return CARD_PRESETS.find((p) => p.id === id) ?? CARD_PRESETS[0];
}
