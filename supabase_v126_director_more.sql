-- =====================================================================
-- Helper Academy — v126: Director's Toolbox — 8 more film words (40 → 48):
--   bullet time, freeze frame, time-lapse, handheld (camera moves) · Dutch angle (angle) · silhouette (light)
--   · wipe, flashback (transitions). Each has a meaning, an example, Arabic, an emoji and its "film" instruction
--   for the video AI in the Director's Studio. Safe to re-run.
-- =====================================================================
insert into public.words (lang, headword, sense, meaning, example, translation, syllables, pronunciation, emoji, film, tags, owner_id)
select 'en', v.h, '', v.m, v.e, v.t, '', '', v.j, v.f, v.tg, (select p.id from public.profiles p join auth.users u on u.id = p.id where u.email = 'albarq2000@hotmail.com')
from (values
  ('Bullet time', 'Time almost stops, and the camera sweeps around the frozen moment.', 'Show Love''s jump into the rose bush in [bullet time].', 'زمن الرصاصة (تجميد الحركة مع دوران الكاميرا)', '🌀', 'bullet time: the action freezes in mid-air while the camera sweeps smoothly around the frozen moment, then time speeds up again', array['Camera','Film & music','🎬 Camera move']::text[]),
  ('Freeze frame', 'The picture stops completely, like a photo.', 'End on a [freeze frame] of everyone jumping.', 'تجميد الصورة', '⏸️', 'freeze frame: the picture stops completely and holds still like a photograph', array['Camera','Film & music','🎬 Camera move']::text[]),
  ('Time-lapse', 'Hours pass in a few seconds: clouds race, a flower opens.', 'A [time-lapse] of the sun going down over the city.', 'تسريع الزمن', '⏩', 'time-lapse: hours pass in seconds, clouds racing across the sky and light changing quickly', array['Camera','Film & music','🎬 Camera move']::text[]),
  ('Handheld', 'The camera feels carried by a person, moving gently with them.', 'Use a [handheld] camera as she walks through the market.', 'كاميرا محمولة باليد', '🤳', 'handheld camera that gently follows the character, natural and close, slight movement', array['Camera','Film & music','🎬 Camera move']::text[]),
  ('Dutch angle', 'The camera is tilted, so the world looks crooked, strange or scary.', 'A [Dutch angle] when the ghost appears.', 'زاوية مائلة', '📐', 'Dutch angle: the camera is tilted sideways so the horizon is crooked, uneasy and strange', array['Camera','Film & music','🎬 Camera angle']::text[]),
  ('Silhouette', 'A dark shape in front of a bright light, like a person against the sunset.', 'The hero''s [silhouette] on the hill at sunset.', 'ظِلّ داكن (سيلويت)', '🌄', 'silhouette: the character is a dark shape against a bright sky or light behind them', array['Camera','Film & music','🎬 Light & weather']::text[]),
  ('Wipe', 'The new picture slides across the screen and pushes the old one away.', '[Wipe] from the school to the beach.', 'انتقال بالمسح', '↔️', 'wipe transition: the next scene slides across the screen and replaces the old one', array['Camera','Film & music','🎬 Transitions']::text[]),
  ('Flashback', 'Jumping back to something that happened before.', 'A [flashback] to when the king was a little boy.', 'استرجاع (العودة إلى الماضي)', '⏪', 'flashback to the past: softer, faded, dreamy colours, as a memory', array['Camera','Film & music','🎬 Transitions']::text[])
) as v(h, m, e, t, j, f, tg)
on conflict (lang, lower(headword), sense) do update set film = excluded.film;

insert into public.set_entries (id, set_id, position, kind, unit, also_units, word_id)
select x.id::uuid, '00000000-0000-4000-8000-00000000d1ec', x.k, 'term', x.u, '{}', w.id
from (values
  ('00000000-0000-4000-8000-0001d1ec0029', 41, 3, 'bullet time'),
  ('00000000-0000-4000-8000-0001d1ec002a', 42, 3, 'freeze frame'),
  ('00000000-0000-4000-8000-0001d1ec002b', 43, 3, 'time-lapse'),
  ('00000000-0000-4000-8000-0001d1ec002c', 44, 3, 'handheld'),
  ('00000000-0000-4000-8000-0001d1ec002d', 45, 2, 'dutch angle'),
  ('00000000-0000-4000-8000-0001d1ec002e', 46, 4, 'silhouette'),
  ('00000000-0000-4000-8000-0001d1ec002f', 47, 5, 'wipe'),
  ('00000000-0000-4000-8000-0001d1ec0030', 48, 5, 'flashback')
) as x(id, k, u, hw)
join public.words w on w.lang = 'en' and lower(w.headword) = x.hw and w.sense = ''
on conflict (id) do nothing;

update public.study_sets set description = 'How film directors talk: shot sizes, camera angles and moves (even bullet time!), light, transitions and music moods.'
where id = '00000000-0000-4000-8000-00000000d1ec';

select count(*) as words_in_toolbox from public.set_entries where set_id = '00000000-0000-4000-8000-00000000d1ec';
