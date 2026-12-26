import {
  ANTI_TASTE_RULES,
  CARD_PRESETS,
  COLOR_PALETTES,
  CONTROL_PRESETS,
  DENSITY_PRESETS,
  FONT_PAIRINGS,
  SIDEBAR_PRESETS,
  TABLE_PRESETS,
  VALID_BLOCK_IDS,
  type CardPresetId,
  type ColorTokens,
  type ControlPresetId,
  type DensityId,
  type DualModeColors,
  type FontPairingId,
  type SidebarPresetId,
  type TablePresetId,
  type TasteConfig,
  type ThemeMode,
} from '../presets';
import { auditPaletteContrast, isValidHex, oklabDeltaE } from './color';

export const FORMUE_SCHEMA_VERSION = 'formue/v1' as const;
export const FORMUE_ADDON_SCHEMA_VERSION = 'formue-addon/v1' as const;

export const KIT_SLUG_REGEX = /^[a-z0-9-]{2,48}$/;
export const GITHUB_USERNAME_REGEX = /^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/;
export const MAX_KIT_SUMMARY_LENGTH = 120;
export const MAX_KIT_NAME_LENGTH = 48;
export const MAX_AUTHOR_LENGTH = 39;
export const MAX_CUSTOM_BANS = 5;
export const MAX_CUSTOM_BAN_LENGTH = 100;
export const MAX_ADDON_RULES = 6;
export const MAX_ADDON_RULE_LENGTH = 100;
export const MAX_SELECTED_BLOCKS = 18;

export const DEDUP_MATCHING_PRESET_THRESHOLD = 4;
export const DEDUP_OKLAB_DELTA_E_THRESHOLD = 0.045;

export const VALID_SIDEBAR_IDS = new Set<SidebarPresetId>(SIDEBAR_PRESETS.map((p) => p.id));
export const VALID_CARD_IDS = new Set<CardPresetId>(CARD_PRESETS.map((p) => p.id));
export const VALID_TABLE_IDS = new Set<TablePresetId>(TABLE_PRESETS.map((p) => p.id));
export const VALID_CONTROL_IDS = new Set<ControlPresetId>(CONTROL_PRESETS.map((p) => p.id));
export const VALID_DENSITY_IDS = new Set<DensityId>(DENSITY_PRESETS.map((p) => p.id));
export const VALID_FONT_IDS = new Set<FontPairingId>(FONT_PAIRINGS.map((p) => p.id));
export const VALID_PALETTE_IDS = new Set<string>(COLOR_PALETTES.map((p) => p.id));
export const VALID_RULE_IDS = new Set<string>(ANTI_TASTE_RULES.map((r) => r.id));

const COLOR_TOKEN_KEYS: ReadonlyArray<keyof ColorTokens> = [
  'accent',
  'bg',
  'surface',
  'muted',
  'border',
  'text',
  'textMuted',
  'success',
  'warning',
  'danger',
];

const CORE_VISUAL_TOKENS: ReadonlyArray<keyof ColorTokens> = [
  'bg',
  'surface',
  'border',
  'text',
  'accent',
];

