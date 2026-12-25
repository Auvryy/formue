import {
  ANTI_TASTE_RULES,
  getCardPreset,
  getControlPreset,
  getDensityPreset,
  getFontPairing,
  getSidebarPreset,
  getTablePreset,
  type CardPresetId,
  type ColorTokens,
  type FontPairingId,
  type TasteConfig,
} from '../presets';
import { contrastRatio, getReadableOn, roundRatio } from './color';
import {
  FORMUE_SCHEMA_VERSION,
  getEffectiveBannedRuleIds,
  sanitizeCustomBans,
  type DomainSkillAddonV1,
} from './schema';
import { encodeConfigToHash } from './urlCodec';

export const SKILL_MAX_LINES = 100;

export interface CompileOptions {
  kitName?: string;
  siteOrigin?: string;
  addon?: DomainSkillAddonV1 | null;
}

export interface InstallTarget {
  id: 'claude-antigravity' | 'cursor-mdc' | 'codex-agents';
  label: string;
  targetPath: string;
  alternatePath?: string;
  steps: [string, string];
  content: string;
}

const HEX_IN_TEXT_RE = /#(?:[0-9A-Fa-f]{3}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})\b/g;

const FONT_GOOGLE_URLS: Record<FontPairingId, string> = {
  'swiss-grotesque':
    'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap',
  'geometric-product':
    'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@500;600;700&display=swap',
  'technical-plex':
    'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600&display=swap',
  'editorial-software':
    'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&family=Newsreader:opsz,wght@6..72,500;6..72,600&display=swap',
  'modern-display':
    'https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500&family=Space+Grotesk:wght@500;600&display=swap',
};

