import {
  ANTI_TASTE_RULES,
  getCardPreset,
  getControlPreset,
  getDensityPreset,
  getFontPairing,
  getSidebarPreset,
  getTablePreset,
  type TasteConfig,
} from '../presets';

export function getReadableOn(hex: string): string {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const n = parseInt(full, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.58 ? '#18181B' : '#FFFFFF';
}

export function compileSkillMd(config: TasteConfig): string {
  const sidebar = getSidebarPreset(config.sidebar);
  const card = getCardPreset(config.card);
  const table = getTablePreset(config.table);
  const control = getControlPreset(config.control);
  const density = getDensityPreset(config.density);
  const fonts = getFontPairing(config.fontPairing);
  const colors = config.colors[config.previewMode];
  const bans = ANTI_TASTE_RULES.filter((r) => config.bannedRuleIds.includes(r.id)).map(
    (r) => r.shortRule
  );

  const lines = [
    '---',
    'name: formue-design-taste',
    'description: Enforce calibrated application UI layout, component presets, spacing density, tokens, and Anti-Taste guardrails.',
    '---',
    '',
    '# Application Design Taste',
    '',
    '## Components',
    `- **Navigation (${sidebar.name}):** ${sidebar.specRule}`,
    `- **Cards (${card.name}):** ${card.specRule}`,
    `- **Tables (${table.name}):** ${table.specRule}`,
    `- **Controls (${control.name}):** ${control.specRule}`,
    '',
    `## Spacing (${density.name} — 4px/8px Grid)`,
    `- ${density.specRule}`,
    '',
    '## Type & Color',
    `- **Fonts:** Heading \`${fonts.headingFont}\`, Body \`${fonts.bodyFont}\`, Mono \`${fonts.monoFont}\``,
    `- **Tokens (${config.previewMode}):** Canvas \`${colors.bg}\`, Surface \`${colors.surface}\`, Border \`${colors.border}\`, Ink \`${colors.text}\`, Accent \`${colors.accent}\``,
    '',
    '## Guardrails',
    ...bans.map((b) => `- ${b}`),
  ];

  return lines.slice(0, 145).join('\n') + '\n';
}

export function compileGlobalsCss(config: TasteConfig): string {
  const card = getCardPreset(config.card);
  const control = getControlPreset(config.control);
  const density = getDensityPreset(config.density);
  const fonts = getFontPairing(config.fontPairing);
  const light = config.colors.light;
  const dark = config.colors.dark;

  return `@import "tailwindcss";

@theme {
  --font-heading: ${fonts.headingCss};
  --font-sans: ${fonts.bodyCss};
  --font-mono: ${fonts.monoCss};

  --color-accent: var(--accent);
  --color-accent-fg: var(--accent-fg);
  --color-bg: var(--bg);
  --color-surface: var(--surface);
  --color-muted: var(--muted);
  --color-border: var(--border);
  --color-text: var(--text);
  --color-text-muted: var(--text-muted);

  --radius-card: ${card.radiusPx}px;
  --radius-button: ${control.buttonRadiusPx}px;
  --radius-input: ${control.inputRadiusPx}px;

  --spacing-card: ${density.cardPaddingPx}px;
  --spacing-gap: ${density.sectionGapPx}px;
}

:root {
  --accent: ${light.accent};
  --accent-fg: ${getReadableOn(light.accent)};
  --bg: ${light.bg};
  --surface: ${light.surface};
  --muted: ${light.muted};
  --border: ${light.border};
  --text: ${light.text};
  --text-muted: ${light.textMuted};
}

.dark {
  --accent: ${dark.accent};
  --accent-fg: ${getReadableOn(dark.accent)};
  --bg: ${dark.bg};
  --surface: ${dark.surface};
  --muted: ${dark.muted};
  --border: ${dark.border};
  --text: ${dark.text};
  --text-muted: ${dark.textMuted};
}
`;
}
