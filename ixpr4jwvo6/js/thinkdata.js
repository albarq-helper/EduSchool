/* 🧠 Thinking Lab — 20 famous thought experiments.
   Each one: a story (kid words and full words, plus Arabic), a question with choices, reasons for each choice,
   a silly reason (to check the "other side" question), the big idea it tests, what thinkers said, the scene and its 🥚 game.
   There is no right answer to the question itself: points come from good thinking (reasons, seeing the other side, the big idea, curiosity). */
window.THINK = [
{ id: "gyges", n: 1, t: "Ring of Gyges", e: "💍", tests: "Honesty when nobody is watching",
  kid: "You find a magic ring. When you turn it, you become invisible! Nobody can see you, and nobody will ever know what you did.",
  full: "Imagine a ring that makes you invisible whenever you wish. You could do anything — take things, break rules — and no one would ever see you or punish you.",
  q: "Would you still be honest if nobody could ever see you?",
  opts: [{ k: "yes", t: "Yes, I would stay honest" }, { k: "no", t: "No, I would use the ring for myself" }, { k: "some", t: "Sometimes — for small things" }],
  why: { yes: ["Being good is about who I am, not who is watching", "I would feel bad inside, even if nobody knew", "God and my own heart can still see me"],
         no: ["Most rules are kept only because people fear getting caught", "It would be very hard to say no every day", "Everyone else would use it too"],
         some: ["Small things don't hurt anyone", "I would only use it for fun, like a prank", "I would use it to help people secretly"] },
  silly: "Because rings are shiny", idea: "honesty",
  said: "Plato wrote this story about 2,400 years ago. His brother argued that people are only fair because they fear punishment. Socrates answered that a truly good person stays good because doing wrong damages your own soul — so the just person is the happier one.",
  scene: "gyges", game: "gyges" },

{ id: "cave", n: 2, t: "Allegory of the Cave", e: "🕯️", tests: "Comfort versus truth",
  kid: "Some people live their whole life inside a dark cave. They only see shadows on the wall and think the shadows are the real world. One day you get free and see the sun, real trees and real animals.",
  full: "Prisoners have lived all their lives chained in a cave, seeing only shadows cast on a wall, and they believe the shadows are reality. One escapes, sees the real world in sunlight, and returns to tell the others — who laugh and refuse to believe.",
  q: "Would you leave a comfortable lie to face a hard truth?",
  opts: [{ k: "leave", t: "Yes — I want the truth" }, { k: "stay", t: "No — I'd rather stay comfortable" }],
  why: { leave: ["The truth is worth it, even when it hurts at first", "I can help the others once I know", "Living in a lie means I am not really free"],
         stay: ["The sunlight hurts and the world outside is scary", "My friends and family are in the cave", "If I am happy, why change?"] },
  silly: "Because caves are cold", idea: "truth",
  said: "Plato used the cave to show what learning feels like: it is painful at first, like eyes meeting bright sun, but it frees you. He also warned that people may laugh at — or even attack — the one who comes back with the truth.",
  scene: "cave", game: "cave" },

{ id: "theseus", n: 3, t: "Ship of Theseus", e: "⛵", tests: "What makes something the same thing",
  kid: "A famous old ship is kept in a harbour. Every time a plank gets old, the workers change it for a new one. After many years, not one old plank is left.",
  full: "The ship of the hero Theseus was preserved for centuries. As each plank rotted it was replaced, until no original part remained. And if someone collected all the old planks and rebuilt them into a second ship — which one is the real Ship of Theseus?",
  q: "When every part is new, is it still the same ship?",
  opts: [{ k: "same", t: "Yes, it is the same ship" }, { k: "new", t: "No, it is a new ship" }, { k: "both", t: "It's the same in one way, new in another" }],
  why: { same: ["It kept the same name, shape and job", "It changed slowly, never all at once", "My body changes its cells too, and I am still me"],
         new: ["Not one piece of the old ship is left", "If the old planks are rebuilt, that one is the real ship", "A copy is not the original"],
         both: ["'Same' can mean same stuff or same story", "It is the same for the city, but new for a scientist", "Both answers have a good point"] },
  silly: "Because ships float", idea: "identity",
  said: "Plutarch first told this puzzle almost 2,000 years ago. Thomas Hobbes added the twist of rebuilding the old planks. Many thinkers say the answer depends on what we mean by 'the same' — the same material, or the same continuing story.",
  scene: "theseus", game: "theseus" },

{ id: "nature", n: 4, t: "State of Nature", e: "🏝️", tests: "Why rules exist",
  kid: "Imagine an island with no rules, no police and no leaders. Everyone can do whatever they want.",
  full: "Imagine there were no laws, no government and no police. Would people live peacefully together, or would life become 'a war of all against all' — where everyone takes what they can?",
  q: "Without rules, would people live in peace?",
  opts: [{ k: "war", t: "No — it would be a war of all against all" }, { k: "peace", t: "Yes — most people are kind" }, { k: "mix", t: "Peace at first, then trouble" }],
  why: { war: ["Some people would grab food and things", "Without punishment, the strongest would win", "People get scared and fight to protect themselves"],
         peace: ["People are kind and want to help each other", "Families and friends would share", "People would make their own fair deals"],
         mix: ["When food runs out, people start to fight", "Good people need rules to stop the few bad ones", "Small groups are fine, big groups need rules"] },
  silly: "Because islands have sand", idea: "rules",
  said: "Thomas Hobbes (1651) said life without government would be 'nasty, brutish and short', so we agree to rules for safety. John Locke and Jean-Jacques Rousseau thought people are more peaceful by nature, and that bad societies make people worse.",
  scene: "nature", game: "nature" },

{ id: "pascal", n: 5, t: "Pascal's Wager", e: "🎲", tests: "Belief as a risk choice",
  kid: "A thinker named Pascal looked at belief in God like a choice with a small cost and a huge prize. If God exists and you believe, you win everything. If you believe and you were wrong, you lose very little.",
  full: "Blaise Pascal argued: if God exists, believing brings infinite gain and not believing brings infinite loss; if God does not exist, believing costs little. So, he said, belief is the wiser bet.",
  q: "Is believing a smart bet — or should belief come from something else?",
  opts: [{ k: "bet", t: "Yes, it's the smart choice" }, { k: "heart", t: "Belief should come from the heart and reasons, not a bet" }, { k: "unsure", t: "I'm not sure" }],
  why: { bet: ["The possible prize is far bigger than the cost", "It is wise to be safe when the stakes are huge", "Pascal's maths makes sense to me"],
         heart: ["You can't make yourself believe just to win", "Faith is love and trust, not a game", "A true believer believes because it is true"],
         unsure: ["The bet idea is clever but feels strange", "I need to think more about it", "Both sides make sense"] },
  silly: "Because dice have six sides", idea: "decision",
  said: "Pascal wrote this in the 1600s. It is famous as an early example of deciding under uncertainty: comparing what you might win or lose. Critics replied that real faith cannot be chosen like a bet — and believers often agree that faith comes from the heart and from reasons.",
  scene: "pascal", game: "pascal" },

{ id: "stag", n: 6, t: "Stag Hunt", e: "🦌", tests: "Trust and teamwork",
  kid: "You and your friends go hunting. If you ALL work together, you can catch a big deer and everyone eats a lot. But if one friend leaves to catch a rabbit alone, the deer runs away — and you get nothing.",
  full: "Hunters can cooperate to catch a stag — a large reward, but only if everyone stays at their post. Any hunter can instead catch a hare alone: a small but certain meal. Do you trust the others?",
  q: "Do you work together for the big prize, or play safe alone?",
  opts: [{ k: "stag", t: "Team up for the deer" }, { k: "hare", t: "Catch a rabbit alone" }],
  why: { stag: ["Together we can do much more", "I trust my friends", "If everyone thinks like me, we all win big"],
         hare: ["A small sure meal is better than nothing", "I can't be sure the others will stay", "If one friend leaves, I lose everything"] },
  silly: "Because deer have antlers", idea: "trust",
  said: "Jean-Jacques Rousseau told this story to show why cooperation is fragile: it depends on trust. Today it is studied in 'game theory' — the maths of choices that depend on what others choose.",
  scene: "stag", game: "stag" },

{ id: "door", n: 7, t: "Murderer at the Door", e: "🚪", tests: "Duty versus outcome",
  kid: "Your friend is hiding in your house from a very dangerous man. The man knocks on your door and asks: \"Where is your friend?\"",
  full: "Your friend is hiding in your house from a murderer. The murderer knocks and asks you directly where your friend is. Is it right to lie to save a life — or is lying always wrong?",
  q: "Would you lie to save your friend?",
  opts: [{ k: "lie", t: "Yes, I would lie" }, { k: "truth", t: "No, I must not lie" }, { k: "third", t: "I would find a third way" }],
  why: { lie: ["Saving a life is more important than one lie", "The man has no right to the truth", "A good result matters most"],
         truth: ["Lying is always wrong, whatever happens", "If everyone lied when they wanted, nobody could trust anyone", "I am only responsible for my own act"],
         third: ["I could close the door and call the police", "I could refuse to answer", "I could say something true but unhelpful"] },
  silly: "Because doors have handles", idea: "duty",
  said: "Immanuel Kant argued that you must never lie, even here, because truthfulness is a duty to everyone. Most thinkers since disagree and say saving a life comes first. Many people find a clever 'third way' — like refusing to answer — which is often the sharpest thinking of all.",
  scene: "door", game: "door" },

{ id: "laplace", n: 8, t: "Laplace's Demon", e: "🔮", tests: "Free will versus fate",
  kid: "Imagine a super-genius who knows where every tiny bit of the world is and how it moves. It could use that to guess exactly what you will do tomorrow.",
  full: "Imagine an intellect that knows the exact position and motion of every particle in the universe. Using the laws of physics, it could calculate the entire future — including every choice you will ever make.",
  q: "If every choice you make can be predicted, are you still free?",
  opts: [{ k: "free", t: "Yes, I am still free" }, { k: "notfree", t: "No, then I'm not really free" }, { k: "cant", t: "It can't predict people" }],
  why: { free: ["My choices still come from me", "Knowing what I'll do doesn't force me", "I still think and decide"],
         notfree: ["If it's already decided, I didn't really choose", "Like a robot following its program", "The future is fixed, like a film"],
         cant: ["People are too surprising", "Tiny random things in nature can't be known", "I could do the opposite on purpose"] },
  silly: "Because demons are scary", idea: "freewill",
  said: "Pierre-Simon Laplace imagined this in 1814. Later, quantum physics showed that some tiny events seem truly random, and chaos theory showed that small errors grow huge — so a perfect prediction may be impossible. Whether that gives us free will is still debated.",
  scene: "laplace", game: "laplace" },

{ id: "commons", n: 9, t: "Tragedy of the Commons", e: "🐟", tests: "When self-interest harms everyone",
  kid: "A village shares one lake full of fish. Each family thinks: \"If I catch a few extra, it won't matter.\" But when every family thinks that, the fish disappear.",
  full: "Several people share a resource — a lake, a pasture, clean air. Each gains by taking a bit more, while the cost is shared by all. If everyone acts on that logic, the resource is used up and everyone loses.",
  q: "If others take more, should you take more too?",
  opts: [{ k: "fair", t: "No, I take only my fair share" }, { k: "more", t: "Yes, or I'll get nothing" }, { k: "rules", t: "We should agree on rules together" }],
  why: { fair: ["Someone has to start doing the right thing", "If I save fish, there will be fish next year", "I care about the village"],
         more: ["If I don't, others will take them anyway", "My family needs food now", "One person can't fix it alone"],
         rules: ["Rules make it fair for everyone", "We can take turns and watch the lake", "Talking together solves it"] },
  silly: "Because fish can swim", idea: "commons",
  said: "Garrett Hardin made this idea famous in 1968. Later, Elinor Ostrom won a Nobel Prize for showing that real communities often avoid the tragedy by making their own fair rules and watching over the shared resource together.",
  scene: "commons", game: "commons" },

{ id: "prisoner", n: 10, t: "Prisoner's Dilemma", e: "🤝", tests: "Why trust is hard",
  kid: "You and a friend are caught after breaking a window. You are in different rooms. If you both stay quiet, you both get a small punishment. If one tells on the other, the teller goes free and the other gets a big one. If you both tell, you both get a medium one.",
  full: "Two suspects are questioned separately. If both stay silent, each gets 1 year. If one betrays the other, the betrayer goes free and the other gets 3 years. If both betray, each gets 2 years. Each is better off betraying — yet together they do worse than if both stayed silent.",
  q: "Do you stay quiet (trust your friend) or tell (protect yourself)?",
  opts: [{ k: "quiet", t: "Stay quiet — trust my friend" }, { k: "tell", t: "Tell — protect myself" }],
  why: { quiet: ["My friend would do the same for me", "If we both stay quiet, we both do well", "Betraying a friend is wrong"],
         tell: ["I can't be sure what my friend will do", "Telling is safer whatever my friend does", "I don't want the big punishment"] },
  silly: "Because windows are made of glass", idea: "trust",
  said: "Scientists at RAND described this game in 1950. In the 1980s Robert Axelrod ran computer contests: the winner over many rounds was a simple rule — 'start nice, then copy what the other did' (Tit for Tat). Being kind but not a pushover works best over time.",
  scene: "prisoner", game: "prisoner" },

{ id: "newcomb", n: 11, t: "Newcomb's Problem", e: "📦", tests: "Reason versus prediction",
  kid: "There are two boxes. Box A is see-through and has 10 coins. Box B is closed. A super-smart predictor already guessed your choice: if it guessed you'd take only Box B, it put 1,000 coins inside. If it guessed you'd take both, Box B is empty. It is almost never wrong.",
  full: "Box A visibly contains $1,000. Box B contains either $1,000,000 or nothing. A near-perfect predictor filled Box B yesterday: a million if it predicted you would take only Box B, nothing if it predicted you'd take both. The boxes are already filled. What do you take?",
  q: "Do you take only Box B, or both boxes?",
  opts: [{ k: "one", t: "Only Box B" }, { k: "two", t: "Both boxes" }],
  why: { one: ["The predictor is almost never wrong", "People who take one box usually get rich", "I want to be the kind of person it predicts well"],
         two: ["The boxes are already filled — my choice can't change them", "Two boxes always give 10 more coins than one", "Taking more is always better now"] },
  silly: "Because boxes are square", idea: "prediction",
  said: "Physicist William Newcomb invented this, and Robert Nozick made it famous in 1969. He said almost everyone thinks the answer is obvious — but people split nearly half and half, and each side thinks the other is being silly!",
  scene: "newcomb", game: "newcomb" },

{ id: "trolley", n: 12, t: "Trolley Problem", e: "🚃", tests: "Outcomes versus rules",
  kid: "A runaway train is heading towards five workers on the track. You are next to a lever. If you pull it, the train goes onto another track where there is one worker.",
  full: "A runaway trolley will kill five workers. You can pull a lever to switch it to a side track, where it will kill one worker instead. Do nothing, and five die; act, and you cause one death.",
  q: "Do you pull the lever?",
  opts: [{ k: "pull", t: "Yes, pull the lever" }, { k: "leave", t: "No, don't touch it" }],
  why: { pull: ["Saving five is better than saving one", "Doing nothing is also a choice", "I would want someone to save the five"],
         leave: ["I don't want to cause anyone's death", "It is not my place to choose who dies", "The one worker was safe until I acted"] },
  silly: "Because trains are long", idea: "outcomes",
  said: "Philippa Foot created this puzzle in 1967 and Judith Jarvis Thomson developed it. In surveys around the world, most people say they would pull the lever. It shows the clash between judging by results and following rules like 'do not kill'.",
  scene: "trolley", game: "trolley" },

{ id: "veil", n: 13, t: "Veil of Ignorance", e: "🎭", tests: "Fairness without bias",
  kid: "You are making the rules for a new country. But there's a catch: you don't know who you will be there — rich or poor, strong or weak, healthy or sick, a boy or a girl.",
  full: "You must design the rules of a society from behind a 'veil of ignorance': you don't know whether you will be rich or poor, talented or not, healthy or ill, or which group you will belong to.",
  q: "What kind of rules would you make?",
  opts: [{ k: "safety", t: "Make sure even the weakest are OK" }, { k: "free", t: "Let everyone keep what they earn" }, { k: "equal", t: "Give everyone exactly the same" }],
  why: { safety: ["I might be the poorest or sickest person", "A good country takes care of everyone", "Nobody should fall too low"],
         free: ["People who work hard deserve more", "Freedom matters most", "Everyone gets the same chance to try"],
         equal: ["Same for everyone is the fairest", "Then nobody is jealous", "Nobody chose where they were born"] },
  silly: "Because masks are colourful", idea: "fairness",
  said: "John Rawls described the veil in 1971. He argued that people who don't know their place would choose equal basic rights for all, and would allow differences only if they also help the people who have the least.",
  scene: "veil", game: "veil" },

{ id: "drowning", n: 14, t: "Drowning Child", e: "🛟", tests: "Distance and duty",
  kid: "You walk past a pond and see a small child in trouble in the water. You can save them easily, but your brand-new shoes will be ruined. Of course you help! But far away, a child also needs help — and the money for your shoes could save them.",
  full: "You pass a shallow pond where a child is drowning. Saving them will ruin your expensive shoes; almost everyone says you must save the child. Yet children far away die from preventable causes, and the price of those shoes donated could save one. Why do we treat the two differently?",
  q: "Is helping a child far away as important as helping one in front of you?",
  opts: [{ k: "same", t: "Yes, just as important" }, { k: "near", t: "No, the one in front of me comes first" }, { k: "both", t: "Both matter, but differently" }],
  why: { same: ["A child is a child, wherever they live", "Distance doesn't make a life worth less", "If I can help cheaply, I should"],
         near: ["Only I can save the child in front of me", "I can see and be sure about the near one", "I can't help everyone in the world"],
         both: ["I should help near and far, as much as I can", "Giving to charity is a good way to help far away", "My closest duties come first, but not only"] },
  silly: "Because ponds have frogs", idea: "distance",
  said: "Peter Singer wrote this in 1972. He argued that if we can prevent something very bad without giving up anything as important, we ought to do it — near or far. Many people feel distance matters; Islam, too, teaches charity (zakat and sadaqa) for people both near and far.",
  scene: "drowning", game: "drowning" },

{ id: "machine", n: 15, t: "Experience Machine", e: "🎮", tests: "Pleasure versus reality",
  kid: "Scientists built a machine. Plug in, and you'll live a perfect dream life: you win every game, everyone loves you, and you're always happy. But none of it is real — and you won't know it's a dream.",
  full: "A machine can give you any experiences you want: success, love, adventure — indistinguishable from real life. While plugged in you won't know it's simulated. Would you plug in for the rest of your life?",
  q: "Would you plug in for ever?",
  opts: [{ k: "no", t: "No, I want real life" }, { k: "yes", t: "Yes, happiness is what matters" }],
  why: { no: ["I want to really do things, not just feel I did", "My real family and friends matter", "A fake life is not really mine"],
         yes: ["If it feels the same, what's the difference?", "Real life has too much pain", "Being happy is the whole point"] },
  silly: "Because machines have buttons", idea: "reality",
  said: "Robert Nozick invented this in 1974 to argue that pleasure isn't everything: most people refuse to plug in, because we want to actually do things, be a certain kind of person, and be in touch with what is real.",
  scene: "machine", game: "machine" },

{ id: "lifeboat", n: 16, t: "Lifeboat Ethics", e: "🚤", tests: "Hard choices, limited supply",
  kid: "A ship sank. A lifeboat has only 4 seats, but 6 people need help. If too many get in, the boat will sink and everyone is lost.",
  full: "A lifeboat has room for a limited number of people; more are in the water. Taking everyone would sink the boat. Who should get a seat, and how should you decide?",
  q: "How should we choose who gets a seat?",
  opts: [{ k: "lottery", t: "Draw lots — fair for everyone" }, { k: "need", t: "Children and the weakest first" }, { k: "skill", t: "Those who can row and help most" }],
  why: { lottery: ["Every life is equal", "Nobody can be blamed for chance", "Picking people is not fair"],
         need: ["Children have their whole life ahead", "The strong can swim longer", "We protect the weakest"],
         skill: ["If nobody can row, everyone dies", "Rowers can save more people later", "Doctors can help the hurt"] },
  silly: "Because boats are wet", idea: "scarcity",
  said: "Garrett Hardin used the lifeboat (1974) to talk about sharing limited resources. Real life has similar choices — like hospitals deciding who gets a scarce treatment — and they usually use clear, fair rules agreed in advance.",
  scene: "lifeboat", game: "lifeboat" },

{ id: "footbridge", n: 17, t: "Footbridge Problem", e: "🌉", tests: "Why direct harm feels worse",
  kid: "The runaway train is heading for five workers again. This time there's no lever. You are on a bridge next to a very big man. If you push him off, he will stop the train — but he will be badly hurt.",
  full: "Again a trolley will kill five. You stand on a footbridge beside a large stranger. Pushing him onto the track would stop the trolley, killing him but saving the five. The numbers are the same as before — one for five.",
  q: "Would you push the man?",
  opts: [{ k: "no", t: "No, I would not push him" }, { k: "yes", t: "Yes, to save five" }],
  why: { no: ["Pushing someone is using him like a tool", "I would be harming him with my own hands", "He didn't choose to be part of this"],
         yes: ["Five lives are still more than one", "It's the same as pulling the lever", "Feelings shouldn't change the maths"] },
  silly: "Because bridges are high", idea: "direct",
  said: "Judith Jarvis Thomson added this version. Most people pull the lever but won't push the man — though both save five for one. Brain scans by Joshua Greene showed the push triggers strong emotion. Many thinkers say the difference is real: pushing uses a person as a means, the lever doesn't.",
  scene: "footbridge", game: "footbridge" },

{ id: "chinese", n: 18, t: "Chinese Room", e: "🀄", tests: "Rules versus understanding",
  kid: "A man who doesn't know any Chinese sits in a room with a big rulebook. Notes in Chinese come in. He finds the symbols in the book and copies the answer. People outside think he understands Chinese perfectly!",
  full: "A person who knows no Chinese follows an instruction book to match incoming Chinese symbols with outgoing ones. To people outside, the answers are perfect. Does the person — or the room — understand Chinese? And what about a computer doing the same?",
  q: "Does giving the right answers mean you understand?",
  opts: [{ k: "no", t: "No, he doesn't understand" }, { k: "yes", t: "Yes, the whole room understands" }, { k: "unsure", t: "Maybe — how can we tell?" }],
  why: { no: ["He has no idea what the symbols mean", "Following rules is not the same as knowing", "He could answer and still be confused"],
         yes: ["The man + book + room together understand", "If the answers are always right, that is understanding", "Our brain also follows rules"],
         unsure: ["We can only see what people do, not inside them", "Understanding is hard to measure", "It depends what 'understand' means"] },
  silly: "Because Chinese has many letters", idea: "understanding",
  said: "John Searle invented the Chinese Room in 1980 to argue that computers which follow programs don't truly understand. It is one of the most famous debates about artificial intelligence — and AI assistants today make it a live question again.",
  scene: "chinese", game: "chinese" },

{ id: "teleporter", n: 19, t: "Parfit's Teleporter", e: "🛸", tests: "What makes you, you",
  kid: "A machine can send you to Mars in a second! It scans you, builds a perfect copy of you on Mars — with all your memories — and then your body on Earth disappears.",
  full: "A teleporter scans your body, destroys it, and builds an exact replica on Mars with all your memories and personality. The replica feels just like you. One day it malfunctions: the copy is made but the original isn't destroyed. Which one is you?",
  q: "Is the person on Mars really you?",
  opts: [{ k: "yes", t: "Yes, it's me" }, { k: "no", t: "No, it's a copy" }, { k: "both", t: "Both and neither" }],
  why: { yes: ["Same memories, same personality — that's me", "I am my mind, not my atoms", "It feels like me on the inside"],
         no: ["The real me was destroyed", "A copy is not the original", "If the old me isn't destroyed, there are two — so the copy isn't me"],
         both: ["'Me' might not be one simple thing", "What matters is that my life goes on", "Parfit thought the question has no simple answer"] },
  silly: "Because Mars is red", idea: "identity",
  said: "Derek Parfit used this in 1984 to argue that personal identity matters less than we think — what matters is that your memories, love and plans continue. Many people still feel the copy is someone else.",
  scene: "teleporter", game: "teleporter" },

{ id: "zombie", n: 20, t: "Philosophical Zombie", e: "🧟", tests: "The mystery of consciousness",
  kid: "Imagine someone who acts exactly like you: talks, laughs and says \"ouch!\" — but inside they feel nothing at all. No happy, no sad, no pain. (Not a scary movie zombie — just empty inside.)",
  full: "A philosophical zombie is physically identical to a person and behaves exactly the same, but has no inner experience: no feelings, no sensations — 'nobody home'. Is such a being possible? If so, what is consciousness?",
  q: "Could such a being really exist?",
  opts: [{ k: "yes", t: "Yes, it could" }, { k: "no", t: "No, acting like that means it feels" }, { k: "unsure", t: "We could never tell" }],
  why: { yes: ["Robots can act happy without feeling it", "Feelings are something extra, not just actions", "I can imagine it, so it might be possible"],
         no: ["If it acts exactly like me, it must feel like me", "Feelings come from the brain; same brain, same feelings", "The idea doesn't really make sense"],
         unsure: ["I can't see inside anyone's mind", "I only know my own feelings for sure", "There is no test for it"] },
  silly: "Because zombies are green", idea: "consciousness",
  said: "David Chalmers made this famous in 1996 to show the 'hard problem': explaining why we have feelings at all, not just behaviour. Others, like Daniel Dennett, argue the idea is confused. Nobody has solved it yet.",
  scene: "zombie", game: "zombie" }
];
/* "What is this really about?" — one best answer per experiment; the other two choices come from other ideas. */
window.THINK_IDEAS = {
  honesty: "Being good when nobody is watching", truth: "Choosing truth over comfort", identity: "What makes something (or someone) the same over time",
  rules: "Why people need rules and laws", decision: "Choosing when you can't be sure", trust: "Trusting others and working together",
  duty: "Following a rule versus looking at results", freewill: "Whether our choices are free", commons: "How taking a bit more can ruin what we share",
  prediction: "Whether a prediction can matter to a choice already made", outcomes: "Judging by results versus rules", fairness: "Making rules fair without favouring yourself",
  distance: "Whether being far away changes our duty to help", reality: "Whether real life matters more than feeling good", scarcity: "Sharing when there isn't enough",
  direct: "Why harming someone directly feels worse", understanding: "Following rules versus truly understanding", consciousness: "What feelings and the mind are"
};

