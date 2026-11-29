-- Helper Academy — v110: remember which words have already been checked for partners (adverbs, adjectives, little words),
-- so the AI is asked only once per word and the answer is kept in word_partners for everyone.
create table if not exists public.word_partner_checks (
  word_id uuid primary key references public.words(id) on delete cascade,
  checked_at timestamptz not null default now(),
  source text not null default 'ai',
  found int not null default 0,
  owner_id uuid default auth.uid()
);
alter table public.word_partner_checks enable row level security;
drop policy if exists "partner checks readable" on public.word_partner_checks;
create policy "partner checks readable" on public.word_partner_checks for select to anon, authenticated using (true);
drop policy if exists "partner checks by word owner" on public.word_partner_checks;
create policy "partner checks by word owner" on public.word_partner_checks for all to authenticated
  using (public.is_admin() or exists (select 1 from public.words w where w.id = word_id and w.owner_id = auth.uid()))
  with check (public.is_admin() or exists (select 1 from public.words w where w.id = word_id and w.owner_id = auth.uid()));
grant select on public.word_partner_checks to anon, authenticated;
grant insert, update, delete on public.word_partner_checks to authenticated;

-- words filled by the hand-written list in v109 count as checked
insert into public.word_partner_checks (word_id, source, found)
select p.word_id, 'list', count(*) from public.word_partners p where p.kind = 'adverb' and p.position between 900 and 1100 group by p.word_id
on conflict (word_id) do nothing;

select count(*) as checked_words from public.word_partner_checks;
