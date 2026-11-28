-- Helper Academy — v108: Science subject + "Human Body Lab" set (hormone & liver simulator at body.html). Safe to re-run.
insert into public.subjects (name, icon, sort) values ('Science','flask-conical',30) on conflict (name) do nothing;
insert into public.study_sets (id, owner_id, author_name, institution_id, subject_id, level_code, title, description, language, translation_lang, units, visibility, story_box)
select '00000000-0000-4000-8000-00000000b0d1', (select p.id from public.profiles p join auth.users u on u.id = p.id where u.email = 'albarq2000@hotmail.com'), 'Ab', null, (select id from public.subjects where name='Science'), 'any', 'Human Body Lab',
  'Hormones, the thyroid and the liver: words you need, plus a body simulator with sliders, lab report and cases.',
  'en', 'ar', '[{"u": 1, "name": "Hormones & glands"},{"u": 2, "name": "Body & health"}]'::jsonb, 'public', 'words'
on conflict (id) do update set title = excluded.title, description = excluded.description, units = excluded.units, subject_id = excluded.subject_id;
insert into public.words (lang, headword, sense, meaning, example, translation, syllables, pronunciation, emoji, tags, owner_id)
select 'en', v.h, '', v.m, v.e, v.t, v.s, '', v.j, array['Naming: things & places','Health & body']::text[], (select p.id from public.profiles p join auth.users u on u.id = p.id where u.email = 'albarq2000@hotmail.com')
from (values
  ('Hormone','A chemical messenger made by a gland that tells parts of the body what to do.','Your body makes a [hormone] that helps you grow.','هرمون','hor-mone','🧪'),
  ('Testosterone','A hormone that builds muscle and deepens the voice. Everyone makes it; men make more.','[Testosterone] helps muscles and bones grow strong.','هرمون التستوستيرون','tes-tos-ter-one','💪'),
  ('Estrogen','A group of hormones that guide the growth of the body in girls and women and control the monthly cycle.','[Estrogen] also keeps bones strong.','هرمون الإستروجين','es-tro-gen','🌸'),
  ('Progesterone','A hormone that prepares the womb for a baby after an egg is released.','[Progesterone] rises in the second half of the cycle.','هرمون البروجسترون','pro-ges-ter-one','🌙'),
  ('Thyroid','A butterfly-shaped gland in the neck that controls how fast the body works.','The [thyroid] makes the hormone that sets your energy.','الغدة الدرقية','thy-roid','🦋'),
  ('Pituitary gland','A pea-sized gland under the brain that sends messages to other glands.','The [pituitary gland] is the master gland.','الغدة النخامية','pi-tu-i-tar-y gland','🧠'),
  ('Gland','A body part that makes and releases a substance, such as a hormone.','A [gland] in the neck makes thyroid hormone.','غدة','gland','⚙️'),
  ('Liver','A large organ that cleans the blood, makes bile and stores energy.','The [liver] is on the right side of your belly.','الكبد','liv-er','🟤'),
  ('Enzyme','A protein that speeds up a chemical reaction in the body.','An [enzyme] in saliva starts digesting bread.','إنزيم','en-zyme','🧬'),
  ('Metabolism','All the chemical reactions that turn food into energy and keep the body alive.','A fast [metabolism] burns energy quickly.','الأيض (التمثيل الغذائي)','me-tab-o-lism','🔥'),
  ('Puberty','The time when a child''s body changes into an adult body.','Voices change during [puberty].','البلوغ','pu-ber-ty','🌱'),
  ('Muscle','Body tissue that tightens and relaxes to make the body move.','Exercise makes a [muscle] stronger.','عضلة','mus-cle','💪'),
  ('Heart rate','How many times the heart beats in one minute.','Your [heart rate] goes up when you run.','معدل ضربات القلب','heart rate','💓'),
  ('Symptom','A sign that something may be wrong in the body, which you feel or notice.','A fever is a [symptom] of infection.','عَرَض (مرضي)','symp-tom','🤒'),
  ('Diagnosis','The decision about what illness someone has, after looking at symptoms and tests.','The doctor''s [diagnosis] was a thyroid problem.','تشخيص','di-ag-no-sis','🩺'),
  ('Side effect','An unwanted effect of a medicine, besides the one it is meant to have.','A common [side effect] of this medicine is sleepiness.','أثر جانبي','side ef-fect','💊'),
  ('Reference range','The range of lab results found in most healthy people.','His result was inside the [reference range].','المدى المرجعي','ref-er-ence range','📏'),
  ('Blood test','A lab check of a small sample of blood to measure what it contains.','The nurse took a [blood test] this morning.','فحص دم','blood test','🩸')) as v(h, m, e, t, s, j)
on conflict (lang, lower(headword), sense) do nothing;
insert into public.set_entries (id, set_id, position, kind, unit, also_units, word_id)
select ('00000000-0000-4000-8000-0001b0d1'||lpad(to_hex(x.k),4,'0'))::uuid, '00000000-0000-4000-8000-00000000b0d1', x.k, 'term', x.u, '{}', w.id
from (values
  (1, 1, 'hormone'),
  (2, 1, 'testosterone'),
  (3, 1, 'estrogen'),
  (4, 1, 'progesterone'),
  (5, 1, 'thyroid'),
  (6, 1, 'pituitary gland'),
  (7, 1, 'gland'),
  (8, 1, 'liver'),
  (9, 1, 'enzyme'),
  (10, 1, 'metabolism'),
  (11, 2, 'puberty'),
  (12, 2, 'muscle'),
  (13, 2, 'heart rate'),
  (14, 2, 'symptom'),
  (15, 2, 'diagnosis'),
  (16, 2, 'side effect'),
  (17, 2, 'reference range'),
  (18, 2, 'blood test')) as x(k,u,h)
join public.words w on w.lang='en' and lower(w.headword)=x.h and w.sense=''
on conflict (id) do nothing;
select (select count(*) from public.set_entries where set_id='00000000-0000-4000-8000-00000000b0d1') as terms;
