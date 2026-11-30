import assert from 'node:assert/strict';
import test from 'node:test';
import { createWarRoomProfileHandler } from './handler.mjs';

const projectUrl = 'https://fixture.supabase.co';
const androidOrigin = 'https://localhost';
const homePreviewOrigin = 'https://home-plaque-visual-20261117.nexus-phalanx-kvk-test.pages.dev';
const v3Origin = 'https://phx-home-header-v3-20261130.nexus-phalanx-kvk-test.pages.dev';
const token = 'Bearer fixture-token';
const playerId = '123456789';
const capturedAt = '2026-11-16T06:00:00.000Z';
const rawPlayer = {
  nick_name: 'Fixture', alliance: { abbr: 'FIX' }, kid: 1885, power: '155000000000000005',
  uid: '987654', governor_id: playerId
};
const sourceResponse = (overrides = {}) => Response.json({
  ok: true, governor_id: playerId, uid: rawPlayer.uid, player: rawPlayer,
  fresh: true, cached_at: capturedAt, ...overrides
});

test('configured HOME and Android preflights allow exactly their own origin without source calls', async () => {
  for (const origin of [androidOrigin, homePreviewOrigin]) {
    const { handle, calls } = setup({ webOrigin: homePreviewOrigin });
    const response = await handle(new Request(projectUrl + '/profile', {
      method: 'OPTIONS',
      headers: { Origin: origin, 'Access-Control-Request-Method': 'GET',
        'Access-Control-Request-Headers': 'authorization,apikey,content-type,x-client-info' }
    }));
    assert.equal(response.status, 204);
    assert.equal(response.headers.get('access-control-allow-origin'), origin);
    assert.equal(response.headers.get('vary'), 'Origin');
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.equal(response.headers.get('access-control-allow-methods'), 'GET, OPTIONS');
    assert.equal(calls.length, 0);
  }
});

test('the regular V3 grant adds one exact origin and never grants anonymous data access', async () => {
  const pilot = 'https://faqu-auth-pilot-20261130.nexus-phalanx-kvk-test.pages.dev';
  const { handle, calls } = setup({ android: null, webOrigin: pilot, additionalHomePreviewOrigin: v3Origin });
  for (const origin of [pilot, v3Origin]) {
    const headers = { Origin: origin };
    const preflight = await handle(new Request(projectUrl + '/profile', { method: 'OPTIONS', headers }));
    assert.equal(preflight.status, 204);
    assert.equal(preflight.headers.get('access-control-allow-origin'), origin);
    assert.equal((await handle(new Request(projectUrl + '/profile', { headers }))).status, 401);
  }
  for (const origin of [androidOrigin, homePreviewOrigin, v3Origin + '.example', v3Origin + ':444']) {
    const preflight = await handle(new Request(projectUrl + '/profile', { method: 'OPTIONS', headers: { Origin: origin } }));
    assert.equal(preflight.status, 403);
    assert.equal(preflight.headers.get('access-control-allow-origin'), null);
  }
  assert.equal(calls.length, 0);
});

test('HOME is denied by default and lookalike origins remain forbidden after configuration', async () => {
  const baseline = setup();
  assert.equal((await baseline.handle(new Request(projectUrl + '/profile', {
    method: 'OPTIONS', headers: { Origin: homePreviewOrigin }
  }))).status, 403);
  const { handle, calls } = setup({ webOrigin: homePreviewOrigin });
  for (const origin of [
    'https://foreign.example', 'null', 'http://localhost', 'https://localhost:444',
    homePreviewOrigin.replace('https:', 'http:'), homePreviewOrigin + ':444',
    homePreviewOrigin + '.evil.example', homePreviewOrigin + '/',
    homePreviewOrigin.replace('home-plaque-visual-20261117', 'other-preview'),
    'https://nexus-phalanx-kvk-test.pages.dev'
  ]) {
    for (const method of ['OPTIONS', 'GET']) {
      const response = await handle(new Request(projectUrl + '/profile', {
        method, headers: { Origin: origin, Authorization: token }
      }));
      assert.equal(response.status, 403, method + ' ' + origin);
      assert.equal(response.headers.get('access-control-allow-origin'), null);
    }
  }
  assert.equal(calls.length, 0);
});

