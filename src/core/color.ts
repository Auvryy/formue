import type { ColorTokens, DualModeColors, ThemeMode } from '../presets/types';

export interface RgbColor {
  r: number; // 0..255
  g: number; // 0..255
  b: number; // 0..255
}

export interface OklabColor {
  L: number; // 0..1
  a: number;
  b: number;
}

export interface ContrastFailure {
  mode: ThemeMode;
  pairId:
    | 'text-bg'
    | 'text-surface'
    | 'textMuted-bg'
    | 'textMuted-surface'
    | 'accentFg-accent'
    | 'accent-surface';
  label: string;
  fgToken: keyof ColorTokens | 'accentFg';
  bgToken: keyof ColorTokens;
  fg: string;
  bg: string;
  ratio: number;
  required: number;
}

export interface ContrastAuditResult {
  passing: boolean;
  failures: ContrastFailure[];
}

export interface ContrastFixChange {
  mode: ThemeMode;
  token: 'text' | 'textMuted' | 'accent';
  pairLabel: string;
  before: string;
  after: string;
  beforeRatio: number;
  afterRatio: number;
}

export interface ContrastAutoFixResult {
  colors: DualModeColors;
  changes: ContrastFixChange[];
}

const FULL_HEX_RE = /^#[0-9A-Fa-f]{6}$/;
const SHORT_HEX_RE = /^#[0-9A-Fa-f]{3}$/;

export function isValidHex(value: unknown): value is string {
  return typeof value === 'string' && FULL_HEX_RE.test(value.trim());
}

