/* 🔢 Math — lessons with six tabs: Show me · Examples · Play · Practice · Test · Progress.
   Numbers are kept as whole thousandths (3.42 → 3420) so no rounding errors ever creep in.
   Unit 2 · Lesson 1: decimal place value with place value disks, 10×10 grids and digit-value arrows
   (the same pictures as Reem's Al Hayah Grade 5 booklet). */
(function () {
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // ---- places, colours as on the worksheets ----
  const P = [
    { k: "tens", v: 10000, lab: "10", c: "#E8833A", name: "tens", one: "ten" },
    { k: "ones", v: 1000, lab: "1", c: "#2FA36B", name: "ones", one: "one" },
    { k: "tenths", v: 100, lab: "0.1", c: "#2F6FD6", name: "tenths", one: "tenth" },
    { k: "hundredths", v: 10, lab: "0.01", c: "#D64545", name: "hundredths", one: "hundredth" },
    { k: "thousandths", v: 1, lab: "0.001", c: "#8E3B8E", name: "thousandths", one: "thousandth" }];
  const PK = Object.fromEntries(P.map(p => [p.k, p]));

  // ---- numbers (whole thousandths) ----
  const fmt = n => { const neg = n < 0; n = Math.abs(n); const w = Math.floor(n / 1000), f = n % 1000; let s = String(w); if (f) s += "." + String(f).padStart(3, "0").replace(/0+$/, ""); return (neg ? "-" : "") + s; };
  const parse = s => { s = String(s || "").trim().replace(/,/g, ".").replace(/\s+/g, ""); if (!/^\d*\.?\d+$|^\d+\.$/.test(s)) return null; const [w, f = ""] = s.split("."); if (f.length > 3) return null; return (+w || 0) * 1000 + +(f + "000").slice(0, 3); };
  const digits = n => P.map(p => ({ p, d: Math.floor(n / p.v) % 10 }));
  const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
  const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
  const words999 = n => { if (n < 20) return ONES[n]; if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? "-" + ONES[n % 10] : ""); return ONES[Math.floor(n / 100)] + " hundred" + (n % 100 ? " " + words999(n % 100) : ""); };
  const wordsWhole = n => n < 1000 ? words999(n) : words999(Math.floor(n / 1000)) + " thousand" + (n % 1000 ? " " + words999(n % 1000) : "");
  // 4.8 → four and eight tenths · 0.06 → six hundredths · 24.496 → twenty-four and four hundred ninety-six thousandths
  const words = n => { const w = Math.floor(n / 1000), f = n % 1000; if (!f) return wordsWhole(w);
    let num, unit; if (f % 100 === 0) { num = f / 100; unit = "tenth"; } else if (f % 10 === 0) { num = f / 10; unit = "hundredth"; } else { num = f; unit = "thousandth"; }
    const frac = words999(num) + " " + unit + (num === 1 ? "" : "s"); return w ? wordsWhole(w) + " and " + frac : frac; };
  const expanded = n => digits(n).filter(x => x.d).map(x => fmt(x.d * x.p.v));
  const placeOf = (n, i) => digits(n)[i];

  // ---- pictures ----
  function disksSVG(n, opt) {
    opt = opt || {}; const cols = P.filter(p => (opt.places || ["ones", "tenths", "hundredths", "thousandths"]).includes(p.k) || Math.floor(n / p.v) % 10 && p.k === "tens");
    const D = digits(n).filter(x => cols.includes(x.p)), r = 17, colW = 92, h = 60 + 5 * 2 * (r + 3) + 10, W = cols.length * colW;
    let s = `<svg class="m-svg" viewBox="0 0 ${W} ${h}" role="img" aria-label="Place value disks">`;
    D.forEach((x, ci) => { const cx0 = ci * colW + colW / 2;
      s += `<rect x="${ci * colW + 4}" y="4" width="${colW - 8}" height="${h - 8}" rx="12" fill="${x.p.c}" fill-opacity=".07" stroke="${x.p.c}" stroke-opacity=".35"/>`;
      s += `<text x="${cx0}" y="26" text-anchor="middle" font-size="13" font-weight="800" fill="${x.p.c}">${opt.noLabels ? "" : esc(x.p.name)}</text>`;
      for (let i = 0; i < x.d; i++) { const cx = cx0 + (i % 2 ? r + 2 : -(r + 2)), cy = 52 + Math.floor(i / 2) * (2 * r + 5);
        s += `<g><circle cx="${cx}" cy="${cy}" r="${r}" fill="${x.p.c}"/><circle cx="${cx}" cy="${cy}" r="${r - 3}" fill="none" stroke="#fff" stroke-opacity=".5"/><text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="${x.p.lab.length > 3 ? 9 : 11}" font-weight="800" fill="#fff">${x.p.lab}</text></g>`; } });
    return s + `</svg>`;
  }
  function gridSVG(k, opt) { // k squares of 100 shaded, filled column by column like the worksheets
    opt = opt || {}; const c = 26, pad = 4, W = 10 * c + pad * 2; let s = `<svg class="m-svg m-grid" viewBox="0 0 ${W} ${W}" role="img" aria-label="10 by 10 grid">`;
    for (let i = 0; i < 100; i++) { const col = Math.floor(i / 10), row = i % 10, on = opt.cells ? opt.cells.has(i) : i < k;
      s += `<rect data-cell="${i}" x="${pad + col * c}" y="${pad + row * c}" width="${c}" height="${c}" fill="${on ? (opt.color || "#2FA36B") : "#fff"}" stroke="#9AA6B8" stroke-width="1"/>`; }
    return s + `<rect x="${pad}" y="${pad}" width="${10 * c}" height="${10 * c}" fill="none" stroke="#3B4A63" stroke-width="2"/></svg>`;
  }
  // the digits as they are written: 23.089 → 2 3 . 0 8 9 (tens only when used, decimals up to the last non-zero digit)
  const written = n => { const D = digits(n), st = n >= 10000 ? 0 : 1; let en = 1; for (let i = 2; i < 5; i++) if (D[i].d) en = i; return D.slice(st, en + 1).map((x, j) => Object.assign({ i: st + j }, x)); };
  function arrowsHTML(n, show) { // digit tiles with arrows down to their values: 8.247 = 8 + 0.2 + 0.04 + 0.007
    return `<div class="m-arw">${written(n).map(x => `${x.p.k === "tenths" ? `<span class="m-dot">.</span>` : ""}<span class="m-tile" style="--c:${x.p.c}"><b>${x.d}</b><small>${esc(x.p.name)}</small><i>↓</i><em>${show ? fmt(x.d * x.p.v) : "?"}</em></span>`).join("")}</div>`;
  }
  const numberHL = (n, idx) => written(n).map(x => `${x.p.k === "tenths" ? "<span>.</span>" : ""}<span${x.i === idx ? ' class="m-hl"' : ""}>${x.d}</span>`).join("");

  // ---- random decimals for questions ----
  function rnd(opt) { opt = opt || {}; for (;;) { const tens = opt.tens ? (Math.random() < .5 ? R(1, 9) : 0) : 0, d = [R(0, 9), R(0, 9), R(0, 9), R(0, 9)];
      if (opt.dp) for (let i = opt.dp + 1; i < 4; i++) d[i] = 0; const n = tens * 10000 + d[0] * 1000 + d[1] * 100 + d[2] * 10 + d[3];
      const nz = digits(n).filter(x => x.d).length; if (nz >= (opt.min || 2) && n % 1000 && (!opt.dp || digits(n)[1 + opt.dp].d)) return n; } }

  // ---- question makers: {skill, kind:"type"|"mc"|"multi", q (html), a (thousandths or text), opts, why} ----
  const Q = {
    disks() { const n = rnd({ min: 2 }); return { skill: "disks", kind: "type", q: `<p>What number do these place value disks show?</p>${disksSVG(n)}`, a: n, why: `${expanded(n).join(" + ")} = <b>${fmt(n)}</b>` }; },
    grid() { const k = R(3, 97); return { skill: "grid", kind: "type", q: `<p>What decimal does the shaded part of the 10×10 grid show?</p>${gridSVG(k)}`, a: k * 10, why: `${k} of 100 squares are shaded: ${k}/100 = <b>${fmt(k * 10)}</b>` }; },
    expand() { const n = rnd({ min: 3, tens: Math.random() < .3 }); const parts = digits(n).filter(x => x.d); return { skill: "expand", kind: "multi", q: `<p>Write the value of each digit and complete the addition:</p>${arrowsHTML(n, false)}<p class="m-big">${fmt(n)} = ${parts.map((x, i) => `<input class="m-in sm" data-part="${i}" inputmode="decimal" aria-label="value ${i + 1}">`).join(" + ")}</p>`, a: parts.map(x => x.d * x.p.v), why: `${fmt(n)} = <b>${expanded(n).join(" + ")}</b>` }; },
    digit() { const n = rnd({ min: 3, tens: Math.random() < .4 }); const opts = digits(n).map((x, i) => ({ x, i })).filter(o => o.x.d && o.x.p.v < 10000 && o.x.p.v !== 1000 || (o.x.d && Math.random() < .2)); const o = pick(opts.length ? opts : [{ x: digits(n)[2], i: 2 }]);
      const a = o.x.d * o.x.p.v, vals = [a, ...shuffle([o.x.d * 10000, o.x.d * 1000, o.x.d * 100, o.x.d * 10, o.x.d].filter(v => v !== a)).slice(0, 3)];
      return { skill: "digit", kind: "mc", q: `<p>What is the value of the <b>highlighted</b> digit?</p><p class="m-num">${numberHL(n, o.i)}</p>`, a: fmt(a), opts: shuffle(vals.map(fmt)), why: `The ${o.x.d} is in the <b>${o.x.p.name}</b> place, so it is worth <b>${fmt(a)}</b>.` }; },
    place() { const n = rnd({ min: 3, tens: Math.random() < .3 }); const opts = digits(n).map((x, i) => ({ x, i })).filter(o => o.x.d && (o.x.p.k !== "tens")); const o = pick(opts);
      return { skill: "place", kind: "mc", q: `<p>In <b>${fmt(n)}</b>, the <span class="m-hl">${o.x.d}</span> is in which place?</p><p class="m-num">${numberHL(n, o.i)}</p>`, a: o.x.p.name, opts: shuffle(["ones", "tenths", "hundredths", "thousandths"]), why: `Counting after the point: 1st = tenths, 2nd = hundredths, 3rd = thousandths. The ${o.x.d} is in the <b>${o.x.p.name}</b> place.` }; },
    count() { const n = rnd({ min: 3 }), pl = pick(["tenths", "hundredths", "thousandths", "ones"].filter(k => digits(n).find(x => x.p.k === k).d)); const d = digits(n).find(x => x.p.k === pl).d;
      return { skill: "disks", kind: "type", q: `<p>How many <b>${PK[pl].lab}</b> disks (${pl}) do you need to show <b>${fmt(n)}</b>?</p>`, a: d * 1000, show: String(d), why: `In ${fmt(n)} the ${pl} digit is <b>${d}</b>, so you need ${d} disk${d === 1 ? "" : "s"} of ${PK[pl].lab}.` }; },
    gridFrac() { const k = R(2, 98); return { skill: "grid", kind: "mc", q: `<p>${k} squares out of 100 are shaded. Which decimal is that?</p>${gridSVG(k)}`, a: fmt(k * 10), opts: shuffle([...new Set([fmt(k * 10), fmt(k * 100 > 99999 ? k * 10 : k * 100), fmt(k), fmt(k * 1000 > 99999 ? k * 10 : k * 1000)].filter(Boolean))]).slice(0, 4), why: `${k} hundredths = <b>${fmt(k * 10)}</b>. (Hundredths have 2 digits after the point.)` }; },
  };
  const SKILLS = { disks: "🔵 Place value disks", grid: "🟩 10×10 grid", expand: "↘️ Digit-value arrows", digit: "🔍 Value of a digit", place: "🏷️ Name the place" };

  // =================== Lesson 2 · decimals in words & fractions ===================
  const fmtZ = (n, dp) => (n / 1000).toFixed(dp);
  const UNIT = { 100: "tenth", 10: "hundredth", 1: "thousandth" };
  const plural = (k, u) => u + (k === 1 ? "" : "s");
  // 4.8 → {whole:"four", num:"eight", unit:"tenths", v:100}
  function parts(n) { const w = Math.floor(n / 1000), f = n % 1000; let num, v; if (f % 100 === 0) { num = f / 100; v = 100; } else if (f % 10 === 0) { num = f / 10; v = 10; } else { num = f; v = 1; }
    return { w, f, whole: w ? wordsWhole(w) : "", k: num, num: words999(num), unit: plural(num, UNIT[v]), v }; }
  const lastPlace = n => { const f = n % 1000; return f % 100 === 0 ? PK.tenths : f % 10 === 0 ? PK.hundredths : PK.thousandths; };
  function rndW(o) { o = o || {}; const w = Math.random() < (o.zero == null ? .3 : o.zero) ? 0 : (Math.random() < .5 ? R(1, 9) : R(10, o.big ? 99 : 30)), dp = o.dp || R(1, 3);
    let f; if (dp === 1) f = R(1, 9) * 100; else if (dp === 2) { do f = R(1, 99); while (f % 10 === 0 && Math.random() < .8); f *= 10; } else { do f = R(1, 999); while (f % 10 === 0); }
    return w * 1000 + f; }
  const fracHTML = (num, den, whole) => `<span class="m-fr">${whole ? `<b>${whole}</b>` : ""}<span><i>${num}</i><i>${den}</i></span></span>`;
  // a number as a fraction (or mixed number) over 10, 100 or 1000
  const asFrac = n => { const p = parts(n), den = 1000 / p.v; return { whole: p.w, num: (n % 1000) / p.v, den }; };
  function wrongWords(n) { const p = parts(n), right = words(n), other = [100, 10, 1].filter(v => v !== p.v), out = new Set();
    out.add(p.w ? `${p.whole} and ${p.num}` : p.num); // "four and eight": the unit is missing (Reem's mistake)
    other.forEach(v => out.add((p.w ? p.whole + " and " : "") + p.num + " " + plural(p.k, UNIT[v])));
    if (p.w) out.add(`${p.whole} ${p.num} ${p.unit}`); out.delete(right); return [...out]; }

  Object.assign(Q, {
    wordsMC() { const n = rndW(), right = words(n), opts = shuffle([right, ...shuffle(wrongWords(n)).slice(0, 3)]);
      return { skill: "words", kind: "mc", q: `<p>Which words say this number?</p><p class="m-num">${fmt(n)}</p>`, a: right, opts, why: `${fmt(n)}: the last digit is in the <b>${lastPlace(n).name}</b> place, so we say <b>${right}</b>. "and" stands for the decimal point.` }; },
    wordsBuild() { const n = rndW(), right = words(n), p = parts(n), extra = [plural(p.k, UNIT[pick([100, 10, 1].filter(v => v !== p.v))]), "point"]; if (!p.w) extra.push("and");
      return { skill: "words", kind: "build", q: `<p>Tap the word tiles in order to write <b class="m-big" style="display:inline">${fmt(n)}</b> in words.</p>`, tiles: shuffle([...right.split(" "), ...extra]), a: right, why: `<b>${right}</b>. Whole number, then "and" for the point, then the decimal part with its place name (${lastPlace(n).name}).` }; },
    readType() { if (Math.random() < .2) { const v = pick([100, 10, 1]), k = v === 100 ? R(11, 250) : v === 10 ? R(101, 450) : R(1001, 9000), a = k * v;
        return { skill: "words", kind: "type", q: `<p>Write as a decimal:</p><p class="m-big">${wordsWhole(k)} ${plural(k, UNIT[v])}</p>`, a, why: `${k} ${plural(k, UNIT[v])} = ${k} ÷ ${1000 / v} = <b>${fmt(a)}</b>. (Ten ${UNIT[v]}s make one ${{ 100: "one", 10: "tenth", 1: "hundredth" }[v]}.)` }; }
      const n = rndW(); return { skill: "words", kind: "type", q: `<p>Write as a decimal:</p><p class="m-big">${words(n)}</p>`, a: n, why: `${words(n)} = <b>${fmt(n)}</b>. The ${lastPlace(n).name} need ${lastPlace(n).k === "tenths" ? 1 : lastPlace(n).k === "hundredths" ? 2 : 3} digit${lastPlace(n).k === "tenths" ? "" : "s"} after the point, so fill gaps with 0.` }; },
    fracToDec() { const n = rndW({ zero: .5, big: false }), f = asFrac(n), zeros = String(f.den).length - 1;
      return { skill: "frac", kind: "type", q: `<p>Write as a decimal:</p><p class="m-big">${fracHTML(f.num, f.den, f.whole)}</p>`, a: n, why: `${f.den} has ${zeros} zero${zeros > 1 ? "s" : ""}, so the decimal has ${zeros} digit${zeros > 1 ? "s" : ""} after the point: ${f.whole ? f.whole + " and " : ""}${f.num}/${f.den} = <b>${fmt(n)}</b>.` }; },
    decToFrac() { const n = rndW({ zero: 1 }), f = asFrac(n);
      return { skill: "frac", kind: "type", q: `<p>Complete the fraction:</p><p class="m-big">${fmt(n)} = ${fracHTML(`<input class="m-in sm" id="qIn" inputmode="numeric" aria-label="top number">`, f.den)}</p>`, inline: true, check: v => parse(v) === f.num * 1000, show: `${f.num}/${f.den}`, why: `${fmt(n)} is ${words(n)}, so it is <b>${f.num}/${f.den}</b>.` }; },
    unitType() { const n = rnd({ min: 2, tens: Math.random() < .35 }), D = written(n); let list = D.map(x => `${x.d} ${x.d === 1 ? x.p.one : x.p.name}`); const mixed = Math.random() < .3; if (mixed) list = shuffle(list);
      return { skill: "unitf", kind: "type", q: `<p>Write the number${mixed ? " (careful, the places are mixed up!)" : ""}:</p><p class="m-big" style="font-size:1.2rem">${list.join(", ")}</p>`, a: n, why: `Put each digit in its place: <b>${fmt(n)}</b>${D.some(x => !x.d) ? " (a 0 keeps the empty place)" : ""}.` }; },
    fracExp() { const n = rnd({ min: 3, tens: Math.random() < .3 }), D = digits(n).filter(x => x.d), w = D.filter(x => x.p.v >= 1000).reduce((a, x) => a + x.d * x.p.v / 1000, 0), fr = D.filter(x => x.p.v < 1000);
      return { skill: "unitf", kind: "type", q: `<p>Write as a decimal:</p><p class="m-big">${[w || "", ...fr.map(x => fracHTML(x.d, 1000 / x.p.v))].filter(Boolean).join(" + ")}</p>`, a: n, why: `${fr.map(x => `${x.d}/${1000 / x.p.v} = ${fmt(x.d * x.p.v)}`).join(", ")}. Together: <b>${fmt(n)}</b>.` }; },
  });

  // =================== Lesson 3 · comparing & ordering ===================
  const cmpSign = (a, b) => a > b ? ">" : a < b ? "<" : "=";
  function cmpWhy(a, b, sa, sb) { sa = sa || fmt(a); sb = sb || fmt(b); if (a === b) return `Zeros at the end don't change a decimal: <b>${sa} = ${sb}</b>.`;
    const wa = Math.floor(a / 1000), wb = Math.floor(b / 1000); if (wa !== wb) return `Compare the whole numbers first: ${wa} ${cmpSign(wa, wb)} ${wb}, so <b>${sa} ${cmpSign(a, b)} ${sb}</b>.`;
    for (const p of [PK.tenths, PK.hundredths, PK.thousandths]) { const da = Math.floor(a / p.v) % 10, db = Math.floor(b / p.v) % 10; if (da !== db) return `Same whole number. Look place by place: the first difference is in the <b>${p.name}</b>: ${da} ${cmpSign(da, db)} ${db}, so <b>${sa} ${cmpSign(a, b)} ${sb}</b>. (More digits does not mean bigger!)`; }
    return ""; }
  function cmpPair() { const t = R(1, 5); let a, b, sa, sb;
    if (t === 1) { a = R(1, 9) * 100 + R(0, 20) * 1000; b = a - 100 + R(1, 99) * 1; if (Math.random() < .5) b = a - 100 + R(1, 9) * 10; } // 0.5 vs 0.45
    else if (t === 2) { const dp = R(1, 2); a = rndW({ dp }); b = a; sa = fmtZ(a, dp); sb = fmtZ(b, dp + 1); }
    else if (t === 3) { a = R(10, 99) * 1000 + R(1, 99) * 10; b = R(1, 9) * 1000 + R(1, 999); }            // 36.01 vs 3.61
    else if (t === 4) { a = rndW({ dp: 3 }); b = a + pick([-1, 1]) * R(1, 9); if (b <= 0) b = a + 5; }     // 3.274 vs 3.276
    else { a = R(1, 30) * 1000; b = a + R(1, 9); }                                                      // 8 vs 8.001
    if (Math.random() < .5) { [a, b] = [b, a]; [sa, sb] = [sb, sa]; } return { a, b, sa: sa || fmt(a), sb: sb || fmt(b) }; }
  function family(k) { // k close numbers that are easy to mix up: 0.34 · 0.347 · 1.34 …
    for (;;) { const n = rndW({ dp: 2, zero: .4 }), s = new Set([n, n + R(1, 9), n - R(1, 3) * 10, n + 1000, n + R(1, 3) * 100, Math.floor(n / 10) + 1]);
      const arr = shuffle([...s].filter(x => x > 0 && x < 100000)).slice(0, k); if (arr.length === k) return arr; } }
  function lineSVG(lo, step, marks, opt) { opt = opt || {}; const x0 = 34, dx = 56, W = x0 * 2 + dx * 10, H = opt.tall ? 120 : 104, y = opt.tall ? 74 : 62, dp = Math.max(0, 3 - Math.round(Math.log10(step)));
    let s = `<svg class="m-svg m-line" viewBox="0 0 ${W} ${H}" role="img" aria-label="Number line" style="max-width:640px"><line x1="${x0 - 14}" y1="${y}" x2="${W - x0 + 14}" y2="${y}" stroke="#3B4A63" stroke-width="2.5"/>`;
    for (let i = 0; i <= 10; i++) { const x = x0 + i * dx, big = i === 0 || i === 10, mid = opt.mid && i === 5;
      s += `<line x1="${x}" y1="${y - (big || mid ? 12 : 7)}" x2="${x}" y2="${y + (big || mid ? 12 : 7)}" stroke="${mid ? "#D64545" : "#3B4A63"}" stroke-width="${big || mid ? 2.5 : 1.5}"/>`;
      if (opt.labels !== false && (opt.labels === "all" || big || mid)) s += `<text x="${x}" y="${y + 30}" text-anchor="middle" font-size="${(opt.fmt ? 10 : 12) + (big ? 2 : 0)}" font-weight="800" fill="${mid ? "#D64545" : "#3B4A63"}">${opt.fmt ? opt.fmt(lo + i * step) : fmtZ(lo + i * step, dp)}</text>`; }
    if (opt.mid) s += `<text x="${x0 + 5 * dx}" y="${y + 46}" text-anchor="middle" font-size="11" font-weight="800" fill="#D64545">halfway</text>`;
    (marks || []).forEach(m => { const x = x0 + (m.v - lo) / step * dx; s += `<text x="${x}" y="${y - 34}" text-anchor="middle" font-size="13" font-weight="800" fill="${m.c || "#D64545"}">${esc(m.label == null ? (opt.fmt || fmt)(m.v) : m.label)}</text><path d="M${x} ${y - 28} V${y - 6} M${x - 5} ${y - 12} L${x} ${y - 5} L${x + 5} ${y - 12}" stroke="${m.c || "#D64545"}" stroke-width="2.5" fill="none"/>`; });
    return s + `</svg>`; }
  Object.assign(Q, {
    cmp() { const { a, b, sa, sb } = cmpPair(); return { skill: "cmp", kind: "mc", q: `<p>Which sign goes in the box?</p><p class="m-num" style="font-size:2rem">${sa} <span style="display:inline-block;width:46px;height:46px;border:3px solid var(--rule);border-radius:10px;vertical-align:middle"></span> ${sb}</p>`, a: cmpSign(a, b), opts: [">", "<", "="], why: cmpWhy(a, b, sa, sb) }; },
    extreme() { const arr = family(3), big = Math.random() < .5, a = big ? Math.max(...arr) : Math.min(...arr);
      return { skill: "order", kind: "mc", q: `<p>Which is the <b>${big ? "greatest" : "smallest"}</b> number?</p>`, a: fmt(a), opts: arr.map(fmt), why: `In order from smallest: ${arr.slice().sort((x, y) => x - y).map(fmt).join(" < ")}. So the ${big ? "greatest" : "smallest"} is <b>${fmt(a)}</b>.` }; },
    order() { const arr = family(4), down = Math.random() < .6, sorted = arr.slice().sort((x, y) => down ? y - x : x - y);
      return { skill: "order", kind: "build", q: `<p>Arrange from the <b>${down ? "greatest to the smallest" : "smallest to the greatest"}</b>: tap them in order.</p>`, tiles: arr.map(fmt), a: sorted.map(fmt).join(" "), show: sorted.map(fmt).join(down ? " > " : " < "), why: `Compare the whole numbers first, then tenths, hundredths and thousandths: <b>${sorted.map(fmt).join(down ? " > " : " < ")}</b>.` }; },
    line() { const step = pick([10, 10, 1, 100]), lo = step === 100 ? R(0, 9) * 1000 : step === 10 ? R(0, 99) * 100 : R(100, 9990) * 10, k = R(1, 9), v = lo + k * step;
      return { skill: "line", kind: "type", q: `<p>What number is the arrow pointing to?</p>${lineSVG(lo, step, [{ v, label: "?" }])}`, a: v, why: `Each small step is ${fmt(step)}. Count ${k} step${k > 1 ? "s" : ""} from ${fmt(lo)}: <b>${fmt(v)}</b>.` }; },
    lineCmp() { const step = pick([10, 1]), lo = step === 10 ? R(0, 99) * 100 : R(100, 9990) * 10; let i = R(1, 9), j; do j = R(1, 9); while (j === i); const a = lo + i * step, b = lo + j * step;
      return { skill: "line", kind: "mc", q: `<p>Look at the number line. Complete: <b>${fmt(a)}</b> is ______ than <b>${fmt(b)}</b>.</p>${lineSVG(lo, step, [{ v: a, c: "#2F6FD6" }, { v: b }])}`, a: a > b ? "greater" : "smaller", opts: ["greater", "smaller"], why: `On a number line, numbers get bigger to the right. ${fmt(a)} is to the ${a > b ? "right" : "left"} of ${fmt(b)}, so ${fmt(a)} is <b>${a > b ? "greater" : "smaller"}</b>: ${fmt(a)} ${cmpSign(a, b)} ${fmt(b)}.` }; },
  });

  // =================== Lesson 4 · rounding ===================
  const RP = { 1000: { t: "the nearest whole number", s: "whole number", dp: 0 }, 100: { t: "one decimal place (tenths)", s: "1 decimal place", dp: 1 }, 10: { t: "two decimal places (hundredths)", s: "2 decimal places", dp: 2 } };
  const roundTo = (n, v) => Math.floor((n + v / 2) / v) * v;
  const decider = (n, v) => Math.floor((n % v) / (v / 10));
  function rndR(v, big) { for (;;) { let n = big ? R(10000, 9999999) : R(1000, 99999); if (Math.random() < .25) n = n - (n % v) + v / 2 + (v > 10 ? R(0, v / 10 - 1) : 0); if (n % v) return n; } }
  const roundWhy = (n, v) => { const d = decider(n, v), r = roundTo(n, v); return `To round to ${RP[v].t}, look at the next digit to the right: <b>${d}</b>. ${d >= 5 ? "5 or more → round <b>up</b>" : "4 or less → round <b>down</b> (keep the digit)"}. ${fmt(n)} ≈ <b>${fmtZ(r, RP[v].dp)}</b>.`; };
  const branchHTML = (n, rows) => `<div class="m-br"><span class="bx">${typeof n === "string" ? n : fmt(n)}</span><svg viewBox="0 0 60 150" width="60" height="150" aria-hidden="true"><path d="M2 75 L56 18 M2 75 L56 75 M2 75 L56 132" stroke="#C0392B" stroke-width="2.5" fill="none"/><path d="M50 14 L57 17 L52 23 M50 71 L57 75 L50 79 M52 127 L57 132 L50 135" stroke="#C0392B" stroke-width="2.5" fill="none"/></svg><div class="rows">${rows.map(r => `<div>${r}</div>`).join("")}</div></div>`;
  const RWORD = [[`A pencil is <b>X cm</b> long. Round its length to the nearest whole centimetre.`, 1000], [`Sara ran <b>X km</b>. Round the distance to one decimal place.`, 100], [`A bottle holds <b>X litres</b> of juice. Round it to two decimal places.`, 10],
    [`A parcel weighs <b>X kg</b>. About how many kilograms is that, to the nearest whole kilogram?`, 1000], [`Omar's long jump was <b>X m</b>. Round it to the nearest tenth of a metre.`, 100], [`A recipe needs <b>X kg</b> of flour. Round it to the nearest hundredth.`, 10], [`The temperature was <b>X °C</b>. Round it to the nearest whole degree.`, 1000]];
  Object.assign(Q, {
    round() { const v = pick([1000, 100, 10]), n = rndR(v, Math.random() < .3), r = roundTo(n, v);
      return { skill: "round", kind: "type", q: `<p>Round <b>${fmt(n)}</b> to ${RP[v].t}.</p>`, a: r, show: fmtZ(r, RP[v].dp), why: roundWhy(n, v) }; },
    closer() { const v = pick([1000, 100, 10]), n = rndR(v), lo = n - n % v, hi = lo + v, r = roundTo(n, v);
      return { skill: "round", kind: "mc", q: `<p><b>${fmt(n)}</b> is between ${fmtZ(lo, RP[v].dp)} and ${fmtZ(hi, RP[v].dp)}. Rounded to ${RP[v].t}, it is…</p>${lineSVG(lo, v / 10, [{ v: n }], { mid: true })}`, a: fmtZ(r, RP[v].dp), opts: [fmtZ(lo, RP[v].dp), fmtZ(hi, RP[v].dp)], why: roundWhy(n, v) + (n % v === v / 2 ? " (Exactly halfway also rounds up.)" : "") }; },
    branch() { const n = rndR(10, Math.random() < .5), a = [1000, 100, 10].map(v => roundTo(n, v));
      return { skill: "rbranch", kind: "multi", q: `<p>Complete the branch diagram:</p>${branchHTML(n, [1000, 100, 10].map((v, i) => `<input class="m-in sm" data-part="${i}" inputmode="decimal" aria-label="rounded to ${RP[v].s}"> when rounded to ${v === 1000 ? "nearest whole number" : RP[v].s}`))}`, a, show: a.map((x, i) => fmtZ(x, i)).join(" · "), why: [1000, 100, 10].map(v => `${RP[v].s}: next digit ${decider(n, v)} → <b>${fmtZ(roundTo(n, v), RP[v].dp)}</b>`).join("<br>") }; },
    rword() { const [t, v] = pick(RWORD), n = rndR(v), r = roundTo(n, v);
      return { skill: "rword", kind: "type", q: `<p>${t.replace("X", fmt(n))}</p>`, a: r, show: fmtZ(r, RP[v].dp), why: roundWhy(n, v) }; },
  });

  // ---- the lesson list (more lessons come here) ----
  const UNITS = [
    { id: "u1", t: "Unit 1 · Whole numbers to millions", lessons: [
      { id: "wpv", t: "Place value to millions", e: "🧮", sub: "abacus · disks · expanded form", ready: false },
      { id: "pow", t: "Powers of 10", e: "🔟", sub: "10³ · 25 × 10³", ready: false },
      { id: "wcompare", t: "Comparing, ordering & patterns", e: "🎟️", sub: "bar model · ticket sequences", ready: false },
      { id: "wround", t: "Rounding whole numbers", e: "🌍", sub: "nearest hundred … million", ready: false }] },
    { id: "u2", t: "Unit 2 · Decimals to thousandths", lessons: [
      { id: "dpv", t: "Decimal place value", e: "🔵", sub: "disks · 10×10 grid · digit arrows", ready: true, mix: ["disks", "grid", "expand", "digit", "place", "count", "gridFrac"] },
      { id: "dwords", t: "Decimals in words & fractions", e: "🔤", sub: "four and eight tenths · 43/1000", ready: false },
      { id: "dcompare", t: "Comparing & ordering decimals", e: "⚖️", sub: "number line · > < =", ready: false },
      { id: "dround", t: "Rounding decimals", e: "🎯", sub: "branch diagrams · word problems", ready: false }] }];

  window.MathKit = { written, P, PK, fmt, fmtZ, parse, digits, words, parts, lastPlace, rndW, fracHTML, asFrac, expanded, disksSVG, gridSVG, arrowsHTML, numberHL, lineSVG, branchHTML, rnd, rndR, roundTo, decider, roundWhy, RP, cmpSign, cmpWhy, family, Q, SKILLS, UNITS, R, pick, shuffle, esc };
})();