test('HOME CORS permission never grants authentication, identity override, or write access', async () => {
  const { handle, calls } = setup({ webOrigin: homePreviewOrigin });
  for (const authorization of [null, '', 'Basic fixture', 'Bearer']) {
    const headers = { Origin: homePreviewOrigin };
    if (authorization !== null) headers.Authorization = authorization;
    const response = await handle(new Request(projectUrl + '/profile', { headers }));
    assert.equal(response.status, 401);
    assert.equal(response.headers.get('access-control-allow-origin'), homePreviewOrigin);
  }
  assert.equal((await handle(new Request(projectUrl + '/profile?playerId=678901234', {
    headers: { Origin: homePreviewOrigin, Authorization: token }
  }))).status, 400);
  assert.equal((await handle(new Request(projectUrl + '/profile', {
    method: 'POST', headers: { Origin: homePreviewOrigin, Authorization: token }
  }))).status, 405);
  assert.equal(calls.length, 0);
});

test('HOME retains server-side session/link checks and stops before quota and source', async () => {
  for (const [link, status] of [
    [new Response(null, { status: 401 }), 401],
    [new Response(null, { status: 403 }), 401],
    [Response.json(null), 403]
  ]) {
    const { handle, calls } = setup({ webOrigin: homePreviewOrigin, link });
    const response = await handle(new Request(projectUrl + '/profile', {
      headers: { Origin: homePreviewOrigin, Authorization: token }
    }));
    assert.equal(response.status, status);
    assert.equal(response.headers.get('access-control-allow-origin'), homePreviewOrigin);
    assert.equal(calls.length, 1);
  }
});

test('HOME preserves approved identity, quota, source matching and freshness checks', async () => {
  for (const [overrides, status, count, expectedPlayer] of [
    [{}, 200, 3, player],
    [{quota: Response.json(false)}, 429, 2, undefined],
    [{source: sourceResponse({governor_id: '987654321'})}, 502, 3, undefined],
    [{source: sourceResponse({fresh: false})}, 200, 3, null]
  ]) {
    const { handle, calls } = setup({ webOrigin: homePreviewOrigin, ...overrides });
    const response = await handle(new Request(projectUrl + '/profile', {
      headers: { Origin: homePreviewOrigin, Authorization: token }
    }));
    assert.equal(response.status, status);
    assert.equal(response.headers.get('access-control-allow-origin'), homePreviewOrigin);
    assert.equal(calls.length, count);
    const body = await response.json();
    assert.deepEqual(body.player, expectedPlayer);
    if (count === 3) {
      assert.equal(calls[2][0].pathname, '/v1/players/' + playerId);
      assert.deepEqual(calls[2][1].headers, { 'X-Api-Key': 'fixture-mp-key' });
    }
    assert.ok(!JSON.stringify(body).includes('fixture-mp-key'));
  }
});
const player = { name: 'Fixture', alliance: 'FIX', kingdom: 1885, power: '155000000000000005' };

function setup({
  link = Response.json(playerId), source, quota = Response.json(true), mightPulseKey = "fixture-mp-key",
  webOrigin, additionalHomePreviewOrigin, android = androidOrigin
} = {}) {
  source ??= sourceResponse();
  const calls = [];
  const handle = createWarRoomProfileHandler({
    projectUrl, androidOrigin: android, homePreviewOrigin: webOrigin, additionalHomePreviewOrigin,
    mightPulseKey, publishableKey: 'fixture-key',
    request(url, options) {
      calls.push([url, options]);
      return Promise.resolve([link, quota, source][calls.length - 1]);
    }
  });
  const get = (query = '') => handle(new Request(projectUrl + '/profile' + query, {
    headers: { Origin: androidOrigin, Authorization: token }
  }));
  return { calls, get, handle };
}

