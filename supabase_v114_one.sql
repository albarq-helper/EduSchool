-- Helper Academy — v114: "one" as a naming word (the one you feed, the red one), in the Two Wolves story box. Safe to re-run.
insert into public.words (lang, headword, sense, meaning, example, translation, syllables, pronunciation, emoji, audio_url, author, tags, owner_id, min_age)
select 'en', 'One', 'thing', 'A word we use instead of saying a naming word again: the red one, the one I like.', 'The one you feed the most will win.', 'الذي / الواحد', '', '', '☝️', '', '', array['Naming: things & places']::text[],
  (select p.id from public.profiles p join auth.users u on u.id = p.id where u.email = 'albarq2000@hotmail.com'), 0
where not exists (select 1 from public.words w where w.lang = 'en' and lower(w.headword) = 'one' and w.sense = 'thing');
insert into public.set_entries (id, set_id, position, kind, unit, also_units, word_id, min_age)
select md5('twowolves:' || w.id)::uuid, '00000000-0000-4000-8000-0000000072f1', 58, 'term', 1, '{}', w.id, 0
from public.words w where w.lang = 'en' and lower(w.headword) = 'one' and w.sense = 'thing'
on conflict (id) do nothing;
select count(*) as words_in_box from public.set_entries where set_id = '00000000-0000-4000-8000-0000000072f1';
