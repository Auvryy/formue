import type { TablePreset } from './types';

export const TABLE_PRESETS: TablePreset[] = [
  {
    id: 'hairline-rows',
    name: 'Clean Hairline Rows',
    shortLabel: 'Hairline Rows',
    description: 'Open editorial rows separated by crisp 1px horizontal dividers.',
    specRule:
      'Render tables with transparent headers, crisp 1px horizontal row dividers (`divide-y divide-line`), zero vertical cell lines, and tabular numerals (`tabular-nums`).',
    cssHint: 'w-full border-collapse divide-y divide-line border-y border-line',
  },
  {
    id: 'zebra-striped',
    name: 'Zebra Striped',
    shortLabel: 'Zebra Striped',
    description: 'Alternating subtle tinted bands for horizontal scanning.',
    specRule:
      'Render tables with `bg-surface-muted` headers and subtle alternating row tint (`even:bg-surface-muted/60`) without heavy vertical grid lines.',
    cssHint: 'w-full [&_tbody_tr:nth-child(even)]:bg-surface-muted/60',
  },
  {
    id: 'bordered-grid',
    name: 'Bordered Grid',
    shortLabel: 'Bordered Grid',
    description: 'Spreadsheet-grade precision with crisp 1px borders around every cell.',
    specRule:
      'Render tables as an enclosed 1px bordered grid (`border border-line`) with explicit cell borders and a `bg-surface-muted` sticky header row.',
    cssHint: 'w-full border border-line [&_th]:border [&_th]:border-line [&_td]:border [&_td]:border-line',
  },
  {
    id: 'card-row',
    name: 'Card-Row List',
    shortLabel: 'Card-Row',
    description: 'Detached individual row cards with 8px vertical separation.',
    specRule:
      'Style each table row as an independent `bg-surface` card separated by an 8px vertical gap (`border-separate border-spacing-y-2`) with `rounded-card` row caps.',
    cssHint: 'w-full border-separate border-spacing-y-2',
  },
];

export function getTablePreset(id: TablePreset['id']): TablePreset {
  return TABLE_PRESETS.find((p) => p.id === id) ?? TABLE_PRESETS[0];
}
