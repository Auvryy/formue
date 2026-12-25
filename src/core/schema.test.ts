import { describe, expect, it } from 'vitest';
import { DEFAULT_BANNED_IDS, getColorPalette } from '../presets';
import {
  checkKitDuplicates,
  computeKitDeltaE,
  FORMUE_ADDON_SCHEMA_VERSION,
  FORMUE_SCHEMA_VERSION,
  getEffectiveBannedRuleIds,
  sanitizeCustomBans,
  sanitizeCustomRule,
  validateDomainAddon,
  validateTasteKit,
  type TasteKitV1,
} from './schema';

function makeFlagshipKit(
  slug: string,
  name: string,
  overrides: Partial<TasteKitV1['config']>
): TasteKitV1 {
  const palette = getColorPalette(overrides.paletteId ?? 'obsidian-matte');
  return {
    schema: FORMUE_SCHEMA_VERSION,
    slug,
    name,
    summary: `${name} starter kit for calibrated application UI.`,
    author: 'formue',
    license: 'CC0-1.0',
    forkedFrom: null,
    config: {
      sidebar: 'floating-rail',
      card: 'crisp-border',
      table: 'hairline-rows',
      control: 'subtle',
      density: 'comfortable',
      fontPairing: 'swiss-grotesque',
      paletteId: palette.id,
      colors: structuredClone(palette.colors),
      defaultPreviewMode: 'light',
      bannedRuleIds: [...DEFAULT_BANNED_IDS],
      ...overrides,
    },
  };
}

