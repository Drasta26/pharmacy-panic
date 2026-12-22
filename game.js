(() => {
"use strict";
const $ = id => document.getElementById(id);
const CARDS = window.CARDS, CHAOS = window.CHAOS, PRAISE = window.PRAISE, ROAST = window.ROAST;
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
save.seen = save.seen || [];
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

// ---------- ranks ----------
const RUSH_RANKS = [
  [0, "Dispensary Liability", "🫠"], [600, "Clueless Fresher", "🐣"], [1500, "Pre-reg Padawan", "🧑‍🎓"],
  [3000, "Newly Qualified & Nervous", "😅"], [5000, "Locum Legend", "🦸"], [8000, "Clinical Ninja", "🥷"],
  [12000, "Superintendent Overlord", "👑"]
];
const DAILY_RANKS = [
  [0, "Please step away from the dispensary", "🫠"], [4, "Pre-reg Padawan", "🧑‍🎓"], [6, "Safe Pair of Hands", "🙌"],
  [8, "Locum Legend", "🦸"], [10, "Flawless Pharmacist", "👑"]
];
// Career: permanent progress across every mode. Harder cards earn more XP.
const CAREER = [
  [0, "Fresher", "🐣"], [100, "Pharmacy Student", "🎒"], [300, "Trainee Pharmacist", "🧑‍🎓"], [700, "Newly Qualified", "🥼"],
  [1300, "Safe Pair of Hands", "🙌"], [2200, "Clinical Pharmacist", "🩺"], [3500, "Independent Prescriber", "✍️"],
  [5500, "Consultant Pharmacist", "🎓"], [8000, "Chief Pharmacist", "👑"]
];
const careerLevel = xp => { let n = 0; CAREER.forEach((c, i) => { if (xp >= c[0]) n = i; }); return n; };
if (save.level == null) save.level = careerLevel(save.xp);
const rankFor = (table, v) => { let r = table[0]; for (const t of table) if (v >= t[0]) r = t; return r; };

// ---------- state ----------
let S = null;
let S_topic = "all";
const TOPICS = [...new Set(CARDS.map(c => c.cat))];
function weakest() {
  const cats = Object.entries(save.cat).filter(([, v]) => v.total >= 3);
  if (!cats.length) return null;
  return cats.sort((a, b) => a[1].right / a[1].total - b[1].right / b[1].total)[0][0];
}

function careerBar(gained = 0) {
  const n = careerLevel(save.xp), [from, name, icon] = CAREER[n], nextUp = CAREER[n + 1];
  const pct = nextUp ? Math.round(100 * (save.xp - from) / (nextUp[0] - from)) : 100;
  return `<span class="c-ico">${icon}</span><div class="c-main"><div class="c-top"><b>Level ${n + 1} · ${name}</b>${gained ? `<em>+${gained} XP</em>` : ""}</div>` +
    `<div class="c-track"><div style="width:${pct}%"></div></div><small>${nextUp ? `${nextUp[0] - save.xp} XP to ${nextUp[1]}` : "Top of the profession"}</small></div>`;
}
function celebrateLevel() {
  const n = careerLevel(save.xp);
  if (n <= save.level) return;
  save.level = n; persist();
  $("luIcon").textContent = CAREER[n][2];
  $("luLevel").textContent = `Level ${n + 1}`;
  $("luName").textContent = CAREER[n][1];
  $("levelUp").classList.add("show");
  $("luGo").focus();
  confetti(); sfx.win(); buzz([30, 40, 30, 40, 60]);
}

function buildDeck(mode) {
  if (mode === "daily") {
    const r = rnd(todayNo() * 7919 + 17);
    const by = l => shuffle(CARDS.filter(c => c.lvl === l), r);
    const deck = [...by(1).slice(0, 4), ...by(2).slice(0, 4), ...by(3).slice(0, 2)];
    return deck.map(c => ({ c, flip: r() < 0.5 }));
  }
  if (mode === "practice") {
    let pool = S_topic === "mistakes" ? CARDS.filter(c => save.mistakes.includes(c.id)) : S_topic === "weak" ? CARDS.filter(c => c.cat === weakest()) : S_topic === "expert" ? CARDS.filter(c => c.lvl === 3) : S_topic === "all" ? CARDS : CARDS.filter(c => c.cat === S_topic);
    if (!pool.length) pool = CARDS;
    return shuffle(pool).slice(0, 10).map(c => ({ c, flip: Math.random() < 0.5 }));
  }
  // rush: easy first, then mix everything, endless reshuffle
  const easy = shuffle(CARDS.filter(c => c.lvl === 1)).slice(0, 5);
  const rest = shuffle(CARDS.filter(c => !easy.includes(c)));
  return [...easy, ...rest].map(c => ({ c, flip: Math.random() < 0.5 }));
}

function start(mode) {
  S = { mode, deck: buildDeck(mode), i: 0, score: 0, streak: 0, bestStreak: 0, lives: 3, right: 0, xp: 0, answered: 0,
        rank: null, grid: [], wrong: [], chaos: shuffle(CHAOS), minutes: 9 * 60, locked: false, timer: null, tLeft: 0, tMax: 0, cleared: 0 };
  show("game");
  $("sheet").classList.remove("show");
  renderHud();
  nextCard();
}

function timeLimit() {
  if (S.mode === "practice") return 0;
  if (S.mode === "daily") return 20;
  return Math.max(8, 16 - Math.floor(S.answered / 5)); // speeds up as the shift gets busier
}

function renderHud() {
  const h = Math.floor(S.minutes / 60), m = S.minutes % 60;
  const ampm = h >= 12 ? "PM" : "AM", h12 = ((h + 11) % 12) + 1;
  $("clock").textContent = `🕘 ${h12}:${String(m).padStart(2, "0")} ${ampm}`;
  const len = S.mode === "daily" ? DAILY_LEN : 10;
  $("lives").innerHTML = S.mode === "rush" ? "⚖️".repeat(S.lives) + "<span style='opacity:.25'>⚖️</span>".repeat(3 - S.lives)
    : `<span class="dots">${S.grid.join("")}${"⬜".repeat(Math.max(0, len - S.grid.length))}</span>`;
  $("score").textContent = S.score.toLocaleString();
  const mult = multiplier();
  $("combo").textContent = S.streak >= 3 ? `🔥 x${mult} combo ${S.streak}` : "";
  $("btnMute").textContent = save.mute ? "🔇" : "🔊";
}
const multiplier = () => Math.min(5, 1 + Math.floor(S.streak / 3));

function nextCard() {
  if (S.mode !== "rush" && S.i >= S.deck.length) return end();
  if (S.mode === "rush" && S.i >= S.deck.length) { S.deck = S.deck.concat(buildDeck("rush")); }
  const { c, flip } = S.deck[S.i];
  S.cur = { c, flip, left: flip ? c.no : c.ok, right: flip ? c.ok : c.no, correctSide: flip ? "R" : "L" };
  $("cardCat").textContent = c.cat;
  $("cardEmoji").innerHTML = window.FX ? FX.personFor(c) : c.emoji;
  window.__watchAvoid = [...(c.pair ? c.pair.slice(0, 2) : []), ...(c.text + " " + c.who).split(/[^A-Za-z]+/).filter(w => w.length > 4)];
  $("cardWho").textContent = c.who;
  $("cardText").textContent = c.text;
  $("optL").textContent = S.cur.left; $("optR").textContent = S.cur.right;
  $("stampL").textContent = S.cur.left; $("stampR").textContent = S.cur.right;
  const card = $("card");
  card.className = "card" + (S.mode === "rush" && S.lives === 1 ? " lastlife" : "");
  $("react").classList.remove("show");
  $("reactSay").classList.remove("show");
  const pe = $("cardEmoji"); pe.className = "p-emoji"; void pe.offsetWidth; pe.classList.add("walk");
  window.FX && FX.pairStart(c);
  if (c.pair) $("cardCat").textContent = "⚠️ Interaction?";
  setPip("");
  $("qPeople").textContent = "🧍"; S.crowd = 1; card.style.transform = ""; card.style.opacity = "";
  void card.offsetWidth; card.classList.add("enter");
  // queue chaos every few cards for flavour
  const ch = $("chaos");
  if (S.i > 0 && Math.random() < 0.45) { ch.textContent = S.chaos.length ? S.chaos.pop() : pick(CHAOS); ch.classList.add("show"); }
  else ch.classList.remove("show");
  S.locked = false;
  document.querySelector(".hint").textContent = !save.played && S.i < 2 ? "👆 swipe ← → or tap an answer" : "swipe ← or →";
  S.tMax = S.tLeft = timeLimit();
  if (S.tMax) startTimer(); else { window.FX && FX.pairProgress(0.5); clearInterval(S.timer); $("timerBar").style.width = "100%"; $("timerNum").textContent = "∞"; }
  renderHud();
}

function startTimer(resume) {
  clearInterval(S.timer);
  const bar = $("timerBar"), total = S.tMax * 1000, startLeft = resume ? S.tLeft * 1000 : total, t0 = performance.now() - (total - startLeft);
  let lastSec = S.tMax;
  S.timer = setInterval(() => {
    const left = Math.max(0, total - (performance.now() - t0));
    S.tLeft = left / 1000;
    const pct = left / total;
    bar.style.width = (pct * 100) + "%";
    bar.style.backgroundPosition = ((1 - pct) * 100) + "% 0";
    const sec = Math.ceil(S.tLeft);
    $("timerNum").textContent = sec + "s";
    window.FX && FX.pairProgress(1 - pct);
    const crowd = 1 + Math.floor((1 - pct) * 7);
    if (crowd !== S.crowd) { S.crowd = crowd; $("qPeople").textContent = QUEUE.slice(0, crowd).join(""); }
    if (sec <= 3 && sec < lastSec) sfx.tick();
    lastSec = sec;
    if (left <= 0) { clearInterval(S.timer); choose(null); }
  }, 50);
}

function choose(side) {
  if (S.locked) return;
  S.locked = true; clearInterval(S.timer);
  const { c, correctSide } = S.cur;
  const right = side === correctSide;
  const card = $("card");
  // fly card away
  card.classList.add("fly");
  const dir = side === "L" ? -1 : side === "R" ? 1 : 0;
  card.style.transform = dir ? `translateX(${dir * 140}%) rotate(${dir * 25}deg)` : "translateY(120%)";
  card.style.opacity = "0";
  sfx.swoosh();

  S.answered++; S.i++; S.minutes += S.mode === "daily" ? 54 : 18;
  const cs = save.cat[c.cat] = save.cat[c.cat] || { right: 0, total: 0 };
  cs.total++;
  if (!save.seen.includes(c.id)) save.seen.push(c.id);
  let gained = 0;
  const xp = right ? c.lvl * 10 : 2; // a wrong answer still teaches a pearl
  save.xp += xp; S.xp += xp;
  if (right) {
    S.streak++; S.right++; cs.right++;
    save.mistakes = save.mistakes.filter(id => id !== c.id);
    if (S.mode === "rush" && S.streak % 10 === 0 && S.lives < 3) { S.lives++; setTimeout(() => toast("☕ Coffee break! +1 ⚖️ life back"), 500); }
    S.bestStreak = Math.max(S.bestStreak, S.streak);
    gained = Math.round((100 + (S.tMax ? 50 * (S.tLeft / S.tMax) : 0)) * multiplier());
    S.score += gained;
    S.grid.push("🟩");
    sfx.good(Math.min(S.streak, 10)); buzz(20);
    const sc = $("score").parentElement; sc.classList.remove("bump"); void sc.offsetWidth; sc.classList.add("bump");
    if (S.streak === 3 || S.streak === 6 || S.streak === 10 || S.streak === 15) { toast(`🔥 ${S.streak} streak! x${multiplier()}`); buzz([20, 40, 20]); }
  } else {
    S.streak = 0; S.lives--;
    S.grid.push(side ? "🟥" : "⏰");
    S.wrong.push(c);
    if (!save.mistakes.includes(c.id)) save.mistakes.push(c.id);
    sfx.bad(); buzz([60, 40, 60]);
    $("deck").classList.remove("shake"); void $("deck").offsetWidth; $("deck").classList.add("shake");
  }
  flash(right ? "good" : "bad");
  $("reactSay").textContent = right ? pick(HAPPY) : side ? pick(SAD) : "'Hello?? I've been waiting AGES' 😤";
  const rs = $("reactSay"); rs.classList.remove("show"); void rs.offsetWidth; rs.classList.add("show");
  const pe = $("cardEmoji"); pe.className = "p-emoji"; void pe.offsetWidth; pe.classList.add(right ? "happy" : "cross");
  if (window.FX) { pe.innerHTML = FX.personFor(c, right ? "happy" : c.pair && c.pair[2] ? "shock" : "sad"); FX.cycleWatch(window.__watchAvoid || []); }
  setPip(right ? "jump" : "sad");
  if (window.FX && c.pair) { FX.pairResolve(right); if (!right && c.pair[2]) setTimeout(() => setPip("scream"), 260); }
  $("reactEmoji").textContent = right ? pick(["😍", "🥳", "🙌", "😎", "💚"]) : side ? pick(["💀", "😵", "🚑", "🤦", "😱"]) : "🐌";
  $("reactPts").textContent = right ? `+${gained}` : S.mode === "rush" ? "-⚖️" : "";
  const rc = $("react"); rc.classList.remove("show"); void rc.offsetWidth; rc.classList.add("show");
  persist();
  renderHud();

  // feedback sheet
  const v = $("verdict");
  v.className = "verdict " + (right ? "good" : "bad");
  v.textContent = right ? `✅ Correct! +${gained}` : side ? "❌ Not quite" : "⏰ Too slow!";
  $("quip").textContent = right ? pick(PRAISE) : side ? (c.roast && Math.random() < 0.7 ? c.roast : pick(ROAST)) : "The queue ate you alive 🐌";
  $("qrecap").innerHTML = `${esc(c.text)}<br><b>✔ ${esc(c.ok)}</b>`;
  $("pearl").textContent = c.pearl;
  $("pearlTopic").textContent = "🎓 " + c.cat;
  checkRankUp();
  const over = S.mode === "rush" && S.lives <= 0;
  const last = S.mode !== "rush" && S.i >= S.deck.length;
  if (S.mode === "rush" && S.lives === 1 && !right) setTimeout(() => toast("⚠️ Last strike! The GPhC is watching"), 300);
  $("btnNext").textContent = over ? "😵 See my results" : last ? "🏁 Finish shift" : "Next patient ▶";
  $("sheet").scrollTop = 0;
  setTimeout(() => $("sheet").classList.add("show"), c.pair && !right ? 1500 : 650);
}

function next() {
  if (!S || !$("sheet").classList.contains("show")) return;
  $("sheet").classList.remove("show");
  window.FX && FX.pairClear();
  if (S.mode === "rush" && S.lives <= 0) return end();
  if (S.mode === "rush" && S.right && S.right % 10 === 0 && S.right !== S.cleared) { S.cleared = S.right; toast("📈 Promotion! Shift gets faster"); }
  setTimeout(nextCard, 150);
}

const HAPPY = ["'You're a lifesaver!' 🥹", "'Best pharmacist in town!' ⭐", "'I'm telling everyone about you' 📣", "'Can I have you as my GP?' 😂", "'Bless you, love' 💐", "'Five stars, no notes' ✨"];
const SAD = ["'I'm writing to my MP' ✉️", "'I'll just Google it next time' 📱", "'That's not what the internet said' 🙄", "'Can I speak to the manager?' 💅", "'I'm going to Boots' 🚶", "'My cat knows more than you' 🐈"];
const QUEUE = ["🧍", "🧍‍♀️", "👵", "🧑‍🦯", "👨‍🍼", "🧔", "💁", "🙋‍♂️"];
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
function checkRankUp() {
  if (S.mode !== "rush") return;
  const r = rankFor(RUSH_RANKS, S.score);
  if (S.rank && r[0] > S.rank[0]) { setTimeout(() => { toast(`🎖️ Promoted: ${r[1]} ${r[2]}`); sfx.win(); buzz([30, 30, 30]); }, 450); }
  S.rank = r;
}
function toast(msg) { const t = $("toast"); t.textContent = msg; t.classList.remove("show"); void t.offsetWidth; t.classList.add("show"); }

// ---------- end ----------
function end() {
  clearInterval(S.timer);
  save.played++;
  const daily = S.mode === "daily";
  let rank, newBest = false;
  if (daily) {
    rank = rankFor(DAILY_RANKS, S.right);
    const n = todayNo();
    if (!save.daily[n]) {
      save.daily[n] = { grid: S.grid.join(""), score: S.score, right: S.right, combo: S.bestStreak };
    }
  } else if (S.mode === "practice") {
    rank = rankFor(DAILY_RANKS, S.right);
  } else {
    rank = rankFor(RUSH_RANKS, S.score);
    if (S.score > save.best) { save.best = S.score; newBest = S.right >= 5; }
  }
  persist();
  show("result");
  $("rEmoji").textContent = rank[2];
  const beat = challengeScore();
  $("rTitle").textContent = daily ? `Daily Shift #${todayNo()} done!` : S.mode === "practice" ? "Practice complete 📚"
    : beat && S.score > beat ? `😤 You beat your mate's ${beat.toLocaleString()}!` : newBest ? "🎉 New personal best!" : "You've been struck off! 😵";
  $("rNext").textContent = daily ? `Next Daily Shift in ${untilTomorrow()} ⏳` : S.mode === "rush" && save.best > S.score ? `${(save.best - S.score).toLocaleString()} points off your best. One more go? 👀` : "";
  $("btnShare").style.display = S.mode === "practice" ? "none" : "";
  $("rRank").textContent = `${rank[1]}`;
  $("rCareer").innerHTML = careerBar(S.xp);
  $("rGrid").textContent = S.grid.slice(-20).join("");
  const acc = S.answered ? Math.round(100 * S.right / S.answered) : 0;
  $("rStats").innerHTML =
    `<div><b>${S.score.toLocaleString()}</b>score</div>` +
    `<div><b>${S.right}/${S.answered}</b>patients saved</div>` +
    `<div><b>${acc}%</b>accuracy</div>` +
    `<div><b>🔥 ${S.bestStreak}</b>best combo</div>`;
  const seen = new Set();
  const wrong = S.wrong.filter(c => !seen.has(c.id) && seen.add(c.id));
  $("rRecap").open = false;
  $("rRecap").innerHTML = wrong.length
    ? `<summary>📚 Learn from your ${wrong.length} near-miss${wrong.length > 1 ? "es" : ""} (tap to open) ▾</summary>` + wrong.map(c =>
        `<div class="item"><b>${esc(c.who)}:</b> ${esc(c.text)}<br><span class="a">✔ ${esc(c.ok)}</span><br>${esc(c.pearl)}</div>`).join("")
    : `<summary>🏆 Zero mistakes. Your patients are very lucky.</summary>`;
  if ((S.mode !== "rush" && S.right >= 8) || newBest || (beat && S.score > beat)) { confetti(); sfx.win(); }
  setTimeout(() => { if ($("result").classList.contains("active")) celebrateLevel(); }, 900);
}
const esc = s => String(s).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));

