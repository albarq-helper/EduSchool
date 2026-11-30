-- Helper Academy — v119: 📖 Story words: Love and Madness — new words (hide-and-seek, count, hide, tree, moon, lake, rose bush, blind, lead…), fills empty entries (close, stop, gentleness, hard, envy) and one word box for the story. Safe to re-run.
insert into public.study_sets (id, owner_id, author_name, institution_id, subject_id, level_code, title, description, language, translation_lang, units, visibility, story_box)
select '00000000-0000-4000-8000-0000000072f5', (select p.id from public.profiles p join auth.users u on u.id = p.id where u.email = 'albarq2000@hotmail.com'), 'Ab', null, 1, 'any', '📖 Story words: Love and Madness', 'Every word for the story Love and Madness: the good and bad qualities play hide-and-seek, and Love becomes blind.', 'en', 'ar',
  '[{"u": 1, "name": "🙈 Love and Madness"}]'::jsonb, 'public', 'words'
on conflict (id) do update set title = excluded.title, description = excluded.description, units = excluded.units, story_box = excluded.story_box;

insert into public.words (lang, headword, sense, meaning, example, translation, syllables, pronunciation, emoji, audio_url, author, tags, owner_id, min_age)
select 'en', x.hw, x.se, x.m, x.ex, x.ar, '', '', x.em, '', '', array[x.tag]::text[], (select p.id from public.profiles p join auth.users u on u.id = p.id where u.email = 'albarq2000@hotmail.com'), 0
from (values
  ('Travel','','To go from one place to another, often far away.','They traveled around the world together.','يسافر / يتجوّل','🧳','Action'),
  ('Suggest','','To give an idea to other people.','Creativity suggested a game.','يقترح','💡','Action'),
  ('Game','','Something you play for fun, with rules.','They played a game of hide-and-seek.','لعبة','🎲','Naming: things & places'),
  ('Hide-and-seek','','A game: one player counts and looks, the others hide.','Let''s play hide-and-seek!','لعبة الغميضة','🙈','Naming: things & places'),
  ('Start','','To begin to do something.','I want to start!','يبدأ','🏁','Action'),
  ('Eye','','The part of your face that you see with.','Madness closed his eyes.','عين','👁️','Naming: things & places'),
  ('Count','','To say numbers in order: one, two, three…','Madness started to count.','يعدّ','🔢','Action'),
  ('Lean','','To rest your body against something.','He leaned on a tree.','يتّكئ','🧍','Action'),
  ('Tree','','A tall plant with a trunk, branches and leaves.','He leaned on a tree.','شجرة','🌳','Naming: things & places'),
  ('Place','','A space or area where something is.','She found a place on the moon.','مكان','📍','Naming: things & places'),
  ('Moon','','The big round light in the sky at night.','She hid on the moon.','القمر','🌙','Naming: things & places'),
  ('Hide','','To go where nobody can see you.','Betrayal hid in a pile of rubbish.','يختبئ / يُخفي','🫣','Action'),
  ('Pile','','Many things on top of each other.','a pile of rubbish','كومة','🗑️','Naming: things & places'),
  ('Rubbish','','Things that people throw away.','a pile of rubbish','زبالة / قمامة','🚮','Naming: things & places'),
  ('Stone','','A small hard piece of rock.','I will hide under the stones.','حجر','🪨','Naming: things & places'),
  ('Bottom','','The lowest part of something.','He went to the bottom of the lake.','قاع / أسفل','⬇️','Naming: things & places'),
  ('Lake','','A big area of water with land all around it.','He came out of the lake.','بحيرة','🏞️','Naming: things & places'),
  ('Try','','To work to do something.','Laziness didn''t try to hide.','يحاول','💪','Action'),
  ('Continue','','To keep doing something; not to stop.','Madness continued to count.','يستمر / يتابع','⏩','Action'),
  ('Jump','','To push yourself up or forward with your legs.','Love jumped into a rose bush.','يقفز','🦘','Action'),
  ('Rose bush','','A small plant with roses and sharp thorns.','Love jumped into a rose bush.','شجيرة الورد','🌹','Naming: things & places'),
  ('Open','action','To move something so it is not closed.','Madness opened his eyes.','يفتح','👐','Action'),
  ('Breathe','','To take air into your body and let it out.','He couldn''t breathe.','يتنفّس','🌬️','Action'),
  ('Pick','','To take something with your hand (pick up).','He picked up a stick.','يلتقط','🤏','Action'),
  ('Sharp','','With a thin edge or point that can cut.','He picked up a sharp stick.','حادّ','🔪','Describing'),
  ('Poke','','To push something quickly with a finger or a stick.','He poked the rose bush.','يطعن / ينخز','👉','Action'),
  ('Hear','','To get sounds with your ears.','He heard a cry.','يسمع','👂','Action'),
  ('Cry','','The sound of someone crying.','He heard a cry.','صوت بكاء / صرخة','😢','Naming: things & places'),
  ('Cover','','To put something over something else.','He was covering his eyes with his hands.','يغطّي / يحجب','🙈','Action'),
  ('Hand','','The part at the end of your arm, with fingers.','Hold my hand.','يد','✋','Naming: things & places'),
  ('See','','To use your eyes to know what is there.','Love couldn''t see.','يرى / يبصر','👀','Action'),
  ('Fix','','To make something right again.','How can I fix my mistake?','يُصلح','🔧','Action'),
  ('Hold','','To have something in your hand.','Hold my hand.','يمسك','🤝','Action'),
  ('Lead','','To walk in front and show someone the way.','Madness leads him.','يقود','🦯','Action'),
  ('Blind','','Not able to see.','Love is blind.','أعمى','🕶️','Describing'),
  ('Creativity','','Making new ideas and new things.','Creativity suggested a game.','الإبداع','🎨','Naming: things & places')
) as x(hw, se, m, ex, ar, em, tag)
where not exists (select 1 from public.words w where w.lang = 'en' and lower(w.headword) = lower(x.hw) and w.sense = x.se);

