import { describe, expect, it } from 'vitest';
// @ts-expect-error ESM script without .d.ts declaration
import { validatePrRegistryChanges } from '../../scripts/validate-pr-registry.mjs';

describe('scripts/validate-pr-registry.mjs (adversarial fork PR drill)', () => {
  it('accepts a valid external fork kit PR matching PR author', () => {
    const res = validatePrRegistryChanges({
      changedFiles: ['registry/kits/slate-ops.json'],
      prAuthor: 'ExternalDev',
      isMaintainer: false,
      readJson: () => ({ slug: 'slate-ops', author: 'externaldev' }),
    });
    expect(res.ok).toBe(true);
    expect(res.kits).toEqual(['slate-ops']);
    expect(res.addons).toEqual([]);
  });

  it('rejects external PR impersonating official "formue" author or another handle', () => {
    const officialImpersonation = validatePrRegistryChanges({
      changedFiles: ['registry/kits/fake-official.json'],
      prAuthor: 'externaldev',
      isMaintainer: false,
      readJson: () => ({ slug: 'fake-official', author: 'formue' }),
    });
    expect(officialImpersonation.ok).toBe(false);
    expect(officialImpersonation.errors[0]).toContain('reserved');

    const mismatch = validatePrRegistryChanges({
      changedFiles: ['registry/kits/stolen-handle.json'],
      prAuthor: 'externaldev',
      isMaintainer: false,
      readJson: () => ({ slug: 'stolen-handle', author: 'someone-else' }),
    });
    expect(mismatch.ok).toBe(false);
    expect(mismatch.errors[0]).toContain('must match PR author');
  });

  it('rejects any fork PR editing src/, scripts/, or .github/ alongside registry files', () => {
    const sneaky = validatePrRegistryChanges({
      changedFiles: ['registry/kits/slate-ops.json', 'src/App.tsx', '.github/workflows/ci.yml'],
      prAuthor: 'externaldev',
      isMaintainer: false,
      readJson: () => ({ slug: 'slate-ops', author: 'externaldev' }),
    });
    expect(sneaky.ok).toBe(false);
    expect(sneaky.errors.some((e: string) => e.includes('src/App.tsx'))).toBe(true);
    expect(sneaky.errors.some((e: string) => e.includes('.github/workflows/ci.yml'))).toBe(true);
  });
});
