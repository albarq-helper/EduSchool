-- Helper Academy — v111: grouped describing words (size, colour, what kind…) and doing words for "Car", as the first example.
-- Other naming words get the same groups from the AI the first time they are opened (js/partnerfill.js).
insert into public.word_partners (word_id, kind, phrase, partner, position, tags, owner_id)
select w.id, x.kind, x.phrase, x.partner, x.pos, x.tags,
  (select p.id from public.profiles p join auth.users u on u.id = p.id where u.email = 'albarq2000@hotmail.com')
from (values
  ('adjective','beautiful car','beautiful',3000,array['🎨 opinion']),
  ('adjective','luxurious car','luxurious',3001,array['🎨 opinion']),
  ('adjective','fancy car','fancy',3002,array['🎨 opinion']),
  ('adjective','cool car','cool',3003,array['🎨 opinion']),
  ('adjective','big car','big',3004,array['🎨 size']),
  ('adjective','small car','small',3005,array['🎨 size']),
  ('adjective','tiny car','tiny',3006,array['🎨 size']),
  ('adjective','new car','new',3007,array['🎨 age']),
  ('adjective','old car','old',3008,array['🎨 age']),
  ('adjective','red car','red',3009,array['🎨 colour']),
  ('adjective','black car','black',3010,array['🎨 colour']),
  ('adjective','white car','white',3011,array['🎨 colour']),
  ('adjective','blue car','blue',3012,array['🎨 colour']),
  ('adjective','Japanese car','Japanese',3013,array['🎨 origin']),
  ('adjective','German car','German',3014,array['🎨 origin']),
  ('adjective','sports car','sports',3015,array['🎨 type']),
  ('adjective','family car','family',3016,array['🎨 type']),
  ('adjective','racing car','racing',3017,array['🎨 type']),
  ('adjective','toy car','toy',3018,array['🎨 type']),
  ('verb','drive a car','drive',3019,'{}'::text[]),
  ('verb','buy a car','buy',3020,'{}'::text[]),
  ('verb','sell a car','sell',3021,'{}'::text[]),
  ('verb','ride in a car','ride in',3022,'{}'::text[]),
  ('verb','park a car','park',3023,'{}'::text[]),
  ('verb','wash a car','wash',3024,'{}'::text[]),
  ('verb','fix a car','fix',3025,'{}'::text[])
) as x(kind, phrase, partner, pos, tags)
join public.words w on w.lang = 'en' and w.headword = 'Car' and w.sense = ''
on conflict (word_id, lower(phrase)) do update set tags = excluded.tags;
insert into public.word_partner_checks (word_id, source, found)
select id, 'list', 30 from public.words where lang = 'en' and headword = 'Car' and sense = ''
on conflict (word_id) do nothing;
