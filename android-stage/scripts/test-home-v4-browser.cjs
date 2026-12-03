'use strict';

const { chromium, expect } = require('@playwright/test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');

const base = process.env.PHX_TEST_URL || 'http://127.0.0.1:8766';
const executablePath = process.env.PHX_CHROMIUM_EXECUTABLE;
const evidence = process.env.PHX_TEST_EVIDENCE_DIR || '/tmp/phx-home-v4-evidence';
const royal = process.env.PHX_TEST_HOME_HEADER === 'v41';
const order = ['kvk', 'territory', 'transfer', 'alliance', 'kingdom', 'player', 'battle', 'development'];

async function run() {
  const browser = await chromium.launch(executablePath ? { executablePath } : {});
  await fs.mkdir(evidence, { recursive: true });
  try {
    for (const width of [320, 360, 393, 430, 768, 1440]) {
      const mobile = width <= 430;
      const page = await browser.newPage({ viewport: { width, height: mobile ? 700 : 900 }, isMobile: mobile, hasTouch: width < 1000 });
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(base);
      const home = page.locator('#phx-r6-home');
      const cards = home.locator('.phx-home-card');
      const language = page.locator('#phx-r11-language-select');
      const settingsTrigger = home.locator('.phx-v4-settings-trigger');
      const closeSettings = page.locator('.phx-v4-close');
      if (royal) {
        await expect(home.locator('#phx-r11-language-select')).toHaveCount(0);
        await expect(page.locator('body > footer')).toHaveCount(0);
        await expect(page.getByText('PHX-HOME-V4.1-ROYAL-OBSIDIAN')).toBeHidden();
        await settingsTrigger.click();
        await expect(page.getByText('PHX-HOME-V4.1-ROYAL-OBSIDIAN')).toBeVisible();
      }
      await expect(language).toHaveValue('en');
      await expect(home).toHaveAttribute('lang', 'en');
      await expect(home.getByText('Role unverified', { exact: true })).toBeVisible();
      await expect(home.locator('.phx-v4-led')).toBeHidden();
      assert.deepEqual(await cards.evaluateAll(nodes => nodes.map(node => node.dataset.homeCard)), order);
      await expect(cards.locator('svg')).toHaveCount(4);
      await expect(cards.locator('img')).toHaveCount(8);
      await expect(home.getByText('Integration pending', { exact: true })).toHaveCount(royal ? 3 : 6);
      await expect(home.locator('.phx-queen-scene')).toHaveJSProperty('naturalWidth', 1635);
      await expect(home.locator('.phx-queen-scene')).toHaveJSProperty('naturalHeight', 962);
      for (const locale of ['en', 'de', 'fr']) {
        await language.selectOption(locale);
        await expect(home).toHaveAttribute('lang', locale);
        const sizing = await home.evaluate(element => {
          const grid = element.querySelector('.phx-home-cards');
          const boxes = [...grid.children].map(card => card.getBoundingClientRect());
          const header = element.querySelector('.phx-queen-scene').getBoundingClientRect();
          return {
            noHorizontalScroll: element.scrollWidth === element.clientWidth,
            verticalScroll: element.scrollHeight > element.clientHeight,
            headerRatio: header.width / header.height,
            columnWidths: boxes.map(box => box.width),
            rowHeights: boxes.map(box => box.height),
            twoColumns: boxes.every((box, i) => box.x === boxes[i % 2].x),
            clipping: [...grid.querySelectorAll('strong,small,.phx-home-pending')].filter(node => {
              const range = document.createRange();
              range.selectNodeContents(node);
              const card = node.closest('.phx-home-card').getBoundingClientRect();
              return [...range.getClientRects()].some(rect => rect.right > card.right || rect.left < card.left ||
                rect.top < card.top || rect.bottom > card.bottom);
            }).map(node => node.textContent),
            missingArt: [...grid.querySelectorAll('img')].some(image => !image.complete || image.naturalWidth === 0)
          };
        });
        assert.ok(sizing.noHorizontalScroll && sizing.twoColumns && !sizing.missingArt, JSON.stringify(sizing));
        if (mobile) assert.ok(sizing.verticalScroll);
        assert.ok(Math.abs(sizing.headerRatio - 1635 / 962) < .001);
        assert.ok(Math.max(...sizing.columnWidths) - Math.min(...sizing.columnWidths) < 1);
        assert.ok(Math.max(...sizing.rowHeights) - Math.min(...sizing.rowHeights) < 1);
        assert.deepEqual(sizing.clipping, [], width + ' ' + locale);
      }
      await expect(home.getByText('Centre de commandement', { exact: true })).toBeVisible();
      if (!royal) await home.getByRole('button', { name: 'Paramètres', exact: true }).click();
      const settings = page.getByRole('dialog', { name: 'Paramètres' });
      await expect(settings.getByLabel('Mot de passe', { exact: true })).toBeVisible();
      await settings.getByRole('button', { name: 'Fermer' }).click();
      await page.reload();
      await expect(language).toHaveValue('fr');
      if (royal) await settingsTrigger.click();
      await language.selectOption('en');
      if (royal) await closeSettings.click();
      await page.screenshot({ path: evidence + '/home-v4-' + width + '.png' });
      await home.locator('.phx-home-command').screenshot({ path: evidence + '/command-v4-' + width + '.png' });
      for (const button of await home.locator('button:visible,select:visible').all()) {
        const box = await button.boundingBox();
        assert.ok(box.width >= 44 && box.height >= 44, await button.getAttribute('class'));
      }
      assert.deepEqual(errors, []);
      console.log('BESTANDEN: HOME V4 layout, EN/DE/FR, persistence and Settings at ' + width + ' CSS px.');
      await page.close();
    }

    const page = await browser.newPage({ viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true });
    const requester = /^https:\/\/[^/]+\.supabase\.co\/(?:auth\/v1\/(token|user|logout)|rest\/v1\/nxs_memberships|functions\/v1\/phx-war-room-own-profile)/;
    const userId = '00000000-0000-4000-8000-000000000001';
    let membership = { role: 'member', scouting_role: 'administrator', active: true, expires_at: null };
    await page.route(requester, route => {
      const url = new URL(route.request().url());
      if (url.pathname === '/auth/v1/token') return route.fulfill({ json: {
        access_token: 'fixture', refresh_token: 'fixture-refresh', expires_at: Date.now() / 1000 + 300
      } });
      assert.equal(route.request().headers().authorization, 'Bearer fixture');
      if (url.pathname === '/auth/v1/user') return route.fulfill({ json: { id: userId } });
      if (url.pathname === '/rest/v1/nxs_memberships') {
        assert.equal(url.searchParams.get('user_id'), 'eq.' + userId);
        return route.fulfill({ json: membership ? [membership] : [] });
      }
      if (url.pathname === '/auth/v1/logout') return route.fulfill({ status: 204 });
      return route.fulfill({ status: 403, json: {} });
    });
    await page.goto(base);
    const home = page.locator('#phx-r6-home');
    const role = home.locator('.phx-v4-role');
    const led = role.locator('.phx-v4-led');
    const settings = page.getByRole('dialog', { name: 'Settings' });
    const open = () => home.getByRole('button', { name: 'Settings' }).click();
    const close = () => settings.getByRole('button', { name: 'Close' }).click();
    await open();
    await settings.getByRole('textbox', { name: /account email|PHALANX email/i }).fill('test@example.invalid');
    await settings.getByLabel('Password').fill('fixture-password');
    await settings.getByRole('button', { name: 'Sign in' }).click();
    await close();
    await expect(role).toHaveText('ADMINISTRATOR');
    await expect(led).toBeVisible();
    await expect(home.locator('.phx-v4-live')).toHaveText('Live data unavailable');
    for (const [data, label, active] of [
      [{ ...membership, scouting_role: 'operator' }, 'OPERATOR', true],
      [{ ...membership, scouting_role: 'observer' }, 'OBSERVER', true],
      [{ ...membership, role: 'admin', scouting_role: null }, 'ADMINISTRATOR', true],
      [{ ...membership, role: 'r5', scouting_role: null }, 'Role unverified', false],
      [{ ...membership, expires_at: '2020-01-01T00:00:00Z' }, 'ADMINISTRATOR · Inactive', false],
      [null, 'Role unverified', false]
    ]) {
      membership = data;
      await open();
      const checked = page.waitForResponse('**/rest/v1/nxs_memberships?*');
      await settings.getByRole('button', { name: 'Refresh profile' }).click();
      await checked;
      await close();
      await expect(role).toHaveText(label);
      if (active) await expect(led).toBeVisible();
      else await expect(led).toBeHidden();
    }
    await open();
    await settings.getByRole('button', { name: 'Sign out' }).click();
    await close();
    await expect(role).toHaveText('Role unverified');
    await expect(led).toBeHidden();
    console.log('BESTANDEN: authenticated self-query, three roles, legacy admin, expiry, no membership and logout (HTTP fixtures).');
  } finally {
    await browser.close();
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
