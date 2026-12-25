import type { SidebarPreset } from './types';

export const SIDEBAR_PRESETS: SidebarPreset[] = [
  {
    id: 'flush-left',
    name: 'Flush Left Bordered',
    shortLabel: 'Flush Left',
    description: 'Full-height docked navigation rail separated by a crisp 1px border.',
    widthPx: 224,
    specRule:
      'Use a fixed 224px full-height left sidebar flush to the viewport edge with a 1px right hairline border (`border-r`) and sticky top workspace header.',
    cssHint: 'w-56 shrink-0 border-r bg-[var(--surface)]',
  },
  {
    id: 'floating-rail',
    name: 'Floating Rail',
    shortLabel: 'Floating Rail',
    description: 'Inset detached sidebar panel with 12px outer gutter and rounded frame.',
    widthPx: 220,
    specRule:
      'Render a detached 220px left sidebar inset by 12px from the viewport edges with rounded corners, 1px hairline border, and distinct surface contrast against the canvas.',
    cssHint: 'm-3 w-55 shrink-0 rounded-xl border bg-[var(--surface)]',
  },
  {
    id: 'compact-icon',
    name: 'Compact Icon-Only',
    shortLabel: 'Icon Rail',
    description: 'Slim 60px icon navigation rail maximizing horizontal workspace area.',
    widthPx: 60,
    specRule:
      'Use a 60px icon-only left navigation rail with centered 36px hit targets, crisp active indicator pills, and accessible tooltips on hover/focus.',
    cssHint: 'w-15 shrink-0 border-r flex flex-col items-center py-3',
  },
  {
    id: 'topbar-only',
    name: 'Topbar-Only Navigation',
    shortLabel: 'Topbar Only',
    description: 'Single-row horizontal top navigation with zero left sidebar chrome.',
    widthPx: 0,
    specRule:
      'Omit left sidebars entirely. Place primary navigation links inline inside a 56px sticky top bar with a 1px bottom border and full-width workspace content below.',
    cssHint: 'h-14 w-full border-b px-6 flex items-center justify-between',
  },
];

export function getSidebarPreset(id: SidebarPreset['id']): SidebarPreset {
  return SIDEBAR_PRESETS.find((p) => p.id === id) ?? SIDEBAR_PRESETS[0];
}
