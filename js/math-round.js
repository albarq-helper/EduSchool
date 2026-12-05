/* ✂️ Rounding Machine: rounding numbers with ANY number of decimal digits (10.3456 to the nearest tenth),
   step by step: 🎯 find the place → 👀 look at the next digit → ⛰️ the hill decides → ✂️ cut off the rest.
   ➕/➖ add or remove digits to see that only the NEXT digit matters. "All the rows" rounds one number to every place.
   Adds: the first Learn step and a Show me box in "Rounding decimals", and the game "Tap the decider". Works on digit strings. */
(function () {
  const K = window.MathKit, L = window.MathLessons, esc = K.esc, R = K.R, pick = K.pick;
  if (!L.dround) return;
  // ---------- places: any number of digits ----------
  // k = how many places after the point we round to: 1 = tenths … 12 = trillionths; 0 = whole number; −1 = tens, −2 = hundreds … −11 = hundred billions
  const DEC = ["tenth", "hundredth", "thousandth", "ten-thousandth", "hundred-thousandth", "millionth", "ten-millionth", "hundred-millionth", "billionth", "ten-billionth", "hundred-billionth", "trillionth", "ten-trillionth", "hundred-trillionth", "quadrillionth", "ten-quadrillionth", "hundred-quadrillionth", "quintillionth", "ten-quintillionth", "hundred-quintillionth"];
  const WH = ["ten", "hundred", "thousand", "ten thousand", "hundred thousand", "million", "ten million", "hundred million", "billion", "ten billion", "hundred billion", "trillion", "ten trillion", "hundred trillion", "quadrillion", "ten quadrillion", "hundred quadrillion", "quintillion", "ten quintillion"];
  const placeName = k => k > 0 ? DEC[k - 1] : k === 0 ? "whole number" : WH[-k - 1];
  const digitName = k => k > 0 ? DEC[k - 1] + "s" : k === 0 ? "ones" : WH[-k - 1] + "s";
  const WCOL = ["#2FA36B", "#2F6FD6", "#D64545", "#8E3B8E", "#D9A514", "#E8833A", "#1F6B4A"], DCOL = ["#2F6FD6", "#D64545", "#8E3B8E", "#0E8C8C", "#B8860B", "#C2185B"];
  const colOf = e => e >= 0 ? WCOL[e % WCOL.length] : DCOL[(-e - 1) % DCOL.length];      // e = place exponent: 0 ones, 1 tens, −1 tenths …
  const ON = WCOL[0], MAXD = 20;
  const parseS = s => { s = String(s || "").trim().replace(/\s/g, ""); if (/^\d{1,3}(,\d{3})+(\.\d*)?$/.test(s)) s = s.replace(/,/g, ""); else s = s.replace(",", ".");
    const m = s.match(/^(\d{1,20})(?:\.(\d{1,20}))?$/); return m ? { w: m[1].replace(/^0+(?=\d)/, ""), f: m[2] || "" } : null; };
  const group = w => w.replace(/\B(?=(\d{3})+(?!\d))/g, ",");                       // 1234567 → 1,234,567
  const show = (w, f) => group(w) + (f ? "." + f : "");
  const inc = arr => { const a = arr.slice(); let i = a.length - 1; for (;;) { if (i < 0) { a.unshift(1); return a; } a[i]++; if (a[i] < 10) return a; a[i] = 0; i--; } };
  const asNum = (arr, wl, k) => { const s = arr.join(""), W = s.slice(0, s.length - Math.max(k, 0)) || "0", F = k > 0 ? s.slice(s.length - k) : ""; return show(k < 0 ? W + "0".repeat(-k) : W, F); };
  // round the digit strings w.f to place k; returns everything the pictures need
  function roundS(w, f, k) { const digits = (w + f).split("").map(Number), idx = w.length - 1 + k, dec = idx + 1 < digits.length ? digits[idx + 1] : 0;
    const before = digits.slice(0, idx + 1), up = dec >= 5, after = up ? inc(before) : before.slice(), grew = after.length > before.length;
    const changed = new Set(); if (up) { for (let i = before.length - 1, j = after.length - 1; i >= 0; i--, j--) { if (after[j] !== before[i]) changed.add(i); } }
    const rest = digits.slice(idx + 1).join("");
    return { idx, dec, up, after, grew, changed, carry: changed.size > 1, res: asNum(after, 0, k), lo: asNum(before, 0, k), hi: asNum(inc(before), 0, k), frac: rest ? Number("0." + rest.slice(0, 15)) : 0 }; }
  const tilesHTML = (w, f, k, stage, r) => { const all = (w + f).split(""), idx = w.length - 1 + k;
    return `<div class="rm-tiles">${stage >= 4 && r.up && r.grew ? `<span class="rm-t" style="--c:${colOf(w.length)}"><b><span class="rm-up">1</span></b><small>new!</small></span>` : ""}${all.map((d, i) => { const e = w.length - 1 - i, c = colOf(e), tgt = i === idx, nxt = i === idx + 1, cut = stage >= 4 && i > idx;
        let shown = d; if (stage >= 4 && r.up && i <= idx) shown = String(r.after[i + (r.grew ? 1 : 0)]);
        if (stage >= 4 && cut && i < w.length) shown = "0";                       // rounding to tens, hundreds …: the whole-number digits after become 0
        const ch = stage >= 4 && r.changed.has(i);
        return `${i === w.length ? `<span class="rm-dot">.</span>` : ""}<span class="rm-t ${stage >= 1 && tgt ? "tgt" : ""} ${stage >= 2 && nxt ? "nxt" : ""} ${cut && i >= w.length ? "cut" : ""} ${cut && i < w.length ? "zero" : ""} ${stage >= 2 && i > idx + 1 ? "dim" : ""}" style="--c:${c}">${stage >= 1 && tgt ? `<i>🎯</i>` : stage >= 2 && nxt ? `<i>👀</i>` : ""}<b>${ch ? `<span class="rm-up">${shown}</span>` : shown}</b><small>${digitName(e > 0 ? -e : -e)}</small></span>`; }).join("")}</div>`; };
  // 🏙️ digit city: every digit is a building. Each place to the left is taller (×10), each place to the right is smaller (÷10).
  function skyline(w, f, k, stage, r) { const all = (w + f).split(""), idx = w.length - 1 + k, n = all.length, bw = n > 16 ? 22 : 30, gap = 5, pt = 14, H = 210, base = 230;
    const hOf = e => Math.max(5, Math.min(H, 62 * Math.pow(1.3, e)));
    const W_ = n * (bw + gap) + pt + 20, top = base - Math.max(...all.map((_, i) => hOf(w.length - 1 - i))) - 30; let x = 10, s = `<svg class="m-svg rm-city" viewBox="0 ${top} ${W_} ${base + 46 - top}" style="max-width:${Math.min(900, W_ * 1.4)}px" role="img" aria-label="Digit city">`;
    s += `<rect x="0" y="${base}" width="${W_}" height="4" fill="#3B4A63"/>`;
    all.forEach((d, i) => { if (i === w.length) { s += `<circle cx="${x + pt / 2 - 2}" cy="${base - 6}" r="5" fill="#1B2333"/>`; x += pt; }
      const e = w.length - 1 - i, h = hOf(e), c = colOf(e), cut = stage >= 4 && i > idx, tgt = stage >= 1 && i === idx, nxt = stage >= 2 && i === idx + 1, y = base - h;
      s += `<g opacity="${cut ? .18 : 1}"><rect x="${x}" y="${y}" width="${bw}" height="${h}" rx="3" fill="${c}" ${tgt ? 'stroke="#E0B84A" stroke-width="4"' : nxt ? 'stroke="#D64587" stroke-width="4"' : ""}/>`;
      const cols = 2, ww = (bw - 10) / cols, rows = Math.ceil(+d / cols), wh = Math.min(8, (h - 8) / Math.max(1, rows) - 3);   // windows: one per unit of the digit
      if (wh >= 2) for (let q = 0; q < +d; q++) s += `<rect x="${x + 4 + (q % cols) * (ww + 2)}" y="${y + 5 + Math.floor(q / cols) * (wh + 3)}" width="${ww}" height="${wh}" fill="#FFF6DA" opacity=".9"/>`;
      s += `<text x="${x + bw / 2}" y="${y - 5}" text-anchor="middle" font-size="${bw > 24 ? 15 : 12}" font-weight="800" fill="${c}">${d}</text></g>`;
      if (tgt || nxt) s += `<text x="${x + bw / 2}" y="${base + 22}" text-anchor="middle" font-size="16">${tgt ? "🎯" : "👀"}</text>`;
      x += bw + gap; });
    return s + `<text x="10" y="${base + 42}" font-size="12" font-weight="700" fill="#5A6478">⬅️ each step left: 10 times bigger · each step right: 10 times smaller ➡️</text></svg>`; }
  // the rounding hill: digits 0–4 roll back (stay), 5–9 roll forward (go up)
  function hillSVG(d) { const xs = [30, 70, 110, 150, 190, 250, 290, 330, 370, 410], ys = [150, 130, 105, 80, 55, 55, 80, 105, 130, 150];
    let s = `<svg class="m-svg" viewBox="0 0 440 190" style="max-width:440px" role="img" aria-label="Rounding hill"><path d="M10 165 Q220 -40 430 165 Z" fill="#E9F7EF" stroke="#2FA36B" stroke-width="3"/><text x="220" y="185" text-anchor="middle" font-size="12" font-weight="800" fill="#5A6478">0–4 roll back (stay) · 5–9 roll forward (go up)</text>`;
    xs.forEach((x, i) => { s += `<text x="${x}" y="${ys[i] + 26}" text-anchor="middle" font-size="16" font-weight="800" fill="${i < 5 ? "#2F6FD6" : "#D64545"}">${i}</text>`; });
    s += `<circle cx="${xs[d]}" cy="${ys[d] - 4}" r="13" fill="#E0B84A" stroke="#8A6100" stroke-width="2"/><text x="${xs[d]}" y="${ys[d] + 1}" text-anchor="middle" font-size="13" font-weight="800">${d}</text>`;
    s += `<text x="${d < 5 ? 40 : 400}" y="30" text-anchor="middle" font-size="26">${d < 5 ? "⬅️" : "➡️"}</text>`; return s + `</svg>`; }
  // a number line between the two neighbours (works for any length: the position comes from the digits after the place)
  function lineHTML(r, s) { const x0 = 40, x1 = 560, x = x0 + r.frac * (x1 - x0), mid = (x0 + x1) / 2, fs = Math.max(10, 16 - Math.max(0, r.hi.length - 10) * .6);
    return `<svg class="m-svg" viewBox="0 0 600 110" style="max-width:600px" role="img" aria-label="Number line"><line x1="${x0}" y1="62" x2="${x1}" y2="62" stroke="#3B4A63" stroke-width="3"/>
      ${[x0, x1].map((p, i) => `<line x1="${p}" y1="50" x2="${p}" y2="74" stroke="#3B4A63" stroke-width="3"/><text x="${p}" y="96" text-anchor="${i ? "end" : "start"}" font-size="${fs}" font-weight="800" fill="${(r.up ? i === 1 : i === 0) ? "#2FA36B" : "#3B4A63"}">${i ? r.hi : r.lo}</text>`).join("")}
      <line x1="${mid}" y1="52" x2="${mid}" y2="72" stroke="#D64545" stroke-width="3"/><text x="${mid}" y="88" text-anchor="middle" font-size="11" font-weight="800" fill="#D64545">halfway</text>
      <text x="${Math.min(520, Math.max(80, x))}" y="22" text-anchor="middle" font-size="${fs - 2}" font-weight="800" fill="#D64545">${esc(s)}</text><path d="M${x} 28 V56 M${x - 5} 50 L${x} 57 L${x + 5} 50" stroke="#D64545" stroke-width="3" fill="none"/></svg>`; }
  const stageText = (w, f, k, st, r) => { const all = w + f, t = all[r.idx], place = placeName(k), dn = digitName(k), s = show(w, f);
    return [`Round <b>${esc(s)}</b> to the nearest <b>${place}</b>. Press ▶ to go step by step.`,
      `🎯 <b>Step 1: find the ${dn} digit.</b> It is <b>${t}</b>. This is the digit that stays or goes up.`,
      `👀 <b>Step 2: look only at the next digit</b> to the right. It is <b>${r.dec}</b>. All the digits after it don't matter.`,
      `⛰️ <b>Step 3: the hill decides.</b> ${r.dec} is ${r.dec < 5 ? "0–4: it rolls back, so the " + t + " <b>stays " + t + "</b>" : "5–9: it rolls forward, so the " + t + " <b>goes up</b>" + (r.carry ? " (a 9 going up makes 10, so it carries to the next digit too!)" : "")}. On the number line, it is ${r.up ? "past" : "before"} halfway.`,
      `✂️ <b>Step 4: ${k > 0 ? "cut off everything after the " + dn + " digit" : k === 0 ? "cut off everything after the point" : "the digits after the " + dn + " digit become zeros, and the decimals are cut off"}.</b> ${esc(s)} ≈ <b class="m-big" style="display:inline">${r.res}</b>`][st]; };
  // "All the rows": the same number rounded to every place
  const placesOf = p => { const out = []; for (let k = -(p.w.length - 1); k <= Math.max(0, p.f.length - 1); k++) out.push(k); return out; };
  const rowsHTML = (p, k) => `<table class="m-t"><tr><th>Round to the nearest…</th><th>Next digit</th><th>Answer</th></tr>${placesOf(p).map(j => { const r = roundS(p.w, p.f, j); return `<tr style="${j === k ? "background:#FFF6DA;font-weight:800" : ""}"><td>${placeName(j)}</td><td>${r.dec} ${r.up ? "➡️ up" : "⬅️ stay"}</td><td><b>${r.res}</b></td></tr>`; }).join("")}</table>`;
  // the machine itself
  function machine(host, start, k0, opt) { opt = opt || {}; let p = parseS(start), k = k0 || 0, st = opt.stage || 0, timer = null, msg = "";
    const draw = () => { clearInterval(timer); timer = null; render(); };
    const render = () => { const ks = placesOf(p); if (!ks.includes(k)) k = ks.includes(1) ? 1 : 0; const r = roundS(p.w, p.f, k), s = show(p.w, p.f);
      host.innerHTML = `${opt.fixed ? "" : `<div class="m-row rm-ctrl"><input class="m-in" data-rm="in" value="${esc(s)}" inputmode="decimal" aria-label="number" style="width:min(100%,360px)"><button class="btn small" type="button" data-rm="new">🎲 New</button></div>
        <div class="m-row rm-ctrl" style="margin-top:6px"><span class="m-hint" style="margin:0">Before the point:</span><button class="btn small" type="button" data-rm="wmore">➕ digit</button><button class="btn small" type="button" data-rm="wless">➖</button><span class="m-hint" style="margin:0 0 0 10px">After the point:</span><button class="btn small" type="button" data-rm="more">➕ digit</button><button class="btn small" type="button" data-rm="less">➖</button></div>
        <div class="m-row" style="margin-top:6px"><label class="m-hint" style="margin:0">Round to the nearest <select data-rm="k" class="m-in sm" style="width:auto;font-size:1rem;padding:4px 8px">${ks.map(j => `<option value="${j}" ${j === k ? "selected" : ""}>${placeName(j)}</option>`).join("")}</select></label></div>`}
        ${msg ? `<p class="m-fb ok" style="margin:8px 0 0">${msg}</p>` : ""}
        ${opt.city === false ? "" : skyline(p.w, p.f, k, st, r)}
        ${tilesHTML(p.w, p.f, k, st, r)}
        <div class="m-teach" style="margin-top:6px"><span class="who">🧑‍🏫</span><p>${stageText(p.w, p.f, k, st, r)}</p><button class="m-say" type="button" data-say="${esc(stageText(p.w, p.f, k, st, r).replace(/<[^>]+>/g, ""))}" aria-label="Read aloud">🔊</button></div>
        ${st === 3 ? `<div class="m-row" style="align-items:center">${hillSVG(r.dec)}${lineHTML(r, s)}</div>` : ""}${st === 4 ? lineHTML(r, s) : ""}
        <div class="m-row"><button class="btn small" type="button" data-rm="back" ${st ? "" : "disabled"}>◀</button><span class="rm-steps">${[1, 2, 3, 4].map(i => `<i class="${i <= st ? "on" : ""}">${["🎯", "👀", "⛰️", "✂️"][i - 1]}</i>`).join("")}</span><button class="btn primary small" type="button" data-rm="next" ${st < 4 ? "" : "disabled"}>▶ ${st ? "Next step" : "Step by step"}</button><button class="btn small" type="button" data-rm="play">⏯ Play all</button><button class="btn small" type="button" data-rm="reset">↺ Start again</button></div>
        ${opt.rows === false ? "" : `<details ${opt.rowsOpen ? "open" : ""}><summary style="cursor:pointer;font-weight:800;margin-top:8px">📋 All the rows: this number rounded to every place</summary>${rowsHTML(p, k)}</details>`}`;
      msg = "";
      const q = sel => host.querySelector(sel), on = (sel, fn) => { const b = q(sel); if (b) b.onclick = fn; };
      on('[data-rm="next"]', () => { st = Math.min(4, st + 1); draw(); }); on('[data-rm="back"]', () => { st = Math.max(0, st - 1); draw(); }); on('[data-rm="reset"]', () => { st = 0; draw(); });
      on('[data-rm="play"]', () => { st = 0; render(); timer = setInterval(() => { st++; render(); if (st >= 4) { clearInterval(timer); timer = null; } }, 2200); });
      on('[data-rm="more"]', () => { if (p.f.length < MAXD) { const d = R(0, 9); p.f += d; msg = `➕ A new digit ${d} after the point, in the <b>${DEC[p.f.length - 1]}s</b> place: a tiny building on the right. It is worth only ${d ? "0." + "0".repeat(p.f.length - 1) + d : "0"}: smaller and smaller!`; st = 0; draw(); } });
      on('[data-rm="less"]', () => { if (p.f.length) { p.f = p.f.slice(0, -1); msg = "➖ The last digit after the point is gone. Did the rounding change?"; st = 0; draw(); } });
      on('[data-rm="wmore"]', () => { if (p.w.length < MAXD) { const d = R(1, 9); p.w = (p.w === "0" ? "" : String(d)) + (p.w === "0" ? String(d) : p.w); msg = p.w.length > 1 ? `➕ A new digit ${d} at the front, in the <b>${WH[p.w.length - 2]}s</b> place: a new, taller building on the left. Every other digit moved one place up, so the number is about <b>10 times bigger</b>!` : `➕ The whole number is now ${d}.`; k = Math.min(k, Math.max(0, p.f.length - 1)); st = 0; draw(); } });
      on('[data-rm="wless"]', () => { if (p.w.length > 1) { p.w = p.w.slice(1); msg = "➖ The first digit is gone: the number is about 10 times smaller."; } else { p.w = "0"; } st = 0; draw(); });
      on('[data-rm="new"]', () => { let f = ""; const n = R(3, 8); for (let i = 0; i < n; i++) f += R(0, 9); p = { w: String(pick([R(0, 9), R(10, 99), R(100, 9999), R(10000, 9999999)])), f }; k = R(0, 2); st = 0; draw(); });
      const ks2 = q('[data-rm="k"]'); if (ks2) ks2.onchange = () => { k = +ks2.value; st = 0; draw(); };
      const inp = q('[data-rm="in"]'); if (inp) inp.onchange = () => { const n = parseS(inp.value); if (n) { p = n; st = 0; draw(); } else inp.value = s; }; };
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
      return { skill: "round", kind: "type", q: `<p>Round <b class="m-big" style="display:inline">${s}</b> to the nearest <b>${placeName(k)}</b>.</p>`, a: K.parse(r.res.replace(/,/g, "")), show: r.res,
        why: `The ${digitName(k)} digit is ${(p.w + p.f)[r.idx]}, the next digit is <b>${r.dec}</b> → ${r.up ? "up" : "stay"}. ${s} ≈ <b>${r.res}</b>.`, demo: () => stepsRow(s, k) }; } };
  if (L.dround.learn) L.dround.learn.unshift(step);
  K.Q.roundLong = step.make;   // long decimals (10.3456 → nearest tenth) for Practice and Tests

  // ---------- 2. Show me: the machine on top ----------
  const show0 = L.dround.show;
  L.dround.show = ctx => { show0(ctx); ctx.$("tab").insertAdjacentHTML("afterbegin", `<div class="m-box" style="margin-bottom:12px"><h2>✂️ Rounding Machine</h2><p class="m-hint">Type any number with lots of digits, pick a place, then press ▶. Use ➕ / ➖ to add or remove digits.</p><div id="rmS"></div></div>`); machine(ctx.$("rmS"), "10.3456", 1); };

  // ---------- 3. a game: tap the digit that decides ----------
  L.dround.games.unshift({ id: "decider", e: "👀", t: "Tap the decider", sub: "Tap the digit that decides the rounding, then say up or stay. 8 rounds.", run(c) { const { $ } = c; let round = 0, score = 0;
    const next = () => { if (round >= 8) return c.gameEnd("Tap the decider", score, () => this.run(c)); round++; const { s, k } = longNum(), p = parseS(s), r = roundS(p.w, p.f, k); let phase = 0, good = true;
      $("tab").innerHTML = `<div class="m-box"><div class="m-row" style="justify-content:space-between"><h2>👀 Tap the decider · ${round} of 8</h2><div class="m-score"><span>⭐ ${score}</span></div></div><p class="m-big" style="font-size:1.2rem">Round to the nearest <b>${placeName(k)}</b>. <span id="dq">Which digit decides? Tap it!</span></p><div id="dt">${tilesHTML(p.w, p.f, k, 0, r)}</div><div class="m-row" id="dud" hidden><button class="btn" type="button" data-ud="stay">⬅️ It stays</button><button class="btn" type="button" data-ud="up">➡️ It goes up</button></div><div id="dw"></div></div>`;
      $("dt").querySelectorAll(".rm-t").forEach((t, i) => { t.style.cursor = "pointer"; t.onclick = () => { if (phase) return; phase = 1; const ok = i === r.idx + 1; good = ok;
        $("dt").innerHTML = tilesHTML(p.w, p.f, k, 2, r); $("dq").innerHTML = ok ? "✅ Yes, that one! Now: up or stay?" : `❌ It's the digit right after the ${digitName(k)} digit: the <b>${r.dec}</b>. Up or stay?`; $("dud").hidden = false; }; });
      $("dud").onclick = e => { const b = e.target.closest("[data-ud]"); if (!b || phase !== 1) return; phase = 2; const ok = (b.dataset.ud === "up") === r.up; if (good && ok) score++;
        $("dud").hidden = true; $("dt").innerHTML = tilesHTML(p.w, p.f, k, 4, r);
        $("dw").innerHTML = `<p class="m-fb ${good && ok ? "ok" : "no"}">${ok ? "✅" : "❌"} ${r.dec} ${r.up ? "is 5–9 → up" : "is 0–4 → stay"}. ${s} ≈ <b>${r.res}</b>${good && ok ? " · +1 ⭐" : ""}</p><button class="btn primary" type="button" id="dN">${round < 8 ? "Next ▸" : "See my score"}</button>`; $("dN").onclick = next; }; };
    next(); } });
  K.roundMachine = machine;
})();
