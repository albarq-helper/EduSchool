-- Helper Academy — v112: 📖 Story words: The Two Wolves — the missing everyday words for the story, plus one word box with every word the story uses.
-- New words (man, wolf, hill, fire, sit, fight, win…), little words / describing words / how words for them. Safe to re-run.
insert into public.study_sets (id, owner_id, author_name, institution_id, subject_id, level_code, title, description, language, translation_lang, units, visibility, story_box)
select '00000000-0000-4000-8000-0000000072f1', (select p.id from public.profiles p join auth.users u on u.id = p.id where u.email = 'albarq2000@hotmail.com'), 'Ab', null, 1, 'any', '📖 Story words: The Two Wolves', 'Every word for the story The Two Wolves: a young man, a wise man, two wolves, a fire on a hill, and the choices we feed.', 'en', 'ar',
  '[{"u": 1, "name": "🐺 The Two Wolves"}]'::jsonb, 'public', 'words'
on conflict (id) do update set title = excluded.title, description = excluded.description, units = excluded.units, story_box = excluded.story_box;

insert into public.words (lang, headword, sense, meaning, example, translation, syllables, pronunciation, emoji, audio_url, author, tags, owner_id, min_age)
select 'en', x.hw, '', x.m, x.ex, x.ar, '', '', x.em, '', '', array[x.tag]::text[], (select p.id from public.profiles p join auth.users u on u.id = p.id where u.email = 'albarq2000@hotmail.com'), 0
from (values
  ('Man','A grown-up boy: an adult male person.','A young man walked up the hill.','رجل','👨','Naming: people'),
  ('People','More than one person: men, women and children.','He wanted to help people.','ناس','👥','Naming: people'),
  ('Wolf','A wild animal like a big dog that lives and hunts in a group.','The wolf howled at the moon.','ذئب','🐺','Naming: things & places'),
  ('Hill','A high piece of land, smaller than a mountain.','They walked up a quiet hill.','تلّة','⛰️','Naming: things & places'),
  ('Fire','Hot flames that give light and heat.','He sat by a small fire.','نار','🔥','Naming: things & places'),
  ('Star','A tiny bright light in the night sky.','He looked at the stars.','نجمة','⭐','Naming: things & places'),
  ('Stick','A long thin piece of wood from a tree.','He put a stick on the fire.','عود / غصن','🪵','Naming: things & places'),
  ('Day','The time from morning to night; also one 24-hour turn.','They fight every day.','يوم','🌞','Naming: things & places'),
  ('Evening','The end of the day, when the sun goes down.','One evening, he visited his friend.','مساء','🌇','Naming: things & places'),
  ('Problem','Something that is hard and needs to be solved.','I have a problem.','مشكلة','🧩','Naming: things & places'),
  ('Breath','The air you take into your body and let out.','He took a deep breath.','نَفَس','🌬️','Naming: things & places'),
  ('Word','A sound or a group of letters that means something.','Every kind word helps.','كلمة','💬','Naming: things & places'),
  ('Choice','Something you pick from two or more things.','Every good choice feeds the good wolf.','اختيار','🔀','Naming: things & places'),
  ('Heart','The part inside your chest that pumps blood; also where feelings live.','He has a kind heart.','قلب','❤️','Naming: things & places'),
  ('Way','How you do something; also a road to a place.','That is the way to win.','طريقة / طريق','🛤️','Naming: things & places'),
  ('Sit','To rest on a chair or the ground with your back straight up.','The wise man was sitting by the fire.','يجلس','🪑','Action'),
  ('Visit','To go and see a person or a place.','He went to visit the wise man.','يزور','🚪','Action'),
  ('Fight','To try to hurt or beat someone; to battle.','The two wolves fight every day.','يتقاتل / يتصارع','🤼','Action'),
  ('Win','To be the best and beat the others in a game or a fight.','Which wolf will win?','يفوز / ينتصر','🏆','Action'),
  ('Put','To place something somewhere.','He put a stick on the fire.','يضع','🫳','Action'),
  ('Feed','To give food to a person or an animal.','Feed the good wolf.','يُطعم','🍖','Action'),
  ('Think','To use your mind to have ideas or decide.','He thought for a long time.','يفكّر','🤔','Action'),
  ('Understand','To know what something means.','Then he understood.','يفهم','💡','Action'),
  ('Choose','To pick one from two or more things.','He chose carefully.','يختار','👆','Action'),
  ('Say','To speak words.','"Please help me," he said.','يقول','🗣️','Action'),
  ('Thank','To tell someone you are happy about what they did.','He thanked the wise man.','يشكر','🙏','Action'),
  ('Young','Not old: in the early part of life.','A young man came to the hill.','شاب / صغير السن','🧒','Describing'),
  ('Old','Having lived for a long time.','The wise old man smiled.','عجوز / قديم','👴','Describing'),
  ('Bad','Not good: wrong or unkind.','The bad wolf is angry.','سيئ','👎','Describing'),
  ('Upset','Unhappy and worried because something went wrong.','He hurts people when he is upset.','منزعج','😣','Describing'),
  ('Deep','Going far down or far in; also strong (a deep breath).','He took a deep breath.','عميق','🕳️','Describing'),
  ('Long','Going on for a lot of time or a big distance.','He thought for a long time.','طويل','📏','Describing')
) as x(hw, m, ex, ar, em, tag)
where not exists (select 1 from public.words w where w.lang = 'en' and lower(w.headword) = lower(x.hw));

