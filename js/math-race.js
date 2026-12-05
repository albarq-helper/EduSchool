/* 🏁 "19.6 or 19.55?" — why a shorter decimal can be bigger. Shown three ways and checked with two methods:
   grids that grow square by square (0.6 → 60 squares, 0.55 → 55), money (60 halalas vs 55), a zoomed number line,
   and "fill with zeros" next to "look at the first digit after the point". Adds: a Learn step, a Show me box and a game. */
(function () {
  const K = window.MathKit, L = window.MathLessons, esc = K.esc, R = K.R, pick = K.pick, fmt = K.fmt, H = K.LH;
  if (!L.dcompare || !H) return;
  const sq = n => Math.round((n % 1000) / 10);                 // the decimal part in hundredths squares
  const dp = s => (String(s).split(".")[1] || "").length;
  const pad2 = n => K.fmtZ(n, 2);
  // a tricky pair with the SAME whole number: often the shorter one is bigger (19.6 vs 19.55)
  function pair() { const w = R(0, 30) * 1000, t = R(2, 9), kind = pick(["short", "short", "short", "long", "same", "next"]); let a, b;
    if (kind === "short") { a = w + t * 100; b = w + (t - 1) * 100 + R(1, 9) * 10; }             // 19.6 vs 19.55
    else if (kind === "long") { a = w + t * 100 + R(1, 9) * 10; b = w + t * 100; }              // 19.56 vs 19.5
    else if (kind === "same") { a = w + t * 100; b = a; }                                        // 19.6 vs 19.60
    else { a = w + t * 100 + R(2, 9) * 10; b = a - R(1, 2) * 10; }                               // 19.56 vs 19.55
    let sa = fmt(a), sb = kind === "same" ? pad2(b) : fmt(b); if (Math.random() < .5) { [a, b] = [b, a]; [sa, sb] = [sb, sa]; } return { a, b, sa, sb }; }
  // the two methods, side by side
  function ways(a, b, sa, sb) { const wa = Math.floor(a / 1000), wb = Math.floor(b / 1000), sg = K.cmpSign(a, b);
    if (wa !== wb) return `<p class="m-fb ok">The whole numbers are different: ${wa} ${K.cmpSign(wa, wb)} ${wb}, so ${esc(sa)} ${sg} ${esc(sb)}. No need to look after the point!</p>`;
    const P = [K.PK.tenths, K.PK.hundredths, K.PK.thousandths], first = P.find(p => Math.floor(a / p.v) % 10 !== Math.floor(b / p.v) % 10), n = Math.max(dp(sa), dp(sb), 1);
    return `<div class="m-ways"><div><h4>✏️ Way 1: fill with zeros</h4><p class="m-big" style="font-size:1.15rem">${esc(sa)} → <b>${K.fmtZ(a, n)}</b><br>${esc(sb)} → <b>${K.fmtZ(b, n)}</b></p><p>Now both have ${n} digits after the point. Compare <b>${K.fmtZ(a % 1000, n).split(".")[1]}</b> and <b>${K.fmtZ(b % 1000, n).split(".")[1]}</b> like whole numbers: ${K.fmtZ(a % 1000, n).split(".")[1]} ${K.cmpSign(a % 1000, b % 1000)} ${K.fmtZ(b % 1000, n).split(".")[1]}.</p></div>
      <div><h4>👆 Way 2: the first digit after the point</h4>${P.slice(0, first ? P.indexOf(first) + 1 : n).map(p => { const da = Math.floor(a / p.v) % 10, db = Math.floor(b / p.v) % 10, here = p === first; return `<p style="margin:2px 0;${here ? "font-weight:800" : "color:var(--muted)"}">${p.name}: ${da} and ${db} ${da === db ? "→ the same, look at the next digit" : `→ ${da} ${da > db ? ">" : "<"} ${db} ✋ stop here!`}</p>`; }).join("")}</div></div>
      <p class="m-fb ok">Both ways agree: <b>${esc(sa)} ${sg} ${esc(sb)}</b>. ${first ? "" : "They are the same amount!"}</p>`; }
  // two grids that grow square by square
  function race(el, a, b, sa, sb, done) { const ka = sq(a), kb = sq(b), wa = Math.floor(a / 1000);
    el.innerHTML = `<div class="m-race">${[[sa, "#2F6FD6"], [sb, "#E8833A"]].map(([s, c], i) => `<div><p class="m-big" style="margin:0;color:${c}">${esc(s)}</p><div data-g="${i}"></div><p class="m-big" style="margin:0;font-size:1.1rem"><span data-c="${i}">0</span> squares</p><p class="m-hint" data-h="${i}" style="margin:0">🪙 ${wa ? wa + " riyals and " : ""}<span>0</span> halalas</p></div>`).join("")}</div><p class="m-big" id="rcWin" style="min-height:1.6em"></p>`;
    const g = [el.querySelector('[data-g="0"]'), el.querySelector('[data-g="1"]')], cnt = [el.querySelector('[data-c="0"]'), el.querySelector('[data-c="1"]')], hal = [el.querySelector('[data-h="0"] span'), el.querySelector('[data-h="1"] span')];
    let k = 0; const max = Math.max(ka, kb), step = () => { [ka, kb].forEach((t, i) => { const v = Math.min(k, t); g[i].innerHTML = K.gridSVG(v, { color: i ? "#E8833A" : "#2F6FD6" }); cnt[i].textContent = v; hal[i].textContent = v; });
      if (k >= max) { clearInterval(tm); const w = el.querySelector("#rcWin"); w.innerHTML = ka === kb ? "🤝 Exactly the same size!" : `🏆 <span style="color:${ka > kb ? "#2F6FD6" : "#E8833A"}">${esc(ka > kb ? sa : sb)}</span> keeps growing longer: it is bigger! (${Math.max(ka, kb)} > ${Math.min(ka, kb)} squares)`; done && done(); } k++; };
    const tm = setInterval(step, Math.max(18, 1500 / Math.max(1, max))); step(); return () => clearInterval(tm); }
  const tester = (el, a0, b0) => { el.innerHTML = `<div class="m-row"><input class="m-in" data-t="a" value="${a0}" inputmode="decimal" aria-label="first number"><input class="m-in" data-t="b" value="${b0}" inputmode="decimal" aria-label="second number"><button class="btn primary small" type="button" data-t="go">▶ Watch them grow</button></div><div data-t="race"></div><div data-t="ways"></div>`;
    let stop = null; const go = () => { const sa = el.querySelector('[data-t="a"]').value.trim(), sb = el.querySelector('[data-t="b"]').value.trim(), a = K.parse(sa), b = K.parse(sb);
      if (a == null || b == null) { el.querySelector('[data-t="ways"]').innerHTML = `<p class="m-hint">Type two decimals, like 19.6 and 19.55</p>`; return; }
      stop && stop(); const same = Math.floor(a / 1000) === Math.floor(b / 1000) && a % 10 === 0 && b % 10 === 0;
      el.querySelector('[data-t="race"]').innerHTML = same ? "" : `<p class="m-hint">The grids show hundredths, so they work best with the same whole number and up to 2 digits after the point.</p>`;
      if (same) stop = race(el.querySelector('[data-t="race"]'), a, b, sa, sb);
      el.querySelector('[data-t="ways"]').innerHTML = ways(a, b, sa, sb) + K.lineSVG(Math.min(a, b) - Math.min(a, b) % 100, 10, [{ v: a, label: sa, c: "#2F6FD6" }, { v: b, label: sb, c: "#E8833A" }], { labels: "all" }); };
    el.querySelector('[data-t="go"]').onclick = go; el.querySelectorAll("input").forEach(i => i.onkeydown = e => { if (e.key === "Enter") go(); }); go(); };

  // ---------- 1. a Learn step, first in "Comparing & ordering decimals" ----------
  const step = { id: "race", e: "🏁", t: "19.6 or 19.55? Watch them grow",
    teach: [
      { say: "Which is bigger: 19.6 or 19.55? Many people think 19.55, because 55 looks bigger than 6. What do you think? Tap your guess!", html: () => `<p class="m-num" style="font-size:2.4rem">19.6 &nbsp;❓&nbsp; 19.55</p><div class="m-row"><button class="btn" type="button" data-guess="19.6">I think 19.6</button><button class="btn" type="button" data-guess="19.55">I think 19.55</button></div><p class="m-big" id="gOut"></p>`,
        init: el => el.querySelectorAll("[data-guess]").forEach(b => b.onclick = () => { el.querySelector("#gOut").textContent = `You think ${b.dataset.guess}. Let's test it on the next page! ▸`; }) },
      { say: "The whole number is 19 in both, so let's look only at the part after the point. 0.6 is 6 columns: that is 60 small squares. 0.55 is 5 columns and 5 squares: only 55. Watch them grow!", html: () => `<div id="rc1"></div><button class="btn small" type="button" id="rcAgain">🔁 Again</button>`,
        init: el => { const go = () => race(el.querySelector("#rc1"), 19600, 19550, "19.6", "19.55"); el.querySelector("#rcAgain").onclick = go; go(); } },
      { say: "Think of money. 19.6 riyals is 19 riyals and 60 halalas. 19.55 riyals is 19 riyals and 55 halalas. Which would you rather have?", html: () => H.sizeCols([{ v: 60, label: "60 halalas", note: "19.60 riyals", c: "#2F6FD6" }, { v: 55, label: "55 halalas", note: "19.55 riyals", c: "#E8833A" }]) },
      { say: "On the number line between 19.5 and 19.6, 19.55 is only halfway. 19.6 is further to the right, so it is bigger.", html: () => K.lineSVG(19500, 10, [{ v: 19550, label: "19.55", c: "#E8833A" }, { v: 19600, label: "19.6", c: "#2F6FD6" }], { labels: "all" }) },
      { say: "Two ways to check, and both are right! Way 1: fill with zeros, 19.60 and 19.55, then 60 is more than 55. Way 2: look at the first digit after the point: 6 is more than 5, stop. If those digits are the same, look at the next one.", html: () => ways(19600, 19550, "19.6", "19.55") },
      { say: "Now you try. Type any two decimals and watch them grow.", html: () => `<div id="tst"></div>`, init: el => tester(el.querySelector("#tst"), "0.3", "0.29") }],
    make: () => { const { a, b, sa, sb } = pair(), big = Math.random() < .7 || a === b, opts = a === b ? [sa, sb, "They are the same"] : [sa, sb];
      return { skill: "cmp", kind: "mc", q: `<p>Which is <b>${big ? "bigger" : "smaller"}</b>?</p><p class="m-num" style="font-size:2rem">${esc(sa)} &nbsp;or&nbsp; ${esc(sb)}</p>`, a: a === b ? "They are the same" : ((big ? a > b : a < b) ? sa : sb), opts: a === b ? opts : opts, why: K.cmpWhy(a, b, sa, sb).replace(" (More digits does not mean bigger!)", "") + " More digits does not mean bigger!",
        demo: () => `<div class="m-race-static"></div>${(() => { const ka = sq(a), kb = sq(b); return `<div class="m-race"><div><p class="m-big" style="margin:0;color:#2F6FD6">${esc(sa)}</p>${K.gridSVG(ka)}<p class="m-big" style="margin:0;font-size:1.05rem">${ka} squares · 🪙 ${ka} halalas</p></div><div><p class="m-big" style="margin:0;color:#E8833A">${esc(sb)}</p>${K.gridSVG(kb, { color: "#E8833A" })}<p class="m-big" style="margin:0;font-size:1.05rem">${kb} squares · 🪙 ${kb} halalas</p></div></div>`; })()}${ways(a, b, sa, sb)}` }; } };
  if (L.dcompare.learn) L.dcompare.learn.unshift(step);

  // ---------- 2. a Show me box ----------
  const show0 = L.dcompare.show;
  L.dcompare.show = ctx => { show0(ctx); ctx.$("tab").insertAdjacentHTML("afterbegin", `<div class="m-box" style="margin-bottom:12px"><h2>🏁 19.6 or 19.55? Watch them grow</h2><p class="m-hint">The part after the point becomes small squares (hundredths) and halalas. The one that keeps growing longer is bigger.</p><div id="raceT"></div></div>`); tester(ctx.$("raceT"), "19.6", "19.55"); };


  // ---------- 4. "Comparing, ordering & patterns" (Unit 1): whole numbers next to decimals ----------
  if (L.wcompare && L.wcompare.learn) {
    const mixPair = () => pick([
      () => { const w = R(2, 99); return [`${w - 1}.${R(100, 999)}`.replace(/0+$/, ""), String(w)]; },                       // 9.999 vs 10
      () => { const w = R(1, 9); return [`${w}.${R(111, 999)}`, (R(1, 9) * 1e6 + R(0, 999999)).toLocaleString("en-US")]; },      // 2.222 vs 2,275,195
      () => { const n = R(10000, 99999); return [`${String(n).slice(0, 3)}.${String(n).slice(3)}`, n.toLocaleString("en-US")]; },  // 123.45 vs 12,345
      () => { const w = R(1, 999), t = R(1, 8); return [`${w}.${t}`, `${w}.${t}${R(1, 9)}`]; },                                  // 45.3 vs 45.37
      () => { const w = R(1, 999), t = R(2, 9); return [`${w}.${t}`, `${w}.${t - 1}${R(1, 9)}`]; }])();                           // 45.6 vs 45.55
    L.wcompare.learn.splice(2, 0, { id: "mixed", e: "🔀", t: "Whole numbers next to decimals",
      teach: [
        { say: "When one number has a decimal point, split each number at the point. First compare the parts before the point. Only if they are the same, look after the point.", html: () => K.lineUpHTML("2.222", "2,275,195") },
        { say: "9.999 has lots of nines, but it is still less than 10! Before the point, 9 is less than 10.", html: () => K.lineUpHTML("9.999", "10") + H.sizeCols([{ v: 9999, label: "9.999" }, { v: 10000, label: "10" }]) + `<p class="m-hint">So close, but 10 is a tiny bit bigger.</p>` },
        { say: "If the parts before the point are the same, fill with zeros and compare after the point: 19.60 and 19.55.", html: () => K.lineUpHTML("19.6", "19.55") },
        { say: "Try your own two numbers: whole numbers, decimals, or one of each.", html: () => `<div id="luT"></div>`, init: el => K.lineUp(el.querySelector("#luT"), "123.45", "12,345") }],
      make: () => { let [sa, sb] = mixPair(); if (Math.random() < .5) [sa, sb] = [sb, sa]; const A = K.parseAny(sa), B = K.parseAny(sb), big = Math.random() < .6;
        return { skill: "wcmp", kind: "mc", q: `<p>Which is <b>${big ? "bigger" : "smaller"}</b>?</p><p class="m-num" style="font-size:1.9rem">${esc(sa)} &nbsp;or&nbsp; ${esc(sb)}</p>`, a: (big ? A.n > B.n : A.n < B.n) ? sa : sb, opts: [sa, sb], why: "Compare the part before the point first; only if it is the same, look after the point.", demo: () => K.lineUpHTML(sa, sb) }; } });
  }
  // ---------- 3. a game: guess, then watch the race ----------
  L.dcompare.games.unshift({ id: "race", e: "🏁", t: "Grid Race", sub: "Guess which decimal is bigger, then watch them grow. 6 rounds.", run(c) { const { $ } = c; let round = 0, score = 0;
    const next = () => { if (round >= 6) return c.gameEnd("Grid Race", score, () => this.run(c)); round++; let p; do p = pair(); while (p.a === p.b);
      $("tab").innerHTML = `<div class="m-box"><div class="m-row" style="justify-content:space-between"><h2>🏁 Grid Race · ${round} of 6</h2><div class="m-score"><span>⭐ ${score}</span></div></div><p class="m-big">Which one will grow bigger?</p><div class="m-row" id="gp">${[p.sa, p.sb].map((s, i) => `<button class="m-opt" type="button" data-i="${i}" style="font-size:1.6rem;min-width:140px">${esc(s)}</button>`).join("")}</div><div id="gr"></div><div id="gw"></div></div>`;
      $("gp").onclick = e => { const b = e.target.closest("[data-i]"); if (!b || $("gp").dataset.done) return; $("gp").dataset.done = 1; const pickA = b.dataset.i === "0", good = pickA ? p.a > p.b : p.b > p.a; if (good) score++;
        b.classList.add(good ? "ok" : "no"); race($("gr"), p.a, p.b, p.sa, p.sb, () => { $("gw").innerHTML = `<p class="m-fb ${good ? "ok" : "no"}">${good ? "✅ You guessed right!" : "❌ Not this time."} ${K.cmpWhy(p.a, p.b, p.sa, p.sb)}</p><button class="btn primary" type="button" id="gN">${round < 6 ? "Next race ▸" : "See my score"}</button>`; $("gN").onclick = next; }); }; };
    next(); } });
})();
