(() => {
"use strict";
const $ = id => document.getElementById(id);
const QUESTIONS = window.CARDS.map(c => ({ ...c, type: "question" })), SCRIPTS = window.SCRIPTS;
const ALL = [...SCRIPTS, ...QUESTIONS], byId = Object.fromEntries(ALL.map(c => [c.id, c]));
const newId = id => byId[id] ? id : byId["s-" + id] ? "s-" + id : null; // some old cards became scripts
const STORE = "pharmacyPanic.v1";
const EPOCH = Date.UTC(2026, 11, 1); // Daily Shift #1 = 1 Dec 2026
const DAILY_LEN = 10;

// ---------- storage ----------
const obj = v => v && typeof v === "object" && !Array.isArray(v) ? v : {};
const list = v => Array.isArray(v) ? v : [];
const num = v => Number.isFinite(v) && v > 0 ? v : 0;
const load = () => { try { return obj(JSON.parse(localStorage.getItem(STORE))); } catch { return {}; } };
let save = load();
save.cat = Object.fromEntries(Object.entries(obj(save.cat)).filter(([, v]) => v && num(v.total)).map(([k, v]) => [k, { right: num(v.right), total: v.total }])); // per-category {right, total}
save.best = num(save.best);
save.daily = Object.fromEntries(Object.entries(obj(save.daily)).filter(([, v]) => v && typeof v === "object")); // dayNo -> {score, right, ...}
save.played = num(save.played);
save.mute = !!save.mute;
save.seen = [...new Set(list(save.seen).map(newId).filter(Boolean))];
save.mistakes = [...new Set(list(save.mistakes).map(newId).filter(Boolean))];
save.fixed = obj(save.fixed);      // id -> times got right since the mistake (two clears it)
save.who = obj(save.who);          // id -> 1 looked after, 0 let down (the patient album)
if (save.run && (!Number.isFinite(save.run.n) || !Number.isFinite(save.run.i) || !Array.isArray(save.run.wrong) || !Array.isArray(save.run.marks))) delete save.run;
if (!Number.isFinite(save.xp)) delete save.xp;
if (!Number.isFinite(save.level)) delete save.level;
save.seen.forEach(id => { if (save.who[id] == null) save.who[id] = save.mistakes.includes(id) ? 0 : 1; });
if (save.xp == null) save.xp = Object.values(save.cat).reduce((n, v) => n + v.right * 15, 0); // credit for shifts played before levels existed
const persist = () => { try { localStorage.setItem(STORE, JSON.stringify(save)); } catch {} };

// ---------- helpers ----------
const rnd = (seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; });
const shuffle = (arr, r = Math.random) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const bags = new Map(), line = l => { let b = bags.get(l); if (!b || !b.length) bags.set(l, b = shuffle(l)); return b.pop(); }; // no line repeats until all have been said
const todayNo = () => { const d = new Date(); return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - EPOCH) / 86400000) + 1; };
let confId = 0;
const show = id => { confId++; const cv = document.getElementById("confetti"); cv.getContext("2d").clearRect(0, 0, cv.width, cv.height); document.querySelectorAll(".screen").forEach(s => s.classList.remove("active")); $(id).classList.add("active"); const h = $(id).querySelector("h2"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } };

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
const closeLevel = () => { $("levelUp").classList.remove("show"); $("app").inert = false; };
function celebrateLevel() {
  const n = careerLevel(save.xp);
  if (n <= save.level) return;
  save.level = n; persist();
  $("luIcon").textContent = n + 1;
  $("luLevel").textContent = `Level ${n + 1}`;
  $("luName").textContent = CAREER[n][1];
  $("levelUp").classList.add("show"); $("app").inert = true;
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
// The medicines a case is really about, used to keep near-duplicates out of one shift
const drugs = c => c.type === "script" ? c.items.concat(c.danger ? c.meds.filter((_, i) => c.danger.includes("m" + i)).map(m => [m]) : []).map(i => i[0].split(" ")[0].toLowerCase())
  : (c.text + " " + c.who).toLowerCase().split(/[^a-z]+/).filter(w => w.length > 6);
function buildDeck(mode) {
  if (mode === "daily") {
    const r = rnd(todayNo() * 7919 + 17), deck = [], used = new Set();
    const take = (f, n) => { for (const c of shuffle(ALL.filter(f), r)) { if (!n) break; const d = drugs(c); if (d.some(x => used.has(x))) continue; d.forEach(x => used.add(x)); deck.push(c); n--; } };
    const bad = l => c => c.danger && c.lvl === l, ok = c => c.type === "script" && !c.danger;
    take(bad(1), 2); take(bad(2), 2); take(bad(3), 1); take(c => ok(c) && c.lvl < 3, 2); take(c => ok(c) && c.lvl > 1, 1); take(c => c.type === "question" && c.lvl < 3, 2);
    // open with an easy one
    const first = deck.shift(); return [first, ...shuffle(deck, r)];
  }
  if (mode === "practice") {
    const pool = S_topic === "mistakes" ? ALL.filter(c => save.mistakes.includes(c.id)) : S_topic === "weak" ? ALL.filter(c => c.cat === weakest())
      : S_topic === "expert" ? ALL.filter(c => c.lvl === 3) : S_topic === "all" ? ALL : ALL.filter(c => c.cat === S_topic);
    // cases you haven't seen come first
    const fresh = pool.filter(c => !save.seen.includes(c.id));
    const deck = mix(fresh, Math.random, 10);
    return deck.length === 10 || S_topic === "mistakes" ? (S_topic === "mistakes" ? shuffle(pool).slice(0, 10) : deck) : [...deck, ...mix(pool.filter(c => !deck.includes(c)), Math.random, 10 - deck.length)];
  }
  // Rush climbs: students' cases, then trainees', then everything
  const today = buildDeck("daily"), pool = ALL.filter(c => !today.includes(c)); // no spoilers for the Daily
  const unseen = l => { const all = pool.filter(c => c.lvl === l), u = all.filter(c => !save.seen.includes(c.id)); return u.length > 11 ? u : all; };
  const l1 = mix(unseen(1), Math.random, 6), l2 = mix(unseen(2), Math.random, 8), easy = [...l1, ...l2], rest = mix(pool.filter(c => !easy.includes(c)), Math.random, ALL.length);
  // slip in a couple of past mistakes
  shuffle(save.mistakes.map(id => byId[id])).filter(c => rest.includes(c)).slice(0, 2).forEach((c, i) => { rest.splice(rest.indexOf(c), 1); easy.splice(4 + i * 4, 0, c); });
  return [...easy, ...rest];
}

function start(mode) {
  S = { mode, day: todayNo(), deck: buildDeck(mode), i: 0, score: 0, streak: 0, bestStreak: 0, lives: 3, right: 0, answered: 0, xp: 0, hints: 1,
        marks: [], wrong: [], caught: 0, dangers: 0, retry: new Set(), timer: null, tLeft: 0, tMax: 0, phase: "", best0: save.best, perks: {}, mid: null };
  if (mode === "practice" && !S.deck.length) { S_topic = "all"; S.deck = buildDeck(mode); } // every mistake cleared
  if (mode === "daily") {
    const run = save.run;
    S.replay = !!save.daily[S.day];       // one scored go a day; after that it's just practice
    if (!S.replay && run && run.n === S.day && run.i <= S.deck.length) { const { wrong, n, ...rest } = run; Object.assign(S, rest, { wrong: unpack(wrong) }); }
  }
  closeLevel();
  show("game"); deal();
}
const unpack = w => list(w).map(([id, kind]) => ({ c: byId[id], kind })).filter(w => w.c);
// The Daily is saved as you go, so quitting can't undo an answer, a hint or a clash you've already found
const keepRun = (i, mid = null) => { if (S.mode === "daily" && !S.replay) save.run = { n: S.day, i, mid, ms: S.ms, score: S.score, streak: S.streak, bestStreak: S.bestStreak, right: S.right, answered: S.answered, xp: S.xp, hints: S.hints, marks: S.marks, caught: S.caught, dangers: S.dangers, wrong: S.wrong.map(w => [w.c.id, w.kind]) }; };
const multiplier = () => Math.min(4, 1 + Math.floor(S.streak / 3));
// Rush: starts gentle and keeps tightening, whatever you drink
function timeLimit(c) {
  if (S.mode !== "rush") return 0;
  const base = ((c.type === "script" ? 19 : 14) + (c.lvl - 1) * 2) * Math.max(.55, 1 - S.answered * .015);
  return (base + (S.perks.tea ? 3 : 0)) * (S.perks.espresso ? .75 : 1) * (S.event === "phone" ? .7 : 1);
}

const SIGN = { g: "✓", y: "~", r: "✕" }, WORD = { g: "right", y: "half right", r: "wrong" }; // never colour alone
function hud() {
  $("score").textContent = S.score.toLocaleString();
  $("combo").textContent = S.streak >= 3 ? `x${multiplier()} · ${S.streak} in a row` : "";
  $("btnMute").innerHTML = icon(save.mute ? "mute" : "sound");
  $("prog").innerHTML = S.mode === "rush"
    ? `<span class="strikes" aria-label="${3 - S.lives} strikes of 3">${[0, 1, 2].map(n => `<i class="${n < 3 - S.lives ? "x" : ""}">${n < 3 - S.lives ? icon("x") : ""}</i>`).join("")}</span><span class="held">${PERKS.filter(p => p[2] && S.perks[p[0]]).map(p => `<em title="${p[1]}">${p[2]}</em>`).join("")}</span>`
    : S.deck.map((_, n) => `<i class="${S.marks[n] || (n === S.i ? "now" : "")}">${SIGN[S.marks[n]] || ""}</i>`).join("");
  $("prog").setAttribute("role", "img"); $("prog").setAttribute("aria-label", S.mode === "rush" ? `${3 - S.lives} of 3 strikes` : `Patient ${Math.min(S.i + 1, S.deck.length)} of ${S.deck.length}. ${S.right} right so far`);
  $("btnMute").setAttribute("aria-pressed", save.mute);
}
function face(mood, move) {
  const el = $("face"), c = S.cur;
  if (mood !== undefined) el.innerHTML = FX.personFor(c, mood || "neutral");
  el.className = "p-emoji"; void el.offsetWidth; if (move) el.classList.add(move);
}

const dots = c => `<span class="lvl" role="img" title="Difficulty ${c.lvl} of 3" aria-label="Difficulty ${c.lvl} of 3">${[1, 2, 3].map(n => `<i class="${n <= c.lvl ? "on" : ""}"></i>`).join("")}</span>`;
const tgt = (k, html, cls = "") => `<button class="tgt ${cls}" data-k="${k}">${html}</button>`;
function deal() {
  if (S.i >= S.deck.length) { if (S.mode === "rush") S.deck.push(...buildDeck("rush")); else return end(); }
  const c = S.cur = S.mode === "practice" ? fresh(S.deck[S.i]) : S.deck[S.i];
  S.back = S.retry.delete(c.id); S.keys = null; S.str = null;
  window.__watchAvoid = (c.type === "script" ? [...c.meds, ...c.items.map(i => i[0])].join(" ") : c.text + " " + c.who).split(/[^A-Za-z]+/).filter(w => w.length > 4)
    .concat(S.deck.slice(S.i + 1, S.i + 10).filter(x => x.danger && x.pair).flatMap(x => x.pair.slice(0, 2)));
  FX.pairClear(); FX.cycleWatch(window.__watchAvoid); // the notice on the shelf must never show today's answer
  face("neutral", "walk");
  const slip = $("slip");
  if (c.type === "script") {
    S.phase = "check";
    $("say").textContent = S.back ? "Me again. Have another look?" : c.say;
    slip.className = "slip rx" + (c.items.length > 2 ? " many" : "");
    slip.innerHTML = `<div class="rx-head"><span>${esc(c.kind)}</span>${dots(c)}${c.kind.startsWith("Buying") ? "" : tgt("d", esc(c.date), "date")}</div>
      <div class="rx-pt"><b>${esc(c.name)}</b>${tgt("age", "Age " + c.age)}${c.facts.map((f, i) => tgt("f" + i, esc(f))).join("")}</div>
      <div class="rx-sec"><h4>Already takes</h4><div class="chips">${c.meds.length ? c.meds.map((m, i) => tgt("m" + i, esc(m))).join("") : `<span class="none">No other medicines</span>`}</div></div>
      <div class="rx-sec"><h4>${c.kind.startsWith("Buying") ? "Wants to buy" : "To dispense"}</h4>${c.items.map(([d, sig], i) => `<div class="item">${tgt("r" + i, esc(d), "drug")}${tgt("s" + i, esc(sig), "sig")}</div>`).join("")}</div>`;
    S.pick = null; S.hinted = !!(S.mid && S.mid.hinted); S.tip = S.hinted ? S.mid.tip : "";
    askFoot();
    slip.querySelectorAll(".tgt").forEach(b => b.onclick = () => tap(b.dataset.k));
  } else {
    S.phase = "ask";
    $("say").textContent = S.back ? "Me again. About that question..." : line(HELLO);
    slip.className = "slip q";
    slip.innerHTML = `<div class="rx-head"><span>At the counter</span>${dots(c)}</div><div class="q-who">${esc(c.who)}</div><div class="q-text">${esc(c.text)}</div>`;
    const sum = c.cat === "Calculations" && S.mode !== "rush" && c.ok.match(/^(About )?([\d.,]+)\s*(.*)$/);
    if (sum) typed(sum); else options([c.ok, c.no, c.no2], c.cat === "Calculations" ? "Your answer?" : "What do you do?", i => answer(i === 0));
  }
  slip.scrollTop = 0; slip.classList.add("in");
  S.openAt = performance.now() + 380; // a double tap on Next can't answer the next case
  // later in a Rush, some patients come with a twist
  S.event = S.mode === "rush" && S.answered > 6 && S.answered % 5 === 3 ? pick(["phone", "vip"]) : "";
  if (S.event) toast(S.event === "vip" ? "The area manager is watching: triple points" : "The phone's ringing: less time, double points");
  S.t0 = performance.now();
  S.tMax = S.tLeft = timeLimit(c);
  $("timer").classList.toggle("off", !S.tMax);
  clearInterval(S.timer); if (S.tMax) runTimer(S.tMax);
  $("queue").innerHTML = S.mode === "rush" ? S.deck.slice(S.i + 1, S.i + 3).map(x => FX.personFor(x, "neutral")).join("") : "";
  $("game").classList.remove("hurry");
  hud();
  if (!$("game").contains(document.activeElement)) slip.focus({ preventScroll: true });
  const mid = S.mid; S.mid = null;
  if (mid && mid.keys && S.phase === "check") { S.openAt = 0; check(mid.keys); }
}
function options(list, title, done) {
  const order = shuffle(list.map((t, i) => i));
  S.right0 = order.indexOf(0);
  $("foot").innerHTML = `<p class="ask"><b>${title}</b></p><div class="acts">${order.map((o, n) => `<button class="act" data-i="${o}"><kbd>${n + 1}</kbd>${esc(list[o])}</button>`).join("")}</div>`;
  $("foot").querySelectorAll(".act").forEach(b => b.onclick = () => done(+b.dataset.i));
}

// Practice sums get fresh numbers every time, so they can't be memorised
const between = (a, b, step = 1) => a + step * Math.floor(Math.random() * ((b - a) / step + 1)), tidy = n => +n.toFixed(4);
const VARY = {
  "calc-ml": () => { const s = pick([125, 200, 250, 400]), v = pick([2, 3, 4, 6, 7, 8, 9, 12]), d = s * v / 5; return [`Suspension is ${s} mg/5 mL. Dose needed: ${tidy(d)} mg.`, `${v} mL`, `${tidy(d)} ÷ ${s} = ${tidy(v / 5)} lots of 5 mL = ${v} mL.`]; },
  "calc-ratio": () => { const v = pick([100, 200, 250, 500, 2000, 5000]), r = pick([1000, 10000]), a = tidy(v / r); return [`Make ${v.toLocaleString()} mL of a 1 in ${r.toLocaleString()} solution. How much drug, in grams?`, `${a} g`, `1 in ${r.toLocaleString()} = 1 g in ${r.toLocaleString()} mL. So ${v.toLocaleString()} mL needs ${a} g.`]; },
  "calc-drops": () => { const d = between(30, 480, 30), a = tidy(d / 100); return [`1 g of drug in 10 mL. Patient needs ${d} mg.`, `${a} mL`, `1 g in 10 mL = 100 mg/mL. ${d} mg ÷ 100 mg/mL = ${a} mL.`]; },
  "calc-paeds": () => { const w = between(8, 30), d = pick([5, 10, 12, 15, 20]); return [`Child weighs ${w} kg. Dose: ${d} mg/kg. How much?`, `${w * d} mg`, `${w} kg × ${d} mg/kg = ${w * d} mg. Always double-check weight-based doses against the BNFC maximum.`]; },
  "calc-rate": () => { const h = pick([4, 5, 6, 8, 10, 12]), r = between(40, 150, 5); return [`${(h * r).toLocaleString()} mL to run over ${h} hours. Rate?`, `${r} mL/hour`, `${(h * r).toLocaleString()} mL ÷ ${h} h = ${r} mL/hour.`]; },
  "calc-drip": () => { const v = pick([500, 1000]), h = pick([4, 6, 8, 10]), a = v * 20 / (h * 60); return [`${v.toLocaleString()} mL over ${h} hours, giving set 20 drops/mL. Drops per minute?`, `About ${Math.round(a)} drops/min`, `${v.toLocaleString()} mL × 20 drops = ${(v * 20).toLocaleString()} drops ÷ ${h * 60} min = ${a.toFixed(1)}, so about ${Math.round(a)} drops/min.`]; },
  "calc-dilute": () => { const c = pick([5, 10, 20]), v = pick([10, 20, 25]), f = pick([2, 4, 5, 10]), a = tidy(c / f); return [`Dilute ${v} mL of a ${c}% solution to ${v * f} mL. New strength?`, `${a}%`, `C1V1 = C2V2: ${c}% × ${v} mL = C2 × ${v * f} mL, so C2 = ${a}%.`]; },
  "calc-tabs": () => { const n = between(4, 8), d = pick([3, 5, 7, 10]); return [`${n * 5} mg once daily for ${d} days. How many tablets?`, `${n * d} tablets`, `${n * 5} mg ÷ 5 mg = ${n} tablets a day × ${d} days = ${n * d} tablets. Check the day count, not just the daily dose.`]; },
  "calc-microg": () => { const v = pick([5, 10, 15, 20, 25]), d = v * 5; return [`Dose needed: ${d} micrograms. How many mL?`, `${v} mL`, `${d} ÷ 25 = ${d / 25} × 5 mL = ${v} mL. Micrograms vs milligrams mistakes are a classic 1,000-fold error.`]; },
  "calc-crcl": () => { const a = between(62, 90), w = between(50, 90, 5), k = between(80, 180, 5), top = (140 - a) * w * 1.23, r = top / k; return [`Man, ${a} years, ${w} kg, creatinine ${k} µmol/L. CrCl = (140 − age) × weight × 1.23 ÷ creatinine. Roughly?`, `About ${Math.round(r)} mL/min`, `(140 − ${a}) × ${w} × 1.23 ÷ ${k} = ${r.toFixed(1)}, so about ${Math.round(r)} mL/min. (For women multiply by 1.04 instead of 1.23.)`]; }
};
const fresh = c => { if (!VARY[c.id]) return c; const [text, ok, pearl] = VARY[c.id](); return { ...c, text, ok, pearl }; };

// Sums are typed, as in the GPhC paper
function typed([, about, n, unit]) {
  const right = parseFloat(n.replace(/,/g, ""));
  $("foot").innerHTML = `<form class="sum" novalidate><label class="ask" for="sumIn"><b>${about ? "To the nearest whole number" : "Your answer?"}</b></label><div class="sum-row"><input id="sumIn" inputmode="decimal" autocomplete="off" enterkeyhint="done" maxlength="9"><span>${esc(unit)}</span><button class="big primary mid">Check</button></div></form>`;
  $("foot").querySelector("form").onsubmit = e => {
    e.preventDefault();
    let t = $("sumIn").value.replace(/\s/g, "");
    t = /^[1-9]\d{0,2}(,\d{3})+(\.\d+)?$/.test(t) ? t.replace(/,/g, "") : t.replace(",", "."); // 1,000 is a thousand; 1,5 is one and a half
    const v = /^-?(\d+\.?\d*|\.\d+)$/.test(t) ? Number(t) : NaN;
    if (!Number.isFinite(v)) { toast("Just the number, please"); $("sumIn").focus(); return; }
    S.typed = v; answer(Math.abs(v - right) <= (about ? .75 : right * 1e-6));
  };
}

function runTimer(from) {
  clearInterval(S.timer);
  const t0 = performance.now(); let last = 99, mood = S.tLeft / S.tMax > .5 ? 0 : 1;
  S.timer = setInterval(() => {
    S.tLeft = Math.max(0, from - (performance.now() - t0) / 1000);
    const p = S.tLeft / S.tMax, sec = Math.ceil(S.tLeft);
    $("timerBar").style.transform = `scaleX(${p})`; $("timer").classList.toggle("low", p < .3);
    if (p < .5 && !mood) { mood = 1; face("sad"); $("say").textContent = pick(["There's a queue, you know.", "Is there a problem?", "I'm on a double yellow.", "Take your time. I'm joking."]); }
    if (p < .3 && mood === 1) { mood = 2; face("shock", "huff"); $("say").textContent = "Tick. Tock."; $("game").classList.add("hurry"); }
    if (sec <= 3 && sec < last && sec > 0) sfx.tick(); last = sec;
    if (!S.tLeft) settle("late");
  }, 80);
}

const early = () => performance.now() < S.openAt;
function askFoot() {
  const first = S.pick && $("slip").querySelector(`[data-k="${S.pick}"]`).textContent;
  $("foot").innerHTML = `<p class="ask">${first ? `<b>${esc(first)}</b> clashes with...?` : S.tip ? `${icon("book")} The book says: <b>check ${S.tip}</b>.` : `<b>Tap the two things that clash</b>, or the one mistake.`}</p>
    <div class="row2">${first ? `<button class="big hot mid" id="btnAlone">It's wrong by itself</button>` : `<button class="big primary mid" id="btnSafe">${icon("check")}Safe to hand out</button>`}${S.hints ? `<button class="big soft mid" id="btnHint" title="Says where to look, for half points">${icon("book")}Look it up</button>` : ""}</div>`;
  if (first) $("btnAlone").onclick = () => check([S.pick]); else $("btnSafe").onclick = () => check(null);
  if (S.hints) $("btnHint").onclick = hint;
}
// The book says where to look, never whether anything is wrong
function hint() {
  if (S.phase !== "check" || early()) return;
  const c = S.cur, d = c.danger || []; S.hints--; S.hinted = true;
  const m = d.find(k => k[0] === "m"), med = m ? c.meds[+m[1]] : !d.length && c.cat === "Interactions" && c.meds.length ? pick(c.meds) : "";
  const where = d.some(k => k[0] === "d") || !d.length && c.cat === "Law & ethics" ? "the date, the dose and the quantity"
    : d.some(k => k[0] === "s") ? "the directions" : med ? `what's safe with ${med.split(" ")[0].toLowerCase()}` : "this medicine for this patient";
  S.tip = where; keepRun(S.i, { hinted: true, tip: where }); persist(); askFoot();
}
// Tap one: it's accused. Tap a second: that's the case against it.
function tap(k) {
  if (S.phase !== "check" || early()) return;
  const el = $("slip").querySelector(`[data-k="${k}"]`);
  if (S.pick === k) { S.pick = null; el.classList.remove("pick"); el.setAttribute("aria-pressed", false); return askFoot(); }
  if (!S.pick) { S.pick = k; el.classList.add("pick"); el.setAttribute("aria-pressed", true); buzz(10); sfx.swoosh(); return askFoot(); }
  check([S.pick, k]);
}
// Red string between two parts of the slip
function string(a, b) {
  if (!b) { S.str = null; return; }
  // leave the upper part from underneath, so the string doesn't cross out its neighbour
  const slip = $("slip"), box = slip.getBoundingClientRect(), rect = k => slip.querySelector(`[data-k="${k}"]`).getBoundingClientRect();
  slip.querySelectorAll(".string").forEach(e => e.remove()); S.str = [a, b];
  let p = rect(a), q = rect(b); if (p.top > q.top) [p, q] = [q, p];
  const oy = slip.scrollTop - box.top, x1 = p.right - box.left - 12, y1 = p.bottom + oy + 1, x2 = q.right - box.left - 1, y2 = q.top + q.height / 2 + oy, flat = q.top - p.top < 8;
  const d = flat ? `M${x1} ${y1} Q ${(x1 + x2) / 2} ${y1 + 22} ${x2 - 16} ${y1}` : `M${x1} ${y1} C ${x1 + 4} ${y1 + 16}, ${Math.min(box.width + 10, Math.max(x1, x2) + 34)} ${y1 + 4}, ${x2} ${y2}`;
  slip.insertAdjacentHTML("beforeend", `<svg class="string" width="${box.width}" height="8"><path pathLength="1" d="${d}"/><circle cx="${x1}" cy="${y1}" r="5"/><circle cx="${flat ? x2 - 16 : x2}" cy="${flat ? y1 : y2}" r="5"/></svg>`);
}
// The two dots that make the case, for drawing it when the player missed it
const truth = c => { const lead = c.danger.find(d => d[0] === "d" || d[0] === "r"); return [lead, c.danger.find(d => d !== lead && (lead !== "d" || d[0] === "r")) || c.danger.find(d => d !== lead)]; };

function check(keys) {
  if (S.phase !== "check" || early()) return;
  const c = S.cur;
  if (!keys) return settle(c.danger ? "missed" : "safe");
  // tapping the directions counts as tapping the medicine, unless the directions are the problem
  const norm = c.danger && !c.danger.some(d => d[0] === "s") ? keys.map(k => k.replace(/^s/, "r")) : keys;
  if (c.solo && norm.includes(c.solo)) { S.keys = [c.solo, norm.find(k => k !== c.solo && c.danger.includes(k))]; return found(keys); }
  const hits = c.danger ? new Set(norm.filter(k => c.danger.includes(k))) : new Set();
  if (!c.danger) { keys.forEach(k => mark(k, "wrong")); return settle("fussy"); }
  if (hits.size < 2 || !c.either && ![...hits].some(k => /^[rsd]/.test(k))) { keys.forEach((k, i) => c.danger.includes(norm[i]) || mark(k, "wrong")); return settle(hits.size ? "halfspot" : "wrongspot"); }
  S.keys = [...hits].slice(0, 2);
  found(keys);
}
function found(keys) {
  const c = S.cur;
  if (S.mode === "rush") return settle("caught"); // no time for paperwork
  S.phase = "fix"; S.openAt = performance.now() + 300; $("slip").classList.add("tight"); c.danger.forEach(d => mark(d, "caught")); string(...S.keys); sfx.good(2); buzz(20);
  keepRun(S.i, { hinted: S.hinted, tip: S.tip, keys }); persist();
  $("say").textContent = pick(["Oh. Is something wrong?", "That face. I know that face.", "Should I sit down?", "What have you spotted?"]);
  options(c.acts, "Good spot. What's the fix?", i => { if (!early()) settle(i === 0 ? "caught" : "badfix"); });
}
function answer(ok) { if (S.phase === "ask" && !early()) settle(ok ? "correct" : "incorrect"); }
const mark = (k, cls) => { const b = $("slip").querySelector(`[data-k="${k}"]`); if (b) b.classList.add(cls); };

const VERDICT = {
  caught: ["g", "Caught it"], safe: ["g", "Right, it was safe"], correct: ["g", "Correct"],
  badfix: ["y", "Good spot, wrong fix"], halfspot: ["y", "Right to worry, wrong reason"],
  missed: ["r", "That wasn't safe"], fussy: ["r", "It was safe all along"], wrongspot: ["r", "The danger was elsewhere"], incorrect: ["r", "Not quite"], late: ["r", "Too slow"]
};
function settle(kind) {
  if (S.phase === "done") return;
  const c = S.cur; S.phase = "done"; clearInterval(S.timer); $("slip").querySelectorAll(".pick").forEach(b => b.classList.remove("pick"));
  const [col, title] = VERDICT[kind], good = col === "g", half = col === "y";
  if ($("slip").contains(document.activeElement)) document.activeElement.blur();
  $("game").classList.remove("hurry");
  S.ms = (S.ms || 0) + Math.min(90000, performance.now() - S.t0); S.answered++; S.marks.push(col); save.who[c.id] = good || half ? 1 : 0;
  const cs = save.cat[c.cat] = save.cat[c.cat] || { right: 0, total: 0 }; cs.total++;
  if (!save.seen.includes(c.id)) save.seen.push(c.id);
  if (c.danger) { S.dangers++; if (good || half) S.caught++; }
  let pts = 0;
  if (good) {
    S.streak++; S.right++; cs.right++; S.bestStreak = Math.max(S.bestStreak, S.streak);
    pts = Math.round((60 + c.lvl * 40 + (S.tMax ? 60 * S.tLeft / S.tMax : 0)) * multiplier() * (S.hinted ? .5 : 1) * (S.perks.danger && c.type === "script" ? kind === "caught" ? 2 : .5 : 1) * (S.perks.espresso ? 2 : 1) * (S.event === "vip" ? 3 : S.event ? 2 : 1) * (S.back ? .5 : 1));
    if (save.mistakes.includes(c.id)) { save.fixed[c.id] = (save.fixed[c.id] || 0) + 1; if (save.fixed[c.id] === 1) toast("One more right answer clears this mistake"); if (save.fixed[c.id] >= 2) { toast("Mistake cleared"); save.mistakes = save.mistakes.filter(x => x !== c.id); delete save.fixed[c.id]; } }
    if (S.mode === "rush" && S.streak % 8 === 0 && S.lives < 3) { S.lives++; toast("Coffee break: one strike removed"); }
    else if (S.streak === 3 || S.streak === 6 || S.streak === 9) toast(`${S.streak} in a row: x${multiplier()} points`);
    sfx.good(Math.min(S.streak, 10)); buzz(20);
  } else {
    if (half && S.mode !== "rush") pts = 20 + 15 * c.lvl; else { if (S.perks.shield) { S.perks.shield--; toast("Your second checker caught that one"); } else S.lives--; sfx.bad(); buzz([60, 40, 60]); }
    S.streak = 0; S.wrong.push({ c, kind });
    if (!save.mistakes.includes(c.id)) save.mistakes.push(c.id);
    save.fixed[c.id] = 0;
    // they come back later in the shift
    if (S.mode !== "daily" && !S.back && S.deck.length - S.i > 3 && (S.mode === "rush" || S.deck.length < 13)) { S.deck.splice(Math.min(S.i + (S.mode === "rush" ? 11 : 4), S.deck.length), 0, c); S.retry.add(c.id); }
  }
  S.score += pts;
  const xp = good ? c.lvl * 10 : half ? c.lvl * 5 : 2; if (!S.replay) { save.xp += xp; S.xp += xp; }
  if (S.mode === "rush" && S.score > save.best) save.best = S.score;
  keepRun(S.i + 1); persist();

  if (c.danger) { c.danger.forEach(d => mark(d, "caught")); }
  $("slip").classList.remove("in"); $("slip").classList.add("tight"); S.str = null; $("slip").querySelectorAll(".string").forEach(e => e.remove());
  if (c.danger) string(...(S.keys || truth(c))); $("slip").insertAdjacentHTML("beforeend", `<div class="stamp ${col}">${good ? (c.type === "script" ? (c.danger ? "Stopped" : "Dispensed") : "Correct") : half ? "Half right" : kind === "late" ? "Too slow" : "Error"}</div>`);
  const bang = c.danger && ["missed", "late", "wrongspot"].includes(kind);
  face(good || half ? "happy" : bang ? "shock" : "sad", good ? "happy" : "huff");
  $("say").textContent = good ? line(HAPPY) : half ? "So... do I take it or not?" : kind === "late" ? "Hello? I've been waiting AGES." : bang ? line(BYE) : line(SAD);
  if (c.pair && bang) { FX.pairStart({ pair: [...c.pair, true] }); requestAnimationFrame(() => FX.pairResolve(false)); const mine = S.i, run = S; setTimeout(() => { if (S === run && S.i === mine) FX.pairClear(); }, 2100); }

  const over = S.mode === "rush" && S.lives <= 0, last = S.mode !== "rush" && S.i + 1 >= S.deck.length;
  const fix = c.type === "question" ? c.ok : c.danger ? c.acts[0] : "";
  $("foot").innerHTML = `<div class="result ${col}"><div class="r-top"><b>${title}</b>${pts ? `<span>+${pts}</span>` : ""}</div>` +
    (S.typed != null && !good ? `<p class="fix you">You said ${S.typed}</p>` : "") + (bang && c.comeback ? `<p class="comeback">${esc(c.comeback)}</p>` : "") +
    (!good && fix ? `<p class="fix">${icon("check")}<span>${esc(fix)}</span></p>` : "") + `<p class="pearl">${esc(c.pearl)}</p></div>` +
    `<button class="big primary mid" id="btnNext">${over || last ? "See my results" : "Next patient"}</button>`;
  $("btnNext").onclick = next; $("foot").scrollTop = 0; S.typed = null; $("btnNext").focus({ preventScroll: true });
  S.readyAt = performance.now() + 350; // a double tap can't skip the pearl
  // Rush keeps moving after a right answer; tap the card to stop and read it
  if (S.mode === "rush" && good) {
    const run = S, at = S.i, wait = 1500 + c.pearl.length * 14; $("btnNext").classList.add("auto"); $("btnNext").style.setProperty("--wait", wait + "ms");
    const go = setTimeout(() => { if (S === run && S.i === at && !S.hold && $("game").classList.contains("active") && !document.hidden) next(); }, wait);
    S.hold = false; $("foot").insertAdjacentHTML("beforeend", `<button class="linkbtn stay" id="btnStay">Hold on, I'm reading</button>`);
    const stay = () => { S.hold = true; clearTimeout(go); $("btnNext").classList.remove("auto"); if ($("btnStay")) $("btnStay").remove(); };
    $("btnStay").onclick = $("foot").querySelector(".result").onclick = stay;
  }
  hud();
}
function next() {
  if (!S || S.phase !== "done" || performance.now() < S.readyAt) return;
  S.i++; FX.pairClear();
  if (S.mode === "rush" && S.lives <= 0) return end();
  if (S.mode === "rush" && S.answered % 5 === 0) return teaBreak();
  deal();
}

// Every fifth Rush patient: a breather and a choice that shapes the rest of the run
const clinic = () => Math.max(500, Math.round(S.score * .3 / 50) * 50);
// [key, name, HUD badge, what it does, take it, offer it only if]
const PERKS = [
  ["tea", "Strong tea", "+3s", "3 more seconds with every patient", () => S.perks.tea = 1, () => !S.perks.tea],
  ["espresso", "Double espresso", "x2", "Double points, but a quarter less time", () => S.perks.espresso = 1, () => !S.perks.espresso],
  ["nap", "A proper lunch", "", "Wipes a strike, but your streak goes cold", () => { S.lives++; S.streak = 0; }, () => S.lives < 3],
  ["book", "Fresh BNF", "", "Two more look-ups", () => S.hints += 2],
  ["shield", "Second checker", "2nd", "Your next mistake costs no strike", () => S.perks.shield = 1, () => !S.perks.shield],
  ["danger", "Eagle eye", "eye", "Clashes pay double, safe scripts pay half", () => S.perks.danger = 1, () => !S.perks.danger],
  ["cash", "Flu jab clinic", "", () => `${clinic().toLocaleString()} points now, but a strike as well`, () => { S.score += clinic(); S.lives--; }, () => S.lives > 1]
];
function teaBreak() {
  const run = S; S.phase = "tea"; S.str = null; $("toast").classList.remove("show"); S.openAt = performance.now() + 350;
  const offer = shuffle(PERKS.filter(p => !p[5] || p[5]())).slice(0, 3);
  face("happy", "walk"); $("say").textContent = pick(["Go on, have a brew. We'll wait.", "Two minutes. Then the queue's back.", "Kettle's on."]);
  $("queue").innerHTML = ""; $("timer").classList.add("off");
  $("slip").className = "slip q in"; $("slip").innerHTML = `<div class="q-who">${S.answered} patients seen</div><div class="q-text">Tea break. Pick one to take back to the counter.</div>`; $("slip").focus({ preventScroll: true });
  $("foot").innerHTML = `<div class="acts perks">${offer.map((p, i) => `<button class="act" data-i="${i}"><kbd>${i + 1}</kbd><span><b>${p[1]}</b>${typeof p[3] === "function" ? p[3]() : p[3]}</span></button>`).join("")}</div>`;
  $("foot").querySelectorAll(".act").forEach((b, i) => b.onclick = () => { if (S !== run || S.phase !== "tea" || early()) return; offer[i][4](); sfx.good(3); buzz(20); deal(); });
}

const HELLO = ["Quick one for you.", "Have you got a minute?", "Can I ask you something?", "You look like you'd know.", "I won't keep you long."];
const HAPPY = ["You're a lifesaver!", "Best pharmacist in town.", "I'm telling everyone about you.", "Can I have you as my GP?", "Bless you, love.", "Five stars, no notes.", "They should name a bus after you.", "I'd hug you, but the counter.", "You read the whole thing? Blimey.",
  "My nan would like you.", "Right. You're on the Christmas card list.", "And they say it's just putting labels on boxes.", "You've earned a biscuit.", "I knew I liked this branch.", "That's why I don't go to the other place.", "Can you do my tax return as well?", "Proper job.", "I'll bring you a cake. A shop one."];
const SAD = ["I'm writing to my MP.", "I'll just Google it next time.", "That's not what the internet said.", "Can I speak to the manager?", "My cat knows more than you.", "Hm. The other pharmacist has a badge.", "I've had better advice from a bus driver.", "Is it your first day?", "I'll ask the lady at the bakery.",
  "You hesitated. I saw it.", "One star. Nice shelves, though.", "That's going in the Facebook group."];
const BYE = ["Lovely, thanks! See you next month.", "Cheers! What could go wrong?", "Brilliant. Straight home to take these.", "Smashing. You're very trusting.", "Ta, love. You didn't even look up."];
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
  return `You stopped ${S.caught} of ${S.dangers} dangerous script${S.dangers > 1 ? "s" : ""}.` + (through.length ? ` ${through[through.length - 1].c.comeback}` : S.wrong.length ? ` ${S.wrong.length} answer${S.wrong.length > 1 ? "s" : ""} to look over.` : " Nobody was harmed.");
}
function end() {
  clearInterval(S.timer); save.played++;
  let best = false; const beat = challengeScore();
  if (S.mode === "daily") {
    delete save.run;
    if (!S.replay) save.daily[S.day] = { grid: S.marks.join(""), score: S.score, right: S.right, combo: S.bestStreak, xp: S.xp, ms: S.ms, caught: S.caught, dangers: S.dangers, wrong: S.wrong.map(w => [w.c.id, w.kind]) };
  }
  if (S.mode === "rush" && S.score > save.best) save.best = S.score; // a clinic bonus may have come after the last answer
  if (S.mode === "rush" && S.score > S.best0) best = S.best0 > 0;
  persist(); results(S.mode === "daily" ? `Daily Shift #${S.day}${S.replay ? " (replay)" : ""}` : S.mode === "practice" ? "Practice complete" : beat && S.score > beat ? `You beat ${beat.toLocaleString()}!` : best ? "New personal best!" : "Shift over");
  if (S.right && S.right === S.answered || best && S.right >= 5) { confetti(); sfx.win(); }
}
// Today's finished Daily, reopened from the home screen so it can still be shared
function viewDaily() {
  const d = save.daily[todayNo()], marks = String(d.grid || "").replace(/[^gyr]/g, "").split("");
  if (!marks.length) return start("daily");
  S = { mode: "daily", viewed: true, day: todayNo(), marks, score: num(d.score), right: num(d.right), answered: marks.length, bestStreak: num(d.combo), xp: num(d.xp), ms: num(d.ms), caught: num(d.caught), dangers: num(d.dangers), wrong: unpack(d.wrong), best0: save.best, phase: "end" };
  results(`Daily Shift #${S.day}`);
}
const clock = ms => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}`;
function results(title) {
  FX.pairClear(); show("result");
  $("result").style.pointerEvents = "none"; setTimeout(() => $("result").style.pointerEvents = "", 400); // a double tap can't press Home
  $("rTitle").textContent = title;
  $("rStory").textContent = headline();
  $("rMarks").innerHTML = S.marks.slice(-24).map(m => `<i class="${m}" role="img" aria-label="${WORD[m]}">${SIGN[m]}</i>`).join("");
  const acc = S.answered ? Math.round(100 * S.right / S.answered) : 0;
  $("rStats").innerHTML = `<div><b>${S.score.toLocaleString()}</b>score</div><div><b>${S.right}/${S.answered}</b>right</div>${S.mode === "daily" && S.ms ? `<div><b>${clock(S.ms)}</b>time</div>` : `<div><b>${acc}%</b>accuracy</div>`}<div><b>${S.bestStreak}</b>best run</div>`;
  $("rCareer").innerHTML = careerBar(S.xp); $("rCareer").classList.toggle("up", careerLevel(save.xp) > save.level);
  $("btnShare").style.display = S.mode === "practice" || S.replay ? "none" : "";
  $("btnAgain").lastChild.textContent = S.viewed ? "Replay" : S.mode === "daily" ? "Rush Hour" : "Again";
  $("rNext").textContent = S.mode === "daily" ? `Next Daily Shift in ${untilTomorrow()}` : S.mode === "rush" && S.lives <= 0 && S.wrong.length && save.best <= S.score ? `Finished off by ${S.wrong[S.wrong.length - 1].c.cat}` : S.mode === "rush" && save.best > S.score ? `${(save.best - S.score).toLocaleString()} points off your best` : "";
  const seen = new Set(), wrong = S.wrong.filter(w => !seen.has(w.c.id) && seen.add(w.c.id));
  $("rRecap").innerHTML = wrong.length ? `<h3>Take these home</h3>` + wrong.map(({ c }) => `<div class="item"><b>${esc(c.type === "script" ? c.name + ": " + (c.pair && c.danger ? c.pair.slice(0, 2).join(" + ") : c.items[0][0]) : c.who)}</b>${c.type === "question" ? `<p class="q-back">${esc(c.text)}</p>` : ""}<span class="a">${esc(c.type === "question" ? c.ok : c.danger ? c.acts[0] : "Safe to hand out")}</span><p>${esc(c.pearl)}</p></div>`).join("") : "";
  $("result").scrollTop = 0;
}

function untilTomorrow() { const d = new Date(), t = new Date(d); t.setHours(24, 0, 0, 0); const m = Math.round((t - d) / 60000); return `${Math.floor(m / 60)}h ${m % 60}m`; }
function challengeScore() { const v = parseInt(new URLSearchParams(location.search).get("beat"), 10); return v > 0 && v < 1e7 ? v : 0; }
// Never names a patient: that would spoil the Daily for whoever reads it
function shareText() {
  const base = location.href.split("#")[0].split("?")[0], url = S.mode === "rush" ? `${base}?beat=${S.score}` : base, st = streakDays();
  const sq = S.marks.map(m => ({ g: "🟩", y: "🟨", r: "🟥" }[m])), rows = [];
  while (sq.length) rows.push(sq.splice(0, 10).join(""));
  const grid = rows.slice(0, 5).join("\n"), lost = S.dangers - S.caught;
  const line = lost ? `💀 ${lost} patient${lost > 1 ? "s" : ""} left saying "Lovely, thanks! See you next month."` : S.wrong.length ? "No dangerous script got past me." : "Nobody was harmed. Not even me.";
  return `💊 Script Happens ${S.mode === "daily" ? `#${S.day} ${S.right}/${S.answered}${S.ms ? ` in ${clock(S.ms)}` : ""}` : `Rush Hour ${S.score.toLocaleString()} · ${S.answered} patients`}${S.mode === "daily" && st > 1 ? ` · ${st}-day streak` : ""}\n${grid}\n${line}\n${url}`;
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
  let html = `<div class="career">${careerBar()}</div><div class="rstats"><div><b>${save.played}</b>shifts played</div><div><b>${save.best.toLocaleString()}</b>Rush best</div><div><b>${days}</b>daily shifts</div><div><b>${streakDays()}</b>day streak</div><div><b>${save.seen.length}/${ALL.length}</b>cases seen</div><div><b>${save.mistakes.length}</b>to revise (right twice clears one)</div></div>`;
  html += `<h3 class="al-h">Your patients <small>${SCRIPTS.filter(c => save.who[c.id]).length} of ${SCRIPTS.length} looked after</small></h3><div class="album" id="album">${SCRIPTS.map(c => { const w = save.who[c.id]; return `<button class="${w == null ? "new" : w ? "ok" : "hurt"}" data-id="${c.id}" aria-label="${w == null ? "Not met yet" : esc(c.name) + (w ? ", looked after" : ", let down")}">${w == null ? "<i>?</i>" : FX.personFor(c, w ? "happy" : "sad") + `<span>${esc(c.name)}</span>`}</button>`; }).join("")}</div><p class="al-say" id="alSay" aria-live="polite">Tap a face to see how they're doing.</p>`;
  if (!cats.length) html += `<p class="tag">Play a shift to see your strengths and weak spots.</p>`;
  else {
    html += `<h3 style="margin:12px 0 4px">Accuracy by topic</h3>`;
    html += cats.map(([k, v]) => { const p = Math.round(100 * v.right / v.total); return `<div class="bar">${esc(k)}: <b>${p}%</b> <small>(${v.right}/${v.total})</small><div class="t"><div class="f" style="width:${p}%"></div></div></div>`; }).join("");
    const weak = cats.filter(([, v]) => v.total >= 3).sort((a, b) => a[1].right / a[1].total - b[1].right / b[1].total)[0];
    if (weak && weak[1].right < weak[1].total) html += `<p class="tag">Weakest topic: <b>${esc(weak[0])}</b>. Time to open the BNF</p>`;
  }
  $("statsBody").innerHTML = html;
  $("album").onclick = e => { const b = e.target.closest("button"); if (!b) return; const c = byId[b.dataset.id], w = save.who[c.id];
    $("album").querySelectorAll(".on").forEach(x => x.classList.remove("on")); b.classList.add("on");
    $("alSay").innerHTML = w == null ? "Not met yet. Play a shift and they may walk in." : w ? `<b>${esc(c.name)}, ${c.age}.</b> Home safe. ${esc(c.pearl)}` : `<b>${esc(c.name)}, ${c.age}.</b> ${esc(c.danger ? c.comeback : "Sent away without a safe medicine.")} ${esc(c.pearl)}`;
    $("alSay").scrollIntoView({ block: "nearest" }); };
}
function streakDays() { let n = todayNo(), s = 0; if (!save.daily[n]) n--; while (save.daily[n]) { s++; n--; } return s; }

