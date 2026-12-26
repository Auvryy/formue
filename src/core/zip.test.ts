import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DEFAULT_CONFIG } from '../presets';
import { buildTasteBundleFiles, buildTasteBundleZip } from './zip';

describe('fflate zip bundle with real unzip UTF-8 verification', () => {
  it('produces a valid zip archive verified by system unzip with multi-byte UTF-8', () => {
    const cfg = structuredClone(DEFAULT_CONFIG);
    cfg.activeKitSlug = 'monochrome-studio';
    cfg.customBans = ['Enforce ≤ 100 lines — crisp typography (Ctrl+E shortcut)'];
    cfg.selectedBlocks = ['product-card:editorial-portrait', 'headers-footers:editorial-footer'];

    const expected = buildTasteBundleFiles(cfg, { kitName: 'Monochrome Studio — V1' });
    expect(expected['COMPONENTS.md']).toContain('Editorial Portrait Card');
    const zipBytes = buildTasteBundleZip(cfg, { kitName: 'Monochrome Studio — V1' });
    expect(zipBytes.byteLength).toBeGreaterThan(500);

    const tempDir = mkdtempSync(join(tmpdir(), 'formue-zip-test-'));
    const zipPath = join(tempDir, 'formue-taste.zip');
    try {
      writeFileSync(zipPath, zipBytes);

      // 1. Archive integrity test via real unzip CLI
      const testOut = execFileSync('unzip', ['-t', zipPath], { encoding: 'utf8' });
      expect(testOut).toContain('No errors detected');

      // 2. Exact byte-for-byte UTF-8 roundtrip check for every bundled file
      for (const [name, content] of Object.entries(expected)) {
        const extracted = execFileSync('unzip', ['-p', zipPath, name], { encoding: 'utf8' });
        expect(extracted).toBe(content);
      }
      expect(expected['SKILL.md']).toContain('≤');
      expect(expected['SKILL.md']).toContain('—');
      expect(expected['DESIGN.md']).toContain('Monochrome Studio — V1');
      expect(expected['shadcn-tokens.css']).toContain('--primary-foreground:');
    } finally {
      rmSync(tempDir, { recursive: true, force: true });
    }
  });
});
