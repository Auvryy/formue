import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { compile } from 'tailwindcss';
import { createServer } from 'vite';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const KITS_DIR = join(ROOT, 'registry', 'kits');
const ADDONS_DIR = join(ROOT, 'registry', 'addons');
const TAILWIND_INDEX_CSS = join(ROOT, 'node_modules', 'tailwindcss', 'index.css');

const minArg = process.argv.find((a) => a.startsWith('--min-kits='));
const minKits = minArg ? Number.parseInt(minArg.slice('--min-kits='.length), 10) : 0;
const minAddonsArg = process.argv.find((a) => a.startsWith('--min-addons='));
const minAddons = minAddonsArg
  ? Number.parseInt(minAddonsArg.slice('--min-addons='.length), 10)
  : 0;

const HEX_LITERAL_RE = /#(?:[0-9A-Fa-f]{3}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})\b/;

async function verifyTailwindCompile(tokensCss) {
  const hostCss = `@import "tailwindcss";\n${tokensCss}\n`;
  const compiled = await compile(hostCss, {
    loadStylesheet: async (id) => {
      if (id === 'tailwindcss') {
        return {
          path: TAILWIND_INDEX_CSS,
          base: ROOT,
          content: readFileSync(TAILWIND_INDEX_CSS, 'utf8'),
        };
      }
      throw new Error(`Unexpected stylesheet import: ${id}`);
    },
  });
  const built = compiled.build([
    'bg-canvas',
    'bg-surface',
    'bg-surface-muted',
    'border-line',
    'border-line/50',
    'text-ink',
    'text-ink-muted',
    'bg-accent',
    'bg-accent/10',
    'text-accent-fg',
    'rounded-card',
    'shadow-card',
    'p-card',
    'gap-section',
  ]);
  if (!built.includes('--fm-accent') || !built.includes('--fm-line')) {
    throw new Error('Compiled Tailwind v4 CSS missing expected --fm-* token references');
  }
}

async function main() {
  const kitFiles = existsSync(KITS_DIR)
    ? readdirSync(KITS_DIR)
        .filter((f) => f.endsWith('.json'))
        .sort()
    : [];

  const addonFiles = existsSync(ADDONS_DIR)
    ? readdirSync(ADDONS_DIR)
        .filter((f) => f.endsWith('.json'))
        .sort()
    : [];

  if (kitFiles.length < minKits) {
    console.error(`validate-kits: expected at least ${minKits} kit(s), found ${kitFiles.length}`);
    process.exit(1);
  }
  if (addonFiles.length < minAddons) {
    console.error(
      `validate-kits: expected at least ${minAddons} addon(s), found ${addonFiles.length}`
    );
    process.exit(1);
  }

  if (kitFiles.length === 0 && addonFiles.length === 0) {
    console.log(`validate-kits: OK (0 kits, 0 addons, minKits=${minKits}, minAddons=${minAddons})`);
    return;
  }

  const server = await createServer({
    root: ROOT,
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'error',
  });

  try {
    const schemaMod = await server.ssrLoadModule('/src/core/schema.ts');
    const compilerMod = await server.ssrLoadModule('/src/core/compilers.ts');

    const acceptedKits = [];
    const errors = [];

    for (const file of kitFiles) {
      const fullPath = join(KITS_DIR, file);
      let parsed;
      try {
        parsed = JSON.parse(readFileSync(fullPath, 'utf8'));
      } catch (err) {
        errors.push(`${file}: invalid JSON (${err.message})`);
        continue;
      }

      const res = schemaMod.validateTasteKit(parsed);
      if (!res.ok) {
        for (const e of res.errors) errors.push(`${file}: ${e}`);
        continue;
      }

      const expectedFilename = `${res.value.slug}.json`;
      if (file !== expectedFilename) {
        errors.push(`${file}: filename must match slug "${expectedFilename}"`);
      }

      const dedup = schemaMod.checkKitDuplicates(res.value, acceptedKits);
      if (!dedup.ok) {
        for (const e of dedup.errors) errors.push(`${file}: ${e}`);
        continue;
      }

      const cfg = schemaMod.kitToTasteConfig(res.value);
      const skill = compilerMod.compileSkillMd(cfg, { kitName: res.value.name });
      const skillLines = skill.trimEnd().split('\n').length;
      if (skillLines > compilerMod.SKILL_MAX_LINES) {
        errors.push(`${file}: SKILL.md exceeded ${compilerMod.SKILL_MAX_LINES} lines (${skillLines})`);
      }
      if (HEX_LITERAL_RE.test(skill)) {
        errors.push(`${file}: SKILL.md contains raw hex literal`);
      }

      const tokensCss = compilerMod.compileFormueTokensCss(cfg);
      try {
        await verifyTailwindCompile(tokensCss);
      } catch (err) {
        errors.push(`${file}: Tailwind v4 compile failed (${err.message})`);
      }

      acceptedKits.push(res.value);
    }

    const acceptedAddons = [];
    for (const file of addonFiles) {
      const fullPath = join(ADDONS_DIR, file);
      let parsed;
      try {
        parsed = JSON.parse(readFileSync(fullPath, 'utf8'));
      } catch (err) {
        errors.push(`addons/${file}: invalid JSON (${err.message})`);
        continue;
      }
      const res = schemaMod.validateDomainAddon(parsed);
      if (!res.ok) {
        for (const e of res.errors) errors.push(`addons/${file}: ${e}`);
      } else if (file !== `${res.value.slug}.json`) {
        errors.push(`addons/${file}: filename must match slug "${res.value.slug}.json"`);
      } else {
        // Verify worst-case SKILL.md budget with this addon attached to a flagship kit
        const baseKit = acceptedKits[0];
        if (baseKit) {
          const cfg = schemaMod.kitToTasteConfig(baseKit);
          const skill = compilerMod.compileSkillMd(cfg, {
            kitName: baseKit.name,
            addon: res.value,
          });
          const lines = skill.trimEnd().split('\n').length;
          if (lines > compilerMod.SKILL_MAX_LINES) {
            errors.push(
              `addons/${file}: SKILL.md exceeded ${compilerMod.SKILL_MAX_LINES} lines (${lines})`
            );
          }
          if (HEX_LITERAL_RE.test(skill)) {
            errors.push(`addons/${file}: SKILL.md with addon contains raw hex literal`);
          }
        }
        acceptedAddons.push(res.value);
      }
    }

    if (errors.length > 0) {
      console.error('validate-kits FAILED:');
      for (const e of errors) console.error(`  - ${e}`);
      process.exit(1);
    }

    console.log(
      `validate-kits: OK (${acceptedKits.length} kit(s), ${acceptedAddons.length} addon(s), minKits=${minKits}, minAddons=${minAddons})`
    );
  } finally {
    await server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
