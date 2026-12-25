import type { ColorTokens, TasteConfig, ThemeMode } from '../presets/types';
import { normalizeHex, oklchToHex, rgbToHex } from './color';

export const MAX_CSS_IMPORT_BYTES = 51200; // 50 KB

export type ExtractedTokenMap = Partial<Record<keyof ColorTokens, string>>;

export interface CssImportResult {
  ok: boolean;
  oversized: boolean;
  byteLength: number;
  light: ExtractedTokenMap;
  dark: ExtractedTokenMap;
  parsedCount: number;
  unparsedVars: string[];
  missingDarkTokens: boolean;
}

const ROLE_ALIASES: Array<{ role: keyof ColorTokens; names: ReadonlyArray<string> }> = [
  { role: 'bg', names: ['--fm-canvas', '--background', '--canvas', '--bg'] },
  { role: 'surface', names: ['--fm-surface', '--card', '--surface', '--popover'] },
  { role: 'muted', names: ['--fm-surface-muted', '--muted', '--secondary', '--surface-muted'] },
  { role: 'border', names: ['--fm-line', '--border', '--line', '--input'] },
  { role: 'text', names: ['--fm-ink', '--foreground', '--ink', '--text', '--card-foreground'] },
  { role: 'textMuted', names: ['--fm-ink-muted', '--muted-foreground', '--ink-muted', '--text-muted'] },
  { role: 'accent', names: ['--fm-accent', '--primary', '--accent', '--ring'] },
  { role: 'success', names: ['--fm-success', '--success'] },
  { role: 'warning', names: ['--fm-warning', '--warning'] },
  { role: 'danger', names: ['--fm-danger', '--destructive', '--danger'] },
];

const UTF8_ENCODER = new TextEncoder();

/**
 * Linear-time comment stripper (zero backtracking regexes).
 */
export function stripCssComments(css: string): string {
  let out = '';
  let i = 0;
  const len = css.length;
  let inQuote: '"' | "'" | null = null;

  while (i < len) {
    const ch = css[i];
    if (inQuote) {
      out += ch;
      if (ch === '\\' && i + 1 < len) {
        out += css[i + 1];
        i += 2;
        continue;
      }
      if (ch === inQuote) inQuote = null;
      i += 1;
      continue;
    }
    if (ch === '"' || ch === "'") {
      inQuote = ch;
      out += ch;
      i += 1;
      continue;
    }
    if (ch === '/' && i + 1 < len && css[i + 1] === '*') {
      i += 2;
      while (i < len && !(css[i] === '*' && i + 1 < len && css[i + 1] === '/')) {
        i += 1;
      }
      i += 2;
      out += ' ';
      continue;
    }
    out += ch;
    i += 1;
  }
  return out;
}

function hslToHex(hDeg: number, sPct: number, lPct: number): string {
  const h = (((hDeg % 360) + 360) % 360) / 360;
  const s = Math.max(0, Math.min(100, sPct)) / 100;
  const l = Math.max(0, Math.min(100, lPct)) / 100;

  if (s === 0) {
    const v = l * 255;
    return rgbToHex(v, v, v);
  }

  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const hue2rgb = (tInput: number) => {
    let t = tInput;
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };

  return rgbToHex(hue2rgb(h + 1 / 3) * 255, hue2rgb(h) * 255, hue2rgb(h - 1 / 3) * 255);
}

function parseAngleDeg(token: string): number | null {
  const t = token.trim().toLowerCase();
  if (t.endsWith('deg')) {
    const n = Number.parseFloat(t.slice(0, -3));
    return Number.isFinite(n) ? n : null;
  }
  if (t.endsWith('rad')) {
    const n = Number.parseFloat(t.slice(0, -3));
    return Number.isFinite(n) ? (n * 180) / Math.PI : null;
  }
  if (t.endsWith('turn')) {
    const n = Number.parseFloat(t.slice(0, -4));
    return Number.isFinite(n) ? n * 360 : null;
  }
  if (t.endsWith('grad')) {
    const n = Number.parseFloat(t.slice(0, -4));
    return Number.isFinite(n) ? n * 0.9 : null;
  }
  const n = Number.parseFloat(t);
  return Number.isFinite(n) ? n : null;
}

