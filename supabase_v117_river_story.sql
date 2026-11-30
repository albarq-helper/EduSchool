-- Helper Academy — v117: 📖 Story words: The River of Madness — new words (river, king, queen, minister, guard, doctor, mad words, where…) and one word box for the story. Safe to re-run.
insert into public.study_sets (id, owner_id, author_name, institution_id, subject_id, level_code, title, description, language, translation_lang, units, visibility, story_box)
select '00000000-0000-4000-8000-0000000072f4', (select p.id from public.profiles p join auth.users u on u.id = p.id where u.email = 'albarq2000@hotmail.com'), 'Ab', null, 1, 'any', '📖 Story words: The River of Madness', 'Every word for the story The River of Madness: a king, a queen, a minister, and a river that makes everyone mad.', 'en', 'ar',
  '[{"u": 1, "name": "🏞️ The River of Madness"}]'::jsonb, 'public', 'words'
on conflict (id) do update set title = excluded.title, description = excluded.description, units = excluded.units, story_box = excluded.story_box;

insert into public.words (lang, headword, sense, meaning, example, translation, syllables, pronunciation, emoji, audio_url, author, tags, owner_id, min_age)
select 'en', x.hw, x.se, x.m, x.ex, x.ar, '', '', x.em, '', '', array[x.tag]::text[], (select p.id from public.profiles p join auth.users u on u.id = p.id where u.email = 'albarq2000@hotmail.com'), 0
from (values
  ('Sickness','','When your body or mind is not well.','A strange sickness fell into the river.','مرض / داء','🤒','Naming: things & places'),
  ('Strange','','Not usual; surprising and hard to understand.','They spoke a strange language.','غريب','🌀','Describing'),
  ('Fall','','To drop down from a higher place.','The sickness fell into the river.','يسقط / ينزل','🍂','Action'),
  ('River','','A long line of water that moves across the land.','The river ran through the city.','نهر','🏞️','Naming: things & places'),
  ('Person','','One man, woman or child.','Every person who drank went mad.','شخص','🧍','Naming: people'),
  ('Go','','To move from one place to another; also to become (go mad).','He went mad.','يذهب / يصبح','🚶‍♂️','Action'),
  ('Meet','','To come together with other people.','The mad people met in the market.','يجتمع / يلتقي','🤝','Action'),
  ('Language','','The words that a group of people speak.','They spoke a strange language.','لغة','🗣️','Naming: things & places'),
  ('Sane','','Thinking clearly; not mad.','Only two sane people were left.','عاقل','🧠','Describing'),
  ('King','','The man who rules a country.','The king called his minister.','ملك','🤴','Naming: people'),
  ('Queen','','The woman who rules a country, or the wife of a king.','The queen was mad too.','ملكة','👸','Naming: people'),
  ('Madness','','Being mad: thinking in a very strange way.','The king fought the madness.','جنون','🌪️','Naming: things & places'),
  ('Wake','','To stop sleeping.','One morning, the king woke up.','يستيقظ','⏰','Action'),
  ('Minister','','An important person who helps the king.','The minister answered the king.','وزير','🧑‍💼','Naming: people'),
  ('Guard','','A person who keeps a place or a person safe.','Where were the guards?','حارس','💂','Naming: people'),
  ('Doctor','','A person who helps sick people get well.','Call the doctor now!','طبيب','🩺','Naming: people'),
  ('Rule','','To be the leader of a country or a city.','Do I rule a city of mad people?','يحكم','👑','Action'),
  ('Sorry','','Feeling sad about something.','I am sorry, my lord.','آسف','🙇','Describing'),
  ('Drink','action','To take water or juice into your mouth and swallow it.','They drank from the river.','يشرب','🥤','Action'),
  ('Stay','','To keep being the same; not to leave.','They want to stay sane.','يبقى / يظل','🧘','Action'),
  ('Bring','','To carry something to a person.','Bring me a cup.','يُحضر','🫴','Action'),
  ('Cup','','A small bowl with a handle for drinking.','Bring me a cup from the river.','كأس / كوب','🥛','Naming: things & places'),
  ('Want','','To wish to have or to do something.','I don''t want to be alone.','يريد','🤲','Action'),
  ('World','','The earth and all the people on it.','It is a world of mad people.','عالم / دنيا','🌍','Naming: things & places'),
  ('Where','asking','An asking word: in what place?','Where were the guards?','أين','📍','Describing')
) as x(hw, se, m, ex, ar, em, tag)
where not exists (select 1 from public.words w where w.lang = 'en' and lower(w.headword) = lower(x.hw) and w.sense = x.se);

