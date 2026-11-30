const {PGlite}=require('@electric-sql/pglite');
const {readFileSync}=require('node:fs');
const assert=require('node:assert/strict');
const path=require('node:path');
const sql=name=>readFileSync(path.join(__dirname,name),'utf8');
(async()=>{
const db=new PGlite();
try {
  await db.exec(`
    create role anon; create role authenticated; create role service_role;
    create schema auth; create schema app_private;
    create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
    create table auth.users(id uuid primary key,email_confirmed_at timestamptz,deleted_at timestamptz);
    create table public.nxs_memberships(user_id uuid,active boolean,expires_at timestamptz);
    create table app_private.phx_access_invites(player_id text,closed_at timestamptz,approved_user_id uuid);
    insert into auth.users values
      ('90000000-0000-4000-8000-000000000001',now(),null),
      ('90000000-0000-4000-8000-000000000002',now(),null);
    insert into public.nxs_memberships select id,true,null from auth.users;
    insert into app_private.phx_access_invites values ('678002',now(),'90000000-0000-4000-8000-000000000002');
  `);
  const baseline=async()=> (await db.query(`select
    (select jsonb_agg(to_jsonb(a) order by id) from auth.users a) as users,
    (select jsonb_agg(to_jsonb(m) order by user_id) from public.nxs_memberships m) as memberships,
    (select jsonb_agg(to_jsonb(i)) from app_private.phx_access_invites i) as invitations,
    to_regprocedure('public.phx_war_room_current_player_id()')::text as resolver,
    to_regprocedure('public.phx_take_war_room_source_quota()')::text as quota_rpc,
    to_regclass('app_private.phx_war_room_verified_links')::text as links,
    to_regclass('app_private.phx_war_room_source_quota')::text as quota_table`)).rows;
  const original=await baseline();
  await db.exec(sql('current-player-link-regular-pilot.sql'));
  await db.exec(sql('source-quota.sql'));
  const uid='90000000-0000-4000-8000-000000000001';
  await db.query("insert into app_private.phx_war_room_verified_links values ($1,'678001',now(),'local fixture')",[uid]);
  await db.exec('set role authenticated');
  await db.query("select set_config('request.jwt.claim.sub',$1,false)",[uid]);
  for(let i=0;i<21;i++){
    const r=await db.query('select public.phx_take_war_room_source_quota() as allowed');
    assert.equal(r.rows[0].allowed,i<20);
  }
  await db.query("select set_config('request.jwt.claim.sub',$1,false)",['90000000-0000-4000-8000-000000000002']);
  assert.equal((await db.query('select public.phx_take_war_room_source_quota() as allowed')).rows[0].allowed,false);
  await db.exec('reset role');
  const retained=(await db.query('select player_id from app_private.phx_war_room_verified_links')).rows;
  assert.deepEqual(retained,[{player_id:'678001'}]);
  // Disable the additive endpoints before restoring the original fixture schema.
  await db.exec(`begin;
    revoke execute on function public.phx_take_war_room_source_quota() from authenticated;
    revoke execute on function public.phx_war_room_current_player_id() from authenticated;
    commit;`);
  assert.equal((await db.query("select has_function_privilege('authenticated','public.phx_war_room_current_player_id()','execute') as allowed")).rows[0].allowed,false);
  assert.deepEqual((await db.query('select player_id from app_private.phx_war_room_verified_links')).rows,retained);
  await db.exec(`begin;
    drop function public.phx_take_war_room_source_quota();
    drop function public.phx_war_room_current_player_id();
    drop table app_private.phx_war_room_source_quota;
    drop table app_private.phx_war_room_verified_links;
    commit;`);
  assert.deepEqual(await baseline(),original);
  console.log('BESTANDEN: Resolver und Quota zusammen, 20/21 Aufrufe, ungebundenes Konto abgelehnt, Stop ohne Zuordnungsverlust, Ausgangsschema und Bestandszeilen lokal wiederhergestellt.');
} finally {await db.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
