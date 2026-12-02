-- =====================================================================
-- Helper Academy — v127: 🧩 Topics — one shared layer that connects everything.
--   topics        the list of topics (nested by parent), e.g. anger.losing-temper, fallacy.two-wrongs
--   topic_links   "this item belongs to this topic, in this role" — words, idioms, quotes, Social Skills moves/options,
--                 Thinking Lab, story lines, characters, fallacies, book items, media
--   topic_tags    the tag map: a book tag (self-awareness …) → a topic; filled by the importer, mapped once by the parent
--   fallacies     thinking traps with a kid explanation and a "say it logically" sentence
--   books, book_items   the imported books (schema v2 JSON files, one file = one item: principle, story, fallacy, trait …)
--   media         videos/audio from outside sources, with credit; private until rights are clear
-- Everyone reads what is reviewed and fits their age; only the admin adds, edits and reviews. Safe to re-run.
-- =====================================================================

-- 1) topics -----------------------------------------------------------------------------------------------------------
create table if not exists public.topics (
  key        text primary key check (key ~ '^[a-z0-9][a-z0-9.\-]{1,80}$'),
  parent     text references public.topics(key) on update cascade on delete set null,
  name       text not null check (length(name) between 1 and 120),
  kid_line   text not null default '' check (length(kid_line) <= 400),
  icon       text not null default '',
  min_age    int  not null default 0,
  position   int  not null default 0,
  created_at timestamptz not null default now()
);

-- 2) links --------------------------------------------------------------------------------------------------------------
create table if not exists public.topic_links (
  topic      text not null references public.topics(key) on update cascade on delete cascade,
  item_type  text not null check (item_type in ('word','social_move','social_option','think_exp','story_line','character','advice',
                                                 'trait','condition','sign','root','fallacy','book_item','media','topic')),
  item_ref   text not null check (length(item_ref) between 1 and 200),
  role       text not null check (role in ('word','idiom','quote','advice','video','practice','right_choice','wrong_choice',
                                            'fallacy','example_bad','example_wise','read_more','story','related')),
  weight     real not null default 1,
  source     text not null default 'manual' check (source in ('manual','rule','ai','import')),
  status     text not null default 'draft'  check (status in ('draft','reviewed','hidden')),
  note       text not null default '',
  created_at timestamptz not null default now(),
  primary key (topic, item_type, item_ref, role)
);
create index if not exists topic_links_item on public.topic_links (item_type, item_ref);
create index if not exists topic_links_status on public.topic_links (status, topic);

-- 3) the tag map -------------------------------------------------------------------------------------------------------
create table if not exists public.topic_tags (
  tag        text primary key check (tag ~ '^[a-z0-9][a-z0-9\-_]{0,80}$'),
  en         text not null default '',
  ar         text not null default '',
  topic      text references public.topics(key) on update cascade on delete set null,
  updated_at timestamptz not null default now()
);

-- 4) fallacies ----------------------------------------------------------------------------------------------------------
create table if not exists public.fallacies (
  key         text primary key check (key ~ '^[a-z0-9][a-z0-9\-]{1,60}$'),
  icon        text not null default '🪤',
  name        text not null,
  aka         text not null default '',
  kid_explain text not null default '',
  example     text not null default '',
  say_it      text not null default '',
  min_age     int  not null default 0,
  position    int  not null default 0,
  source      text not null default 'manual' check (source in ('manual','import','ai')),
  raw         jsonb not null default '{}'::jsonb,
  updated_at  timestamptz not null default now()
);

