-- Helper Academy — v123: 🌟 Personal traits — the other 68 words from the TeacherVision list and printable (slang, looks and grown-up words too). Nothing is left out; age rules will decide later who sees which word. Slang gets a 💬 Slang tag. Safe to re-run.
drop table if exists t123;
create temporary table t123 (hw text, cap text, m text, ex text, ar text, em text, tags text[], u int, pos int);
insert into t123 values
  ('zealous','Zealous','Very, very eager about something you believe in.','A zealous fan cheered all game.','متحمّس جدًا / متعصّب','🔥',array['Describing','Character']::text[],1,90000),
  ('able','Able','Having the skill or power to do something.','She is able to swim.','قادر','💪',array['Describing','How people look','👍 Positive trait']::text[],4,90001),
  ('angular','Angular','With sharp corners or a thin, bony shape.','An angular face.','حادّ الملامح / زاويّ','📐',array['Describing','How people look']::text[],4,90002),
  ('brawny','Brawny','Big and strong with muscles.','A brawny blacksmith.','مفتول العضلات','🏋️',array['Describing','How people look']::text[],4,90003),
  ('bulky','Bulky','Big and heavy.','A bulky coat.','ضخم','📦',array['Describing','How people look']::text[],4,90004),
  ('compact','Compact','Small and solid.','A compact little dog.','مُدمج / صغير متماسك','🧱',array['Describing','How people look']::text[],4,90005),
  ('curvy','Curvy','With a rounded, curved shape.','A curvy road; a curvy figure.','منحنٍ / ممتلئ القوام','〰️',array['Describing','How people look']::text[],4,90006),
  ('disheveled','Disheveled','Untidy, as if just out of bed.','Disheveled hair.','أشعث / غير مرتّب','😵',array['Describing','How people look','👎 Negative trait']::text[],4,90007),
  ('gaunt','Gaunt','Very thin, from hunger or illness.','A gaunt face.','هزيل / شاحب','🦴',array['Describing','How people look','👎 Negative trait']::text[],4,90008),
  ('grizzled','Grizzled','With grey hair.','A grizzled old sailor.','أشيب','👴',array['Describing','How people look']::text[],4,90009),
  ('haggard','Haggard','Looking very tired and worried.','He looked haggard after the long night.','منهَك الملامح','😩',array['Describing','How people look','👎 Negative trait']::text[],4,90010),
  ('heavyset','Heavyset','Large and broad.','A heavyset guard.','ضخم البنية','🧍',array['Describing','How people look']::text[],4,90011),
  ('hirsute','Hirsute','Very hairy.','A hirsute caveman.','كثيف الشعر','🦍',array['Describing','How people look']::text[],4,90012),
  ('hunched','Hunched','With the back bent forward.','He sat hunched over his book.','محدودب','🧎',array['Describing','How people look']::text[],4,90013),
  ('imposing','Imposing','Big and impressive.','An imposing castle.','مَهيب','🏰',array['Describing','How people look']::text[],4,90014),
  ('intricate','Intricate','Having many small parts or details.','An intricate pattern.','معقّد / دقيق التفاصيل','🧶',array['Describing','How people look']::text[],4,90015),
  ('light','Light','Not heavy; or pale in colour.','A light bag; light hair.','خفيف / فاتح','🪶',array['Describing','How people look']::text[],4,90016),
  ('lithe','Lithe','Thin, bending and moving easily.','A lithe dancer.','رشيق / ليّن','🤸',array['Describing','How people look','👍 Positive trait']::text[],4,90017),
  ('lustrous','Lustrous','Soft and shining.','Lustrous hair.','لامع','✨',array['Describing','How people look','👍 Positive trait']::text[],4,90018),
  ('pierced','Pierced','With a small hole for jewellery.','Pierced ears.','مثقوب','💎',array['Describing','How people look']::text[],4,90019),
  ('polished','Polished','Smart and elegant; shiny.','A polished speaker; polished shoes.','مصقول / أنيق','👞',array['Describing','How people look','👍 Positive trait']::text[],4,90020),
  ('prim','Prim','Very proper and neat.','A prim old lady.','متكلّف الوقار','🎀',array['Describing','How people look']::text[],4,90021),
  ('proper','Proper','Correct and polite.','Proper manners.','لائق / مهذّب','🎩',array['Describing','How people look','👍 Positive trait']::text[],4,90022),
  ('pudgy','Pudgy','A little fat.','Pudgy cheeks.','بدين قليلًا','🧸',array['Describing','How people look']::text[],4,90023),
  ('refined','Refined','Polite, elegant and well-mannered.','A refined lady.','راقٍ','🫖',array['Describing','How people look','👍 Positive trait']::text[],4,90024),
  ('scarred','Scarred','With marks from old wounds.','A scarred knee.','عليه ندوب','🩹',array['Describing','How people look']::text[],4,90025),
  ('scrawny','Scrawny','Too thin and weak-looking.','A scrawny kitten.','هزيل','🐈',array['Describing','How people look','👎 Negative trait']::text[],4,90026),
  ('sleek','Sleek','Smooth and shiny.','A sleek black cat.','أملس / انسيابي','🐆',array['Describing','How people look','👍 Positive trait']::text[],4,90027),
  ('spectacled','Spectacled','Wearing glasses.','A spectacled professor.','يلبس نظارة','👓',array['Describing','How people look']::text[],4,90028),
  ('spindly','Spindly','Long, thin and weak-looking.','Spindly legs.','طويل رفيع','🕷️',array['Describing','How people look']::text[],4,90029),
  ('spry','Spry','Active and lively, even when old.','A spry grandfather.','نشيط / خفيف الحركة','🧓',array['Describing','How people look','👍 Positive trait']::text[],4,90030),
  ('square-jawed','Square-jawed','With a strong, wide jaw.','A square-jawed hero.','عريض الفك','🦸‍♂️',array['Describing','How people look']::text[],4,90031),
  ('statuesque','Statuesque','Tall and graceful, like a statue.','A statuesque queen.','ممشوق القوام','🗽',array['Describing','How people look','👍 Positive trait']::text[],4,90032),
  ('stubby','Stubby','Short and thick.','Stubby fingers.','قصير وسميك','🥕',array['Describing','How people look']::text[],4,90033),
  ('stooped','Stooped','With the head and shoulders bent forward.','A stooped old man.','منحني الظهر','🧓',array['Describing','How people look']::text[],4,90034),
  ('strapping','Strapping','Big, tall and strong.','A strapping young farmer.','ضخم قوي','💪',array['Describing','How people look','👍 Positive trait']::text[],4,90035),
  ('sun-kissed','Sun-kissed','Warm and lightly tanned by the sun.','Sun-kissed cheeks.','لوّحته الشمس','☀️',array['Describing','How people look','👍 Positive trait']::text[],4,90036),
  ('sunburned','Sunburned','With red, sore skin from the sun.','Sunburned shoulders.','محروق من الشمس','🥵',array['Describing','How people look','👎 Negative trait']::text[],4,90037),
  ('tanned','Tanned','With skin made darker by the sun.','Tanned arms.','سمرته الشمس','🏖️',array['Describing','How people look']::text[],4,90038),
  ('tattooed','Tattooed','With pictures drawn on the skin.','A tattooed sailor.','موشوم','🖋️',array['Describing','How people look']::text[],4,90039),
  ('tousled','Tousled','Messy, as if rubbed by a hand.','Tousled hair.','منكوش','💨',array['Describing','How people look']::text[],4,90040),
  ('veiny','Veiny','With veins you can see.','Veiny hands.','بارز العروق','💪',array['Describing','How people look']::text[],4,90041),
  ('voluminous','Voluminous','Very large or full.','A voluminous dress; voluminous hair.','ضخم / كثيف','👗',array['Describing','How people look']::text[],4,90042),
  ('weather-beaten','Weather-beaten','Rough and worn by sun and wind.','A weather-beaten face.','لفحته الشمس والريح','🌬️',array['Describing','How people look']::text[],4,90043),
  ('wiry','Wiry','Thin but strong.','A wiry runner.','نحيل قوي','🧗',array['Describing','How people look','👍 Positive trait']::text[],4,90044),
  ('depressed','Depressed','Very sad for a long time.','She felt depressed after the move.','مكتئب','🌧️',array['Describing','Feelings & moods','👎 Negative trait']::text[],3,90045),
  ('romantic','Romantic','Showing love; dreamy about love.','A romantic song.','رومانسي','💌',array['Describing','Feelings & moods']::text[],3,90046),
  ('smiling','Smiling','Having a smile.','A smiling baby.','مبتسم','😊',array['Describing','Feelings & moods','👍 Positive trait']::text[],3,90047),
  ('clamorous','Clamorous','Very loud and noisy.','A clamorous crowd.','صاخب','📯',array['Describing','Character','👎 Negative trait']::text[],2,90048),
  ('flamboyant','Flamboyant','Showy and full of colour.','A flamboyant costume.','متباهٍ / لافت','🦚',array['Describing','Character']::text[],2,90049),
  ('involved','Involved','Taking part.','An involved parent.','مُشارك / منخرط','🙋',array['Describing','Character','👍 Positive trait']::text[],2,90050),
  ('liberal','Liberal','Open to new ideas and different views.','Liberal views.','متحرّر / ليبرالي','🗽',array['Describing','Character']::text[],2,90051),
  ('nonchalant','Nonchalant','Calm and not seeming to care.','A nonchalant shrug.','غير مبالٍ','🤷',array['Describing','Character']::text[],2,90052),
  ('pitiful','Pitiful','Making you feel sorry for it.','A pitiful cry.','مُثير للشفقة','🥺',array['Describing','Character','👎 Negative trait']::text[],2,90053),
  ('progressive','Progressive','Wanting new ideas and change.','A progressive school.','تقدّمي','📈',array['Describing','Character']::text[],2,90054),
  ('simple','Simple','Plain and not complicated.','A simple life.','بسيط','🌾',array['Describing','Character']::text[],2,90055),
  ('simple-minded','Simple-minded','Not able to think about hard things (can be rude).','A simple-minded plan.','ساذج','🙃',array['Describing','Character','👎 Negative trait']::text[],2,90056),
  ('unpretentious','Unpretentious','Simple; not trying to look important.','An unpretentious man.','غير متكلّف','🌿',array['Describing','Character','👍 Positive trait']::text[],2,90057),
  ('worldly','Worldly','Knowing a lot about life and the world.','A worldly traveller.','خبير بالدنيا','🌍',array['Describing','Character']::text[],2,90058),
  ('squirrely','Squirrely','Slang: restless and nervous.','The class got squirrely before the break.','قلِق / متململ (عامية)','🐿️',array['Describing','Character','👎 Negative trait','💬 Slang']::text[],2,90059),
  ('basic','Basic','Slang: ordinary and boring.','"That idea is so basic."','عادي / مبتذل (عامية)','😑',array['Describing','Character','👎 Negative trait','💬 Slang']::text[],2,90060),
  ('boorish','Boorish','Rude and bad-mannered.','Boorish behaviour.','فظّ','🐗',array['Describing','Character','👎 Negative trait']::text[],2,90061),
  ('extra','Extra','Slang: too much; over the top.','"Wearing a crown to school is so extra."','مبالغ فيه (عامية)','🎭',array['Describing','Character','👎 Negative trait','💬 Slang']::text[],2,90062),
  ('salty','Salty','Slang: upset or bitter about something small.','"He''s salty because he lost."','زعلان / حاقد (عامية)','🧂',array['Describing','Character','👎 Negative trait','💬 Slang']::text[],2,90063),
  ('thrilling','Thrilling','Very exciting.','A thrilling ride.','مثير','🎢',array['Describing','Character','👍 Positive trait']::text[],2,90064),
  ('shady','Shady','Slang: not honest; can''t be trusted.','A shady deal.','مشبوه (عامية)','🕶️',array['Describing','Character','👎 Negative trait','💬 Slang']::text[],2,90065),
  ('woke','Woke','Slang: aware of unfairness in society.','"He says he''s woke."','واعٍ بالقضايا الاجتماعية (عامية)','👁️',array['Describing','Character','💬 Slang']::text[],2,90066),
  ('grimy','Grimy','Very dirty; slang: mean or unfair.','Grimy hands.','متّسخ جدًا / دنيء (عامية)','🧽',array['Describing','Character','👎 Negative trait','💬 Slang']::text[],2,90067);

