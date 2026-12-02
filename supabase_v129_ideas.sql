-- =====================================================================
-- Helper Academy — v129: 💡 Ideas — one idea, many sources.
-- The same advice ("be patient", "question the beliefs you inherited") is said by many books, posts, quotes and
-- characters. Each IDEA is stored ONCE, in neutral words, as a topic of kind 'idea'; every source that says it links
-- to it with the role 'says_it'. Sources are never copied into each other; they are bound to the shared idea.
--   topics.kind      'theme' (Anger, Mindset…) or 'idea' (one neutral statement that sources can share)
--   books.kind       book · post · article · video · talk · collection — any source, not only books
--   role 'says_it'   "this source states this idea"
-- Plus the first example: a post on inherited beliefs (Wittgenstein, "A picture held us captive") split into its
-- parts, five shared ideas, and two new thinking traps. Safe to re-run. Run AFTER v128.
-- =====================================================================
alter table public.topics add column if not exists kind text not null default 'theme';
alter table public.topics drop constraint if exists topics_kind_check;
alter table public.topics add constraint topics_kind_check check (kind in ('theme','idea'));

alter table public.books add column if not exists kind text not null default 'book';
alter table public.books drop constraint if exists books_kind_check;
alter table public.books add constraint books_kind_check check (kind in ('book','post','article','video','talk','collection'));
alter table public.books add column if not exists source_url text not null default '';

alter table public.topic_links drop constraint if exists topic_links_role_check;
alter table public.topic_links add constraint topic_links_role_check check (role in ('word','idiom','quote','advice','video','practice','right_choice','wrong_choice',
  'fallacy','example_bad','example_wise','read_more','story','related','says_it'));

-- how many different sources say each idea (for the topic list)
create or replace function public.idea_sources(p_topic text)
returns table (sources bigint, says bigint)
language sql stable set search_path = public as $$
  select count(distinct coalesce(bi.book_id::text, l.item_type || ':' || l.item_ref)), count(*)
  from public.topic_links l left join public.book_items bi on l.item_type = 'book_item' and bi.id::text = l.item_ref
  where l.topic = p_topic and l.role = 'says_it' and (l.status = 'reviewed' or public.can_curate());
$$;
grant execute on function public.idea_sources(text) to authenticated;

-- 1) a theme and five shared ideas ----------------------------------------------------------------------------------
insert into public.topics (key, parent, kind, name, kid_line, icon, position) values
  ('mindset', null, 'theme', 'Mindset and beliefs', 'The ideas in your head that decide how you see yourself and the world.', '🧠', 30),
  ('idea.question-inherited-beliefs', 'mindset', 'idea', 'Beliefs you grew up with are not facts — check them',
   'Some ideas you learned when you were small may not be true. It is OK to look at them again.', '💡', 31),
  ('idea.live-your-own-life', 'mindset', 'idea', 'Live the life you really want, not only the one you were told to want',
   'Ask yourself: do I want this, or was I only told I should?', '💡', 32),
  ('idea.mistakes-are-allowed', 'mindset', 'idea', 'Mistakes are allowed; there is no perfect answer',
   'Thinking and thinking will not make you perfect. Mistakes are part of learning.', '💡', 33),
  ('idea.be-yourself-to-be-loved', 'mindset', 'idea', 'You don''t have to give up who you are to be loved',
   'Saying yes to everything to be liked is not the same as being loved.', '💡', 34),
  ('idea.make-your-goals-your-own', 'mindset', 'idea', 'Make sure your goals are really yours',
   'Before you run faster, check you are running where you want to go.', '💡', 35)
on conflict (key) do update set parent = excluded.parent, kind = excluded.kind, name = excluded.name, kid_line = excluded.kid_line, icon = excluded.icon, position = excluded.position;

-- the ideas sit next to the themes they belong to as well
insert into public.topic_links (topic, item_type, item_ref, role, weight, status) values
  ('self-awareness', 'topic', 'idea.question-inherited-beliefs', 'related', 5, 'reviewed'),
  ('self-awareness', 'topic', 'idea.live-your-own-life', 'related', 4, 'reviewed'),
  ('relationships', 'topic', 'idea.be-yourself-to-be-loved', 'related', 4, 'reviewed'),
  ('perspective-taking', 'topic', 'idea.question-inherited-beliefs', 'related', 3, 'reviewed')
on conflict do nothing;

