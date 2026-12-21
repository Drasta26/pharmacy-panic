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
const persist = () => { try { localStorage.setItem(STORE, JSON.stringify(save)); } catch {} };

// ---------- helpers ----------
const rnd = (seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; });
const shuffle = (arr, r = Math.random) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const todayNo = () => { const d = new Date(); return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - EPOCH) / 86400000) + 1; };
const show = id => { document.querySelectorAll(".screen").forEach(s => s.classList.remove("active")); $(id).classList.add("active"); };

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
const rankFor = (table, v) => { let r = table[0]; for (const t of table) if (v >= t[0]) r = t; return r; };

// ---------- state ----------
let S = null;

function buildDeck(mode) {
  if (mode === "daily") {
    const r = rnd(todayNo() * 7919 + 17);
    const by = l => shuffle(CARDS.filter(c => c.lvl === l), r);
    const deck = [...by(1).slice(0, 4), ...by(2).slice(0, 4), ...by(3).slice(0, 2)];
    return deck.map(c => ({ c, flip: r() < 0.5 }));
  }
  // rush: easy first, then mix everything, endless reshuffle
  const easy = shuffle(CARDS.filter(c => c.lvl === 1)).slice(0, 5);
  const rest = shuffle(CARDS.filter(c => !easy.includes(c)));
  return [...easy, ...rest].map(c => ({ c, flip: Math.random() < 0.5 }));
}

function start(mode) {
  S = { mode, deck: buildDeck(mode), i: 0, score: 0, streak: 0, bestStreak: 0, lives: 3, right: 0, answered: 0,
        grid: [], wrong: [], minutes: 9 * 60, locked: false, timer: null, tLeft: 0, tMax: 0, cleared: 0 };
  show("game");
  $("sheet").classList.remove("show");
  renderHud();
  nextCard();
}

function timeLimit() {
  if (S.mode === "daily") return 20;
  return Math.max(8, 16 - Math.floor(S.answered / 5)); // speeds up as the shift gets busier
}

function renderHud() {
  const h = Math.floor(S.minutes / 60), m = S.minutes % 60;
  const ampm = h >= 12 ? "PM" : "AM", h12 = ((h + 11) % 12) + 1;
  $("clock").textContent = `🕘 ${h12}:${String(m).padStart(2, "0")} ${ampm}`;
  $("lives").textContent = S.mode === "daily" ? `${S.i}/${DAILY_LEN}` : "⚖️".repeat(S.lives) + "▫️".repeat(3 - S.lives);
  $("score").textContent = S.score.toLocaleString();
  const mult = multiplier();
  $("combo").textContent = S.streak >= 3 ? `🔥 x${mult} combo ${S.streak}` : "";
  $("btnMute").textContent = save.mute ? "🔇" : "🔊";
}
const multiplier = () => Math.min(5, 1 + Math.floor(S.streak / 3));

function nextCard() {
  if (S.mode === "daily" && S.i >= DAILY_LEN) return end();
  if (S.mode === "rush" && S.i >= S.deck.length) { S.deck = S.deck.concat(buildDeck("rush")); }
  const { c, flip } = S.deck[S.i];
  S.cur = { c, flip, left: flip ? c.no : c.ok, right: flip ? c.ok : c.no, correctSide: flip ? "R" : "L" };
  $("cardCat").textContent = c.cat;
  $("cardEmoji").textContent = c.emoji;
  $("cardWho").textContent = c.who;
  $("cardText").textContent = c.text;
  $("optL").textContent = S.cur.left; $("optR").textContent = S.cur.right;
  $("stampL").textContent = S.cur.left; $("stampR").textContent = S.cur.right;
  const card = $("card");
  card.className = "card"; card.style.transform = ""; card.style.opacity = "";
  void card.offsetWidth; card.classList.add("enter");
  // queue chaos every few cards for flavour
  const ch = $("chaos");
  if (S.i > 0 && Math.random() < 0.45) { ch.textContent = pick(CHAOS); ch.classList.add("show"); }
  else ch.classList.remove("show");
  S.locked = false;
  S.tMax = S.tLeft = timeLimit();
  startTimer();
  renderHud();
}

