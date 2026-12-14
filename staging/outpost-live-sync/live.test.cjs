const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const { createHash } = require('node:crypto');
const dir = __dirname + '/';
const seed = require('./snapshot-20261214-092916Z.json');
const overlay = require('./map-overlay-20261214.json');
const backup = require('./backup-verified-outposts-before-integration-20261214.json');
const freeze = require('../../docs/project-control/freezes/PHX-OUTPOST-COORDINATE-FREEZE-V1-20261214.json');
const nextTime = Date.parse(seed.checked_at) + 60_000;
const ready = import('./live.mjs').then(({ createModel }) => createModel(freeze, overlay, seed));

function source() {
  return {
    ok: true, kid: 1885, fresh: true, cached_at: nextTime / 1000,
    outposts: seed.rows.map(row => ({ ...structuredClone(row), outpost_id: row.id,
      owner: row.owner === null ? null : { abbr: row.owner } }))
  };
}

test('published read retains 74 identities, precise tags and distinct ownership fields', async () => {
  const view = (await ready).read(seed, Date.parse(seed.checked_at), null);
  assert.equal(view.rows.length, 74);
  const coords = view.rows.map(row => [row.coord_x, row.coord_y, row.level])
    .sort((a, b) => a[0] - b[0] || a[1] - b[1]).join(';');
  assert.equal(createHash('md5').update(coords).digest('hex'), freeze.coordinate_level_md5);
  for (const tag of ['MYM', 'MyM']) assert(view.rows.some(row => row.observed_owner === tag));
  for (const row of view.rows) {
    const historical = backup.rows.find(item => item.id === row.id);
    assert.equal(row.historical_alliance, historical.alliance);
    assert.equal(row.official_assignment, null);
    assert.equal(row.structure_type, historical.structure_type);
    if (row.structure_type === 'Armory') {
      assert.equal(row.observed_bonus, row.level === 2 ? "+5% Squads' Defense" : "+8% Squads' Defense");
    }
  }
});

for (const [label, change] of Object.entries({
  'wrong kingdom': p => { p.kid = 1924; },
  'missing rows': p => p.outposts.pop(),
  'duplicate IDs': p => { p.outposts[0] = p.outposts[1]; },
  'changed coordinates': p => { p.outposts[0].x++; },
  'changed level': p => { p.outposts[0].level--; },
  'changed building type': p => { p.outposts[0].name = 'Lv. 4 Arsenal'; },
  'incorrect Armory bonus': p => { p.outposts[0].buff.pct = 20; p.outposts[0].buff.value = 2000; },
  'malformed row': p => { p.outposts[0] = null; },
  'provider stale flag': p => { p.fresh = false; },
  'same timestamp with changed owner': p => { p.cached_at = seed.cached_at; p.outposts[0].owner = { abbr: 'Changed' }; },
  'older observation': p => { p.outposts[0].updated_at--; }
})) {
  test('rejects ' + label, async () => {
    const payload = source();
    change(payload);
    assert.equal((await ready).accept(payload, seed, nextTime).ok, false);
  });
}

test('only a fully validated repeat can advance sync success without a new snapshot', async () => {
  const model = await ready;
  const repeated = source();
  repeated.cached_at = seed.cached_at;
  assert.equal(model.accept(repeated, seed, nextTime).reason, 'validated_unchanged');
  repeated.outposts[0].x++;
  assert.equal(model.accept(repeated, seed, nextTime).reason, 'identity_or_geometry');
  assert.equal(model.accept(source(), seed, nextTime).events.length, 0);
});

test('records owner changes, unknown ownership, bonus changes and stale status', async () => {
  const model = await ready;
  const payload = source();
  payload.outposts[0].owner = null;
  const row = payload.outposts.find(item => item.name.includes('Arsenal'));
  row.buff.pct += 1;
  row.buff.value += 100;
  const result = model.accept(payload, seed, nextTime);
  assert(result.ok, result.reason);
  assert.deepEqual(result.events.map(event => event.kind).sort(), ['bonus_changed', 'owner_observation_changed']);
  const view = model.read(result.payload, nextTime, { result: 'upstream_http_503', attempted_at: new Date(nextTime + 1).toISOString() });
  assert.equal(view.stale, true);
  assert.equal(view.rows.find(item => item.mightpulse_id === payload.outposts[0].outpost_id).owner_status, 'unknown');
  assert.equal(model.read(result.payload, nextTime + 4 * 3_600_000, null).stale, true);
});

