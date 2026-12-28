import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const SRC_DIR = join(ROOT, 'src');

export function stripCommentsSafely(source) {
  let out = '';
  let i = 0;
  const len = source.length;
  let quote = null;

  while (i < len) {
    const ch = source[i];

    if (quote) {
      out += ch;
      if (ch === '\\' && i + 1 < len) {
        out += source[i + 1];
        i += 2;
        continue;
      }
      if (ch === quote) {
        quote = null;
      }
      i += 1;
      continue;
    }

    if (ch === "'" || ch === '"' || ch === '`') {
      quote = ch;
      out += ch;
      i += 1;
      continue;
    }

    if (ch === '/' && i + 1 < len && source[i + 1] === '/') {
      i += 2;
      while (i < len && source[i] !== '\n') {
        i += 1;
      }
      continue;
    }

    if (ch === '/' && i + 1 < len && source[i + 1] === '*') {
      i += 2;
      while (i < len && !(source[i] === '*' && i + 1 < len && source[i + 1] === '/')) {
        if (source[i] === '\n') out += '\n';
        i += 1;
      }
      i += 2;
      continue;
    }

    out += ch;
    i += 1;
  }

  return out;
}

const RULES = [
  {
    id: 'no-pure-black',
    description: 'Avoid pure #000000 or opaque bg/text/border-black (translucent scrims like bg-black/25 allowed)',
    patterns: [/\b(?:bg|text|border)-black\b(?!\/)/g, /#000000\b/gi, /#000(?![0-9A-Fa-f])/g],
    exemptFiles: new Set(['src/presets/antiTaste.ts']),
  },
  {
    id: 'no-h-screen',
    description: 'Use 100dvh instead of h-screen or min-h-screen',
    patterns: [/\b(?:min-)?h-screen\b/g],
    exemptFiles: new Set(),
  },
  {
    id: 'no-motion-slop',
    description: 'Ban transition-all, transition: all, animate-bounce, animate-pulse, animate-ping',
    patterns: [/\b(?:transition-all|animate-bounce|animate-pulse|animate-ping)\b/g, /transition:\s*all\b/gi],
    exemptFiles: new Set(),
  },
  {
    id: 'no-neon-gradients',
    description: 'Ban generic purple/violet/fuchsia/indigo/pink/cyan AI gradient stops',
    patterns: [/\b(?:from|via|to)-(?:purple|violet|fuchsia|indigo|pink|cyan)-[4-7]00\b/g],
    exemptFiles: new Set(['src/components/landing/AntiTasteWipe.tsx']),
  },
  {
    id: 'no-placeholder-copy',
    description: 'Ban fake placeholder names, fake 99.99% stats, and AI hype buzzwords',
    patterns: [
      /\b(?:Acme|Nexus|John Doe|Jane Doe)\b/gi,
      /99\.99%/g,
      /\b(?:supercharge|revolutionary|next-gen|game-changing|unleash|effortless)\b/gi,
    ],
    exemptFiles: new Set(['src/components/landing/AntiTasteWipe.tsx']),
  },
  {
    id: 'no-stale-150-lines',
    description: 'SKILL.md line budget is <= 100 lines; remove stale "150 lines" copy',
    patterns: [/\b150 lines\b/gi],
    exemptFiles: new Set(),
  },
  {
    id: 'no-third-party-attribution',
    description: 'Do not reference third-party brands, design systems, reference sites, or inspired-by phrasing',
    patterns: [
      /figma|awwwards|mobbin|godly|tweakcn|dribbble|behance|poco[\s_-]*c85/gi,
      /\bmaterial\s+(?:design|3|you|tonal)\b/gi,
      /\b(?:inspired\s+by|modeled\s+after|copied\s+from|adapted\s+from)\b/gi,
    ],
    exemptFiles: new Set(),
  },
];

function collectSourceFiles(dir, acc = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      collectSourceFiles(full, acc);
    } else if (/\.(ts|tsx|css)$/.test(entry) && !entry.endsWith('.test.ts') && !entry.endsWith('.test.tsx')) {
      acc.push(full);
    }
  }
  return acc;
}

export function lintFileContent(relPath, rawSource) {
  const normalizedPath = relPath.replace(/\\/g, '/');
  const rawLines = rawSource.split('\n');
  const stripped = stripCommentsSafely(rawSource);
  const strippedLines = stripped.split('\n');
  const violations = [];

  for (const rule of RULES) {
    if (rule.exemptFiles.has(normalizedPath)) continue;

    for (let idx = 0; idx < strippedLines.length; idx += 1) {
      const line = strippedLines[idx];
      const rawLine = rawLines[idx] ?? '';
      const allowRe = new RegExp(`craft-lint-allow:\\s*${rule.id}\\b`);
      if (allowRe.test(rawLine)) continue;

      for (const pattern of rule.patterns) {
        pattern.lastIndex = 0;
        const match = pattern.exec(line);
        if (match) {
          violations.push({
            file: normalizedPath,
            line: idx + 1,
            ruleId: rule.id,
            match: match[0],
            message: rule.description,
          });
          break;
        }
      }
    }
  }

  if (normalizedPath === 'src/styles/preview.css') {
    const pvRootBlocks = stripped.match(/\.pv-root\s*\{[^}]*\}/g) ?? [];
    for (const block of pvRootBlocks) {
      const badProp = block.match(/\b(transform|filter|backdrop-filter|contain)\s*:/i);
      if (badProp) {
        violations.push({
          file: normalizedPath,
          line: 1,
          ruleId: 'pv-root-containment',
          match: badProp[0],
          message: '.pv-root must never set transform, filter, backdrop-filter, or contain (breaks mobile fixed overlays)',
        });
      }
    }
  }

  if (normalizedPath === 'src/components/LiveCanvas.tsx') {
    const styleMatches = stripped.match(/\bstyle=\{/g) ?? [];
    if (styleMatches.length > 4) {
      violations.push({
        file: normalizedPath,
        line: 1,
        ruleId: 'livecanvas-inline-cap',
        match: `${styleMatches.length} inline styles`,
        message: 'LiveCanvas.tsx must stay on scoped --pv-* CSS variables (<= 4 inline style= props)',
      });
    }
  }

  return violations;
}

function runCli() {
  const files = collectSourceFiles(SRC_DIR);
  const allViolations = [];

  for (const file of files) {
    const rel = relative(ROOT, file);
    const source = readFileSync(file, 'utf8');
    allViolations.push(...lintFileContent(rel, source));
  }

  if (allViolations.length > 0) {
    console.error(`craft-lint FAILED (${allViolations.length} violation(s)):`);
    for (const v of allViolations) {
      console.error(`  ${v.file}:${v.line} [${v.ruleId}] matched "${v.match}" — ${v.message}`);
    }
    process.exit(1);
  }

  console.log(`craft-lint: OK (${files.length} source file(s) scanned)`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runCli();
}
