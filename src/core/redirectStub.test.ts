import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { describe, expect, it } from 'vitest';

function loadResolver(): (hash: string, origin?: string) => string {
  const code = readFileSync(join(process.cwd(), 'redirect-stub', 'redirect.js'), 'utf8');
  const sandbox: Record<string, unknown> = {};
  sandbox.globalThis = sandbox;
  vm.runInNewContext(code, sandbox);
  return sandbox.__formueResolveRedirect as (hash: string, origin?: string) => string;
}

describe('redirect-stub strict 3-regex fragment allowlist', () => {
  it('preserves valid static routes and #/workbench?t= / ?kit= fragments', () => {
    const resolve = loadResolver();
    expect(resolve('#/')).toBe('https://formue.dev/#/');
    expect(resolve('#/kits')).toBe('https://formue.dev/#/kits');
    expect(resolve('#/kits/monochrome-studio')).toBe('https://formue.dev/#/kits/monochrome-studio');
    expect(resolve('#/u/auvryy')).toBe('https://formue.dev/#/u/auvryy');
    expect(resolve('#/workbench?kit=monochrome-studio')).toBe(
      'https://formue.dev/#/workbench?kit=monochrome-studio'
    );
    expect(resolve('#/workbench?t=eyJ2IjoxfQ')).toBe('https://formue.dev/#/workbench?t=eyJ2IjoxfQ');
  });

  it('blocks open redirects (#//evil.com), javascript:, and oversized #t= tokens', () => {
    const resolve = loadResolver();
    expect(resolve('#//evil.com/phish')).toBe('https://formue.dev/#/');
    expect(resolve('#javascript:alert(1)')).toBe('https://formue.dev/#/');
    expect(resolve(`#/workbench?t=${'a'.repeat(2100)}`)).toBe('https://formue.dev/#/');
    expect(resolve('#/workbench?kit=INVALID_UPPER')).toBe('https://formue.dev/#/');
  });

  it('has zero inline scripts or inline styles in redirect-stub/index.html', () => {
    const html = readFileSync(join(process.cwd(), 'redirect-stub', 'index.html'), 'utf8');
    expect(html).toContain('<script src="./redirect.js"></script>');
    expect(html).not.toMatch(/<style[\s>]/i);
    expect(html).not.toMatch(/<script(?![^>]*src=)[^>]*>/i);
  });
});
