-- =====================================================================
-- Helper Academy — v124: 🧠 Thinking Lab — answers to the 20 thought experiments.
-- One row per try: the choice, the reasons, the "other side" and "big idea" checks, the 🥚 game and the points.
-- Everyone sees their own rows; a parent/teacher sees the rows of students in their classes.
-- think_stats() gives only counts (how many people chose what), never names. Safe to re-run.
-- =====================================================================
create table if not exists public.think_answers (
  id          bigserial primary key,
  user_id     uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  exp         text not null check (exp ~ '^[a-z]{2,20}$'),
  version     text not null default 'kid' check (version in ('kid','full')),
  choice      text not null default '',
  reasons     jsonb not null default '[]'::jsonb,
  own_words   text not null default '' check (length(own_words) <= 600),
  other_ok    boolean not null default false,
  idea_ok     boolean not null default false,
  egg_found   boolean not null default false,
  egg_good    boolean not null default false,
  game        jsonb not null default '{}'::jsonb,
  points      int not null default 0 check (points between 0 and 10),
  seconds     int not null default 0,
  created_at  timestamptz not null default now()
);
create index if not exists think_answers_user on public.think_answers (user_id, exp, created_at desc);
alter table public.think_answers enable row level security;

drop policy if exists "think own insert" on public.think_answers;
create policy "think own insert" on public.think_answers for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "think own or my students read" on public.think_answers;
create policy "think own or my students read" on public.think_answers for select to authenticated using (user_id = auth.uid() or public.teaches(user_id));
grant select, insert on public.think_answers to authenticated;
grant usage on sequence public.think_answers_id_seq to authenticated;

-- How many people chose each answer (latest try per person), for "What others chose"
create or replace function public.think_stats()
returns table (exp text, choice text, people bigint)
language sql stable security definer set search_path = public as $$
  select l.exp, l.choice, count(*) from (
    select distinct on (user_id, exp) user_id, exp, choice from public.think_answers order by user_id, exp, created_at desc) l
  where l.choice <> '' group by l.exp, l.choice;
$$;
grant execute on function public.think_stats() to authenticated;

select count(*) as rows_so_far from public.think_answers;
