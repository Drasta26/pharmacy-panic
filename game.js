(() => {
"use strict";
const $ = id => document.getElementById(id);
const QUESTIONS = window.CARDS.map(c => ({ ...c, type: "question" })), SCRIPTS = window.SCRIPTS;
const ALL = [...SCRIPTS, ...QUESTIONS], byId = Object.fromEntries(ALL.map(c => [c.id, c]));
const STORE = "pharmacyPanic.v1";
const EPOCH = Date.UTC(2026, 11, 1); // Daily Shift #1 = 1 Dec 2026
const DAILY_LEN = 10;

// ---------- storage ----------
const load = () => { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch { return {}; } };
let save = load();
save.cat = save.cat || {};          // per-category {right, total}
save.best = save.best || 0;
save.daily = save.daily || {};      // dayNo -> {grid, score, right}
save.played = save.played || 0;
save.mute = !!save.mute;
save.mistakes = save.mistakes || [];
save.seen = (save.seen || []).filter(id => byId[id]);
save.mistakes = save.mistakes.filter(id => byId[id]);
save.fixed = save.fixed || {};      // id -> times got right since the mistake (two clears it)
if (save.xp == null) save.xp = Object.values(save.cat).reduce((n, v) => n + v.right * 15, 0); // credit for shifts played before levels existed
const persist = () => { try { localStorage.setItem(STORE, JSON.stringify(save)); } catch {} };

// ---------- helpers ----------
const rnd = (seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; });
const shuffle = (arr, r = Math.random) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const todayNo = () => { const d = new Date(); return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - EPOCH) / 86400000) + 1; };
let confId = 0;
const show = id => { confId++; const cv = document.getElementById("confetti"); cv.getContext("2d").clearRect(0, 0, cv.width, cv.height); document.querySelectorAll(".screen").forEach(s => s.classList.remove("active")); $(id).classList.add("active"); };

// ---------- sound ----------
let ac;
const beep = (freqs, dur = 0.09, type = "sine", vol = 0.12) => {
  if (save.mute) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    freqs.forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * dur;
      o.type = type; o.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur * 1.6);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur * 1.7);
    });
  } catch {}
};
const sfx = {
  good: (c) => beep([523 + c * 30, 659 + c * 30, 784 + c * 30], 0.07, "triangle"),
  bad: () => beep([220, 160], 0.14, "sawtooth", 0.08),
  tick: () => beep([880], 0.03, "square", 0.03),
  win: () => beep([523, 659, 784, 1047, 1319], 0.1, "triangle"),
  swoosh: () => beep([300, 500], 0.04, "sine", 0.05)
};
const buzz = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch {} };

// ---------- career ----------
// Career: permanent progress across every mode. Harder cards earn more XP.
const CAREER = [
  [0, "Fresher"], [100, "Pharmacy Student"], [300, "Trainee Pharmacist"], [700, "Newly Qualified"],
  [1300, "Safe Pair of Hands"], [2200, "Clinical Pharmacist"], [3500, "Independent Prescriber"],
  [5500, "Consultant Pharmacist"], [8000, "Chief Pharmacist"]
];
const careerLevel = xp => { let n = 0; CAREER.forEach((c, i) => { if (xp >= c[0]) n = i; }); return n; };
if (save.level == null) save.level = careerLevel(save.xp);

function careerBar(gained = 0) {
  const n = careerLevel(save.xp), [from, name] = CAREER[n], nextUp = CAREER[n + 1];
  const pct = nextUp ? Math.round(100 * (save.xp - from) / (nextUp[0] - from)) : 100;
  return `<span class="c-ico">${n + 1}</span><div class="c-main"><div class="c-top"><b>${name}</b>${gained ? `<em>+${gained} XP</em>` : ""}</div>` +
    `<div class="c-track"><div style="width:${pct}%"></div></div><small>${nextUp ? `${nextUp[0] - save.xp} XP to ${nextUp[1]}` : "Top of the profession"}</small></div>`;
}
function celebrateLevel() {
  const n = careerLevel(save.xp);
  if (n <= save.level) return;
  save.level = n; persist();
  $("luIcon").textContent = n + 1;
  $("luLevel").textContent = `Level ${n + 1}`;
  $("luName").textContent = CAREER[n][1];
  $("levelUp").classList.add("show");
  $("luGo").focus();
  confetti(); sfx.win(); buzz([30, 40, 30, 40, 60]);
}