-- 2) two thinking traps that point 5 of the post names ----------------------------------------------------------------
insert into public.fallacies (key, icon, name, aka, kid_explain, example, say_it, position) values
  ('all-or-nothing', '⚫', 'All or nothing', 'Black-and-white thinking', 'Seeing only two ends — perfect or useless — with nothing in between.', '"If I fail one test, I''m a failure."', 'One mistake is one mistake. It doesn''t make me a failure.', 13),
  ('should-rules', '📏', 'Must and should rules', 'Should statements', 'Living by hard rules like "I must always…" that nobody ever checked.', '"I must never disappoint anyone."', 'Is this rule really true, or did I just learn it?', 14)
on conflict (key) do update set icon = excluded.icon, name = excluded.name, aka = excluded.aka, kid_explain = excluded.kid_explain, example = excluded.example, say_it = excluded.say_it, position = excluded.position;
insert into public.topics (key, parent, kind, name, kid_line, icon, position)
select 'fallacy.' || f.key, 'fallacies', 'theme', f.name, f.kid_explain, f.icon, 90 + f.position from public.fallacies f where f.key in ('all-or-nothing','should-rules')
on conflict (key) do update set name = excluded.name, kid_line = excluded.kid_line, icon = excluded.icon;
insert into public.topic_links (topic, item_type, item_ref, role, weight, status) values
  ('fallacy.all-or-nothing', 'fallacy', 'all-or-nothing', 'fallacy', 10, 'reviewed'),
  ('fallacy.should-rules', 'fallacy', 'should-rules', 'fallacy', 10, 'reviewed'),
  ('idea.question-inherited-beliefs', 'fallacy', 'all-or-nothing', 'fallacy', 6, 'reviewed'),
  ('idea.question-inherited-beliefs', 'fallacy', 'should-rules', 'fallacy', 7, 'reviewed'),
  ('idea.mistakes-are-allowed', 'fallacy', 'all-or-nothing', 'fallacy', 6, 'reviewed'),
  ('idea.mistakes-are-allowed', 'fallacy', 'should-rules', 'fallacy', 5, 'reviewed')
on conflict do nothing;
insert into public.content_translations (kind, ref, field, lang, text, source, status) values
  ('fallacy','all-or-nothing','name','ar','كل شيء أو لا شيء','ai','draft'),
  ('fallacy','all-or-nothing','kid_explain','ar','أن ترى طرفين فقط، كامل أو لا قيمة له، ولا شيء بينهما.','ai','draft'),
  ('fallacy','all-or-nothing','say_it','ar','الخطأ الواحد خطأ واحد، ولا يجعلني فاشلًا.','ai','draft'),
  ('fallacy','should-rules','name','ar','قواعد «يجب» الصارمة','ai','draft'),
  ('fallacy','should-rules','kid_explain','ar','أن تعيش بقواعد صارمة مثل «يجب أن أكون دائمًا…» لم يراجعها أحد.','ai','draft'),
  ('fallacy','should-rules','say_it','ar','هل هذه القاعدة صحيحة فعلًا، أم أنني تعلّمتها فقط؟','ai','draft'),
  ('topic','mindset','name','ar','العقلية والقناعات','ai','draft'),
  ('topic','idea.question-inherited-beliefs','name','ar','القناعات الموروثة ليست حقائق، راجعها','ai','draft'),
  ('topic','idea.live-your-own-life','name','ar','عِش الحياة التي تريدها، لا التي قيل لك أن تريدها','ai','draft'),
  ('topic','idea.mistakes-are-allowed','name','ar','الخطأ مسموح، ولا توجد إجابة مثالية','ai','draft'),
  ('topic','idea.be-yourself-to-be-loved','name','ar','لست مضطرًا للتخلي عن نفسك لتستحق الحب','ai','draft'),
  ('topic','idea.make-your-goals-your-own','name','ar','تأكد أن أهدافك أهدافك فعلًا','ai','draft')
on conflict (kind, ref, field, lang) do update set text = excluded.text where public.content_translations.source <> 'manual';

-- 3) the first source: the post Ab shared (private until opened; English lines are short summaries, not translations)
insert into public.books (id, kind, title, title_en, author, lang, rights, public) values
  ('00000000-0000-4000-8000-0000000129b0', 'post', 'السجن الأخطر: 5 طرق لمراجعة القيود الذهنية', 'The most dangerous prison: 5 ways to question inherited beliefs', 'Shared post (author not given)', 'ar', 'unknown', false)
