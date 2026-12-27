import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const OUT_DIR_ARG = process.argv.find((a) => a.startsWith('--out='))?.slice('--out='.length);
const OUT_DIR = join(ROOT, 'qa-artifacts', OUT_DIR_ARG || 'loop-round-1');
const PORT = 4179;
const BASE_URL = `http://127.0.0.1:${PORT}`;

const KIT_SLUGS = [
  'pumice-desk',
  'laid-sheet',
  'turned-ash',
  'corbel-hall',
  'slipcase-index',
  'flax-ledger',
  'vernier-ops',
  'pawl-console',
  'lampblack-room',
  'shale-ledger',
  'baryta-dark',
  'fiducial-ops',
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
    const shellDirs = readdirSync(cacheRoot)
      .filter((d) => d.startsWith('chromium_headless_shell-'))
      .sort()
      .reverse();
    for (const dir of shellDirs) {
      const candidate = join(
        cacheRoot,
        dir,
        'chrome-headless-shell-linux64',
        'chrome-headless-shell'
      );
      if (existsSync(candidate)) return candidate;
    }
  }
  return undefined;
}

async function waitForServer(url, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`Preview server did not become ready at ${url}`);
}

function assert(cond, msg) {
  if (!cond) throw new Error(`QA assertion failed: ${msg}`);
}

async function checkNoOverflow(page, label) {
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  assert(
    metrics.scrollWidth <= metrics.innerWidth,
    `${label}: horizontal overflow scrollWidth=${metrics.scrollWidth} > innerWidth=${metrics.innerWidth}`
  );
}

