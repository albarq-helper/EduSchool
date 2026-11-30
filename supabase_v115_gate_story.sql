-- Helper Academy — v115: 📖 Story words: The Wise Man at the Gate — new words (city, gate, find, leave, come, same, how) and one word box for the story. Safe to re-run.
insert into public.study_sets (id, owner_id, author_name, institution_id, subject_id, level_code, title, description, language, translation_lang, units, visibility, story_box)
select '00000000-0000-4000-8000-0000000072f2', (select p.id from public.profiles p join auth.users u on u.id = p.id where u.email = 'albarq2000@hotmail.com'), 'Ab', null, 1, 'any', '📖 Story words: The Wise Man at the Gate', 'Every word for the story The Wise Man at the Gate: two travellers, a wise man by the city gate, and the people we find.', 'en', 'ar',
  '[{"u": 1, "name": "🏙️ The Wise Man at the Gate"}]'::jsonb, 'public', 'words'
on conflict (id) do update set title = excluded.title, description = excluded.description, units = excluded.units, story_box = excluded.story_box;

insert into public.words (lang, headword, sense, meaning, example, translation, syllables, pronunciation, emoji, audio_url, author, tags, owner_id, min_age)
select 'en', x.hw, x.se, x.m, x.ex, x.ar, '', '', x.em, '', '', array[x.tag]::text[], (select p.id from public.profiles p join auth.users u on u.id = p.id where u.email = 'albarq2000@hotmail.com'), 0
from (values
  ('City','','A big town where many people live and work.','The traveller came to a big city.','مدينة','🏙️','Naming: things & places'),
  ('Gate','','A door in a wall or a fence that opens to let people in.','A wise man sat by the city gate.','بوابة','⛩️','Naming: things & places'),
  ('Find','','To see or get something you were looking for.','You will find kind people here.','يجد','🔎','Action'),
  ('Leave','','To go away from a person or a place.','I was sad when I left them.','يغادر / يترك','🚶','Action'),
  ('Come','','To move towards a person or a place.','A traveller came to the city.','يأتي','👋','Action'),
  ('Same','','Not different: exactly like the other one.','You will find the same people here.','نفس / ذات','🟰','Describing'),
  ('How','asking','An asking word: in what way? what is it like?','How are the people in this city?','كيف','❓','Describing')
) as x(hw, se, m, ex, ar, em, tag)
where not exists (select 1 from public.words w where w.lang = 'en' and lower(w.headword) = lower(x.hw) and w.sense = x.se);

insert into public.set_entries (id, set_id, position, kind, unit, also_units, word_id, min_age)
select md5('gate:' || w.id)::uuid, '00000000-0000-4000-8000-0000000072f2', x.pos, 'term', 1, '{}', w.id, 0
from (values ('City',1),('Gate',2),('Find',3),('Leave',4),('Come',5),('Same',6),('How',7),('Traveller',8),('People',9),('Man',10),('Wise',11),('Sit',12),('Smile',13),('Say',14),('Kind',15),('Bad',16),('Selfish',17),('Dishonest',18),('Wonderful',19),('Generous',20),('Sad',21),('Happy',22),('Cheerful',23),('Gloomy',24),('Old',25),('Question',26),('Day',27)) as x(hw, pos)
join lateral (select id from public.words where lang = 'en' and lower(headword) = lower(x.hw) order by (sense = '') desc, (sense = 'asking') desc limit 1) w on true
on conflict (id) do update set position = excluded.position;

insert into public.word_partners (word_id, kind, phrase, partner, position, tags, owner_id)
select w.id, x.kind, x.phrase, x.partner, x.pos, case when x.tag is null then '{}'::text[] else array[x.tag] end, (select p.id from public.profiles p join auth.users u on u.id = p.id where u.email = 'albarq2000@hotmail.com')
from (values
  ('people','adjective','wonderful people','wonderful',4100,'🎨 opinion'),
  ('people','adjective','kind people','kind',4101,'🎨 opinion'),
  ('people','adjective','generous people','generous',4102,'🎨 opinion'),
  ('people','adjective','bad people','bad',4103,'🎨 opinion'),
  ('people','adjective','selfish people','selfish',4104,'🎨 opinion'),
  ('people','adjective','same people','same',4105,null),
  ('city','adjective','old city','old',4106,'🎨 age'),
  ('city','adjective','new city','new',4107,'🎨 age'),
  ('city','adjective','big city','big',4108,'🎨 size'),
  ('city','adjective','busy city','busy',4109,'🎨 opinion'),
  ('gate','adjective','city gate','city',4110,'🎨 type'),
  ('gate','adjective','big gate','big',4111,'🎨 size'),
  ('gate','adjective','old gate','old',4112,'🎨 age'),
  ('traveller','adjective','gloomy traveller','gloomy',4113,'🎨 opinion'),
  ('traveller','adjective','cheerful traveller','cheerful',4114,'🎨 opinion'),
  ('traveller','adjective','tired traveller','tired',4115,'🎨 opinion'),
  ('traveller','adjective','young traveller','young',4116,'🎨 age'),
  ('come','preposition','come to','to',4117,null),
  ('come','preposition','come from','from',4118,null),
  ('come','adverb','come back','back',4119,null),
  ('leave','adverb','leave sadly','sadly',4120,null),
  ('find','adverb','find easily','easily',4121,null),
  ('say','adverb','say happily','happily',4122,null),
  ('say','adverb','say sadly','sadly',4123,null),
  ('sad','adverb','very sad','very',4124,null),
  ('happy','adverb','very happy','very',4125,null)
) as x(hw, kind, phrase, partner, pos, tag)
join lateral (select id from public.words where lang = 'en' and lower(headword) = x.hw order by (sense = '') desc limit 1) w on true
on conflict (word_id, lower(phrase)) do nothing;

select (select count(*) from public.set_entries where set_id = '00000000-0000-4000-8000-0000000072f2') as words_in_box, (select count(*) from public.word_partners where position between 4100 and 4199) as partners;