on conflict (id) do update set kind = excluded.kind, title = excluded.title, title_en = excluded.title_en, author = excluded.author;

insert into public.book_items (id, key, book_id, kind, item_number, title, body, tags, needs_review, content_status, status) values
  ('00000000-0000-4000-8000-0000000129b1', 'prison-intro', '00000000-0000-4000-8000-0000000129b0', 'principle', 0,
   '{"en":"A picture held us captive","ar":"السجن الأخطر هو الذي تعيش داخله دون أن تدرك أنك سجين"}',
   jsonb_build_object('en', 'Wittgenstein wrote in Philosophical Investigations (1953): "A picture held us captive." We grow up inside ideas from family, school and society until we can no longer tell them apart from reality, and then we defend beliefs we never chose.',
     'ar', E'السجن الأخطر هو الذي تعيش داخله دون أن تدرك أنك سجين.\n\nتحدث الفيلسوف النمساوي لودفيغ فيتغنشتاين عن فكرة عميقة تساعدنا على فهم الطريقة التي يمكن أن تصبح بها تصوراتنا عن العالم قيود على تفكيرنا.\n\nففي كتابه «تحقيقات فلسفية»، المنشور عام 1953، كتب:\n\n«لقد أسرنا تصوّر».\n\nقد يعيش الإنسان داخل منظومة من الأفكار والمعتقدات التي ورثها عن أسرته ومدرسته ومجتمعه، حتى تصبح مألوفة لدرجة أنه لا يعود قادر على التمييز بينها وبين الواقع نفسه.\n\nتتعلم منذ طفولتك كيف ينبغي أن تتصرف، وكيف يجب أن تبدو، وما الذي يجعلك ناجح، وما الذي يجعلك جدير بالحب والتقدير.\n\nثم تكبر وأنت تدافع عن تصورات لم تخترها بوعي.'),
   '{self-awareness,mindset}', false, 'verbatim_pasted', 'draft'),
  ('00000000-0000-4000-8000-0000000129b2', 'prison-1-inner-conflict', '00000000-0000-4000-8000-0000000129b0', 'principle', 1,
   '{"en":"1. Understand where your inner conflict comes from","ar":"افهم أسباب صراعك الداخلي"}',
   jsonb_build_object('en', 'Part of inner conflict comes from the gap between what you really want and what you learned you should want. Rules like "I must be perfect to be loved" turn life into a constant test. Ask: am I living the life I want, or the one I was told to live?',
     'ar', E'قد ينشأ جزء من صراعك النفسي نتيجة التناقض بين ما تريده فعلًا، وما تعلمت أنه يجب عليك أن تريده.\n\nفعندما تؤمن بأفكار مثل:\n\n• يجب أن أكون مثالي حتى يحبني الآخرون.\n• يجب أن أكون ناجح حتى أشعر بقيمتي.\n• يجب ألا أخيّب توقعات أحد.\n\nفإنك تحوّل حياتك إلى اختبار مستمر لإثبات جدارتك.\n\nاسأل نفسك:\nهل أعيش الحياة التي أريدها، أم الحياة التي تعلمت أنه ينبغي عليّ أن أعيشها؟'),
   '{self-awareness,mindset}', false, 'verbatim_pasted', 'draft'),
  ('00000000-0000-4000-8000-0000000129b3', 'prison-2-overthinking', '00000000-0000-4000-8000-0000000129b0', 'principle', 2,
   '{"en":"2. Ask why you overthink","ar":"تساءل عن أسباب تفكيرك المفرط"}',
   jsonb_build_object('en', 'Overthinking is often a way to avoid mistakes and control outcomes. But life has no model answers. You may not need to think more; you may need to drop the rule that mistakes are not allowed.',
     'ar', E'أحيانًا يكون الإفراط في التفكير محاولة مستمرة لتجنب الأخطاء والسيطرة على النتائج والحصول على الشعور بالأمان.\n\nتحاول اتخاذ القرار المثالي، واختيار الكلمات المثالية، والتصرف بالطريقة المثالية.\n\nلكن المشكلة أن الحياة لا تمتلك إجابات نموذجية، ولا يمكنك التحكم في جميع نتائجها.\n\nربما لا تحتاج إلى التفكير أكثر، بل إلى مراجعة القاعدة التي تجعلك تعتقد أن الخطأ غير مسموح به.'),
   '{mindset}', false, 'verbatim_pasted', 'draft'),
  ('00000000-0000-4000-8000-0000000129b4', 'prison-3-pleasing', '00000000-0000-4000-8000-0000000129b0', 'principle', 3,
   '{"en":"3. Review your need to please everyone","ar":"راجع حاجتك المستمرة إلى إرضاء الآخرين"}',
   jsonb_build_object('en', 'Some of us learn early that love has to be earned by putting others first, until we know what everyone wants except ourselves. You do not have to give up who you are to deserve love.',
     'ar', E'قد يتعلم الإنسان منذ طفولته أن الحصول على الحب والقبول يتطلب منه تقديم احتياجات الآخرين على احتياجاته الشخصية.\n\nومع مرور الوقت، يصبح بارعًا في فهم ما يريده الجميع، لكنه يجد صعوبة في معرفة ما يريده هو.\n\nاسأل نفسك:\n\n• كم مرة وافقت على شيء لا أريده خوفًا من الرفض؟\n• كم مرة أخفيت رأيي الحقيقي حتى لا أخسر أحدًا؟\n• كم قرار اتخذته لإرضاء الآخرين على حساب نفسي؟\n\nليس مطلوب منك أن تتخلى عن شخصيتك حتى تستحق الحب.'),
   '{relationships,mindset}', false, 'verbatim_pasted', 'draft'),
  ('00000000-0000-4000-8000-0000000129b5', 'prison-4-goals', '00000000-0000-4000-8000-0000000129b0', 'principle', 4,
   '{"en":"4. Ask why you get more done but enjoy life less","ar":"تساءل عن سبب زيادة إنتاجيتك وانخفاض استمتاعك بالحياة"}',
   jsonb_build_object('en', 'You can be organised and productive and still feel life lacks meaning, because the goals may not be yours. Before finding a faster way to your goals, check they really are your goals.',
     'ar', E'قد تكون منظم ومنضبط ومنتج للغاية، ومع ذلك تشعر بأن حياتك تفتقر إلى المعنى.\n\nلأنك ربما أصبحت بارعًا في تحقيق أهداف لا تعبّر عن رغباتك الحقيقية.\n\nوالنتيجة:\n\n• إنتاجية مرتفعة.\n• إنجازات متزايدة.\n• شعور منخفض بالرضا.\n• إرهاق نفسي مستمر.\n\nقبل أن تبحث عن طريقة أسرع للوصول إلى أهدافك، تأكد أولًا من أنها أهدافك فعلًا.\n\nفليس كل تقدم يقودك إلى المكان الذي تريد الوصول إليه.'),
   '{mindset}', false, 'verbatim_pasted', 'draft'),
  ('00000000-0000-4000-8000-0000000129b6', 'prison-5-assumptions', '00000000-0000-4000-8000-0000000129b0', 'principle', 5,
   '{"en":"5. Re-examine the assumptions your life is built on","ar":"أعد النظر في الافتراضات التي بنيت حياتك عليها"}',
   jsonb_build_object('en', 'Beliefs like "if I rest I am lazy" or "if I fail I lose my worth" are not facts; they formed from past experiences and can be replaced with more balanced views. Questions to start: how do I define success apart from what others expect? What would I choose if I were not trying to prove anything?',
     'ar', E'تأمل هذه القناعات:\n\n• إذا استرحت، فأنا شخص كسول.\n• إذا فشلت، فقد فقدت قيمتي.\n• إذا رفضني الآخرون، فهذا يعني أنني غير جدير بالحب.\n\n• النجاح يعني إثبات نفسي للجميع.\n• يجب أن أحصل على موافقة الآخرين قبل اتخاذ قراراتي.\n\nهذه ليست حقائق مطلقة، بل معتقدات قد تكون تشكّلت نتيجة تجارب سابقة وظروف اجتماعية ونفسية.\n\nويمكنك مراجعتها واستبدالها بتصورات أكثر توازن.\n\nابدأ بطرح هذه الأسئلة على نفسك:\n\n1- كيف أعرّف النجاح بعيدًا عن توقعات المجتمع؟\n\n2- ماذا يعني الحب إذا لم أكن مضطرًا إلى إثبات جدارتي باستمرار؟\n\n3- كيف سأعيش لو توقفت عن الخوف من أحكام الآخرين؟\n\n4- ماذا سأختار لو لم أكن أحاول إثبات شيء لأحد؟\n\n5- ما القناعات التي ورثتها ولم أفكر يومًا في مراجعتها؟'),
   '{self-awareness,mindset}', false, 'verbatim_pasted', 'draft'),
  ('00000000-0000-4000-8000-0000000129b7', 'prison-takeaway', '00000000-0000-4000-8000-0000000129b0', 'principle', 6,
   '{"en":"The takeaway","ar":"الخلاصة المستفادة"}',
   jsonb_build_object('en', 'Deep self-development is not only changing behaviour but reviewing the ideas that drive it. Sometimes you need a different angle, not more effort; the prison may be built from ideas you took to be facts. Question to discuss: which belief from childhood turned out to hold you back?',
     'ar', E'أحد أعمق أشكال تطوير الذات ليس تغيير سلوكك فحسب، بل مراجعة المفاهيم التي تتحكم في هذا السلوك.\n\nقد تقضي سنوات في محاولة تحسين حياتك، بينما تكمن المشكلة في تعريفك للحياة الجيدة من الأساس.\n\nلا تحتاج دائمًا إلى بذل المزيد من الجهد، فقد تحتاج إلى النظر إلى الأمور من زاوية مختلفة.\n\nويبدأ التحول الحقيقي عندما تمتلك الشجاعة للتخلي عن التصورات القديمة، حتى وإن لم تتشكل تصوراتك الجديدة بعد.\n\nفربما يكون السجن الذي تحاول الهروب منه مبنيًا من أفكار اعتدت اعتبارها حقائق.\n\nسؤال للنقاش:\n\nما القناعة التي ورثتها منذ طفولتك، ثم اكتشفت مع مرور السنوات أنها كانت قيد يمنعك من عيش الحياة التي تريدها؟'),
   '{self-awareness,mindset}', false, 'verbatim_pasted', 'draft')