/* Translations of the puzzles, one entry per language code — shown under the English the same way as the word lists (🌍 My languages). */
window.THINK_TR = {
"ar": {
"gyges": {
"t": "خاتم غيغس",
"tests": "النزاهة في غياب الرقابة والعقاب",
"story": "تخيّل أنك تمتلك خاتمًا يجعلك غير مرئي، ويمكنك فعل ما تشاء دون أن يكتشفك أحد أو يحاسبك. هل ستظل شخصًا أخلاقيًا؟",
"q": "هل ستظل صادقًا إذا لم يرك أحد أبدًا؟",
"opts": {
"yes": "نعم، سأبقى صادقًا",
"no": "لا، سأستخدم الخاتم لنفسي",
"some": "أحيانًا — في الأشياء الصغيرة"
}
},
"cave": {
"t": "رمزية الكهف",
"tests": "الصراع بين الراحة النفسية والحقيقة",
"story": "تخيّل أنك عشت حياتك كلها داخل كهف، معتقدًا أن الظلال التي تراها هي الحقيقة، ثم أُتيحت لك فرصة الخروج واكتشاف الواقع. هل ستتخلى عن كذبة مريحة لمواجهة حقيقة مؤلمة؟",
"q": "هل ستترك كذبة مريحة لتواجه حقيقة صعبة؟",
"opts": {
"leave": "نعم — أريد الحقيقة",
"stay": "لا — أفضّل البقاء مرتاحًا"
}
},
"theseus": {
"t": "سفينة ثيسيوس",
"tests": "مفهوم الهوية واستمراريتها رغم التغيير",
"story": "إذا استبدلت جميع أجزاء سفينة قديمة تدريجيًا، حتى لم يتبقّ منها أي جزء أصلي، فهل تظل السفينة نفسها؟",
"q": "عندما تصبح كل الأجزاء جديدة، هل تبقى السفينة نفسها؟",
"opts": {
"same": "نعم، إنها السفينة نفسها",
"new": "لا، إنها سفينة جديدة",
"both": "هي نفسها من جهة، وجديدة من جهة أخرى"
}
},
"nature": {
"t": "حالة الطبيعة",
"tests": "طبيعة الإنسان وأسباب وجود القوانين",
"story": "لو اختفت القوانين والحكومات والسلطات، فهل يستطيع البشر التعايش بسلام، أم ستتحول الحياة إلى حرب الجميع ضد الجميع؟",
"q": "بدون قوانين، هل سيعيش الناس بسلام؟",
"opts": {
"war": "لا — ستصبح حرب الجميع ضد الجميع",
"peace": "نعم — معظم الناس طيبون",
"mix": "سلام في البداية، ثم مشاكل"
}
},
"pascal": {
"t": "رهان باسكال",
"tests": "العلاقة بين الإيمان والمنطق واتخاذ القرارات تحت عدم اليقين",
"story": "إذا نظرنا إلى الإيمان بوجود الله من منظور المكاسب والخسائر المحتملة، فهل يمكن اعتبار الإيمان الخيار الأكثر عقلانية؟",
"q": "هل الإيمان رهان ذكي، أم يجب أن يأتي الإيمان من شيء آخر؟",
"opts": {
"bet": "نعم، إنه الخيار الذكي",
"heart": "الإيمان يأتي من القلب والأدلة، لا من رهان",
"unsure": "لست متأكدًا"
}
},
"stag": {
"t": "صيد الأيّل",
"tests": "الثقة والتعاون والموازنة بين المكاسب الفردية والجماعية",
"story": "أمامك خياران: التعاون مع الآخرين لصيد أيّل كبير، أو صيد أرنب صغير بمفردك دون المخاطرة بالاعتماد عليهم. ماذا ستختار؟",
"q": "هل تتعاون من أجل الجائزة الكبيرة، أم تلعب بأمان وحدك؟",
"opts": {
"stag": "نتعاون لصيد الأيّل",
"hare": "أصطاد أرنبًا وحدي"
}
},
"door": {
"t": "القاتل عند الباب",
"tests": "التعارض بين المبادئ الأخلاقية ونتائج الأفعال",
"story": "إذا كان صديقك مختبئًا في منزلك، وطرق قاتل بابك وسألك عن مكانه، فهل تكذب لإنقاذ حياته؟",
"q": "هل تكذب لتنقذ صديقك؟",
"opts": {
"lie": "نعم، سأكذب",
"truth": "لا، لا يجوز أن أكذب",
"third": "سأجد طريقًا ثالثًا"
}
},
"laplace": {
"t": "شيطان لابلاس",
"tests": "الإرادة الحرة والحتمية",
"story": "تخيّل وجود كائن يعرف الموقع والحركة الدقيقة لكل جسيم في الكون، ويستطيع استخدام هذه المعرفة للتنبؤ بالمستقبل. هل ستكون قراراتك حرة بالفعل؟",
"q": "إذا كان يمكن توقّع كل خياراتك، فهل ما زلت حرًا؟",
"opts": {
"free": "نعم، ما زلت حرًا",
"notfree": "لا، عندها لست حرًا حقًا",
"cant": "لا يمكنه التنبؤ بالبشر"
}
},
"commons": {
"t": "مأساة المشاعات",
"tests": "كيف يمكن للمصلحة الفردية أن تضر بالمصلحة الجماعية",
"story": "إذا امتلك مجموعة من الأشخاص موردًا مشتركًا، وحاول كل شخص تحقيق أقصى منفعة شخصية منه، فقد ينتهي الأمر باستنزاف المورد بالكامل.",
"q": "إذا أخذ الآخرون أكثر، هل يجب أن تأخذ أكثر أنت أيضًا؟",
"opts": {
"fair": "لا، آخذ نصيبي العادل فقط",
"more": "نعم، وإلا لن أحصل على شيء",
"rules": "يجب أن نتفق على قواعد معًا"
}
},
"prisoner": {
"t": "معضلة السجين",
"tests": "الثقة والمصلحة الذاتية واتخاذ القرارات الاستراتيجية",
"story": "يواجه شخصان خيار التعاون أو خيانة أحدهما للآخر. ورغم أن التعاون قد يحقق نتيجة أفضل لكليهما، فإن الخوف من الخيانة قد يدفعهما إلى قرار يضر بهما معًا.",
"q": "هل تصمت (وتثق بصديقك) أم تتكلم (لتحمي نفسك)؟",
"opts": {
"quiet": "أصمت — أثق بصديقي",
"tell": "أتكلم — أحمي نفسي"
}
},
"newcomb": {
"t": "معضلة نيوكومب",
"tests": "العلاقة بين التنبؤ والسببية وعقلانية القرارات",
"story": "أمامك صندوقان، وهناك جهة بارعة في التنبؤ بقراراتك، وقد حددت محتويات أحد الصندوقين بناءً على توقعها لاختيارك. هل تختار صندوقًا واحدًا أم الاثنين معًا؟",
"q": "هل تأخذ الصندوق (ب) فقط، أم الصندوقين معًا؟",
"opts": {
"one": "الصندوق (ب) فقط",
"two": "الصندوقان معًا"
}
},
"trolley": {
"t": "معضلة عربة القطار",
"tests": "المفاضلة بين النتائج والمبادئ الأخلاقية",
"story": "قطار مندفع نحو 5 أشخاص، ويمكنك تحويل مساره لإنقاذهم، لكن ذلك سيؤدي إلى موت شخص آخر. هل ستتدخل؟",
"q": "هل تسحب الذراع؟",
"opts": {
"pull": "نعم، أسحب الذراع",
"leave": "لا، لا ألمسه"
}
},
"veil": {
"t": "حجاب الجهل",
"tests": "العدالة والإنصاف بعيدًا عن المصالح الشخصية",
"story": "تخيّل أنك مسؤول عن تصميم مجتمع جديد، لكنك لا تعرف مسبقًا ما إذا كنت ستولد غنيًا أم فقيرًا، قويًا أم ضعيفًا، صحيحًا أم مريضًا. كيف ستصمم قوانين هذا المجتمع؟",
"q": "ما نوع القوانين التي ستضعها؟",
"opts": {
"safety": "أتأكد أن الأضعف بخير",
"free": "يحتفظ كل شخص بما يكسبه",
"equal": "يحصل الجميع على الشيء نفسه تمامًا"
}
},
"drowning": {
"t": "الطفل الغارق",
"tests": "المسؤولية الأخلاقية وتأثير المسافة في التعاطف",
"story": "إذا رأيت طفلًا يغرق، فمن المرجح أنك ستنقذه حتى لو أتلفت ملابسك وحذاءك الثمين. لكن لماذا قد تتردد في إنقاذ طفل بعيد عنك من خلال تقديم مساعدة مالية مماثلة؟",
"q": "هل مساعدة طفل بعيد مهمة مثل مساعدة طفل أمامك؟",
"opts": {
"same": "نعم، بالقدر نفسه من الأهمية",
"near": "لا، الذي أمامي أولًا",
"both": "كلاهما مهم، لكن بطريقة مختلفة"
}
},
"machine": {
"t": "آلة التجربة",
"tests": "قيمة الحقيقة مقارنة بالمتعة والسعادة",
"story": "تخيّل وجود آلة تمنحك حياة مثالية مليئة بالسعادة والنجاح والحب، لكن جميع هذه التجارب محاكاة وليست حقيقية. هل ستختار العيش داخلها؟",
"q": "هل ستتصل بالآلة إلى الأبد؟",
"opts": {
"no": "لا، أريد الحياة الحقيقية",
"yes": "نعم، السعادة هي المهم"
}
},
"lifeboat": {
"t": "أخلاقيات قارب النجاة",
"tests": "توزيع الموارد المحدودة والقرارات الأخلاقية الصعبة",
"story": "هناك قارب نجاة محدود السعة، وعدد الأشخاص المحتاجين إلى الإنقاذ أكبر من قدرته على الاستيعاب. من يستحق الصعود؟ وعلى أي أساس يتم الاختيار؟",
"q": "كيف نختار من يحصل على مقعد؟",
"opts": {
"lottery": "القرعة — عادلة للجميع",
"need": "الأطفال والأضعف أولًا",
"skill": "من يستطيع التجديف والمساعدة أكثر"
}
},
"footbridge": {
"t": "معضلة الجسر",
"tests": "الاختلاف النفسي والأخلاقي بين إحداث الضرر المباشر وغير المباشر",
"story": "يمكنك إنقاذ 5 أشخاص من قطار مندفع، ولكن ذلك يتطلب دفع شخص آخر من فوق جسر لإيقافه. لماذا قد يوافق البعض على تحويل مسار القطار، لكنهم يرفضون هذا الخيار رغم تشابه النتيجة؟",
"q": "هل تدفع الرجل؟",
"opts": {
"no": "لا، لن أدفعه",
"yes": "نعم، لأنقذ خمسة"
}
},
"chinese": {
"t": "الغرفة الصينية",
"tests": "الفرق بين معالجة المعلومات والفهم الحقيقي",
"story": "تخيّل شخصًا لا يفهم اللغة الصينية، لكنه يمتلك دليلًا يمكّنه من تقديم إجابات صحيحة باللغة الصينية دون فهم معناها. هل يعني إنتاج الإجابات الصحيحة أنه يفهم اللغة فعلًا؟",
"q": "هل تقديم الإجابات الصحيحة يعني أنك تفهم؟",
"opts": {
"no": "لا، هو لا يفهم",
"yes": "نعم، الغرفة كلها تفهم",
"unsure": "ربما — كيف نعرف؟"
}
},
"teleporter": {
"t": "آلة النقل الآني لبارفيت",
"tests": "الهوية الشخصية واستمرارية الوجود",
"story": "تخيّل آلة تنقلك إلى مكان بعيد عن طريق إنشاء نسخة مطابقة لك، تحمل ذكرياتك وشخصيتك، لكنها تدمر جسدك الأصلي. هل الشخص الذي سيخرج من الطرف الآخر هو أنت فعلًا، أم مجرد نسخة منك؟",
"q": "هل الشخص الذي على المريخ هو أنت حقًا؟",
"opts": {
"yes": "نعم، إنه أنا",
"no": "لا، إنه نسخة",
"both": "كلاهما ولا أحدهما"
}
},
"zombie": {
"t": "الزومبي الفلسفي",
"tests": "طبيعة الوعي والتجربة الذاتية والعلاقة بين العقل والجسد",
"story": "تخيّل كائنًا يتصرف ويتحدث ويتفاعل مثلك تمامًا، لكنه لا يمتلك أي تجربة شعورية داخلية، ولا يشعر بالسعادة أو الألم رغم إظهارهما. هل يمكن أن يوجد مثل هذا الكائن؟",
"q": "هل يمكن أن يوجد مثل هذا الكائن حقًا؟",
"opts": {
"yes": "نعم، يمكن أن يوجد",
"no": "لا، من يتصرف هكذا يشعر",
"unsure": "لن نستطيع أن نعرف أبدًا"
}
}
}
};