const HEX_LITERAL_RE = /#(?:[0-9A-Fa-f]{3}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})\b/;
const UNSAFE_PLAIN_TEXT_RE = /[\r\n\t\x00-\x1F\x7F]|```|\]\(|https?:\/\/|\bwww\./i;

function isCleanSingleLineText(value: unknown, minLen: number, maxLen: number): value is string {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (trimmed.length < minLen || trimmed.length > maxLen) return false;
  if (UNSAFE_PLAIN_TEXT_RE.test(trimmed)) return false;
  return true;
}

export interface TasteKitConfigV1 {
  sidebar: SidebarPresetId;
  card: CardPresetId;
  table: TablePresetId;
  control: ControlPresetId;
  density: DensityId;
  fontPairing: FontPairingId;
  paletteId: string;
  colors: DualModeColors;
  defaultPreviewMode: ThemeMode;
  bannedRuleIds: string[];
}

export interface TasteKitV1 {
  schema: typeof FORMUE_SCHEMA_VERSION;
  slug: string;
  name: string;
  summary: string;
  author: string;
  license: 'CC0-1.0';
  forkedFrom?: string | null;
  config: TasteKitConfigV1;
}

export interface DomainSkillAddonV1 {
  schema: typeof FORMUE_ADDON_SCHEMA_VERSION;
  slug: string;
  name: string;
  summary: string;
  author: string;
  license: 'CC0-1.0';
  rules: string[];
}

export interface ValidationResult<T> {
  ok: boolean;
  value?: T;
  errors: string[];
}

export interface KitDeltaEResult {
  matchingPresets: number;
  lightMeanDeltaE: number;
  darkMeanDeltaE: number;
  isNearDuplicate: boolean;
}

/**
 * Strips markdown fences, headings, HTML tags, and control characters from a single-line rule.
 */
export function sanitizeCustomRule(input: string, maxLength = MAX_CUSTOM_BAN_LENGTH): string {
  return input
    .replace(/```[^\r\n]*/g, '')
    .replace(/`/g, '')
    .replace(/<[^>]*>/g, '')
    .split(/[\r\n]+/)
    .map((line) => line.replace(/^\s*(?:#{1,6}|[-*>+]+)\s*/g, '').trim())
    .filter(Boolean)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength)
    .trim();
}

export function sanitizeCustomBans(bans: ReadonlyArray<string>): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const raw of bans) {
    if (typeof raw !== 'string') continue;
    const clean = sanitizeCustomRule(raw, MAX_CUSTOM_BAN_LENGTH);
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
    if (out.length >= MAX_CUSTOM_BANS) break;
  }
  return out;
}

export function sanitizeSelectedBlocks(blocks: ReadonlyArray<string> | undefined): string[] {
  if (!Array.isArray(blocks)) return [];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const id of blocks) {
    if (typeof id !== 'string' || !VALID_BLOCK_IDS.has(id) || seen.has(id)) continue;
    seen.add(id);
    out.push(id);
    if (out.length >= MAX_SELECTED_BLOCKS) break;
  }
  return out;
}

/**
 * Returns true if the sidebar preset contradicts an enabled built-in Anti-Taste rule.
 */
export function hasPresetBanContradiction(
  sidebar: SidebarPresetId,
  bannedRuleIds: ReadonlyArray<string>
): boolean {
  return sidebar === 'compact-icon' && bannedRuleIds.includes('no-unlabeled-icons');
}

/**
 * Non-destructive effective rule derivation: preserves React UI state while ensuring
 * compiled SKILL.md, DESIGN.md, and Export Kit JSON never emit contradictory rules.
 */
export function getEffectiveBannedRuleIds(
  config: Pick<TasteConfig, 'sidebar' | 'bannedRuleIds'>
): string[] {
  const seen = new Set<string>();
  const effective: string[] = [];
  for (const id of config.bannedRuleIds) {
    if (!VALID_RULE_IDS.has(id)) continue;
    if (config.sidebar === 'compact-icon' && id === 'no-unlabeled-icons') continue;
    if (seen.has(id)) continue;
    seen.add(id);
    effective.push(id);
  }
  return effective;
}

function validateColorTokens(input: unknown, path: string, errors: string[]): ColorTokens | null {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    errors.push(`${path} must be an object`);
    return null;
  }
  const obj = input as Record<string, unknown>;
  const result = {} as Record<keyof ColorTokens, string>;
  let valid = true;

  for (const key of COLOR_TOKEN_KEYS) {
    const val = obj[key];
    if (!isValidHex(val)) {
      errors.push(`${path}.${key} must be a valid #RRGGBB hex color`);
      valid = false;
    } else {
      result[key] = val.trim().toUpperCase();
    }
  }

  return valid ? (result as ColorTokens) : null;
}

