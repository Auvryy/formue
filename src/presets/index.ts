import { DEFAULT_BANNED_IDS } from './antiTaste';
import { COLOR_PALETTES } from './palettes';
import type { TasteConfig } from './types';

export * from './types';
export * from './sidebars';
export * from './cards';
export * from './tables';
export * from './controls';
export * from './density';
export * from './fonts';
export * from './palettes';
export * from './antiTaste';
export * from './blocks';
export * from './themes';
export * from './pageTemplates';
export * from './looks';

export const DEFAULT_CONFIG: TasteConfig = {
  sidebar: 'floating-rail',
  card: 'crisp-border',
  table: 'hairline-rows',
  control: 'subtle',
  density: 'comfortable',
  fontPairing: 'swiss-grotesque',
  paletteId: COLOR_PALETTES[0].id,
  colors: structuredClone(COLOR_PALETTES[0].colors),
  previewMode: 'light',
  bannedRuleIds: [...DEFAULT_BANNED_IDS],
  customBans: [],
  importedMode: false,
  activeKitSlug: null,
  forkedFrom: null,
  activeAddonSlug: null,
  selectedBlocks: [],
  theme: 'minimalist',
};