test('forward only the ID from the authenticated server link and return a minimal fresh profile', async () => {
  const { get, calls } = setup();
  const response = await get();
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.deepEqual(body, { playerId, player, freshness: 'fresh', capturedAt, checkedAt: body.checkedAt });
  assert.ok(Date.parse(body.checkedAt) >= Date.parse(capturedAt));
  assert.equal(calls[0][0].pathname, '/rest/v1/rpc/phx_war_room_current_player_id');
  assert.equal(calls[0][1].body, '{}');
  assert.equal(calls[1][0].pathname, '/rest/v1/rpc/phx_take_war_room_source_quota');
  assert.equal(calls[2][0].href, 'https://api.mightpulse.com/v1/players/' + playerId + '?include=base&wait=20');
  assert.ok(calls.slice(0, 2).every(([, options]) => options.headers.Authorization === token));
  assert.deepEqual(calls[2][1].headers, { 'X-Api-Key': 'fixture-mp-key' });
  assert.equal(response.headers.get('cache-control'), 'no-store');
});

test('allow Android preflight without fetching data and deny other origins', async () => {
  const { handle, calls } = setup();
  const preflight = await handle(new Request(projectUrl + '/profile', { method: 'OPTIONS', headers: { Origin: androidOrigin } }));
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get('access-control-allow-origin'), androidOrigin);
  const forbidden = await handle(new Request(projectUrl + '/profile', { headers: { Origin: 'https://foreign.example', Authorization: token } }));
  assert.equal(forbidden.status, 403);
  assert.equal(forbidden.headers.get('access-control-allow-origin'), null);
  assert.equal(calls.length, 0);
});

test('reject a client-supplied player ID and all unauthenticated requests', async () => {
  const { handle, get, calls } = setup();
  assert.equal((await get('?governorId=678901234')).status, 400);
  assert.equal((await handle(new Request(projectUrl + '/profile'))).status, 401);
  assert.equal(calls.length, 0);
});

test('expired or unlinked sessions stop before the lookup', async () => {
  for (const [link, expected] of [[new Response(null, { status: 401 }), 401], [Response.json(null), 403]]) {
    const { get, calls } = setup({ link });
    assert.equal((await get()).status, expected);
    assert.equal(calls.length, 1);
  }
});

test('refuse a mismatched source identity', async () => {
  const { get } = setup({ source: sourceResponse({ governor_id: '987654321' }) });
  assert.equal((await get()).status, 502);
});

test('show no current values when the source is stale or freshness cannot be verified', async () => {
  for (const source of [
    { fresh: false, cached_at: capturedAt },
    { fresh: true, cached_at: '2099-11-16T06:10:00Z' },
    { fresh: true, cached_at: 'unknown' }
  ]) {
    const { get } = setup({ source: sourceResponse(source) });
    const profile = await (await get()).json();
    assert.equal(profile.freshness, 'unknown_or_stale');
    assert.equal(profile.player, null);
  }
});

test('accept source epoch timestamps and avoid rounding unsafe power values', async () => {
  const { get } = setup({ source: sourceResponse({
    cached_at: Date.parse(capturedAt) / 1000,
    player: { ...rawPlayer, power: Number.MAX_SAFE_INTEGER + 1 }
  }) });
  const profile = await (await get()).json();
  assert.equal(profile.freshness, 'fresh');
  assert.equal(profile.capturedAt, capturedAt);
  assert.equal(profile.player.power, null);
});

test('missing source key and denied quota never reach MightPulse', async () => {
  const missing = setup({ mightPulseKey: null });
  assert.equal((await (await missing.get()).json()).error, 'profile_source_not_configured');
  assert.equal(missing.calls.length, 1);
  const limited = setup({ quota: Response.json(false) });
  assert.equal((await limited.get()).status, 429);
  assert.equal(limited.calls.length, 2);
});

test('pending source contains no profile values', async () => {
  const { get } = setup({ source: Response.json({ pending: true }, { status: 202 }) });
  const body = await (await get()).json();
  assert.equal(body.freshness, 'pending');
  assert.equal(body.player, null);
});