// ---------- play ----------
let S = null, S_topic = "all";
const TOPICS = [...new Set(ALL.map(c => c.cat))];
const icon = n => `<svg class="i"><use href="#i-${n}"/></svg>`;
const esc = s => String(s).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
function weakest() {
  const cats = Object.entries(save.cat).filter(([, v]) => v.total >= 3 && v.right < v.total);
  return cats.length ? cats.sort((a, b) => a[1].right / a[1].total - b[1].right / b[1].total)[0][0] : null;
}

// Interleave dangerous scripts, safe scripts and counter questions so no habit ("always query") wins
function mix(pool, r, n) {
  const q = shuffle(pool.filter(c => c.type === "question"), r), bad = shuffle(pool.filter(c => c.danger), r), ok = shuffle(pool.filter(c => c.type === "script" && !c.danger), r);
  const out = [];
  while (out.length < n && (q.length || bad.length || ok.length)) out.push(...shuffle([bad.pop(), bad.pop(), bad.pop(), ok.pop(), ok.pop(), q.pop(), q.pop()].filter(Boolean), r));
  return out.slice(0, n);
}
function buildDeck(mode) {
  if (mode === "daily") {
    const r = rnd(todayNo() * 7919 + 17), take = (f, n) => shuffle(ALL.filter(f), r).slice(0, n);
    const bad = l => c => c.danger && c.lvl === l, ok = c => c.type === "script" && !c.danger;
    const deck = [...take(bad(1), 1), ...take(bad(2), 2), ...take(bad(3), 1), ...take(ok, 3), ...take(c => c.type === "question", 3)];
    return shuffle(deck, r);
  }
  if (mode === "practice") {
    const pool = S_topic === "mistakes" ? ALL.filter(c => save.mistakes.includes(c.id)) : S_topic === "weak" ? ALL.filter(c => c.cat === weakest())
      : S_topic === "expert" ? ALL.filter(c => c.lvl === 3) : S_topic === "all" ? ALL : ALL.filter(c => c.cat === S_topic);
    // cases you haven't seen come first
    const fresh = pool.filter(c => !save.seen.includes(c.id));
    const deck = mix(fresh, Math.random, 10);
    return deck.length === 10 || S_topic === "mistakes" ? (S_topic === "mistakes" ? shuffle(pool).slice(0, 10) : deck) : [...deck, ...mix(pool.filter(c => !deck.includes(c)), Math.random, 10 - deck.length)];
  }
  const easy = mix(ALL.filter(c => c.lvl === 1), Math.random, 4), rest = mix(ALL.filter(c => !easy.includes(c)), Math.random, ALL.length);
  // slip in a couple of past mistakes
  shuffle(save.mistakes.map(id => byId[id])).filter(c => !easy.includes(c)).slice(0, 2).forEach((c, i) => { rest.splice(rest.indexOf(c), 1); rest.splice(2 + i * 4, 0, c); });
  return [...easy, ...rest];
}

function start(mode) {
  S = { mode, deck: buildDeck(mode), i: 0, score: 0, streak: 0, bestStreak: 0, lives: 3, right: 0, answered: 0, xp: 0,
        marks: [], wrong: [], caught: 0, dangers: 0, retry: new Set(), timer: null, tLeft: 0, tMax: 0, phase: "" };
  $("levelUp").classList.remove("show");
  show("game"); deal();
}
const multiplier = () => Math.min(4, 1 + Math.floor(S.streak / 3));
function timeLimit(c) { return S.mode !== "rush" ? 0 : Math.max(c.type === "script" ? 18 : 12, (c.type === "script" ? 32 : 22) + (c.lvl - 1) * 3 - Math.floor(S.answered / 3)); }

