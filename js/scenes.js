/* Helper Academy: small drawn, animated scenes for phrasal verbs (people drawn in SVG + props).
   Scenes.get(phraseLower, meaningText) -> '<svg>…</svg>' (a scene for that phrase, else one for its particle). 240 x 150, feet on y = 128. */
(function () {
  const CSS = `.sc{width:100%;height:100%;display:block}.sc text{dominant-baseline:central;text-anchor:middle}
.sc .t{transform-box:fill-box;transform-origin:var(--ox,50%) var(--oy,50%);animation:sct var(--d,3s) ease-in-out var(--dl,0s) infinite var(--dir,alternate)}
@keyframes sct{0%,12%{transform:translate(var(--x0,0px),var(--y0,0px)) rotate(var(--r0,0deg)) scale(var(--s0,1));opacity:var(--o0,1)}88%,100%{transform:translate(var(--x1,0px),var(--y1,0px)) rotate(var(--r1,0deg)) scale(var(--s1,1));opacity:var(--o1,1)}}
@media (prefers-reduced-motion:reduce){.sc .t{animation:none}}`;
  // every group sets ALL its variables: custom properties inherit, so a moving person must not move its own arms twice
  const DEF = { x0: "0px", y0: "0px", x1: "0px", y1: "0px", r0: "0deg", r1: "0deg", s0: "1", s1: "1", o0: "1", o1: "1" };
  const unit = (k, v) => (/^[xy]/.test(k) ? v + "px" : /^r/.test(k) ? v + "deg" : String(v));
  // T: animate a group between a start and an end state (x/y px, r deg, s scale, o opacity)
  function T(inner, o) { o = o || {}; let st = ""; for (const k in DEF) st += `--${k}:${o[k] != null ? unit(k, o[k]) : DEF[k]};`;
    st += `--d:${o.d || 3}s;--dl:${o.dl || 0}s;--dir:${o.dir || "alternate"};--ox:${o.ox || "50%"};--oy:${o.oy || "50%"};`;
    return `<g class="t" style="${st}">${inner}</g>`; }
  const E = (e, x, y, s, a) => { const t = `<text x="${x}" y="${y}" font-size="${s || 28}">${e}</text>`; return a ? T(t, a) : t; };
  const FE = (e, x, y, s, a) => { const t = `<g transform="translate(${x},${y}) scale(-1,1)"><text x="0" y="0" font-size="${s || 28}">${e}</text></g>`; return a ? T(t, a) : t; };
  const R = (x, y, w, h, fill, rx, extra) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx || 0}" fill="${fill}" ${extra || ""}/>`;
  const C = (x, y, r, fill, extra) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra || ""}/>`;
  // the drawn person. o: s scale, flip, sk skin, hair, style (short|long|bun|cap|bald), top, bot, face (smile|sad|open|flat|grit), glasses, blush,
  //   armL / armR: degrees outward (0 = down, 90 = sideways, 180 = up) or {a0,a1,d,dl}, held: emoji in the right hand, heldL: in the left hand,
  //   walk: swing the legs, tilt: head tilt, t: T options that move the whole person, y: feet line
  function P(x, o) { o = o || {};
    const s = o.s || 1, fl = o.flip ? -1 : 1, sk = o.sk || "#F1C09B", hr = o.hair || "#3A2A22", tp = o.top || "#4F7BE8", bt = o.bot || "#3B4A6B", y = o.y == null ? 128 : o.y;
    const ink = "#2a1f1a", mo = { smile: `<path d="M-5 -75 Q0 -70 5 -75" stroke="${ink}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`,
      sad: `<path d="M-5 -71.5 Q0 -77 5 -71.5" stroke="${ink}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`,
      open: `<ellipse cx="0" cy="-73.5" rx="4" ry="3.4" fill="#7a2a2a"/>`, flat: `<path d="M-4 -73 H4" stroke="${ink}" stroke-width="1.6" stroke-linecap="round"/>`,
      grit: `<path d="M-5 -73 H5" stroke="${ink}" stroke-width="1.6"/><path d="M-3 -75v4M0 -75v4M3 -75v4" stroke="${ink}" stroke-width=".7"/>` }[o.face || "smile"];
    const eyes = o.closed ? `<path d="M-7 -82 h5 M2 -82 h5" stroke="${ink}" stroke-width="1.5" stroke-linecap="round"/>` : `<circle cx="-4.5" cy="-82" r="1.8" fill="${ink}"/><circle cx="4.5" cy="-82" r="1.8" fill="${ink}"/>`;
    const brow = o.face === "grit" || o.face === "sad" ? `<path d="M-8 -86 L-2 -85 M8 -86 L2 -85" stroke="${ink}" stroke-width="1.2"/>` : "";
    const gl = o.glasses ? `<circle cx="-4.5" cy="-82" r="4.4" fill="none" stroke="#222" stroke-width="1"/><circle cx="4.5" cy="-82" r="4.4" fill="none" stroke="#222" stroke-width="1"/><path d="M-0.2 -82h.4" stroke="#222"/>` : "";
    const bl = o.blush ? `<circle cx="-8" cy="-77.5" r="2.6" fill="#F28DA0" opacity=".75"/><circle cx="8" cy="-77.5" r="2.6" fill="#F28DA0" opacity=".75"/>` : "";
    const st = o.style || "short";
    const hairBack = st === "long" ? R(-14, -90, 28, 40, hr, 10) : "";
    const hairTop = st === "bald" ? "" : st === "cap" ? `<path d="M-13 -84 A13 13 0 0 1 13 -84 Z" fill="${o.cap || "#E5533D"}"/><rect x="-2" y="-86" width="18" height="4" rx="2" fill="${o.cap || "#E5533D"}"/>`
      : `<path d="M-13 -80 A13 13 0 0 1 13 -80 Q6 -88 -2 -86 Q-9 -85 -13 -80Z" fill="${hr}"/>${st === "bun" ? C(0, -96, 6, hr) : ""}`;
    const arm = (side, a) => { const sx = side === "L" ? -1 : 1, held = side === "R" ? o.held : o.heldL; if (a == null) a = 6;
      const an = typeof a === "object" ? a : { a0: a, a1: a }, sg = -sx;
      const body = `${R(-3, 0, 6, 24, tp, 3)}${C(0, 26, 3.8, sk)}${held ? E(held, 0, 38, o.hs || 18) : ""}`;
      return `<g transform="translate(${sx * 13},-63)">${T(body, { r0: sg * an.a0, r1: sg * an.a1, d: an.d || 1, dl: an.dl, ox: "50%", oy: "0%" })}</g>`; };
    const leg = (side) => { const sx = side === "L" ? -1 : 1, b = `${R(sx * 4.5 - 3.5, -34, 7, 34, bt, 3)}${R(sx * 4.5 - 4.5, -3, 10, 4, "#2b2b36", 2)}`;
      return o.walk ? T(b, { r0: sx * 24, r1: -sx * 24, d: .45, ox: "50%", oy: "0%" }) : b; };
    const head = `${hairBack}${C(0, -80, 12, sk)}${hairTop}${eyes}${brow}${gl}${bl}${mo}`;
    const body = `${leg("L")}${leg("R")}${R(-11, -66, 22, 34, tp, 7)}${R(-3, -69, 6, 6, sk)}${arm("L", o.armL)}${arm("R", o.armR)}${T(head, { r0: o.tilt || 0, r1: o.tilt || 0, ox: "50%", oy: "100%", d: 9 })}`;
    const g = `<g transform="translate(${x},${y}) scale(${fl * s},${s})">${body}</g>`;
    return o.t ? T(g, o.t) : g; }
  const SKY = "#DDEBFA", GR = "#BFE3B4", ROOM = "#F8E9C9", FLOOR = "#D9B98A";
  const S = (inner, bg, gr) => `<svg class="sc" viewBox="0 0 240 150" role="img" xmlns="http://www.w3.org/2000/svg">${R(0, 0, 240, 150, bg || SKY)}${R(0, 128, 240, 22, gr || GR)}${inner}</svg>`;
  const house = (x, y, k) => `<g transform="translate(${x},${y}) scale(${k || 1})">${R(-26, -34, 52, 34, "#F4D9A8")}<path d="M-32 -34 L0 -62 L32 -34Z" fill="#D9573F"/>${R(-7, -22, 14, 22, "#8A5A34", 2)}${R(10, -26, 10, 10, "#BFE6FF", 1)}${C(4, -10, 1.2, "#FFD34D")}</g>`;
  const door = (x, y) => `${R(x - 16, y - 54, 32, 54, "#8A5A34", 3)}${C(x + 9, y - 26, 2, "#FFD34D")}`;
  const bub = (x, y, w, h, inner) => `<g>${R(x - w / 2, y - h / 2, w, h, "#fff", 12, 'stroke="#C9D1E3" stroke-width="1.5"')}${C(x - w / 2 + 12, y + h / 2 + 5, 3.5, "#fff", 'stroke="#C9D1E3"')}${inner || ""}</g>`;
  const tree = (x, y, k) => `<g transform="translate(${x},${y}) scale(${k || 1})">${R(-4, -22, 8, 22, "#8A5A34")}${C(0, -34, 18, "#5FAF5C")}${C(-9, -26, 11, "#6DBE67")}</g>`;
  const heart = (x, y, d) => E("❤️", x, y, 18, { y0: 6, y1: -16, o0: 0, o1: 1, d: 1.6, dl: d || 0, dir: "normal" });
  const spark = (x, y, d, s) => E("✨", x, y, s || 18, { s0: .3, s1: 1.2, o0: 0, o1: 1, d: 1.2, dl: d || 0 });
  const mono = (t, x, y, sz, col) => `<text x="${x}" y="${y}" font-size="${sz}" font-weight="800" fill="${col || "#1B2333"}" font-family="Bricolage Grotesque,system-ui,sans-serif">${t}</text>`;

  // ---------- special scenes ----------
  const sceneLight = on => { const o0 = on ? .6 : 0, o1 = on ? 0 : .6, sw = on ? [14, -14] : [-14, 14];
    return S(`${R(0, 0, 240, 128, ROOM)}${R(0, 120, 240, 30, FLOOR)}${E("💡", 160, 40, 38)}
      ${T(`<path d="M160 52 L120 128 H200Z" fill="#FFE98A" opacity=".55"/>`, { o0: on ? 0 : 1, o1: on ? 1 : 0, d: 2 })}
      ${R(196, 70, 16, 30, "#fff", 4, 'stroke="#9AA4B8" stroke-width="1.5"')}${T(R(200, 74, 8, 12, "#2347C5", 2), { y0: on ? 12 : 0, y1: on ? 0 : 12, d: 2 })}
      ${P(70, { armR: { a0: 20, a1: 92, d: 2 }, top: "#E07A5F", face: "open" })}
      ${T(R(0, 0, 240, 150, "#0E1230"), { o0: on ? .6 : 0, o1: on ? 0 : .6, d: 2 })}`, ROOM, FLOOR); };
  const sceneVolume = up => S(`${R(0, 0, 240, 128, ROOM)}${R(0, 120, 240, 30, FLOOR)}${E("🔊", 150, 66, 46)}
      ${[0, 1, 2].map(i => T(`<path d="M${180 + i * 12} ${54 - i * 6} q${10 + i * 6} ${12 + i * 6} 0 ${24 + i * 12}" stroke="#2347C5" stroke-width="3" fill="none" stroke-linecap="round"/>`, { s0: up ? .4 : 1.2, s1: up ? 1.2 : .4, o0: up ? .2 : 1, o1: up ? 1 : .2, d: 1.6, dl: i * .12 })).join("")}
      <g transform="translate(60,92)">${C(0, 0, 18, "#fff", 'stroke="#1B2333" stroke-width="3"')}${T(R(-2, -16, 4, 14, "#E5533D", 2), { r0: up ? -50 : 50, r1: up ? 50 : -50, d: 1.6, ox: "50%", oy: "100%" })}</g>`, ROOM, FLOOR);
  const sceneGetUp = sun => S(`${sun ? E("☀️", 200, 30, 34, { r0: -10, r1: 10, d: 2 }) : ""}${R(30, 98, 110, 14, "#8A5A34", 3)}${R(30, 84, 100, 16, "#fff", 8, 'stroke="#9AA4B8"')}${R(30, 84, 24, 16, "#DDEBFA", 8)}
      ${P(140, { r: 0, t: { r0: -88, r1: 0, d: 2.2, ox: "50%", oy: "100%" }, y: 126, top: "#7A6FE0", face: "open" })}${E("⏰", 195, 108, 24, { r0: -12, r1: 12, d: .18 })}${sun ? "" : E("💤", 70, 60, 20, { y0: 10, y1: -10, d: 1.4 })}`, "#EAE6FF", "#C9BFA3");
  const sceneChase = (a, b) => S(`${R(0, 100, 240, 4, "#fff", 0, 'opacity=".5"')}${FE(b, 150, 112, 36, { x0: -30, x1: 40, d: 2.4, dir: "alternate" })}${FE(a, 90, 112, 40, { x0: -30, x1: 40, d: 2.4, dir: "alternate" })}${E("💨", 30, 112, 20, { x0: -30, x1: 40, d: 2.4 })}`);
  const sceneGive = (item, tag) => S(`${P(60, { armR: 70, top: "#E07A5F", flip: 0 })}${P(180, { armL: 60, flip: 1, top: "#4FB38A", sk: "#D9A27A", hair: "#222" })}${E(item, 120, 82, 26, { x0: -40, x1: 40, y0: -4, y1: -4, d: 2.2, dir: "alternate" })}${tag || ""}`);

  // key (phrase) -> [ {m: meaning regex, f: svg fn} ]
  const SP = {};
  const add = (k, m, f) => { (SP[k] = SP[k] || []).push({ m, f }); };
  add("make up", /invent|story|excuse|\blie\b|fib/i, () => S(`${P(95, { armR: { a0: 40, a1: 75, d: 1 }, face: "open", top: "#E58A3A" })}${bub(170, 52, 96, 62, `${E("🐉", 150, 52, 30, { s0: .4, s1: 1.1, d: 2, dir: "alternate" })}${E("📖", 188, 52, 26, { s0: .4, s1: 1, d: 2, dl: .3 })}`)}${spark(205, 18, .2)}`));
  add("make up", /cosmetic|make-?up|face|lipstick/i, () => S(`${R(0, 0, 240, 128, "#FDEBF2")}${P(90, { style: "long", hair: "#6B3A1E", top: "#E5599A", bot: "#5A3B7A", blush: 1, armR: { a0: 128, a1: 150, d: .7 }, held: "💄", hs: 16 })}${R(150, 38, 52, 70, "#fff", 10, 'stroke="#C9A0B8" stroke-width="3"')}${E("😍", 176, 74, 32, { s0: .8, s1: 1.15, d: 1.4 })}${spark(150, 26, 0)}${spark(206, 30, .5)}${spark(132, 64, .9, 14)}`, "#FDEBF2", "#EAD2DD"));
  add("make up", /argument|friend|quarrel|forgive|again|sorry|reconcil/i, () => S(`${P(0, { top: "#4F7BE8", face: "sad", flip: 0, y: 128, t: { x0: 50, x1: 100, d: 2.4, dir: "alternate" } })}${P(0, { top: "#E07A5F", face: "sad", flip: 1, sk: "#D9A27A", hair: "#222", t: { x0: 190, x1: 140, d: 2.4, dir: "alternate" } })}${E("❤️", 120, 54, 30, { s0: .2, s1: 1.2, o0: 0, o1: 1, d: 2.4 })}${E("🤝", 120, 100, 22, { o0: 0, o1: 1, d: 2.4 })}`));
  add("make for", null, () => S(`${house(205, 128, 1.1)}${P(0, { walk: 1, armR: 20, t: { x0: 20, x1: 130, d: 3, dir: "normal" } })}`));
  add("make out", /discern|see|hear|small detail/i, () => S(`${P(70, { armR: 122, held: "🔭", hs: 22, face: "open" })}${E("🦌", 190, 112, 22)}${T(bub(190, 50, 40, 34, mono("?", 190, 57, 24, "#2347C5")), { o0: 1, o1: 0, d: 2.2 })}${T(bub(190, 50, 40, 34, mono("!", 190, 57, 24, "#1E7F4F")), { o0: 0, o1: 1, d: 2.2 })}`));
  add("make over", /appearance/i, () => S(`${P(120, { style: "long", hair: "#3A2A22", top: "#8A94A6", bot: "#6B7280", t: { o0: 1, o1: 0, d: 2.2 } })}${P(120, { style: "long", hair: "#E0A03A", top: "#E5599A", bot: "#5A3B7A", blush: 1, t: { o0: 0, o1: 1, d: 2.2 } })}${spark(80, 50, 0)}${spark(165, 46, .4)}${E("💇‍♀️", 190, 100, 26)}`));
  const thief = () => S(`${E("💨", 40, 108, 22, { x0: -10, x1: 40, d: 2, dir: "normal", o0: 0, o1: 1 })}${P(0, { walk: 1, face: "flat", top: "#2B2B36", held: "💰", armR: 70, armL: 20, flip: 0, t: { x0: 40, x1: 200, d: 2, dir: "normal" } })}${FE("🚓", 40, 106, 30, { x0: -30, x1: 60, d: 2, dir: "normal" })}`);
  add("make off with", null, thief); add("make away with", null, thief); add("make off", null, thief);
  add("make after", null, () => sceneChase("🐕", "🐈")); add("go after", null, () => sceneChase("🐕", "🐈"));
  add("make up for", null, () => sceneGive("🎁")); add("make it up to", null, () => sceneGive("🎁"));
  add("take after", null, () => S(`${P(85, { s: 1.12, glasses: 1, style: "long", blush: 1, armL: { a0: 20, a1: 130, d: 1.2 }, armR: { a0: 20, a1: 130, d: 1.2 }, top: "#2B8A7B", hair: "#6B4B2A" })}${P(160, { s: .78, glasses: 1, style: "long", blush: 1, armL: { a0: 20, a1: 130, d: 1.2 }, armR: { a0: 20, a1: 130, d: 1.2 }, top: "#2B8A7B", hair: "#6B4B2A" })}${E("≈", 122, 78, 30)}${heart(122, 46, 0)}`));
  add("take off", null, () => S(`${R(0, 118, 240, 8, "#8A94A6")}${E("✈️", 60, 100, 40, { x0: 0, y0: 0, x1: 130, y1: -70, r0: 0, r1: -10, d: 3, dir: "normal" })}${P(30, { s: .6, armR: { a0: 120, a1: 160, d: .6 } })}${E("🧥", 190, 72, 24, { x0: 0, y0: 0, x1: 20, y1: 30, r1: 25, d: 2.2 })}`));
  add("take out", null, () => S(`${P(60, { armR: { a0: 60, a1: 120, d: 1.6 }, face: "open" })}${E("📦", 150, 104, 44)}${E("⚽", 150, 92, 24, { y0: 8, y1: -44, d: 1.6 })}`));
  add("take away", null, () => S(`${P(0, { walk: 1, armR: 70, held: "🍽️", hs: 22, top: "#E07A5F", t: { x0: 20, x1: 200, d: 3, dir: "normal" } })}${R(180, 96, 50, 6, "#8A5A34", 2)}${R(188, 102, 5, 26, "#8A5A34")}${R(217, 102, 5, 26, "#8A5A34")}`));
  add("take in", /absorb|information|learn/i, () => S(`${P(150, { face: "open", glasses: 0, top: "#7A6FE0" })}${R(40, 86, 40, 36, "#fff", 4, 'stroke="#9AA4B8"')}${E("📚", 60, 100, 28)}${[0, 1, 2].map(i => E("✨", 80, 90, 16, { x0: 0, y0: 0, x1: 62, y1: -34 - i * 4, o0: 1, o1: 0, d: 1.8, dl: i * .5, dir: "normal" })).join("")}${E("💡", 150, 28, 24, { s0: .3, s1: 1.1, o0: 0, o1: 1, d: 1.8 })}`));
  add("take up", /hobby|start|new/i, () => S(`${P(110, { held: "🎸", hs: 30, armR: { a0: 70, a1: 90, d: .5 }, top: "#E07A5F", face: "open" })}${T(`${R(150, 40, 54, 24, "#FFC94D", 12)}${mono("NEW!", 177, 57, 16)}`, { s0: .7, s1: 1.1, d: 1 })}${E("🎵", 70, 60, 20, { y0: 10, y1: -14, o0: 0, o1: 1, d: 1.6 })}`));
  add("take over", null, () => S(`${P(80, { top: "#8A94A6" })}${P(165, { top: "#2347C5", face: "open", hair: "#222" })}${E("👑", 80, 34, 28, { x0: 0, y0: 0, x1: 85, y1: 0, d: 2.2 })}`));
  add("take apart", null, () => S(`${E("⏰", 120, 82, 34, { o0: 1, o1: .3, d: 1.6 })}${[["⚙️", -60, -30], ["🔩", 60, -26], ["🔧", -52, 30], ["🔋", 56, 30]].map(([e, x, y], i) => E(e, 120, 82, 24, { x1: x, y1: y, r1: 120, o0: 0, o1: 1, d: 1.6, dl: i * .05 })).join("")}`));
  add("take down", /note|write/i, () => S(`${P(80, { armR: { a0: 40, a1: 60, d: .4 }, held: "✍️", armL: 30, heldL: "📝", top: "#4FB38A" })}${P(180, { flip: 1, face: "open", top: "#E07A5F", armL: 60 })}${bub(160, 44, 52, 30, E("🗣️", 160, 44, 20))}`));
  add("put on", null, () => S(`${P(120, { style: "bald", face: "smile" })}${E("🧢", 120, 46, 28, { y0: -50, y1: 0, d: 1.6, dir: "normal" })}${E("🧥", 190, 90, 34, { x0: 0, x1: -50, y0: 0, y1: -8, d: 2 })}`));
  add("put off", /postpone|later/i, () => S(`${R(30, 30, 80, 70, "#fff", 10, 'stroke="#C9D1E3" stroke-width="2"')}${mono("MON", 54, 66, 24, "#2347C5")}${T(`<path d="M50 74 L90 74" stroke="#E5533D" stroke-width="4"/>`, { o0: 1, o1: 1 })}${T(mono("→", 135, 68, 30), { x0: -6, x1: 14, d: 1 })}${R(150, 30, 80, 70, "#fff", 10, 'stroke="#C9D1E3" stroke-width="2"')}${mono("FRI", 172, 66, 24, "#E5533D")}${P(120, { s: .5, y: 148, armL: { a0: 50, a1: 70, d: 1 }, armR: { a0: 50, a1: 70, d: 1 } })}`));
  add("put off", /stop liking|dislike|disgust/i, () => S(`${P(0, { face: "sad", flip: 0, t: { x0: 130, x1: 100, d: 1.6 } })}${E("🥦", 60, 104, 40)}${E("🤢", 100, 40, 28, { s0: .3, s1: 1.1, o0: 0, o1: 1, d: 1.6 })}`));
  add("put out", /extinguish|fire/i, () => S(`${E("🧯", 50, 96, 40)}${E("💨", 92, 94, 22, { x0: 0, x1: 28, o0: 0, o1: 1, d: 1.4 })}${E("🔥", 160, 92, 56, { s0: 1, s1: .05, o0: 1, o1: 0, d: 2.4, oy: "100%", dir: "normal" })}${E("💧", 128, 84, 18, { x1: 24, y1: 14, o0: 1, o1: 0, d: 1 })}`));
  add("put away", null, () => S(`${E("📦", 170, 108, 46)}${E("🧸", 70, 104, 32, { x0: 0, y0: 0, x1: 100, y1: -2, d: 2, dir: "normal" })}${P(50, { s: .8, armR: { a0: 50, a1: 80, d: 1 } })}`));
  add("put down", null, () => S(`${R(130, 96, 90, 8, "#8A5A34", 2)}${R(138, 104, 6, 24, "#8A5A34")}${R(206, 104, 6, 24, "#8A5A34")}${P(70, { armR: { a0: 70, a1: 70 }, face: "smile" })}${E("📖", 150, 60, 28, { x0: -20, y0: 0, x1: 10, y1: 30, d: 1.8 })}`));
  add("put up", /stay|house|night|guest/i, () => S(`${house(180, 128, 1.4)}${P(125, { s: .9, flip: 1, armL: { a0: 30, a1: 140, d: .8 }, top: "#4FB38A" })}${P(0, { walk: 1, s: .9, held: "🧳", armR: 60, t: { x0: 10, x1: 80, d: 2.4, dir: "normal" } })}${E("🛏️", 195, 70, 22)}`));
  add("put up with", null, () => S(`${P(120, { face: "grit", closed: 1, armL: 40, armR: 40, top: "#8A94A6" })}${[[56, 60], [190, 60], [60, 104], [188, 104]].map(([x, y], i) => E(i % 2 ? "📢" : "🔊", x, y, 28, { s0: .8, s1: 1.25, d: .6, dl: i * .1 })).join("")}`));
  add("give up", null, () => S(`${P(100, { face: "sad", armL: { a0: 140, a1: 165, d: .8 }, armR: { a0: 140, a1: 165, d: .8 }, top: "#E07A5F" })}${R(150, 96, 46, 6, "#8A5A34", 2)}${E("🧩", 172, 86, 28)}${E("🏳️", 214, 70, 34, { r0: -12, r1: 12, d: 1.2 })}`));
  add("give back", null, () => sceneGive("⚽"));
  const giveAway = () => S(`${P(50, { armR: 70, top: "#E07A5F", s: 1.05 })}${P(150, { armL: 60, flip: 1, s: .7, top: "#4FB38A", sk: "#D9A27A", hair: "#222" })}${P(205, { flip: 1, s: .7, armL: 80, top: "#7A6FE0", hair: "#E0A03A" })}${[0, 1].map(i => E("🎁", 80, 86, 22, { x0: 0, x1: 70 + i * 55, y0: 0, y1: 0, d: 2, dl: i * .7, dir: "normal" })).join("")}${R(150, 22, 64, 26, "#1E7F4F", 8)}${mono("FREE", 163, 41, 17, "#fff")}`);
  add("give away", /free|distribut|without/i, giveAway); add("give out", /distribut|hand/i, giveAway);
  add("give way", null, () => S(`${R(0, 96, 240, 30, "#6B7280")}${R(0, 110, 240, 2, "#fff", 0, 'opacity=".7"')}${R(188, 40, 4, 58, "#8A94A6")}<path d="M180 40 H200 L190 56Z" fill="#fff" stroke="#E5533D" stroke-width="3"/>${FE("🚗", 150, 80, 30)}${E("🚙", 30, 112, 32, { x0: -40, x1: 280, d: 3, dir: "normal" })}`));
  add("look after", null, () => S(`${P(110, { style: "long", hair: "#6B3A1E", top: "#E5599A", armL: { a0: 45, a1: 52, d: 1.4 }, armR: { a0: 45, a1: 52, d: 1.4 }, tilt: 8, blush: 1 })}${E("👶", 110, 80, 26, { r0: -6, r1: 6, d: 1.4 })}${heart(70, 60, 0)}${heart(150, 56, .6)}`));
  add("look for", null, () => S(`${P(60, { armR: { a0: 40, a1: 105, d: 1.8 }, held: "🔍", hs: 24, face: "open" })}${E("🌿", 170, 110, 40)}${E("🗝️", 172, 114, 18)}${bub(100, 30, 40, 30, mono("?", 100, 37, 22, "#2347C5"))}`));
  add("look up", /find|word|dictionary|book|online/i, () => S(`${P(60, { top: "#4FB38A", armR: 50 })}${R(100, 66, 56, 44, "#fff", 4, 'stroke="#9AA4B8"')}${R(156, 66, 56, 44, "#fff", 4, 'stroke="#9AA4B8"')}${[0, 1, 2, 3].map(i => R(108, 76 + i * 9, 40, 3, "#C9D1E3")).join("")}${[0, 1, 2, 3].map(i => R(164, 76 + i * 9, 40, 3, "#C9D1E3")).join("")}${E("🔍", 120, 90, 28, { x0: 0, y0: -8, x1: 70, y1: 10, d: 2 })}`));
  add("look up to", null, () => S(`${P(170, { s: 1.3, top: "#E5533D", hair: "#222", style: "short", armL: 25, armR: 25 })}${E("⭐", 170, 22, 24, { r0: -20, r1: 20, d: 1.2 })}${P(70, { s: .7, tilt: -14, top: "#4F7BE8", face: "open" })}${E("✨", 74, 66, 14, { s0: .5, s1: 1.3, d: .8 })}`));
  add("look down on", null, () => S(`${P(170, { s: 1.3, tilt: 10, face: "flat", top: "#8A94A6", armL: 60, armR: 60 })}${P(70, { s: .7, face: "sad", top: "#4F7BE8" })}${E("😒", 170, 22, 22)}`));
  add("look forward to", null, () => S(`${P(80, { face: "open", t: { y0: 0, y1: -12, d: .5 }, armL: { a0: 20, a1: 140, d: .5 }, armR: { a0: 20, a1: 140, d: .5 } })}${E("🎂", 180, 90, 42, { s0: .9, s1: 1.15, d: 1 })}${E("📅", 180, 40, 28)}${spark(150, 62, .2)}`));
  add("look out", null, () => S(`${E("🪴", 140, 40, 34, { y0: -40, y1: 64, d: 1.4, dir: "normal" })}${E("⚠️", 140, 20, 22, { s0: .8, s1: 1.4, d: .4 })}${P(60, { armR: 110, face: "open", top: "#E07A5F" })}${P(0, { top: "#4F7BE8", face: "open", t: { x0: 125, x1: 190, d: 1.4, dir: "normal" } })}`));
  add("look into", null, () => S(`${P(70, { cap: "#8A5A34", style: "cap", armR: { a0: 40, a1: 75, d: 1.6 }, held: "🔍", hs: 26, top: "#8A6A44", face: "flat" })}${E("👣", 150, 118, 26)}${E("👣", 185, 112, 26)}`));
  add("look back", null, () => S(`${P(80, { face: "flat", tilt: -8, flip: 1 })}${bub(170, 50, 90, 52, `${E("📷", 150, 50, 26)}${E("🏖️", 190, 50, 26)}`)}`));
  add("turn on", null, () => sceneLight(true)); add("turn off", null, () => sceneLight(false)); add("turn out", /stop|light/i, () => sceneLight(false));
  add("turn down", /sound|quiet|volume/i, () => sceneVolume(false)); add("turn up", /volume|increase|louder/i, () => sceneVolume(true));
  add("turn up", /appear|arrive/i, () => S(`${R(100, 74, 36, 54, "#8A5A34", 3)}${P(0, { top: "#E07A5F", face: "open", armL: { a0: 20, a1: 140, d: .6 }, t: { x0: 110, x1: 170, o0: 0, o1: 1, d: 1.6 } })}${E("🎉", 60, 60, 30, { s0: .5, s1: 1.2, d: 1 })}`));
  add("turn into", null, () => S(`${E("🐛", 100, 100, 44, { o0: 1, o1: 0, d: 2 })}${E("🦋", 140, 66, 48, { s0: .3, s1: 1.1, o0: 0, o1: 1, d: 2 })}${spark(110, 50, 0)}${spark(172, 80, .5)}`));
  add("turn in", /bed|sleep/i, () => S(`${R(40, 98, 130, 14, "#8A5A34", 3)}${R(40, 84, 130, 18, "#fff", 8, 'stroke="#9AA4B8"')}${R(40, 84, 28, 18, "#DDEBFA", 8)}${P(168, { top: "#7A6FE0", closed: 1, t: { r0: 0, r1: -88, d: 2, ox: "50%", oy: "100%", dir: "normal" }, y: 126 })}${E("💤", 190, 50, 22, { y0: 10, y1: -14, o0: 0, o1: 1, d: 1.6 })}`, "#2A2F5C", "#3A3F6C"));
  add("turn away", null, () => S(`${door(190, 128)}${P(150, { flip: 1, armL: 100, top: "#2B2B36", face: "flat" })}${E("🚫", 192, 52, 28)}${P(60, { top: "#4F7BE8", face: "sad", t: { x0: 0, x1: -30, d: 2 } })}`));
  add("get up", /bed|wake|rise/i, () => sceneGetUp(true)); add("wake up", null, () => sceneGetUp(true));
  const comeTo = () => S(`${P(120, { t: { r0: -88, r1: 0, d: 2.4, ox: "50%", oy: "100%" }, y: 126, face: "open", top: "#4F7BE8" })}${E("💫", 120, 30, 24, { r0: 0, r1: 360, d: 2.4, dir: "normal" })}`);
  add("come around", /conscious|recover|wake/i, comeTo); add("come round", /conscious|wake/i, comeTo); add("come to", /conscious|wake/i, comeTo);
  add("get along", null, () => S(`${P(0, { walk: 1, armR: 40, t: { x0: 50, x1: 130, d: 3, dir: "normal" } })}${P(0, { walk: 1, flip: 1, armL: 40, top: "#E07A5F", hair: "#E0A03A", t: { x0: 78, x1: 158, d: 3, dir: "normal" } })}${E("❤️", 120, 40, 22, { x0: -20, x1: 60, d: 3, dir: "normal" })}`));
  add("get over", /ill|better|sick/i, () => S(`${P(120, { face: "sad", top: "#B8D8B0", sk: "#C7D9A0", t: { o0: 1, o1: 0, d: 2.2 } })}${E("🤒", 120, 30, 26, { o0: 1, o1: 0, d: 2.2 })}${P(120, { face: "open", armL: { a0: 30, a1: 110 }, armR: { a0: 30, a1: 110 }, t: { o0: 0, o1: 1, d: 2.2 } })}${E("💪", 160, 70, 28, { s0: .3, s1: 1.2, o0: 0, o1: 1, d: 2.2 })}`));
  add("get away", /escape/i, () => S(`${FE("🚓", 40, 106, 30, { x0: -40, x1: 40, d: 2.4, dir: "normal" })}${P(0, { walk: 1, face: "open", t: { x0: 60, x1: 210, d: 2.4, dir: "normal" } })}`));
  add("get together", /meet|social/i, () => S(`${[[0, 40, "#4F7BE8"], [1, 200, "#E07A5F"], [0, 120, "#4FB38A"]].map(([f, x, c], i) => P(0, { flip: x > 120 ? 1 : 0, top: c, face: "open", t: { x0: x, x1: 70 + i * 50, d: 2, dir: "normal" } })).join("")}${E("🎉", 120, 30, 30, { s0: .2, s1: 1.2, o0: 0, o1: 1, d: 2 })}`));
  add("get down", /depress|unhappy|sad/i, () => S(`${P(120, { face: "sad", tilt: 8, t: { y0: 0, y1: 8, d: 1.6 }, top: "#8A94A6" })}${E("🌧️", 120, 26, 44, { y0: 0, y1: 4, d: 1.6 })}`, "#C9D1E3", "#9DB59A"));
  add("come up with", null, () => S(`${P(100, { face: "open", armR: 120 })}${E("💡", 100, 26, 34, { s0: .2, s1: 1.2, o0: 0, o1: 1, d: 1.2 })}${spark(130, 30, .3)}${spark(70, 34, .6)}`));
  add("come across", null, () => S(`${P(0, { walk: 1, face: "open", t: { x0: 20, x1: 90, d: 2.2, dir: "normal" } })}${E("🪙", 170, 120, 22, { s0: .9, s1: 1.2, d: .8 })}${E("❗", 150, 40, 24, { o0: 0, o1: 1, d: 2.2, dir: "normal", dl: .8 })}`));
  add("come back", null, () => S(`${house(30, 128, 1)}${P(0, { walk: 1, armR: { a0: 20, a1: 120, d: .6 }, t: { x0: 230, x1: 80, s0: .8, d: 3, dir: "normal" } })}`));
  add("come in", null, () => S(`${R(120, 40, 110, 88, "#F4D9A8")}${door(150, 128)}${P(0, { walk: 1, t: { x0: 20, x1: 150, o0: 1, o1: 0, d: 2.4, dir: "normal" } })}${P(205, { flip: 1, s: .8, armL: { a0: 30, a1: 140, d: .8 }, top: "#4FB38A" })}`));
  add("come out", null, () => S(`${R(0, 40, 110, 88, "#F4D9A8")}${door(70, 128)}${P(0, { walk: 1, t: { x0: 60, x1: 190, o0: 0, o1: 1, d: 2.4, dir: "normal" } })}${E("☀️", 200, 26, 28)}`));
  add("go away", null, () => S(`${P(0, { walk: 1, armL: { a0: 20, a1: 120, d: .6 }, flip: 0, t: { x0: 60, x1: 210, s1: .45, o1: 0, d: 3, dir: "normal" } })}`));
  add("go out", null, () => S(`${R(0, 40, 110, 88, "#F4D9A8")}${door(70, 128)}${P(0, { walk: 1, t: { x0: 60, x1: 190, o0: 0, o1: 1, d: 2.4, dir: "normal" } })}${E("🌳", 205, 96, 40)}`));
  add("go off", /alarm|ring|explode/i, () => S(`${E("⏰", 120, 78, 56, { r0: -10, r1: 10, d: .12 })}${E("🔔", 70, 50, 24, { r0: -20, r1: 20, d: .15 })}${E("🔔", 172, 50, 24, { r0: 20, r1: -20, d: .15 })}${E("💥", 190, 108, 28, { s0: .4, s1: 1.2, d: .6 })}`, "#FDEBD0"));
  add("go up", /rise|climb/i, () => S(`${E("🎈", 70, 80, 44, { y0: 20, y1: -40, d: 2.2, dir: "normal" })}${E("🎈", 130, 84, 40, { y0: 20, y1: -44, d: 2.6, dir: "normal", dl: .5 })}${E("🎈", 190, 80, 38, { y0: 20, y1: -40, d: 2.4, dir: "normal", dl: 1 })}`));
  add("go down", /decrease|smaller|fall/i, () => S(`${R(40, 24, 160, 100, "#fff", 8, 'stroke="#C9D1E3" stroke-width="2"')}<polyline points="56,44 92,56 120,70 150,90 184,112" fill="none" stroke="#E5533D" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>${E("📉", 190, 40, 24)}`));
  add("pick up", /lift|hand/i, () => S(`${P(80, { armR: { a0: 30, a1: 60, d: 1.4 }, held: "⚽", hs: 20, face: "open" })}${E("⚽", 150, 116, 22, { x0: -50, y0: 0, x1: -50, y1: -34, d: 1.4 })}`));
  add("pick out", null, () => S(`${["🍎", "🍎", "🍐", "🍎"].map((e, i) => E(e, 60 + i * 40, 108, 32, i === 2 ? { y0: 0, y1: -30, d: 1.2 } : null)).join("")}${E("✅", 140, 52, 24, { s0: .2, s1: 1.2, o0: 0, o1: 1, d: 1.2 })}${E("👆", 140, 70, 24, { y0: -10, y1: 14, d: 1.2 })}`));
  add("break down", null, () => S(`${E("🚗", 120, 100, 56, { x0: -3, x1: 3, d: .1 })}${E("💨", 150, 72, 24, { y0: 8, y1: -24, o0: 0, o1: 1, d: 1.4, dir: "normal" })}${E("🔧", 190, 106, 28, { r0: -20, r1: 20, d: .8 })}`));

  // ---------- one scene for each little word: used when a phrase has no scene of its own ----------
  const PS = {};
  const stairs = (dir) => { let s = ""; for (let i = 0; i < 6; i++) { const x = dir > 0 ? 70 + i * 22 : 70 + (5 - i) * 22, h = 10 + i * 12; s += R(x, 128 - h, 24, h, "#C9B08A"); } return s; };
  PS.up = () => S(`${stairs(1)}${P(0, { walk: 1, t: { x0: 60, y0: 0, x1: 170, y1: -66, d: 3, dir: "normal" } })}${E("⬆️", 200, 24, 22)}`);
  PS.down = () => S(`${stairs(-1)}${P(0, { walk: 1, t: { x0: 70, y0: -66, x1: 170, y1: 0, d: 3, dir: "normal" } })}${E("⬇️", 40, 24, 22)}`);
  PS["in"] = () => S(`${R(130, 30, 100, 98, "#F4D9A8")}${R(128, 24, 104, 8, "#D9573F")}${door(180, 128)}${P(0, { walk: 1, t: { x0: 20, x1: 180, o0: 1, o1: 0, d: 2.6, dir: "normal" } })}`);
  PS.out = () => S(`${R(0, 30, 100, 98, "#F4D9A8")}${R(0, 24, 104, 8, "#D9573F")}${door(50, 128)}${P(0, { walk: 1, t: { x0: 50, x1: 190, o0: 0, o1: 1, d: 2.6, dir: "normal" } })}${E("🌳", 214, 96, 36)}`);
  PS.on = () => sceneLight(true); PS.off = () => sceneLight(false);
  PS.over = () => S(`${R(106, 84, 6, 44, "#8A5A34")}${R(150, 84, 6, 44, "#8A5A34")}${R(100, 88, 62, 6, "#A87444", 2)}${R(100, 104, 62, 6, "#A87444", 2)}${T(P(0, { armL: 150, armR: 150, face: "open", y: 128, t: { y0: 0, y1: -40, d: 1.3 } }), { x0: 36, x1: 200, d: 2.6, dir: "alternate" })}`);
  PS.onto = () => S(`${R(130, 90, 60, 38, "#C9A06A", 3)}${P(0, { armL: 140, armR: 140, face: "open", t: { x0: 70, y0: 0, x1: 160, y1: -36, d: 2.2, dir: "normal" } })}`);
  PS.under = () => S(`${R(60, 84, 120, 8, "#8A5A34", 3)}${R(66, 92, 8, 36, "#8A5A34")}${R(166, 92, 8, 36, "#8A5A34")}${E("🐈", 40, 112, 34, { x0: 0, x1: 160, d: 2.6, dir: "alternate" })}${E("⬇️", 120, 56, 18)}`);
  PS.away = () => S(`${house(40, 128, 1)}${P(0, { walk: 1, armR: { a0: 20, a1: 130, d: .6 }, t: { x0: 70, x1: 220, s1: .5, o1: 0, d: 3, dir: "normal" } })}`);
  PS.back = () => S(`${house(205, 128, 1.1)}${P(0, { walk: 1, armR: { a0: 20, a1: 130, d: .6 }, t: { x0: 20, x1: 140, s0: .5, d: 3, dir: "normal" } })}${E("↩️", 40, 30, 24)}`);
  PS.around = () => S(`${tree(120, 118, 1.2)}<g transform="translate(75,128)"><g><animateMotion dur="5s" repeatCount="indefinite" path="M0,0 a45,8 0 1,0 90,0 a45,8 0 1,0 -90,0"/>${P(0, { walk: 1, s: .75, y: 0 })}</g></g>${E("🔄", 205, 28, 26, { r0: 0, r1: 360, d: 3, dir: "normal" })}`);
  PS.through = () => S(`${P(0, { walk: 1, t: { x0: -10, x1: 240, d: 3.6, dir: "normal" } })}<path d="M70 128 Q70 52 120 52 Q170 52 170 128Z" fill="#7A6A52"/><path d="M100 128 Q100 84 120 84 Q140 84 140 128Z" fill="#2b2230"/>${R(86, 120, 68, 8, GR)}`);
  PS.across = () => S(`${R(0, 96, 240, 32, "#6B7280")}${[0, 1, 2, 3, 4, 5].map(i => R(20 + i * 38, 100, 18, 24, "#fff", 0, 'opacity=".85"')).join("")}${P(0, { walk: 1, y: 124, t: { x0: -10, x1: 240, d: 3.2, dir: "normal" } })}${E("🚗", 120, 90, 24, { x0: 150, x1: -150, d: 3.2, dir: "normal", dl: 1.2 })}`);
  PS.at = () => S(`${P(60, { armR: 82, face: "open", held: "🏹", hs: 22 })}${E("🎯", 190, 84, 46)}${E("💥", 190, 84, 22, { s0: .2, s1: 1.4, o0: 0, o1: 1, d: 1.2 })}`);
  PS.with = () => S(`${P(0, { walk: 1, armR: 40, t: { x0: 40, x1: 120, d: 3, dir: "normal" } })}${P(0, { walk: 1, flip: 1, armL: 40, top: "#E07A5F", hair: "#E0A03A", style: "long", t: { x0: 68, x1: 148, d: 3, dir: "normal" } })}${heart(120, 30, 0)}`);
  PS["for"] = () => sceneGive("🎁", E("🎂", 120, 34, 22));
  PS.after = () => sceneChase("🧒", "⚽");
  PS.about = () => S(`${P(90, { face: "open", armR: { a0: 40, a1: 80, d: 1 } })}${bub(170, 48, 100, 58, `${E("🌍", 150, 48, 24)}${E("🐶", 186, 48, 24)}`)}`);
  PS.along = () => S(`<path d="M0 128 H240" stroke="#C9B08A" stroke-width="6" stroke-dasharray="14 8"/>${[0, 1].map(i => T(tree(0, 120, 1), { x0: 260 + i * 130, x1: -80 + i * 130, d: 3.6, dir: "normal" })).join("")}${P(100, { walk: 1, armR: 30 })}`);
  PS.by = () => S(`${tree(150, 118, 1.3)}${P(0, { walk: 1, t: { x0: 20, x1: 230, d: 3, dir: "normal" } })}${E("👋", 120, 40, 20)}`);
  PS.to = () => S(`${E("🚩", 200, 100, 40)}${P(0, { walk: 1, t: { x0: 20, x1: 170, d: 2.6, dir: "normal" } })}`);
  PS.above = () => S(`${P(80, { tilt: -10, face: "open" })}${E("☁️", 160, 30, 40)}${E("🎈", 160, 64, 36, { y0: 4, y1: -8, d: 1.6 })}${E("⬆️", 160, 100, 18)}`);
  ["into"].forEach(k => PS[k] = PS["in"]); PS.upon = PS.on; PS.below = PS.down; PS.round = PS.around; PS.from = PS.away; PS.of = PS.with; PS.towards = PS.to; PS.forth = PS.to; PS.forward = PS.to; PS.ahead = PS.to; PS.together = PS.with; PS.apart = PS.away;

  let done = false;
  function css() { if (done) return; done = true; const s = document.createElement("style"); s.textContent = CSS; document.head.appendChild(s); }
  const generic = label => S(`${P(80, { face: "open", armR: { a0: 40, a1: 80, d: 1 } })}${bub(165, 50, 130, 50, `<text x="165" y="55" font-size="${label.length > 14 ? 13 : 17}" font-weight="800" fill="#2347C5" font-family="Bricolage Grotesque,system-ui,sans-serif">${label}</text>`)}`);
  // phrase = "make up", meaning = its meaning text, particle = the little word that picked the room ("up")
  function get(phrase, meaning, particle) { css(); const k = String(phrase || "").toLowerCase().trim(), list = SP[k];
    if (list) { const hit = list.find(x => x.m && x.m.test(meaning || "")) || list.find(x => !x.m); if (hit) return hit.f(); }
    const f = PS[particle || k.split(/\s+/)[1]]; return f ? f() : generic(k.replace(/[<>&]/g, "")); }
  // only a scene made for this phrase and meaning (null when it would fall back to the little-word scene)
  function exact(phrase, meaning) { css(); const list = SP[String(phrase || "").toLowerCase().trim()]; if (!list) return null; const hit = list.find(x => x.m && x.m.test(meaning || "")) || list.find(x => !x.m); return hit ? hit.f() : null; }
  window.Scenes = { get, exact, has: k => !!SP[String(k).toLowerCase()] };
})();