-- a word with no entry at all
insert into public.words (lang, headword, sense, meaning, example, translation, syllables, pronunciation, emoji, audio_url, author, tags, owner_id, min_age)
select 'en', x.cap, '', x.m, x.ex, x.ar, '', '', x.em, '', '', x.tags, (select p.id from public.profiles p join auth.users u on u.id = p.id where u.email = 'albarq2000@hotmail.com'), 0 from t123 x
where not exists (select 1 from public.words w where w.lang = 'en' and lower(w.headword) = x.hw);
-- a word that is already another kind (light, simple, extra, smiling…): its own describing entry
insert into public.words (lang, headword, sense, meaning, example, translation, syllables, pronunciation, emoji, audio_url, author, tags, owner_id, min_age)
select 'en', x.cap, 'describing', x.m, x.ex, x.ar, '', '', x.em, '', '', x.tags, (select p.id from public.profiles p join auth.users u on u.id = p.id where u.email = 'albarq2000@hotmail.com'), 0 from t123 x
where not exists (select 1 from public.words w where w.lang = 'en' and lower(w.headword) = x.hw and 'Describing' = any(w.tags));
-- a describing word that is already there: add the trait tags, fill what is empty
update public.words w set tags = (select array(select distinct t from unnest(w.tags || x.tags) t order by t)),
  meaning = case when coalesce(w.meaning,'') = '' then x.m else w.meaning end, example = case when coalesce(w.example,'') = '' then x.ex else w.example end,
  translation = case when coalesce(w.translation,'') = '' then x.ar else w.translation end, emoji = case when coalesce(w.emoji,'') = '' then x.em else w.emoji end
