import { DEFAULT_CONFIG, type ColorTokens, type TasteConfig } from '../presets';
import { isValidHex } from './color';
import {
  getEffectiveBannedRuleIds,
  KIT_SLUG_REGEX,
  sanitizeSelectedBlocks,
  VALID_CARD_IDS,
  VALID_CONTROL_IDS,
  VALID_DENSITY_IDS,
  VALID_FONT_IDS,
  VALID_SIDEBAR_IDS,
  VALID_TABLE_IDS,
} from './schema';

export const MAX_HASH_TOKEN_BYTES = 2048;

const BASE64URL_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const BASE64URL_LOOKUP = new Uint8Array(128).fill(255);
for (let i = 0; i < BASE64URL_ALPHABET.length; i += 1) {
  BASE64URL_LOOKUP[BASE64URL_ALPHABET.charCodeAt(i)] = i;
}

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder('utf-8', { fatal: true });

function bytesToBase64Url(bytes: Uint8Array): string {
  let out = '';
  let i = 0;
  for (; i + 2 < bytes.length; i += 3) {
    const triple = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2];
    out +=
      BASE64URL_ALPHABET[(triple >> 18) & 63] +
      BASE64URL_ALPHABET[(triple >> 12) & 63] +
      BASE64URL_ALPHABET[(triple >> 6) & 63] +
      BASE64URL_ALPHABET[triple & 63];
  }
  const rem = bytes.length - i;
  if (rem === 1) {
    const val = bytes[i] << 16;
    out += BASE64URL_ALPHABET[(val >> 18) & 63] + BASE64URL_ALPHABET[(val >> 12) & 63];
  } else if (rem === 2) {
    const val = (bytes[i] << 16) | (bytes[i + 1] << 8);
    out +=
      BASE64URL_ALPHABET[(val >> 18) & 63] +
      BASE64URL_ALPHABET[(val >> 12) & 63] +
      BASE64URL_ALPHABET[(val >> 6) & 63];
  }
  return out;
}

function base64UrlToBytes(input: string): Uint8Array | null {
  if (!input || input.length > MAX_HASH_TOKEN_BYTES) return null;
  const clean = input.replace(/=+$/, '');
  if (clean.length % 4 === 1) return null;

  const byteLen = Math.floor((clean.length * 3) / 4);
  const bytes = new Uint8Array(byteLen);
  let byteIdx = 0;

  for (let i = 0; i < clean.length; i += 4) {
    const c0 = clean.charCodeAt(i);
    const c1 = clean.charCodeAt(i + 1);
    const c2 = i + 2 < clean.length ? clean.charCodeAt(i + 2) : -1;
    const c3 = i + 3 < clean.length ? clean.charCodeAt(i + 3) : -1;

    if (c0 >= 128 || c1 >= 128 || (c2 >= 128) || (c3 >= 128)) return null;
    const v0 = BASE64URL_LOOKUP[c0];
    const v1 = BASE64URL_LOOKUP[c1];
    const v2 = c2 === -1 ? 0 : BASE64URL_LOOKUP[c2];
    const v3 = c3 === -1 ? 0 : BASE64URL_LOOKUP[c3];

    if (v0 === 255 || v1 === 255 || (c2 !== -1 && v2 === 255) || (c3 !== -1 && v3 === 255)) {
      return null;
    }

    const triple = (v0 << 18) | (v1 << 12) | (v2 << 6) | v3;
    bytes[byteIdx++] = (triple >> 16) & 255;
    if (c2 !== -1) bytes[byteIdx++] = (triple >> 8) & 255;
    if (c3 !== -1) bytes[byteIdx++] = triple & 255;
  }

  return bytes;
}

interface WirePayloadV1 {
  v: 1;
  s: TasteConfig['sidebar'];
  c: TasteConfig['card'];
  t: TasteConfig['table'];
  u: TasteConfig['control'];
  d: TasteConfig['density'];
  f: TasteConfig['fontPairing'];
  p: string;
  m: TasteConfig['previewMode'];
  b: string[];
  l: ColorTokens;
  k: ColorTokens;
  a?: string;
  r?: string;
  x?: string[];
}

function sanitizeWireColors(
  raw: unknown,
  fallback: ColorTokens
): ColorTokens {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ...fallback };
  }
  const obj = raw as Record<string, unknown>;
  const out: ColorTokens = { ...fallback };
  for (const key of Object.keys(fallback) as Array<keyof ColorTokens>) {
    const val = obj[key];
    if (isValidHex(val)) {
      out[key] = val.trim().toUpperCase();
    }
  }
  return out;
}

