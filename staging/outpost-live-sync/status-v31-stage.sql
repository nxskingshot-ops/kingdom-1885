-- V3.1 candidate only. Do not execute against production without approval.
-- Read-only extension to the existing RPC; preserves its signature and ACL.
begin;
create or replace function public.phx_outpost_stage_read()
returns jsonb language sql stable security invoker set search_path = ''
as $$
  select jsonb_build_object(
    'snapshot', (select payload from public.phx_outpost_live_snapshots
      where kingdom = 1885 order by checked_at desc, snapshot_id desc limit 1),
    'attempt', (select jsonb_build_object('result', a.result, 'attempted_at', a.attempted_at)
      from public.phx_outpost_stage_attempts a order by attempt_id desc limit 1),
    'last_success_at', (select a.attempted_at
      from public.phx_outpost_stage_attempts a where a.result in ('ok','validated_unchanged')
      order by a.attempt_id desc limit 1)
  );
$$;
revoke all on function public.phx_outpost_stage_read() from public, anon, authenticated;
grant execute on function public.phx_outpost_stage_read() to service_role;
commit;