function hud() {
  $("score").textContent = S.score.toLocaleString();
  $("combo").textContent = S.streak >= 3 ? `x${multiplier()} · ${S.streak} in a row` : "";
  $("btnMute").innerHTML = icon(save.mute ? "mute" : "sound");
  $("prog").innerHTML = S.mode === "rush"
    ? `<span class="strikes" aria-label="${3 - S.lives} strikes of 3">${[0, 1, 2].map(n => `<i class="${n < 3 - S.lives ? "x" : ""}">${n < 3 - S.lives ? icon("x") : ""}</i>`).join("")}</span>`
    : S.deck.map((_, n) => `<i class="${S.marks[n] || (n === S.i ? "now" : "")}"></i>`).join("");
}
function face(mood, move) {
  const el = $("face"), c = S.cur;
  if (mood !== undefined) el.innerHTML = FX.personFor(c, mood || "neutral");
  el.className = "p-emoji"; void el.offsetWidth; if (move) el.classList.add(move);
}

const tgt = (k, html, cls = "") => `<button class="tgt ${cls}" data-k="${k}">${html}</button>`;
function deal() {
  if (S.i >= S.deck.length) { if (S.mode === "rush") S.deck.push(...buildDeck("rush")); else return end(); }
  const c = S.cur = S.deck[S.i];
  S.back = S.retry.delete(c.id);
  window.__watchAvoid = (c.type === "script" ? [...c.meds, ...c.items.map(i => i[0])].join(" ") : c.text + " " + c.who).split(/[^A-Za-z]+/).filter(w => w.length > 4);
  FX.pairClear(); FX.cycleWatch(window.__watchAvoid); // the notice on the shelf must never show today's answer
  face("neutral", "walk");
  const slip = $("slip");
  if (c.type === "script") {
    S.phase = "check";
    $("say").textContent = S.back ? "Me again. Have another look?" : c.say;
    slip.className = "slip rx";
    slip.innerHTML = `<div class="rx-head"><span>${esc(c.kind)}</span>${c.kind.startsWith("Buying") ? "" : tgt("d", esc(c.date), "date")}</div>
      <div class="rx-pt"><b>${esc(c.name)}</b>${tgt("age", "Age " + c.age)}${c.facts.map((f, i) => tgt("f" + i, esc(f))).join("")}</div>
      <div class="rx-sec"><h4>Already takes</h4><div class="chips">${c.meds.length ? c.meds.map((m, i) => tgt("m" + i, esc(m))).join("") : `<span class="none">No other medicines</span>`}</div></div>
      <div class="rx-sec"><h4>${c.kind.startsWith("Buying") ? "Wants to buy" : "To dispense"}</h4>${c.items.map(([d, sig], i) => tgt("r" + i, `<b>${esc(d)}</b><span>${esc(sig)}</span>`, "item")).join("")}</div>`;
    $("foot").innerHTML = `<p class="ask"><b>Tap the problem</b>, or hand it out if it's safe.</p><button class="big primary mid" id="btnSafe">${icon("check")}Safe to hand out</button>`;
    $("btnSafe").onclick = () => check(null);
    slip.querySelectorAll(".tgt").forEach(b => b.onclick = () => check(b.dataset.k));
  } else {
    S.phase = "ask";
    $("say").textContent = S.back ? "Me again. About that question..." : pick(HELLO);
    slip.className = "slip q";
    slip.innerHTML = `<div class="rx-head"><span>At the counter</span></div><div class="q-who">${esc(c.who)}</div><div class="q-text">${esc(c.text)}</div>`;
    options([c.ok, c.no, c.no2], "What do you do?".replace("What do you do?", c.cat === "Calculations" ? "Your answer?" : "What do you do?"), i => answer(i === 0));
  }
  slip.scrollTop = 0; slip.classList.add("in");
  S.tMax = S.tLeft = timeLimit(c);
  $("timer").classList.toggle("off", !S.tMax);
  clearInterval(S.timer); if (S.tMax) runTimer(S.tMax);
  hud();
}
function options(list, title, done) {
  const order = shuffle(list.map((t, i) => i));
  S.right0 = order.indexOf(0);
  $("foot").innerHTML = `<p class="ask"><b>${title}</b></p><div class="acts">${order.map((o, n) => `<button class="act" data-i="${o}"><kbd>${n + 1}</kbd>${esc(list[o])}</button>`).join("")}</div>`;
  $("foot").querySelectorAll(".act").forEach(b => b.onclick = () => done(+b.dataset.i));
}