/**
 * Encodes a TasteConfig into a closed-vocabulary base64url token (≤ 2KB).
 * Strictly strips `customBans`, `importedMode`, and any free text for zero-trust safety.
 */
export function encodeTasteToken(config: TasteConfig): string {
  const payload: WirePayloadV1 = {
    v: 1,
    s: config.sidebar,
    c: config.card,
    t: config.table,
    u: config.control,
    d: config.density,
    f: config.fontPairing,
    p: KIT_SLUG_REGEX.test(config.paletteId) ? config.paletteId : DEFAULT_CONFIG.paletteId,
    m: config.previewMode,
    b: getEffectiveBannedRuleIds(config),
    l: sanitizeWireColors(config.colors.light, DEFAULT_CONFIG.colors.light),
    k: sanitizeWireColors(config.colors.dark, DEFAULT_CONFIG.colors.dark),
  };

  if (config.activeKitSlug && KIT_SLUG_REGEX.test(config.activeKitSlug)) {
    payload.a = config.activeKitSlug;
  }
  if (config.forkedFrom && KIT_SLUG_REGEX.test(config.forkedFrom)) {
    payload.r = config.forkedFrom;
  }
  const cleanBlocks = sanitizeSelectedBlocks(config.selectedBlocks);
  if (cleanBlocks.length > 0) {
    payload.x = cleanBlocks;
  }

  const encoded = bytesToBase64Url(textEncoder.encode(JSON.stringify(payload)));
  if (encoded.length > MAX_HASH_TOKEN_BYTES) {
    throw new Error(`Encoded taste token exceeds ${MAX_HASH_TOKEN_BYTES} bytes`);
  }
  return encoded;
}

/**
 * Decodes both compact v1 tokens and legacy JSON-encoded TasteConfig tokens.
 * Rejects tokens > 2048 bytes and always strips `customBans` and `importedMode`.
 */
