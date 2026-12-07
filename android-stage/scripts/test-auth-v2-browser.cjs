'use strict';

const { chromium, expect } = require('@playwright/test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const { createHash } = require('node:crypto');

const app = 'http://127.0.0.1:8767/auth-v2/';
const entry = app + 'login/';
const key = 'phx-auth-v2-hcjrdofkdkasznywvcxo:';
const email = 'commander@example.invalid';
const evidence = process.env.PHX_AUTH_TEST_EVIDENCE || '/tmp/phx-auth-v2-evidence';
const profileResponse = {
  playerId: '123456789', freshness: 'fresh',
  capturedAt: '2026-12-06T08:00:00Z', checkedAt: '2026-12-06T08:00:00Z',
  player: { name: 'Fixture Étoile', kingdom: 1901, alliance: 'ALT', power: '12345678' }
};

async function fixture(browser, options = {}) {
  const context = await browser.newContext(options);
  const api = {
    online: true, rejectRefresh: false, profileStatus: 200, profiles: 0, logouts: 0, renewals: 0, recovery: null, changes: 0,
    membership: { role: 'member', scouting_role: 'administrator', active: true, expires_at: null }
  };
  const outposts = process.env.PHX_AUTH_OUTPOSTS && await fs.readFile(process.env.PHX_AUTH_OUTPOSTS, 'utf8');
  await context.route('https://**.supabase.co/**', route => {
    const req = route.request();
    const url = new URL(req.url());
    const method = req.method();
    const id = '00000000-0000-4000-8000-000000000001';
    const authorization = req.headers().authorization;
    const tokens = (label, expiry = 3600) => route.fulfill({ json: {
      access_token: label, refresh_token: label + '-refresh', expires_at: Date.now() / 1000 + expiry
    } });
    if (url.pathname === '/auth/v1/token') {
      const body = req.postDataJSON();
      switch (url.searchParams.get('grant_type')) {
        case 'password':
          assert.equal(body.email, email);
          return body.password === 'fixture-password' ? tokens('session') : route.fulfill({ status: 400, json: {} });
        case 'refresh_token':
          api.renewals++;
          return api.rejectRefresh ? route.fulfill({ status: 400, json: {} }) : tokens('rotated');
        case 'pkce':
          assert.equal(body.auth_code, 'fixture-code');
          assert.equal(createHash('sha256').update(body.code_verifier).digest('base64url'), api.recovery.code_challenge);
          return tokens('recovery');
      }
    }
    if (url.pathname === '/auth/v1/user') {
      assert.match(authorization, /^Bearer (session|rotated|recovery)$/);
      if (!api.online) return route.fulfill({ status: 503, json: {} });
      if (method === 'PUT') {
        assert.equal(authorization, 'Bearer recovery');
        assert.equal(req.postDataJSON().password, 'fixture-new-password');
        api.changes++;
      }
      return route.fulfill({ json: { id, email } });
    }
    if (url.pathname === '/auth/v1/recover') {
      assert.equal(url.searchParams.get('redirect_to'), entry);
      api.recovery = req.postDataJSON();
      assert.equal(api.recovery.email, email);
      assert.equal(api.recovery.code_challenge_method, 's256');
      return route.fulfill({ json: {} });
    }
    if (url.pathname === '/auth/v1/logout') {
      assert.equal(url.searchParams.get('scope'), 'local');
      assert.match(authorization, /^Bearer (session|rotated|recovery)$/);
      api.logouts++;
      return route.fulfill({ status: 204 });
    }
    if (url.pathname === '/functions/v1/phx-war-room-own-profile') {
      assert.match(authorization, /^Bearer (session|rotated)$/);
      api.profiles++;
      return route.fulfill({ status: api.profileStatus, json: profileResponse });
    }
    if (url.pathname === '/rest/v1/nxs_memberships') {
      assert.match(authorization, /^Bearer (session|rotated)$/);
      assert.equal(url.searchParams.get('user_id'), 'eq.' + id);
      return route.fulfill({ json: api.membership ? [api.membership] : [] });
    }
    if (url.pathname === '/rest/v1/public_outposts_verified_20261002' && outposts) {
      return route.fulfill({ body: outposts, contentType: 'application/json' });
    }
    return route.fulfill({ status: 404, json: {} });
  });
  await context.route('https://esm.sh/@supabase/supabase-js@2', route => route.fulfill({
    contentType: 'text/javascript',
    body: `export const createClient = () => ({ auth: {
      getUser: async () => ({ data: { user: null }, error: null }),
      getSession: async () => ({ data: { session: null }, error: null })
    } });`
  }));
  return { context, api, outposts: outposts && JSON.parse(outposts) };
}

async function signIn(page, remember = false) {
  await page.locator('#phx-entry-email').fill(email);
  await page.locator('#phx-entry-password').fill('fixture-password');
  if (remember) await page.locator('[name=remember]').check();
  await page.locator('#phx-sign-in [type=submit]').click();
  await expect(page).toHaveURL(app);
  await expect(page.locator('#phx-r10-name')).toHaveText(profileResponse.player.name);
}

async function logout(page) {
  await page.locator('.phx-v4-settings-trigger').click();
  await page.locator('.phx-auth-settings [data-auth-text=signOut]').click();
  await expect(page).toHaveURL(entry);
  await expect(page.locator('#phx-sign-in')).toBeVisible();
}

async function navigation(page, outposts) {
  const settings = page.locator('.phx-v4-settings-trigger');
  await settings.click();
  await expect(page.locator('[data-auth-email]')).toHaveText(email);
  const language = page.locator('#phx-r11-language-select');
  for (const [locale, label] of [['de', 'Abmelden'], ['fr', 'Se déconnecter'], ['en', 'Sign out']]) {
    await language.selectOption(locale);
    await expect(page.locator('.phx-auth-settings [data-auth-text=signOut]')).toHaveText(label);
  }
  await page.locator('.phx-v4-close').click();
  await page.locator('#phx-r8-war-entry').click();
  await expect(page).toHaveURL(app + '#war-room');
  await expect(page.locator('[data-w2-player-id]')).toHaveText(profileResponse.playerId);
  await expect(page.locator('#phx-r8-war input[type=password], #phx-r8-war [data-live-login], #phx-r8-war [data-live-logout]')).toHaveCount(0);
  await page.locator('#phx-r8-war-back').click();
  await page.locator('[data-home-card=territory]').click();
  await expect(page).toHaveURL(app + '#home');
  await page.getByRole('button', { name: 'Outpost Map 2.0 öffnen', exact: true }).click();
  await expect(page).toHaveURL(app + '#map');
  if (outposts) {
    const map = page.frameLocator('#map-frame');
    await expect(map.locator('#rows > *')).toHaveCount(74, { timeout: 15000 });
    await map.locator('#expandMap').click();
    await expect(map.locator('#expandMap')).toHaveAttribute('aria-pressed', 'true');
    await map.locator('#zin').click();
    await expect(map.locator('#camera')).toHaveAttribute('transform', /scale\(1\.5\)/);
    await map.locator('#zout').click();
    await map.locator('#expandMap').click();
    await map.locator('#quad').selectOption('Nord');
    await expect(map.locator('#rows > *')).toHaveCount(outposts.filter(row => row.coord_x < 600 && row.coord_y < 600).length);
    await map.locator('#reset').click();
    for (const format of ['json', 'csv']) {
      const [download] = await Promise.all([page.waitForEvent('download'), map.locator('#export-' + format).click()]);
      const data = await fs.readFile(await download.path(), 'utf8');
      assert.equal(format === 'json' ? JSON.parse(data).length : data.trimEnd().split('\n').length - 1, 74);
    }
  }
  await page.getByRole('button', { name: '← Outposts & Reports', exact: true }).click();
  await page.getByRole('button', { name: 'Outpost Reports öffnen', exact: true }).click();
  await expect(page).toHaveURL(app + '#report');
  await page.locator('#report-back').click();
  await expect(page).toHaveURL(app + '#home');
  await page.getByRole('link', { name: 'Zurück zu HOME', exact: true }).click();
  await expect(page).toHaveURL(app + '#phalanx-home');
  await page.locator('.phx-home-accountbar [data-home-action=pylon]').click();
  await expect(page).toHaveURL(app + '#pylon');
  await page.getByRole('button', { name: 'Transfer Scouting', exact: true }).click();
  await expect(page).toHaveURL(app + '#transfer');
  await page.getByRole('button', { name: '← PYLON IX', exact: true }).click();
  await page.locator('#phx-pylon-close').click();
  await expect(page).toHaveURL(app + '#phalanx-home');
}

async function loginLayout(browser) {
  for (const width of [320, 393, 768, 1440]) {
    const { context } = await fixture(browser, {
      viewport: { width, height: 800 }, isMobile: width <= 393, hasTouch: width <= 393
    });
    try {
      const page = await context.newPage();
      await page.goto(entry);
      await expect(page.locator('#phx-sign-in')).toBeVisible();
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      await page.keyboard.press('Tab');
      await expect(page.locator('#phx-auth-language')).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(page.locator('#phx-entry-email')).toBeFocused();
      const bounds = await page.locator('#phx-sign-in [type=submit]').boundingBox();
      assert.ok(bounds.width >= 44 && bounds.height >= 44);
    } finally { await context.close(); }
  }
  console.log('BESTANDEN: Login keyboard order and layout at 320, 393, 768 and 1440 CSS pixels.');
}

async function homeVisualLayout(browser) {
  const layouts = [
    { width: 320, height: 760, mobile: true },
    { width: 320, height: 568, mobile: true, scrolls: true },
    { width: 393, height: 725, mobile: true, fits: true },
    { width: 420, height: 774, mobile: true, fits: true },
    { width: 852, height: 393, mobile: true },
    { width: 768, height: 900, mobile: false },
    { width: 1440, height: 900, mobile: false }
  ];
  for (const { width, height, mobile, fits, scrolls } of layouts) {
    const { context } = await fixture(browser, {
      viewport: { width, height }, isMobile: mobile, hasTouch: mobile
    });
    try {
      const page = await context.newPage();
      const failedArtwork = [];
      page.on('response', response => {
        if (response.url().includes('/home-v41/') && !response.ok()) failedArtwork.push(response.url());
      });
      await page.goto(entry);
      await signIn(page);
      const cards = page.locator('#phx-r6-home .phx-home-card');
      const heading = page.locator('.phx-home-gate #phx-home-command-heading');
      const settings = page.locator('.phx-v4-settings-trigger');
      for (const [locale, title] of [['de', 'Kommandozentrale'], ['fr', 'Centre de commandement'], ['en', 'Command Center']]) {
        await settings.click();
        await page.locator('#phx-r11-language-select').selectOption(locale);
        await page.locator('.phx-v4-close').click();
        await expect(heading).toHaveText(title);
        await expect(cards).toHaveCount(8);
        const geometry = await cards.evaluateAll(elements => ({
          heights: elements.map(card => card.getBoundingClientRect().height),
          clipped: elements.flatMap(card => {
            const bounds = card.getBoundingClientRect();
            const copy = card.querySelector('.phx-home-card-copy').getBoundingClientRect();
            return copy.left < bounds.left || copy.right > bounds.right || copy.bottom > bounds.bottom
              ? [card.dataset.homeCard] : [];
          })
        }));
        assert.ok(Math.max(...geometry.heights) - Math.min(...geometry.heights) < 1);
        assert.deepEqual(geometry.clipped, []);
        const artwork = await cards.evaluateAll(async elements => {
          return Promise.all(elements.map(async card => {
            const images = Array.from(card.querySelectorAll('img'));
            await Promise.all(images.map(image => image.decode()));
            return {
              key: card.dataset.homeCard,
              assets: images.map(image => new URL(image.src).pathname.split('/').pop()),
              frame: getComputedStyle(card).clipPath.startsWith('polygon('),
              labelsFit: Array.from(card.querySelector('.phx-home-card-copy').children)
                .every(label => label.scrollWidth <= label.clientWidth)
            };
          }));
        });
        for (const { key, assets, frame, labelsFit } of artwork) {
          const emblem = key === 'territory' ? 'territory-tower-emblem.webp' : key + '-emblem.webp';
          assert.deepEqual(assets, [key + '-scene.webp', emblem]);
          assert.ok(frame && labelsFit, key + ' frame and label fit');
        }
        assert.deepEqual(failedArtwork, []);
        const accountBar = page.locator('.phx-home-accountbar');
        const role = await accountBar.locator('.phx-v4-role').boundingBox();
        const status = await accountBar.locator('.phx-v4-live').boundingBox();
        assert.ok(Math.abs(role.x - status.x) <= 1 && Math.abs(role.width - status.width) <= 1);
        assert.ok(status.y >= role.y);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
        if (width <= 600 && height > width) {
          const panels = await page.locator('.phx-home-gate-panels img').evaluateAll(async images => {
            await Promise.all(images.map(image => image.decode()));
            return images.map(image => {
              const r = image.getBoundingClientRect();
              return { width: r.width, height: r.height, x: r.x,
                       ratio: image.naturalWidth / image.naturalHeight };
            });
          });
          assert.equal(panels.length, 5);
          for (const i of [0, 2, 4]) {
            assert.ok(Math.abs(panels[i].width - panels[i].height * panels[i].ratio) < 1,
              'Gate crest and flags must preserve source proportions');
          }
          for (let i = 1; i < panels.length; i++) {
            assert.ok(panels[i].width > 0 && Math.abs(panels[i].x - panels[i-1].x - panels[i-1].width) < 1,
              'Gate panels must be contiguous');
          }
        }
        if (fits) {
          const screen = await page.evaluate(() => ({
            viewport: window.visualViewport.height,
            document: document.scrollingElement.scrollHeight,
            home: document.querySelector('#phx-r6-home').scrollHeight,
            lastCard: document.querySelector('.phx-home-cards').getBoundingClientRect().bottom + scrollY,
            bannerWidth: document.querySelector('.phx-home-gate').getBoundingClientRect().width,
            bannerHeight: document.querySelector('.phx-home-gate').getBoundingClientRect().height,
            gridWidth: document.querySelector('.phx-home-cards').getBoundingClientRect().width,
            gap: document.querySelector('.phx-home-cards').getBoundingClientRect().top -
              document.querySelector('.phx-home-gate').getBoundingClientRect().bottom
          }));
          assert.ok(Math.abs(screen.bannerWidth - screen.gridWidth) < 1, 'Banner spans the card grid');
          assert.ok(screen.gap >= 0 && screen.gap <= 2, 'Banner aligns closely with the card grid');
          if (locale === 'en') {
            assert.ok(screen.bannerHeight >= 0.23 * width, 'Banner grows into the available height');
          }
          assert.ok(Math.max(screen.document, screen.home, screen.lastCard) <= screen.viewport + 1,
            `HOME must fit at ${width}×${height} in ${locale}: ${JSON.stringify(screen)}`);
        }
      }
      if (scrolls) {
        const lastCard = cards.last();
        await lastCard.scrollIntoViewIfNeeded();
        await expect(lastCard).toBeInViewport({ ratio: 0.99 });
      }
      await page.locator('.phx-home-cards').screenshot({ path: evidence + '/home-tiles-' + width + 'x' + height + '.png' });
      if (width === 393) await page.screenshot({ path: evidence + '/home-royal-obsidian-393.png', fullPage: true });
    } finally { await context.close(); }
  }
  console.log('BESTANDEN: HOME card geometry, artwork, headings and controls at seven viewport sizes in EN/DE/FR, including landscape mobile. Portrait HOME fits the Android reference proportions without scrolling.');
}

async function temporarySession(browser) {
  const { context, api, outposts } = await fixture(browser, {
    viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true
  });
  try {
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    for (const route of ['#war-room', '#report', 'preview/hero-intelligence-shard-calculator-v4-2026-10-12.html']) {
      await page.goto(app + route);
      await expect(page).toHaveURL(entry);
      await expect(page.locator('#phx-sign-in')).toBeVisible();
    }
    assert.equal(api.profiles, 0);
    for (const [locale, title] of [['de', 'Kommandantenanmeldung'], ['fr', 'Connexion du commandant'], ['en', 'Commander sign-in']]) {
      await page.locator('#phx-auth-language').selectOption(locale);
      await expect(page.locator('h1')).toHaveText(title);
    }
    await page.locator('#phx-entry-email').fill(email);
    const password = page.locator('#phx-entry-password');
    await password.fill('wrong');
    const toggle = page.locator('#phx-sign-in [data-password-toggle]');
    await toggle.click();
    await expect(password).toHaveAttribute('type', 'text');
    await toggle.click();
    await expect(password).toHaveAttribute('type', 'password');
    await page.locator('#phx-sign-in [type=submit]').click();
    await expect(page.locator('#phx-auth-status')).toHaveText('Could not sign in with those credentials.');
    await expect(password).toHaveValue('');
    await expect(page.locator('[name=remember]')).not.toBeChecked();
    await page.locator('#phx-entry-email').fill('');
    await page.screenshot({ path: evidence + '/login-393.png' });
    await signIn(page);
    await expect(page.locator('.phx-v4-role')).toHaveText('ADMINISTRATOR');
    for (const [row, label] of [
      [{ ...api.membership, scouting_role: 'operator' }, 'OPERATOR'],
      [{ ...api.membership, scouting_role: 'observer' }, 'OBSERVER'],
      [{ ...api.membership, scouting_role: null, role: 'admin', active: false }, 'ADMINISTRATOR · Inactive'],
      [null, 'Role unverified']
    ]) {
      api.membership = row;
      await page.reload();
      await expect(page.locator('.phx-v4-role')).toHaveText(label);
    }
    const storage = await page.evaluate(key => [sessionStorage.getItem(key + 'tab'), localStorage.getItem(key + 'remembered')], key);
    assert.ok(storage[0] && !storage[0].includes(email) && !storage[0].includes('fixture-password'));
    assert.equal(storage[1], null);
    await navigation(page, outposts);
    for (const card of ['kvk', 'alliance', 'player']) {
      const tile = page.locator(`[data-home-card=${card}]`);
      await expect(tile.locator('[data-v4-text=pending]')).toBeVisible();
      assert.equal(await tile.getAttribute('href'), null);
    }
    const scout = 'https://kvk-operations-v2-20261129.nexus-phalanx-kvk-test.pages.dev/';
    await context.route(scout, route => route.fulfill({ contentType: 'text/html', body: '<h1>Scout target</h1>' }));
    await page.locator('[data-home-card=kingdom]').click();
    await expect(page).toHaveURL(scout);
    await page.goBack();
    await expect(page.locator('#phx-r10-name')).toHaveText(profileResponse.player.name);
    await page.locator('[data-home-card=battle]').click();
    await expect(page.getByRole('heading', { name: /PHALANX · Robust Optimizer/ })).toBeVisible();
    await page.goBack();
    await expect(page.locator('#phx-r10-name')).toHaveText(profileResponse.player.name);
    await page.locator('[data-home-card=transfer]').click();
    await expect(page).toHaveURL(app + '#transfer');
    await page.getByRole('button', { name: '← PYLON IX', exact: true }).click();
    await page.locator('#phx-pylon-close').click();
    await page.locator('[data-home-card=development]').click();
    await expect(page.locator('#result')).toContainText('shards still needed');
    await page.goBack();
    await expect(page.locator('#phx-r10-name')).toHaveText(profileResponse.player.name);
    await page.screenshot({ path: evidence + '/home-393.png' });
    api.online = false;
    await page.reload();
    await expect(page.locator('#phx-auth-gate')).toContainText('temporarily unavailable');
    await expect(page.locator('#phx-r6-home')).toBeHidden();
    await expect(page).toHaveURL(app + '#phalanx-home');
    api.online = true;
    await page.locator('#phx-auth-gate button').click();
    await expect(page.locator('#phx-r10-name')).toBeVisible();
    await page.evaluate(key => {
      const session = JSON.parse(sessionStorage.getItem(key + 'tab'));
      sessionStorage.setItem(key + 'tab', JSON.stringify({ ...session, expires_at: 1 }));
    }, key);
    await page.reload();
    await expect(page.locator('#phx-r10-name')).toHaveText(profileResponse.player.name);
    assert.equal(api.renewals, 1);
    api.rejectRefresh = true;
    await page.evaluate(key => {
      const session = JSON.parse(sessionStorage.getItem(key + 'tab'));
      sessionStorage.setItem(key + 'tab', JSON.stringify({ ...session, expires_at: 1 }));
    }, key);
    await page.reload();
    await expect(page).toHaveURL(entry);
    await expect(page.locator('#phx-sign-in')).toBeVisible();
    assert.deepEqual(errors, []);
    console.log('BESTANDEN: Direct routes, EN/DE/FR, failed login, profile and role fixtures, module routes, offline retry, rotation, invalid refresh.');
  } finally { await context.close(); }
}

async function profileRejection(browser) {
  const { context, api } = await fixture(browser);
  try {
    api.profileStatus = 401;
    const page = await context.newPage();
    await page.goto(entry);
    await page.locator('#phx-entry-email').fill(email);
    await page.locator('#phx-entry-password').fill('fixture-password');
    await page.locator('#phx-sign-in [type=submit]').click();
    await expect(page).toHaveURL(app);
    await expect(page.locator('.phx-v4-live')).toHaveText('Live data unavailable');
    await expect(page.locator('#phx-r10-name')).toHaveText('');
    assert.equal(api.renewals, 1);
    console.log('BESTANDEN: A rejected profile cannot expose dossier data or loop an otherwise valid login.');
  } finally { await context.close(); }
}

async function rememberedSession(browser) {
  const { context, api } = await fixture(browser);
  try {
    let a = await context.newPage();
    await a.goto(entry);
    await signIn(a, true);
    await a.close();
    a = await context.newPage();
    await a.goto(entry);
    await expect(a).toHaveURL(app);
    await expect(a.locator('#phx-r10-name')).toBeVisible();
    await a.evaluate(key => {
      const session = JSON.parse(localStorage.getItem(key + 'remembered'));
      localStorage.setItem(key + 'remembered', JSON.stringify({ ...session, expires_at: 1 }));
    }, key);
    const b = await context.newPage();
    await Promise.all([a.reload(), b.goto(app)]);
    for (const page of [a, b]) await expect(page.locator('#phx-r10-name')).toHaveText(profileResponse.player.name);
    assert.equal(api.renewals, 1);
    await logout(a);
    await expect(b).toHaveURL(entry);
    await expect(b.locator('#phx-auth-status')).toHaveText('You signed out.');
    assert.equal(api.logouts, 1);
    assert.equal(await b.evaluate(key => localStorage.getItem(key + 'remembered'), key), null);
    await b.reload();
    await expect(b.locator('#phx-sign-in')).toBeVisible();
    console.log('BESTANDEN: Opt-in restore in a new tab, serialized cross-tab rotation, server logout, other tab cleanup.');
  } finally { await context.close(); }
}

async function recoverySession(browser) {
  const { context, api } = await fixture(browser);
  try {
    const a = await context.newPage();
    await a.goto(entry + '?code=fixture-code');
    await expect(a.locator('#phx-auth-status')).toHaveText('This reset link is unavailable or expired. Request a new link.');
    await expect(a).toHaveURL(entry);
    await a.locator('#phx-entry-email').fill(email);
    await a.locator('#phx-forgot').click();
    await expect(a.locator('#phx-auth-status')).toContainText('If the address is eligible');
    const b = await context.newPage();
    await b.goto(entry + '?code=fixture-code');
    await expect(b).toHaveURL(entry);
    await expect(b.locator('#phx-reset')).toBeVisible();
    await b.reload();
    await expect(b.locator('#phx-reset')).toBeVisible();
    await b.locator('#phx-reset-password').fill('fixture-new-password');
    await b.locator('#phx-reset-confirm').fill('mismatch');
    await b.locator('#phx-reset [type=submit]').click();
    await expect(b.locator('#phx-auth-status')).toHaveText('The passwords differ.');
    assert.equal(api.changes, 0);
    await b.locator('#phx-reset-confirm').fill('fixture-new-password');
    await b.locator('#phx-reset [type=submit]').click();
    await expect(b.locator('#phx-auth-status')).toHaveText('Password updated. Sign in with your new password.');
    await expect(b.locator('#phx-sign-in')).toBeVisible();
    assert.equal(api.changes, 1);
    assert.equal(api.profiles, 0);
    console.log('BESTANDEN: PKCE challenge and callback, proof storage, new-tab recovery, reload, mismatch and password update with mocked issuer.');
  } finally { await context.close(); }
}

async function run() {
  await fs.mkdir(evidence, { recursive: true });
  const executablePath = process.env.PHX_CHROMIUM_EXECUTABLE;
  const browser = await chromium.launch(executablePath ? { executablePath } : {});
  try {
    await loginLayout(browser);
    await homeVisualLayout(browser);
    await temporarySession(browser);
    await profileRejection(browser);
    await rememberedSession(browser);
    await recoverySession(browser);
  } finally { await browser.close(); }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
