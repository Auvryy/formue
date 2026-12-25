import { describe, expect, it } from 'vitest';
import { COLOR_PALETTES } from '../presets';
import {
  auditPaletteContrast,
  autoFixPaletteContrast,
  contrastRatio,
  getReadableOn,
  hexToOklab,
  isValidHex,
  normalizeHex,
  oklabDeltaE,
  oklchToHex,
  relativeLuminance,
} from './color';

describe('color math & WCAG 2.1 AA', () => {
  it('validates and normalizes hex strings', () => {
    expect(isValidHex('#18181b')).toBe(true);
    expect(isValidHex('#fff')).toBe(false);
    expect(normalizeHex('#abc')).toBe('#AABBCC');
    expect(normalizeHex('#18181b')).toBe('#18181B');
    expect(normalizeHex('not-a-color')).toBeNull();
  });

  it('computes exact WCAG 2.1 relative luminance and contrast ratios', () => {
    expect(relativeLuminance('#FFFFFF')).toBeCloseTo(1, 5);
    expect(relativeLuminance('#000000')).toBeCloseTo(0, 5);
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 2);
    expect(contrastRatio('#6E6E73', '#FFFFFF')).toBeGreaterThanOrEqual(5.0);
    expect(contrastRatio('#6E6E73', '#F2F2F0')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#8A8A90', '#FFFFFF')).toBeLessThan(4.5);
  });

  it('chooses readable foreground ink strictly by WCAG 2.1 contrast', () => {
    expect(getReadableOn('#18181B')).toBe('#FFFFFF');
    expect(getReadableOn('#E4E4E7')).toBe('#18181B');
    expect(getReadableOn('#60A5FA')).toBe('#18181B');
    expect(getReadableOn('#1D4ED8')).toBe('#FFFFFF');
    expect(getReadableOn('#F06543')).toBe('#18181B');
  });

  it('passes WCAG 2.1 AA dual-mode audit for all 5 built-in COLOR_PALETTES', () => {
    for (const palette of COLOR_PALETTES) {
      const audit = auditPaletteContrast(palette.colors);
      expect(audit.failures, `Palette ${palette.id} failed WCAG 2.1 AA`).toEqual([]);
      expect(audit.passing).toBe(true);
    }
  });

  it('clamps out-of-gamut OKLCH values smoothly into valid #RRGGBB hex', () => {
    const neutral = oklchToHex(0.985, 0, 0);
    expect(isValidHex(neutral)).toBe(true);
    expect(relativeLuminance(neutral)).toBeGreaterThan(0.9);

    const vivid = oklchToHex(0.65, 0.45, 260);
    expect(isValidHex(vivid)).toBe(true);
    expect(hexToOklab(vivid).L).toBeCloseTo(0.65, 1);
  });

  it('computes OKLab perceptual ΔE', () => {
    expect(oklabDeltaE('#18181B', '#18181B')).toBe(0);
    expect(oklabDeltaE('#18181B', '#1A1A1D')).toBeLessThan(0.02);
    expect(oklabDeltaE('#18181B', '#FFFFFF')).toBeGreaterThan(0.75);
  });

  it('auto-fixes low-contrast palettes while preserving brand accent when only text fails', () => {
    const broken = structuredClone(COLOR_PALETTES[2].colors);
    broken.light.textMuted = '#A1A1AA'; // fails AA on #F8FAFC and #FFFFFF
    broken.dark.text = '#475569'; // fails AA on #161B24

    const beforeAudit = auditPaletteContrast(broken);
    expect(beforeAudit.passing).toBe(false);

    const fixed = autoFixPaletteContrast(broken);
    const afterAudit = auditPaletteContrast(fixed.colors);
    expect(afterAudit.passing).toBe(true);
    expect(fixed.colors.light.accent).toBe(broken.light.accent);
    expect(fixed.colors.dark.accent).toBe(broken.dark.accent);
    expect(fixed.changes.length).toBeGreaterThanOrEqual(2);
  });

  it('auto-fixes low-contrast accent minimally when accent itself fails', () => {
    const broken = structuredClone(COLOR_PALETTES[0].colors);
    broken.light.accent = '#E4E4E7'; // low contrast on #FFFFFF surface
    broken.dark.accent = '#222226'; // low contrast on #151519 surface

    const fixed = autoFixPaletteContrast(broken);
    expect(auditPaletteContrast(fixed.colors).passing).toBe(true);
    expect(fixed.changes.some((c) => c.mode === 'light' && c.token === 'accent')).toBe(true);
    expect(fixed.changes.some((c) => c.mode === 'dark' && c.token === 'accent')).toBe(true);
  });
});
