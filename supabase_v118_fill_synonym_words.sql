-- Helper Academy — v118: "strange" and "want" were empty synonym entries (no word type, no meaning). Give them a type, meaning, example, Arabic and emoji. Safe to re-run.
update public.words set tags = (select array(select distinct x from unnest(tags || array['Describing']::text[]) x order by x)),
  meaning = case when coalesce(meaning,'') = '' then 'Not usual; surprising and hard to understand.' else meaning end,
  example = case when coalesce(example,'') = '' then 'They spoke a strange language.' else example end,
  translation = case when coalesce(translation,'') = '' then 'غريب' else translation end,
  emoji = case when coalesce(emoji,'') = '' then '🌀' else emoji end
where lang = 'en' and lower(headword) = 'strange' and sense = '';
update public.words set tags = (select array(select distinct x from unnest(tags || array['Action']::text[]) x order by x)),
  meaning = case when coalesce(meaning,'') = '' then 'To wish to have or to do something.' else meaning end,
  example = case when coalesce(example,'') = '' then 'I don''t want to be alone.' else example end,
  translation = case when coalesce(translation,'') = '' then 'يريد' else translation end,
  emoji = case when coalesce(emoji,'') = '' then '🤲' else emoji end
where lang = 'en' and lower(headword) = 'want' and sense = '';
select headword, tags, meaning from public.words where lang = 'en' and lower(headword) in ('strange','want');
