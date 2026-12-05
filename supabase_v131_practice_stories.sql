-- =====================================================================
-- Helper Academy — v131: 📚 Practice stories in the story builder.
-- A story marked as practice (stories.example) can be read by every signed-in user. In the builder they open it
-- as their OWN copy (a new draft in their account) to explore, change and send; the original is never edited.
-- The parent marks or unmarks a story with the "📚 Practice story for students" switch in the builder.
-- The five stories built so far become the first practice stories. Safe to re-run.
-- =====================================================================
alter table public.stories add column if not exists example boolean not null default false;
alter table public.stories add column if not exists example_order int not null default 0;

drop policy if exists "read practice stories" on public.stories;
create policy "read practice stories" on public.stories for select to authenticated using (example);

update public.stories s set example = true,
  example_order = case s.title when 'The Two Wolves' then 1 when 'The Wise Man at the Gate' then 2 when 'The Same Joke' then 3
                               when 'The River of Madness' then 4 when 'Love and Madness' then 5 else 9 end
from auth.users u
where u.id = s.owner_id and lower(u.email) = 'albarq2000@hotmail.com'
  and s.title in ('The Two Wolves','The Wise Man at the Gate','The Same Joke','The River of Madness','Love and Madness');

select title, example_order from public.stories where example order by example_order;