insert into public.set_entries (id, set_id, position, kind, unit, also_units, word_id, min_age)
select md5('twowolves:' || w.id)::uuid, '00000000-0000-4000-8000-0000000072f1', x.pos, 'term', 1, '{}', w.id, 0
from (values ('Man',1),('People',2),('Wolf',3),('Hill',4),('Fire',5),('Star',6),('Stick',7),('Day',8),('Evening',9),('Problem',10),('Breath',11),('Word',12),('Choice',13),('Heart',14),('Way',15),('Sit',16),('Visit',17),('Fight',18),('Win',19),('Put',20),('Feed',21),('Think',22),('Understand',23),('Choose',24),('Say',25),('Thank',26),('Young',27),('Old',28),('Bad',29),('Upset',30),('Deep',31),('Long',32),('Walk',33),('Look',34),('Tell',35),('Help',36),('Take',37),('Smile',38),('Have',39),('Make',40),('Lie',41),('Hurt',42),('Quiet',43),('Wise',44),('Small',45),('Kind',46),('Good',47),('Honest',48),('Patient',49),('Angry',50),('Jealous',51),('Selfish',52),('Truth',53),('Time',54),('Answer',55),('Voice',56),('Stop',57)) as x(hw, pos)
join lateral (select id from public.words where lang = 'en' and lower(headword) = lower(x.hw) order by (sense = '') desc limit 1) w on true
on conflict (id) do update set position = excluded.position;