on conflict (id) do update set title = excluded.title, body = excluded.body, tags = excluded.tags, item_number = excluded.item_number;

insert into public.topic_tags (tag, en, ar, topic) values ('mindset', 'Mindset', 'العقلية', 'mindset')
on conflict (tag) do update set topic = coalesce(public.topic_tags.topic, excluded.topic);

-- 4) bind each part of the post to the shared ideas (the post is ONE source; each idea can collect many more) --------
insert into public.topic_links (topic, item_type, item_ref, role, weight, status) values
  ('idea.question-inherited-beliefs', 'book_item', '00000000-0000-4000-8000-0000000129b1', 'says_it', 6, 'reviewed'),
  ('idea.question-inherited-beliefs', 'book_item', '00000000-0000-4000-8000-0000000129b6', 'says_it', 8, 'reviewed'),
  ('idea.question-inherited-beliefs', 'book_item', '00000000-0000-4000-8000-0000000129b7', 'says_it', 5, 'reviewed'),
  ('idea.live-your-own-life', 'book_item', '00000000-0000-4000-8000-0000000129b2', 'says_it', 8, 'reviewed'),
  ('idea.mistakes-are-allowed', 'book_item', '00000000-0000-4000-8000-0000000129b3', 'says_it', 8, 'reviewed'),
  ('idea.be-yourself-to-be-loved', 'book_item', '00000000-0000-4000-8000-0000000129b4', 'says_it', 8, 'reviewed'),
  ('idea.make-your-goals-your-own', 'book_item', '00000000-0000-4000-8000-0000000129b5', 'says_it', 8, 'reviewed')
on conflict do nothing;

-- the same ideas already said elsewhere on the site: Social Skills principles that state them
insert into public.topic_links (topic, item_type, item_ref, role, weight, status) values
  ('idea.be-yourself-to-be-loved', 'social_move', 'pressure', 'says_it', 5, 'draft'),
  ('idea.be-yourself-to-be-loved', 'social_move', 'sayno', 'says_it', 4, 'draft'),
  ('idea.mistakes-are-allowed', 'social_move', 'criticism', 'says_it', 4, 'draft')
on conflict do nothing;

select (select count(*) from public.topics where kind = 'idea') as ideas,
       (select count(*) from public.topic_links where role = 'says_it') as says_it_links,
       (select count(*) from public.book_items where book_id = '00000000-0000-4000-8000-0000000129b0') as post_parts;
