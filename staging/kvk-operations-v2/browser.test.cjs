const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');

(async () => {
  const root = path.resolve('staging/kvk-operations-v2/public');
  const server = http.createServer(async (req, res) => {
    const file = new URL(req.url, 'http://localhost').pathname;
    try {
      const buffer = await fs.readFile(path.join(root, file === '/' ? 'index.html' : file));
      res.writeHead(200, {'Content-Type': file.endsWith('.mjs') ? 'text/javascript' : 'text/html; charset=utf-8'}).end(buffer);
    } catch {
      res.writeHead(404).end();
    }
  }).listen(0, '127.0.0.1');
  let browser;
  try {
    browser = await chromium.launch({ executablePath: process.env.PHX_CHROMIUM_BINARY });
    const context = await browser.newContext({viewport:{width:360,height:800},isMobile:true,hasTouch:true,acceptDownloads:true});
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.route('https://cdn.jsdelivr.net/**', route => route.fulfill({
      contentType:'text/javascript',
      headers:{'Access-Control-Allow-Origin':'*'},
      body:`export function createClient() {
        const callbacks = [];
        let current = localStorage.fixture ? {access_token:'fixture',user:{id:'member'}} : null;
        function set(value) { current = value; for (const callback of callbacks) callback('TEST', current); }
        return { auth: {
          onAuthStateChange(callback) { callbacks.push(callback); queueMicrotask(() => callback('INITIAL_SESSION', current)); },
          async signInWithPassword() { localStorage.fixture = '1'; set({access_token:'fixture',user:{id:'member'}}); return {}; },
          async signOut() { delete localStorage.fixture; set(null); return {}; }
        }};
      }`
    }));
    await page.route('**/api/ranking?**', async route => {
      assert.equal(route.request().headers().authorization, 'Bearer fixture');
      const query = new URL(route.request().url()).searchParams;
      const board = query.get('board');
      const results = query.getAll('kingdom').map(value => ({
        kingdom:Number(value),coverage: board === 'personal_power' ? 100 : 0,
        capturedAt:1795900000,
        entries:board === 'personal_power' ? Array.from({length:100}, (_, index) => ({
          id:String(index+15), governorId:String(index+12345), rank:index+1, name:index ? 'Spieler '+index : '=CSV fixture',
          alliance:'Testallianz', score:(1000-index)*100
        })) : []
      }));
      await route.fulfill({json:{board,source:'MightPulse · Testdaten',results}});
    });
    await page.route('**/api/records?**', route => route.fulfill({json:{plan:null,archive:[{snapshot_date:'2026-10-02',tracked_players:50}]}}));
    await page.goto('http://127.0.0.1:'+server.address().port);
    await page.getByLabel('E-Mail').fill('fixture@example.test');
    await page.getByLabel('Passwort').fill('fixture');
    await page.getByRole('button',{name:'Anmelden',exact:true}).click();
    await page.locator('#run').waitFor();
    await page.reload();
    await page.locator('#run').waitFor();
    await page.locator('#kingdom').fill('1885');
    await page.locator('#opponent').fill('1924');
    await page.locator('#run').click();
    await page.getByRole('heading',{name:'Königreich #1924'}).waitFor();
    assert.equal(await page.locator('.name-button').count(),200);
    const layout = await page.locator('#tabs').evaluate(element => {
      const rectangles = [...element.children].map(el => el.getBoundingClientRect());
      return {
        noOverlap: rectangles.every((rect,i) => i === 0 || rectangles[i-1].right <= rect.left),
        scroll: element.scrollWidth > element.clientWidth,
        overflow: document.documentElement.scrollWidth > innerWidth
      };
    });
    assert.deepEqual(layout,{noOverlap:true,scroll:true,overflow:false});
    await page.locator('.name-button').first().click();
    await page.getByRole('heading',{name:'Spielerdossier'}).waitFor();
    await page.getByText('Kingshot-Spieler-ID 12345 · MightPulse-UID 15').waitFor();
    await page.getByRole('button',{name:'Schließen'}).click();
    const downloadPromise = page.waitForEvent('download');
    await page.locator('#export').click();
    const download = await downloadPromise;
    const csv = await fs.readFile(await download.path(),'utf8');
    assert.equal(csv.trim().split('\r\n').length,201);
    assert.ok(csv.includes("'=CSV fixture"));
    assert.ok(csv.includes('"MightPulse ID";"Kingshot Player ID"'));
    assert.ok(csv.includes('"15";"12345"'));
    await page.getByRole('button',{name:'Truppen-Power',exact:true}).click();
    await page.getByText('Ranking · UNKNOWN').first().waitFor();
    await page.locator('#operations summary').click();
    await page.getByText('2026-10-02 · 50 erfasste Spieler').waitFor();
    await page.locator('#opponent').fill('2100');
    assert.equal(await page.locator('#report').isVisible(),false);
    await page.locator('#logout').click();
    await page.getByRole('button',{name:'Anmelden',exact:true}).waitFor();
    assert.equal(await page.locator('#app').isVisible(),false);
    assert.deepEqual(errors,[]);
    console.log('BESTANDEN: Chromium 360 px, Login/Reload mit Fixture, 26 Reiter ohne Überlappung, Head-to-Head, 200 Zeilen, Dossier, CSV, UNKNOWN, Archiv, Gegnerwechsel und Abmeldung');
  } finally {
    await browser?.close();
    server.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
