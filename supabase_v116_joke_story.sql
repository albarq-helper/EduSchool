-- Helper Academy — v116: 📖 Story words: The Same Joke — new words (ask, advice, call, joke, funny) and one word box for the story. Safe to re-run.
insert into public.study_sets (id, owner_id, author_name, institution_id, subject_id, level_code, title, description, language, translation_lang, units, visibility, story_box)
select '00000000-0000-4000-8000-0000000072f3', (select p.id from public.profiles p join auth.users u on u.id = p.id where u.email = 'albarq2000@hotmail.com'), 'Ab', null, 1, 'any', '📖 Story words: The Same Joke', 'Every word for the story The Same Joke: a wise man, people with the same problems, and one funny joke told three times.', 'en', 'ar',
  '[{"u": 1, "name": "😂 The Same Joke"}]'::jsonb, 'public', 'words'
on conflict (id) do update set title = excluded.title, description = excluded.description, units = excluded.units, story_box = excluded.story_box;

insert into public.words (lang, headword, sense, meaning, example, translation, syllables, pronunciation, emoji, audio_url, author, tags, owner_id, min_age)
select 'en', x.hw, x.se, x.m, x.ex, x.ar, '', '', x.em, '', '', array[x.tag]::text[], (select p.id from public.profiles p join auth.users u on u.id = p.id where u.email = 'albarq2000@hotmail.com'), 0
from (values
  ('Ask','','To say something because you want an answer or help.','People came to ask for his advice.','يسأل / يطلب','🙋','Action'),
  ('Advice','','Words that tell you what you should do.','He gave them good advice.','نصيحة','💡','Naming: things & places'),
  ('Call','','To ask people to come to you; to say a name loudly.','He called all the people together.','ينادي / يدعو','📣','Action'),
  ('Joke','','A short funny story that makes people laugh.','He told them a funny joke.','نكتة / طُرفة','🤡','Naming: things & places'),
  ('Funny','','Making you laugh.','It was a very funny joke.','مضحك / طريف','😂','Describing')
) as x(hw, se, m, ex, ar, em, tag)
where not exists (select 1 from public.words w where w.lang = 'en' and lower(w.headword) = lower(x.hw) and w.sense = x.se);

insert into public.set_entries (id, set_id, position, kind, unit, also_units, word_id, min_age)
select md5('joke:' || w.id)::uuid, '00000000-0000-4000-8000-0000000072f3', x.pos, 'term', 1, '{}', w.id, 0
from (values ('Ask',1),('Advice',2),('Call',3),('Joke',4),('Funny',5),('Wise',6),('Man',7),('People',8),('Come',9),('Tell',10),('Problem',11),('Same',12),('Tired',13),('Laugh',14),('Smile',15),('Complain',16),('Time',17),('Day',18)) as x(hw, pos)
join lateral (select id from public.words where lang = 'en' and lower(headword) = lower(x.hw) order by (sense = '') desc limit 1) w on true
on conflict (id) do update set position = excluded.position;

insert into public.word_partners (word_id, kind, phrase, partner, position, tags, owner_id)
select w.id, x.kind, x.phrase, x.partner, x.pos, case when x.tag is null then '{}'::text[] else array[x.tag] end, (select p.id from public.profiles p join auth.users u on u.id = p.id where u.email = 'albarq2000@hotmail.com')
from (values
  ('ask','preposition','ask for','for',4200,null),
  ('ask','preposition','ask about','about',4201,null),
  ('advice','adjective','good advice','good',4202,'🎨 opinion'),
  ('advice','adjective','wise advice','wise',4203,'🎨 opinion'),
  ('call','adverb','call together','together',4204,null),
  ('call','adverb','call loudly','loudly',4205,null),
  ('joke','adjective','funny joke','funny',4206,'🎨 opinion'),
  ('joke','adjective','silly joke','silly',4207,'🎨 opinion'),
  ('joke','adjective','same joke','same',4208,null),
  ('joke','adjective','old joke','old',4209,'🎨 age'),
  ('laugh','preposition','laugh at','at',4210,null),
  ('laugh','adverb','laugh loudly','loudly',4211,null),
  ('laugh','adverb','laugh again','again',4212,null),
  ('complain','preposition','complain about','about',4213,null),
  ('complain','adverb','complain again and again','again and again',4214,null),
  ('problem','adjective','same problem','same',4215,null),
  ('problem','adjective','old problem','old',4216,'🎨 age'),
  ('tired','preposition','tired of','of',4217,null),
  ('smile','adverb','smile kindly','kindly',4218,null)
) as x(hw, kind, phrase, partner, pos, tag)
join lateral (select id from public.words where lang = 'en' and lower(headword) = x.hw order by (sense = '') desc limit 1) w on true
on conflict (word_id, lower(phrase)) do nothing;

select (select count(*) from public.set_entries where set_id = '00000000-0000-4000-8000-0000000072f3') as words_in_box, (select count(*) from public.word_partners where position between 4200 and 4299) as partners;
