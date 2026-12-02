-- =====================================================================
-- Helper Academy — v128: 🧩 Topics, part 2
--   • curators can save translations of topics and thinking traps (content_translations kinds 'topic' and 'fallacy')
--   • book_counts(): items per book for the book reader
--   • Arabic for the 12 thinking traps and the first topics — shown only through the 🌍 My languages option
-- Safe to re-run. Run AFTER v127.
-- =====================================================================
drop policy if exists "curator edits topic translations" on public.content_translations;
create policy "curator edits topic translations" on public.content_translations for all to authenticated
  using (kind in ('topic','fallacy') and public.can_curate()) with check (kind in ('topic','fallacy') and public.can_curate());
grant insert, update, delete on public.content_translations to authenticated;

create or replace function public.book_counts()
returns table (book_id uuid, items bigint, reviewed bigint, flagged bigint, kinds jsonb)
language sql stable set search_path = public as $$
  select x.book_id, sum(x.n), sum(x.r), sum(x.f), jsonb_object_agg(x.kind, x.n)
  from (select bi.book_id, bi.kind, count(*) n, count(*) filter (where bi.status = 'reviewed') r, count(*) filter (where jsonb_array_length(bi.flags) > 0) f
        from public.book_items bi group by bi.book_id, bi.kind) x
  group by x.book_id;
$$;
grant execute on function public.book_counts() to authenticated;

insert into public.content_translations (kind, ref, field, lang, text, source, status) values
  ('fallacy','two-wrongs','name','ar','الخطأ لا يُصلَح بخطأ','ai','draft'),
  ('fallacy','two-wrongs','kid_explain','ar','أن ترد الأذى بأذى لا يمحو الخطأ الأول، بل يصنع مشكلتين.','ai','draft'),
  ('fallacy','two-wrongs','say_it','ar','كان مخطئًا حين أوقع برجي، لكن إيقاع برجه خطأ أيضًا، وعندها تصير عندنا مشكلتان.','ai','draft'),
  ('fallacy','bandwagon','name','ar','الكل يفعل ذلك','ai','draft'),
  ('fallacy','bandwagon','kid_explain','ar','كثرة من يفعلون الشيء لا تجعله صوابًا.','ai','draft'),
  ('fallacy','bandwagon','say_it','ar','كثرة من يفعلونه تعني أنه منتشر، لا أنه صحيح.','ai','draft'),
  ('fallacy','ad-hominem','name','ar','مهاجمة الشخص بدل فكرته','ai','draft'),
  ('fallacy','ad-hominem','kid_explain','ar','الشتيمة لا تجيب عمّا قاله الشخص.','ai','draft'),
  ('fallacy','ad-hominem','say_it','ar','لا أوافق على الفكرة لسبب واضح، لا بسبب من قالها.','ai','draft'),
  ('fallacy','jumping-to-conclusions','name','ar','القفز إلى الاستنتاج','ai','draft'),
  ('fallacy','jumping-to-conclusions','kid_explain','ar','أن تحكم على شيء بدليل قليل جدًا. مرة واحدة لا تعني دائمًا.','ai','draft'),
  ('fallacy','jumping-to-conclusions','say_it','ar','ليس عندي دليل بعد. ما الذي قد يفسّر ما حدث غير ذلك؟','ai','draft'),
  ('fallacy','mind-reading','name','ar','قراءة الأفكار','ai','draft'),
  ('fallacy','mind-reading','kid_explain','ar','أن تكون متأكدًا مما يفكر فيه غيرك دون أن تسأله.','ai','draft'),
  ('fallacy','mind-reading','say_it','ar','أنا أخمّن فقط ما تفكر فيه، فلأسألها.','ai','draft'),
  ('fallacy','straw-man','name','ar','تحريف الكلام','ai','draft'),
  ('fallacy','straw-man','kid_explain','ar','أن تغيّر ما قاله الآخر إلى شيء أسهل في الرد عليه.','ai','draft'),
  ('fallacy','straw-man','say_it','ar','هل تقصد…؟ دعني أتأكد قبل أن أجيب.','ai','draft'),
  ('fallacy','slippery-slope','name','ar','المنحدر الزلق','ai','draft'),
  ('fallacy','slippery-slope','kid_explain','ar','أن تقول إن خطوة صغيرة ستؤدي حتمًا إلى كارثة دون أن تبيّن السبب.','ai','draft'),
  ('fallacy','slippery-slope','say_it','ar','ما الذي سيحدث بعدها فعلًا على الأرجح؟','ai','draft'),
  ('fallacy','false-choice','name','ar','خياران فقط','ai','draft'),
  ('fallacy','false-choice','kid_explain','ar','أن تتظاهر بأن هناك خيارين فقط، والخيارات أكثر.','ai','draft'),
  ('fallacy','false-choice','say_it','ar','هل هناك طريق ثالث؟','ai','draft'),
  ('fallacy','appeal-to-fear','name','ar','التخويف بدل الإثبات','ai','draft'),
  ('fallacy','appeal-to-fear','kid_explain','ar','كون الشيء مخيفًا ليس دليلًا على أنه صحيح.','ai','draft'),
  ('fallacy','appeal-to-fear','say_it','ar','يبدو هذا مخيفًا، لكن أين الدليل؟','ai','draft'),
  ('fallacy','appeal-to-authority','name','ar','لأن شخصًا مشهورًا قاله','ai','draft'),
  ('fallacy','appeal-to-authority','kid_explain','ar','قول شخص مشهور أو قوي ليس سببًا كافيًا وحده.','ai','draft'),
  ('fallacy','appeal-to-authority','say_it','ar','ما السبب نفسه، بعيدًا عمّن قاله؟','ai','draft'),
  ('fallacy','false-cause','name','ar','حدث قبله، إذن هو السبب','ai','draft'),
  ('fallacy','false-cause','kid_explain','ar','ما حدث قبل الشيء ليس دائمًا سببه.','ai','draft'),
  ('fallacy','false-cause','say_it','ar','هل يمكن أن يكون هناك سبب آخر؟','ai','draft'),
  ('fallacy','tu-quoque','name','ar','وأنت فعلتها أيضًا','ai','draft'),
  ('fallacy','tu-quoque','kid_explain','ar','خطأ غيري لا يجعل خطئي مقبولًا.','ai','draft'),
  ('fallacy','tu-quoque','say_it','ar','معك حق، فعلتها أنا أيضًا، وكانت خطأ مع ذلك.','ai','draft'),
  ('topic','feelings','name','ar','المشاعر','ai','draft'),
  ('topic','anger','name','ar','الغضب','ai','draft'),
  ('topic','anger.losing-temper','name','ar','فقدان السيطرة على الغضب','ai','draft'),
  ('topic','people','name','ar','التعامل مع الناس','ai','draft'),
  ('topic','self-awareness','name','ar','الوعي بالذات','ai','draft'),
  ('topic','perspective-taking','name','ar','رؤية الأمور من مكان الآخر','ai','draft'),
  ('topic','accountability','name','ar','تحمّل المسؤولية','ai','draft'),
  ('topic','relationships','name','ar','العلاقات','ai','draft'),
  ('topic','first-impressions','name','ar','الانطباع الأول','ai','draft'),
  ('topic','fallacies','name','ar','فخاخ التفكير','ai','draft')
on conflict (kind, ref, field, lang) do update set text = excluded.text where public.content_translations.source <> 'manual';

select count(*) as trap_and_topic_translations from public.content_translations where kind in ('topic','fallacy');
