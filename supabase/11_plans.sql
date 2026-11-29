-- Slovenski 2000-čaki · group plans v2 (web-v1.06): edit a plan, "maybe" next to "I'm going", edited time.
-- Run after 05_social.sql (SQL Editor → New query → paste → Run). Safe to run again. The page works without it (no editing, no maybe).

alter table public.group_plans add column if not exists edited_at timestamptz;
alter table public.plan_going add column if not exists maybe boolean not null default false;

-- edit: the author or the group's owner; keep_line = keep the stored route (only title / date / note / peaks change)
create or replace function public.plan_update(pid uuid, title text, plan_on date, note text, peak_ids text[], line text, km real, keep_line boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare m uuid := public.me();
begin
  update public.group_plans pl set title = left(trim(plan_update.title), 120), plan_on = plan_update.plan_on,
         note = nullif(left(trim(plan_update.note), 1000), ''), peak_ids = coalesce(plan_update.peak_ids, '{}'),
         line = case when keep_line then pl.line else plan_update.line end, km = case when keep_line then pl.km else plan_update.km end,
         edited_at = now()
   where pl.id = pid and (pl.created_by = m or exists
         (select 1 from public.group_members x where x.group_id = pl.group_id and x.user_id = m and x.role = 'owner'));
  if not found then raise exception 'only the author or the owner' using errcode = '42501'; end if;
end $$;

-- answer: 'yes' (going), 'maybe', 'no'
create or replace function public.plan_answer(pid uuid, state text) returns void language plpgsql security definer set search_path = '' as $$
declare m uuid := public.me();
begin
  if not exists (select 1 from public.group_plans pl where pl.id = pid and public.is_member(pl.group_id, m)) then raise exception 'not a member' using errcode = '42501'; end if;
  if state in ('yes', 'maybe') then
    insert into public.plan_going (plan_id, user_id, maybe) values (pid, m, state = 'maybe') on conflict (plan_id, user_id) do update set maybe = excluded.maybe;
  else delete from public.plan_going where plan_id = pid and user_id = m; end if;
end $$;

-- the group view: as in 05_social.sql, plans with "going" (sure) and "maybe" separately + edited_at
create or replace function public.group_detail(gid uuid) returns json language plpgsql stable security definer set search_path = '' as $$
declare m uuid := public.me();
begin
  if not public.is_member(gid, m) then return null; end if;
  return (select json_build_object('id', g.id, 'name', g.name, 'created_at', g.created_at,
    'role', (select role from public.group_members where group_id = gid and user_id = m),
    'members', (select json_agg(json_build_object('username', p.username, 'display_name', p.display_name, 'role', x.role, 'joined_at', x.joined_at,
                  'friend', public.is_friend(m, x.user_id), 'counts', public.user_counts(x.user_id)) order by x.joined_at)
                from public.group_members x join public.profiles p on p.id = x.user_id where x.group_id = gid),
    'invited', (select coalesce(json_agg(p.username order by p.username), '[]'::json)
                from public.group_invites i join public.profiles p on p.id = i.user_id where i.group_id = gid),
    'ascents', (select coalesce(json_agg(json_build_array(p.username, a.peak_id, a.climbed_on)), '[]'::json)
                from public.group_members x join public.profiles p on p.id = x.user_id
                join public.ascents a on a.user_id = x.user_id and not a.deleted where x.group_id = gid),
    'plans', (select coalesce(json_agg(json_build_object('id', pl.id, 'title', pl.title, 'plan_on', pl.plan_on, 'note', pl.note, 'peak_ids', pl.peak_ids,
                'km', pl.km, 'has_line', pl.line is not null, 'by', p.username, 'created_at', pl.created_at, 'edited_at', pl.edited_at,
                'going', (select coalesce(json_agg(q.username order by q.username), '[]'::json) from public.plan_going pg join public.profiles q on q.id = pg.user_id where pg.plan_id = pl.id and not pg.maybe),
                'maybe', (select coalesce(json_agg(q.username order by q.username), '[]'::json) from public.plan_going pg join public.profiles q on q.id = pg.user_id where pg.plan_id = pl.id and pg.maybe))
              order by pl.plan_on nulls last, pl.created_at), '[]'::json)
              from public.group_plans pl left join public.profiles p on p.id = pl.created_by
              where pl.group_id = gid and (pl.plan_on is null or pl.plan_on >= current_date - 30)))
    from public.groups g where g.id = gid);
end $$;

do $$ declare f text; begin
  foreach f in array array['plan_update(uuid, text, date, text, text[], text, real, boolean)', 'plan_answer(uuid, text)', 'group_detail(uuid)'] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop; end $$;