function splitCssColorArgs(rawInner: string): string[] {
  const beforeSlash = rawInner.split('/')[0] ?? '';
  return beforeSlash
    .replace(/,/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

/**
 * Parses #RGB/#RRGGBB/#RGBA/#RRGGBBAA, rgb(), hsl(), bare shadcn HSL triplets, and oklch().
 */
export function parseCssColorToHex(rawValue: string): string | null {
  const trimmed = rawValue.replace(/!important\b/i, '').trim();
  if (!trimmed) return null;

  // Hex (#RGB, #RRGGBB, #RGBA, #RRGGBBAA)
  if (trimmed.startsWith('#')) {
    if (trimmed.length === 4 || trimmed.length === 7) {
      return normalizeHex(trimmed);
    }
    if (trimmed.length === 5) {
      return normalizeHex(trimmed.slice(0, 4));
    }
    if (trimmed.length === 9) {
      return normalizeHex(trimmed.slice(0, 7));
    }
    return null;
  }

  const lower = trimmed.toLowerCase();

  // rgb(...) / rgba(...)
  if ((lower.startsWith('rgb(') || lower.startsWith('rgba(')) && trimmed.endsWith(')')) {
    const inner = trimmed.slice(trimmed.indexOf('(') + 1, -1);
    const parts = splitCssColorArgs(inner);
    if (parts.length < 3) return null;
    const channels = parts.slice(0, 3).map((p) => {
      if (p.endsWith('%')) {
        const pct = Number.parseFloat(p.slice(0, -1));
        return Number.isFinite(pct) ? (pct / 100) * 255 : Number.NaN;
      }
      return Number.parseFloat(p);
    });
    if (channels.some((c) => !Number.isFinite(c))) return null;
    return rgbToHex(channels[0], channels[1], channels[2]);
  }

  // hsl(...) / hsla(...)
  if ((lower.startsWith('hsl(') || lower.startsWith('hsla(')) && trimmed.endsWith(')')) {
    const inner = trimmed.slice(trimmed.indexOf('(') + 1, -1);
    const parts = splitCssColorArgs(inner);
    if (parts.length < 3) return null;
    const h = parseAngleDeg(parts[0]);
    const s = parts[1].endsWith('%') ? Number.parseFloat(parts[1].slice(0, -1)) : Number.NaN;
    const l = parts[2].endsWith('%') ? Number.parseFloat(parts[2].slice(0, -1)) : Number.NaN;
    if (h === null || !Number.isFinite(s) || !Number.isFinite(l)) return null;
    return hslToHex(h, s, l);
  }

  // oklch(L C H [/ a])
  if (lower.startsWith('oklch(') && trimmed.endsWith(')')) {
    const inner = trimmed.slice(6, -1);
    const parts = splitCssColorArgs(inner);
    if (parts.length < 3) return null;
    const rawL = parts[0];
    const L = rawL.endsWith('%')
      ? Number.parseFloat(rawL.slice(0, -1)) / 100
      : Number.parseFloat(rawL);
    const rawC = parts[1];
    const C = rawC.endsWith('%')
      ? (Number.parseFloat(rawC.slice(0, -1)) / 100) * 0.4
      : Number.parseFloat(rawC);
    const H = parseAngleDeg(parts[2]);
    if (!Number.isFinite(L) || !Number.isFinite(C) || H === null) return null;
    return oklchToHex(L, C, H);
  }

  // Bare shadcn/ui HSL triplet: "222.2 47.4% 11.2%" (optional "/ 0.8")
  const bareParts = splitCssColorArgs(trimmed);
  if (bareParts.length === 3 && bareParts[1].endsWith('%') && bareParts[2].endsWith('%')) {
    const h = parseAngleDeg(bareParts[0]);
    const s = Number.parseFloat(bareParts[1].slice(0, -1));
    const l = Number.parseFloat(bareParts[2].slice(0, -1));
    if (h !== null && Number.isFinite(s) && Number.isFinite(l)) {
      return hslToHex(h, s, l);
    }
  }

  return null;
}

function classifySelectorMode(selector: string, inDarkMedia: boolean): ThemeMode | null {
  const s = selector.toLowerCase();
  if (
    s.includes('.dark') ||
    s.includes('data-theme="dark"') ||
    s.includes("data-theme='dark'") ||
    s.includes('data-theme=dark')
  ) {
    return 'dark';
  }
  if (s.includes(':root') || /\bhtml\b/.test(s) || /\bbody\b/.test(s)) {
    return inDarkMedia ? 'dark' : 'light';
  }
  return null;
}

function parseDeclarations(
  body: string,
  target: Map<string, string>,
  unparsedVars: Set<string>
): void {
  const entries = body.split(';');
  for (const entry of entries) {
    const colon = entry.indexOf(':');
    if (colon === -1) continue;
    const name = entry.slice(0, colon).trim().toLowerCase();
    if (!name.startsWith('--')) continue;
    const value = entry.slice(colon + 1).trim();
    if (!value) continue;
    if (value.toLowerCase().includes('var(')) {
      unparsedVars.add(name);
    }
    target.set(name, value);
  }
}

function extractRolesFromScope(
  rawVars: Map<string, string>,
  unresolvedOut: Set<string>
): ExtractedTokenMap {
  const extracted: ExtractedTokenMap = {};

  for (const { role, names } of ROLE_ALIASES) {
    for (const varName of names) {
      const rawVal = rawVars.get(varName);
      if (!rawVal) continue;

      let resolved = rawVal;
      // Resolve simple single-hop var(--other) within the same scope if present
      if (resolved.toLowerCase().startsWith('var(') && resolved.endsWith(')')) {
        const inner = resolved.slice(4, -1).split(',')[0]?.trim().toLowerCase() ?? '';
        const aliasVal = rawVars.get(inner);
        if (aliasVal && !aliasVal.toLowerCase().includes('var(')) {
          resolved = aliasVal;
        } else {
          unresolvedOut.add(varName);
          continue;
        }
      }

      const hex = parseCssColorToHex(resolved);
      if (hex) {
        extracted[role] = hex;
        unresolvedOut.delete(varName);
        break;
      }
    }
  }

  return extracted;
}

/**
 * Linear-time ReDoS-safe CSS variable scanner (50KB cap).
 * Scans `:root`, `.dark`, `[data-theme="dark"]`, and `@media (prefers-color-scheme: dark)`.
 */
export function parseGlobalsCssImport(rawCss: string): CssImportResult {
  const byteLength = UTF8_ENCODER.encode(rawCss).byteLength;
  if (byteLength > MAX_CSS_IMPORT_BYTES) {
    return {
      ok: false,
      oversized: true,
      byteLength,
      light: {},
      dark: {},
      parsedCount: 0,
      unparsedVars: [],
      missingDarkTokens: false,
    };
  }

  const cleaned = stripCssComments(rawCss);
  const lightVars = new Map<string, string>();
  const darkVars = new Map<string, string>();
  const unparsedVars = new Set<string>();

  interface Frame {
    header: string;
    isDarkMedia: boolean;
    bodyStart: number;
    hasNestedBlocks: boolean;
  }

  const stack: Frame[] = [];
  let tokenStart = 0;
  let inQuote: '"' | "'" | null = null;

  for (let i = 0; i < cleaned.length; i += 1) {
    const ch = cleaned[i];
    if (inQuote) {
      if (ch === '\\') {
        i += 1;
        continue;
      }
      if (ch === inQuote) inQuote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      inQuote = ch;
      continue;
    }

    if (ch === '{') {
      const header = cleaned.slice(tokenStart, i).trim();
      const parent = stack[stack.length - 1];
      if (parent) parent.hasNestedBlocks = true;
      const lowerHeader = header.toLowerCase();
      const isDarkMedia =
        (parent?.isDarkMedia ?? false) ||
        (lowerHeader.startsWith('@media') &&
          lowerHeader.includes('prefers-color-scheme') &&
          lowerHeader.includes('dark'));

      stack.push({
        header,
        isDarkMedia,
        bodyStart: i + 1,
        hasNestedBlocks: false,
      });
      tokenStart = i + 1;
      continue;
    }

    if (ch === '}') {
      const frame = stack.pop();
      if (frame && !frame.hasNestedBlocks) {
        const mode = classifySelectorMode(frame.header, frame.isDarkMedia);
        if (mode) {
          const body = cleaned.slice(frame.bodyStart, i);
          parseDeclarations(body, mode === 'dark' ? darkVars : lightVars, unparsedVars);
        }
      }
      tokenStart = i + 1;
      continue;
    }

    if (ch === ';' && stack.length === 0) {
      tokenStart = i + 1;
    }
  }

  const light = extractRolesFromScope(lightVars, unparsedVars);
  const dark = extractRolesFromScope(darkVars, unparsedVars);
  const lightCount = Object.keys(light).length;
  const darkCount = Object.keys(dark).length;
  const parsedCount = lightCount + darkCount;

  return {
    ok: parsedCount > 0,
    oversized: false,
    byteLength,
    light,
    dark,
    parsedCount,
    unparsedVars: Array.from(unparsedVars).sort(),
    missingDarkTokens: lightCount > 0 && darkCount === 0,
  };
}

/**
 * Applies imported tokens onto a TasteConfig and activates Existing-App Mode (`importedMode = true`).
 */
export function applyImportedCssToConfig(
  baseConfig: TasteConfig,
  imported: CssImportResult
): TasteConfig {
  if (!imported.ok) return baseConfig;
  return {
    ...baseConfig,
    importedMode: true,
    colors: {
      light: { ...baseConfig.colors.light, ...imported.light },
      dark: { ...baseConfig.colors.dark, ...imported.dark },
    },
  };
}
