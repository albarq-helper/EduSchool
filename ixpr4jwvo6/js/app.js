/* Shared app code: Supabase client, sign-in guard, top bar, saving results. */
(function () {
  const cfg = window.APP_CONFIG || {};
  const configured = !!(cfg.supabaseUrl && cfg.supabaseKey);
  const client = (window.__MOCK_SUPABASE__) || (configured && window.supabase ? window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseKey) : null);
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  let profile = null, user = null;

  async function loadProfile() {
    const { data: { session } } = await client.auth.getSession();
    user = session ? session.user : null;
    if (!user) return null;
    const { data } = await client.from("profiles").select("*").eq("id", user.id).maybeSingle();
    profile = data || { id: user.id, full_name: user.user_metadata?.full_name || "", role: user.user_metadata?.role || "student" };
    return profile;
  }

  function setupNotice() {
    document.body.insertAdjacentHTML("afterbegin", `<div style="background:#FBE7E5;color:#7a1f19;padding:12px 16px;font:15px system-ui">
      The website isn't connected to its database yet. Add the Supabase Project URL and publishable key to <b>js/config.js</b>.</div>`);
  }

  function topBar() {
    if (document.getElementById("appbar")) return;
    const I = (n) => (window.icon ? window.icon(n, 18) : "");
    const home = profile.role === "teacher" ? "teacher.html" : "student.html";
    const here = (location.pathname.split("/").pop() || "index").replace(/(\.html)?$/, ".html");
    const name = profile.full_name || user.email;
    const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join("");
    const T = profile.role === "teacher";
    const link = (href, ic, label) => `<a href="${href}" class="${here === href ? "on" : ""}" ${here === href ? 'aria-current="page"' : ""}>${I(ic)}<span>${label}</span></a>`;
    const css = `#appbar{position:sticky;top:env(safe-area-inset-top,0px);z-index:30;display:flex;align-items:center;gap:4px;flex-wrap:wrap;
      padding:8px 16px;background:var(--sheet,#fff);border-bottom:1px solid var(--rule,#DCE1EA);font:14px var(--f-body,system-ui)}
      #appbar .brand{display:flex;align-items:center;gap:8px;font:800 1rem var(--f-display,system-ui);color:var(--ink,#1B2333);margin-right:10px;text-decoration:none}
      #appbar .brand img{width:32px;height:32px;border-radius:9px;box-shadow:0 2px 6px rgba(30,58,107,.25)}#appbar .brand span{display:flex;flex-direction:column;line-height:1.05;letter-spacing:-.01em}#appbar .brand small{font:700 .58rem var(--f-body,system-ui);letter-spacing:.08em;text-transform:uppercase;color:var(--muted,#5E6A80)}@media (max-width:600px){#appbar .brand small{display:none}}
      #appbar a.nav{display:contents}
      #appbar nav{display:flex;gap:2px;flex-wrap:wrap}
      #appbar nav a{display:inline-flex;align-items:center;gap:6px;font:700 .9rem var(--f-body,system-ui);color:var(--muted,#5E6A80);text-decoration:none;padding:7px 10px;border-radius:9px}
      #appbar nav a:hover{background:var(--paper,#F7F8FB);color:var(--ink,#1B2333)}
      #appbar nav a.on{background:var(--accent-soft,#E6ECFB);color:var(--accent,#2347C5)}
      #appbar .me{margin-left:auto;display:flex;align-items:center;gap:8px}#appbar .mel{display:flex;align-items:center;gap:8px;text-decoration:none;padding:3px 8px 3px 3px;border-radius:999px}#appbar .mel:hover,#appbar .mel.on{background:var(--accent-soft,#E6ECFB)}
      #appbar .av{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;font:800 .8rem var(--f-display,system-ui);background:var(--accent-soft,#E6ECFB);color:var(--accent,#2347C5)}
      #appbar .nm{font-weight:700;color:var(--ink,#1B2333);max-width:16ch;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      #appbar .role{font-size:.75rem;font-weight:700;padding:2px 8px;border-radius:999px;background:var(--ink,#1B2333);color:var(--sheet,#fff)}
      #appbar button{display:inline-flex;align-items:center;gap:6px;font:700 .85rem var(--f-body,system-ui);color:var(--muted,#5E6A80);background:none;border:1px solid var(--rule,#DCE1EA);border-radius:9px;cursor:pointer;padding:6px 10px}
      @media (max-width:760px){#appbar nav a span{display:none}#appbar .nm{display:none}}`;
    document.head.insertAdjacentHTML("beforeend", `<style>${css}</style>`);
    document.body.insertAdjacentHTML("afterbegin", `<div id="appbar" role="banner"><a class="brand" href="${home}" aria-label="EduNova home"><img src="assets/brand/icon.svg" alt="" width="32" height="32"><span>EduNova<small>Discover · Learn · Grow</small></span></a>
      <nav aria-label="Main">${link(home, "house", "Home")}${link("library.html", "library", "Library")}${T ? link("characters.html", "drama", "Characters") : ""}${link("levels.html", "chart-column", "My level")}${link("read.html", "book-open", "Read")}${link("write.html", "pencil", "Write")}${T ? link("think.html", "lightbulb", "Think") : ""}${link("social.html", "users", "Social")}${T ? link("topics.html", "layout-grid", "Topics") : ""}${profile.role === "teacher" ? link("mysets.html", "layers", "My sets") + link("quotes.html", "users", "Who said it") + link("effects.html", "sparkles", "Effects") + link("activity.html", "activity", "Activity") : ""}${profile.is_admin ? link("admin.html", "shield-check", "Admin") : ""}</nav>
      <span class="me"><a class="mel${here === "profile.html" ? " on" : ""}" href="profile.html" title="My profile and password"><span class="av" aria-hidden="true">${esc(initials)}</span><span class="nm">${esc(name)}</span></a>${profile.role === "teacher" ? '<span class="role">Teacher</span>' : ""}
      <button type="button" id="signOut">${I("log-out")}<span>Sign out</span></button></span></div>`);
    document.getElementById("signOut").onclick = async () => { await client.auth.signOut(); location.href = "index.html"; };
  }


  // Activity log: one row per page opened (page, set, device, IP via the server), kept up to date with the time spent.
  function deviceInfo() {
    const ua = navigator.userAgent || "", touch = navigator.maxTouchPoints > 1;
    const os = /iPad/.test(ua) || (/Macintosh/.test(ua) && touch) ? "iPad" : /iPhone/.test(ua) ? "iPhone" : /Android/.test(ua) ? (/Mobile/.test(ua) ? "Android phone" : "Android tablet")
      : /Windows/.test(ua) ? "Windows" : /Macintosh/.test(ua) ? "Mac" : /CrOS/.test(ua) ? "Chromebook" : /Linux/.test(ua) ? "Linux" : "Other";
    const browser = /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /CriOS|Chrome\//.test(ua) ? "Chrome" : /FxiOS|Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "Other";
    let tz = ""; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) {}
    return { os, browser, screen: `${screen.width}×${screen.height}`, window: `${innerWidth}×${innerHeight}`, lang: navigator.language || "", tz,
      touch, standalone: !!(window.matchMedia && matchMedia("(display-mode: standalone)").matches) };
  }
  async function track() {
    try {
      let sid = sessionStorage.getItem("en_sid"); if (!sid) { sid = Math.random().toString(36).slice(2, 12) + Date.now().toString(36); sessionStorage.setItem("en_sid", sid); }
      const page = (location.pathname.split("/").pop() || "index").replace(/(\.html)?$/, ".html");
      const q = new URLSearchParams(location.search), setId = q.get("set") || q.get("id");
      const { data: id } = await client.rpc("log_visit", { p_page: page, p_query: location.search.slice(0, 500), p_title: document.title.slice(0, 200),
        p_set: /^[0-9a-f-]{36}$/i.test(setId || "") ? setId : null, p_session: sid, p_device: deviceInfo() });
      if (!id) return;
      let active = 0, last = Date.now(); const visible = () => document.visibilityState === "visible";
      const tick = () => { const n = Date.now(); if (visible()) active += Math.min(n - last, 60000); last = n; };
      const send = () => { tick(); client.rpc("touch_visit", { p_id: id, p_seconds: Math.round(active / 1000) }).then(() => {}, () => {}); };
      setInterval(send, 30000);
      document.addEventListener("visibilitychange", () => { if (visible()) last = Date.now(); else send(); });
      addEventListener("pagehide", send);
    } catch (e) {}
  }
  // Pages only parents/teachers see (hidden from students, and students who open them are sent home).
  const PARENT_ONLY = ["characters.html", "think.html", "topics.html"];
  // Call on every protected page. Resolves with the profile, or redirects to the sign-in page.
  async function requireUser(opts = {}) {
    if (!client) { setupNotice(); throw new Error("not configured"); }
    const p = await loadProfile();
    if (!p) { location.replace("index.html?next=" + encodeURIComponent(location.pathname.split("/").pop() + location.search)); throw new Error("signed out"); }
    if (opts.role && p.role !== opts.role) { location.replace(p.role === "teacher" ? "teacher.html" : "student.html"); throw new Error("wrong role"); }
    if (p.role !== "teacher") {
      const pg = (location.pathname.split("/").pop() || "index").replace(/(\.html)?$/, ".html");
      if (PARENT_ONLY.includes(pg)) { location.replace("student.html"); throw new Error("parent only"); }
      document.head.insertAdjacentHTML("beforeend", `<style>${PARENT_ONLY.map(h => `a[href^="${h}"],a[href^="${h.replace(".html", "")}?"]`).join(",")},.tp-panel{display:none!important}</style>`);
    }
    if (opts.bar !== false) topBar();
    if (!window.__MOCK_SUPABASE__) track();
    return p;
  }

  // Save one finished activity. answers: [{word, unit, given, correct}]
  async function saveAttempt(a) {
    if (!client || !profile || profile.role !== "student") return { skipped: true };
    const row = { activity: a.activity, detail: a.detail || "", units: a.units || [], word_list: a.word_list || "", score: a.score, total: a.total, set_id: a.set_id || (window.CURRENT_SET ? window.CURRENT_SET.id : null) };
    const { data, error } = await client.from("attempts").insert(row).select("id").single();
    if (error) return { error };
    const ans = (a.answers || []).map((x, k) => ({ attempt_id: data.id, position: k + 1, word: x.word, unit: x.unit, given: String(x.given ?? ""), correct: !!x.correct }));
    if (ans.length) { const r = await client.from("attempt_answers").insert(ans); if (r.error) return { error: r.error }; }
    return { id: data.id };
  }

  async function myLists(setId) {
    if (!client || !profile) return [];
    const { data } = await client.from("practice_lists").select("id,name,words,score,total,created_at,created_by,set_id").eq("student_id", profile.id).order("created_at", { ascending: false });
    const sid = setId === undefined ? (window.CURRENT_SET ? window.CURRENT_SET.id : null) : setId;
    return (data || []).filter(l => !sid || l.set_id === sid || (!l.set_id && sid === G5));
  }
  async function saveList(name, words, score, total) {
    return client.from("practice_lists").insert({ student_id: profile.id, name, words, score: score ?? null, total: total ?? null, set_id: window.CURRENT_SET ? window.CURRENT_SET.id : null }).select("id").single();
  }
  function status(msg, ok) {
    let el = document.getElementById("appToast");
    if (!el) { document.body.insertAdjacentHTML("beforeend", `<div id="appToast" role="status" style="position:fixed;left:50%;transform:translateX(-50%);bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:40;padding:10px 16px;border-radius:999px;font:700 14px system-ui;box-shadow:0 6px 18px rgba(0,0,0,.2)"></div>`); el = document.getElementById("appToast"); }
    el.textContent = msg; el.style.background = ok ? "#1E7F4F" : "#B8322A"; el.style.color = "#fff"; el.hidden = false;
    clearTimeout(el._t); el._t = setTimeout(() => el.hidden = true, 3500);
  }
  // Subjects, levels and schools (cached for the page).
  let LK = null;
  async function lookups() {
    if (LK) return LK;
    const [s, l, i, c, ic] = await Promise.all([
      client.from("subjects").select("id,name,icon,sort").order("sort", { ascending: true }),
      client.from("levels").select("code,name,stage,sort").order("sort", { ascending: true }),
      client.from("institutions").select("id,name,kind,country,city").order("name", { ascending: true }).limit(5000),
      client.from("curricula").select("id,code,name,short_name,country,sort").order("sort", { ascending: true }),
      client.from("institution_curricula").select("institution_id,curriculum_id").limit(20000)]);
    LK = { subjects: s.data || [], levels: l.data || [], institutions: i.data || [], curricula: c.data || [], links: ic.data || [] };
    LK.curr = id => LK.curricula.find(x => x.id === id) || null;
    LK.instCurr = inst => LK.links.filter(x => x.institution_id === inst).map(x => x.curriculum_id);
    LK.subject = id => LK.subjects.find(x => x.id === id) || { name: "", icon: "book-open" };
    LK.level = c => LK.levels.find(x => x.code === c) || { name: "" };
    LK.inst = id => LK.institutions.find(x => x.id === id) || null;
    return LK;
  }
  const LEVEL_GROUPS = { early: "Kindergarten", primary: "Primary school", middle: "Middle school", secondary: "High school", university: "University", adult: "Adults", any: "Any" };
  function levelOptions(levels, sel, blank) {
    const g = {}; levels.forEach(l => (g[l.stage] = g[l.stage] || []).push(l));
    return (blank ? `<option value="">${esc(blank)}</option>` : "") + Object.keys(g).map(k => `<optgroup label="${esc(LEVEL_GROUPS[k] || k)}">${g[k].map(l => `<option value="${l.code}" ${l.code === sel ? "selected" : ""}>${esc(l.name)}</option>`).join("")}</optgroup>`).join("");
  }
  function subjectOptions(subjects, sel, blank) {
    return (blank ? `<option value="">${esc(blank)}</option>` : "") + subjects.map(s => `<option value="${s.id}" ${s.id === Number(sel) ? "selected" : ""}>${esc(s.name)}</option>`).join("");
  }
  const G5 = "00000000-0000-4000-8000-000000000005";
  // Curriculum dropdown: the school's own curricula first, then all the others.
  function curriculumOptions(curricula, sel, blank, schoolIds) {
    const o = c => `<option value="${c.id}" ${c.id === Number(sel) ? "selected" : ""}>${esc(c.name)}</option>`;
    const mine = (schoolIds || []).length ? curricula.filter(c => schoolIds.includes(c.id)) : [];
    const rest = curricula.filter(c => !mine.includes(c));
    return (blank ? `<option value="">${esc(blank)}</option>` : "") + (mine.length
      ? `<optgroup label="This school's curricula">${mine.map(o).join("")}</optgroup><optgroup label="Other curricula">${rest.map(o).join("")}</optgroup>`
      : curricula.map(o).join(""));
  }
  // A study-set card for the library and home pages. s: study_sets row (+ optional cover image url).
  function setCard(s, LK, opts = {}) {
    const sub = LK.subject(s.subject_id), lvl = LK.level(s.level_code), inst = LK.inst(s.institution_id), cur = LK.curr && LK.curr(s.curriculum_id);
    let h = 0; for (const c of String(s.id)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const I = (n, z) => window.icon(n, z || 14);
    return `<a class="setcard" href="set.html?id=${s.id}"><div class="cv cv-${h % 5}">${s.cover_url ? `<img src="${esc(s.cover_url)}" alt="" loading="lazy">` : ""}<span class="sub">${I(sub.icon || "book-open", 20)}</span></div>
      <div class="bd"><div class="row" style="gap:6px">${opts.mine ? (s.visibility === "public" ? `<span class="tag pub">${I("globe", 12)}Public</span>` : `<span class="tag priv">${I("lock", 12)}Private</span>`) : `<span class="tag">${esc(sub.name)}</span>`}${opts.assigned ? `<span class="tag" style="background:var(--sun-soft);color:#8A6100">${I("school", 12)}${esc(opts.assigned)}</span>` : ""}</div>
      <b>${esc(s.title)}</b>
      <div class="mt"><span>${I("graduation-cap")}${esc(lvl.name || "All levels")}</span>${cur ? `<span>${I("book-open")}${esc(cur.short_name)}</span>` : ""}<span>${I(s.lesson_count && !s.term_count ? "presentation" : "layers")}${[s.term_count || !s.lesson_count ? s.term_count + " terms" : "", s.question_count ? s.question_count + " questions" : "", s.lesson_count ? s.lesson_count + " lesson" + (s.lesson_count > 1 ? "s" : "") : ""].filter(Boolean).join(" · ")}</span></div>
      <div class="mt">${inst ? `<span>${I(inst.kind === "university" ? "landmark" : "school")}${esc(inst.name)}</span>` : ""}${s.author_name ? `<span>${I("pencil")}${esc(s.author_name)}</span>` : ""}</div></div></a>`;
  }
  window.App = { lookups, levelOptions, subjectOptions, curriculumOptions, G5, setCard, client, configured, requireUser, saveAttempt, myLists, saveList, status, esc, get profile() { return profile; }, get user() { return user; } };
})();
