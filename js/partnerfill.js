// Helper Academy — word partners filled once by AI and kept in the dictionary.
// A word is asked about only once: word_partner_checks remembers it, and the partners go into word_partners for everyone.
// Only the parent account can ask the AI (the "ai" Edge Function checks this and counts the calls), so on Reem's account
// this does nothing and she simply sees what is already saved.
(function () {
  const KINDS = { verb: ["adverb", "preposition", "noun"], adj: ["adverb", "preposition"], noun: ["adjective", "verb"] };
  const CATS = ["opinion", "size", "age", "shape", "colour", "origin", "material", "type"];
  const TYPE = { verb: "doing word", adj: "describing word", noun: "naming word" };
  let checked = null;                       // Set of word ids already checked
  const busy = new Set();

  const typeOf = v => window.Tense && Tense.isVerb(v) ? "verb" : window.WordBox ? (WordBox.kind(v) === "adj" ? "adj" : WordBox.kind(v) === "noun" ? "noun" : "") : "";
  // doing words may be saved as "Insisted": ask about the base form "insist"
  const base = v => { const w = String(v.w || "").trim().toLowerCase(); if (window.Tense && Tense.isVerb(v) && Tense.forms) { const f = Tense.forms(w); if (f && f.base) return String(f.base).toLowerCase(); } return w; };
  const hasWord = (phrase, v) => { const ws = (window.Tense && Tense.forms ? Object.values(Tense.forms(base(v)) || {}) : []).concat([base(v)]).filter(x => typeof x === "string").map(x => x.toLowerCase().split(" ")[0]);
    return ws.some(w => w && new RegExp(`(^|\\s)${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(\\s|$)`, "i").test(phrase)); };

  async function loadChecked(ids) {
    if (!checked) checked = new Set();
    const need = ids.filter(id => !checked.has(id));
    for (let k = 0; k < need.length; k += 200) {
      const r = await App.client.from("word_partner_checks").select("word_id").in("word_id", need.slice(k, k + 200));
      if (r.error) throw r.error;
      (r.data || []).forEach(x => checked.add(x.word_id));
    }
  }

  function prompt(list) {
    return `For each English word below, list common, natural word partners (collocations) a Grade 5 child would meet in stories.
Return ONLY JSON, no other text, in this shape:
{"words":[{"word":"insist","adverb":["insist firmly","insist politely"],"preposition":["insist on"],"noun":[]},{"word":"car","adjective":{"size":["big car"],"colour":["red car"],"type":["sports car"]},"verb":["drive a car"]}]}
Rules:
- Every phrase must contain the word itself (base form) and be a real, everyday English collocation. No rare, old-fashioned or made-up phrases.
- doing word: "adverb" = word + adverb (insist firmly); "preposition" = word + little word that usually follows it (insist on, depend on); "noun" = word + object (make a decision).
- describing word: "adverb" = adverb + word (completely exhausted, very happy is too plain — prefer real partners); "preposition" = word + little word (afraid of, good at).
- naming word: "adjective" is an object of groups, each a list of adjective + word, using only the groups that fit the word:
  {"opinion":["beautiful car"],"size":["big car","small car"],"age":["new car","old car"],"shape":[],"colour":["red car"],"origin":["Japanese car"],"material":[],"type":["sports car","family car"]}
  ("type" = what kind or what it is for). "verb" = doing word + the word, as a short phrase: ["drive a car","buy a car","ride in a car"].
- 2 to 5 phrases per list, the most common first. Leave a list empty [] when nothing natural fits.
Words:
${list.map(x => `- ${base(x.v)} (${TYPE[x.t]})`).join("\n")}`;
  }

  // ask once for up to 20 words; returns the number of partners saved
  async function ask(list) {
    const r = await App.client.functions.invoke("ai", { body: { prompt: prompt(list), task: "partners" } });
    if (r.error) { let d = {}; try { d = await r.error.context.json(); } catch (e) {} throw new Error(d.error || r.error.message); }
    const txt = (r.data && r.data.text) || "", m = txt.match(/\{[\s\S]*\}/); if (!m) throw new Error("The AI answer was not JSON.");
    const js = JSON.parse(m[0]), have = window.PARTNERS_MAP || new Map(), rows = [], checks = [];
    list.forEach(({ v, t }) => {
      const a = (js.words || []).find(x => String(x.word || "").toLowerCase() === base(v)) || {};
      const own = new Set(((have.get(v.wid) || {}).own || []).map(x => x.phrase.toLowerCase())); let n = 0;
      const add = (kind, p, tags) => { let phrase = String(p || "").trim().replace(/\s+/g, " ");
        phrase = phrase.split(" ").map(w => /^[A-Z][a-z]+$/.test(w) && /(an|ese|ish|ian|ch)$/.test(w) ? w : w.toLowerCase()).join(" ");   // keep Japanese, British, French…
        if (!phrase || phrase.length > 60 || own.has(phrase.toLowerCase()) || !hasWord(phrase.toLowerCase(), v)) return;
        own.add(phrase.toLowerCase()); n++;
        const partner = phrase.split(" ").filter(w => !hasWord(w, v) && !/^(a|an|the)$/.test(w)).join(" ");
        rows.push({ word_id: v.wid, kind, phrase, partner, position: 2000 + rows.length, tags }); };
      KINDS[t].forEach(kind => { const val = a[kind];
        if (Array.isArray(val)) val.slice(0, kind === "verb" ? 8 : 5).forEach(p => add(kind, p, []));
        else if (val && typeof val === "object") CATS.forEach(c => (Array.isArray(val[c]) ? val[c] : []).slice(0, 4).forEach(p => add(kind, p, ["🎨 " + c])));   // naming words: grouped describing words
      });
      checks.push({ word_id: v.wid, source: "ai", found: n, checked_at: new Date().toISOString() });
    });
    if (rows.length) { const ins = await App.client.from("word_partners").insert(rows);
      if (ins.error) for (const row of rows) await App.client.from("word_partners").insert(row); }   // one by one if a phrase was already there
    const up = await App.client.from("word_partner_checks").upsert(checks, { onConflict: "word_id" });
    if (up.error) throw up.error;
    checks.forEach(c => checked.add(c.word_id));
    return rows.length;
  }

  // words: dictionary entries ({w, wid, tags…}); o.max = most AI calls this time (each call = up to 20 words)
  async function run(words, o) {
    o = o || {};
    if (!window.App || !App.client || o.role !== "teacher") return 0;
    const list = [], seen = new Set();
    (words || []).forEach(v => { const t = v && v.wid && !v.companion ? typeOf(v) : ""; if (t && !seen.has(v.wid)) { seen.add(v.wid); list.push({ v, t }); } });
    if (!list.length) return 0;
    await loadChecked(list.map(x => x.v.wid));
    // background filling uses at most o.daily AI calls a day, so the parent's daily AI limit stays free for stories
    let left = o.max || 1, key = "partnerFill:" + new Date().toISOString().slice(0, 10), used = 0;
    if (o.daily) { try { used = +localStorage.getItem(key) || 0; } catch (e) {} left = Math.min(left, Math.max(0, o.daily - used)); if (!left) return 0; }
    const todo = list.filter(x => !checked.has(x.v.wid) && !busy.has(x.v.wid)).slice(0, 20 * left);

    let saved = 0;
    for (let k = 0; k < todo.length; k += 20) {
      const part = todo.slice(k, k + 20); part.forEach(x => busy.add(x.v.wid));
      try { saved += await ask(part); if (o.daily) try { localStorage.setItem(key, String(++used)); } catch (x) {} } catch (e) { console.warn("Partners:", e.message); if (o.onError) o.onError(e); break; } finally { part.forEach(x => busy.delete(x.v.wid)); }
    }
    return saved;
  }
  const isChecked = v => !!(checked && v && checked.has(v.wid));
  window.PartnerFill = { run, isChecked };
})();
