const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const { chromium, expect } = require('@playwright/test');
const seed = require('../../staging/outpost-live-sync/snapshot-20261214-092916Z.json');
const freeze = require('../../docs/project-control/freezes/PHX-OUTPOST-COORDINATE-FREEZE-V1-20261214.json');
const overlay = require('../../staging/outpost-live-sync/map-overlay-20261214.json');

const app = process.env.PHX_OUTPOST_APP || 'http://127.0.0.1:8768/auth-v2/';
const evidence = process.env.PHX_OUTPOST_EVIDENCE;
const harmonized = process.env.PHX_TERRITORY_UI === '1';
const profile = {
  playerId: '123456789', freshness: 'fresh',
  player: { name: 'Outpost Fixture', kingdom: 1885, alliance: 'MyM', power: '12345678' }
};

async function assertNavFits(page, id) {
  const overlap = await page.evaluate(id => {
    const panel = document.getElementById(id).getBoundingClientRect();
    const nav = document.getElementById('phx-r3-nav').getBoundingClientRect();
    return nav.top < panel.bottom - 1 || document.documentElement.scrollWidth > innerWidth;
  }, id);
  assert.equal(overlap, false, 'navigation remains outside ' + id + ' with no horizontal scrolling');
  const header = page.locator('#' + id + ' .territory-function-header');
  const title = await header.locator('.territory-function-title').boundingBox();
  const bar = await header.boundingBox();
  assert.ok(title.y >= bar.y && title.y + title.height <= bar.y + bar.height, 'title fits inside ' + id + ' header');
}