export function validateTasteKit(input: unknown): ValidationResult<TasteKitV1> {
  const errors: string[] = [];
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { ok: false, errors: ['Kit must be a JSON object'] };
  }

  const raw = input as Record<string, unknown>;

  if (raw.schema !== FORMUE_SCHEMA_VERSION) {
    errors.push(`schema must equal "${FORMUE_SCHEMA_VERSION}"`);
  }

  if (typeof raw.slug !== 'string' || !KIT_SLUG_REGEX.test(raw.slug)) {
    errors.push('slug must match ^[a-z0-9-]{2,48}$');
  }

  if (!isCleanSingleLineText(raw.name, 2, MAX_KIT_NAME_LENGTH)) {
    errors.push(
      `name must be single-line plain text (2..${MAX_KIT_NAME_LENGTH} chars, no URLs or markdown)`
    );
  }

  if (!isCleanSingleLineText(raw.summary, 4, MAX_KIT_SUMMARY_LENGTH)) {
    errors.push(
      `summary must be single-line plain text (4..${MAX_KIT_SUMMARY_LENGTH} chars, no URLs or markdown)`
    );
  }

  if (typeof raw.author !== 'string' || !GITHUB_USERNAME_REGEX.test(raw.author.trim())) {
    errors.push('author must be a valid GitHub username (1..39 chars, no consecutive hyphens)');
  }

  if (raw.license !== 'CC0-1.0') {
    errors.push('license must be "CC0-1.0"');
  }

  if (
    raw.forkedFrom !== undefined &&
    raw.forkedFrom !== null &&
    (typeof raw.forkedFrom !== 'string' || !KIT_SLUG_REGEX.test(raw.forkedFrom))
  ) {
    errors.push('forkedFrom must be null or a valid kit slug');
  }

  const cfg = raw.config as Record<string, unknown> | undefined;
  if (!cfg || typeof cfg !== 'object' || Array.isArray(cfg)) {
    errors.push('config must be an object');
    return { ok: false, errors };
  }

  if ('customBans' in cfg || 'importedMode' in cfg) {
    errors.push('kit config must not contain customBans or importedMode');
  }

  if (typeof cfg.sidebar !== 'string' || !VALID_SIDEBAR_IDS.has(cfg.sidebar as SidebarPresetId)) {
    errors.push(`config.sidebar "${String(cfg.sidebar)}" is not a valid SidebarPresetId`);
  }
  if (typeof cfg.card !== 'string' || !VALID_CARD_IDS.has(cfg.card as CardPresetId)) {
    errors.push(`config.card "${String(cfg.card)}" is not a valid CardPresetId`);
  }
  if (typeof cfg.table !== 'string' || !VALID_TABLE_IDS.has(cfg.table as TablePresetId)) {
    errors.push(`config.table "${String(cfg.table)}" is not a valid TablePresetId`);
  }
  if (typeof cfg.control !== 'string' || !VALID_CONTROL_IDS.has(cfg.control as ControlPresetId)) {
    errors.push(`config.control "${String(cfg.control)}" is not a valid ControlPresetId`);
  }
  if (typeof cfg.density !== 'string' || !VALID_DENSITY_IDS.has(cfg.density as DensityId)) {
    errors.push(`config.density "${String(cfg.density)}" is not a valid DensityId`);
  }
  if (
    typeof cfg.fontPairing !== 'string' ||
    !VALID_FONT_IDS.has(cfg.fontPairing as FontPairingId)
  ) {
    errors.push(`config.fontPairing "${String(cfg.fontPairing)}" is not a valid FontPairingId`);
  }
  if (typeof cfg.paletteId !== 'string' || cfg.paletteId.trim().length === 0) {
    errors.push('config.paletteId must be a non-empty string');
  }
  if (cfg.defaultPreviewMode !== 'light' && cfg.defaultPreviewMode !== 'dark') {
    errors.push('config.defaultPreviewMode must be "light" or "dark"');
  }

  const rawColors = cfg.colors as Record<string, unknown> | undefined;
  const light = validateColorTokens(rawColors?.light, 'config.colors.light', errors);
  const dark = validateColorTokens(rawColors?.dark, 'config.colors.dark', errors);

  const bannedRuleIds: string[] = [];
  if (!Array.isArray(cfg.bannedRuleIds)) {
    errors.push('config.bannedRuleIds must be an array');
  } else {
    const seen = new Set<string>();
    for (const id of cfg.bannedRuleIds) {
      if (typeof id !== 'string' || !VALID_RULE_IDS.has(id)) {
        errors.push(`config.bannedRuleIds contains unknown rule "${String(id)}"`);
      } else if (!seen.has(id)) {
        seen.add(id);
        bannedRuleIds.push(id);
      }
    }
  }

  if (
    typeof cfg.sidebar === 'string' &&
    VALID_SIDEBAR_IDS.has(cfg.sidebar as SidebarPresetId) &&
    hasPresetBanContradiction(cfg.sidebar as SidebarPresetId, bannedRuleIds)
  ) {
    errors.push(
      'Contradiction: compact-icon sidebar cannot be combined with no-unlabeled-icons rule'
    );
  }

  if (light && dark) {
    const audit = auditPaletteContrast({ light, dark });
    if (!audit.passing) {
      for (const f of audit.failures) {
        errors.push(
          `WCAG 2.1 AA failure (${f.mode} ${f.label}): ${f.fg} on ${f.bg} is ${f.ratio}:1 (need >= ${f.required}:1)`
        );
      }
    }
  }

  if (errors.length > 0 || !light || !dark) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    errors: [],
    value: {
      schema: FORMUE_SCHEMA_VERSION,
      slug: (raw.slug as string).trim(),
      name: (raw.name as string).trim(),
      summary: (raw.summary as string).trim(),
      author: (raw.author as string).trim(),
      license: 'CC0-1.0',
      forkedFrom: (raw.forkedFrom as string | null | undefined) ?? null,
      config: {
        sidebar: cfg.sidebar as SidebarPresetId,
        card: cfg.card as CardPresetId,
        table: cfg.table as TablePresetId,
        control: cfg.control as ControlPresetId,
        density: cfg.density as DensityId,
        fontPairing: cfg.fontPairing as FontPairingId,
        paletteId: (cfg.paletteId as string).trim(),
        colors: { light, dark },
        defaultPreviewMode: cfg.defaultPreviewMode as ThemeMode,
        bannedRuleIds,
      },
    },
  };
}