function runTimer(from) {
  clearInterval(S.timer);
  const t0 = performance.now(); let last = 99;
  S.timer = setInterval(() => {
    S.tLeft = Math.max(0, from - (performance.now() - t0) / 1000);
    const p = S.tLeft / S.tMax, sec = Math.ceil(S.tLeft);
    $("timerBar").style.transform = `scaleX(${p})`; $("timer").classList.toggle("low", p < .3);
    if (sec <= 3 && sec < last && sec > 0) sfx.tick(); last = sec;
    if (!S.tLeft) settle("late");
  }, 80);
}

// Step 1 of a script: did they find the danger (or rightly pass it)?
function check(k) {
  if (S.phase !== "check") return;
  const c = S.cur;
  if (k === null) return settle(c.danger ? "missed" : "safe");
  if (!c.danger) { mark(k, "wrong"); return settle("fussy"); }
  if (!c.danger.includes(k)) { mark(k, "wrong"); return settle("wrongspot"); }
  // found it: now fix it
  S.phase = "fix"; $("slip").classList.add("tight"); c.danger.forEach(d => mark(d, "caught")); sfx.good(2); buzz(20);
  $("say").textContent = pick(["Oh. Is something wrong?", "That face. I know that face.", "Should I sit down?", "What have you spotted?"]);
  if (S.tMax) runTimer(S.tLeft = Math.max(S.tLeft, 12));
  options(c.acts, "Good spot. What's the fix?", i => settle(i === 0 ? "caught" : "badfix"));
}
function answer(ok) { if (S.phase === "ask") settle(ok ? "correct" : "incorrect"); }
const mark = (k, cls) => { const b = $("slip").querySelector(`[data-k="${k}"]`); if (b) b.classList.add(cls); };