function renderHome() {
  if (S) clearInterval(S.timer);
  FX.pairClear();
  const n = todayNo(), d = save.daily[n], beat = challengeScore(), st = streakDays();
  $("dailyLabel").textContent = d ? `${d.right}/${DAILY_LEN} today. Tap to see or share` : save.run && save.run.n === n ? `Carry on from patient ${Math.min(DAILY_LEN, save.run.i + 1)}` : `#${n}. Ten patients`;
  $("week").innerHTML = `<b>${st ? `${st} day${st > 1 ? "s" : ""}` : "New"}</b><span>${[6, 5, 4, 3, 2, 1, 0].map(k => `<i class="${save.daily[n - k] ? "on" : k ? "" : "now"}"></i>`).join("")}</span>`;
  $("rushLabel").textContent = save.best ? `Beat your best: ${save.best.toLocaleString()}` : "Three strikes and you're out";
  $("challenge").textContent = beat ? `A mate scored ${beat.toLocaleString()} in Rush Hour. Beat them?` : "";
  $("challenge").classList.toggle("show", !!beat);
  $("pipSay").textContent = !save.played ? "New here? Press Play. Three patients, five minutes, no lectures." : st > 1 ? `${st} days in a row! Tap me for a joke.` : "Back again? Good. Tap me for a joke.";
  $("career").style.display = save.played ? "" : "none";
  $("career").innerHTML = careerBar();
  window.SH.home.forEach(f => f());
  show("home");
  celebrateLevel(); // in case they levelled up and quit mid-shift
}

