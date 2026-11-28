-- Helper Academy — v107: two more meanings of "make up" (put on cosmetics; become friends again). Safe to re-run.
insert into public.words (lang, headword, sense, meaning, example, translation, syllables, pronunciation, emoji, literal, literal_tr, equivalent, tags, owner_id)
select 'en', 'Make up', v.s, v.m, v.e, v.a, '', '', v.j, '', '', '', array['Phrasal verb','Action','Ways of moving']::text[], 'b558b8ee-2ab1-43ca-8778-db03f4bf5f38'::uuid
from (values
  ('meaning 2', 'To put cosmetics on your face.', 'Mum is [making up] her face before the party.', 'تضع المكياج', '💄'),
  ('meaning 3', 'To become friends again after an argument.', 'They had a fight, but they [made up] the next day.', 'يتصالحان بعد خلاف', '🤝')
) as v(s, m, e, a, j)
where not exists (select 1 from public.words w where w.lang = 'en' and lower(w.headword) = 'make up' and w.sense = v.s);

insert into public.set_entries (id, set_id, position, kind, unit, also_units, word_id)
select x.id::uuid, '00000000-0000-4000-8000-00000000f4a5'::uuid, x.k, 'term', 1, '{}', w.id
from (values ('00000000-0000-4000-8000-0001f4a59001', 9001, 'meaning 2'), ('00000000-0000-4000-8000-0001f4a59002', 9002, 'meaning 3')) as x(id, k, sn)
join public.words w on w.lang = 'en' and lower(w.headword) = 'make up' and w.sense = x.sn
on conflict (id) do nothing;

select count(*) as make_up_meanings from public.words where lower(headword) = 'make up' and 'Phrasal verb' = any(tags);
