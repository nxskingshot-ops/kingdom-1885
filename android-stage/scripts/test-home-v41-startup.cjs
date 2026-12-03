'use strict';

const { chromium, expect } = require('@playwright/test');
const assert = require('node:assert/strict');

(async () => {
  const base = process.env.PHX_TEST_URL || 'http://127.0.0.1:8766/';
  const executablePath = process.env.PHX_CHROMIUM_EXECUTABLE;
  const browser = await chromium.launch(executablePath ? { executablePath } : {});
  try {
    const page = await browser.newPage({ viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true });
    const target = new URL(base);
    // Pause the normal parse just before HOME. A late overlay would leave the
    // legacy Territory surface active and visible at this point.
    await page.route(url => url.origin === target.origin && url.pathname === target.pathname, async route => {
      const response = await route.fetch();
      const html = await response.text();
      const anchor = '<section id="phx-r6-home"';
      assert.equal(html.split(anchor).length, 2);
      const probe = '<script>window.firstSurface = {' +
        'visible: getComputedStyle(document.querySelector("body > main")).display !== "none",' +
        'legacyView: document.body.dataset.view || null' +
        '};</script>';
      await route.fulfill({ response, body: html.replace(anchor, probe + anchor) });
    });
    for (const [hash, visible, legacyView] of [
      ['', false, null], ['#phalanx-home', false, null], ['#war-room', false, null],
      ['#home', true, 'home'], ['#report', true, 'report']
    ]) {
      await page.goto(target.href + '?startup=' + encodeURIComponent(hash) + hash);
      assert.deepEqual(await page.evaluate(() => window.firstSurface), { visible, legacyView }, hash);
      await page.reload();
      assert.deepEqual(await page.evaluate(() => window.firstSurface), { visible, legacyView }, 'reload ' + hash);
    }
    await page.goto(target.href);
    const scout = page.locator('[data-home-card="kingdom"]');
    await expect(scout).toHaveAttribute('href', 'https://kvk-operations-v2-20261129.nexus-phalanx-kvk-test.pages.dev/');
    await page.route(url => url.hostname.startsWith('kvk-operations-v2-'), route => route.fulfill({ body: 'Scout destination fixture' }));
    await scout.click();
    await expect(page).toHaveURL(/^https:\/\/kvk-operations-v2-/);
    await page.goBack();
    await expect(page.locator('#phx-r6-home')).toBeVisible();
    await page.locator('[data-home-card="battle"]').click();
    await expect(page).toHaveTitle(/Robust Optimizer/);
    await page.locator('#attack').fill('240');
    await page.locator('#run').click();
    await expect(page.locator('#rows tr')).toHaveCount(3);
    await expect(page.locator('#checks')).toContainText('bestanden');
    await page.goBack();
    await expect(page.locator('#phx-r6-home')).toBeVisible();

    await page.locator('[data-home-card="development"]').click();
    await expect(page).toHaveTitle(/Shard Calculator/i);
    await page.locator('#owned').fill('2');
    await page.locator('#go').click();
    await expect(page.getByText(/2 eligible shards available/)).toBeVisible();
    await page.goBack();
    await expect(page.locator('#phx-r6-home')).toBeVisible();
    console.log('BESTANDEN: initial route and reload, three existing module destinations and browser return.');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
