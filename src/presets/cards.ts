import type { CardPreset } from './types';

export const CARD_PRESETS: CardPreset[] = [
  {
    id: 'crisp-border',
    name: 'Crisp 1px Border',
    shortLabel: '1px Border',
    description: 'Flat surface elevated only by a sharp 1px structural hairline.',
    radiusPx: 8,
    specRule:
      'Style cards with the primary surface background, a crisp 1px solid border (`var(--border)`), 8px border-radius, and zero drop shadow.',
    cssHint: 'rounded-lg border bg-[var(--surface)] shadow-none',
  },
  {
    id: 'flat-tint',
    name: 'Flat Surface Tint',
    shortLabel: 'Flat Tint',
    description: 'Borderless muted surface contrast that separates regions calmly.',
    radiusPx: 10,
    specRule:
      'Style cards as borderless containers using the muted surface tint (`var(--muted)`) with 10px radius and zero shadows or outer borders.',
    cssHint: 'rounded-[10px] border-0 bg-[var(--muted)]',
  },
  {
    id: 'soft-elevated',
    name: 'Soft Elevated',
    shortLabel: 'Soft Elevated',
    description: 'Subtle layered ambient shadow paired with a whisper-thin border.',
    radiusPx: 10,
    specRule:
      'Style cards with surface background, a subtle 1px border, 10px radius, and a tight multi-stop ambient shadow (no heavy blur or colored glow).',
    cssHint: 'rounded-[10px] border bg-[var(--surface)] shadow-sm',
  },
  {
    id: 'brutalist',
    name: 'Brutalist Hard-Edge',
    shortLabel: 'Hard-Edge',
    description: 'Zero-radius architectural blocks with 1.5px borders and hard offset.',
    radiusPx: 0,
    specRule:
      'Style cards with 0px border-radius, 1.5px high-contrast solid border, and a crisp 3px solid hard-offset shadow (zero blur).',
    cssHint: 'rounded-none border-[1.5px] bg-[var(--surface)] shadow-[3px_3px_0_var(--border)]',
  },
  {
    id: 'minimal-hairline',
    name: 'Minimal Hairline Divider',
    shortLabel: 'Hairline',
    description: 'Frameless editorial blocks separated strictly by 1px top rules.',
    radiusPx: 0,
    specRule:
      'Avoid boxed card chrome. Render content directly on the canvas background separated by 1px top hairline dividers (`border-t`) and generous vertical breathing room.',
    cssHint: 'rounded-none border-t border-x-0 border-b-0 bg-transparent px-0',
  },
];

export function getCardPreset(id: CardPreset['id']): CardPreset {
  return CARD_PRESETS.find((p) => p.id === id) ?? CARD_PRESETS[0];
}
