import { describe, expect, it } from 'vitest';
// @ts-expect-error ESM script without .d.ts declaration
import { lintFileContent, stripCommentsSafely } from '../../scripts/craft-lint.mjs';

describe('scripts/craft-lint.mjs safety', () => {
  it('strips // and /* */ comments without mangling https:// inside string literals', () => {
    const input = [
      'const a = "https://fonts.googleapis.com/css2?family=Inter"; // inline comment',
      "const b = 'https://auvryy.github.io/formue/og.png'; /* block comment */",
      'const c = `https://example.com/*not-a-comment*/`;',
      '/* multi-line',
      '   effortless supercharge comment */',
      'const d = "clean";',
    ].join('\n');

    const stripped = stripCommentsSafely(input);
    expect(stripped).toContain('"https://fonts.googleapis.com/css2?family=Inter"');
    expect(stripped).toContain("'https://auvryy.github.io/formue/og.png'");
    expect(stripped).toContain('`https://example.com/*not-a-comment*/`');
    expect(stripped).not.toContain('inline comment');
    expect(stripped).not.toContain('effortless');
    expect(stripped.split('\n').length).toBe(input.split('\n').length);
  });

  it('catches opaque black, h-screen, transition-all, and placeholder copy while allowing scrims & explicit allow comments', () => {
    const bad = [
      'const a = "bg-black h-screen transition-all";',
      'const b = "Welcome to Acme with 99.99% uptime";',
      'const c = "bg-black/25"; // translucent scrim allowed',
      'const d = "#000000"; // craft-lint-allow: no-pure-black (intentional boundary)',
      '// effortless supercharge in a comment must not fail',
    ].join('\n');

    const violations = lintFileContent('src/components/Sample.tsx', bad);
    const ids = violations.map((v: { ruleId: string }) => v.ruleId);
    expect(ids).toContain('no-pure-black');
    expect(ids).toContain('no-h-screen');
    expect(ids).toContain('no-motion-slop');
    expect(ids).toContain('no-placeholder-copy');
    expect(violations.every((v: { line: number }) => v.line <= 2)).toBe(true);
  });

  it('catches third-party brand and attribution phrasing while allowing generic material prose', () => {
    const flagged = [
      'export function FigmaCanvas() { return null; }',
      'const rule = "Apply Material 3 tonal tinting";',
      'const ref = "From Awwwards inspired by a studio";',
    ].join('\n');
    const bad = lintFileContent('src/components/Demo.tsx', flagged);
    expect(bad.filter((v: { ruleId: string }) => v.ruleId === 'no-third-party-attribution').length).toBeGreaterThanOrEqual(3);

    const safe = 'const copy = "Quiet notes on material, type, and toolmaking.";';
    const good = lintFileContent('src/components/Demo.tsx', safe);
    expect(good).toHaveLength(0);
  });
});
