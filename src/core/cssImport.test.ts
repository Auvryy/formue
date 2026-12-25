import { describe, expect, it } from 'vitest';
import { DEFAULT_CONFIG } from '../presets';
import {
  applyImportedCssToConfig,
  MAX_CSS_IMPORT_BYTES,
  parseCssColorToHex,
  parseGlobalsCssImport,
} from './cssImport';

describe('cssImport (ReDoS-safe, oklch, shadcn bare HSL, 50KB cap)', () => {
  it('parses hex, rgb, hsl, bare shadcn HSL triplets, and oklch colors', () => {
    expect(parseCssColorToHex('#abc')).toBe('#AABBCC');
    expect(parseCssColorToHex('#18181b')).toBe('#18181B');
    expect(parseCssColorToHex('rgb(24, 24, 27)')).toBe('#18181B');
    expect(parseCssColorToHex('rgb(24 24 27 / 80%)')).toBe('#18181B');
    expect(parseCssColorToHex('hsl(222.2 47.4% 11.2%)')).toBe('#0F172A');
    expect(parseCssColorToHex('222.2 47.4% 11.2%')).toBe('#0F172A');
    expect(parseCssColorToHex('0 0% 100%')).toBe('#FFFFFF');
    const oklchWhite = parseCssColorToHex('oklch(1 0 0)');
    expect(oklchWhite).toBe('#FFFFFF');
    const oklchBlue = parseCssColorToHex('oklch(0.62 0.22 255)');
    expect(oklchBlue).toMatch(/^#[0-9A-F]{6}$/);
  });

  it('extracts Light and Dark tokens from shadcn/ui + Tailwind v4 globals.css', () => {
    const sampleCss = `
/* shadcn/ui + Tailwind v4 */
:root {
  --background: 0 0% 100%;
  --foreground: 222.2 84% 4.9%;
  --card: oklch(0.99 0 0);
  --muted: 210 40% 96.1%;
  --muted-foreground: 215.4 16.3% 46.9%;
  --border: 214.3 31.8% 91.4%;
  --primary: oklch(0.52 0.21 262);
  --ring: var(--unknown-external-ring);
}

.dark {
  --background: 222.2 84% 4.9%;
  --foreground: 210 40% 98%;
  --card: #161B24;
  --muted: #1E2532;
  --muted-foreground: #94A3B8;
  --border: #2B3547;
  --primary: #60A5FA;
}
`;

    const res = parseGlobalsCssImport(sampleCss);
    expect(res.ok).toBe(true);
    expect(res.oversized).toBe(false);
    expect(res.missingDarkTokens).toBe(false);
    expect(res.light.bg).toBe('#FFFFFF');
    expect(res.light.text).toBe('#020817');
    expect(res.light.surface).toMatch(/^#[0-9A-F]{6}$/);
    expect(res.light.accent).toMatch(/^#[0-9A-F]{6}$/);
    expect(res.dark.surface).toBe('#161B24');
    expect(res.dark.accent).toBe('#60A5FA');
    expect(res.unparsedVars).toContain('--ring');

    const applied = applyImportedCssToConfig(DEFAULT_CONFIG, res);
    expect(applied.importedMode).toBe(true);
    expect(applied.colors.dark.accent).toBe('#60A5FA');
  });

  it('supports @media (prefers-color-scheme: dark) and flags missing dark tokens', () => {
    const mediaCss = `
:root { --bg: #F7F7F5; --text: #18181B; }
@media (prefers-color-scheme: dark) {
  :root { --bg: #0E0E11; --text: #F4F4F5; }
}
`;
    const mediaRes = parseGlobalsCssImport(mediaCss);
    expect(mediaRes.ok).toBe(true);
    expect(mediaRes.missingDarkTokens).toBe(false);
    expect(mediaRes.dark.bg).toBe('#0E0E11');

    const lightOnly = parseGlobalsCssImport(':root { --background: #FFFFFF; --foreground: #18181B; }');
    expect(lightOnly.ok).toBe(true);
    expect(lightOnly.missingDarkTokens).toBe(true);
  });

  it('rejects >50KB inputs and stays linear-time on pathological ReDoS-like CSS', () => {
    const huge = `:root { --bg: #ffffff; } ${'/* comment */'.repeat(4500)}`;
    expect(Buffer.byteLength(huge, 'utf8')).toBeGreaterThan(MAX_CSS_IMPORT_BYTES);
    const over = parseGlobalsCssImport(huge);
    expect(over.ok).toBe(false);
    expect(over.oversized).toBe(true);

    // 45KB pathological comment + brace stress fixture
    const stress = `:root { ${`/* ${'*'.repeat(120)} */ `.repeat(320)} --bg: #F5F5F4; }`;
    expect(Buffer.byteLength(stress, 'utf8')).toBeLessThan(MAX_CSS_IMPORT_BYTES);
    const t0 = performance.now();
    const res = parseGlobalsCssImport(stress);
    const elapsedMs = performance.now() - t0;
    expect(res.ok).toBe(true);
    expect(res.light.bg).toBe('#F5F5F4');
    expect(elapsedMs).toBeLessThan(100);
  });
});
