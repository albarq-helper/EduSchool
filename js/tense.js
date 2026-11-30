// Helper Academy — ⏳ verb time line: every form of a verb, sorted from long ago to the future.
// Tense.forms(word)  -> {base, s, past, pp, ing, irregular} (works for "Scampering", "Withdrew", "Give up", "Lie (lie down)")
// Tense.say(word, key, person) -> "was lying"
// Tense.mount(el, {word, tense, person, onPick(key, person, text)})  -> the time line slider
// Tense.auto(getWord): mounts every [data-tm="<index>"] that appears on the page
(function () {
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  // irregular verbs: base: [past, past participle]
  const IRR = {
    be: ["was", "been"], have: ["had", "had"], do: ["did", "done"], go: ["went", "gone"], get: ["got", "got"], give: ["gave", "given"], take: ["took", "taken"],
    make: ["made", "made"], come: ["came", "come"], see: ["saw", "seen"], know: ["knew", "known"], think: ["thought", "thought"], say: ["said", "said"], tell: ["told", "told"],
    find: ["found", "found"], feel: ["felt", "felt"], keep: ["kept", "kept"], leave: ["left", "left"], let: ["let", "let"], put: ["put", "put"], set: ["set", "set"],
    run: ["ran", "run"], sit: ["sat", "sat"], stand: ["stood", "stood"], write: ["wrote", "written"], speak: ["spoke", "spoken"], break: ["broke", "broken"],
    build: ["built", "built"], buy: ["bought", "bought"], bring: ["brought", "brought"], catch: ["caught", "caught"], teach: ["taught", "taught"], fight: ["fought", "fought"],
    sell: ["sold", "sold"], pay: ["paid", "paid"], hit: ["hit", "hit"], cut: ["cut", "cut"], quit: ["quit", "quit"], shed: ["shed", "shed"], throw: ["threw", "thrown"],
    grow: ["grew", "grown"], show: ["showed", "shown"], sow: ["sowed", "sown"], forgive: ["forgave", "forgiven"], forbid: ["forbade", "forbidden"], withdraw: ["withdrew", "withdrawn"],
    draw: ["drew", "drawn"], fly: ["flew", "flown"], fall: ["fell", "fallen"], wake: ["woke", "woken"], speed: ["sped", "sped"], dwell: ["dwelt", "dwelt"], eat: ["ate", "eaten"],
    drink: ["drank", "drunk"], swim: ["swam", "swum"], sing: ["sang", "sung"], ring: ["rang", "rung"], begin: ["began", "begun"], win: ["won", "won"], lose: ["lost", "lost"],
    send: ["sent", "sent"], spend: ["spent", "spent"], lend: ["lent", "lent"], meet: ["met", "met"], read: ["read", "read"], hear: ["heard", "heard"], hold: ["held", "held"],
    lead: ["led", "led"], ride: ["rode", "ridden"], hide: ["hid", "hidden"], bite: ["bit", "bitten"], choose: ["chose", "chosen"], freeze: ["froze", "frozen"], steal: ["stole", "stolen"],
    wear: ["wore", "worn"], tear: ["tore", "torn"], forget: ["forgot", "forgotten"], understand: ["understood", "understood"], sleep: ["slept", "slept"], sweep: ["swept", "swept"],
    hang: ["hung", "hung"], shine: ["shone", "shone"], shoot: ["shot", "shot"], shut: ["shut", "shut"], spread: ["spread", "spread"], light: ["lit", "lit"], dig: ["dug", "dug"],
    feed: ["fed", "fed"], blow: ["blew", "blown"], drive: ["drove", "driven"], rise: ["rose", "risen"], shake: ["shook", "shaken"], mean: ["meant", "meant"], seek: ["sought", "sought"],
    hurt: ["hurt", "hurt"], cost: ["cost", "cost"], burst: ["burst", "burst"], bet: ["bet", "bet"], fit: ["fit", "fit"], split: ["split", "split"], upset: ["upset", "upset"],
    bend: ["bent", "bent"], bleed: ["bled", "bled"], creep: ["crept", "crept"], weep: ["wept", "wept"], kneel: ["knelt", "knelt"], swing: ["swung", "swung"], sting: ["stung", "stung"], stick: ["stuck", "stuck"],
    become: ["became", "become"], sink: ["sank", "sunk"], slide: ["slid", "slid"], spin: ["spun", "spun"], sew: ["sewed", "sewn"], beat: ["beat", "beaten"], deal: ["dealt", "dealt"], flee: ["fled", "fled"],
    leap: ["leapt", "leapt"], shrink: ["shrank", "shrunk"], spit: ["spat", "spat"], stink: ["stank", "stunk"], strike: ["struck", "struck"], swear: ["swore", "sworn"], undo: ["undid", "undone"], overcome: ["overcame", "overcome"],
  };
  // a sense can change the forms: lie (tell a lie) is regular, lie (lie down) is lay / lain
  const SENSE = { "lie|lie down": ["lay", "lain"], "lie|down": ["lay", "lain"] };
  // words kept in the dictionary in another form → their base
  const LEMMA = { approved: "approve", arguing: "argue", awarded: "award", bestowed: "bestow", clashing: "clash", considered: "consider", couched: "couch", crouching: "crouch",
    demanded: "demand", deteriorating: "deteriorate", divided: "divide", dozed: "doze", faked: "fake", flowing: "flow", improving: "improve", insisted: "insist", molting: "molt",
    moved: "move", napped: "nap", nicknamed: "nickname", observed: "observe", peers: "peer", pretended: "pretend", printed: "print", published: "publish", ratified: "ratify",
    regarded: "regard", relocated: "relocate", represented: "represent", retreated: "retreat", rocked: "rock", rustled: "rustle", scampering: "scamper", scurrying: "scurry",
    separated: "separate", shedding: "shed", stomped: "stomp", stooping: "stoop", swayed: "sway", symbolized: "symbolize", whipped: "whip", withdrew: "withdraw", worsening: "worsen" };
  // thinking and feeling verbs: we rarely use them in the "-ing" times (not "I am knowing")
  const STATIVE = new Set(["believe", "know", "like", "love", "hate", "want", "need", "prefer", "adore", "despise", "detest", "dislike", "loathe", "resent", "desire", "cherish", "own", "belong", "seem", "understand", "remember", "forget", "mean", "appreciate", "admire", "respect", "crave"]);
  const DOUBLE = new Set(["quit", "permit", "regret", "prefer", "admit", "commit", "occur", "refer", "control", "compel", "forbid", "begin", "forget", "upset"]);
  const vowel = c => /[aeiou]/.test(c);
  const cvc = w => w.length >= 3 && !vowel(w.at(-1)) && !/[wxy]/.test(w.at(-1)) && vowel(w.at(-2)) && !vowel(w.at(-3)) && (w.match(/[aeiouy]+/g) || []).length === 1;
  const dbl = w => DOUBLE.has(w) || cvc(w);
  const ed = w => /e$/.test(w) ? w + "d" : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + "ied" : dbl(w) ? w + w.at(-1) + "ed" : w + "ed";
  const ing = w => /ie$/.test(w) ? w.slice(0, -2) + "ying" : /e$/.test(w) && !/(ee|ye|oe)$/.test(w) && w !== "be" ? w.slice(0, -1) + "ing" : dbl(w) ? w + w.at(-1) + "ing" : w + "ing";
  const third = w => ({ have: "has", do: "does", go: "goes", be: "is" })[w] || (/(s|x|z|ch|sh|o)$/.test(w) ? w + "es" : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + "ies" : w + "s");
  function parse(word) {
    const raw = String(word && word.w != null ? word.w : word || "").trim(), m = raw.match(/^(.*?)\s*\((.*)\)\s*$/);
    const head = (m ? m[1] : raw).toLowerCase(), sense = ((word && word.sense) || (m ? m[2] : "") || "").toLowerCase();
    const parts = head.split(/\s+/), first = LEMMA[parts[0]] || parts[0];
    return { first, rest: parts.slice(1).join(" "), sense };
  }
  function forms(word) {
    const { first, rest, sense } = parse(word), sk = Object.keys(SENSE).find(k => k.split("|")[0] === first && sense.includes(k.split("|")[1]));
    const irr = sk ? SENSE[sk] : IRR[first], tail = rest ? " " + rest : "";
    const f = { base: first, s: third(first), past: irr ? irr[0] : ed(first), pp: irr ? irr[1] : ed(first), ing: ing(first), irregular: !!irr };
    return { ...f, base: f.base + tail, s: f.s + tail, past: f.past + tail, pp: f.pp + tail, ing: f.ing + tail, word: first + tail };
  }
  // who does it: I, you, he, she, it, we, they, or one of the story's characters ("c:Rover" — one person, like "he")
  const PEOPLE = [["i", "I"], ["you", "You"], ["he", "He"], ["she", "She"], ["it", "It"], ["we", "We"], ["they", "They"]];
  // "c:Rover" a character, "n1:Rover's son" one person or thing, "n2:Rover's friends" many
  const one = p => p === "he" || p === "she" || p === "it" || /^(c|n1):/.test(String(p));
  const be = p => p === "i" ? "am" : one(p) ? "is" : "are", was = p => p === "i" || one(p) ? "was" : "were", hv = p => one(p) ? "has" : "have";
  const subjOf = p => /^(c|n1|n2):/.test(String(p)) ? String(p).replace(/^(c|n1|n2):/, "") : (PEOPLE.find(x => x[0] === p) || PEOPLE[3])[1];
  // the pronoun table: subject, object, possessive adjective, possessive pronoun, reflexive (+ Arabic)
  const PRON = [
    { k: "i", sub: "I", obj: "me", adj: "my", pos: "mine", ref: "myself", ar: "أنا" },
    { k: "you", sub: "you", obj: "you", adj: "your", pos: "yours", ref: "yourself / yourselves", ar: "أنتَ / أنتِ / أنتم" },
    { k: "he", sub: "he", obj: "him", adj: "his", pos: "his", ref: "himself", ar: "هو" },
    { k: "she", sub: "she", obj: "her", adj: "her", pos: "hers", ref: "herself", ar: "هي" },
    { k: "it", sub: "it", obj: "it", adj: "its", pos: "its", ref: "itself", ar: "هو / هي (لغير العاقل)" },
    { k: "we", sub: "we", obj: "us", adj: "our", pos: "ours", ref: "ourselves", ar: "نحن" },
    { k: "they", sub: "they", obj: "them", adj: "their", pos: "theirs", ref: "themselves", ar: "هم / هنّ" }];
  // people around a character: "Rover's son" (one) or "Rover's friends" (many)
  const RELS = [["son", "ابن"], ["daughter", "ابنة"], ["mother", "أم"], ["father", "أب"], ["brother", "أخ"], ["sister", "أخت"], ["grandmother", "جدّة"], ["grandfather", "جدّ"],
    ["uncle", "عم / خال"], ["aunt", "عمّة / خالة"], ["cousin", "ابن العم"], ["baby", "طفل رضيع"], ["friend", "صديق"], ["best friend", "أعزّ صديق"], ["teacher", "معلّم"], ["neighbour", "جار"], ["pet", "حيوان أليف"],
    ["friends", "أصدقاء", 2], ["parents", "والدان", 2], ["children", "أطفال", 2], ["family", "عائلة"], ["team", "فريق"]];
  const owner = n => /s$/i.test(n) ? n + "'" : n + "'s";
  // a character's pronoun: chosen in 🎭 Characters, or guessed from the picture
  const prOf = c => c.pr || (/[👧👩👵🧕🧚👸💃]/u.test(c.emoji || "") ? "she" : /[👦👨👴🧔🤴👮]/u.test(c.emoji || "") ? "he" : /[🐶🐱🐭🦊🐰🐻🦁🐴🐪🐢🐦🦜🐝🦉🐘🐟]/u.test(c.emoji || "") ? "it" : "they");
  // the time line, from long ago to the future. lv = 1: three times (young children), 2: seven, 3: all twelve
  // need: "yes" = say WHEN (or another moment), "often" = a time word helps, "no" = no time word needed, "never" = no exact past time allowed
  // sig: the time words that go with it; ex: examples (S = who, x = the verb form); bad: a common mistake
  const TENSES = [
    { k: "pastperf", lv: 3, ico: "⏪", name: "Past perfect", when: "Finished before another moment in the past", f: (F, p) => `had ${F.pp}`, z: "past",
      need: "yes", needTxt: "Needs another past moment: what happened after it", sig: ["already", "before the bell rang", "by the time we arrived", "when we got home"],
      ex: [(S, x) => `By the time we arrived, ${S} [[${x}]].`, (S, x) => `${S} [[${x}]] before the bell rang.`] },
    { k: "pastperfcont", lv: 3, ico: "⏪", name: "Past perfect continuous", when: "Had been going on for a while, before a moment in the past", f: (F, p) => `had been ${F.ing}`, z: "past",
      need: "yes", needTxt: "Needs how long (for…) and a past moment (when…)", sig: ["for an hour when the phone rang", "since morning", "all day before the storm"],
      ex: [(S, x) => `${S} [[${x}]] for an hour when the phone rang.`] },
    { k: "past", lv: 1, ico: "⬅️", name: "Past simple", when: "Happened and finished in the past (yesterday, last week)", f: (F, p) => F.past, z: "past",
      need: "often", needTxt: "Say WHEN it happened, unless the story already shows it", sig: ["yesterday", "last night", "last week", "two days ago", "in 2020", "once upon a time"],
      ex: [(S, x) => `Yesterday, ${S} [[${x}]].`, (S, x) => `${S} [[${x}]] two days ago.`, (S, x) => `Once upon a time, ${S} [[${x}]]. (the story already says "past", so no other time word is needed)`] },
    { k: "usedto", lv: 2, ico: "🕰️", name: "Used to", when: "Happened again and again in the past, but not any more", f: (F, p) => `used to ${F.base}`, z: "past",
      need: "often", needTxt: "A time word helps: when I was little, years ago", sig: ["when I was little", "years ago", "before", "as a child"],
      ex: [(S, x) => `${S} [[${x}]] when ${S === "I" ? "I was" : "they were"} little.`, (S, x) => `${S} [[${x}]] years ago, but not now.`] },
    { k: "pastcont", lv: 2, ico: "〰️", name: "Past continuous", when: "Was in the middle of happening, in the past", f: (F, p) => `${was(p)} ${F.ing}`, z: "past",
      need: "yes", needTxt: "Needs a past moment, or another thing that happened in the middle", sig: ["when the phone rang", "while it was raining", "at 8 o'clock yesterday", "all evening"],
      ex: [(S, x) => `${S} [[${x}]] when the phone rang.`, (S, x) => `At 8 o'clock yesterday, ${S} [[${x}]].`] },
    { k: "presperf", lv: 2, ico: "↩️", name: "Present perfect", when: "Happened at some time before now, and it matters now", f: (F, p) => `${hv(p)} ${F.pp}`, z: "now",
      need: "never", needTxt: "don't add a finished time like \"yesterday\" or \"last week\"", sig: ["already", "just", "never", "so far", "this week", "three times"],
      ex: [(S, x) => `${S} [[${x}]] already.`, (S, x, F, p) => `${S} [[${hv(p)} never ${F.pp}]].`, (S, x, F, p) => `${S} [[${hv(p)} just ${F.pp}]].`],
      bad: (S, x) => `${S} [[${x}]] yesterday.` },
    { k: "presperfcont", lv: 3, ico: "🔁", name: "Present perfect continuous", when: "Started in the past and is still going on now", f: (F, p) => `${hv(p)} been ${F.ing}`, z: "now",
      need: "yes", needTxt: "Needs how long: for… or since…", sig: ["for two hours", "since morning", "all day", "lately"],
      ex: [(S, x) => `${S} [[${x}]] for two hours.`, (S, x) => `${S} [[${x}]] since this morning.`] },
    { k: "present", lv: 1, ico: "🔄", name: "Present simple", when: "Happens always, every day, or is true now", f: (F, p) => one(p) ? F.s : F.base, z: "now",
      need: "often", needTxt: "Say HOW OFTEN, or nothing at all for things that are always true", sig: ["every day", "always", "usually", "often", "sometimes", "never", "on Mondays"],
      ex: [(S, x) => `${S} [[${x}]] every day.`, (S, x, F, p) => `${S} always [[${one(p) ? F.s : F.base}]].`, (S, x) => `${S} [[${x}]]. (a fact: no time word needed)`] },
    { k: "prescont", lv: 2, ico: "▶️", name: "Present continuous", when: "Happening right now", f: (F, p) => `${be(p)} ${F.ing}`, z: "now",
      need: "no", needTxt: "No time word needed: the \"-ing\" already means now", sig: ["now", "right now", "at the moment", "today"],
      ex: [(S, x) => `${S} [[${x}]].`, (S, x) => `Look! ${S.charAt(0).toUpperCase() + S.slice(1)} [[${x}]] right now.`] },
    { k: "goingto", lv: 2, ico: "🗓️", name: "Going to", when: "Planned for soon", f: (F, p) => `${be(p)} going to ${F.base}`, z: "future",
      need: "often", needTxt: "A plan: a time word helps, but it is not a must", sig: ["tomorrow", "soon", "this weekend", "next week", "tonight"],
      ex: [(S, x) => `${S} [[${x}]] tomorrow.`, (S, x) => `${S} [[${x}]]. (we know it is planned)`] },
    { k: "future", lv: 1, ico: "➡️", name: "Future simple", when: "Will happen later (tomorrow, next year)", f: (F, p) => `will ${F.base}`, z: "future",
      need: "often", needTxt: "Say WHEN, or use it for promises and guesses", sig: ["tomorrow", "next year", "one day", "soon", "later", "I think", "maybe"],
      ex: [(S, x) => `Tomorrow, ${S} [[${x}]].`, (S, x) => `I think ${S} [[${x}]] one day.`] },
    { k: "futurecont", lv: 3, ico: "〰️", name: "Future continuous", when: "Will be in the middle of happening, in the future", f: (F, p) => `will be ${F.ing}`, z: "future",
      need: "yes", needTxt: "Needs a future moment: at… / this time tomorrow", sig: ["at this time tomorrow", "at 8 o'clock tomorrow", "all day tomorrow"],
      ex: [(S, x) => `At this time tomorrow, ${S} [[${x}]].`] },
    { k: "futureperf", lv: 3, ico: "⏩", name: "Future perfect", when: "Will be finished before a moment in the future", f: (F, p) => `will have ${F.pp}`, z: "future",
      need: "yes", needTxt: "Needs \"by\" + a future time", sig: ["by Friday", "by tomorrow", "before the party", "by next year"],
      ex: [(S, x) => `By Friday, ${S} [[${x}]].`] },
  ];
  const NEED = { yes: ["⏰", "Time word needed", "#b91c1c", "#fee2e2"], often: ["🕒", "Time word helps", "#92400e", "#fef3c7"], no: ["✨", "No time word needed", "#166534", "#dcfce7"], never: ["🚫", "No exact past time", "#7c2d12", "#ffedd5"] };
  const T = k => TENSES.find(t => t.k === k);
  const MID = new Set(["always", "usually", "often", "sometimes", "never", "already", "just"]);
  // partner words that contain the verb ("run quickly") take the chosen form ("was running quickly"); others follow the verb
  // ---- 🚫 not · ❓ question · 🎚️ can / must / should / might / have to: one verb phrase, any tense ----
  const NEG = { am: "am not", is: "isn't", are: "aren't", was: "wasn't", were: "weren't", has: "hasn't", have: "haven't", had: "hadn't", will: "won't", do: "don't", does: "doesn't", did: "didn't",
    can: "can't", could: "couldn't", must: "mustn't", should: "shouldn't", might: "might not", may: "may not", would: "wouldn't" };
  const MODALS = [
    { k: "can", ex: "She can swim.", ico: "💪", name: "can", what: "able to, or allowed", now: (F) => `can ${F.base}`, past: (F) => `could ${F.base}`, future: (F) => `will be able to ${F.base}`,
      rule: "can = able to, or allowed. After it, the base verb: she can swim (no -s, no to). Past: could. Future: will be able to.", ar: "‏can = يستطيع أو مسموح له، وبعدها الفعل في أصله: she can swim. الماضي could والمستقبل will be able to." },
    { k: "must", ex: "You must stop.", ico: "❗", name: "must", what: "a strong rule", now: (F) => `must ${F.base}`, past: (F) => `had to ${F.base}`, future: (F) => `will have to ${F.base}`, dsPast: true,
      rule: "must = a strong rule or a need: you must stop. Past: had to. mustn't = it is not allowed.", ar: "‏must = قاعدة قوية أو ضرورة. في الماضي had to. و mustn't = ممنوع." },
    { k: "haveto", ex: "I have to go to school.", ico: "📋", name: "have to", what: "a rule from outside", now: (F, p) => `${hv(p)} to ${F.base}`, past: (F) => `had to ${F.base}`, future: (F) => `will have to ${F.base}`, ds: true,
      rule: "have to = a rule from outside (school, parents). It works like a normal verb: she has to go, does she have to go? don't have to = it is not needed.", ar: "‏have to = إلزام من الخارج، ويعامل كفعل عادي: does she have to go? و don't have to = غير ضروري." },
    { k: "sure", ex: "She must be tired.", ico: "🔎", name: "must (I'm sure)", what: "I'm sure it's true", now: (F) => `must be ${F.ing}`, past: (F) => `must have ${F.pp}`, future: (F) => `must be going to ${F.base}`,
      rule: "must = I'm sure it's true: she must be swimming. can't = I'm sure it's not true: she can't be swimming. About the past: must have / can't have + past participle.", ar: "‏must هنا = أنا متأكد أنه صحيح، و can't = متأكد أنه غير صحيح. وعن الماضي must have / can't have + التصريف الثالث." },
    { k: "should", ex: "You should rest.", ico: "💡", name: "should", what: "good advice", now: (F) => `should ${F.base}`, past: (F) => `should have ${F.pp}`, future: (F) => `should ${F.base}`,
      rule: "should = good advice: you should rest. About the past: should have + past participle (you should have rested) = it was a good idea, but it didn't happen.", ar: "‏should = نصيحة. وعن الماضي should have + التصريف الثالث: كان الأفضل لكنه لم يحدث." },
    { k: "might", ex: "It might rain.", ico: "🤔", name: "might", what: "maybe", now: (F) => `might ${F.base}`, past: (F) => `might have ${F.pp}`, future: (F) => `might ${F.base}`,
      rule: "might = maybe: it might rain. About the past: might have + past participle (she might have forgotten).", ar: "‏might = ربما. وعن الماضي might have + التصريف الثالث." }];
  const MD = k => MODALS.find(m => m.k === k);
  // the verb phrase for a tense (or a modal), then not / question: returns { vp, aux, rest, dsup }
  function vpOf(F, t, p, o) {
    const shp = o.shape && o.shape.k && o.shape.k !== "verb" && o.shape.k !== "thing" ? o.shape : null, md = !shp && o.modal ? MD(o.modal) : null;
    let vp = shp ? shapeVp(shp, t, p) : md ? md[t.z === "past" ? "past" : t.z === "future" ? "future" : "now"](F, p) : t.f(F, p), dsup = false;
    // no helper verb (she plays, she played, she has to, she had to) + not / question → do / does / did
    const plain = !shp && ((!md && (t.k === "present" || t.k === "past" || t.k === "usedto")) || (md && ((md.ds && t.z !== "future") || (md.dsPast && t.z === "past"))));
    if (plain && (o.neg || o.q)) { const past = t.z === "past", d = past ? "did" : one(p) ? "does" : "do";
      vp = md ? `${d} have to ${F.base}` : t.k === "usedto" ? `${d} use to ${F.base}` : `${d} ${F.base}`; dsup = true; }
    if (md && md.k === "sure" && (o.neg || o.q)) vp = vp.replace(/^must/, o.q ? "could" : "can't");
    const ws = vp.split(" ");
    return { vp, aux: ws[0], rest: ws.slice(1).join(" "), dsup, md };
  }
  const Tense_vp = (F, t, p, o) => vpOf(F, t, p, o);
  // the grammar chips: named only when something changed (tap = one line of rule, English + Arabic)
  function chipsOf(F, t, p, o) {
    const x = vpOf(F, t, p, o), out = [];
    if (x.md) out.push({ k: "modal-" + x.md.k, name: `${x.md.ico} ${x.md.name}: ${x.md.what}`, rule: x.md.rule, ar: x.md.ar });
    if (o.q) out.push(x.dsup ? { k: "q-do", name: "❓ Questions with do / does / did", rule: "No helper verb? Put do / does / did in front, and the verb goes back to its base: She plays → Does she play?", ar: "‏إذا لم يكن هناك فعل مساعد نضع do / does / did في البداية ويرجع الفعل لأصله: Does she play?" }
      : { k: "q-aux", name: "❓ Questions: the helper verb jumps in front", rule: "The helper verb (is, was, has, will, can…) moves in front of who: She is playing → Is she playing?", ar: "‏الفعل المساعد (is, was, has, will, can…) يتقدّم على الفاعل: Is she playing?" });
    if (o.neg) out.push(x.dsup ? { k: "neg-do", name: "🚫 not with do / does / did", rule: "No helper verb? Use don't / doesn't / didn't, and the verb goes back to its base: She plays → She doesn't play (no -s).", ar: "‏بدون فعل مساعد نستخدم don't / doesn't / didn't ويرجع الفعل لأصله: She doesn't play." }
      : { k: "neg-aux", name: "🚫 not goes after the helper verb", rule: "Put not after the helper verb (is, was, has, will, can…): She is playing → She isn't playing.", ar: "‏نضع not بعد الفعل المساعد: She isn't playing." });
    if (!o.q && !o.neg && !x.md && t.k === "present" && one(p) && !(o.shape && o.shape.k && o.shape.k !== "verb")) out.push({ k: "s3", name: "➕ he / she / it + s", rule: "In the present simple, he, she, it and one person or thing take -s: I play, she plays.", ar: "‏في المضارع البسيط نضيف s مع he / she / it والمفرد: she plays." });
    if (t.k === "usedto" && !o.imp && !o.pas) out.push({ k: "usedto", name: "🕰️ used to: it happened then, not now", rule: "used to + base verb = something that happened again and again in the past, but not now: I used to cry. Not and asking: didn't use to, did you use to?", ar: "‏used to + الفعل في أصله = عادة في الماضي انتهت الآن. وفي النفي والسؤال: didn't use to / did you use to?" });
    if (o.sty === "inv") return [{ k: "inversion", name: "✨ Inversion: Never have I…", rule: "For strong emphasis, start with never, rarely, seldom, hardly ever or little, then put the helper verb before who, like a question: Rarely does she cry. Never have I seen such a storm.", ar: "‏للتأكيد القوي نبدأ بـ never / rarely / seldom ثم نقدّم الفعل المساعد على الفاعل كالسؤال: Never have I seen…" }];
    if (o.sty === "cleft") return [{ k: "cleft", name: "✨ Cleft: It was Rover who…", rule: "To point at who did it, use It is / It was + the person + who: It was Rover who ate the cake (not Mia).", ar: "‏لإبراز الفاعل نستخدم It was + الشخص + who: It was Rover who ate the cake." }];
    if (o.imp) return [{ k: "imp", name: "👉 Telling someone to: just the base verb", rule: "To tell someone to do something, start with the base verb and leave out who: Swim! Sit down. Not: Don't swim!", ar: "‏للأمر نبدأ بالفعل في أصله بدون فاعل: Swim! وللنهي: Don't swim!" }];
    if (o.pas) out.push({ k: "passive", name: "🔄 Passive: the thing comes first", rule: "Put the thing that something happens to first, then be + past participle, then by + who did it: Rover ate the cake → The cake was eaten by Rover.", ar: "‏المبني للمجهول: نبدأ بالشيء الذي وقع عليه الفعل، ثم be + التصريف الثالث، ثم by + الفاعل: The cake was eaten by Rover." });
    if (o.tag && !o.q) out.push({ k: "tag", name: "🏷️ Question tags: yes-sentence, no-tag", rule: "A short question at the end, to check: a telling sentence takes a not-tag (She swims, doesn't she?), a not-sentence takes a yes-tag (She doesn't swim, does she?).", ar: "‏سؤال قصير في آخر الجملة للتأكد: الجملة المثبتة يأتي بعدها سؤال منفي، والمنفية يأتي بعدها سؤال مثبت." });
    if (/^(am|is|are|was|were)$/.test(x.aux) && !x.md && !o.pas) out.push({ k: "be", name: "🧱 am / is / are", rule: "I am · he / she / it is · we / you / they are. Past: I / he / she / it was · we / you / they were.", ar: "‏I am · he / she / it is · we / you / they are، وفي الماضي was للمفرد و were للجمع." });
    return out;
  }
  // 👤 whom? the person who gets it: "c:Laziness" → Laziness, "he" → him, "n1:the old man" → the old man
  const objOf = k => { k = String(k || ""); const x = PRON.find(r => r.k === k); return x ? x.obj : k.replace(/^(c|n1|n2):/, ""); };
  const ASKOB = /^n[12]:(what|who|whom)$/i;
  function phrase(word, o) {
    // ❓ what / who as the thing asked about: What did I do to you? · Who did you see?
    if (o && ASKOB.test(o.ob || "") && !o.imp) { const r = phrase(word, { ...o, ob: "", q: true, qw: "" }), aw = objOf(o.ob).toLowerCase();
      return aw.charAt(0).toUpperCase() + aw.slice(1) + " " + r.replace(/^(\S+)/, w => w === "I" ? w : w.toLowerCase()); }
    if (o && o.ob) { const b0 = String(word).toLowerCase().split(" ")[0], F0 = forms(word);
      o = { ...o, ob: "", partners: [`${(F0 && F0.base) || b0} ${objOf(o.ob)}`].concat(o.partners || []) }; }
    // ❓ an asking word in front of a question: Why do you complain…? · Where did he go?
    // who / what as the one doing it keeps the normal order: Who drank from the river?
    if (o && /^n[12]:(who|what)\b/i.test(o.person || "") && !o.__who && !o.imp) return phrase(word, { ...o, q: false, qw: "", __who: 1 }).replace(/[.!?]?$/, "?");
    if (o && o.q && o.qw && !o.__qw && !o.imp) { const r = phrase(word, { ...o, __qw: 1 }); return o.qw.charAt(0).toUpperCase() + o.qw.slice(1) + " " + r.replace(/^(\S+)/, w => w === "I" ? w : w.toLowerCase()); }
    if (o && o.shape && o.shape.k && o.shape.k !== "verb" && !o.neg && !o.q) return shapePhrase(o);
    if (o && o.shape && o.shape.k === "thing") return shapePhrase(o);
    const F = forms(word), t = T(o.tense) || T("past"), p = o.person || "she", base = F.base.split(" ")[0];
    if (o.imp) return impPhrase(F, o);
    if (o.sty === "inv" && !o.q && !o.pas) { const adv = o.invA || "rarely";   // ✨ Rarely does she swim. · Never have I seen…
      const qq = phrase(word, { ...o, sty: "", q: true, neg: false, tag: false, when: MID.has((o.when || "").toLowerCase()) ? "" : o.when }).replace(/\?$/, "");
      return cap1(adv) + " " + qq.charAt(0).toLowerCase() + qq.slice(1) + "."; }
    if (o.sty === "cleft" && !o.q && !o.pas) { const st = phrase(word, { ...o, sty: "", tag: false }), who = subjOf(p), rest = st.slice(who.length).trim();   // ✨ It was Rover who ate the cake.
      const it = t.z === "past" ? "It was" : t.z === "future" ? "It will be" : "It is", x = PRON.find(r => r.sub === who.toLowerCase() || (r.k === "i" && who === "I"));
      return `${it} ${x ? (x.k === "i" ? "I" : x.sub) : who} who ${rest}.`; }
    if (o.pas && o.pas.obj) return pasPhrase(F, t, p, o);
    const X = vpOf(F, t, p, o);
    const vp = o.neg ? (X.md && X.md.k === "sure" ? X.vp : [NEG[X.aux] || X.aux + " not", X.rest].filter(Boolean).join(" ")) : X.vp;
    const tail = F.base.split(" ").slice(1).join("\\s+");
    const re = new RegExp(`\\b(${[base, F.s, F.past, F.pp, F.ing].map(x => x.split(" ")[0]).join("|")})\\b${tail ? `(\\s+${tail})?` : ""}`, "i");
    // "always", "never", "already", "just"… sit inside the verb: "has never given up", "always lies"
    // words that sit before the doing word: "almost give up" → "almost gave up", "has also seen", "will still love"
    const PREW = /^(almost|nearly|also|still|really|even|finally|suddenly|just|never|always|often|sometimes|usually|already|soon|quickly|slowly|quietly|carefully)\s+/i, pre = [];
    o = { ...o, partners: (o.partners || []).map(x => { const m = String(x).match(PREW); if (m && re.test(String(x).slice(m[0].length).split(" ")[0])) { pre.push(m[1].toLowerCase()); return String(x).slice(m[0].length); } return x; }) };
    const w = o.when || "", mid0 = MID.has(w.toLowerCase()), mw = [mid0 ? w : "", ...pre].filter(Boolean).join(" "), mid = !!mw, parts = vp.split(" ");
    const AUX = /^(am|is|are|was|were|has|have|had|will|do|does|did|can|could|must|should|might|may|would|isn't|aren't|wasn't|weren't|hasn't|haven't|hadn't|won't|don't|doesn't|didn't|can't|couldn't|mustn't|shouldn't|wouldn't)$/;
    const at = parts[1] === "not" ? 2 : 1;   // "am not always", "might not always"
    let v2 = !mid ? vp : parts.length > at && AUX.test(parts[0]) ? [...parts.slice(0, at), mw, ...parts.slice(at)].join(" ") : `${mw} ${vp}`;
    // a question: the first helper word jumps in front of who ("Does she play?", "Is she playing?", "Can she swim?")
    const qa = o.q ? v2.split(" ") : null, front = qa ? qa[0] : "", core = qa ? qa.slice(1).join(" ") : v2;
    let verb = core; const extra = [];
    // partners that hold the doing word join it: "insist firmly" + "insist on going home" → "insists firmly on going home"
    (o.partners || []).forEach(x => { if (!re.test(x)) return extra.push(x); verb = verb === core ? x.replace(re, core) : `${verb} ${x.replace(re, "").trim()}`.trim(); });
    const who = subjOf(p), who2 = o.q && who !== "I" && PRON.some(r => r.sub === who.toLowerCase()) ? who.toLowerCase() : who;
    const out = (o.q ? [front, who2, verb, ...extra, mid0 ? "" : w] : [who, verb, ...extra, mid0 ? "" : w]).filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
    return out.charAt(0).toUpperCase() + out.slice(1) + (o.q ? "?" : o.tag ? tagOf(F, t, p, o) : "");
  }
  const cap1 = x => x.charAt(0).toUpperCase() + x.slice(1);
  // 🏷️ the tag: "…, doesn't she?" / "…, does she?" / "…, aren't I?"
  function tagOf(F, t, p, o) {
    const pr = o.tagPr || (PRON.some(r => r.k === p) ? p : ""), sub = pr === "i" ? "I" : (PRON.find(r => r.k === pr) || {}).sub;
    if (!sub) return "";
    const pa = pr === "i" ? "i" : pr === "he" || pr === "she" || pr === "it" ? "she" : "they";   // the tag agrees with its own pronoun
    let aux = vpOf(F, t, pa === "i" ? "i" : pa, { ...o, neg: true, q: false, tag: false }).aux;
    if (o.modal === "sure") aux = "must";
    const tagv = o.neg ? aux : aux === "am" ? "aren't" : (NEG[aux] || aux + " not");
    return `, ${tagv} ${sub}?`;
  }
  // 👉 "Swim!", "Don't swim!", "Be careful!"
  function impPhrase(F, o) {
    const shp = o.shape && o.shape.k && o.shape.k !== "verb" && o.shape.k !== "thing" ? o.shape : null;
    // partners that hold the doing word take its place: "tell me about them" → Tell me about them! (not "Tell tell me…")
    const b0 = F.base.split(" ")[0], re0 = new RegExp(`^${b0}\\b\\s*`, "i"); let v = shp ? `be ${shp.k === "person" ? AN(shp.w) + " " + shp.w : shp.w}` : F.base;
    const extra = (o.partners || []).filter(Boolean).map(x => !shp && re0.test(x) ? (v = v + " " + x.replace(re0, "").trim(), "") : x).filter(Boolean);
    const out = [o.neg ? "don't" : "", v.trim(), ...extra, o.when && !MID.has(o.when.toLowerCase()) ? o.when : ""].filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
    return out.charAt(0).toUpperCase() + out.slice(1) + "!";
  }
  // 🔄 passive: "The cake was eaten by Rover." — o.pas = { obj: "the cake", many: false, by: true }
  const PAS_NO = new Set(["go", "come", "arrive", "sleep", "cry", "laugh", "die", "fall", "sit", "stand", "happen", "appear", "disappear", "exist", "smile", "be", "become", "seem", "lie", "rise", "wait", "travel", "giggle", "chuckle", "sigh", "nap", "doze", "dwell", "reside", "succeed", "fail"]);
  const canPas = word => !PAS_NO.has(forms(word).base.split(" ")[0]);
  function pasPhrase(F, t, p, o) {
    const op = o.pas.many ? "they" : "it", pp = F.pp, md = o.modal ? MD(o.modal) : null, z = t.z;
    let vp = md ? ({ can: { now: "can be", past: "could be", future: "will be able to be" }, must: { now: "must be", past: "had to be", future: "will have to be" }, haveto: { now: `${hv(op)} to be`, past: "had to be", future: "will have to be" },
        should: { now: "should be", past: "should have been", future: "should be" }, might: { now: "might be", past: "might have been", future: "might be" }, sure: { now: "must be", past: "must have been", future: "must be" } }[md.k][z === "past" ? "past" : z === "future" ? "future" : "now"])
      : ({ present: be(op), past: was(op), prescont: `${be(op)} being`, pastcont: `${was(op)} being`, presperf: `${hv(op)} been`, presperfcont: `${hv(op)} been`, pastperf: "had been", pastperfcont: "had been",
        future: "will be", goingto: `${be(op)} going to be`, futurecont: "will be", futureperf: "will have been", usedto: "used to be" })[t.k] || was(op);
    vp += " " + pp;
    const tAux = md && md.k === "sure" ? "must" : /^(has to|have to|had to|used to)/.test(vp) ? (z === "past" ? "did" : one(op) ? "does" : "do") : vp.split(" ")[0];
    if ((o.neg || o.q) && /^(has to|have to|had to|used to)/.test(vp)) { const d = z === "past" ? "did" : one(op) ? "does" : "do"; vp = `${d} ${vp.replace(/^(has|have|had) to/, "have to").replace(/^used to/, "use to")}`; }
    if (md && md.k === "sure" && (o.neg || o.q)) vp = vp.replace(/^must/, o.q ? "could" : "can't");
    const ws = vp.split(" "), aux = ws[0], rest = ws.slice(1).join(" ");
    const v = o.neg && !(md && md.k === "sure") ? [NEG[aux] || aux + " not", rest].join(" ") : vp;
    const who = subjOf(p), x = PRON.find(r => r.sub === who.toLowerCase() || (r.k === "i" && who === "I")), by = o.pas.by ? " by " + (x ? x.obj : who) : "";
    const obj = String(o.pas.obj).trim(), w = o.when && !MID.has(o.when.toLowerCase()) ? " " + o.when : "";
    let out;
    if (o.q) { const qa = v.split(" "); out = `${qa[0]} ${obj} ${qa.slice(1).join(" ")}${by}${w}?`; }
    else out = `${obj} ${v}${by}${w}` + (o.tag ? `, ${o.neg ? tAux : (NEG[tAux] || tAux + " not")} ${op}?` : "");
    out = out.replace(/\s+/g, " ").trim();
    return out.charAt(0).toUpperCase() + out.slice(1);
  }
  // ---- 🔀 word shapes: the same idea as a 📦 thing (achievement), a 🧑 person (achiever) or 🎨 describing word (achievable) ----
  const PL = w => /[^aeiou]y$/.test(w) ? w.slice(0, -1) + "ies" : /(s|sh|ch|x|z)$/.test(w) ? w + "es" : w + "s";
  const AN = w => /^(hour|honou?r|honest)/i.test(w) ? "an" : /^(uni|use|eu|one)/i.test(w) ? "a" : /^[aeiou]/i.test(w) ? "an" : "a";
  const many = p => p === "we" || p === "they" || /^n2:/.test(String(p));
  // whose: the word in front of a thing ("your", "Rover's", "the", "a")
  function ownOf(p) { const x = PRON.find(r => r.k === p); if (x) return x.adj; const n = subjOf(p); return n ? (/s$/i.test(n) && /^n2:/.test(String(p)) ? n + "'" : n + "'s") : "the"; }
  const beOf = (t, p) => t.k === "past" ? was(p) : t.k === "presperf" ? hv(p) + " been" : t.k === "future" ? "will be" : be(p);
  const BE_TENSES = ["past", "presperf", "present", "future"];
  function shapeVp(sh, t, p) { const w = sh.w; return sh.k === "person" ? `${beOf(t, p)} ${many(p) ? PL(w) : AN(w) + " " + w}` : `${beOf(t, p)} ${w}`; }
  function thingPhrase(sh) { const n = sh.many ? PL(sh.w) : sh.w, o = sh.own || "the"; const out = o === "a" ? (sh.many ? n : `${AN(n)} ${n}`) : `${o} ${n}`; return out.charAt(0).toUpperCase() + out.slice(1); }
  function shapePhrase(o) {
    const sh = o.shape, t = T(o.tense) || T("present"), p = o.person || "she";
    if (sh.k === "thing") return thingPhrase(sh);
    const vp = shapeVp(sh, t, p), w = o.when || "", mid = MID.has(w.toLowerCase()), parts = vp.split(" ");
    const v2 = mid ? [parts[0], w, ...parts.slice(1)].join(" ") : vp, out = [subjOf(p), v2, mid ? "" : w].filter(Boolean).join(" ");
    return out.charAt(0).toUpperCase() + out.slice(1);
  }
  const FAMC = new Map();
  const famKeys = word => { const h = String(word && word.w || word || "").trim().toLowerCase(); return [...new Set([h, forms(word).base.toLowerCase()])]; };
  async function family(word) {
    const keys = famKeys(word), key = keys.join("|"); if (FAMC.has(key)) return FAMC.get(key);
    const pr = (async () => { const out = { thing: [], person: [], describing: [] };
      try { const r = await App.client.from("word_forms").select("base,form,kind,countable,position").in("base", keys).order("position");
        const rows = r.data || [], b = keys.find(k => rows.some(x => x.base === k));
        rows.filter(x => x.base === b).forEach(x => out[x.kind] && out[x.kind].push({ w: x.form, c: x.countable !== false })); } catch (e) {}
      FAMC.set(key, out); return out; })();
    FAMC.set(key, pr); return pr;
  }
  // the other way: achievement → { base: "achieve", kind: "thing" } (so a thing / person / describing word can become a sentence too)
  const REVC = new Map();
  function reverse(word) {
    const w = String(word && word.w || word || "").trim().toLowerCase(); if (!w || !window.App || !App.client) return Promise.resolve(null);
    if (!REVC.has(w)) REVC.set(w, (async () => { try { const r = await App.client.from("word_forms").select("base,form,kind,countable").eq("form", w).limit(1);
      const x = (r.data || [])[0]; return x ? { base: x.base, kind: x.kind, form: x.form, c: x.countable !== false } : null; } catch (e) { return null; } })());
    return REVC.get(w);
  }
  // the shapes we already know for a word (after family() has run): for checking a story uses the word
  const famForms = word => { const f = FAMC.get(famKeys(word).join("|")); return f && !f.then ? [...f.thing, ...f.person, ...f.describing].flatMap(x => [x.w, PL(x.w)]) : []; };
  const say = (word, k, p) => { const t = T(k); return t ? t.f(forms(word), p || "she") : String(word && word.w || word); };
  const allForms = word => { const F = forms(word); return [F.base, F.s, F.past, F.pp, F.ing].map(x => x.split(" ")[0]); };
  const age = () => (window.Meter && Meter.age ? Meter.age() : null);
  function depth() { try { const s = +localStorage.getItem("tenseDepth"); if (s) return s; } catch (e) {} const a = age(); return a != null && a <= 7 ? 1 : a != null && a <= 12 ? 2 : 3; }
  const css = `
.tm{display:grid;gap:10px;background:linear-gradient(180deg,#f5f3ff,#eef6ff);border:1.5px solid #dbe3f3;border-radius:16px;padding:12px 14px}
.tm-top{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between}
.tm-forms{display:flex;flex-wrap:wrap;gap:6px}.tm-forms span{background:#fff;border:1px solid #dbe3f3;border-radius:10px;padding:3px 9px;font:700 .85rem var(--f-body,system-ui)}
.tm-forms small{display:block;font-size:.65rem;color:#64748b;font-weight:800;text-transform:uppercase;letter-spacing:.04em}
.tm-forms .irr{border-color:#f59e0b;background:#fffbeb}
.tm-seg{display:inline-flex;background:#fff;border:1px solid #dbe3f3;border-radius:999px;padding:2px}.tm-seg button{border:0;background:transparent;border-radius:999px;padding:4px 9px;font:800 .78rem var(--f-body,system-ui);cursor:pointer;color:#334155}
.tm-seg button[aria-pressed="true"]{background:#4338ca;color:#fff}
.tm-line{position:relative;padding:36px 8px 8px}
.tm-zones{position:absolute;left:8px;right:8px;top:0;display:grid;font:800 .7rem var(--f-body,system-ui);letter-spacing:.08em;color:#64748b;text-align:center}
.tm-track{position:relative;height:10px;border-radius:999px;background:linear-gradient(90deg,#c7d2fe,#a5b4fc 45%,#fde68a 50%,#86efac 55%,#bbf7d0)}
.tm-now{position:absolute;top:-8px;width:3px;height:26px;background:#f59e0b;border-radius:2px}
.tm-nowl{position:absolute;top:-24px;transform:translateX(-50%);font:900 .68rem var(--f-body,system-ui);color:#b45309;letter-spacing:.08em}
.tm-stops{position:relative;height:44px;margin-top:-26px}
.tm-stop{position:absolute;transform:translateX(-50%);display:grid;place-items:center;width:38px;height:38px;border-radius:50%;border:2px solid #fff;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.18);font-size:1.05rem;cursor:pointer;transition:transform .35s cubic-bezier(.34,1.56,.64,1),background .2s}
.tm-stop:hover{transform:translateX(-50%) scale(1.12)}.tm-stop.on{background:#4338ca;transform:translateX(-50%) scale(1.25);box-shadow:0 0 0 4px rgba(67,56,202,.25)}
.tm-say{display:grid;gap:3px;text-align:center;animation:tmIn .35s ease both}
.tm-sayit{display:flex;flex-wrap:wrap;gap:5px;align-items:center;justify-content:center}.tm-sayit .lab{font:800 .78rem var(--f-body,system-ui);color:#64748b;text-transform:uppercase;letter-spacing:.05em;margin-right:2px}
.tm-sayit button{border:1.5px solid #c7d2fe;background:#fff;border-radius:999px;padding:3px 10px;font:700 .85rem var(--f-body,system-ui);color:#3730a3;cursor:pointer}.tm-sayit button[aria-pressed="true"]{background:#4338ca;border-color:#4338ca;color:#fff}
.tm-sayit .sep{width:1px;height:20px;background:#c7d2fe;margin:0 4px}.tm-sayit .md{border-style:dashed}.tm-sayit .md[aria-pressed="true"]{border-style:solid}
.tm-gcs{display:flex;flex-wrap:wrap;gap:5px;justify-content:center}.tm-gc{border:0;background:#f1f5f9;color:#334155;border-radius:8px;padding:2px 8px;font:700 .78rem var(--f-body,system-ui);cursor:pointer}.tm-gc[aria-expanded="true"]{background:#e0e7ff;color:#3730a3}
.tm-gr{background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:6px 10px;font-size:.88rem;color:#334155;text-align:left}.tm-gr .ar{display:block;font-family:var(--f-ar,inherit);margin-top:3px;color:#475569}
@keyframes tmIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.tm-say .s{font:800 1.5rem/1.2 var(--f-display,system-ui);color:#1e1b4b}
.tm-say .slot{display:inline-block;vertical-align:middle;border:1.5px dashed #a5b4fc;background:#fff;color:#6366f1;border-radius:999px;padding:1px 9px;margin:0 3px;font:800 .78rem var(--f-body,system-ui);cursor:pointer}.tm-say .slot:hover{background:#eef2ff;border-style:solid}
.tm-say .pwd{all:unset;cursor:pointer;color:#047857;background:#d1fae5;border-radius:8px;padding:0 5px}.tm-say .pwd:hover{background:#a7f3d0}.tm-say .s b{color:#4338ca;background:#e0e7ff;border-radius:8px;padding:0 5px;margin-right:1px}
.tm-say .n{font:800 .8rem var(--f-body,system-ui);color:#4338ca;text-transform:uppercase;letter-spacing:.06em}.tm-say .wh{font-size:.9rem;color:#475569}
.tm-ex{display:grid;gap:6px;text-align:left;background:#fff;border:1px solid #e0e7ff;border-radius:12px;padding:8px 10px;margin-top:4px}
.tm-need{justify-self:start;font:800 .8rem var(--f-body,system-ui);border-radius:999px;padding:2px 10px}
.tm-sig{display:flex;flex-wrap:wrap;gap:5px}.tm-w{border:1.5px dashed #a5b4fc;background:#eef2ff;color:#3730a3;border-radius:999px;padding:2px 9px;font:700 .8rem var(--f-body,system-ui);cursor:default}
.tm-w.add{cursor:pointer;border-style:solid}.tm-w.add:hover{border-color:#4338ca}.tm-w.on{background:#4338ca;color:#fff;border-color:#4338ca}
.tm-whobar{display:flex;align-items:center;gap:6px}.tm-cur{border:2px solid #4338ca;background:#fff;color:#1e1b4b;border-radius:999px;padding:4px 12px;font:800 .95rem var(--f-body,system-ui);cursor:pointer}
.tm-cur span{font-size:.75rem;color:#4338ca;margin-left:4px}
.tm-whop{background:#fff;border:1.5px solid #c7d2fe;border-radius:14px;padding:10px;display:grid;gap:8px;animation:tmIn .25s ease both}
.tm-tabs{display:flex;gap:4px;flex-wrap:wrap;border-bottom:1.5px solid #e0e7ff;padding-bottom:6px}.tm-tabs button{border:0;background:transparent;border-radius:999px;padding:5px 11px;font:800 .82rem var(--f-body,system-ui);cursor:pointer;color:#475569}
.tm-tabs button[aria-selected="true"]{background:#4338ca;color:#fff}
.tm-pron{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px}
.tm-pc{display:grid;gap:2px;text-align:left;border:1.5px solid #e0e7ff;background:#f8faff;border-radius:12px;padding:7px 9px;cursor:pointer;font-family:var(--f-body,system-ui)}
.tm-pc b{font:800 1.1rem var(--f-display,system-ui);color:#1e1b4b}.tm-pc .ar{font-size:.8rem;color:#64748b}
.tm-pc .fm{display:flex;flex-wrap:wrap;gap:3px}.tm-pc .fm i{font-style:normal;font-size:.72rem;background:#eef2ff;border-radius:6px;padding:0 5px;color:#3730a3}
.tm-pc.on,.tm-o.on,.tm-ch.on{border-color:#4338ca;background:#4338ca;color:#fff}.tm-pc.on b,.tm-pc.on .ar{color:#fff}.tm-pc.on .fm i{background:rgba(255,255,255,.2);color:#fff}
.tm-chars,.tm-opts,.tm-rels{display:flex;flex-wrap:wrap;gap:6px}
.tm-ch{border:1.5px solid #e0e7ff;background:#f8faff;border-radius:999px;padding:5px 12px;font:800 .9rem var(--f-body,system-ui);cursor:pointer}
.tm-sub,.tm-sub2{display:inline-flex;gap:4px;background:#eef2ff;border-radius:999px;padding:3px;justify-self:start}.tm-sub button,.tm-sub2 button{border:0;background:transparent;border-radius:999px;padding:5px 11px;font:800 .82rem var(--f-body,system-ui);cursor:pointer;color:#3730a3}
.tm-sub button[aria-pressed="true"],.tm-sub2 button[aria-pressed="true"]{background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.12)}
.tm-o{display:grid;gap:1px;text-align:left;border:1.5px solid #e0e7ff;background:#f8faff;border-radius:12px;padding:6px 10px;cursor:pointer;font-family:var(--f-body,system-ui)}
.tm-o b{font-size:.92rem}.tm-o small{font-size:.72rem;color:#64748b}.tm-o.on small{color:#e0e7ff}
.tm-otherf{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.tm-otherf input{flex:1 1 200px;font:600 .95rem var(--f-body,system-ui);padding:7px 10px;border:1.5px solid #c7d2fe;border-radius:10px}
.tm-tip{margin:0;font-size:.82rem;color:#475569}.tm-tip b{color:#4338ca}
.tm-ptab summary{cursor:pointer;font:800 .85rem var(--f-body,system-ui);color:#4338ca}.tm-ptab table{width:100%;border-collapse:collapse;margin:6px 0;font-size:.85rem}
.tm-ptab th,.tm-ptab td{border-bottom:1px solid #e0e7ff;padding:4px 6px;text-align:left}.tm-ptab th{font-size:.72rem;color:#475569}.tm-ptab th small{font-weight:600}
.tm-sig .lab,.tm-who .lab,.tm-whobar .lab{font:800 .72rem var(--f-body,system-ui);color:#64748b;align-self:center;padding:0 4px}
.tm-nav .use[disabled]{background:#e0e7ff;color:#6366f1;border-color:#c7d2fe;cursor:not-allowed}
.tm-ex ul{margin:0;padding-left:2px;list-style:none;display:grid;gap:3px;font-size:.93rem}.tm-ex li b{color:#4338ca}.tm-ex li.bad{color:#9a3412}.tm-ex li.bad small{color:#9a3412}
.tm-sig2{justify-content:center;margin-top:4px}
.tm-more{justify-self:end;border:0;background:transparent;color:#6366f1;font:800 .78rem var(--f-body,system-ui);cursor:pointer;padding:2px 6px}
.tm-shape{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.tm-sh{display:grid;border:1.5px solid #e0e7ff;background:#fff;border-radius:12px;padding:3px 10px;font:800 .9rem var(--f-body,system-ui);cursor:pointer;color:#1e1b4b;text-align:left;line-height:1.15}
.tm-sh small{font-size:.66rem;color:#64748b;font-weight:700}.tm-sh.on{background:#4338ca;border-color:#4338ca;color:#fff}.tm-sh.on small{color:#e0e7ff}
.tm-cal{border-style:dashed!important}.tm-datep{margin-top:6px;text-align:left}
.tm-dt{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.tm-dt input{font:700 1rem var(--f-body,system-ui);padding:7px 10px;border:1.5px solid #c7d2fe;border-radius:10px;background:#fff;color:#1e1b4b}
.tm-quick{display:flex;flex-wrap:wrap;gap:6px}
.tm-nav{display:flex;justify-content:center;gap:8px}.tm-nav button{border:1.5px solid #c7d2fe;background:#fff;border-radius:999px;padding:5px 12px;font:800 .85rem var(--f-body,system-ui);cursor:pointer;color:#3730a3}
.tm-nav .use{background:#4338ca;color:#fff;border-color:#4338ca}
/* shared simple layout (doing words, naming words, describing words): show the choice + Change */
.wb .wb-row{margin-top:2px}.wb .wb-cur{border:1.5px solid #4338ca!important;background:#4338ca!important;color:#fff!important;border-radius:999px;padding:3px 12px!important;font:800 .9rem var(--f-body,system-ui)!important;cursor:pointer}
.wb .wb-chg{border:0!important;background:none!important;color:#4338ca!important;text-decoration:underline;padding:3px 4px!important;font:700 .8rem var(--f-body,system-ui)!important;cursor:pointer}
.wb .wb-opts{margin:0 auto;padding:8px 10px;border:1.5px dashed #c7d2fe;border-radius:12px;background:#fff;width:min(100%,40em);display:flex;flex-direction:column;gap:5px;animation:tmIn .2s ease both}
.wb .wb-grp .lab{text-transform:none;letter-spacing:0;font-size:.74rem}.wb .wb-line{width:100%}
.wb .wb-tabs{display:inline-flex;border:1.5px solid #c7d2fe;border-radius:999px;overflow:hidden}.wb .wb-tabs button{border:0!important;border-radius:0!important}
.wb .wb-qn{display:flex;justify-content:center;gap:14px;flex-wrap:wrap;margin:-2px 0 2px}.wb .wb-qw{order:9;width:100%;display:flex;justify-content:center;gap:10px;flex-wrap:wrap;font-size:.92em}.wb .wb-qn .wb-not{margin:0}.wb .wb-not input:disabled{opacity:.4}
.wb .wb-not{display:inline-flex;align-items:center;gap:4px;font:700 .85rem var(--f-body,system-ui);color:#3730a3;margin-left:6px;cursor:pointer}.wb .wb-not input{width:16px;height:16px;accent-color:#4338ca}
.wb .tm-sig2{margin-top:0}.wb .tm-say{margin-bottom:2px}
/* gentle round choices */
.wb-ic{display:flex;justify-content:center;gap:10px 16px;flex-wrap:wrap;margin:2px 0}
.wb-ic>button{display:flex;flex-direction:column;align-items:center;gap:5px;background:none!important;border:0!important;padding:0!important;cursor:pointer;width:84px;font:700 .74rem var(--f-body,system-ui);color:#475569}
.wb-ic .c{width:48px;height:48px;border-radius:50%;border:1.5px solid #cbd5e1;background:#fff;display:grid;place-items:center;color:#334155;transition:background .2s,color .2s,box-shadow .2s,border-color .2s}
.wb-ic .c svg,.wb-nv svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.wb-ic>button:hover .c{border-color:#818cf8}
.wb-ic>button.on .c{background:#4338ca;border-color:#4338ca;color:#fff}
.wb-ic>button[aria-expanded="true"] .c{box-shadow:0 0 0 4px #e0e7ff;border-color:#4338ca}
.wb-ic>button[aria-expanded="true"]{color:#3730a3}
.wb-ic .v{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.wb-nv{display:flex;justify-content:center;align-items:center;gap:10px;flex-wrap:wrap}
.wb-nv>button{width:40px;height:40px;border-radius:50%;border:1.5px solid #cbd5e1;background:#fff;color:#334155;display:grid;place-items:center;cursor:pointer;padding:0}
.wb-nv>button:hover{border-color:#818cf8}.wb-nv>button[disabled]{opacity:.35;cursor:default}
.wb-nv>button.use{width:auto;height:40px;border-radius:999px;padding:0 18px;background:#4338ca;border-color:#4338ca;color:#fff;font:800 .9rem var(--f-body,system-ui);max-width:24em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:block}
.wb .tm-more{opacity:.8}
.wb-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;width:100%}
.wb-ctl{width:100%;text-align:left;font:800 .74rem var(--f-body,system-ui);color:#64748b;margin:2px 2px 0}
.wb-card{display:flex!important;flex-direction:column;align-items:center;text-align:center;gap:2px;border:1.5px solid #e2e8f0!important;background:#fff!important;border-radius:16px!important;padding:10px 8px!important;cursor:pointer;color:#1e1b4b!important;font:inherit!important;transition:border-color .15s,box-shadow .15s,transform .15s}
.wb-card:hover{border-color:#a5b4fc!important;transform:translateY(-1px)}
.wb-card .i{font-size:1.9rem;line-height:1.1;margin-bottom:2px}.wb-card b{font:800 .92rem var(--f-body,system-ui)}
.wb-card small{font:600 .74rem var(--f-body,system-ui);color:#64748b;line-height:1.25}.wb-card i{font:italic 600 .76rem var(--f-body,system-ui);color:#4338ca;line-height:1.25;margin-top:3px}
.pr-list{display:grid;gap:6px;width:100%}.pr-h{font:800 .8rem var(--f-body,system-ui);color:#64748b;text-transform:uppercase;letter-spacing:.05em;margin-bottom:2px}
.pr-row{display:grid;grid-template-columns:110px minmax(0,1fr) auto;gap:8px;align-items:center}.pr-l{font:800 .85rem var(--f-body,system-ui);color:#334155}
.pr-v{display:flex;justify-content:space-between;align-items:center;gap:8px;border:1.5px solid #e2e8f0!important;background:#fff!important;border-radius:10px!important;padding:6px 10px!important;font:700 .88rem var(--f-body,system-ui)!important;color:#94a3b8!important;cursor:pointer;text-align:left}
.pr-v.set{color:#047857!important;border-color:#a7f3d0!important;background:#f0fdf4!important}.pr-row.open .pr-v{border-color:#6366f1!important}
.pr-x{border:0!important;background:none!important;color:#94a3b8!important;cursor:pointer;font-weight:800;padding:0 4px!important}
.pr-dd{margin:0 0 4px 118px;border:1.5px solid #e0e7ff;border-radius:12px;background:#fff;padding:8px;display:grid;gap:6px}
.pr-s{font:600 .85rem var(--f-body,system-ui);border:1.5px solid #e2e8f0;border-radius:8px;padding:6px 9px}
.pr-opts,.pr-own{display:flex;flex-wrap:wrap;gap:5px}.pr-own span{font:700 .72rem var(--f-body,system-ui);color:#64748b;align-self:center}
.pr-o{border:1.5px solid #e2e8f0!important;background:#f8fafc!important;border-radius:999px!important;padding:3px 11px!important;font:700 .82rem var(--f-body,system-ui)!important;color:#1e1b4b!important;cursor:pointer}
.pr-o:hover{border-color:#a5b4fc!important}.pr-o.on{background:#047857!important;border-color:#047857!important;color:#fff!important}
@media (max-width:560px){.pr-row{grid-template-columns:1fr auto}.pr-l{grid-column:1 / -1}.pr-dd{margin-left:0}}
.wb-pobj{display:flex;gap:6px;align-items:center;flex-wrap:wrap;font:700 .82rem var(--f-body,system-ui);color:#3730a3;margin:4px 0}.wb-pobj input{flex:1;min-width:10em;font:600 .85rem var(--f-body,system-ui);border:1.5px solid #c7d2fe;border-radius:8px;padding:5px 8px}
.wb-card .u{font:600 .74rem var(--f-body,system-ui);color:#0f766e;line-height:1.25;margin-top:2px}.wb-card .f{font:700 .72rem ui-monospace,Menlo,monospace;color:#334155;background:#f1f5f9;border-radius:6px;padding:2px 6px;margin-top:3px}
.wb-card[aria-pressed="true"]{border-color:#4338ca!important;background:#eef2ff!important;box-shadow:0 0 0 3px #e0e7ff}
.wb-ac{display:flex;align-items:center;gap:4px;justify-content:flex-end;width:100%;font:600 .72rem var(--f-body,system-ui);color:#94a3b8;cursor:pointer;margin-top:2px}.wb-ac input{width:13px;height:13px;margin:0;accent-color:#6366f1}
@media (prefers-reduced-motion:reduce){.tm-stop,.tm-say{transition:none;animation:none}}`;
  // the time line, shared by every sentence box. L: times to show, cur: chosen key, attr: the data- attribute the stops carry
  function lineHtml(L, cur, attr, title) {
    const pos = n => L.length === 1 ? 50 : 6 + n * 88 / (L.length - 1);
    const a = L.findIndex(x => x.z === "now"), b = L.length - 1 - [...L].reverse().findIndex(x => x.z === "now"), nowAt = a < 0 ? 50 : (pos(a) + pos(b)) / 2;
    return `<div class="tm-line wb-line"><div class="tm-zones" style="grid-template-columns:${nowAt}% ${100 - nowAt}%"><span style="text-align:left">⏮ PAST</span><span style="text-align:right">FUTURE ⏭</span></div>
      <div class="tm-track"><div class="tm-now" style="left:calc(${nowAt}% - 1px)" title="Now"></div><span class="tm-nowl" style="left:${nowAt}%">NOW</span></div>
      <div class="tm-stops">${L.map((x, n) => `<button type="button" class="tm-stop${x.k === cur ? " on" : ""}" style="left:${pos(n)}%" ${attr}="${x.k}" title="${esc(title ? title(x) : x.name)}" aria-label="${esc(x.name)}" aria-pressed="${x.k === cur}">${x.ico}</button>`).join("")}</div></div>`;
  }
  // line icons for the round choices
  const SV = p => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  const ICO = {
    who: SV('<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c.8-3.8 4-5.5 7.5-5.5s6.7 1.7 7.5 5.5"/>'),
    when: SV('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
    cmp: SV('<path d="M12 4v16M7 20h10M5 8h14"/><path d="M5 8l-2.5 6h5zM19 8l-2.5 6h5z"/>'),
    say: SV('<path d="M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-8l-5 4v-4H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/>'),
    more: SV('<path d="M12 6v12M6 12h12"/>'),
    frame: SV('<path d="M4 11l8-6.5 8 6.5"/><path d="M6 10v9.5h12V10"/>'),
    many: SV('<circle cx="8" cy="9" r="2.2"/><circle cx="16" cy="9" r="2.2"/><circle cx="8" cy="16" r="2.2"/><circle cx="16" cy="16" r="2.2"/>'),
    mic: SV('<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.5"/>'),
    hear: SV('<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path d="M15.5 9.5a3.5 3.5 0 0 1 0 5M18 7a7 7 0 0 1 0 10"/>'),
    add: SV('<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18"/>'),
    num: SV('<path d="M9.5 4L7.5 20M16.5 4l-2 16M4.5 9h15M4 15h15"/>'),
    kind: SV('<path d="M12 3.5c-4.7 0-8.5 3.4-8.5 7.8 0 4.2 3.5 7.2 7.3 7.2 1.3 0 1.7-.8 1.4-1.7-.4-1 .2-2 1.3-2h2.2c2.6 0 4.8-2 4.8-4.6C20.5 6.4 16.7 3.5 12 3.5z"/><circle cx="8" cy="10" r="1"/><circle cx="12" cy="7.5" r="1"/><circle cx="16" cy="10" r="1"/>'),
    which: SV('<path d="M3.5 12.5l8-8h8v8l-8 8z"/><circle cx="15.5" cy="8.5" r="1.4"/>'),
    verb: SV('<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>'),
    whom: SV('<circle cx="9" cy="8" r="3.5"/><path d="M3 20c.7-3.4 3.2-5 6-5s5.3 1.6 6 5"/><path d="M15 9h6M18.5 6.5L21 9l-2.5 2.5"/>'),
    left: SV('<path d="M14.5 6l-6 6 6 6"/>'), right: SV('<path d="M9.5 6l6 6-6 6"/>')
  };
  // a row of round choices: items [{k, ico, name, val, on}] — on: something other than the plain start
  const icoRow = (items, open) => `<div class="wb-ic" role="toolbar">${items.map(i => `<button type="button" data-open="${i.k}" class="${i.on ? "on" : ""}" aria-expanded="${open === i.k}" title="${esc(i.name)}: ${esc(i.val)}" aria-label="${esc(i.name)}: ${esc(i.val)}"><span class="c">${ICO[i.ico]}</span><span class="v">${esc(i.val)}</span></button>`).join("")}</div>`;
  // round buttons under the sentence: btns [{ico, attr, title, dis}] plus the Use pill in the middle
  const icoNav = (btns, use) => `<div class="wb-nv">${btns.map(b => b === "USE" ? (use || "") : b ? `<button type="button" ${b.attr} title="${esc(b.title)}" aria-label="${esc(b.title)}" ${b.dis ? "disabled" : ""}>${ICO[b.ico]}</button>` : "").join("")}</div>`;
  // "close after I pick": on by default; off = the options stay open so the sentence can be watched changing
  const autoClose = () => { try { return localStorage.getItem("wbAutoClose") !== "0"; } catch (e) { return true; } };
  const acBox = () => `<label class="wb-ac" title="Untick to keep the options open and watch the sentence change"><input type="checkbox" data-wbac ${autoClose() ? "checked" : ""}> close after I pick</label>`;
  if (typeof document !== "undefined" && document.addEventListener) document.addEventListener("change", e => { if (e.target && e.target.matches && e.target.matches("[data-wbac]")) { try { localStorage.setItem("wbAutoClose", e.target.checked ? "1" : "0"); } catch (x) {} document.querySelectorAll("[data-wbac]").forEach(i => { i.checked = e.target.checked; }); } }, true);
  // a picture card: big icon, name, what it means, an example
  // use: when we use it · form: the pattern
  const card = (attr, on, ico, name, mean, ex, use, form) => `<button type="button" class="wb-card" ${attr} aria-pressed="${!!on}">${ico ? `<span class="i" aria-hidden="true">${ico}</span>` : ""}<b>${esc(name)}</b>${mean ? `<small>${esc(mean)}</small>` : ""}${use ? `<span class="u">🎯 ${esc(use)}</span>` : ""}${form ? `<code class="f">${esc(form)}</code>` : ""}${ex ? `<i>${esc(ex)}</i>` : ""}</button>`;
  // ✨ word partners from the dictionary (heavy rain, rain heavily, completely exhausted): only the ones that contain the word,
  // grouped by kind; one per kind. pairs: [{kind, phrase, tags}] · kinds: [[kind, title]] · chosen: [phrase]
  const PK = { adjective: "🎨", adverb: "⏩", noun: "📦", verb: "🏃", preposition: "🔗" };
  function pairsFor(pairs, word, kinds) {
    const ws = (allForms(word) || [String(word)]).map(x => String(x).toLowerCase().split(" ")[0]).filter(Boolean);
    const re = new RegExp(`\\b(${[...new Set(ws)].map(x => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})\\b`, "i"), seen = new Set();
    return kinds.map(([k, title]) => ({ k, title, items: (pairs || []).filter(x => x && x.kind === k && x.phrase && re.test(x.phrase) && !seen.has(x.phrase.toLowerCase()) && seen.add(x.phrase.toLowerCase())) })).filter(g => g.items.length);
  }
  // a plain list: one row per kind ("Size: big ▾"); tapping a row opens its words with a search box,
  // and typing a word of your own + Enter adds it. ui: { open: row key, word, title, own: [words from the story] }
  function pairPanel(groups, chosen, attr, objs, ui) {
    ui = ui || {}; const lc = (chosen || []).map(x => x.toLowerCase());
    const rk = x => { const tg = (x.tags || []).find(s => /^📶\s/.test(s)); return tg ? +String(tg).split(":").pop() : null; };
    const rows = groups.map(g => {
      const items = [...g.items].sort((a, b) => (rk(a) ?? 0) - (rk(b) ?? 0)), on = items.filter(x => lc.includes(x.phrase.toLowerCase()));
      const lab = x => pairExtras(x.phrase, ui.word || "") || x.phrase, open = ui.open === g.k;
      const own = (ui.own || []).filter(w => !items.some(x => lab(x).toLowerCase() === w.toLowerCase()));
      return `<div class="pr-row${open ? " open" : ""}"><span class="pr-l">${esc(g.title.replace(/\s*\(.*\)$/, ""))}</span>
        <button type="button" class="pr-v${on.length ? " set" : ""}" data-prow="${g.k}" aria-expanded="${open}">${on.length ? esc(on.map(lab).join(", ")) : "—"} <span aria-hidden="true">▾</span></button>
        ${on.length ? `<button type="button" class="pr-x" ${attr}="${esc(on[0].phrase)}" data-pk="${g.k}" aria-label="Take it away">✕</button>` : ""}</div>
        ${open ? `<div class="pr-dd"><input class="pr-s" data-psearch="${g.k}" placeholder="Search, or type your own word + Enter" aria-label="Search or type a word">
          <div class="pr-opts">${items.map(x => `<button type="button" class="pr-o${lc.includes(x.phrase.toLowerCase()) ? " on" : ""}" ${attr}="${esc(x.phrase)}" data-pk="${g.k}" data-pl="${esc(lab(x).toLowerCase())}">${esc(lab(x))}</button>`).join("")}</div>
          ${own.length ? `<div class="pr-own"><span>From your story:</span>${own.map(w => `<button type="button" class="pr-o" data-pown="${esc(w)}" data-pk="${g.k}" data-pl="${esc(w.toLowerCase())}">${esc(w)}</button>`).join("")}</div>` : ""}</div>` : ""}
        ${(() => { const o1 = g.k === "preposition" && objs && on[0]; return o1 ? `<label class="wb-pobj">✏️ Finish it: <b>${esc(o1.phrase)}</b> <input data-pobj="${esc(o1.phrase)}" value="${esc(objs[o1.phrase] || "")}" placeholder="what? e.g. going home" maxlength="40"></label>` : ""; })()}`; }).join("");
    return `<div class="pr-list">${ui.title ? `<div class="pr-h">${esc(ui.title)}</div>` : ""}${rows}</div>`;
  }
  // a word typed by the child becomes a partner of the right shape: big + car → "big car", insist + angrily → "insist angrily"
  const ownPhrase = (kind, w, word, before) => before || /^adjective/.test(kind) ? `${w} ${word}` : `${word} ${w}`;
  // ✨ the partner shows inside the sentence: an empty "＋ how?" slot where it would go, or the chosen word itself (tap to change)
  const reEsc = x => String(x).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  function pairExtras(phrase, word) { const fs = new Set((allForms(word) || [String(word)]).map(x => String(x).toLowerCase().split(" ")[0]));
    return String(phrase).split(/\s+/).filter(w => !fs.has(w.toLowerCase())).join(" "); }
  // html: the sentence (escaped); groups: pairsFor(); chosen: phrases; where: (html, slot) => html with the slot put in place
  function pairSlots(html, groups, chosen, word, where, label, objs) {
    if (!groups || !groups.length) return html;
    const lc = (chosen || []).map(x => x.toLowerCase()), slots = [];
    const ORD = { adverb: 0, preposition: 1, adjective: 0, noun: 2 };
    const seenK = new Set();
    [...groups].filter(g => { const kk = g.k.split(":")[0]; if (seenK.has(kk)) return false; seenK.add(kk); return true; }).sort((a, b) => (ORD[a.k.split(":")[0]] ?? 3) - (ORD[b.k.split(":")[0]] ?? 3)).slice(0, 2).forEach(g => {
      const ons = groups.filter(x => x.k.split(":")[0] === g.k.split(":")[0]).flatMap(x => x.items).filter(i => lc.includes(i.phrase.toLowerCase())), on = ons[0];
      if (on) { ons.slice(1).forEach(o2 => { const e2 = pairExtras(o2.phrase, word); if (e2) html = html.replace(new RegExp(`(^|[\\s>])(${reEsc(esc(e2))})(?=[\\s.,?!<]|$)`, "i"), (m, a, x) => `${a}<button type="button" class="pwd" data-open="pairs" title="Tap to change or take it away">${x}</button>`); });
        const ex = pairExtras(on.phrase, word); if (!ex) return;
        html = html.replace(new RegExp(`(^|[\\s>])(${reEsc(esc(ex))})(?=[\\s.,?!<]|$)`, "i"), (m, a, x) => `${a}<button type="button" class="pwd" data-open="pairs" title="Tap to change or take it away">${x}</button>`
          + (g.k === "preposition" && !(objs || {})[on.phrase] ? ` <button type="button" class="slot" data-open="pairs" title="Finish it">＋ what?</button>` : ""));
        return; }
      const lab = label && g.k.split(":")[0] === groups[0].k.split(":")[0] ? label : g.k === "preposition" ? `${pairExtras(g.items[0].phrase, word)} …` : { adverb: "how?", adjective: "what kind?", noun: "what?" }[g.k] || "word";
      // empty "＋ what kind?" places are gone: the 🎨 round button adds these words in every box
    });
    return slots.length ? where(html, slots.join(" ")) : html;
  }
  // one partner per kind: tapping swaps it in, tapping again takes it out
  function pairToggle(list, phrase, kind, groups) {
    const same = new Set(((groups.find(g => g.k === kind) || {}).items || []).map(x => x.phrase.toLowerCase())), on = list.some(x => x.toLowerCase() === phrase.toLowerCase());
    const out = list.filter(x => !same.has(x.toLowerCase())); if (!on) out.push(phrase); return out;
  }
  const dot = x => /[.?!]$/.test(x) ? x : x + ".";
  const cards = (html, title) => `${title ? `<div class="wb-ctl">${title}</div>` : ""}<div class="wb-cards">${html}</div>`;
  const addCss = () => { if (!document.getElementById("tense-css")) { const s = document.createElement("style"); s.id = "tense-css"; s.textContent = css; document.head.appendChild(s); } };
  // the examples: when a time word is needed, which ones go with it, and a common mistake
  function examples(t, F, st, subj) {
    const N = NEED[t.need], x = t.f(F, st.p), cap = w => w.charAt(0).toUpperCase() + w.slice(1), S = (PRON.some(x => x.k === st.p) && st.p !== "i") || /^n[12]:(his|her|its|their|my|your|our) /.test(st.p) ? subj.toLowerCase() : subj;
    const hi = line => esc(cap(line)).replace(/\[\[(.+?)\]\]/g, "<b>$1</b>");
    return `<div class="tm-ex"><span class="tm-need" style="color:${N[2]};background:${N[3]}">${N[0]} ${N[1]}: ${esc(t.needTxt)}</span>
      <ul>${t.ex.map(f => `<li>✅ ${hi(f(S, x, F, st.p))}</li>`).join("")}${t.bad ? `<li class="bad">❌ <s>${hi(t.bad(S, x, F, st.p))}</s> <small>(not with an exact past time: use "${esc(TENSES.find(y => y.k === "past").f(F, st.p))}" for that)</small></li>` : ""}</ul></div>`;
  }
  // ---- 📅 one exact time: a date, a time, both, a day of the week, or a year (only one at a time) ----
  const MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const addDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return ymd(d); };
  const dateWords = v => { const [y, m, d] = v.split("-").map(Number); return `${d} ${MON[m - 1]} ${y}`; };
  const timeWords = v => { let [h, m] = v.split(":").map(Number); const ap = h < 12 ? "am" : "pm"; h = h % 12 || 12; return m ? `${h}:${String(m).padStart(2, "0")} ${ap}` : h === 12 && ap === "pm" ? "noon" : `${h} ${ap}`; };
  // dt = { kind: "date"|"time"|"dt"|"day"|"year", date, time, day, year } → { text, side, block, tip }
  function dtWhen(dt, t) {
    if (!dt) return null;
    const today = ymd(new Date()), rel = dt.date === today ? "today" : dt.date === addDays(-1) ? "yesterday" : dt.date === addDays(1) ? "tomorrow" : "";
    let prep, core, side = "";
    if (dt.kind === "date" || dt.kind === "dt") { if (!dt.date) return null; side = dt.date < today ? "past" : dt.date > today ? "future" : "now"; prep = rel ? "" : "on"; core = rel || dateWords(dt.date); }
    if (dt.kind === "dt") { if (!dt.time) return null; core += ` at ${timeWords(dt.time)}`; }
    if (dt.kind === "time") { if (!dt.time) return null; prep = "at"; core = timeWords(dt.time); }
    if (dt.kind === "day") { if (!dt.day) return null; prep = "on"; core = dt.day; }
    if (dt.kind === "year") { if (!dt.year) return null; const y = +dt.year, ny = new Date().getFullYear(); side = y < ny ? "past" : y > ny ? "future" : "now"; prep = "in"; core = String(y); }
    // the little word in front changes with the time on the line
    if (t.k === "presperf") return { text: "", side, block: true, tip: `🚫 This time can't take an exact time like "${[prep, core].filter(Boolean).join(" ")}". Slide to ⬅️ Past simple for that.` };
    if (t.k === "pastperf" || t.k === "futureperf") prep = "by";
    else if (t.k === "pastperfcont" || t.k === "presperfcont") prep = "since";
    else if (t.k === "present" && dt.kind === "day") core = dt.day + "s";
    const text = [prep, core].filter(Boolean).join(" ");
    let tip = "";
    const nowWrong = t.z === "now" && !/perf/.test(t.k) && (side === "past" || (side === "future" && t.k === "present"));
    if (side && side !== "now" && ((t.z !== "now" && side !== t.z) || nowWrong)) tip = side === "past" ? `⚠️ ${core} is in the past. Slide to the PAST side?` : `⚠️ ${core} is in the future. Slide to the FUTURE side?`;
    return { text, side, tip };
  }
  // 📅 exact time panel, shared by every sentence box. tk: the data- attribute that picks a time on the line
  function datePanel(st, t, tk) {
  tk = tk || "data-tk";
    const tabs = [["date", "📅 Date"], ["time", "🕒 Time"], ["dt", "📅🕒 Date & time"], ["day", "📆 Day"], ["year", "🎂 Year"]], k = st.dk, d = st.dt && st.dt.kind === k ? st.dt : {};
    const today = ymd(new Date()), ny = new Date().getFullYear();
    let body = "";
    if (k === "date" || k === "dt") body = `<div class="tm-dt"><input type="date" data-dd value="${esc(d.date || "")}" aria-label="Choose a date">${k === "dt" ? `<input type="time" data-dtm value="${esc(d.time || "")}" aria-label="Choose a time">` : ""}
        <span class="tm-quick">${[[-1, "Yesterday"], [0, "Today"], [1, "Tomorrow"]].map(([n, l]) => `<button type="button" class="tm-o${d.date === addDays(n) ? " on" : ""}" data-dq="${addDays(n)}"><b>${l}</b></button>`).join("")}</span></div>`;
    else if (k === "time") body = `<div class="tm-dt"><input type="time" data-dtm value="${esc(d.time || "")}" aria-label="Choose a time"><span class="tm-quick">${[["07:00", "🌅"], ["12:00", "☀️"], ["17:00", "🌇"], ["21:00", "🌙"]].map(([v, i]) => `<button type="button" class="tm-o${d.time === v ? " on" : ""}" data-tq="${v}"><b>${i} ${timeWords(v)}</b></button>`).join("")}</span></div>`;
    else if (k === "day") body = `<div class="tm-opts">${DAYS.map(x => `<button type="button" class="tm-o${d.day === x ? " on" : ""}" data-dday="${x}"><b>${x}</b></button>`).join("")}</div>`;
    else body = `<div class="tm-dt"><input type="number" data-dy min="1" max="3000" placeholder="${ny}" value="${esc(d.year || "")}" aria-label="Type a year" style="width:7em"><span class="tm-quick">${[[-1, "Last year"], [0, "This year"], [1, "Next year"]].map(([n, l]) => `<button type="button" class="tm-o${+d.year === ny + n ? " on" : ""}" data-yq="${ny + n}"><b>${l}</b><small>${ny + n}</small></button>`).join("")}</span></div>`;
    const w = st.dw;
    return `<div class="tm-whop tm-datep"><div class="tm-tabs">${tabs.map(([x, l]) => `<button type="button" data-dk="${x}" aria-selected="${k === x}">${l}</button>`).join("")}${st.dt ? `<button type="button" data-dclr="1" style="margin-left:auto">✕ Clear</button>` : ""}</div>${body}
      ${w && w.tip ? `<p class="tm-tip" style="color:#b45309;font-weight:700">${esc(w.tip)}${w.block ? ` <button type="button" class="tm-o" ${tk}="past" style="display:inline-grid"><b>⬅️ Past simple</b></button>` : w.side === "past" || w.side === "future" ? ` <button type="button" class="tm-o" ${tk}="${w.side === "past" ? "past" : "future"}" style="display:inline-grid"><b>${w.side === "past" ? "⬅️ Past" : "➡️ Future"}</b></button>` : ""}</p>` : `<p class="tm-tip">Pick one: it takes the place of the time words.</p>`}</div>`;
  }
  // the time-word chips + "📅 Exact time…" button
  function timeChipsHtml(st, t, tw, tk) {
    const lab = t.need === "yes" ? "⏰ Time words (needed)" : t.need === "never" ? "➕ Time words" : "🕒 Time words";
    return `<div class="tm-sig tm-sig2"><span class="lab">${lab}</span>${(t.sig || []).map(w => `<button type="button" class="tm-w add${!st.dt && st.when === w ? " on" : ""}" ${tw}="${esc(w)}" aria-pressed="${!st.dt && st.when === w}">${!st.dt && st.when === w ? "✓ " : ""}${esc(w)}</button>`).join("")}<button type="button" class="tm-w add tm-cal${st.dt ? " on" : ""}" data-dtog="1" aria-expanded="${!!st.dOpen}">${st.dt && st.dw && st.dw.text ? "✓ 📅 " + esc(st.dw.text) : "📅 Exact time…"}</button></div>${st.dOpen ? datePanel(st, t, tk) : ""}`;
  }
  // clicks and changes inside the date panel; returns true when handled (then redraw)
  function dateClick(e, st) {
    const g = a => e.target.closest(`[${a}]`);
    const setDt = v => { const keep = st.dt && st.dt.kind === st.dk ? st.dt : {}; st.dt = { kind: st.dk, ...keep, ...v }; return true; };
    if (g("data-dtog")) { st.dOpen = !st.dOpen; return true; }
    let x;
    if ((x = g("data-dk"))) { st.dk = x.dataset.dk; return true; }
    if (g("data-dclr")) { st.dt = null; st.when = ""; return true; }
    if ((x = g("data-dq"))) return setDt({ date: x.dataset.dq });
    if ((x = g("data-tq"))) return setDt({ time: x.dataset.tq });
    if ((x = g("data-dday"))) return setDt({ day: x.dataset.dday });
    if ((x = g("data-yq"))) return setDt({ year: +x.dataset.yq });
    return false;
  }
  function dateChange(e, st) {
    const x = e.target, keep = st.dt && st.dt.kind === st.dk ? st.dt : {}, set = v => { st.dt = { kind: st.dk, ...keep, ...v }; return true; };
    if (x.matches("[data-dd]")) return set({ date: x.value }); if (x.matches("[data-dtm]")) return set({ time: x.value }); if (x.matches("[data-dy]") && +x.value > 0) return set({ year: Math.round(+x.value) });
    return false;
  }
  function mount(el, o) {
    addCss();
    // the time words for this time: always there (small), so the sentence can be finished
    const timeChips = t => timeChipsHtml(st, t, "data-tw", "data-tk");
    let full = false; try { full = localStorage.getItem("tenseFull") === "1"; } catch (x) {}
    const F = forms(o.word), st = { full, k: o.tense || "present", p: o.person || ((o.cast || []).find(c => c && c.name) ? "c:" + (o.cast || []).find(c => c && c.name).name : "she"), d: depth(), when: o.when || "", dt: o.dt || null, dOpen: false, sh: o.shape && o.shape.k ? { ...o.shape } : { k: "verb" }, fam: null, dk: (o.dt && o.dt.kind) || "date" };
    const cast = (o.cast || []).filter(c => c && c.name);
    st.ob = o.ob || ""; st.wui = {}; st.neg = !!o.neg; st.q = !!o.q; st.qw = o.qw || ""; st.md = o.modal || ""; st.gc = ""; st.imp = !!o.imp; st.tag = !!o.tag; st.sty = o.sty || ""; st.invA = o.invA || "rarely"; st.pas = o.pas ? { on: true, ...o.pas } : { on: false, obj: "", many: false, by: true };
    // who the tag is about: "she" for Rover the girl, "they" for many, nothing when we can't know
    const tagPrOf = p => { if (PRON.some(r => r.k === p)) return p; const n = String(p); if (/^c:/.test(n)) { const c = cast.find(x => "c:" + x.name === n); return c ? prOf(c) : ""; }
      if (/^n2:/.test(n)) return "they"; if (/(son|father|brother|grandfather|uncle)$/i.test(n)) return "he"; if (/(daughter|mother|sister|grandmother|aunt)$/i.test(n)) return "she"; return ""; };
    const POf = shp => ({ ob: shp ? "" : st.ob, tense: st.k, person: st.p, when: st.when, partners: ppFull(), shape: shp, neg: st.neg, q: st.q && !st.imp, qw: st.q ? st.qw || "" : "", modal: shp || st.imp ? "" : st.md, imp: st.imp,
      tag: st.tag && !st.q && !st.imp && st.md !== "sure" && st.md !== "might", tagPr: tagPrOf(st.p), pas: st.pas.on && st.pas.obj.trim() && !shp && !st.imp ? { obj: st.pas.obj.trim(), many: st.pas.many, by: st.pas.by } : null,
      sty: !shp && !st.imp && !st.q ? st.sty : "", invA: st.invA });
    // saved partners may carry their finishing words ("insist on going home" → "insist on" + "going home")
    st.ppo = {}; st.pp = (o.partners || []).map(x => { const hit = (o.pairs || []).find(i => i.kind === "preposition" && x.toLowerCase().startsWith(i.phrase.toLowerCase() + " ")); if (!hit) return x; st.ppo[hit.phrase] = x.slice(hit.phrase.length + 1); return hit.phrase; });
    // all the chosen partners that hold the doing word become one: insist + firmly + on going home → "insist firmly on going home"
    const ppFull = () => { const K = { adverb: 0, preposition: 1, noun: 2 }, kindOf = x => ((o.pairs || []).find(i => i.phrase.toLowerCase() === x.toLowerCase()) || {}).kind;
      return [...st.pp].sort((a, b) => (K[kindOf(a)] ?? 3) - (K[kindOf(b)] ?? 3)).map(x => st.ppo[x] ? `${x} ${st.ppo[x]}` : x); };
    st.wt = cast.length ? "char" : "pron"; st.wc = cast[0] ? cast[0].name : ""; st.ws = "self"; st.own = "name"; st.whoOpen = false; st.open = ""; const p0 = st.p, k0 = st.k;
    function whoPanel() {
      if (st.sh.k === "thing") return whoseBar();
      const cur = subjOf(st.p), c = cast.find(x => x.name === st.wc), pr = c ? PRON.find(x => x.k === prOf(c)) : null;
      const tabs = [["char", "🎭 My characters"], ["pron", "🙋 Pronouns"], ["other", "✏️ Someone else"]];
      let body = "";
      if (st.wt === "pron") body = `<div class="tm-pron">${PRON.map(x => `<button type="button" class="tm-pc${st.p === x.k ? " on" : ""}" data-tp="${x.k}"><b>${x.k === "i" ? "I" : x.sub}</b>${o.tr ? `<span class="ar" dir="rtl">${x.ar}</span>` : ""}</button>`).join("")}</div>
        ${st.full ? `<details class="tm-ptab"><summary>📋 The pronoun table</summary><table><thead><tr><th>Subject<br><small>who does it</small></th><th>Object<br><small>who gets it</small></th><th>Possessive adj.<br><small>before a thing</small></th><th>Possessive pronoun<br><small>on its own</small></th><th>Reflexive<br><small>-self</small></th></tr></thead>
          <tbody>${PRON.map(x => `<tr><td><b>${x.k === "i" ? "I" : x.sub}</b>${o.tr ? ` <small dir="rtl" style="display:block">${x.ar}</small>` : ""}</td><td>${x.obj}</td><td>${x.adj}</td><td>${x.pos}</td><td>${x.ref}</td></tr>`).join("")}</tbody></table>
          <p class="tm-tip"><b>He</b> made lunch. Mum gave <b>him</b> a hug. He ate <b>his</b> lunch. The lunch was <b>his</b>. He made it <b>himself</b>.</p></details>` : ""}`;
      else if (st.wt === "char" && !cast.length) body = `<p class="tm-tip">Your story has no characters yet.</p>${o.addChar ? `<button type="button" class="tm-ch" data-cadd="1" style="justify-self:start">🎭 Choose a character</button>` : ""}`;
      else if (st.wt === "char") body = `<div class="tm-chars">${cast.map(x => `<button type="button" class="tm-ch${x.name === st.wc ? " on" : ""}" data-wc="${esc(x.name)}">${esc(x.emoji || "🙂")} ${esc(x.name)}</button>`).join("")}${o.addChar ? `<button type="button" class="tm-ch" data-cadd="1" style="border-style:dashed">＋ Choose a character</button>` : ""}</div>
        ${c ? `<div class="tm-sub"><button type="button" data-ws="self" aria-pressed="${st.ws === "self"}">🧍 ${esc(c.name)} ${pr.k === "i" ? "" : "/ " + pr.sub}</button><button type="button" data-ws="rel" aria-pressed="${st.ws === "rel"}">👪 ${esc(owner(c.name))} family &amp; friends</button></div>
        ${st.ws === "self" ? `<div class="tm-opts"><button type="button" class="tm-o${st.p === "c:" + c.name ? " on" : ""}" data-tp="c:${esc(c.name)}">${esc(c.emoji || "🙂")} <b>${esc(c.name)}</b><small>use the name</small></button>
            <button type="button" class="tm-o${st.p === pr.k ? " on" : ""}" data-tp="${pr.k}"><b>${pr.sub.charAt(0).toUpperCase() + pr.sub.slice(1)}</b><small>when we already know who (${esc(c.name)} → ${pr.sub})</small></button></div>
            <p class="tm-tip">${esc(c.name)} → <b>${pr.sub}</b> · ${pr.obj} · ${pr.adj} · ${pr.pos} · ${pr.ref}. You can change it in 🎭 Characters.</p>`
          : `<div class="tm-sub2"><button type="button" data-own="name" aria-pressed="${st.own === "name"}">${esc(owner(c.name))} …</button><button type="button" data-own="pr" aria-pressed="${st.own === "pr"}">${pr.adj} …</button></div>
            <div class="tm-rels">${RELS.map(([r, ar, n]) => { const who = (st.own === "name" ? owner(c.name) : pr.adj) + " " + r, key = (n === 2 ? "n2:" : "n1:") + who;
              return `<button type="button" class="tm-o${st.p === key ? " on" : ""}" data-tp="${esc(key)}"><b>${esc(who)}</b>${o.tr ? `<small dir="rtl">${ar}</small>` : n === 2 ? `<small>many</small>` : ""}</button>`; }).join("")}</div>`}` : ""}`;
      else body = `<div class="tm-otherf"><input type="text" maxlength="40" data-oth placeholder="e.g. the old man, a little bird, the children" value="${esc(/^n[12]:/.test(st.p) && !cast.some(x => st.p.includes(x.name)) ? subjOf(st.p) : "")}">
          <span class="tm-sub2"><button type="button" data-on="1" aria-pressed="${st.on !== 2}">👤 one</button><button type="button" data-on="2" aria-pressed="${st.on === 2}">👥 many</button></span><button type="button" class="tm-o" data-othok="1"><b>✓ Use</b></button></div>
        <p class="tm-tip">One → "${esc("the old man")} <b>was</b> …" · Many → "the children <b>were</b> …"</p>`;
      return `${st.whoOpen ? `<div class="tm-whop"><div class="tm-tabs">${tabs.map(([k, l]) => `<button type="button" data-wt="${k}" aria-selected="${st.wt === k}">${l}</button>`).join("")}</div>${body}</div>` : ""}`;
    }
    const isBe = () => st.sh.k === "describing" || st.sh.k === "person";
    const shown = () => TENSES.filter(t => t.lv <= st.d && (!isBe() || BE_TENSES.includes(t.k)));
    const SHI = { verb: ["🏃", "doing"], thing: ["📦", "a thing"], person: ["🧑", "a person"], describing: ["🎨", "describing"] };
    // 🔀 the same idea in other shapes (only when the dictionary knows them)
    function shapeBar() {
      const f = st.fam; if (!f || !(f.thing.length + f.person.length + f.describing.length)) return "";
      const opts = [["verb", F.base], ...["thing", "person", "describing"].flatMap(k => f[k].map(x => [k, x.w]))];
      return `<div class="tm-shape"><span class="lab">🔀 Shape</span>${opts.map(([k, w]) => { const on = st.sh.k === k && (k === "verb" || st.sh.w === w);
        return `<button type="button" class="tm-sh${on ? " on" : ""}" data-sh="${k}" data-shw="${esc(w)}" aria-pressed="${on}" title="${SHI[k][1]}">${SHI[k][0]} ${esc(w)}<small>${SHI[k][1]}</small></button>`; }).join("")}</div>`;
    }
    // whose thing? "your achievement", "Rover's achievement", "the achievement"
    function whoseBar() {
      const sh = st.sh, cur = thingPhrase(sh), opts = [...cast.map(c => [c.name + "'s", `${c.emoji || "🙂"} ${c.name}'s`]), ...PRON.map(x => [x.adj, x.adj]), ["the", "the"], ["a", sh.many ? "(none)" : "a / an"]];
      return `<div class="tm-whobar"><span class="lab">Whose?</span><button type="button" class="tm-cur" data-whotog="1" aria-expanded="${st.whoOpen}">${esc(cur)} <span>${st.whoOpen ? "▴" : "✎ change"}</span></button></div>
        ${st.whoOpen ? `<div class="tm-whop"><div class="tm-chars">${opts.map(([v, l]) => `<button type="button" class="tm-ch${sh.own === v ? " on" : ""}" data-own2="${esc(v)}">${esc(l)}</button>`).join("")}</div>
          ${sh.c ? `<div class="tm-sub2"><button type="button" data-many="0" aria-pressed="${!sh.many}">👤 one ${esc(sh.w)}</button><button type="button" data-many="1" aria-pressed="${!!sh.many}">👥 many ${esc(PL(sh.w))}</button></div>` : ""}</div>` : ""}`;
    }
    function draw(anim) {
      st.whoOpen = st.open === "who";
      const top = shapeBar();
      if (st.sh.k === "thing") {
        const full = thingPhrase(st.sh);
        el.innerHTML = `<div class="tm" role="group" aria-label="Word shape for ${esc(F.word)}">${top}${whoseBar()}
          <div class="tm-say"${anim ? "" : ' style="animation:none"'}><span class="s"><b>${esc(full)}</b> …</span><span class="wh">📦 A thing word doesn't change with time. The rest of your sentence says when.</span></div>
          <div class="tm-spk" aria-live="polite" style="text-align:center"></div><div class="tm-nav">${window.Speak && Speak.ok ? `<button type="button" data-tm-say="1" title="Say the sentence; I listen">🎤 Say it</button>` : ""}${o.onPick ? `<button type="button" class="use" data-tm-use="1">Use "${esc(full)}"</button>` : `<button type="button" data-tm-hear="1">🔊 Hear</button>`}</div></div>`;
        return;
      }
      const L = shown(); if (!L.some(t => t.k === st.k)) st.k = L.find(t => t.k === "past") ? "past" : L[0].k;
      const t = T(st.k), j = L.indexOf(t), pos = n => L.length === 1 ? 50 : 6 + n * 88 / (L.length - 1);
      const nowAt = (() => { const a = L.findIndex(x => x.z === "now"), b = L.length - 1 - [...L].reverse().findIndex(x => x.z === "now"); return a < 0 ? 50 : (pos(a) + pos(b)) / 2; })();
      st.dw = dtWhen(st.dt, t);
      if (st.dt) st.when = st.dw && !st.dw.block ? st.dw.text : "";
      else if (st.when && !t.sig.includes(st.when)) st.when = "";
      const shp = isBe() ? st.sh : null, vpOf = x => shp ? shapeVp(shp, x, st.p) : x.f(F, st.p);
      const PO = POf(shp);
      const X = Tense_vp(F, t, st.p, PO), vpS = st.neg ? [NEG[X.aux] || X.aux + " not", X.rest].filter(Boolean).join(" ") : X.vp;
      const subj = subjOf(st.p), vp = PO.imp || PO.pas ? "" : PO.q ? X.aux : (st.neg || st.md ? vpS : vpOf(t)), full = phrase(o.word, PO);
      const needWhen = t.need === "yes" && !st.when && !PO.q && !PO.imp, shown2 = vp ? esc(full).replace(esc(vp), `<b>${esc(vp)}</b>`) : esc(full);
      const GC = chipsOf(F, t, st.p, PO), gOpen = GC.find(c => c.k === st.gc);
      const canTag = !PO.q && !PO.imp && !!PO.tagPr && st.md !== "sure" && st.md !== "might", canP = !shp && !st.imp && canPas(o.word);
      const P = {}, pick = (key, label, cur, opts) => { P[key] = opts; return ""; };
      const grp = (title, html) => `<div class="tm-sayit wb-grp"><span class="lab">${title}</span>${html}</div>`;
      const whenRow = st.imp ? "" : pick("when", "When?", `${t.ico} ${esc(t.name)}${st.when ? ` · ${esc(st.when)}` : ""}`, lineHtml(L, st.k, "data-tk", x => `${x.name}: ${vpOf(x)}`) + timeChips(t));
      const cur3 = st.imp ? "i" : st.q ? "q" : "s";
      const sayRow = P.say = `<div class="tm-sayit wb-row"><span class="wb-tabs" role="tablist">${[["s", "✔️ telling"], ["q", "❓ asking"], ["i", "👉 telling to"]].map(([k, l]) => `<button type="button" role="tab" data-sm="${k}" aria-selected="${cur3 === k}" aria-pressed="${cur3 === k}">${l}</button>`).join("")}</span>
        <label class="wb-not"><input type="checkbox" data-negc ${st.neg ? "checked" : ""}> 🚫 not</label></div>`;
      const m0 = MODALS.find(m => m.k === st.md), styOk = !shp && !st.imp && !st.q;
      const moreCur = [m0 && !shp && !st.imp ? `${m0.ico} ${esc(m0.name)}` : "", st.tag && canTag ? "🏷️ …, isn't it?" : "", st.pas.on && canP ? "🔄 the thing first" : "", st.sty && styOk ? (st.sty === "inv" ? "✨ Rarely does…" : "✨ It was … who") : ""].filter(Boolean).join(" · ") || "＋ add";
      const moreRow = st.imp && !canP ? "" : pick("more", "More", moreCur,
        (shp || st.imp ? "" : cards(card('data-md=""', !st.md, "✏️", "plain", "just say it", dot(phrase(o.word, { ...PO, modal: "", tag: false }))) + MODALS.map(m => card(`data-md="${m.k}"`, st.md === m.k, m.ico, m.name, m.what, dot(phrase(o.word, { ...PO, modal: m.k, tag: false, sty: "" })))).join(""), "Can / must / should"))
        + (canTag || canP ? grp("Check / turn", `${canTag ? `<button type="button" data-tag="1" aria-pressed="${st.tag}" title="Add a short question at the end">🏷️ …, isn't it?</button>` : ""}${canP ? `<button type="button" data-pas="1" aria-pressed="${st.pas.on}" title="Start with the thing it happens to">🔄 the thing first</button>` : ""}`) : "")
        + (styOk ? grp("✨ Style", `<button type="button" data-sty="" aria-pressed="${!st.sty}">plain</button><button type="button" data-sty="inv" aria-pressed="${st.sty === "inv"}">Rarely does…</button><button type="button" data-sty="cleft" aria-pressed="${st.sty === "cleft"}">It was … who</button>
          ${st.sty === "inv" ? ["never", "rarely", "seldom", "hardly ever", "little"].map(a => `<button type="button" class="md" data-inva="${a}" aria-pressed="${st.invA === a}">${a}</button>`).join("") : ""}`) : ""));
      if (st.open === "when" && st.imp) st.open = "";
      if (!o.__pre) { o.__pre = 1; const b1 = F.base; o.pairs = (o.pairs || []).concat(["almost", "also", "still", "really", "even", "finally", "suddenly", "nearly", "just", "never", "always"].filter(a => !(o.pairs || []).some(x => String(x.phrase).toLowerCase() === a + " " + b1)).map(a => ({ kind: "before", phrase: `${a} ${b1}`, tags: [], pre: 1 }))); }
      const PG = pairsFor(o.pairs, o.word, [["before", "⏩ Before the doing word"], ["adverb", "How? (adverbs)"], ["noun", "What? (nouns)"], ["preposition", "Little words"]]);
      if (PG.length) P.pairs = pairPanel(PG, st.pp, "data-tpp", st.ppo, { open: st.prow, word: o.word, title: `Add to “${o.word}”` });
      if (!shp && !st.pas.on) P.whom = kit.who(st.wui, cast, st.ob, v => `data-ob="${esc(v)}"`, "whom",
        `<div class="tm-opts"><button type="button" class="tm-o${!st.ob ? " on" : ""}" data-ob=""><b>✕ nobody</b><small>no one gets it</small></button>${st.imp ? "" : `<button type="button" class="tm-o${st.ob === "n1:what" ? " on" : ""}" data-ob="n1:what"><b>❓ what?</b><small>What did I do?</small></button><button type="button" class="tm-o${st.ob === "n1:who" ? " on" : ""}" data-ob="n1:who"><b>❓ who?</b><small>Who did you see?</small></button>`}</div>
        <div class="tm-otherf"><input type="text" maxlength="40" data-obx placeholder="✏️ someone else: the old man, everyone" value="${esc(/^n[12]:/.test(st.ob) && !ASKOB.test(st.ob) ? objOf(st.ob) : "")}"><button type="button" class="tm-o" data-obok="1"><b>✓ Use</b></button></div>
        <p class="tm-tip">👤 Whom? The one who gets it: Madness found <b>Laziness</b> · Madness leads <b>him</b>.</p>`);
      const sayVal = (st.imp ? "telling to" : st.q ? "asking" : "telling") + (st.neg ? " · not" : "");
      const items = [{ k: "who", ico: "who", name: "Who", val: subj.charAt(0).toUpperCase() + subj.slice(1), on: st.p !== p0 }]
        .concat(st.imp ? [] : [{ k: "when", ico: "when", name: "When", val: st.when || t.name.replace(/ simple$/, ""), on: st.k !== "present" || !!st.when }])

        .concat(P.whom !== undefined ? [{ k: "whom", ico: "whom", name: "Whom", val: st.ob ? objOf(st.ob) : "nobody", on: !!st.ob }] : [])
        .concat(PG.length ? [{ k: "pairs", ico: "kind", name: "Add a word", val: st.pp.filter(x => PG.some(g => g.items.some(i => i.phrase.toLowerCase() === x.toLowerCase()))).join(" · ") || "add a word", on: st.pp.some(x => PG.some(g => g.items.some(i => i.phrase.toLowerCase() === x.toLowerCase()))) }] : [])
        .concat(P.more !== undefined ? [{ k: "more", ico: "more", name: "More", val: moreCur === "＋ add" ? "more" : moreCur.replace(/^\S+ /, ""), on: moreCur !== "＋ add" }] : []);
      const panel = st.open === "who" ? whoPanel().replace(/<\/div>\s*$/, acBox() + "</div>") : P[st.open] ? `<div class="wb-opts">${P[st.open]}${acBox()}</div>` : "";
      if (st.open === "say") st.open = "";
      const sayit = `${kit.qn(st, true)}${icoRow(items, st.open)}${panel}
        ${canP && st.pas.on ? `<div class="tm-sayit tm-pas"><span class="lab">What?</span><input type="text" maxlength="40" data-pobj value="${esc(st.pas.obj)}" placeholder="e.g. the cake, my homework" aria-label="What did it happen to?" style="border:1.5px solid #c7d2fe;border-radius:999px;padding:3px 10px;font:inherit;min-width:12em">
          <button type="button" data-pmany="0" aria-pressed="${!st.pas.many}">👤 one</button><button type="button" data-pmany="1" aria-pressed="${st.pas.many}">👥 many</button><button type="button" data-pby="1" aria-pressed="${st.pas.by}">by ${esc(subjOf(st.p).toLowerCase() === "i" ? "me" : (PRON.find(r => r.sub === subjOf(st.p).toLowerCase()) || {}).obj || subjOf(st.p))}</button></div>` : ""}
        ${GC.length ? `<div class="tm-gcs">${GC.map(c => `<button type="button" class="tm-gc" data-gc="${c.k}" aria-expanded="${st.gc === c.k}">🧩 ${esc(c.name)}</button>`).join("")}</div>${gOpen ? `<div class="tm-gr">${esc(gOpen.rule)}<span class="ar" dir="rtl" lang="ar">${esc(gOpen.ar)}</span></div>` : ""}` : ""}`;
      el.innerHTML = `<div class="tm wb" role="group" aria-label="Verb time line for ${esc(F.word)}">${top}
        <div class="tm-say"${anim ? "" : ' style="animation:none"'}>${st.full ? `<span class="n">${esc(t.name)} · ${t.z === "now" ? "now" : t.z}</span>` : ""}<span class="s">${PG.length && !shp && !st.imp ? pairSlots(shown2, PG, st.pp, o.word, (h, sl) => h + " " + sl, "", st.ppo) : shown2}${/[?!]$/.test(full) ? "" : "."}</span>${shp ? `<span class="wh">${SHI[shp.k][0]} "${esc(shp.w)}" is not a doing word, so "${esc(beOf(t, st.p))}" carries the time.</span>` : ""}${st.full && !shp && o.partners && o.partners.length ? `<span class="wh">✨ With your partner words: ${esc(o.partners.join(", "))}</span>` : ""}${st.full && !shp ? `<span class="wh">${esc(t.when)}</span>${examples(t, F, st, subj)}` : ""}${st.full && !shp && STATIVE.has(F.base.split(" ")[0]) && /ing\b/.test(vp) && !/going to/.test(vp) ? `<span class="wh" style="color:#b45309;font-weight:700">⚠️ "${esc(F.base)}" is a thinking or feeling word. We usually don't use it with "-ing": say "${esc(TENSES.find(x => x.k === (t.z === "past" ? "past" : t.z === "future" ? "future" : "present")).f(F, st.p))}" instead.</span>` : ""}</div>
        ${st.full && !shp ? `<div class="tm-top" style="justify-content:center"><div class="tm-forms">${[["Base", F.base], ["He/she", F.s], ["Past", F.past], ["Past participle", F.pp], ["-ing", F.ing]].map(([l, x], n) => `<span class="${F.irregular && (n === 2 || n === 3) ? "irr" : ""}"><small>${l}</small>${esc(x)}</span>`).join("")}</div></div>` : ""}
        ${st.full && F.irregular && !shp ? `<small style="color:#b45309;font-weight:800;text-align:center">⚡ Irregular verb: its past is not "-ed"</small>` : ""}
        ${sayit}
        <div class="tm-spk" aria-live="polite" style="text-align:center"></div>${icoNav([window.Speak && Speak.ok ? { ico: "mic", attr: 'data-tm-say="1"', title: "Say it: I listen" } : null, st.imp ? null : { ico: "left", attr: 'data-tm-step="-1"', title: "Earlier", dis: j === 0 }, "USE", st.imp ? null : { ico: "right", attr: 'data-tm-step="1"', title: "Later", dis: j === L.length - 1 }, { ico: "hear", attr: 'data-tm-hear="1"', title: "Hear it" }],
          o.onPick ? (needWhen ? `<button type="button" class="use" data-openwhen="1" title="This time needs a time word">⏰ Choose a time word first</button>` : `<button type="button" class="use" data-tm-use="1" title="Use this sentence">Use "${esc(full)}"</button>`) : "")}
        ${st.full ? `<div class="tm-seg" role="group" aria-label="How many times" style="justify-self:center">${[[1, "⭐ 3 times"], [2, "⭐⭐ 7 times"], [3, "⭐⭐⭐ all 12"]].map(([d, l]) => `<button type="button" data-td="${d}" aria-pressed="${d === st.d}">${l}</button>`).join("")}</div>` : ""}<button type="button" class="tm-more" data-full="1" aria-expanded="${st.full}">${st.full ? "✕ Less" : "ℹ️ Full details"}</button></div>`;
    }
    el.onclick = e => { const k = e.target.closest("[data-tk]"); if (k) { st.k = k.dataset.tk; draw(true); return; }
      const sm = e.target.closest("[data-sm]"); if (sm) { const v = sm.dataset.sm;
        st.imp = v === "i"; st.q = v === "q"; st.open = st.open === "when" && st.imp ? "" : st.open; st.gc = ""; draw(true); return; }
      if (e.target.closest("[data-openwhen]")) { st.open = "when"; draw(false); return; }
      const prw = e.target.closest("[data-prow]"); if (prw) { st.prow = st.prow === prw.dataset.prow ? "" : prw.dataset.prow; draw(false); setTimeout(() => { const s2 = el.querySelector("[data-psearch]"); if (s2) s2.focus(); }); return; }
      const pown = e.target.closest("[data-pown]"); if (pown) { addOwnPair(pown.dataset.pown, pown.dataset.pk); return; }
      const tpp = e.target.closest("[data-tpp]"); if (tpp) { st.prow = ""; st.pp = pairToggle(st.pp, tpp.dataset.tpp, tpp.dataset.pk, pairsFor(o.pairs, o.word, [[tpp.dataset.pk, ""]])); if (autoClose()) st.open = ""; draw(true); return; }
      if (kit.click(e, k => k === "whom" ? st.wui : null)) { draw(false); return; }
      const ob = e.target.closest("[data-ob]"); if (ob) { st.ob = st.ob === ob.dataset.ob ? "" : ob.dataset.ob; if (autoClose()) st.open = ""; draw(true); return; }
      if (e.target.closest("[data-obok]")) { const v = (el.querySelector("[data-obx]") || {}).value; if (v && v.trim()) { st.ob = "n1:" + v.trim().replace(/\s+/g, " "); if (autoClose()) st.open = ""; draw(true); } return; }
      const op = e.target.closest("[data-open]"); if (op) { st.open = st.open === op.dataset.open ? "" : op.dataset.open; draw(false); return; }
      const sy = e.target.closest("[data-sty]"); if (sy) { st.sty = sy.dataset.sty; st.gc = st.sty === "inv" ? "inversion" : st.sty === "cleft" ? "cleft" : ""; draw(true); return; }
      const ia = e.target.closest("[data-inva]"); if (ia) { st.invA = ia.dataset.inva; draw(true); return; }
      if (e.target.closest("[data-tag]")) { st.tag = !st.tag; st.gc = st.tag ? "tag" : ""; draw(true); return; }
      if (e.target.closest("[data-pas]")) { st.pas.on = !st.pas.on; if (st.pas.on && !st.pas.obj) st.pas.obj = "it"; st.gc = st.pas.on ? "passive" : ""; draw(true); return; }
      const pm = e.target.closest("[data-pmany]"); if (pm) { st.pas.many = pm.dataset.pmany === "1"; draw(false); return; }
      if (e.target.closest("[data-pby]")) { st.pas.by = !st.pas.by; draw(false); return; }
      const md = e.target.closest("[data-md]"); if (md) { st.md = st.md === md.dataset.md ? "" : md.dataset.md; if (autoClose()) st.open = ""; st.gc = st.md ? "modal-" + st.md : ""; draw(true); return; }
      const gc = e.target.closest("[data-gc]"); if (gc) { st.gc = st.gc === gc.dataset.gc ? "" : gc.dataset.gc; draw(false); return; }
      const sh = e.target.closest("[data-sh]"); if (sh) { const k = sh.dataset.sh, w = sh.dataset.shw, x = k === "verb" ? null : st.fam[k].find(y => y.w === w);
        st.sh = k === "verb" ? { k: "verb" } : { k, w, c: x ? x.c : true, own: st.sh.own || ownOf(st.p), many: false }; if (autoClose()) { st.whoOpen = false; st.open = ""; } draw(true); return; }
      const o2 = e.target.closest("[data-own2]"); if (o2) { st.sh.own = o2.dataset.own2; if (autoClose()) { st.whoOpen = false; st.open = ""; } draw(false); return; }
      const mn = e.target.closest("[data-many]"); if (mn) { st.sh.many = mn.dataset.many === "1"; draw(false); return; }
      const p = e.target.closest("[data-tp]"); if (p) { st.p = p.dataset.tp; if (autoClose()) { st.whoOpen = false; st.open = ""; } draw(false); return; }
      if (e.target.closest("[data-full]")) { st.full = !st.full; try { localStorage.setItem("tenseFull", st.full ? "1" : "0"); } catch (x) {} draw(false); return; }
      if (e.target.closest("[data-whotog]")) { st.open = st.open === "who" ? "" : "who"; draw(false); return; }
      const wt = e.target.closest("[data-wt]"); if (wt) { st.wt = wt.dataset.wt; draw(false); return; }
      if (e.target.closest("[data-cadd]") && o.addChar) { Promise.resolve(o.addChar()).then(c => { if (!c) return; if (!cast.some(x => x.name.toLowerCase() === c.name.toLowerCase())) cast.push(c);
        st.wt = "char"; st.wc = c.name; st.ws = "self"; st.p = "c:" + c.name; if (autoClose()) { st.whoOpen = false; st.open = ""; } if (el.isConnected) draw(false); }); return; }
      const wc = e.target.closest("[data-wc]"); if (wc) { st.wc = wc.dataset.wc; draw(false); return; }
      const ws = e.target.closest("[data-ws]"); if (ws) { st.ws = ws.dataset.ws; draw(false); return; }
      const ow = e.target.closest("[data-own]"); if (ow) { st.own = ow.dataset.own; draw(false); return; }
      const on = e.target.closest("[data-on]"); if (on) { st.on = +on.dataset.on; const v = el.querySelector("[data-oth]").value; draw(false); el.querySelector("[data-oth]").value = v; return; }
      if (e.target.closest("[data-othok]")) { const v = el.querySelector("[data-oth]").value.trim().replace(/\s+/g, " "); if (v) { st.p = (st.on === 2 ? "n2:" : "n1:") + v; if (autoClose()) { st.whoOpen = false; st.open = ""; } draw(false); } return; }
      const d = e.target.closest("[data-td]"); if (d) { st.d = +d.dataset.td; try { localStorage.setItem("tenseDepth", st.d); } catch (x) {} draw(false); return; }
      const s = e.target.closest("[data-tm-step]"); if (s) { const L = shown(), j = L.findIndex(t => t.k === st.k) + +s.dataset.tmStep; if (L[j]) { st.k = L[j].k; draw(true); } return; }
      if (e.target.closest("[data-tm-say]") && window.Speak) { const shp = st.sh.k === "verb" ? null : st.sh; Speak.check(st.sh.k === "thing" ? thingPhrase(st.sh) : phrase(o.word, POf(shp)), el.querySelector(".tm-spk")); return; }
      if (e.target.closest("[data-tm-hear]")) { try { const u = new SpeechSynthesisUtterance(st.sh.k === "thing" ? thingPhrase(st.sh) : phrase(o.word, POf(st.sh.k === "verb" ? null : st.sh))); u.lang = "en-US"; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (x) {} return; }
      const tw = e.target.closest("[data-tw]"); if (tw) { const same = !st.dt && st.when === tw.dataset.tw; st.dt = null; st.dOpen = false; st.when = same ? "" : tw.dataset.tw; draw(false); return; }
      if (dateClick(e, st)) { draw(false); return; }
      if (e.target.closest("[data-tm-use]") && o.onPick) { const thing = st.sh.k === "thing", shp = st.sh.k === "verb" ? null : { ...st.sh };
          const PO = POf(shp), ph = thing ? thingPhrase(st.sh) : phrase(o.word, PO);
          o.onPick({ ob: thing ? "" : PO.ob || "", partners: ppFull(), tense: thing ? null : st.k, person: st.p, who: subjOf(st.p), when: thing ? "" : st.when, dt: thing ? null : st.dt,
          form: thing ? (st.sh.many ? PL(st.sh.w) : st.sh.w) : PO.imp || PO.pas ? ph : (() => { const X = Tense_vp(F, T(st.k), st.p, PO); return st.neg ? [NEG[X.aux] || X.aux + " not", X.rest].filter(Boolean).join(" ") : X.vp; })(),
          phrase: ph, shape: shp, neg: thing ? false : st.neg, q: thing ? false : PO.q, qw: thing ? "" : PO.qw || "", modal: thing ? "" : PO.modal, imp: thing ? false : PO.imp, tag: thing ? false : PO.tag, tagPr: PO.tagPr, pas: thing ? null : PO.pas, sty: thing ? "" : PO.sty, invA: PO.invA,
          grammar: thing ? [] : chipsOf(F, T(st.k), st.p, PO).map(c => c.k) }); } };
    el.oninput = e => { if (e.target.matches && e.target.matches("[data-pobj]")) { st.pas.obj = e.target.value; clearTimeout(st.pt); st.pt = setTimeout(() => { const pos = e.target.selectionStart; draw(false); const i2 = el.querySelector("[data-pobj]"); if (i2) { i2.focus(); try { i2.setSelectionRange(pos, pos); } catch (x) {} } }, 500); } };
    const addOwnPair = (w, kind) => { w = String(w || "").trim().toLowerCase(); if (!w) return; const ph = ownPhrase(kind, w, o.word);
      o.pairs = (o.pairs || []).concat([{ kind: kind.split(":")[0], phrase: ph, tags: [], own: 1 }]); st.pp = pairToggle(st.pp.filter(x => x !== ph), ph, kind, pairsFor(o.pairs, o.word, [[kind, ""]])); st.prow = ""; if (autoClose()) st.open = ""; draw(true); };
    el.addEventListener("input", e => { if (!e.target.matches("[data-psearch]")) return; const q = e.target.value.trim().toLowerCase();
      e.target.closest(".pr-dd").querySelectorAll("[data-pl]").forEach(b2 => { b2.hidden = !!q && !b2.dataset.pl.includes(q); }); });
    el.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.matches("[data-psearch]")) { e.preventDefault(); const vis = [...e.target.closest(".pr-dd").querySelectorAll(".pr-opts [data-pl]")].filter(b2 => !b2.hidden);
      if (vis.length === 1) vis[0].click(); else addOwnPair(e.target.value, e.target.dataset.psearch); } });
    el.onchange = e => { if (e.target.matches("[data-pobj]")) { const v = e.target.value.trim(); if (v) st.ppo[e.target.dataset.pobj] = v; else delete st.ppo[e.target.dataset.pobj]; setTimeout(() => draw(true)); return; } if (e.target.matches("[data-negc]")) { st.neg = e.target.checked; st.gc = ""; draw(true); return; } if (kit.qnChange(e, st)) { if (st.imp && st.open === "when") st.open = ""; draw(true); return; } if (dateChange(e, st)) setTimeout(() => draw(false)); };
    el.onkeydown = e => { if (e.target.matches && e.target.matches("input")) return; if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return; const L = shown(), j = L.findIndex(t => t.k === st.k) + (e.key === "ArrowLeft" ? -1 : 1); if (L[j]) { e.preventDefault(); st.k = L[j].k; draw(true); el.querySelector(".tm-stop.on")?.focus(); } };
    draw(false);
    if (window.App && App.client) family(o.word).then(f => { st.fam = f; if (st.sh.k !== "verb" && !f[st.sh.k].some(x => x.w === st.sh.w)) st.sh = { k: "verb" }; if (el.isConnected) draw(false); });
  }
  const isVerb = v => !!v && ((v.tags || []).includes("Action") || (v.tags || []).includes("Phrasal verb"));
  // opts(): extra options, e.g. { tr: true } to show the translation (only when the page shows translations)
  function auto(get, opts) {
    const run = root => (root.querySelectorAll ? root : document).querySelectorAll("[data-tm]:not([data-tm-on])").forEach(el => { el.setAttribute("data-tm-on", "1"); const v = get(+el.dataset.tm); if (v) mount(el, { word: v, ...(opts ? opts() : {}) }); });
    run(document); new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => n.nodeType === 1 && run(n.parentNode || n)))).observe(document.body, { childList: true, subtree: true });
  }
  // ---- a clause with a fixed verb form, for joiners (if / when / unless): "it rains", "we would fly", "I had studied" ----
  // form: present | past | will | would | pastperf | wouldhave ; neg: true for "not" ; rest: words after the verb ("to school")
  function clause(o) {
    const p = o.person || "she", F = forms(o.word || "be"), base = F.base.split(" ")[0], tail = F.base.split(" ").slice(1).join(" "), isBe = base === "be";
    const T = x => [x, tail].filter(Boolean).join(" ");
    let v;
    if (isBe) {
      const pres = be(p), past = o.form === "past" && o.were ? "were" : was(p);
      v = { present: o.neg ? (pres === "am" ? "am not" : pres + "n't") : pres, past: o.neg ? past + "n't" : past, will: o.neg ? "won't be" : "will be", would: o.neg ? "wouldn't be" : "would be",
            pastperf: o.neg ? "hadn't been" : "had been", wouldhave: o.neg ? "wouldn't have been" : "would have been" }[o.form];
    } else {
      const s3 = one(p);
      v = { present: o.neg ? `${s3 ? "doesn't" : "don't"} ${T(base)}` : (s3 ? F.s : F.base), past: o.neg ? `didn't ${T(base)}` : F.past,
            will: `${o.neg ? "won't" : "will"} ${T(base)}`, would: `${o.neg ? "wouldn't" : "would"} ${T(base)}`,
            pastperf: `${o.neg ? "hadn't" : "had"} ${F.pp}`, wouldhave: `${o.neg ? "wouldn't" : "would"} have ${F.pp}` }[o.form];
    }
    const subj = subjOf(p), sj = PEOPLE.some(x => x[1] === subj) && subj !== "I" ? subj.toLowerCase() : subj;
    return [sj, v, (o.rest || "").trim()].filter(Boolean).join(" ");
  }
  // 🧰 the kit: the same few views in every box (doing words, naming words, describing words, joiners), so children learn them once
  //   kit.who   — 🎭 My characters (name or he / she) · 🙋 Pronouns     kit.opts — cards: big word + what it means
  //   ui = {wt, wc} remembers the open tab and character; mk(val) gives the attributes of a choice button; uiKey finds ui again in kit.click
  const kit = {
    who(ui, cast, cur, mk, uiKey, extra) {
      cast = (cast || []).filter(c => c && c.name); const wt = cast.length ? ui.wt || "char" : "pron";
      if (/^c:/.test(cur || "")) ui.wc = cur.slice(2); if (!ui.wc || !cast.some(c => c.name === ui.wc)) ui.wc = cast[0] ? cast[0].name : "";
      const K = ` data-kui="${esc(uiKey || "")}"`, c = cast.find(x => x.name === ui.wc), pr = c ? PRON.find(x => x.k === prOf(c)) || PRON[6] : null;
      const tabs = cast.length ? `<div class="tm-tabs">${[["char", "🎭 My characters"], ["pron", "🙋 Pronouns"]].map(([k, l]) => `<button type="button" data-kwt="${k}"${K} aria-selected="${wt === k}">${l}</button>`).join("")}</div>` : "";
      const om = uiKey === "whom", lab = x => om ? x.obj : x.k === "i" ? "I" : x.sub;
      const body = wt === "pron" ? `<div class="tm-pron">${PRON.map(x => `<button type="button" class="tm-pc${cur === x.k ? " on" : ""}" ${mk(x.k)}><b>${lab(x)}</b><span class="ar" dir="rtl">${x.ar}</span></button>`).join("")}</div>`
        : `<div class="tm-chars">${cast.map(x => `<button type="button" class="tm-ch${x.name === ui.wc ? " on" : ""}" data-kwc="${esc(x.name)}"${K}>${esc(x.emoji || "🙂")} ${esc(x.name)}</button>`).join("")}</div>
          ${c ? `<div class="tm-opts"><button type="button" class="tm-o${cur === "c:" + c.name ? " on" : ""}" ${mk("c:" + c.name)}><b>${esc(c.emoji || "🙂")} ${esc(c.name)}</b><small>use the name</small></button><button type="button" class="tm-o${cur === pr.k ? " on" : ""}" ${mk(pr.k)}><b>${om ? pr.obj : pr.k === "i" ? "I" : pr.sub.charAt(0).toUpperCase() + pr.sub.slice(1)}</b><small>when we already know who (${esc(c.name)} → ${om ? pr.obj : pr.sub})</small></button></div>
          <p class="tm-tip">${esc(c.name)} → <b>${pr.sub}</b> · ${pr.obj} · ${pr.adj} · ${pr.pos} · ${pr.ref}. You can change it in 🎭 Characters.</p>` : ""}`;
      return `<div class="tm-whop">${tabs}${body}${extra || ""}</div>`;
    },
    opts: (items, cur, mk) => `<div class="tm-opts">${items.map(([v, big, small]) => `<button type="button" class="tm-o${cur === v ? " on" : ""}" ${mk(v)}><b>${big}</b>${small ? `<small>${small}</small>` : ""}</button>`).join("")}</div>`,
    // ❓ question · 🚫 not · 👉 telling to: small tick boxes under the sentence, the same in every box
    qn: (st, canImp, onlyQ) => `<div class="wb-qn">${st.q && !onlyQ ? `<span class="wb-qw">${[["", "yes / no"], ["why", "why?"], ["where", "where?"], ["when", "when?"], ["how", "how?"]].map(([v, l]) => `<label class="wb-not"><input type="radio" name="qw${Math.random().toString(36).slice(2, 7)}" data-kqw="${v}" ${(st.qw || "") === v ? "checked" : ""}> ${l}</label>`).join("")}</span>` : ""}<label class="wb-not"><input type="checkbox" data-kq ${st.q ? "checked" : ""}${st.imp ? " disabled" : ""}> ❓ question</label>${onlyQ ? "" : `<label class="wb-not"><input type="checkbox" data-kn ${st.neg ? "checked" : ""}> 🚫 not</label>`}${canImp ? `<label class="wb-not"><input type="checkbox" data-ki ${st.imp ? "checked" : ""}> 👉 telling to</label>` : ""}</div>`,
    qnChange(e, st) { const t = e.target; if (!t.matches) return false;
      if (t.matches("[data-kqw]")) st.qw = t.dataset.kqw; else
      if (t.matches("[data-kq]")) { st.q = t.checked; if (st.q) st.imp = false; else st.qw = ""; } else if (t.matches("[data-kn]")) st.neg = t.checked; else if (t.matches("[data-ki]")) { st.imp = t.checked; if (st.imp) st.q = false; } else return false;
      st.gc = ""; return true; },
    // tabs and characters only change what is shown: true when handled
    click(e, getUi) { const t = e.target.closest("[data-kwt],[data-kwc]"); if (!t) return false; const ui = getUi(t.dataset.kui || ""); if (!ui) return false;
      if (t.dataset.kwt) ui.wt = t.dataset.kwt; else ui.wc = t.dataset.kwc; return true; }
  };
  window.Tense = { objOf, kit, ownPhrase, pairSlots, pairsFor, pairPanel, pairToggle, card, cards, autoClose, acBox, icoRow, icoNav, ICO, lineHtml, timeChipsHtml, dateClick, dateChange, AN, PL, one, be, was, hv, NEG, css: () => addCss(), canPas, MODALS, chipsOf, clause, PEOPLE, reverse, family, famForms, dtWhen, NEED, PRON, RELS, prOf, phrase, subjOf, forms, say, allForms, mount, auto, isVerb, TENSES, IRR, LEMMA };
})();
