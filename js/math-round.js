/* ✂️ Rounding Machine: rounding numbers with ANY number of decimal digits (10.3456 to the nearest tenth),
   step by step: 🎯 find the place → 👀 look at the next digit → ⛰️ the hill decides → ✂️ cut off the rest.
   ➕/➖ add or remove digits to see that only the NEXT digit matters. "All the rows" rounds one number to every place.
   Adds: the first Learn step and a Show me box in "Rounding decimals", and the game "Tap the decider". Works on digit strings. */
(function () {
  const K = window.MathKit, L = window.MathLessons, esc = K.esc, R = K.R, pick = K.pick;
  if (!L.dround) return;
  const DC = ["#2F6FD6", "#D64545", "#8E3B8E", "#0E8C8C", "#B8860B", "#C2185B"], ON = "#2FA36B";
  const PN = ["whole number", "tenth", "hundredth", "thousandth", "ten-thousandth", "hundred-thousandth"];
  const PL = ["ones", "tenths", "hundredths", "thousandths", "ten-thousandths", "hundred-thousandths"];
  const parseS = s => { s = String(s || "").trim().replace(",", "."); const m = s.match(/^(\d{1,7})(?:\.(\d{1,6}))?$/); return m ? { w: String(+m[1]), f: m[2] || "" } : null; };
  // round the digit string w.f to k decimals (k = 0 → whole number); returns the parts needed for the picture
  function roundS(w, f, k) { const digits = (w + f).split("").map(Number), idx = w.length - 1 + k, dec = idx + 1 < digits.length ? digits[idx + 1] : 0, keep = digits.slice(0, idx + 1);
    const before = keep.slice(), up = dec >= 5, changed = new Set(); let grew = false;
    if (up) { let i = keep.length - 1; for (;;) { if (i < 0) { keep.unshift(1); grew = true; break; } keep[i]++; changed.add(i); if (keep[i] < 10) break; keep[i] = 0; i--; } }
    const wl = keep.length - k, res = keep.slice(0, wl).join("") + (k ? "." + keep.slice(wl).join("") : "");
    const lo = before.slice(0, before.length - k).join("") + (k ? "." + before.slice(before.length - k).join("") : ""), step = k ? "0." + "0".repeat(k - 1) + "1" : "1";
    return { idx, dec, up, res, lo, hi: (Number(lo) + Number(step)).toFixed(k), changed, grew, carry: up && changed.size > 1 }; }
  const tilesHTML = (w, f, k, stage, r) => { const all = (w + f).split(""), idx = w.length - 1 + k;
    return `<div class="rm-tiles">${stage >= 4 && r.up && r.grew ? `<span class="rm-t" style="--c:${ON}"><b><span class="rm-up">1</span></b><small>new!</small></span>` : ""}${all.map((d, i) => { const isDec = i >= w.length, pi = isDec ? i - w.length : -1, c = isDec ? DC[pi % DC.length] : ON, tgt = i === idx, nxt = i === idx + 1, cut = stage >= 4 && i > idx;
        let shown = d; if (stage >= 4 && i <= idx && r.up) { const j = r.grew ? i + 1 : i; shown = String(r.res.replace(".", "")[j]); }
        const ch = stage >= 4 && r.changed.has(i) && r.up;
        return `${i === w.length ? `<span class="rm-dot">.</span>` : ""}<span class="rm-t ${stage >= 1 && tgt ? "tgt" : ""} ${stage >= 2 && nxt ? "nxt" : ""} ${cut ? "cut" : ""} ${stage >= 2 && i > idx + 1 ? "dim" : ""}" style="--c:${c}">${stage >= 1 && tgt ? `<i>🎯</i>` : stage >= 2 && nxt ? `<i>👀</i>` : ""}<b>${ch ? `<span class="rm-up">${shown}</span>` : shown}</b><small>${isDec ? PL[pi + 1] : i === w.length - 1 ? "ones" : ""}</small></span>`; }).join("")}</div>`; };
  // the rounding hill: digits 0–4 roll back (stay), 5–9 roll forward (go up)
  function hillSVG(d) { const xs = [30, 70, 110, 150, 190, 250, 290, 330, 370, 410], ys = [150, 130, 105, 80, 55, 55, 80, 105, 130, 150];
    let s = `<svg class="m-svg" viewBox="0 0 440 190" style="max-width:440px" role="img" aria-label="Rounding hill"><path d="M10 165 Q220 -40 430 165 Z" fill="#E9F7EF" stroke="#2FA36B" stroke-width="3"/><text x="220" y="185" text-anchor="middle" font-size="12" font-weight="800" fill="#5A6478">0–4 roll back (stay) · 5–9 roll forward (go up)</text>`;
    xs.forEach((x, i) => { s += `<text x="${x}" y="${ys[i] + 26}" text-anchor="middle" font-size="16" font-weight="800" fill="${i < 5 ? "#2F6FD6" : "#D64545"}">${i}</text>`; });
    s += `<circle cx="${xs[d]}" cy="${ys[d] - 4}" r="13" fill="#E0B84A" stroke="#8A6100" stroke-width="2"/><text x="${xs[d]}" y="${ys[d] + 1}" text-anchor="middle" font-size="13" font-weight="800">${d}</text>`;
    s += `<text x="${d < 5 ? 40 : 400}" y="30" text-anchor="middle" font-size="26">${d < 5 ? "⬅️" : "➡️"}</text>`; return s + `</svg>`; }
  // a number line between the two neighbours, with the number and halfway
  function lineHTML(r, s, k) { const lo = Number(r.lo), hi = Number(r.hi), v = Number(s), x0 = 40, x1 = 560, x = x0 + Math.max(0, Math.min(1, (v - lo) / (hi - lo))) * (x1 - x0), mid = (x0 + x1) / 2;
    return `<svg class="m-svg" viewBox="0 0 600 110" style="max-width:600px" role="img" aria-label="Number line"><line x1="${x0}" y1="62" x2="${x1}" y2="62" stroke="#3B4A63" stroke-width="3"/>
      ${[x0, x1].map((p, i) => `<line x1="${p}" y1="50" x2="${p}" y2="74" stroke="#3B4A63" stroke-width="3"/><text x="${p}" y="96" text-anchor="middle" font-size="16" font-weight="800" fill="${(r.up ? i === 1 : i === 0) ? "#2FA36B" : "#3B4A63"}">${i ? r.hi : r.lo}</text>`).join("")}
      <line x1="${mid}" y1="52" x2="${mid}" y2="72" stroke="#D64545" stroke-width="3"/><text x="${mid}" y="96" text-anchor="middle" font-size="11" font-weight="800" fill="#D64545">halfway</text>
      <text x="${x}" y="22" text-anchor="middle" font-size="14" font-weight="800" fill="#D64545">${esc(s)}</text><path d="M${x} 28 V56 M${x - 5} 50 L${x} 57 L${x + 5} 50" stroke="#D64545" stroke-width="3" fill="none"/></svg>`; }
  const stageText = (w, f, k, st, r) => { const all = w + f, t = all[r.idx], place = PN[k];
    return [`Round <b>${esc(w + (f ? "." + f : ""))}</b> to the nearest <b>${place}</b>. Press ▶ to go step by step.`,
      `🎯 <b>Step 1: find the ${k ? place + "s" : "ones"} digit.</b> It is <b>${t}</b>. This is the digit that stays or goes up.`,
      `👀 <b>Step 2: look only at the next digit</b> to the right. It is <b>${r.dec}</b>. All the digits after it don't matter${f.length > k + 1 ? ` (they are faded)` : ""}.`,
      `⛰️ <b>Step 3: the hill decides.</b> ${r.dec} is ${r.dec < 5 ? "0–4: it rolls back, so the " + t + " <b>stays " + t + "</b>" : "5–9: it rolls forward, so the " + t + " <b>goes up</b>" + (r.carry ? " (a 9 going up makes 10, so it carries to the next digit too!)" : "")}. On the number line, ${esc(w + (f ? "." + f : ""))} is ${r.up ? "past" : "before"} halfway.`,
      `✂️ <b>Step 4: cut off everything after the ${k ? place + "s" : "ones"} digit.</b> ${esc(w + (f ? "." + f : ""))} ≈ <b class="m-big" style="display:inline">${r.res}</b>`][st]; };
  // "All the rows": the same number rounded to every place
  const rowsHTML = (w, f, k) => `<table class="m-t"><tr><th>Round to the nearest…</th><th>Next digit</th><th>Answer</th></tr>${Array.from({ length: Math.min(f.length, 5) }, (_, j) => { const r = roundS(w, f, j); return `<tr style="${j === k ? "background:#FFF6DA;font-weight:800" : ""}"><td>${PN[j]}</td><td>${r.dec} ${r.up ? "➡️ up" : "⬅️ stay"}</td><td><b>${r.res}</b></td></tr>`; }).join("")}</table>`;
  // the machine itself
  function machine(host, start, k0, opt) { opt = opt || {}; let p = parseS(start), k = k0 || 0, st = opt.stage || 0, timer = null;
    const draw = () => { clearInterval(timer); timer = null; render(); };
    const render = () => { if (k >= Math.max(1, p.f.length)) k = Math.max(0, p.f.length - 1); const r = roundS(p.w, p.f, k), s = p.w + (p.f ? "." + p.f : "");
      host.innerHTML = `${opt.fixed ? "" : `<div class="m-row rm-ctrl"><input class="m-in" data-rm="in" value="${esc(s)}" inputmode="decimal" aria-label="number" style="width:170px"><button class="btn small" type="button" data-rm="less" title="Remove the last digit">➖ fewer digits</button><button class="btn small" type="button" data-rm="more" title="Add a digit at the end">➕ more digits</button><button class="btn small" type="button" data-rm="new">🎲 New</button></div>
        <div class="m-row" style="margin-top:6px">${PN.slice(0, Math.max(1, Math.min(p.f.length, 5))).map((n, j) => `<button class="btn small ${j === k ? "primary" : ""}" type="button" data-rk="${j}">nearest ${n}</button>`).join("")}</div>`}
        ${tilesHTML(p.w, p.f, k, st, r)}
        <div class="m-teach" style="margin-top:6px"><span class="who">🧑‍🏫</span><p>${stageText(p.w, p.f, k, st, r)}</p><button class="m-say" type="button" data-say="${esc(stageText(p.w, p.f, k, st, r).replace(/<[^>]+>/g, ""))}" aria-label="Read aloud">🔊</button></div>
        ${st === 3 ? `<div class="m-row" style="align-items:center">${hillSVG(r.dec)}${lineHTML(r, s, k)}</div>` : ""}${st === 4 ? lineHTML(r, s, k) : ""}
        <div class="m-row"><button class="btn small" type="button" data-rm="back" ${st ? "" : "disabled"}>◀</button><span class="rm-steps">${[1, 2, 3, 4].map(i => `<i class="${i <= st ? "on" : ""}">${["🎯", "👀", "⛰️", "✂️"][i - 1]}</i>`).join("")}</span><button class="btn primary small" type="button" data-rm="next" ${st < 4 ? "" : "disabled"}>▶ ${st ? "Next step" : "Step by step"}</button><button class="btn small" type="button" data-rm="play">⏯ Play all</button><button class="btn small" type="button" data-rm="reset">↺ Start again</button></div>
        ${opt.rows === false ? "" : `<details ${opt.rowsOpen ? "open" : ""}><summary style="cursor:pointer;font-weight:800;margin-top:8px">📋 All the rows: this number rounded to every place</summary>${rowsHTML(p.w, p.f, k)}</details>`}`;
      const q = sel => host.querySelector(sel), on = (sel, fn) => { const b = q(sel); if (b) b.onclick = fn; };
      on('[data-rm="next"]', () => { st = Math.min(4, st + 1); draw(); }); on('[data-rm="back"]', () => { st = Math.max(0, st - 1); draw(); }); on('[data-rm="reset"]', () => { st = 0; draw(); });
      on('[data-rm="play"]', () => { st = 0; render(); timer = setInterval(() => { st++; render(); if (st >= 4) { clearInterval(timer); timer = null; } }, 2200); });
      on('[data-rm="less"]', () => { if (p.f.length > 1) { p.f = p.f.slice(0, -1); st = 0; draw(); } });
      on('[data-rm="more"]', () => { if (p.f.length < 6) { p.f += R(0, 9); st = 0; draw(); } });
      on('[data-rm="new"]', () => { p = { w: String(pick([R(0, 9), R(10, 99)])), f: String(R(1000, 99999)) }; k = R(0, 2); st = 0; draw(); });
      host.querySelectorAll("[data-rk]").forEach(b => b.onclick = () => { k = +b.dataset.rk; st = 0; draw(); });
      const inp = q('[data-rm="in"]'); if (inp) inp.onchange = () => { const n = parseS(inp.value); if (n && n.f) { p = n; st = 0; draw(); } else inp.value = s; }; };
    render(); return () => clearInterval(timer); }
  // the four steps side by side (for the "let's see why" box)
  const stepsRow = (s, k) => { const p = parseS(s), r = roundS(p.w, p.f, k); return `<div class="rm-row">${[1, 2, 3, 4].map(st => `<div class="rm-card"><b>${["🎯 Find the place", "👀 Next digit", "⛰️ Decide", "✂️ Cut off"][st - 1]}</b>${st === 3 ? hillSVG(r.dec) : tilesHTML(p.w, p.f, k, st, r)}<p style="margin:0;font-size:.92rem">${stageText(p.w, p.f, k, st, r)}</p></div>`).join("")}</div>`; };
  const longNum = () => { const w = pick([R(0, 9), R(10, 99), R(100, 999)]), n = R(3, 5); let f = ""; for (let i = 0; i < n; i++) f += R(0, 9); f = f.slice(0, -1) + R(1, 9); const k = R(0, Math.min(2, n - 2));
    if (Math.random() < .2) { const a = f.split(""); a[k ? k - 1 : 0] = "9"; if (k) a[k - 1] = "9"; a[k] = String(R(5, 9)); f = a.join(""); }     // sometimes a carry (9 going up)
    return { s: `${w}.${f}`, k }; };

  // ---------- 1. the first Learn step of "Rounding decimals" ----------
  const step = { id: "machine", e: "✂️", t: "Rounding long numbers step by step",
    teach: [
      { say: "10.3456 has lots of digits, but to round it to the nearest tenth only TWO digits matter: the tenths digit, and the one right after it. Press play and watch.", html: () => `<div id="rm1"></div>`, init: el => machine(el.querySelector("#rm1"), "10.3456", 1, { fixed: true, rows: false }) },
      { say: "Now 2.97 to the nearest tenth. The next digit is 7, so the 9 goes up. But 9 plus 1 is 10, so it carries: 2.97 becomes 3.0!", html: () => `<div id="rm2"></div>`, init: el => machine(el.querySelector("#rm2"), "2.97", 1, { fixed: true, rows: false }) },
      { say: "Add more digits or take some away. Watch the answer: it only changes when the NEXT digit changes. The digits after it never matter.", html: () => `<div id="rm3"></div>`, init: el => machine(el.querySelector("#rm3"), "10.3456", 1, { stage: 4 }) },
      { say: "One number, every place. Each row looks at a different next digit.", html: () => `<div id="rm4"></div>`, init: el => machine(el.querySelector("#rm4"), "10.3456", 0, { rowsOpen: true }) }],
    make: () => { const { s, k } = longNum(), p = parseS(s), r = roundS(p.w, p.f, k);
      return { skill: "round", kind: "type", q: `<p>Round <b class="m-big" style="display:inline">${s}</b> to the nearest <b>${PN[k]}</b>.</p>`, a: K.parse(r.res), show: r.res,
        why: `The ${k ? PN[k] + "s" : "ones"} digit is ${(p.w + p.f)[r.idx]}, the next digit is <b>${r.dec}</b> → ${r.up ? "up" : "stay"}. ${s} ≈ <b>${r.res}</b>.`, demo: () => stepsRow(s, k) }; } };
  if (L.dround.learn) L.dround.learn.unshift(step);
  K.Q.roundLong = step.make;   // long decimals (10.3456 → nearest tenth) for Practice and Tests

  // ---------- 2. Show me: the machine on top ----------
  const show0 = L.dround.show;
  L.dround.show = ctx => { show0(ctx); ctx.$("tab").insertAdjacentHTML("afterbegin", `<div class="m-box" style="margin-bottom:12px"><h2>✂️ Rounding Machine</h2><p class="m-hint">Type any number with lots of digits, pick a place, then press ▶. Use ➕ / ➖ to add or remove digits.</p><div id="rmS"></div></div>`); machine(ctx.$("rmS"), "10.3456", 1); };

  // ---------- 3. a game: tap the digit that decides ----------
  L.dround.games.unshift({ id: "decider", e: "👀", t: "Tap the decider", sub: "Tap the digit that decides the rounding, then say up or stay. 8 rounds.", run(c) { const { $ } = c; let round = 0, score = 0;
    const next = () => { if (round >= 8) return c.gameEnd("Tap the decider", score, () => this.run(c)); round++; const { s, k } = longNum(), p = parseS(s), r = roundS(p.w, p.f, k); let phase = 0, good = true;
      $("tab").innerHTML = `<div class="m-box"><div class="m-row" style="justify-content:space-between"><h2>👀 Tap the decider · ${round} of 8</h2><div class="m-score"><span>⭐ ${score}</span></div></div><p class="m-big" style="font-size:1.2rem">Round to the nearest <b>${PN[k]}</b>. <span id="dq">Which digit decides? Tap it!</span></p><div id="dt">${tilesHTML(p.w, p.f, k, 0, r)}</div><div class="m-row" id="dud" hidden><button class="btn" type="button" data-ud="stay">⬅️ It stays</button><button class="btn" type="button" data-ud="up">➡️ It goes up</button></div><div id="dw"></div></div>`;
      $("dt").querySelectorAll(".rm-t").forEach((t, i) => { t.style.cursor = "pointer"; t.onclick = () => { if (phase) return; phase = 1; const ok = i === r.idx + 1; good = ok;
        $("dt").innerHTML = tilesHTML(p.w, p.f, k, 2, r); $("dq").innerHTML = ok ? "✅ Yes, that one! Now: up or stay?" : `❌ It's the digit right after the ${k ? PN[k] + "s" : "ones"} digit: the <b>${r.dec}</b>. Up or stay?`; $("dud").hidden = false; }; });
      $("dud").onclick = e => { const b = e.target.closest("[data-ud]"); if (!b || phase !== 1) return; phase = 2; const ok = (b.dataset.ud === "up") === r.up; if (good && ok) score++;
        $("dud").hidden = true; $("dt").innerHTML = tilesHTML(p.w, p.f, k, 4, r);
        $("dw").innerHTML = `<p class="m-fb ${good && ok ? "ok" : "no"}">${ok ? "✅" : "❌"} ${r.dec} ${r.up ? "is 5–9 → up" : "is 0–4 → stay"}. ${s} ≈ <b>${r.res}</b>${good && ok ? " · +1 ⭐" : ""}</p><button class="btn primary" type="button" id="dN">${round < 8 ? "Next ▸" : "See my score"}</button>`; $("dN").onclick = next; }; };
    next(); } });
  K.roundMachine = machine;
})();