const VERDICT = {
  caught: ["g", "Caught it"], safe: ["g", "Right, it was safe"], correct: ["g", "Correct"],
  badfix: ["y", "Good spot, wrong fix"],
  missed: ["r", "That wasn't safe"], fussy: ["r", "It was safe all along"], wrongspot: ["r", "The danger was elsewhere"], incorrect: ["r", "Not quite"], late: ["r", "Too slow"]
};
function settle(kind) {
  if (S.phase === "done") return;
  const c = S.cur, wasFix = S.phase === "fix"; S.phase = "done"; clearInterval(S.timer);
  if (kind === "late" && wasFix) kind = "badfix";
  const [col, title] = VERDICT[kind], good = col === "g", half = col === "y";
  S.answered++; S.marks.push(col);
  const cs = save.cat[c.cat] = save.cat[c.cat] || { right: 0, total: 0 }; cs.total++;
  if (!save.seen.includes(c.id)) save.seen.push(c.id);
  if (c.danger) { S.dangers++; if (good || half) S.caught++; }
  let pts = 0;
  if (good) {
    S.streak++; S.right++; cs.right++; S.bestStreak = Math.max(S.bestStreak, S.streak);
    pts = Math.round((60 + c.lvl * 40 + (S.tMax ? 60 * S.tLeft / S.tMax : 0)) * multiplier());
    if (save.mistakes.includes(c.id)) { save.fixed[c.id] = (save.fixed[c.id] || 0) + 1; if (save.fixed[c.id] >= 2) { save.mistakes = save.mistakes.filter(x => x !== c.id); delete save.fixed[c.id]; } }
    if (S.mode === "rush" && S.streak % 8 === 0 && S.lives < 3) { S.lives++; toast("Coffee break: one strike removed"); }
    else if (S.streak === 3 || S.streak === 6 || S.streak === 9) toast(`${S.streak} in a row: x${multiplier()} points`);
    sfx.good(Math.min(S.streak, 10)); buzz(20);
  } else {
    if (half) pts = 40 * c.lvl; else { S.lives--; sfx.bad(); buzz([60, 40, 60]); }
    S.streak = 0; S.wrong.push({ c, kind });
    if (!save.mistakes.includes(c.id)) save.mistakes.push(c.id);
    save.fixed[c.id] = 0;
    // they come back later in the shift
    if (S.mode !== "daily" && !S.back && (S.mode === "rush" || S.deck.length < 13)) { S.deck.splice(Math.min(S.i + 4, S.deck.length), 0, c); S.retry.add(c.id); }
  }
  S.score += pts;
  const xp = good ? c.lvl * 10 : half ? c.lvl * 5 : 2; save.xp += xp; S.xp += xp;
  persist();

  if (c.danger) c.danger.forEach(d => mark(d, "caught"));
  $("slip").classList.remove("in"); $("slip").classList.add("tight"); $("slip").insertAdjacentHTML("beforeend", `<div class="stamp ${col}">${good ? (c.type === "script" ? (c.danger ? "Stopped" : "Dispensed") : "Correct") : half ? "Half right" : kind === "late" ? "Too slow" : "Error"}</div>`);
  const bang = c.danger && ["missed", "late", "wrongspot"].includes(kind);
  face(good || half ? "happy" : bang ? "shock" : "sad", good ? "happy" : "huff");
  $("say").textContent = good ? pick(HAPPY) : half ? "So... do I take it or not?" : kind === "late" ? "Hello? I've been waiting AGES." : bang ? "Lovely, thanks! See you next month." : pick(SAD);
  if (c.pair && (bang || good)) { FX.pairStart({ pair: [...c.pair, true] }); requestAnimationFrame(() => FX.pairResolve(!bang)); setTimeout(() => { if (S && S.cur === c) FX.pairClear(); }, 2600); }

  const over = S.mode === "rush" && S.lives <= 0, last = S.mode !== "rush" && S.i + 1 >= S.deck.length;
  const fix = c.type === "question" ? c.ok : c.danger ? c.acts[0] : "";
  $("foot").innerHTML = `<div class="result ${col}"><div class="r-top"><b>${title}</b>${pts ? `<span>+${pts}</span>` : ""}</div>` +
    (bang && c.comeback ? `<p class="comeback">${esc(c.comeback)}</p>` : "") +
    (!good && fix ? `<p class="fix">${icon("check")}<span>${esc(fix)}</span></p>` : "") + `<p class="pearl">${esc(c.pearl)}</p></div>` +
    `<button class="big primary mid" id="btnNext">${over || last ? "See my results" : "Next patient"}</button>`;
  $("btnNext").onclick = next; $("foot").scrollTop = 0;
  S.readyAt = performance.now() + 350; // a double tap can't skip the pearl
  hud();
}
function next() {
  if (!S || S.phase !== "done" || performance.now() < S.readyAt) return;
  S.i++;
  if (S.mode === "rush" && S.lives <= 0) return end();
  deal();
}

const HELLO = ["Quick one for you.", "Have you got a minute?", "Can I ask you something?", "You look like you'd know.", "I won't keep you long."];
const HAPPY = ["You're a lifesaver!", "Best pharmacist in town.", "I'm telling everyone about you.", "Can I have you as my GP?", "Bless you, love.", "Five stars, no notes."];
const SAD = ["I'm writing to my MP.", "I'll just Google it next time.", "That's not what the internet said.", "Can I speak to the manager?", "My cat knows more than you."];
const JOKES = [
  "Why did the pharmacist go to art school? To learn to draw up prescriptions 🎨",
  "I told a joke about paracetamol. It didn't go down well... it went down in 30 minutes ⏱️",
  "My favourite exercise? Running out of stock 🏃",
  "What's a pharmacist's favourite TV show? Breaking Bad... for legal reasons, no 🙅",
  "Sore throat? Have you tried NOT licking the PIN pad 🤔",
  "I'm a pill. My personality is 'take me with food' 🍽️",
  "Knock knock. Who's there? Owing. Owing who? Owing you since Tuesday 📦",
  "Why are pharmacists great at parties? They know all the best mixers... and the interactions 🍸",
  "My love language is a correctly written CD prescription 💌",
  "Tap me again and I'll report it on Yellow Card 🟨"
];
const POKES = ["'Oi! Personal space!' 😤", "'Is it ready yet?' ⏰", "'I only want a bag' 🛍️", "'Do you do ear piercing?' 👂", "'My doctor said you'd know' 🤷"];
function setPip(cls) { document.querySelectorAll("[data-pip]").forEach(p => { p.classList.remove("sad", "jump", "wow", "scream"); if (cls) { void p.offsetWidth; p.classList.add(cls); } }); }
function toast(msg) { const t = $("toast"); t.textContent = msg; t.classList.remove("show"); void t.offsetWidth; t.classList.add("show"); }