function yamlQuote(value: string): string {
  const safe = value.replace(/[\r\n]+/g, ' ').replace(/\\/g, '\\\\').replace(/"/g, '\\"');
  return `"${safe}"`;
}

function stripHexForSkill(text: string): string {
  return text.replace(HEX_IN_TEXT_RE, 'semantic token');
}

function resolveCardShadow(cardId: CardPresetId, importedMode: boolean): string {
  if (cardId === 'soft-elevated') {
    return '0 1px 2px 0 rgb(24 24 27 / 0.06)';
  }
  if (cardId === 'brutalist') {
    return importedMode
      ? '3px 3px 0 0 color-mix(in oklab, currentColor 32%, transparent)'
      : '3px 3px 0 0 var(--fm-line)';
  }
  return 'none';
}

function formatModeVars(tokens: ColorTokens): string {
  const accentFg = getReadableOn(tokens.accent);
  return [
    `  --fm-canvas: ${tokens.bg.toUpperCase()};`,
    `  --fm-surface: ${tokens.surface.toUpperCase()};`,
    `  --fm-surface-muted: ${tokens.muted.toUpperCase()};`,
    `  --fm-line: ${tokens.border.toUpperCase()};`,
    `  --fm-ink: ${tokens.text.toUpperCase()};`,
    `  --fm-ink-muted: ${tokens.textMuted.toUpperCase()};`,
    `  --fm-accent: ${tokens.accent.toUpperCase()};`,
    `  --fm-accent-fg: ${accentFg};`,
    `  --fm-success: ${tokens.success.toUpperCase()};`,
    `  --fm-warning: ${tokens.warning.toUpperCase()};`,
    `  --fm-danger: ${tokens.danger.toUpperCase()};`,
  ].join('\n');
}

/**
 * Compiles additive Tailwind v4 `formue-tokens.css` (schema: formue/v1).
 * Never emits duplicate `@import "tailwindcss";`.
 * In Existing-App Mode (`config.importedMode === true`), omits color tokens and `@custom-variant dark`.
 */
export function compileFormueTokensCss(config: TasteConfig): string {
  const card = getCardPreset(config.card);
  const control = getControlPreset(config.control);
  const density = getDensityPreset(config.density);
  const fonts = getFontPairing(config.fontPairing);
  const cardShadow = resolveCardShadow(config.card, config.importedMode);

  const themeLines = [
    `  --font-heading: ${fonts.headingCss};`,
    `  --font-sans: ${fonts.bodyCss};`,
    `  --font-mono: ${fonts.monoCss};`,
    '',
    `  --radius-card: ${card.radiusPx}px;`,
    `  --radius-button: ${control.buttonRadiusPx}px;`,
    `  --radius-input: ${control.inputRadiusPx}px;`,
    `  --radius-badge: ${control.badgeRadiusPx}px;`,
    '',
    `  --spacing-card: ${density.cardPaddingPx}px;`,
    `  --spacing-section: ${density.sectionGapPx}px;`,
    '',
    `  --shadow-card: ${cardShadow};`,
  ];

  if (config.importedMode) {
    return [
      '/* Existing-App Mode: color tokens omitted to preserve your existing globals.css */',
      `/* formue-tokens.css — schema: ${FORMUE_SCHEMA_VERSION} (additive Tailwind v4 tokens) */`,
      '',
      '@theme inline {',
      ...themeLines,
      '}',
      '',
    ].join('\n');
  }

  const colorMappings = [
    '',
    '  --color-canvas: var(--fm-canvas);',
    '  --color-surface: var(--fm-surface);',
    '  --color-surface-muted: var(--fm-surface-muted);',
    '  --color-line: var(--fm-line);',
    '  --color-ink: var(--fm-ink);',
    '  --color-ink-muted: var(--fm-ink-muted);',
    '  --color-accent: var(--fm-accent);',
    '  --color-accent-fg: var(--fm-accent-fg);',
    '  --color-success: var(--fm-success);',
    '  --color-warning: var(--fm-warning);',
    '  --color-danger: var(--fm-danger);',
  ];

  return [
    `/* formue-tokens.css — schema: ${FORMUE_SCHEMA_VERSION} (additive Tailwind v4 tokens) */`,
    '@custom-variant dark (&:where(.dark, .dark *, [data-theme="dark"], [data-theme="dark"] *));',
    '',
    '@theme inline {',
    ...themeLines,
    ...colorMappings,
    '}',
    '',
    ':root {',
    formatModeVars(config.colors.light),
    '}',
    '',
    '.dark,',
    '[data-theme="dark"] {',
    formatModeVars(config.colors.dark),
    '}',
    '',
    '/* Optional: uncomment to follow OS dark mode when no explicit .dark class is set.',
    '@media (prefers-color-scheme: dark) {',
    '  :root:not(.light):not([data-theme="light"]) {',
    formatModeVars(config.colors.dark)
      .split('\n')
      .map((line) => `  ${line}`)
      .join('\n'),
    '  }',
    '}',
    '*/',
    '',
  ].join('\n');
}

function buildSkillBodyLines(config: TasteConfig, addon?: DomainSkillAddonV1 | null): string[] {
  const sidebar = getSidebarPreset(config.sidebar);
  const card = getCardPreset(config.card);
  const table = getTablePreset(config.table);
  const control = getControlPreset(config.control);
  const density = getDensityPreset(config.density);
  const fonts = getFontPairing(config.fontPairing);

  const effectiveIds = getEffectiveBannedRuleIds(config);
  const builtInBans = ANTI_TASTE_RULES.filter((r) => effectiveIds.includes(r.id)).map((r) =>
    stripHexForSkill(r.shortRule)
  );
  const customBans = sanitizeCustomBans(config.customBans).map(stripHexForSkill);
  const addonRules = addon ? addon.rules.slice(0, 6).map(stripHexForSkill) : [];

  const tokenRule = config.importedMode
    ? '- Existing-App Mode: keep your existing `globals.css` color variables as the source of truth; import `./formue-tokens.css` after `@import "tailwindcss";` for typography, radii (`rounded-card`, `rounded-button`, `rounded-input`), spacing (`p-card`, `gap-section`), and elevation (`shadow-card`).'
    : '- Import `./formue-tokens.css` after `@import "tailwindcss";` and use only semantic utilities (`bg-canvas`, `bg-surface`, `bg-surface-muted`, `border-line`, `text-ink`, `text-ink-muted`, `bg-accent`, `text-accent-fg`, `rounded-card`, `shadow-card`, `p-card`, `gap-section`); never hardcode raw color values.';

  const fontFamilies = Array.from(new Set([fonts.headingFont, fonts.bodyFont, fonts.monoFont])).join(
    ', '
  );

  const lines: string[] = [
    '# Application Design Taste',
    '',
    '## 1. Tokens & Font Setup',
    tokenRule,
    `- Load ${fontFamilies} via Google Fonts or \`next/font\` so heading (\`${fonts.headingFont}\`), body (\`${fonts.bodyFont}\`), and mono (\`${fonts.monoFont}\`) fonts resolve cleanly.`,
    '',
    '## 2. Structure & 4/8px Scale',
    `- **Navigation (${sidebar.name}):** ${stripHexForSkill(sidebar.specRule)}`,
    `- **Cards (${card.name}):** ${stripHexForSkill(card.specRule)}`,
    `- **Tables (${table.name}):** ${stripHexForSkill(table.specRule)}`,
    `- **Controls (${control.name}):** ${stripHexForSkill(control.specRule)}`,
    `- **Density (${density.name}):** ${stripHexForSkill(density.specRule)}`,
    '',
    '## 3. Anti-Taste Guardrails (NEVER)',
    ...builtInBans.map((rule) => `- ${rule}`),
    ...customBans.map((rule) => `- ${rule}`),
  ];

  if (addon && addonRules.length > 0) {
    lines.push(`- **Domain add-on (${addon.name}):**`);
    for (const rule of addonRules) {
      lines.push(`  - ${rule}`);
    }
  }

  lines.push(
    '',
    '## 4. Pre-Flight Check',
    '- Verify both Light and Dark modes use semantic tokens only with WCAG 2.1 AA contrast and zero horizontal overflow at 375px.',
    '- Confirm strict 4px/8px spacing, visible focus-visible rings, and zero violated Anti-Taste guardrails before finishing.'
  );

  return lines;
}

/**
 * Compiles lean Agent Skills `SKILL.md` (strictly ≤ 100 lines, zero hex literals).
 */
export function compileSkillMd(config: TasteConfig, options: CompileOptions = {}): string {
  const kitSlug = config.activeKitSlug ?? config.paletteId ?? 'custom';
  const frontmatter = [
    '---',
    'name: "formue-taste"',
    `description: ${yamlQuote(
      'Enforce calibrated web application UI layout, component presets, 4px/8px spacing density, semantic tokens, and Anti-Taste guardrails. Use only for frontend UI components and layouts; never for backend, API, database, or CLI tasks.'
    )}`,
    'metadata:',
    `  schema: ${yamlQuote(FORMUE_SCHEMA_VERSION)}`,
    `  kit: ${yamlQuote(kitSlug)}`,
    '---',
    '',
  ];

  const allLines = [...frontmatter, ...buildSkillBodyLines(config, options.addon)];
  const bounded = allLines.slice(0, SKILL_MAX_LINES);
  return `${bounded.join('\n')}\n`;
}

function formatContrastRows(modeLabel: string, tokens: ColorTokens): string[] {
  const accentFg = getReadableOn(tokens.accent);
  const pairs: Array<[string, string, string, number]> = [
    ['Text / Canvas', tokens.text, tokens.bg, 4.5],
    ['Text / Surface', tokens.text, tokens.surface, 4.5],
    ['Muted / Canvas', tokens.textMuted, tokens.bg, 4.5],
    ['Muted / Surface', tokens.textMuted, tokens.surface, 4.5],
    ['Accent Ink / Accent', accentFg, tokens.accent, 4.5],
    ['Accent / Surface', tokens.accent, tokens.surface, 3.0],
  ];

  return pairs.map(([label, fg, bg, req]) => {
    const ratio = roundRatio(contrastRatio(fg, bg));
    const status = ratio >= req ? 'AA Pass' : `Fail (< ${req}:1)`;
    return `| ${modeLabel} | ${label} | \`${fg.toUpperCase()}\` on \`${bg.toUpperCase()}\` | ${ratio}:1 | ${status} |`;
  });
}

/**
 * Compiles human-readable `DESIGN.md` with full Light/Dark hex tables, exact WCAG 2.1 ratios,
 * Google Fonts snippet, lineage, and shareable `#/workbench?t=` permalink.
 */
export function compileDesignMd(config: TasteConfig, options: CompileOptions = {}): string {
  const sidebar = getSidebarPreset(config.sidebar);
  const card = getCardPreset(config.card);
  const table = getTablePreset(config.table);
  const control = getControlPreset(config.control);
  const density = getDensityPreset(config.density);
  const fonts = getFontPairing(config.fontPairing);
  const origin = (options.siteOrigin || 'https://auvryy.github.io/formue').replace(/\/+$/, '');
  const permalink = `${origin}/${encodeConfigToHash(config)}`;
  const kitLabel = options.kitName || config.activeKitSlug || 'Custom workbench spec';
  const effectiveIds = getEffectiveBannedRuleIds(config);
  const builtInBans = ANTI_TASTE_RULES.filter((r) => effectiveIds.includes(r.id));
  const customBans = sanitizeCustomBans(config.customBans);

  const tokenRows: Array<[string, keyof ColorTokens]> = [
    ['Canvas (`--fm-canvas`)', 'bg'],
    ['Surface (`--fm-surface`)', 'surface'],
    ['Muted Surface (`--fm-surface-muted`)', 'muted'],
    ['Hairline Border (`--fm-line`)', 'border'],
    ['Primary Ink (`--fm-ink`)', 'text'],
    ['Muted Ink (`--fm-ink-muted`)', 'textMuted'],
    ['Accent (`--fm-accent`)', 'accent'],
    ['Success (`--fm-success`)', 'success'],
    ['Warning (`--fm-warning`)', 'warning'],
    ['Danger (`--fm-danger`)', 'danger'],
  ];

  const lines: string[] = [
    `# DESIGN.md — ${kitLabel}`,
    '',
    `- **Schema:** \`${FORMUE_SCHEMA_VERSION}\``,
    `- **Default Mode:** \`${config.previewMode}\`${config.importedMode ? ' (Existing-App Mode)' : ''}`,
    ...(config.forkedFrom ? [`- **Forked From:** \`${config.forkedFrom}\``] : []),
    `- **Workbench Permalink:** ${permalink}`,
    '',
    '## Architecture & Spacing (4px/8px Scale)',
    '',
    '| Lever | Preset | Specification |',
    '|---|---|---|',
    `| Navigation | ${sidebar.name} | \`${sidebar.cssHint}\` |`,
    `| Cards | ${card.name} | \`${card.cssHint}\` |`,
    `| Tables | ${table.name} | \`${table.cssHint}\` |`,
    `| Controls | ${control.name} | Button \`${control.buttonRadiusPx}px\`, Input \`${control.inputRadiusPx}px\`, Badge \`${control.badgeRadiusPx}px\` |`,
    `| Density | ${density.name} | ${density.scaleSummary} |`,
    `| Typography | ${fonts.name} | Heading \`${fonts.headingFont}\`, Body \`${fonts.bodyFont}\`, Mono \`${fonts.monoFont}\` |`,
    '',
    '## Dual-Mode Color Tokens',
    '',
    '| Token | Light | Dark |',
    '|---|---|---|',
    ...tokenRows.map(
      ([label, key]) =>
        `| ${label} | \`${config.colors.light[key].toUpperCase()}\` | \`${config.colors.dark[key].toUpperCase()}\` |`
    ),
    `| Accent Ink (\`--fm-accent-fg\`) | \`${getReadableOn(config.colors.light.accent)}\` | \`${getReadableOn(config.colors.dark.accent)}\` |`,
    '',
    '## WCAG 2.1 Contrast Audit',
    '',
    '| Mode | Pair | Hex Values | Ratio | Status |',
    '|---|---|---|---|---|',
    ...formatContrastRows('Light', config.colors.light),
    ...formatContrastRows('Dark', config.colors.dark),
    '',
    '## Font Loading Snippet',
    '',
    '```html',
    `<link rel="stylesheet" href="${FONT_GOOGLE_URLS[config.fontPairing]}" />`,
    '```',
    '',
    '## Anti-Taste Guardrails',
    '',
    ...builtInBans.map((r) => `- **${r.label}:** ${r.shortRule}`),
    ...customBans.map((r) => `- **Local rule:** ${r}`),
  ];

  if (options.addon && options.addon.rules.length > 0) {
    lines.push('', `### Domain Add-On: ${options.addon.name}`, '');
    for (const rule of options.addon.rules.slice(0, 6)) {
      lines.push(`- ${rule}`);
    }
  }

  return `${lines.join('\n')}\n`;
}

/**
 * Compiles non-destructive multi-agent install targets (zero shell heredocs).
 */
export function compileInstallTargets(
  config: TasteConfig,
  options: CompileOptions = {}
): InstallTarget[] {
  const skillMd = compileSkillMd(config, options);
  const body = buildSkillBodyLines(config, options.addon).join('\n');

  const cursorMdc = [
    '---',
    `description: ${yamlQuote(
      'Enforce calibrated web application UI layout, spacing density, semantic tokens, and Anti-Taste guardrails.'
    )}`,
    'globs: "**/*.tsx,**/*.jsx,**/*.css"',
    'alwaysApply: false',
    '---',
    '',
    body,
    '',
  ].join('\n');

  const codexSection = [`## UI Design Taste`, '', body.replace(/^# Application Design Taste\n\n/, ''), ''].join('\n');

  return [
    {
      id: 'claude-antigravity',
      label: 'Claude / Antigravity',
      targetPath: '.claude/skills/formue-taste/SKILL.md',
      alternatePath: '.agents/skills/formue-taste/SKILL.md',
      steps: [
        'Place `formue-tokens.css` beside your stylesheet and add `@import "./formue-tokens.css";` immediately after `@import "tailwindcss";`.',
        'Save `SKILL.md` to `.claude/skills/formue-taste/SKILL.md` (or `.agents/skills/formue-taste/SKILL.md`).',
      ],
      content: skillMd,
    },
    {
      id: 'cursor-mdc',
      label: 'Cursor .mdc',
      targetPath: '.cursor/rules/formue-taste.mdc',
      steps: [
        'Place `formue-tokens.css` beside your stylesheet and add `@import "./formue-tokens.css";` immediately after `@import "tailwindcss";`.',
        'Save the rule file below to `.cursor/rules/formue-taste.mdc` (`alwaysApply: false` keeps backend tasks untouched).',
      ],
      content: cursorMdc,
    },
    {
      id: 'codex-agents',
      label: 'Codex / AGENTS.md',
      targetPath: 'AGENTS.md',
      steps: [
        'Place `formue-tokens.css` beside your stylesheet and add `@import "./formue-tokens.css";` immediately after `@import "tailwindcss";`.',
        'Append the `## UI Design Taste` section below into your repository `AGENTS.md`.',
      ],
      content: codexSection,
    },
  ];
}
