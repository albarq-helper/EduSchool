/* 🔢 Math · Unit 1 · Whole numbers to millions (plain whole numbers, not thousandths).
   Place value to millions (abacus, disks, words, expanded form) · Powers of 10 · Comparing, ordering & patterns · Rounding.
   Colours follow the booklet's abacus: M dark green, HTh orange, TTh yellow, Th purple, H red, T blue, O green. */
(function () {
  const K = window.MathKit, esc = K.esc, R = K.R, pick = K.pick, shuffle = K.shuffle;
  const WP = [
    { k: "M", v: 1e6, name: "millions", one: "million", short: "M", c: "#1F6B4A", lab: "1,000,000" },
    { k: "HTh", v: 1e5, name: "hundred thousands", one: "hundred thousand", short: "HTh", c: "#E8833A", lab: "100,000" },
    { k: "TTh", v: 1e4, name: "ten thousands", one: "ten thousand", short: "TTh", c: "#D9A514", lab: "10,000" },
    { k: "Th", v: 1e3, name: "thousands", one: "thousand", short: "Th", c: "#8E3B8E", lab: "1,000" },
    { k: "H", v: 100, name: "hundreds", one: "hundred", short: "H", c: "#D64545", lab: "100" },
    { k: "T", v: 10, name: "tens", one: "ten", short: "T", c: "#2F6FD6", lab: "10" },
    { k: "O", v: 1, name: "ones", one: "one", short: "O", c: "#2FA36B", lab: "1" }];
  const wfmt = n => Number(n).toLocaleString("en-US");
  const wparse = s => { s = String(s || "").replace(/[,\s]/g, ""); return /^\d{1,10}$/.test(s) ? +s : null; };
  const wd = n => WP.map(p => ({ p, d: Math.floor(n / p.v) % 10 }));
  const w999 = n => { const O = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"], T = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
    if (n < 20) return O[n]; if (n < 100) return T[Math.floor(n / 10)] + (n % 10 ? "-" + O[n % 10] : ""); return O[Math.floor(n / 100)] + " hundred" + (n % 100 ? " " + w999(n % 100) : ""); };
  // 5,844,601 → five million, eight hundred forty-four thousand, six hundred one (commas between groups, like the booklet)
  const wwords = n => { if (!n) return "zero"; const b = Math.floor(n / 1e9), m = Math.floor(n / 1e6) % 1000, t = Math.floor(n / 1000) % 1000, r = n % 1000;
    return [b && w999(b) + " billion", m && w999(m) + " million", t && w999(t) + " thousand", r && w999(r)].filter(Boolean).join(", "); };
  const wexp = n => wd(n).filter(x => x.d).map(x => x.d * x.p.v);
  const wused = n => { const D = wd(n); let st = D.findIndex(x => x.d); if (st < 0) st = 6; return D.slice(st).map((x, j) => Object.assign({ i: st + j }, x)); };
  const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹", sup = n => String(n).split("").map(c => SUP[+c]).join(""), pow = n => "10" + sup(n);
  const W = (q, extra) => Object.assign({ parse: wparse, fmt: wfmt }, q, extra || {});

  // ---- pictures ----
  function abacusSVG(n, opt) { opt = opt || {}; const cols = opt.cols || (n >= 1e6 || opt.seven ? WP : WP.slice(1)), gap = 62, W_ = cols.length * gap + 30, H = 250, base = 200, bh = 11;
    let s = `<svg class="m-svg" viewBox="0 0 ${W_} ${H}" role="img" aria-label="Place value abacus" style="max-width:${cols.length * 64 + 40}px">`;
    cols.forEach((p, i) => { const x = 15 + gap / 2 + i * gap, d = opt.counts ? opt.counts[p.k] : Math.floor(n / p.v) % 10;
      s += `<line x1="${x}" y1="22" x2="${x}" y2="${base}" stroke="#C9A36A" stroke-width="5" stroke-linecap="round"/>`;
      for (let b = 0; b < d; b++) s += `<ellipse cx="${x}" cy="${base - 8 - b * (bh + 2)}" rx="20" ry="${bh / 2 + 1}" fill="${p.c}" stroke="rgba(0,0,0,.25)"/>`;
      if (opt.numbers) s += `<text x="${x}" y="16" text-anchor="middle" font-size="14" font-weight="800" fill="${p.c}">${d}</text>`; });
    s += `<rect x="6" y="${base}" width="${W_ - 12}" height="34" rx="6" fill="#9B1C1C"/>`;
    cols.forEach((p, i) => { s += `<text x="${15 + gap / 2 + i * gap}" y="${base + 22}" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">${p.short}</text>`; });
    return s + `</svg>`; }
  function wdisksSVG(n) { const D = wused(n), r = 21, colW = 96, rows = 5, h = 50 + rows * (2 * r + 5) + 8, W_ = D.length * colW;
    let s = `<svg class="m-svg" viewBox="0 0 ${W_} ${h}" role="img" aria-label="Place value disks" style="max-width:${D.length * 100}px">`;
    D.forEach((x, ci) => { const cx0 = ci * colW + colW / 2; s += `<rect x="${ci * colW + 4}" y="4" width="${colW - 8}" height="${h - 8}" rx="12" fill="${x.p.c}" fill-opacity=".07" stroke="${x.p.c}" stroke-opacity=".35"/><text x="${cx0}" y="24" text-anchor="middle" font-size="12" font-weight="800" fill="${x.p.c}">${x.p.short}</text>`;
      for (let i = 0; i < x.d; i++) { const cx = cx0 + (i % 2 ? r + 2 : -(r + 2)), cy = 50 + Math.floor(i / 2) * (2 * r + 5);
        s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${x.p.c}"/><circle cx="${cx}" cy="${cy}" r="${r - 3}" fill="none" stroke="#fff" stroke-opacity=".5"/><text x="${cx}" y="${cy + 3.5}" text-anchor="middle" font-size="${x.p.lab.length > 5 ? 7 : 9.5}" font-weight="800" fill="#fff">${x.p.lab}</text>`; } });
    return s + `</svg>`; }
  const warrows = (n, show) => `<div class="m-arw">${wused(n).map(x => `<span class="m-tile" style="--c:${x.p.c}"><b>${x.d}</b><small>${x.p.short}</small><i>↓</i><em>${show ? wfmt(x.d * x.p.v) : "?"}</em></span>`).join("")}</div>`;
  const wHL = (n, idx) => { const s = wfmt(n); let k = -1; const D = wused(n); return [...s].map(ch => ch === "," ? "," : (k++, `<span${D[k].i === idx ? ' class="m-hl"' : ""}>${ch}</span>`)).join(""); };
  const barHTML = (rows, max) => `<div class="m-bars2">${rows.map(r => `<div class="m-bar2" style="width:${Math.max(18, r.v / max * 100)}%;--c:${r.c};${r.dash ? "border-style:dashed;background:transparent" : ""}"><span>${r.t}</span></div>`).join("")}</div>`;

  // ---- random numbers ----
  const rndN = (lo, hi) => { for (;;) { const n = R(lo, hi); if (wd(n).filter(x => x.d).length >= 3) return n; } };
  const rndZ = () => { const n = rndN(100000, 9999999); return Math.random() < .5 ? n - (Math.floor(n / pick([10, 1000, 10000])) % 10) * pick([10, 1000, 10000]) : n; }; // sometimes with zeros inside
  function nearW(n) { const s = String(n), out = new Set(); // numbers that are easy to confuse with n
    for (let t = 0; t < 30 && out.size < 6; t++) { const a = s.split(""), i = R(0, a.length - 2); if (Math.random() < .5) { if (a[i] !== a[i + 1]) { [a[i], a[i + 1]] = [a[i + 1], a[i]]; } }
      else { const j = R(0, a.length - 1); a[j] = String((+a[j] + R(1, 9)) % 10); } const v = +a.join(""); if (v !== n && String(v).length === s.length) out.add(v); }
    const th = Math.floor(n / 1000) % 1000, r = n % 1000; if (th !== r && n >= 1000) out.add(n - th * 1000 - r + r * 1000 + th);
    if (n % 1000 >= 100 && n % 1000 % 100 < 10) out.add(n - n % 1000 + (Math.floor(n % 1000 / 100) * 10 + n % 10)); // 601 → 61: a lost zero
    out.delete(n); return shuffle([...out]); }
  const wcmpWhy = (a, b) => { if (a === b) return `They are the same number: <b>${wfmt(a)} = ${wfmt(b)}</b>.`; const la = String(a).length, lb = String(b).length, sg = a > b ? ">" : "<";
    if (la !== lb) return `${wfmt(a)} has ${la} digits and ${wfmt(b)} has ${lb}. With whole numbers, more digits means bigger: <b>${wfmt(a)} ${sg} ${wfmt(b)}</b>.`;
    const da = wd(a), db = wd(b); for (let i = 0; i < 7; i++) if (da[i].d !== db[i].d) return `Same number of digits. Look from the left: the first difference is in the <b>${da[i].p.name}</b> place: ${da[i].d} ${da[i].d > db[i].d ? ">" : "<"} ${db[i].d}. So <b>${wfmt(a)} ${sg} ${wfmt(b)}</b>.`;
    return ""; };
  function wfamily(k) { for (;;) { const n = rndN(100000, 9999999), s = new Set([n]); for (let t = 0; t < 20 && s.size < k; t++) { const p = pick([1e5, 1e4, 1e3, 100, 10]), v = n + pick([-1, 1]) * R(1, 9) * p; if (v > 9999 && v < 1e7) s.add(v); } if (s.size === k) return shuffle([...s]); } }
  const RPW = { 100: ["the nearest hundred", "tens"], 1000: ["the nearest thousand", "hundreds"], 10000: ["the nearest ten thousand", "thousands"], 100000: ["the nearest hundred thousand", "ten thousands"], 1000000: ["the nearest million", "hundred thousands"] };
  const wround = (n, v) => Math.floor((n + v / 2) / v) * v, wdec = (n, v) => Math.floor((n % v) / (v / 10));
  const wroundWhy = (n, v) => { const d = wdec(n, v), r = wround(n, v); return `To round to ${RPW[v][0]}, look at the <b>${RPW[v][1]}</b> digit: <b>${d}</b>. ${d >= 5 ? "5 or more → round <b>up</b>" : "4 or less → round <b>down</b>"}. ${wfmt(n)} ≈ <b>${wfmt(r)}</b>.`; };
  const rndRW = v => { for (;;) { let n = R(Math.max(v, 10000), 9999999); if (Math.random() < .2) n = n - n % v + v / 2 + R(0, v / 10 - 1); if (n % v && n < 1e7) return n; } };

  // ---- question makers ----
  Object.assign(K.Q, {
    wabacus() { const n = Math.random() < .5 ? rndN(100000, 999999) : rndN(1000000, 9999999); return W({ skill: "wread", kind: "type", q: `<p>What number does the place value abacus show?</p>${abacusSVG(n, { seven: n >= 1e6 })}`, a: n, why: `${wexp(n).map(wfmt).join(" + ")} = <b>${wfmt(n)}</b>` }); },
    wdisks() { const n = rndN(10000, 9999999); return W({ skill: "wread", kind: "type", q: `<p>What number do these place value disks show?</p>${wdisksSVG(n)}`, a: n, why: `${wexp(n).map(wfmt).join(" + ")} = <b>${wfmt(n)}</b>` }); },
    wwordsMC() { const n = rndZ(), right = wwords(n), opts = shuffle([right, ...nearW(n).slice(0, 3).map(wwords)]);
      return { skill: "wwords", kind: "mc", q: `<p>Which is the word form of <b>${wfmt(n)}</b>?</p>`, a: right, opts, why: `Read each group of three digits, then say its name (million, thousand): <b>${right}</b>.` }; },
    wread() { const n = rndZ(); return W({ skill: "wwords", kind: "type", q: `<p>Write in numerals:</p><p class="m-big" style="font-size:1.2rem">${wwords(n)}</p>`, a: n, why: `<b>${wfmt(n)}</b>. Every group after “million” or “thousand” needs 3 digits, so write zeros in the empty places.` }); },
    wexpand() { const n = rndZ(), parts = wexp(n); return W({ skill: "wexpand", kind: "multi", q: `<p>Write the value of each digit (expanded form):</p>${warrows(n, false)}<p class="m-big" style="font-size:1.1rem;flex-wrap:wrap">${wfmt(n)} = ${parts.map((x, i) => `<input class="m-in sm" style="width:118px" data-part="${i}" inputmode="numeric" aria-label="value ${i + 1}">`).join(" + ")}</p>`, a: parts, why: `${wfmt(n)} = <b>${parts.map(wfmt).join(" + ")}</b>` }); },
    wdigit() { const n = rndN(1000000, 9999999), opts0 = wd(n).map((x, i) => ({ x, i })).filter(o => o.x.d && o.x.p.v >= 10), o = pick(opts0), a = o.x.d * o.x.p.v;
      const vals = [a, ...shuffle([10, 100, 1000, 1e4, 1e5, 1e6].map(v => o.x.d * v).filter(v => v !== a)).slice(0, 3)];
      return { skill: "wexpand", kind: "mc", q: `<p>What is the value of the <b>highlighted</b> digit?</p><p class="m-num">${wHL(n, o.i)}</p>`, a: wfmt(a), opts: shuffle(vals.map(wfmt)), why: `The ${o.x.d} is in the <b>${o.x.p.name}</b> place, so it is worth <b>${wfmt(a)}</b>.` }; },
    wmystery() { const n = (() => { for (;;) { let n = 0; const ps = shuffle(WP.slice()).slice(0, R(2, 4)); ps.forEach(p => n += R(1, 9) * p.v); if (n >= 1e5) return n; } })(), D = wused(n).filter(x => x.d);
      return W({ skill: "wread", kind: "type", q: `<p>A mystery number has ${D.map(x => `<b>${x.d}</b> in the ${x.p.name} place`).join(", ")}, and <b>0</b> in all other places. Write it in numerals.</p>`, a: n, why: `${wexp(n).map(wfmt).join(" + ")} = <b>${wfmt(n)}</b> (${wwords(n)})` }); },
    // ---- powers of 10 ----
    pexp() { const n = R(2, 7), a = pow(n), opts = shuffle([a, pow(n + 1), pow(n - 1), `${n}${sup(1)}${sup(0)}`]);
      return { skill: "pow", kind: "mc", q: `<p>Write in exponent form:</p><p class="m-big">${Array(n).fill("10").join(" × ")}</p>`, a, opts, why: `10 is multiplied ${n} times, so the exponent is ${n}: <b>${a}</b> = ${wfmt(10 ** n)} (${wwords(10 ** n)}).` }; },
    pval() { const n = R(1, 7); return W({ skill: "pow", kind: "type", q: `<p>Write in standard form:</p><p class="m-num">${pow(n)}</p>`, a: 10 ** n, why: `${pow(n)} is 1 followed by <b>${n}</b> zero${n > 1 ? "s" : ""}: <b>${wfmt(10 ** n)}</b>.` }); },
    pword() { const n = R(1, 7), a = wwords(10 ** n), opts = shuffle([...new Set([a, wwords(10 ** (n + 1)), wwords(10 ** Math.max(0, n - 1)), wwords(10 ** (n + 2))])]);
      return { skill: "pow", kind: "mc", q: `<p>What is <b>${pow(n)}</b> in words?</p>`, a, opts, why: `${pow(n)} = ${wfmt(10 ** n)} = <b>${a}</b>.` }; },
    pmul() { const a = pick([R(2, 9), R(2, 9), R(10, 99), R(100, 150)]), n = R(1, a < 10 ? 6 : a < 100 ? 5 : 4), v = a * 10 ** n;
      return W({ skill: "pmul", kind: "type", q: `<p>Find the value:</p><p class="m-num">${a} × ${pow(n)}</p>`, a: v, why: `× ${pow(n)} means × ${wfmt(10 ** n)}: write ${a} and add <b>${n}</b> zero${n > 1 ? "s" : ""}: <b>${wfmt(v)}</b>.` }); },
    pfind() { const a = pick([R(2, 9), R(11, 99), R(100, 150)]), n = R(1, a < 10 ? 6 : 4), v = a * 10 ** n;
      return { skill: "pmul", kind: "type", q: `<p>Find the missing exponent:</p><p class="m-big">${a} × 10<sup><input class="m-in sm" id="qIn" style="width:60px" inputmode="numeric" aria-label="exponent"></sup> = ${wfmt(v)}</p>`, inline: true, parse: wparse, fmt: String, a: n, why: `${wfmt(v)} is ${a} followed by ${n} zero${n > 1 ? "s" : ""}, so the exponent is <b>${n}</b>.` }; },
    pwhich() { const d = R(1, 9), n = R(2, 6), t = d * 10 ** n, ways = [[d, n], [d * 10, n - 1], [d * 100, n - 2]].filter(x => x[1] >= 1), [a0, n0] = pick(ways), right = `${a0} × ${pow(n0)}`;
      const wrong = shuffle([[a0, n0 + 1], [a0, n0 - 1], [a0 * 10, n0], [a0 * 10, n0 + 1], [d + 1, n]].filter(([a, e]) => e >= 1 && a * 10 ** e !== t)).slice(0, 3).map(([a, e]) => `${a} × ${pow(e)}`);
      return { skill: "pmul", kind: "mc", q: `<p>Which is equal to <b>${wfmt(t)}</b>?</p>`, a: right, opts: shuffle([right, ...new Set(wrong)]), why: `${right} = ${a0} followed by ${n0} zero${n0 > 1 ? "s" : ""} = <b>${wfmt(t)}</b>.` }; },
    // ---- comparing, ordering & patterns ----
    wcmp() { const t = R(1, 5); let a, b;
      if (t === 1) { a = rndN(100000, 999999); b = rndN(1000000, 9999999); }
      else if (t === 2) { a = rndN(1000000, 9999999); const p = pick([1e6, 1e5, 1e4]); b = a + pick([-1, 1]) * R(1, 3) * p; if (b < 1e6 || b > 9999999) b = a - p / 10; }
      else if (t === 3) { a = rndN(100000, 9999999); b = a + pick([-1, 1]) * R(1, 9) * pick([10, 100, 1000]); }
      else if (t === 4) { a = rndN(1000000, 9999999); const s = String(a).split(""); const i = R(1, 5); [s[i], s[i + 1]] = [s[i + 1], s[i]]; b = +s.join(""); if (a === b) b = a + 10; }
      else { a = rndN(100000, 9999999); b = Math.random() < .5 ? a : a + 1; }
      if (Math.random() < .5) [a, b] = [b, a]; const sg = a > b ? ">" : a < b ? "<" : "=";
      return { skill: "wcmp", kind: "mc", q: `<p>Which sign goes in the box?</p><p class="m-num" style="font-size:1.9rem">${wfmt(a)} <span style="display:inline-block;width:44px;height:44px;border:3px solid var(--rule);border-radius:10px;vertical-align:middle"></span> ${wfmt(b)}</p>`, a: sg, opts: [">", "<", "="], why: wcmpWhy(a, b) }; },
    wext() { const arr = wfamily(3), big = Math.random() < .5, a = big ? Math.max(...arr) : Math.min(...arr);
      return { skill: "wcmp", kind: "mc", q: `<p>Which is the <b>${big ? "greatest" : "smallest"}</b> number?</p>`, a: wfmt(a), opts: arr.map(wfmt), why: `From smallest to greatest: ${arr.slice().sort((x, y) => x - y).map(wfmt).join(" < ")}.` }; },
    worder() { const arr = wfamily(4), down = Math.random() < .5, s = arr.slice().sort((x, y) => down ? y - x : x - y);
      return { skill: "wcmp", kind: "build", q: `<p>Arrange from the <b>${down ? "greatest to the smallest" : "smallest to the greatest"}</b>: tap them in order.</p>`, tiles: arr.map(wfmt), a: s.map(wfmt).join(" "), show: s.map(wfmt).join(down ? " > " : " < "), why: `Compare place by place from the left: <b>${s.map(wfmt).join(down ? " > " : " < ")}</b>.` }; },
    wpop() { const a = rndN(1000000, 9999999), s = String(a).split(""), i = R(1, 5); let b; if (s[i] !== s[i + 1]) { [s[i], s[i + 1]] = [s[i + 1], s[i]]; b = +s.join(""); } else b = a + R(1, 9) * 1000;
      const A = pick(["Country A", "City A", "School A"]), B = A.replace("A", "B"), what = A.startsWith("School") ? "number of students" : "population", big = a > b ? A : B;
      return { skill: "wcmp", kind: "mc", q: `<p>${A} has a ${what} of <b>${wfmt(a)}</b>. ${B} has a ${what} of <b>${wfmt(b)}</b>. Which has more?</p>`, a: big, opts: [A, B], why: wcmpWhy(a, b) + ` So <b>${big}</b> has more.` }; },
    wbar() { const T = R(30, 990) * 10000 + pick([0, 0, 80, 500]), D = R(5, Math.floor(T / 30000)) * 10000, G = T - D, ask = pick(["diff", "diff", "total"]);
      const bars = barHTML(ask === "diff" ? [{ v: T, t: `Target value (${wfmt(T)})`, c: "#2F6FD6" }, { v: G, t: `Given part (${wfmt(G)})`, c: "#D64545" }] : [{ v: T, t: `Total = ?`, c: "#2F6FD6", dash: true }, { v: G, t: `Part (${wfmt(G)})`, c: "#D64545" }, { v: D, t: `Other part (${wfmt(D)})`, c: "#2FA36B" }], T);
      return W({ skill: "wbar", kind: "type", q: `<p>${ask === "diff" ? "Look at the bar model. What is the <b>difference</b>?" : "Look at the bar model. What is the <b>total</b>?"}</p>${bars}`, a: ask === "diff" ? D : T, why: ask === "diff" ? `Difference = target − part = ${wfmt(T)} − ${wfmt(G)} = <b>${wfmt(D)}</b>.` : `Total = ${wfmt(G)} + ${wfmt(D)} = <b>${wfmt(T)}</b>.` }); },
    wseq() { for (;;) { const step = pick([1e4, 1e5, 1e6, R(2, 30) * 1000, R(11, 150) * 1e4, R(12, 25) * 1e5]) * pick([1, 1, -1]), start = rndN(10000, 9000000), seq = [0, 1, 2, 3, 4].map(i => start + i * step);
        if (seq.some(v => v <= 0 || v >= 1e7)) continue; const miss = pick([1, 2, 3, 4]), up = step > 0;
        return W({ skill: "wseq", kind: "type", q: `<p>Find the missing number in the ticket sequence:</p><p class="m-tix">${seq.map((v, i) => `<span class="${i === miss ? "q" : ""}">${i === miss ? "?" : wfmt(v)}</span>`).join("<b>→</b>")}</p>`, a: seq[miss], why: `Each ticket is <b>${wfmt(Math.abs(step))} ${up ? "more" : "less"}</b> than the one before. ${wfmt(seq[miss - 1])} ${up ? "+" : "−"} ${wfmt(Math.abs(step))} = <b>${wfmt(seq[miss])}</b>.` }); } },
    wmore() { const n = rndN(100000, 9000000), d = pick([R(1, 9) * 1e4, R(1, 9) * 1e5, R(11, 45) * 1e4, R(11, 37) * 1e5]), more = Math.random() < .5 || n - d < 0, a = more ? n + d : n - d;
      if (a >= 1e7) return this.wmore(); return W({ skill: "wseq", kind: "type", q: `<p class="m-big" style="font-size:1.2rem">${wfmt(d)} ${more ? "more" : "less"} than ${wfmt(n)} is…</p>`, a, why: `“${more ? "More than" : "Less than"}” means ${more ? "add" : "subtract"}: ${wfmt(n)} ${more ? "+" : "−"} ${wfmt(d)} = <b>${wfmt(a)}</b>.` }); },
    // ---- rounding ----
    wroundQ() { const v = pick([100, 1000, 10000, 100000, 1e6]), n = rndRW(v), r = wround(n, v); return W({ skill: "wround", kind: "type", q: `<p>Round <b>${wfmt(n)}</b> to ${RPW[v][0]}.</p>`, a: r, why: wroundWhy(n, v) }); },
    wcloser() { const v = pick([100, 1000, 10000, 100000, 1e6]), n = rndRW(v), lo = n - n % v, hi = lo + v, r = wround(n, v);
      return { skill: "wround", kind: "mc", q: `<p><b>${wfmt(n)}</b> rounded to ${RPW[v][0]} is…</p>${K.lineSVG(lo, v / 10, [{ v: n }], { mid: true, fmt: wfmt })}`, a: wfmt(r), opts: [wfmt(lo), wfmt(hi)], why: wroundWhy(n, v) }; },
    wbranch() { const n = rndN(1000000, 9999999), vs = shuffle([100, 1000, 10000, 100000, 1e6]).slice(0, 3).sort((a, b) => a - b), a = vs.map(v => wround(n, v));
      return W({ skill: "wround", kind: "multi", q: `<p>Complete the branch diagram:</p>${K.branchHTML(wfmt(n), vs.map((v, i) => `<input class="m-in sm" style="width:120px" data-part="${i}" inputmode="numeric" aria-label="${RPW[v][0]}"> to ${RPW[v][0]}`))}`, a, show: a.map(wfmt).join(" · "), why: vs.map(v => `${RPW[v][0]}: ${RPW[v][1]} digit ${wdec(n, v)} → <b>${wfmt(wround(n, v))}</b>`).join("<br>") }); },
    wrword() { const T = [[`The population of a city is <b>X</b>. Round the population to the nearest hundred thousand.`, 1e5], [`The land area of a country is <b>X</b> sq km. Round it to the nearest million.`, 1e6], [`A stadium sold <b>X</b> tickets this year. Round to the nearest thousand.`, 1000], [`A company made <b>X</b> riyals. Round to the nearest ten thousand.`, 1e4], [`A library has <b>X</b> books. Round to the nearest hundred.`, 100]], [t, v] = pick(T), n = rndRW(v);
      return W({ skill: "wrword", kind: "type", q: `<p>${t.replace("X", wfmt(n))}</p>`, a: wround(n, v), why: wroundWhy(n, v) }); },
  });

  // ================= the lessons =================
  const box = (title, hint, body, first) => `<div class="m-box"${first ? "" : ' style="margin-top:12px"'}><h2>${title}</h2>${hint ? `<p class="m-hint">${hint}</p>` : ""}${body}</div>`;
  const sayBtn = t => `<button class="m-say" type="button" data-say="${esc(t)}" aria-label="Say it">🔊</button>`;
  function abacusTool(el, cnt, onChange) { // interactive abacus: ＋ / − on each rod, 10 beads join into 1 bead on the next rod
    const draw = msg => { const n = WP.reduce((a, p) => a + cnt[p.k] * p.v, 0);
      el.innerHTML = `<div style="max-width:480px">${abacusSVG(n, { counts: cnt, seven: true, numbers: true }).replace(/style="max-width:[^"]*"/, 'style="max-width:none;width:100%"')}<div class="m-abtn">${WP.map(p => `<span><button type="button" data-ab="${p.k}|1" style="--c:${p.c}" aria-label="add a bead to ${p.name}">＋</button><button type="button" data-ab="${p.k}|-1" style="--c:${p.c}" aria-label="take a bead from ${p.name}">−</button></span>`).join("")}</div></div>`;
      onChange(n, msg); };
    el.onclick = e => { const b = e.target.closest("[data-ab]"); if (!b) return; const [k, d] = b.dataset.ab.split("|"), i = WP.findIndex(p => p.k === k); let msg = ""; cnt[k] += +d;
      if (cnt[k] > 9) { if (i > 0) { cnt[k] -= 10; cnt[WP[i - 1].k]++; msg = `🔁 10 beads of ${WP[i].lab} = 1 bead of ${WP[i - 1].lab}!`; } else cnt[k] = 9; }
      if (cnt[k] < 0) { if (i > 0 && cnt[WP[i - 1].k] > 0) { cnt[WP[i - 1].k]--; cnt[k] += 10; msg = `🔁 1 bead of ${WP[i - 1].lab} was changed into 10 beads of ${WP[i].lab}.`; } else cnt[k] = 0; }
      draw(msg); };
    draw(); return draw; }
  const countsOf = n => Object.fromEntries(WP.map(p => [p.k, Math.floor(n / p.v) % 10]));
  function matchGame(c, name, pairs) { const { $ } = c; let sel = null, miss = 0, done = 0; const right = shuffle(pairs.map((p, i) => i));
    $("tab").innerHTML = `<div class="m-box"><div class="m-row" style="justify-content:space-between"><h2>🔗 ${esc(name)}</h2><div class="m-score"><span id="mmS">❌ 0</span></div></div><p class="m-hint">Tap one on the left, then its partner on the right.</p>
      <div class="m-match"><div>${pairs.map((p, i) => `<button class="m-opt" type="button" data-l="${i}">${esc(p[0])}</button>`).join("")}</div><div>${right.map(i => `<button class="m-opt" type="button" data-r="${i}" style="font:700 .95rem var(--f-body)">${esc(pairs[i][1])}</button>`).join("")}</div></div></div>`;
    $("tab").querySelector(".m-match").onclick = e => { const l = e.target.closest("[data-l]"), r = e.target.closest("[data-r]");
      if (l && !l.disabled) { $("tab").querySelectorAll("[data-l]").forEach(x => x.style.outline = ""); sel = l; l.style.outline = "3px solid #2F6FD6"; return; }
      if (!r || r.disabled || !sel) return;
      if (r.dataset.r === sel.dataset.l) { [r, sel].forEach(x => { x.classList.add("ok"); x.disabled = true; x.style.outline = ""; }); sel = null; if (++done === pairs.length) setTimeout(() => c.gameEnd(name, Math.max(1, pairs.length - miss), () => matchGame(c, name, pairs)), 700); }
      else { miss++; $("mmS").textContent = `❌ ${miss}`; r.classList.add("no"); setTimeout(() => r.classList.remove("no"), 600); } }; }
  const L = window.MathLessons;

  L.wpv = {
    skills: { wread: "🧮 Abacus, disks & clues", wwords: "🔤 Numerals ↔ words", wexpand: "↘️ Expanded form & digit value" },
    mix: ["wabacus", "wdisks", "wwordsMC", "wread", "wexpand", "wdigit", "wmystery"],
    test: ["wabacus", "wdisks", "wwordsMC", "wwordsMC", "wread", "wread", "wexpand", "wdigit", "wdigit", "wmystery"],
    testInfo: "the abacus, place value disks, word form, expanded form and the value of a digit",
    show({ $ }) {
      const cnt = countsOf(430800);
      $("tab").innerHTML = box("🧮 Place value abacus", "Tap ＋ and − under each rod. Ten beads on one rod join into one bead on the next rod to the left.", `<div id="ab"></div><p class="m-num" id="abN"></p><p class="m-words"><span id="abW"></span><button class="m-say" type="button" id="abS">🔊</button></p><p class="m-hint" id="abE"></p><p class="m-fb ok" id="abM" hidden></p><div class="m-row"><button class="btn small" type="button" id="abR">🎲 Another number</button><button class="btn small" type="button" id="abC">Clear</button></div>`, 1)
        + box("↘️ Digit-value arrows", "Type any whole number up to millions. Each digit shows what it is worth.", `<div class="m-row"><input class="m-in" id="aIn" value="4,576,264" inputmode="numeric" aria-label="a whole number"></div><div id="aOut"></div>`)
        + box("🔵 Place value disks", "The same number with disks. Each colour is one place.", `<div id="dOut"></div>`);
      const upd = (n, msg) => { $("abN").textContent = wfmt(n); $("abW").textContent = wwords(n); $("abS").dataset.say = wwords(n); $("abE").textContent = n ? `${wfmt(n)} = ${wexp(n).map(wfmt).join(" + ")}` : ""; $("abM").hidden = !msg; if (msg) $("abM").textContent = msg; };
      const redraw = abacusTool($("ab"), cnt, upd);
      $("abR").onclick = () => { Object.assign(cnt, countsOf(rndZ())); redraw(); };
      $("abC").onclick = () => { WP.forEach(p => cnt[p.k] = 0); redraw(); };
      const drawA = () => { const n = wparse($("aIn").value); if (n == null || n > 9999999 || !n) { $("aOut").innerHTML = `<p class="m-hint">Type a number like 4,576,264.</p>`; $("dOut").innerHTML = ""; return; }
        $("aOut").innerHTML = `${warrows(n, true)}<p class="m-big" style="font-size:1.15rem">${wfmt(n)} = ${wexp(n).map(wfmt).join(" + ")}</p><p class="m-words">${esc(wwords(n))}${sayBtn(wwords(n))}</p>`; $("dOut").innerHTML = wdisksSVG(n); };
      $("aIn").oninput = drawA; drawA();
    },
    examples: [
      { t: "Reading an abacus", pic: () => abacusSVG(430800, { numbers: true }), steps: ["Count the beads on each rod: HTh 4, TTh 3, Th 0, H 8, T 0, O 0.", "Write the digits in order: 4 3 0 8 0 0.", "Put a comma after the thousands: <b>430,800</b>", "In words: <b>four hundred thirty thousand, eight hundred</b>"] },
      { t: "Words to numerals", pic: () => `<p class="m-big" style="font-size:1.15rem">five million, eight hundred forty-four thousand, six hundred one</p>`, steps: ["“five million” → 5, then a comma.", "“eight hundred forty-four thousand” → 844, then a comma.", "“six hundred one” → 601 (the 0 keeps the tens place).", "<b>5,844,601</b>"] },
      { t: "Expanded form", pic: () => warrows(4576264, true), steps: ["Write what each digit is worth.", "4,000,000 + 500,000 + 70,000 + 6,000 + 200 + 60 + 4", "Add them and you get the number back: <b>4,576,264</b>"] },
      { t: "Zeros inside a number", pic: () => warrows(8009140, true), steps: ["8,009,140 has zeros in the HTh, TTh and O places.", "Zeros are worth nothing, so we skip them in expanded form:", "<b>8,000,000 + 9,000 + 100 + 40</b>", "In words: eight million, nine thousand, one hundred forty"] }],
    games: [
      { id: "abuild", e: "🧮", t: "Abacus Builder", sub: "Read the words and build the number on the abacus. 5 rounds.", run(c) { const { $ } = c; let round = 0, score = 0;
        const next = () => { if (round >= 5) return c.gameEnd("Abacus Builder", score, () => this.run(c)); round++; const n = rndZ() % (Math.random() < .5 ? 1e6 : 1e7), cnt = countsOf(0); let cur = 0;
          $("tab").innerHTML = `<div class="m-box"><div class="m-row" style="justify-content:space-between"><h2>🧮 Build this number (${round} of 5)</h2><div class="m-score"><span>⭐ ${score}</span></div></div><p class="m-big" style="font-size:1.2rem">${wwords(n)} ${sayBtn(wwords(n))}</p><div id="ab"></div><p class="m-num" id="abN">0</p><div class="m-row"><button class="btn primary" type="button" id="pOk">Check</button></div><div id="pFb"></div></div>`;
          abacusTool($("ab"), cnt, v => { cur = v; $("abN").textContent = wfmt(v); });
          $("pOk").onclick = () => { const good = cur === n; if (good) score++; $("pFb").innerHTML = `<p class="m-fb ${good ? "ok" : "no"}">${good ? "✅ Perfect!" : `❌ You built ${wfmt(cur)}. The number is <b>${wfmt(n)}</b>.`}</p>`; $("pOk").textContent = "Next ▸"; $("pOk").onclick = next; }; };
        next(); } },
      { id: "wmatch", e: "🔗", t: "Match Up", sub: "Match each number to its words.", run(c) { const base = rndN(100000, 999999), ns = [...new Set([base, ...nearW(base)])].slice(0, 5); matchGame(c, "Match Up", shuffle(ns.map(n => [wfmt(n), wwords(n)]))); } },
      { id: "mys", e: "🕵️", t: "Mystery Number", sub: "Read the clues, write the number. 6 rounds.", run: c => c.quiz("Mystery Number", { e: "🕵️", rounds: 6, make: () => K.Q.wmystery() }) }]
  };

  L.pow = {
    skills: { pow: "🔟 Exponent form & standard form", pmul: "✖️ Multiplying by powers of 10" },
    mix: ["pexp", "pval", "pword", "pmul", "pmul", "pfind", "pwhich"],
    test: ["pexp", "pexp", "pval", "pval", "pword", "pmul", "pmul", "pmul", "pfind", "pwhich"],
    testInfo: "exponent form, standard form, words, and numbers like 25 × 10³",
    show({ $ }) {
      $("tab").innerHTML = box("🔟 The powers of 10 ladder", "Move the slider. Each step up multiplies by 10 and adds one more zero.", `<input type="range" id="pR" min="0" max="7" value="3" style="width:100%;max-width:420px" aria-label="exponent"><div id="pOut"></div>`, 1)
        + box("✖️ The zero machine", "Type a number and pick a power of 10. The zeros are added at the end.", `<div class="m-row"><input class="m-in sm" id="mA" value="25" inputmode="numeric" aria-label="number"> <b style="font-size:1.4rem">×</b> ${[1, 2, 3, 4, 5, 6].map(n => `<button class="btn small" type="button" data-pw="${n}">${pow(n)}</button>`).join("")}</div><div id="mOut"></div>`);
      const drawP = () => { const n = +$("pR").value, v = 10 ** n;
        $("pOut").innerHTML = `<p class="m-num">${pow(n)}</p><p class="m-big" style="font-size:1.1rem">${n ? Array(n).fill("10").join(" × ") : "any number to the power 0 is 1"} = <b>${wfmt(v)}</b></p><p class="m-words">${wwords(v)}${sayBtn(wwords(v))}</p><p class="m-hint">${n} zero${n === 1 ? "" : "s"} after the 1. The little number (the exponent) tells you how many tens are multiplied.</p>`; };
      $("pR").oninput = drawP; drawP();
      let e = 3; const drawM = () => { $("tab").querySelectorAll("[data-pw]").forEach(b => b.classList.toggle("primary", +b.dataset.pw === e)); const a = wparse($("mA").value);
        if (a == null || a > 999 || !a) { $("mOut").innerHTML = `<p class="m-hint">Type a number from 1 to 999.</p>`; return; } const v = a * 10 ** e;
        $("mOut").innerHTML = `<p class="m-num">${a}<span style="color:#D64545">${"0".repeat(e)}</span></p><p class="m-big" style="font-size:1.15rem">${a} × ${pow(e)} = ${a} × ${wfmt(10 ** e)} = <b>${wfmt(v)}</b></p><p class="m-words">${wwords(v)}${sayBtn(wwords(v))}</p>`; };
      $("tab").querySelectorAll("[data-pw]").forEach(b => b.onclick = () => { e = +b.dataset.pw; drawM(); }); $("mA").oninput = drawM; drawM();
    },
    examples: [
      { t: "10 × 10 × 10", pic: () => `<p class="m-num">10 × 10 × 10</p>`, steps: ["Count the tens: there are <b>3</b>.", "Exponent form: <b>10³</b> (say: ten to the third power, or ten cubed).", "Standard form: 1 followed by 3 zeros = <b>1,000</b>", "Word form: <b>one thousand</b>"] },
      { t: "10⁶ in standard form", pic: () => `<p class="m-num">10⁶</p>`, steps: ["The exponent is 6, so write 1 and 6 zeros.", "<b>1,000,000</b> = one million"] },
      { t: "25 × 10³", pic: () => `<p class="m-num">25 × 10³</p>`, steps: ["10³ = 1,000.", "25 × 1,000: write 25 and add 3 zeros.", "<b>25,000</b>"] },
      { t: "Careful with zeros: 40 × 10²", pic: () => `<p class="m-num">40 × 10²</p>`, steps: ["40 already has one zero.", "× 10² adds 2 more zeros: 40 → 4,000.", "<b>4,000</b> (three zeros in total)"] }],
    games: [
      { id: "zrace", e: "🏎️", t: "Zero Race", sub: "Numbers like 25 × 10³ — as many as you can in 60 seconds.", run: c => c.quiz("Zero Race", { e: "🏎️", seconds: 60, auto: true, make: () => K.Q.pmul() }) },
      { id: "pmatch", e: "🔗", t: "Power Match", sub: "Match each power of 10 to its number.", run(c) { matchGame(c, "Power Match", shuffle([1, 2, 3, 4, 5, 6].map(n => [pow(n), wfmt(10 ** n)]))); } },
      { id: "pwhich", e: "🎯", t: "Which One?", sub: "Find the form that equals the number. 6 rounds.", run: c => c.quiz("Which One?", { e: "🎯", rounds: 6, make: () => K.Q.pwhich() }) }]
  };

  L.wcompare = {
    skills: { wcmp: "⚖️ Compare & order", wbar: "📊 Bar models", wseq: "🎟️ Patterns & sequences" },
    mix: ["wcmp", "wcmp", "wext", "worder", "wpop", "wbar", "wseq", "wseq", "wmore"],
    test: ["wcmp", "wcmp", "wext", "worder", "wpop", "wbar", "wseq", "wseq", "wmore", "wmore"],
    testInfo: "> < =, ordering, bar models, ticket sequences and “more than / less than”",
    show({ $ }) {
      // numbers are kept in thousandths (19.6 → 19600) so whole numbers and decimals both work
      const P = s => { const x = K.parseAny(s); return x ? x : null; }, dpOf = x => x ? x.dp : 0;
      const F = (n, dp) => (n < 0 ? "−" : "") + Math.floor(Math.abs(n) / 1000).toLocaleString("en-US") + (dp ? "." + String(Math.abs(n) % 1000).padStart(3, "0").slice(0, dp) : "");
      const EX = [["19.6", "19.55"], ["0.5", "0.45"], ["2.3", "2.30"], ["9.999", "10"], ["3.274", "3.276"], ["2.222", "2,275,195"], ["2,751,195", "2,275,195"]];
      const STEPS = [["0.1", 100, 1], ["0.01", 10, 2], ["0.001", 1, 3], ["0.25", 250, 2], ["1", 1000, 0], ["10,000", 1e7, 0], ["100,000", 1e8, 0], ["1,000,000", 1e9, 0]];
      $("tab").innerHTML = box("📊 Line them up", "Two numbers in one place value chart, from millions down to thousandths. Decimals, whole numbers, or one of each. Start from the left.", `<div class="m-row" id="cEx">${EX.map(([a, b], i) => `<button class="btn small" type="button" data-ex="${i}">${a} vs ${b}</button>`).join("")}</div><div id="cLU"></div>`, 1)
        + box("🎟️ Pattern maker", "Pick a start and a step. Watch which digit changes.", `<div class="m-row"><input class="m-in" id="sA" value="2.35" inputmode="decimal" aria-label="start"><select class="m-in" id="sS" style="width:auto">${STEPS.map(([t, v, d]) => `<option value="${v}|${d}">+ ${t}</option><option value="-${v}|${d}">− ${t}</option>`).join("")}</select></div><div id="sOut"></div>`)
        + box("📏 Bar model", "The difference is the part of the longer bar that sticks out.", `<div class="m-row"><input class="m-in" id="bA" value="15.2" inputmode="decimal" aria-label="target"><input class="m-in" id="bB" value="13.25" inputmode="decimal" aria-label="given part"></div><div id="bOut"></div>`);
      K.lineUp($("cLU"), "19.6", "19.55");
      $("cEx").onclick = e => { const b = e.target.closest("[data-ex]"); if (b) K.lineUp($("cLU"), ...EX[+b.dataset.ex]); };
      const drawS = () => { const a = P($("sA").value), [sv, sd] = $("sS").value.split("|"), st = +sv; if (!a) { $("sOut").innerHTML = `<p class="m-hint">Type a start number, like 2.35 or 89,354.</p>`; return; }
        const dp = Math.max(dpOf(a), +sd), seq = [0, 1, 2, 3, 4, 5].map(i => a.n + i * st).filter(v => v >= 0 && v < 1e10);
        const changed = (x, y) => { const sx = F(x, dp), sy = F(y, dp); return [...sy].map((ch, i) => ch !== sx[sx.length - sy.length + i] ? `<b style="color:#D64545">${ch}</b>` : ch).join(""); };
        $("sOut").innerHTML = `<p class="m-tix">${seq.map((v, i) => `<span>${i ? changed(seq[i - 1], v) : F(v, dp)}</span>`).join("<b>→</b>")}</p><p class="m-hint">Each ticket is ${F(Math.abs(st), +sd)} ${st > 0 ? "more" : "less"} than the one before. The red digits are the ones that changed.</p>`; };
      $("sA").oninput = drawS; $("sS").onchange = drawS; drawS();
      const drawB = () => { const a = P($("bA").value), b = P($("bB").value); if (!a || !b || !a.n || !b.n) { $("bOut").innerHTML = ""; return; } const dp = Math.max(a.dp, b.dp), big = Math.max(a.n, b.n), sm = Math.min(a.n, b.n);
        $("bOut").innerHTML = barHTML([{ v: big, t: F(big, dp), c: "#2F6FD6" }, { v: sm, t: F(sm, dp), c: "#D64545" }, { v: big - sm, t: "Difference = " + F(big - sm, dp), c: "#2FA36B", dash: true }], big) + `<p class="m-big" style="font-size:1.15rem">Difference = ${F(big, dp)} − ${F(sm, dp)} = <b>${F(big - sm, dp)}</b></p>`; };
      ["bA", "bB"].forEach(id => $(id).oninput = drawB); drawB();
    },
    examples: [
      { t: "653,450 or 3,658,496?", pic: () => `<p class="m-num" style="font-size:1.8rem">653,450 ◻ 3,658,496</p>`, steps: ["Count the digits: 653,450 has 6, 3,658,496 has 7.", "More digits means bigger (for whole numbers).", "<b>653,450 < 3,658,496</b>"] },
      { t: "2,751,195 or 2,275,195?", pic: () => `<p class="m-num" style="font-size:1.8rem">2,751,195 ◻ 2,275,195</p>`, steps: ["Both have 7 digits. Same millions digit: 2.", "Hundred thousands: <b>7</b> and <b>2</b>.", "7 > 2, so <b>2,751,195 > 2,275,195</b>"] },
      { t: "A ticket sequence", pic: () => `<p class="m-tix"><span>462,395</span><b>→</b><span>439,395</span><b>→</b><span>416,395</span><b>→</b><span>393,395</span><b>→</b><span class="q">?</span></p>`, steps: ["Find the change: 462,395 − 439,395 = 23,000.", "Each ticket is 23,000 less.", "393,395 − 23,000 = <b>370,395</b>"] },
      { t: "A bar model", pic: () => barHTML([{ v: 1520080, t: "Target value (1,520,080)", c: "#2F6FD6" }, { v: 1320080, t: "Given part (1,320,080)", c: "#D64545" }], 1520080), steps: ["The difference is the missing piece of the shorter bar.", "1,520,080 − 1,320,080", "= <b>200,000</b>"] }],
    games: [
      { id: "qcmp", e: "⚡", t: "Quick Compare", sub: "> < or = — as many as you can in 60 seconds.", run: c => c.quiz("Quick Compare", { e: "⚡", seconds: 60, auto: true, make: () => K.Q.wcmp() }) },
      { id: "tix", e: "🎟️", t: "Ticket Sequences", sub: "Find the missing tickets. 6 rounds.", run: c => c.quiz("Ticket Sequences", { e: "🎟️", rounds: 6, make: () => K.Q.wseq() }) },
      { id: "bars", e: "📊", t: "Bar Builder", sub: "Solve 5 bar models.", run: c => c.quiz("Bar Builder", { e: "📊", rounds: 5, make: () => K.Q.wbar() }) }]
  };

  L.wround = {
    skills: { wround: "🎯 Round to a place", wrword: "🌍 Real-world rounding" },
    mix: ["wroundQ", "wroundQ", "wcloser", "wbranch", "wrword"],
    test: ["wroundQ", "wroundQ", "wroundQ", "wroundQ", "wcloser", "wcloser", "wbranch", "wrword", "wrword", "wroundQ"],
    testInfo: "rounding to the nearest hundred, thousand, ten thousand, hundred thousand and million",
    show({ $ }) {
      $("tab").innerHTML = box("🎯 Rounding on a number line", "Type a number and pick the place. Before halfway → down. Halfway or after → up.", `<div class="m-row"><input class="m-in" id="rIn" value="2,485,934" inputmode="numeric" aria-label="a number"></div><div class="m-row" style="margin-top:6px">${[100, 1000, 10000, 100000, 1e6].map(v => `<button class="btn small" type="button" data-v="${v}">${RPW[v][0].replace("the nearest ", "")}</button>`).join("")}</div><div id="rOut"></div>`, 1)
        + box("📋 Every place at once", "The same number rounded to each place, like the booklet's table.", `<div id="tOut"></div>`);
      let v = 1000; const draw = () => { $("tab").querySelectorAll("[data-v]").forEach(b => b.classList.toggle("primary", +b.dataset.v === v)); const n = wparse($("rIn").value);
        if (n == null || n > 9999999) { $("rOut").innerHTML = `<p class="m-hint">Type a whole number like 2,485,934.</p>`; $("tOut").innerHTML = ""; return; }
        const lo = n - n % v, d = wdec(n, v), r = wround(n, v), s = wfmt(n), di = (() => { const D = wused(n); let k = -1, idx = -1; [...s].forEach((ch, j) => { if (ch !== ",") { k++; if (D[k] && D[k].p.v === v / 10) idx = j; } }); return idx; })();
        $("rOut").innerHTML = n % v === 0 ? `<p class="m-fb ok">${s} is already rounded to ${RPW[v][0]}.</p>` : `${K.lineSVG(lo, v / 10, [{ v: n }], { mid: true, fmt: wfmt })}<p class="m-num" style="font-size:2rem">${[...s].map((ch, j) => `<span${j === di ? ' class="m-hl"' : ""}>${ch}</span>`).join("")}</p><p class="m-fb ${d >= 5 ? "ok" : "no"}" style="background:${d >= 5 ? "#E9F7EF" : "#EAF1FD"}">${wroundWhy(n, v)}</p>`;
        $("tOut").innerHTML = `<table class="m-t">${[100, 1000, 10000, 100000, 1e6].map(x => `<tr><td>${RPW[x][0]}</td><td><b>${wfmt(wround(n, x))}</b></td><td class="m-hint">${RPW[x][1]} digit: ${wdec(n, x)} → ${wdec(n, x) >= 5 ? "up" : "down"}</td></tr>`).join("")}</table>`; };
      $("tab").querySelectorAll("[data-v]").forEach(b => b.onclick = () => { v = +b.dataset.v; draw(); }); $("rIn").oninput = draw; draw();
    },
    examples: [
      { t: "2,485,934 to the nearest hundred", pic: () => K.lineSVG(2485900, 10, [{ v: 2485934 }], { mid: true, fmt: wfmt }), steps: ["The hundreds digit is 9: 2,485,<b>9</b>34.", "Look at the next digit to the right, the tens: <b>3</b>.", "3 is 4 or less → round down: the 9 stays, the digits after it become 0.", "<b>2,485,900</b>"] },
      { t: "497,926 to the nearest ten thousand", pic: () => K.lineSVG(490000, 1000, [{ v: 497926 }], { mid: true, fmt: wfmt }), steps: ["Ten thousands digit: 4<b>9</b>7,926.", "Look at the thousands digit: <b>7</b> → round up.", "9 + 1 = 10, so it carries: 49 → 50.", "<b>500,000</b>"] },
      { t: "3,594,023 to the nearest million", pic: () => K.lineSVG(3000000, 100000, [{ v: 3594023 }], { mid: true, fmt: wfmt }), steps: ["It is between 3,000,000 and 4,000,000.", "Hundred thousands digit: <b>5</b> → round up.", "<b>4,000,000</b>"] }],
    games: [
      { id: "rrush", e: "🏃", t: "Rounding Rush", sub: "Up or down? 60 seconds.", run: c => c.quiz("Rounding Rush", { e: "🏃", seconds: 60, auto: true, make: () => K.Q.wcloser() }) },
      { id: "rtree", e: "🌳", t: "Branch Champion", sub: "Complete 4 branch diagrams.", run: c => c.quiz("Branch Champion", { e: "🌳", rounds: 4, make: () => K.Q.wbranch() }) },
      { id: "rworld", e: "🌍", t: "Around the World", sub: "Real-life rounding. 6 rounds.", run: c => c.quiz("Around the World", { e: "🌍", rounds: 6, make: () => K.Q.wrword() }) }]
  };
  Object.assign(K, { WP, wfmt, wparse, wwords, abacusSVG, wdisksSVG, warrows, wd, wexp, wused, rndN, rndZ, nearW, wcmpWhy, wfamily, barHTML, RPW, wround, wdec, wroundWhy, rndRW, pow, sup, W });
})();
