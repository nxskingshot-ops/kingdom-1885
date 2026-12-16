const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const { chromium, expect } = require('@playwright/test');
const seed = require('../../staging/outpost-live-sync/snapshot-20261214-092916Z.json');
const freeze = require('../../docs/project-control/freezes/PHX-OUTPOST-COORDINATE-FREEZE-V1-20261214.json');
const overlay = require('../../staging/outpost-live-sync/map-overlay-20261214.json');

const app = process.env.PHX_OUTPOST_APP || 'http://127.0.0.1:8768/auth-v2/';
const evidence = process.env.PHX_OUTPOST_EVIDENCE;
const backOnly = process.env.PHX_BACK_ONLY === '1';
const finalPolish = process.env.PHX_FINAL_POLISH === '1';
const polishV3 = process.env.PHX_FINAL_POLISH_V3 === '1';
const polishV31 = process.env.PHX_FINAL_POLISH_V31 === '1';
const polishV32 = process.env.PHX_FINAL_POLISH_V32 === '1';
const polishV33 = process.env.PHX_FINAL_POLISH_V33 === '1';

async function verifyBannerBack(view, banner) {
  await expect(view.locator('.pixel-header, .pixel-brand, .territory-menu-toggle:visible')).toHaveCount(0);
  const back = view.getByRole('button', {name:'Return to Outposts and Reports',exact:true});
  await expect(back).toHaveCount(1);
  await expect(back).toBeVisible();
  const b = await back.boundingBox(), a = await banner.boundingBox();
  assert.ok(b.width >= 44 && b.height >= 44, 'accessible touch target');
  assert.ok(b.x >= a.x && b.y >= a.y && b.x+b.width <= a.x+a.width+1 && b.y+b.height <= a.y+a.height+1, 'back inside banner');
}

async function verifyV3Header(page, header) {
  await expect(header.getByRole('heading', { name: 'PHALANX OUTPOST INTELLIGENCE' })).toHaveCount(1);
  await expect(header.getByRole('button')).toHaveCount(1);
  await expect(header.locator('.territory-menu-toggle')).toHaveCount(0);
  await expect(header).toHaveCSS('background-image', /^linear-gradient/);
  const pictures = await header.locator('img').evaluateAll(async images => {
    await Promise.all(images.map(image => image.decode()));
    return images.map(image => [image.getAttribute('src'), image.naturalWidth, image.naturalHeight]);
  });
  assert.deepEqual(pictures, [['./outpost-pixel/header-helm.webp', 180, 77],
    ['./outpost-pixel/header-back.webp', 75, 77]]);
  await page.keyboard.press('Tab');
  await header.getByRole('button').focus();
  await expect(header.locator('button:focus-visible')).toHaveCount(1);
  await expect(header.getByRole('button')).toHaveCSS('outline-color', 'rgb(213, 171, 98)');
  await expect(header.getByRole('button')).toHaveCSS('outline-offset', '-3px');
  await header.getByRole('button').blur();
}

async function verifyV3Clock(panel) {
  const size = await panel.evaluate(el => {
    const [last, led, next] = el.children;
    const rect = element => element.getBoundingClientRect();
    const a = getComputedStyle(last, '::before'), b = getComputedStyle(next, '::before');
    return {
      centers: [rect(el), rect(led)].map(box => box.x + box.width / 2),
      blocks: [rect(last), rect(next)].map(box => [box.y, box.width, box.height]),
      glasses: [a, b].map(style => [style.width, style.height, style.backgroundImage]),
      sides: [a.left, b.right], mirror: b.transform,
      fonts: [last.querySelector('strong'), last.querySelector('small')].map(node =>
        parseFloat(getComputedStyle(node).fontSize)),
      overflow: [last, next].map(block => block.scrollWidth - block.clientWidth)
    };
  });
  assert.ok(Math.abs(size.centers[0] - size.centers[1]) <= 1, 'sync LED centered');
  assert.deepEqual(size.blocks[0], size.blocks[1]);
  assert.deepEqual(size.glasses[0], size.glasses[1]);
  assert.deepEqual(size.sides, ['2px', '2px']);
  assert.equal(size.mirror, 'matrix(-1, 0, 0, 1, 0, 0)');
  assert.ok(size.fonts[0] > size.fonts[1] && size.overflow.every(px => px <= 1));
}