-- 5) books --------------------------------------------------------------------------------------------------------------
create table if not exists public.books (
  id         uuid primary key,
  title      text not null,
  title_en   text not null default '',
  author     text not null default '',
  lang       text not null default 'ar',
  rights     text not null default 'unknown' check (rights in ('unknown','permitted','public_domain','own')),
  public     boolean not null default false,
  raw        jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create table if not exists public.book_items (
  id             uuid primary key,
  key            text not null default '',
  book_id        uuid not null references public.books(id) on delete cascade,
  group_id       uuid,
  kind           text not null check (kind ~ '^[a-z][a-z_\-]{1,30}$'),
  item_number    int,
  title          jsonb not null default '{}'::jsonb,     -- {"en": "...", "ar": "..."}
  body           jsonb not null default '{}'::jsonb,     -- {"en": "...", "ar": "..."}
  points         jsonb not null default '[]'::jsonb,     -- [{"n":1,"s":8080,"e":32680,"t":{"en":"...","ar":"..."}}]
  tags           text[] not null default '{}',
  related        uuid[] not null default '{}',
  needs_review   boolean not null default true,
  flags          jsonb not null default '[]'::jsonb,     -- open review flags, compact
  content_status text not null default '',
  content_policy text not null default '',
  schema_version int not null default 2,
  generated_by   jsonb not null default '{}'::jsonb,
  min_age        int not null default 0,
  status         text not null default 'draft' check (status in ('draft','reviewed','hidden')),
  imported_at    timestamptz not null default now()
);
create index if not exists book_items_book on public.book_items (book_id, item_number);
create index if not exists book_items_kind on public.book_items (kind);
create index if not exists book_items_tags on public.book_items using gin (tags);

-- 6) media --------------------------------------------------------------------------------------------------------------
create table if not exists public.media (
  id         uuid primary key default gen_random_uuid(),
  kind       text not null default 'video' check (kind in ('video','audio','image','link')),
  title      text not null,
  url        text not null default '',
  source_url text not null default '',
  credit     text not null default '',
  licence    text not null default 'ask' check (licence in ('ask','permitted','own','public_domain','link_only')),
  public     boolean not null default false,
  min_age    int not null default 0,
  note       text not null default '',
  created_at timestamptz not null default now()
);

-- 7) translations for topics and fallacies go in content_translations --------------------------------------------------
alter table public.content_translations drop constraint if exists content_translations_kind_check;
alter table public.content_translations add constraint content_translations_kind_check
  check (kind in ('difference','difference_part','condition','grammar_point','trait','sign','character','topic','fallacy'));

-- 8) who can read and write -------------------------------------------------------------------------------------------
-- curators: the site admin, or the site owner's account (Ab) — they import books, map tags and review links
create or replace function public.can_curate() returns boolean language sql stable security definer set search_path = public as $$
  select public.is_admin() or exists (select 1 from auth.users u where u.id = auth.uid() and lower(u.email) = 'albarq2000@hotmail.com');
$$;
grant execute on function public.can_curate() to authenticated;
alter table public.topics enable row level security;
alter table public.topic_links enable row level security;
alter table public.topic_tags enable row level security;
alter table public.fallacies enable row level security;
alter table public.books enable row level security;
alter table public.book_items enable row level security;
alter table public.media enable row level security;

drop policy if exists "read topics" on public.topics;
create policy "read topics" on public.topics for select to authenticated using (min_age <= public.viewer_age() or public.can_curate());
drop policy if exists "read reviewed links" on public.topic_links;
create policy "read reviewed links" on public.topic_links for select to authenticated using (status = 'reviewed' or public.can_curate());
drop policy if exists "read tag map" on public.topic_tags;
create policy "read tag map" on public.topic_tags for select to authenticated using (true);
drop policy if exists "read fallacies" on public.fallacies;
create policy "read fallacies" on public.fallacies for select to authenticated using (min_age <= public.viewer_age() or public.can_curate());
drop policy if exists "read public books" on public.books;
create policy "read public books" on public.books for select to authenticated using (public or public.can_curate());
drop policy if exists "read reviewed book items" on public.book_items;
create policy "read reviewed book items" on public.book_items for select to authenticated using (public.can_curate() or
  (status = 'reviewed' and min_age <= public.viewer_age() and exists (select 1 from public.books b where b.id = book_id and b.public)));
drop policy if exists "read public media" on public.media;
create policy "read public media" on public.media for select to authenticated using (public.can_curate() or (public and min_age <= public.viewer_age()));