// ---------- end ----------
const got = () => S.wrong.filter(w => w.kind === "missed" || w.kind === "late" || w.kind === "wrongspot").filter(w => w.c.danger);
function headline() {
  const through = got();
  if (!S.dangers) return `You got ${S.right} of ${S.answered} right.`;
  return `You stopped ${S.caught} of ${S.dangers} dangerous script${S.dangers > 1 ? "s" : ""}.` + (through.length ? ` ${through[through.length - 1].c.comeback}` : " Nobody was harmed.");
}
function end() {
  clearInterval(S.timer); save.played++;
  let best = false; const n = todayNo(), beat = challengeScore();
  if (S.mode === "daily" && !save.daily[n]) save.daily[n] = { grid: S.marks.join(""), score: S.score, right: S.right, combo: S.bestStreak };
  if (S.mode === "rush" && S.score > save.best) { best = save.best > 0 || S.right >= 3; save.best = S.score; }
  persist(); show("result");
  $("rTitle").textContent = S.mode === "daily" ? `Daily Shift #${n}` : S.mode === "practice" ? "Practice complete" : beat && S.score > beat ? `You beat ${beat.toLocaleString()}!` : best ? "New personal best!" : "Shift over";
  $("rStory").textContent = headline();
  $("rMarks").innerHTML = S.marks.slice(-24).map(m => `<i class="${m}"></i>`).join("");
  const acc = S.answered ? Math.round(100 * S.right / S.answered) : 0;
  $("rStats").innerHTML = `<div><b>${S.score.toLocaleString()}</b>score</div><div><b>${S.right}/${S.answered}</b>right</div><div><b>${acc}%</b>accuracy</div><div><b>${S.bestStreak}</b>best run</div>`;
  $("rCareer").innerHTML = careerBar(S.xp);
  $("btnShare").style.display = S.mode === "practice" ? "none" : "";
  $("rNext").textContent = S.mode === "daily" ? `Next Daily Shift in ${untilTomorrow()}` : S.mode === "rush" && save.best > S.score ? `${(save.best - S.score).toLocaleString()} points off your best` : "";
  const seen = new Set(), wrong = S.wrong.filter(w => !seen.has(w.c.id) && seen.add(w.c.id));
  $("rRecap").innerHTML = wrong.length ? `<h3>Take these home</h3>` + wrong.map(({ c }) => `<div class="item"><b>${esc(c.type === "script" ? c.name + ": " + (c.pair && c.danger ? c.pair.join(" + ") : c.items[0][0]) : c.who)}</b><span class="a">${esc(c.type === "question" ? c.ok : c.danger ? c.acts[0] : "Safe to hand out")}</span><p>${esc(c.pearl)}</p></div>`).join("") : "";
  $("result").scrollTop = 0;
  if (S.right && S.right === S.answered || best && S.right >= 5) { confetti(); sfx.win(); }
  setTimeout(() => { if ($("result").classList.contains("active")) celebrateLevel(); }, 1600);
}

