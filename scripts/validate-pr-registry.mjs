import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));

const ALLOWED_REGISTRY_PATH_RE = /^registry\/(kits|addons)\/([a-z0-9-]{2,48})\.json$/;
const MAINTAINERS = new Set(['auvryy']);

/**
 * Pure validator for community registry PR diffs.
 * Rejects any file outside `registry/{kits,addons}/<slug>.json`, enforces author === PR author
 * on external PRs, and blocks reserved `"formue"` impersonation.
 */
export function validatePrRegistryChanges({
  changedFiles,
  prAuthor,
  isMaintainer = false,
  readJson,
}) {
  const errors = [];
  const kits = [];
  const addons = [];

  if (!Array.isArray(changedFiles) || changedFiles.length === 0) {
    return { ok: false, errors: ['No changed registry files detected'], kits, addons };
  }

  const normalizedAuthor = String(prAuthor || '').trim().toLowerCase();

  for (const rawFile of changedFiles) {
    const file = String(rawFile).replace(/\\/g, '/').trim();
    if (!file) continue;

    const match = ALLOWED_REGISTRY_PATH_RE.exec(file);
    if (!match) {
      errors.push(
        `Forbidden path in registry PR: "${file}" (only registry/kits/<slug>.json and registry/addons/<slug>.json are permitted)`
      );
      continue;
    }

    const [, kind, slug] = match;
    if (kind === 'kits') kits.push(slug);
    else addons.push(slug);

    let payload;
    try {
      payload = readJson(file);
    } catch (err) {
      errors.push(`${file}: failed to read JSON (${err.message})`);
      continue;
    }

    if (!payload || typeof payload !== 'object') {
      errors.push(`${file}: JSON payload must be an object`);
      continue;
    }

    if (payload.slug !== slug) {
      errors.push(`${file}: payload.slug "${String(payload.slug)}" must match filename "${slug}"`);
    }

    const itemAuthor = String(payload.author || '').trim().toLowerCase();
    if (!isMaintainer) {
      if (itemAuthor === 'formue') {
        errors.push(`${file}: author "formue" is reserved for official starter kits/addons`);
      } else if (!normalizedAuthor || itemAuthor !== normalizedAuthor) {
        errors.push(
          `${file}: author "${String(payload.author)}" must match PR author "${prAuthor}"`
        );
      }
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    kits: Array.from(new Set(kits)).sort(),
    addons: Array.from(new Set(addons)).sort(),
  };
}

function runCli() {
  const baseRef = process.env.PR_BASE_SHA || process.env.PR_BASE_REF || 'HEAD~1';
  const headRef = process.env.PR_HEAD_SHA || 'HEAD';
  const prAuthor = process.env.PR_AUTHOR || '';
  const prNumber = process.env.PR_NUMBER || '';
  const manifestArg = process.argv.find((a) => a.startsWith('--manifest-out='));
  const manifestOut = manifestArg ? manifestArg.slice('--manifest-out='.length) : null;

  const diffOutput = execFileSync(
    'git',
    ['diff', '--name-only', baseRef, headRef],
    { cwd: ROOT, encoding: 'utf8' }
  );
  const changedFiles = diffOutput
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);

  const isMaintainer = MAINTAINERS.has(prAuthor.trim().toLowerCase());

  const result = validatePrRegistryChanges({
    changedFiles,
    prAuthor,
    isMaintainer,
    readJson: (relPath) => {
      const full = join(ROOT, relPath);
      if (!existsSync(full)) throw new Error('File does not exist');
      return JSON.parse(readFileSync(full, 'utf8'));
    },
  });

  if (!result.ok) {
    console.error('validate-pr-registry FAILED:');
    for (const err of result.errors) console.error(`  - ${err}`);
    process.exit(1);
  }

  if (manifestOut) {
    const outPath = resolve(ROOT, manifestOut);
    mkdirSync(dirname(outPath), { recursive: true });
    writeFileSync(
      outPath,
      JSON.stringify(
        {
          prNumber: prNumber ? Number(prNumber) : null,
          headSha: headRef,
          prAuthor,
          kits: result.kits,
          addons: result.addons,
        },
        null,
        2
      )
    );
  }

  console.log(
    `validate-pr-registry: OK (${result.kits.length} kit(s), ${result.addons.length} addon(s))`
  );
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runCli();
}
