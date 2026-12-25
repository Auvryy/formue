import type { ControlPreset } from './types';

export const CONTROL_PRESETS: ControlPreset[] = [
  {
    id: 'sharp',
    name: 'Sharp (2px)',
    shortLabel: 'Sharp',
    description: 'Utilitarian technical corners with 2px radius across buttons and inputs.',
    buttonRadiusPx: 2,
    inputRadiusPx: 2,
    badgeRadiusPx: 2,
    specRule:
      'Use sharp 2px corner tokens (`rounded-button`, `rounded-input`, `rounded-badge`) across all buttons, text inputs, selects, and status tags.',
  },
  {
    id: 'subtle',
    name: 'Subtle (6px)',
    shortLabel: 'Subtle',
    description: 'Crisp everyday software feel with 6px radius for controls.',
    buttonRadiusPx: 6,
    inputRadiusPx: 6,
    badgeRadiusPx: 4,
    specRule:
      'Use subtle 6px corner tokens (`rounded-button`, `rounded-input`) on buttons and form inputs, and 4px (`rounded-badge`) on compact status badges.',
  },
  {
    id: 'rounded',
    name: 'Rounded (10px)',
    shortLabel: 'Rounded',
    description: 'Friendly modern geometry with 10px radius for interactive elements.',
    buttonRadiusPx: 10,
    inputRadiusPx: 10,
    badgeRadiusPx: 6,
    specRule:
      'Use 10px corner tokens (`rounded-button`, `rounded-input`) across primary/secondary buttons, inputs, and dropdowns, and 6px (`rounded-badge`) on tags.',
  },
  {
    id: 'pill',
    name: 'Pill (Full)',
    shortLabel: 'Pill',
    description: 'Full-capsule buttons and badges paired with soft 12px inputs.',
    buttonRadiusPx: 9999,
    inputRadiusPx: 12,
    badgeRadiusPx: 9999,
    specRule:
      'Use full pill corners (`rounded-button`, `rounded-badge`) for buttons, filter tabs, and status badges, paired with 12px corners (`rounded-input`) on text inputs and selects.',
  },
];

export function getControlPreset(id: ControlPreset['id']): ControlPreset {
  return CONTROL_PRESETS.find((p) => p.id === id) ?? CONTROL_PRESETS[1];
}
