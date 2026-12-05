-- =====================================================================
-- Helper Academy — v134: Lessons become set content, like words and questions.
-- • set_lessons: which interactive lessons a set has, in which unit and order.
--     engine 'math' = a lesson from the math toolbox (lesson_key = dpv, dwords, …)
--     engine 'page' = an existing stand-alone page (lesson_key = body.html, …)
-- • study_sets.lesson_count (kept up to date by a trigger) so cards and set pages know.
-- • math_answers → lesson_answers (general, with set_id), Reem's answers kept.
-- • "Grade 5 Mathematics · Units 1–2" set with its 8 lessons; Body lab becomes a lesson of the Human Body Lab set.
-- • copy_set also copies lessons. Safe to re-run.
-- =====================================================================
create table if not exists public.set_lessons (
  id          uuid primary key default gen_random_uuid(),
  set_id      uuid not null references public.study_sets(id) on delete cascade,
  unit        int  not null default 1 check (unit between 0 and 999),
  position    int  not null default 0,
  engine      text not null default 'math' check (engine ~ '^[a-z]{2,20}$'),
  lesson_key  text not null check (length(lesson_key) between 2 and 80),
  title       text not null check (length(trim(title)) between 2 and 120),
  emoji       text not null default '' check (length(emoji) <= 16),
  sub         text not null default '' check (length(sub) <= 200),
  created_at  timestamptz not null default now(),
  unique (set_id, engine, lesson_key)
);
create index if not exists set_lessons_set on public.set_lessons (set_id, unit, position);
alter table public.set_lessons enable row level security;
drop policy if exists "read lessons of visible sets" on public.set_lessons;
create policy "read lessons of visible sets" on public.set_lessons for select to authenticated using (public.can_view_set(set_id));
drop policy if exists "owner manages lessons" on public.set_lessons;
create policy "owner manages lessons" on public.set_lessons for all to authenticated using (public.owns_set(set_id)) with check (public.owns_set(set_id));
grant select, insert, update, delete on public.set_lessons to authenticated;

alter table public.study_sets add column if not exists lesson_count int not null default 0;
create or replace function public.set_lessons_count() returns trigger language plpgsql security definer set search_path = public as $$
begin
  update study_sets set lesson_count = (select count(*) from set_lessons where set_id = coalesce(new.set_id, old.set_id)) where id = coalesce(new.set_id, old.set_id);
  if tg_op = 'UPDATE' and new.set_id <> old.set_id then update study_sets set lesson_count = (select count(*) from set_lessons where set_id = old.set_id) where id = old.set_id; end if;
  return null;
end $$;
drop trigger if exists set_lessons_count on public.set_lessons;
create trigger set_lessons_count after insert or update or delete on public.set_lessons for each row execute function public.set_lessons_count();

-- ---------- answers: general for every subject ----------
do $$ begin
  if to_regclass('public.math_answers') is not null and to_regclass('public.lesson_answers') is null then
    alter table public.math_answers rename to lesson_answers;
  end if;
end $$;
alter table public.lesson_answers add column if not exists set_id uuid references public.study_sets(id) on delete set null;
create index if not exists lesson_answers_set on public.lesson_answers (set_id, user_id, created_at desc);

-- ---------- the Grade 5 Mathematics set ----------
insert into public.study_sets (id, owner_id, author_name, institution_id, subject_id, level_code, title, description, language, translation_lang, units, visibility)
select '00000000-0000-4000-8000-0000000134a1', (select p.id from public.profiles p join auth.users u on u.id = p.id where u.email = 'albarq2000@hotmail.com'), 'Ab', null,
  (select id from public.subjects where name = 'Mathematics'), 'g5', 'Grade 5 Mathematics · Units 1–2',
  'Whole numbers to millions and decimals to thousandths, with the pictures from the school booklet: abacus, place value disks, 10×10 grids, digit arrows, number lines and branch diagrams. Every lesson has Show me, Examples, Play, Practice, Test and Progress.',
  'en', 'ar', '[{"u": 1, "name": "Whole numbers to millions"}, {"u": 2, "name": "Decimals to thousandths"}]'::jsonb, 'public'
on conflict (id) do update set title = excluded.title, description = excluded.description, units = excluded.units, subject_id = excluded.subject_id, level_code = excluded.level_code;