do $$ declare t text; begin
  foreach t in array array['topics','topic_links','topic_tags','fallacies','books','book_items','media'] loop
    execute format('drop policy if exists "admin manages %1$s" on public.%1$I', t);
    execute format('drop policy if exists "curator manages %1$s" on public.%1$I', t);
    execute format('create policy "curator manages %1$s" on public.%1$I for all to authenticated using (public.can_curate()) with check (public.can_curate())', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
end $$;

-- 9) functions ----------------------------------------------------------------------------------------------------------
-- Everything that shares a topic with one item (the "Connected" panel). Runs as the viewer, so drafts stay hidden from kids.
create or replace function public.topic_bundle(p_type text, p_ref text)
returns table (topic text, topic_name text, topic_icon text, item_type text, item_ref text, role text, weight real, status text)
language sql stable set search_path = public as $$
  select t.key, t.name, t.icon, l.item_type, l.item_ref, l.role, l.weight, l.status
  from public.topic_links me
  join public.topics t on t.key = me.topic
  join public.topic_links l on l.topic = me.topic
  where me.item_type = p_type and me.item_ref = p_ref
    and not (l.item_type = p_type and l.item_ref = p_ref)
  order by l.weight desc, l.role;
$$;
grant execute on function public.topic_bundle(text, text) to authenticated;

-- How many book items carry each tag, and which topic it maps to (the tag map screen).
create or replace function public.topic_tag_counts()
returns table (tag text, en text, ar text, topic text, items bigint)
language sql stable set search_path = public as $$
  select tt.tag, tt.en, tt.ar, tt.topic, (select count(*) from public.book_items bi where bi.tags @> array[tt.tag])
  from public.topic_tags tt order by 5 desc, 1;
$$;
grant execute on function public.topic_tag_counts() to authenticated;

-- Turn the tag map into draft links: every book item whose tag is mapped gets a "read_more" link to that topic.
create or replace function public.topic_match_tags()
returns int language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if not public.can_curate() then raise exception 'curators only'; end if;
  insert into public.topic_links (topic, item_type, item_ref, role, weight, source, status)
  select distinct tt.topic, 'book_item', bi.id::text, 'read_more', 1, 'rule', 'draft'
  from public.book_items bi cross join lateral unnest(bi.tags) g(tag)
  join public.topic_tags tt on tt.tag = g.tag and tt.topic is not null
  on conflict do nothing;
  get diagnostics n = row_count; return n;
end $$;
grant execute on function public.topic_match_tags() to authenticated;

-- Counts per topic (reviewed / draft), for the topic list.
create or replace function public.topic_counts()
returns table (topic text, reviewed bigint, draft bigint)
language sql stable set search_path = public as $$
  select l.topic, count(*) filter (where l.status = 'reviewed'), count(*) filter (where l.status = 'draft')
  from public.topic_links l group by l.topic;
$$;
grant execute on function public.topic_counts() to authenticated;

-- 10) seed: the first topics -------------------------------------------------------------------------------------------
insert into public.topics (key, parent, name, kid_line, icon, position) values
  ('feelings', null, 'Feelings', 'What we feel inside, and what to do with it.', '💓', 10),
  ('anger', 'feelings', 'Anger', 'A strong, hot feeling when something seems unfair or hurts.', '😡', 11),
  ('anger.losing-temper', 'anger', 'Losing your temper', 'When anger takes over and you do or say things you regret.', '🌋', 12),
  ('people', null, 'Getting on with people', 'How we see others and how they see us.', '🤝', 20),
  ('self-awareness', 'people', 'Self-awareness', 'Knowing what is going on inside you.', '🪞', 21),
  ('perspective-taking', 'people', 'Seeing it their way', 'Imagining how things look from someone else''s place.', '👓', 22),
  ('accountability', 'people', 'Owning your actions', 'Saying "that was me" and fixing it.', '📋', 23),
  ('relationships', 'people', 'Relationships', 'Friends, family and the people around you.', '🫂', 24),
  ('first-impressions', 'people', 'First impressions', 'What people notice when they first meet you.', '👋', 25),
  ('fallacies', null, 'Thinking traps', 'Ways an argument can sound right but be wrong.', '🪤', 90)
on conflict (key) do update set parent = excluded.parent, name = excluded.name, kid_line = excluded.kid_line, icon = excluded.icon, position = excluded.position;

