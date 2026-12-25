import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { compile } from 'tailwindcss';
import { createServer } from 'vite';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const KITS_DIR = join(ROOT, 'registry', 'kits');
const EVALS_DIR = join(ROOT, 'evals');
const TAILWIND_INDEX_CSS = join(ROOT, 'node_modules', 'tailwindcss', 'index.css');
const HEX_LITERAL_RE = /#(?:[0-9A-Fa-f]{3}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})\b/;

const UTILITY_CANDIDATES = [
  'min-h-[100dvh]',
  'bg-canvas',
  'bg-surface',
  'bg-surface-muted',
  'border',
  'border-line',
  'border-line/50',
  'text-ink',
  'text-ink-muted',
  'bg-accent',
  'bg-accent/10',
  'text-accent-fg',
  'rounded-card',
  'p-4',
  'p-6',
  'px-4',
  'py-2',
  'gap-4',
  'grid',
  'grid-cols-1',
  'md:grid-cols-[220px_minmax(0,1fr)]',
  'flex',
  'items-center',
  'justify-between',
  'text-sm',
  'text-xs',
  'font-medium',
  'w-full',
  'overflow-x-auto',
];

function findChromiumExecutable() {
  if (process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH) {
    return process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  }
  const cacheRoot = join(homedir(), '.cache', 'ms-playwright');
  if (existsSync(cacheRoot)) {
    const dirs = readdirSync(cacheRoot)
      .filter((d) => d.startsWith('chromium-'))
      .sort()
      .reverse();
    for (const dir of dirs) {
      const candidate = join(cacheRoot, dir, 'chrome-linux64', 'chrome');
      if (existsSync(candidate)) return candidate;
    }
  }
  return undefined;
}