function untilTomorrow() { const d = new Date(), t = new Date(d); t.setHours(24, 0, 0, 0); const m = Math.round((t - d) / 60000); return `${Math.floor(m / 60)}h ${m % 60}m`; }
function challengeScore() { const v = parseInt(new URLSearchParams(location.search).get("beat"), 10); return v > 0 && v < 1e7 ? v : 0; }
function shareText() {
  const base = location.href.split("#")[0].split("?")[0], url = S.mode === "rush" ? `${base}?beat=${S.score}` : base;
  const grid = S.marks.slice(-15).map(m => ({ g: "🟩", y: "🟨", r: "🟥" }[m])).join("");
  return `💊 Script Happens ${S.mode === "daily" ? "#" + todayNo() + " " + S.right + "/" + DAILY_LEN : "Rush Hour " + S.score.toLocaleString()}\n${grid}\n${headline().replace(/^You/, "I")}\n${url}`;
}
async function share() {
  const text = shareText();
  try { if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { if (e && e.name === "AbortError") return; }
  try { await navigator.clipboard.writeText(text); const l = $("btnShare").querySelector(".lbl"), o = l.textContent; l.textContent = "Copied. Paste it in your group chat"; setTimeout(() => l.textContent = o, 2200); }
  catch { prompt("Copy your score:", text); }
}

// ---------- stats ----------
function renderStats() {
  const cats = Object.entries(save.cat).sort((a, b) => b[1].total - a[1].total);
  const days = Object.keys(save.daily).length;
  let html = `<div class="career">${careerBar()}</div><div class="rstats"><div><b>${save.played}</b>shifts played</div><div><b>${save.best.toLocaleString()}</b>Rush best</div><div><b>${days}</b>daily shifts</div><div><b>${streakDays()}</b>day streak</div><div><b>${save.seen.length}/${ALL.length}</b>cases seen</div><div><b>${save.mistakes.length}</b>to revise</div></div>`;
  if (!cats.length) html += `<p class="tag">Play a shift to see your strengths and weak spots.</p>`;
  else {
    html += `<h3 style="margin:12px 0 4px">Accuracy by topic</h3>`;
    html += cats.map(([k, v]) => { const p = Math.round(100 * v.right / v.total); return `<div class="bar">${esc(k)}: <b>${p}%</b> <small>(${v.right}/${v.total})</small><div class="t"><div class="f" style="width:${p}%"></div></div></div>`; }).join("");
    const weak = cats.filter(([, v]) => v.total >= 3).sort((a, b) => a[1].right / a[1].total - b[1].right / b[1].total)[0];
    if (weak && weak[1].right < weak[1].total) html += `<p class="tag">Weakest topic: <b>${esc(weak[0])}</b>. Time to open the BNF</p>`;
  }
  $("statsBody").innerHTML = html;
}
function streakDays() { let n = todayNo(), s = 0; if (!save.daily[n]) n--; while (save.daily[n]) { s++; n--; } return s; }

function renderHome() {
  if (S) clearInterval(S.timer);
  const n = todayNo(), d = save.daily[n], beat = challengeScore(), st = streakDays();
  $("dailyLabel").textContent = d ? `#${n} done: ${d.right}/${DAILY_LEN}. Next in ${untilTomorrow()}` : `#${n}. Ten patients, the same for everyone`;
  $("rushLabel").textContent = save.best ? `Beat your best: ${save.best.toLocaleString()}` : "Three strikes and you're out";
  $("challenge").textContent = beat ? `A mate scored ${beat.toLocaleString()} in Rush Hour. Beat them?` : "";
  $("challenge").classList.toggle("show", !!beat);
  $("pipSay").textContent = !save.played ? "Check each script. Tap what's dangerous, or hand it out if it's safe." : st > 1 ? `${st} days in a row! Tap me for a joke.` : "Back again? Good. Tap me for a joke.";
  $("career").style.display = save.played ? "" : "none";
  $("career").innerHTML = careerBar();
  show("home");
  celebrateLevel(); // in case they levelled up and quit mid-shift
}

// ---------- confetti ----------
function confetti() {
  const cv = $("confetti"), ctx = cv.getContext("2d");
  cv.width = innerWidth; cv.height = innerHeight;
  const COLS = ["#1fae9c", "#ffc94d", "#e2554a", "#7a9ed6"];
  const bits = Array.from({ length: 60 }, () => ({ x: Math.random() * cv.width, y: -20 - Math.random() * cv.height * 0.5, vx: (Math.random() - 0.5) * 4, vy: 2 + Math.random() * 4, r: Math.random() * 6, c: pick(COLS), s: 6 + Math.random() * 6 }));
  let f = 0; const tok = confId;
  (function draw() {
    if (tok !== confId) return;
    ctx.clearRect(0, 0, cv.width, cv.height);
    bits.forEach(b => { b.x += b.vx; b.y += b.vy; b.vy += 0.05; ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.r + f / 14); ctx.fillStyle = b.c; ctx.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2); ctx.restore(); });
    if (++f < 110) requestAnimationFrame(draw); else ctx.clearRect(0, 0, cv.width, cv.height);
  })();
}

