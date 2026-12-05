-- =====================================================================
-- Helper Academy — v135: 🧑‍🏫 Learn mode (guided teaching, step by step).
-- learn_progress: which teaching steps of a lesson a student has passed (N right in a row), so it carries across devices
-- and parents/teachers can see it. lesson_answers also accepts mode 'learn'. Safe to re-run.
-- =====================================================================
create table if not exists public.learn_progress (
  user_id    uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  set_id     uuid not null references public.study_sets(id) on delete cascade,
  lesson     text not null check (length(lesson) between 2 and 80),
  step       text not null check (length(step) between 1 and 40),
  target     int  not null default 5 check (target between 1 and 50),
  passed_at  timestamptz not null default now(),
  primary key (user_id, set_id, lesson, step)
);
alter table public.learn_progress enable row level security;
drop policy if exists "learn own" on public.learn_progress;
create policy "learn own" on public.learn_progress for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "learn my students read" on public.learn_progress;
create policy "learn my students read" on public.learn_progress for select to authenticated using (public.teaches(user_id));
grant select, insert, update, delete on public.learn_progress to authenticated;
alter table public.lesson_answers drop constraint if exists math_answers_mode_check;
alter table public.lesson_answers drop constraint if exists lesson_answers_mode_check;
alter table public.lesson_answers add constraint lesson_answers_mode_check check (mode in ('practice','test','play','exam','learn'));
select count(*) as passed_steps from public.learn_progress;