// ---------- confetti ----------
function confetti() {
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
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
$("btnDaily").onclick = () => save.daily[todayNo()] ? viewDaily() : start("daily");
$("btnRush").onclick = () => start("rush");
$("btnPractice").onclick = () => {
  const w = weakest(), nm = save.mistakes.length, chip = (t, l, c = "") => `<button class="chip ${c}" data-t="${esc(t)}">${esc(l)}</button>`;
  $("topics").innerHTML = (nm ? chip("mistakes", `My mistakes (${nm})`, "weak") : "") + (w ? chip("weak", `Weak spot: ${w}`, "weak") : "") + chip("all", "Everything") + chip("expert", "Expert only", "expert") + TOPICS.map(t => chip(t, t)).join("");
  $("btnPractice").setAttribute("aria-expanded", $("topics").classList.toggle("show")); if ($("topics").classList.contains("show")) $("topics").querySelector("button").focus({ preventScroll: true });
};
// tapping anywhere else closes the topic list
document.addEventListener("click", e => { if (!e.target.closest("#topics,#btnPractice")) $("topics").classList.remove("show"); });
$("topics").onclick = e => { const t = e.target.closest(".chip"); if (!t) return; S_topic = t.dataset.t; $("topics").classList.remove("show"); start("practice"); };
$("luGo").onclick = closeLevel;
document.addEventListener("keydown", e => { if (e.key === "Escape") { closeLevel(); $("topics").classList.remove("show"); $("btnPractice").setAttribute("aria-expanded", false); } });
$("career").onclick = () => $("btnStats").click();
$("btnStats").onclick = () => { renderStats(); show("stats"); };
$("btnStatsBack").onclick = renderHome;
let quitAt = -9e9;
$("btnQuit").onclick = () => {
  if (S.mode !== "rush" || !S.answered) return renderHome();
  if (performance.now() - quitAt > 2500) { quitAt = performance.now(); return toast("Tap again to end the shift"); }
  end();
};
$("btnMute").onclick = () => { save.mute = !save.mute; persist(); hud(); };
$("btnShare").onclick = share;
$("btnAgain").onclick = () => { start(S.viewed ? "daily" : S.mode === "daily" ? "rush" : S.mode); };
$("btnHome").onclick = renderHome;
document.addEventListener("keydown", e => {
  if (!$("game").classList.contains("active") || !S || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.target.id === "sumIn") return;
  if (e.target.closest && e.target.closest("button") && (e.key === "Enter" || e.key === " ")) return; // the focused button handles it
  if (S.phase === "done") { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); next(); } return; }
  if (S.phase === "check" && e.key.toLowerCase() === "s") return check(null);
  const b = $("foot").querySelectorAll(".act")[+e.key - 1]; if (b) b.click();
});
addEventListener("resize", () => { if (S && S.str && $("game").classList.contains("active")) string(...S.str); });
// the clock stops while the tab is hidden
document.addEventListener("visibilitychange", () => { if (!S || !S.tMax || S.phase === "done" || S.phase === "tea" || !$("game").classList.contains("active")) return; if (document.hidden) clearInterval(S.timer); else runTimer(S.tLeft); });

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

// shared with the other modes (clinic.js, mystery.js); home holds what they redraw on the home screen
window.SH = { save, persist, show, sfx, beep, buzz, confetti, shuffle, pick, rnd, esc, icon, obj, num, list, careerBar, celebrateLevel, todayNo, untilTomorrow, home: [], renderHome: () => renderHome() };
window.__muted = () => save.mute;
window.__game = { start, check, next, todayNo, get state() { return S; } }; // test hook
renderHome();
})();