insert into public.set_lessons (set_id, unit, position, engine, lesson_key, title, emoji, sub)
select '00000000-0000-4000-8000-0000000134a1', v.u, v.p, 'math', v.k, v.t, v.e, v.s from (values
  (1, 1, 'wpv', 'Place value to millions', '🧮', 'abacus · disks · expanded form'),
  (1, 2, 'pow', 'Powers of 10', '🔟', '10³ · 25 × 10³'),
  (1, 3, 'wcompare', 'Comparing, ordering & patterns', '🎟️', 'bar model · ticket sequences'),
  (1, 4, 'wround', 'Rounding whole numbers', '🌍', 'nearest hundred … million'),
  (2, 1, 'dpv', 'Decimal place value', '🔵', 'disks · 10×10 grid · digit arrows'),
  (2, 2, 'dwords', 'Decimals in words & fractions', '🔤', 'four and eight tenths · 43/1000'),
  (2, 3, 'dcompare', 'Comparing & ordering decimals', '⚖️', 'number line · > < ='),
  (2, 4, 'dround', 'Rounding decimals', '🎯', 'branch diagrams · word problems')) as v(u, p, k, t, e, s)
on conflict (set_id, engine, lesson_key) do update set unit = excluded.unit, position = excluded.position, title = excluded.title, emoji = excluded.emoji, sub = excluded.sub;

-- Reem's answers so far belong to this set
update public.lesson_answers set set_id = '00000000-0000-4000-8000-0000000134a1' where set_id is null;

-- ---------- Body lab: a lesson of the Human Body Lab set (no more "if the subject is Science") ----------
insert into public.set_lessons (set_id, unit, position, engine, lesson_key, title, emoji, sub)
select '00000000-0000-4000-8000-00000000b0d1', 1, 1, 'page', 'body.html', 'Body lab', '🫀', 'Move hormone sliders and watch the body change. Real lab ranges, lab report and cases.'
where exists (select 1 from public.study_sets where id = '00000000-0000-4000-8000-00000000b0d1')
on conflict (set_id, engine, lesson_key) do nothing;

-- ---------- copying a set copies its lessons too ----------
create or replace function public.copy_set(p_set uuid)
returns uuid language plpgsql security definer set search_path = public as $$
declare s study_sets%rowtype; nid uuid; inst uuid; t record; ntid uuid;
begin
  if not exists (select 1 from profiles where id = auth.uid() and role = 'teacher') then raise exception 'Only teachers can copy sets'; end if;
  if not can_view_set(p_set) then raise exception 'Set not found'; end if;
  select * into s from study_sets where id = p_set;
  select institution_id into inst from profiles where id = auth.uid();
  insert into study_sets (owner_id, institution_id, subject_id, level_code, curriculum_id, title, description, language, translation_lang, units, visibility)
  values (auth.uid(), inst, s.subject_id, s.level_code, s.curriculum_id, left('Copy of ' || s.title, 120), s.description, s.language, s.translation_lang, s.units, 'private')
  returning id into nid;
  insert into set_entries (set_id, position, kind, unit, also_units, word_id, term, meaning, example, translation, syllables, image_url, anim_url, audio_url, choices, answer, pronunciation, sound_hint, video_url, emoji, tags)
  select nid, position, kind, unit, also_units, word_id, term, meaning, example, translation, syllables, image_url, anim_url, audio_url, choices, answer, pronunciation, sound_hint, video_url, emoji, tags
  from set_entries where set_id = p_set;
  for t in select * from set_texts where set_id = p_set loop
    insert into set_texts (set_id, unit, title, body, position) values (nid, t.unit, t.title, t.body, t.position) returning id into ntid;
    insert into set_songs (set_id, text_id, unit, also_units, kind, title, media_url, lines, position)
    select nid, ntid, unit, also_units, kind, title, media_url, lines, position from set_songs where set_id = p_set and text_id = t.id;
  end loop;
  insert into set_songs (set_id, text_id, unit, also_units, kind, title, media_url, lines, position)
  select nid, null, unit, also_units, kind, title, media_url, lines, position from set_songs where set_id = p_set and text_id is null;
  insert into set_lessons (set_id, unit, position, engine, lesson_key, title, emoji, sub)
  select nid, unit, position, engine, lesson_key, title, emoji, sub from set_lessons where set_id = p_set;
  return nid;
end $$;

-- ---------- lesson tests and exams show in "My recent results" and on the teacher dashboard, like English exams ----------
alter table public.attempts drop constraint if exists attempts_activity_check;
alter table public.attempts add constraint attempts_activity_check check (activity in
  ('exam','picture-match','definition-match','unscramble','spell-look-cover','spell-missing-letters',
   'spell-syllables','spell-test','quiz','song-fill','lesson-test','lesson-exam'));

select s.title, s.lesson_count, (select count(*) from public.lesson_answers where set_id = s.id) as answers
from public.study_sets s where s.id in ('00000000-0000-4000-8000-0000000134a1', '00000000-0000-4000-8000-00000000b0d1');
