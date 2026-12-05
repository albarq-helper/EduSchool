// 🔗 Joiners: either … or, neither … nor, both … and, not only … but also, lists (A, B and C), and if / when / unless.
// A joiner block in a story: {k:"j", t:type, s:[slots], end:"and"|"or", ox:bool, c:"if"|"when"|…, lv:"zero"|…, mf:bool}
//   word slot {w: dictionary word, t: own text} · sentence slot (if/when) {who, v: verb, rest, neg}
(function () {
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const clean = w => String(w || "").replace(/\s*\(.*\)/, "").trim();
  const TYPES = {
    list:    { i: "📋", name: "list: A, B and C", age: 6, kind: "list", tip: "Commas between the words, and \"and\" (or \"or\") before the last one." },
    either:  { i: "🔀", name: "either … or", age: 7, parts: ["either", "or"], tip: "One of the two, not both." },
    both:    { i: "🤝", name: "both … and", age: 7, parts: ["both", "and"], tip: "The two of them together." },
    neither: { i: "🚫", name: "neither … nor", age: 9, parts: ["neither", "nor"], tip: "Not this one and not that one. The verb after it matches the nearer word: \"Neither Mia nor her friends are late.\"" },
    notonly: { i: "➕", name: "not only … but also", age: 10, parts: ["not only", "but also"], tip: "The second part is even more surprising than the first." },
    cond:    { i: "❓", name: "if / when / unless", age: 8, kind: "cond", tip: "Two small sentences: the condition and what happens." },
    rel:     { i: "👉", name: "who / which / that", age: 9, kind: "rel", tip: "Say which one you mean: who for people, which for things, that for both.", ar: "‏who للأشخاص و which للأشياء و that للاثنين، لتحديد من أو ما نقصد." },
    vv:      { i: "🔗", name: "verb + verb (enjoy reading, want to read)", age: 9, kind: "vv", tip: "Some verbs are followed by -ing (enjoy, finish, stop, avoid), some by to (want, decide, hope, need), some by both (like, love, start).", ar: "‏بعض الأفعال يأتي بعدها الفعل بـ ing مثل enjoy، وبعضها بـ to مثل want، وبعضها بالاثنين مثل like." },
    so:      { i: "💥", name: "so … that / such … that", age: 10, kind: "so", tip: "so + describing word; such + a describing word + a thing. Then that + what happened because of it.", ar: "‏so + صفة، و such + a + صفة + اسم، ثم that + النتيجة." },
    part:    { i: "🎬", name: "Having done… / Walking home…", age: 12, kind: "part", tip: "Start with an -ing word (at the same time) or having + done (first), then the main sentence. Both parts must be about the same person.", ar: "‏نبدأ بفعل ينتهي بـ ing (في نفس الوقت) أو having + التصريف الثالث (قبلها)، ثم الجملة الرئيسية، والفاعل واحد في الجزأين." },
    sub:     { i: "⚖️", name: "I suggest that she be…", age: 12, kind: "sub", tip: "After suggest, insist, recommend, demand and it is important that…, use the base verb for everyone: that she be, that he go, that they not leave.", ar: "‏بعد suggest / insist / recommend / it is important that نستخدم الفعل في أصله مع كل الضمائر: that she be." },
    wish:    { i: "🌠", name: "I wish / If only", age: 10, kind: "wish", tip: "A wish about now goes one step back in time (I wish I had a dog). A wish about the past uses had + done (I wish I had studied).", ar: "‏التمني عن الحاضر نرجع فيه خطوة للماضي، وعن الماضي نستخدم had + التصريف الثالث." },
  };
  // verb + verb: which second form?
  const VV_ING = new Set("enjoy finish stop mind avoid keep practise practice miss imagine consider suggest admit deny quit risk dislike".split(" "));
  const VV_BOTH = new Set("like love hate start begin prefer continue".split(" "));
  const vvKind = v => { const b = clean(v).toLowerCase().split(" ")[0]; return VV_ING.has(b) ? "ing" : VV_BOTH.has(b) ? "both" : "to"; };
  // how real is it? each stop fixes the verb forms of both parts
  const LV = [
    { k: "zero", use: "for facts and science: things that always happen", form: "if + present, present", m: "Always true, like a fact", i: "✅", name: "Always true", age: 8, f: ["present", "present"], ex: "If you heat ice, it melts.", tip: "Always true, like a science fact. Here \"if\" and \"when\" mean the same." },
    { k: "first", use: "for real plans and things that may happen later", form: "if + present, will + verb", m: "It could really happen", i: "🌦️", name: "Might happen", age: 8, f: ["present", "will"], ex: "If it rains, we will stay home.", tip: "It might really happen. After \"if\", use the present (not \"will\"); in the other part, use \"will\"." },
    { k: "second", use: "for dreams and pretend things about now", form: "if + past, would + verb", m: "Not real now, just imagined", i: "🦄", name: "Imaginary now", age: 10, f: ["past", "would"], ex: "If I had wings, I would fly.", tip: "Not real now, just imagined. Past after \"if\", \"would\" in the other part. With \"be\", say \"were\": If I were a bird…" },
    { k: "third", use: "to imagine a different past (it's too late now)", form: "if + had done, would have done", m: "It didn't happen: imagining the past", i: "⏪", name: "Imaginary past", age: 10, f: ["pastperf", "wouldhave"], ex: "If I had studied, I would have passed.", tip: "It didn't happen, and it can't change now. \"had + done\" after \"if\", \"would have + done\" in the other part." },
    { k: "mixed", use: "when a different past would change now", form: "if + had done, would + verb", m: "Imagined past, result now", i: "🔀", name: "Past → now", age: 10, f: ["pastperf", "would"], ex: "If I had slept, I wouldn't be tired now.", tip: "An imagined past with a result now." },
  ];
  const CONJ = [
    { k: "if", use: "when you are not sure it will happen", form: "if + …", i: "🤔", m: "maybe it happens", ex: "If it rains, we will stay in.", name: "if", age: 8, tip: "If = maybe it happens." },
    { k: "when", use: "for things you know will happen", form: "when + …", i: "⏰", m: "sure it will happen", ex: "When Dad comes, we will eat.", name: "when", age: 8, real: 1, tip: "When = you are sure it will happen (When Dad comes home, we'll eat)." },
    { k: "unless", use: "to say what happens if something does NOT happen", form: "unless = if … not", i: "🚫", m: "if … not", ex: "Unless it rains, we will play.", name: "unless", age: 10, tip: "Unless = if … not (Unless it rains = If it doesn't rain). Don't add another \"not\" after it." },
    { k: "as soon as", use: "when one thing happens right after the other", form: "as soon as + …", i: "⚡", m: "right at that moment", ex: "As soon as I get home, I will call.", name: "as soon as", age: 10, real: 1, tip: "As soon as = right at the moment it happens." },
    { k: "in case", use: "to say why you get ready before something", form: "… in case + …", i: "☂️", m: "to be ready, just in case", ex: "Take a coat in case it rains.", name: "in case", age: 10, real: 1, tip: "In case = to be ready if it happens (Take a coat in case it rains)." },
  ];
  const age = () => { try { const p = App.profile || {}; if (p.role === "teacher" || p.is_admin) return 99; const b = p.birth_date; if (!b) return 10;
    const d = new Date(b), n = new Date(); let a = n.getFullYear() - d.getFullYear(); if (n < new Date(n.getFullYear(), d.getMonth(), d.getDate())) a--; return a; } catch (e) { return 10; } };
  function make(t) {
    const T = TYPES[t]; if (!T) return null;
    if (T.kind === "list") return { k: "j", t, s: [{}, {}, {}], end: "and" };
    if (T.kind === "cond") return { k: "j", t, c: "if", lv: "first", s: [{ who: "it" }, { who: "we" }] };
    if (T.kind === "rel") return { k: "j", t, f: "past", s: [{}, { cl: 1, who: "" }] };
    if (T.kind === "vv") return { k: "j", t, f: "present", s: [{ cl: 1, who: "i" }, { cl: 1, two: 1 }] };
    if (T.kind === "so") return { k: "j", t, f: "past", su: "so", who0: "it", noun: "", s: [{}, { cl: 1, who: "we" }] };
    if (T.kind === "wish") return { k: "j", t, wt: "now", s: [{ cl: 1, who: "i" }] };
    if (T.kind === "part") return { k: "j", t, pt: "having", f: "past", s: [{ cl: 1, two: 1 }, { cl: 1, who: "she" }] };
    if (T.kind === "sub") return { k: "j", t, sv: "suggest", f: "present", w0: "i", s: [{ cl: 1, who: "she" }] };
    return { k: "j", t, s: [{}, {}] };
  }
  // a word in a slot, as it reads in a sentence ("a cake", "the moon", "Rover"); x.a = "a" (a/an by sound) | "the" | "" (nothing)
  const AN = w => /^(hour|honou?r|honest|heir)/i.test(w) ? "an" : /^(uni|use|usu|eu|one|once|u[bcfhjklmnpqrstvwxyz][aeiou])/i.test(w) && !/^un[^i]/i.test(w) ? "a" : /^[aeiou]/i.test(w) ? "an" : "a";
  const artOf = (x, w) => x && x.a === "a" ? AN(w) : x && x.a === "the" ? "the" : "";
  const isName = (w, names) => (names || []).some(n => n.toLowerCase() === w.toLowerCase()) || w === "I";
  const wordOf = (x, names, bare) => { if (!x) return ""; if (x.t) return x.t.trim(); const w = clean(x.w); if (!w) return "";
    const ww = isName(w, names) ? w : w.charAt(0).toLowerCase() + w.slice(1), a = !bare && !isName(w, names) ? artOf(x, ww) : "";
    return a ? a + " " + ww : ww; };
  // can this slot take a / an / the? (story.html sets Joiners.isNoun from the dictionary: naming words only)
  const canArt = (x, names) => !!(x && x.w && !x.t && !isName(clean(x.w), names) && api.isNoun && api.isNoun(x.w));
  const filled = x => !!(x && ((x.w || x.t || "").trim() || x.v));
  const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  // who / which / that: chosen, or guessed (people → who, things → which); commas never take "that"
  function relOf(b, names) { const x = b.s[0] || {}, w = clean(x.w || x.t || ""), person = isName(w, names) || (api.isPerson && x.w && api.isPerson(x.w));
    let r = b.rp || (person ? "who" : "which"); if (b.nd && r === "that") r = person ? "who" : "which"; return r; }
  function lvOf(b) { const L = LV.find(x => x.k === b.lv) || LV[1]; const C = CONJ.find(x => x.k === b.c) || CONJ[0]; return C.real && !["zero", "first"].includes(L.k) ? LV[1] : L; }
  function clauseText(x, form, were) {
    if (!x || !x.v) return x && (x.rest || "").trim() ? `${(x.rest || "").trim()}` : "…";
    return Tense.clause({ word: x.v, person: x.who || "she", form, neg: !!x.neg, rest: x.rest || "", were });
  }
  // the finished words, as she will read them
  function text(b, names) {
    const T = TYPES[b.t]; if (!T) return "";
    if (T.kind === "list") { const xs = (b.s || []).map(x => wordOf(x, names)).filter(Boolean); if (!xs.length) return "";
      if (xs.length === 1) return xs[0]; const last = xs.pop(); return `${xs.join(", ")}${b.ox && xs.length > 1 ? "," : ""} ${b.end || "and"} ${last}`; }
    if (T.kind === "cond") { const L = lvOf(b), c = (CONJ.find(x => x.k === b.c) || CONJ[0]).k;
      const a = clauseText(b.s[0], L.f[0], true), m = clauseText(b.s[1], L.f[1]);
      if (b.inv && c === "if" && ["first", "second", "third"].includes(L.k) && b.s[0] && b.s[0].v) {   // ✨ Had I known… · Were I to win… · Should it rain…
        const x = b.s[0], S = Tense.subjOf(x.who || "she"), Sx = S === "I" || !/^(He|She|It|We|They|You)$/.test(S) ? S : S.toLowerCase(), F = Tense.forms(x.v), r = (x.rest || "").trim();
        const lead = L.k === "third" ? `had ${Sx}${x.neg ? " not" : ""} ${F.pp}` : L.k === "second" ? `were ${Sx}${x.neg ? " not" : ""} to ${F.base}` : `should ${Sx}${x.neg ? " not" : ""} ${F.base}`;
        return b.mf ? `${cap(m)} ${lead}${r ? " " + r : ""}.` : `${cap(lead)}${r ? " " + r : ""}, ${m}.`; }
      return b.mf ? `${cap(m)} ${c} ${a}.` : `${cap(c)} ${a}, ${m}.`; }
    if (T.kind === "rel") { const x0 = b.s[0] || {}, bare = wordOf(x0, names, true), np = !bare ? "…" : b.many && !isName(bare, names) ? [x0.a === "the" ? "the" : "", Tense.PL(bare)].filter(Boolean).join(" ") : wordOf(x0, names), x = b.s[1] || {}, rp = relOf(b, names), f = b.f || "past";
      let cl = "…";
      if (x.v) { if (x.who) cl = Tense.clause({ word: x.v, person: x.who, form: f, neg: !!x.neg, rest: x.rest || "" });
        else { const one = !b.many; cl = Tense.clause({ word: x.v, person: one ? "it" : "they", form: f, neg: !!x.neg, rest: x.rest || "" }).replace(/^(it|they)\s+/i, ""); } }
      const r2 = x.who && b.drop && !b.nd ? "" : rp + " ";
      return b.nd ? `${np}, ${r2}${cl},` : `${np} ${r2}${cl}`; }
    if (T.kind === "wish") { const x = b.s[0] || {}, f = { now: "past", past: "pastperf", would: "would" }[b.wt || "now"];
      return `${b.io ? "If only" : "I wish"} ${clauseText(x, f, true)}${b.io ? "!" : "."}`; }
    if (T.kind === "vv") { const x = b.s[0] || {}, y = b.s[1] || {};
      const main = x.v ? Tense.clause({ word: x.v, person: x.who || "i", form: b.f || "present", neg: !!x.neg, rest: "" }) : "…";
      const k2 = x.v ? vvKind(x.v) : "to", useIng = k2 === "ing" || (k2 === "both" && b.vp === "ing"), F2 = y.v ? Tense.forms(y.v) : null;
      const sec = F2 ? (useIng ? F2.ing : "to " + F2.base) : "…";
      return `${cap(main)} ${sec}${(y.rest || "").trim() ? " " + y.rest.trim() : ""}.`; }
    if (T.kind === "part") { const x = b.s[0] || {}, y = b.s[1] || {}, F = x.v ? Tense.forms(x.v) : null;
      const lead = F ? (b.pt === "having" ? `having ${F.pp}` : F.ing) + ((x.rest || "").trim() ? " " + x.rest.trim() : "") : "…";
      return `${cap(lead)}, ${clauseText(y, b.f || "past")}.`; }
    if (T.kind === "sub") { const x = b.s[0] || {}, sv = b.sv || "suggest", w0 = b.w0 || "i";
      const head = sv === "important" ? `It ${b.f === "past" ? "was" : "is"} important` : Tense.clause({ word: sv, person: w0, form: b.f || "present", neg: false, rest: "" });
      const S = x.who ? Tense.subjOf(x.who) : "she", Sx = S === "I" || /^[A-Z][a-z]+$/.test(S) && !/^(He|She|It|We|They|You)$/.test(S) ? S : S.toLowerCase();
      const v = x.v ? Tense.forms(x.v).base : "…";
      return `${cap(head)} that ${Sx} ${x.neg ? "not " : ""}${v}${(x.rest || "").trim() ? " " + x.rest.trim() : ""}.`; }
    if (T.kind === "so") { const adj = (wordOf(b.s[0], names, true) || "…").toLowerCase(), x = b.s[1] || {}, f = b.f || "past", p = b.who0 || "it";
      const one = Tense.one(p), be = { past: p === "i" || one ? "was" : "were", present: p === "i" ? "am" : one ? "is" : "are", will: "will be" }[f] || "was";
      const S = Tense.subjOf(p), mid = b.su === "such" ? `such ${AN(adj)} ${adj} ${(b.noun || "day").trim()}` : `so ${adj}`;
      return `${cap(S === "I" ? "I" : S.toLowerCase())} ${be} ${mid} that ${clauseText(x, f === "will" ? "will" : f)}.`; }
    const [p1, p2] = T.parts, a = wordOf(b.s[0], names) || "…", z = wordOf(b.s[1], names) || "…";
    return `${p1} ${a} ${p2} ${z}`;
  }
  const slotDone = (b, x) => x && (x.cl || TYPES[b.t].kind === "cond" ? !!x.v : filled(x));
  const complete = b => { const T = TYPES[b.t]; if (!T) return false; if (T.kind === "list") return (b.s || []).filter(filled).length >= 2; return (b.s || []).every(x => slotDone(b, x)); };
  const label = b => { const T = TYPES[b.t]; if (!T) return ""; if (T.kind === "cond") { const L = lvOf(b); return `${b.c || "if"} · ${L.name.toLowerCase()}`; } return T.name; };
  const words = b => (b.s || []).flatMap(x => [x.w, x.v]).filter(Boolean);
  // the next slot that still needs something
  const nextEmpty = (b, from) => { const s = b.s || []; for (let n = from + 1; n < s.length; n++) if (!slotDone(b, s[n])) return n; return -1; };
  // ---- the frame on the story board ----
  const css = `
.jbox{display:grid;gap:6px;flex:1;min-width:0}.jhd{display:flex;flex-wrap:wrap;gap:6px;align-items:center;font:800 .9rem var(--f-body,system-ui)}
.jhd .jt{background:#ede9fe;color:#5b21b6;border-radius:999px;padding:2px 10px}
.jslots{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.jw{font:800 .95rem var(--f-body,system-ui);color:#6d28d9}
.jslot{display:inline-flex;align-items:center;gap:4px;border:2px dashed #c4b5fd;background:#faf5ff;border-radius:12px;padding:4px 10px;font:700 .92rem var(--f-body,system-ui);cursor:pointer;color:#1e1b4b;min-height:34px}
.jslot.full{border-style:solid;border-color:#a78bfa;background:#fff}.jslot.act{border-color:#7c3aed;box-shadow:0 0 0 4px #ddd6fe;animation:jglow 1.4s ease-in-out infinite}
@keyframes jglow{50%{box-shadow:0 0 0 7px #ede9fe}}
.jwho{border:1.5px solid #c7d2fe;background:#fff;border-radius:999px;padding:3px 10px;font:800 .85rem var(--f-body,system-ui);color:#3730a3;cursor:pointer}.jwho.on{background:#4338ca;color:#fff;border-color:#4338ca}.jart{border:1px dashed #a78bfa;background:#fff;color:#7c3aed;border-radius:8px;font:700 .78rem var(--f-body,system-ui);padding:1px 6px;margin-right:4px;cursor:pointer}.jart.on{border-style:solid;background:#ede9fe;font-size:.9rem}
.jx{border:0;background:none;color:#94a3b8;cursor:pointer;font-size:.8rem;padding:0 2px}.jslot .ph{color:#7c3aed;font-weight:700}
.jcl{display:flex;flex-wrap:wrap;gap:5px;align-items:center;border:2px dashed #c4b5fd;background:#faf5ff;border-radius:12px;padding:5px 8px;cursor:pointer}
.jcl.act{border-color:#7c3aed;box-shadow:0 0 0 4px #ddd6fe}.jcl.full{border-style:solid;border-color:#a78bfa;background:#fff}
.jcl select,.jcl input{font:700 .88rem var(--f-body,system-ui);border:1.5px solid #ddd6fe;border-radius:8px;padding:3px 6px;background:#fff;color:#1e1b4b}.jcl input:not([type]){width:9em}.jcl input[type=checkbox]{width:auto;margin:0}
.jcl .jv{font:800 .92rem var(--f-body,system-ui);color:#6d28d9}.jcl label{font:700 .78rem var(--f-body,system-ui);color:#64748b;display:inline-flex;gap:3px;align-items:center}
.jseg{display:flex;flex-wrap:wrap;gap:4px}.jseg button{border:1.5px solid #ddd6fe;background:#fff;border-radius:999px;padding:3px 9px;font:800 .78rem var(--f-body,system-ui);cursor:pointer;color:#1e1b4b}
.jseg button[aria-pressed=true]{background:#7c3aed;border-color:#7c3aed;color:#fff}
.jout{font:800 1.02rem var(--f-display,system-ui);color:#1e1b4b;background:#f5f3ff;border-radius:10px;padding:5px 10px}.jedit{font:800 .8rem var(--f-body,system-ui);border:1.5px solid #c4b5fd;background:#fff;color:#5b21b6;border-radius:999px;padding:3px 10px;cursor:pointer;margin-left:6px}.jedit:hover{background:#f5f3ff}.jbox.jclosed{gap:6px}.jbox.jclosed .jout{display:block}.jtip{font-size:.82rem;color:#6d28d9}.jtip.warn{color:#b45309;font-weight:700}
.jmenu{width:min(680px,calc(100vw - 24px));max-height:70vh;overflow:auto;position:absolute;z-index:40;background:var(--sheet,#fff);border:1.5px solid var(--rule,#e2e8f0);border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.15);padding:8px;display:grid;gap:4px;min-width:250px}
.jbox .wb-ic>button.todo .c{border-style:dashed;border-color:#a78bfa;color:#7c3aed}
.jparts{display:flex;flex-wrap:wrap;gap:8px;align-items:stretch;justify-content:center;width:100%}
.jparts.two{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:stretch}
@media (max-width:640px){.jparts.two{grid-template-columns:1fr}.jparts.two .jswap{justify-self:center}.jparts.two .jswap svg{transform:rotate(90deg)}}
.jparts>.jw,.jparts>small.jw{align-self:center;font:800 .9rem var(--f-body,system-ui);color:#7c3aed}
.jpc{flex:1 1 170px;max-width:320px;display:grid;gap:6px;align-content:start;background:#fff;border:1.5px solid #e9d5ff;border-radius:14px;padding:9px 10px;cursor:pointer;transition:border-color .15s,box-shadow .15s;min-width:0}
.jparts.two .jpc{max-width:none}
.jpc:hover{border-color:#c4b5fd}.jpc.act{border-color:#7c3aed;box-shadow:0 0 0 3px #ede9fe}.jpc.full{background:#fdfcff}
.jpc-who{flex:0 1 140px}
.jpc-h{font:800 .66rem var(--f-body,system-ui);text-transform:uppercase;letter-spacing:.06em;color:#7c3aed}
.jpc-r{display:flex;align-items:center;gap:6px;min-width:0}.jpc-i{font-size:.9rem;width:1.1rem;text-align:center}
.jpc-v{font:800 1rem var(--f-display,system-ui);color:#1e1b4b;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.jpc select{flex:1;min-width:0;font:700 .82rem var(--f-body,system-ui);border:1.5px solid #e9d5ff;border-radius:8px;padding:3px 6px;background:#fff;color:#1e1b4b;height:30px}
.jpc input:not([type]){width:100%;box-sizing:border-box;font:600 .8rem var(--f-body,system-ui);border:1.5px solid #f3e8ff;border-radius:8px;padding:4px 8px;background:#faf5ff;color:#1e1b4b;height:30px}
.jpc-pick{display:block;text-align:center;font:700 .76rem var(--f-body,system-ui);color:#7c3aed;border:1.5px dashed #c4b5fd;border-radius:10px;padding:6px;background:#faf5ff}
.jpc.act .jpc-pick{animation:jglow 1.4s ease-in-out infinite}
.jpc .jx{font-size:.75rem}
.jpc-not{display:inline-flex;align-items:center;gap:4px;font:700 .74rem var(--f-body,system-ui);color:#64748b;cursor:pointer}.jpc-not input{margin:0;width:14px;height:14px;accent-color:#7c3aed}
.jswap{align-self:center;display:grid;justify-items:center;gap:2px;border:0;background:none;cursor:pointer;color:#7c3aed;padding:0}
.jswap svg{width:34px;height:34px;padding:7px;box-sizing:border-box;border-radius:50%;border:1.5px solid #c4b5fd;background:#fff;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;transition:transform .25s,background .2s}
.jswap:hover svg{background:#f5f3ff;transform:rotate(180deg)}.jswap small{font:800 .68rem var(--f-body,system-ui);text-transform:uppercase;letter-spacing:.05em}
.jpanel .jcl,.jpanel .jslot{border-style:solid}
.jpanel{border:1.5px dashed #ddd6fe;border-radius:14px;background:#fff;padding:10px;display:flex;flex-wrap:wrap;gap:6px;justify-content:center}.jpanel .wb-card[aria-pressed="true"]{border-color:#7c3aed!important;background:#f5f3ff!important;box-shadow:0 0 0 3px #ede9fe}.jpanel .wb-card i{color:#6d28d9}
.jbox .wb-ic{justify-content:flex-start}.jbox .wb-ic>button.on .c{background:#7c3aed;border-color:#7c3aed}.jbox .wb-ic>button[aria-expanded="true"] .c{box-shadow:0 0 0 4px #ede9fe;border-color:#7c3aed}
.jmenu button:not(.wb-card){all:unset;cursor:pointer;padding:7px 10px;border-radius:10px;font:700 .92rem var(--f-body,system-ui);display:grid}.jmenu button:hover{background:#f5f3ff}.jmenu small{color:#64748b;font-weight:600}`;
  // round choices (same look as the sentence boxes): which panel is open, per block (not saved)
  const OPEN = {};
  // the word pairs are one joiner: [type, icon, meaning, when we use it, pattern, example]
  const PAIRS = [
    ["both", "🤝", "the two together", "when both are true", "both A and B", "Both Jad and Reem laughed."],
    ["either", "🔀", "one of the two, not both", "when there is a choice", "either A or B", "You can have either tea or juice."],
    ["neither", "🚫", "not this one and not that one", "when both are not true", "neither A nor B", "Neither cats nor dogs can fly."],
    ["notonly", "➕", "this, and even more", "when the second part is a surprise", "not only A but also B", "She is not only smart but also kind."]
  ];
  // fixed teaching examples for the option cards: [meaning, example, icon, when we use it]
  // fixed teaching cards for every joiner option: [meaning, example, icon, when we use it, pattern]
  // a key can start with the joiner kind ("rel|f|past") to be more exact than the general one ("f|past")
  const SEGX = {
    "rp|who": ["for people", "the girl who won the race", "🧑", "to say which person you mean", "person + who + doing word"],
    "rp|which": ["for things and animals", "the book which I read", "📘", "to say which thing you mean", "thing + which + …"],
    "rp|that": ["for people and things", "the dog that barked", "🔗", "in everyday English, for both (not after a comma)", "person / thing + that + …"],
    "f|past": ["it already happened", "", "", "for stories and finished things", ""], "f|present": ["now, or every day", "", "", "for now and habits", ""], "f|will": ["later", "", "", "for the future", ""],
    "rel|f|past": ["it already happened", "the man who helped me", "", "for stories and finished things", "who + past"],
    "rel|f|present": ["now, or every day", "the man who helps me", "", "for now and habits", "who + present"],
    "rel|f|will": ["later", "the man who will help me", "", "for the future", "who + will + verb"],
    "vv|f|past": ["it already happened", "I wanted to read.", "", "for finished things", "past + to / -ing"],
    "vv|f|present": ["now, or every day", "I want to read.", "", "for now and habits", "present + to / -ing"],
    "vv|f|will": ["later", "I will want to read.", "", "for the future", "will + verb + to / -ing"],
    "part|f|past": ["it already happened", "Having eaten, she left.", "", "for stories", "…, + past"],
    "part|f|present": ["now, or every day", "Having eaten, she leaves.", "", "for now and habits", "…, + present"],
    "part|f|will": ["later", "Having eaten, she will leave.", "", "for the future", "…, + will + verb"],
    "so|f|past": ["it already happened", "It was so cold that we stayed home.", "", "for stories", "was / were so … that + past"],
    "so|f|present": ["now, or every day", "It is so cold that we stay home.", "", "for now", "is / are so … that + present"],
    "so|f|will": ["later", "It will be so cold that we will stay home.", "", "for the future", "will be so … that + will"],
    "sub|f|past": ["it already happened", "I suggested that she be on time.", "", "", "suggested that + base verb"],
    "sub|f|present": ["now", "I suggest that she be on time.", "", "", "suggest that + base verb"],
    "wt|now": ["a wish about now", "I wish I had a dog.", "😔", "go one step back in time", "I wish + past"],
    "wt|past": ["a wish about the past", "I wish I had listened.", "⏪", "to say sorry about something that is over", "I wish + had done"],
    "wt|would": ["please stop!", "I wish you would stop!", "🙄", "to complain about what someone keeps doing (not about I)", "I wish + someone + would"],
    "su|so": ["so + describing word", "It was so cold that we stayed home.", "💥", "when only a describing word comes next", "so + cold + that"],
    "su|such": ["such a + describing word + thing", "It was such a cold day that we stayed home.", "🌨️", "when a thing word comes after it", "such a + cold day + that"],
    "pt|having": ["first one, then the other", "Having finished her homework, she went out.", "⏮️", "the first thing was finished before the second", "Having + done, …"],
    "pt|ing": ["both at the same time", "Walking home, she saw a cat.", "🔄", "two things happening together", "-ing, …"],
    "vp|to": ["to + base verb", "I like to swim.", "➡️", "for a plan or a choice", "like + to + swim"],
    "vp|ing": ["-ing", "I like swimming.", "🏊", "for the activity itself", "like + swimming"],
    "sv|suggest": ["give an idea", "I suggest that she be on time.", "💡", "to give an idea politely", "suggest that + base verb"],
    "sv|insist": ["say it strongly", "He insists that we stay.", "✊", "when you won't change your mind", "insist that + base verb"],
    "sv|recommend": ["advise", "I recommend that he rest.", "👍", "to give advice", "recommend that + base verb"],
    "sv|demand": ["order", "They demand that it stop.", "📢", "for a strong order", "demand that + base verb"],
    "sv|important": ["it matters", "It is important that you be kind.", "⭐", "to say something really matters", "it is important that + base verb"]
  };
  const SV = p => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  const JICO = {
    link: SV('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
    real: SV('<path d="M7 17a4 4 0 0 1 .5-8 5.5 5.5 0 0 1 10.6 1.5A3.3 3.3 0 0 1 17.5 17z"/>'),
    swap: SV('<path d="M5 8h13l-3-3M19 16H6l3 3"/>'),
    star: SV('<path d="M12 4l2.3 4.8 5.2.7-3.8 3.6.9 5.2L12 15.8l-4.6 2.5.9-5.2-3.8-3.6 5.2-.7z"/>'),
    comma: SV('<circle cx="12" cy="10" r="2.2"/><path d="M13.8 11c0 3-1.3 5-3.3 6"/>'),
    list: SV('<path d="M9 7h10M9 12h10M9 17h10"/><circle cx="5" cy="7" r=".6"/><circle cx="5" cy="12" r=".6"/><circle cx="5" cy="17" r=".6"/>'),
    cut: SV('<circle cx="6.5" cy="17" r="2.5"/><circle cx="17.5" cy="17" r="2.5"/><path d="M8.3 15.3L18 5M15.7 15.3L6 5"/>'),
    form: SV('<path d="M5 12h4l2-5 2 10 2-5h4"/>'),
    parts: SV('<rect x="3" y="6" width="8" height="12" rx="2"/><rect x="13" y="6" width="8" height="12" rx="2"/>'),
    part: SV('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>'),
    word: SV('<rect x="4" y="6" width="16" height="12" rx="3"/><path d="M8 12h8"/>')
  };
  const ico = k => JICO[k] || (window.Tense && Tense.ICO && Tense.ICO[k]) || JICO.form;
  const plainLab = l => String(l).replace(/<[^>]*>/g, "").replace(/^[^A-Za-z(…"']+/u, "").trim();
  const addCss = () => { if (window.Tense && Tense.css) Tense.css(); if (!document.getElementById("joiners-css")) { const s = document.createElement("style"); s.id = "joiners-css"; s.textContent = css; document.head.appendChild(s); } };
  // 👤 who: a small button that opens the same Who? panel as the doing-word box (🎭 My characters · 🙋 Pronouns)
  const JUI = {}, WHO = {};
  function whoSel(k, n, x, cast, none, attr) {
    const key = attr ? (/jwho0/.test(attr) ? `who0|${k}` : `w0|${k}`) : `s|${k}|${n}`, w = x.who || "";
    WHO[key] = { none, cur: w };
    const lab = !w ? (none ? none.replace(/\s*\(.*$/, "") : "who?") : /^c:/.test(w) ? w.slice(2) : Tense.subjOf(w) === "I" ? "I" : Tense.subjOf(w).toLowerCase();
    return `<button type="button" class="jwho${OPEN[k] === "who:" + key ? " on" : ""}" data-jwhoopen="${k}|${esc(key)}" aria-label="Who: ${esc(lab)}">👤 ${esc(lab)} ▾</button>`;
  }
  // act = [k, n] the glowing slot; cast = character names
  function frame(b, k, act, cast) {
    addCss(); const T = TYPES[b.t]; if (!T) return "";
    const on = n => act && act[0] === k && act[1] === n, A = age();
    // every part to fill becomes a round button too; the part opens below when tapped
    const SL = [], whoTxt = w => { if (!w) return ""; if (/^c:/.test(w)) return w.slice(2); const S = Tense.subjOf(w); return S === "I" ? S : S.toLowerCase(); };
    const reg = (n, html, val, full) => { SL.push({ n, val, full }); return html; };
    // the parts are cards side by side: who · the word (pick it from the list, or type it) · more words · not
    const head = (lab, n) => `<div class="jpc-h">${esc(lab || "word " + (n + 1))}</div>`;
    const pickOrType = (n, what, attr) => `<span class="jpc-pick">${on(n) ? "👈 pick a " + what + " from the list" : "tap here, then pick a " + what}</span><input ${attr}="${k}|${n}" placeholder="⌨️ or type it" aria-label="Type the ${what}">`;
    const whoC = (html, w) => { SL.push({ n: "w", val: whoTxt(w) || "who?", full: true }); return `<div class="jpc jpc-who full"><div class="jpc-h">who?</div><div class="jpc-r"><span class="jpc-i">👤</span>${html}</div></div>`; };
    const wslot = (x, n) => reg(n, `<div class="jpc${filled(x) ? " full" : ""}${on(n) ? " act" : ""}" data-jslot="${k}|${n}"${filled(x) ? "" : ' title="Tap, then pick a word on the left"'}>${head("", n)}
        ${filled(x) ? `<div class="jpc-r">${canArt(x, cast) ? `<button type="button" class="jart${x.a ? " on" : ""}" data-jart="${k}|${n}" title="a / an → the → nothing">${x.a ? esc(artOf(x, wordOf(x, cast, true))) : "＋a/the"}</button>` : ""}<b class="jpc-v">${esc(wordOf(x, cast, true))}</b><button type="button" class="jx" data-jx="${k}|${n}" aria-label="Empty this word">✕</button></div>` : pickOrType(n, "word", "data-jwt")}</div>`,
      filled(x) ? wordOf(x, cast) : "…", filled(x));
    const clSlot = (x, n, lab, o2) => { o2 = o2 || {};
      return reg(n, `<div class="jpc${x.v ? " full" : ""}${on(n) ? " act" : ""}" data-jslot="${k}|${n}"${x.v ? "" : ' title="Tap, then pick a doing word on the left"'}>${head(lab || (o2.noWho ? "doing word" : "the other part"), n)}
        ${o2.noWho ? "" : `<div class="jpc-r"><span class="jpc-i" title="Who">👤</span>${whoSel(k, n, x, cast, o2.whoNone)}</div>`}
        ${x.v ? `<div class="jpc-r"><span class="jpc-i" title="Doing word">🏃</span><b class="jpc-v">${esc(clean(x.v).toLowerCase())}</b><button type="button" class="jx" data-jx="${k}|${n}" aria-label="Take away the doing word">✕</button></div>` : pickOrType(n, "doing word", "data-jvt")}
        <input data-jrest="${k}|${n}" value="${esc(x.rest || "")}" placeholder="＋ more words" aria-label="More words">
        ${o2.noNeg ? "" : `<label class="jpc-not"><input type="checkbox" data-jneg="${k}|${n}"${x.neg ? " checked" : ""}> 🚫 not</label>`}</div>`,
        [lab, o2.noWho ? "" : whoTxt(x.who), x.v ? clean(x.v).toLowerCase() : "…"].filter(Boolean).join(" "), !!x.v); };
    const wslotH = (x, n) => `<span class="jslot${filled(x) ? " full" : ""}${on(n) ? " act" : ""}" data-jslot="${k}|${n}" role="button" tabindex="0" title="Tap, then pick a word on the left">${filled(x) ? `${canArt(x, cast) ? `<button type="button" class="jart${x.a ? " on" : ""}" data-jart="${k}|${n}" data-x="" title="${x.a ? "Tap to change: a/an → the → nothing" : "Does it need a, an or the? Tap to add"}">${x.a ? esc(artOf(x, wordOf(x, cast, true))) : "＋a/the"}</button>` : ""}${esc(wordOf(x, cast, true))}<button type="button" class="jx" data-jx="${k}|${n}" aria-label="Empty this box">✕</button>` : `<span class="ph">⬚ ${on(n) ? "pick a word" : "tap here"}</span>`}</span>`;
    let body = "", ctl = "", tip = T.tip, warn = "";
    // every control becomes a round button: G = [{k, ico, name, val, on, html (panel) | attr (one-tap toggle)}]
    const CARD = (...a) => window.Tense && Tense.card ? Tense.card(...a) : "", CARDS = h => window.Tense && Tense.cards ? Tense.cards(h) : h;
    const DEF = make(b.t) || {}, G = [], SEGI = { f: ["when", "When"], wt: ["when", "About"], vp: ["link", "Then"], pt: ["link", "Start"], sv: ["link", "Verb"], su: ["link", "so / such"], rp: ["link", "Joiner"] };
    const seg = (key, opts, cur) => { const [ic, nm] = SEGI[key] || ["form", key], c = opts.find(o2 => o2[0] === cur) || opts[0];
      G.push({ k: key, ico: ic, name: nm, val: plainLab(c[1]), on: true, html: CARDS(opts.map(([v, l, t2]) => { const m = String(l).match(/^(\p{Extended_Pictographic}\uFE0F?)\s*(.*)$/u);
        const X = SEGX[T.kind + "|" + key + "|" + v] || SEGX[key + "|" + v] || [];
        return CARD(`data-jopt="${k}|${key}|${v}"`, cur === v, m ? m[1] : X[2] || "", m ? m[2] : plainLab(l), X[0] || t2 || "", X[1] || "", X[3] || "", X[4] || ""); }).join("")) }); return ""; };
    const tog = (key, l, t2, ic) => { G.push({ k: key, ico: ic || "star", name: plainLab(l), val: plainLab(l), on: !!b[key], attr: `data-jopt="${k}|${key}|!" aria-pressed="${!!b[key]}"${t2 ? ` title="${esc(t2)}"` : ""}` }); return ""; };
    const TIMES = [["past", "⬅️ past"], ["present", "🔄 now"], ["will", "➡️ future"]];
    const clSlotH = (x, n, lab, o2) => { o2 = o2 || {}; return `<span class="jcl${x.v ? " full" : ""}${on(n) ? " act" : ""}" data-jslot="${k}|${n}" title="Tap, then pick a doing word on the left">
        ${lab ? `<small class="jw">${esc(lab)}</small>` : ""}${o2.noWho ? "" : whoSel(k, n, x, cast, o2.whoNone)}${x.v ? `<span class="jv">${esc(clean(x.v).toLowerCase())}</span><button type="button" class="jx" data-jx="${k}|${n}" aria-label="Take away the verb">✕</button>` : `<span class="ph" style="color:#7c3aed;font-weight:700">⬚ ${on(n) ? "pick a doing word" : "doing word"}</span>`}
        <input data-jrest="${k}|${n}" value="${esc(x.rest || "")}" placeholder="+ more words" aria-label="More words">${o2.noNeg ? "" : `<label><input type="checkbox" data-jneg="${k}|${n}"${x.neg ? " checked" : ""}> not</label>`}</span>`; };
    if (T.kind === "list") {
      body = (b.s || []).map((x, n) => (n ? `<span class="jw">${n === b.s.length - 1 ? esc(b.end || "and") : ","}</span>` : "") + wslot(x, n)).join("") + (b.s.length < 8 ? (G.push({ k: "add", ico: "more", name: "One more word", val: "one more", on: false, attr: `data-jadd="${k}" title="One more word"` }), "") : "");
      G.push({ k: "end", ico: "list", name: "Last joiner", val: (b.end || "and") + " last", on: true, html: CARDS(["and", "or"].map(e => CARD(`data-jend="${k}|${e}"`, (b.end || "and") === e, e === "and" ? "➕" : "🔀", `… ${e} last`, e === "and" ? "all of them" : "just one of them", e === "and" ? "We need milk, eggs and bread." : "Do you want tea, milk or juice?", e === "and" ? "when you mean every one" : "when you choose only one")).join("")) });
      if (A >= 10) G.push({ k: "ox", ico: "comma", name: "Oxford comma", val: "Oxford comma", on: !!b.ox, attr: `data-jox="${k}" aria-pressed="${!!b.ox}" title="A comma before and / or"` });
    } else if (T.kind === "cond") {
      const L = lvOf(b), C = CONJ.find(x => x.k === b.c) || CONJ[0];
      if (C.real && b.lv && !["zero", "first"].includes(b.lv)) warn = `"${C.name}" is for real things; for imagined ones use "if".`;
      if (C.k === "unless" && b.s[0] && b.s[0].neg) warn = `"Unless" already means "if not": take away the "not".`;
      const clH = (x, n, lab) => `<span class="jcl${x.v ? " full" : ""}${on(n) ? " act" : ""}" data-jslot="${k}|${n}" title="Tap, then pick a doing word on the left">
        <small class="jw">${lab}</small>${whoSel(k, n, x, cast)}${x.v ? `<span class="jv">${esc(clean(x.v).toLowerCase())}</span><button type="button" class="jx" data-jx="${k}|${n}" aria-label="Take away the verb">✕</button>` : `<span class="ph" style="color:#7c3aed;font-weight:700">⬚ ${on(n) ? "pick a doing word" : "doing word"}</span>`}
        <input data-jrest="${k}|${n}" value="${esc(x.rest || "")}" placeholder="+ more words" aria-label="More words"><label><input type="checkbox" data-jneg="${k}|${n}"${x.neg ? " checked" : ""}> not</label></span>`;
      const cl = (x, n, lab) => clSlot(x, n, lab);
      const invOn = b.inv && C.k === "if" && ["first", "second", "third"].includes(L.k), lab0 = invOn ? { third: "had…", second: "were … to", first: "should…" }[L.k] : C.name, first = cl(b.s[0], 0, b.mf ? lab0 : cap(lab0)), main = cl(b.s[1], 1, b.mf ? "what happens" : "then");
      const swap = `<button type="button" class="jswap" data-jmf="${k}" title="Swap the two parts: say it the other way round" aria-label="Swap the two parts"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h13l-3-3M19 16H6l3 3"/></svg><small>swap</small></button>`;
      body = b.mf ? main + swap + first : first + swap + main;
      const live = ch => complete(b) ? text({ ...b, ...ch }, cast) : "";
      const invNow = b.inv && C.k === "if" && ["first", "second", "third"].includes(L.k);
      G.push({ k: "c", ico: "link", name: "Joiner", val: invNow ? "if (hidden ✨)" : C.name, on: true, html: CARDS(CONJ.filter(x => x.age <= A).map(x => CARD(`data-jc="${k}|${x.k}"`, C.k === x.k, x.i, x.name, x.m, x.ex, x.use, x.form)).join("")) });
      G.push({ k: "lv", ico: "real", name: "How real is it?", val: L.name, on: true, html: CARDS(LV.filter(x => x.age <= A && (!C.real || ["zero", "first"].includes(x.k))).map(x => CARD(`data-jlv="${k}|${x.k}"`, L.k === x.k, x.i, x.name, x.m, x.ex, x.use, x.form)).join("")) });
      if (A >= 12 && C.k === "if" && ["first", "second", "third"].includes(L.k)) tog("inv", "✨ Had I known…", "Formal: drop if and turn it round");
      tip = b.inv && C.k === "if" && ["first", "second", "third"].includes(L.k) ? "Formal style: leave out if and turn the first part round. Had I known (third), Were I to win (second), Should it rain (first)." : `${L.tip} ${C.tip}`;
    } else if (T.kind === "rel") {
      const rp = relOf(b, cast), x = b.s[0] || {}, objRel = !!(b.s[1] && b.s[1].who), person = isName(clean(x.w || ""), cast) || (api.isPerson && x.w && api.isPerson(x.w));
      body = wslot(b.s[0], 0) + (b.nd ? `<span class="jw">,</span>` : "") + clSlot(b.s[1], 1, objRel && b.drop && !b.nd ? "(that)" : rp, { whoNone: "— (it / they do it)" });
      ctl = seg("rp", [["who", "who", "for people"], ["which", "which", "for things"], ["that", "that", "people and things"]], b.rp || rp)
        + `<span class="jseg">${tog("nd", "⸴ extra info", "Extra information between commas", "comma")}${objRel && !b.nd ? tog("drop", `leave out ${rp}`, "", "cut") : ""}${tog("many", "👥 many", "", "many")}</span>` + seg("f", TIMES, b.f || "past");
      if (b.rp === "who" && x.w && !person) warn = "who is for people. For things, use which or that.";
      if (b.rp === "which" && person) warn = "which is for things. For people, use who or that.";
      if (b.nd && b.rp === "that") warn = "With commas (extra information), use who or which, never that.";
      tip = b.nd ? "Extra information between commas: the sentence still works without it (Rover, who loves bones, ran home)." : objRel ? "Someone else does the action (the book that I read): you can leave out that." : T.tip;
    } else if (T.kind === "wish") {
      const x = b.s[0] || {}; body = `<span class="jw">${b.io ? "If only" : "I wish"}</span>` + clSlot(x, 0, "");
      ctl = `<span class="jseg">${tog("io", "If only", "Stronger than I wish", "star")}</span>` + seg("wt", [["now", "😔 about now"], ["past", "⏪ about the past"], ["would", "🙄 please stop (would)"]], b.wt || "now");
      tip = { now: "About now: one step back in time. I wish I had a dog. I wish it were Friday.", past: "About the past: had + done. I wish I had listened.", would: "To complain about what someone keeps doing: I wish you would stop! (Not about yourself.)" }[b.wt || "now"];
      if (b.wt === "would" && (x.who || "i") === "i") warn = "Use would for other people (I wish you would…), not for I.";
    } else if (T.kind === "vv") {
      const x = b.s[0] || {}, k2 = x.v ? vvKind(x.v) : "to", useIng = k2 === "ing" || (k2 === "both" && b.vp === "ing");
      body = clSlot(x, 0, "") + `<span class="jw">${!x.v ? "+" : useIng ? "+ -ing" : "+ to"}</span>` + clSlot(b.s[1] || {}, 1, "", { noWho: 1, noNeg: 1 });
      ctl = seg("f", TIMES, b.f || "present") + (k2 === "both" ? seg("vp", [["to", "+ to"], ["ing", "+ -ing"]], b.vp || "to") : "");
      tip = x.v ? (k2 === "ing" ? `${clean(x.v).toLowerCase()} is followed by -ing (I enjoy reading).` : k2 === "both" ? `${clean(x.v).toLowerCase()} can take -ing or to: both are right.` : `${clean(x.v).toLowerCase()} is followed by to + the base verb (I want to read).`) : T.tip;
    } else if (T.kind === "part") {
      body = clSlot(b.s[0] || {}, 0, b.pt === "having" ? "having +" : "-ing", { noWho: 1, noNeg: 1 }) + `<span class="jw">,</span>` + clSlot(b.s[1] || {}, 1, "");
      ctl = seg("pt", [["having", "Having done… (first)"], ["ing", "Walking… (same time)"]], b.pt || "having") + seg("f", TIMES, b.f || "past");
    } else if (T.kind === "sub") {
      const SV = [["suggest", "suggest"], ["insist", "insist"], ["recommend", "recommend"], ["demand", "demand"], ["important", "it is important"]];
      body = (b.sv === "important" ? "" : whoC(whoSel(k, 0, { who: b.w0 || "i" }, cast, "", `data-jw0="${k}"`), b.w0 || "i")) + `<span class="jw">${esc((SV.find(x => x[0] === (b.sv || "suggest")) || SV[0])[1])} that</span>` + clSlot(b.s[0] || {}, 0, "");
      ctl = seg("sv", SV, b.sv || "suggest") + seg("f", [["past", "⬅️ past"], ["present", "🔄 now"]], b.f || "present");
    } else if (T.kind === "so") {
      body = whoC(whoSel(k, 0, { who: b.who0 || "it" }, cast, "", `data-jwho0="${k}"`), b.who0 || "it") + `<span class="jw">${b.su === "such" ? "… such a" : "… so"}</span>` + wslot(b.s[0], 0)
        + (b.su === "such" ? `<label class="jw" style="display:inline-flex;gap:6px;align-items:center">which thing? <input data-jtxt="${k}|noun" value="${esc(b.noun || "")}" placeholder="day, dog…" aria-label="Which thing?" style="width:7em;font:700 .88rem var(--f-body,system-ui);border:1.5px solid #ddd6fe;border-radius:8px;padding:3px 6px"></label>` : "")
        + `<span class="jw">that</span>` + clSlot(b.s[1] || {}, 1, "");
      ctl = seg("su", [["so", "so …"], ["such", "such a …"]], b.su || "so") + seg("f", TIMES, b.f || "past");
    } else {
      body = wslot(b.s[0], 0) + `<span class="jw">${esc(T.parts[1])}</span>` + wslot(b.s[1], 1);
      // one joiner for all the word pairs: switch between them, the second word follows by itself
      G.push({ k: "t", ico: "link", name: "Pair", val: T.parts.join(" … "), on: true, html: CARDS(PAIRS.filter(p => TYPES[p[0]].age <= A).map(([t2, i, mean, use, form, ex]) => CARD(`data-jopt="${k}|t|${t2}"`, b.t === t2, i, TYPES[t2].parts.join(" … "), mean, ex, use, form)).join("")) });
    }
    if (!T.kind) body = `<span class="jw">${esc(cap(T.parts[0]))}</span>` + body;
    const out = text(b, cast);
    // ✅ a finished joiner shows only its sentence; the parts open while she is changing it
    const editing = Object.prototype.hasOwnProperty.call(OPEN, k) || (act && act[0] === k);
    if (complete(b) && !editing && !warn) return `<span class="jbox jclosed"><span class="jhd"><span class="jt">🔗 ${esc(T.i)} ${esc(T.name)}</span><button type="button" class="jedit" data-jop="${k}|words" title="Change this sentence">✏️ Change</button>${ctl}</span><span class="jout">${esc(out)}</span></span>`;
    if (SL.length) { const parts = SL.filter(x => x.n !== "w"), done = parts.every(x => x.full);
      const W = { k: "words", ico: "parts", name: "The words", val: SL.map(x => x.val).join(" · "), on: done, todo: !done, html: `<div class="jparts${T.kind === "cond" ? " two" : ""}">${body}</div>` };
      G.splice(G.length ? 1 : 0, 0, W); }
    if (act && act[0] === k && SL.length && (OPEN[k] === undefined || OPEN[k] === "words")) OPEN[k] = "words";
    const o0 = String(OPEN[k] || "");
    if (/^who:/.test(o0) && window.Tense && Tense.kit) { const key = o0.slice(4), W = WHO[key] || {}, cO = (api.castObjs ? api.castObjs() : []).filter(c => cast.includes(c.name));
      const objs = cast.map(nm => cO.find(c => c.name === nm) || { name: nm }), ui = JUI[key] = JUI[key] || {};
      G.push({ k: o0, html: Tense.kit.who(ui, objs, W.cur, v => `data-jwhoset="${k}|${esc(key)}|${esc(v)}"`, "j:" + key, W.none ? `<div class="tm-opts"><button type="button" class="tm-o${!W.cur ? " on" : ""}" data-jwhoset="${k}|${esc(key)}|"><b>—</b><small>${esc(W.none)}</small></button></div>` : "") }); }
    if (/^art:/.test(o0) && window.Tense && Tense.kit) { const n = +o0.slice(4), x = (b.s || [])[n] || {}, w = wordOf(x, cast, true);
      G.push({ k: o0, html: `<div class="tm-whop">${Tense.kit.opts([["a", `${AN(w)} ${esc(w)}`, "any one · the first time we say it"], ["the", `the ${esc(w)}`, "the one we already know"], ["", esc(w), "no little word"]], x.a || "", v => `data-jartset="${k}|${n}|${v}"`)}</div>` }); }
    const op = G.some(g => g.k === OPEN[k] && g.html) ? OPEN[k] : "";
    const GR = G.filter(g => !/^(who|art):/.test(g.k)); const row = GR.length ? `<div class="wb-ic" role="toolbar">${GR.map(g => g.html ? `<button type="button" data-jop="${k}|${g.k}" class="${g.on ? "on" : ""}${g.todo ? " todo" : ""}" aria-expanded="${op === g.k}" title="${esc(g.name)}: ${esc(g.val)}"><span class="c">${ico(g.ico)}</span><span class="v">${esc(g.val)}</span></button>`
      : `<button type="button" ${g.attr} class="${g.on ? "on" : ""}"><span class="c">${ico(g.ico)}</span><span class="v">${esc(g.val)}</span></button>`).join("")}</div>` : "";
    const panel = op ? `<div class="jpanel">${G.find(g => g.k === op).html}${window.Tense && Tense.acBox ? Tense.acBox() : ""}</div>` : "";
    return `<span class="jbox"><span class="jhd"><span class="jt">🔗 ${esc(T.i)} ${esc(T.name)}</span>${complete(b) ? `<button type="button" class="jedit" data-jdone="${k}" title="Close the parts">✓ Done</button>` : ""}${ctl}</span>${complete(b) ? `<span class="jout">${esc(out)}</span>` : ""}${row}${panel}${SL.length ? "" : `<span class="jslots">${body}</span>`}
      <span class="jtip${warn ? " warn" : ""}">${warn ? "⚠️ " + esc(warn) : "💡 " + esc(tip)}</span>${T.ar && !warn ? `<span class="jtip" dir="rtl" lang="ar">${esc(T.ar)}</span>` : ""}</span>`;
  }
  // the 🔗 Joiners menu (only the ones for her age)
  function menu(anchor, onPick) {
    addCss(); document.querySelectorAll(".jmenu").forEach(m => m.remove());
    const A = age(), m = document.createElement("div"); m.className = "jmenu"; m.setAttribute("role", "menu");
    const MEAN = { list: "join many words", either: "one of the two", both: "the two together", neither: "not this and not that", notonly: "and even more", cond: "a condition and its result", rel: "say which one you mean", vv: "one doing word after another", so: "how much, and what happened", part: "start with an -ing word", sub: "ideas, advice and orders", wish: "things you wish were different" };
    const EX = { cond: "If it rains, we will stay home.", list: "milk, eggs and bread", either: "either tea or juice", both: "both Jad and Reem", neither: "neither cats nor dogs", notonly: "not only smart but also kind", rel: "the girl who won the race", part: "Having finished her homework, she went out.", sub: "I suggest that she be on time.", vv: "I enjoy reading · I want to read", so: "It was so cold that we stayed home.", wish: "I wish I had a dog." };
    const card = k => { const T = TYPES[k]; if (!T || T.age > A) return "";
      const nm = k === "either" ? "both / either / neither…" : T.name, mn = k === "either" ? "pairs of words (and … or … nor)" : MEAN[k] || T.tip.split(/[.:;]/)[0], ex = k === "either" ? "both Jad and Reem · either tea or juice" : EX[k] || "";
      return window.Tense && Tense.card ? Tense.card(`role="menuitem" data-jpick="${k}"`, false, k === "either" ? "🤝" : T.i, nm, mn, ex) : `<button type="button" role="menuitem" data-jpick="${k}">${T.i} ${esc(nm)}</button>`; };
    const grp = (title, ks) => { const h = ks.map(card).join(""); return h ? `<div class="wb-ctl">${title}</div><div class="wb-cards">${h}</div>` : ""; };
    m.innerHTML = grp("🧩 Join words", ["list", "either"]) + grp("🔗 Join two sentences", ["cond", "rel", "so", "part"]) + grp("✨ Special patterns", ["vv", "wish", "sub"]);
    document.body.appendChild(m); const r = anchor.getBoundingClientRect(); m.style.left = Math.max(8, Math.min(r.left, innerWidth - m.offsetWidth - 8) + scrollX) + "px"; m.style.top = (r.bottom + scrollY + 4) + "px";
    const off = e => { if (!m.contains(e.target) && e.target !== anchor) { m.remove(); document.removeEventListener("click", off, true); } };
    setTimeout(() => document.addEventListener("click", off, true));
    m.onclick = e => { const b = e.target.closest("[data-jpick]"); if (!b) return; m.remove(); document.removeEventListener("click", off, true); onPick(b.dataset.jpick); };
  }
  const api = { ui: key => (JUI[key] = JUI[key] || {}), setOpen: (k, v) => { OPEN[k] = v; }, castObjs: null, open: (k, key) => { OPEN[k] = OPEN[k] === key ? "" : key; }, isOpen: (k, key) => OPEN[k] === key, shut: k => { if (k == null) Object.keys(OPEN).forEach(x => delete OPEN[x]); else delete OPEN[k]; }, TYPES, LV, CONJ, make, text, complete, label, words, nextEmpty, frame, menu, filled, age, AN, vvKind, isNoun: null, isPerson: null };
  window.Joiners = api;
})();
