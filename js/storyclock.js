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
#clkDlg{border:0;border-radius:22px;padding:0;width:min(760px,96vw);max-height:none;overflow:visible;box-shadow:0 30px 80px rgba(15,23,42,.35)}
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
.ck2{max-height:92vh;overflow:auto;border-radius:22px;display:grid;gap:14px;padding:18px 20px;font:500 .9rem var(--f-body,system-ui);color:#1e1b4b}
.ck-top{display:flex;align-items:center;justify-content:space-between}.ck-top h3{margin:0;font:800 1.2rem var(--f-display,system-ui)}.ck-x2{border:0;background:none;font-size:1.1rem;cursor:pointer;color:#64748b}
.ck-tl2{position:relative;height:34px;margin:0 6px}.ck-tl2 .ln{position:absolute;left:0;right:0;top:15px;height:3px;border-radius:3px;background:linear-gradient(90deg,#c7d2fe,#e0e7ff 50%,#bbf7d0)}
.ck-tl2 .now{position:absolute;top:6px;width:2px;height:22px;background:#f59e0b}.ck-tl2 .dot{position:absolute;top:4px;transform:translateX(-50%);width:24px;height:24px;border-radius:50%;border:2px solid #4338ca;background:#fff;color:#4338ca;font:800 .7rem var(--f-body,system-ui);cursor:pointer;padding:0}
.ck-tl2 .dot.on{background:#4338ca;color:#fff}.ck-tl2 .dot.v{border-style:dashed}.ck-tl2 .e{position:absolute;top:22px;font:800 .58rem var(--f-body,system-ui);color:#94a3b8;text-transform:uppercase}.ck-tl2 .e.l{left:0}.ck-tl2 .e.r{right:0}
.ck-pills,.ck-chips,.ck-seg{display:flex;flex-wrap:wrap;gap:6px}
.ck-pills button,.ck-chips button{border:1.5px solid #e0e7ff;background:#fff;border-radius:999px;padding:6px 12px;font:700 .82rem var(--f-body,system-ui);color:#3730a3;cursor:pointer}
.ck-chips button{padding:3px 10px;font-size:.74rem}
.ck-pills button[aria-pressed=true],.ck-chips button[aria-pressed=true]{background:#4338ca;border-color:#4338ca;color:#fff}
.ck-seg{display:inline-flex;border:1.5px solid #e0e7ff;border-radius:12px;overflow:hidden;gap:0}.ck-seg button{border:0;background:#fff;padding:6px 10px;font:700 .78rem var(--f-body,system-ui);color:#3730a3;cursor:pointer}.ck-seg button+button{border-left:1.5px solid #e0e7ff}.ck-seg button[aria-pressed=true]{background:#4338ca;color:#fff}
.ck-main{display:grid;grid-template-columns:auto minmax(0,1fr);gap:18px;align-items:start}@media (max-width:640px){.ck-main{grid-template-columns:1fr}}
.ck-side{display:grid;gap:14px;align-content:start}.ck-lab{font:800 .7rem var(--f-body,system-ui);text-transform:uppercase;letter-spacing:.06em;color:#64748b;margin-bottom:6px}
.ck-hr{display:flex;align-items:center;gap:6px;margin-bottom:6px}.ck2 .tp{width:7.5em;font:700 .88rem var(--f-body,system-ui);border:1.5px solid #e0e7ff;border-radius:10px;padding:6px 9px;color:#1e1b4b;background:#fff;cursor:pointer}.ck2 .tp.wide{width:12.5em}.ck2 .ar{color:#94a3b8;font-weight:800}
.ck-prev{border-radius:14px;background:#eef2ff;padding:10px 12px;display:grid;gap:3px}.ck-prev b{font:800 1.02rem var(--f-display,system-ui)}
.ck-field{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;border:1.5px solid #c7d2fe;background:#fff;border-radius:14px;padding:12px 14px;font:800 1rem var(--f-display,system-ui);color:#1e1b4b;cursor:pointer;text-align:left}
.ck-field:hover{border-color:#6366f1}.ck-field.on{background:#eef2ff;border-color:#4338ca}.ck-field .cv{color:#6366f1}.ck-field.small{display:inline-flex;width:auto;padding:6px 10px;font:700 .82rem var(--f-body,system-ui);border-radius:10px}
#clkDlg .daterangepicker.ck-timeonly .calendar-table{display:none}#clkDlg .daterangepicker.ck-timeonly .drp-calendar{display:block;float:none;max-width:none}#clkDlg .daterangepicker.ck-timeonly .drp-calendar.left::before{content:'from';font:800 .7rem system-ui;color:#64748b}#clkDlg .daterangepicker.ck-timeonly .drp-calendar.right::before{content:'until (same as from = one moment)';font:800 .7rem system-ui;color:#64748b}
#clkDlg .daterangepicker{z-index:100001;font-family:var(--f-body,system-ui)}#clkDlg .daterangepicker td.active,#clkDlg .daterangepicker td.active:hover{background:#4338ca}#clkDlg .daterangepicker .ranges li.active{background:#4338ca}#clkDlg .daterangepicker .btn-primary,#clkDlg .daterangepicker .applyBtn{background:#4338ca;border-color:#4338ca;color:#fff}
.ck-more summary{cursor:pointer;font:800 .85rem var(--f-body,system-ui);color:#3730a3}.ck-ws{display:grid;gap:8px;margin-top:10px}
.ck-w{display:grid;grid-template-columns:90px auto 24px minmax(0,1fr);gap:6px;align-items:center}.ck-w>b{font:800 .88rem var(--f-display,system-ui);overflow:hidden;text-overflow:ellipsis}
.ck-w .res{font:800 .85rem var(--f-display,system-ui);color:#4338ca}.ck-w .why{grid-column:2 / -1;color:#0f766e;font:600 .74rem var(--f-body,system-ui)}.ck-w .clr{border:0;background:none;color:#94a3b8;cursor:pointer;font-weight:800}
@media (max-width:640px){.ck-w{grid-template-columns:1fr auto 24px}.ck-w .res,.ck-w .why{grid-column:1 / -1}}
.ck-ft2{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;border-top:1.5px solid #f1f5f9;padding-top:12px}
.ck-calbox .flatpickr-calendar{box-shadow:none;border:1.5px solid #e0e7ff;border-radius:14px}
.flatpickr-day.ck-today{border-color:#f59e0b}.flatpickr-day.ck-has::after{content:"";position:absolute;bottom:3px;left:50%;width:5px;height:5px;margin-left:-2.5px;border-radius:50%;background:#7c3aed}
.flatpickr-day.selected,.flatpickr-day.selected:hover{background:#4338ca;border-color:#4338ca}
.flatpickr-calendar{z-index:100000}.ck2 .flatpickr-calendar.noCalendar{width:220px!important}.ck2 .flatpickr-calendar.noCalendar .flatpickr-time{border-radius:10px}.ck2 .flatpickr-wrapper{display:inline-block}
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

  // ---- the window: a ready-made date & time picker (flatpickr), a few clear choices, and an optional list of word times ----
  let S = null;   // { st, n, view: "YYYY-MM", onChange, verb, words: open? }
  const FP = [];  // live pickers, removed before each redraw
  function open(st, n, o) {
    addCss(); o = o || {};
    let dlg = document.getElementById("clkDlg");
    if (!dlg) { dlg = document.createElement("dialog"); dlg.id = "clkDlg"; document.body.appendChild(dlg); dlg.addEventListener("click", click); dlg.addEventListener("change", change); }
    const t = timeOf(st, n);
    S = { st, n, view: (t && t.d ? t.d : today(st)).slice(0, 7), onChange: o.onChange || (() => {}), verb: o.verb || (() => null), words: S && S.words };
    draw(); if (!dlg.open) dlg.showModal();
  }
  function timeline() {
    const st = S.st, T = today(st), N = count(st), ds = [T], tl = [];
    for (let n = 1; n <= N; n++) { const t = timeOf(st, n); if (t) tl.push([n, t]); if (t && t.d) ds.push(t.d); }
    if (tl.length < 2) return "";
    const far = Math.max(365, ...ds.map(d => Math.abs(days(T, d)))), L = Math.log(1 + far);
    const X = d => { const k = days(T, d); return 50 + Math.sign(k) * 44 * Math.log(1 + Math.abs(k)) / L; }, vx = { long: 4, past: 30, now: 50, future: 70 };
    return `<div class="ck-tl2"><span class="ln"></span><span class="now" style="left:50%" title="The story's now"></span>${tl.map(([n, t]) => `<button type="button" class="dot${n === S.n ? " on" : ""}${t.v ? " v" : ""}" style="left:${t.d ? X(t.d) : vx[t.v]}%" data-ckn="${n}" title="Scene ${n}: ${esc(t.d ? nice(t.d) : VAGUE[t.v][0])}">${n}</button>`).join("")}<span class="e l">past</span><span class="e r">future</span></div>`;
  }
  const PARTS = [["morning", "🌅 Morning", "08:00", "12:00"], ["afternoon", "☀️ Afternoon", "13:00", "17:00"], ["evening", "🌆 Evening", "17:00", "21:00"], ["night", "🌙 Night", "21:00", "23:45"]];
  function words() {
    const st = S.st, PL = plan(st), rows = []; let n = 1;
    st.blocks.forEach((b, k) => { if (b.k === "s") { n++; return; } if (n === S.n && cfg.isVerb(b)) rows.push({ k, b, p: PL.get(k) || {} }); });
    if (!rows.length) return `<p class="mut" style="margin:6px 0 0">Add doing words to this scene first.</p>`;
    return `<div class="ck-ws">${rows.map(r => { const a = r.b.at || {}, form = cfg.form ? cfg.form(r.b, r.p.tense) : "";
      return `<div class="ck-w"><b>${esc(cfg.label(r.b))}</b><button type="button" class="ck-field small" data-wk="${r.k}">🕐 ${a.from ? esc(clockW(mins(a.from)) + (a.to ? " → " + clockW(mins(a.to)) : "")) : "add a time"}</button>
        ${a.from ? `<button type="button" class="clr" data-wclr="${r.k}" aria-label="No time for this word">✕</button>` : "<span></span>"}<span class="res">${esc([form, r.p.when].filter(Boolean).join(" "))}</span>${r.p.why ? `<span class="why">${esc(r.p.why)}</span>` : ""}</div>`; }).join("")}</div>
      <p class="mut" style="margin:4px 0 0">A long time with something else inside it becomes <b>-ing</b>. Something told earlier but happening later makes the other one <b>had …</b>.</p>`;
  }
  function draw() {
    FP.splice(0).forEach(f => { try { f.remove(); } catch (e) {} });
    const dlg = document.getElementById("clkDlg"), st = S.st, n = S.n, t = timeOf(st, n), P = phrases(st), p = P[n] || {}, Z = p.zone, sayK = t ? (t.say || (st.clock && st.clock.say) || "auto") : "auto";
    const Q = [["long", "⏳ Long ago"], ["past", "⬅️ In the past"], ["now", "🔄 Now"], ["future", "➡️ In the future"]];
    const SAY = [["auto", "🤖 Smart"], ["exact", "📅 Exact"], ["words", "💬 Time words"], ["none", "🚫 Don't say"]];
    const v = S.verb(n), ex = v && window.Tense && Z ? `${Tense.say(v.w, "present", v.p)} → <b>${esc(Tense.say(v.w, shift("present", Z), v.p))}</b>` : "";
    const when = t && t.d ? `${nice(t.d)}${t.from ? `, ${clockW(mins(t.from))}${t.to ? " → " + clockW(mins(t.to)) : ""}` : " (all day)"}${t.d2 && t.d2 !== t.d ? ` → ${nice(t.d2)}` : ""}` : "";
    dlg.innerHTML = `<div class="ck2"><div class="ck-top"><h3>📅 Scene ${n}: when?</h3><button type="button" class="ck-x2" data-ckclose="1" aria-label="Close">✕</button></div>
      ${timeline()}
      <div><div class="ck-lab">📅 Pick the day and time</div><button type="button" class="ck-field${t && t.d ? " on" : ""}" id="ckRange">${t && t.d ? "📅 " + esc(when) : "📅 Choose a day, and a time if you like…"}<span class="cv">▾</span></button></div>
      <div><div class="ck-lab">or, with no date</div><div class="ck-pills" role="group" aria-label="When">${Q.map(([k, l]) => `<button type="button" data-ckv="${k}" aria-pressed="${!!(t && t.v === k)}">${l}</button>`).join("")}<button type="button" data-ckv="" aria-pressed="${!t}" title="No story clock: choose the time in each sentence">✋ I choose myself</button></div></div>
      ${t ? `<div><div class="ck-lab">💬 Say the time</div><div class="ck-seg">${SAY.map(([k, l]) => `<button type="button" data-cks="${k}" aria-pressed="${sayK === k}">${l}</button>`).join("")}</div></div>` : ""}
      <div class="ck-prev">${t ? `<span class="mut">The scene starts:</span><b>${p.text ? esc(p.text) + ", …" : "(no time words)"}</b><span>${{ past: "⬅️ in the past", now: "🔄 now", future: "➡️ in the future" }[Z] || ""}${ex ? ` · ${ex}` : ""}</span>` : `<span>✋ No story clock here: you choose the time in each sentence.</span>`}</div>
      ${t ? `<details class="ck-more"${S.words ? " open" : ""}><summary>🎬 Times for each doing word <span class="mut">(optional: for -ing and had …)</span></summary>${words()}</details>` : ""}
      <div class="ck-ft2"><div><span class="mut">🟠 The story's now</span> <button type="button" class="ck-field small" id="ckNow">${esc(nice(today(st)))}, ${esc(clockW(mins(nowTime(st))))}</button></div><button type="button" class="ck-done" data-ckclose="1">Done</button></div></div>`;
    const DRP = window.DateRangePicker || window.daterangepicker; if (!DRP) return;
    const T = today(st), at = (d, hhmm) => { const x = parse(d); if (hhmm) x.setHours(+hhmm.slice(0, 2), +hhmm.slice(3, 5)); return x; };
    const day = (d, h1, h2) => [at(d, h1), at(d, h2)], loc = { format: "D MMM YYYY, h:mm A", separator: " → ", firstDay: 1, applyLabel: "OK", cancelLabel: "Cancel", customRangeLabel: "📅 Pick on the calendar" };
    const add = (d, k) => { const x = parse(d); x.setDate(x.getDate() + k); return ymd(x); };
    const base = { parentEl: dlg, timePicker: true, timePickerIncrement: 15, showDropdowns: true, autoUpdateInput: false, locale: loc, opens: "center", drops: "auto" };
    const mk = (el, o2, done, cls) => { if (!el) return; const pk = new DRP(el, { ...base, ...o2 }); const box = pk.container && (pk.container[0] || pk.container); if (cls && box && box.classList) box.classList.add(cls); el.addEventListener("apply.daterangepicker", ev => done(ev.detail.startDate.toDate(), ev.detail.endDate.toDate())); FP.push(pk); };
    const hm2 = x => `${String(x.getHours()).padStart(2, "0")}:${String(x.getMinutes()).padStart(2, "0")}`;
    // the scene: one field, presets around the story's today, or any day and hours on the calendar
    mk(dlg.querySelector("#ckRange"), {
      startDate: t && t.d ? at(t.d, t.from || "00:00") : at(T, "00:00"), endDate: t && t.d ? at(t.d2 || t.d, t.to || (t.from ? t.from : "23:45")) : at(T, "23:45"),
      ranges: { "Today": day(T, "00:00", "23:45"), "This morning": day(T, "08:00", "12:00"), "This afternoon": day(T, "13:00", "17:00"), "This evening": day(T, "17:00", "21:00"),
        "Yesterday": day(add(T, -1), "00:00", "23:45"), "Tomorrow": day(add(T, 1), "00:00", "23:45"), "Last week": day(add(T, -7), "00:00", "23:45"), "Next week": day(add(T, 7), "00:00", "23:45") } },
      (a, b) => { const { v: _v, d2: _d2, ...keep } = timeOf(S.st, S.n) || {}, x = { ...keep, d: ymd(a) }, allDay = hm2(a) === "00:00" && hm2(b) === "23:45";
        delete x.from; delete x.to; if (ymd(b) !== ymd(a)) x.d2 = ymd(b); if (!allDay) { x.from = hm2(a); if (ymd(b) === ymd(a) && hm2(b) > hm2(a)) x.to = hm2(b); }
        setTime(S.st, S.n, x); setTimeout(commit); });
    // each doing word: a moment or from … to …, on the scene's day
    dlg.querySelectorAll("[data-wk]").forEach(el => { const b = S.st.blocks[+el.dataset.wk], a = b.at || {}, d = t && t.d ? t.d : T;
      mk(el, { singleCalendar: true, minDate: at(d, "00:00"), maxDate: at(d, "23:45"), startDate: at(d, a.from || (t && t.from) || "12:00"), endDate: at(d, a.to || a.from || (t && t.from) || "12:00") },
        (s1, e1) => { const f = hm2(s1), to = hm2(e1); b.at = { from: f }; if (to > f) b.at.to = to; S.words = true; setTimeout(commit); }, "ck-timeonly"); });
    // the story's now: one day and one time
    mk(dlg.querySelector("#ckNow"), { singleDatePicker: true, startDate: at(T, nowTime(st)), endDate: at(T, nowTime(st)) },
      a => { S.st.clock = S.st.clock || {}; S.st.clock.today = ymd(a); S.st.clock.time = hm2(a); setTimeout(commit); });
    const det = dlg.querySelector(".ck-more"); if (det) det.addEventListener("toggle", () => { S.words = det.open; });
  }
  function commit() { S.onChange(); draw(); }
  function click(e) {
    const g = a => e.target.closest(`[${a}]`); let x;
    if (e.target.id === "clkDlg" || g("data-ckclose")) { FP.splice(0).forEach(f => { try { f.destroy(); } catch (er) {} }); document.getElementById("clkDlg").close(); return; }
    const st = S.st, t = timeOf(st, S.n);
    if ((x = g("data-ckv"))) { const v = x.dataset.ckv, { d: _d, ...keep } = t || {}; setTime(st, S.n, v ? { ...keep, v } : null); return commit(); }
    if ((x = g("data-cks"))) { if (!t) return; t.say = x.dataset.cks; setTime(st, S.n, t); return commit(); }
    if ((x = g("data-ckpart")) && t) { const P2 = PARTS.find(q => q[0] === x.dataset.ckpart); if (P2) { t.from = P2[2]; t.to = P2[3]; } else { delete t.from; delete t.to; } setTime(st, S.n, t); return commit(); }
    if ((x = g("data-wclr"))) { delete st.blocks[+x.dataset.wclr].at; S.words = true; return commit(); }
    if ((x = g("data-ckn"))) { S.n = +x.dataset.ckn; const tt = timeOf(st, S.n); S.view = (tt && tt.d ? tt.d : today(st)).slice(0, 7); return draw(); }
  }
  function change() {}
  window.Clock = { cfg, plan, mins, hm, clockW, nowTime, today, timeOf, setTime, zone, phrases, shift, chip, open, fromToday, fromBefore, nice };
})();
