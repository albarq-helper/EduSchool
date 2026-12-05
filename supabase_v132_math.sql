-- =====================================================================
-- Helper Academy — v132: 🔢 Math — answers from Practice, Test and Play.
-- One row per answer (or per game): lesson, skill, the question, her answer, the right answer, right or wrong.
-- Everyone sees their own rows; a parent/teacher sees their students' rows (public.teaches). Safe to re-run.
-- =====================================================================
create table if not exists public.math_answers (
  id         bigserial primary key,
  user_id    uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  lesson     text not null check (lesson ~ '^[a-z0-9]{2,20}$'),
  skill      text not null default '' check (length(skill) <= 40),
  mode       text not null default 'practice' check (mode in ('practice','test','play')),
  question   text not null default '' check (length(question) <= 300),
  answer     text not null default '' check (length(answer) <= 120),
  correct    text not null default '' check (length(correct) <= 120),
  ok         boolean not null default false,
  points     int not null default 0 check (points between 0 and 1000),
  seconds    int not null default 0,
  test_id    uuid,
  created_at timestamptz not null default now()
);
create index if not exists math_answers_user on public.math_answers (user_id, lesson, created_at desc);
alter table public.math_answers enable row level security;
drop policy if exists "math own insert" on public.math_answers;
create policy "math own insert" on public.math_answers for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "math own or my students read" on public.math_answers;
create policy "math own or my students read" on public.math_answers for select to authenticated using (user_id = auth.uid() or public.teaches(user_id));
grant select, insert on public.math_answers to authenticated;
grant usage on sequence public.math_answers_id_seq to authenticated;
select count(*) as rows_so_far from public.math_answers;
