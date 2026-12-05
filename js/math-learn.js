/* 🧑‍🏫 Learn mode: guided teaching, one idea at a time, like an online teacher.
   Each step: TEACH (slides with pictures, imagination and comparisons) → TRY (questions) →
   right = ✅, wrong = a picture that shows WHY, then try again → pass after N right in a row → next step.
   A step: { id, t, e, teach: [{ say, html, init(el) }], make: () => question, demo: (q, answer) => html }
   Questions use the same format as the practice makers in math.js (kind type / mc / build / multi). */
(function () {
  const K = window.MathKit, L = window.MathLessons, esc = K.esc, R = K.R, pick = K.pick, shuffle = K.shuffle, fmt = K.fmt, PK = K.PK;
  const DEC = [PK.tenths, PK.hundredths, PK.thousandths];

  // ---------------- pictures ----------------
  function tenthsBar(k, opt) { opt = opt || {}; const w = 30, W = 10 * w + 8, c = opt.c || "#8B5A2B";
    let s = `<svg class="m-svg" viewBox="0 0 ${W} 58" style="max-width:${opt.max || 360}px" role="img" aria-label="${k} tenths of a bar">`;
    for (let i = 0; i < 10; i++) s += `<rect x="${4 + i * w}" y="6" width="${w - 2}" height="44" rx="4" fill="${i < k ? c : "#F3E9DD"}" stroke="#6B4423" stroke-width="1.5"/>${i < k ? `<path d="M${8 + i * w} 14 h${w - 10}" stroke="#fff" stroke-opacity=".35" stroke-width="3"/>` : ""}`;
    return s + `</svg>`; }
  // up for large, down for small: columns whose height shows the size
  function sizeCols(rows, opt) { opt = opt || {}; const max = Math.max(...rows.map(r => r.v)), H = opt.h || 150, cw = 86, W = rows.length * cw + 10;
    let s = `<svg class="m-svg" viewBox="0 0 ${W} ${H + 64}" style="max-width:${rows.length * 100}px" role="img" aria-label="Sizes compared">`;
    rows.forEach((r, i) => { const h = Math.max(3, r.v / max * H), x = 14 + i * cw, big = r.v === max, small = r.v === Math.min(...rows.map(z => z.v)) && rows.length > 1;
      s += `<rect x="${x}" y="${H + 10 - h}" width="${cw - 28}" height="${h}" rx="6" fill="${r.c || (big ? "#2FA36B" : "#2F6FD6")}"/>`;
      s += `<text x="${x + (cw - 28) / 2}" y="${H + 30}" text-anchor="middle" font-size="15" font-weight="800" fill="#1B2333">${esc(r.label)}</text>`;
      if (r.note) s += `<text x="${x + (cw - 28) / 2}" y="${H + 48}" text-anchor="middle" font-size="11" font-weight="700" fill="#5A6478">${esc(r.note)}</text>`;
      if (rows.length > 1 && (big || small)) s += `<text x="${x + (cw - 28) / 2}" y="${H + 4 - h}" text-anchor="middle" font-size="18">${big ? "⬆️" : "⬇️"}</text>`; });
    return s + `</svg>`; }
  function placeChart(n, hl, opt) { opt = opt || {}; const D = K.digits(n), cols = [PK.ones, ...DEC];
    return `<table class="m-pv" style="font-size:1.5rem"><tr>${cols.map((p, i) => `${i === 1 ? "<th></th>" : ""}<th style="color:${p.c}">${p.name}</th>`).join("")}</tr><tr>${cols.map((p, i) => { const d = D.find(x => x.p === p).d; return `${i === 1 ? "<td>.</td>" : ""}<td style="color:${p.c};${hl === p.k ? "background:#FFF6DA;outline:3px solid " + p.c : ""}">${d}</td>`; }).join("")}</tr></table>`; }
  // the words in colours: whole number · and · number · PLACE WORD
  function wordsParts(n) { const p = K.parts(n), lp = K.lastPlace(n);
    return `<span style="font:800 1.25rem var(--f-body)">${p.whole ? `<span style="color:#2FA36B">${p.whole}</span> <span style="background:#FFF6DA;padding:0 6px;border-radius:6px">and</span> ` : ""}<span>${p.num}</span> <span style="color:${lp.c};text-decoration:underline 3px">${p.unit}</span></span>`; }
  function lastDigitHTML(n) { const s = fmt(n); return `<span class="m-num" style="display:inline">${[...s].map((ch, i) => i === s.length - 1 ? `<span style="color:${K.lastPlace(n).c};text-decoration:underline 4px;text-underline-offset:8px">${ch}</span>` : ch).join("")}</span>`; }
  function slots(n, mark) { const s = K.fmtZ(n, 3).replace(/0+$/, ""), [w, d = ""] = s.split(".");
    return `<p class="m-num" style="display:flex;gap:6px;align-items:end">${w}<span>.</span>${[...d].map((ch, i) => `<span class="m-slot" style="--c:${DEC[i].c};${ch === "0" && mark ? "background:#FFF6DA" : ""}"><b>${ch}</b><small>${DEC[i].name}</small></span>`).join("")}</p>`; }
  const twoNums = (a, b, la, lb) => `<div class="m-row" style="align-items:flex-start;gap:18px">${sizeCols([{ v: a, label: la || fmt(a), note: "right answer", c: "#2FA36B" }, { v: b, label: lb || fmt(b), note: "your answer", c: "#D64545" }])}<div style="flex:1;min-width:220px"><p style="margin:0 0 6px;font-weight:800">${a === b ? "Same size!" : b > a ? `⬆️ Your answer is <b>bigger</b> than the right answer.` : `⬇️ Your answer is <b>smaller</b> than the right answer.`}</p>${placeChart(a, null)}<div style="height:6px"></div>${b < 100000 ? placeChart(b, null) : ""}</div></div>`;
  // a default "why" picture for number answers: compare the two numbers
  function numDemo(q, ans) { const g = K.parse(ans); return g == null || typeof q.a !== "number" ? "" : twoNums(q.a, g); }

  // ---------------- small makers used by the steps ----------------
  const mcCmp = (a, b, skill, la, lb) => { const big = Math.random() < .6; return { skill, kind: "mc", q: `<p>Which is <b>${big ? "bigger" : "smaller"}</b>?</p>`, a: (big ? a > b : a < b) ? (la || fmt(a)) : (lb || fmt(b)), opts: [la || fmt(a), lb || fmt(b)], why: K.cmpWhy(Math.max(a, b), Math.min(a, b)), _cmp: [a, b, la, lb], demo: q => cmpDemo(q) }; };
  const cmpDemo = q => { const [a, b, la, lb] = q._cmp; return sizeCols([{ v: a, label: la || fmt(a) }, { v: b, label: lb || fmt(b) }]) + `<p class="m-fb ok">${q.why}</p>`; };

  // ======================= Lesson: Decimal place value =======================
  const dpv = [
    { id: "tenths", e: "🍫", t: "Tenths: one whole cut into 10",
      teach: [
        { say: "Imagine a chocolate bar. The whole bar is 1.", html: () => `${tenthsBar(10)}<p class="m-big">= 1 whole bar</p>` },
        { say: "Cut it into 10 equal pieces. Each piece is one tenth. We write one tenth as 0.1", html: () => `${tenthsBar(1)}<p class="m-big">1 piece = ${K.fracHTML(1, 10)} = <b>0.1</b> = one tenth</p>` },
        { say: "Move the slider and eat some chocolate! 3 pieces are 3 tenths: 0.3", html: () => `<input type="range" id="ltS" min="0" max="10" value="3" style="width:100%;max-width:360px" aria-label="pieces"><div id="ltO"></div>`,
          init: el => { const d = () => { const k = +el.querySelector("#ltS").value; el.querySelector("#ltO").innerHTML = `${tenthsBar(k)}<p class="m-big">${k} piece${k === 1 ? "" : "s"} = ${k === 10 ? "1 whole" : K.fracHTML(k, 10) + " = <b>" + (fmt(k * 100) || "0") + "</b>"}</p><p class="m-words">${k === 10 ? "ten tenths = one whole" : k ? K.words(k * 100) : "zero"}</p>`; }; el.querySelector("#ltS").oninput = d; d(); } },
        { say: "Which is bigger: 1 or 0.1? The whole bar is ten times bigger than one piece. Up arrow means bigger, down arrow means smaller.", html: () => sizeCols([{ v: 1000, label: "1", note: "whole bar" }, { v: 100, label: "0.1", note: "one piece" }]) + `<p class="m-big">1 = 10 × 0.1</p>` }],
      make: () => pick([
        () => { const k = R(1, 9); return { skill: "grid", kind: "type", q: `<p>How much of the chocolate bar is shaded? Write it as a decimal.</p>${tenthsBar(k)}`, a: k * 100, why: `${k} of 10 pieces = ${k} tenths = <b>0.${k}</b>.`, demo: (q, ans) => { const g = K.parse(ans); return `<p><b>Right answer:</b></p>${tenthsBar(k)}${g != null && g <= 1000 && g % 100 === 0 ? `<p><b>Your answer ${esc(ans)} would look like this:</b></p>${tenthsBar(g / 100, { c: "#D64545" })}` : ""}<p>Count the brown pieces: <b>${k}</b>. Each piece is 0.1, so ${k} pieces = 0.${k}.</p>`; } }; },
        () => { const k = R(1, 9); return { skill: "grid", kind: "mc", q: `<p>How many tenths make <b>0.${k}</b>?</p>`, a: String(k), opts: shuffle([...new Set([String(k), String(k * 10), String(10 - k), "1"])]).slice(0, 4).concat().filter((v, i, A) => A.indexOf(v) === i), why: `0.${k} = ${k} tenths: the digit right after the point counts the tenths.`, demo: () => tenthsBar(k) + `<p>0.<b>${k}</b>: the ${k} is in the tenths place → ${k} pieces of the bar.</p>` }; },
        () => { let a = R(1, 9), b; do b = R(1, 9); while (b === a); const q = mcCmp(a * 100, b * 100, "grid"); q.demo = () => tenthsBar(a) + tenthsBar(b, { c: "#2F6FD6" }) + `<p>More pieces = more chocolate. ${a > b ? `0.${a} > 0.${b}` : `0.${a} < 0.${b}`}</p>`; return q; },
        () => { const k = R(2, 9); return mcCmp(1000, k * 100, "grid"); }])() },

    { id: "hundredths", e: "🟩", t: "Hundredths: the grid and halalas",
      teach: [
        { say: "Now cut each tenth into 10 smaller pieces. The whole is 100 small squares. One square is one hundredth: 0.01", html: () => `${K.gridSVG(1)}<p class="m-big">1 square = ${K.fracHTML(1, 100)} = <b>0.01</b> = one hundredth</p>` },
        { say: "Money helps! One riyal is 100 halalas. So one halala is 0.01 riyal, and 25 halalas is 0.25 riyal.", html: () => `<p class="m-big">🪙 1 riyal = 100 halalas</p><p class="m-big">1 halala = <b>0.01</b> riyal · 25 halalas = <b>0.25</b> riyal · 50 halalas = <b>0.5</b> riyal</p>${K.gridSVG(25)}` },
        { say: "Add columns and squares. A column is 10 squares, that is one tenth.", html: () => `<div class="m-row"><button class="btn small" type="button" data-lg="10">＋ column (0.1)</button><button class="btn small" type="button" data-lg="1">＋ square (0.01)</button><button class="btn small" type="button" data-lg="0">Clear</button></div><div id="lgO"></div>`,
          init: el => { let k = 34; const d = () => { el.querySelector("#lgO").innerHTML = `<div class="m-row">${K.gridSVG(k)}<div><p class="m-big">${k === 100 ? "1" : fmt(k * 10) || "0"}</p><p class="m-words">${k ? (k === 100 ? "one whole" : K.words(k * 10)) : "zero"}</p><p class="m-hint">🪙 ${k} halala${k === 1 ? "" : "s"}</p></div></div>`; };
            el.querySelectorAll("[data-lg]").forEach(b => b.onclick = () => { const v = +b.dataset.lg; k = v ? Math.min(100, k + v) : 0; d(); }); d(); } },
        { say: "Compare 0.3 and 0.03. 0.3 is three columns. 0.03 is only three squares. 0.3 is ten times bigger!", html: () => `<div class="m-row">${K.gridSVG(30)}${K.gridSVG(3, { color: "#2F6FD6" })}</div>${sizeCols([{ v: 300, label: "0.3", note: "3 columns" }, { v: 30, label: "0.03", note: "3 squares" }])}` }],
      make: () => pick([
        () => { const q = K.Q.grid(); q.demo = (qq, ans) => { const g = K.parse(ans), k = qq.a / 10; return `<p><b>Right answer:</b> ${k} squares</p>${K.gridSVG(k)}${g != null && g <= 1000 && g % 10 === 0 ? `<p><b>Your answer ${esc(ans)} would be ${g / 10} squares:</b></p>${K.gridSVG(g / 10, { color: "#D64545" })}` : ""}<p>Count full columns first (each 0.1), then single squares (each 0.01).</p>`; }; return q; },
        () => { const k = R(2, 99); return { skill: "grid", kind: "type", q: `<p>🪙 <b>${k} halalas</b> is how many riyals? Write it as a decimal.</p>`, a: k * 10, why: `100 halalas = 1 riyal, so ${k} halalas = ${k} hundredths = <b>${fmt(k * 10)}</b> riyal.`, demo: (q, ans) => K.gridSVG(k) + `<p>${k} squares of 100 = <b>${fmt(k * 10)}</b>. Hundredths need 2 digits after the point${k < 10 ? ", so put a 0 in the tenths place: 0.0" + k : ""}.</p>` + numDemo(q, ans) }; },
        () => { const d = R(1, 9), q = mcCmp(d * 100, d * 10, "grid"); q.demo = () => `<div class="m-row">${K.gridSVG(d * 10)}${K.gridSVG(d, { color: "#2F6FD6" })}</div><p>0.${d} = ${d} columns, 0.0${d} = ${d} squares. Columns are 10 times bigger.</p>`; return q; },
        () => { const q = K.Q.gridFrac(); q.demo = (qq) => `${K.gridSVG(K.parse(qq.a) / 10)}<p>Squares out of 100 → hundredths → 2 digits after the point.</p>`; return q; }])() },

    { id: "thousandths", e: "🔬", t: "Thousandths: zoom into one square",
      teach: [
        { say: "Take one tiny square, one hundredth, and zoom in. Cut it into 10 thin slices. One slice is one thousandth: 0.001", html: () => `<svg class="m-svg" viewBox="0 0 420 140" style="max-width:460px"><rect x="10" y="40" width="40" height="40" fill="#2FA36B" stroke="#3B4A63"/><text x="30" y="100" text-anchor="middle" font-size="12" font-weight="800">0.01</text><path d="M60 60 H150" stroke="#3B4A63" stroke-width="2" stroke-dasharray="5 4"/><text x="105" y="50" text-anchor="middle" font-size="18">🔍</text>${Array.from({ length: 10 }, (_, i) => `<rect x="${160 + i * 24}" y="10" width="22" height="110" fill="${i ? "#E9F7EF" : "#8E3B8E"}" stroke="#3B4A63"/>`).join("")}<text x="171" y="136" text-anchor="middle" font-size="12" font-weight="800" fill="#8E3B8E">0.001</text></svg>` },
        { say: "Watch the 5 walk to the right. Every step after the point makes it ten times smaller: 0.5, then 0.05, then 0.005.", html: () => sizeCols([{ v: 5000, label: "5", note: "ones" }, { v: 500, label: "0.5", note: "tenths" }, { v: 50, label: "0.05", note: "hundredths" }, { v: 5, label: "0.005", note: "thousandths" }]) + `<p class="m-big">5 → 0.5 → 0.05 → 0.005 &nbsp; (÷10 each step ⬇️)</p>` },
        { say: "Count the places after the point: first tenths, second hundredths, third thousandths.", html: () => `${K.arrowsHTML(8247, true)}<p class="m-hint">1st place after the point = tenths · 2nd = hundredths · 3rd = thousandths</p>` }],
      make: () => pick([() => K.Q.place(), () => K.Q.digit(), () => { const d = R(1, 9), vs = shuffle([d * 100, d * 10, d]).slice(0, 2); const q = mcCmp(vs[0], vs[1], "digit"); q.demo = cmpDemo; return q; }])(),
      demo: (q, ans) => { const g = K.parse(ans), right = K.parse(q.a); return right != null && g != null ? sizeCols([{ v: right, label: q.a, note: "right answer", c: "#2FA36B" }, { v: g, label: ans, note: "your answer", c: "#D64545" }]) : `<p class="m-hint">1st place after the point = tenths · 2nd = hundredths · 3rd = thousandths.</p>`; } },

    { id: "move", e: "↔️", t: "Moving places: left ×10, right ÷10",
      teach: [
        { say: "Move the digit left and right. Moving left makes it ten times bigger. Moving right makes it ten times smaller.", html: () => `<div class="m-row"><button class="btn small" type="button" data-mv="-1">⬅️ left</button><button class="btn small" type="button" data-mv="1">right ➡️</button></div><div id="mvO"></div>`,
          init: el => { let pos = 1, prev = null; const cols = [PK.ones, ...DEC], d = () => { const v = 7 * cols[pos].v, pv = prev == null ? null : 7 * cols[prev].v;
              el.querySelector("#mvO").innerHTML = `<table class="m-pv"><tr>${cols.map((p, i) => `${i === 1 ? "<th></th>" : ""}<th style="color:${p.c}">${p.name}</th>`).join("")}</tr><tr>${cols.map((p, i) => `${i === 1 ? "<td>.</td>" : ""}<td style="color:${p.c};${i === pos ? "background:#FFF6DA" : ""}">${i === pos ? 7 : i < pos ? "0" : ""}</td>`).join("")}</tr></table>
                <p class="m-big">The 7 is worth <b>${fmt(v)}</b> ${pv == null ? "" : v > pv ? "⬆️ ×10 bigger" : "⬇️ ÷10 smaller"}</p>${sizeCols(cols.map(p => ({ v: 7 * p.v, label: fmt(7 * p.v), c: p === cols[pos] ? "#E0B84A" : "#C9D3E3" })), { h: 120 })}`; };
            el.querySelectorAll("[data-mv]").forEach(b => b.onclick = () => { const n = pos + +b.dataset.mv; if (n < 0 || n > 3) return; prev = pos; pos = n; d(); }); d(); } },
        { say: "So the same digit can be worth very different amounts. It all depends on its place.", html: () => `<p class="m-big">0.6 &nbsp; ⬆️ bigger</p><p class="m-big">0.06 &nbsp; (10 times smaller)</p><p class="m-big">0.006 &nbsp; ⬇️ smallest</p>` }],
      make: () => pick([
        () => { const d = R(2, 9), i = R(1, 3), dir = i === 3 ? -1 : i === 1 ? 1 : pick([-1, 1]), from = DEC[i - 1], to = [PK.ones, ...DEC][i + dir], a = fmt(d * to.v);
          return { skill: "digit", kind: "mc", q: `<p>The ${d} in <b>${fmt(d * from.v)}</b> moves one place to the <b>${dir < 0 ? "left" : "right"}</b>. What is it worth now?</p>`, a, opts: shuffle([...new Set([a, fmt(d * from.v), fmt(d * (dir < 0 ? from.v * 100 : Math.max(1, from.v / 100)) || d * from.v * 10)])]), why: `Left = ×10, right = ÷10. ${fmt(d * from.v)} ${dir < 0 ? "×" : "÷"} 10 = <b>${a}</b>.`,
            demo: () => sizeCols([{ v: d * from.v, label: fmt(d * from.v), note: "before" }, { v: d * to.v, label: a, note: "after" }]) + `<p>Moving <b>${dir < 0 ? "left makes it bigger ⬆️ (×10)" : "right makes it smaller ⬇️ (÷10)"}</b>.</p>` }; },
        () => { const d = R(1, 9), [x, y] = shuffle([[d * 100, `0.${d}`], [d * 10, `0.0${d}`], [d, `0.00${d}`]]).slice(0, 2), q = mcCmp(x[0], y[0], "digit", x[1], y[1]); q.q = `<p>Which ${d} is worth <b>${q.q.includes("bigger") ? "more" : "less"}</b>?</p>`; q.demo = cmpDemo; return q; },
        () => K.Q.digit()])(),
      demo: numDemo },

    { id: "disks", e: "🔵", t: "Disks: count each colour",
      teach: [
        { say: "Place value disks are like coins. Green is 1, blue is 0.1, red is 0.01, purple is 0.001. Count each colour, then write the digits in order.", html: () => `${K.disksSVG(3420)}<p class="m-big">3 ones + 4 tenths + 2 hundredths = <b>3.42</b></p>` },
        { say: "Ten disks of one colour make one disk of the next colour, just like 10 halalas make one 10-halala coin.", html: () => `<p class="m-big">🔴×10 = 🔵 &nbsp; (10 × 0.01 = 0.1)</p><p class="m-big">🔵×10 = 🟢 &nbsp; (10 × 0.1 = 1)</p>` }],
      make: () => pick([() => K.Q.disks(), () => K.Q.count()])(),
      demo: (q, ans) => typeof q.a === "number" && !q.show ? `${K.disksSVG(q.a)}<p>${K.expanded(q.a).join(" + ")} = <b>${fmt(q.a)}</b></p>` + numDemo(q, ans) : `<p>${q.why}</p>` },

    { id: "expand", e: "↘️", t: "Put it together: expanded form",
      teach: [
        { say: "Every digit tells what it is worth. Add the values and you get the number back.", html: () => `${K.arrowsHTML(6305, true)}<p class="m-big">6.305 = 6 + 0.3 + 0.005</p><p class="m-hint">The 0 is worth nothing, so we skip it.</p>` }],
      make: () => K.Q.expand(),
      demo: q => `${K.arrowsHTML(q.a.reduce((x, y) => x + y, 0), true)}<p>Each box is the digit in its place: <b>${q.a.map(fmt).join(" + ")}</b></p>` }];

  // ======================= Lesson: Decimals in words & fractions =======================
  const dwords = [
    { id: "lastword", e: "🏷️", t: "The place word comes from the LAST digit",
      teach: [
        { say: "Look at the last digit after the point. Its place gives the last word. 0.5 is five tenths. 0.05 is five hundredths. 0.005 is five thousandths.", html: () => [500, 50, 5].map(n => `<p style="display:flex;gap:14px;align-items:center;margin:4px 0">${lastDigitHTML(n)} → ${wordsParts(n)}</p>`).join("") + sizeCols([{ v: 500, label: "0.5" }, { v: 50, label: "0.05" }, { v: 5, label: "0.005" }], { h: 110 }) },
        { say: "0.47: the last digit, 7, is in the hundredths place. So we read the number 47 and finish with hundredths: forty-seven hundredths.", html: () => `${K.arrowsHTML(470, true)}<p>${lastDigitHTML(470)} → ${wordsParts(470)}</p>` },
        { say: "Type any number and see how it is read.", html: () => `<input class="m-in" id="lwI" value="0.306" inputmode="decimal" aria-label="a number"><div id="lwO"></div>`,
          init: el => { const d = () => { const n = K.parse(el.querySelector("#lwI").value); el.querySelector("#lwO").innerHTML = n && n % 1000 && n < 100000 ? `<p>${lastDigitHTML(n)}</p><p>${wordsParts(n)} <button class="m-say" type="button" data-say="${esc(K.words(n))}">🔊</button></p>` : `<p class="m-hint">Type a number with a decimal point, like 0.306</p>`; }; el.querySelector("#lwI").oninput = d; d(); } }],
      make: () => pick([
        () => { const n = K.rndW(), lp = K.lastPlace(n); return { skill: "words", kind: "mc", q: `<p>What is the <b>last word</b> when we read <b class="m-big" style="display:inline">${fmt(n)}</b>?</p>`, a: K.parts(n).unit.replace(/s$/, "") + "s", opts: ["tenths", "hundredths", "thousandths"], why: `The last digit is in the <b>${lp.name}</b> place.`, _n: n }; },
        () => { const q = K.Q.wordsMC(); return q; }])(),
      demo: q => { const n = q._n || K.parse((q.q.match(/m-num">([\d.]+)/) || [])[1] || ""); return n ? `<p>${lastDigitHTML(n)}</p><p>${wordsParts(n)}</p><p>The underlined last digit decides the last word.</p>` : ""; } },

    { id: "and", e: "🔗", t: "“and” means the decimal point",
      teach: [
        { say: "4.8 is four AND eight tenths. We say and only where the decimal point is.", html: () => `${K.arrowsHTML(4800, true)}<p>${wordsParts(4800)}</p>` },
        { say: "Careful! Four and eight is not finished. Eight what? Eight apples? Eight hundredths? Always say the place word at the end.", html: () => `<p class="m-fb no">❌ “four and eight” → eight what? 🤔</p><div class="m-row">${tenthsBar(10, { max: 150 })}${tenthsBar(10, { max: 150 })}${tenthsBar(10, { max: 150 })}${tenthsBar(10, { max: 150 })}${tenthsBar(8, { max: 150 })}</div><p class="m-fb ok">✅ “four and eight <b>tenths</b>”: 4 whole bars and 8 pieces</p>` },
        { say: "Whole numbers never use and in the middle. 245 is two hundred forty-five.", html: () => `<p class="m-big">245 = two hundred forty-five</p><p class="m-big">2.45 = two <b>and</b> forty-five hundredths</p>${sizeCols([{ v: 245000, label: "245" }, { v: 2450, label: "2.45" }], { h: 110 })}` }],
      make: () => pick([() => K.Q.wordsBuild(), () => { let q; do q = K.Q.wordsMC(); while (!/and/.test(q.a)); return q; }])(),
      demo: (q, ans) => { const n = K.parse((q.q.match(/>([\d.]+)</) || [])[1] || ""); return `${n ? `<p>${wordsParts(n)}</p>` : ""}${ans && !/(tenth|hundredth|thousandth)/.test(ans) ? `<p class="m-fb no">Your answer has no place word: “${esc(ans)}”… ${esc(ans.split(" ").pop())} what?</p>` : ""}<p>Whole number → <b>and</b> → the number after the point → its <b>place word</b>.</p>`; } },

    { id: "towords", e: "✍️", t: "Words → number: zeros keep empty places",
      teach: [
        { say: "Seven and three hundredths. The 3 must sit in the hundredths place, the second place after the point. The tenths place is empty, so we put a zero there.", html: () => `<p class="m-big">seven and three hundredths</p>${slots(7030, true)}<p class="m-big">= <b>7.03</b></p>` },
        { say: "Compare: 7.3, 7.03 and 7.003 look alike, but they are very different!", html: () => sizeCols([{ v: 7300, label: "7.3", note: "3 tenths" }, { v: 7030, label: "7.03", note: "3 hundredths" }, { v: 7003, label: "7.003", note: "3 thousandths" }], { h: 120 }) + `<p class="m-hint">The bars look close because 7 is the same; the 3 makes the difference: 0.3 is 100 times 0.003.</p>` }],
      make: () => pick([
        () => K.Q.readType(),
        () => { const w = R(1, 9), d = R(1, 9), v = pick([10, 1]), a = w * 1000 + d * v, wordsT = K.words(a);
          return { skill: "words", kind: "mc", q: `<p>Which number is <b>${wordsT}</b>?</p>`, a: fmt(a), opts: shuffle([fmt(w * 1000 + d * 100), fmt(w * 1000 + d * 10), fmt(w * 1000 + d), String(w * 10 + d)]), why: `The ${d} goes in the <b>${v === 10 ? "hundredths" : "thousandths"}</b> place, so empty places get zeros: <b>${fmt(a)}</b>.`, _n: a }; }])(),
      demo: (q, ans) => { const n = typeof q.a === "number" ? q.a : q._n; return n ? `<p><b>Right answer:</b></p>${slots(n, true)}<p class="m-hint">Yellow boxes are the zeros that keep the empty places.</p>${numDemo({ a: n }, ans)}` : ""; } },

    { id: "fractions", e: "🍕", t: "Fractions → decimals: count the zeros",
      teach: [
        { say: "Count the zeros in the bottom number. 100 has two zeros, so 43 over 100 has two digits after the point: 0.43. 1000 has three zeros, so 43 over 1000 is 0.043.", html: () => `<p class="m-big">${K.fracHTML(43, 100)} = 0.43 &nbsp; (2 zeros → 2 digits)</p><p class="m-big">${K.fracHTML(43, 1000)} = 0.043 &nbsp; (3 zeros → 3 digits)</p>${sizeCols([{ v: 430, label: "43/100" }, { v: 43, label: "43/1000" }], { h: 110 })}` },
        { say: "A mixed number keeps its whole number before the point. 5 and 353 thousandths is 5.353", html: () => `<p class="m-big">${K.fracHTML(353, 1000, 5)} = <b>5.353</b></p>` }],
      make: () => pick([() => K.Q.fracToDec(), () => K.Q.decToFrac(), () => { const k = R(11, 99); const q = mcCmp(k * 10, k, "frac", `${k}/100`, `${k}/1000`); q.demo = cmpDemo; return q; }])(),
      demo: (q, ans) => { const n = typeof q.a === "number" ? q.a : null; return n != null ? `${slots(n, true)}<p>Count the zeros in the bottom number: that is how many digits come after the point.</p>${numDemo(q, ans)}` : `<p>${q.why}</p>`; } },

    { id: "bignames", e: "🔁", t: "Big names: 10 tenths make 1",
      teach: [
        { say: "10 tenths make one whole. So 20 tenths make 2, and 200 tenths make 20!", html: () => `<div class="m-row">${tenthsBar(10, { max: 160 })}${tenthsBar(10, { max: 160 })}</div><p class="m-big">20 tenths = 2 wholes</p><p class="m-big">200 tenths = 200 ÷ 10 = <b>20</b></p>` },
        { say: "100 hundredths make one whole. So 350 hundredths is 3.5", html: () => `<div class="m-row">${K.gridSVG(100)}${K.gridSVG(100)}${K.gridSVG(100)}${K.gridSVG(50)}</div><p class="m-big">350 hundredths = 350 ÷ 100 = <b>3.5</b></p>` }],
      make: () => { const v = pick([100, 10]), k = v === 100 ? R(11, 250) : R(101, 450), a = k * v;
        return { skill: "words", kind: "type", q: `<p>Write as a decimal:</p><p class="m-big">${K.words(k * 1000)} ${v === 100 ? "tenths" : "hundredths"}</p>`, a, why: `${k} ${v === 100 ? "tenths ÷ 10" : "hundredths ÷ 100"} = <b>${fmt(a)}</b>.`,
          demo: (q, ans) => `<p>Group them: every ${v === 100 ? "10 tenths" : "100 hundredths"} make 1 whole.</p><p class="m-big">${k} ÷ ${v === 100 ? 10 : 100} = <b>${fmt(a)}</b></p>${numDemo(q, ans)}` }; } }];

  // when a question has no picture of its own: compare the chosen number with the right one, or show the explanation
  K.learnFallback = (q, ans) => { const pa = q.parse || K.parse, f = q.fmt || fmt, r = typeof q.a === "number" ? q.a : pa(q.a), g = pa(ans);
    if (r != null && g != null && r !== g) return sizeCols([{ v: r, label: f(r), note: "right answer", c: "#2FA36B" }, { v: g, label: f(g), note: "your answer", c: "#D64545" }]) + `<p>${g > r ? "⬆️ Your answer is bigger." : "⬇️ Your answer is smaller."} ${q.why}</p>`;
    return `<p>${q.why}</p>`; };
  K.LH = { sizeCols, placeChart, tenthsBar, slots, twoNums, numDemo };
  if (L.dpv) L.dpv.learn = dpv;
  if (L.dwords) L.dwords.learn = dwords;
})();