update public.words set tags = (select array(select distinct x from unnest(tags || array['Action']::text[]) x order by x)),
  meaning = case when coalesce(meaning,'') = '' then 'To shut something.' else meaning end, example = case when coalesce(example,'') = '' then 'Close your eyes.' else example end,
  translation = case when coalesce(translation,'') = '' then 'يُغلق / يغمض' else translation end, emoji = case when coalesce(emoji,'') = '' then '🙈' else emoji end
where lang = 'en' and lower(headword) = 'close' and sense = '';
update public.words set tags = (select array(select distinct x from unnest(tags || array['Action']::text[]) x order by x)),
  meaning = case when coalesce(meaning,'') = '' then 'To not move or do something anymore.' else meaning end, example = case when coalesce(example,'') = '' then 'He stopped when he heard a cry.' else example end,
  translation = case when coalesce(translation,'') = '' then 'يتوقّف' else translation end, emoji = case when coalesce(emoji,'') = '' then '🛑' else emoji end
where lang = 'en' and lower(headword) = 'stop' and sense = '';
update public.words set tags = (select array(select distinct x from unnest(tags || array['Naming: things & places']::text[]) x order by x)),
  meaning = case when coalesce(meaning,'') = '' then 'Being soft, calm and kind.' else meaning end, example = case when coalesce(example,'') = '' then 'Gentleness found a place on the moon.' else example end,
  translation = case when coalesce(translation,'') = '' then 'الرقّة' else translation end, emoji = case when coalesce(emoji,'') = '' then '🕊️' else emoji end
where lang = 'en' and lower(headword) = 'gentleness' and sense = '';
update public.words set tags = (select array(select distinct x from unnest(tags || array['Describing']::text[]) x order by x)),
  meaning = case when coalesce(meaning,'') = '' then 'Not easy; or not soft.' else meaning end, example = case when coalesce(example,'') = '' then 'It is hard to hide love.' else example end,
  translation = case when coalesce(translation,'') = '' then 'صعب / قاسٍ' else translation end, emoji = case when coalesce(emoji,'') = '' then '🧱' else emoji end
where lang = 'en' and lower(headword) = 'hard' and sense = '';
update public.words set tags = (select array(select distinct x from unnest(tags || array['Naming: things & places']::text[]) x order by x)),
  meaning = case when coalesce(meaning,'') = '' then 'Wanting what someone else has.' else meaning end, example = case when coalesce(example,'') = '' then 'Envy whispered in his ear.' else example end,
  translation = case when coalesce(translation,'') = '' then 'الحسد' else translation end, emoji = case when coalesce(emoji,'') = '' then '😒' else emoji end