function startTimer() {
  clearInterval(S.timer);
  const bar = $("timerBar"); const t0 = performance.now(); const total = S.tMax * 1000;
  let lastSec = S.tMax;
  S.timer = setInterval(() => {
    const left = Math.max(0, total - (performance.now() - t0));
    S.tLeft = left / 1000;
    const pct = left / total;
    bar.style.width = (pct * 100) + "%";
    bar.style.backgroundPosition = ((1 - pct) * 100) + "% 0";
    const sec = Math.ceil(S.tLeft);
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
  let gained = 0;
  if (right) {
    S.streak++; S.right++; cs.right++;
    S.bestStreak = Math.max(S.bestStreak, S.streak);
    gained = Math.round((100 + 50 * (S.tLeft / S.tMax)) * multiplier());
    S.score += gained;
    S.grid.push("🟩");
    sfx.good(Math.min(S.streak, 10)); buzz(20);
    const sc = $("score").parentElement; sc.classList.remove("bump"); void sc.offsetWidth; sc.classList.add("bump");
    if (S.streak === 3 || S.streak === 6 || S.streak === 10 || S.streak === 15) toast(`🔥 ${S.streak} streak! x${multiplier()}`);
  } else {
    S.streak = 0; S.lives--;
    S.grid.push(side ? "🟥" : "⏰");
    S.wrong.push(c);
    sfx.bad(); buzz([60, 40, 60]);
    $("deck").classList.remove("shake"); void $("deck").offsetWidth; $("deck").classList.add("shake");
  }
  persist();
  renderHud();

  // feedback sheet
  const v = $("verdict");
  v.className = "verdict " + (right ? "good" : "bad");
  v.textContent = right ? `✅ Correct! +${gained}` : side ? "❌ Not quite" : "⏰ Too slow!";
  $("quip").textContent = right ? pick(PRAISE) : (side ? pick(ROAST) : "The queue ate you alive 🐌") + `  ·  Answer: ${c.ok}`;
  $("pearl").textContent = c.pearl;
  const over = S.mode === "rush" && S.lives <= 0;
  const last = S.mode === "daily" && S.i >= DAILY_LEN;
  $("btnNext").textContent = over ? "😵 See my results" : last ? "🏁 Finish shift" : "Next patient ▶";
  setTimeout(() => $("sheet").classList.add("show"), 220);
}

function next() {
  if (!S || !$("sheet").classList.contains("show")) return;
  $("sheet").classList.remove("show");
  if (S.mode === "rush" && S.lives <= 0) return end();
  if (S.mode === "rush" && S.right && S.right % 10 === 0 && S.right !== S.cleared) { S.cleared = S.right; toast("📈 Promotion! Shift gets faster"); }
  setTimeout(nextCard, 150);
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
  } else {
    rank = rankFor(RUSH_RANKS, S.score);
    if (S.score > save.best) { save.best = S.score; newBest = S.score > 0; }
  }
  persist();
  show("result");
  $("rEmoji").textContent = rank[2];
  $("rTitle").textContent = daily ? `Daily Shift #${todayNo()} done!` : newBest ? "🎉 New personal best!" : "You've been struck off! 😵";
  $("rRank").textContent = `${rank[1]}`;
  $("rGrid").textContent = S.grid.join("");
  const acc = S.answered ? Math.round(100 * S.right / S.answered) : 0;
  $("rStats").innerHTML =
    `<div><b>${S.score.toLocaleString()}</b>score</div>` +
    `<div><b>${S.right}/${S.answered}</b>patients saved</div>` +
    `<div><b>${acc}%</b>accuracy</div>` +
    `<div><b>🔥 ${S.bestStreak}</b>best combo</div>` +
    (daily ? "" : `<div><b>${save.best.toLocaleString()}</b>personal best</div><div><b>${nextRankText()}</b>next rank</div>`);
  const seen = new Set();
  const wrong = S.wrong.filter(c => !seen.has(c.id) && seen.add(c.id));
  $("rRecap").innerHTML = wrong.length
    ? `<h3>📚 Learn from today's near-misses</h3>` + wrong.map(c =>
        `<div class="item"><b>${esc(c.who)}:</b> ${esc(c.text)}<br><span class="a">✔ ${esc(c.ok)}</span><br>${esc(c.pearl)}</div>`).join("")
    : `<h3>🏆 Zero mistakes. Your patients are very lucky.</h3>`;
  if ((daily && S.right >= 8) || newBest || rank === RUSH_RANKS[RUSH_RANKS.length - 1]) { confetti(); sfx.win(); }
}
const nextRankText = () => { const n = RUSH_RANKS.find(r => r[0] > save.best); return n ? `${n[2]} ${n[0].toLocaleString()}` : "👑 maxed"; };
const esc = s => String(s).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));

