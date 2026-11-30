-- Regular Auth pilot. Only explicitly verified links may resolve an account.
-- Existing invitations still participate in conflict detection.
begin;

create table app_private.phx_war_room_verified_links (
    user_id uuid primary key references auth.users(id) on delete cascade,
    player_id text not null unique check (player_id ~ '^[1-9][0-9]{0,15}$'),
    verified_at timestamptz not null,
    evidence_reference text not null check (length(btrim(evidence_reference)) > 0)
);
revoke all on app_private.phx_war_room_verified_links from public, anon, authenticated, service_role;
alter table app_private.phx_war_room_verified_links enable row level security;

create function public.phx_war_room_current_player_id()
returns text
language sql
stable
security definer
set search_path = ''
as $$
    with verified_links as (
        select approved_user_id as user_id, player_id
        from app_private.phx_access_invites
        where approved_user_id is not null and closed_at is not null
        union
        select user_id, player_id from app_private.phx_war_room_verified_links
    ),
    own_link as (
        select min(link.player_id) as player_id
        from verified_links as link
        join auth.users as account on account.id = link.user_id
        where account.id = (select auth.uid())
          and account.email_confirmed_at is not null
          and account.deleted_at is null
          and exists (
            select 1 from app_private.phx_war_room_verified_links as pilot
            where pilot.user_id = account.id
          )
          and exists (
            select 1 from public.nxs_memberships as membership
            where membership.user_id = account.id
              and membership.active is true
              and (membership.expires_at is null or membership.expires_at > statement_timestamp())
          )
        having count(*) = 1
    )
    select own_link.player_id
    from own_link
    where own_link.player_id ~ '^[1-9][0-9]{0,15}$'
      and not exists (
        select 1 from verified_links as other
        where other.player_id = own_link.player_id and other.user_id <> (select auth.uid())
      );
$$;
revoke all on function public.phx_war_room_current_player_id() from public, anon, service_role;
grant execute on function public.phx_war_room_current_player_id() to authenticated;

commit;