export function validateDomainAddon(input: unknown): ValidationResult<DomainSkillAddonV1> {
  const errors: string[] = [];
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { ok: false, errors: ['Addon must be a JSON object'] };
  }

  const raw = input as Record<string, unknown>;
  if (raw.schema !== FORMUE_ADDON_SCHEMA_VERSION) {
    errors.push(`schema must equal "${FORMUE_ADDON_SCHEMA_VERSION}"`);
  }
  if (typeof raw.slug !== 'string' || !KIT_SLUG_REGEX.test(raw.slug)) {
    errors.push('slug must match ^[a-z0-9-]{2,48}$');
  }
  if (!isCleanSingleLineText(raw.name, 2, MAX_KIT_NAME_LENGTH)) {
    errors.push(
      `name must be single-line plain text (2..${MAX_KIT_NAME_LENGTH} chars, no URLs or markdown)`
    );
  }
  if (!isCleanSingleLineText(raw.summary, 4, MAX_KIT_SUMMARY_LENGTH)) {
    errors.push(
      `summary must be single-line plain text (4..${MAX_KIT_SUMMARY_LENGTH} chars, no URLs or markdown)`
    );
  }
  if (typeof raw.author !== 'string' || !GITHUB_USERNAME_REGEX.test(raw.author.trim())) {
    errors.push('author must be a valid GitHub username (1..39 chars, no consecutive hyphens)');
  }
  if (raw.license !== 'CC0-1.0') {
    errors.push('license must be "CC0-1.0"');
  }

  const rules: string[] = [];
  if (!Array.isArray(raw.rules) || raw.rules.length === 0 || raw.rules.length > MAX_ADDON_RULES) {
    errors.push(`rules must contain 1..${MAX_ADDON_RULES} items`);
  } else {
    raw.rules.forEach((rule, index) => {
      if (typeof rule !== 'string') {
        errors.push(`rules[${index}] must be a string`);
        return;
      }
      if (rule.includes('```') || /[\r\n]/.test(rule)) {
        errors.push(`rules[${index}] must be a single line without markdown code fences`);
        return;
      }
      const trimmed = rule.trim();
      if (trimmed.length < 4 || trimmed.length > MAX_ADDON_RULE_LENGTH) {
        errors.push(`rules[${index}] must be 4..${MAX_ADDON_RULE_LENGTH} characters`);
        return;
      }
      if (HEX_LITERAL_RE.test(trimmed)) {
        errors.push(`rules[${index}] must not contain raw hex color literals`);
        return;
      }
      rules.push(trimmed);
    });
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    errors: [],
    value: {
      schema: FORMUE_ADDON_SCHEMA_VERSION,
      slug: (raw.slug as string).trim(),
      name: (raw.name as string).trim(),
      summary: (raw.summary as string).trim(),
      author: (raw.author as string).trim(),
      license: 'CC0-1.0',
      rules,
    },
  };
}

