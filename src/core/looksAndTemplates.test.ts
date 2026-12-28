import { describe, expect, it } from 'vitest';
import {
  COLOR_PALETTES,
  DEFAULT_CONFIG,
  findMatchingLookId,
  FONT_PAIRINGS,
  getColorPalette,
  LOOK_PRESETS,
  PAGE_TEMPLATES,
  THEME_PRESETS,
} from '../presets';
import { contrastRatio } from './color';

const FORBIDDEN_LOOK_NAMES = [
  'clear day',
  'bare metal',
  'paper trail',
  'basalt',
  'piano black',
  'night launch',
  'control room',
  'obsidian',
  'pebble',
  'signal',
  'ink press',
  'bento',
  'bevel studio',
  'figma',
  'material',
  'linear',
  'vercel',
  'stripe',
  'apple',
  'google',
  'acme',
  'nexus',
];

describe('PAGE_TEMPLATES', () => {
  it('defines 10 unique inside-app page templates', () => {
    expect(PAGE_TEMPLATES).toHaveLength(10);
    const ids = new Set(PAGE_TEMPLATES.map((t) => t.id));
    expect(ids.size).toBe(10);
    for (const tpl of PAGE_TEMPLATES) {
      expect(tpl.label.trim().length).toBeGreaterThan(0);
      expect(tpl.shortLabel.trim().length).toBeGreaterThan(0);
    }
  });
});

describe('LOOK_PRESETS', () => {
  it('defines 16 unique looks balanced across light and dark polarities', () => {
    expect(LOOK_PRESETS).toHaveLength(16);
    expect(new Set(LOOK_PRESETS.map((l) => l.id)).size).toBe(16);
    expect(LOOK_PRESETS.filter((l) => l.polarity === 'light')).toHaveLength(8);
    expect(LOOK_PRESETS.filter((l) => l.polarity === 'dark')).toHaveLength(8);
  });

  it('covers all 8 theme styles and references valid palettes and fonts with AA contrast', () => {
    const themeIds = new Set(THEME_PRESETS.map((t) => t.id));
    const coveredThemes = new Set(LOOK_PRESETS.map((l) => l.theme));
    const paletteIds = new Set(COLOR_PALETTES.map((p) => p.id));
    const fontIds = new Set(FONT_PAIRINGS.map((f) => f.id));

    expect(coveredThemes).toEqual(themeIds);

    for (const look of LOOK_PRESETS) {
      expect(paletteIds.has(look.paletteId)).toBe(true);
      expect(fontIds.has(look.fontPairing)).toBe(true);
      const lower = look.name.toLowerCase();
      for (const bad of FORBIDDEN_LOOK_NAMES) {
        expect(lower.includes(bad)).toBe(false);
      }

      const modeColors = getColorPalette(look.paletteId).colors[look.polarity];
      expect(contrastRatio(modeColors.text, modeColors.bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(modeColors.text, modeColors.surface)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('matches an applied look and returns null when modified', () => {
    const look = LOOK_PRESETS[3];
    const applied = {
      ...DEFAULT_CONFIG,
      previewMode: look.polarity,
      theme: look.theme,
      paletteId: look.paletteId,
      colors: structuredClone(getColorPalette(look.paletteId).colors),
      fontPairing: look.fontPairing,
      card: look.card,
      control: look.control,
      importedMode: false,
    };

    expect(findMatchingLookId(applied)).toBe(look.id);
    expect(findMatchingLookId({ ...applied, previewMode: 'dark' })).toBe('kiln-stamp');
    expect(findMatchingLookId({ ...applied, fontPairing: 'swiss-grotesque' })).toBeNull();
    expect(findMatchingLookId({ ...applied, importedMode: true })).toBeNull();
  });
});