insert into public.topic_tags (tag, en, ar, topic) values
  ('self-awareness', 'Self-awareness', 'الوعي بالذات', 'self-awareness'),
  ('perspective-taking', 'Perspective-taking', 'تبنّي منظور الآخرين', 'perspective-taking'),
  ('accountability', 'Accountability', 'تحمّل المسؤولية', 'accountability'),
  ('relationships', 'Relationships', 'العلاقات', 'relationships'),
  ('first-impressions', 'First impressions', 'الانطباعات الأولى', 'first-impressions'),
  ('anger', 'Anger', 'الغضب', 'anger')
on conflict (tag) do update set topic = coalesce(public.topic_tags.topic, excluded.topic);

-- 11) seed: twelve thinking traps, each with its own topic --------------------------------------------------------------
insert into public.fallacies (key, icon, name, aka, kid_explain, example, say_it, position) values
  ('two-wrongs', '✌️', 'Two wrongs don''t make a right', '', 'Doing something bad back does not undo the first bad thing. It just makes two problems.', '"He broke my tower, so I can break his."', 'He was wrong to knock my tower down, but knocking his down would be wrong too. Then there would be two problems.', 1),
  ('bandwagon', '🚌', 'Everyone does it', 'Bandwagon', 'Lots of people doing something does not make it right.', '"Everyone takes sweets from that shop without paying."', 'Many people doing it tells me it''s popular, not that it''s right.', 2),
  ('ad-hominem', '🎯', 'Attacking the person', 'Ad hominem', 'Calling someone names does not answer what they said.', '"Your idea is stupid because you''re stupid."', 'I disagree with the idea because of a reason, not because of who said it.', 3),
  ('jumping-to-conclusions', '🦘', 'Jumping to conclusions', 'Hasty generalisation', 'Deciding something is true from too little proof. One time is not always.', '"She won, so she must have cheated."', 'I don''t have proof yet. What else could explain it?', 4),
  ('mind-reading', '🔮', 'Mind reading', '', 'Being sure you know what someone thinks without asking them.', '"She didn''t answer, so she hates me."', 'I''m only guessing what she thinks. Let me ask her.', 5),
  ('straw-man', '🧍', 'Twisting their words', 'Straw man', 'Changing what someone said into something easier to argue with.', '"You want less screen time? So you want us to be bored forever!"', 'Did you mean…? Let me check before I answer.', 6),
  ('slippery-slope', '🛝', 'Slippery slope', '', 'Saying one small step will surely lead to a disaster, without showing why.', '"If I miss one homework, I''ll fail school and never get a job."', 'What is really likely to happen next?', 7),
  ('false-choice', '🚪', 'Only two choices', 'False dilemma', 'Pretending there are only two choices when there are more.', '"Either you''re my best friend or you''re my enemy."', 'Is there a third way?', 8),
  ('appeal-to-fear', '👻', 'Scaring instead of proving', 'Appeal to fear', 'Something scary is not a reason that it''s true.', '"Believe me, or something bad will happen to you."', 'That sounds scary, but what is the evidence?', 9),
  ('appeal-to-authority', '👑', 'Because a big name said so', 'Appeal to authority', 'A famous or powerful person saying it is not a reason by itself.', '"A famous footballer says this drink makes you smart."', 'What is the reason behind it, not just who said it?', 10),
  ('false-cause', '🐓', 'It came first, so it caused it', 'False cause', 'Something that happened before is not always the cause.', '"I wore my red socks and we won, so the socks made us win."', 'Could something else have caused it?', 11),
  ('tu-quoque', '👉', 'You did it too', 'Tu quoque', 'Someone else doing it does not make my mistake OK.', '"You can''t tell me off, you shouted yesterday."', 'You''re right, I did it too, and it was still wrong.', 12)
on conflict (key) do update set icon = excluded.icon, name = excluded.name, aka = excluded.aka, kid_explain = excluded.kid_explain,
  example = excluded.example, say_it = excluded.say_it, position = excluded.position, updated_at = now();

insert into public.topics (key, parent, name, kid_line, icon, position)
select 'fallacy.' || f.key, 'fallacies', f.name, f.kid_explain, f.icon, 90 + f.position from public.fallacies f
on conflict (key) do update set name = excluded.name, kid_line = excluded.kid_line, icon = excluded.icon;

insert into public.topic_links (topic, item_type, item_ref, role, weight, status)
select 'fallacy.' || f.key, 'fallacy', f.key, 'fallacy', 10, 'reviewed' from public.fallacies f
on conflict do nothing;