async function verifyV3Clipboard(page, cards, evidencePath) {
  const card = cards.locator('.phx-message-card').first();
  const copy = card.getByRole('button', { name: 'Copy 1/1' });
  const field = card.locator('textarea');
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await copy.click();
  await expect(card.getByRole('status')).toHaveText('Copied to clipboard.');
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), await field.inputValue());
  if (evidencePath) await page.screenshot({path: evidencePath});
  await card.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined });
  });
  await card.getByRole('button', { name: 'Copied 1/1' }).click();
  await expect(card.getByRole('status')).toContainText('Clipboard unavailable');
  await expect(field).toBeFocused();
  assert.equal(await field.evaluate(node => node.selectionEnd - node.selectionStart), (await field.inputValue()).length);
  await card.evaluate(() => { delete navigator.clipboard; });
}
async function exportControl(scope, legacy, label) {
  if (!finalPolish) return scope.locator(legacy);
  await scope.locator('.phx-export-menu summary').click();
  return scope.locator('.phx-export-menu').getByRole('button', {name: label, exact: true});
}
const profile = {
  playerId: '123456789', freshness: 'fresh',
  player: { name: 'Outpost Fixture', kingdom: 1885, alliance: 'MyM', power: '12345678' }
};

async function verify(browser, snapshot, viewport, isMobile) {
  const page = await browser.newPage({ viewport, isMobile, hasTouch: isMobile, acceptDownloads: true });
  page.setDefaultTimeout(7500);
  const errors = [];
  let reads = 0, unavailable = false, outcome = 'success', servedClock;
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
      if (unavailable) return route.fulfill({ status: 503, json: {} });
      const now = Date.now();
      servedClock = {last_success_at: new Date(now-60000).toISOString(), next_sync_at: new Date(now+3600000).toISOString(), server_now: new Date(now).toISOString()};
      return route.fulfill({ json: { ...snapshot, sync_status: outcome, ...servedClock } });
    }
    return route.fulfill({ status: 404, json: {} });
  });
  await page.route('https://esm.sh/@supabase/supabase-js@2', route => route.fulfill({
    contentType: 'text/javascript',
    body: 'export const createClient=()=>({auth:{getUser:async()=>({data:{user:null}}),getSession:async()=>({data:{session:null}})}});'
  }));
  await page.clock.install({ time: new Date(Date.parse(snapshot.captured_at) + 60_000) });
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
  await expect(report.locator('[data-led]')).toHaveAttribute('data-state','success');
  await expect(report.locator('[data-since]')).toHaveText(/^00:01:/);
  await expect(report.locator('[data-until]')).toHaveText(/^(00:59|01:00):/);
  if (process.env.PHX_REPORTS_V31) {
    const header = report.locator(polishV31 ? '.pixel-report-banner' : '.territory-function-header');
    await expect(header).toBeVisible();
    await expect(header).toHaveCSS('position', polishV31 ? 'relative' : 'sticky');
    await expect(report.locator('.report-fortress')).toBeVisible();
    await expect(page.locator('#phx-r3-nav button[aria-current=page]')).toHaveText('Reports');
    await expect(page.locator('#phx-r3-nav img')).toHaveAttribute('src', './home-v41/pylon-original.webp');
    if (backOnly) {
      await expect(header.locator('.territory-menu-toggle')).toBeHidden();
      await expect(page.locator('#phx-r3-nav')).toBeHidden();
      await expect(header.locator('[data-back=home]')).toBeVisible();
    } else {
      await header.getByRole('button', { name: 'Menu' }).click();
      await expect(page.locator('#territory-function-menu')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.locator('#territory-function-menu')).toBeHidden();
    }
    await expect(report.locator('#outpost-live-status')).toBeHidden();
    const lastReportControl = polishV3 ? report.locator('.report-text summary') : page.locator('#report-back');
    await lastReportControl.scrollIntoViewIfNeeded();
    const back = await lastReportControl.boundingBox();
    const nav = await page.locator('#phx-r3-nav').boundingBox();
    assert.ok(back.y + back.height <= (backOnly ? viewport.height : nav.y), 'last report control unobstructed');
    if (!polishV31) assert.ok((await header.boundingBox()).y >= 0, 'header stays visible while scrolling');
    await report.locator('xpath=..').evaluate(main => { main.scrollTop = 0; });
    if (process.env.PHX_PIXEL_FIDELITY) {
      await expect(report.locator('.report-fortress')).toHaveJSProperty('complete', true);
      assert.ok(await report.locator('.report-fortress').evaluate(img => img.naturalWidth > 0));
      await expect(report.locator('#quadrant-audit-grid > div:visible')).toHaveCount(4);
      await expect(report.locator('#report-summary > div').first()).toHaveCSS('border-image-source', /kpi-frame\.webp/);
      await expect(report.locator('.pixel-context')).toHaveCount(0);
      if (polishV3) {
        if (polishV33) {
          await expect(report.locator('#report-status')).toContainText('From Outpost Map: 74 records loaded.');
          await expect(report.locator('#report-status')).toBeHidden();
          await report.locator('#report-status').evaluate(el=>{el.textContent='Import failed: test warning';});
          await expect(report.locator('#report-status')).toBeVisible();
          await report.locator('#report-status').evaluate(el=>{el.textContent='From Outpost Map: 74 records loaded. Unknown quadrants are marked with ?.';});
          await expect(report.locator('#report-status')).toBeHidden();
        }
        if (polishV32) {
          await expect(report.locator('.pixel-banner-back img')).toHaveCSS('clip-path', /^polygon/);
          await expect(report.locator('#quadrant-audit .audit-help')).toBeHidden();
          await expect(report.locator('#quadrant-audit-note')).toBeHidden();
        }
        if (polishV31) await verifyBannerBack(report, report.locator('.report-fortress'));
        else await verifyV3Header(page, header);
        await verifyV3Clock(report.locator('#phx-report-sync'));
        await expect(report.locator('#report-back, #report-field-audit, #report-advanced').filter({ visible: true })).toHaveCount(0);
        await expect(report.locator('.phx-export-menu summary')).toHaveText('EXPORT');
      } else await expect(report.locator('.pixel-brand')).toHaveText('PHALANX');
      if (finalPolish) {
        const utc = new Intl.DateTimeFormat('en-GB', {hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:'UTC'});
        const date = new Intl.DateTimeFormat('en-GB', {day:'2-digit',month:'2-digit',year:'numeric',timeZone:'UTC'});
        assert.ok(servedClock, 'backend clock fixture was served');
        const {last_success_at, next_sync_at} = servedClock;
        await expect(report.locator('[data-last]')).toHaveText(utc.format(new Date(last_success_at)) + (polishV3 ? ' UTC' : ''));
        await expect(report.locator('[data-next]')).toHaveText(utc.format(new Date(next_sync_at)) + (polishV3 ? ' UTC' : ''));
        await expect(report.locator('[data-last-date]')).toHaveText(date.format(new Date(last_success_at))+(polishV3 ? '' : ' · UTC'));
        await expect(report.locator('[data-next-date]')).toHaveText(date.format(new Date(next_sync_at))+(polishV3 ? '' : ' · UTC'));
      } else {
        await expect(report.locator('[data-last]')).toContainText('(Berlin)');
        await expect(report.locator('[data-next]')).toContainText('(Berlin)');
      }
      if (!backOnly) {
        const pylon = page.getByRole('button', { name: 'Open PYLON IX', exact: true });
        const pylonLabelFits = await pylon.evaluate(button => {
          const label = document.createRange();
          label.selectNode(button.lastChild);
          return label.getBoundingClientRect().bottom <= button.getBoundingClientRect().bottom;
        });
        assert.ok(pylonLabelFits, 'PYLON IX label remains inside the navigation');
      }

      assert.ok(await report.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
      if (!backOnly) await header.getByRole('button', { name: 'Menu' }).blur();
      await report.locator('xpath=..').evaluate(main => { main.scrollTop = 0; });
    }
    if (process.env.PHX_ORIGINAL_V3) {
      const artwork = report.locator('.report-fortress');
      await expect.poll(() => artwork.evaluate(img => img.decode().then(() => [
        img.naturalWidth, img.naturalHeight
      ]))).toEqual([610, 210]);
      await expect(artwork).toHaveAttribute('alt', 'Outpost Intelligence');
      await expect(report.locator('.report-intelligence')).toHaveCount(0);
      assert.ok(await report.evaluate(el => el.scrollWidth <= el.clientWidth + 1),
        'report has no horizontal page overflow');
    }
    if (process.env.PHX_ROYAL_V2) {
      await expect(report.locator('.report-fortress')).toHaveAttribute('src','./royal-v2/banner.webp');
      await expect.poll(() => report.locator('.report-fortress').evaluate(el => el.complete && el.naturalWidth > 0)).toBe(true);
      await expect(report.locator('#report-summary > div').first()).toHaveCSS('background-image', /royal-v2\/stone\.webp/);
      await expect(report.locator('#report-summary > div').first()).toHaveCSS('border-image-source', /royal-v2\/frame\.webp/);
      await expect(report.locator('#quadrant-audit-grid > div')).toHaveCount(5);
      await expect(report.locator('#quadrant-audit-grid > div').last()).toContainText('Unknown');
      await expect.poll(() => page.locator('#phx-r3-nav button').nth(1).evaluate(el=>getComputedStyle(el,'::before').backgroundImage)).toContain('/royal-v2/map.webp');
      await expect.poll(() => page.locator('#phx-r3-nav button').nth(2).evaluate(el=>getComputedStyle(el,'::before').backgroundImage)).toContain('/royal-v2/reports.webp');
    }
    if (evidence) await page.screenshot({ path: evidence + '/reports-' + viewport.width + '.png' });
  }
  await expect(report.locator('#outpost-live-status')).not.toContainText('MightPulse');
  await expect(report.locator('#report-quadrant option').filter({ hasText: /^E$/ })).toHaveCount(1);
  await expect(page.locator('#matrix-table thead th')).toHaveText(['Alliance', 'N', 'E', 'S', 'W', '?', 'Σ']);
  const filter = report.locator('#report-alliance');
  await filter.selectOption('MyM');
  await expect(report.locator('#report-groups h3')).toHaveText('MyM');
  await filter.selectOption('MYM');
  await expect(report.locator('#report-groups h3')).toHaveText('MYM');
  const armory = report.locator('#report-groups details').first();
  await armory.getByText('Current bonuses', { exact: true }).click();
  if (polishV3) {
    await expect(armory).toHaveAttribute('open', '');
    await expect(report.locator('#report-groups .report-group').first()).toHaveCSS('background-image', /rgb\(33, 27, 20\)/);
    await expect(report.locator('#matrix-table th').first()).toHaveCSS('background-color', 'rgb(41, 32, 22)');
    await expect(report.locator('#matrix-table th').first()).toHaveText('Alliance');
    const history = report.getByRole('group', {name:'Historical sample comparison'});
    await history.locator('summary').click();
    await expect(history.locator('#reference-compare')).toBeVisible();
    if (evidence) {
      await report.locator('.matrix-section').first().scrollIntoViewIfNeeded();
      await page.screenshot({path:evidence+'/reports-matrix-'+viewport.width+'.png'});
      await armory.scrollIntoViewIfNeeded();
      await page.screenshot({path:evidence+'/reports-bonuses-'+viewport.width+'.png'});
    }
    await (await exportControl(report, '#report-copy', 'Plain Text')).click();
    await verifyV3Clipboard(page, report.getByRole('region', {name: 'Plain Text messages'}),
      evidence && evidence+'/reports-export-'+viewport.width+'.png');
  }
  const reportFile = page.waitForEvent('download');
  await (await exportControl(report, '#report-download', 'Report file')).click();
  const reportText = await fs.readFile(await (await reportFile).path(), 'utf8');
  assert.match(reportText, /MYM · .* · \+\d+%/);
  if (process.env.PHX_PIXEL_FIDELITY) {
    await report.locator('#report-alliance').selectOption('');
    await (await exportControl(report, '#report-copy', 'Discord')).click();
    const messages = report.getByRole('region', {name: 'Discord messages'}).locator('textarea');
    assert.ok(await messages.count() > 1, 'full report splits into individual Discord messages');
    const parts = await messages.evaluateAll(nodes => nodes.map(node => node.value));
    for (const part of parts) assert.ok(part.length <= 1900);
    const joined = parts.map(part => part.slice(part.indexOf('\n') + 1)).join('');
    assert.equal(joined, await report.locator('#report-output').textContent());
    await report.locator('#report-alliance').selectOption('MYM');
    await expect(messages).toHaveCount(0);
    if (finalPolish) {
      await (await exportControl(report, '#report-copy', 'Kingshot In-Game')).click();
      const game = report.getByRole('region', {name:'Kingshot messages'}).locator('textarea');
      const chunks = await game.evaluateAll(nodes => nodes.map(n => n.value));
      assert.ok(chunks.length > 0);
      assert.ok(chunks.every(part => part.length <= 520));
      await filter.selectOption('MyM');
      await expect(game).toHaveCount(0);
      await filter.selectOption('MYM');
      const json = page.waitForEvent('download');
      await (await exportControl(report, '#report-copy', 'JSON')).click();
      const rows = JSON.parse(await fs.readFile(await (await json).path(),'utf8'));
      assert.ok(rows.length > 0 && rows.every(row => row.alliance === 'MYM'));
    }
  }
  const matrix = page.waitForEvent('download');
  await (await exportControl(report, '#matrix-csv', 'CSV / Excel')).click();
  const matrixText = await fs.readFile(await (await matrix).path(), 'utf8');
  assert.match(matrixText.trimStart(), /^"Alliance";"North";"East";"South";"West";"Unknown";"Total"/);
  assert.match(matrixText, /MYM/);
  if (polishV3) assert.equal(matrixText.trim().split('\r\n').length, 2, 'CSV respects report filters');
  if (backOnly) await report.locator(polishV31 ? '.pixel-banner-back' : '.pixel-header [data-back=home]').click();
  else await page.locator('#report-back').click();
  await expect(page.locator('#open-map')).toBeVisible();

  await page.locator('#open-map').click();
  const map = page.frameLocator('#map-frame');
  await expect(map.locator('html')).toHaveAttribute('lang', 'en');
  await expect(map.locator('#camera text').filter({ hasText: /^E$/ })).toHaveCount(1);
  await expect(map.locator('#quad option')).toHaveText(['All quadrants', 'North', 'East', 'South', 'West']);
  await expect(page.locator('#phx-r3-nav button')).toHaveText(['Fortress', 'Map', 'Reports', 'PYLON IX']);
  await expect(map.locator('#rows > button')).toHaveCount(74);
  if (polishV33) {
    const title = map.locator('#phx-outpost-list-title');
    await expect(title).toHaveText('Outpost list');
    await expect(title).toHaveCSS('color', 'rgb(232, 201, 140)');
    await expect(title).toHaveCSS('font-family', /Georgia/);
  }
  if (polishV32) {
    await expect(map.locator('#rows > button').first()).toHaveCSS('background-color', 'rgb(23, 20, 15)');
    await expect(map.locator('#rows > button').first()).toHaveCSS('border-top-color', 'rgb(150, 113, 64)');
    await expect(page.locator('#map .pixel-banner-back img')).toHaveCSS('clip-path', /^polygon/);
  }
  if (process.env.PHX_PIXEL_FIDELITY) {
    await expect(page.locator('#map .pixel-context')).toHaveCount(0);
    if (polishV3) {
      if (polishV31) await verifyBannerBack(page.locator('#map'), map.locator('.ph-header'));
      else await verifyV3Header(page, page.locator('#map .pixel-header'));
      await verifyV3Clock(map.locator('#phx-map-sync'));
      await expect(map.locator('body')).not.toContainText(/Alpha 24|Read-only/i);
      await expect(map.locator('.phx-export-menu summary')).toHaveText('EXPORT');
    } else await expect(page.locator('#map .pixel-brand')).toHaveText('PHALANX');
    await expect(map.locator('#phx-map-sync')).toBeVisible();
    await expect(map.locator('#phx-map-sync [data-led]')).toHaveAttribute('data-state','success');
    await expect(map.locator('#phx-map-sync [data-last]')).toHaveText(await report.locator('[data-last]').textContent());
    await expect(map.locator('#phx-map-sync [data-next]')).toHaveText(await report.locator('[data-next]').textContent());
    await expect(map.locator('#status')).toBeHidden();
    await expect(map.locator('#zin')).toHaveCSS('background-image', /zoom-in\.webp/);
    await expect(map.locator('.ph-header img')).toHaveJSProperty('complete', true);
    assert.ok(await map.locator('.ph-header img').evaluate(img => img.naturalWidth > 0));
    const frameBox = await page.locator('#map-frame').boundingBox();
    const navBox = await page.locator('#phx-r3-nav').boundingBox();
    if (backOnly) {
      await expect(page.locator('#phx-r3-nav')).toBeHidden();
      await expect(page.locator('#map .territory-menu-toggle')).toBeHidden();
      await expect(page.locator(polishV31 ? '#map .pixel-banner-back' : '#map .pixel-header [data-back=home]')).toBeVisible();
      assert.ok(frameBox.y + frameBox.height <= viewport.height + 1, 'map within viewport');
    } else {
      assert.ok(frameBox.y + frameBox.height <= navBox.y + 1, 'map ends above navigation');
      await page.locator('#map .pixel-header').getByRole('button', { name: 'Menu' }).click();
      await expect(page.locator('#territory-function-menu')).toBeVisible();
      await page.keyboard.press('Escape');
      await page.locator('#map .pixel-header button').first().blur();
    }
    if (evidence) await page.screenshot({path: evidence + '/map-initial-' + viewport.width + '.png'});
  }
  if (process.env.PHX_ROYAL_V2) {
    await expect(map.locator('#phx-royal-v2-map-style')).toHaveCount(1);
    await expect(map.locator('.ph-header img')).toHaveAttribute('src', /\/royal-v2\/banner\.webp$/);
    await expect.poll(() => map.locator('.ph-header img').evaluate(el=>el.complete && el.naturalWidth>0)).toBe(true);
    await expect(map.locator('#q')).toHaveCSS('background-image', /royal-v2\/stone\.webp/);
    await expect(map.locator('#q')).toHaveCSS('border-image-source', /royal-v2\/frame\.webp/);
    const frameBox=await page.locator('#map-frame').boundingBox();
    const navBox=await page.locator('#phx-r3-nav').boundingBox();
    assert.ok(frameBox.y+frameBox.height<=navBox.y+1,'map iframe ends above navigation');
    assert.ok(navBox.y-(frameBox.y+frameBox.height)<=20,'map iframe uses available height without duplicate footer padding');
    const labels=await map.locator('.ph-freeze-filters .ph-pill-label').evaluateAll(elements=>elements.map(el=>({text:el.textContent,width:el.clientWidth,scroll:el.scrollWidth})));
    assert.equal(labels.length,4);
    for (const label of labels) assert.ok(label.scroll<=label.width+1,'filter label fits: '+label.text);
    if(viewport.height<=500) assert.ok((await map.locator('.ph-header img').boundingBox()).height<=64,'landscape banner is compact');
    assert.match(await map.locator('.map').evaluate(el=>getComputedStyle(el).backgroundImage),/data:image/,'frozen map background retained');
    await page.locator('#map .territory-function-header button[aria-label=Menu]').click();
    await expect(page.locator('#territory-function-menu')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#territory-function-menu')).toBeHidden();
    if(evidence) await page.screenshot({path:evidence+'/map-initial-'+viewport.width+'.png'});
  }

  assert.equal(reads, 1, 'map and reports share the same validated request');
  const mine = snapshot.rows.filter(row => row.observed_owner === 'MyM');
  for (const tag of polishV3 ? ['MYM', 'FRA', 'Fra', 'MyM'] : ['MYM', 'MyM']) {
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
    const exportButton = await exportControl(map, '#export-' + format, format === 'json' ? 'JSON' : 'CSV / Excel');
    await exportButton.evaluate(button => button.scrollIntoView({ block: 'center' }));
    const [download] = await Promise.all([page.waitForEvent('download'), exportButton.click()]);
    const text = await fs.readFile(await download.path(), 'utf8');
    if (format === 'json') {
      const rows = JSON.parse(text);
      assert.equal(rows.length, 1);
      assert.equal(rows[0].bonus, mine[0].observed_bonus);
    } else assert.equal(text.trim().split('\r\n').length, 2);
  }
  if (polishV3) {
    await (await exportControl(map, '#export-json', 'Plain Text')).click();
    const mapCards = map.getByRole('region', {name: 'Plain Text messages'});
    await verifyV3Clipboard(page, mapCards, evidence && evidence+'/map-export-'+viewport.width+'.png');
    await map.locator('#q').fill('NO_MATCH_FIXTURE');
    await expect(mapCards).toHaveCount(0);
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
  if (polishV3) await (await exportControl(map, '#export-json', 'Plain Text')).click();
  unavailable = true;
  await page.clock.fastForward(61_000);
  await expect(map.locator('#status')).toContainText('Stale data');
  if (polishV3) await expect(map.locator('#phx-export-messages')).toHaveCount(0);
  if (process.env.PHX_PIXEL_FIDELITY) {
    await expect(map.locator('#status')).toBeVisible();
    await expect(map.locator('#phx-map-sync [data-led]')).toHaveAttribute('data-state','unknown');
  }
  await page.locator('#map button[data-back=home]').first().click();
  await expect(page.locator('#hall-open-report')).toBeVisible();
  await page.locator('#hall-open-report').click();
  await expect(page.locator('#outpost-live-status')).toContainText('Stale data');
  await expect(report.locator('[data-led]')).toHaveAttribute('data-state','unknown');
  await expect(page.locator('#sum-all')).toHaveText('74');
  unavailable = false;
  outcome = 'failed';
  await page.clock.fastForward(61_000);
  await expect(report.locator('[data-led]')).toHaveAttribute('data-state', 'failed');
  outcome = 'success';
  await page.clock.fastForward(61_000);
  await expect(report.locator('[data-led]')).toHaveAttribute('data-state', 'success');
  await report.locator('#report-file').setInputFiles({
    name: 'legacy.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify([{ allianz: 'FRA', sektor: 'Ost' }, { alliance: 'MyM', quadrant: 'O' }]))
  });
  await report.locator('#report-quadrant').selectOption('E');
  await expect(report.locator('#report-groups h3')).toHaveText(['FRA', 'MyM']);
  await expect(report.locator('#report-output')).toContainText('MANUAL JSON IMPORT');
  if (polishV3) await report.locator(polishV31 ? '.pixel-banner-back' : '.pixel-header [data-back=home]').click();
  else await page.locator('#report-back').click();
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
    if (process.env.PHX_ROYAL_V2 || process.env.PHX_ORIGINAL_V3 || process.env.PHX_PIXEL_FIDELITY) {
      await verify(browser, snapshot, { width: 852, height: 393 }, true);
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
