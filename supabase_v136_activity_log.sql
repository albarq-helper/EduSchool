-- v136: activity log. Every page a signed-in user opens: when, which page/set, how long, device, IP and country.
-- Students' teachers (class teachers) and the user themself can read it. Rows are written only through the functions below.
create table if not exists public.activity_log (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  session_id text,
  at timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  seconds int not null default 0,
  page text not null,
  query text,
  title text,
  set_id uuid,
  ip text,
  country text,
  city text,
  user_agent text,
  device jsonb not null default '{}'::jsonb
);
create index if not exists activity_log_user_at on public.activity_log (user_id, at desc);
alter table public.activity_log enable row level security;
drop policy if exists "read own or my students" on public.activity_log;
create policy "read own or my students" on public.activity_log for select using (user_id = auth.uid() or teaches(user_id));
revoke insert, update, delete on public.activity_log from anon, authenticated;

create or replace function public.log_visit(p_page text, p_query text, p_title text, p_set uuid, p_session text, p_device jsonb)
returns bigint language plpgsql security definer set search_path to 'public' as $$
declare h json := coalesce(nullif(current_setting('request.headers', true), '')::json, '{}'::json); v bigint;
begin
  if auth.uid() is null then return null; end if;
  insert into activity_log (user_id, session_id, page, query, title, set_id, ip, country, city, user_agent, device)
  values (auth.uid(), left(p_session, 64), left(p_page, 120), left(p_query, 500), left(p_title, 200), p_set,
          coalesce(h->>'cf-connecting-ip', split_part(h->>'x-forwarded-for', ',', 1), h->>'x-real-ip'),
          h->>'cf-ipcountry', h->>'cf-ipcity', left(h->>'user-agent', 400), coalesce(p_device, '{}'::jsonb))
  returning id into v;
  return v;
end $$;

-- Called while the page stays open (every 30 s and when it is hidden or closed): keeps the time spent up to date.
create or replace function public.touch_visit(p_id bigint, p_seconds int)
returns void language sql security definer set search_path to 'public' as $$
  update activity_log set seconds = greatest(seconds, least(p_seconds, 86400)), last_seen = now()
  where id = p_id and user_id = auth.uid();
$$;
grant execute on function public.log_visit(text, text, text, uuid, text, jsonb) to authenticated;
grant execute on function public.touch_visit(bigint, int) to authenticated;
