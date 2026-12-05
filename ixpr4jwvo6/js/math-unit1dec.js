/* Unit 1 "Comparing, ordering & patterns" and "Rounding whole numbers" also teach DECIMALS (decimals first),
   because decimals are where children get stuck: 19.6 vs 19.55, 10.3456 to the nearest tenth.
   Re-uses the decimal pieces from Unit 2 (questions, examples, Learn steps, games) and adds a rounding tool
   that takes whole numbers AND decimals. Loaded after all other math files. */
(function () {
  const K = window.MathKit, L = window.MathLessons, esc = K.esc;
  const C = L.wcompare, Rw = L.wround, DC = L.dcompare, DR = L.dround;
  if (!C || !Rw || !DC || !DR) return;
  // a copy of a Unit 2 game whose name says "(decimals)", so it is not confused with the whole-number game of the same name
  const decGame = g => g && ({ ...g, id: "d" + g.id, t: g.t + " (decimals)", run(c) { return g.run.call(g, { ...c, quiz: (n, o) => c.quiz(n + " (decimals)", o), gameEnd: (n, sc, again) => c.gameEnd(n + " (decimals)", sc, again) }); } });
  const decStep = st => st && ({ ...st, id: "d" + st.id, t: st.t + " (decimals)" });

  // ---------------- Comparing, ordering & patterns ----------------
  Object.assign(C.skills, { cmp: "⚖️ Compare decimals", order: "📶 Order decimals", line: "📏 Decimal number lines" });
  C.mix = ["cmp", "cmp", "cmp", "cmp", "order", "order", "extreme", "extreme", "line", "lineCmp", "lineCmp", "wcmp", "wext", "worder", "wpop", "wbar", "wseq"];
  C.test = ["cmp", "cmp", "order", "extreme", "lineCmp", "wcmp", "wext", "worder", "wseq", "wbar"];
  C.testInfo = "comparing decimals (19.6 vs 19.55), ordering decimals, number lines, whole numbers to millions, patterns and bar models";
  C.examples = [...DC.examples, ...C.examples];
  if (C.learn && DC.learn && DC.learn[0] && DC.learn[0].id === "race" && !C.learn.some(s => s.id === "race")) C.learn.unshift(DC.learn[0]);
  const race = DC.games.find(g => g.id === "race"), quick = decGame(DC.games.find(g => g.id === "hl")), ord = decGame(DC.games.find(g => g.id === "orderup"));
  [ord, quick, race].filter(Boolean).forEach(g => { if (!C.games.some(x => x.id === g.id)) C.games.unshift(g); });

  // ---------------- Rounding ----------------
  Object.assign(Rw.skills, { round: "🎯 Round decimals", rbranch: "🌳 Decimal branch diagrams", rword: "📝 Decimal word problems" });
  Rw.mix = ["roundLong", "roundLong", "roundLong", "round", "round", "closer", "closer", "rword", "branch", "wroundQ", "wcloser", "wbranch", "wrword"];
  Rw.test = ["roundLong", "roundLong", "round", "closer", "rword", "branch", "wroundQ", "wcloser", "wbranch", "wrword"];
  Rw.testInfo = "rounding decimals (10.3456 to the nearest tenth), branch diagrams, and whole numbers to the nearest hundred … million";
  Rw.examples = [...DR.examples, ...Rw.examples];
  if (Rw.learn && DR.learn) { const m = DR.learn.find(s => s.id === "machine"), h = decStep(DR.learn.find(s => s.id === "digit"));
    [h, m].filter(Boolean).forEach(s => { if (!Rw.learn.some(x => x.id === s.id)) Rw.learn.unshift(s); }); }
  const dec = DR.games.find(g => g.id === "decider"), rush = decGame(DR.games.find(g => g.id === "rush"));
  [rush, dec].filter(Boolean).forEach(g => { if (!Rw.games.some(x => x.id === g.id)) Rw.games.unshift(g); });

  // Show me: the Rounding Machine, then a number line and a table that take decimals AND whole numbers
  const PLACES = [[10, "hundredth", 2], [100, "tenth", 1], [1000, "whole number", 0], [1e4, "ten", 0], [1e5, "hundred", 0], [1e6, "thousand", 0], [1e7, "ten thousand", 0], [1e8, "hundred thousand", 0], [1e9, "million", 0]];
  const F = (n, dp) => Math.floor(n / 1000).toLocaleString("en-US") + (dp ? "." + String(n % 1000).padStart(3, "0").slice(0, dp) : "");
  const rnd = (n, v) => Math.floor((n + v / 2) / v) * v;
  const NEXT = { 10: "thousandths", 100: "hundredths", 1000: "tenths", 1e4: "ones", 1e5: "tens", 1e6: "hundreds", 1e7: "thousands", 1e8: "ten thousands", 1e9: "hundred thousands" };
  Rw.show = ({ $ }) => {
    $("tab").innerHTML = `<div class="m-box"><h2>✂️ Rounding Machine</h2><p class="m-hint">Long decimals like 10.3456: pick a place, then press ▶ to see it step by step. ➕ / ➖ add or remove digits.</p><div id="rmS"></div></div>
      <div class="m-box" style="margin-top:12px"><h2>🎯 Rounding on a number line</h2><p class="m-hint">Decimals or whole numbers. Before halfway → down. Halfway or after → up.</p>
        <div class="m-row" id="rEx">${["6.496", "19.55", "2.97", "0.049", "2,485,934", "497,926"].map(x => `<button class="btn small" type="button" data-x="${x}">${x}</button>`).join("")}</div>
        <div class="m-row" style="margin-top:6px"><input class="m-in" id="rIn" value="6.496" inputmode="decimal" aria-label="a number"></div><div class="m-row" id="rPl" style="margin-top:6px"></div><div id="rOut"></div></div>
      <div class="m-box" style="margin-top:12px"><h2>📋 Every place at once</h2><p class="m-hint">The same number rounded to each place, like the booklet's table.</p><div id="tOut"></div></div>`;
    K.roundMachine($("rmS"), "10.3456", 1);
    let v = 100;
    const draw = () => { const x = K.parseAny($("rIn").value); if (!x) { $("rOut").innerHTML = `<p class="m-hint">Type a number like 6.496 or 2,485,934 (up to 3 digits after the point; use the machine above for longer decimals).</p>`; $("tOut").innerHTML = ""; $("rPl").innerHTML = ""; return; }
      const n = x.n, ok = PLACES.filter(([pv]) => pv > (x.dp ? Math.pow(10, 3 - x.dp) : 1000) && pv <= Math.max(1000, n * 10));
      if (!ok.some(p => p[0] === v)) v = ok[0] ? ok[0][0] : 1000;
      $("rPl").innerHTML = ok.map(([pv, nm]) => `<button class="btn small ${pv === v ? "primary" : ""}" type="button" data-v="${pv}">nearest ${nm}</button>`).join("");
      $("rPl").querySelectorAll("[data-v]").forEach(b => b.onclick = () => { v = +b.dataset.v; draw(); });
      const pl = PLACES.find(p => p[0] === v), dp = pl[2], lo = n - n % v, r = rnd(n, v), d = Math.floor((n % v) / (v / 10)), s = F(n, x.dp);
      const fmtL = val => F(val, Math.max(dp, v / 10 < 1000 ? 3 - Math.round(Math.log10(v / 10)) : 0));
      $("rOut").innerHTML = n % v === 0 ? `<p class="m-fb ok">${esc(s)} is already rounded to the nearest ${pl[1]}.</p>`
        : `${K.lineSVG(lo, v / 10, [{ v: n, label: s }], { mid: true, labels: v <= 1000 ? "all" : undefined, fmt: fmtL })}<p class="m-fb ${d >= 5 ? "ok" : "no"}" style="background:${d >= 5 ? "#E9F7EF" : "#EAF1FD"}">To round to the nearest <b>${pl[1]}</b>, look at the <b>${NEXT[v]}</b> digit: <b>${d}</b>. ${d >= 5 ? "5 or more → round <b>up</b>" : "4 or less → round <b>down</b> (keep)"}. ${esc(s)} ≈ <b>${F(r, dp)}</b></p>`;
      $("tOut").innerHTML = `<table class="m-t">${ok.map(([pv, nm, pdp]) => { const dd = Math.floor((n % pv) / (pv / 10)); return `<tr style="${pv === v ? "background:#FFF6DA;font-weight:800" : ""}"><td>the nearest ${nm}</td><td><b>${F(rnd(n, pv), pdp)}</b></td><td class="m-hint">${NEXT[pv]} digit: ${dd} → ${dd >= 5 ? "up" : "down"}</td></tr>`; }).join("")}</table>`; };
    $("rIn").oninput = draw; $("rEx").onclick = e => { const b = e.target.closest("[data-x]"); if (b) { $("rIn").value = b.dataset.x; v = b.dataset.x.includes(".") ? 100 : 1000; draw(); } }; draw();
  };
})();
