-- =====================================================================
-- Helper Academy — v130: 🌐 One idea, many fields.
-- The same idea is said for kids, parents, managers, teachers — even for handling an aggressive animal.
-- Ideas now nest in levels:
--   abstract idea   (no field)          "Calm yourself before you respond to aggression"
--     └ field idea  (field = parenting) "Stay calm during a tantrum; don't shout back"
--     └ field idea  (field = workplace) "Don't answer an angry employee in the heat of the moment"
--     └ field idea  (field = animals)   "Facing an aggressive dog: stand still and calm"
--          └ … deeper levels if needed (topics.parent chains as deep as you like)
-- Every source links to the level that fits it (role 'says_it'); the abstract idea counts all sources below it.
-- Safe to re-run. Run AFTER v129.
-- =====================================================================
create table if not exists public.fields (
  key      text primary key check (key ~ '^[a-z][a-z\-]{1,30}$'),
  name     text not null,
  icon     text not null default '',
  position int  not null default 0
);
alter table public.fields enable row level security;
drop policy if exists "read fields" on public.fields;
create policy "read fields" on public.fields for select to authenticated using (true);
drop policy if exists "curator manages fields" on public.fields;
create policy "curator manages fields" on public.fields for all to authenticated using (public.can_curate()) with check (public.can_curate());
grant select, insert, update, delete on public.fields to authenticated;

insert into public.fields (key, name, icon, position) values
  ('self', 'Yourself', '🧍', 1),
  ('kids', 'Kids and school', '🎒', 2),
  ('parenting', 'Raising children', '👨‍👩‍👧', 3),
  ('teaching', 'Teaching', '🧑‍🏫', 4),
  ('relationships', 'Friends and family', '🫂', 5),
  ('workplace', 'Work and managing people', '💼', 6),
  ('animals', 'Handling animals', '🐕', 7),
  ('sport', 'Sport and games', '⚽', 8)
on conflict (key) do update set name = excluded.name, icon = excluded.icon, position = excluded.position;

alter table public.topics add column if not exists field text references public.fields(key) on update cascade on delete set null;

drop policy if exists "curator edits topic translations" on public.content_translations;
create policy "curator edits topic translations" on public.content_translations for all to authenticated
  using (kind in ('topic','fallacy','field') and public.can_curate()) with check (kind in ('topic','fallacy','field') and public.can_curate());
alter table public.content_translations drop constraint if exists content_translations_kind_check;
alter table public.content_translations add constraint content_translations_kind_check
  check (kind in ('difference','difference_part','condition','grammar_point','trait','sign','character','topic','fallacy','field'));

-- sources of an idea AND every idea below it; how many fields it reaches
drop function if exists public.idea_sources(text);
create or replace function public.idea_sources(p_topic text)
returns table (sources bigint, says bigint, fields bigint, levels bigint)
language sql stable set search_path = public as $$
  with recursive tree as (
    select key, field, 0 as depth from public.topics where key = p_topic
    union all
    select t.key, t.field, tree.depth + 1 from public.topics t join tree on t.parent = tree.key where t.kind = 'idea' and tree.depth < 8)
  select count(distinct coalesce(bi.book_id::text, l.item_type || ':' || l.item_ref)) filter (where l.topic is not null),
         count(l.topic),
         (select count(distinct field) from tree where field is not null),
         (select count(*) from tree) - 1
  from tree left join public.topic_links l on l.topic = tree.key and l.role = 'says_it' and (l.status = 'reviewed' or public.can_curate())
  left join public.book_items bi on l.item_type = 'book_item' and bi.id::text = l.item_ref;
$$;
grant execute on function public.idea_sources(text) to authenticated;

-- the post's five ideas are about yourself
update public.topics set field = 'self' where key in ('idea.live-your-own-life','idea.mistakes-are-allowed','idea.be-yourself-to-be-loved','idea.make-your-goals-your-own') and field is null;