test('isolated PostgreSQL restores the historical export and tests transactional writes and roles', async () => {
  const { PGlite } = require('@electric-sql/pglite');
  const db = new PGlite();
  try {
    await db.exec(`
      create role anon; create role authenticated; create role service_role bypassrls;
      create table public.public_outposts_verified_20261002 (
        id bigint primary key, source_key text, alliance text, structure_type text,
        level smallint, coord_x integer, coord_y integer, published boolean, updated_at timestamptz,
        verified boolean, verified_at timestamptz, bonus text
      );
      create table public.phx_outpost_live_snapshots (
        snapshot_id text primary key, kingdom integer not null, checked_at timestamptz not null, payload jsonb not null
      );
      alter table public.phx_outpost_live_snapshots enable row level security;
      grant select, insert on public.phx_outpost_live_snapshots to service_role;
    `);
    await db.query('insert into public_outposts_verified_20261002 select * from jsonb_populate_recordset(null::public_outposts_verified_20261002, $1)', [JSON.stringify(backup.rows)]);
    const restored = await db.query('select jsonb_agg(to_jsonb(t) order by id) rows, md5(jsonb_agg(to_jsonb(t) order by id)::text) md5 from public_outposts_verified_20261002 t');
    assert.equal(restored.rows[0].md5, backup.database_md5);
    assert.deepEqual(restored.rows[0].rows, backup.rows);
    await db.query('insert into phx_outpost_live_snapshots values ($1,1885,$2,$3)', [seed.version, seed.checked_at, seed]);
    await db.exec(fs.readFileSync(dir + 'storage-stage.sql', 'utf8'));
    const originalRead = (await db.query("select pg_get_functiondef('public.phx_outpost_stage_read()'::regprocedure) as definition")).rows[0].definition;
    await db.exec(fs.readFileSync(dir + 'status-v31-stage.sql', 'utf8'));
    for (const role of ['anon', 'authenticated']) {
      await db.exec('set role ' + role);
      await assert.rejects(db.query('select * from phx_outpost_live_snapshots'), /permission denied/);
      await assert.rejects(db.query('select phx_outpost_stage_read()'), /permission denied/);
      await assert.rejects(db.query("select phx_outpost_stage_record(null,'ok',null,'[]')"), /permission denied/);
      await db.exec('reset role');
    }
    await db.exec('set role service_role');
    const record = (expected, code, payload, changes) => db.query(
      'select phx_outpost_stage_record($1,$2,$3,$4) result',
      [expected, code, payload, JSON.stringify(changes)]
    ).then(res => res.rows[0].result);
    const read = () => db.query('select phx_outpost_stage_read() state').then(res => res.rows[0].state);
    assert.equal(await record(seed.version, 'invalid_source', null, []), 'invalid_source');
    assert.deepEqual((await read()).snapshot, seed);
    const incoming = source();
    incoming.outposts[0].owner = { abbr: 'MyM' };
    const next = (await ready).accept(incoming, seed, nextTime);
    assert.equal(await record(seed.version, 'ok', next.payload, next.events), 'ok');
    assert.equal(await record(seed.version, 'ok', next.payload, next.events), 'superseded');
    assert.deepEqual((await read()).snapshot, next.payload);
    assert.deepEqual((await db.query("select changes from phx_outpost_stage_attempts where result = 'ok'")).rows[0].changes, next.events);
    const success = (await read()).last_success_at;
    assert.ok(success);
    assert.equal(await record(next.payload.version, 'not_newer', null, []), 'not_newer');
    assert.equal((await read()).last_success_at, success);
    assert.equal(await record(next.payload.version, 'validated_unchanged', null, []), 'validated_unchanged');
    const repeated = await read();
    assert.equal(repeated.last_success_at, repeated.attempt.attempted_at);
    assert.deepEqual(repeated.snapshot, next.payload);
    assert.equal(await record(next.payload.version, 'upstream_http_503', null, []), 'upstream_http_503');
    assert.equal((await read()).last_success_at, repeated.last_success_at);
    await db.exec('reset role');
    await db.exec(originalRead);
    assert.equal(Object.hasOwn((await read()), 'last_success_at'), false);
    assert.deepEqual((await read()).snapshot, next.payload);
    assert.deepEqual((await db.query('select jsonb_agg(to_jsonb(t) order by id) rows from public_outposts_verified_20261002 t')).rows[0].rows, backup.rows);
  } finally { await db.close(); }
});
