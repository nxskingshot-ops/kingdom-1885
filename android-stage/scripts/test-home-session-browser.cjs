'use strict';
const {chromium,expect}=require('@playwright/test');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const target=process.env.PHX_TEST_URL || 'http://127.0.0.1:8765';
const accountName='Fixture Étoile';
const longName='Aurelia Nachtwache';
const regular=process.env.PHX_TEST_BACKEND==='regular';
const cleanup=process.env.PHX_TEST_HOME_NAVIGATION==='cleanup-v1';
const homeV41=process.env.PHX_TEST_HOME_HEADER==='v41';
const homeV4=homeV41 || process.env.PHX_TEST_HOME_HEADER==='v4';
const headerV3=homeV4 || process.env.PHX_TEST_HOME_HEADER==='v3';
const evidenceDir=process.env.PHX_TEST_EVIDENCE_DIR || '/tmp/phx-home-session-evidence';
const projectRef=regular ? 'hcjrdofkdkasznywvcxo' : 'yuyvmbdybwpwpqsipfjt';
const key='phx-war-room-session-'+projectRef+'-v1';
const emailLabel=regular ? 'PHALANX email' : 'Test account email';
(async()=>{
  const outpostCapture=process.env.PHX_TEST_OUTPOST_CAPTURE;
  const outpostData=outpostCapture && await fs.readFile(outpostCapture,'utf8');
  const executablePath=process.env.PHX_CHROMIUM_EXECUTABLE;
  const browser=await chromium.launch(executablePath ? {executablePath} : {});
  try {
    for(const width of [320,393,430]) {
      const page=await browser.newPage({viewport:{width,height:852},isMobile:true,hasTouch:true});
      let logins=0,renewals=0,profiles=0;
      let profileStatus=200, refreshStatus=200, freshness='fresh';
      let player={name:accountName,kingdom:1901,alliance:'ALT',power:'12345678'};
      if (homeV4) {
        await page.route('**/rest/v1/nxs_memberships?*', route => route.fulfill({
          json: [{ role: 'member', scouting_role: 'observer', active: true, expires_at: null }]
        }));
      }
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      const account=page.locator('.phx-live-account');
      await page.route(/^https:\/\/(yuyvmbdybwpwpqsipfjt|hcjrdofkdkasznywvcxo)\.supabase\.co\/(auth\/|functions\/v1\/phx-war-room-own-profile)/,route=>{
        if (route.request().frame() !== page.mainFrame()) return route.abort();
        const path=new URL(route.request().url());
        assert.equal(path.hostname,projectRef+'.supabase.co');
        if(path.pathname==='/auth/v1/token') {
          if(path.searchParams.get('grant_type')==='refresh_token') {
            renewals++;
            if (refreshStatus !== 200) return route.fulfill({status:refreshStatus,json:{}});
          } else logins++;
          if(route.request().postDataJSON().password==='fixture-wrong') return route.fulfill({status:400,json:{error:'invalid_grant'}});
          return route.fulfill({json:{access_token:'fixture-access',refresh_token:'fixture-refresh-'+renewals,expires_at:Date.now()/1000+3600}});
        }
        if(path.pathname==='/functions/v1/phx-war-room-own-profile') {
          profiles++;
          assert.equal(route.request().headers().authorization,'Bearer fixture-access');
          return route.fulfill({status:profileStatus,json:{playerId:'123456789',freshness,capturedAt:new Date().toISOString(),checkedAt:new Date().toISOString(),player}});
        }
        if(homeV4 && path.pathname==='/auth/v1/user') return route.fulfill({json:{id:'00000000-0000-4000-8000-000000000001'}});
        if(path.pathname==='/auth/v1/logout') return route.fulfill({status:204});
        return route.fulfill({status:404});
      });
      if (outpostData) {
        await page.route('**/rest/v1/public_outposts_verified_20261002?*',route=>
          route.fulfill({contentType:'application/json',body:outpostData}));
      }
      // Keep the preserved Transfer app signed out during its navigation smoke test.
      await page.route('https://esm.sh/@supabase/supabase-js@2', route => route.fulfill({
        contentType:'text/javascript',
        body:`export const createClient = () => ({auth: {
          getUser: async () => ({data: {user: null}, error: null}),
          getSession: async () => ({data: {session: null}, error: null})
        }});`
      }));
      await page.goto(target);
      const scene=page.locator('.phx-queen-experimental');
      const name=scene.locator('#phx-r10-name');
      const kingdom=scene.locator('#phx-r11-kingdom');
      const alliance=scene.locator('#phx-r11-alliance');
      const divider=scene.locator('#phx-r11-sep');
      await expect(scene.locator('.phx-queen-scene')).toHaveAttribute('src',
        headerV3 ? 'phx-home-header-v3.png' : 'PHX_HOME_QUEEN_AN_APPROVED.png');
      if (headerV3) {
        await expect(scene).toHaveAttribute('data-phx-header','v3');
        await expect(scene.locator('.phx-home-plaque-texture')).toHaveCount(0);
        assert.deepEqual(await scene.locator('.phx-queen-scene').evaluate(img=>[img.naturalWidth,img.naturalHeight]),[1635,962]);
        const [crest,tab]=await Promise.all([
          scene.locator('#phx-r8-war-entry').boundingBox(),
          scene.locator('.phx-home-war-tab').boundingBox()
        ]);
        assert.ok(crest.width>=44 && crest.height>=44 && tab.width>=44 && tab.height>=44);
        assert.ok(crest.y+crest.height<=tab.y+1,'War Room entry targets overlap');
      } else {
        await expect(scene.locator('.phx-home-plaque-texture')).toBeVisible();
      }
      await expect(page.locator('.phx-home-unified-plaque')).toHaveCount(0);
      await expect(name).toHaveText('');
      await expect(kingdom).toBeHidden();
      await expect(alliance).toBeHidden();
      await expect(divider).toBeHidden();
      await expect(scene.locator('#phx-r10-sub')).toBeHidden();
      if (headerV3) {
        await fs.mkdir(evidenceDir,{recursive:true});
        await page.screenshot({path:evidenceDir+'/home-signed-out-'+width+'.png'});
      }
      const fitsFrame=async (frameSelector,textSelector)=>page.evaluate(([frameSelector,textSelector])=>{
        const box=document.querySelector(frameSelector).getBoundingClientRect();
        const text=document.querySelector(textSelector);
        const range=document.createRange();
        range.selectNodeContents(text);
        const rects=Array.from(range.getClientRects()).filter(rect=>rect.width>0);
        return rects.length>0 && rects.every(rect=>
          rect.left>=box.left-0.5 && rect.right<=box.right+0.5 &&
          rect.top>=box.top-0.5 && rect.bottom<=box.bottom+0.5
        );
      },[frameSelector,textSelector]);
      const nav=homeV4 ? page.locator('.phx-home-accountbar') : page.getByRole('navigation',{name:'HOME-Navigation'});
      const navBox=await nav.boundingBox();
      assert.ok(navBox.height<=100, 'Compact navigation exceeds two 44px rows');
      assert.deepEqual(await nav.locator('button[data-home-action]').evaluateAll(buttons=>buttons.map(button=>button.dataset.homeAction)),
        cleanup ? ['pylon'] : ['top','war','command','territory','reports','pylon']);
      assert.equal(await page.locator('#phx-r6-home .phx-live-account').count(),0);
      assert.equal(await page.locator('.phx-home-card').count(),homeV4 ? 8 : 4);
      if (homeV41) {
        await expect(nav.locator('img.phx-v41-pylon-icon')).toHaveJSProperty('naturalWidth',180);
        await expect(nav.locator('#phx-r11-language-select')).toHaveCount(0);
        await nav.locator('.phx-v4-settings-trigger').click();
      } else {
        const emblem=await page.locator('.phx-home-pylon-icon image').getAttribute('href');
        assert.equal(emblem,await page.locator('#phx-pylon-modal img').getAttribute('src'));
        await expect(page.locator('.phx-home-accountbar #phx-r11-language-select')).toBeVisible();
      }
      const language=page.locator('#phx-r11-language-select');
      await language.selectOption('en');
      await expect(page.locator('[data-home-card="kvk"]')).toContainText('KvK Preparation');
      await language.selectOption('fr');
      await expect(page.locator('[data-home-card="kvk"]')).toContainText('Préparation KvK');
      await language.selectOption(homeV4 ? 'en' : 'de');
      if (homeV41) await page.locator('.phx-v4-close').click();
      const openAccount = async () => {
        await page.locator(homeV4 ? '.phx-v4-settings-trigger' : '.phx-home-live-login').click();
        if (homeV4) await expect(page.getByRole('dialog',{name:'Settings'})).toBeVisible();
        else await expect(page).toHaveURL(target+'/#war-room');
      };
      const returnFromAccount = async () => {
        if (homeV4) await page.getByRole('button',{name:'Close',exact:true}).click();
        else await page.locator('#phx-r8-war-back').click();
      };
      await openAccount();
      await account.getByLabel(emailLabel).fill('fixture@example.invalid');
      await account.getByLabel('Password',{exact:true}).fill('fixture-password-not-saved');
      await account.getByRole('button',{name:'Sign in',exact:true}).click();
      await expect(page.locator('#phx-r10-name')).toHaveText('Fixture Étoile');
      assert.equal(logins,1);
      assert.equal(await account.getByLabel('Password',{exact:true}).inputValue(),'');
      const saved=await page.evaluate(k=>sessionStorage.getItem(k),key);
      assert.ok(saved && !saved.includes('fixture-password') && !saved.includes('Étoile') && !saved.includes('fixture@example'));
      const geometry=await account.evaluate(el=>({x:el.getBoundingClientRect().left,right:el.getBoundingClientRect().right,width:innerWidth,font:getComputedStyle(el.querySelector('h2')).fontSize,grid:getComputedStyle(el.querySelector('dl div')).display,overflow:[...el.querySelectorAll('input,dd,time')].some(e=>e.getBoundingClientRect().right>el.getBoundingClientRect().right)}));
      assert.ok(geometry.x>=0 && geometry.right<=width && !geometry.overflow,JSON.stringify(geometry));
      assert.equal(geometry.grid,'grid');
      if (homeV4) await returnFromAccount();
      await page.reload();
      if (homeV4) await scene.locator('#phx-r8-war-entry').click();
      await expect(page.locator('#phx-r10-name')).toHaveText('Fixture Étoile');
      assert.equal(logins,1);assert.equal(renewals,0);assert.equal(profiles,2);
      await expect(page.locator('[data-w2-name]')).toHaveText('Fixture Étoile');
      await expect(page.locator('[data-w2-player-id]')).toHaveText('123456789');
      await expect(page.locator('[data-w2-power]')).toHaveText(new Intl.NumberFormat().format(12345678));
      await expect(page.locator('[data-w2-updated]')).toHaveAttribute('datetime', /^\d{4}-/);
      await page.getByText('Profile settings',{exact:true}).click();
      await expect(page.locator('#phx-r10-settings')).toBeVisible();
      await page.getByText('Configure shortcuts',{exact:true}).click();
      await expect(page.locator('#phx-r8-war-cards select').first()).toBeVisible();
      await expect(page.locator('.phx-w2-command button').first()).toBeVisible();
      await page.locator('#phx-r8-war-back').click();
      await expect(page).toHaveURL(target+'/#phalanx-home');
      await expect(page.locator('#phx-r6-home .phx-live-account')).toHaveCount(0);
      await expect(kingdom).toHaveText('#1901');
      await expect(alliance).toHaveText('ALT');
      await expect(divider).toBeVisible();
      await expect.poll(()=>fitsFrame('#phx-r10-identity','#phx-r10-name')).toBe(true);
      await expect.poll(()=>fitsFrame('#phx-r11-affiliation','#phx-r11-affiliation')).toBe(true);
      await fs.mkdir(evidenceDir,{recursive:true});
      await page.screenshot({path:evidenceDir+'/home-original-'+width+'.png'});
      await page.locator('.phx-home-cards').screenshot({path:evidenceDir+'/home-cards-'+width+'.png'});
      await scene.locator('#phx-r8-war-entry').click();
      await expect(page).toHaveURL(target+'/#war-room');
      await page.locator('#phx-r8-war-back').click();
      await scene.locator('.phx-home-war-tab').click();
      await expect(page).toHaveURL(target+'/#war-room');
      await page.locator('#phx-r8-war-back').click();
      // Preserve every existing route while changing only HOME controls.
      if (!cleanup) {
        await nav.getByRole('button',{name:'War Room',exact:true}).click();
        await expect(page).toHaveURL(target+'/#war-room');
        await page.locator('#phx-r8-war-back').click();
        await nav.getByRole('button',{name:'Territory Control',exact:true}).click();
        await expect(page).toHaveURL(target+'/#home');
        await page.getByRole('link',{name:'Zurück zu HOME',exact:true}).click();
      }
      await page.locator('[data-home-card="territory"]').click();
      await expect(page).toHaveURL(target+'/#home');
      await page.getByRole('button',{name:'Outpost Map 2.0 öffnen',exact:true}).click();
      await expect(page).toHaveURL(target+'/#map');
      const map=page.frameLocator('#map-frame');
      await expect(map.locator('#rows > *')).toHaveCount(74,{timeout:15000});
      await map.locator('#expandMap').click();
      await expect(map.locator('#expandMap')).toHaveAttribute('aria-pressed','true');
      await map.locator('#zin').click();
      await expect(map.locator('#camera')).toHaveAttribute('transform',/scale\(1\.5\)/);
      await map.locator('#zout').click();
      await expect(map.locator('#camera')).toHaveAttribute('transform',/scale\(1\)/);
      await map.locator('#expandMap').click();
      await expect(map.locator('#expandMap')).toHaveAttribute('aria-pressed','false');
      if (outpostData) {
        const outposts=JSON.parse(outpostData);
        const quadrants={
          Nord: row=>row.coord_x<600 && row.coord_y<600,
          Ost: row=>row.coord_x>=600 && row.coord_y<600,
          Süd: row=>row.coord_x>=600 && row.coord_y>=600,
          West: row=>row.coord_x<600 && row.coord_y>=600
        };
        for (const [label, contains] of Object.entries(quadrants)) {
          await map.locator('#quad').selectOption(label);
          await expect(map.locator('#rows > *')).toHaveCount(outposts.filter(contains).length);
        }
        await map.locator('#reset').click();
        await expect(map.locator('#rows > *')).toHaveCount(74);
      }
      for (const format of ['json','csv']) {
        const [download]=await Promise.all([
          page.waitForEvent('download'),
          map.locator('#export-'+format).click()
        ]);
        const data=await fs.readFile(await download.path(),'utf8');
        assert.equal(format==='json' ? JSON.parse(data).length : data.trimEnd().split('\n').length-1,74);
      }
      await page.getByRole('button',{name:'← Outposts & Reports',exact:true}).click();
      await expect(page).toHaveURL(target+'/#home');
      await page.getByRole('button',{name:'Outpost Reports öffnen',exact:true}).click();
      await expect(page).toHaveURL(target+'/#report');
      await page.locator('#report-back').click();
      await expect(page).toHaveURL(target+'/#home');
      await page.getByRole('link',{name:'Zurück zu HOME',exact:true}).click();
      await expect(page).toHaveURL(target+'/#phalanx-home');
      if (!cleanup) {
        await nav.getByRole('button',{name:'Reports',exact:true}).click();
        await page.locator('#report-back').click();
        await expect(page).toHaveURL(target+'/#phalanx-home');
      }
      await nav.getByRole('button',{name:'PYLON IX',exact:true}).click();
      await expect(page).toHaveURL(target+'/#pylon');
      await page.getByRole('button',{name:'Transfer Scouting',exact:true}).click();
      await expect(page).toHaveURL(target+'/#transfer');
      const transfer=page.frameLocator('iframe[title="Transfer Scouting"]');
      await expect(transfer.locator('body')).toContainText(/Transfer Scouting/i);
      await page.getByRole('button',{name:'← PYLON IX',exact:true}).click();
      await expect(page).toHaveURL(target+'/#pylon');
      await page.locator('#phx-pylon-close').click();
      await expect(page).toHaveURL(target+'/#phalanx-home');
      await page.locator('button[data-home-card="transfer"]').click();
      await expect(page).toHaveURL(target+'/#transfer');
      await page.getByRole('button',{name:'← PYLON IX',exact:true}).click();
      await expect(page).toHaveURL(target+'/#pylon');
      await page.locator('#phx-pylon-close').click();
      await expect(page).toHaveURL(target+'/#phalanx-home');
      if (!cleanup) {
        await nav.getByRole('button',{name:'Home',exact:true}).click();
        await nav.getByRole('button',{name:'Command Center',exact:true}).click();
      }
      await expect(page.locator('#phx-home-command-heading')).toBeVisible();
      await page.evaluate(k=>{const s=JSON.parse(sessionStorage.getItem(k));s.expires_at=1;sessionStorage.setItem(k,JSON.stringify(s));},key);
      await page.reload();await expect(page.locator('#phx-r10-name')).toHaveText('Fixture Étoile');
      assert.equal(renewals,1);assert.equal(logins,1);
      await openAccount();
      player={...player,name:longName,kingdom:2468,alliance:'LONG-TAG'};
      await account.getByRole('button',{name:'Refresh profile',exact:true}).click();
      await expect(account.getByRole('status')).toHaveText('Verified profile · MightPulse');
      await returnFromAccount();
      await expect(name).toHaveText(longName);
      await expect(kingdom).toHaveText('#2468');
      await expect(alliance).toHaveText('LONG-TAG');
      await expect.poll(()=>fitsFrame('#phx-r10-identity','#phx-r10-name')).toBe(true);
      await expect.poll(()=>fitsFrame('#phx-r11-affiliation','#phx-r11-affiliation')).toBe(true);
      await page.screenshot({path:evidenceDir+'/home-long-'+width+'.png'});
      await openAccount();
      player={...player,alliance:null};
      await account.getByRole('button',{name:'Refresh profile',exact:true}).click();
      await expect(account.getByRole('status')).toHaveText('Verified profile · MightPulse');
      await expect(kingdom).toHaveText('#2468');
      await expect(alliance).toHaveText('');
      await expect(divider).toBeHidden();
      await page.screenshot({path:evidenceDir+'/home-profile-'+width+'.png'});
      freshness='unknown_or_stale';
      await account.getByRole('button',{name:'Refresh profile',exact:true}).click();
      await expect(page.locator(homeV4 ? '.phx-v4-live' : '.phx-home-data-status')).toHaveText('Current data unavailable');
      await expect(name).toHaveText('');
      profileStatus=403;
      await account.getByRole('button',{name:'Refresh profile',exact:true}).click();
      await expect(account.getByRole('status')).toHaveText('This account has no verified player access.');
      await expect(name).toHaveText('');
      profileStatus=200;
      freshness='fresh';
      await account.getByRole('button',{name:'Sign out',exact:true}).click();
      await expect(page.locator('#phx-r10-name')).toHaveText('');
      assert.equal(await page.evaluate(k=>sessionStorage.getItem(k),key),null);
      await page.reload();await expect(page.locator('#phx-r10-name')).toHaveText('');
      if (!homeV4) await page.locator('#phx-r8-war-back').click();
      await openAccount();
      await account.getByLabel(emailLabel).fill('fixture@example.invalid');
      await account.getByLabel('Password',{exact:true}).fill('fixture-wrong');
      await account.getByRole('button',{name:'Sign in',exact:true}).click();
      await expect(account.getByRole('status')).toHaveText(regular ? 'Could not sign in with those credentials.' : 'Could not sign in with that test account.');
      assert.equal(await page.evaluate(k=>sessionStorage.getItem(k),key),null);
      await account.getByLabel('Password',{exact:true}).fill('fixture-password-not-saved');
      await account.getByRole('button',{name:'Sign in',exact:true}).click();
      await expect(name).toHaveText(longName);
      refreshStatus=400;
      await page.evaluate(k=>{const s=JSON.parse(sessionStorage.getItem(k));s.expires_at=1;sessionStorage.setItem(k,JSON.stringify(s));},key);
      await page.reload();
      await expect(page.locator('[data-live-status]')).toHaveText('Session expired. Sign in again.');
      await expect(name).toHaveText('');
      assert.equal(await page.evaluate(k=>sessionStorage.getItem(k),key),null);
      assert.deepEqual(errors,[]);
      console.log('BESTANDEN: '+width+'px · original plaques, long profile and missing alliance, all six routes/back, 74 Outposts and JSON/CSV, session lifecycle (simulated HTTP)');
      await page.close();
    }
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1});
