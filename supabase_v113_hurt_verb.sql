-- Helper Academy — v113: "hurt" is a doing word too (He hurts people), not only a describing word. Safe to re-run.
update public.words set tags = (select array(select distinct x from unnest(tags || array['Action']::text[]) x order by x))
where id = (select id from public.words where lang = 'en' and lower(headword) = 'hurt' order by (sense = '') desc limit 1);
select headword, tags from public.words where lang = 'en' and lower(headword) = 'hurt';