function shareText() {
  const url = location.href.split("#")[0].split("?")[0];
  if (S.mode === "daily") {
    return `💊 Pharmacy Panic, Daily Shift #${todayNo()}\n${S.grid.join("")} ${S.right}/${DAILY_LEN}\n${rankFor(DAILY_RANKS, S.right)[2]} ${rankFor(DAILY_RANKS, S.right)[1]} · 🔥${S.bestStreak}\nCan you survive the shift? ${url}`;
  }
  const r = rankFor(RUSH_RANKS, S.score);
  return `💊 Pharmacy Panic, Rush Hour\n${r[2]} ${r[1]}: ${S.score.toLocaleString()} pts, ${S.right} patients saved, 🔥${S.bestStreak} combo\nBet you can't beat me 👀 ${url}`;
}
async function share() {
  const text = shareText();
  try { if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { if (e && e.name === "AbortError") return; }
  try { await navigator.clipboard.writeText(text); toastResult("📋 Copied! Paste it in your group chat"); }
  catch { prompt("Copy your score:", text); }
}
function toastResult(msg) { const b = $("btnShare"); const o = b.textContent; b.textContent = msg; setTimeout(() => b.textContent = o, 2200); }

// ---------- stats ----------
function renderStats() {
  const cats = Object.entries(save.cat).sort((a, b) => b[1].total - a[1].total);
  const days = Object.keys(save.daily).length;
  let html = `<div class="rstats"><div><b>${save.played}</b>shifts played</div><div><b>${save.best.toLocaleString()}</b>Rush best</div><div><b>${days}</b>daily shifts</div><div><b>${streakDays()}🔥</b>day streak</div></div>`;
  if (!cats.length) html += `<p class="tag">Play a shift to see your strengths and weak spots.</p>`;
  else {
    html += `<h3 style="margin:12px 0 4px">Accuracy by topic</h3>`;
    html += cats.map(([k, v]) => { const p = Math.round(100 * v.right / v.total); return `<div class="bar">${esc(k)}: <b>${p}%</b> <small>(${v.right}/${v.total})</small><div class="t"><div class="f" style="width:${p}%"></div></div></div>`; }).join("");
    const weak = cats.filter(([, v]) => v.total >= 3).sort((a, b) => a[1].right / a[1].total - b[1].right / b[1].total)[0];
    if (weak) html += `<p class="tag">Weakest topic: <b>${esc(weak[0])}</b>. Time to open the BNF 📘</p>`;
  }
  $("statsBody").innerHTML = html;
}
function streakDays() { let n = todayNo(), s = 0; if (!save.daily[n]) n--; while (save.daily[n]) { s++; n--; } return s; }

function renderHome() {
  const n = todayNo(), d = save.daily[n];
  $("dailyLabel").textContent = d ? `#${n} done: ${d.right}/${DAILY_LEN} ✓ (replay for practice)` : `#${n} · 10 patients, same for everyone`;
  const st = streakDays();
  $("streakBox").textContent = st ? `🔥 ${st}-day streak${save.best ? ` · 🏆 Best ${save.best.toLocaleString()}` : ""}` : save.best ? `🏆 Best ${save.best.toLocaleString()}` : "";
  show("home");
}

// ---------- swipe ----------
(function swipe() {
  const card = $("card"); let x0 = null, y0 = 0, dx = 0;
  const thr = () => Math.min(110, card.offsetWidth * 0.28);
  const setStamps = () => {
    const p = Math.min(1, Math.abs(dx) / thr());
    $("stampL").style.opacity = dx < 0 ? p : 0; $("stampR").style.opacity = dx > 0 ? p : 0;
  };
  card.addEventListener("pointerdown", e => { if (S && !S.locked) { x0 = e.clientX; y0 = e.clientY; dx = 0; card.setPointerCapture(e.pointerId); card.classList.remove("enter"); } });
  card.addEventListener("pointermove", e => {
    if (x0 === null) return; dx = e.clientX - x0;
    card.style.transform = `translateX(${dx}px) rotate(${dx / 14}deg)`; setStamps();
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
  const bits = Array.from({ length: 140 }, () => ({ x: Math.random() * cv.width, y: -20 - Math.random() * cv.height * 0.5, vx: (Math.random() - 0.5) * 4, vy: 2 + Math.random() * 4, r: Math.random() * 6, e: pick(["💊", "🎉", "⭐", "🟩", "🧪"]), s: 14 + Math.random() * 12 }));
  let f = 0;
  (function draw() {
    ctx.clearRect(0, 0, cv.width, cv.height);
    bits.forEach(b => { b.x += b.vx; b.y += b.vy; b.vy += 0.05; ctx.font = b.s + "px serif"; ctx.fillText(b.e, b.x, b.y); });
    if (++f < 200) requestAnimationFrame(draw); else ctx.clearRect(0, 0, cv.width, cv.height);
  })();
}

// ---------- wiring ----------
$("btnDaily").onclick = () => start("daily");
$("btnRush").onclick = () => start("rush");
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
document.addEventListener("visibilitychange", () => { if (document.hidden && S && !S.locked && $("game").classList.contains("active")) { clearInterval(S.timer); S.paused = true; } else if (!document.hidden && S && S.paused) { S.paused = false; startTimer(); } });

window.__game = { start, choose, next, get state() { return S; } }; // test hook
renderHome();
})();
