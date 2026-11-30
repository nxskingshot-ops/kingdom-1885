'use strict';
const assert = require('node:assert/strict');
const { readFile } = require('node:fs/promises');
const path = require('node:path');
const { test } = require('node:test');
const { PGlite } = require('@electric-sql/pglite');

test('existing accounts and approved invitations resolve fail-closed in disposable PostgreSQL', async () => {
  const pg = new PGlite();
  try {
    await pg.exec(`
      create role anon; create role authenticated; create role service_role;
      create schema auth; create schema app_private;
      create function auth.uid() returns uuid language sql stable as
      $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
      create table auth.users(id uuid primary key, email_confirmed_at timestamptz, deleted_at timestamptz, email text, raw_user_meta_data jsonb);
      create table public.nxs_memberships(user_id uuid, role text, active boolean, expires_at timestamptz);
      create table app_private.phx_access_invites(email text, player_id text, role text,
          closed_at timestamptz, approved_user_id uuid);
    `);
    const migration = await readFile(path.join(__dirname, 'current-player-link-existing-accounts.sql'), 'utf8');
    await pg.exec(migration);
    const regression = await readFile(path.join(__dirname, 'current-player-link.test.sql'), 'utf8');
    await pg.exec('begin;\n' + regression.split('rollback;')[0] + '\nrollback;');
    const userId = number => '27900000-0000-4000-8000-00000000000' + number;
    for (const number of [1, 2, 3, 4, 5]) {
      await pg.query('insert into auth.users (id, email_confirmed_at, deleted_at) values ($1, now(), null)', [userId(number)]);
      await pg.query("insert into public.nxs_memberships values ($1, 'member', $2, null)", [userId(number), number !== 3]);
    }
    await pg.query(`
      insert into app_private.phx_war_room_verified_links values
      ($1,'100001',now(),'qa-1'),($2,'100002',now(),'qa-2'),($3,'100003',now(),'qa-3'),
      ($4,'100004',now(),'qa-4');
    `, [1, 2, 3, 4].map(userId));
    await pg.query(`
      insert into app_private.phx_access_invites values
      ('qa2@example.invalid','100009','member',now(),$1),
      ('qa5@example.invalid','100004','member',now(),$2),
      ('qa1@example.invalid','100001','member',now(),$3);
    `, [2, 5, 1].map(userId));
    const result = await pg.query(`
      select has_table_privilege('authenticated','app_private.phx_war_room_verified_links','INSERT') as can_write,
             has_table_privilege('service_role','app_private.phx_war_room_verified_links','SELECT') as service_read
    `);
    assert.deepEqual(result.rows, [{can_write:false, service_read:false}]);
    await pg.exec('set role authenticated');
    for (const [number, expected] of [[1,'100001'],[2,null],[3,null],[4,null],[5,null]]) {
      await pg.query("select set_config('request.jwt.claim.sub', $1, false)", [userId(number)]);
      const resolved = await pg.query('select public.phx_war_room_current_player_id() as player_id');
      assert.equal(resolved.rows[0].player_id, expected);
    }
  } finally {
    await pg.close();
  }
});