-- ---- the worked example: one abstract idea, five fields --------------------------------------------------------------
insert into public.topics (key, parent, kind, field, name, kid_line, icon, position) values
  ('idea.calm-before-reacting', 'anger', 'idea', null, 'Calm yourself before you respond to aggression',
   'When someone is angry or wild, the first move is to get calm yourself. Then decide what to do.', '💡', 13),
  ('idea.calm-before-reacting.kids', 'idea.calm-before-reacting', 'idea', 'kids', 'Breathe and step away before you answer someone who made you angry',
   'Three deep breaths and a minute away, then talk.', '💡', 1),
  ('idea.calm-before-reacting.parenting', 'idea.calm-before-reacting', 'idea', 'parenting', 'Stay calm during a tantrum — don''t shout back',
   'A calm adult helps an upset child calm down; shouting back adds fuel.', '💡', 2),
  ('idea.calm-before-reacting.teaching', 'idea.calm-before-reacting', 'idea', 'teaching', 'Answer a disruptive pupil in a calm, low voice',
   'A calm teacher lowers the heat in the room.', '💡', 3),
  ('idea.calm-before-reacting.workplace', 'idea.calm-before-reacting', 'idea', 'workplace', 'Don''t answer an angry employee or customer in the heat of the moment',
   'Listen, let the anger settle, then respond.', '💡', 4),
  ('idea.calm-before-reacting.animals', 'idea.calm-before-reacting', 'idea', 'animals', 'Facing an aggressive dog: stand still and calm — don''t run, shout or stare',
   'Running or shouting can make a scared or angry dog chase or bite. Stay still like a tree and let it lose interest.', '💡', 5)
on conflict (key) do update set parent = excluded.parent, kind = excluded.kind, field = excluded.field, name = excluded.name, kid_line = excluded.kid_line, icon = excluded.icon, position = excluded.position;

insert into public.topic_links (topic, item_type, item_ref, role, weight, status) values
  ('idea.calm-before-reacting.kids', 'social_move', 'angry', 'says_it', 8, 'reviewed'),
  ('idea.calm-before-reacting.kids', 'social_option', 'angry:o0', 'says_it', 8, 'reviewed'),
  ('anger.losing-temper', 'topic', 'idea.calm-before-reacting', 'related', 9, 'reviewed'),
  ('idea.calm-before-reacting', 'media', '00000000-0000-4000-8000-0000000127a1', 'says_it', 6, 'reviewed'),
  ('idea.calm-before-reacting', 'fallacy', 'two-wrongs', 'fallacy', 5, 'reviewed')
on conflict do nothing;
-- the strongest calm quotes already on the site say the abstract idea
insert into public.topic_links (topic, item_type, item_ref, role, weight, status)
select 'idea.calm-before-reacting', 'word', w.id::text, 'says_it', 6, 'reviewed' from public.words w
where 'Saying' = any (w.tags) and (w.headword ilike 'When anger rises%' or w.headword ilike 'You are at your strongest%' or w.headword ilike 'A calm mind makes a wiser decision%')
on conflict do nothing;

insert into public.content_translations (kind, ref, field, lang, text, source, status) values
  ('field','self','name','ar','أنت ونفسك','ai','draft'),
  ('field','kids','name','ar','الأطفال والمدرسة','ai','draft'),
  ('field','parenting','name','ar','تربية الأبناء','ai','draft'),
  ('field','teaching','name','ar','التعليم','ai','draft'),
  ('field','relationships','name','ar','الأصدقاء والعائلة','ai','draft'),
  ('field','workplace','name','ar','العمل وإدارة الناس','ai','draft'),
  ('field','animals','name','ar','التعامل مع الحيوانات','ai','draft'),
  ('field','sport','name','ar','الرياضة والألعاب','ai','draft'),
  ('topic','idea.calm-before-reacting','name','ar','اهدأ أنت أولًا قبل أن ترد على العدوان','ai','draft'),
  ('topic','idea.calm-before-reacting.kids','name','ar','تنفّس وابتعد قليلًا قبل أن ترد على من أغضبك','ai','draft'),
  ('topic','idea.calm-before-reacting.parenting','name','ar','اهدأ أثناء نوبة غضب طفلك ولا تصرخ في وجهه','ai','draft'),
  ('topic','idea.calm-before-reacting.teaching','name','ar','رُدّ على الطالب المشاغب بصوت هادئ منخفض','ai','draft'),
  ('topic','idea.calm-before-reacting.workplace','name','ar','لا ترد على موظف أو عميل غاضب في لحظة الانفعال','ai','draft'),
  ('topic','idea.calm-before-reacting.animals','name','ar','أمام كلب عدواني: قف ثابتًا وهادئًا، لا تجرِ ولا تصرخ ولا تحدّق فيه','ai','draft')
on conflict (kind, ref, field, lang) do update set text = excluded.text where public.content_translations.source <> 'manual';

select (select count(*) from public.fields) as fields, (select count(*) from public.topics where kind = 'idea') as ideas,
       (select sources || ' sources, ' || fields || ' fields, ' || levels || ' versions' from public.idea_sources('idea.calm-before-reacting')) as calm_idea;