export function normalizeHex(value: string): string | null {
  const trimmed = value.trim();
  if (FULL_HEX_RE.test(trimmed)) {
    return trimmed.toUpperCase();
  }
  if (SHORT_HEX_RE.test(trimmed)) {
    const [, r, g, b] = trimmed;
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  return null;
}

export function hexToRgb(hex: string): RgbColor {
  const normalized = normalizeHex(hex);
  if (!normalized) {
    throw new Error(`Invalid hex color: ${hex}`);
  }
  const n = Number.parseInt(normalized.slice(1), 16);
  return {
    r: (n >> 16) & 255,
    g: (n >> 8) & 255,
    b: n & 255,
  };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clampByte = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  const toHex = (v: number) => clampByte(v).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

function srgbChannelToLinear(channel255: number): number {
  const c = channel255 / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function linearToSrgbChannel(linear: number): number {
  const clamped = Math.max(0, Math.min(1, linear));
  const srgb = clamped <= 0.0031308 ? 12.92 * clamped : 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055;
  return Math.round(srgb * 255);
}

/**
 * Exact WCAG 2.1 relative luminance (0..1).
 */
export function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const R = srgbChannelToLinear(r);
  const G = srgbChannelToLinear(g);
  const B = srgbChannelToLinear(b);
  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}

/**
 * Exact WCAG 2.1 contrast ratio (1..21).
 */
export function contrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Chooses calibrated charcoal ink (#18181B) or white (#FFFFFF) using exact WCAG 2.1 contrast.
 */
export function getReadableOn(bgHex: string): '#18181B' | '#FFFFFF' {
  const darkInk = '#18181B';
  const lightInk = '#FFFFFF';
  return contrastRatio(darkInk, bgHex) >= contrastRatio(lightInk, bgHex) ? darkInk : lightInk;
}

/**
 * Convert #RRGGBB sRGB to Björn Ottosson OKLab.
 */
export function hexToOklab(hex: string): OklabColor {
  const { r, g, b } = hexToRgb(hex);
  const lr = srgbChannelToLinear(r);
  const lg = srgbChannelToLinear(g);
  const lb = srgbChannelToLinear(b);

  const l = 0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb;
  const m = 0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb;
  const s = 0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb;

  const l_ = Math.cbrt(l);
  const m_ = Math.cbrt(m);
  const s_ = Math.cbrt(s);

  return {
    L: 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_,
    a: 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_,
    b: 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_,
  };
}

function oklabToLinearSrgb(L: number, a: number, b: number): [number, number, number] {
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;

  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  return [
    +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

function isInSrgbGamut(r: number, g: number, b: number): boolean {
  const eps = 1e-4;
  return r >= -eps && r <= 1 + eps && g >= -eps && g <= 1 + eps && b >= -eps && b <= 1 + eps;
}

/**
 * Convert OKLab to #RRGGBB, preserving lightness and hue via binary-search chroma clamping when out of sRGB gamut.
 */
export function oklabToHex(lab: OklabColor): string {
  const L = Math.max(0, Math.min(1, lab.L));
  if (L <= 0) return '#000000'; // craft-lint-allow: no-pure-black (OKLab L=0 math boundary)
  if (L >= 1) return '#FFFFFF';

  const direct = oklabToLinearSrgb(L, lab.a, lab.b);
  if (isInSrgbGamut(direct[0], direct[1], direct[2])) {
    return rgbToHex(
      linearToSrgbChannel(direct[0]),
      linearToSrgbChannel(direct[1]),
      linearToSrgbChannel(direct[2])
    );
  }

  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 20; i += 1) {
    const mid = (lo + hi) / 2;
    const candidate = oklabToLinearSrgb(L, lab.a * mid, lab.b * mid);
    if (isInSrgbGamut(candidate[0], candidate[1], candidate[2])) {
      lo = mid;
    } else {
      hi = mid;
    }
  }

  const clamped = oklabToLinearSrgb(L, lab.a * lo, lab.b * lo);
  return rgbToHex(
    linearToSrgbChannel(clamped[0]),
    linearToSrgbChannel(clamped[1]),
    linearToSrgbChannel(clamped[2])
  );
}

/**
 * Convert OKLCH (L in 0..1, C >= 0, hDeg in degrees) to gamut-clamped #RRGGBB.
 */
export function oklchToHex(L: number, C: number, hDeg: number): string {
  const hRad = (hDeg * Math.PI) / 180;
  const safeC = Math.max(0, C);
  return oklabToHex({
    L: Math.max(0, Math.min(1, L)),
    a: safeC * Math.cos(hRad),
    b: safeC * Math.sin(hRad),
  });
}

/**
 * Euclidean perceptual distance in OKLab space.
 */
export function oklabDeltaE(hexA: string, hexB: string): number {
  const a = hexToOklab(hexA);
  const b = hexToOklab(hexB);
  return Math.hypot(a.L - b.L, a.a - b.a, a.b - b.b);
}

export function roundRatio(ratio: number): number {
  return Math.round(ratio * 100) / 100;
}

export function auditModeContrast(tokens: ColorTokens, mode: ThemeMode): ContrastFailure[] {
  const failures: ContrastFailure[] = [];
  const accentFg = getReadableOn(tokens.accent);

  const checks: Array<{
    pairId: ContrastFailure['pairId'];
    label: string;
    fgToken: ContrastFailure['fgToken'];
    bgToken: ContrastFailure['bgToken'];
    fg: string;
    bg: string;
    required: number;
  }> = [
    {
      pairId: 'text-bg',
      label: 'Text / Canvas',
      fgToken: 'text',
      bgToken: 'bg',
      fg: tokens.text,
      bg: tokens.bg,
      required: 4.5,
    },
    {
      pairId: 'text-surface',
      label: 'Text / Surface',
      fgToken: 'text',
      bgToken: 'surface',
      fg: tokens.text,
      bg: tokens.surface,
      required: 4.5,
    },
    {
      pairId: 'textMuted-bg',
      label: 'Muted / Canvas',
      fgToken: 'textMuted',
      bgToken: 'bg',
      fg: tokens.textMuted,
      bg: tokens.bg,
      required: 4.5,
    },
    {
      pairId: 'textMuted-surface',
      label: 'Muted / Surface',
      fgToken: 'textMuted',
      bgToken: 'surface',
      fg: tokens.textMuted,
      bg: tokens.surface,
      required: 4.5,
    },
    {
      pairId: 'accentFg-accent',
      label: 'Accent Ink / Accent',
      fgToken: 'accentFg',
      bgToken: 'accent',
      fg: accentFg,
      bg: tokens.accent,
      required: 4.5,
    },
    {
      pairId: 'accent-surface',
      label: 'Accent / Surface',
      fgToken: 'accent',
      bgToken: 'surface',
      fg: tokens.accent,
      bg: tokens.surface,
      required: 3.0,
    },
  ];

  for (const c of checks) {
    const ratio = contrastRatio(c.fg, c.bg);
    if (ratio < c.required) {
      failures.push({
        mode,
        pairId: c.pairId,
        label: c.label,
        fgToken: c.fgToken,
        bgToken: c.bgToken,
        fg: c.fg.toUpperCase(),
        bg: c.bg.toUpperCase(),
        ratio: roundRatio(ratio),
        required: c.required,
      });
    }
  }

  return failures;
}

export function auditPaletteContrast(colors: DualModeColors): ContrastAuditResult {
  const failures = [
    ...auditModeContrast(colors.light, 'light'),
    ...auditModeContrast(colors.dark, 'dark'),
  ];
  return {
    passing: failures.length === 0,
    failures,
  };
}

/**
 * Adjusts OKLab lightness while preserving hue/chroma so `fgHex` reaches `minRatio` against all `bgHexes`.
 */
function solveForegroundLightness(
  fgHex: string,
  bgHexes: string[],
  minRatio: number
): string {
  const satisfies = (hex: string) => bgHexes.every((bg) => contrastRatio(hex, bg) >= minRatio);
  if (satisfies(fgHex)) return fgHex.toUpperCase();

  const lab = hexToOklab(fgHex);
  const avgBgL = bgHexes.reduce((sum, bg) => sum + hexToOklab(bg).L, 0) / bgHexes.length;

  // Search both darker and lighter directions; prefer minimal lightness shift that satisfies all backgrounds.
  const searchDirection = (targetL: number): { hex: string; delta: number } | null => {
    const endHex = oklabToHex({ L: targetL, a: lab.a, b: lab.b });
    if (!satisfies(endHex)) return null;

    let lo = lab.L;
    let hi = targetL;
    let best = endHex;
    for (let i = 0; i < 22; i += 1) {
      const mid = (lo + hi) / 2;
      const candidate = oklabToHex({ L: mid, a: lab.a, b: lab.b });
      if (satisfies(candidate)) {
        best = candidate;
        hi = mid;
      } else {
        lo = mid;
      }
    }
    return { hex: best, delta: Math.abs(hexToOklab(best).L - lab.L) };
  };

  // Avoid pure #000000 by clamping dark search floor to L = 0.14 (~#09090B)
  const darker = searchDirection(0.14);
  const lighter = searchDirection(0.98);

  if (darker && lighter) {
    // Prefer moving away from average background lightness; break ties by smallest delta.
    if (avgBgL >= 0.5) return darker.hex;
    return lighter.hex;
  }
  if (darker) return darker.hex;
  if (lighter) return lighter.hex;

  return avgBgL >= 0.5 ? '#18181B' : '#F4F4F5';
}

/**
 * Adjusts accent lightness minimally so BOTH `accent / surface >= 3.0` AND `getReadableOn(accent) / accent >= 4.5`.
 */
function solveAccentLightness(accentHex: string, surfaceHex: string): string {
  const satisfies = (hex: string) =>
    contrastRatio(hex, surfaceHex) >= 3.0 && contrastRatio(getReadableOn(hex), hex) >= 4.5;

  if (satisfies(accentHex)) return accentHex.toUpperCase();

  const lab = hexToOklab(accentHex);
  let bestHex: string | null = null;
  let bestDelta = Number.POSITIVE_INFINITY;

  // Scan fine lightness steps (0.16..0.95) preserving OKLab hue/chroma to find nearest valid accent
  for (let step = 16; step <= 95; step += 1) {
    const L = step / 100;
    const candidate = oklabToHex({ L, a: lab.a, b: lab.b });
    if (satisfies(candidate)) {
      const delta = Math.abs(L - lab.L);
      if (delta < bestDelta) {
        bestDelta = delta;
        bestHex = candidate;
      }
    }
  }

  if (bestHex) return bestHex;
  return relativeLuminance(surfaceHex) > 0.5 ? '#18181B' : '#E4E4E7';
}

/**
 * Hue-preserving dual-mode WCAG 2.1 Auto-fix solver.
 * Prefers adjusting `text` and `textMuted` before touching brand `accent`.
 */
export function autoFixPaletteContrast(colors: DualModeColors): ContrastAutoFixResult {
  const next: DualModeColors = {
    light: { ...colors.light },
    dark: { ...colors.dark },
  };
  const changes: ContrastFixChange[] = [];

  for (const mode of ['light', 'dark'] as const) {
    const tokens = next[mode];
    const bgs = [tokens.bg, tokens.surface];

    // 1. Primary text vs canvas & surface (ensure primary text stays stronger than muted text)
    const minTextRatio = Math.min(
      contrastRatio(tokens.text, tokens.bg),
      contrastRatio(tokens.text, tokens.surface)
    );
    const mutedRatioAgainstSurface = contrastRatio(tokens.textMuted, tokens.surface);
    const targetTextRatio = Math.min(14, Math.max(4.6, mutedRatioAgainstSurface + 1.5));
    if (minTextRatio < 4.5) {
      const before = tokens.text.toUpperCase();
      const after = solveForegroundLightness(before, bgs, targetTextRatio);
      if (after !== before) {
        tokens.text = after;
        changes.push({
          mode,
          token: 'text',
          pairLabel: 'Text / Surface',
          before,
          after,
          beforeRatio: roundRatio(minTextRatio),
          afterRatio: roundRatio(
            Math.min(contrastRatio(after, tokens.bg), contrastRatio(after, tokens.surface))
          ),
        });
      }
    }

    // 2. Muted text vs canvas & surface
    const minMutedRatio = Math.min(
      contrastRatio(tokens.textMuted, tokens.bg),
      contrastRatio(tokens.textMuted, tokens.surface)
    );
    if (minMutedRatio < 4.5) {
      const before = tokens.textMuted.toUpperCase();
      const after = solveForegroundLightness(before, bgs, 4.6);
      if (after !== before) {
        tokens.textMuted = after;
        changes.push({
          mode,
          token: 'textMuted',
          pairLabel: 'Muted / Surface',
          before,
          after,
          beforeRatio: roundRatio(minMutedRatio),
          afterRatio: roundRatio(
            Math.min(contrastRatio(after, tokens.bg), contrastRatio(after, tokens.surface))
          ),
        });
      }
    }

    // 3. Accent only if accent/surface < 3.0 or accentFg/accent < 4.5
    const accentSurface = contrastRatio(tokens.accent, tokens.surface);
    const accentFgRatio = contrastRatio(getReadableOn(tokens.accent), tokens.accent);
    if (accentSurface < 3.0 || accentFgRatio < 4.5) {
      const before = tokens.accent.toUpperCase();
      const after = solveAccentLightness(before, tokens.surface);
      if (after !== before) {
        const limitingBefore = accentSurface < 3.0 ? accentSurface : accentFgRatio;
        const limitingAfter =
          accentSurface < 3.0
            ? contrastRatio(after, tokens.surface)
            : contrastRatio(getReadableOn(after), after);
        tokens.accent = after;
        changes.push({
          mode,
          token: 'accent',
          pairLabel: accentSurface < 3.0 ? 'Accent / Surface' : 'Accent Ink / Accent',
          before,
          after,
          beforeRatio: roundRatio(limitingBefore),
          afterRatio: roundRatio(limitingAfter),
        });
      }
    }
  }

  return { colors: next, changes };
}
