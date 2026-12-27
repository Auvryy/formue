import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { compile } from 'tailwindcss';
import { describe, expect, it } from 'vitest';
import { ANTI_TASTE_RULES, BLOCK_VARIANTS, DEFAULT_CONFIG } from '../presets';
import {
  compileComponentsMd,
  compileDesignMd,
  compileFormueTokensCss,
  compileInstallTargets,
  compileShadcnTokensCss,
  compileSkillMd,
  diffConfigFromKit,
  SKILL_MAX_LINES,
} from './compilers';
import {
  FORMUE_ADDON_SCHEMA_VERSION,
  kitToTasteConfig,
  type DomainSkillAddonV1,
  type TasteKitV1,
} from './schema';

const TAILWIND_INDEX_CSS = join(process.cwd(), 'node_modules', 'tailwindcss', 'index.css');
const HEX_LITERAL_RE = /#(?:[0-9A-Fa-f]{3}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})\b/;

async function compileWithTailwindV4(css: string, utilities: string[]): Promise<string> {
  const compiler = await compile(css, {
    loadStylesheet: async (id) => {
      if (id === 'tailwindcss') {
        return {
          path: TAILWIND_INDEX_CSS,
          base: process.cwd(),
          content: readFileSync(TAILWIND_INDEX_CSS, 'utf8'),
        };
      }
      throw new Error(`Unexpected stylesheet: ${id}`);
    },
  });
  return compiler.build(utilities);
}