from t123 x where w.lang = 'en' and lower(w.headword) = x.hw and 'Describing' = any(w.tags);

insert into public.set_entries (id, set_id, position, kind, unit, also_units, word_id, min_age)
select md5('traits:' || w.id)::uuid, '00000000-0000-4000-8000-0000000072e3', x.pos, 'term', x.u, '{}', w.id, 0 from t123 x
join lateral (select w.id from public.words w where w.lang = 'en' and lower(w.headword) = x.hw and 'Describing' = any(w.tags) order by (w.sense = 'describing') desc, (w.sense = '') desc limit 1) w on true
on conflict (id) do update set unit = excluded.unit;

insert into public.word_partners (word_id, kind, phrase, partner, position, tags, owner_id)
select w.id, 'adverb', 'very ' || x.hw, 'very', 6400 + x.pos - 90000, '{}'::text[], (select p.id from public.profiles p join auth.users u on u.id = p.id where u.email = 'albarq2000@hotmail.com') from t123 x
join lateral (select w.id from public.words w where w.lang = 'en' and lower(w.headword) = x.hw and 'Describing' = any(w.tags) order by (w.sense = 'describing') desc, (w.sense = '') desc limit 1) w on true
where x.u in (1, 2, 3)
on conflict (word_id, lower(phrase)) do nothing;

drop table if exists t123;
select (select count(*) from public.set_entries where set_id = '00000000-0000-4000-8000-0000000072e3') as words_in_box, (select count(*) from public.words where '💬 Slang' = any(tags)) as slang_words;