-- where each trap really happens in Social Skills (move id : option number, counted from 0 in js/socialdata.js)
insert into public.topic_links (topic, item_type, item_ref, role, weight, status) values
  ('fallacy.two-wrongs', 'social_option', 'angry:o2', 'wrong_choice', 5, 'reviewed'),        -- Knock down something of his
  ('fallacy.two-wrongs', 'social_option', 'notpersonal:o3', 'wrong_choice', 3, 'reviewed'),   -- Ignore her tomorrow to get back at her
  ('fallacy.two-wrongs', 'social_option', 'teased:o1', 'wrong_choice', 3, 'reviewed'),        -- Call him names back
  ('fallacy.bandwagon', 'social_option', 'pressure:o1', 'wrong_choice', 5, 'reviewed'),       -- Do it so they think you're cool
  ('fallacy.bandwagon', 'social_option', 'sorry:o2', 'wrong_choice', 3, 'reviewed'),          -- "Sorry, but everyone tells secrets."
  ('fallacy.ad-hominem', 'social_option', 'wrong:o1', 'wrong_choice', 5, 'reviewed'),         -- "That's so stupid!"
  ('fallacy.ad-hominem', 'social_option', 'idea:o3', 'wrong_choice', 3, 'reviewed'),          -- Say the other idea is stupid
  ('fallacy.mind-reading', 'social_option', 'notpersonal:o1', 'wrong_choice', 5, 'reviewed'), -- Decide she hates you now
  ('fallacy.jumping-to-conclusions', 'social_option', 'lose:o2', 'wrong_choice', 5, 'reviewed') -- Say she cheated
on conflict do nothing;

-- 12) seed: "Losing your temper" — the worked example ------------------------------------------------------------------
insert into public.topic_links (topic, item_type, item_ref, role, weight, status) values
  ('anger.losing-temper', 'social_move', 'angry', 'practice', 8, 'reviewed'),
  ('anger.losing-temper', 'social_option', 'angry:o0', 'right_choice', 8, 'reviewed'),
  ('anger.losing-temper', 'fallacy', 'two-wrongs', 'fallacy', 9, 'reviewed')
on conflict do nothing;

insert into public.topic_links (topic, item_type, item_ref, role, weight, status)
select 'anger.losing-temper', 'word', w.id::text, 'idiom', case when w.headword = 'Lost his temper' then 9 else 6 end, 'reviewed'
from public.words w
where w.headword in ('Lost his temper', 'See red', 'Calm down') or (w.headword = 'Cool down' and w.sense = 'meaning 2')
on conflict do nothing;

insert into public.topic_links (topic, item_type, item_ref, role, weight, status)
select 'anger.losing-temper', 'word', w.id::text, 'quote',
  case when w.headword ilike 'Beneath anger%' or w.headword ilike 'You are at your strongest%' or w.headword ilike 'When anger rises%' then 7 else 3 end,
  case when w.headword ilike 'Beneath anger%' or w.headword ilike 'You are at your strongest%' or w.headword ilike 'When anger rises%' then 'reviewed' else 'draft' end   -- the rest wait in the review queue
from public.words w
where 'Saying' = any (w.tags) and exists (select 1 from unnest(w.tags) g(t) where g.t like '⇄ Calm vs. angry%')
on conflict do nothing;

insert into public.media (id, kind, title, url, source_url, credit, licence, public, note) values
  ('00000000-0000-4000-8000-0000000127a1', 'video', 'Emotions are information, not orders', '', '', '@ensat.with.abrar', 'ask', false,
   'Sample calm-down video Ab shared. Private until the creator gives permission; then add url and set public.')
on conflict (id) do update set title = excluded.title, credit = excluded.credit, note = excluded.note;
insert into public.topic_links (topic, item_type, item_ref, role, weight, status) values
  ('anger.losing-temper', 'media', '00000000-0000-4000-8000-0000000127a1', 'video', 6, 'reviewed')
on conflict do nothing;

select (select count(*) from public.topics) as topics, (select count(*) from public.topic_links) as links,
       (select count(*) from public.fallacies) as fallacies;