/**
 * Composite OKLab ΔE near-duplicate check across both Light and Dark modes (regardless of defaultPreviewMode).
 */
export function computeKitDeltaE(a: TasteKitConfigV1, b: TasteKitConfigV1): KitDeltaEResult {
  let matchingPresets = 0;
  if (a.sidebar === b.sidebar) matchingPresets += 1;
  if (a.card === b.card) matchingPresets += 1;
  if (a.table === b.table) matchingPresets += 1;
  if (a.control === b.control) matchingPresets += 1;
  if (a.density === b.density) matchingPresets += 1;
  if (a.fontPairing === b.fontPairing) matchingPresets += 1;

  const meanModeDeltaE = (tokensA: ColorTokens, tokensB: ColorTokens): number => {
    let sum = 0;
    for (const key of CORE_VISUAL_TOKENS) {
      sum += oklabDeltaE(tokensA[key], tokensB[key]);
    }
    return sum / CORE_VISUAL_TOKENS.length;
  };

  const lightMeanDeltaE = meanModeDeltaE(a.colors.light, b.colors.light);
  const darkMeanDeltaE = meanModeDeltaE(a.colors.dark, b.colors.dark);

  const isNearDuplicate =
    matchingPresets >= DEDUP_MATCHING_PRESET_THRESHOLD &&
    lightMeanDeltaE < DEDUP_OKLAB_DELTA_E_THRESHOLD &&
    darkMeanDeltaE < DEDUP_OKLAB_DELTA_E_THRESHOLD;

  return {
    matchingPresets,
    lightMeanDeltaE,
    darkMeanDeltaE,
    isNearDuplicate,
  };
}

export function checkKitDuplicates(
  candidate: TasteKitV1,
  existing: ReadonlyArray<TasteKitV1>
): { ok: boolean; errors: string[] } {
  const errors: string[] = [];
  for (const other of existing) {
    if (other.slug === candidate.slug) {
      errors.push(`Duplicate slug "${candidate.slug}"`);
      continue;
    }
    const delta = computeKitDeltaE(candidate.config, other.config);
    if (delta.isNearDuplicate) {
      errors.push(
        `Near-duplicate of "${other.slug}" (${delta.matchingPresets}/6 presets match; mean OKLab ΔE light=${delta.lightMeanDeltaE.toFixed(4)}, dark=${delta.darkMeanDeltaE.toFixed(4)} < ${DEDUP_OKLAB_DELTA_E_THRESHOLD})`
      );
    }
  }
  return { ok: errors.length === 0, errors };
}

export function kitToTasteConfig(kit: TasteKitV1): TasteConfig {
  return {
    sidebar: kit.config.sidebar,
    card: kit.config.card,
    table: kit.config.table,
    control: kit.config.control,
    density: kit.config.density,
    fontPairing: kit.config.fontPairing,
    paletteId: kit.config.paletteId,
    colors: structuredClone(kit.config.colors),
    previewMode: kit.config.defaultPreviewMode,
    bannedRuleIds: [...kit.config.bannedRuleIds],
    customBans: [],
    importedMode: false,
    activeKitSlug: kit.slug,
    forkedFrom: kit.forkedFrom ?? null,
    activeAddonSlug: null,
    selectedBlocks: [],
  };
}