insert into public.set_entries (id, set_id, position, kind, unit, also_units, word_id, min_age)
select md5('river:' || w.id)::uuid, '00000000-0000-4000-8000-0000000072f4', x.pos, 'term', 1, '{}', w.id, 0
from (values ('Sickness',1),('Strange',2),('Fall',3),('River',4),('Person',5),('Go',6),('Meet',7),('Language',8),('Sane',9),('King',10),('Queen',11),('Madness',12),('Wake',13),('Minister',14),('Guard',15),('Doctor',16),('Rule',17),('Sorry',18),('Drink',19),('Stay',20),('Bring',21),('Cup',22),('Want',23),('World',24),('Where',25),('City',26),('People',27),('Mad',28),('Run',29),('Speak',30),('Understand',31),('Fight',32),('Morning',33),('Sit',34),('Complain',35),('Call',36),('Think',37),('Say',38),('Moment',39)) as x(hw, pos)
join lateral (select id from public.words where lang = 'en' and lower(headword) = lower(x.hw) order by (sense = 'action') desc, (sense = '') desc limit 1) w on true
on conflict (id) do update set position = excluded.position;

insert into public.word_partners (word_id, kind, phrase, partner, position, tags, owner_id)
select w.id, x.kind, x.phrase, x.partner, x.pos, case when x.tag is null then '{}'::text[] else array[x.tag] end, (select p.id from public.profiles p join auth.users u on u.id = p.id where u.email = 'albarq2000@hotmail.com')
from (values
  ('sickness','adjective','strange sickness','strange',4300,'🎨 opinion'),
  ('river','adjective','big river','big',4301,'🎨 size'),
  ('river','adjective','long river','long',4302,'🎨 size'),
  ('people','adjective','mad people','mad',4303,'🎨 opinion'),
  ('people','adjective','sane people','sane',4304,'🎨 opinion'),
  ('language','adjective','strange language','strange',4305,'🎨 opinion'),
  ('cup','adjective','big cup','big',4306,'🎨 size'),
  ('cup','adjective','small cup','small',4307,'🎨 size'),
  ('go','adverb','go mad','mad',4308,null),
  ('fall','preposition','fall into','into',4309,null),
  ('run','preposition','run through','through',4310,null),
  ('meet','adverb','meet together','together',4311,null),
  ('drink','preposition','drink from','from',4312,null),
  ('wake','adverb','wake up','up',4313,null),
  ('stay','adverb','stay sane','sane',4314,null),
  ('bring','noun','bring me','me',4315,null),
  ('mad','adverb','mad too','too',4316,null),
  ('sorry','adverb','very sorry','very',4317,null),
  ('rule','adverb','rule well','well',4318,null),
  ('call','adverb','call now','now',4319,null)
) as x(hw, kind, phrase, partner, pos, tag)
join lateral (select id from public.words where lang = 'en' and lower(headword) = x.hw order by (sense = 'action') desc, (sense = '') desc limit 1) w on true
on conflict (word_id, lower(phrase)) do nothing;

select (select count(*) from public.set_entries where set_id = '00000000-0000-4000-8000-0000000072f4') as words_in_box, (select count(*) from public.word_partners where position between 4300 and 4399) as partners;
