/* 🧑‍🏫 Learn mode, part 2: the other six lessons (Unit 1 whole numbers, and decimals: comparing and rounding).
   Same step format as math-learn.js: { id, e, t, teach: [{ say, html, init }], make, demo }. */
(function () {
  const K = window.MathKit, L = window.MathLessons, esc = K.esc, R = K.R, pick = K.pick, shuffle = K.shuffle, fmt = K.fmt, H = K.LH;
  const wf = K.wfmt, sizeCols = H.sizeCols;
  const withZeros = (a, n) => { const s = wf(a * 10 ** n), core = String(a).length; let digits = 0; return `<span class="m-num" style="display:inline">${[...s].map(ch => { if (ch === ",") return ","; digits++; return digits > core ? `<span style="color:#D64545">${ch}</span>` : ch; }).join("")}</span>`; };
  const groups = n => { const s = wf(n).split(","), names = ["", "thousand", "million"].slice(0, s.length).reverse(), cols = ["#1F6B4A", "#8E3B8E", "#2F6FD6"].slice(3 - s.length);
    return `<div class="m-row" style="gap:6px;align-items:flex-end">${s.map((g, i) => `<span class="m-slot" style="--c:${cols[i]}"><b>${g}</b><small>${names[i] || "ones"}</small></span>${i < s.length - 1 ? `<b style="font-size:2rem">,</b>` : ""}`).join("")}</div>`; };
  const wq = q => Object.assign({ parse: K.wparse, fmt: wf }, q);
  const wnum = (q, ans) => { const g = K.wparse(ans); return g == null || typeof q.a !== "number" ? "" : sizeCols([{ v: q.a, label: wf(q.a), note: "right answer", c: "#2FA36B" }, { v: g, label: wf(g), note: "your answer", c: "#D64545" }]) + `<p>${g > q.a ? "⬆️ Your answer is bigger." : "⬇️ Your answer is smaller."}</p>${K.warrows(q.a, true)}`; };
  // whole-number pair to compare (keeps the numbers for the picture)
  function wpair(kind) { let a, b; if (kind === "len") { a = K.rndN(100000, 999999); b = K.rndN(1000000, 9999999); }
    else { a = K.rndN(1000000, 9999999); const s = String(a).split(""), i = R(1, 5); if (s[i] !== s[i + 1]) { [s[i], s[i + 1]] = [s[i + 1], s[i]]; b = +s.join(""); } else b = a + R(1, 9) * 10 ** R(1, 4); }
    return Math.random() < .5 ? [a, b] : [b, a]; }
  const wcmpQ = kind => { const [a, b] = wpair(kind), sg = a > b ? ">" : a < b ? "<" : "=";
    return { skill: "wcmp", kind: "mc", q: `<p>Which sign goes in the box?</p><p class="m-num" style="font-size:1.8rem">${wf(a)} <span style="display:inline-block;width:42px;height:42px;border:3px solid var(--rule);border-radius:10px;vertical-align:middle"></span> ${wf(b)}</p>`, a: sg, opts: [">", "<", "="], why: K.wcmpWhy(a, b),
      demo: () => sizeCols([{ v: a, label: wf(a) }, { v: b, label: wf(b) }]) + `<table class="m-pv">${[a, b].map(n => `<tr>${K.wd(n).map((x, i) => { const da = K.wd(a), db = K.wd(b), first = da.findIndex((y, k) => y.d !== db[k].d); return `<td style="color:${x.p.v > n && !x.d ? "#C9CFD9" : x.p.c};${i === first ? "background:#FFF6DA" : ""}">${x.p.v > n && !x.d ? "" : x.d}</td>`; }).join("")}</tr>`).join("")}</table><p>${K.wcmpWhy(a, b)}</p>` }; };
  // decimal pair to compare
  function dpair() { const t = R(1, 4); let a, b, sa, sb;
    if (t === 1) { a = R(1, 9) * 100 + R(0, 9) * 1000; b = a - 100 + R(1, 9) * 10; }
    else if (t === 2) { const dp = R(1, 2); a = b = K.rndW({ dp }); sa = K.fmtZ(a, dp); sb = K.fmtZ(b, dp + 1); }
    else if (t === 3) { a = K.rndW({ dp: 3 }); b = a + pick([-1, 1]) * R(1, 9); if (b <= 0) b = a + 3; }
    else { a = R(10, 40) * 1000 + R(1, 99) * 10; b = R(1, 9) * 1000 + R(1, 999); }
    if (Math.random() < .5) { [a, b] = [b, a]; [sa, sb] = [sb, sa]; } return { a, b, sa: sa || fmt(a), sb: sb || fmt(b) }; }
  const padTable = (x, y, sx, sy) => { const dx = (sx.split(".")[1] || "").length, dy = (sy.split(".")[1] || "").length, m = 3, P = [K.PK.tenths, K.PK.hundredths, K.PK.thousandths];
    let diff = Math.floor(x / 1000) !== Math.floor(y / 1000) ? 0 : -1; if (diff < 0) for (let i = 0; i < m; i++) if (Math.floor(x / P[i].v) % 10 !== Math.floor(y / P[i].v) % 10) { diff = i + 1; break; }
    const row = (n, d) => `<tr><td style="font-weight:800;${diff === 0 ? "background:#FFF6DA" : ""}">${Math.floor(n / 1000)}</td><td>.</td>${P.map((p, i) => { const dg = Math.floor(n / p.v) % 10, pad = i >= d; return `<td style="color:${pad ? "#B6BFCC" : p.c};${diff === i + 1 ? "background:#FFF6DA" : ""}">${dg}</td>`; }).join("")}</tr>`;
    return `<table class="m-pv"><tr><th>whole</th><th></th>${P.map(p => `<th style="color:${p.c}">${p.name}</th>`).join("")}</tr>${row(x, dx)}${row(y, dy)}</table><p class="m-hint">Grey zeros were added so both have 3 places. Zeros at the end change nothing.</p>`; };
  const dcmpQ = () => { const { a, b, sa, sb } = dpair(); return { skill: "cmp", kind: "mc", q: `<p>Which sign goes in the box?</p><p class="m-num" style="font-size:2rem">${sa} <span style="display:inline-block;width:44px;height:44px;border:3px solid var(--rule);border-radius:10px;vertical-align:middle"></span> ${sb}</p>`, a: K.cmpSign(a, b), opts: [">", "<", "="], why: K.cmpWhy(a, b, sa, sb),
      demo: () => padTable(a, b, sa, sb) + sizeCols([{ v: a, label: sa }, { v: b, label: sb }]) }; };
  const hill = (lo, hi, n, f, step) => K.lineSVG(lo, step, [{ v: n }], { mid: true, fmt: f }) + `<p class="m-big" style="font-size:1.1rem">${n - lo < hi - n ? `⬅️ Closer to <b>${f(lo)}</b>: it rolls down` : `➡️ ${n - lo === hi - n ? "Exactly halfway: it rolls up to" : "Closer to"} <b>${f(hi)}</b>`}</p>`;

  // ======================= Unit 1 · Place value to millions =======================
  const wpv = [
    { id: "ten", e: "🧮", t: "Ten on one rod makes one on the next",
      teach: [
        { say: "On the abacus each rod is a place. When one rod gets 10 beads, they turn into 1 bead on the next rod to the left.", html: () => `<div class="m-row">${K.abacusSVG(9, { cols: K.WP.slice(3) })}<b style="font-size:2rem">＋1 →</b>${K.abacusSVG(10, { cols: K.WP.slice(3) })}</div><p class="m-big">9 + 1 = 10: ten ones become <b>1 ten</b></p>` },
        { say: "Each rod to the left is worth ten times more. One bead can be 1, 10, 100, 1,000, all the way to one million.", html: () => sizeCols([{ v: 1e3, label: "1,000" }, { v: 1e4, label: "10,000" }, { v: 1e5, label: "100,000" }, { v: 1e6, label: "1,000,000" }], { h: 140 }) + `<p class="m-hint">Each column is 10 times taller than the one before. Up = bigger ⬆️</p>` }],
      make: () => pick([() => K.Q.wabacus(), () => { const p = pick(K.WP.slice(0, 5)), a = wf(p.v); return { skill: "wread", kind: "mc", q: `<p>One bead on the <b>${p.short}</b> rod (${p.name}) is worth…</p>`, a, opts: shuffle([a, wf(p.v * 10), wf(Math.max(1, p.v / 10)), wf(p.v * 100)].filter((v, i, A) => A.indexOf(v) === i)), why: `The ${p.short} rod is the <b>${p.name}</b> place: one bead = <b>${a}</b>.`, demo: () => K.abacusSVG(p.v, { seven: true }) + `<p>One bead on ${p.short} = ${a}</p>` }; }])(),
      demo: (q, ans) => wnum(q, ans) },
    { id: "groups", e: "🔢", t: "Groups of three and commas",
      teach: [
        { say: "Big numbers are read in groups of three digits. The commas separate the groups: millions, thousands, ones.", html: () => groups(5844601) + `<p class="m-big" style="font-size:1.15rem">five <b style="color:#1F6B4A">million</b>, eight hundred forty-four <b style="color:#8E3B8E">thousand</b>, six hundred one</p>` },
        { say: "Read each group like a small number, then say its name. A group can have zeros: 430,800 is four hundred thirty thousand, eight hundred.", html: () => groups(430800) + `<p class="m-big" style="font-size:1.15rem">four hundred thirty <b style="color:#8E3B8E">thousand</b>, eight hundred</p>` },
        { say: "Writing from words: every group after million or thousand needs exactly three digits. Fill the gaps with zeros.", html: () => `<p class="m-big" style="font-size:1.1rem">eight million, nine thousand, one hundred forty</p>${groups(8009140)}<p class="m-hint">“nine thousand” → 009 · the zeros keep the places.</p>` }],
      make: () => pick([() => K.Q.wwordsMC(), () => K.Q.wread()])(),
      demo: (q, ans) => { const n = typeof q.a === "number" ? q.a : K.wparse((q.q.match(/<b>([\d,]+)<\/b>/) || [])[1] || ""); return n ? groups(n) + `<p>${K.wwords(n)}</p>` + (typeof q.a === "number" ? wnum(q, ans) : "") : ""; } },
    { id: "values", e: "↘️", t: "What each digit is worth",
      teach: [
        { say: "Every digit has a value. The arrows show it. Add the values and you get the number back.", html: () => K.warrows(4576264, true) + `<p class="m-big" style="font-size:1.05rem">4,000,000 + 500,000 + 70,000 + 6,000 + 200 + 60 + 4</p>` },
        { say: "The same digit is worth more on the left. The 7 in 7,000,000 is a thousand times the 7 in 7,000.", html: () => sizeCols([{ v: 7e6, label: "7,000,000" }, { v: 7e5, label: "700,000" }, { v: 7e4, label: "70,000" }, { v: 7e3, label: "7,000" }], { h: 130 }) }],
      make: () => pick([() => K.Q.wdigit(), () => K.Q.wexpand()])(),
      demo: (q, ans) => { if (Array.isArray(q.a)) { const n = q.a.reduce((x, y) => x + y, 0); return K.warrows(n, true) + `<p>${q.a.map(wf).join(" + ")}</p>`; } const r = K.wparse(q.a), g = K.wparse(ans); return r != null && g != null ? sizeCols([{ v: r, label: q.a, note: "right answer", c: "#2FA36B" }, { v: g, label: ans, note: "your answer", c: "#D64545" }]) + `<p>${q.why}</p>` : ""; } },
    { id: "disks", e: "🔵", t: "Disks and mystery clues",
      teach: [
        { say: "Place value disks work like money. Count each colour, then write the digits from the biggest place.", html: () => K.wdisksSVG(2786705) + `<p class="m-big">2,786,705</p>` },
        { say: "A mystery number: 6 in the millions, 4 in the ten thousands, 8 in the hundreds, zeros everywhere else. Put each digit in its place.", html: () => K.warrows(6040800, true) + `<p class="m-big">6,040,800</p>` }],
      make: () => pick([() => K.Q.wdisks(), () => K.Q.wmystery()])(),
      demo: (q, ans) => wnum(q, ans) }];

  // ======================= Unit 1 · Powers of 10 =======================
  const pow = [
    { id: "exp", e: "🔟", t: "The exponent counts the tens",
      teach: [
        { say: "10 times 10 times 10. Count the tens: three. So we write 10 with a little 3: ten to the third power. It means 1 followed by three zeros.", html: () => `<p class="m-num">10 × 10 × 10 = 10³</p><p class="m-big">= 1<span style="color:#D64545">000</span></p>` },
        { say: "Each step up multiplies by ten and adds one more zero.", html: () => [1, 2, 3, 4, 5, 6].map(n => `<p style="margin:2px 0;font:800 1.2rem var(--f-display)">${K.pow(n)} = 1<span style="color:#D64545">${"0".repeat(n)}</span> <span class="m-hint" style="display:inline">${K.wwords(10 ** n)}</span></p>`).join("") },
        { say: "Compare ten to the third and ten to the fourth. The fourth power is ten times bigger.", html: () => sizeCols([{ v: 1e4, label: "10⁴ = 10,000" }, { v: 1e3, label: "10³ = 1,000" }]) }],
      make: () => pick([() => K.Q.pexp(), () => K.Q.pval(), () => K.Q.pword()])(),
      demo: (q, ans) => { const n = (q.q.match(/10([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/) || [])[1]; const e = n ? +[...n].map(c => "⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c)).join("") : (q.q.match(/10 × /g) || []).length + 1; return `<p class="m-big">10${K.sup(e)} = 1<span style="color:#D64545">${"0".repeat(e)}</span> = ${wf(10 ** e)}</p><p>The little number is how many zeros come after the 1.</p>` + (typeof q.a === "number" ? wnum(q, ans) : ""); } },
    { id: "mul", e: "✖️", t: "Times a power of 10: add the zeros",
      teach: [
        { say: "25 times ten to the third: ten to the third is 1,000. So write 25 and add three zeros: 25,000.", html: () => `<p class="m-num">25 × 10³ = ${withZeros(25, 3)}</p>` },
        { say: "Careful! 40 already has a zero. 40 times ten squared adds two more: 4,000. Three zeros in total.", html: () => `<p class="m-num">40 × 10² = ${withZeros(40, 2)}</p><p class="m-hint">The red zeros are the new ones.</p>` },
        { say: "The same number can be written in different ways. 60,000 is 6 times ten to the fourth, or 60 times ten to the third.", html: () => `<p class="m-big">6 × 10⁴ = 60 × 10³ = 600 × 10² = <b>60,000</b></p>` }],
      make: () => pick([() => K.Q.pmul(), () => K.Q.pfind(), () => K.Q.pwhich()])(),
      demo: (q, ans) => { const m = q.q.match(/(\d+) × 10([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/); if (m) { const e = +[...m[2]].map(c => "⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c)).join(""); return `<p class="m-num">${m[1]} × 10${m[2]} = ${withZeros(+m[1], e)}</p><p>Write ${m[1]}, then add <b>${e}</b> red zero${e > 1 ? "s" : ""}.</p>` + wnum(q, ans); } return `<p>${q.why}</p>`; } }];

  // ======================= Unit 1 · Comparing, ordering & patterns =======================
  const wcompare = [
    { id: "len", e: "📏", t: "More digits means bigger",
      teach: [
        { say: "For whole numbers, first count the digits. 653,450 has six digits. 3,658,496 has seven. Seven digits is bigger, even if it starts with a small 3.", html: () => sizeCols([{ v: 653450, label: "653,450", note: "6 digits" }, { v: 3658496, label: "3,658,496", note: "7 digits" }]) + `<p class="m-big">653,450 &lt; 3,658,496</p>` },
        { say: "The open side of the sign always faces the bigger number, like a hungry mouth.", html: () => `<p class="m-num" style="font-size:2rem">9 &gt; 3 &nbsp;&nbsp; 3 &lt; 9</p><p class="m-hint">The mouth opens towards the bigger number.</p>` }],
      make: () => wcmpQ("len") },
    { id: "left", e: "🔍", t: "Same number of digits: look from the left",
      teach: [
        { say: "When both have the same number of digits, line them up and look from the left. The first place where they are different decides.", html: () => `<table class="m-pv"><tr>${K.WP.map(p => `<th style="color:${p.c}">${p.short}</th>`).join("")}</tr>${[2751195, 2275195].map(n => `<tr>${K.wd(n).map((x, i) => `<td style="color:${x.p.c};${i === 1 ? "background:#FFF6DA" : ""}">${x.d}</td>`).join("")}</tr>`).join("")}</table><p class="m-big">7 &gt; 2 so 2,751,195 &gt; 2,275,195</p>` },
        { say: "To put numbers in order, compare them the same way, two at a time.", html: () => `<p class="m-big">109,558 · 105,558 · 110,598 · 119,060</p><p class="m-big">Greatest → smallest: 119,060 &gt; 110,598 &gt; 109,558 &gt; 105,558</p>` }],
      make: () => pick([() => wcmpQ("same"), () => K.Q.wext(), () => K.Q.worder(), () => K.Q.wpop()])(),
      demo: (q, ans) => { const ns = [...q.q.matchAll(/(\d{1,3}(?:,\d{3})+)/g)].map(m => K.wparse(m[1])).concat((q.tiles || []).map(K.wparse)).filter(x => x != null); const u = [...new Set(ns)].sort((a, b) => b - a); return u.length ? sizeCols(u.slice(0, 4).map(v => ({ v, label: wf(v) })), { h: 130 }) + `<p>${q.why}</p>` : ""; } },
    { id: "pattern", e: "🎟️", t: "Patterns: find the jump",
      teach: [
        { say: "In a ticket pattern, find how much it jumps each time. 462,395 then 439,395: it goes down by 23,000 each time.", html: () => `<p class="m-tix"><span>462,395</span><b>−23,000 →</b><span>439,395</span><b>−23,000 →</b><span>416,395</span><b>→</b><span class="q">?</span></p><p class="m-big">416,395 − 23,000 = <b>393,395</b></p>` },
        { say: "More than means add. Less than means take away. 150,000 more than 495,494 is 645,494.", html: () => `<p class="m-big">495,494 <b style="color:#2FA36B">+ 150,000</b> = 645,494</p><p class="m-big">853,594 <b style="color:#D64545">− 230,000</b> = 623,594</p>` }],
      make: () => pick([() => K.Q.wseq(), () => K.Q.wmore()])(),
      demo: (q, ans) => { const ns = [...q.q.matchAll(/<span(?: class="")?>([\d,]+)<\/span>/g)].map(m => K.wparse(m[1])); const step = ns.length > 1 ? ns[1] - ns[0] : null; return (step ? `<p class="m-big">Each jump: <b>${step > 0 ? "+" : "−"}${wf(Math.abs(step))}</b></p>` : "") + wnum(q, ans) + `<p>${q.why}</p>`; } },
    { id: "bars", e: "📊", t: "Bar models",
      teach: [
        { say: "A bar model shows two amounts as bars. The difference is the piece that sticks out of the longer bar.", html: () => K.barHTML([{ v: 1520080, t: "Target value (1,520,080)", c: "#2F6FD6" }, { v: 1320080, t: "Given part (1,320,080)", c: "#D64545" }, { v: 200000, t: "Difference = 200,000", c: "#2FA36B", dash: true }], 1520080) },
        { say: "If you know the parts, add them to find the whole.", html: () => K.barHTML([{ v: 900000, t: "Total = ?", c: "#2F6FD6", dash: true }, { v: 600000, t: "Part 600,000", c: "#D64545" }, { v: 300000, t: "Other part 300,000", c: "#2FA36B" }], 900000) + `<p class="m-big">600,000 + 300,000 = 900,000</p>` }],
      make: () => K.Q.wbar(), demo: (q, ans) => wnum(q, ans) + `<p>${q.why}</p>` }];

  // ======================= Unit 1 · Rounding whole numbers =======================
  const wround = [
    { id: "hill", e: "⛰️", t: "Which neighbour is closer?",
      teach: [
        { say: "Rounding means finding the closest friendly number. Imagine a hill between two neighbours. The ball rolls down to the closer side.", html: () => hill(2485000, 2486000, 2485934, wf, 100) },
        { say: "If the ball is exactly on top, at halfway, we always roll up.", html: () => hill(4300, 4400, 4350, wf, 10) },
        { say: "Move the slider and watch where the ball rolls.", html: () => `<input type="range" id="hS" min="4000" max="5000" step="10" value="4630" style="width:100%;max-width:420px" aria-label="number"><div id="hO"></div>`,
          init: el => { const d = () => { const n = +el.querySelector("#hS").value; el.querySelector("#hO").innerHTML = n % 1000 ? hill(4000, 5000, n, wf, 100) + `<p class="m-big">${wf(n)} ≈ <b>${wf(K.wround(n, 1000))}</b> (nearest thousand)</p>` : `<p class="m-big">${wf(n)} is already a round thousand.</p>`; }; el.querySelector("#hS").oninput = d; d(); } }],
      make: () => K.Q.wcloser(),
      demo: (q, ans) => { const n = K.wparse((q.q.match(/<b>([\d,]+)<\/b>/) || [])[1] || ""), v = [1e6, 1e5, 1e4, 1000, 100].find(x => q.q.includes(K.RPW[x][0])); if (!n || !v) return ""; const lo = n - n % v; return hill(lo, lo + v, n, wf, v / 10) + `<p>${K.wroundWhy(n, v)}</p>`; } },
    { id: "digit", e: "🎯", t: "The digit on the right decides",
      teach: [
        { say: "To round to a place, look only at the next digit to the right. 5 or more: round up. 4 or less: round down. Then all digits after the place become zeros.", html: () => `<p class="m-num">2,485,<span class="m-hl">9</span><span style="background:#FFF6DA">3</span>4</p><p class="m-big">Nearest hundred: next digit 3 → down → <b>2,485,900</b></p>` },
        { say: "Careful when a 9 rounds up: it carries. 497,926 to the nearest ten thousand: 49 becomes 50, so 500,000.", html: () => `<p class="m-num">4<span class="m-hl">9</span><span style="background:#FFF6DA">7</span>,926</p><p class="m-big">7 → up: 49 → 50 → <b>500,000</b></p>` }],
      make: () => K.Q.wroundQ(),
      demo: (q, ans) => { const n = K.wparse((q.q.match(/<b>([\d,]+)<\/b>/) || [])[1] || ""), v = [1e6, 1e5, 1e4, 1000, 100].find(x => q.q.includes(K.RPW[x][0])); if (!n || !v) return ""; const lo = n - n % v; return hill(lo, lo + v, n, wf, v / 10) + `<p>${K.wroundWhy(n, v)}</p>` + wnum(q, ans); } },
    { id: "branch", e: "🌳", t: "Branch diagrams and real life",
      teach: [
        { say: "A branch diagram rounds one number to several places. Do each branch on its own, looking at the next digit each time.", html: () => K.branchHTML("2,485,934", [100, 1000, 10000].map(v => `<b>${wf(K.wround(2485934, v))}</b> to ${K.RPW[v][0]}`)) },
        { say: "In real life we round big numbers to make them easy to say: about 3 million people live in the city.", html: () => `<p class="m-big">3,245,081 people ≈ <b>3,200,000</b> (nearest hundred thousand)</p>` }],
      make: () => pick([() => K.Q.wbranch(), () => K.Q.wrword()])(),
      demo: (q, ans) => `<p>${q.why}</p>` }];

  // ======================= Unit 2 · Comparing & ordering decimals =======================
  const dcompare = [
    { id: "zeros", e: "➕", t: "Add zeros to line them up",
      teach: [
        { say: "Is 0.45 bigger than 0.5 because it has more digits? No! Add a zero so both have the same places: 0.50 and 0.45. Now compare: 50 is more than 45.", html: () => padTable(500, 450, "0.5", "0.45") + K.LH.tenthsBar(5) + `<p class="m-big">0.5 &gt; 0.45</p>` },
        { say: "A zero at the end changes nothing. 2.3 and 2.30 are the same amount, like 3 tenths and 30 hundredths.", html: () => `<div class="m-row">${K.gridSVG(30)}${K.gridSVG(30, { color: "#2F6FD6" })}</div><p class="m-big">0.3 = 0.30</p>` },
        { say: "Whole number first! 36.01 is bigger than 3.61, because 36 is bigger than 3.", html: () => sizeCols([{ v: 36010, label: "36.01" }, { v: 3610, label: "3.61" }]) }],
      make: () => dcmpQ() },
    { id: "line", e: "📏", t: "Number lines: right is bigger",
      teach: [
        { say: "On a number line, numbers get bigger as you go right. Each small step between 0.4 and 0.5 is one hundredth.", html: () => K.lineSVG(400, 10, [{ v: 440, c: "#2F6FD6" }, { v: 490 }], { labels: "all" }) + `<p class="m-big">0.49 is to the right, so 0.49 &gt; 0.44</p>` },
        { say: "Zoom in further and the steps become thousandths.", html: () => K.lineSVG(3270, 1, [{ v: 3274, c: "#2F6FD6" }, { v: 3276 }], { labels: "all" }) + `<p class="m-big">3.276 &gt; 3.274</p>` }],
      make: () => pick([() => K.Q.line(), () => K.Q.lineCmp()])(),
      demo: (q, ans) => { const svg = (q.q.match(/<svg[\s\S]*?<\/svg>/) || [""])[0]; return svg + `<p>${q.why}</p>` + (typeof q.a === "number" ? H.numDemo(q, ans) : ""); } },
    { id: "order", e: "📶", t: "Putting decimals in order",
      teach: [
        { say: "To order decimals: give them all the same number of places, then compare them like whole numbers.", html: () => `<p class="m-big">0.385 · 0.384 · 0.38<span style="color:#B6BFCC">0</span></p><p class="m-big">385 &gt; 384 &gt; 380 → <b>0.385 &gt; 0.384 &gt; 0.38</b></p>` + sizeCols([{ v: 385, label: "0.385" }, { v: 384, label: "0.384" }, { v: 380, label: "0.38" }], { h: 120 }) }],
      make: () => pick([() => K.Q.order(), () => K.Q.extreme()])(),
      demo: q => { const ns = (q.tiles || q.opts || []).map(K.parse).filter(x => x != null).sort((a, b) => b - a); return sizeCols(ns.map(v => ({ v, label: fmt(v) })), { h: 130 }) + `<p>${q.why}</p>`; } }];

  // ======================= Unit 2 · Rounding decimals =======================
  const dround = [
    { id: "hill", e: "⛰️", t: "Which neighbour is closer?",
      teach: [
        { say: "6.496 to one decimal place: is it closer to 6.4 or 6.5? Imagine the hill. It is past halfway, so it rolls up to 6.5.", html: () => hill(6400, 6500, 6496, x => fmt(x), 10) },
        { say: "Move the slider and watch where the ball rolls to the nearest whole number.", html: () => `<input type="range" id="dhS" min="4000" max="5000" step="10" value="4630" style="width:100%;max-width:420px" aria-label="number"><div id="dhO"></div>`,
          init: el => { const d = () => { const n = +el.querySelector("#dhS").value; el.querySelector("#dhO").innerHTML = n % 1000 ? hill(4000, 5000, n, x => fmt(x), 100) + `<p class="m-big">${fmt(n)} ≈ <b>${fmt(K.roundTo(n, 1000))}</b></p>` : `<p class="m-big">${fmt(n)} is a whole number already.</p>`; }; el.querySelector("#dhS").oninput = d; d(); } }],
      make: () => K.Q.closer(),
      demo: q => { const svg = (q.q.match(/<svg[\s\S]*?<\/svg>/) || [""])[0]; return svg + `<p>${q.why}</p>`; } },
    { id: "digit", e: "🎯", t: "The next digit decides",
      teach: [
        { say: "Look at the digit just after the place you round to. 5 or more: up. 4 or less: down.", html: () => `<p class="m-num">14.3<span style="background:#FFF6DA">7</span></p><p class="m-big">Nearest tenth: next digit 7 → up → <b>14.4</b></p>` },
        { say: "Rounding up can change more than one digit: 9.53 to the nearest whole number is 10. And 2.95 to one decimal place is 3.0.", html: () => `<p class="m-big">9.<span style="background:#FFF6DA">5</span>3 → <b>10</b></p><p class="m-big">2.9<span style="background:#FFF6DA">5</span> → <b>3.0</b></p>` }],
      make: () => pick([() => K.Q.round(), () => K.Q.rword()])(),
      demo: (q, ans) => { const n = K.parse((q.q.match(/<b>([\d.]+)(?: [a-z°]+)?<\/b>/i) || [])[1] || ""), v = q.q.includes("whole") ? 1000 : /one decimal|tenth/.test(q.q) ? 100 : 10; if (n == null) return `<p>${q.why}</p>`; const lo = n - n % v; return hill(lo, lo + v, n, x => K.fmtZ(x, K.RP[v].dp), v / 10) + `<p>${q.why}</p>` + H.numDemo(q, ans); } },
    { id: "branch", e: "🌳", t: "Branch diagrams",
      teach: [
        { say: "One number, three roundings. Do each branch on its own.", html: () => K.branchHTML(154396, ["154", "154.4", "154.40"].map((x, i) => `<b>${x}</b> when rounded to ${["nearest whole number", "1 decimal place", "2 decimal places"][i]}`)) }],
      make: () => K.Q.branch(), demo: q => `<p>${q.why}</p>` }];

  Object.assign(L.wpv || {}, { learn: wpv }); Object.assign(L.pow || {}, { learn: pow }); Object.assign(L.wcompare || {}, { learn: wcompare });
  Object.assign(L.wround || {}, { learn: wround }); Object.assign(L.dcompare || {}, { learn: dcompare }); Object.assign(L.dround || {}, { learn: dround });
})();
