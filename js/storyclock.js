// 📅 Story clock: give each scene a time (a date on a real calendar, or just "long ago / in the past / now / in the future").
// She writes every doing word as if it is happening now; the clock moves it to the right time for the scene,
// and says the time once at the start of the scene, in a smart way ("On 20 November 2026," → "The next day," → "Two weeks later,").
// Data: story.clock = { today: "YYYY-MM-DD" (the story's now; empty = the real today), say: "auto"|"exact"|"words"|"none", s1: time of scene 1 }
//       scene blocks {k:"s"} carry .time for scenes 2, 3 …   time = { d: "YYYY-MM-DD" } | { v: "long"|"past"|"now"|"future" }, optional .say
(function () {
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const DOW = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const NUM = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  const nw = n => n <= 12 ? NUM[n] : String(n), cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const parse = s => { const [y, m, d] = String(s).split("-").map(Number); return new Date(y, m - 1, d); };
  const days = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);           // b − a, in days
  const nice = s => { const d = parse(s); return `${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}`; };
  const short = s => { const d = parse(s); return `${d.getDate()} ${MON[d.getMonth()].slice(0, 3)} ${d.getFullYear()}`; };

  const today = st => (st && st.clock && st.clock.today) || ymd(new Date());
  // the story's "now" with its time: the real time when the story's today is the real today, otherwise noon unless set
  const nowTime = st => (st && st.clock && st.clock.time) || (!(st && st.clock && st.clock.today) ? `${String(new Date().getHours()).padStart(2, "0")}:${String(new Date().getMinutes()).padStart(2, "0")}` : "12:00");
  const mins = s => s ? (+String(s).slice(0, 2)) * 60 + +String(s).slice(3, 5) : null;
  const hm = m => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
  const clockW = m => { if (m === 720) return "noon"; if (m === 0 || m === 1440) return "midnight"; const h = Math.floor(m / 60) % 24, mm = m % 60, h12 = h % 12 || 12; return `${h12}${mm ? ":" + String(mm).padStart(2, "0") : ""} ${h < 12 ? "am" : "pm"}`; };
  const atW = m => (m === 720 || m === 0 || m === 1440 ? "at " : "at ") + clockW(m);
  const partW = m => m < 300 ? "at night" : m < 720 ? "in the morning" : m < 1020 ? "in the afternoon" : m < 1260 ? "in the evening" : "at night";
  const durW = d => { if (d < 60) return `for ${nw(d)} minutes`; const h = Math.floor(d / 60), r = d % 60;
    if (r === 30) return h === 1 ? "for an hour and a half" : `for ${nw(h)} and a half hours`; if (r) return `for ${nw(h)} hour${h > 1 ? "s" : ""} and ${nw(r)} minutes`; return h === 1 ? "for an hour" : `for ${nw(h)} hours`; };
  // scene n (1, 2, …) → its scene block (scene 1 has none: its time lives in story.clock.s1)
  const sceneBlock = (st, n) => { let c = 1; for (const b of st.blocks || []) if (b.k === "s" && ++c === n) return b; return null; };
  const count = st => 1 + (st.blocks || []).filter(b => b.k === "s").length;
  const timeOf = (st, n) => n === 1 ? (st.clock && st.clock.s1) || null : ((sceneBlock(st, n) || {}).time || null);
  function setTime(st, n, t) {
    st.clock = st.clock || {};
    if (n === 1) { if (t) st.clock.s1 = t; else delete st.clock.s1; return; }
    const b = sceneBlock(st, n); if (!b) return; if (t) b.time = t; else delete b.time;
  }
  // which side of the story's "now"
  const zone = (t, T, nm) => !t ? null : t.v ? ({ long: "past", past: "past", now: "now", future: "future" }[t.v] || null) : !t.d ? null : t.d < T ? "past" : t.d > T ? "future"
    : nm == null || !t.from ? "now" : mins(t.to || t.from) < nm ? "past" : mins(t.from) > nm ? "future" : "now";

  // ---- the time words ----
  function fromToday(n) {                      // n = date − today, in days
    const a = Math.abs(n), back = n < 0;
    if (n === 0) return "today";
    if (a === 1) return back ? "yesterday" : "tomorrow";
    if (a < 7) return back ? `${nw(a)} days ago` : `in ${nw(a)} days`;
    if (a < 14) return back ? "last week" : "next week";
    if (a < 30) return back ? `${nw(Math.round(a / 7))} weeks ago` : `in ${nw(Math.round(a / 7))} weeks`;
    if (a < 60) return back ? "last month" : "next month";
    if (a < 365) return back ? `${nw(Math.round(a / 30.4))} months ago` : `in ${nw(Math.round(a / 30.4))} months`;
    if (a < 730) return back ? "last year" : "next year";
    if (a < 3650) return back ? `${nw(Math.round(a / 365.25))} years ago` : `in ${nw(Math.round(a / 365.25))} years`;
    if (a < 7300) return back ? "a decade ago" : "in a decade";
    if (a < 36500) return back ? `${nw(Math.round(a / 3652.5))} decades ago` : `in ${nw(Math.round(a / 3652.5))} decades`;
    return back ? "long, long ago" : "far in the future";
  }
  function fromBefore(n) {                     // n = this scene − the scene before, in days
    const a = Math.abs(n), back = n < 0;
    if (n === 0) return "later that day";
    if (a === 1) return back ? "the day before" : "the next day";
    const u = a < 7 ? [a, "day"] : a < 30 ? [Math.round(a / 7), "week"] : a < 365 ? [Math.round(a / 30.4), "month"] : a < 3650 ? [Math.round(a / 365.25), "year"] : [Math.round(a / 3652.5), "decade"];
    const q = u[0] === 1 ? `a ${u[1]}` : `${nw(u[0])} ${u[1]}s`;
    return back ? `${q} earlier` : `${q} later`;
  }
  const VAGUE = { long: ["Long ago", "⏳"], past: ["Some time ago", "⬅️"], now: ["Now", "🔄"], future: ["In the future", "➡️"] };
  // one phrase per scene, said once at its start; the "smart" way never repeats what the reader already knows
  function phrases(st) {
    const T = today(st), N = count(st), out = [null], defSay = (st.clock && st.clock.say) || "auto";
    let prevD = null, said = false;
    for (let n = 1; n <= N; n++) {
      const t = timeOf(st, n), Z = zone(t, T, mins(nowTime(st))), say = (t && t.say) || defSay;
      let txt = "";
      if (t && t.d) {
        const exact = "on " + nice(t.d);
        txt = say === "none" ? "" : say === "exact" ? exact : say === "words" ? fromToday(days(T, t.d))
          : prevD && Math.abs(days(prevD, t.d)) <= 730 ? (days(prevD, t.d) === 0 ? "" : fromBefore(days(prevD, t.d)))   // smart: count from the scene before
          : prevD ? exact                                                                   // a very big jump: the date is clearer
          : Math.abs(days(T, t.d)) <= 13 ? fromToday(days(T, t.d)) : exact;               // smart, first date: near → words, far → the date
        prevD = t.d;
      } else if (t && t.v) {
        txt = say === "none" ? "" : say === "words" || say === "exact" ? VAGUE[t.v][0] : t.v === "long" ? (said ? "" : "once upon a time") : "";
      }
      if (t && t.from && say !== "none") {     // the scene's hours: exact → "from 1 pm to 8 pm", otherwise the part of the day
        const a = mins(t.from), b = t.to ? mins(t.to) : null, hp = say === "exact" ? (b != null ? `from ${clockW(a)} to ${clockW(b)}` : atW(a)) : partW(a);
        txt = txt ? `${txt}, ${hp}` : hp;
      }
      if (txt) said = true;
      out.push({ n, t, zone: Z, say, text: txt ? cap(txt) : "" });
    }
    return out;
  }
  // every tense keeps its shape and moves to the scene's side of now
  const ASP = { past: "s", present: "s", future: "s", usedto: "s", goingto: "s", pastcont: "c", prescont: "c", futurecont: "c", pastperf: "p", presperf: "p", futureperf: "p", pastperfcont: "pc", presperfcont: "pc" };
  const TO = { s: { past: "past", now: "present", future: "future" }, c: { past: "pastcont", now: "prescont", future: "futurecont" }, p: { past: "pastperf", now: "presperf", future: "futureperf" }, pc: { past: "pastperfcont", now: "presperfcont", future: "futureperf" } };
  const shift = (k, Z) => !Z ? k : (TO[ASP[k || "present"] || "s"] || TO.s)[Z];

  // ---- each doing word's own time (a moment or from … to …) decides its tense, with a reason ----
  //   something else happens in the middle of it     → was studying (continuous)
  //   another moment comes right when it ends        → had been studying for two hours (perfect continuous)
  //   it happened before something told earlier      → had studied (perfect)
  //   today, before now, with no time words          → has studied (present perfect)
  const cfg = { isVerb: () => false };
  const WHY = { s: "", c: "🔄 Something else happens in the middle of it, so it is still going on: -ing.", pc: "⏳ It went on right up to another moment: had been / has been … -ing.", p: "⏮️ It happened before something you already told: had + done.", pp: "✅ Today, before now, with no time said: has / have + done." };
  function plan(st) {
    const out = new Map(); if (!st || !st.blocks) return out;
    const P = phrases(st), T = today(st), nm = mins(nowTime(st)); let n = 1, list = [];
    const flush = () => {
      const p = P[n] || {}, t = p.t, Z0 = p.zone; if (!Z0) { list = []; return; }
      const W = list.map(x => { const a = x.b.at || {}, s0 = mins(a.from), e0 = a.to ? mins(a.to) : s0; return { ...x, s: s0, e: e0, range: s0 != null && e0 != null && e0 > s0 }; });
      const dated = t && t.d, sameDay = dated && t.d === T;
      let prevWhen = "";
      W.forEach(w => {
        if (w.s == null) { out.set(w.k, { tense: shift(w.b.tense || "present", Z0), when: "", why: "", zone: Z0, asp: "s" }); return; }
        const others = W.filter(o => o !== w && o.s != null);
        const inside = (sameDay && w.range && nm > w.s && nm < w.e ? { s: nm, now: 1 } : null) || others.find(o => o.s > w.s && o.s < w.e);
        // a moment told before it, right when it ends: "Jad arrived at 3 pm. She had been studying for two hours."
        const atEnd = w.range && others.find(o => !o.range && o.s === w.e && o.idx < w.idx);
        const later = others.filter(o => o.idx < w.idx && o.s >= w.e).sort((a, b) => a.s - b.s)[0];   // told before, but happens after
        // which side of the story's now
        let Z = Z0; if (sameDay) Z = w.e < nm ? "past" : w.s > nm ? "future" : "now"; if (sameDay && !w.range && w.s === nm) Z = "now";
        let asp = atEnd ? "pc" : inside ? "c" : later ? "p" : "s";
        if (Z === "now" && !w.range && !inside) asp = "s";
        if (sameDay && Z === "past" && p.say === "none" && asp === "s") { asp = "pp"; }
        const k2 = asp === "pp" ? "presperf" : (TO[asp] || TO.s)[Z];
        let when = "";
        if (p.say !== "none") {
          const words = p.say === "words";
          when = asp === "pc" ? durW(w.e - w.s) : asp === "c" ? (inside.now ? "right now" : words ? partW(inside.s) : atW(inside.s)) : asp === "p" ? (words ? "before that" : "by " + clockW(later.s))
            : words ? (w.range ? durW(w.e - w.s) : partW(w.s)) : w.range ? `from ${clockW(w.s)} to ${clockW(w.e)}` : atW(w.s);
          if (p.say === "auto" && when === prevWhen) when = ""; else prevWhen = when;
        }
        out.set(w.k, { tense: k2, when, why: WHY[asp], zone: Z, asp, s: w.s, e: w.e });
      });
      list = [];
    };
    st.blocks.forEach((b, k) => { if (b.k === "s") { flush(); n++; return; } if (cfg.isVerb(b)) list.push({ k, b, idx: list.length }); });
    flush();
    return out;
  }

  // ---- the look ----
  const css = `
.clk{border:1.5px solid #c7d2fe;background:#fff;color:#3730a3;border-radius:999px;padding:2px 10px;font:800 .72rem var(--f-body,system-ui);letter-spacing:0;text-transform:none;cursor:pointer;display:inline-flex;gap:4px;align-items:center}
.clk.on{background:#4338ca;border-color:#4338ca;color:#fff}.clkop{color:#4338ca}
#clkDlg{border:0;border-radius:22px;padding:0;width:min(760px,96vw);max-height:92vh;box-shadow:0 30px 80px rgba(15,23,42,.35)}
#clkDlg::backdrop{background:rgba(15,23,42,.45)}
.ck{display:grid;gap:12px;padding:18px 20px 16px;font:500 .9rem var(--f-body,system-ui);color:#1e1b4b}
.ck h3{margin:0;font:800 1.15rem var(--f-display,system-ui)}.ck .mut{color:#64748b;font-size:.8rem}
.ck-sec{font:800 .7rem var(--f-body,system-ui);text-transform:uppercase;letter-spacing:.06em;color:#64748b;margin-top:2px}
.ck-tl{position:relative;height:74px;margin:4px 8px 0}.ck-tl .ln{position:absolute;left:0;right:0;top:34px;height:4px;border-radius:4px;background:linear-gradient(90deg,#c7d2fe,#e0e7ff 50%,#bbf7d0)}
.ck-tl .now{position:absolute;top:18px;width:2px;height:36px;background:#f59e0b}.ck-tl .nowl{position:absolute;top:0;transform:translateX(-50%);font:800 .62rem var(--f-body,system-ui);color:#b45309}
.ck-tl .dot{position:absolute;top:22px;transform:translateX(-50%);width:28px;height:28px;border-radius:50%;border:2px solid #4338ca;background:#fff;color:#4338ca;font:800 .72rem var(--f-body,system-ui);cursor:pointer;display:grid;place-items:center;padding:0}
.ck-tl .dot.on{background:#4338ca;color:#fff;box-shadow:0 0 0 4px #e0e7ff}.ck-tl .dot.v{border-style:dashed}
.ck-tl .lab{position:absolute;top:54px;transform:translateX(-50%);font:700 .6rem var(--f-body,system-ui);color:#64748b;white-space:nowrap}
.ck-tl .ends{position:absolute;top:56px;font:800 .6rem var(--f-body,system-ui);color:#94a3b8}
.ck-q{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:8px}
.ck-body{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:14px;align-items:start}
@media (max-width:640px){.ck-body{grid-template-columns:1fr}}
.ck-cal{border:1.5px solid #e0e7ff;border-radius:16px;padding:10px;background:#fff}
.ck-hd{display:flex;align-items:center;gap:6px;justify-content:space-between;margin-bottom:6px}
.ck-hd b{font:800 1rem var(--f-display,system-ui)}.ck-hd input{width:5.2em;font:700 .85rem var(--f-body,system-ui);border:1.5px solid #e0e7ff;border-radius:8px;padding:3px 6px}
.ck-nav{border:1.5px solid #e0e7ff;background:#fff;border-radius:50%;width:30px;height:30px;cursor:pointer;color:#4338ca;font-weight:900}
.ck-g{display:grid;grid-template-columns:repeat(7,1fr);gap:3px;text-align:center}
.ck-g .w{font:800 .62rem var(--f-body,system-ui);color:#94a3b8;padding:2px 0}
.ck-g button{position:relative;aspect-ratio:1;border:0;border-radius:10px;background:#f8fafc;font:700 .82rem var(--f-body,system-ui);color:#1e1b4b;cursor:pointer}
.ck-g button:hover{background:#eef2ff}.ck-g button.pa{color:#64748b}.ck-g button.fu{color:#166534}
.ck-g button.td{box-shadow:inset 0 0 0 2px #f59e0b}.ck-g button.on{background:#4338ca;color:#fff}
.ck-g button i{position:absolute;right:2px;top:1px;font:800 .52rem var(--f-body,system-ui);font-style:normal;color:#7c3aed}.ck-g button.on i{color:#e0e7ff}
.ck-tb{display:flex;gap:6px;justify-content:center;margin-top:8px}.ck-tb button{border:1.5px solid #e0e7ff;background:#fff;border-radius:999px;padding:3px 10px;font:700 .74rem var(--f-body,system-ui);color:#3730a3;cursor:pointer}
.ck-say .wb-cards{grid-template-columns:1fr 1fr}
.ck-res{border-radius:14px;background:#eef2ff;padding:10px 12px;display:grid;gap:4px}.ck-res b{font:800 1rem var(--f-display,system-ui);color:#1e1b4b}
.ck-ft{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;border-top:1.5px solid #f1f5f9;padding-top:10px}
.ck-ft input{font:700 .8rem var(--f-body,system-ui);border:1.5px solid #e0e7ff;border-radius:8px;padding:3px 6px}
.ck-done{border:0;background:#4338ca;color:#fff;border-radius:999px;padding:8px 18px;font:800 .9rem var(--f-body,system-ui);cursor:pointer}
.ck-hrs{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:8px}.ck-hrs input[type=time]{font:700 .85rem var(--f-body,system-ui);border:1.5px solid #e0e7ff;border-radius:8px;padding:3px 6px;color:#1e1b4b}
.ck-hrs button{border:1.5px solid #e0e7ff;background:#fff;border-radius:999px;padding:3px 9px;font:700 .74rem var(--f-body,system-ui);color:#3730a3;cursor:pointer}.ck-hrs button[aria-pressed=true]{background:#4338ca;color:#fff;border-color:#4338ca}
.ck-day{border:1.5px solid #e0e7ff;border-radius:16px;padding:10px 12px;background:#fff;display:grid;gap:8px}
.ck-ax{position:relative;height:16px;margin-left:110px}.ck-ax span{position:absolute;transform:translateX(-50%);font:700 .6rem var(--f-body,system-ui);color:#94a3b8}
.ck-row{display:grid;grid-template-columns:100px minmax(0,1fr);gap:10px;align-items:center}
.ck-row>b{font:800 .85rem var(--f-display,system-ui);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ck-tr{position:relative;height:22px;border-radius:8px;background:#f8fafc}
.ck-tr .bar{position:absolute;top:3px;height:16px;border-radius:6px;background:#818cf8}.ck-tr .bar.c{background:repeating-linear-gradient(45deg,#6366f1 0 6px,#818cf8 6px 12px)}.ck-tr .bar.pc{background:#a78bfa}
.ck-tr .pt{position:absolute;top:2px;width:18px;height:18px;margin-left:-9px;border-radius:50%;background:#4338ca;border:2px solid #fff;box-shadow:0 0 0 1.5px #4338ca}
.ck-tr .nw{position:absolute;top:-4px;bottom:-4px;width:2px;background:#f59e0b}
.ck-ed{grid-column:2;display:flex;flex-wrap:wrap;gap:6px;align-items:center;font:600 .78rem var(--f-body,system-ui);color:#475569}
.ck-ed input[type=time]{font:700 .8rem var(--f-body,system-ui);border:1.5px solid #e0e7ff;border-radius:8px;padding:2px 5px}
.ck-ed .res{font:800 .85rem var(--f-display,system-ui);color:#4338ca}.ck-ed .why{flex-basis:100%;color:#0f766e;font-size:.74rem}
.ck-ed .clr{border:0;background:none;color:#94a3b8;cursor:pointer;font-weight:800}
.ck-x{position:absolute;right:14px;top:12px;border:0;background:none;font-size:1.1rem;cursor:pointer;color:#64748b}`;
  const addCss = () => { if (window.Tense && Tense.css) Tense.css(); if (!document.getElementById("clock-css")) { const s = document.createElement("style"); s.id = "clock-css"; s.textContent = css; document.head.appendChild(s); } };

  // the small chip on each scene heading
  function chip(st, n) {
    addCss(); const t = timeOf(st, n), T = today(st);
    if (!t) return ` <button type="button" class="clk" data-clk="${n}" title="When does this scene happen?">📅 when?</button>`;
    const Z = zone(t, T), ico = { past: "⬅️", now: "🔄", future: "➡️" }[Z] || "📅";
    const said = (phrases(st)[n] || {}).text;
    return ` <button type="button" class="clk on" data-clk="${n}" title="When this scene happens">📅 ${esc(t.d ? short(t.d) : VAGUE[t.v][0])} · ${ico} ${Z === "now" ? "now" : Z}${said ? ` · 🗣️ “${esc(said)}, …”` : ""}</button>`;
  }

  // ---- the calendar window ----
  let S = null;   // { st, n, view: "YYYY-MM", onChange, verb }
  function open(st, n, o) {
    addCss(); o = o || {};
    let dlg = document.getElementById("clkDlg");
    if (!dlg) { dlg = document.createElement("dialog"); dlg.id = "clkDlg"; document.body.appendChild(dlg); dlg.addEventListener("click", click); dlg.addEventListener("change", change); }
    const t = timeOf(st, n), base = t && t.d ? t.d : today(st);
    S = { st, n, view: base.slice(0, 7), onChange: o.onChange || (() => {}), verb: o.verb || (() => null) };
    draw(); if (!dlg.open) dlg.showModal();
  }
  function timeline() {
    const st = S.st, T = today(st), N = count(st), P = phrases(st), ds = [T];
    for (let n = 1; n <= N; n++) { const t = timeOf(st, n); if (t && t.d) ds.push(t.d); }
    const far = Math.max(365, ...ds.map(d => Math.abs(days(T, d)))), L = Math.log(1 + far);
    const X = d => { const n = days(T, d); return 50 + Math.sign(n) * 42 * Math.log(1 + Math.abs(n)) / L; }, nowX = 50;
    const vx = { long: 5, past: 30, now: 50, future: 70 };
    const dots = [];
    for (let n = 1; n <= N; n++) { const t = timeOf(st, n); if (!t) continue;
      const x = t.d ? X(t.d) : vx[t.v]; dots.push(`<button type="button" class="dot${n === S.n ? " on" : ""}${t.v ? " v" : ""}" style="left:${x}%" data-ckn="${n}" title="Scene ${n}: ${esc(t.d ? nice(t.d) : VAGUE[t.v][0])}">${n}</button>`); }
    return `<div class="ck-tl" aria-label="Your story on a time line"><div class="ln"></div><div class="now" style="left:${nowX}%"></div><span class="nowl" style="left:${nowX}%">NOW · ${esc(short(T))}</span>${dots.join("")}
      <span class="ends" style="left:0">⏮ PAST</span><span class="ends" style="right:0">FUTURE ⏭</span></div>
      ${dots.length ? "" : `<p class="mut" style="text-align:center;margin:0">Give a scene a time and it appears on the line.</p>`}`;
  }
  // the scene's hours (optional): from … to …, or a part of the day
  const PARTS = [["morning", "🌅 Morning", "08:00", "12:00"], ["afternoon", "☀️ Afternoon", "13:00", "17:00"], ["evening", "🌆 Evening", "17:00", "21:00"], ["night", "🌙 Night", "21:00", "23:59"]];
  function hours() {
    const t = timeOf(S.st, S.n); if (!t) return "";
    return `<div class="ck-hrs"><span class="ck-sec" style="margin:0">🕐 Hours</span><label>from <input type="time" step="900" data-ckf value="${esc(t.from || "")}"></label><label>to <input type="time" step="900" data-ckt value="${esc(t.to || "")}"></label>
      ${PARTS.map(([k, l, a, b]) => `<button type="button" data-ckpart="${k}" aria-pressed="${t.from === a && t.to === b}">${l}</button>`).join("")}<button type="button" data-ckpart="" aria-pressed="${!t.from}">All day</button></div>`;
  }
  // hour by hour: every doing word in the scene on one strip; overlaps show why a word becomes -ing or had …
  function dayStrip() {
    const st = S.st, t = timeOf(st, S.n); if (!t) return "";
    const PL = plan(st), rows = []; let n = 1;
    st.blocks.forEach((b, k) => { if (b.k === "s") { n++; return; } if (n === S.n && cfg.isVerb(b)) rows.push({ k, b, p: PL.get(k) }); });
    if (!rows.length) return `<div class="ck-day"><div class="ck-sec">🎬 Hour by hour</div><p class="mut" style="margin:0">Add doing words to this scene, then give each one its time here.</p></div>`;
    const ts = rows.flatMap(r => [mins((r.b.at || {}).from), mins((r.b.at || {}).to)]).filter(x => x != null).concat(t.from ? [mins(t.from), mins(t.to || t.from)] : []);
    let lo = ts.length ? Math.min(...ts) : 480, hi = ts.length ? Math.max(...ts) : 1260; lo = Math.max(0, Math.floor((lo - 30) / 60) * 60); hi = Math.min(1440, Math.ceil((hi + 30) / 60) * 60); if (hi - lo < 240) hi = Math.min(1440, lo + 240);
    const X = m => (100 * (m - lo) / (hi - lo)).toFixed(2), nm = t.d === today(st) ? mins(nowTime(st)) : null, step = (hi - lo) / 60 > 10 ? 120 : 60;
    const axis = Array.from({ length: Math.floor((hi - lo) / step) + 1 }, (_, i) => lo + i * step).map(m => `<span style="left:${X(m)}%">${clockW(m).replace(" ", "")}</span>`).join("");
    const row = r => { const a = r.b.at || {}, s0 = mins(a.from), e0 = mins(a.to), p = r.p || {}, form = cfg.form ? cfg.form(r.b, p.tense) : "";
      const mark = s0 == null ? "" : e0 != null && e0 > s0 ? `<span class="bar ${p.asp === "c" ? "c" : p.asp === "pc" ? "pc" : ""}" style="left:${X(s0)}%;width:${X(lo + e0 - s0)}%"></span>` : `<span class="pt" style="left:${X(s0)}%"></span>`;
      return `<div class="ck-row"><b title="${esc(cfg.label(r.b))}">${esc(cfg.label(r.b))}</b><div class="ck-tr">${mark}${nm != null && nm >= lo && nm <= hi ? `<span class="nw" style="left:${X(nm)}%"></span>` : ""}</div>
        <div class="ck-ed">at / from <input type="time" step="900" data-wf="${r.k}" value="${esc(a.from || "")}"> to <input type="time" step="900" data-wt="${r.k}" value="${esc(a.to || "")}" title="Leave empty for one moment">
          ${a.from ? `<button type="button" class="clr" data-wclr="${r.k}" aria-label="No time for this word">✕</button>` : ""}<span class="res">→ ${esc([form, p.when].filter(Boolean).join(" ") || "…")}</span>${p.why ? `<span class="why">${esc(p.why)}</span>` : ""}</div></div>`; };
    return `<div class="ck-day"><div class="ck-sec">🎬 Hour by hour: give each doing word a moment or from … to …</div><div class="ck-ax">${axis}</div>${rows.map(row).join("")}
      <p class="mut" style="margin:0">Long bars that something else lands inside become <b>-ing</b> (was studying). Something told earlier but happening later turns the other one into <b>had …</b>. ${nm != null ? "🟠 = the story's now." : ""}</p></div>`;
  }
  function calendar() {
    const st = S.st, T = today(st), t = timeOf(st, S.n), [y, m] = S.view.split("-").map(Number);
    const first = new Date(y, m - 1, 1), lead = (first.getDay() + 6) % 7, nd = new Date(y, m, 0).getDate(), N = count(st), mark = {};
    for (let n = 1; n <= N; n++) { const x = timeOf(st, n); if (x && x.d && n !== S.n) (mark[x.d] = mark[x.d] || []).push(n); }
    let cells = DOW.map(d => `<span class="w">${d}</span>`).join("") + "<span></span>".repeat(lead);
    for (let d = 1; d <= nd; d++) { const s = `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      cells += `<button type="button" data-ckd="${s}" class="${s < T ? "pa" : s > T ? "fu" : ""}${s === T ? " td" : ""}${t && t.d === s ? " on" : ""}" aria-label="${esc(nice(s))}">${d}${mark[s] ? `<i>S${mark[s].join(",")}</i>` : ""}</button>`; }
    return `<div class="ck-cal"><div class="ck-hd"><button type="button" class="ck-nav" data-ckm="-1" aria-label="Month before">‹</button><b>${MON[m - 1]}</b>
      <input type="number" data-cky value="${y}" min="1" max="3000" aria-label="Year"><button type="button" class="ck-nav" data-ckm="1" aria-label="Month after">›</button></div>
      <div class="ck-g">${cells}</div>${hours()}<div class="ck-tb"><button type="button" data-ckgo="today">🟠 Story's today</button>${t && t.d ? `<button type="button" data-ckgo="sel">📍 This scene</button>` : ""}</div></div>`;
  }
  function draw() {
    const dlg = document.getElementById("clkDlg"), st = S.st, n = S.n, t = timeOf(st, n), T = today(st), P = phrases(st), p = P[n] || {}, card = window.Tense && Tense.card, Z = p.zone;
    const Q = [["long", "⏳", "Long ago", "no date, a long time ago", "Once upon a time…"], ["past", "⬅️", "In the past", "no date, it already happened", "She ate cake."], ["now", "🔄", "Now", "it is happening now", "She eats cake."], ["future", "➡️", "In the future", "no date, it will happen", "She will eat cake."]];
    const quick = Q.map(([v, i, nm, mean, ex]) => card(`data-ckv="${v}"`, t && t.v === v, i, nm, mean, ex)).join("")
      + card('data-ckv=""', !t, "✋", "I choose myself", "no story clock here: pick the time in each sentence", "");
    // how to say it: each card shows what this scene would really say
    const as = k => { const c = JSON.parse(JSON.stringify(st)); const tt = timeOf(c, n); if (tt) { tt.say = k; setTime(c, n, tt); } return (phrases(c)[n] || {}).text; };
    const SAY = [["auto", "🤖", "Smart", "counts from the scene before, never repeats"], ["exact", "📅", "Exact date", "always the full date"], ["words", "💬", "Time words", "yesterday, last week, a decade ago…"], ["none", "🚫", "Don't say it", "only the verbs change"]];
    const sayC = t ? SAY.map(([k, i, nm, mean]) => card(`data-cks="${k}"`, (t.say || (st.clock && st.clock.say) || "auto") === k, i, nm, mean, k === "none" ? "(no time words)" : (as(k) ? as(k) + ", …" : "(nothing to add here)"))).join("") : "";
    const v = S.verb(n), k2 = shift("present", Z), ex = v && window.Tense ? `${Tense.say(v.w, "present", v.p)} → <b>${esc(Tense.say(v.w, k2, v.p))}</b>` : "";
    dlg.innerHTML = `<div class="ck"><button type="button" class="ck-x" data-ckclose="1" aria-label="Close">✕</button>
      <h3>📅 Scene ${n}: when does it happen?</h3>
      <div class="ck-sec">🕰️ Your story on a time line</div>${timeline()}
      <div class="ck-sec">Quick choice</div><div class="ck-q">${quick}</div>
      <div class="ck-body"><div><div class="ck-sec">📅 Or pick a day</div>${calendar()}</div>
        <div style="display:grid;gap:10px">${t ? `<div class="ck-say"><div class="ck-sec">💬 How should the story say it?</div>${Tense.cards(sayC)}</div>` : ""}
          <div class="ck-res">${t ? `<span class="mut">This scene will start like this:</span><b>${p.text ? esc(p.text) + ", …" : "(no time words)"}</b>
            <span>${{ past: "⬅️ It is in the past", now: "🔄 It is happening now", future: "➡️ It is in the future" }[Z]}: write your doing words as if it's now, and they change by themselves.${ex ? `<br>${ex}` : ""}</span>` : `<span>✋ No story clock in this scene: you choose the time in each sentence, like before.</span>`}</div></div></div>
      ${dayStrip()}
      <div class="ck-ft"><label class="mut">🟠 The story's now: <input type="date" data-cktoday value="${esc(T)}"> <input type="time" step="900" data-cknow value="${esc(nowTime(st))}"></label><button type="button" class="ck-done" data-ckclose="1">Done</button></div></div>`;
  }
  function commit() { S.onChange(); draw(); }
  function click(e) {
    const g = a => e.target.closest(`[${a}]`); let x;
    if (e.target.id === "clkDlg" || g("data-ckclose")) { document.getElementById("clkDlg").close(); return; }
    const st = S.st, t = timeOf(st, S.n);
    if ((x = g("data-ckv"))) { const v = x.dataset.ckv, { d: _d, ...keep } = t || {}; setTime(st, S.n, v ? { ...keep, v } : null); return commit(); }
    if ((x = g("data-ckd"))) { const { v: _v, ...keep } = t || {}; setTime(st, S.n, { ...keep, d: x.dataset.ckd }); return commit(); }
    if ((x = g("data-cks"))) { if (!t) return; t.say = x.dataset.cks; setTime(st, S.n, t); return commit(); }
    if ((x = g("data-ckpart")) && t) { const P2 = PARTS.find(p => p[0] === x.dataset.ckpart); if (P2) { t.from = P2[2]; t.to = P2[3]; } else { delete t.from; delete t.to; } setTime(st, S.n, t); return commit(); }
    if ((x = g("data-wclr"))) { delete st.blocks[+x.dataset.wclr].at; return commit(); }
    if ((x = g("data-ckm"))) { const [y, m] = S.view.split("-").map(Number), d = new Date(y, m - 1 + +x.dataset.ckm, 1); S.view = ymd(d).slice(0, 7); return draw(); }
    if ((x = g("data-ckgo"))) { S.view = (x.dataset.ckgo === "today" ? today(st) : t.d).slice(0, 7); return draw(); }
    if ((x = g("data-ckn"))) { S.n = +x.dataset.ckn; const tt = timeOf(st, S.n); if (tt && tt.d) S.view = tt.d.slice(0, 7); return draw(); }
  }
  function change(e) {
    const x = e.target;
    if (x.matches("[data-cky]") && +x.value > 0) { S.view = `${String(Math.round(+x.value)).padStart(4, "0")}-${S.view.slice(5)}`; setTimeout(draw); return; }
    const t = S && timeOf(S.st, S.n);
    if (x.matches("[data-ckf],[data-ckt]") && t) { const key = x.matches("[data-ckf]") ? "from" : "to"; if (x.value) t[key] = x.value; else delete t[key]; if (!t.from) delete t.to; setTime(S.st, S.n, t); setTimeout(commit); return; }
    if (x.matches("[data-wf],[data-wt]")) { const b = S.st.blocks[+(x.dataset.wf || x.dataset.wt)], a = b.at || {}, key = x.matches("[data-wf]") ? "from" : "to";
      if (x.value) a[key] = x.value; else delete a[key]; if (!a.from) delete a.to; if (a.to && a.from && a.to <= a.from) delete a.to; if (a.from) b.at = a; else delete b.at; setTimeout(commit); return; }
    if (x.matches("[data-cknow]") && x.value) { S.st.clock = S.st.clock || {}; S.st.clock.time = x.value; if (!S.st.clock.today) S.st.clock.today = today(S.st); setTimeout(commit); return; }
    if (x.matches("[data-cktoday]") && x.value) { S.st.clock = S.st.clock || {}; S.st.clock.today = x.value; setTimeout(commit); return; }
  }
  window.Clock = { cfg, plan, mins, hm, clockW, nowTime, today, timeOf, setTime, zone, phrases, shift, chip, open, fromToday, fromBefore, nice };
})();