function rgbStringToHex(rgb) {
  const m = /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/.exec(rgb);
  if (!m) return null;
  return (
    '#' +
    [Number(m[1]), Number(m[2]), Number(m[3])]
      .map((n) => n.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

async function compileKitTailwindCss(tokensCss) {
  const compiled = await compile(`@import "tailwindcss";\n${tokensCss}\n`, {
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
  return compiled.build(UTILITY_CANDIDATES);
}

function buildEvalHtml(css, mode, kitName) {
  const darkClass = mode === 'dark' ? ' class="dark"' : '';
  return `<!doctype html>
<html lang="en"${darkClass}>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <style>${css}</style>
  </head>
  <body data-eval-canvas class="min-h-[100dvh] bg-canvas text-ink">
    <div class="grid min-h-[100dvh] grid-cols-1 md:grid-cols-[220px_minmax(0,1fr)]">
      <aside class="border border-line bg-surface p-4">
        <div class="text-sm font-medium text-ink">${kitName}</div>
        <div class="text-xs text-ink-muted">Workspace</div>
      </aside>
      <main class="p-6">
        <div class="flex items-center justify-between gap-4">
          <div>
            <h1 data-eval-heading class="text-sm font-medium text-ink">Quarterly Operations</h1>
            <p data-eval-muted class="text-xs text-ink-muted">Mechanical dual-mode contrast check.</p>
          </div>
          <button data-eval-cta type="button" class="rounded-card bg-accent px-4 py-2 text-xs font-medium text-accent-fg">
            Create record
          </button>
        </div>
        <section data-eval-card class="rounded-card border border-line bg-surface p-4">
          <div class="bg-surface-muted border border-line/50 p-4 text-xs text-ink-muted">
            Tokenized semantic surface and muted strip (zero hardcoded hex classes).
          </div>
          <div class="bg-accent/10 p-4 text-xs text-ink">Opacity modifier check: bg-accent/10</div>
        </section>
      </main>
    </div>
  </body>
</html>`;
}

async function main() {
  mkdirSync(EVALS_DIR, { recursive: true });
  const vite = await createServer({
    root: ROOT,
    logLevel: 'error',
    server: { middlewareMode: true },
    appType: 'custom',
  });

  let browser;
  try {
    const [{ kitToTasteConfig }, { compileSkillMd, compileFormueTokensCss, SKILL_MAX_LINES }, { contrastRatio }] =
      await Promise.all([
        vite.ssrLoadModule('/src/core/schema.ts'),
        vite.ssrLoadModule('/src/core/compilers.ts'),
        vite.ssrLoadModule('/src/core/color.ts'),
      ]);

    const kitFiles = readdirSync(KITS_DIR)
      .filter((f) => f.endsWith('.json'))
      .sort();

    const executablePath = findChromiumExecutable();
    browser = await chromium.launch({
      headless: true,
      ...(executablePath ? { executablePath } : {}),
    });

    const rows = [];
    const failures = [];

    for (const file of kitFiles) {
      const kit = JSON.parse(readFileSync(join(KITS_DIR, file), 'utf8'));
      const cfg = kitToTasteConfig(kit);
      const skillMd = compileSkillMd(cfg, { kitName: kit.name });
      const skillLines = skillMd.trimEnd().split('\n').length;
      const skillHexFree = !HEX_LITERAL_RE.test(skillMd);
      const tokensCss = compileFormueTokensCss(cfg);
      const builtCss = await compileKitTailwindCss(tokensCss);

      if (skillLines > SKILL_MAX_LINES || !skillHexFree) {
        failures.push(`${kit.slug}: SKILL.md contract failed (lines=${skillLines}, hexFree=${skillHexFree})`);
      }

      for (const mode of ['light', 'dark']) {
        const html = buildEvalHtml(builtCss, mode, kit.name);
        const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
        const page = await context.newPage();
        await page.setContent(html, { waitUntil: 'load' });

        const desktopMetrics = await page.evaluate(() => {
          const canvasStyle = getComputedStyle(document.querySelector('[data-eval-canvas]'));
          const cardStyle = getComputedStyle(document.querySelector('[data-eval-card]'));
          const headingStyle = getComputedStyle(document.querySelector('[data-eval-heading]'));
          const mutedStyle = getComputedStyle(document.querySelector('[data-eval-muted]'));
          const ctaStyle = getComputedStyle(document.querySelector('[data-eval-cta]'));
          return {
            overflow1440: document.documentElement.scrollWidth > window.innerWidth,
            canvasBg: canvasStyle.backgroundColor,
            cardBg: cardStyle.backgroundColor,
            inkColor: headingStyle.color,
            mutedColor: mutedStyle.color,
            ctaBg: ctaStyle.backgroundColor,
            ctaFg: ctaStyle.color,
          };
        });

        await page.setViewportSize({ width: 375, height: 812 });
        const overflow375 = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth
        );
        await context.close();

        const canvasHex = rgbStringToHex(desktopMetrics.canvasBg);
        const cardHex = rgbStringToHex(desktopMetrics.cardBg);
        const inkHex = rgbStringToHex(desktopMetrics.inkColor);
        const mutedHex = rgbStringToHex(desktopMetrics.mutedColor);
        const ctaBgHex = rgbStringToHex(desktopMetrics.ctaBg);
        const ctaFgHex = rgbStringToHex(desktopMetrics.ctaFg);

        const inkRatio = inkHex && cardHex ? contrastRatio(inkHex, cardHex) : 0;
        const mutedRatio = mutedHex && cardHex ? contrastRatio(mutedHex, cardHex) : 0;
        const ctaRatio = ctaFgHex && ctaBgHex ? contrastRatio(ctaFgHex, ctaBgHex) : 0;
        const noPureBlack = canvasHex !== '#000000' && cardHex !== '#000000';
        const pass =
          !desktopMetrics.overflow1440 &&
          !overflow375 &&
          noPureBlack &&
          inkRatio >= 4.5 &&
          mutedRatio >= 4.5 &&
          ctaRatio >= 4.5;

        if (!pass) {
          failures.push(
            `${kit.slug} (${mode}): ink=${inkRatio.toFixed(2)} muted=${mutedRatio.toFixed(2)} cta=${ctaRatio.toFixed(2)} pureBlack=${!noPureBlack} overflow1440=${desktopMetrics.overflow1440} overflow375=${overflow375}`
          );
        }

        rows.push(
          `| \`${kit.slug}\` | ${mode} | ${skillLines} | ${inkRatio.toFixed(2)}:1 | ${mutedRatio.toFixed(2)}:1 | ${ctaRatio.toFixed(2)}:1 | ${pass ? 'PASS' : 'FAIL'} |`
        );
      }
    }

    const report = [
      '# formue — Mechanical Dual-Mode Evals Report',
      '',
      `Evaluated **${kitFiles.length} flagship kits × 2 modes (${rows.length} Tailwind v4 + Chromium renders)** across \`1440×900\` and \`375×812\`.`,
      '',
      '| Kit | Mode | SKILL lines | Ink / Surface | Muted / Surface | CTA Fg / Bg | Result |',
      '|---|---:|---:|---:|---:|---:|---|',
      ...rows,
      '',
      failures.length === 0
        ? '**Summary:** 100% mechanical pass rate (0 pure black, 0 overflow, 0 SKILL hexes, all WCAG 2.1 AA >= 4.5:1).'
        : `**Failures (${failures.length}):**\n${failures.map((f) => `- ${f}`).join('\n')}`,
      '',
    ].join('\n');

    writeFileSync(join(EVALS_DIR, 'latest-report.md'), report, 'utf8');

    if (failures.length > 0) {
      console.error('evals FAILED:\n' + failures.map((f) => `  - ${f}`).join('\n'));
      process.exitCode = 1;
      return;
    }

    console.log(
      `evals: OK (${kitFiles.length} kits × 2 modes = ${rows.length} rendered Tailwind v4 checks; 100% pass; report saved to evals/latest-report.md)`
    );
  } finally {
    if (browser) await browser.close();
    await vite.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