function untilTomorrow() { const d = new Date(), t = new Date(d); t.setHours(24, 0, 0, 0); const m = Math.round((t - d) / 60000); return `${Math.floor(m / 60)}h ${m % 60}m`; }
function challengeScore() { const v = parseInt(new URLSearchParams(location.search).get("beat"), 10); return v > 0 && v < 1e7 ? v : 0; }
function shareText() {
  const base = location.href.split("#")[0].split("?")[0];
  const url = S.mode === "rush" ? `${base}?beat=${S.score}` : base;
  if (S.mode === "daily") {
    const r = rankFor(DAILY_RANKS, S.right);
    return `💊 Script Happens #${todayNo()} ${S.right}/${DAILY_LEN}\n${S.grid.join("")}\n${r[2]} ${r[1]}\n${url}`;
  }
  const r = rankFor(RUSH_RANKS, S.score);
  return `💊 Script Happens: Rush Hour\n${r[2]} ${r[1]} · ${S.score.toLocaleString()} pts · 🔥${S.bestStreak}\n${S.grid.slice(-15).join("")}\nBeat me 👀 ${url}`;
}
async function share() {
  const text = shareText();
  try { if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { if (e && e.name === "AbortError") return; }
  try { await navigator.clipboard.writeText(text); toastResult("✅ Copied! Paste it in your group chat"); }
  catch { prompt("Copy your score:", text); }
}
function toastResult(msg) { const b = $("btnShare"); const l = b.querySelector(".lbl"), o = l.textContent; l.textContent = msg; setTimeout(() => l.textContent = o, 2200); }

// ---------- stats ----------
function renderStats() {
  const cats = Object.entries(save.cat).sort((a, b) => b[1].total - a[1].total);
  const days = Object.keys(save.daily).length;
  let html = `<div class="career">${careerBar()}</div><div class="rstats"><div><b>${save.played}</b>shifts played</div><div><b>${save.best.toLocaleString()}</b>Rush best</div><div><b>${days}</b>daily shifts</div><div><b>${streakDays()}🔥</b>day streak</div><div><b>${save.seen.length}/${CARDS.length}</b>cards discovered</div><div><b>${save.mistakes.length}</b>to revise</div></div>`;
  if (!cats.length) html += `<p class="tag">Play a shift to see your strengths and weak spots.</p>`;
  else {
    html += `<h3 style="margin:12px 0 4px">Accuracy by topic</h3>`;
    html += cats.map(([k, v]) => { const p = Math.round(100 * v.right / v.total); return `<div class="bar">${esc(k)}: <b>${p}%</b> <small>(${v.right}/${v.total})</small><div class="t"><div class="f" style="width:${p}%"></div></div></div>`; }).join("");
    const weak = cats.filter(([, v]) => v.total >= 3).sort((a, b) => a[1].right / a[1].total - b[1].right / b[1].total)[0];
    if (weak && weak[1].right < weak[1].total) html += `<p class="tag">Weakest topic: <b>${esc(weak[0])}</b>. Time to open the BNF 📘</p>`;
  }
  $("statsBody").innerHTML = html;
}
function streakDays() { let n = todayNo(), s = 0; if (!save.daily[n]) n--; while (save.daily[n]) { s++; n--; } return s; }

function renderHome() {
  const n = todayNo(), d = save.daily[n];
  $("dailyLabel").textContent = d ? `#${n} done: ${d.right}/${DAILY_LEN} ✓ (replay for practice)` : `#${n} · 10 patients, same for everyone`;
  const beat = challengeScore();
  $("challenge").textContent = beat ? `⚔️ A mate scored ${beat.toLocaleString()} in Rush Hour. Can you beat them?` : "";
  $("challenge").classList.toggle("show", !!beat);
  if (!d) $("dailyLabel").textContent += "";
  else $("dailyLabel").textContent = `#${n} done: ${d.right}/${DAILY_LEN} ✓ · next in ${untilTomorrow()}`;
  const st = streakDays();
  $("streakBox").textContent = st ? `🔥 ${st}-day streak${save.best ? ` · 🏆 Best ${save.best.toLocaleString()}` : ""}` : save.best ? `🏆 Best ${save.best.toLocaleString()}` : "";
  // new players see how to play; everyone else sees their career
  $("howTo").style.display = save.played ? "none" : "";
  $("career").style.display = save.played ? "" : "none";
  $("career").innerHTML = careerBar();
  show("home");
  celebrateLevel(); // in case they levelled up and quit mid-shift
}

// ---------- swipe ----------
(function swipe() {
  const card = $("card"); let x0 = null, y0 = 0, dx = 0;
  const thr = () => Math.min(110, card.offsetWidth * 0.28);
  const setStamps = () => {
    const p = Math.min(1, Math.abs(dx) / thr());
    $("stampL").style.opacity = dx < 0 ? p : 0; $("stampR").style.opacity = dx > 0 ? p : 0;
  };
  card.addEventListener("pointerdown", e => { if (e.target.closest("button")) return; if (S && !S.locked) { x0 = e.clientX; y0 = e.clientY; dx = 0; card.setPointerCapture(e.pointerId); card.classList.remove("enter"); } });
  card.addEventListener("pointermove", e => {
    if (x0 === null) return; dx = e.clientX - x0;
    card.style.transform = `translateX(${dx}px) rotate(${dx / 14}deg)`; setStamps();
    window.setParallax && setParallax(-dx / 120, 0);
  });
  const up = () => {
    if (x0 === null) return; x0 = null;
    if (Math.abs(dx) > thr()) choose(dx < 0 ? "L" : "R");
    else { card.style.transition = "transform .2s"; card.style.transform = ""; setTimeout(() => card.style.transition = "", 200); }
    dx = 0; setStamps();
  };
  card.addEventListener("pointerup", up); card.addEventListener("pointercancel", up);
})();

// ---------- confetti ----------
function confetti() {
  const cv = $("confetti"), ctx = cv.getContext("2d");
  cv.width = innerWidth; cv.height = innerHeight;
  const bits = Array.from({ length: 70 }, () => ({ x: Math.random() * cv.width, y: -20 - Math.random() * cv.height * 0.5, vx: (Math.random() - 0.5) * 4, vy: 2 + Math.random() * 4, r: Math.random() * 6, e: pick(["💊", "🎉", "⭐", "🟩", "🧪"]), s: 14 + Math.random() * 12 }));
  let f = 0; const tok = confId;
  (function draw() {
    if (tok !== confId) return;
    ctx.clearRect(0, 0, cv.width, cv.height);
    bits.forEach(b => { b.x += b.vx; b.y += b.vy; b.vy += 0.05; ctx.font = b.s + "px serif"; ctx.fillText(b.e, b.x, b.y); });
    if (++f < 150) requestAnimationFrame(draw); else ctx.clearRect(0, 0, cv.width, cv.height);
  })();
}

// ---------- wiring ----------
$("btnDaily").onclick = () => start("daily");
$("btnRush").onclick = () => start("rush");
$("btnPractice").onclick = () => {
  const w = weakest();
  const nm = save.mistakes.length;
  $("topics").innerHTML = (nm ? `<button class="chip weak" data-t="mistakes">🔁 Revise my mistakes (${nm})</button>` : "") + (w ? `<button class="chip weak" data-t="weak">🎯 My weak spot: ${esc(w)}</button>` : "") +
    `<button class="chip" data-t="all">🎲 Everything</button><button class="chip expert" data-t="expert">🧠 Expert only</button>` + TOPICS.map(t => `<button class="chip" data-t="${esc(t)}">${esc(t)}</button>`).join("");
  $("topics").classList.toggle("show");
};
// tapping anywhere else closes the topic list
document.addEventListener("click", e => { if (!e.target.closest("#topics,#btnPractice")) $("topics").classList.remove("show"); });
$("topics").onclick = e => { const t = e.target.closest(".chip"); if (!t) return; S_topic = t.dataset.t; $("topics").classList.remove("show"); start("practice"); };
function flash(kind) { const f = $("flash"); f.className = "flash"; void f.offsetWidth; f.className = "flash " + kind; }
$("luGo").onclick = () => $("levelUp").classList.remove("show");
$("career").onclick = () => $("btnStats").click();
$("btnStats").onclick = () => { renderStats(); show("stats"); };
$("btnStatsBack").onclick = renderHome;
$("optL").onclick = () => choose("L");
$("optR").onclick = () => choose("R");
$("btnNext").onclick = next;
$("btnQuit").onclick = () => { clearInterval(S.timer); renderHome(); };
$("btnMute").onclick = () => { save.mute = !save.mute; persist(); renderHud(); };
$("btnShare").onclick = share;
$("btnAgain").onclick = () => start(S.mode);
$("btnHome").onclick = renderHome;
document.addEventListener("keydown", e => {
  if (!$("game").classList.contains("active")) return;
  if ($("sheet").classList.contains("show")) { if (e.key === "Enter" || e.key === " " || e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); next(); } return; }
  if (e.key === "ArrowLeft") choose("L");
  if (e.key === "ArrowRight") choose("R");
});
// pause timer when tab hidden: count it as a quit to keep things fair and simple
document.addEventListener("visibilitychange", () => { if (document.hidden && S && !S.locked && $("game").classList.contains("active")) { clearInterval(S.timer); S.paused = true; } else if (!document.hidden && S && S.paused) { S.paused = false; startTimer(true); } });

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
  $("pipGame").onclick = () => { setPip("wow"); toast(pick(["You've got this! 💪", "Deep breaths. Check the BNF 📘", "Coffee break soon ☕", "The queue believes in you 🙏"])); };
  $("patient").onclick = () => { if (!S || S.locked) return; const rs = $("reactSay"); rs.textContent = pick(POKES); rs.classList.remove("show"); void rs.offsetWidth; rs.classList.add("show"); const pe = $("cardEmoji"); pe.className = "p-emoji"; void pe.offsetWidth; pe.classList.add("cross"); };
})();

window.__muted = () => save.mute;
window.__game = { start, choose, next, todayNo, get state() { return S; } }; // test hook
renderHome();
})();
