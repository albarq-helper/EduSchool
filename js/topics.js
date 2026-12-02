/* 🧩 Topics — the shared layer that connects words, idioms, quotes, Social Skills, Thinking Lab, stories, books, videos and thinking traps.
   Topics.panel(el, [[type, ref], …])   draws the "Connected" panel for one or more items
   Topics.traps(type, refs)             { ref: [fallacy, …] } — the thinking traps linked to wrong choices
   Topics.trapCard(f) / Topics.trapChip(f)   the HTML for a thinking trap
   Translations come only from the 🌍 My languages choice (Lang), never fixed. */
(function () {
  const C = () => window.App && App.client;
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const ROLES = [
    ["says_it", "🗣️ Who says this"], ["fallacy", "🪤 Thinking traps"], ["idiom", "🗣️ Say it like this"], ["word", "📖 Words"], ["quote", "💬 Wise words"], ["advice", "🧭 Advice"],
    ["practice", "🤝 Practise it"], ["right_choice", "⭐ The smart move"], ["wrong_choice", "💥 What not to do"],
    ["example_wise", "🎭 Characters who got it right"], ["example_bad", "🎭 Characters who got it wrong"], ["story", "📖 Stories"],
    ["video", "🎬 Watch"], ["read_more", "📚 From books"], ["related", "🔗 Related"]];
  const ROLE_NAME = Object.fromEntries(ROLES);
  const SRC_ICON = { book: "📘", post: "📝", article: "📰", video: "🎬", talk: "🎤", collection: "🗂️" };
  let CUR = null, FALL = null, TRC = null;

  async function curator() { if (CUR == null) { const { data } = await C().rpc("can_curate"); CUR = !!data; } return CUR; }
  async function fallacies() {
    if (!FALL) { const { data } = await C().from("fallacies").select("*").order("position"); FALL = new Map((data || []).map(f => [f.key, f])); }
    return FALL;
  }
  const langs = () => (window.Lang ? Lang.mine() : []).filter(l => l.show || l.hear);
  // content_translations for topics and fallacies, in the languages the viewer chose
  async function trs() {
    const want = langs().map(l => l.code); if (!want.length) return new Map();
    const key = want.join(","); if (TRC && TRC.key === key) return TRC.map;
    const { data } = await C().from("content_translations").select("kind,ref,field,lang,text").in("kind", ["fallacy", "topic"]).in("lang", want);
    const m = new Map(); (data || []).forEach(r => m.set(`${r.kind}|${r.ref}|${r.field}|${r.lang}`, r.text));
    TRC = { key, map: m }; return m;
  }
  function trLines(T, kind, ref, field) {
    return langs().map(l => { const t = T.get(`${kind}|${ref}|${field}|${l.code}`); if (!t) return "";
      return `<span class="tp-tr" lang="${l.code}" dir="${l.dir}">${l.show ? `${l.flag} ${esc(t)}` : l.flag}${l.hear ? ` <button type="button" class="tp-say" data-say="${esc(t)}" data-lang="${esc(l.tts_lang || l.code)}" aria-label="Hear it">🔊</button>` : ""}</span>`; }).join("");
  }
  function speak(text, lang) { try { const u = new SpeechSynthesisUtterance(text); u.lang = lang || "en-US"; u.rate = .9; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {} }

  // ---- thinking traps ----------------------------------------------------------------------------------------------
  async function traps(type, refs) {
    const out = {}; if (!refs.length) return out;
    const [F, { data }] = await Promise.all([fallacies(), C().from("topic_links").select("topic,item_ref").eq("item_type", type).in("item_ref", refs).like("topic", "fallacy.%")]);
    (data || []).forEach(r => { const f = F.get(r.topic.slice(8)); if (f) (out[r.item_ref] = out[r.item_ref] || []).push(f); });
    return out;
  }
  function trapChip(f) { return `<span class="tp-chip" title="${esc(f.kid_explain)}">🪤 ${esc(f.name)}</span>`; }
  async function trapCard(f) {
    const T = await trs();
    return `<div class="tp-trap"><div class="tp-trap-h"><span class="tp-ico">${esc(f.icon || "🪤")}</span><div><span class="tp-k">Thinking trap</span><b>${esc(f.name)}</b>${f.aka ? ` <small>(${esc(f.aka)})</small>` : ""}${trLines(T, "fallacy", f.key, "name")}</div></div>
      <p>${esc(f.kid_explain)}</p>${trLines(T, "fallacy", f.key, "kid_explain")}
      <div class="tp-say-it"><span class="tp-k">🗣️ Say it logically</span><p>“${esc(f.say_it)}” <button type="button" class="tp-say" data-say="${esc(f.say_it)}" data-lang="en-US" aria-label="Hear it">🔊</button></p>${trLines(T, "fallacy", f.key, "say_it")}</div>
      <a class="tp-more" href="topics.html?k=fallacy.${esc(f.key)}">See more about this trap →</a></div>`;
  }

  // ---- the Connected panel -------------------------------------------------------------------------------------------
  async function bundle(sources) {
    const res = await Promise.all(sources.map(([t, r]) => C().rpc("topic_bundle", { p_type: t, p_ref: r })));
    const seen = new Set(), rows = [], self = new Set(sources.map(([t, r]) => t + "|" + r));
    res.forEach(x => (x.data || []).forEach(r => { const k = r.item_type + "|" + r.item_ref; if (self.has(k) || seen.has(k + "|" + r.role)) return; seen.add(k + "|" + r.role); rows.push(r); }));
    return rows;
  }
  // fetch what each linked item is, by type
  async function resolve(rows) {
    const by = t => [...new Set(rows.filter(r => r.item_type === t).map(r => r.item_ref))];
    const W = by("word"), B = by("book_item"), MD = by("media"), TP = by("topic");
    const [w, b, md, F, tp] = await Promise.all([
      W.length ? C().from("words").select("id,headword,sense,meaning,example,emoji,tags").in("id", W) : { data: [] },
      B.length ? C().from("book_items").select("id,kind,title,book_id,books(title,title_en,author,kind)").in("id", B) : { data: [] },
      MD.length ? C().from("media").select("*").in("id", MD) : { data: [] },
      fallacies(),
      TP.length ? C().from("topics").select("key,name,icon,kind,kid_line").in("key", TP) : { data: [] }]);
    const words = new Map((w.data || []).map(x => [x.id, x])), books = new Map((b.data || []).map(x => [x.id, x])), media = new Map((md.data || []).map(x => [x.id, x])), topics = new Map((tp.data || []).map(x => [x.key, x]));
    if (window.Lang && words.size) await Lang.attach([...words.values()]).catch(() => {});
    return { words, books, media, F, topics };
  }
  const SOC = ref => { const [m, o] = String(ref).split(":"), mv = (window.SOCIAL || []).find(x => x.id === m); return { mv, opt: mv && o ? mv.o[+o.slice(1)] : null }; };
  function itemHTML(r, D, T) {
    const st = r.status !== "reviewed" ? ` <span class="tp-draft">${esc(r.status)}</span>` : "";
    if (r.item_type === "word") {
      const v = D.words.get(r.item_ref); if (!v) return "";
      const show = new Set(langs().filter(l => l.show).map(l => l.code));
      const tl = (window.Lang ? Lang.lines(v) : []).filter(x => show.has(x.code)).map(x => `<span class="tp-tr" lang="${esc(x.code)}" dir="${esc(x.dir)}">${x.flag} ${esc(x.term)}${x.meaning ? ` — ${esc(x.meaning)}` : ""}</span>`).join("");
      return `<li data-hw="${esc(v.headword.toLowerCase())}"><span><b>${esc(v.emoji || "")} ${esc(v.headword)}</b> <button type="button" class="tp-say" data-say="${esc(v.headword)}" data-lang="en-US" aria-label="Hear it">🔊</button>${st}</span>${v.meaning ? `<small>${esc(v.meaning)}</small>` : ""}${tl ? `<div class="tp-wtr">${tl}</div>` : ""}</li>`;
    }
    if (r.item_type === "fallacy") { const f = D.F.get(r.item_ref); return f ? `<li><a href="topics.html?k=fallacy.${esc(f.key)}"><b>${esc(f.icon)} ${esc(f.name)}</b></a>${st}<small>${esc(f.kid_explain)}</small>${trLines(T, "fallacy", f.key, "name")}</li>` : ""; }
    if (r.item_type === "social_move" || r.item_type === "social_option") {
      const { mv, opt } = SOC(r.item_ref); if (!mv) return `<li><a href="social.html">${esc(r.item_ref)}</a>${st}</li>`;
      return `<li><a href="social.html?m=${esc(mv.id)}"><b>${esc(mv.e)} ${esc(mv.t)}</b></a>${st}${opt ? `<small>${esc(opt.t)}</small>` : `<small>${esc(mv.sit)}</small>`}</li>`;
    }
    if (r.item_type === "book_item") { const b = D.books.get(r.item_ref); if (!b) return ""; const t = b.title || {}, bk = b.books || {};
      const src = [bk.title_en || bk.title, bk.author].filter(Boolean).join(" — ");
      return `<li><a href="books.html?item=${esc(b.id)}"><b>${SRC_ICON[bk.kind] || "📘"} ${esc(t.en || t.ar || "Untitled")}</b></a>${st}${t.en && t.ar && langs().some(l => l.code === "ar" && l.show) ? `<small lang="ar" dir="rtl">🇸🇦 ${esc(t.ar)}</small>` : ""}${src ? `<small>from ${esc(src)}</small>` : ""}</li>`; }
    if (r.item_type === "media") { const m = D.media.get(r.item_ref); if (!m) return "";
      const lock = !m.public ? ` <span class="tp-draft">🔒 private — waiting for permission</span>` : "";
      const play = m.url && m.kind === "video" ? `<video src="${esc(m.url)}" controls preload="none" playsinline></video>` : m.url ? `<a href="${esc(m.url)}" target="_blank" rel="noopener">Open</a>` : "";
      return `<li><b>🎬 ${esc(m.title)}</b>${lock}${st}<small>${m.credit ? "Credit: " + esc(m.credit) : ""}${m.source_url ? ` · <a href="${esc(m.source_url)}" target="_blank" rel="noopener">original</a>` : ""}</small>${play}</li>`; }
    if (r.item_type === "topic") { const t = D.topics && D.topics.get(r.item_ref);
      return `<li><a href="topics.html?k=${esc(r.item_ref)}"><b>${esc(t ? t.icon || (t.kind === "idea" ? "💡" : "🧩") : "🧩")} ${esc(t ? t.name : r.item_ref)}</b></a>${st}${t && t.kid_line ? `<small>${esc(t.kid_line)}</small>` : ""}${trLines(T, "topic", r.item_ref, "name")}</li>`; }
    return `<li><b>${esc(r.item_type)}</b> ${esc(r.item_ref)}${st}</li>`;
  }
  function list(rows, D, T, max) {
    const out = [], hw = new Set();
    for (const [role, name] of ROLES) {
      let rs = rows.filter(r => r.role === role); if (!rs.length) continue;
      const items = []; for (const r of rs) { if (r.item_type === "word") { const v = D.words.get(r.item_ref); if (!v || hw.has(v.headword.toLowerCase())) continue; hw.add(v.headword.toLowerCase()); } const h = itemHTML(r, D, T); if (h) items.push(h); }
      if (!items.length) continue;
      const shown = max ? items.slice(0, max) : items, more = items.length - shown.length;
      out.push(`<div class="tp-role"><h4>${name}</h4><ul>${shown.join("")}</ul>${more > 0 ? `<span class="tp-moreN">+${more} more on the topic page</span>` : ""}</div>`);
    }
    return out.join("");
  }
  async function panel(el, sources, opts) {
    opts = opts || {}; if (!el) return;
    el.innerHTML = `<p class="tp-hint">Loading what's connected…</p>`;
    try {
      let rows = await bundle(sources);
      if (opts.skipRoles) rows = rows.filter(r => !opts.skipRoles.includes(r.role));
      if (!rows.length) { el.innerHTML = opts.emptyHTML || ""; return; }
      const [D, T] = await Promise.all([resolve(rows), trs()]);
      const tops = [...new Map(rows.map(r => [r.topic, r])).values()];
      el.innerHTML = `<div class="tp-panel"><div class="tp-ph"><span class="tp-k">📚 Connected</span>${tops.map(t => `<a class="tp-topic" href="topics.html?k=${esc(t.topic)}">${esc(t.topic_icon || "🧩")} ${esc(t.topic_name)}</a>`).join("")}</div>${list(rows, D, T, opts.max || 3)}</div>`;
    } catch (e) { el.innerHTML = ""; console.warn("topics panel", e); }
  }

  // one click handler for every 🔊 button these cards draw
  document.addEventListener("click", e => { const b = e.target.closest(".tp-say"); if (b) { e.preventDefault(); e.stopPropagation(); speak(b.dataset.say, b.dataset.lang); } }, true);

  const css = `.tp-panel,.tp-trap{background:var(--sheet,#fff);border:1.5px solid var(--rule,#DCE1EA);border-radius:14px;padding:12px;display:grid;gap:10px}
    .tp-ph{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.tp-k{font:800 .74rem var(--f-body);letter-spacing:.08em;text-transform:uppercase;color:var(--muted,#5E6A80);display:block}
    .tp-topic{font:800 .86rem var(--f-body);padding:3px 10px;border-radius:999px;background:var(--accent-soft,#E6ECFB);color:var(--accent,#2347C5);text-decoration:none}
    .tp-role h4{margin:0 0 4px;font:800 .92rem var(--f-body)}.tp-role ul{margin:0;padding:0;list-style:none;display:grid;gap:6px}
    .tp-role li{background:var(--paper,#F7F8FB);border-radius:10px;padding:7px 10px;display:grid;gap:2px}.tp-role li small{color:var(--muted,#5E6A80);font-weight:600}
    .tp-role li a{color:inherit;text-decoration:none}.tp-role li a:hover b{text-decoration:underline}.tp-role video{width:auto;max-width:100%;max-height:420px;border-radius:10px;margin-top:4px;background:#000}
    .tp-moreN,.tp-hint{font:700 .8rem var(--f-body);color:var(--muted,#5E6A80)}
    .tp-tr{display:block;font:600 .92rem/1.6 var(--f-ar,system-ui);color:var(--ink,#1B2333)}.tp-wtr{font-size:.9rem}
    .tp-say{all:unset;cursor:pointer;font-size:.95rem}.tp-draft{font:800 .72rem var(--f-body);padding:1px 7px;border-radius:999px;background:#FFF1C2;color:#7A5A00}
    .tp-trap{border-color:#E8A07A;background:#FFF8F2}.tp-trap-h{display:flex;gap:10px;align-items:center}.tp-trap-h b{font:800 1.05rem var(--f-display)}.tp-ico{font-size:1.8rem}
    .tp-trap p{margin:0;font:600 .98rem/1.5 var(--f-body)}.tp-say-it{background:#fff;border-radius:10px;padding:8px 10px;border:1px dashed #E8A07A}.tp-say-it p{font-weight:700}
    .tp-more{font:800 .85rem var(--f-body);color:var(--accent,#2347C5)}
    .tp-chip{font:800 .76rem var(--f-body);justify-self:start;border-radius:999px;padding:1px 8px;background:#FFE3D3;color:#8A3B12}`;
  document.head.insertAdjacentHTML("beforeend", `<style>${css}</style>`);
  window.Topics = { SRC_ICON, curator, fallacies, traps, trapCard, trapChip, bundle, resolve, panel, list, itemHTML, trs, trLines, ROLES, ROLE_NAME, speak, esc };
})();