async function main() {
  mkdirSync(OUT_DIR, { recursive: true });

  const server = spawn(
    process.platform === 'win32' ? 'npx.cmd' : 'npx',
    ['vite', 'preview', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'],
    { cwd: ROOT, stdio: 'pipe' }
  );

  const serverLogs = [];
  server.stderr?.on('data', (d) => serverLogs.push(d.toString()));

  let browser;
  try {
    await waitForServer(BASE_URL);

    const executablePath = findChromiumExecutable();
    browser = await chromium.launch({
      headless: true,
      ...(executablePath ? { executablePath } : {}),
    });

    const errors = [];

    const createPage = async (viewport, reducedMotion = 'reduce') => {
      const context = await browser.newContext({
        viewport,
        reducedMotion,
      });
      const page = await context.newPage();
      await page.route(/fonts\.googleapis\.com|fonts\.gstatic\.com/, (route) =>
        route.fulfill({ status: 200, contentType: 'text/css', body: '' })
      );
      page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
      page.on('console', (msg) => {
        if (msg.type() === 'error') {
          errors.push(`console.error: ${msg.text()}`);
        }
      });
      page.on('response', (res) => {
        if (res.url().startsWith(BASE_URL) && res.status() >= 400) {
          errors.push(`HTTP ${res.status()} on ${res.url()}`);
        }
      });
      return { context, page };
    };

    // 1. Landing `#/` (1440x900 + reduced-motion WebGL resize + 375x812)
    {
      const { context, page } = await createPage({ width: 1440, height: 900 }, 'reduce');
      await page.goto(`${BASE_URL}/#/`, { waitUntil: 'networkidle' });
      await checkNoOverflow(page, 'landing-1440');

      const extraFonts = await page.locator('link[data-formue-font]').count();
      assert(extraFonts === 0, `Landing must load 0 extra workbench fonts, got ${extraFonts}`);

      const canvas = page.getByTestId('fluted-glass-canvas');
      const webglState = await canvas.getAttribute('data-webgl');
      if (webglState === 'ready') {
        const before = Number(await canvas.getAttribute('data-static-renders'));
        assert(before >= 1, `Expected data-static-renders >= 1, got ${before}`);
        await page.setViewportSize({ width: 1024, height: 768 });
        await page.waitForTimeout(150);
        const after = Number(await canvas.getAttribute('data-static-renders'));
        assert(after > before, `Expected data-static-renders to increment on resize (${before} -> ${after})`);
        await page.setViewportSize({ width: 1440, height: 900 });
      } else {
        assert(webglState === 'fallback', `Unexpected data-webgl state: ${webglState}`);
      }

      await page.screenshot({ path: join(OUT_DIR, 'landing-1440.png'), animations: 'disabled' });

      await page.setViewportSize({ width: 375, height: 812 });
      await page.waitForTimeout(100);
      await checkNoOverflow(page, 'landing-375');
      await page.screenshot({ path: join(OUT_DIR, 'landing-375.png'), animations: 'disabled' });
      await context.close();
    }

    // 2. Gallery `#/kits` (12 cards + Taste Finder + Dark preview toggle + 375x812 Grab -> ExportModal)
    {
      const { context, page } = await createPage({ width: 1440, height: 900 }, 'reduce');
      await page.goto(`${BASE_URL}/#/kits`, { waitUntil: 'networkidle' });
      await checkNoOverflow(page, 'kits-1440');

      const extraFonts = await page.locator('link[data-formue-font]').count();
      assert(extraFonts === 0, `Gallery must load 0 extra workbench fonts, got ${extraFonts}`);

      const cardCount = await page.locator('article').count();
      assert(cardCount === 12, `Expected 12 kit cards on #/kits, found ${cardCount}`);
      await page.screenshot({ path: join(OUT_DIR, 'kits-1440.png'), animations: 'disabled' });

      // Test inline collapsible Taste Finder ("Find your style")
      const finderBtn = page.getByRole('button', { name: /Find your style/i });
      if ((await finderBtn.count()) > 0) {
        await finderBtn.click();
        await page.getByRole('button', { name: 'Editorial', exact: true }).first().click();
        await page.getByRole('button', { name: 'Warm', exact: true }).first().click();
        await page.getByRole('button', { name: 'Airy', exact: true }).first().click();
        await checkNoOverflow(page, 'taste-finder-1440');
        await page.screenshot({ path: join(OUT_DIR, 'taste-finder-1440.png'), animations: 'disabled' });
        const firstCardHeading = (await page.locator('article h3').first().textContent()) ?? '';
        assert(
          firstCardHeading.includes('Laid Sheet'),
          `Taste Finder (Editorial+Warm+Airy) expected Laid Sheet first, got "${firstCardHeading}"`
        );
        await page.getByRole('button', { name: 'Reset', exact: true }).click();
        await finderBtn.click(); // Collapse Taste Finder before Dark gallery capture
      }

      // Test gallery Dark preview toggle (miniatures flip, chrome stays light)
      const darkPreviewBtn = page.getByRole('button', { name: 'Dark', exact: true }).first();
      if ((await darkPreviewBtn.count()) > 0) {
        await darkPreviewBtn.click();
        await page.waitForTimeout(80);
        await page.screenshot({ path: join(OUT_DIR, 'kits-dark-preview-1440.png'), animations: 'disabled' });
        await page.getByRole('button', { name: 'Default', exact: true }).first().click();
      }

      // Check Add-ons tab renders all 3 official domain add-ons with 0px overflow
      await page.getByRole('tab', { name: /Add-ons/i }).click();
      await page.getByText('Data Table Ergonomics').waitFor({ state: 'visible' });
      await checkNoOverflow(page, 'kits-addons-1440');
      await page.getByRole('tab', { name: /Curated/i }).click();

      await page.setViewportSize({ width: 375, height: 812 });
      await page.waitForTimeout(100);
      await checkNoOverflow(page, 'kits-375');

      // Grab first kit -> ExportModal at 375x812
      await page.getByRole('button', { name: 'Grab' }).first().click();
      const dialog = page.getByRole('dialog', { name: 'Export design taste' });
      await dialog.waitFor({ state: 'visible' });
      await checkNoOverflow(page, 'export-modal-375');

      for (const tabLabel of ['DESIGN.md', 'tokens.css', 'Install', 'SKILL.md']) {
        await dialog.getByRole('tab', { name: tabLabel }).click();
      }
      await dialog.getByRole('tab', { name: 'tokens.css' }).click();
      await dialog.getByRole('button', { name: 'shadcn/ui' }).click();
      const shadcnOut = (await dialog.locator('pre').textContent()) ?? '';
      assert(shadcnOut.includes('--primary-foreground:'), 'shadcn/ui toggle must render --primary-foreground');
      await dialog.getByRole('tab', { name: 'SKILL.md' }).click();
      await dialog.getByRole('button', { name: 'Kit JSON' }).waitFor({ state: 'visible' });
      await checkNoOverflow(page, 'export-modal-375-tabs');
      await page.screenshot({ path: join(OUT_DIR, 'export-375.png'), animations: 'disabled' });
      await page.keyboard.press('Escape');
      await dialog.waitFor({ state: 'hidden' });
      await context.close();
    }

    // 3. Workbench Desktop 1440x900 & 1280x720 + All 12 Kits + 3 Archetypes + Variants + Overlays
    {
      const { context, page } = await createPage({ width: 1440, height: 900 }, 'reduce');
      await page.goto(`${BASE_URL}/#/workbench?kit=pumice-desk`, { waitUntil: 'networkidle' });
      await checkNoOverflow(page, 'workbench-1440-storefront');

      const asideCount = await page.locator('aside').count();
      assert(asideCount === 1, `Expected exactly 1 <aside> in DOM, found ${asideCount}`);

      // Verify 3-pane order: Left Library | Center Stage | Right Style Inspector
      const leftBox = await page.getByTestId('component-library-rail').boundingBox();
      const stageBox = await page.getByTestId('studio-artboard-stage').boundingBox();
      const rightBox = await page.locator('aside').boundingBox();
      assert(
        leftBox && stageBox && rightBox && leftBox.x < stageBox.x && stageBox.x < rightBox.x,
        `Expected 3-pane order Left(${leftBox?.x}) < Center(${stageBox?.x}) < Right(${rightBox?.x})`
      );

      await page.screenshot({
        path: join(OUT_DIR, 'workbench-storefront-light-1440.png'),
        animations: 'disabled',
      });

      // Test live Storefront interaction: Add to bag + switch Product Card variant
      await page.getByTestId('block-toggle-product-card:alabaster-tile').click();
      await page.waitForTimeout(100);
      await page.screenshot({
        path: join(OUT_DIR, 'workbench-storefront-alabaster-1440.png'),
        animations: 'disabled',
      });
      await page.getByTestId('block-toggle-product-card:alabaster-tile').click();

      // Switch to Editorial archetype
      await page.getByRole('tab', { name: 'Editorial', exact: true }).click();
      await page.waitForTimeout(100);
      await checkNoOverflow(page, 'workbench-1440-editorial');
      await page.screenshot({
        path: join(OUT_DIR, 'workbench-editorial-1440.png'),
        animations: 'disabled',
      });

      // Switch to Workspace archetype + Dark mode
      await page.getByRole('tab', { name: 'Workspace', exact: true }).click();
      await page.getByRole('button', { name: /Switch preview to dark mode/i }).click();
      await checkNoOverflow(page, 'workbench-1440-workspace-dark');
      await page.screenshot({
        path: join(OUT_DIR, 'workbench-workspace-dark-1440.png'),
        animations: 'disabled',
      });

      // 1280x720 laptop rail scroll area >= 400px
      await page.setViewportSize({ width: 1280, height: 720 });
      await page.waitForTimeout(100);
      const scrollBox = await page.getByTestId('sidebar-scroll-body').boundingBox();
      assert(
        scrollBox && scrollBox.height >= 400,
        `1280x720 rail scroll body height must be >= 400px, got ${scrollBox?.height}`
      );
      await page.screenshot({ path: join(OUT_DIR, 'workbench-720p.png'), animations: 'disabled' });
      await page.setViewportSize({ width: 1440, height: 900 });

      // Test WCAG Popover
      assert(
        (await page.getByTestId('wcag-warning-trigger').count()) === 0,
        'WCAG badge must be hidden when palette passes AA'
      );
      await page.getByRole('tab', { name: 'Style' }).click();
      await page.waitForTimeout(80);
      await page.screenshot({ path: join(OUT_DIR, 'workbench-style-tab-1440.png'), animations: 'disabled' });
      await page.getByRole('button', { name: /Fine-tune tokens/i }).click();
      const inkInput = page.locator('#formue-token-text');
      await inkInput.fill('#252529');
      await inkInput.blur();

      const wcagBtn = page.getByTestId('wcag-warning-trigger');
      await wcagBtn.waitFor({ state: 'visible' });
      await wcagBtn.click();
      const wcagPop = page.getByTestId('wcag-popover');
      await wcagPop.waitFor({ state: 'visible' });
      const popBox = await wcagPop.boundingBox();
      assert(
        popBox && popBox.x >= 12 && popBox.x + popBox.width <= 1440 - 12,
        'WCAG popover must stay within 12px viewport margins'
      );
      await page.screenshot({ path: join(OUT_DIR, 'wcag-popover-1440.png'), animations: 'disabled' });
      await page.getByTestId('wcag-autofix-btn').click();
      await wcagPop.getByRole('button', { name: 'Undo fix' }).waitFor({ state: 'visible' });
      await page.keyboard.press('Escape');

      // Test CssImportModal
      await page.getByRole('button', { name: /Import globals\.css/i }).click();
      const importDialog = page.getByRole('dialog', { name: 'Import globals.css tokens' });
      await importDialog.waitFor({ state: 'visible' });
      const applyBtn = importDialog.getByRole('button', { name: 'Apply tokens' });
      assert(await applyBtn.isDisabled(), 'Apply tokens must be disabled when empty');
      await importDialog.locator('textarea').fill('body { color: red; }');
      assert(await applyBtn.isDisabled(), 'Apply tokens must be disabled on 0 tokens');
      await importDialog.locator('textarea').fill(
        ':root { --background: 0 0% 100%; --foreground: 222.2 84% 4.9%; --primary: oklch(0.52 0.21 262); }\n.dark { --background: #0F131A; --foreground: #F1F5F9; --primary: #60A5FA; }'
      );
      assert(!(await applyBtn.isDisabled()), 'Apply tokens should enable on valid CSS');
      await page.screenshot({ path: join(OUT_DIR, 'css-import-1440.png'), animations: 'disabled' });
      await applyBtn.click();
      await importDialog.waitFor({ state: 'hidden' });
      await page.getByText('Imported · globals.css').waitFor({ state: 'visible' });

      // Clicking a built-in palette exits importedMode
      await page.getByRole('button', { name: /Limestone & Soot/i }).click();
      assert(
        (await page.getByText('Imported · globals.css').count()) === 0,
        'Selecting built-in palette must clear Imported mode'
      );

      // Verify Domain add-on compiles into ExportModal SKILL.md (<= 100 lines)
      await page.getByRole('tab', { name: 'Rules' }).click();
      const addonTrigger = page.getByTestId('addon-picker-trigger');
      await addonTrigger.waitFor({ state: 'visible' });
      await addonTrigger.click();
      await page.getByRole('menuitem', { name: /Data Table Ergonomics/i }).click();
      await page.getByRole('button', { name: /Export SKILL\.md/i }).click();
      const addonExportDialog = page.getByRole('dialog', { name: 'Export design taste' });
      await addonExportDialog.waitFor({ state: 'visible' });
      const skillText = (await addonExportDialog.locator('pre').textContent()) ?? '';
      assert(
        skillText.includes('Data Table Ergonomics'),
        'Compiled SKILL.md must include selected domain add-on rules'
      );
      assert(skillText.split('\n').length <= 100, 'Compiled SKILL.md with add-on must be <= 100 lines');
      await page.keyboard.press('Escape');
      await addonExportDialog.waitFor({ state: 'hidden' });

      // Verify Ctrl+K command palette
      await page.keyboard.press('Control+k');
      const cmdDialog = page.getByRole('dialog', { name: 'Quick command palette' });
      await cmdDialog.waitFor({ state: 'visible' });
      await page.screenshot({ path: join(OUT_DIR, 'command-palette-1440.png'), animations: 'disabled' });
      await page.keyboard.press('Escape');
      await cmdDialog.waitFor({ state: 'hidden' });

      // Verify all 12 canonical kits load cleanly with 0px overflow
      for (const slug of KIT_SLUGS) {
        await page.goto(`${BASE_URL}/#/workbench?kit=${slug}`, { waitUntil: 'networkidle' });
        await checkNoOverflow(page, `workbench-1440-${slug}`);
      }

      // Verify legacy slug alias redirects cleanly
      await page.goto(`${BASE_URL}/#/workbench?kit=monochrome-studio`, { waitUntil: 'networkidle' });
      await checkNoOverflow(page, 'workbench-1440-legacy-alias');

      // Capture warm Storefront showcase on turned-ash (sandstone/sage + Fraunces)
      await page.goto(`${BASE_URL}/#/workbench?kit=turned-ash`, { waitUntil: 'networkidle' });
      await checkNoOverflow(page, 'workbench-1440-turned-ash');
      await page.screenshot({
        path: join(OUT_DIR, 'workbench-turned-ash-1440.png'),
        animations: 'disabled',
      });

      // Test Workspace Orders -> filter -> modal -> Settings -> toast on fiducial-ops
      await page.goto(`${BASE_URL}/#/workbench?kit=fiducial-ops`, { waitUntil: 'networkidle' });
      await page.getByRole('tab', { name: 'Workspace', exact: true }).click();
      await page.getByRole('button', { name: 'Orders', exact: true }).first().click();
      await page.getByRole('button', { name: 'Review', exact: true }).click();
      assert(
        (await page.locator('tbody tr').count()) === 1,
        'Table Review filter must narrow rows to 1'
      );
      await page.getByTestId('studio-artboard-stage').getByRole('button', { name: 'All', exact: true }).click();
      assert(
        (await page.locator('tbody tr').count()) === 5,
        'Table All filter must show all 5 rows'
      );
      await page.getByTestId('preview-trigger-modal').click();
      const pvModal = page.getByTestId('preview-modal');
      await pvModal.waitFor({ state: 'visible' });
      await page.screenshot({ path: join(OUT_DIR, 'preview-modal-1440.png'), animations: 'disabled' });
      await page.keyboard.press('Escape');
      await pvModal.waitFor({ state: 'hidden' });

      await page.getByRole('button', { name: 'Settings', exact: true }).first().click();
      await page.getByTestId('preview-trigger-toast').click();
      const pvToast = page.getByTestId('preview-toast');
      await pvToast.waitFor({ state: 'visible' });
      assert((await pvToast.getAttribute('role')) === 'status', 'preview-toast must have role="status"');

      // Test Component focus stage & Sibling Variants strip
      await page.getByTestId('library-preview-product-card:editorial-portrait').click();
      await page.getByTestId('preview-blocks-catalog').waitFor({ state: 'visible' });
      await checkNoOverflow(page, 'workbench-component-1440');
      await page.getByTestId('block-toggle-product-card:editorial-portrait').click();
      await page.screenshot({ path: join(OUT_DIR, 'component-variants-1440.png'), animations: 'disabled' });
      await page.getByTestId('block-toggle-headers-footers:editorial-footer').click();

      // Open Spec Bag drawer & verify selected blocks
      await page.getByTestId('header-spec-bag-btn').click();
      const bagDrawer = page.getByTestId('spec-bag-drawer');
      await bagDrawer.waitFor({ state: 'visible' });
      await bagDrawer.getByText('Framed Portrait Card').waitFor({ state: 'visible' });
      await bagDrawer.getByText('Multi-Column Editorial Footer').waitFor({ state: 'visible' });
      await page.screenshot({ path: join(OUT_DIR, 'spec-bag-1440.png'), animations: 'disabled' });
      await page.keyboard.press('Escape');
      await bagDrawer.waitFor({ state: 'hidden' });

      // Fullscreen preview expand & Escape exit
      await page.getByRole('tab', { name: 'Site Preview' }).click();
      await page.getByRole('button', { name: 'Expand fullscreen preview' }).click();
      await page.getByRole('button', { name: 'Exit fullscreen preview' }).waitFor({ state: 'visible' });
      await page.keyboard.press('Escape');
      await page.getByRole('button', { name: 'Expand fullscreen preview' }).waitFor({ state: 'visible' });

      // Public Kit Detail & Creator Profile
      await page.goto(`${BASE_URL}/#/kits/pumice-desk`, { waitUntil: 'networkidle' });
      await checkNoOverflow(page, 'kit-detail-1440');
      await page.getByRole('heading', { name: 'Pumice Desk' }).waitFor({ state: 'visible' });
      await page.screenshot({ path: join(OUT_DIR, 'kit-detail-1440.png'), animations: 'disabled' });

      await page.goto(`${BASE_URL}/#/u/formue`, { waitUntil: 'networkidle' });
      await checkNoOverflow(page, 'creator-1440');
      await page.getByRole('heading', { name: '@formue' }).waitFor({ state: 'visible' });
      await context.close();
    }

    // 4. 360px mobile Phone (360x800 CSS px, 2x DPR) Mobile Compatibility Audit
    {
      const context = await browser.newContext({
        viewport: { width: 360, height: 800 },
        deviceScaleFactor: 2,
        reducedMotion: 'reduce',
      });
      const page = await context.newPage();
      await page.route(/fonts\.googleapis\.com|fonts\.gstatic\.com/, (route) =>
        route.fulfill({ status: 200, contentType: 'text/css', body: '' })
      );
      page.on('pageerror', (err) => errors.push(`mobile360 pageerror: ${err.message}`));
      page.on('console', (msg) => {
        if (msg.type() === 'error') errors.push(`mobile360 console.error: ${msg.text()}`);
      });

      await page.goto(`${BASE_URL}/#/`, { waitUntil: 'networkidle' });
      await checkNoOverflow(page, 'landing-mobile-360');
      await page.screenshot({ path: join(OUT_DIR, 'landing-mobile-360.png'), animations: 'disabled' });

      await page.goto(`${BASE_URL}/#/kits`, { waitUntil: 'networkidle' });
      await page.getByRole('heading', { name: 'Starter kits' }).waitFor({ state: 'visible' });
      await checkNoOverflow(page, 'kits-mobile-360');
      await page.screenshot({ path: join(OUT_DIR, 'kits-mobile-360.png'), animations: 'disabled' });

      await page.goto(`${BASE_URL}/#/workbench?kit=pumice-desk`, { waitUntil: 'networkidle' });
      await checkNoOverflow(page, 'workbench-mobile-360');
      assert((await page.locator('aside').getAttribute('inert')) !== null, 'Mobile closed <aside> must be inert');
      await page.screenshot({ path: join(OUT_DIR, 'workbench-mobile-360.png'), animations: 'disabled' });

      // Left Library drawer on 360px mobile
      await page.getByTestId('mobile-open-library-btn').click();
      await page.waitForTimeout(150);
      await page.screenshot({ path: join(OUT_DIR, 'library-drawer-mobile-360.png'), animations: 'disabled' });
      await page.getByTestId('library-preview-product-card:alabaster-tile').click();
      await page.getByTestId('preview-blocks-catalog').waitFor({ state: 'visible' });
      await checkNoOverflow(page, 'component-mobile-360');
      await page.screenshot({ path: join(OUT_DIR, 'component-mobile-360.png'), animations: 'disabled' });

      // Right Style drawer on 360px mobile
      await page.getByRole('tab', { name: 'Site Preview' }).click();
      await page.getByRole('button', { name: 'Open controls' }).click();
      await page.waitForTimeout(150);
      assert((await page.locator('aside').getAttribute('inert')) === null, 'Mobile open <aside> must not be inert');
      await page.screenshot({ path: join(OUT_DIR, 'controls-drawer-mobile-360.png'), animations: 'disabled' });
      await page.keyboard.press('Escape');
      assert((await page.locator('aside').getAttribute('inert')) !== null, 'Mobile <aside> must be inert after Escape');

      // Trigger preview-modal in Workspace on 360px mobile
      await page.getByRole('tab', { name: 'Workspace', exact: true }).click();
      await page.getByRole('button', { name: 'Orders', exact: true }).first().click();
      await page.getByTestId('preview-trigger-modal').click();
      const modalBox = await page.getByTestId('preview-modal').boundingBox();
      assert(
        modalBox && modalBox.y >= 0 && modalBox.y + modalBox.height <= 800,
        `360px mobile preview-modal must fit in 800px viewport, got y=${modalBox?.y} h=${modalBox?.height}`
      );
      await context.close();
    }

    assert(errors.length === 0, `Runtime browser errors detected:\n${errors.join('\n')}`);
    console.log(`qa-visual: OK -> ${OUT_DIR}`);
  } finally {
    if (browser) await browser.close();
    server.kill('SIGTERM');
    if (serverLogs.length > 0 && process.exitCode) {
      console.error(serverLogs.join(''));
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
