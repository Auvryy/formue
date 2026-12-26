import { strToU8, zipSync } from 'fflate';
import type { TasteConfig } from '../presets/types';
import {
  compileDesignMd,
  compileFormueTokensCss,
  compileInstallTargets,
  compileShadcnTokensCss,
  compileSkillMd,
  type CompileOptions,
} from './compilers';

export interface TasteZipFiles {
  'SKILL.md': string;
  'DESIGN.md': string;
  'formue-tokens.css': string;
  'shadcn-tokens.css': string;
  '.cursor/rules/formue-taste.mdc': string;
}

export function buildTasteBundleFiles(
  config: TasteConfig,
  options: CompileOptions = {}
): TasteZipFiles {
  const targets = compileInstallTargets(config, options);
  const cursorTarget = targets.find((t) => t.id === 'cursor-mdc');
  return {
    'SKILL.md': compileSkillMd(config, options),
    'DESIGN.md': compileDesignMd(config, options),
    'formue-tokens.css': compileFormueTokensCss(config),
    'shadcn-tokens.css': compileShadcnTokensCss(config),
    '.cursor/rules/formue-taste.mdc': cursorTarget ? cursorTarget.content : '',
  };
}

/**
 * Builds an uncompressed (`level: 0`) UTF-8 zip archive via audited `fflate`.
 */
export function buildTasteBundleZip(
  config: TasteConfig,
  options: CompileOptions = {}
): Uint8Array {
  const files = buildTasteBundleFiles(config, options);
  return zipSync(
    {
      'SKILL.md': strToU8(files['SKILL.md']),
      'DESIGN.md': strToU8(files['DESIGN.md']),
      'formue-tokens.css': strToU8(files['formue-tokens.css']),
      'shadcn-tokens.css': strToU8(files['shadcn-tokens.css']),
      '.cursor/rules/formue-taste.mdc': strToU8(files['.cursor/rules/formue-taste.mdc']),
    },
    { level: 0 }
  );
}