/* 📊 "Line them up": one place value chart for ANY two numbers — whole numbers up to millions, decimals up to thousandths,
   or one of each (2.222 vs 2,275,195). Missing decimal places are filled with grey zeros. Used by both comparing lessons. */
(function () {
  const K = window.MathKit, esc = K.esc;
  const COLS = [["M", 1e9, "#1F6B4A", "millions"], ["HTh", 1e8, "#E8833A", "hundred thousands"], ["TTh", 1e7, "#D9A514", "ten thousands"], ["Th", 1e6, "#8E3B8E", "thousands"], ["H", 1e5, "#D64545", "hundreds"], ["T", 1e4, "#2F6FD6", "tens"], ["O", 1e3, "#2FA36B", "ones"],
    ["t", 100, "#2F6FD6", "tenths", "0.1"], ["h", 10, "#D64545", "hundredths", "0.01"], ["th", 1, "#8E3B8E", "thousandths", "0.001"]];
  // "2,275,195" → 2275195000 · "2.222" → 2222 · "3,42" → 3420 (a lone comma is a decimal point) — numbers kept in thousandths
  function parseAny(s) { s = String(s || "").trim().replace(/\s+/g, ""); if (!s) return null;
    if (/^\d{1,3}(,\d{3})+(\.\d{1,3})?$/.test(s)) s = s.replace(/,/g, ""); else s = s.replace(",", ".");
    if (!/^\d+(\.\d{1,3})?$/.test(s) || s.split(".")[0].length > 7) return null; const [w, f = ""] = s.split("."); return { n: +w * 1000 + +(f + "000").slice(0, 3), dp: f.length, whole: +w }; }
  const show = (n, dp) => Math.floor(n / 1000).toLocaleString("en-US") + (dp ? "." + String(n % 1000).padStart(3, "0").slice(0, dp) : "");
  function why(A, B) { const a = A.n, b = B.n, sa = esc(show(a, A.dp)), sb = esc(show(b, B.dp)), sg = esc(K.cmpSign(a, b));
    if (a === b) return `They are the same amount${A.dp !== B.dp ? " — zeros at the end of a decimal change nothing" : ""}: <b>${sa} = ${sb}</b>.`;
    if (A.whole !== B.whole) { const la = String(A.whole).length, lb = String(B.whole).length;
      return la !== lb ? `Look at the <b>whole number part</b> first (before the point): ${A.whole.toLocaleString("en-US")} has ${la} digit${la > 1 ? "s" : ""}, ${B.whole.toLocaleString("en-US")} has ${lb}. More digits <b>before the point</b> means bigger. Digits after the point don't count here! So <b>${sa} ${sg} ${sb}</b>.`
        : `Same number of digits before the point. From the left, the first different place decides: ${(() => { const c = COLS.slice(0, 7).find(([, v]) => Math.floor(a / v) % 10 !== Math.floor(b / v) % 10); return `${c[3]}: ${Math.floor(a / c[1]) % 10} ${K.cmpSign(Math.floor(a / c[1]) % 10, Math.floor(b / c[1]) % 10)} ${Math.floor(b / c[1]) % 10}`; })()}. So <b>${sa} ${sg} ${sb}</b>.`; }
    const n = Math.max(A.dp, B.dp, 1), c = COLS.slice(7).find(([, v]) => Math.floor(a / v) % 10 !== Math.floor(b / v) % 10);
    return `Same whole number (${A.whole.toLocaleString("en-US")}). Fill with zeros: <b>${esc(show(a, n))}</b> and <b>${esc(show(b, n))}</b>. Then the first different place after the point decides: ${c[3]}: ${Math.floor(a / c[1]) % 10} ${K.cmpSign(Math.floor(a / c[1]) % 10, Math.floor(b / c[1]) % 10)} ${Math.floor(b / c[1]) % 10}. So <b>${sa} ${sg} ${sb}</b>. (More digits after the point does not mean bigger!)`; }
  K.lineUp = (host, a0, b0, hint) => {
    host.innerHTML = `<div class="m-row"><input class="m-in" data-lu="a" value="${esc(a0)}" inputmode="decimal" aria-label="first number"><input class="m-in" data-lu="b" value="${esc(b0)}" inputmode="decimal" aria-label="second number"></div><div data-lu="out"></div>`;
    const out = host.querySelector('[data-lu="out"]');
    const draw = () => { const A = parseAny(host.querySelector('[data-lu="a"]').value), B = parseAny(host.querySelector('[data-lu="b"]').value);
      if (!A || !B) { out.innerHTML = `<p class="m-hint">${hint || "Type two numbers: whole numbers up to millions (2,275,195) or decimals up to thousandths (2.222)."}</p>`; return; }
      out.innerHTML = render(A, B); };
    host.querySelectorAll("input").forEach(i => i.oninput = draw); draw(); };
  function render(A, B) { const top = Math.max(String(A.whole).length, String(B.whole).length), dp = Math.max(A.dp, B.dp), cols = COLS.slice(7 - top, 7 + dp);
      const first = cols.findIndex(([, v]) => Math.floor(A.n / v) % 10 !== Math.floor(B.n / v) % 10);
      const row = X => `<tr>${cols.map(([k, v, c], i) => { const d = Math.floor(X.n / v) % 10, lead = v > 1000 && X.n < v, pad = v < 1000 && COLS.findIndex(z => z[0] === k) - 6 > X.dp;
          return `${k === "t" ? `<td style="font-weight:800">.</td>` : ""}<td style="color:${lead ? "transparent" : pad ? "#B6BFCC" : c};${i === first ? "background:#FFF6DA;outline:3px solid #E0B84A" : ""}">${lead ? "" : d}${pad ? "<sup style='font-size:.5em'>+</sup>" : ""}</td>`; }).join("")}</tr>`;
      return `<table class="m-pv"><tr>${cols.map(([k, , c, nm, lab]) => `${k === "t" ? "<th></th>" : ""}<th style="color:${c}" title="${nm}">${lab || k}</th>`).join("")}</tr>${row(A)}${row(B)}</table>
        <p class="m-num" style="font-size:1.9rem">${esc(show(A.n, A.dp))} ${esc(K.cmpSign(A.n, B.n))} ${esc(show(B.n, B.dp))}</p><p class="m-fb ok">${why(A, B)}</p>${dp && A.dp !== B.dp ? `<p class="m-hint">Grey zeros with + were added so both numbers have the same places after the point.</p>` : ""}`; }
  K.lineUpHTML = (sa, sb) => { const A = parseAny(sa), B = parseAny(sb); return A && B ? render(A, B) : ""; };
  K.parseAny = parseAny;
})();
