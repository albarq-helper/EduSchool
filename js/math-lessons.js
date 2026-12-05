/* 🔢 Math lessons: what is special to each lesson (Show me, Examples, games, skills, practice mix, test).
   The page (math.html) gives every lesson the same six tabs and calls these with a ctx:
   { $, K, esc, ask(host, q, done), quiz(name, opts), gameEnd(name, score, again), every(fn, ms), play() }. */
(function () {
  const K = window.MathKit, esc = K.esc;
  const box = (title, hint, body, first) => `<div class="m-box"${first ? "" : ' style="margin-top:12px"'}><h2>${title}</h2>${hint ? `<p class="m-hint">${hint}</p>` : ""}${body}</div>`;
  const sayBtn = t => `<button class="m-say" type="button" data-say="${esc(t)}" aria-label="Say it">🔊</button>`;
  function paintGrid(el, cells, onChange) { // tap or drag on a 10×10 grid
    let paint = null; const at = e => { const t = document.elementFromPoint(e.clientX, e.clientY); return t && t.dataset && t.dataset.cell != null ? +t.dataset.cell : null; };
    const draw = () => { el.innerHTML = K.gridSVG(0, { cells }); onChange && onChange(); };
    el.addEventListener("pointerdown", e => { const c = at(e); if (c == null) return; paint = !cells.has(c); paint ? cells.add(c) : cells.delete(c); draw(); e.preventDefault(); });
    el.addEventListener("pointermove", e => { if (paint == null) return; const c = at(e); if (c == null) return; paint ? cells.add(c) : cells.delete(c); draw(); });
    addEventListener("pointerup", () => { paint = null; }); draw(); return draw;
  }
  const L = {};

  // ======================= Unit 2 · Lesson 1 · Decimal place value =======================
  L.dpv = {
    skills: K.SKILLS,
    mix: ["disks", "grid", "expand", "digit", "place", "count", "gridFrac"],
    test: ["disks", "grid", "expand", "digit", "place", "count", "gridFrac", "digit", "disks", "expand"],
    testInfo: "disks, grids, digit arrows, the value of a digit and naming the place",
    show({ $ }) {
      const cnt = { tens: 0, ones: 3, tenths: 4, hundredths: 2, thousandths: 0 }, cells = new Set([...Array(34).keys()]);
      $("tab").innerHTML = box("🔵 Place value disks", "Tap ＋ and − to add or take away disks. Ten disks join into one disk of the next place, like real money.", `<div class="m-mat" id="mat"></div><p class="m-big">= <span id="matN"></span></p><p class="m-words"><span id="matW"></span><button class="m-say" type="button" id="matS">🔊</button></p><p class="m-hint" id="matE"></p><p class="m-fb ok" id="matMsg" hidden></p>`, 1)
        + box("🟩 10×10 grid", "Tap or drag on the squares. The whole grid is 1. One column is one tenth (0.1). One small square is one hundredth (0.01).", `<div class="m-row"><div id="grid" style="flex:0 0 300px"></div><div style="display:grid;gap:8px"><p class="m-big" id="gN"></p><p class="m-words"><span id="gW"></span><button class="m-say" type="button" id="gS">🔊</button></p><p class="m-hint" id="gF"></p>
          <div class="m-row"><button class="btn small" type="button" data-g="col">＋ one column (0.1)</button><button class="btn small" type="button" data-g="sq">＋ one square (0.01)</button><button class="btn small" type="button" data-g="clear">Clear</button></div></div></div>`)
        + box("↘️ Digit-value arrows", "Type any decimal number. Each digit shows what it is worth, and they add up to the number.", `<div class="m-row"><input class="m-in" id="aIn" value="8.247" inputmode="decimal" aria-label="A decimal number"><button class="btn small" type="button" id="aRnd">🎲 Another</button></div><div id="aOut"></div>`);
      const drawMat = msg => { $("mat").innerHTML = ["ones", "tenths", "hundredths", "thousandths"].map(k => { const p = K.PK[k]; return `<div class="m-col" style="--c:${p.c}"><h4>${p.name}</h4><span class="cnt">${cnt[k]}</span><div class="bt"><button type="button" data-m="${k}|-1" aria-label="take away">−</button><button type="button" data-m="${k}|1" aria-label="add">＋</button></div><div class="dk">${Array.from({ length: cnt[k] }, () => `<span class="m-disk" style="--c:${p.c}">${p.lab}</span>`).join("")}</div></div>`; }).join("");
        const n = cnt.tens * 10000 + cnt.ones * 1000 + cnt.tenths * 100 + cnt.hundredths * 10 + cnt.thousandths; $("matN").textContent = K.fmt(n); $("matW").textContent = K.words(n); $("matS").dataset.say = K.words(n);
        $("matE").textContent = n ? `${K.fmt(n)} = ${K.expanded(n).join(" + ")}` : ""; $("matMsg").hidden = !msg; if (msg) $("matMsg").textContent = msg; };
      $("mat").onclick = e => { const b = e.target.closest("[data-m]"); if (!b) return; const [k, d] = b.dataset.m.split("|"), ks = ["tens", "ones", "tenths", "hundredths", "thousandths"], i = ks.indexOf(k); let msg = "";
        cnt[k] += +d; if (cnt[k] > 9 && i > 0) { cnt[k] -= 10; cnt[ks[i - 1]]++; msg = `🔁 10 disks of ${K.PK[k].lab} = 1 disk of ${K.PK[ks[i - 1]].lab}. They joined!`; }
        if (cnt[k] < 0) { if (i > 0 && cnt[ks[i - 1]] > 0) { cnt[ks[i - 1]]--; cnt[k] += 10; msg = `🔁 1 disk of ${K.PK[ks[i - 1]].lab} was broken into 10 disks of ${K.PK[k].lab}.`; } else cnt[k] = 0; }
        if (cnt.ones > 9) cnt.ones = 9; drawMat(msg); };
      drawMat();
      const drawGrid = paintGrid($("grid"), cells, () => { const k = cells.size; $("gN").textContent = k === 100 ? "1" : K.fmt(k * 10); $("gW").textContent = k === 100 ? "one whole" : k ? K.words(k * 10) : "zero"; $("gS").dataset.say = $("gW").textContent; $("gF").textContent = `${k} out of 100 squares = ${k}/100${k % 10 === 0 && k ? ` = ${k / 10}/10` : ""}`; });
      $("tab").querySelectorAll("[data-g]").forEach(b => b.onclick = () => { const g = b.dataset.g; if (g === "clear") cells.clear(); else { const add = g === "col" ? 10 : 1; let n = 0; for (let i = 0; i < 100 && n < add; i++) if (!cells.has(i)) { cells.add(i); n++; } } drawGrid(); });
      const drawA = () => { const n = K.parse($("aIn").value); if (n == null || n >= 100000) { $("aOut").innerHTML = `<p class="m-hint">Type a number like 8.247 or 64.219 (up to 3 digits after the point).</p>`; return; }
        $("aOut").innerHTML = `${K.arrowsHTML(n, true)}<p class="m-big">${K.fmt(n)} = ${K.expanded(n).join(" + ")}</p><p class="m-words">${esc(K.words(n))}${sayBtn(K.words(n))}</p>`; };
      $("aIn").oninput = drawA; $("aRnd").onclick = () => { $("aIn").value = K.fmt(K.rnd({ min: 3, tens: Math.random() < .4 })); drawA(); }; drawA();
    },
    examples: [
      { t: "Reading disks", pic: () => K.disksSVG(3420), steps: ["Count each colour. 3 green disks = 3 ones.", "4 blue disks = 4 tenths = 0.4", "2 red disks = 2 hundredths = 0.02", "Add them: 3 + 0.4 + 0.02 = <b>3.42</b> (three and forty-two hundredths)"] },
      { t: "Reading a 10×10 grid", pic: () => K.gridSVG(34), steps: ["The whole grid is 1, so each small square is 1/100 = 0.01.", "3 full columns are shaded: 3 tenths = 0.3", "4 more squares: 4 hundredths = 0.04", "34 squares out of 100 = 34/100 = <b>0.34</b>"] },
      { t: "Digit-value arrows", pic: () => K.arrowsHTML(8247, true), steps: ["8 is in the ones place → 8", "2 is in the tenths place → 0.2", "4 is in the hundredths place → 0.04", "7 is in the thousandths place → 0.007", "8.247 = <b>8 + 0.2 + 0.04 + 0.007</b>"] },
      { t: "The value of one digit", pic: () => `<p class="m-num">${K.numberHL(23089, 4)}</p>`, steps: ["Find the decimal point. Count the places after it: tenths, hundredths, thousandths.", "The 9 is the 3rd digit after the point → thousandths.", "So the 9 is worth 9 thousandths = <b>0.009</b>", "⚠️ Careful: 0.009 is much smaller than 0.9!"] }],
    games: [
      { id: "bank", e: "🏦", t: "Place Value Bank", sub: "Pay the exact amount with disks. 90 seconds!", run(c) { const { $ } = c; let score = 0, left = 90, target, tray = [];
        const total = () => tray.reduce((a, k) => a + K.PK[k].v, 0);
        const draw = () => { $("tab").innerHTML = `<div class="m-box"><div class="m-row" style="justify-content:space-between"><h2>🏦 Pay exactly <span style="color:#2F6FD6">${K.fmt(target)}</span></h2><div class="m-score"><span>⭐ ${score}</span><span class="m-timer">⏱️ ${left}s</span></div></div>
          <p class="m-hint">Tap a disk to put it in the tray. Tap a disk in the tray to take it back.</p><div class="m-bank">${["ones", "tenths", "hundredths", "thousandths"].map(k => `<button type="button" data-add="${k}"><span class="m-disk" style="--c:${K.PK[k].c};width:52px;height:52px;font-size:.8rem">${K.PK[k].lab}</span></button>`).join("")}</div>
          <div class="m-tray" id="tray">${tray.map((k, i) => `<button type="button" class="m-disk" style="--c:${K.PK[k].c}" data-rm="${i}">${K.PK[k].lab}</button>`).join("") || '<span class="m-hint">Your tray is empty.</span>'}</div><p class="m-big">In the tray: ${K.fmt(total())}</p></div>`;
          $("tab").querySelector(".m-bank").onclick = e => { const b = e.target.closest("[data-add]"); if (!b) return; tray.push(b.dataset.add); tray.sort((a, x) => K.PK[x].v - K.PK[a].v); if (total() === target) { score++; App.status(`✅ ${K.fmt(target)} paid! +1`, true); newT(); } else draw(); };
          $("tray").onclick = e => { const b = e.target.closest("[data-rm]"); if (!b) return; tray.splice(+b.dataset.rm, 1); draw(); }; };
        const newT = () => { target = K.rnd({ min: 2, dp: K.pick([2, 3]) }); tray = []; draw(); };
        newT(); c.every(() => { left--; const t = $("tab").querySelector(".m-timer"); if (t) t.textContent = `⏱️ ${left}s`; if (left <= 0) c.gameEnd("Place Value Bank", score, () => this.run(c)); }, 1000); } },
      { id: "detective", e: "🕵️", t: "Digit Detective", sub: "Read the clues and find the mystery number.", run(c) {
        c.quiz("Digit Detective", { e: "🕵️", rounds: 6, make: () => { const n = K.rnd({ min: 3, tens: Math.random() < .4 }), cl = K.shuffle(K.written(n).map(x => `${x.d} in the <b>${x.p.name}</b> place`));
          return { skill: "place", kind: "type", q: `<div class="m-step">${cl.map(t => `<p style="margin:0">🔎 ${t}</p>`).join("")}</div><p>What is the mystery number?</p>`, a: n, why: `${K.expanded(n).join(" + ")} = <b>${K.fmt(n)}</b>` }; } }); } },
      { id: "painter", e: "🎨", t: "Grid Painter", sub: "Paint the grid to show the number.", run(c) { const { $ } = c; let round = 0, score = 0;
        const next = () => { if (round >= 5) return c.gameEnd("Grid Painter", score, () => this.run(c)); round++; const k = K.R(5, 95), cells = new Set();
          $("tab").innerHTML = `<div class="m-box"><div class="m-row" style="justify-content:space-between"><h2>🎨 Paint <span style="color:#2FA36B">${K.fmt(k * 10)}</span> (${round} of 5)</h2><div class="m-score"><span>⭐ ${score}</span></div></div><p class="m-hint">Tap or drag on the squares. Column = 0.1 · square = 0.01</p><div id="pg" style="max-width:300px"></div><p class="m-big" id="pn">0</p><div class="m-row"><button class="btn primary" type="button" id="pOk">Check</button></div><div id="pFb"></div></div>`;
          paintGrid($("pg"), cells, () => { $("pn").textContent = K.fmt(cells.size * 10) || "0"; });
          $("pOk").onclick = () => { const good = cells.size === k; if (good) score++; $("pOk").textContent = "Next ▸"; $("pFb").innerHTML = `<p class="m-fb ${good ? "ok" : "no"}">${good ? "✅ Perfect!" : `❌ You painted ${cells.size} squares (${K.fmt(cells.size * 10) || 0}). ${K.fmt(k * 10)} needs ${k} squares: ${Math.floor(k / 10)} column${Math.floor(k / 10) === 1 ? "" : "s"} and ${k % 10} square${k % 10 === 1 ? "" : "s"}.`}</p>`; $("pOk").onclick = next; }; };
        next(); } }]
  };

  // ======================= Unit 2 · Lesson 2 · Decimals in words & fractions =======================
  L.dwords = {
    skills: { words: "🔤 Decimals in words", frac: "🍕 Fractions ↔ decimals", unitf: "🧱 Places & expanded fractions" },
    mix: ["wordsMC", "wordsBuild", "readType", "readType", "fracToDec", "decToFrac", "unitType", "fracExp"],
    test: ["wordsMC", "wordsBuild", "readType", "readType", "fracToDec", "fracToDec", "decToFrac", "unitType", "fracExp", "wordsMC"],
    testInfo: "decimals in words, words to decimals, fractions and mixed numbers to decimals, and places",
    show({ $ }) {
      $("tab").innerHTML = box("📖 Number reader", "Type a decimal. See it in words, as a fraction and in parts. The word after the number (tenths, hundredths, thousandths) comes from the <b>last</b> digit.", `<div class="m-row"><input class="m-in" id="rIn" value="4.8" inputmode="decimal" aria-label="A decimal number"><button class="btn small" type="button" id="rRnd">🎲 Another</button></div><div id="rOut"></div>`, 1)
        + box("🔁 Same amount, different names", "One amount can be said in tenths, hundredths or thousandths. That is why “two hundred tenths” is 20.", `<div id="nOut"></div>`)
        + box("🍕 Fraction → decimal machine", "Pick the bottom number, then type the top number. Count the zeros in the bottom number: that is how many digits come after the point.", `<div class="m-row"><span class="m-hint" style="margin:0">Bottom:</span>${[10, 100, 1000].map(d => `<button class="btn small" type="button" data-den="${d}">${d}</button>`).join("")}<span class="m-hint" style="margin:0">Top:</span><input class="m-in sm" id="fNum" value="43" inputmode="numeric" aria-label="top number"></div><div id="fOut"></div>`);
      const draw = () => { const n = K.parse($("rIn").value); if (n == null || n >= 100000 || !n) { $("rOut").innerHTML = `<p class="m-hint">Type a number like 4.8, 0.06 or 24.496.</p>`; $("nOut").innerHTML = ""; return; }
        const p = K.parts(n), lp = K.lastPlace(n), f = n % 1000;
        const wordsHTML = f ? `${p.whole ? `<span style="color:#2FA36B">${p.whole}</span> <b style="background:#FFF6DA;padding:0 6px;border-radius:6px">and</b> ` : ""}<span>${p.num}</span> <b style="color:${lp.c}">${p.unit}</b>` : `<span style="color:#2FA36B">${K.words(n)}</span>`;
        const fr = K.asFrac(n);
        $("rOut").innerHTML = `${K.arrowsHTML(n, true)}<p class="m-words" style="font-size:1.25rem">${wordsHTML} ${sayBtn(K.words(n))}</p>
          ${f ? `<p class="m-big">${K.fmt(n)} = ${K.fracHTML(fr.num, fr.den, fr.whole)} = ${[Math.floor(n / 1000) || "", ...K.digits(n).filter(x => x.d && x.p.v < 1000).map(x => K.fracHTML(x.d, 1000 / x.p.v))].filter(Boolean).join(" + ")}</p>
          <div class="m-step"><p style="margin:0">💡 The last digit (${lp.k === "tenths" ? Math.floor(n / 100) % 10 : lp.k === "hundredths" ? Math.floor(n / 10) % 10 : n % 10}) is in the <b style="color:${lp.c}">${lp.name}</b> place, so we say <b>${p.unit}</b>.</p>${p.whole ? `<p style="margin:0">💡 “<b>and</b>” is said only where the decimal point is.</p><p style="margin:0">❌ “${p.whole} and ${p.num}”: ${p.num} what? ✅ “${K.words(n)}”</p>` : ""}</div>` : ""}`;
        $("nOut").innerHTML = `<p class="m-big" style="font-size:1.15rem;line-height:1.8">${K.fmt(n)} = ${[[1000, "ones"], [100, "tenths"], [10, "hundredths"], [1, "thousandths"]].filter(([v]) => n % v === 0).map(([v, u]) => `<span style="white-space:nowrap">${(n / v).toLocaleString("en")} ${u}</span>`).join(" = ")}</p>`; };
      $("rIn").oninput = draw; $("rRnd").onclick = () => { $("rIn").value = K.fmt(K.rndW()); draw(); }; draw();
      let den = 1000; const drawF = () => { $("tab").querySelectorAll("[data-den]").forEach(b => b.classList.toggle("primary", +b.dataset.den === den)); const num = parseInt($("fNum").value, 10);
        if (!(num >= 0) || num > 99999) { $("fOut").innerHTML = `<p class="m-hint">Type a whole number on top.</p>`; return; }
        const n = num * (1000 / den), z = String(den).length - 1, s = K.fmtZ(n, z), [w, d] = s.split(".");
        $("fOut").innerHTML = `<p class="m-big">${K.fracHTML(num, den)} = <span style="letter-spacing:.06em">${w}.${[...d].map((ch, i) => `<span style="color:${[K.PK.tenths, K.PK.hundredths, K.PK.thousandths][i].c}">${ch}</span>`).join("")}</span>${s !== K.fmt(n) ? ` = ${K.fmt(n)}` : ""}</p>
          <p class="m-hint">${den} has ${z} zero${z > 1 ? "s" : ""} → ${z} digit${z > 1 ? "s" : ""} after the point.${num < den / 10 ? " The top number is short, so zeros fill the empty places first." : ""}${num >= den ? " The top is bigger than the bottom, so there is a whole number too." : ""}</p>
          ${den === 100 && num <= 100 ? K.gridSVG(num) : den === 10 && num <= 10 ? K.gridSVG(num * 10) : ""}`; };
      $("tab").querySelectorAll("[data-den]").forEach(b => b.onclick = () => { den = +b.dataset.den; drawF(); }); $("fNum").oninput = drawF; drawF();
    },
    examples: [
      { t: "4.8 in words", pic: () => K.arrowsHTML(4800, true), steps: ["Say the whole number: <b>four</b>.", "Say <b>and</b> for the decimal point.", "Say the digits after the point as a number: <b>eight</b>.", "The last digit is in the tenths place, so finish with <b>tenths</b>.", "4.8 = <b>four and eight tenths</b>. (Not “four and eight”!)"] },
      { t: "24.496 in words", pic: () => K.arrowsHTML(24496, true), steps: ["Whole number: <b>twenty-four</b>, then <b>and</b>.", "After the point: 496 → <b>four hundred ninety-six</b>.", "The last digit (6) is in the thousandths place → <b>thousandths</b>.", "<b>twenty-four and four hundred ninety-six thousandths</b>"] },
      { t: "Words to a decimal", pic: () => `<p class="m-big">seven and three hundredths</p>`, steps: ["Before “and”: 7. That is the whole number.", "“three hundredths”: the 3 must be in the hundredths place, the 2nd place after the point.", "Nothing in the tenths place → write 0 there.", "<b>7.03</b>"] },
      { t: "A fraction to a decimal", pic: () => `<p class="m-big">${K.fracHTML(43, 1000)} and ${K.fracHTML(353, 1000, 5)}</p>`, steps: ["1000 has 3 zeros, so we need 3 digits after the point.", "43 has only 2 digits, so put a 0 in front: 0<b>.043</b>", "For the mixed number 5 353/1000: the whole number 5 goes before the point.", "5 353/1000 = <b>5.353</b>"] },
      { t: "“Two hundred tenths”", pic: () => `<p class="m-big">two hundred tenths</p>`, steps: ["10 tenths make 1 whole.", "So 200 tenths = 200 ÷ 10 = <b>20</b>.", "⚠️ It is not 2.00 or 0.200. Count the tenths, then group them into wholes."] }],
    games: [
      { id: "wbuild", e: "🧱", t: "Word Builder", sub: "Build the words for each number from tiles.", run: c => c.quiz("Word Builder", { e: "🧱", rounds: 6, make: () => K.Q.wordsBuild() }) },
      { id: "match", e: "🔗", t: "Match Up", sub: "Match each number to its words. Careful, they look alike!", run(c) { const { $ } = c;
        let a, b; do { a = K.R(1, 9); b = K.R(1, 9); } while (a === b);
        const nums = K.shuffle([a * 1000 + b * 100, a * 1000 + b * 10, a * 1000 + b, (a * 10 + b) * 10, a * 10 + b, b * 1000 + a * 100]);
        const right = K.shuffle(nums.slice()); let sel = null, miss = 0, done = 0;
        $("tab").innerHTML = `<div class="m-box"><div class="m-row" style="justify-content:space-between"><h2>🔗 Match Up</h2><div class="m-score"><span id="mmS">❌ 0</span></div></div><p class="m-hint">Tap a number, then tap its words.</p>
          <div class="m-match"><div>${nums.map(n => `<button class="m-opt" type="button" data-l="${n}">${K.fmt(n)}</button>`).join("")}</div><div>${right.map(n => `<button class="m-opt" type="button" data-r="${n}" style="font:700 .98rem var(--f-body)">${esc(K.words(n))}</button>`).join("")}</div></div></div>`;
        $("tab").querySelector(".m-match").onclick = e => { const l = e.target.closest("[data-l]"), r = e.target.closest("[data-r]");
          if (l && !l.disabled) { $("tab").querySelectorAll("[data-l]").forEach(x => x.style.outline = ""); sel = l; l.style.outline = "3px solid #2F6FD6"; return; }
          if (!r || r.disabled || !sel) return;
          if (r.dataset.r === sel.dataset.l) { [r, sel].forEach(x => { x.classList.add("ok"); x.disabled = true; x.style.outline = ""; }); sel = null; if (++done === 6) setTimeout(() => c.gameEnd("Match Up", Math.max(1, 6 - miss), () => this.run(c)), 700); }
          else { miss++; $("mmS").textContent = `❌ ${miss}`; r.classList.add("no"); setTimeout(() => r.classList.remove("no"), 600); } }; } },
      { id: "fflip", e: "🍕", t: "Fraction Flip", sub: "Fractions to decimals, as many as you can in 60 seconds.", run: c => c.quiz("Fraction Flip", { e: "🍕", seconds: 60, auto: true, make: () => K.Q.fracToDec() }) }]
  };

  // ======================= Unit 2 · Lesson 3 · Comparing & ordering =======================
  L.dcompare = {
    skills: { cmp: "⚖️ Compare with > < =", order: "📶 Greatest, smallest & order", line: "📏 Number lines" },
    mix: ["cmp", "cmp", "extreme", "order", "line", "lineCmp"],
    test: ["cmp", "cmp", "cmp", "extreme", "extreme", "order", "order", "line", "lineCmp", "lineCmp"],
    testInfo: "> < =, the greatest and smallest, arranging numbers and number lines",
    show({ $ }) {
      $("tab").innerHTML = box("📊 Line them up", "Type two numbers. They line up in a place value chart. Start on the left and find the first place where the digits are different.", `<div class="m-row"><input class="m-in" id="cA" value="0.5" inputmode="decimal" aria-label="first number"><input class="m-in" id="cB" value="0.45" inputmode="decimal" aria-label="second number"><button class="btn small" type="button" id="cRnd">🎲 Another</button></div><div id="cOut"></div>`, 1)
        + box("🔍 Zoom number line", "Numbers get bigger to the right. Zoom in to see tenths, then hundredths, then thousandths.", `<div class="m-row"><input class="m-in" id="zIn" value="3.276" inputmode="decimal" aria-label="a number"><button class="btn small" type="button" id="zIn2">🔍 Zoom in</button><button class="btn small" type="button" id="zOut">Zoom out</button></div><div id="zBox"></div>`);
      const pl = [K.PK.tenths, K.PK.hundredths, K.PK.thousandths];
      const drawC = () => { const sa = $("cA").value.trim(), sb = $("cB").value.trim(), a = K.parse(sa), b = K.parse(sb); if (a == null || b == null || a >= 1e6 || b >= 1e6) { $("cOut").innerHTML = `<p class="m-hint">Type two numbers like 0.5 and 0.45.</p>`; return; }
        const da = (sa.split(/[.,]/)[1] || "").length, db = (sb.split(/[.,]/)[1] || "").length;
        let diff = -1; if (Math.floor(a / 1000) !== Math.floor(b / 1000)) diff = 0; else for (let i = 0; i < 3; i++) if (Math.floor(a / pl[i].v) % 10 !== Math.floor(b / pl[i].v) % 10) { diff = i + 1; break; }
        const row = (n, d) => `<tr><td style="font-weight:800;${diff === 0 ? "background:#FFF6DA" : ""}">${Math.floor(n / 1000)}</td><td>.</td>${pl.map((p, i) => { const dig = Math.floor(n / p.v) % 10, pad = i >= d; return `<td style="color:${pad ? "#B6BFCC" : p.c};font-weight:800;${diff === i + 1 ? "background:#FFF6DA" : ""}">${dig}${pad && !dig ? "<sup style='font-size:.55em'>+</sup>" : ""}</td>`; }).join("")}</tr>`;
        $("cOut").innerHTML = `<table class="m-pv"><tr><th>whole</th><th></th>${pl.map(p => `<th style="color:${p.c}">${p.name}</th>`).join("")}</tr>${row(a, da)}${row(b, db)}</table>
          <p class="m-num" style="font-size:2rem">${esc(sa)} ${K.cmpSign(a, b)} ${esc(sb)}</p><p class="m-fb ok">${K.cmpWhy(a, b, esc(sa), esc(sb))}</p><p class="m-hint">Grey zeros with + were added so both numbers have the same number of places. Adding zeros at the end never changes a decimal.</p>`; };
      ["cA", "cB"].forEach(id => $(id).oninput = drawC); $("cRnd").onclick = () => { const pair = [[500, 450], [2300, 2300], [36010, 3610], [8000, 8001], [3274, 3276], [102, 200], [5893, 5930]][K.R(0, 6)]; $("cA").value = K.fmt(pair[0]); $("cB").value = pair[0] === pair[1] ? "2.30" : K.fmt(pair[1]); drawC(); }; drawC();
      let step = 100; const drawZ = () => { const n = K.parse($("zIn").value); if (n == null || n >= 1e6) { $("zBox").innerHTML = `<p class="m-hint">Type a number like 3.276.</p>`; return; }
        const lo = n - n % (step * 10), hi = lo + step * 10;
        $("zBox").innerHTML = `${K.lineSVG(lo, step, [{ v: n }], { labels: "all" })}<p class="m-big" style="font-size:1.1rem">${K.fmt(n)} is between ${K.fmt(lo)} and ${K.fmt(hi)}. Each small step is ${K.fmt(step)}.</p>`;
        $("zIn2").disabled = step === 1; $("zOut").disabled = step === 100; };
      $("zIn").oninput = drawZ; $("zIn2").onclick = () => { step = Math.max(1, step / 10); drawZ(); }; $("zOut").onclick = () => { step = Math.min(100, step * 10); drawZ(); }; drawZ();
    },
    examples: [
      { t: "0.5 or 0.45?", pic: () => K.lineSVG(400, 10, [{ v: 450, c: "#2F6FD6" }, { v: 500 }], { labels: "all" }), steps: ["Same whole number: 0.", "Tenths: 0.<b>5</b> has 5 tenths, 0.<b>4</b>5 has 4 tenths.", "5 > 4, so we can stop here.", "<b>0.5 > 0.45</b>. More digits does not mean bigger!"] },
      { t: "2.3 and 2.30", pic: () => `<p class="m-num" style="font-size:2rem">2.3 = 2.30</p>`, steps: ["2.3 = 2 and 3 tenths.", "2.30 = 2 and 30 hundredths = 2 and 3 tenths.", "A zero at the end of a decimal changes nothing: <b>2.3 = 2.30</b>"] },
      { t: "36.01 or 3.61?", pic: () => `<p class="m-num" style="font-size:2rem">36.01 ◻ 3.61</p>`, steps: ["Compare the whole numbers first: 36 and 3.", "36 > 3, so we don't need to look at the decimals.", "<b>36.01 > 3.61</b>"] },
      { t: "Greatest to smallest", pic: () => `<p class="m-big">0.385, 0.384, 0.38</p>`, steps: ["Write them with the same number of places: 0.385, 0.384, 0.38<b style='color:#B6BFCC'>0</b>", "Compare the thousandths: 5 > 4 > 0.", "<b>0.385 > 0.384 > 0.38</b>"] }],
    games: [
      { id: "hl", e: "⚡", t: "Quick Compare", sub: "> < or = — as many as you can in 60 seconds.", run: c => c.quiz("Quick Compare", { e: "⚡", seconds: 60, auto: true, make: () => K.Q.cmp() }) },
      { id: "orderup", e: "📶", t: "Order Up", sub: "Put 4 numbers in order. 5 rounds.", run: c => c.quiz("Order Up", { e: "📶", rounds: 5, make: () => K.Q.order() }) },
      { id: "arrow", e: "🏹", t: "Arrow Reader", sub: "Read the number lines. 6 rounds.", run: c => c.quiz("Arrow Reader", { e: "🏹", rounds: 6, make: () => K.Q.line() }) }]
  };

  // ======================= Unit 2 · Lesson 4 · Rounding =======================
  L.dround = {
    skills: { round: "🎯 Round to a place", rbranch: "🌳 Branch diagrams", rword: "📝 Word problems" },
    mix: ["round", "round", "closer", "branch", "rword"],
    test: ["round", "round", "round", "closer", "closer", "branch", "branch", "rword", "rword", "round"],
    testInfo: "rounding to the nearest whole number, 1 and 2 decimal places, branch diagrams and word problems",
    show({ $ }) {
      $("tab").innerHTML = box("🎯 Rounding on a number line", "Type a number and choose the place. Is the number before or after halfway?", `<div class="m-row"><input class="m-in" id="rIn" value="6.496" inputmode="decimal" aria-label="a number">${[1000, 100, 10].map(v => `<button class="btn small" type="button" data-v="${v}">${K.RP[v].s}</button>`).join("")}<button class="btn small" type="button" id="rRnd">🎲 Another</button></div><div id="rOut"></div>`, 1)
        + box("🌳 Branch diagram", "One number, three roundings, like the booklet.", `<div class="m-row"><input class="m-in" id="bIn" value="154.396" inputmode="decimal" aria-label="a number"></div><div id="bOut"></div>`);
      let v = 100; const draw = () => { $("tab").querySelectorAll("[data-v]").forEach(b => b.classList.toggle("primary", +b.dataset.v === v)); const n = K.parse($("rIn").value); if (n == null || n >= 1e7) { $("rOut").innerHTML = `<p class="m-hint">Type a number like 6.496.</p>`; return; }
        const lo = n - n % v, hi = lo + v, r = K.roundTo(n, v), dp = K.RP[v].dp, d = K.decider(n, v), s = K.fmtZ(n, 3).replace(/0+$/, "").replace(/\.$/, ""), di = s.indexOf(".") + dp + (dp ? 1 : 1);
        $("rOut").innerHTML = n % v === 0 ? `<p class="m-fb ok">${K.fmt(n)} is already rounded to ${K.RP[v].t}.</p>` : `${K.lineSVG(lo, v / 10, [{ v: n }], { mid: true, labels: "all" })}
          <p class="m-num">${[...s].map((ch, i) => `<span${i === di ? ' class="m-hl"' : ""}>${ch}</span>`).join("")}</p>
          <p class="m-fb ${d >= 5 ? "ok" : "no"}" style="background:${d >= 5 ? "#E9F7EF" : "#EAF1FD"}">The digit after the place is <b>${d}</b>. ${d >= 5 ? "5 or more: it is halfway or past halfway → round <b>up</b> to " : "4 or less: it is before halfway → round <b>down</b> to "}<b>${K.fmtZ(r, dp)}</b>.</p>`; };
      $("tab").querySelectorAll("[data-v]").forEach(b => b.onclick = () => { v = +b.dataset.v; draw(); }); $("rIn").oninput = draw; $("rRnd").onclick = () => { $("rIn").value = K.fmt(K.rndR(10)); draw(); }; draw();
      const drawB = () => { const n = K.parse($("bIn").value); if (n == null || n >= 1e7) { $("bOut").innerHTML = `<p class="m-hint">Type a number like 154.396.</p>`; return; }
        $("bOut").innerHTML = K.branchHTML(n, [1000, 100, 10].map(x => `<b style="font:800 1.15rem var(--f-display)">${K.fmtZ(K.roundTo(n, x), K.RP[x].dp)}</b> when rounded to ${x === 1000 ? "nearest whole number" : K.RP[x].s}`)); };
      $("bIn").oninput = drawB; drawB();
    },
    examples: [
      { t: "Round 4.63 to the nearest whole number", pic: () => K.lineSVG(4000, 100, [{ v: 4630 }], { mid: true, labels: "all" }), steps: ["4.63 is between 4 and 5.", "Look at the tenths digit: <b>6</b>.", "6 is 5 or more, so round up.", "4.63 ≈ <b>5</b>"] },
      { t: "Round 6.496 to one decimal place", pic: () => K.lineSVG(6400, 10, [{ v: 6496 }], { mid: true, labels: "all" }), steps: ["One decimal place = tenths. 6.496 is between 6.4 and 6.5.", "Look at the next digit, the hundredths: <b>9</b>.", "9 is 5 or more, so round up.", "6.496 ≈ <b>6.5</b>"] },
      { t: "Round 2.485 to two decimal places", pic: () => K.lineSVG(2480, 1, [{ v: 2485 }], { mid: true, labels: "all" }), steps: ["Two decimal places = hundredths. 2.485 is between 2.48 and 2.49.", "Look at the thousandths: <b>5</b>. It is exactly halfway.", "5 rounds up.", "2.485 ≈ <b>2.49</b>"] },
      { t: "Round 9.53 → careful!", pic: () => `<p class="m-big">9.53 → ?</p>`, steps: ["Nearest whole number: 9.53 is between 9 and 10.", "Tenths digit: 5 → round up.", "9 + 1 = <b>10</b>. Rounding up can change more than one digit!"] },
      { t: "A branch diagram", pic: () => K.branchHTML(154396, ["154", "154.4", "154.40"].map((x, i) => `<b>${x}</b> when rounded to ${["nearest whole number", "1 decimal place", "2 decimal places"][i]}`)), steps: ["Whole number: tenths digit 3 → down → <b>154</b>", "1 decimal place: hundredths digit 9 → up → <b>154.4</b>", "2 decimal places: thousandths digit 6 → up → 154.39 + 0.01 = <b>154.40</b>"] }],
    games: [
      { id: "rush", e: "🏃", t: "Rounding Rush", sub: "Up or down? As many as you can in 60 seconds.", run: c => c.quiz("Rounding Rush", { e: "🏃", seconds: 60, auto: true, make: () => K.Q.closer() }) },
      { id: "tree", e: "🌳", t: "Branch Champion", sub: "Complete 4 branch diagrams.", run: c => c.quiz("Branch Champion", { e: "🌳", rounds: 4, make: () => K.Q.branch() }) },
      { id: "shop", e: "🛒", t: "Real Life", sub: "Word problems about lengths, weights and more. 6 rounds.", run: c => c.quiz("Real Life", { e: "🛒", rounds: 6, make: () => K.Q.rword() }) }]
  };

  window.MathLessons = L;
})();
