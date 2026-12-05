-- =====================================================================
-- Helper Academy — v133: 🔢 Math exams (whole-unit exams like the English Mastery exam).
-- Answers from an exam are saved as mode 'exam', with the exam's name and points (Part A 1 · Part B 2 · Part C 3). Safe to re-run.
-- =====================================================================
alter table public.math_answers add column if not exists exam text not null default '';
alter table public.math_answers drop constraint if exists math_answers_exam_check;
alter table public.math_answers add constraint math_answers_exam_check check (length(exam) <= 60);
alter table public.math_answers drop constraint if exists math_answers_mode_check;
alter table public.math_answers add constraint math_answers_mode_check check (mode in ('practice','test','play','exam'));
create index if not exists math_answers_test on public.math_answers (test_id) where test_id is not null;
select count(*) as rows_so_far from public.math_answers;
