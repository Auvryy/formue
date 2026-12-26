import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const DIST_DIR = join(ROOT, 'dist');
const DIST_HTML = join(DIST_DIR, 'index.html');

const SITE_ORIGIN = (process.env.SITE_ORIGIN || 'https://auvryy.github.io').replace(/\/+$/, '');
const RAW_BASE_PATH = process.env.BASE_PATH || '/';
const BASE_PATH = RAW_BASE_PATH.endsWith('/') ? RAW_BASE_PATH : `${RAW_BASE_PATH}/`;
const EXPECTED_OG_PREFIX = `${SITE_ORIGIN}${BASE_PATH}`;

// Construct personal path patterns dynamically so this script never triggers on itself
const PERSONAL_PATH_PATTERNS = [
  new RegExp(['/', 'home', '/[A-Za-z0-9._-]+'].join('')),
  new RegExp(['/', 'Users', '/[A-Za-z0-9._-]+'].join('')),
  new RegExp(['C:', '\\\\', 'Users', '\\\\', '[A-Za-z0-9._-]+'].join(''), 'i'),
];

const FORBIDDEN_TRACKED_PREFIXES = [
  ['docs', '/'].join(''),
  ['AGENTS', '.md'].join(''),
  ['evals', '/latest-report.md'].join(''),
  ['evals', '/artifacts/'].join(''),
  ['qa-artifacts', '/'].join(''),
];

const TEXT_EXTENSIONS = new Set([
  '.ts',
  '.tsx',
  '.js',
  '.mjs',
  '.cjs',
  '.json',
  '.css',
  '.html',
  '.md',
  '.yml',
  '.yaml',
  '.svg',
  '.txt',
]);

function walkFiles(dir, acc = []) {
  if (!existsSync(dir)) return acc;
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      walkFiles(full, acc);
    } else {
      acc.push(full);
    }
  }
  return acc;
}

function isTextFile(pathStr) {
  const dot = pathStr.lastIndexOf('.');
  if (dot === -1) return false;
  return TEXT_EXTENSIONS.has(pathStr.slice(dot).toLowerCase());
}

const errors = [];

// 1. Check built dist/index.html exists + strict prod CSP + absolute og:image
if (!existsSync(DIST_HTML)) {
  errors.push('dist/index.html is missing (run npm run build first)');
} else {
  const html = readFileSync(DIST_HTML, 'utf8');
  const cspMatch = html.match(
    /<meta[^>]+http-equiv=(?:"Content-Security-Policy"|'Content-Security-Policy')[^>]+content=(?:"([^"]+)"|'([^']+)')/i
  );
  if (!cspMatch) {
    errors.push('dist/index.html is missing production Content-Security-Policy <meta>');
  } else {
    const csp = (cspMatch[1] ?? cspMatch[2] ?? '').replace(/&#39;|&apos;/g, "'");
    if (!csp.includes("connect-src 'none'")) {
      errors.push("Production CSP must include connect-src 'none'");
    }
    if (!csp.includes("form-action 'none'")) {
      errors.push("Production CSP must include form-action 'none'");
    }
  }

  const ogMatch = html.match(
    /<meta[^>]+property=(?:"og:image"|'og:image')[^>]+content=(?:"([^"]+)"|'([^']+)')/i
  );
  const ogValue = ogMatch ? (ogMatch[1] ?? ogMatch[2] ?? '') : '';
  if (!ogValue) {
    errors.push('dist/index.html is missing <meta property="og:image">');
  } else if (!ogValue.startsWith(EXPECTED_OG_PREFIX)) {
    errors.push(
      `og:image "${ogValue}" must start with "${EXPECTED_OG_PREFIX}"`
    );
  }
}

// 2. Check git ls-files for forbidden local-only planning/eval/QA artifacts
let trackedFiles = [];
try {
  const raw = execFileSync('git', ['ls-files'], { cwd: ROOT, encoding: 'utf8' });
  trackedFiles = raw
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
} catch {
  trackedFiles = [];
}

for (const file of trackedFiles) {
  const norm = file.replace(/\\/g, '/');
  for (const forbidden of FORBIDDEN_TRACKED_PREFIXES) {
    if (norm === forbidden || norm.startsWith(forbidden)) {
      errors.push(`Forbidden local-only file is tracked by git: ${norm}`);
    }
  }
}

// 3. Check dist/ for leaked local artifacts, QA PNGs, and JS chunk size budget (<450 KB)
const MAX_JS_CHUNK_BYTES = 450 * 1024;
for (const full of walkFiles(DIST_DIR)) {
  const rel = relative(DIST_DIR, full).replace(/\\/g, '/');
  for (const forbidden of FORBIDDEN_TRACKED_PREFIXES) {
    if (rel === forbidden || rel.startsWith(forbidden)) {
      errors.push(`Forbidden local-only artifact leaked into dist/: ${rel}`);
    }
  }
  if (rel.startsWith('assets/') && rel.endsWith('.js')) {
    const size = statSync(full).size;
    if (size > MAX_JS_CHUNK_BYTES) {
      errors.push(
        `JS chunk ${rel} is ${(size / 1024).toFixed(1)} kB (exceeds 450 kB performance budget)`
      );
    }
  }
}

// 4. Scan tracked files, src/, public/, and dist/ for leaked personal filesystem paths
const selfRel = relative(ROOT, fileURLToPath(import.meta.url)).replace(/\\/g, '/');
const filesToScan = new Set([
  ...trackedFiles.map((f) => join(ROOT, f)),
  ...walkFiles(join(ROOT, 'src')),
  ...walkFiles(join(ROOT, 'public')),
  ...walkFiles(DIST_DIR),
]);

for (const full of filesToScan) {
  if (!existsSync(full) || !isTextFile(full)) continue;
  const rel = relative(ROOT, full).replace(/\\/g, '/');
  if (rel === selfRel) continue;
  if (rel.startsWith('node_modules/')) continue;

  const content = readFileSync(full, 'utf8');
  for (const re of PERSONAL_PATH_PATTERNS) {
    const match = re.exec(content);
    if (match) {
      errors.push(`Personal filesystem path leaked in ${rel}: "${match[0]}"`);
      break;
    }
  }
}

if (errors.length > 0) {
  console.error(`verify-dist FAILED (${errors.length} issue(s)):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(
  `verify-dist: OK (prod CSP, og:image=${EXPECTED_OG_PREFIX}og.png, 0 leaks across ${filesToScan.size} files)`
);
