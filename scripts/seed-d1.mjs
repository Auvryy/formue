import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const KITS_DIR = join(ROOT, 'registry', 'kits');

function sqlEscape(value) {
  if (value === null || value === undefined) return 'NULL';
  return `'${String(value).replace(/'/g, "''")}'`;
}

/**
 * Generates idempotent SQL to seed official /registry/kits/*.json into Cloudflare D1.
 * Usage: node scripts/seed-d1.mjs [--out=path/to/seed.sql]
 */
export function buildSeedSql() {
  const files = readdirSync(KITS_DIR)
    .filter((f) => f.endsWith('.json'))
    .sort();

  const now = Math.floor(Date.now() / 1000);
  const statements = ['-- Idempotent D1 seed generated from registry/kits/*.json'];

  for (const file of files) {
    const raw = JSON.parse(readFileSync(join(KITS_DIR, file), 'utf8'));
    const cfg = raw.config;
    const tier = raw.author === 'formue' ? 'official' : 'curated';
    statements.push(
      `INSERT OR IGNORE INTO kits (` +
        `slug, author_github_id, author_handle, tier, status, version, name, summary, license, forked_from, ` +
        `sidebar, card, table_preset, control, density, font_pairing, payload_json, created_at, updated_at` +
        `) VALUES (` +
        `${sqlEscape(raw.slug)}, NULL, ${sqlEscape(raw.author)}, ${sqlEscape(tier)}, 'published', 1, ` +
        `${sqlEscape(raw.name)}, ${sqlEscape(raw.summary)}, ${sqlEscape(raw.license)}, ${sqlEscape(raw.forkedFrom ?? null)}, ` +
        `${sqlEscape(cfg.sidebar)}, ${sqlEscape(cfg.card)}, ${sqlEscape(cfg.table)}, ${sqlEscape(cfg.control)}, ` +
        `${sqlEscape(cfg.density)}, ${sqlEscape(cfg.fontPairing)}, ${sqlEscape(JSON.stringify(raw))}, ${now}, ${now}` +
        `);`
    );
  }

  return `${statements.join('\n')}\n`;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const outArg = process.argv.find((a) => a.startsWith('--out='));
  const sql = buildSeedSql();
  if (outArg) {
    const outPath = resolve(ROOT, outArg.slice('--out='.length));
    writeFileSync(outPath, sql, 'utf8');
    console.log(`seed-d1: wrote ${outPath}`);
  } else {
    process.stdout.write(sql);
  }
}