insert into public.word_partners (word_id, kind, phrase, partner, position, tags, owner_id)
select w.id, x.kind, x.phrase, x.partner, x.pos, case when x.tag is null then '{}'::text[] else array[x.tag] end, (select p.id from public.profiles p join auth.users u on u.id = p.id where u.email = 'albarq2000@hotmail.com')
from (values
  ('walk','preposition','walk up','up',4000,null),
  ('walk','preposition','walk to','to',4001,null),
  ('walk','preposition','walk into','into',4002,null),
  ('sit','preposition','sit by','by',4003,null),
  ('sit','preposition','sit on','on',4004,null),
  ('sit','preposition','sit next to','next to',4005,null),
  ('look','preposition','look at','at',4006,null),
  ('look','preposition','look for','for',4007,null),
  ('put','preposition','put on','on',4008,null),
  ('put','preposition','put in','in',4009,null),
  ('tell','preposition','tell about','about',4010,null),
  ('think','preposition','think about','about',4011,null),
  ('think','preposition','think for','for',4012,null),
  ('fight','preposition','fight with','with',4013,null),
  ('fight','preposition','fight inside','inside',4014,null),
  ('care','preposition','care about','about',4015,null),
  ('choose','adverb','choose carefully','carefully',4016,null),
  ('choose','adverb','choose wisely','wisely',4017,null),
  ('say','adverb','say kindly','kindly',4018,null),
  ('say','adverb','say quietly','quietly',4019,null),
  ('say','adverb','say angrily','angrily',4020,null),
  ('think','adverb','think hard','hard',4021,null),
  ('think','adverb','think carefully','carefully',4022,null),
  ('feed','adverb','feed well','well',4023,null),
  ('fight','adverb','fight hard','hard',4024,null),
  ('take','noun','take a deep breath','a deep breath',4025,null),
  ('feed','noun','feed the wolf','the wolf',4026,null),
  ('man','adjective','wise man','wise',4027,'🎨 opinion'),
  ('man','adjective','kind man','kind',4028,'🎨 opinion'),
  ('man','adjective','young man','young',4029,'🎨 age'),
  ('man','adjective','old man','old',4030,'🎨 age'),
  ('man','adjective','tall man','tall',4031,'🎨 size'),
  ('wolf','adjective','good wolf','good',4032,'🎨 opinion'),
  ('wolf','adjective','bad wolf','bad',4033,'🎨 opinion'),
  ('wolf','adjective','angry wolf','angry',4034,'🎨 opinion'),
  ('wolf','adjective','big wolf','big',4035,'🎨 size'),
  ('wolf','adjective','grey wolf','grey',4036,'🎨 colour'),
  ('wolf','adjective','white wolf','white',4037,'🎨 colour'),
  ('hill','adjective','quiet hill','quiet',4038,'🎨 opinion'),
  ('hill','adjective','high hill','high',4039,'🎨 size'),
  ('hill','adjective','small hill','small',4040,'🎨 size'),
  ('hill','adjective','green hill','green',4041,'🎨 colour'),
  ('fire','adjective','warm fire','warm',4042,'🎨 opinion'),
  ('fire','adjective','small fire','small',4043,'🎨 size'),
  ('fire','adjective','big fire','big',4044,'🎨 size'),
  ('star','adjective','bright star','bright',4045,'🎨 opinion'),
  ('star','adjective','tiny star','tiny',4046,'🎨 size'),
  ('stick','adjective','dry stick','dry',4047,'🎨 opinion'),
  ('stick','adjective','long stick','long',4048,'🎨 size'),
  ('breath','adjective','deep breath','deep',4049,'🎨 size'),
  ('word','adjective','kind word','kind',4050,'🎨 opinion'),
  ('word','adjective','angry word','angry',4051,'🎨 opinion'),
  ('choice','adjective','good choice','good',4052,'🎨 opinion'),
  ('choice','adjective','bad choice','bad',4053,'🎨 opinion'),
  ('answer','adjective','honest answer','honest',4054,'🎨 opinion'),
  ('time','adjective','long time','long',4055,'🎨 size'),
  ('evening','adjective','quiet evening','quiet',4056,'🎨 opinion'),
  ('evening','adjective','cold evening','cold',4057,'🎨 opinion'),
  ('problem','adjective','big problem','big',4058,'🎨 size'),
  ('problem','adjective','small problem','small',4059,'🎨 size')
) as x(hw, kind, phrase, partner, pos, tag)
join lateral (select id from public.words where lang = 'en' and lower(headword) = x.hw order by (sense = '') desc limit 1) w on true
on conflict (word_id, lower(phrase)) do nothing;

select (select count(*) from public.set_entries where set_id = '00000000-0000-4000-8000-0000000072f1') as words_in_box, (select count(*) from public.word_partners where position between 4000 and 4099) as partners;