describe('compilers & Tailwind v4 real compilation', () => {
  it('enforces <= 100 lines and zero hex literals in worst-case SKILL.md (11 bans + 5 custom + 6-rule addon)', () => {
    const worstCase = structuredClone(DEFAULT_CONFIG);
    worstCase.sidebar = 'flush-left';
    worstCase.bannedRuleIds = ANTI_TASTE_RULES.map((r) => r.id);
    worstCase.customBans = [
      'NEVER wrap primary navigation items in gradient pills or #ff00ff glow borders.',
      'NEVER hide destructive actions inside unlabelled icon dropdowns without confirmation.',
      'NEVER render multi-line KPI subtitles that break horizontal card rhythm on 1280px viewports.',
      'NEVER override tabular-nums on financial amounts, dates, or latency metrics.',
      'NEVER introduce nested scroll containers inside modal bodies unless content exceeds 60dvh.',
    ];

    const syntheticAddon: DomainSkillAddonV1 = {
      schema: FORMUE_ADDON_SCHEMA_VERSION,
      slug: 'data-table-ergonomics',
      name: 'Data Table Ergonomics',
      summary: 'Operational rules for dense filterable tables.',
      author: 'formue',
      license: 'CC0-1.0',
      rules: [
        'Right-align numeric columns and enforce tabular-nums across headers and cells.',
        'Keep sticky table headers opaque using bg-surface so rows never bleed through.',
        'Provide an explicit empty-filter reset action inline whenever filters return zero rows.',
        'Cap inline row actions at two visible controls before grouping overflow in a menu.',
        'Preserve horizontal scroll containment inside the table wrapper on 375px screens.',
        'Use deterministic sort direction indicators with aria-sort on active column headers.',
      ],
    };

    const skill = compileSkillMd(worstCase, { addon: syntheticAddon });
    const lines = skill.trimEnd().split('\n');

    expect(lines.length).toBeLessThanOrEqual(SKILL_MAX_LINES);
    expect(HEX_LITERAL_RE.test(skill)).toBe(false);
    expect(skill).toContain('name: "formue-taste"');
    expect(skill).toContain('schema: "formue/v1"');
    expect(skill).toContain('never for backend, API, database, or CLI tasks');
    expect(skill).toContain('Domain add-on (Data Table Ergonomics)');
    expect(skill).not.toContain('cat >');
    expect(skill).not.toContain('#ff00ff');
  });

  it('omits no-unlabeled-icons non-destructively when compact-icon is active', () => {
    const cfg = structuredClone(DEFAULT_CONFIG);
    cfg.sidebar = 'compact-icon';
    cfg.bannedRuleIds = [...DEFAULT_CONFIG.bannedRuleIds, 'no-unlabeled-icons'];

    const skill = compileSkillMd(cfg);
    expect(skill).not.toContain('icon-only buttons without a visible label');
    expect(cfg.bannedRuleIds).toContain('no-unlabeled-icons');
  });

  it('compiles human DESIGN.md with Light/Dark hexes, WCAG 2.1 ratios, font link, and permalink', () => {
    const cfg = structuredClone(DEFAULT_CONFIG);
    cfg.activeKitSlug = 'monochrome-studio';
    cfg.forkedFrom = 'nordic-billing';

    const design = compileDesignMd(cfg, { kitName: 'Monochrome Studio' });
    expect(design).toContain('# DESIGN.md — Monochrome Studio');
    expect(design).toContain('**Forked From:** `nordic-billing`');
    expect(design).toContain('#/workbench?t=');
    expect(design).toContain('## Dual-Mode Color Tokens');
    expect(design).toContain('## WCAG 2.1 Contrast Audit');
    expect(design).toContain('AA Pass');
    expect(design).toContain('https://fonts.googleapis.com/css2?');
  });

  it('emits valid Cursor .mdc and Codex targets with zero shell heredocs', () => {
    const targets = compileInstallTargets(DEFAULT_CONFIG);
    expect(targets.map((t) => t.id)).toEqual([
      'claude-antigravity',
      'cursor-mdc',
      'codex-agents',
      'windsurf-rules',
    ]);

    const cursor = targets.find((t) => t.id === 'cursor-mdc')!;
    expect(cursor.content).toContain('alwaysApply: false');
    expect(cursor.content).toContain('globs: "**/*.tsx,**/*.jsx,**/*.css"');
    expect(HEX_LITERAL_RE.test(cursor.content)).toBe(false);

    for (const t of targets) {
      expect(t.content).not.toContain('cat >');
      expect(t.steps.join(' ')).not.toContain('cat >');
    }
  });

  it('compiles additive formue-tokens.css through real Tailwind v4 with opacity modifiers and host @custom-variant dark', async () => {
    const cfg = structuredClone(DEFAULT_CONFIG);
    cfg.card = 'brutalist';
    const tokensCss = compileFormueTokensCss(cfg);

    expect(tokensCss).not.toContain('@import "tailwindcss"');
    expect(tokensCss).toContain('@theme inline');
    expect(tokensCss).toContain('--fm-accent:');
    expect(tokensCss).toContain('@custom-variant dark');
    expect(tokensCss).toContain('/* Optional: uncomment to follow OS dark mode');

    const hostCss = `
@import "tailwindcss";
@custom-variant dark (&:where(.dark, .dark *));
${tokensCss}
`;

    const built = await compileWithTailwindV4(hostCss, [
      'bg-canvas',
      'bg-surface',
      'bg-surface-muted',
      'border-line',
      'border-line/50',
      'text-ink',
      'text-ink-muted',
      'bg-accent',
      'bg-accent/10',
      'text-accent-fg',
      'rounded-card',
      'shadow-card',
      'p-card',
      'gap-section',
      'dark:bg-surface',
    ]);

    expect(built).toContain('var(--fm-accent)');
    expect(built).toContain('var(--fm-line)');
    expect(built).toContain('10%');
    expect(built).toContain('50%');
    expect(built).toContain('.rounded-card');
    expect(built).toContain('.shadow-card');
    expect(built).toContain('.p-card');
    expect(built).toContain('.gap-section');
  });

  it('omits color tokens and @custom-variant dark in Existing-App Mode and still compiles cleanly in Tailwind v4', async () => {
    const cfg = structuredClone(DEFAULT_CONFIG);
    cfg.importedMode = true;
    cfg.card = 'soft-elevated';

    const tokensCss = compileFormueTokensCss(cfg);
    expect(tokensCss.startsWith('/* Existing-App Mode: color tokens omitted to preserve your existing globals.css */')).toBe(
      true
    );
    expect(tokensCss).not.toContain('--fm-canvas');
    expect(tokensCss).not.toContain('@custom-variant dark');

    const built = await compileWithTailwindV4(
      `@import "tailwindcss";\n${tokensCss}`,
      ['rounded-card', 'shadow-card', 'p-card', 'gap-section']
    );
    expect(built).toContain('.rounded-card');
    expect(built).toContain('.shadow-card');
    expect(built).toContain('.p-card');
  });

  it('compiles shadcn/ui :root/.dark bridge, Windsurf target, and accurate base-kit diffs', () => {
    const cfg = structuredClone(DEFAULT_CONFIG);
    const shadcnCss = compileShadcnTokensCss(cfg);
    expect(shadcnCss).toContain(':root {');
    expect(shadcnCss).toContain('.dark {');
    expect(shadcnCss).toContain('--background:');
    expect(shadcnCss).toContain('--primary-foreground:');
    expect(shadcnCss).toContain('--radius:');

    const importedCfg = { ...cfg, importedMode: true };
    const importedShadcn = compileShadcnTokensCss(importedCfg);
    expect(importedShadcn).toContain('Existing-App Mode');
    expect(importedShadcn).not.toContain('--background:');

    const targets = compileInstallTargets(cfg);
    expect(targets.some((t) => t.id === 'windsurf-rules')).toBe(true);

    const baseKit: TasteKitV1 = {
      schema: 'formue/v1',
      slug: 'test-kit',
      name: 'Test Kit',
      summary: 'Baseline test kit.',
      author: 'formue',
      license: 'CC0-1.0',
      config: {
        sidebar: cfg.sidebar,
        card: cfg.card,
        table: cfg.table,
        control: cfg.control,
        density: cfg.density,
        fontPairing: cfg.fontPairing,
        paletteId: cfg.paletteId,
        colors: structuredClone(cfg.colors),
        defaultPreviewMode: 'light',
        bannedRuleIds: [...cfg.bannedRuleIds],
      },
    };
    const tweaked = kitToTasteConfig(baseKit);
    tweaked.card = 'soft-elevated';
    tweaked.colors.light.accent = '#1D4ED8';
    tweaked.activeAddonSlug = 'data-table-ergonomics';

    const diffs = diffConfigFromKit(tweaked, baseKit);
    expect(diffs.some((d) => d.label === 'Cards')).toBe(true);
    expect(diffs.some((d) => d.label === 'Light Accent' && d.after === '#1D4ED8')).toBe(true);
    expect(diffs.some((d) => d.label === 'Domain add-on' && d.after === 'data-table-ergonomics')).toBe(
      true
    );
  });

  it('compiles Selected UI Blocks into SKILL.md (<=100 lines, 0 hexes), DESIGN.md, and COMPONENTS.md even at max 18 blocks', () => {
    const cfg = structuredClone(DEFAULT_CONFIG);
    cfg.bannedRuleIds = ANTI_TASTE_RULES.map((r) => r.id);
    cfg.customBans = Array.from({ length: 5 }, (_, i) => `Custom rule ${i + 1}`);
    cfg.selectedBlocks = BLOCK_VARIANTS.slice(0, 18).map((b) => b.id);

    const syntheticAddon: DomainSkillAddonV1 = {
      schema: FORMUE_ADDON_SCHEMA_VERSION,
      slug: 'max-addon',
      name: 'Max Addon',
      summary: 'Synthetic max addon.',
      author: 'formue',
      license: 'CC0-1.0',
      rules: Array.from({ length: 6 }, (_, i) => `Addon rule ${i + 1}.`),
    };

    const skill = compileSkillMd(cfg, { kitName: 'Full Cart', addon: syntheticAddon });
    const lines = skill.trimEnd().split('\n');
    expect(lines.length).toBeLessThanOrEqual(SKILL_MAX_LINES);
    expect(HEX_LITERAL_RE.test(skill)).toBe(false);
    expect(skill).toContain('## 5. Selected UI Blocks');

    const design = compileDesignMd(cfg, { kitName: 'Full Cart' });
    expect(design).toContain('## Selected Component Specs');
    expect(design).toContain('Framed Portrait Card');

    const componentsMd = compileComponentsMd(cfg, { kitName: 'Full Cart' });
    expect(componentsMd).toContain('# Full Cart — Selected UI Components (18)');
    expect(HEX_LITERAL_RE.test(componentsMd)).toBe(false);
  });

  it('compiles non-minimalist theme into SKILL.md (<=100 lines, 0 hexes), DESIGN.md, and base-kit diff', () => {
    const cfg = structuredClone(DEFAULT_CONFIG);
    cfg.theme = 'neubrutalist';
    cfg.bannedRuleIds = ANTI_TASTE_RULES.map((r) => r.id);
    cfg.customBans = Array.from({ length: 5 }, (_, i) => `Custom rule ${i + 1}`);
    cfg.selectedBlocks = BLOCK_VARIANTS.slice(0, 18).map((b) => b.id);

    const syntheticAddon: DomainSkillAddonV1 = {
      schema: FORMUE_ADDON_SCHEMA_VERSION,
      slug: 'theme-addon',
      name: 'Theme Addon',
      summary: 'Synthetic addon for theme test.',
      author: 'formue',
      license: 'CC0-1.0',
      rules: Array.from({ length: 6 }, (_, i) => `Addon rule ${i + 1}.`),
    };

    const skill = compileSkillMd(cfg, { addon: syntheticAddon });
    const lines = skill.trimEnd().split('\n');
    expect(lines.length).toBeLessThanOrEqual(SKILL_MAX_LINES);
    expect(HEX_LITERAL_RE.test(skill)).toBe(false);
    expect(skill).toContain('**Theme (Neubrutalist — takes precedence over base radii/surfaces):**');

    const design = compileDesignMd(cfg, { kitName: 'Brutal Demo' });
    expect(design).toContain('- **Theme:** Neubrutalist');

    const baseKit: TasteKitV1 = {
      schema: 'formue/v1',
      slug: 'theme-base',
      name: 'Theme Base',
      summary: 'Baseline kit for theme diff.',
      author: 'formue',
      license: 'CC0-1.0',
      config: {
        sidebar: DEFAULT_CONFIG.sidebar,
        card: DEFAULT_CONFIG.card,
        table: DEFAULT_CONFIG.table,
        control: DEFAULT_CONFIG.control,
        density: DEFAULT_CONFIG.density,
        fontPairing: DEFAULT_CONFIG.fontPairing,
        paletteId: DEFAULT_CONFIG.paletteId,
        colors: structuredClone(DEFAULT_CONFIG.colors),
        defaultPreviewMode: 'light',
        bannedRuleIds: [...DEFAULT_CONFIG.bannedRuleIds],
      },
    };
    const tweaked = kitToTasteConfig(baseKit);
    tweaked.theme = 'terminal';
    const diffs = diffConfigFromKit(tweaked, baseKit);
    expect(diffs).toContainEqual({
      label: 'Theme',
      before: 'Minimalist',
      after: 'Retro Terminal',
    });
  });
});
