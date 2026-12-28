export type SidebarPresetId =
  | 'flush-left'
  | 'floating-rail'
  | 'compact-icon'
  | 'topbar-only';

export type CardPresetId =
  | 'crisp-border'
  | 'flat-tint'
  | 'soft-elevated'
  | 'brutalist'
  | 'minimal-hairline';

export type TablePresetId =
  | 'hairline-rows'
  | 'zebra-striped'
  | 'bordered-grid'
  | 'card-row';

export type ControlPresetId = 'sharp' | 'subtle' | 'rounded' | 'pill';

export type DensityId = 'compact' | 'comfortable' | 'spacious';

export type FontPairingId =
  | 'swiss-grotesque'
  | 'geometric-product'
  | 'technical-plex'
  | 'editorial-software'
  | 'modern-display'
  | 'monograph-instrument'
  | 'tactile-fraunces'
  | 'placard-archivo';

export type PreviewViewId = 'dashboard' | 'table' | 'settings';

export type PageTemplateId =
  | 'overview'
  | 'storefront'
  | 'inventory'
  | 'tasks'
  | 'ledger'
  | 'pipeline'
  | 'inbox'
  | 'calendar'
  | 'docs'
  | 'settings';

export type PageTemplateCategory = 'operations' | 'commerce' | 'workflow' | 'knowledge';

export interface PageTemplateMeta {
  id: PageTemplateId;
  label: string;
  shortLabel: string;
  category: PageTemplateCategory;
}

export type LookMotifId =
  | 'hairline'
  | 'tonal-orb'
  | 'bevel-dial'
  | 'brutal-block'
  | 'glass-pane'
  | 'bento-grid'
  | 'clay-pill'
  | 'terminal-grid';

export interface LookPreset {
  id: string;
  name: string;
  polarity: ThemeMode;
  theme: ThemeStyleId;
  paletteId: string;
  fontPairing: FontPairingId;
  card: CardPresetId;
  control: ControlPresetId;
  motif: LookMotifId;
}

export type ThemeMode = 'dark' | 'light';

export type ThemeStyleId =
  | 'minimalist'
  | 'tonal'
  | 'skeuomorphic'
  | 'neubrutalist'
  | 'glassmorphic'
  | 'bento'
  | 'claymorphic'
  | 'terminal';

export interface ThemePreset {
  id: ThemeStyleId;
  name: string;
  shortLabel: string;
  defaultCard: CardPresetId;
  defaultControl: ControlPresetId;
  specRule: string;
  cssHint: string;
}

export interface ColorTokens {
  accent: string;
  bg: string;
  surface: string;
  muted: string;
  border: string;
  text: string;
  textMuted: string;
  success: string;
  warning: string;
  danger: string;
}

export interface DualModeColors {
  light: ColorTokens;
  dark: ColorTokens;
}

export interface SidebarPreset {
  id: SidebarPresetId;
  name: string;
  shortLabel: string;
  description: string;
  widthPx: number;
  specRule: string;
  cssHint: string;
}

export interface CardPreset {
  id: CardPresetId;
  name: string;
  shortLabel: string;
  description: string;
  radiusPx: number;
  specRule: string;
  cssHint: string;
}

export interface TablePreset {
  id: TablePresetId;
  name: string;
  shortLabel: string;
  description: string;
  specRule: string;
  cssHint: string;
}

export interface ControlPreset {
  id: ControlPresetId;
  name: string;
  shortLabel: string;
  description: string;
  buttonRadiusPx: number;
  inputRadiusPx: number;
  badgeRadiusPx: number;
  specRule: string;
}

export interface DensityPreset {
  id: DensityId;
  name: string;
  description: string;
  scaleSummary: string;
  cardPaddingPx: number;
  sectionGapPx: number;
  rowHeightPx: number;
  controlHeightPx: number;
  containerPaddingPx: number;
  specRule: string;
}

export interface FontPairing {
  id: FontPairingId;
  name: string;
  vibe: string;
  headingFont: string;
  bodyFont: string;
  monoFont: string;
  headingCss: string;
  bodyCss: string;
  monoCss: string;
  headingTracking: string;
}

export interface ColorPalettePreset {
  id: string;
  name: string;
  description: string;
  colors: DualModeColors;
}

export interface AntiTasteRule {
  id: string;
  label: string;
  shortRule: string;
  category: 'visual' | 'motion' | 'layout' | 'content';
  defaultEnabled: boolean;
}

export interface TasteConfig {
  sidebar: SidebarPresetId;
  card: CardPresetId;
  table: TablePresetId;
  control: ControlPresetId;
  density: DensityId;
  fontPairing: FontPairingId;
  paletteId: string;
  colors: DualModeColors;
  previewMode: ThemeMode;
  bannedRuleIds: string[];
  customBans: string[];
  importedMode: boolean;
  activeKitSlug: string | null;
  forkedFrom: string | null;
  activeAddonSlug?: string | null;
  selectedBlocks?: string[];
  theme?: ThemeStyleId;
}
