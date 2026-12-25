import type { DensityPreset } from './types';

export const DENSITY_PRESETS: DensityPreset[] = [
  {
    id: 'compact',
    name: 'Compact',
    description: 'Tight 4px/8px rhythm for data-dense power-user dashboards and tables.',
    scaleSummary: '12px pad · 32px row · 12px gap',
    cardPaddingPx: 12,
    sectionGapPx: 12,
    rowHeightPx: 32,
    controlHeightPx: 32,
    containerPaddingPx: 16,
    specRule:
      'Enforce Compact density on a strict 4px/8px scale using `p-card` (12px), `gap-section` (12px), 32px table rows and inputs, and 16px page gutters.',
  },
  {
    id: 'comfortable',
    name: 'Comfortable',
    description: 'Balanced everyday SaaS rhythm with clear visual scanning.',
    scaleSummary: '20px pad · 44px row · 20px gap',
    cardPaddingPx: 20,
    sectionGapPx: 20,
    rowHeightPx: 44,
    controlHeightPx: 36,
    containerPaddingPx: 24,
    specRule:
      'Enforce Comfortable density on a strict 4px/8px scale using `p-card` (20px), `gap-section` (20px), 44px table rows, 36px inputs/buttons, and 24px page gutters.',
  },
  {
    id: 'spacious',
    name: 'Spacious',
    description: 'Generous padding and calm vertical rhythm for editorial applications.',
    scaleSummary: '28px pad · 56px row · 28px gap',
    cardPaddingPx: 28,
    sectionGapPx: 28,
    rowHeightPx: 56,
    controlHeightPx: 40,
    containerPaddingPx: 32,
    specRule:
      'Enforce Spacious density on a strict 4px/8px scale using `p-card` (28px), `gap-section` (28px), 56px table rows, 40px inputs/buttons, and 32px page gutters.',
  },
];

export function getDensityPreset(id: DensityPreset['id']): DensityPreset {
  return DENSITY_PRESETS.find((p) => p.id === id) ?? DENSITY_PRESETS[1];
}