export function decodeTasteToken(token: string): TasteConfig | null {
  if (typeof token !== 'string' || token.length === 0 || token.length > MAX_HASH_TOKEN_BYTES) {
    return null;
  }
  const bytes = base64UrlToBytes(token);
  if (!bytes) return null;

  try {
    const json = textDecoder.decode(bytes);
    const parsed = JSON.parse(json) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;

    // Compact v1 wire format
    if (parsed.v === 1) {
      const sidebar =
        typeof parsed.s === 'string' && VALID_SIDEBAR_IDS.has(parsed.s as TasteConfig['sidebar'])
          ? (parsed.s as TasteConfig['sidebar'])
          : DEFAULT_CONFIG.sidebar;
      const card =
        typeof parsed.c === 'string' && VALID_CARD_IDS.has(parsed.c as TasteConfig['card'])
          ? (parsed.c as TasteConfig['card'])
          : DEFAULT_CONFIG.card;
      const table =
        typeof parsed.t === 'string' && VALID_TABLE_IDS.has(parsed.t as TasteConfig['table'])
          ? (parsed.t as TasteConfig['table'])
          : DEFAULT_CONFIG.table;
      const control =
        typeof parsed.u === 'string' && VALID_CONTROL_IDS.has(parsed.u as TasteConfig['control'])
          ? (parsed.u as TasteConfig['control'])
          : DEFAULT_CONFIG.control;
      const density =
        typeof parsed.d === 'string' && VALID_DENSITY_IDS.has(parsed.d as TasteConfig['density'])
          ? (parsed.d as TasteConfig['density'])
          : DEFAULT_CONFIG.density;
      const fontPairing =
        typeof parsed.f === 'string' && VALID_FONT_IDS.has(parsed.f as TasteConfig['fontPairing'])
          ? (parsed.f as TasteConfig['fontPairing'])
          : DEFAULT_CONFIG.fontPairing;
      const paletteId =
        typeof parsed.p === 'string' && KIT_SLUG_REGEX.test(parsed.p)
          ? parsed.p
          : DEFAULT_CONFIG.paletteId;
      const previewMode =
        parsed.m === 'light' || parsed.m === 'dark' ? parsed.m : DEFAULT_CONFIG.previewMode;
      const rawBans = Array.isArray(parsed.b)
        ? parsed.b.filter((id): id is string => typeof id === 'string')
        : DEFAULT_CONFIG.bannedRuleIds;

      const activeKitSlug =
        typeof parsed.a === 'string' && KIT_SLUG_REGEX.test(parsed.a) ? parsed.a : null;
      const forkedFrom =
        typeof parsed.r === 'string' && KIT_SLUG_REGEX.test(parsed.r) ? parsed.r : null;
      const selectedBlocks = Array.isArray(parsed.x)
        ? sanitizeSelectedBlocks(parsed.x.filter((id): id is string => typeof id === 'string'))
        : [];

      return {
        sidebar,
        card,
        table,
        control,
        density,
        fontPairing,
        paletteId,
        colors: {
          light: sanitizeWireColors(parsed.l, DEFAULT_CONFIG.colors.light),
          dark: sanitizeWireColors(parsed.k, DEFAULT_CONFIG.colors.dark),
        },
        previewMode,
        bannedRuleIds: getEffectiveBannedRuleIds({ sidebar, bannedRuleIds: rawBans }),
        customBans: [],
        importedMode: false,
        activeKitSlug,
        forkedFrom,
        selectedBlocks,
      };
    }

    // Legacy full-object #t= token fallback (still closed-vocabulary, strips customBans)
    const sidebar =
      typeof parsed.sidebar === 'string' &&
      VALID_SIDEBAR_IDS.has(parsed.sidebar as TasteConfig['sidebar'])
        ? (parsed.sidebar as TasteConfig['sidebar'])
        : DEFAULT_CONFIG.sidebar;
    const card =
      typeof parsed.card === 'string' && VALID_CARD_IDS.has(parsed.card as TasteConfig['card'])
        ? (parsed.card as TasteConfig['card'])
        : DEFAULT_CONFIG.card;
    const table =
      typeof parsed.table === 'string' && VALID_TABLE_IDS.has(parsed.table as TasteConfig['table'])
        ? (parsed.table as TasteConfig['table'])
        : DEFAULT_CONFIG.table;
    const control =
      typeof parsed.control === 'string' &&
      VALID_CONTROL_IDS.has(parsed.control as TasteConfig['control'])
        ? (parsed.control as TasteConfig['control'])
        : DEFAULT_CONFIG.control;
    const density =
      typeof parsed.density === 'string' &&
      VALID_DENSITY_IDS.has(parsed.density as TasteConfig['density'])
        ? (parsed.density as TasteConfig['density'])
        : DEFAULT_CONFIG.density;
    const fontPairing =
      typeof parsed.fontPairing === 'string' &&
      VALID_FONT_IDS.has(parsed.fontPairing as TasteConfig['fontPairing'])
        ? (parsed.fontPairing as TasteConfig['fontPairing'])
        : DEFAULT_CONFIG.fontPairing;
    const paletteId =
      typeof parsed.paletteId === 'string' && KIT_SLUG_REGEX.test(parsed.paletteId)
        ? parsed.paletteId
        : DEFAULT_CONFIG.paletteId;
    const previewMode =
      parsed.previewMode === 'light' || parsed.previewMode === 'dark'
        ? parsed.previewMode
        : DEFAULT_CONFIG.previewMode;
    const legacyColors = parsed.colors as { light?: unknown; dark?: unknown } | undefined;
    const rawBans = Array.isArray(parsed.bannedRuleIds)
      ? parsed.bannedRuleIds.filter((id): id is string => typeof id === 'string')
      : DEFAULT_CONFIG.bannedRuleIds;

    return {
      sidebar,
      card,
      table,
      control,
      density,
      fontPairing,
      paletteId,
      colors: {
        light: sanitizeWireColors(legacyColors?.light, DEFAULT_CONFIG.colors.light),
        dark: sanitizeWireColors(legacyColors?.dark, DEFAULT_CONFIG.colors.dark),
      },
      previewMode,
      bannedRuleIds: getEffectiveBannedRuleIds({ sidebar, bannedRuleIds: rawBans }),
      customBans: [],
      importedMode: false,
      activeKitSlug: null,
      forkedFrom: null,
    };
  } catch {
    return null;
  }
}

export function encodeConfigToHash(config: TasteConfig): string {
  try {
    return `#/workbench?t=${encodeTasteToken(config)}`;
  } catch {
    return '#/workbench';
  }
}