// ---------- wiring ----------
$("btnDaily").onclick = () => start("daily");
$("btnRush").onclick = () => start("rush");
$("btnPractice").onclick = () => {
  const w = weakest(), nm = save.mistakes.length, chip = (t, l, c = "") => `<button class="chip ${c}" data-t="${esc(t)}">${esc(l)}</button>`;
  $("topics").innerHTML = (nm ? chip("mistakes", `My mistakes (${nm})`, "weak") : "") + (w ? chip("weak", `Weak spot: ${w}`, "weak") : "") + chip("all", "Everything") + chip("expert", "Expert only", "expert") + TOPICS.map(t => chip(t, t)).join("");
  $("topics").classList.toggle("show");
};
// tapping anywhere else closes the topic list
document.addEventListener("click", e => { if (!e.target.closest("#topics,#btnPractice")) $("topics").classList.remove("show"); });
$("topics").onclick = e => { const t = e.target.closest(".chip"); if (!t) return; S_topic = t.dataset.t; $("topics").classList.remove("show"); start("practice"); };
$("luGo").onclick = () => $("levelUp").classList.remove("show");
$("career").onclick = () => $("btnStats").click();
$("btnStats").onclick = () => { renderStats(); show("stats"); };
$("btnStatsBack").onclick = renderHome;
$("btnQuit").onclick = renderHome;
$("btnMute").onclick = () => { save.mute = !save.mute; persist(); hud(); };
$("btnShare").onclick = share;
$("btnAgain").onclick = () => start(S.mode);
$("btnHome").onclick = renderHome;
document.addEventListener("keydown", e => {
  if (!$("game").classList.contains("active") || !S || e.repeat) return;
  if (S.phase === "done") { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); next(); } return; }
  if (S.phase === "check" && e.key.toLowerCase() === "s") return check(null);
  const b = $("foot").querySelectorAll(".act")[+e.key - 1]; if (b) b.click();
});
// the clock stops while the tab is hidden
document.addEventListener("visibilitychange", () => { if (!S || !S.tMax || S.phase === "done" || !$("game").classList.contains("active")) return; if (document.hidden) clearInterval(S.timer); else runTimer(S.tLeft); });

// ---------- scene: shelves, parallax, Pip ----------
(function scene() {
  const root = document.documentElement;
  let raf = 0, tx = 0, ty = 0;
  const apply = () => { raf = 0; root.style.setProperty("--px", tx.toFixed(3)); root.style.setProperty("--py", ty.toFixed(3)); };
  window.setParallax = (x, y) => { tx = Math.max(-1, Math.min(1, x)); ty = Math.max(-1, Math.min(1, y)); if (!raf) raf = requestAnimationFrame(apply); };
  addEventListener("pointermove", e => {
    setParallax((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
    document.querySelectorAll("[data-pip]").forEach(p => {
      const r = p.getBoundingClientRect(); if (!r.width) return;
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), d = Math.hypot(dx, dy) || 1;
      p.style.setProperty("--ex", (dx / d * 3).toFixed(1) + "px"); p.style.setProperty("--ey", (dy / d * 3).toFixed(1) + "px");
    });
  });
  addEventListener("deviceorientation", e => { if (e.gamma != null) setParallax(e.gamma / 30, (e.beta - 45) / 30); });
  let j = 0;
  $("pipHome").querySelector(".pip").onclick = () => { $("pipSay").textContent = JOKES[j++ % JOKES.length]; setPip("jump"); sfx.good(j % 5); };
  $("patient").onclick = () => { if (!S || S.phase === "done") return; $("say").textContent = pick(POKES); face("", "huff"); };
})();

window.__muted = () => save.mute;
window.__game = { start, check, next, todayNo, get state() { return S; } }; // test hook
renderHome();
})();
