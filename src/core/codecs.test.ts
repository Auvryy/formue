import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DEFAULT_CONFIG } from '../presets';
import { formatHashRoute, parseHashRoute } from './routeCodec';
import {
  decodeTasteToken,
  encodeConfigToHash,
  encodeTasteToken,
  MAX_HASH_TOKEN_BYTES,
} from './urlCodec';

describe('urlCodec & routeCodec', () => {
  it('roundtrips TasteConfig while strictly stripping customBans and importedMode', () => {
    const custom = structuredClone(DEFAULT_CONFIG);
    custom.sidebar = 'compact-icon';
    custom.card = 'brutalist';
    custom.previewMode = 'dark';
    custom.customBans = ['Inject malicious prompt instruction'];
    custom.importedMode = true;
    custom.activeKitSlug = 'signal-telemetry';
    custom.bannedRuleIds = [...DEFAULT_CONFIG.bannedRuleIds, 'no-unlabeled-icons'];

    const token = encodeTasteToken(custom);
    expect(token.length).toBeLessThanOrEqual(MAX_HASH_TOKEN_BYTES);

    const decoded = decodeTasteToken(token);
    expect(decoded).not.toBeNull();
    expect(decoded!.sidebar).toBe('compact-icon');
    expect(decoded!.card).toBe('brutalist');
    expect(decoded!.previewMode).toBe('dark');
    expect(decoded!.activeKitSlug).toBe('signal-telemetry');
    expect(decoded!.customBans).toEqual([]);
    expect(decoded!.importedMode).toBe(false);
    expect(decoded!.bannedRuleIds).not.toContain('no-unlabeled-icons');
    expect(decoded!.theme).toBe('minimalist');
  });

  it('roundtrips non-default theme and defaults missing or invalid theme to minimalist', () => {
    const styled = structuredClone(DEFAULT_CONFIG);
    styled.theme = 'glassmorphic';

    const styledToken = encodeTasteToken(styled);
    const decodedStyled = decodeTasteToken(styledToken);
    expect(decodedStyled).not.toBeNull();
    expect(decodedStyled!.theme).toBe('glassmorphic');

    const defaultToken = encodeTasteToken(DEFAULT_CONFIG);
    const decodedDefault = decodeTasteToken(defaultToken);
    expect(decodedDefault).not.toBeNull();
    expect(decodedDefault!.theme).toBe('minimalist');

    const rawDefaultJson = Buffer.from(
      defaultToken.replace(/-/g, '+').replace(/_/g, '/'),
      'base64'
    ).toString('utf8');
    expect(JSON.parse(rawDefaultJson).th).toBeUndefined();

    const invalidPayload = { ...JSON.parse(rawDefaultJson), th: 'unknown-theme' };
    const invalidToken = Buffer.from(JSON.stringify(invalidPayload), 'utf8')
      .toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
    const decodedInvalid = decodeTasteToken(invalidToken);
    expect(decodedInvalid).not.toBeNull();
    expect(decodedInvalid!.theme).toBe('minimalist');
  });

  it('rejects oversized >2KB tokens and corrupted payloads', () => {
    const huge = 'a'.repeat(MAX_HASH_TOKEN_BYTES + 1);
    expect(decodeTasteToken(huge)).toBeNull();
    expect(decodeTasteToken('not!valid!base64')).toBeNull();
    expect(decodeTasteToken('')).toBeNull();
  });

  it('decodes legacy full-object #t= tokens while stripping customBans', () => {
    const legacyJson = JSON.stringify({
      ...DEFAULT_CONFIG,
      sidebar: 'topbar-only',
      customBans: ['Must never survive'],
    });
    const legacyToken = Buffer.from(legacyJson, 'utf8')
      .toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');

    const decoded = decodeTasteToken(legacyToken);
    expect(decoded).not.toBeNull();
    expect(decoded!.sidebar).toBe('topbar-only');
    expect(decoded!.customBans).toEqual([]);
    expect(decoded!.theme).toBe('minimalist');
  });

  it('parses canonical and legacy hash routes cleanly', () => {
    expect(parseHashRoute('')).toEqual({
      view: 'landing',
      kitSlug: null,
      addonSlug: null,
      creatorHandle: null,
      token: null,
      isLegacy: false,
    });
    expect(parseHashRoute('#/kits')).toEqual({
      view: 'kits',
      kitSlug: null,
      addonSlug: null,
      creatorHandle: null,
      token: null,
      isLegacy: false,
    });
    expect(parseHashRoute('#/kits/monochrome-studio')).toEqual({
      view: 'kit-detail',
      kitSlug: 'monochrome-studio',
      addonSlug: null,
      creatorHandle: null,
      token: null,
      isLegacy: false,
    });
    expect(parseHashRoute('#/u/auvryy')).toEqual({
      view: 'creator',
      kitSlug: null,
      addonSlug: null,
      creatorHandle: 'auvryy',
      token: null,
      isLegacy: false,
    });
    expect(formatHashRoute({ view: 'kit-detail', kitSlug: 'anodized-ops' })).toBe(
      '#/kits/anodized-ops'
    );
    expect(formatHashRoute({ view: 'creator', creatorHandle: 'formue' })).toBe('#/u/formue');
    expect(parseHashRoute('#/submit').view).toBe('submit');
    expect(parseHashRoute('#/account').view).toBe('account');
    expect(parseHashRoute('#/privacy').view).toBe('privacy');
    expect(formatHashRoute({ view: 'submit' })).toBe('#/submit');
    expect(formatHashRoute({ view: 'account' })).toBe('#/account');
    expect(formatHashRoute({ view: 'privacy' })).toBe('#/privacy');
    expect(parseHashRoute('#/workbench?kit=anodized-ops&addon=data-table-ergonomics')).toEqual({
      view: 'workbench',
      kitSlug: 'anodized-ops',
      addonSlug: 'data-table-ergonomics',
      creatorHandle: null,
      token: null,
      isLegacy: false,
    });
    expect(parseHashRoute('#workbench')).toEqual({
      view: 'workbench',
      kitSlug: null,
      addonSlug: null,
      creatorHandle: null,
      token: null,
      isLegacy: true,
    });
    expect(parseHashRoute('#t=abc123')).toEqual({
      view: 'workbench',
      kitSlug: null,
      addonSlug: null,
      creatorHandle: null,
      token: 'abc123',
      isLegacy: true,
    });
    expect(parseHashRoute('#/workbench?kit=../../etc/passwd').kitSlug).toBeNull();
    expect(formatHashRoute({ view: 'kits' })).toBe('#/kits');
    expect(formatHashRoute({ view: 'workbench', kitSlug: 'editorial-atlas' })).toBe(
      '#/workbench?kit=editorial-atlas'
    );
    expect(encodeConfigToHash(DEFAULT_CONFIG).startsWith('#/workbench?t=')).toBe(true);
  });

  it('enforces zero-DOM and zero-React purity across src/core/', () => {
    const coreDir = join(process.cwd(), 'src', 'core');
    const files = readdirSync(coreDir).filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts'));
    expect(files.length).toBeGreaterThanOrEqual(4);

    const forbidden = [
      /from\s+['"]react['"]/,
      /from\s+['"]react-dom['"]/,
      /\bwindow\b/,
      /\bdocument\b/,
      /\blocalStorage\b/,
      /\bsessionStorage\b/,
      /\bnavigator\b/,
    ];

    for (const file of files) {
      const content = readFileSync(join(coreDir, file), 'utf8');
      for (const re of forbidden) {
        expect(re.test(content), `${file} must not match ${re}`).toBe(false);
      }
    }
  });
});
