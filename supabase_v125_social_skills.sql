-- =====================================================================
-- Helper Academy — v125: 🤝 Social Skills — answers to the 40 "smart moves".
-- One row per try: which choice, its points (0–3), whether the reason behind the smart move was found (+2), time taken.
-- Everyone sees their own rows; a parent/teacher sees their students' rows. social_stats() gives counts only. Safe to re-run.
-- =====================================================================
create table if not exists public.social_answers (
  id           bigserial primary key,
  user_id      uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  move         text not null check (move ~ '^[a-z0-9]{2,20}$'),
  grp          text not null default '' check (grp ~ '^[a-z]{0,12}$'),
  choice       text not null default '' check (length(choice) <= 300),
  choice_pts   int not null default 0 check (choice_pts between 0 and 3),
  principle_ok boolean not null default false,
  points       int not null default 0 check (points between 0 and 5),
  seconds      int not null default 0,
  created_at   timestamptz not null default now()
);
create index if not exists social_answers_user on public.social_answers (user_id, move, created_at desc);
alter table public.social_answers enable row level security;
drop policy if exists "social own insert" on public.social_answers;
create policy "social own insert" on public.social_answers for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "social own or my students read" on public.social_answers;
create policy "social own or my students read" on public.social_answers for select to authenticated using (user_id = auth.uid() or public.teaches(user_id));
grant select, insert on public.social_answers to authenticated;
grant usage on sequence public.social_answers_id_seq to authenticated;

create or replace function public.social_stats()
returns table (move text, choice text, people bigint)
language sql stable security definer set search_path = public as $$
  select l.move, l.choice, count(*) from (
    select distinct on (user_id, move) user_id, move, choice from public.social_answers order by user_id, move, created_at asc) l
  where l.choice <> '' group by l.move, l.choice;
$$;
grant execute on function public.social_stats() to authenticated;

select count(*) as rows_so_far from public.social_answers;
