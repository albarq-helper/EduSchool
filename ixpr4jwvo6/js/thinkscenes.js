/* 🧠 Thinking Lab — one picture per experiment (SVG with emoji actors), each with a hidden 🥚 that opens its game. */
(function () {
  const W = 600, H = 300;
  const sky = (a, b) => `<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#sk)"/>`;
  const ground = (c, y = 230) => `<rect y="${y}" width="${W}" height="${H - y}" fill="${c}"/>`;
  const E = (x, y, s, ch, cls = "", extra = "") => `<text x="${x}" y="${y}" font-size="${s}" text-anchor="middle" dominant-baseline="central" class="${cls}" ${extra}>${ch}</text>`;
  const T = (x, y, s, txt, fill = "#1B2333", w = 700) => `<text x="${x}" y="${y}" font-size="${s}" font-weight="${w}" fill="${fill}" text-anchor="middle" font-family="Atkinson Hyperlegible, system-ui">${txt}</text>`;
  // the hidden egg: small, a bit see-through, it wiggles when found by the pointer
  const egg = (x, y) => `<g class="tl-egg" data-egg tabindex="0" role="button" aria-label="A hidden egg"><circle cx="${x}" cy="${y}" r="16" fill="transparent"/>${E(x, y, 18, "🥚")}</g>`;
  const S = {
    gyges: () => sky("#FFE9B8", "#FFD1DC") + ground("#B8E0A8") + `<circle cx="300" cy="120" r="70" fill="#fff" opacity=".35"/>` +
      E(300, 130, 70, "💍", "tl-bob") + E(150, 190, 64, "🧍", "tl-fade") + E(470, 195, 46, "👛") + E(520, 200, 36, "🍪") + T(300, 40, 20, "Nobody can see you…") + egg(560, 270),
    cave: () => `<rect width="${W}" height="${H}" fill="#2A2233"/><path d="M0 0H600V300H0Z M60 300 Q300 -40 540 300Z" fill="#14101A"/>` +
      `<rect x="150" y="60" width="300" height="140" rx="8" fill="#4A3B2E"/>` + E(230, 130, 60, "🐎", "tl-shadow") + E(370, 130, 56, "🌳", "tl-shadow") +
      E(300, 250, 44, "🕯️", "tl-flicker") + E(110, 255, 40, "🧍") + E(490, 255, 40, "🧍") + `<circle cx="560" cy="40" r="26" fill="#FFE27A" opacity=".9"/>` + egg(40, 40),
    theseus: () => sky("#BFE6FF", "#E8F6FF") + `<rect y="210" width="${W}" height="90" fill="#4AA3DF"/>` +
      `<path d="M130 200 H470 L430 245 H170 Z" fill="#8B5A2B"/>` + [0, 1, 2, 3, 4, 5, 6, 7].map(i => `<rect x="${150 + i * 38}" y="204" width="34" height="14" rx="3" fill="${i % 3 === 0 ? "#D9A066" : "#A0522D"}" stroke="#5A3410"/>`).join("") +
      `<rect x="296" y="60" width="8" height="145" fill="#5A3410"/><path d="M304 70 L400 180 H304Z" fill="#fff"/><path d="M296 80 L220 180 H296Z" fill="#F6E7C8"/>` + E(90, 255, 34, "🔨", "tl-bob") + egg(560, 265),
    nature: () => sky("#9ED8FF", "#DFF3FF") + `<ellipse cx="300" cy="250" rx="260" ry="60" fill="#F3D98B"/><ellipse cx="300" cy="235" rx="200" ry="40" fill="#7CC26A"/>` +
      E(190, 200, 60, "🌴") + E(410, 195, 60, "🌴") + E(250, 215, 34, "🧑") + E(310, 218, 34, "👩") + E(360, 216, 34, "🧔") + E(300, 175, 30, "🍌", "tl-bob") + T(300, 40, 20, "No rules. No police.") + egg(560, 280),
    pascal: () => sky("#EDE7FF", "#FFF") + `<rect x="160" y="70" width="280" height="170" rx="16" fill="#fff" stroke="#9A8CFF" stroke-width="3"/>` +
      `<line x1="300" y1="70" x2="300" y2="240" stroke="#9A8CFF" stroke-width="2"/><line x1="160" y1="155" x2="440" y2="155" stroke="#9A8CFF" stroke-width="2"/>` +
      E(230, 112, 36, "✨") + E(370, 112, 36, "🙂") + E(230, 198, 36, "😟") + E(370, 198, 36, "😐") + E(95, 150, 64, "🎲", "tl-spin") + E(515, 150, 56, "🤔") + egg(40, 270),
    stag: () => sky("#D8F1D0", "#F4FBEF") + ground("#6FAE5C", 220) + E(120, 140, 70, "🌲") + E(480, 130, 80, "🌲") + E(300, 175, 76, "🦌", "tl-bob") +
      E(150, 245, 40, "🏹") + E(450, 248, 40, "🏹") + E(540, 255, 30, "🐇", "tl-hop") + T(300, 40, 20, "Stay together… or chase the rabbit?") + egg(40, 40),
    door: () => `<rect width="${W}" height="${H}" fill="#F5EBDD"/><rect x="230" y="40" width="140" height="230" rx="6" fill="#8B5A2B"/><circle cx="350" cy="160" r="7" fill="#FFD25A"/>` +
      E(300, 110, 30, "✊", "tl-knock") + E(110, 200, 64, "🙋") + E(500, 215, 56, "🛋️") + E(530, 200, 34, "🫣") + T(300, 290, 16, "knock knock…", "#5A3410") + egg(560, 40),
    laplace: () => `<rect width="${W}" height="${H}" fill="#120E2A"/>` + Array.from({ length: 40 }, (_, i) => `<circle cx="${(i * 97) % 600}" cy="${(i * 53) % 300}" r="${i % 3 + 1}" fill="#fff" opacity=".6"/>`).join("") +
      E(300, 150, 110, "🔮", "tl-glow") + E(130, 230, 50, "🧒") + E(470, 230, 46, "🔢", "tl-bob") + T(300, 40, 20, "I know what you'll do next…", "#E5DEFF") + egg(560, 270),
    commons: () => sky("#CDEBFF", "#EFF8FF") + `<ellipse cx="300" cy="215" rx="230" ry="60" fill="#3F8FD2"/>` +
      [0, 1, 2, 3, 4].map(i => E(200 + i * 50, 210 + (i % 2) * 18, 30, "🐟", "tl-swim")).join("") + E(70, 200, 46, "🎣") + E(530, 200, 46, "🎣") + E(300, 120, 40, "🏘️") + egg(560, 40),
    prisoner: () => `<rect width="${W}" height="${H}" fill="#E7EAF1"/><rect x="40" y="50" width="220" height="200" rx="10" fill="#fff" stroke="#9AA4B8"/><rect x="340" y="50" width="220" height="200" rx="10" fill="#fff" stroke="#9AA4B8"/>` +
      [0, 1, 2, 3].map(i => `<rect x="${60 + i * 50}" y="50" width="6" height="200" fill="#9AA4B8"/><rect x="${360 + i * 50}" y="50" width="6" height="200" fill="#9AA4B8"/>`).join("") +
      E(150, 160, 70, "🤐") + E(450, 160, 70, "😬") + T(300, 30, 18, "Two rooms. One choice.") + egg(300, 270),
    newcomb: () => sky("#FFF3D6", "#FFFDF6") + ground("#E9D8B4") + `<rect x="130" y="120" width="140" height="110" rx="8" fill="#BFE3FF" fill-opacity=".6" stroke="#4A90C8" stroke-width="3"/>` +
      E(200, 175, 40, "🪙🪙") + `<rect x="330" y="120" width="140" height="110" rx="8" fill="#B5793F" stroke="#5A3410" stroke-width="3"/>` + E(400, 175, 50, "❓") +
      T(200, 255, 18, "Box A") + T(400, 255, 18, "Box B") + E(300, 60, 50, "🧙", "tl-bob") + egg(560, 40),
    trolley: () => sky("#DDEFFF", "#F7FBFF") + ground("#C9B79C", 200) + `<path d="M0 230 H260 L600 230" stroke="#555" stroke-width="6" fill="none"/><path d="M260 230 L600 280" stroke="#555" stroke-width="6" fill="none"/>` +
      E(80, 210, 56, "🚃", "tl-roll") + E(520, 212, 22, "👷👷👷👷👷") + E(540, 262, 22, "👷") + `<g class="tl-lever"><rect x="250" y="170" width="8" height="50" fill="#333"/><circle cx="254" cy="168" r="9" fill="#E0403A"/></g>` +
      E(220, 175, 44, "🧍") + egg(560, 40),
    veil: () => sky("#F1E6FF", "#FFF") + `<path d="M120 40 H480 L460 180 Q300 230 140 180Z" fill="#6B4FA0" opacity=".85"/>` +
      E(300, 120, 64, "🎭", "tl-bob") + E(150, 255, 34, "🤴") + E(220, 255, 34, "🧑‍🦽") + E(290, 255, 34, "👶") + E(360, 255, 34, "🧑‍🌾") + E(430, 255, 34, "👵") + E(500, 255, 34, "🧑‍💼") + egg(40, 40),
    drowning: () => sky("#D7F0FF", "#F3FAFF") + ground("#8CCB74", 170) + `<ellipse cx="230" cy="230" rx="140" ry="45" fill="#4AA3DF"/>` +
      E(230, 225, 40, "🙋", "tl-bob") + E(420, 200, 50, "🚶") + E(470, 240, 32, "👟") + `<circle cx="540" cy="60" r="30" fill="#7CC26A" opacity=".7"/>` + E(540, 60, 26, "🌍") + T(540, 110, 13, "far away…") + egg(40, 270),
    machine: () => `<rect width="${W}" height="${H}" fill="#0E1A2B"/>` + `<rect x="180" y="60" width="240" height="170" rx="20" fill="#2B3E5C" stroke="#59D1FF" stroke-width="3"/>` +
      E(300, 140, 70, "😴") + `<path d="M300 60 V20" stroke="#59D1FF" stroke-width="4"/>` + E(120, 120, 40, "🏆", "tl-bob") + E(480, 120, 40, "🎉", "tl-bob") + E(110, 220, 36, "❤️") + E(490, 220, 36, "⭐") +
      T(300, 270, 16, "Everything is perfect… and nothing is real", "#BFEFFF") + egg(560, 40),
    lifeboat: () => sky("#BFD9F2", "#E6F1FB") + `<rect y="190" width="${W}" height="110" fill="#2F6FB0"/><path d="M200 190 H400 L380 225 H220Z" fill="#F07A2E"/>` +
      E(250, 175, 30, "🧑") + E(285, 175, 30, "👧") + E(320, 175, 30, "👨‍⚕️") + E(355, 175, 30, "🚣") + E(120, 225, 30, "🙋", "tl-bob") + E(480, 230, 30, "🙋‍♂️", "tl-bob") + T(300, 50, 20, "4 seats. 6 people.") + egg(560, 280),
    footbridge: () => sky("#DDEFFF", "#F7FBFF") + ground("#C9B79C", 230) + `<path d="M0 255 H600" stroke="#555" stroke-width="6"/>` +
      `<rect x="200" y="110" width="200" height="14" fill="#8B5A2B"/><rect x="210" y="124" width="10" height="110" fill="#8B5A2B"/><rect x="380" y="124" width="10" height="110" fill="#8B5A2B"/>` +
      E(270, 85, 50, "🧔‍♂️") + E(330, 88, 40, "🧍") + E(70, 238, 50, "🚃", "tl-roll") + E(520, 240, 20, "👷👷👷👷👷") + egg(560, 40),
    chinese: () => `<rect width="${W}" height="${H}" fill="#FFF7EC"/><rect x="170" y="50" width="260" height="200" rx="10" fill="#fff" stroke="#C88" stroke-width="3"/>` +
      E(300, 150, 60, "🧑‍💻") + E(230, 105, 30, "📕") + T(110, 140, 34, "你好吗？", "#B22", 800) + T(490, 160, 34, "我很好", "#B22", 800) + `<path d="M160 150 H175 M430 150 H445" stroke="#C88" stroke-width="4"/>` +
      T(300, 285, 15, "notes in → rulebook → notes out", "#7A4A2A") + egg(560, 40),
    teleporter: () => `<rect width="${W}" height="${H}" fill="#1B1236"/>` + `<ellipse cx="150" cy="240" rx="70" ry="16" fill="#59D1FF" opacity=".7"/><ellipse cx="450" cy="240" rx="70" ry="16" fill="#FF8A5B" opacity=".7"/>` +
      E(150, 190, 70, "🧍", "tl-fade") + E(450, 190, 70, "🧍") + E(300, 110, 40, "⚡", "tl-flicker") + T(150, 285, 16, "Earth", "#BFEFFF") + T(450, 285, 16, "Mars", "#FFD0BF") + egg(560, 40),
    zombie: () => sky("#E9F7EE", "#FFF") + ground("#CFE8D6", 230) + E(200, 160, 80, "🙂") + E(400, 160, 80, "🙂") + T(200, 250, 18, "\"Ouch!\"") + T(400, 250, 18, "\"Ouch!\"") +
      E(300, 70, 40, "❓", "tl-bob") + T(300, 290, 14, "Which one really feels it?", "#2E5E3E") + egg(560, 40)
  };
  window.ThinkScene = id => `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Picture" class="tl-svg">${(S[id] || S.zombie)()}</svg>`;
})();
