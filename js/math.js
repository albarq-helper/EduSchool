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
      const vals = [...new Set([o.x.d * 1000, o.x.d * 100, o.x.d * 10, o.x.d].filter(v => v))], a = o.x.d * o.x.p.v;
      return { skill: "digit", kind: "mc", q: `<p>What is the value of the <b>highlighted</b> digit?</p><p class="m-num">${numberHL(n, o.i)}</p>`, a: fmt(a), opts: shuffle(vals.map(fmt)), why: `The ${o.x.d} is in the <b>${o.x.p.name}</b> place, so it is worth <b>${fmt(a)}</b>.` }; },
    place() { const n = rnd({ min: 3, tens: Math.random() < .3 }); const opts = digits(n).map((x, i) => ({ x, i })).filter(o => o.x.d && (o.x.p.k !== "tens")); const o = pick(opts);
      return { skill: "place", kind: "mc", q: `<p>In <b>${fmt(n)}</b>, the <span class="m-hl">${o.x.d}</span> is in which place?</p><p class="m-num">${numberHL(n, o.i)}</p>`, a: o.x.p.name, opts: shuffle(["ones", "tenths", "hundredths", "thousandths"]), why: `Counting after the point: 1st = tenths, 2nd = hundredths, 3rd = thousandths. The ${o.x.d} is in the <b>${o.x.p.name}</b> place.` }; },
    count() { const n = rnd({ min: 3 }), pl = pick(["tenths", "hundredths", "thousandths", "ones"].filter(k => digits(n).find(x => x.p.k === k).d)); const d = digits(n).find(x => x.p.k === pl).d;
      return { skill: "disks", kind: "type", q: `<p>How many <b>${PK[pl].lab}</b> disks (${pl}) do you need to show <b>${fmt(n)}</b>?</p>`, a: d * 1000, show: String(d), why: `In ${fmt(n)} the ${pl} digit is <b>${d}</b>, so you need ${d} disk${d === 1 ? "" : "s"} of ${PK[pl].lab}.` }; },
    gridFrac() { const k = R(2, 98); return { skill: "grid", kind: "mc", q: `<p>${k} squares out of 100 are shaded. Which decimal is that?</p>${gridSVG(k)}`, a: fmt(k * 10), opts: shuffle([...new Set([fmt(k * 10), fmt(k * 100 > 99999 ? k * 10 : k * 100), fmt(k), fmt(k * 1000 > 99999 ? k * 10 : k * 1000)].filter(Boolean))]).slice(0, 4), why: `${k} hundredths = <b>${fmt(k * 10)}</b>. (Hundredths have 2 digits after the point.)` }; },
  };
  const SKILLS = { disks: "🔵 Place value disks", grid: "🟩 10×10 grid", expand: "↘️ Digit-value arrows", digit: "🔍 Value of a digit", place: "🏷️ Name the place" };

  // ---- the lesson list (more lessons come here) ----
  const UNITS = [
    { id: "u2", t: "Unit 2 · Decimals to thousandths", lessons: [
      { id: "dpv", t: "Decimal place value", e: "🔵", sub: "disks · 10×10 grid · digit arrows", ready: true, mix: ["disks", "grid", "expand", "digit", "place", "count", "gridFrac"] },
      { id: "dwords", t: "Decimals in words & fractions", e: "🔤", sub: "four and eight tenths · 43/1000", ready: false },
      { id: "dcompare", t: "Comparing & ordering decimals", e: "⚖️", sub: "number line · > < =", ready: false },
      { id: "dround", t: "Rounding decimals", e: "🎯", sub: "branch diagrams · word problems", ready: false }] },
    { id: "u1", t: "Unit 1 · Whole numbers to millions", lessons: [
      { id: "wpv", t: "Place value to millions", e: "🧮", sub: "abacus · disks · expanded form", ready: false },
      { id: "pow", t: "Powers of 10", e: "🔟", sub: "10³ · 25 × 10³", ready: false },
      { id: "wcompare", t: "Comparing, ordering & patterns", e: "🎟️", sub: "bar model · ticket sequences", ready: false },
      { id: "wround", t: "Rounding whole numbers", e: "🌍", sub: "nearest hundred … million", ready: false }] }];

  window.MathKit = { written, P, PK, fmt, parse, digits, words, expanded, disksSVG, gridSVG, arrowsHTML, numberHL, rnd, Q, SKILLS, UNITS, R, pick, shuffle, esc };
})();