async function verify(browser, snapshot, viewport, isMobile) {
  const page = await browser.newPage({ viewport, isMobile, hasTouch: isMobile, acceptDownloads: true });
  page.setDefaultTimeout(7500);
  const errors = [];
  let reads = 0, unavailable = false;
  page.on('pageerror', error => errors.push(error.message));
  await page.route('https://**.supabase.co/**', route => {
    const req = route.request(), path = new URL(req.url()).pathname;
    const token = req.headers().authorization;
    if (path === '/auth/v1/token') return route.fulfill({ json: {
      access_token: 'fixture', refresh_token: 'fixture-refresh', expires_at: Date.now() / 1000 + 3600
    } });
    if (path === '/auth/v1/user') return route.fulfill({ json: { id: '00000000-0000-4000-8000-000000000001' } });
    if (path === '/functions/v1/phx-war-room-own-profile') return route.fulfill({ json: profile });
    if (path === '/rest/v1/nxs_memberships') return route.fulfill({ json: [] });
    if (path === '/functions/v1/phx-outpost-live-stage-v1') {
      assert.equal(token, 'Bearer fixture');
      reads++;
      return unavailable ? route.fulfill({ status: 503, json: {} }) : route.fulfill({ json: snapshot });
    }
    return route.fulfill({ status: 404, json: {} });
  });
  await page.route('https://esm.sh/@supabase/supabase-js@2', route => route.fulfill({
    contentType: 'text/javascript',
    body: 'export const createClient=()=>({auth:{getUser:async()=>({data:{user:null}}),getSession:async()=>({data:{session:null}})}});'
  }));
  await page.clock.install();
  await page.goto(app + '#report');
  await expect(page).toHaveURL(app + 'login/');
  assert.equal(reads, 0);
  await page.locator('#phx-entry-email').fill('fixture@example.invalid');
  await page.locator('#phx-entry-password').fill('test-password');
  await page.locator('#phx-sign-in [type=submit]').click();
  await expect(page).toHaveURL(app);

  await page.locator('#phx-r11-language-select').evaluate(select => {
    select.value = 'de';
    select.dispatchEvent(new Event('change', { bubbles: true }));
  });
  const territory = () => page.locator('[data-home-card=territory]').click();
  await territory();
  await expect(page.locator('#open-map')).toHaveAccessibleName('Open Outpost Map 2.0');
  const territoryCaption = page.locator('#home .phx-territory-caption');
  await expect(territoryCaption).toBeVisible();
  await expect(territoryCaption).toHaveText(/Keep track of outposts\.\s*Explore the map or open the reports\./);
  await expect(territoryCaption).toHaveCSS('pointer-events', 'none');
  if (evidence) {
    await fs.mkdir(evidence, { recursive: true });
    await page.locator('#home .phx-cinematic').screenshot({ path: evidence + '/territory-' + viewport.width + '.png' });
  }
  await page.locator('#hall-open-report').click();
  await expect(page).toHaveURL(app + '#report');
  await expect(page.locator('#sum-all')).toHaveText('74');
  await expect(page.locator('#outpost-live-status')).toContainText('Last successful sync');
  const report = page.locator('#report');
  if (harmonized) {
    await expect(report.locator('.territory-function-header h2')).toHaveText('Outpost Reports');
    const menu = page.locator('#territory-function-menu');
    const toggle = report.getByRole('button', { name: 'Menu' });
    await toggle.click();
    await expect(menu.getByRole('button', { name: 'Outpost Reports' })).toHaveAttribute('aria-pressed', 'true');
    await menu.getByRole('button', { name: 'Outpost Map', exact: true }).click();
    await expect(page).toHaveURL(app + '#map');
    await expect(menu).toBeHidden();
    await page.locator('#phx-r3-nav').getByRole('button', { name: 'Reports' }).click();
    await expect(page).toHaveURL(app + '#report');
    await expect(toggle).toBeVisible();
    await assertNavFits(page, 'report');
    if (evidence) {
      await page.screenshot({ path: evidence + '/reports-' + viewport.width + '.png' });
    }
  }
  await expect(report.locator('#report-quadrant option').filter({ hasText: /^E$/ })).toHaveCount(1);
  await expect(page.locator('#matrix-table thead th')).toHaveText(['Alliance', 'N', 'E', 'S', 'W', '?', 'Σ']);
  const filter = report.locator('#report-alliance');
  await filter.selectOption('MyM');
  await expect(report.locator('#report-groups h3')).toHaveText('MyM');
  await filter.selectOption('MYM');
  await expect(report.locator('#report-groups h3')).toHaveText('MYM');
  const armory = report.locator('#report-groups details').first();
  await armory.getByText('Current bonuses', { exact: true }).click();
  const reportFile = page.waitForEvent('download');
  await report.locator('#report-download').click();
  const reportText = await fs.readFile(await (await reportFile).path(), 'utf8');
  assert.match(reportText, /MYM · .* · \+\d+%/);
  const matrix = page.waitForEvent('download');
  await report.locator('#matrix-csv').click();
  const matrixText = await fs.readFile(await (await matrix).path(), 'utf8');
  assert.match(matrixText.trimStart(), /^"Alliance";"North";"East";"South";"West";"Unknown";"Total"/);
  assert.match(matrixText, /MYM/);
  await page.locator('#report-back').click();
  await expect(page.locator('#open-map')).toBeVisible();

  await page.locator('#open-map').click();
  const map = page.frameLocator('#map-frame');
  await expect(map.locator('html')).toHaveAttribute('lang', 'en');
  await expect(map.locator('#camera text').filter({ hasText: /^E$/ })).toHaveCount(1);
  await expect(map.locator('#quad option')).toHaveText(['All quadrants', 'North', 'East', 'South', 'West']);
  await expect(page.locator('#phx-r3-nav button')).toHaveText(['Fortress', 'Map', 'Reports', 'PYLON IX']);
  await expect(map.locator('#rows > button')).toHaveCount(74);
  if (harmonized) {
    await expect(page.locator('#map .territory-function-header strong')).toHaveText('Outpost Map 2.0');
    await assertNavFits(page, 'map');
  }
  if (evidence) {
    await page.locator('#map-frame').screenshot({
      path: evidence + '/map-frame-' + viewport.width + '.png',
      style: '#phx-r3-nav, #map > .context {visibility: hidden !important}'
    });
  }
  assert.equal(reads, 1, 'map and reports share the same validated request');
  const mine = snapshot.rows.filter(row => row.observed_owner === 'MyM');
  for (const tag of ['MYM', 'MyM']) {
    await map.locator('#a').selectOption(tag);
    await expect(map.locator('#rows > button')).toHaveCount(snapshot.rows.filter(row => row.observed_owner === tag).length);
  }
  await map.locator('#type').selectOption(mine[0].structure_type);
  await map.locator('#level').selectOption(String(mine[0].level));
  await map.locator('#q').fill(mine[0].coord_x + ',' + mine[0].coord_y);
  await expect(map.locator('#rows > button')).toHaveCount(1);
  await map.locator('#rows > button').click();
  await expect(map.locator('#detail')).toContainText(mine[0].observed_bonus);
  const details = map.getByRole('button', { name: 'Expand outpost details' });
  await details.evaluate(button => button.scrollIntoView({ block: 'center' }));
  await details.click();
  await expect(map.locator('#detail')).toContainText('Official assignment: Unknown');
  await map.getByRole('button', { name: 'Close outpost details' }).click();
  for (const format of ['json', 'csv']) {
    const exportButton = map.locator('#export-' + format);
    await exportButton.evaluate(button => button.scrollIntoView({ block: 'center' }));
    const [download] = await Promise.all([page.waitForEvent('download'), exportButton.click()]);
    const text = await fs.readFile(await download.path(), 'utf8');
    if (format === 'json') {
      const rows = JSON.parse(text);
      assert.equal(rows.length, 1);
      assert.equal(rows[0].bonus, mine[0].observed_bonus);
    } else assert.equal(text.trim().split('\r\n').length, 2);
  }
  await map.locator('#q').fill('NO_MATCH_FIXTURE');
  await expect(map.locator('#noMatches')).toBeVisible();
  await map.locator('#reset').click();
  await map.locator('#quad').selectOption('North');
  await expect(map.locator('#rows > button')).toHaveCount(snapshot.rows.filter(row => row.coord_x < 600 && row.coord_y < 600).length);
  await map.locator('#zin').click();
  await expect(map.locator('#camera')).toHaveAttribute('transform', /scale\(1\.5\)/);
  await map.locator('#home').click();
  await expect(map.locator('#camera')).toHaveAttribute('transform', /scale\(1\)/);
  await map.locator('#expandMap').click();
  await expect(map.locator('.map')).toHaveClass(/expanded/);
  await map.locator('#expandMap').click();
  if (evidence) {
    await fs.mkdir(evidence, { recursive: true });
    await page.screenshot({ path: evidence + '/map-' + viewport.width + '.png' });
  }
  unavailable = true;
  await page.clock.fastForward(61_000);
  await expect(map.locator('#status')).toContainText('Stale data');
  await page.locator('#map button[data-back=home]').click();
  await expect(page.locator('#hall-open-report')).toBeVisible();
  await page.locator('#hall-open-report').click();
  await expect(page.locator('#outpost-live-status')).toContainText('Stale data');
  await expect(page.locator('#sum-all')).toHaveText('74');
  await report.locator('#report-file').setInputFiles({
    name: 'legacy.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify([{ allianz: 'FRA', sektor: 'Ost' }, { alliance: 'MyM', quadrant: 'O' }]))
  });
  await report.locator('#report-quadrant').selectOption('E');
  await expect(report.locator('#report-groups h3')).toHaveText(['FRA', 'MyM']);
  await expect(report.locator('#report-output')).toContainText('MANUAL JSON IMPORT');
  await page.locator('#report-back').click();
  await page.getByRole('link', { name: 'Back to HOME', exact: true }).click();
  await expect(page).toHaveURL(app + '#phalanx-home');
  assert.deepEqual(errors, []);
  await page.close();
  console.log('BESTANDEN Chromium ' + viewport.width + '×' + viewport.height + ': Navigation, 74 Outposts, Reports, Filter, Details, Exporte, Zoom, Vollbild, Fallback.');
}

(async () => {
  const { createModel } = await import('../../staging/outpost-live-sync/live.mjs');
  const snapshot = createModel(freeze, overlay, seed).read(seed, Date.parse(seed.checked_at), null);
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE });
  try {
    await verify(browser, snapshot, { width: 393, height: 852 }, true);
    await verify(browser, snapshot, { width: 1440, height: 900 }, false);
    if (harmonized) {
      await verify(browser, snapshot, { width: 320, height: 720 }, true);
      await verify(browser, snapshot, { width: 852, height: 393 }, true);
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
