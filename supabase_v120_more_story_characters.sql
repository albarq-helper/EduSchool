-- Helper Academy — v120: a story can hold more characters with their full personality notes (Love and Madness has 8). Was ≤ 12 characters and ≤ 8000 characters of text. Safe to re-run.
alter table public.stories drop constraint if exists stories_characters_check;
alter table public.stories add constraint stories_characters_check
  check (jsonb_typeof(characters) = 'array' and jsonb_array_length(characters) <= 16 and length(characters::text) <= 40000);
select conname, pg_get_constraintdef(oid) from pg_constraint where conname = 'stories_characters_check';