where lang = 'en' and lower(headword) = 'envy' and sense = '';

insert into public.set_entries (id, set_id, position, kind, unit, also_units, word_id, min_age)
select md5('lovemad:' || w.id)::uuid, '00000000-0000-4000-8000-0000000072f5', x.pos, 'term', 1, '{}', w.id, 0
from (values ('Travel',1),('Suggest',2),('Game',3),('Hide-and-seek',4),('Start',5),('Eye',6),('Count',7),('Lean',8),('Tree',9),('Place',10),('Moon',11),('Hide',12),('Pile',13),('Rubbish',14),('Stone',15),('Bottom',16),('Lake',17),('Try',18),('Continue',19),('Jump',20),('Rose bush',21),('Open',22),('Breathe',23),('Pick',24),('Sharp',25),('Poke',26),('Hear',27),('Cry',28),('Cover',29),('Hand',30),('See',31),('Fix',32),('Hold',33),('Lead',34),('Blind',35),('Creativity',36),('People',37),('World',38),('Bored',39),('Idea',40),('Love',41),('Want',42),('Find',43),('Come',44),('Go',45),('Where',46),('Tired',47),('Sad',48),('Stick',49),('Help',50),('Hurt',51),('Sorry',52),('Mistake',53),('Earth',54),('Madness',55),('Laziness',56),('Lie',57),('Betrayal',58),('Close',59),('Stop',60),('Gentleness',61),('Hard',62),('Envy',63)) as x(hw, pos)
join lateral (select id from public.words where lang = 'en' and lower(headword) = lower(x.hw) order by (sense = 'action') desc, (sense = '') desc limit 1) w on true
on conflict (id) do update set position = excluded.position;

insert into public.word_partners (word_id, kind, phrase, partner, position, tags, owner_id)
select w.id, x.kind, x.phrase, x.partner, x.pos, case when x.tag is null then '{}'::text[] else array[x.tag] end, (select p.id from public.profiles p join auth.users u on u.id = p.id where u.email = 'albarq2000@hotmail.com')
from (values
  ('travel','preposition','travel around','around',4400,null),
  ('travel','adverb','travel together','together',4401,null),
  ('bored','adverb','very bored','very',4402,null),
  ('game','preposition','game of','of',4403,null),
  ('lean','preposition','lean on','on',4404,null),
  ('place','preposition','place on','on',4405,null),
  ('hide','preposition','hide in','in',4406,null),
  ('hide','preposition','hide under','under',4407,null),
  ('pile','preposition','pile of','of',4408,null),
  ('bottom','preposition','bottom of','of',4409,null),
  ('jump','preposition','jump into','into',4410,null),
  ('come','adverb','come down','down',4411,null),
  ('come','preposition','come out of','out of',4412,null),
  ('come','adverb','come close','close',4413,null),
  ('find','adverb','find first','first',4414,null),
  ('find','noun','find her','her',4415,null),
  ('find','noun','find everyone','everyone',4416,null),
  ('pick','adverb','pick up','up',4417,null),
  ('stick','adjective','sharp stick','sharp',4418,'🎨 opinion'),
  ('poke','adverb','poke wildly','wildly',4419,null),
  ('cover','preposition','cover with','with',4420,null),
  ('hurt','noun','hurt you','you',4421,null),
  ('help','noun','help me','me',4422,null),
  ('lead','noun','lead me','me',4423,null),
  ('lead','noun','lead him','him',4424,null),
  ('lake','adjective','deep lake','deep',4425,'🎨 size'),
  ('tree','adjective','big tree','big',4426,'🎨 size'),
  ('stone','adjective','heavy stone','heavy',4427,'🎨 opinion')
) as x(hw, kind, phrase, partner, pos, tag)
join lateral (select id from public.words where lang = 'en' and lower(headword) = x.hw order by (sense = 'action') desc, (sense = '') desc limit 1) w on true
on conflict (word_id, lower(phrase)) do nothing;

select (select count(*) from public.set_entries where set_id = '00000000-0000-4000-8000-0000000072f5') as words_in_box, (select count(*) from public.word_partners where position between 4400 and 4499) as partners;
