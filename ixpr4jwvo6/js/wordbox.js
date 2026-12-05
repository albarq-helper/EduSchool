/* 🧱 Sentence box for naming words (nouns) and describing words (adjectives) — grammar by taste.
   Nouns:      There is a cat · There are two cats · I have some milk · This is a cat · These are cats  (a / the / this / some / any / much / many / a few / a little …)
   Describing: Rover is fast · very fast · faster than Max · the fastest in the class · as fast as Max · too fast · fast enough
   Every change shows a small 🧩 chip; tapping it opens one line of rule in English and Arabic. Uses window.Tense for agreement (am / is / are …). */
(function () {
  "use strict";
  const T = window.Tense;
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const clean = w => String(w || "").replace(/\s*\(.*\)\s*$/, "").trim();
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  // ---------- naming words ----------
  const UNC = new Set(("water milk juice tea coffee rice bread sugar salt money homework advice information news music furniture luggage weather rain snow air " +
    "love happiness sadness anger fear time work help knowledge courage patience honesty kindness wisdom food fruit hair paper chocolate cheese meat soup butter oil sand " +
    "grass traffic fun peace health jealousy envy pride shame trust respect confidence equality equity guidance support compassion empathy gratitude laziness boredom").split(" "));
  const IRRP = { people: "people", police: "police", child: "children", man: "men", woman: "women", person: "people", foot: "feet", tooth: "teeth", mouse: "mice", goose: "geese", sheep: "sheep", fish: "fish", deer: "deer",
    species: "species", leaf: "leaves", knife: "knives", wife: "wives", life: "lives", half: "halves", shelf: "shelves", wolf: "wolves", potato: "potatoes", tomato: "tomatoes", hero: "heroes", ox: "oxen" };
  const countable = (w, tags) => { const lw = clean(w).toLowerCase(); if (UNC.has(lw)) return false;
    if (/(ness|ity|ism|hood|dom)$/.test(lw) && !/(city|activity|community|university|opportunity)$/.test(lw)) return false;
    if ((tags || []).some(t => /^Feelings/.test(t)) && !(tags || []).some(t => /^Naming: people/.test(t))) return false; return true; };
  const plural = w => { const lw = clean(w).toLowerCase(); if (IRRP[lw]) return IRRP[lw]; const last = lw.split(" ").pop(); return IRRP[last] ? lw.replace(/\S+$/, IRRP[last]) : T.PL(lw); };
  // naming words: first HOW MANY (one · many · a number), then WHICH (a / the / my / this …) — the choices fit the number, so "an car" or "a cars" can't happen
  const NUMW = { 2: "two", 3: "three", 4: "four", 5: "five", 6: "six", 7: "seven", 8: "eight", 9: "nine", 10: "ten" };
  const POSS = [["my", "my"], ["your", "your"], ["his", "his"], ["her", "her"], ["its", "its"], ["our", "our"], ["their", "their"]];
  const ASK = [["which", "which"], ["what", "what"]];
  const WH1 = [["a", "a / an"], ["the", "the"], ["another", "another"], ["first", "the first"], ["second", "the second"], ["last", "the last"]].concat(POSS, [["this", "this"], ["that", "that"], ["every", "every"]]);
  const WHM = [["", "—"], ["the", "the"]].concat(POSS, [["these", "these"], ["those", "those"], ["some", "some"], ["any", "any"], ["many", "many"], ["afew", "a few"], ["alot", "a lot of"], ["all", "all the"], ["no", "no"]]);
  const WHN = [["", "—"], ["the", "the"]].concat(POSS, [["these", "these"], ["those", "those"]]);
  const WHU = [["some", "some"], ["the", "the"]].concat(POSS, [["this", "this"], ["that", "that"], ["any", "any"], ["much", "much"], ["alittle", "a little"], ["alot", "a lot of"], ["no", "no"]]);
  const detLab = d => /^c:/.test(d || "") ? d.slice(2).replace(/^The /, "the ") + "'s" : ({ afew: "a few", alittle: "a little", alot: "a lot of", all: "all the", first: "the first", second: "the second", last: "the last" })[d] ?? d;
  // older saved boxes kept the number inside det ("two", "these"…)
  const norm = st => { if (st.num != null) return st;
    const d = st.det || ""; if (d === "two" || d === "three") { st.num = d === "two" ? "2" : "3"; st.det = ""; }
    else st.num = ["these", "those", "some", "any", "many", "afew", "alot", "no"].includes(d) ? "many" : "1"; return st; };
  const whichList = (st, c) => (!c ? WHU : st.num === "1" ? WH1 : st.num === "many" ? WHM : WHN).concat(ASK);
  const detNow = (st, c) => { norm(st); const L = whichList(st, c), d = st.det || ""; return /^c:/.test(d) || L.some(x => x[0] === d && (d || L[0][0] === "")) ? d : L[0][0]; };
  const isMany = (st, c) => !!c && norm(st).num !== "1";
  function nounPhrase(word, st, c, neg, q) {
    let d = detNow(st, c); const n = clean(word).toLowerCase();
    if ((neg || q) && d === "some") d = "any";
    if (neg && d === "no") d = "any";
    if (!c) return j(detLab(d), n);
    if (st.num === "1") return d === "a" ? `${T.AN(n)} ${n}` : j(detLab(d), n);
    return j(detLab(d), NUMW[st.num] || "", plural(word));
  }
  const PERSON = [["i", "I"], ["you", "you"], ["he", "he"], ["she", "she"], ["it", "it"], ["we", "we"], ["they", "they"]];
  const whoName = (p, cast) => /^(c|n1|n2):/.test(p) ? p.replace(/^(c|n1|n2):/, "") : (PERSON.find(x => x[0] === p) || PERSON[3])[1];
  const who3 = p => /^(c|n1):/.test(p) || p === "he" || p === "she" || p === "it";

  // ---------- the "be" sentence engine: the same times, not / asking, can / must / should / might, tags and telling-to as the doing-word box ----------
  const BE_K = ["pastperf", "usedto", "past", "presperf", "present", "goingto", "future", "futureperf"];
  const TI = k => (T.TENSES || []).find(t => t.k === k) || { k, name: k, ico: "•", z: "now", lv: 1, sig: [], when: "" };
  const NEGC = { am: "am not", is: "isn't", are: "aren't", was: "wasn't", were: "weren't", has: "hasn't", have: "haven't", had: "hadn't", will: "won't", did: "didn't", does: "doesn't", do: "don't",
    can: "can't", could: "couldn't", must: "mustn't", should: "shouldn't", might: "might not" };
  const MIDW = new Set(["always", "usually", "often", "sometimes", "never", "already", "just"]);
  const beDepth = () => { try { const s = +localStorage.getItem("tenseDepth"); if (s) return s; } catch (e) {} return 2; };
  const beTimes = d => BE_K.filter(k => TI(k).lv <= d);
  // the helper word (aux) and what follows it; ds = works like a normal verb with do / does / did in not and asking
  function beParts(k, p, md) {
    const am = p === "i" ? "am" : who3(p) ? "is" : "are", was = p === "i" || who3(p) ? "was" : "were", has = who3(p) ? "has" : "have", dO = who3(p) ? "does" : "do", past = TI(k).z === "past";
    if (md) {
      if (md === "can") return past ? { aux: "could", rest: "be" } : { aux: "can", rest: "be" };
      if (md === "must") return past ? { ds: 1, aux: "did", tell: "had to be", base: "have to be" } : { aux: "must", rest: "be" };
      if (md === "haveto") return past ? { ds: 1, aux: "did", tell: "had to be", base: "have to be" } : { ds: 1, aux: dO, tell: has + " to be", base: "have to be" };
      if (md === "sure") return past ? { aux: "must", rest: "have been", negAux: "can't" } : { aux: "must", rest: "be", negAux: "can't" };
      return past ? { aux: md, rest: "have been" } : { aux: md, rest: "be" };   // should, might
    }
    return { pastperf: { aux: "had", rest: "been" }, usedto: { ds: 1, aux: "did", tell: "used to be", base: "use to be" }, past: { aux: was, rest: "" }, presperf: { aux: has, rest: "been" },
      present: { aux: am, rest: "" }, goingto: { aux: am, rest: "going to be" }, future: { aux: "will", rest: "be" }, futureperf: { aux: "will", rest: "have been" } }[k] || { aux: am, rest: "" };
  }
  const j = (...a) => a.filter(Boolean).join(" ");
  // subj: the words before the verb; p: who it agrees with; X: what comes after "be"; tagPr: the pronoun for a tag
  function beSentence(subj, p, X, o) {
    const P = beParts(o.k, p, o.md), mid = MIDW.has(o.when) ? o.when : "", end = mid ? "" : o.when || "";
    if (o.imp) return cap(j(o.neg ? "Don't be" : "Be", X, end)) + "!";
    const negA = P.negAux || NEGC[P.aux] || P.aux + " not";
    if (o.q) {
      const lead = o.neg && !/ /.test(negA) ? negA : P.aux, nt = o.neg && / /.test(negA) ? "not" : "";
      return cap(j(lead, subj, nt, mid, P.ds ? P.base : P.rest, X, end)) + "?";
    }
    let s;
    if (P.ds) s = o.neg ? j(subj, NEGC[P.aux], mid, P.base, X, end) : j(subj, mid, P.tell, X, end);
    else s = o.neg ? j(subj, negA, mid, P.rest, X, end) : j(subj, P.aux, mid, P.rest, X, end);
    if (o.tag && o.tagPr && o.md !== "sure") { const ta = o.neg ? P.aux : P.aux === "am" ? "aren't" : NEGC[P.aux] || P.aux + "n't"; return cap(s) + `, ${ta} ${o.tagPr === "i" ? "I" : o.tagPr}?`; }
    return cap(s) + ".";
  }
  const tagOf = (p, cast) => { if (/^c:/.test(p)) { const c = (cast || []).find(x => "c:" + x.name === p); return c && T.prOf ? T.prOf(c) : "they"; } return p; };
  const KT = st => st.k || st.t || "present";
  // ✨ a dictionary partner that contains the word takes its place: rain → heavy rain, exhausted → completely exhausted
  const hasW = (x, w) => { const ws = [clean(w).toLowerCase(), plural(w).toLowerCase()]; return ws.some(y => new RegExp(`(^|\\s)${y.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(\\s|$)`, "i").test(x)); };
  // the order English puts describing words in: a lovely big old round red Japanese metal sports car
  const ORDER = ["opinion", "size", "age", "shape", "colour", "origin", "material", "type"];
  const ORDER_LAB = { opinion: ["💬", "What do you think?"], size: ["📏", "Size"], age: ["⏳", "Age"], shape: ["🔷", "Shape"], colour: ["🎨", "Colour"], origin: ["🌍", "Where from?"], material: ["🧱", "Made of"], type: ["🏷️", "What kind?"] };
  const catOf = (tags) => { const t = (tags || []).find(x => /^🎨\s/.test(x)); return t ? String(t).replace(/^🎨\s*/, "").toLowerCase() : ""; };
  function withPartner(n, word, partners, cats) {   // n: "car" or "cars" → "big red sports car(s)"
    const ps = (partners || []).filter(x => hasW(x, word) && !/^(a|an)\s/i.test(x)); if (!ps.length) return n;
    const w = clean(word).toLowerCase(), forms = new Set([w, plural(word).toLowerCase(), "a", "an", "the", "some"]);
    const adj = ps.map((p, i) => ({ i, c: (cats || {})[String(p).toLowerCase()] || "", x: String(p).split(/\s+/).filter(y => !forms.has(y.toLowerCase())).join(" ") })).filter(a => a.x);   // keeps capitals: Japanese
    adj.sort((a, b) => ((ORDER.indexOf(a.c) + 1 || 1.5) - (ORDER.indexOf(b.c) + 1 || 1.5)) || a.i - b.i);
    // two or more words of the same kind of feeling go together with "and": wonderful and kind people · kind, honest and patient people
    const out = []; for (let i = 0; i < adj.length; ) { let e = i; while (adj[e + 1] && adj[e + 1].c && adj[e + 1].c === adj[i].c && adj[i].c === "opinion") e++;
      const g = adj.slice(i, e + 1).map(a => a.x); out.push(g.length < 2 ? g[0] : g.slice(0, -1).join(", ") + " and " + g[g.length - 1]); i = e + 1; }
    return [...out, n].join(" ");
  }
  const reArt = np => np.replace(/^(a|an) (\S+)/i, (m, a, x) => `${T.AN(x)} ${x}`);
  function nounSentence(word, st, o) {
    o = o || {}; const c = st.c, k = KT(st), neg = !!st.neg, q = !!st.q, md = st.md || "", when = st.when || "";
    norm(st);
    const PT = ["this", "that", "these", "those"], stN = st.frame && PT.includes(st.det) ? { ...st, det: "" } : st;
    const many = isMany(st, c), n1 = many ? plural(word) : clean(word).toLowerCase(), np0 = nounPhrase(word, stN, c, neg, q);
    const np = reArt(np0.replace(new RegExp(`${n1.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`), withPartner(n1, word, o.partners, o.cats)));
    const amt = (o.partners || []).find(x => hasW(x, word) && /^(a|an)\s/i.test(x)), np2 = amt && !many && !neg && !q ? reArt(String(amt).toLowerCase()) : np;
    const extra = (o.partners || []).filter(x => x && !hasW(x, word)).join(" "), tail = extra ? " " + extra : "";
    if (!st.frame) return q ? cap((st.and ? "and " : "") + np2 + tail) + "?" : np2 + tail;   // "And the second wolf?"   // a short question: "The second wolf?"
    if (st.frame === "point") {   // This is a car · These are my red cars (is / are follow the number)
      const far = st.ptr === "that" || st.ptr === "those", ptr = many ? (far ? "those" : "these") : (far ? "that" : "this");
      return beSentence(ptr, many ? "they" : "it", np2 + tail, { k, md, neg, q, when, tag: st.tag && md !== "might" && md !== "sure", tagPr: many ? "they" : "it" });
    }   // just the word: "a big red sports car"
    if (st.frame === "have") {
      // the doing word: have, or one that goes with this word in the dictionary (drive a car → drive, ride in a car → ride in)
      const vp = String(st.nv || "have").trim().toLowerCase(), head = vp.split(" ")[0], rest = vp.slice(head.length).trim();
      const p = st.p || "i", r = T.phrase(head, { tense: k, person: p, partners: [`${head}${rest ? " " + rest : ""} ${np2}${tail}`], neg, q, modal: md, when, tag: st.tag && !q && md !== "sure" && md !== "might", tagPr: tagOf(p, o.cast) });
      return /[.?!]$/.test(r) ? r : r + ".";
    }
    return beSentence("there", many ? "they" : "it", np2 + tail, { k, md, neg, q, when, tag: st.tag && md !== "might" && md !== "sure", tagPr: "there" });
  }
  function nounChips(word, st) {
    const out = [], c = st.c, det = detNow(st, c);
    if (!c || isMany(st, c)) out.push(c ? { k: "count", name: "🧮 You can count it", rule: `You can count ${plural(word)}: ${T.AN(clean(word).toLowerCase())} ${clean(word).toLowerCase()}, two ${plural(word)}, many, a few.`, ar: "‏اسم معدود: نقول a / an للمفرد، وللجمع many و a few والأرقام." }
      : { k: "uncount", name: "🫗 You can't count it", rule: `You can't count ${clean(word).toLowerCase()}: no a / an and no -s. Use some, much, a little, a lot of.`, ar: "‏اسم غير معدود: لا نستخدم a / an ولا نضيف s، ونقول some / much / a little / a lot of." });
    if (st.frame === "there") out.push({ k: "there", name: "🏠 There is / There are", rule: "There is + one thing or something you can't count. There are + many things. Past: there was / there were.", ar: "‏There is للمفرد وغير المعدود، و There are للجمع. وفي الماضي was / were." });
    if ((st.partnersN || 0) > 1) out.push({ k: "adjorder", name: "📏 Describing words in order", rule: "When you use more than one describing word, English puts them in this order: what you think → size → age → shape → colour → where from → made of → what kind. A lovely big old red Japanese sports car.", ar: "‏عند استخدام أكثر من صفة: الرأي ← الحجم ← العمر ← الشكل ← اللون ← الأصل ← المادة ← النوع، ثم الاسم." });
    if (st.frame === "have" && (st.nv || "have") === "have") out.push({ k: "have", name: "🎒 have / has", rule: "I, you, we, they have · he, she, it has. Not and asking use do / does: She doesn't have… Does she have…?", ar: "‏have مع I / you / we / they و has مع he / she / it، وفي النفي والسؤال doesn't have / Does she have." });
    if (st.frame === "point") out.push({ k: "this", name: "👉 this, that, these, those", rule: "this / these = near you · that / those = far away. this, that + one; these, those + many.", ar: "‏this / these للقريب و that / those للبعيد، والأوليان للمفرد والأخريان للجمع." });
    if (st.frame !== "point" && (det === "some" || det === "any")) out.push({ k: "someany", name: "🔁 some in telling, any in not and asking", rule: "Use some in telling sentences (There is some milk) and any in not and asking (Is there any milk? There isn't any milk).", ar: "‏some في الجمل المثبتة، و any في النفي والسؤال." });
    if (st.frame !== "point" && ["many", "much", "afew", "alittle"].includes(det)) out.push({ k: "manymuch", name: "⚖️ many / much · a few / a little", rule: "many and a few go with things you can count (many cats); much and a little with things you can't count (much water).", ar: "‏many و a few مع المعدود، و much و a little مع غير المعدود." });
    if (st.frame !== "point" && det === "a" && T.AN(clean(word).toLowerCase()) === "an") out.push({ k: "an", name: "🔤 a or an?", rule: "a before a consonant sound, an before a vowel sound: a cat, an apple, an hour.", ar: "‏a قبل صوت ساكن و an قبل صوت متحرك." });
    if (IRRP[clean(word).toLowerCase()] && isMany(st, c)) out.push({ k: "irrpl", name: "⚡ An irregular plural", rule: `${clean(word).toLowerCase()} → ${plural(word)}: no -s.`, ar: "‏جمع غير قياسي، لا نضيف له s." });
    return out;
  }

  // ---------- describing words ----------
  const IRRC = { good: ["better", "best"], bad: ["worse", "worst"], far: ["farther", "farthest"], little: ["less", "least"], many: ["more", "most"], much: ["more", "most"], well: ["better", "best"], ill: ["worse", "worst"] };
  const syl = w => { const x = w.toLowerCase().replace(/e$/, "").replace(/[^a-z]/g, ""); return Math.max(1, (x.match(/[aeiouy]+/g) || []).length); };
  function cmp(word) {
    const w = clean(word).toLowerCase();
    if (IRRC[w]) return { er: IRRC[w][0], est: IRRC[w][1], more: false, irr: true };
    if (/[\s-]/.test(w) || /(ed|ing|ful|ous|ive|less|ish|ic|al)$/.test(w)) return { er: "more " + w, est: "most " + w, more: true };
    const n = syl(w);
    if (n === 1) {
      if (/e$/.test(w)) return { er: w + "r", est: w + "st" };
      if (/[^aeiou][aeiou][^aeiouwxy]$/.test(w)) return { er: w + w.slice(-1) + "er", est: w + w.slice(-1) + "est", dbl: true };
      if (/[^aeiou]y$/.test(w)) return { er: w.slice(0, -1) + "ier", est: w.slice(0, -1) + "iest" };
      return { er: w + "er", est: w + "est" };
    }
    if (n === 2 && /[^aeiou]y$/.test(w)) return { er: w.slice(0, -1) + "ier", est: w.slice(0, -1) + "iest", y: true };
    if (n === 2 && /(ow|le|er)$/.test(w)) return /le$/.test(w) ? { er: w + "r", est: w + "st" } : { er: w + "er", est: w + "est" };
    return { er: "more " + w, est: "most " + w, more: true };
  }
  const CMPS = [["base", "plain"], ["very", "very"], ["er", "-er than"], ["est", "the -est"], ["asas", "as … as"], ["too", "too"], ["enough", "enough"]];
  function adjSentence(word, st, o) {
    if (st && st.q && st.qw && !st.__qw && !["how", "where"].includes(clean(word).toLowerCase())) { const r = adjSentence(word, Object.assign({}, st, { __qw: 1 }), o); return st.qw.charAt(0).toUpperCase() + st.qw.slice(1) + " " + r.replace(/^(\S+)/, w => w === "I" ? w : w.toLowerCase()); }   // Why is Jad tired?
    // ❓ "how" is an asking word: How are the people in this city? · How was Jad?
    const askW = clean(word).toLowerCase();
    // who / what as the one we ask about keeps the normal order: Who is not mad in this city?
    if (/^n[12]:(who|what)\b/i.test((st && st.p) || "") && !st.__who) { const r = adjSentence(word, Object.assign({}, st, { q: false, qw: "", __who: 1 }), o); return r.replace(/[.!?]?$/, "?"); }
    if (askW === "how" || askW === "where") { const r = adjSentence("ZZHOW", Object.assign({}, st, { q: true, neg: false, also: [], imp: false, cmp: "base" }), Object.assign({}, o, { partners: [] }));
      return (askW === "where" ? "Where " : "How ") + r.replace(/\s*zzhow\b/i, "").replace(/[.?!]$/, "").replace(/^./, c => c.toLowerCase()) + "?"; }
    o = o || {}; const w = clean(word).toLowerCase(), C = cmp(w), p = st.p || "she";
    const S = whoName(p, o.cast), other = (st.other || "").trim() || "the others", place = st.place || "";
    const also = (st.also || []).filter(Boolean), lst = a => a.length < 2 ? a[0] : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];   // kind, honest and patient
    const pw = (o.partners || []).find(x => hasW(x, w)), X = { base: lst([pw ? String(pw).toLowerCase() : w].concat(also)), very: "very " + w, er: `${C.er} than ${other}`, est: `the ${C.est}${place ? " " + place : ""}`, asas: `as ${w} as ${other}`, too: "too " + w, enough: w + " enough" }[st.cmp || "base"];
    return beSentence(S, p, X, { k: KT(st), md: st.md || "", neg: !!st.neg, q: !!st.q && !st.imp, imp: !!st.imp, when: st.imp ? "" : st.when || "", tag: !!st.tag && st.md !== "might" && st.md !== "sure", tagPr: tagOf(p, o.cast) });
  }
  function adjChips(word, st) {
    const C = cmp(word), w = clean(word).toLowerCase(), k = st.cmp || "base", out = [];
    if (k === "er" || k === "est") {
      out.push(C.irr ? { k: "cmp-irr", name: `⚡ ${w} → ${C.er} → ${C.est}`, rule: `${w} is irregular: ${w}, ${C.er}, ${C.est}.`, ar: "‏صفة غير قياسية في المقارنة والتفضيل." }
        : C.more ? { k: "cmp-more", name: "📏 Long word: more / most", rule: `Long describing words (2 or more beats) use more and most: more ${w}, the most ${w}.`, ar: "‏الصفات الطويلة نستخدم معها more للمقارنة و most للتفضيل." }
          : { k: "cmp-er", name: "📏 Short word: -er / -est", rule: `Short describing words add -er and -est: ${C.er}, the ${C.est}.${C.dbl ? " One vowel + one consonant at the end: double it (big → bigger)." : C.y ? " -y becomes -ier (happy → happier)." : ""}`, ar: "‏الصفات القصيرة نضيف لها er للمقارنة و est للتفضيل." });
      out.push(k === "er" ? { k: "than", name: "⚖️ -er + than", rule: "Comparing two: faster than, more careful than.", ar: "‏للمقارنة بين اثنين نستخدم than." }
        : { k: "the-est", name: "🏆 the + -est", rule: "The top one of a group: the fastest in the class, the most careful of all.", ar: "‏للتفضيل في مجموعة نستخدم the قبل الصفة." });
    }
    if (k === "asas") out.push({ k: "asas", name: "🟰 as … as", rule: "as fast as = the same. not as fast as = less.", ar: "‏as … as للتساوي، و not as … as للأقل." });
    if (k === "too" || k === "enough") out.push({ k: "tooenough", name: "🎯 too / enough", rule: "too fast = more than is OK. fast enough = just OK. too comes before the word, enough comes after it.", ar: "‏too = أكثر من اللازم وتأتي قبل الصفة، و enough = بالقدر الكافي وتأتي بعدها." });
    if (k === "very") out.push({ k: "very", name: "➕ very", rule: "very makes the word stronger: very fast. With -er, use much: much faster.", ar: "‏very للتقوية، ومع صيغة المقارنة نستخدم much." });
    out.push({ k: "be", name: "🧱 am / is / are", rule: "I am · he / she / it is · we / you / they are. Past: was / were.", ar: "‏I am · he / she / it is · we / you / they are، وفي الماضي was / were." });
    return out;
  }

  // ---------- which box? ----------
  function kind(v) {
    if (!v || v.author || /\s.*\s.*\s/.test(clean(v.w))) return null;
    const tags = v.tags || [];
    if (tags.some(t => /^Describing/.test(t))) return "adj";
    if (tags.some(t => /^Naming/.test(t))) return "noun";
    return null;
  }
  function phrase(word, st, o) { return st.kind === "adj" ? adjSentence(word, st, o || {}) : nounSentence(word, st, o || {}); }
  function chips(word, st) { return st.kind === "adj" ? adjChips(word, st) : nounChips(word, st); }

  // ---------- the box ----------
  function mount(el, o) {
    if (T.css) T.css();
    const v = o.v || {}, word = clean(o.word), k = o.kind || kind(v), cast = (o.cast || []).filter(c => c && c.name);
    const st = Object.assign({ kind: k, k: "present", neg: false, q: false, imp: false, md: "", tag: false, when: "", dt: null, gc: "", open: "" }, k === "adj" ? { cmp: "base", p: cast[0] ? "c:" + cast[0].name : "she", other: cast[1] ? cast[1].name : "", place: "" }
      : { frame: "", det: "", num: "1", c: countable(word, v.tags), p: cast[0] ? "c:" + cast[0].name : "i", ptr: "this" }, o.state || {});
    if (k === "noun") norm(st);
    if (!o.state || !o.state.k) st.k = (o.state && o.state.t) || "present";
    let full = false; try { full = localStorage.getItem("tenseFull") === "1"; } catch (x) {}
    const p0 = st.p, c0 = st.c;
    st.full = full; st.d = beDepth(); st.dOpen = false; st.dk = (st.dt && st.dt.kind) || "date";
    let pp = (o.partners || []).slice();
    const PKINDS = k === "adj" ? [["adverb", "How much? (adverbs)"]] : [["adjective", "What kind? (adjectives)"], ["noun", "How much? (amounts)"]];
    // naming words: the describing words come in groups (size, colour, what kind…), one from each, put in English order
    const cats = {}; (o.pairs || []).forEach(x => { if (x && x.kind === "adjective" && x.phrase) { const c = catOf(x.tags); if (c) cats[x.phrase.toLowerCase()] = c; } });
    const PG = () => { const g = T.pairsFor ? T.pairsFor(o.pairs, word, PKINDS) : []; if (k !== "noun") return g;
      const out = [], adj = g.find(x => x.k === "adjective");
      if (adj) { const by = {}; adj.items.forEach(i => { const c = cats[i.phrase.toLowerCase()] || "other"; (by[c] = by[c] || []).push(i); });
        [...ORDER, "other"].forEach(c => { if (by[c]) out.push({ k: "adjective:" + c, ico: c === "other" ? "🎨" : ORDER_LAB[c][0], title: c === "other" ? "What kind? (describing words)" : ORDER_LAB[c][1], items: by[c] }); }); }
      return out.concat(g.filter(x => x.k !== "adjective")); };
    const VERBS = () => { if (k !== "noun") return []; const w = clean(word).toLowerCase(), fs = new Set([w, plural(word).toLowerCase(), "a", "an", "the", "some", "my", "your", "his", "her"]);
      return [...new Set((o.pairs || []).filter(x => x && x.kind === "verb" && x.phrase && hasW(x.phrase, word)).map(x => x.phrase.toLowerCase().split(/\s+/).filter(y => !fs.has(y)).join(" ")).filter(Boolean))].slice(0, 8).concat((o.storyVerbs || []).filter(v2 => v2 !== "have")).filter((v2, i2, arr) => arr.indexOf(v2) === i2).slice(0, 12); };
    const fromStory = v2 => (o.storyVerbs || []).includes(v2) && !(o.pairs || []).some(x => x.kind === "verb" && (x.phrase || "").toLowerCase().split(/\s+/)[0] === v2);
    const ordered = () => k !== "noun" ? pp : [...pp].sort((a, b) => (ORDER.indexOf(cats[a.toLowerCase()] || "") + 1 || 9) - (ORDER.indexOf(cats[b.toLowerCase()] || "") + 1 || 9));
    const ph = () => phrase(word, st, { cast, partners: ordered(), cats });
    const ex = ch => phrase(word, { ...st, ...ch }, { cast, partners: ordered(), cats });
    const pill = (attr, val, on, label, title) => `<button type="button" ${attr}="${esc(val)}" aria-pressed="${!!on}"${title ? ` title="${esc(title)}"` : ""}>${label}</button>`;
    // each choice shows only what is selected, plus "Change"; the full list opens below and closes after a pick
    // every choice is a round button; its options open below (one at a time)
    let P = {};
    const pick = (key, label, cur, opts, extra) => { P[key] = (/^\s*<div/.test(opts) ? opts : `<div class="tm-sayit">${opts}</div>`) + (extra ? `<div class="tm-sayit">${extra}</div>` : ""); return ""; };
    const grp = (title, html) => `<div class="tm-sayit wb-grp"><span class="lab">${title}</span>${html}</div>`;
    const whoLabel = p => /^c:/.test(p) ? `${esc((cast.find(c => "c:" + c.name === p) || {}).emoji || "🙂")} ${esc(p.slice(2))}` : esc(p === "i" ? "I" : p);
    // 🎭 the same Who? panel as the doing-word box: My characters (name or he / she) · Pronouns
    const PR = () => T.PRON || [], prC = c => (PR().find(x => x.k === (T.prOf ? T.prOf(c) : "they")) || PR().find(x => x.k === "they") || {});
    if (!st.wt) st.wt = cast.length ? "char" : "pron"; if (!st.wc) st.wc = cast[0] ? cast[0].name : "";
    const tabsHtml = (tabs, cur, attr) => `<div class="tm-tabs">${tabs.map(([kk, l]) => `<button type="button" ${attr}="${kk}" aria-selected="${cur === kk}">${l}</button>`).join("")}</div>`;
    const charsHtml = (cur2, at) => `<div class="tm-chars">${cast.map(x => `<button type="button" class="tm-ch${x.name === cur2 ? " on" : ""}" ${at || "data-nwc"}="${esc(x.name)}">${esc(x.emoji || "🙂")} ${esc(x.name)}</button>`).join("")}</div>`;
    const opt2 = (attr, val, on, big, small) => `<button type="button" class="tm-o${on ? " on" : ""}" ${attr}="${esc(val)}"><b>${big}</b><small>${small}</small></button>`;
    const whoUi = { wt: cast.length ? "char" : "pron", wc: "" };
    const whoRow = () => pick("who", "Who?", "", T.kit.who(whoUi, cast, st.p, v2 => `data-wp="${esc(v2)}"`, "who"));
    const L = () => beTimes(st.d).map(TI);
    // is / are (or was / were, will be…) follows the number and the time the child picked
    const beW = many => { const z = TI(st.k).z; return z === "past" ? (many ? "were" : "was") : z === "future" ? "will be" : many ? "are" : "is"; };
    const exF0 = () => ex({ frame: "", nv: "", neg: false, q: false });
    // 🎨 the describing words (naming words) or how-much words (describing words) as a round button
    function kindItem(items) { const pg = PG(); if (!pg.length) return; const w = clean(word).toLowerCase(), ws = [w, plural(word).toLowerCase()];
      const on = ordered().filter(x => pg.some(g => g.items.some(i => i.phrase.toLowerCase() === x.toLowerCase()))).map(x => x.split(/\s+/).filter(y => !ws.includes(y.toLowerCase())).join(" ")).filter(Boolean);
      items.push({ k: "pairs", ico: "kind", name: k === "adj" ? "How much" : "What kind", val: on.join(" · ") || "—", on: !!on.length }); }
    function whenRows() {
      const t = TI(st.k);
      return pick("when", "When?", `${t.ico} ${esc(t.name)}${st.when ? ` · ${esc(st.when)}` : ""}`, (T.lineHtml ? T.lineHtml(L(), st.k, "data-bk", x => x.name) : "")
        + (T.timeChipsHtml ? T.timeChipsHtml(st, t, "data-btw", "data-bk") : ""));
    }
    function sayRow() {
      const tabs = [["s", "✔️ telling"], ["q", "❓ asking"]].concat(k === "adj" ? [["i", "👉 telling to"]] : []), cur = st.imp ? "i" : st.q ? "q" : "s";
      return `<div class="tm-sayit wb-row"><span class="wb-tabs" role="tablist">${tabs.map(([kk, l]) => `<button type="button" role="tab" data-sm2="${kk}" aria-selected="${cur === kk}" aria-pressed="${cur === kk}">${l}</button>`).join("")}</span>
        <label class="wb-not"><input type="checkbox" data-neg ${st.neg ? "checked" : ""}> 🚫 not</label></div>`;
    }
    const canTag = () => !st.q && !st.imp && st.md !== "sure" && st.md !== "might";
    function moreRow() {
      if (st.imp) return "";
      const MD = T.MODALS || [], m = MD.find(x => x.k === st.md);
      const cur = [m ? `${m.ico} ${esc(m.name)}` : "", st.tag && canTag() ? "🏷️ …, isn't it?" : ""].filter(Boolean).join(" · ") || "＋ add";
      return pick("more", "More", cur, T.cards(T.card('data-bmd=""', !st.md, "✏️", "plain", "just say it", ex({ md: "", tag: false })) + MD.map(x => T.card(`data-bmd="${x.k}"`, st.md === x.k, x.ico, x.name, x.what, ex({ md: x.k, tag: false }))).join(""), "Can / must / should")
        + (canTag() ? grp("Check", `<button type="button" data-btag="1" aria-pressed="${!!st.tag}" title="Add a short question at the end">🏷️ …, isn't it?</button>`) : ""));
    }
    function chipsNow() {
      st.partnersN = k === "noun" ? pp.filter(x => (o.pairs || []).some(i => i.kind === "adjective" && i.phrase.toLowerCase() === x.toLowerCase())).length : 0;
      const out = chips(word, st), MD = T.MODALS || [], m = MD.find(x => x.k === st.md);
      if (m && !st.imp) out.push({ k: "modal-" + m.k, name: `${m.ico} ${m.name}`, rule: m.rule, ar: m.ar });
      if (st.tag && canTag()) out.push({ k: "tag", name: "🏷️ Question tags", rule: "A short question at the end, to check: a telling sentence takes a not-tag (She is tired, isn't she?), a not-sentence takes a yes-tag (She isn't tired, is she?).", ar: "‏سؤال قصير في آخر الجملة للتأكد: الجملة المثبتة يأتي بعدها سؤال منفي، والمنفية يأتي بعدها سؤال مثبت." });
      if (st.imp) out.push({ k: "imp", name: "👉 Telling someone: Be …!", rule: "To tell someone what to be, start with Be: Be careful! To stop them: Don't be …!", ar: "‏للطلب نبدأ بـ Be، وللنهي Don't be." });
      return out;
    }
    function fullBox() {
      if (!st.full) return "";
      const t = TI(st.k), w = clean(word).toLowerCase(), forms = k === "adj" ? (() => { const C = cmp(word); return [["Plain", w], ["-er / more", C.er], ["-est / most", C.est]]; })()
        : [["One", w], ["Many", st.c ? plural(word) : "(can't count)"]];
      return `<div class="tm-top" style="justify-content:center"><div class="tm-forms">${forms.map(([l, x]) => `<span><small>${l}</small>${esc(x)}</span>`).join("")}</div></div>
        ${st.imp ? "" : `<p class="tm-tip" style="text-align:center"><b>${esc(t.name)}</b>: ${esc(t.when)}</p>`}
        <div class="tm-seg" role="group" aria-label="How many times" style="justify-self:center;margin:0 auto">${[[1, "⭐ 3 times"], [2, "⭐⭐ more"], [3, "⭐⭐⭐ all 8"]].map(([d, l]) => `<button type="button" data-btd="${d}" aria-pressed="${d === st.d}">${l}</button>`).join("")}</div>`;
    }
    function draw(anim) {
      if (!L().some(x => x.k === st.k)) st.k = "present";
      // an exact date / time takes the place of the time words
      st.dw = st.dt && T.dtWhen ? T.dtWhen(st.dt, TI(st.k)) : null;
      if (st.dt) st.when = st.dw && !st.dw.block && !st.imp ? st.dw.text : "";
      const sent = ph(), GC = chipsNow(), gOpen = GC.find(c => c.k === st.gc), LL = L(), jx = LL.findIndex(x => x.k === st.k);
      P = {}; const items = [], plain = x => String(x).replace(/^\S+\s/, "");
      const whoItem = () => { whoRow(); items.push({ k: "who", ico: "who", name: "Who", val: whoName(st.p), on: st.p !== p0 }); };
      if (k === "noun") {
        const lw = clean(word).toLowerCase(), framed = !!st.frame;
        // 1 · how many?
        const nums = st.c ? [["1", "one"], ["many", "many"]].concat(Object.keys(NUMW).map(n2 => [n2, n2])) : [];
        const nTab = st.c ? "c" : "u";
        pick("num", "How many?", "", `<div class="tm-whop"><div class="tm-tabs"><button type="button" data-cnt="c" aria-selected="${st.c}">🧮 I can count it</button><button type="button" data-cnt="u" aria-selected="${!st.c}">🫗 I can't count it</button></div>
          ${st.c ? T.kit.opts([["1", `one ${esc(lw)}`, "just one"], ["many", esc(plural(word)), "more than one"]].concat(Object.keys(NUMW).map(n2 => [n2, `${NUMW[n2]} ${esc(plural(word))}`, n2])), st.num, v2 => `data-num="${v2}"`)
            : `<p class="tm-tip">You can't count ${esc(lw)}: no a / an and no -s. Say how much in 🏷️ Which? (some, much, a little, a lot of).</p>`}</div>`);
        items.push({ k: "num", ico: "num", name: "How many", val: !st.c ? "can't count" : st.num === "1" ? "one" : st.num === "many" ? "many" : NUMW[st.num], on: !st.c || st.num !== "1" });
        // 2 · which one? (fits the number)
        { const cur = st.frame && ["this", "that", "these", "those"].includes(st.det) ? "" : detNow(st, st.c), L2 = whichList(st, st.c), ex1 = d => detLab(d) ? `${detLab(d === "a" ? T.AN(lw) : d)} …` : "";
          // the same panel as Who?: tabs for each kind of little word, cards with what it means
          const POSSK = { my: "i", your: "you", his: "he", her: "she", its: "it", our: "we", their: "they" }, gOf = d => /^c:/.test(d) ? "char" : d === "which" || d === "what" ? "ask" : ["", "a", "the", "another", "first", "second", "last"].includes(d) ? "art" : ["this", "that", "these", "those"].includes(d) ? "point" : POSSK[d] ? "pron" : "amt";
          const MEAN = { "": [st.c ? plural(word) : lw, "no little word: things in general"], a: [`${T.AN(lw)} ${lw}`, "any one · the first time we say it"], which: [`which ${lw}?`, "asking: this one or that one?"], what: [`what ${lw}?`, "asking: what kind?"], another: [`another ${lw}`, "one more"], first: [`the first ${lw}`, "number 1 in order"], second: [`the second ${lw}`, "number 2 in order"], last: [`the last ${lw}`, "the end one"], the: [`the ${st.c && st.num !== "1" ? plural(word) : lw}`, "the one we already know"],
            this: ["this", "one, near me 👇"], that: ["that", "one, far away 👉"], these: ["these", "many, near me 👇"], those: ["those", "many, far away 👉"],
            some: ["some", "not saying how many"], any: ["any", "in not and asking: Is there any…?"], many: ["many", "a big number"], afew: ["a few", "a small number"], alot: ["a lot of", "very many / very much"],
            all: ["all the", "every one of them"], no: ["no", "not one, none"], every: ["every", "each one, all of them"], much: ["much", "a big amount (not and asking)"], alittle: ["a little", "a small amount"] };
          const tabs = [["art", "🔤 a / the"], ["char", "🎭 My characters"], ["pron", "🙋 Pronouns"], ["point", "👉 Near / far"], ["amt", "🔢 How many?"], ["ask", "❓ Asking"]].filter(([g2]) => g2 === "char" ? cast.length : g2 === "pron" || L2.some(x => gOf(x[0]) === g2));
          if (!st.dt2 || !tabs.some(t2 => t2[0] === st.dt2)) st.dt2 = gOf(cur) === "char" ? "char" : tabs.some(t2 => t2[0] === gOf(cur)) ? gOf(cur) : tabs[0][0];
          if (/^c:/.test(cur)) st.wc2 = cur.slice(2); if (!st.wc2) st.wc2 = cast[0] ? cast[0].name : "";
          let body = "";
          if (st.dt2 === "char") { const c = cast.find(x => x.name === st.wc2), pr = c ? prC(c) : null;
            body = charsHtml(st.wc2, "data-nwc2") + (c ? `<div class="tm-opts">${opt2("data-det", "c:" + c.name, cur === "c:" + c.name, `${esc(c.emoji || "🙂")} ${esc(c.name)}'s ${esc(lw)}`, "use the name")}${pr.adj ? opt2("data-det", pr.adj, cur === pr.adj, `${pr.adj} ${esc(lw)}`, `when we already know who (${esc(c.name)} → ${pr.adj})`) : ""}</div>` : ""); }
          else if (st.dt2 === "pron") body = `<div class="tm-pron">${PR().map(x => `<button type="button" class="tm-pc${cur === x.adj ? " on" : ""}" data-det="${x.adj}"><b>${x.adj}</b><span class="ar">${x.k === "i" ? "I" : x.sub} → ${x.adj}</span></button>`).join("")}</div>`;
          else if (st.dt2 === "point") { const many = isMany(st, st.c), far = st.ptr === "that" || st.ptr === "those", nn = esc(many ? plural(word) : lw), be = beW(many), P1 = many ? ["these", "those"] : ["this", "that"];
            body = `<b class="tm-tip" style="margin:0">Before the word</b><div class="tm-opts">${P1.map((d, i2) => opt2("data-det", d, !st.frame && cur === d, `${d} ${nn}`, i2 ? "far away 👉" : "near me 👇")).join("")}</div>
              <b class="tm-tip" style="margin:0">A whole sentence <small>(${be} goes with ${many ? "many" : "one"})</small></b><div class="tm-opts">${P1.map((d, i2) => opt2("data-sent", "point:" + d, st.frame === "point" && far === !!i2, `${cap(d)} ${be} …`, i2 ? "showing it, far away 👉" : "showing it, near me 👇")).join("")}${opt2("data-sent", "there", st.frame === "there", `There ${be} …`, "it is there")}</div>`; }
          else body = `<div class="tm-opts">${L2.filter(x => gOf(x[0]) === st.dt2).map(([d]) => opt2("data-det", d, cur === d, esc((MEAN[d] || [detLab(d)])[0]), esc((MEAN[d] || ["", ""])[1]))).join("")}</div>`;
          pick("det", "Which?", "", `<div class="tm-whop">${tabsHtml(tabs, st.dt2, "data-ndt")}${body}</div>`);
          const sv = st.frame === "point" ? `${(isMany(st, st.c) ? (st.ptr === "that" || st.ptr === "those" ? "those" : "these") : (st.ptr === "that" || st.ptr === "those" ? "that" : "this"))} ${beW(isMany(st, st.c))}` : st.frame === "there" ? `there ${beW(isMany(st, st.c))}` : "";
          items.push({ k: "det", ico: "which", name: "Which", val: [sv, (d => d === "a" ? T.AN(lw) : d === "" ? (sv ? "" : "—") : detLab(d))(cur)].filter(Boolean).join(" · "), on: cur !== L2[0][0] || !!st.frame }); }
        // 3 · what kind? the describing words get their own round button too
        kindItem(items);
        if (st.frame === "have") { pick("nv", "Doing word", "", T.cards(T.card('data-fr=""', false, "✏️", "just the word", "join a doing word on the story board with 🔗 Connect", exF0()) + T.card('data-fr="have"', true, "🏃", st.nv || "have", "from an older sentence", ph()))); items.push({ k: "nv", ico: "verb", name: "Doing word", val: st.nv || "have", on: true }); }
        if (st.frame === "have") whoItem();
      } else {
        if (!st.imp) whoItem();
        const CMI = { base: ["✏️", "just the word"], very: ["💪", "a lot"], er: ["⚖️", "more than another"], est: ["🏆", "the most of all"], asas: ["🟰", "the same"], too: ["🚨", "more than is OK"], enough: ["👌", "as much as needed"] };
        let cp = "";
        if (st.cmp === "er" || st.cmp === "asas") cp += `<div class="tm-whop"><b class="tm-tip" style="margin:0">${st.cmp === "er" ? "… than who?" : "… as who?"}</b><div class="tm-chars">${cast.filter(c => "c:" + c.name !== st.p).map(c => `<button type="button" class="tm-ch${st.other === c.name ? " on" : ""}" data-oth="${esc(c.name)}">${esc(c.emoji || "🙂")} ${esc(c.name)}</button>`).join("")}</div>
          <input type="text" maxlength="30" data-othx value="${esc(cast.some(c => c.name === st.other) ? "" : st.other)}" placeholder="someone or something" style="border:1.5px solid #c7d2fe;border-radius:999px;padding:3px 10px;font:inherit;min-width:10em"></div>`;
        if (st.cmp === "est") cp += `<div class="tm-whop"><b class="tm-tip" style="margin:0">… of what?</b>${T.kit.opts([["", "—", "just the best"], ["in the class", "in the class", ""], ["in the world", "in the world", ""], ["in the family", "in the family", ""], ["of all", "of all", ""]], st.place, v2 => `data-plc="${esc(v2)}"`)}</div>`;
        // ➕ And…: more describing words in the same sentence (He is kind, honest and patient)
        { const also = st.also || [], lw2 = clean(word).toLowerCase(), story = (o.storyAdjs || []).filter(x => x && x !== lw2), all = (o.allAdjs || []).filter(x => x !== lw2 && !story.includes(x));
          const ob = (x, xa) => `<button type="button" class="pr-o${also.includes(x) ? " on" : ""}" data-also="${esc(x)}" data-pl="${esc(x)}"${xa || ""}>${esc(x)}</button>`;
          P.also = `<div class="pr-list"><div class="pr-h">${esc(lw2)} and …?</div><div class="pr-dd" style="margin:0"><input class="pr-s" data-alsosearch placeholder="Find a describing word, or type your own + Enter">
            <div class="pr-opts">${also.filter(x => !story.includes(x)).map(x => ob(x)).join("")}${all.filter(x => !also.includes(x)).map(x => ob(x, " data-all hidden")).join("")}</div>${story.length ? `<div class="pr-own"><span>From your story:</span>${story.map(x => ob(x)).join("")}</div>` : ""}</div></div>`;
          if (st.cmp === "base" || !st.cmp) items.push({ k: "also", ico: "add", name: "And…", val: also.join(" · ") || "and…", on: !!also.length }); }
        P.cmp = T.cards(CMPS.map(([kk, l]) => T.card(`data-cmp="${kk}"`, st.cmp === kk, CMI[kk][0], l, CMI[kk][1], ex({ cmp: kk }))).join("")) + cp; items.push({ k: "cmp", ico: "cmp", name: "Compare", val: (CMPS.find(c => c[0] === st.cmp) || CMPS[0])[1], on: st.cmp !== "base" });
        kindItem(items);
      }
      const bare = k === "noun" && !st.frame;
      if (!st.imp && !bare) { whenRows(); items.push({ k: "when", ico: "when", name: "When", val: st.when || TI(st.k).name.replace(/ simple$/, ""), on: st.k !== "present" || !!st.when }); }
      if (!st.imp && !bare) { moreRow(); const m = (T.MODALS || []).find(x => x.k === st.md), mv = [m ? m.name : "", st.tag && canTag() ? "…, isn't it?" : ""].filter(Boolean).join(" · ");
        items.push({ k: "more", ico: "more", name: "More", val: mv || "more", on: !!mv }); }
      const pg = PG(); if (pg.length) { P.pairs = T.pairPanel(pg, pp, "data-wpp", null, { open: st.prow, word: clean(word).toLowerCase(), title: k === "adj" ? `How ${clean(word).toLowerCase()}?` : `Describe the ${clean(word).toLowerCase()}`, own: o.storyAdjs || [] }); const on = pp.filter(x => pg.some(g => g.items.some(i => i.phrase.toLowerCase() === x.toLowerCase())));
      }
      if (st.open && !P[st.open]) st.open = "";
      if (st.open === "say") st.open = "";
      const rows = (k === "noun" && !st.frame ? T.kit.qn(st, false, true).replace(/<\/div>$/, st.q ? `<label class="wb-not"><input type="checkbox" data-kand ${st.and ? "checked" : ""}> ➕ start with And</label></div>` : "</div>") : T.kit.qn(st, k === "adj")) + (T.icoRow ? T.icoRow(items, st.open) : "") + (st.open ? `<div class="wb-opts">${P[st.open]}${T.acBox ? T.acBox() : ""}</div>` : "");
      const chipsHtml = GC.length ? `<div class="tm-gcs">${GC.map(c => `<button type="button" class="tm-gc" data-gc="${c.k}" aria-expanded="${st.gc === c.k}">🧩 ${esc(c.name)}</button>`).join("")}</div>${gOpen ? `<div class="tm-gr">${esc(gOpen.rule)}<span class="ar" dir="rtl" lang="ar">${esc(gOpen.ar)}</span></div>` : ""}` : "";
      el.innerHTML = `<div class="tm wb" role="group" aria-label="Sentence with ${esc(word)}">
        <div class="tm-say"${anim ? "" : ' style="animation:none"'}><span class="s">${(() => { const pg = PG(); if (!pg.length || st.imp) return esc(sent);
          // the slot goes just before the describing / naming word: "Jad is ＋how much? exhausted", "There is some ＋what kind? rain"
          const w = clean(word).toLowerCase(), forms = [w, plural(word).toLowerCase()];
          return T.pairSlots(esc(sent), pg, pp, word, (h, sl) => { const m = h.match(new RegExp(`(^|\\s)(${forms.map(x => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})(?=[\\s.,?!]|$)`, "i")); return m ? h.slice(0, m.index + m[1].length) + sl + " " + h.slice(m.index + m[1].length) : h + " " + sl; }, k === "adj" ? "how much?" : "what kind?"); })()}</span></div>${fullBox()}${rows}${chipsHtml}
        ${o.verb && o.onVerb ? `<p class="tm-tip" style="text-align:center">🔀 It comes from the doing word <b>${esc(o.verb)}</b>. <button type="button" class="tm-o" data-wverb="1" style="display:inline-grid"><b>Use ${esc(o.verb)}</b></button></p>` : ""}
        <div class="tm-spk" aria-live="polite" style="text-align:center"></div>${T.icoNav([window.Speak && Speak.ok ? { ico: "mic", attr: 'data-wb-say="1"', title: "Say it: I listen" } : null, st.imp || (k === "noun" && !st.frame) ? null : { ico: "left", attr: 'data-bstep="-1"', title: "Earlier", dis: jx <= 0 }, "USE", st.imp || (k === "noun" && !st.frame) ? null : { ico: "right", attr: 'data-bstep="1"', title: "Later", dis: jx >= LL.length - 1 }, { ico: "hear", attr: 'data-wb-hear="1"', title: "Hear it" }],
          o.onPick ? `<button type="button" class="use" data-wb-use="1" title="Use this sentence">Use "${esc(sent)}"</button>` : "")}
        <button type="button" class="tm-more" data-bfull="1" aria-expanded="${st.full}">${st.full ? "✕ Less" : "ℹ️ Full details"}</button></div>`;
    }
    const setK = kk => { st.k = kk; if (!st.dt && st.when && !(TI(kk).sig || []).includes(st.when)) st.when = ""; };
    el.onclick = e => {
      const g = a => e.target.closest(`[${a}]`);
      let x;
      if ((x = g("data-prow"))) { st.prow = st.prow === x.dataset.prow ? "" : x.dataset.prow; draw(false); setTimeout(() => { const s2 = el.querySelector("[data-psearch]"); if (s2) s2.focus(); }); return; }
      if ((x = g("data-pown"))) { addOwn(x.dataset.pown, x.dataset.pk); return; }
      if (T.kit.click(e, key => key === "who" ? whoUi : null)) return draw(false);
      if ((x = g("data-ndt"))) { st.dt2 = x.dataset.ndt; return draw(false); }
      if ((x = g("data-nwc"))) { st.wc = x.dataset.nwc; return draw(false); }
      if ((x = g("data-also"))) { const a2 = x.dataset.also; st.also = (st.also || []).includes(a2) ? st.also.filter(y => y !== a2) : (st.also || []).concat([a2]); return draw(true); }
      if ((x = g("data-nwc2"))) { st.wc2 = x.dataset.nwc2; return draw(false); }
      if ((x = g("data-num"))) { st.num = x.dataset.num; st.det = ""; st.gc = ""; if (T.autoClose ? T.autoClose() : true) st.open = ""; return draw(true); }
      if ((x = g("data-nv"))) { st.frame = "have"; st.nv = x.dataset.nv === "have" ? "" : x.dataset.nv; if (!o.state || !o.state.p) st.p = st.p || "i"; if (T.autoClose ? T.autoClose() : true) st.open = ""; return draw(true); }
      if ((x = g("data-wpp"))) { st.prow = ""; pp = T.pairToggle(pp, x.dataset.wpp, x.dataset.pk, PG()); if (T.autoClose ? T.autoClose() : true) st.open = ""; return draw(true); }
      if ((x = g("data-open"))) { const kk = x.dataset.open; st.open = st.open === kk ? "" : kk; return draw(false); }
      if (T.dateClick && T.dateClick(e, st)) return draw(false);
      if ((x = g("data-bk"))) { setK(x.dataset.bk); return draw(true); }
      if ((x = g("data-bstep"))) { const LL = L(), i = LL.findIndex(y => y.k === st.k) + +x.dataset.bstep; if (LL[i]) { setK(LL[i].k); draw(true); } return; }
      if ((x = g("data-btw"))) { const same = !st.dt && st.when === x.dataset.btw; st.dt = null; st.dOpen = false; st.when = same ? "" : x.dataset.btw; return draw(false); }
      if ((x = g("data-bmd"))) { st.md = x.dataset.bmd; st.gc = st.md ? "modal-" + st.md : ""; if (T.autoClose ? T.autoClose() : true) st.open = ""; return draw(true); }
      if (g("data-btag")) { st.tag = !st.tag; st.gc = st.tag ? "tag" : ""; if (T.autoClose ? T.autoClose() : true) st.open = ""; return draw(true); }
      if ((x = g("data-btd"))) { st.d = +x.dataset.btd; try { localStorage.setItem("tenseDepth", st.d); } catch (y) {} return draw(false); }
      if (g("data-bfull")) { st.full = !st.full; try { localStorage.setItem("tenseFull", st.full ? "1" : "0"); } catch (y) {} return draw(false); }
      if ((x = g("data-fr"))) { st.frame = x.dataset.fr; st.nv = ""; st.gc = ""; if (T.autoClose ? T.autoClose() : true) st.open = ""; return draw(true); }
      if ((x = g("data-cnt"))) { if ((x.dataset.cnt === "c") === !!st.c) return; st.c = !st.c; st.det = ""; st.num = "1"; st.gc = st.c ? "count" : "uncount"; return draw(true); }
      if ((x = g("data-sent"))) { const [f, d] = x.dataset.sent.split(":"); if (st.frame === f && (!d || st.ptr === d)) st.frame = ""; else { st.frame = f; if (d) st.ptr = d; } if (["this", "that", "these", "those"].includes(st.det)) st.det = ""; st.gc = ""; if (T.autoClose ? T.autoClose() : true) st.open = ""; return draw(true); }
      if ((x = g("data-det"))) { if (["this", "that", "these", "those"].includes(x.dataset.det) && st.frame !== "have") st.frame = "";
        st.det = x.dataset.det; st.gc = ""; if (T.autoClose ? T.autoClose() : true) st.open = ""; return draw(true); }
      if ((x = g("data-ptr"))) { st.ptr = x.dataset.ptr; if (T.autoClose ? T.autoClose() : true) st.open = ""; return draw(true); }
      if ((x = g("data-wp"))) { st.p = x.dataset.wp; if (T.autoClose ? T.autoClose() : true) st.open = ""; return draw(true); }
      if ((x = g("data-cmp"))) { st.cmp = x.dataset.cmp; st.gc = ""; st.open = ["er", "asas", "est"].includes(st.cmp) || !(T.autoClose ? T.autoClose() : true) ? "cmp" : ""; return draw(true); }
      if ((x = g("data-oth"))) { st.other = x.dataset.oth; return draw(true); }
      if ((x = g("data-plc"))) { st.place = x.dataset.plc; return draw(true); }
      if ((x = g("data-sm2"))) { const m = x.dataset.sm2; st.q = m === "q"; st.imp = m === "i"; if (T.autoClose ? T.autoClose() : true) st.open = ""; if (st.imp) st.gc = "imp"; else if (st.gc === "imp") st.gc = ""; return draw(true); }
      if ((x = g("data-gc"))) { st.gc = st.gc === x.dataset.gc ? "" : x.dataset.gc; return draw(false); }
      if (g("data-wverb") && o.onVerb) return o.onVerb();
      if (g("data-wb-say") && window.Speak) { Speak.check(ph(), el.querySelector(".tm-spk")); return; }
      if (g("data-wb-hear")) { try { const u = new SpeechSynthesisUtterance(ph()); u.lang = "en-US"; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (er) {} return; }
      if (g("data-wb-use") && o.onPick) { const s = { ...st }; ["gc", "open", "tm", "full", "d", "dOpen", "dw", "dk", "wt", "wc", "wc2", "dt2", "prow"].forEach(z => delete s[z]); s.t = TI(st.k).z === "now" ? "present" : TI(st.k).z; o.onPick({ phrase: ph(), state: s, partners: ordered().slice(), grammar: chipsNow().map(c => c.k) }); }
    };
    // a describing word typed by the child (or taken from the story) joins the right group
    const addOwn = (w, kind) => { w = String(w || "").trim(); if (!w) return; const lw = /^[A-Z][a-z]+$/.test(w) && /(an|ese|ish|ian|ch)$/.test(w) ? w : w.toLowerCase();
      const ph = `${lw} ${clean(word).toLowerCase()}`, cat = String(kind).split(":")[1] || "";
      o.pairs = (o.pairs || []).concat([{ kind: String(kind).split(":")[0], phrase: ph, tags: cat && cat !== "other" ? ["🎨 " + cat] : [], own: 1 }]); if (cat && cat !== "other") cats[ph.toLowerCase()] = cat;
      pp = T.pairToggle(pp.filter(x2 => x2.toLowerCase() !== ph.toLowerCase()), ph, kind, PG()); st.prow = ""; if (T.autoClose ? T.autoClose() : true) st.open = ""; draw(true); };
    el.addEventListener("input", e => { if (!e.target.matches("[data-psearch],[data-nvsearch],[data-alsosearch]")) return; const q = e.target.value.trim().toLowerCase();
      let n2 = 0; e.target.closest(".pr-dd").querySelectorAll("[data-pl]").forEach(b2 => { const hit = !q || b2.dataset.pl.includes(q);
        if (b2.hasAttribute("data-all")) { b2.hidden = !q || !hit || n2 >= 12; if (!b2.hidden) n2++; } else b2.hidden = !hit; });
      e.target.closest(".pr-dd").querySelectorAll(".pr-own").forEach(r => { r.hidden = ![...r.querySelectorAll("[data-pl]")].some(b2 => !b2.hidden); }); });
    el.addEventListener("keydown", e => { if (e.key !== "Enter" || !e.target.matches("[data-psearch],[data-nvsearch],[data-alsosearch]")) return; e.preventDefault();
      const vis = [...e.target.closest(".pr-dd").querySelectorAll("[data-pl]")].filter(b2 => !b2.hidden);
      if (vis.length === 1 && e.target.value.trim()) return vis[0].click();
      if (e.target.matches("[data-alsosearch]")) { const a2 = e.target.value.trim().toLowerCase(); if (a2 && !(st.also || []).includes(a2)) st.also = (st.also || []).concat([a2]); draw(true); return; }
      if (e.target.matches("[data-nvsearch]")) { const v2 = e.target.value.trim().toLowerCase(); if (v2) { st.frame = "have"; st.nv = v2 === "have" ? "" : v2; st.open = ""; draw(true); } return; }
      addOwn(e.target.value, e.target.dataset.psearch); });
    el.onchange = e => { if (e.target.matches("[data-neg]")) { st.neg = e.target.checked; draw(true); return; } if (e.target.matches("[data-kand]")) { st.and = e.target.checked; draw(true); return; } if (T.kit.qnChange(e, st)) { if (st.imp) st.gc = "imp"; draw(true); return; } if (T.dateChange && T.dateChange(e, st)) setTimeout(() => draw(false)); };
    el.oninput = e => { if (e.target.matches("[data-othx]")) { st.other = e.target.value; clearTimeout(st.tm); st.tm = setTimeout(() => { draw(false); const i2 = el.querySelector("[data-othx]"); if (i2) { i2.focus(); const L2 = i2.value.length; i2.setSelectionRange(L2, L2); } }, 450); } };
    el.onkeydown = e => { if (e.target.matches && e.target.matches("input")) return; if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return; const LL = L(), i = LL.findIndex(y => y.k === st.k) + (e.key === "ArrowLeft" ? -1 : 1); if (LL[i]) { e.preventDefault(); setK(LL[i].k); draw(true); } };
    draw(false);
  }
  // the naming word as a phrase for the story board: "a big red sports car" (no sentence around it)
  function np(word, st, partners, pairs) {
    const cats = {}; (pairs || []).forEach(x => { if (x && x.kind === "adjective" && x.phrase) { const c = catOf(x.tags); if (c) cats[x.phrase.toLowerCase()] = c; } });
    const s2 = Object.assign({ c: countable(word, []), det: "" }, st || {}, { frame: "", neg: false, q: false });
    const ps = (partners || []).filter(Boolean);   // describing words go before the word, other words after it: "the people in this city"
    return nounSentence(word, s2, { partners: ps, cats });
  }
  window.WordBox = { np, kind, mount, phrase, chips, cmp, plural, countable, nounSentence, adjSentence };
})();
