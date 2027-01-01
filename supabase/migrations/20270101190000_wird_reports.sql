-- Anyone who can read a wird may report it once. Only the team reads reports, without the reporter.
create table wirdlink_private.wird_reports (
  wird_id uuid not null references public.wirds(id) on delete cascade,
  reporter_id uuid not null references auth.users(id) on delete cascade,
  reason text not null
    check (reason in ('text_error', 'disrespect', 'shocking', 'money', 'privacy', 'other')),
  message text not null default '' check (char_length(message) <= 500),
  created_at timestamptz not null default now(),
  handled_at timestamptz,
  primary key (wird_id, reporter_id)
);
create index wird_reports_reporter_idx on wirdlink_private.wird_reports (reporter_id, created_at);
alter table wirdlink_private.wird_reports enable row level security;
revoke all on wirdlink_private.wird_reports from public, anon, authenticated;

create function wirdlink_private.report_wird(p_wird_id uuid, p_reason text, p_message text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  details text := btrim(coalesce(p_message, ''));
begin
  perform wirdlink_private.require_active_account();
  if not wirdlink_private.account_is_active() then
    raise exception 'Participant session required' using errcode = '42501';
  end if;
  if p_reason is null
    or p_reason not in ('text_error', 'disrespect', 'shocking', 'money', 'privacy', 'other')
    or char_length(details) > 500 or (p_reason = 'other' and details = '') then
    raise exception 'Invalid report' using errcode = '22023';
  end if;
  if not wirdlink_private.can_read_wird(p_wird_id)
    or exists (select 1 from public.wirds w where w.id = p_wird_id and w.owner_id = auth.uid()) then
    raise exception 'Wird unavailable' using errcode = '42501';
  end if;
  -- One lock per person keeps the daily limit exact when requests arrive together.
  perform pg_advisory_xact_lock(hashtextextended('report:' || auth.uid()::text, 0));
  if (select count(*) from wirdlink_private.wird_reports r
      where r.reporter_id = auth.uid() and r.wird_id <> p_wird_id
        and r.created_at > now() - interval '1 day') >= 10 then
    raise exception 'rate_limited' using errcode = 'P0001';
  end if;
  insert into wirdlink_private.wird_reports (wird_id, reporter_id, reason, message)
  values (p_wird_id, auth.uid(), p_reason, details)
  on conflict (wird_id, reporter_id) do update set reason = excluded.reason,
    message = excluded.message, created_at = now(), handled_at = null;
end;
$$;

-- A reported private wird is listed like a hidden one: without its title nor description.
create or replace function wirdlink_private.admin_wirds() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform wirdlink_private.require_admin();
  return coalesce((select jsonb_agg(jsonb_build_object(
      'id', w.id,
      'title', case when w.visibility = 'public' then w.title end,
      'description', case when w.visibility = 'public' then left(w.description, 300) end,
      'visibility', w.visibility,
      'author', wirdlink_private.user_name(w.owner_id),
      'createdAt', w.created_at,
      'participants', (select count(distinct p.participant_id) from public.parts p where p.wird_id = w.id),
      'hidden', h.wird_id is not null,
      'reason', coalesce(h.reason, ''),
      'reportCount', w.open_reports,
      'reports', coalesce((select jsonb_agg(jsonb_build_object('reason', r.reason,
          'message', r.message, 'createdAt', r.created_at) order by r.created_at desc)
        from (select * from wirdlink_private.wird_reports o
          where o.wird_id = w.id and o.handled_at is null
          order by o.created_at desc limit 20) r), '[]'::jsonb))
      order by w.open_reports = 0, h.wird_id is null, w.created_at desc)
    from (select s.*, coalesce(o.total, 0) as open_reports
      from public.wirds s
      left join (select wird_id, count(*) as total from wirdlink_private.wird_reports
        where handled_at is null group by wird_id) o on o.wird_id = s.id
      where s.visibility = 'public' or o.total > 0
        or s.id in (select wird_id from wirdlink_private.hidden_wirds)
      order by coalesce(o.total, 0) = 0, s.created_at desc limit 500) w
    left join wirdlink_private.hidden_wirds h on h.wird_id = w.id), '[]'::jsonb);
end;
$$;

create function wirdlink_private.admin_close_reports(p_wird uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform wirdlink_private.require_admin();
  update wirdlink_private.wird_reports set handled_at = now()
  where wird_id = p_wird and handled_at is null;
end;
$$;

create function public.report_wird(p_wird_id uuid, p_reason text, p_message text) returns void
language sql security invoker set search_path = '' as $$
  select wirdlink_private.report_wird(p_wird_id, p_reason, p_message); $$;
create function public.admin_close_reports(p_wird uuid) returns void
language sql security invoker set search_path = '' as $$
  select wirdlink_private.admin_close_reports(p_wird); $$;

do $$
declare
  fn text;
begin
  foreach fn in array array[
    'wirdlink_private.report_wird(uuid,text,text)', 'wirdlink_private.admin_close_reports(uuid)',
    'public.report_wird(uuid,text,text)', 'public.admin_close_reports(uuid)'] loop
    execute format('revoke all on function %s from public, anon, authenticated', fn);
    execute format('grant execute on function %s to authenticated', fn);
  end loop;
end;
$$;
