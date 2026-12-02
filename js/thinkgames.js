/* 🧠 Thinking Lab — the hidden 🥚 games. Each game draws into root and calls done({good, data, note}) once.
   good = played well (a bonus point). data is saved with the answer. */
(function () {
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const rnd = n => Math.floor(Math.random() * n);
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const btns = (list, attr = "data-c") => `<div class="tg-row">${list.map((x, i) => `<button type="button" class="tg-b" ${attr}="${i}">${x}</button>`).join("")}</div>`;
  const G = {};

  // 1 💍 Invisible for a day: four moments, with the ring on
  G.gyges = (root, ctx, done) => {
    const S = [["👛", "You find a wallet full of money on the street.", "Hand it in", "Keep it"], ["🍪", "Grandma's cookie jar — everyone said 'not before dinner'.", "Wait for dinner", "Take three"],
      ["📝", "The teacher left the test answers on her desk.", "Don't look", "Copy them"], ["🧸", "A bully drops his phone. You could hide it.", "Give it back", "Hide it"]];
    let i = 0, honest = 0;
    const draw = () => {
      if (i >= S.length) { root.innerHTML = `<p class="tg-big">${honest === 4 ? "😇" : honest >= 2 ? "🙂" : "😈"}</p><p>You were honest <b>${honest} of 4</b> times — while invisible.</p>`;
        return done({ good: honest >= 3, data: { honest }, note: `Honest ${honest}/4 while invisible` }); }
      const s = S[i]; root.innerHTML = `<p class="tg-ring">💍 <span class="tg-ghost">🧍</span> You are invisible…</p><p class="tg-big">${s[0]}</p><p>${esc(s[1])}</p>${btns([s[2], s[3]])}`;
      root.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { if (b.dataset.c === "0") honest++; i++; draw(); });
    }; draw();
  };
  // 2 🕯️ Guess the shadow
  G.cave = (root, ctx, done) => {
    const R = shuffle([["🐎", ["horse", "dog", "rock"]], ["🦒", ["giraffe", "tree", "lamp"]], ["✂️", ["scissors", "bird", "flower"]], ["🐘", ["elephant", "cloud", "car"]], ["🎸", ["guitar", "spoon", "key"]]]).slice(0, 4);
    let i = 0, ok = 0;
    const draw = () => {
      if (i >= R.length) { root.innerHTML = `<p class="tg-big">☀️</p><p>You named <b>${ok} of 4</b> shadows. Now imagine you had only ever seen shadows — you'd think they <i>were</i> the real things!</p>`;
        return done({ good: ok >= 3, data: { ok }, note: `${ok}/4 shadows` }); }
      const [e, opts] = R[i], sh = shuffle(opts);
      root.innerHTML = `<p>What makes this shadow?</p><p class="tg-big tg-shadowpic">${e}</p>${btns(sh)}`;
      root.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { const right = sh[b.dataset.c] === opts[0]; if (right) ok++;
        root.querySelector(".tg-shadowpic").classList.add("lit"); b.classList.add(right ? "ok" : "no"); setTimeout(() => { i++; draw(); }, 700); });
    }; draw();
  };
  // 3 ⛵ Change the planks one by one
  G.theseus = (root, ctx, done) => {
    let changed = 0, stopAt = 0;
    const draw = () => {
      const planks = Array.from({ length: 10 }, (_, k) => `<button type="button" class="tg-plank ${k < changed ? "new" : ""}" data-p="${k}" ${k !== changed ? "disabled" : ""} aria-label="Plank ${k + 1}"></button>`).join("");
      root.innerHTML = `<p>Tap the next old plank to change it. Tell me when it stops being the <b>same ship</b>.</p><div class="tg-ship">${planks}</div>
        <p class="muted">${changed}/10 planks are new.</p>${changed < 10 ? `<div class="tg-row"><button type="button" class="tg-b" data-stop ${stopAt ? "disabled" : ""}>${stopAt ? `You said it changed at plank ${stopAt}` : "🛑 It's not the same ship any more!"}</button></div>` : ""}`;
      root.querySelectorAll("[data-p]").forEach(b => b.onclick = () => { changed++; changed < 10 ? draw() : last(); });
      const s = root.querySelector("[data-stop]"); if (s) s.onclick = () => { stopAt = changed || 1; draw(); };
    };
    const last = () => {
      root.innerHTML = `<p>All 10 planks are new. Now someone rebuilds a ship from the <b>10 old planks</b>! There are two ships.</p><p class="tg-big">⛵ ⛵</p><p>Which one is the real Ship of Theseus?</p>${btns(["The repaired one", "The rebuilt old one", "Both", "Neither"])}`;
      root.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { const real = b.textContent;
        root.innerHTML = `<p>You said: <b>${esc(real)}</b>. ${stopAt ? `And it stopped being the same at plank <b>${stopAt}</b> — but why that plank and not the one before?` : "You never said stop — so for you, slow change keeps it the same."}</p>`;
        done({ good: true, data: { stopAt, real }, note: stopAt ? `Stopped at plank ${stopAt}; real: ${real}` : `Never stopped; real: ${real}` }); });
    }; draw();
  };
  // 4 🏝️ Two islands, five days
  G.nature = (root, ctx, done) => {
    root.innerHTML = `<p>Watch two islands for 5 days. Same people, same food. One has rules, one has none.</p><div class="tg-2"><div><b>⚖️ Rules island</b><ul id="tgA"></ul></div><div><b>🌀 No-rules island</b><ul id="tgB"></ul></div></div>
      <div class="tg-row"><button type="button" class="tg-b" data-go>▶ Next day</button></div>`;
    const A = ["Everyone shares the bananas.", "A storm! People rebuild together.", "Two friends argue — a judge listens to both.", "Someone takes too much — they must give it back.", "Bananas are left for tomorrow."];
    const B = ["Everyone shares the bananas.", "A storm! Each family protects its own hut.", "Two friends argue — the stronger one wins.", "Someone grabs extra bananas. Others copy him.", "The bananas are gone. People are scared."];
    let d = 0; root.querySelector("[data-go]").onclick = e => { if (d < 5) { root.querySelector("#tgA").insertAdjacentHTML("beforeend", `<li>Day ${d + 1}: ${A[d]}</li>`); root.querySelector("#tgB").insertAdjacentHTML("beforeend", `<li>Day ${d + 1}: ${B[d]}</li>`); d++; }
      if (d === 5) { e.target.remove(); root.insertAdjacentHTML("beforeend", `<p>This is one guess about what <i>might</i> happen. Do you agree? Hobbes would. Rousseau might not!</p>`); done({ good: true, data: {}, note: "Watched both islands" }); } };
  };
  // 5 🎲 Fill Pascal's table
  G.pascal = (root, ctx, done) => {
    const cells = [["Believe", "God exists"], ["Believe", "God doesn't exist"], ["Don't believe", "God exists"], ["Don't believe", "God doesn't exist"]];
    const right = ["Win everything", "Lose a little", "Lose everything", "Win a little"], opts = ["Win everything", "Lose a little", "Lose everything", "Win a little"];
    const pick = [null, null, null, null];
    const draw = () => {
      root.innerHTML = `<p>Fill Pascal's table the way <b>he</b> saw it. Tap a box, then choose.</p><table class="tg-t"><tr><th></th><th>God exists</th><th>God doesn't exist</th></tr>
        ${["Believe", "Don't believe"].map((r, ri) => `<tr><th>${r}</th>${[0, 1].map(ci => { const k = ri * 2 + ci; return `<td><select data-k="${k}"><option value="">…</option>${opts.map(o => `<option ${pick[k] === o ? "selected" : ""}>${o}</option>`).join("")}</select></td>`; }).join("")}</tr>`).join("")}</table>
        <div class="tg-row"><button type="button" class="tg-b" data-check>✓ Check</button></div>`;
      root.querySelectorAll("select").forEach(s => s.onchange = () => pick[+s.dataset.k] = s.value || null);
      root.querySelector("[data-check]").onclick = () => { const ok = pick.filter((p, k) => p === right[k]).length;
        root.insertAdjacentHTML("beforeend", `<p>${ok === 4 ? "✅ Exactly Pascal's table! He said: the top-left prize is so big that believing is the safe bet." : `You matched ${ok} of 4. Pascal's table: Believe + God exists → win everything; Believe + no God → lose a little; Don't believe + God exists → lose everything; Don't believe + no God → win a little.`}</p>`);
        root.querySelector("[data-check]").remove(); done({ good: ok === 4, data: { ok }, note: `Table ${ok}/4` }); };
    }; draw();
  };
  // 6 🦌 Hunt five times with two friends
  G.stag = (root, ctx, done) => {
    let r = 0, meat = 0, trust = 0.55; const log = [];
    const draw = () => {
      if (r >= 5) { root.innerHTML = `<p class="tg-big">${meat >= 12 ? "🍖🍖🍖" : meat >= 7 ? "🍖" : "🐇"}</p><p>You got <b>${meat}</b> pieces of meat in 5 hunts.</p><ul>${log.join("")}</ul><p>Your friends trusted you more each time you stayed — and less when you left.</p>`;
        return done({ good: meat >= 12, data: { meat }, note: `${meat} meat in 5 hunts` }); }
      root.innerHTML = `<p>Hunt ${r + 1} of 5. Your friends: 🏹🏹 (trust ${Math.round(trust * 100)}%)</p>${btns(["🦌 Stay for the deer", "🐇 Catch a rabbit"])}<ul>${log.join("")}</ul>`;
      root.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { const me = b.dataset.c === "0", f1 = Math.random() < trust, f2 = Math.random() < trust;
        let got, txt; if (!me) { got = 1; txt = "You caught a rabbit (1)."; trust = Math.max(0.2, trust - 0.15); }
        else if (f1 && f2) { got = 4; txt = "Everyone stayed — a deer! (4)"; trust = Math.min(0.95, trust + 0.12); }
        else { got = 0; txt = "A friend left for a rabbit — the deer ran away (0)."; trust = Math.min(0.95, trust + 0.05); }
        meat += got; log.push(`<li>Hunt ${r + 1}: ${txt}</li>`); r++; draw(); });
    }; draw();
  };
  // 7 🚪 Find the third way
  G.door = (root, ctx, done) => {
    const A = shuffle([["Shut the door and call the police", 1], ["Say \"I won't tell you\"", 1], ["Shout loudly for neighbours to help", 1], ["Say \"He went to the park\" (a lie)", 0], ["Point to where he is hiding", 0], ["Say \"He's under the bed\"", 0]]);
    root.innerHTML = `<p>Pick <b>every</b> answer that neither lies nor gives your friend away.</p><div class="tg-col">${A.map((a, i) => `<label class="tg-chk"><input type="checkbox" data-i="${i}"> ${esc(a[0])}</label>`).join("")}</div><div class="tg-row"><button type="button" class="tg-b" data-check>✓ Done</button></div>`;
    root.querySelector("[data-check]").onclick = () => { const ch = [...root.querySelectorAll("input")].map(x => x.checked); const right = A.every((a, i) => !!a[1] === ch[i]);
      root.insertAdjacentHTML("beforeend", `<p>${right ? "✅ Sharp! You found all three 'third ways'. Kant would accept them too — none of them is a lie." : "The third ways are: shut the door and call the police, refuse to answer, or shout for help. None of them is a lie, and none betrays your friend."}</p>`);
      root.querySelector("[data-check]").remove(); done({ good: right, data: { right }, note: right ? "Found all third ways" : "Missed some third ways" }); };
  };
  // 8 🔮 Can the demon predict you? (press left or right, 30 times)
  G.laplace = (root, ctx, done) => {
    const seq = [], counts = {}; let n = 0, hit = 0;
    const guess = () => { const k = seq.slice(-4).join(""); const c = counts[k] || [0, 0]; return c[1] > c[0] ? 1 : c[0] > c[1] ? 0 : rnd(2); };
    const draw = () => {
      root.innerHTML = `<p>Try to be <b>unpredictable</b>! Press ⬅️ or ➡️ 30 times. Before each press, the demon makes a secret guess.</p>
        <p class="tg-big">🔮 ${n ? Math.round(hit / n * 100) + "%" : "…"}</p><p class="muted">Press ${n + 1} of 30 · the demon guessed right ${hit} times</p>${btns(["⬅️", "➡️"])}`;
      root.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { const g = guess(), me = +b.dataset.c; if (g === me) hit++;
        const k = seq.slice(-4).join(""); if (seq.length >= 4) { counts[k] = counts[k] || [0, 0]; counts[k][me]++; } seq.push(me); n++;
        if (n >= 30) { const p = Math.round(hit / n * 100);
          root.innerHTML = `<p class="tg-big">${p <= 60 ? "😎" : "🔮"}</p><p>The demon guessed right <b>${p}%</b> of the time. ${p <= 60 ? "You beat it — close to a coin flip!" : "It found patterns in your 'random' choices. People are more predictable than they think!"}</p>`;
          done({ good: p <= 60, data: { predicted: p }, note: `Predicted ${p}%` }); } else draw(); });
    }; draw();
  };
  // 9 🐟 Share the lake with three families
  G.commons = (root, ctx, done) => {
    let fish = 20, day = 0, mine = 0; const log = [];
    const draw = () => {
      if (day >= 6 || fish <= 0) { const alive = fish >= 8;
        root.innerHTML = `<p class="tg-big">${alive ? "🐟🐟🐟" : "🏜️"}</p><p>You caught <b>${mine}</b> fish. The lake has <b>${Math.max(0, fish)}</b> fish left. ${alive ? "The lake will feed the village next year too!" : "The lake is almost empty — next year nobody eats."}</p><ul>${log.join("")}</ul>`;
        return done({ good: alive, data: { mine, left: Math.max(0, fish) }, note: `Caught ${mine}, lake left ${Math.max(0, fish)}` }); }
      root.innerHTML = `<p>Day ${day + 1} of 6. The lake has <b>${fish}</b> fish 🐟. If at least half are left, they have babies overnight.</p><p>How many will you catch today? (The other three families watch you and do the same.)</p>${btns(["1", "2", "3", "4"])}<ul>${log.join("")}</ul>`;
      root.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { const me = +b.dataset.c + 1, others = Math.min(3, me), take = Math.min(fish, me + others * 3);   // the other families copy you
        fish -= take; mine += Math.min(me, take); if (fish >= 10) fish = Math.min(20, fish + Math.floor(fish / 2)); else if (fish > 0) fish = fish + 1;
        log.push(`<li>Day ${day + 1}: you ${me}, each other family ${others} → lake ${Math.max(0, fish)}</li>`); day++; draw(); });
    }; draw();
  };
  // 10 🤝 Six rounds with a partner who copies you
  G.prisoner = (root, ctx, done) => {
    let r = 0, years = 0, last = "quiet"; const log = [];
    const P = { "quiet,quiet": [1, "You both stayed quiet: 1 year each"], "quiet,tell": [3, "You stayed quiet, they told: you get 3"], "tell,quiet": [0, "You told, they stayed quiet: you go free"], "tell,tell": [2, "You both told: 2 years each"] };
    const draw = () => {
      if (r >= 6) { root.innerHTML = `<p class="tg-big">${years <= 8 ? "🤝" : "⛓️"}</p><p>Total: <b>${years} years</b> in 6 rounds. Your partner used 'Tit for Tat': start kind, then copy what you did last time.</p><ul>${log.join("")}</ul>`;
        return done({ good: years <= 8, data: { years }, note: `${years} years in 6 rounds` }); }
      root.innerHTML = `<p>Round ${r + 1} of 6 (fewer years is better).</p>${btns(["🤐 Stay quiet", "🗣️ Tell"])}<ul>${log.join("")}</ul>`;
      root.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { const me = b.dataset.c === "0" ? "quiet" : "tell", them = r === 0 ? "quiet" : last;
        const [y, t] = P[me + "," + them]; years += y; log.push(`<li>Round ${r + 1}: ${t}</li>`); last = me; r++; draw(); });
    }; draw();
  };
  // 11 📦 Open the boxes (the predictor read your answer)
  G.newcomb = (root, ctx, done) => {
    const predOne = ctx.choice === "one" ? Math.random() < 0.9 : Math.random() < 0.1;
    root.innerHTML = `<p>The predictor studied you. The boxes are filled. Choose now!</p><p class="tg-big">🪙 📦</p>${btns(["Take only Box B", "Take both boxes"])}`;
    root.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { const one = b.dataset.c === "0", B = predOne ? 1000 : 0, got = one ? B : B + 10;
      root.innerHTML = `<p>Box B had <b>${B}</b> coins (it predicted you'd take ${predOne ? "only Box B" : "both"}).</p><p class="tg-big">${got >= 1000 ? "💰" : "🪙"}</p><p>You get <b>${got}</b> coins.</p>`;
      done({ good: true, data: { one, got }, note: `Took ${one ? "one" : "two"}, got ${got}` }); });
  };
  // 12 🚃 Pull the lever
  G.trolley = (root, ctx, done) => {
    root.innerHTML = `<div class="tg-track"><span class="tg-train">🚃</span><span class="tg-five">👷👷👷👷👷</span><span class="tg-one">👷</span></div><p>The train is coming. You have one second.</p>${btns(["🔴 Pull the lever", "✋ Do nothing"])}`;
    root.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { const pull = b.dataset.c === "0"; root.querySelector(".tg-track").classList.add(pull ? "go-side" : "go-main");
      root.querySelector(".tg-row").remove();
      setTimeout(() => { root.insertAdjacentHTML("beforeend", `<p>${pull ? "The train went to the side track. Five were saved — and you chose who got hurt." : "The train stayed on its track. You didn't choose — but five were hurt."}</p><p>Did your hand do the same as your answer?</p>`);
        done({ good: true, data: { pull }, note: pull ? "Pulled the lever" : "Did nothing" }); }, 900); });
  };
  // 13 🎭 Make the rules, then be born
  G.veil = (root, ctx, done) => {
    const people = [["🤴", "rich", 0], ["🧑‍🌾", "poor", 1], ["🧑‍🦽", "has a disability", 1], ["👶", "an orphan", 1], ["🧑‍💼", "very talented", 0]];
    root.innerHTML = `<p>Set your country's rules (0 = none, 2 = a lot):</p>
      <label class="tg-sl">🩺 Free help for the poor and sick <input type="range" min="0" max="2" value="1" data-s="help"></label>
      <label class="tg-sl">💰 Keep everything you earn <input type="range" min="0" max="2" value="1" data-s="keep"></label>
      <label class="tg-sl">🏫 Same good school for everyone <input type="range" min="0" max="2" value="1" data-s="school"></label>
      <div class="tg-row"><button type="button" class="tg-b" data-go>🎲 Lift the veil — who am I?</button></div>`;
    root.querySelector("[data-go]").onclick = () => { const v = k => +root.querySelector(`[data-s="${k}"]`).value, h = v("help"), k = v("keep"), s = v("school");
      const life = p => p[2] ? 1 + h + s - (k === 2 ? 1 : 0) : 2 + k + (s ? 0 : 1);
      const scores = people.map(life), worst = Math.min(...scores), me = people[rnd(people.length)], my = life(me);
      root.innerHTML = `<p class="tg-big">${me[0]}</p><p>You were born <b>${me[1]}</b>. Your life with these rules: <b>${"⭐".repeat(Math.max(1, my))}</b></p>
        <p>In your country the person with the hardest start gets ${"⭐".repeat(Math.max(1, worst))}. ${worst >= 2 ? "✅ Your rules protect everyone — Rawls would agree." : "⚠️ Someone could have a very hard life. Would you risk being them?"}</p>`;
      done({ good: worst >= 2, data: { help: h, keep: k, school: s, born: me[1] }, note: `Born ${me[1]}; worst-off ${worst}⭐` }); };
  };
  // 14 🛟 How far is too far?
  G.drowning = (root, ctx, done) => {
    const D = ["1 metre away", "100 metres away", "in the next town", "in another country", "on the other side of the world"]; let i = 0;
    const draw = () => {
      if (i >= D.length) { root.innerHTML = `<p class="tg-big">🌍💛</p><p>You would help at every distance. Singer would say: a life is a life, near or far.</p>`; return done({ good: true, data: { stop: null }, note: "Helped at every distance" }); }
      root.innerHTML = `<p>A child needs help <b>${D[i]}</b>. It costs the price of your new shoes.</p><p class="tg-big">${"🚶".padEnd(2)}${"·".repeat(i * 2)}🛟</p>${btns(["💛 I'd help", "🤷 Not my job"])}`;
      root.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { if (b.dataset.c === "0") { i++; draw(); } else {
        root.innerHTML = `<p>You stopped helping when the child was <b>${D[i]}</b>. Is the child there worth less — or just harder to see?</p>`; done({ good: true, data: { stop: D[i] }, note: `Stopped at: ${D[i]}` }); } });
    }; draw();
  };
  // 15 🎮 Find the glitch in the perfect world
  G.machine = (root, ctx, done) => {
    const R = [["🌸", "🌺"], ["⭐", "🌟"], ["😀", "😃"]]; let i = 0, ok = 0;
    const draw = () => {
      if (i >= R.length) { root.innerHTML = `<p class="tg-big">${ok === 3 ? "🕶️" : "😴"}</p><p>You found <b>${ok} of 3</b> glitches. Inside the machine, you'd never look for them!</p>`; return done({ good: ok === 3, data: { ok }, note: `${ok}/3 glitches` }); }
      const [a, b] = R[i], odd = rnd(16);
      root.innerHTML = `<p>The perfect world has a tiny glitch. Find the one that is different!</p><div class="tg-grid">${Array.from({ length: 16 }, (_, k) => `<button type="button" class="tg-cell" data-k="${k}">${k === odd ? b : a}</button>`).join("")}</div>`;
      root.querySelectorAll("[data-k]").forEach(c => c.onclick = () => { if (+c.dataset.k === odd) ok++; i++; draw(); });
    }; draw();
  };
  // 16 🚤 Choose four for the boat
  G.lifeboat = (root, ctx, done) => {
    const P = [["👧", "a little girl"], ["👴", "an old man"], ["👨‍⚕️", "a doctor"], ["🚣", "a strong rower"], ["🤰", "a mother with a baby"], ["🧑", "you"]]; const sel = new Set();
    const draw = () => {
      root.innerHTML = `<p>Choose <b>4</b> people for the boat. (${sel.size}/4)</p><div class="tg-row">${P.map((p, i) => `<button type="button" class="tg-b ${sel.has(i) ? "on" : ""}" data-p="${i}">${p[0]} ${p[1]}</button>`).join("")}</div>
        ${sel.size === 4 ? `<div class="tg-row"><button type="button" class="tg-b" data-go>✓ Set off</button></div>` : ""}`;
      root.querySelectorAll("[data-p]").forEach(b => b.onclick = () => { const i = +b.dataset.p; sel.has(i) ? sel.delete(i) : sel.size < 4 && sel.add(i); draw(); });
      const g = root.querySelector("[data-go]"); if (g) g.onclick = () => { const names = [...sel].map(i => P[i][1]), you = sel.has(5), rower = sel.has(3);
        root.innerHTML = `<p>On the boat: <b>${names.join(", ")}</b>.</p><p>${rower ? "Good thinking: someone can row to safety." : "⚠️ Nobody strong can row — will the boat reach land?"} ${you ? "You kept a seat for yourself — most people do!" : "You gave up your own seat. That's brave."}</p>`;
        done({ good: rower, data: { names }, note: names.join(", ") }); };
    }; draw();
  };
  // 17 🌉 Lever or push — side by side
  G.footbridge = (root, ctx, done) => {
    root.innerHTML = `<p>Same numbers, two ways. Which feels worse to do?</p><div class="tg-2"><div class="tg-big">🔴🚃</div><div class="tg-big">🫸🧔‍♂️</div></div>${btns(["Pulling the lever", "Pushing the man", "They feel the same"])}`;
    root.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { const k = ["lever", "push", "same"][b.dataset.c];
      root.innerHTML = `<p>${k === "push" ? "Like most people! Touching and pushing a person feels very different from moving a lever — even with the same result." : k === "same" ? "You judge by the result only — a true 'outcomes' thinker." : "Interesting — most people feel the push is worse. What makes the lever worse for you?"}</p>`;
      done({ good: true, data: { worse: k }, note: `Worse: ${k}` }); });
  };
  // 18 🀄 Answer in Chinese with the rulebook
  G.chinese = (root, ctx, done) => {
    const BOOK = [["你好吗？", "我很好"], ["你叫什么？", "我叫小明"], ["谢谢", "不客气"], ["再见", "再见"]], MEAN = { "你好吗？": "How are you?", "我很好": "I'm fine", "你叫什么？": "What's your name?", "我叫小明": "My name is Xiaoming", "谢谢": "Thank you", "不客气": "You're welcome", "再见": "Goodbye" };
    const Q = shuffle(BOOK); let i = 0, ok = 0;
    const book = `<table class="tg-t"><tr><th>If the note says</th><th>Write back</th></tr>${BOOK.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join("")}</table>`;
    const draw = () => {
      if (i >= Q.length) { root.innerHTML = `<p>You answered <b>${ok} of 4</b> notes perfectly in Chinese!</p><p>Now the secret: ${Q.map(r => `<br>${r[0]} = "${MEAN[r[0]]}" → ${r[1]} = "${MEAN[r[1]]}"`).join("")}</p><p>Did you <i>understand</i> them while you answered?</p>`;
        return done({ good: ok === 4, data: { ok }, note: `${ok}/4 notes` }); }
      const opts = shuffle([...new Set([Q[i][1], ...shuffle(BOOK.map(r => r[1])).slice(0, 3)])]).slice(0, 3); if (!opts.includes(Q[i][1])) opts[0] = Q[i][1];
      root.innerHTML = `<p>📕 Your rulebook:</p>${book}<p>A note comes in: <b class="tg-zh">${Q[i][0]}</b></p>${btns(shuffle(opts))}`;
      root.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { if (b.textContent === Q[i][1]) ok++; i++; draw(); });
    }; draw();
  };
  // 19 🛸 Teleport!
  G.teleporter = (root, ctx, done) => {
    root.innerHTML = `<p class="tg-big">🌍 🧍 ➡️ 🔴</p>${btns(["⚡ Teleport me to Mars"])}`;
    root.querySelector("[data-c]").onclick = () => {
      root.innerHTML = `<p class="tg-big">🌍 🧍 ⚡ 🧍 🔴</p><p><b>Oops — a malfunction!</b> The copy was made on Mars, but you are still on Earth. Both of you remember breakfast this morning.</p><p>Which one is you?</p>${btns(["The one on Earth", "The one on Mars", "Both of us", "I don't know"])}`;
      root.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { const me = b.textContent;
        root.innerHTML = `<p>You said: <b>${esc(me)}</b>. Before the malfunction, would you have said the Mars one was you?</p>`; done({ good: true, data: { me }, note: me }); });
    };
  };
  // 20 🧟 Who really feels it?
  G.zombie = (root, ctx, done) => {
    const A = ["Ouch! That hurt!", "I'm so happy today!", "I love ice cream!"]; let i = 0;
    const draw = () => {
      if (i >= A.length) { root.innerHTML = `<p class="tg-big">🙂 🙂</p><p>Here's the secret: there is no test. Both said exactly the same things. You can only be sure about <b>your own</b> feelings — that's the puzzle!</p>`; return done({ good: true, data: {}, note: "Met the zombie" }); }
      root.innerHTML = `<p>One friend has real feelings. One is a 'zombie' with nothing inside. Both say:</p><p class="tg-big">🙂 "${A[i]}"  🙂 "${A[i]}"</p>${btns(["The left one feels it", "The right one feels it"])}`;
      root.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { i++; draw(); });
    }; draw();
  };
  window.ThinkGames = G;
})();
