-- Additive stage state. Never update historical records or replace a stored snapshot.
create table public.phx_outpost_stage_attempts (
  attempt_id bigint generated always as identity primary key,
  attempted_at timestamptz not null default clock_timestamp(),
  result text not null check (result ~ '^[a-z0-9_]{1,40}$'),
  snapshot_id text references public.phx_outpost_live_snapshots(snapshot_id),
  changes jsonb not null default '[]'::jsonb check (jsonb_typeof(changes) = 'array')
);
alter table public.phx_outpost_stage_attempts enable row level security;
revoke all on public.phx_outpost_stage_attempts from public, anon, authenticated;
grant select, insert on public.phx_outpost_stage_attempts to service_role;
grant usage on sequence public.phx_outpost_stage_attempts_attempt_id_seq to service_role;

create function public.phx_outpost_stage_read()
returns jsonb language sql stable security invoker set search_path = ''
as $$
  select jsonb_build_object(
    'snapshot', (select payload from public.phx_outpost_live_snapshots
      where kingdom = 1885 order by checked_at desc, snapshot_id desc limit 1),
    'attempt', (select jsonb_build_object('result', a.result, 'attempted_at', a.attempted_at)
      from public.phx_outpost_stage_attempts a order by attempt_id desc limit 1)
  );
$$;

create function public.phx_outpost_stage_record(
  expected_id text, result_code text, next_snapshot jsonb, next_changes jsonb
) returns text language plpgsql security invoker set search_path = ''
as $$
declare
  current_id text;
  prior_checked_at timestamptz;
  next_id text;
begin
  perform pg_advisory_xact_lock(1885, 20261214);
  select snapshot_id, checked_at into current_id, prior_checked_at
    from public.phx_outpost_live_snapshots where kingdom = 1885
    order by checked_at desc, snapshot_id desc limit 1;
  if expected_id is distinct from current_id then
    return 'superseded';
  end if;
  if result_code = 'ok' then
    next_id := next_snapshot->>'version';
    if current_id is null or next_id is null
       or (next_snapshot->>'kingdom')::integer is distinct from 1885
       or jsonb_array_length(next_snapshot->'rows') is distinct from 74
       or coalesce((next_snapshot->>'checked_at')::timestamptz <= prior_checked_at, true) then
      raise exception 'invalid snapshot';
    end if;
    insert into public.phx_outpost_live_snapshots(snapshot_id, kingdom, checked_at, payload)
      values(next_id, 1885, (next_snapshot->>'checked_at')::timestamptz, next_snapshot)
      on conflict (snapshot_id) do nothing;
    if not found then return 'superseded'; end if;
  elsif next_snapshot is not null or next_changes <> '[]'::jsonb then
    raise exception 'failed attempts cannot change snapshots';
  end if;
  insert into public.phx_outpost_stage_attempts(result, snapshot_id, changes)
    values (result_code, coalesce(next_id, current_id), next_changes);
  return result_code;
end;
$$;
revoke all on function public.phx_outpost_stage_read() from public, anon, authenticated;
revoke all on function public.phx_outpost_stage_record(text,text,jsonb,jsonb) from public, anon, authenticated;
grant execute on function public.phx_outpost_stage_read() to service_role;
grant execute on function public.phx_outpost_stage_record(text,text,jsonb,jsonb) to service_role;