describe('schema validation, contradictions & OKLab ΔE dedup', () => {
  it('sanitizes custom bans cleanly', () => {
    expect(sanitizeCustomRule('```md\n# NEVER use <b>flashy</b> loaders\n```')).toBe(
      'NEVER use flashy loaders'
    );
    const list = sanitizeCustomBans([
      'Keep tables left-aligned',
      'keep tables left-aligned',
      '   ',
      'Rule 2',
      'Rule 3',
      'Rule 4',
      'Rule 5',
      'Rule 6 overflow',
    ]);
    expect(list).toHaveLength(5);
  });

  it('derives effective bannedRuleIds non-destructively when compact-icon is active', () => {
    const ids = [...DEFAULT_BANNED_IDS, 'no-unlabeled-icons'];
    expect(getEffectiveBannedRuleIds({ sidebar: 'compact-icon', bannedRuleIds: ids })).not.toContain(
      'no-unlabeled-icons'
    );
    expect(getEffectiveBannedRuleIds({ sidebar: 'flush-left', bannedRuleIds: ids })).toContain(
      'no-unlabeled-icons'
    );
  });

  it('rejects compact-icon + no-unlabeled-icons contradiction in kit schema', () => {
    const kit = makeFlagshipKit('signal-bad', 'Signal Bad', {
      sidebar: 'compact-icon',
      bannedRuleIds: [...DEFAULT_BANNED_IDS, 'no-unlabeled-icons'],
    });
    const res = validateTasteKit(kit);
    expect(res.ok).toBe(false);
    expect(res.errors.some((e) => e.includes('Contradiction'))).toBe(true);
  });

  it('validates all 6 planned orthogonal flagship starter kits with zero duplicates', () => {
    const flagship: TasteKitV1[] = [
      makeFlagshipKit('monochrome-studio', 'Monochrome Studio', {
        sidebar: 'floating-rail',
        card: 'crisp-border',
        table: 'hairline-rows',
        control: 'subtle',
        density: 'comfortable',
        fontPairing: 'swiss-grotesque',
        paletteId: 'obsidian-matte',
        defaultPreviewMode: 'light',
        bannedRuleIds: [...DEFAULT_BANNED_IDS, 'no-glassmorphism'],
      }),
      makeFlagshipKit('anodized-ops', 'Anodized Ops', {
        sidebar: 'flush-left',
        card: 'flat-tint',
        table: 'hairline-rows',
        control: 'sharp',
        density: 'compact',
        fontPairing: 'modern-display',
        paletteId: 'obsidian-matte',
        defaultPreviewMode: 'dark',
        bannedRuleIds: [...DEFAULT_BANNED_IDS, 'no-glassmorphism', 'no-centered-dashboards'],
      }),
      makeFlagshipKit('archival-ledger', 'Archival Ledger', {
        sidebar: 'flush-left',
        card: 'flat-tint',
        table: 'zebra-striped',
        control: 'rounded',
        density: 'comfortable',
        fontPairing: 'geometric-product',
        paletteId: 'paper-pine',
        defaultPreviewMode: 'light',
        bannedRuleIds: [...DEFAULT_BANNED_IDS, 'no-unlabeled-icons'],
      }),
      makeFlagshipKit('signal-telemetry', 'Signal Telemetry', {
        sidebar: 'compact-icon',
        card: 'brutalist',
        table: 'bordered-grid',
        control: 'sharp',
        density: 'compact',
        fontPairing: 'technical-plex',
        paletteId: 'graphite-vermilion',
        defaultPreviewMode: 'dark',
        bannedRuleIds: [...DEFAULT_BANNED_IDS, 'no-glassmorphism', 'no-centered-dashboards'],
      }),
      makeFlagshipKit('editorial-atlas', 'Editorial Atlas', {
        sidebar: 'topbar-only',
        card: 'minimal-hairline',
        table: 'hairline-rows',
        control: 'subtle',
        density: 'spacious',
        fontPairing: 'editorial-software',
        paletteId: 'umber-ochre',
        defaultPreviewMode: 'light',
        bannedRuleIds: [...DEFAULT_BANNED_IDS, 'no-centered-dashboards'],
      }),
      makeFlagshipKit('nordic-billing', 'Nordic Billing', {
        sidebar: 'floating-rail',
        card: 'soft-elevated',
        table: 'card-row',
        control: 'pill',
        density: 'comfortable',
        fontPairing: 'geometric-product',
        paletteId: 'nordic-cobalt',
        defaultPreviewMode: 'dark',
        bannedRuleIds: [...DEFAULT_BANNED_IDS, 'no-glassmorphism'],
      }),
    ];

    const accepted: TasteKitV1[] = [];
    for (const kit of flagship) {
      const valid = validateTasteKit(kit);
      expect(valid.errors, `Kit ${kit.slug} validation errors`).toEqual([]);
      expect(valid.ok).toBe(true);

      const dedup = checkKitDuplicates(valid.value!, accepted);
      expect(dedup.errors, `Kit ${kit.slug} dedup errors`).toEqual([]);
      expect(dedup.ok).toBe(true);
      accepted.push(valid.value!);
    }
  });

  it('rejects mode-flip, single-border-tweak, and status-only-tweak clones via composite OKLab ΔE', () => {
    const base = makeFlagshipKit('monochrome-studio', 'Monochrome Studio', {
      defaultPreviewMode: 'light',
    });

    // 1. Mode-flip clone (identical colors, flipped defaultPreviewMode)
    const modeFlip = makeFlagshipKit('monochrome-studio-dark-clone', 'Monochrome Dark Clone', {
      defaultPreviewMode: 'dark',
    });
    expect(computeKitDeltaE(base.config, modeFlip.config).isNearDuplicate).toBe(true);
    expect(checkKitDuplicates(modeFlip, [base]).ok).toBe(false);

    // 2. Single-border tweak + 1 preset change (5/6 match, tiny ΔE)
    const borderTweak = makeFlagshipKit('monochrome-border-clone', 'Monochrome Border Clone', {
      table: 'zebra-striped',
    });
    borderTweak.config.colors.light.border = '#D8D8D2';
    borderTweak.config.colors.dark.border = '#2F2F38';
    expect(computeKitDeltaE(base.config, borderTweak.config).isNearDuplicate).toBe(true);
    expect(checkKitDuplicates(borderTweak, [base]).ok).toBe(false);

    // 3. Status-only tweak (warning/danger changed, 5 core tokens identical)
    const statusTweak = makeFlagshipKit('monochrome-status-clone', 'Monochrome Status Clone', {});
    statusTweak.config.colors.light.warning = '#A16207';
    statusTweak.config.colors.dark.danger = '#EF4444';
    expect(computeKitDeltaE(base.config, statusTweak.config).isNearDuplicate).toBe(true);
    expect(checkKitDuplicates(statusTweak, [base]).ok).toBe(false);
  });

  it('validates DomainSkillAddonV1 and rejects hex literals or >6 rules', () => {
    const valid = validateDomainAddon({
      schema: FORMUE_ADDON_SCHEMA_VERSION,
      slug: 'data-table-ergonomics',
      name: 'Data Table Ergonomics',
      summary: 'Operational rules for dense filterable tables.',
      author: 'formue',
      license: 'CC0-1.0',
      rules: [
        'Right-align numeric columns with tabular-nums.',
        'Pin sticky headers on scrollable tables over 10 rows.',
      ],
    });
    expect(valid.ok).toBe(true);

    const badHex = validateDomainAddon({
      ...valid.value,
      rules: ['Always color totals #18181B.'],
    });
    expect(badHex.ok).toBe(false);

    const tooMany = validateDomainAddon({
      ...valid.value,
      rules: Array.from({ length: 7 }, (_, i) => `Rule number ${i + 1} for tables.`),
    });
    expect(tooMany.ok).toBe(false);
  });

  it('enforces GitHub username author syntax and single-line plain-text name/summary', () => {
    const badAuthor = makeFlagshipKit('clean-kit', 'Clean Kit', {});
    badAuthor.author = 'Alex Designer';
    expect(validateTasteKit(badAuthor).ok).toBe(false);

    const doubleHyphenAuthor = makeFlagshipKit('clean-kit-2', 'Clean Kit', {});
    doubleHyphenAuthor.author = 'bad--handle';
    expect(validateTasteKit(doubleHyphenAuthor).ok).toBe(false);

    const spamSummary = makeFlagshipKit('clean-kit-3', 'Clean Kit', {});
    spamSummary.summary = 'Check https://spam.example.com for more themes';
    expect(validateTasteKit(spamSummary).ok).toBe(false);

    const markdownName = makeFlagshipKit('clean-kit-4', '[Click](https://evil.test)', {});
    expect(validateTasteKit(markdownName).ok).toBe(false);
  });
});
