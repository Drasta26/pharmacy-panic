// Script Happens: Inside Job. Treat a patient from the inside:
// choose the medicine, land it on its target, hold its level in the window, warn about side effects, book the checks.
(() => {
"use strict";
const { save, persist, show, sfx, beep, buzz, confetti, shuffle, pick, esc, icon, obj, num, careerBar, celebrateLevel } = window.SH;
const MEDS = window.MEDS, TESTS = window.TESTS, byId = Object.fromEntries(MEDS.map(m => [m.id, m]));
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const calm = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
const title = (n, x) => `${n}`.charAt(0).toUpperCase() + `${n}`.slice(1) + (x || "");

// ---------- what is remembered ----------
// save.form: medicine id -> { n: times treated, best: stars, f: { p, m, l, i, s, t } } (choice, mechanism, level, interactions, side effects, tests)
save.form = Object.fromEntries(Object.entries(obj(save.form)).filter(([id, v]) => byId[id] && v && typeof v === "object").map(([id, v]) => [id, { n: num(v.n), best: Math.min(3, num(v.best)), f: obj(v.f) }]));
if (!["all", "mh", "ph"].includes(save.focus)) save.focus = "all";
save.jobBest = num(save.jobBest);
const FACETS = [["m", "How it works"], ["i", "Interactions"], ["s", "Side effects"], ["t", "Checks"]];
const mastered = id => { const r = save.form[id]; return r ? FACETS.filter(([k]) => r.f[k]).length : 0; };
const inFocus = f => MEDS.filter(m => f === "all" || m.group === f);

// ---------- one animation loop at a time ----------
let loopId = 0;
function loop(fn) { const id = ++loopId; let last = performance.now(); (function tick(now) { if (id !== loopId || !$("job").classList.contains("active")) return; const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now; if (!document.hidden) fn(dt, now / 1000); requestAnimationFrame(tick); })(last); }
const stopLoop = () => { loopId++; };

// ---------- art ----------
const INK = "#3d2b25", HEAD = `600 13px Fredoka, Nunito, sans-serif`;
function sizeCanvas(cv) {
  const r = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight;
  if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); }
  const c = cv.getContext("2d"); c.setTransform(r, 0, 0, r, 0, 0); return [c, w, h];
}
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
const mix = (hex, to, k) => { const a = [1, 3, 5].map(i => parseInt(hex.substr(i, 2), 16)), b = [1, 3, 5].map(i => parseInt(to.substr(i, 2), 16)); return "#" + a.map((v, i) => Math.round(v + (b[i] - v) * k).toString(16).padStart(2, "0")).join(""); };
function eyes(c, x, y, s, look, mood) {
  for (const d of [-1, 1]) {
    const ex = x + d * 7 * s;
    if (mood === "happy") { c.strokeStyle = INK; c.lineWidth = 2.2 * s; c.lineCap = "round"; c.beginPath(); c.arc(ex, y + 1.5 * s, 3.4 * s, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); continue; }
    c.fillStyle = "#fff"; c.beginPath(); c.arc(ex, y, 4.8 * s, 0, 7); c.fill();
    c.fillStyle = INK; c.beginPath(); c.arc(ex + look * 1.6 * s, y + .6 * s, 2.5 * s, 0, 7); c.fill();
    if (mood === "cross") { c.strokeStyle = INK; c.lineWidth = 2.2 * s; c.lineCap = "round"; c.beginPath(); c.moveTo(ex - d * 1 * s - 4 * s * d * -1, y - 7.5 * s); c.lineTo(ex - 4 * s * d, y - 4.6 * s); c.stroke(); }
  }
}
// A medicine molecule: a two-tone capsule with a face
function capsule(c, x, y, s, col, ang = 0, mood = "calm") {
  c.save(); c.translate(x, y); c.rotate(ang);
  const w = 30 * s, h = 17 * s;
  c.shadowColor = "rgba(61,43,37,.28)"; c.shadowBlur = 5 * s; c.shadowOffsetY = 2 * s; rr(c, -w / 2, -h / 2, w, h, h / 2); c.fillStyle = "#fff"; c.fill(); c.shadowColor = "transparent";
  c.save(); rr(c, -w / 2, -h / 2, w, h, h / 2); c.clip(); c.fillStyle = col; c.fillRect(-w / 2, -h / 2, w / 2, h); c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(-w / 2, -h / 2 + 2 * s, w, 3.2 * s); c.restore();
  rr(c, -w / 2, -h / 2, w, h, h / 2); c.strokeStyle = mix(col, INK, .35); c.lineWidth = 1.2 * s; c.stroke();
  c.fillStyle = INK; for (const d of [2.5, 9]) { c.beginPath(); c.arc(d * s, -1.5 * s, mood === "wow" ? 1.9 * s : 1.4 * s, 0, 7); c.fill(); }
  c.strokeStyle = INK; c.lineWidth = 1.3 * s; c.lineCap = "round"; c.beginPath();
  if (mood === "sad") c.arc(5.7 * s, 5.5 * s, 2.3 * s, Math.PI * 1.15, Math.PI * 1.85); else if (mood === "wow") c.arc(5.7 * s, 3.5 * s, 1.5 * s, 0, 7); else c.arc(5.7 * s, 1.8 * s, 2.5 * s, .3, Math.PI - .3);
  c.stroke(); c.restore();
}
// The four kinds of target. plug 0..1 = how docked the medicine is; on = the target is working
const KIND = { r: ["#e58aa0", "Receptor"], t: ["#8f86d8", "Transporter"], e: ["#5fb39a", "Enzyme"], c: ["#e0a24a", "Channel"] };
function protein(c, x, y, s, kind, o = {}) {
  const { plug = 0, col = "#21a091", act = "block", on = 0, t = 0, dim = 0, look = 0 } = o;
  let base = KIND[kind][0]; if (dim) base = mix(base, "#cdbfb2", dim);
  const dark = mix(base, INK, .28), lit = plug > .8 && act !== "block";
  const mood = plug > .8 ? (act === "block" ? "cross" : "happy") : "calm";
  c.save(); c.translate(x, y + Math.sin(t * 2 + x) * 1.2);
  if (lit || on > 0) { const g = c.createRadialGradient(0, 0, 4, 0, 0, 40 * s); const a = lit ? .5 + .2 * Math.sin(t * 7) : on * .6; g.addColorStop(0, `rgba(255,214,90,${a})`); g.addColorStop(1, "rgba(255,214,90,0)"); c.fillStyle = g; c.fillRect(-42 * s, -42 * s, 84 * s, 84 * s); }
  c.lineWidth = 2 * s; c.strokeStyle = dark; c.lineJoin = "round";
  const fill = () => { const g = c.createLinearGradient(-22 * s, 0, 22 * s, 0); g.addColorStop(0, mix(base, "#ffffff", .28)); g.addColorStop(.6, base); g.addColorStop(1, dark); c.fillStyle = g; c.fill(); c.stroke(); };
  if (kind === "r") { // a cup waiting for its key
    c.beginPath(); c.moveTo(-23 * s, -21 * s); c.quadraticCurveTo(-13 * s, -25 * s, -11 * s, -15 * s); c.quadraticCurveTo(0, -3 * s, 11 * s, -15 * s); c.quadraticCurveTo(13 * s, -25 * s, 23 * s, -21 * s); c.quadraticCurveTo(25 * s, 0, 14 * s, 9 * s); c.lineTo(12 * s, 25 * s); c.quadraticCurveTo(0, 30 * s, -12 * s, 25 * s); c.lineTo(-14 * s, 9 * s); c.quadraticCurveTo(-25 * s, 0, -23 * s, -21 * s); c.closePath(); fill();
  } else if (kind === "t") { // a barrel that swallows what lands on it
    rr(c, -21 * s, -20 * s, 42 * s, 46 * s, 15 * s); fill(); const m = plug > .5 ? .35 : .75 + .25 * Math.sin(t * 5 + x);
    c.fillStyle = "#4b3a63"; c.beginPath(); c.ellipse(0, -14 * s, 13 * s, 6 * s * m, 0, 0, 7); c.fill();
  } else if (kind === "e") { // a pair of jaws
    const m = plug > .5 ? .38 : .28 + .22 * Math.abs(Math.sin(t * 5 + x));
    c.beginPath(); c.moveTo(0, 2 * s); c.arc(0, 2 * s, 24 * s, -Math.PI / 2 + m, Math.PI * 1.5 - m); c.closePath(); fill();
  } else { // two pillars and a gate
    const gap = plug > .5 ? 7 : 6 + 2 * Math.sin(t * 5 + x);
    for (const d of [-1, 1]) { rr(c, d > 0 ? gap * s : (-gap - 15) * s, -22 * s, 15 * s, 48 * s, 7 * s); fill(); }
  }
  if (kind === "c") for (const d of [-1, 1]) { c.fillStyle = "#fff"; c.beginPath(); c.arc(d * 14 * s, 2 * s, 4.4 * s, 0, 7); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(d * 14 * s + look * 1.5 * s, 2.6 * s, 2.3 * s, 0, 7); c.fill(); if (mood === "cross") { c.strokeStyle = INK; c.lineWidth = 2 * s; c.beginPath(); c.moveTo(d * 9 * s, -3 * s); c.lineTo(d * 18 * s, -6.5 * s); c.stroke(); } }
  else eyes(c, 0, (kind === "e" ? 10 : 6) * s, s, look, mood);
  if (plug > 0) capsule(c, 0, (-60 + 44 * plug) * s, .82 * s, col, act === "block" ? 0 : Math.sin(t * 9) * .12, act === "block" ? "calm" : "wow");
  c.restore();
}

// The patient, see-through. One organ glows.
function body(organ, spot) {
  const o = (k, art) => `<g class="org ${k === organ ? "glow" : ""}">${art}</g>`;
  const lungs = ["bugs", "lungs"].includes(organ);
  return `<svg class="body" viewBox="0 0 220 300" aria-hidden="true"><defs><linearGradient id="bSkin" x1="0" x2="1"><stop offset="0" stop-color="#ffe3cf"/><stop offset=".5" stop-color="#ffd2b5"/><stop offset="1" stop-color="#f3b894"/></linearGradient></defs>
  <path d="M110 8c26 0 38 18 38 40 0 18-8 32-20 38v10c4 8 40 8 54 26 12 16 18 74 20 118 0 10-15 12-18 1l-14-70-4 60c0 24 2 46 2 69H52c0-23 2-45 2-69l-4-60-14 70c-3 11-18 9-18-1 2-44 8-102 20-118 14-18 50-18 54-26V86C80 80 72 66 72 48 72 26 84 8 110 8z" fill="url(#bSkin)" stroke="#e2a27c" stroke-width="2.5"/>
  ${o("vessels", `<path d="M110 96v150M110 120c-30 2-52 14-62 40l-16 72M110 120c30 2 52 14 62 40l16 72M110 246l-22 50M110 246l22 50" fill="none" stroke="#d6453d" stroke-width="5" stroke-linecap="round"/><path d="M116 100v146" stroke="#4d79c7" stroke-width="3.5" fill="none"/>`)}
  ${o("blood", organ === "blood" ? `<path d="M60 150c-10 16-16 24-16 34a16 16 0 0 0 32 0c0-10-6-18-16-34z" fill="#cf2f2f" stroke="#8d1717" stroke-width="2"/><ellipse cx="54" cy="186" rx="3.5" ry="6" fill="#fff" opacity=".6"/>` : "")}
  ${o("bone", `<path d="M80 252c-5-6 3-12 8-7 4-6 12-1 8 6l-3 40h-9z" fill="#fffaf0" stroke="#cdb998" stroke-width="2"/><path d="M140 252c5-6-3-12-8-7-4-6-12-1-8 6l3 40h9z" fill="#fffaf0" stroke="#cdb998" stroke-width="2"/>`)}
  ${o(lungs && organ === "lungs" ? "lungs" : "x", `<path d="M100 112c-22 0-34 28-32 56 1 8 26 6 31-2 3-12 3-40 1-54z" fill="#f19a9a" stroke="#c56a6a" stroke-width="2"/><path d="M120 112c22 0 34 28 32 56-1 8-26 6-31-2-3-12-3-40-1-54z" fill="#f19a9a" stroke="#c56a6a" stroke-width="2"/>`)}
  ${o("thyroid", `<path d="M110 96c-4-8-16-6-14 4 1 8 10 8 14 2 4 6 13 6 14-2 2-10-10-12-14-4z" fill="#d9607a" stroke="#a83c56" stroke-width="1.8"/>`)}
  ${o("heart", `<path d="M116 164c-14-8-22-20-15-30 5-6 12-4 15 2 4-6 13-7 17 0 5 10-4 21-17 28z" fill="#e0342f" stroke="#971b18" stroke-width="2"/><path d="M106 136c-3 3-3 7-1 10" stroke="#fff" stroke-width="2.5" stroke-linecap="round" fill="none" opacity=".7"/>`)}
  ${o("liver", `<path d="M70 178c18-8 44-8 56 0-2 14-20 24-44 24-12 0-15-14-12-24z" fill="#a4512f" stroke="#733418" stroke-width="2"/>`)}
  ${o("stomach", `<path d="M124 172c4 10 18 6 24 16 6 14-8 26-22 22-8-3-14-2-18 2 0-10 8-12 12-18 3-6 2-14 4-22z" fill="#f2a65e" stroke="#bd7430" stroke-width="2"/>`)}
  ${o("pancreas", `<path d="M96 214c12-8 34-8 46-2 4 5-4 10-12 8-12-2-20 2-28 4-8 0-11-6-6-10z" fill="#f6cf63" stroke="#b98f1d" stroke-width="2"/>`)}
  ${o("kidney", `<path d="M84 222c-10-2-16 8-13 18 4 9 14 8 14 1 0-5-4-6-3-10 1-3 6-5 2-9z" fill="#b0454f" stroke="#7c2831" stroke-width="2"/><path d="M136 222c10-2 16 8 13 18-4 9-14 8-14 1 0-5 4-6 3-10-1-3-6-5-2-9z" fill="#b0454f" stroke="#7c2831" stroke-width="2"/>`)}
  ${organ === "immune" ? o("immune", `<path d="M110 118l34 12c0 30-10 48-34 60-24-12-34-30-34-60z" fill="#7cc4ec" stroke="#2f7fae" stroke-width="3"/><path d="M96 152l10 11 20-24" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`) : ""}
  ${organ === "bugs" ? o("bugs", (spot === "chest" ? [[84, 150], [134, 140], [96, 128]] : [[104, 240], [120, 252], [112, 226]]).map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M0-15v6M0 15v-6M-15 0h6M15 0h-6M-11-11l4 4M11 11l-4-4M11-11l-4 4M-11 11l4-4" stroke="#3f7d1f" stroke-width="3" stroke-linecap="round"/><circle r="10" fill="#86c440" stroke="#3f7d1f" stroke-width="2"/><circle cx="-3.5" cy="-1" r="1.8" fill="#22310f"/><circle cx="3.5" cy="-1" r="1.8" fill="#22310f"/></g>`).join("")) : ""}
  <path d="M84 52c4 14 48 14 52 0" fill="none" stroke="none"/>
  ${o("brain", `<path d="M110 18c-7-6-18-2-19 6-9 1-12 12-6 18-3 9 6 16 14 12 4 5 11 4 11-1 0 5 7 6 11 1 8 4 17-3 14-12 6-6 3-17-6-18-1-8-12-12-19-6z" fill="#f5a3b7" stroke="#c4607c" stroke-width="2"/><path d="M110 20v34M98 28c5 0 7 4 6 8M92 42c5-2 9 0 10 4M122 28c-5 0-7 4-6 8M128 42c-5-2-9 0-10 4" fill="none" stroke="#c4607c" stroke-width="2" stroke-linecap="round"/>`)}
  </svg>`;
}
const PLACE = { brain: "brain", heart: "heart", vessels: "blood vessels", lungs: "airways", liver: "liver", stomach: "stomach", kidney: "kidneys", pancreas: "pancreas", thyroid: "thyroid", bone: "bones", blood: "blood", immune: "immune system", bugs: "bacteria" };
const packOf = (name, str, w = 74) => FX.carton({ w, h: Math.round(w * 1.18), d: Math.round(w * .13), pack: [name, str || "", "", 0, "", FX.colourOf(name)], big: true, nameOnly: !str });
const short = n => n.split(",")[0].split(" on its own")[0].split(" for ")[0];

// ---------- a shift: three patients ----------
let J = null, M = null; // the shift, and the patient in front of you
const STEPS = ["Choose", "Aim", "Dose", "Warn", "Check"];
const STARTERS = ["sertraline", "omeprazole", "amlodipine", "salbutamol", "metformin", "zopiclone", "amoxicillin", "levothyroxine"];
function choose(n = 3) {
  const pool = inFocus(save.focus), out = [], fresh = pool.filter(m => !save.form[m.id]);
  const first = !Object.keys(save.form).length;
  // new medicines first, then the ones you know least well
  const order = [...(first ? shuffle(fresh.filter(m => STARTERS.includes(m.id))) : []), ...shuffle(fresh), ...shuffle(pool.filter(m => save.form[m.id])).sort((a, b) => mastered(a.id) - mastered(b.id) || save.form[a.id].n - save.form[b.id].n)];
  // two new faces and one to revise, once there is something to revise
  const revise = !first && order.filter(m => save.form[m.id] && mastered(m.id) < 4 && !J?.log?.some(l => l.id === m.id))[0];
  for (const m of order) if (out.length < (revise ? n - 1 : n) && !out.some(x => x.id === m.id || x.area === m.area)) out.push(m);
  if (revise && !out.includes(revise)) out.push(revise);
  for (const m of order) if (out.length < n && !out.includes(m)) out.push(m);
  return out;
}
function startJob(ids) {
  const team = ids ? ids.map(id => byId[id]) : choose();
  J = { team, i: 0, log: [], score: 0 };
  show("job"); patient();
}
function patient() {
  const m = J.team[J.i];
  M = { m, step: 0, well: 46, pts: 0, f: {}, missed: [], who: { name: m.who[0], age: m.who[1], sex: m.who[2], id: m.id } };
  FX.cycleWatch([m.name.split(" ").pop(), ...m.apart.map(a => a[0].split(/[ ,]/)[0])]); // the side display never gives this one away
  $("jStage").className = "jstage"; hud(); choosePack();
}
const mood = () => M.shock ? "shock" : M.well < 30 ? "sad" : M.well > 62 ? "happy" : "neutral";
function hud() {
  $("jSteps").innerHTML = STEPS.map((s, i) => `<i class="${i < M.step ? "done" : i === M.step ? "now" : ""}"><b>${s}</b></i>`).join("");
  $("jScore").textContent = J.score;
  $("jNo").textContent = J.team.length > 1 ? `Patient ${J.i + 1} of ${J.team.length}` : "One patient";
  $("jMute").innerHTML = icon(save.mute ? "mute" : "sound"); $("jMute").setAttribute("aria-label", save.mute ? "Turn sound on" : "Turn sound off");
  strip();
}
let lastMood = "";
function strip() {
  const md = mood(), key = M.m.id + md, w = M.m.who;
  if (key !== lastMood) { lastMood = key; $("jFace").innerHTML = FX.personFor(M.who, md); }
  $("jName").innerHTML = `<b>${esc(w[0])}, ${w[1]}</b> <span>${esc(M.m.need)}</span>`;
  $("jWell").style.width = M.well + "%"; $("jWell").parentNode.className = "well " + (M.well < 30 ? "low" : M.well > 62 ? "high" : "");
  $("jWell").parentNode.setAttribute("aria-valuenow", Math.round(M.well));
}
function well(d, quiet) {
  M.well = clamp(M.well + d, 0, 100);
  if (d < -4 && !quiet) { M.shock = true; clearTimeout(M.sh); const me = M; M.sh = setTimeout(() => { me.shock = false; if (M === me) strip(); }, 900); }
  strip();
}
function points(n) { if (!n) return; M.pts += n; J.score += n; const s = $("jScore"); s.textContent = J.score; s.classList.remove("pop"); void s.offsetWidth; s.classList.add("pop"); }
// The lesson, at the player's own pace
function tell(kind, head, text, next, label = "Carry on") {
  const el = document.createElement("div"); el.className = "jtell " + kind;
  el.innerHTML = `<h3>${esc(head)}</h3><p>${text}</p><button class="big primary mid">${esc(label)}</button>`;
  $("jStage").appendChild(el); const b = el.querySelector("button"), at = performance.now() + 250;
  b.onclick = () => { if (performance.now() < at) return; b.onclick = null; next(); };
  b.focus({ preventScroll: true });
}
// a delayed step only runs if the same stage of the same patient is still on screen
const later = (fn, ms) => { const me = M, at = M.step; setTimeout(() => { if (M && M === me && M.step === at) fn(); }, ms); };
const stage = (cls, html) => { stopLoop(); $("jStage").className = "jstage " + cls; $("jStage").innerHTML = html; };

// ---------- 1. choose ----------
function choosePack() {
  const m = M.m, [name, age] = m.who; M.step = 0; hud();
  const list = shuffle([{ n: m.name, s: m.str, ok: true }, ...m.picks.map(([n, why, harm]) => ({ n, why, harm }))]);
  stage("s-pick", `<div class="counter"><div class="shelfback" aria-hidden="true">${$("stageShelves").innerHTML}</div><div class="bigface">${FX.personFor(M.who, "neutral")}</div>
    <div class="says"><p>${esc(m.say)}</p></div></div>
    <div class="chart"><h2 tabindex="-1">${esc(name)}, ${age}. ${esc(m.need)}</h2><p>${esc(m.has)}</p></div>
    <p class="ask2">Which one would you give?</p>
    <div class="packs">${list.map((p, i) => `<button class="pk" data-i="${i}">${packOf(short(p.n), p.s)}<span>${esc(p.n)}</span></button>`).join("")}</div>`);
  let tries = 0;
  $("jStage").querySelector(".packs").onclick = e => {
    const b = e.target.closest(".pk"); if (!b || b.disabled || M.step || M.busy) return; const p = list[b.dataset.i], face = $("jStage").querySelector(".bigface");
    if (p.ok) {
      M.busy = true; b.classList.add("give"); face.innerHTML = FX.personFor(M.who, "happy"); points(tries ? 8 : 20); well(tries ? 5 : 14); M.f.p = !tries; sfx.good(2); buzz(20);
      later(() => { M.busy = false; aim(); }, calm() ? 150 : 720); return;
    }
    tries++; b.disabled = true; b.classList.add("no"); well(p.harm ? -18 : -8); sfx.bad(); buzz([40, 40, 40]); M.missed.push(`${p.n}: ${p.why}`);
    face.innerHTML = FX.personFor(M.who, p.harm ? "shock" : "sad"); face.classList.remove("shake"); void face.offsetWidth; face.classList.add("shake");
    const q = $("jStage").querySelector(".ask2"); q.className = "ask2 why"; q.innerHTML = `<b>${p.harm ? "Dangerous." : "Not the best."}</b> ${esc(p.why)}. Try again.`;
  };
}

// ---------- 2. aim ----------
function aim() {
  const m = M.m, col = FX.colourOf(m.name); M.step = 1; hud();
  const list = shuffle([m.hit, ...m.miss].map((x, i) => { const [n, k] = x.split("|"); return { n, k, ok: !i, plug: 0, out: 0 }; }));
  stage("s-aim", `<p class="ask2">Where does <b>${esc(m.name)}</b> act in the ${PLACE[m.organ]}? Drag it there, or tap.</p>
    <div class="aimrow"><div class="bodybox">${body(m.organ, m.id === "amoxicillin" ? "chest" : "").replace("0 0 220 300", "40 3 140 294")}</div>
    <div class="lens">${list.map((t, i) => `<button class="tg" data-i="${i}"><canvas></canvas><span>${esc(t.n)}<small>${KIND[t.k][1]}</small></span></button>`).join("")}</div></div>
    <div class="dragpack" id="dragPack">${packOf(m.name, m.str, 58)}</div>`);
  const btns = [...$("jStage").querySelectorAll(".tg")], cvs = btns.map(b => b.querySelector("canvas")); let done = false, tries = 0;
  loop((dt, t) => cvs.forEach((cv, i) => { const [c, w, h] = sizeCanvas(cv), g = list[i]; if (g.go) g.plug = Math.min(1, g.plug + dt * 3); c.clearRect(0, 0, w, h); protein(c, w / 2, h * .62, Math.min(w, h) / 78, g.k, { plug: g.plug, act: m.act, col, t: t + i, dim: g.out ? .8 : 0 }); }));
  const hit = i => {
    const g = list[i]; if (done || g.out) return;
    if (g.ok) {
      done = true; g.go = true; btns[i].classList.add("yes"); $("dragPack").classList.add("gone"); points(tries ? 6 : 15); well(tries ? 4 : 10); M.f.m = !tries; sfx.good(4); buzz(25);
      const verb = { block: "blocks", start: "switches on", part: "partly switches on" }[m.act];
      later(() => tell("good", tries ? "Got there" : "Direct hit", `${esc(m.name)} <b>${verb}</b> the ${esc(lower(g.n))}. ${esc(m.flow[1])}.`, dose, "Give the first dose"), calm() ? 100 : 650);
    } else { tries++; g.out = 1; btns[i].classList.add("no"); btns[i].disabled = true; well(-7); sfx.bad(); buzz(50); M.missed.push(`${m.name} acts at the ${lower(m.hit.split("|")[0])}, not the ${lower(g.n)}`); }
  };
  btns.forEach((b, i) => b.onclick = () => hit(i));
  // drag the pack on to a target
  const dp = $("dragPack"); let from = null;
  dp.onpointerdown = e => { if (done) return; e.preventDefault(); from = [e.clientX, e.clientY]; dp.setPointerCapture(e.pointerId); dp.classList.add("held"); };
  dp.onmousedown = dp.ondragstart = e => e.preventDefault(); // no text selection, which would cancel the drag
  dp.onpointermove = e => { if (!from) return; dp.style.transform = `translate(${e.clientX - from[0]}px,${e.clientY - from[1]}px) scale(.8) rotate(-6deg)`; const k = under(e); btns.forEach((b, i) => b.classList.toggle("over", i === k)); };
  const under = e => btns.findIndex(b => { const r = b.getBoundingClientRect(); return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom; });
  dp.onpointerup = dp.onpointercancel = e => { if (!from) return; from = null; const k = e.type === "pointerup" ? under(e) : -1; dp.classList.remove("held"); dp.style.transform = ""; btns.forEach(b => b.classList.remove("over")); if (k >= 0) hit(k); };
}
const lower = s => /^[A-Z][a-z]+[ -]?[a-z(]/.test(s) && !/^(Bacterial 30)/.test(s) ? s[0].toLowerCase() + s.slice(1) : s;

// ---------- 3. dose ----------
// A real one-compartment model, speeded up: doses are absorbed, then cleared at a pace set by the half-life.
const NURSED = ["gentamicin", "diazepam", "haloperidol"], KIDNEY = ["lithium", "digoxin", "metformin", "gentamicin", "methotrexate", "pregabalin", "trimethoprim"];
function dose() {
  const m = M.m, col = FX.colourOf(m.name), [hitName, kind] = m.hit.split("|"), T = 21; M.step = 2; hud();
  stage("s-dose", `<canvas id="jcv" aria-label="Medicine level over time"></canvas>
    <div class="slot" id="slot"><p>Tap <b>Dose</b> to raise the level. Keep it in the green.</p></div>
    <button class="dosebtn" id="doseBtn"><b>Dose</b><small>${m.narrow ? "Narrow window: small margin" : "Half-life: " + esc(m.half)}</small></button>`);
  const cv = $("jcv"), slot = $("slot"), btn = $("doseBtn");
  const k0 = m.hours <= 3 ? .82 : m.hours <= 8 ? .68 : m.hours <= 16 ? .54 : m.hours <= 40 ? .42 : .3;
  // roomy for the first shift, then tighter through each shift and each time you meet the same medicine again
  const met = Object.keys(save.form).length, half = (m.narrow ? .105 : .145) * (1 - .06 * J.i) * (met < 3 ? 1.3 : met < 9 ? 1.12 : 1) * (1 - .05 * Math.min(3, (save.form[m.id] || { n: 0 }).n));
  const g = { on: false, t: 0, C: .1, G: 0, top: .52 + half, low: .52 - half, topTo: .52 + half, k: 1, kEnd: 0, slow: 1, inT: 0, hiT: 0, tokens: [], got: 0, seen: 0, nextTok: .8, trail: [], pops: [], shake: 0, beat: 0, over: 0, dead: false };
  const guests = shuffle([...m.apart.map(([n, why, fx]) => ({ n, why, fx, bad: true })), { n: pick(m.fine), bad: false }]).map((x, i) => ({ ...x, at: 3.6 + i * 5.7 }));
  const nursed = NURSED.includes(m.id);
  const mishaps = shuffle([
    { say: nursed ? "Nurse: “It was given twice. Sorry.”" : "“I took two. Is that bad?”", d: .27, note: "Level jumps. Ease off." },
    { say: nursed ? "Nurse: “The 8 o'clock dose was missed.”" : "“I forgot last night's.”", d: -.25, note: "Level drops. Top it up." },
    KIDNEY.includes(m.id) ? { say: "“I've been sick all day. Can't keep water down.”", k: .4, note: "Dry kidneys clear it slowly. Hold back." } : { say: nursed ? "Nurse: “The drip came out.”" : "“I took it, then I was sick.”", d: -.22, note: "Dose lost. Top it up." }
  ]).slice(0, J.i ? 2 : 1).map((x, i) => ({ ...x, at: 7.4 + i * 5.7 }));
  let guest = null, noteEnd = 0; M.g = g;
  const say = (cls, html, secs) => { slot.className = "slot " + cls; slot.innerHTML = html; noteEnd = g.t + secs; };
  const push = () => { if (g.dead) return; if (!g.on) { g.on = true; say("", `<p>Half-life ${esc(m.half)}. ${m.hours > 24 ? "It builds up, so go gently." : m.hours < 8 ? "It drops fast, so keep it coming." : "Steady does it."}</p>`, 3); } g.G += .14; btn.classList.remove("hit"); void btn.offsetWidth; btn.classList.add("hit"); beep([330 + g.C * 300], .05, "sine", .07); };
  btn.onpointerdown = e => { e.preventDefault(); push(); };
  btn.onclick = e => { if (e.detail === 0) push(); }; // keyboard and switch users
  cv.onpointerdown = e => { e.preventDefault(); push(); };
  M.key = e => { if (e.key === " " || e.key === "ArrowUp") { e.preventDefault(); if (!e.repeat) push(); return true; } if ((e.key === "x" || e.key === "X" || e.key === "Enter") && guest) { e.preventDefault(); decide(true); return true; } };
  function arrive(x) {
    guest = { ...x, left: 4.2 }; slot.className = "slot guest";
    slot.innerHTML = `<span class="gp">${packOf(short(x.n), "", 34)}</span><p><b>${esc(x.n)}</b><small>wants to join in</small></p><button id="stopBtn">Stop it</button><i class="fuse"></i>`;
    $("stopBtn").onpointerdown = e => { e.preventDefault(); decide(true); }; $("stopBtn").onclick = e => { if (e.detail === 0) decide(true); };
    beep([520, 440], .06, "square", .04);
  }
  function decide(stop) {
    const x = guest; if (!x) return; guest = null;
    if (x.bad && stop) { points(5); well(5); sfx.good(5); buzz(20); say("ok", `<p><b>Kept out.</b> ${esc(x.why)}.</p>`, 2.9); M.stops = (M.stops || 0) + 1; }
    else if (x.bad) {
      M.f.i = false; M.missed.push(`${m.name} + ${x.n}: ${x.why}`); well(-11); FX.nooo(); buzz([80, 50, 120]); g.shake = .5;
      if (x.fx === "u") { g.k = .35; g.kEnd = g.t + 6.5; g.C += .2; } else if (x.fx === "d") { g.k = 2.2; g.kEnd = g.t + 6.5; g.C -= .18; } else g.topTo = g.top - half * .7;
      say("bad", `<p><b>${{ u: "Level climbing!", d: "It's wearing off!", s: "Less room for error!" }[x.fx]}</b> ${esc(x.why)}.</p>`, 3.4);
    } else if (stop) { M.f.i = false; well(-4); sfx.bad(); M.missed.push(`${x.n} is fine with ${m.name}`); say("meh", `<p><b>False alarm.</b> ${esc(x.n)} is fine with ${esc(m.name)}.</p>`, 2.6); }
    else { points(5); well(3); sfx.good(3); M.stops = (M.stops || 0) + 1; say("ok", `<p><b>Right to let it in.</b> ${esc(x.n)} is fine here.</p>`, 2.4); }
  }
  const scene = inside(m, kind, col);
  loop((dt0, now) => {
    const [c, w, h] = sizeCanvas(cv); g.slow += ((guest || (noteEnd > g.t && /bad|ok|meh|hap/.test(slot.className)) ? .55 : 1) - g.slow) * Math.min(1, dt0 * 8);
    const dt = dt0 * g.slow;
    if (g.on && !g.dead) {
      g.t += dt;
      const a = g.G * 5 * dt; g.G -= a; g.C = clamp(g.C + a - g.C * k0 * g.k * dt, 0, 1.02);
      if (g.kEnd && g.t > g.kEnd) { g.k = 1; g.kEnd = 0; }
      g.top += (g.topTo - g.top) * Math.min(1, dt * 3);
      const high = g.C > g.top, inside = !high && g.C >= g.low;
      if (inside) { g.inT += dt; well(dt * .9, true); } else if (high) { g.hiT += dt; well(-dt * (met < 3 ? 2.5 : 5), true); } else if (g.t > 2.5) well(-dt * (met < 3 ? 1.5 : 3), true);
      if (high && g.over <= 0) { g.over = 1.5; g.pops.push({ x: .3, y: g.C, t: 0, s: `Too much: ${m.se[Math.floor(Math.random() * m.se.length)].toLowerCase()}` }); beep([200, 170], .09, "sawtooth", .05); buzz(30); } g.over -= dt;
      g.nextTok -= dt; if (g.nextTok <= 0 && g.t < T - 2.5) { g.nextTok = .72; g.seen++; const mid = (g.top + g.low) / 2; g.tokens.push({ x: 1.05, y: mid + Math.sin(g.t * 1.3 + J.i) * (g.top - g.low) * .36 }); }
      g.tokens.forEach(o => { o.x -= dt * .23; if (!o.hit && Math.abs(o.x - .3) < .02 && Math.abs(o.y - g.C) < .066) { o.hit = 1; g.got++; const n = g.got % 10; beep([[523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760][n]], .07, "triangle", .1); g.pops.push({ x: .3, y: o.y, t: 0, ring: 1 }); } });
      g.tokens = g.tokens.filter(o => o.x > -.05 && !o.hit);
      g.beat -= dt; if (g.beat <= 0) { g.beat = high ? .5 : .85; beep([72, 58], .06, "sine", .12); }
      g.trail.push([g.t, g.C]); while (g.trail.length && g.trail[0][0] < g.t - 2) g.trail.shift();
      if (guest) { guest.left -= dt0; const f = slot.querySelector(".fuse"); if (f) f.style.transform = `scaleX(${Math.max(0, guest.left / 4.2)})`; if (guest.left <= 0) decide(false); }
      else if (guests.length && g.t > guests[0].at && g.t > noteEnd) arrive(guests.shift());
      else if (mishaps.length && g.t > mishaps[0].at && g.t > noteEnd) { const x = mishaps.shift(); if (x.d) g.C = clamp(g.C + x.d, .02, 1); if (x.k) { g.k = x.k; g.kEnd = g.t + 5; } say("hap", `<p><b>${esc(x.say)}</b> ${esc(x.note)}</p>`, 2.4); beep([300, 220], .08, "square", .05); }
      else if (noteEnd && g.t > noteEnd) { noteEnd = 0; slot.className = "slot"; slot.innerHTML = `<p>${g.C > g.top ? "Too high. Let it fall." : g.C < g.low ? "Too low. Dose!" : "Lovely and steady."}</p>`; }
      if (M.well <= 0 && !g.dead) { g.dead = true; later(ambulance, 500); }
      if (g.t >= T && !guest) { g.dead = true; land(); }
    }
    g.pops.forEach(o => o.t += dt0); g.pops = g.pops.filter(o => o.t < 1.2); g.shake = Math.max(0, g.shake - dt0);
    // side by side when the canvas is wide, stacked when it is tall
    const wide = w > h * 1.5, A = wide ? [0, 0, w * .54, h] : [0, 0, w, h * .5], B = wide ? [w * .54 + 8, 0, w * .46 - 8, h] : [0, h * .5 + 8, w, h * .5 - 8];
    c.clearRect(0, 0, w, h); c.save(); if (g.shake) c.translate(Math.sin(now * 60) * 5 * g.shake, 0);
    chart(c, A, g, col, T); scene.draw(c, B, g, dt, now); c.restore();
  });
  function land() {
    stopLoop(); const frac = g.inT / Math.max(1, g.t - 1.2), pc = Math.min(100, Math.round(frac * 100)), tok = g.got / Math.max(1, g.seen);
    points(Math.round(Math.min(1, frac) * 15 + Math.min(1, tok * 1.15) * 10)); M.f.l = pc >= 70; if (M.f.i !== false) M.f.i = true; well(pc >= 70 ? 12 : pc >= 45 ? 4 : -6); pc >= 70 ? sfx.win() : sfx.tick();
    const settle = m.hours * 5, skip = ["clopidogrel", "omeprazole", "alendronic"].includes(m.id), words = settle < 36 ? `${Math.round(settle)} hours` : settle < 24 * 14 ? `${Math.round(settle / 24)} days` : settle < 24 * 60 ? `${Math.round(settle / 168)} weeks` : `${Math.round(settle / 730)} months`;
    tell(pc >= 70 ? "good" : "meh", pc >= 90 ? `${pc}% in the window. Silky` : pc >= 70 ? `${pc}% in the window` : pc >= 45 ? `${pc}% in the window. Bumpy` : `${pc}% in the window. Ouch`, `<b>Half-life:</b> ${esc(m.half)}.${skip ? "" : ` A steady dose takes about five half-lives to level out: roughly ${words}.`}${m.narrow ? " <b>Narrow window:</b> small changes matter." : ""}`, warn);
  }
}
// The level, drawn like a heart-rate strip with a safe green road through it
function chart(c, [x, y, w, h], g, col, T) {
  const Y = v => y + h - 8 - v * (h - 16); c.save(); rr(c, x, y, w, h, 16); c.clip();
  c.fillStyle = "#ffdcd2"; c.fillRect(x, y, w, h); c.fillStyle = "#dde8f6"; c.fillRect(x, Y(g.low), w, h);
  const gr = c.createLinearGradient(0, Y(g.top), 0, Y(g.low)); gr.addColorStop(0, "#c9efcf"); gr.addColorStop(.5, "#e2f8e2"); gr.addColorStop(1, "#c9efcf"); c.fillStyle = gr; c.fillRect(x, Y(g.top), w, Y(g.low) - Y(g.top));
  c.strokeStyle = "rgba(61,43,37,.07)"; c.lineWidth = 1; const off = (g.t * w * .23) % 28; c.beginPath(); for (let i = -off; i < w; i += 28) { c.moveTo(x + i, y); c.lineTo(x + i, y + h); } c.stroke();
  c.setLineDash([9, 6]); c.lineWidth = 2.5; c.strokeStyle = "#c23a31"; c.beginPath(); c.moveTo(x, Y(g.top)); c.lineTo(x + w, Y(g.top)); c.stroke(); c.strokeStyle = "#3f6fae"; c.beginPath(); c.moveTo(x, Y(g.low)); c.lineTo(x + w, Y(g.low)); c.stroke(); c.setLineDash([]);
  c.font = HEAD; c.textAlign = "right"; c.fillStyle = "#a02a22"; c.fillText("Too much", x + w - 10, y + 18); c.fillStyle = "#2b5389"; c.fillText("Too little", x + w - 10, y + h - 10);
  // time left
  c.fillStyle = "rgba(61,43,37,.14)"; rr(c, x + 10, y + 9, w * .4, 7, 3.5); c.fill(); c.fillStyle = "#0e6457"; rr(c, x + 10, y + 9, Math.max(7, w * .4 * Math.min(1, g.t / T)), 7, 3.5); c.fill();
  for (const o of g.tokens) { const px = x + o.x * w, py = Y(o.y); c.save(); c.translate(px, py); const s = 1 + .1 * Math.sin(g.t * 8 + o.x * 9); c.scale(s, s); c.fillStyle = "#ff6f61"; c.strokeStyle = "#fff"; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 7); c.bezierCurveTo(-14, -3, -7, -12, 0, -5); c.bezierCurveTo(7, -12, 14, -3, 0, 7); c.stroke(); c.fill(); c.restore(); }
  const px = x + .3 * w;
  if (g.trail.length > 1) { c.lineCap = "round"; c.lineJoin = "round"; c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 9; path(); c.strokeStyle = col; c.lineWidth = 4.5; path(); }
  function path() { c.beginPath(); g.trail.forEach(([t, v], i) => { const X = px - (g.t - t) * w * .23, yy = Y(v); i ? c.lineTo(X, yy) : c.moveTo(X, yy); }); c.stroke(); }
  const n = g.trail.length, v = n > 4 ? (g.trail[n - 1][1] - g.trail[n - 4][1]) * 9 : 0;
  capsule(c, px, Y(g.C), 1.35, col, clamp(-v, -.7, .7), g.C > g.top ? "wow" : g.C < g.low ? "sad" : "calm");
  for (const o of g.pops) { const X = x + o.x * w, yy = Y(o.y); if (o.ring) { c.strokeStyle = `rgba(255,111,97,${1 - o.t * 2})`; if (o.t < .5) { c.lineWidth = 3; c.beginPath(); c.arc(X, yy, 14 + o.t * 40, 0, 7); c.stroke(); } } else { c.globalAlpha = Math.min(1, 2.4 - o.t * 2); c.font = `600 15px Fredoka, sans-serif`; c.textAlign = "left"; c.lineWidth = 4; c.strokeStyle = "#fff"; const ty = clamp(yy - 26 - o.t * 16, y + 34, y + h); c.strokeText(o.s, X + 22, ty); c.fillStyle = "#a02a22"; c.fillText(o.s, X + 22, ty); c.globalAlpha = 1; } }
  c.restore(); rr(c, x + .75, y + .75, w - 1.5, h - 1.5, 16); c.strokeStyle = "#e6cba8"; c.lineWidth = 1.5; c.stroke();
}
// The inside view: the medicine at work, tied to the level
function inside(m, kind, col) {
  const block = m.act === "block", missK = m.miss.map(x => x.split("|")[1]);
  const P = [0, 1, 2, 3, 4, 5].map(i => { const off = i === 0 || i === 5; return { off, k: off ? missK[i ? 1 : 0] : kind, plug: 0, on: 0 }; });
  const parts = [], sparks = []; let spawn = 0;
  const msg = block ? "#ff9d2e" : "#ffc531", floaty = kind === "t" && block;
  return { draw(c, [x, y, w, h], g, dt, now) {
    const my = y + h * .62, gap = w / 6, s = Math.min(1.05, gap / 56, h / 150), X = i => x + gap * (i + .5);
    c.save(); rr(c, x, y, w, h, 16); c.clip();
    const sky = c.createLinearGradient(0, y, 0, y + h); sky.addColorStop(0, "#fff7ea"); sky.addColorStop(.62, "#ffe9d2"); sky.addColorStop(.63, "#ffd9c4"); sky.addColorStop(1, "#ffc9b2"); c.fillStyle = sky; c.fillRect(x, y, w, h);
    // cell membrane: two rows of heads with tails between
    for (let i = 0; i <= w / 13; i++) for (const d of [-1, 1]) { const mx = x + i * 13 + 4, yy = my + d * 13 + Math.sin(now * 1.5 + i * .5) * 1.5; c.strokeStyle = "#f0b48f"; c.lineWidth = 2; c.beginPath(); c.moveTo(mx - 2, yy); c.lineTo(mx - 2, yy - d * 9); c.moveTo(mx + 2, yy); c.lineTo(mx + 2, yy - d * 9); c.stroke(); c.fillStyle = "#e8926d"; c.beginPath(); c.arc(mx, yy, 5, 0, 7); c.fill(); c.fillStyle = "rgba(255,255,255,.4)"; c.beginPath(); c.arc(mx - 1.5, yy - 1.5, 1.7, 0, 7); c.fill(); }
    // the level decides how many targets are taken
    const mid = (g.low + g.top) / 2, want = clamp(g.C / mid * 3.1, 0, 4), hot = g.C > g.top;
    [2, 3, 1, 4].forEach((i, n) => { P[i].plug = clamp(P[i].plug + (want > n + .45 ? 1 : -1) * dt * 4, 0, 1); });
    [0, 5].forEach(i => { P[i].plug = clamp(P[i].plug + (hot ? 1 : -1) * dt * 4, 0, 1); });
    P.forEach((p, i) => { p.on = Math.max(0, p.on - dt * 2.5); protein(c, X(i), my, s, p.k, { plug: p.plug, col, act: p.off ? "block" : m.act, on: p.on, t: now, dim: p.off ? .55 : 0, look: Math.sin(now * .8 + i) }); });
    // the body's own messengers
    spawn -= dt; if (spawn <= 0 && parts.length < 34) { spawn = block ? .26 : .75; parts.push({ x: x + Math.random() * w, y: y - 6, i: 1 + Math.floor(Math.random() * 4), st: 0, a: 1, w: Math.random() * 6 }); }
    for (const p of parts) {
      const q = P[p.i], tx = X(p.i), ty = my - 24 * s;
      if (p.st === 0) { const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy) || 1, v = (floaty && q.plug > .5 ? 26 : 74) * dt; if (floaty && q.plug > .5 && d < 60) { p.st = 1; } else { p.x += dx / d * v + Math.sin(now * 3 + p.w) * .4; p.y += dy / d * v; }
        if (d < 9) { if (q.plug > .5 && block) { p.st = 2; p.vx = (Math.random() - .5) * 120; p.vy = -110; } else { p.st = 3; q.on = 1; if (!floaty) sparks.push({ x: tx, y: my + 22 * s, t: 0, good: !block }); } } }
      else if (p.st === 1) { p.x += Math.sin(now * 2 + p.w) * 16 * dt; p.y += (y + h * .28 + Math.sin(p.w * 9) * h * .13 - p.y) * dt * 1.5; p.a -= dt * .16; }
      else if (p.st === 2) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 90 * dt; p.a -= dt * 1.2; }
      else p.a -= dt * 5;
      if (p.a > 0) { c.globalAlpha = clamp(p.a, 0, 1); c.fillStyle = "rgba(255,170,60,.28)"; c.beginPath(); c.arc(p.x, p.y, 8.5, 0, 7); c.fill(); c.fillStyle = msg; c.beginPath(); c.arc(p.x, p.y, 5, 0, 7); c.fill(); c.fillStyle = "rgba(255,255,255,.75)"; c.beginPath(); c.arc(p.x - 1.5, p.y - 1.7, 1.6, 0, 7); c.fill(); c.globalAlpha = 1; }
    }
    for (let i = parts.length; i--;) if (parts[i].a <= 0) parts.splice(i, 1);
    if (!block) P.forEach((q, i) => { if (!q.off && q.plug > .8 && Math.random() < dt * (m.act === "part" ? 1.3 : 3)) sparks.push({ x: X(i), y: my + 22 * s, t: 0, good: true }); });
    for (const o of sparks) { o.t += dt; o.y += 46 * dt; c.globalAlpha = clamp(1.2 - o.t * 1.3, 0, 1); c.strokeStyle = o.good ? "#1b8a55" : "#d1483d"; c.lineWidth = 3.5; c.lineCap = "round"; c.beginPath(); c.moveTo(o.x + 4, o.y - 7); c.lineTo(o.x - 3, o.y); c.lineTo(o.x + 3, o.y); c.lineTo(o.x - 4, o.y + 7); c.stroke(); c.globalAlpha = 1; }
    for (let i = sparks.length; i--;) if (sparks[i].t > .95) sparks.splice(i, 1);
    // captions
    const n = P.filter(p => !p.off && p.plug > .5).length, cap = hot ? "Overflowing: it's hitting the wrong targets" : n >= 2 ? m.flow[1] : `Not enough: ${m.flow[0]} ${/s$/.test(m.flow[0]) && !/signal$/.test(m.flow[0]) ? "carry" : "carries"} on as before`;
    c.font = `600 ${w < 340 ? 12.5 : 14}px Fredoka, sans-serif`; c.textAlign = "center"; const cw = Math.min(w - 12, c.measureText(cap).width + 22); c.fillStyle = hot ? "#fff0ec" : "rgba(255,253,248,.94)"; rr(c, x + (w - cw) / 2, y + h - 31, cw, 24, 12); c.fill(); c.fillStyle = hot ? "#a02a22" : INK; c.fillText(cap, x + w / 2, y + h - 14, w - 26);
    c.font = HEAD; c.textAlign = "left"; c.lineWidth = 4; c.strokeStyle = "rgba(255,250,240,.9)"; const lab = `${title(PLACE[m.organ])}: ${lower(m.hit.split("|")[0])}`; c.strokeText(lab, x + 12, y + 19, w - 24); c.fillStyle = INK; c.fillText(lab, x + 12, y + 19, w - 24);
    c.restore(); rr(c, x + .75, y + .75, w - 1.5, h - 1.5, 16); c.strokeStyle = "#e6cba8"; c.lineWidth = 1.5; c.stroke();
  } };
}

// ---------- 4. warn ----------
function warn() {
  const m = M.m; M.step = 3; hud(); M.key = null;
  const bub = shuffle([...m.se.map(s => ({ s, ok: true })), ...m.not.map(s => ({ s })), ...shuffle(window.DAFT).slice(0, 2).map(s => ({ s, daft: 1 }))]);
  // never open with two decoys in a row, so there is always something to catch early
  if (!bub[0].ok) { const j = bub.findIndex(b => b.ok); [bub[0], bub[j]] = [bub[j], bub[0]]; }
  stage("s-warn", `<p class="ask2">Pop the <b>four real side effects</b> of ${esc(m.name)}. Let the nonsense float away.</p>
    <div class="leaf" id="leaf">${m.se.map(() => `<i></i>`).join("")}</div>
    <div class="sky" id="sky">${body(m.organ, m.id === "amoxicillin" ? "chest" : "")}</div>`);
  const sky = $("sky"), leaf = [...$("leaf").children]; let n = 0, miss = 0, over = false, next = 0, idx = 0; const live = [];
  const els = bub.map((b, i) => { const e = document.createElement("button"); e.className = "bub"; e.textContent = b.s; e.style.visibility = "hidden"; sky.appendChild(e); b.e = e; b.lane = i % 2; e.onpointerdown = ev => { ev.preventDefault(); hit(b); }; e.onclick = ev => { if (ev.detail === 0) hit(b); }; return e; });
  function hit(b) {
    if (over || b.done) return; b.done = true;
    if (b.ok) { leaf[n].textContent = b.s; leaf[n].className = "in"; n++; b.e.classList.add("pop"); points(3); well(3); sfx.good(n); buzz(15); if (n === m.se.length) finish(); }
    else { miss++; b.e.classList.add("bad"); points(0); well(-4); sfx.bad(); buzz(40); M.missed.push(b.daft ? `${b.s} is not a side effect. Nice try` : `${b.s} is not a known effect of ${m.name}`); if (b.daft) b.e.textContent = pick(["If only", "You wish", "That's just you"]); }
  }
  const speed = clamp(.155 + .015 * J.i, .15, .19);
  loop(dt => {
    if (over) return; const H = sky.clientHeight, W = sky.clientWidth;
    next -= dt; if (next <= 0 && idx < bub.length) { const b = bub[idx++]; b.y = 0; b.e.style.visibility = ""; live.push(b); next = 1.15; }
    live.forEach(b => { if (b.gone) return; b.y += dt * speed; const bw = b.e.offsetWidth, x = b.lane ? W * .74 - bw / 2 : W * .26 - bw / 2; b.e.style.transform = `translate(${clamp(x + Math.sin(b.y * 9 + b.lane) * 10, 2, W - bw - 2)}px,${(H - 50) - b.y * (H + 10)}px)`; if (b.y > 1.02) { b.gone = true; b.e.style.visibility = "hidden"; } });
    if (idx === bub.length && live.every(b => b.gone || b.done)) finish();
  });
  function finish() {
    if (over) return; over = true; stopLoop(); const left = m.se.filter(s => !leaf.some(l => l.textContent === s)); left.forEach((s, i) => { leaf[n + i].textContent = s; leaf[n + i].className = "miss"; M.missed.push(`${m.name} can cause ${s.toLowerCase()}`); });
    M.f.s = !left.length && !miss; if (left.length) well(-3 * left.length); sky.classList.add("rest"); if (M.f.s) sfx.win();
    later(() => tell(M.f.s ? "good" : "meh", M.f.s ? "Fully warned" : left.length ? `Forgot to mention ${left.length}` : "Right ones, plus a rumour", `<b>${esc(m.name)}:</b> ${esc(m.se.map((s, i) => i ? s.toLowerCase() : s).join(", "))}.`, tests), calm() ? 100 : 450);
  }
}

// ---------- 5. check ----------
const kit = ([, , shape, col]) => shape === "tube" ? `<svg viewBox="0 0 40 40"><rect x="14" y="8" width="12" height="28" rx="6" fill="#fff" stroke="#9d8c7f" stroke-width="1.5"/><path d="M14.8 20h10.4v10a5.2 5.2 0 0 1-10.4 0z" fill="#b3262b"/><rect x="12" y="3" width="16" height="9" rx="2.5" fill="${col}"/><rect x="16.5" y="14" width="2.5" height="15" rx="1.2" fill="#fff" opacity=".7"/></svg>`
  : shape === "cuff" ? `<svg viewBox="0 0 40 40"><circle cx="20" cy="17" r="12" fill="#fff" stroke="${col}" stroke-width="3.5"/><path d="M20 17l5-6" stroke="#c23a31" stroke-width="2.5" stroke-linecap="round"/><path d="M20 29v5q0 3 6 3h5" stroke="${col}" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`
  : shape === "ecg" ? `<svg viewBox="0 0 40 40"><rect x="3" y="7" width="34" height="26" rx="4" fill="#fff0ec" stroke="${col}" stroke-width="2"/><path d="M6 21h8l3-8 5 15 3-7h9" stroke="${col}" stroke-width="2.5" fill="none" stroke-linejoin="round" stroke-linecap="round"/></svg>`
  : `<svg viewBox="0 0 40 40"><rect x="5" y="9" width="30" height="26" rx="6" fill="#dfe8ec" stroke="${col}" stroke-width="2"/><path d="M12 19a8 8 0 0 1 16 0z" fill="#fff" stroke="${col}" stroke-width="1.5"/><path d="M20 19l3-5" stroke="#c23a31" stroke-width="2" stroke-linecap="round"/></svg>`;
function tests() {
  const m = M.m; M.step = 4; hud();
  const keys = shuffle([...m.mon, ...m.nomon]), on = new Set(); let done = false;
  stage("s-test", `<p class="ask2">Which checks does ${esc(m.who[0])} need on ${esc(m.name)}?</p>
    <div class="kits">${keys.map(k => `<button class="kit" data-k="${k}" aria-pressed="false">${kit(TESTS[k])}<b>${TESTS[k][0]}</b><small>${TESTS[k][1]}</small></button>`).join("")}</div>
    <button class="big primary mid" id="sendLab">No routine tests needed</button>`);
  const btns = [...$("jStage").querySelectorAll(".kit")], send = $("sendLab");
  btns.forEach(b => b.onclick = () => { if (done) return; const k = b.dataset.k; on.has(k) ? on.delete(k) : on.add(k); b.classList.toggle("on", on.has(k)); b.setAttribute("aria-pressed", on.has(k)); beep([on.has(k) ? 620 : 420], .05, "triangle", .08); send.textContent = on.size ? `Send ${on.size} to the lab` : "No routine tests needed"; });
  send.onclick = () => {
    if (done) return; done = true; const need = m.mon.filter(k => !on.has(k)), extra = [...on].filter(k => !m.mon.includes(k)), ok = !need.length && !extra.length;
    btns.forEach(b => { const k = b.dataset.k, want = m.mon.includes(k); b.classList.remove("on"); b.classList.add(want ? (on.has(k) ? "yes" : "forgot") : on.has(k) ? "no" : "rest"); }); send.remove();
    const share = m.mon.length ? (m.mon.length - need.length) / m.mon.length : extra.length ? 0 : 1; points(Math.max(0, Math.round(13 * share) - 3 * extra.length)); well(ok ? 10 : need.length ? -5 * need.length : -2); M.f.t = ok; ok ? sfx.win() : sfx.bad();
    need.forEach(k => M.missed.push(`${m.name} needs a check: ${TESTS[k][0].toLowerCase()}`)); extra.forEach(k => M.missed.push(`${TESTS[k][0]} isn't a routine check for ${m.name}`));
    const names = m.mon.map(k => TESTS[k][0].toLowerCase());
    tell(ok ? "good" : "meh", ok ? (m.mon.length ? "Spot on" : "Right. No blood wasted") : need.length ? "Something was missed" : "The lab says: why?", m.mon.length ? `<b>For ${esc(m.who[0])}:</b> ${esc(names.join(", "))}.` : `No routine blood tests for ${esc(m.name)} here. Review how it's going instead.`, epilogue, "Six weeks later");
  };
}

// ---------- how it turned out ----------
function ambulance() { M.missed.push(`${M.m.name} spent too long outside its window`); M.f.i = false; M.fail = true; M.well = 0; epilogue(); }
function epilogue() {
  if (M.well <= 0) M.fail = true;
  const m = M.m, pts = M.pts, stars = M.fail ? 0 : Math.min(pts >= 88 ? 3 : pts >= 65 ? 2 : pts >= 40 ? 1 : 0, M.well >= 60 ? 3 : M.well >= 35 ? 2 : 1), good = stars >= 2, rec = save.form[m.id], first = !rec, r = rec || { n: 0, best: 0, f: {} };
  const before = mastered(m.id); r.n++; r.best = Math.max(r.best, stars); Object.keys(M.f).forEach(k => { if (M.f[k]) r.f[k] = 1; }); save.form[m.id] = r; const xp = Math.round(pts / 2) + 5; save.xp += xp; J.xp = (J.xp || 0) + xp; persist();
  J.log.push({ id: m.id, stars, good, pts, missed: M.missed.slice(), f: { ...M.f } }); M.step = 5; hud(); M.key = null; const all = mastered(m.id) === 4;
  stage("s-end " + (good ? "good" : "poor"), `<div class="endface">${FX.personFor(M.who, good ? "happy" : "sad")}${M.fail ? `<span class="nee">🚑</span>` : ""}</div>
    <div class="stars" role="img" aria-label="${stars} of 3 stars">${[0, 1, 2].map(i => `<svg viewBox="0 0 24 24" class="${i < stars ? "on" : ""}" style="--d:${i * .16}s"><path d="M12 2l3 6.5 7 .900-5.1 4.9 1.3 7L12 17.9 5.8 21.3l1.3-7L2 9.4l7-.900z"/></svg>`).join("")}</div>
    <h2 tabindex="-1">${esc(M.fail ? m.lose : good ? m.win : stars ? `${m.who[0]} is all right. Just.` : m.lose)}</h2>
    <p class="pearl2">${esc(m.pearl)}</p>
    <div class="unlock ${all ? "gold" : ""}">${packOf(m.name, m.str, 48)}<div><b>${first ? "New in your formulary" : all && before < 4 ? "Mastered" : esc(m.name)}</b><div class="fac">${FACETS.map(([k, n]) => `<span class="${r.f[k] ? "on" : ""}">${r.f[k] ? icon("check") : ""}${n}</span>`).join("")}</div></div></div>
    <button class="big primary mid" id="jNext">${J.i + 1 < J.team.length ? "Next patient" : "Finish the shift"}</button>`);
  $("jStage").querySelector("h2").focus({ preventScroll: true });
  if (good) { stars === 3 ? confetti() : 0; [0, 1, 2].slice(0, stars).forEach(i => setTimeout(() => beep([659 + i * 180], .12, "triangle"), 180 + i * 160)); } else sfx.bad();
  $("jNext").onclick = () => { if (++J.i < J.team.length) patient(); else finishShift(); };
}
function finishShift() {
  const total = J.score, best = J.team.length === 3 && total > save.jobBest, n = J.log.filter(l => l.good).length, len = J.log.length; if (best) save.jobBest = total; save.played++; persist(); M.step = 5;
  const notes = J.log.flatMap(l => l.missed.map(t => [byId[l.id].name, t])), form = Object.keys(save.form).length;
  $("jNo").textContent = "Shift over";
  stage("s-over", `<div class="paper"><h2 tabindex="-1">${n === len ? pick(["Everyone went home happy", "Discharged. All of them", "Not a single ambulance"]) : n ? `${n} of ${len} went home happy` : "We don't talk about today"}</h2>
    <div class="team">${J.log.map(l => { const m = byId[l.id]; return `<div class="${l.good ? "ok" : "hurt"}">${FX.personFor({ name: m.who[0], age: m.who[1], sex: m.who[2], id: m.id }, l.good ? "happy" : "sad")}<b>${esc(m.name)}</b><span>${"★".repeat(l.stars)}<i>${"★".repeat(3 - l.stars)}</i></span></div>`; }).join("")}</div>
    <div class="rstats"><div><b>${total}/${len * 100}</b>${best ? "Your best shift" : `Best: ${save.jobBest}`}</div><div><b>${form}/${MEDS.length}</b>medicines met</div></div>
    <div class="career">${careerBar(J.xp)}</div>
    <button class="big primary mid" id="jShare">${icon("share")}<span class="lbl">Share my shift</span></button>
    <div class="row"><button class="big hot mid" id="jAgain">${icon("redo")}Again</button><button class="big soft mid" id="jHome">${icon("home")}Home</button></div>
    ${notes.length ? `<div class="recap"><h3>Worth remembering</h3>${notes.slice(0, 9).map(([, t]) => `<p>${esc(t)}.</p>`).join("")}</div>` : `<p class="tag">Nothing to correct. Annoyingly good.</p>`}</div>`);
  if (n === len) { confetti(); sfx.win(); }
  $("jShare").onclick = () => window.SH.send(shareJob(), $("jShare")); $("jAgain").onclick = () => startJob(); $("jHome").onclick = leave;
  celebrateLevel();
}
function shareJob() {
  const url = location.href.split("#")[0].split("?")[0], bad = J.log.find(l => !l.good);
  const rows = J.log.map(l => `${l.good ? "🙂" : "🚑"} ${"⭐".repeat(l.stars) || "💀"} ${FACETS.map(([k]) => l.f[k] ? "🟩" : "🟥").join("")}`);
  return `🧬 Script Happens: Inside Job ${J.score}/${J.log.length * 100}\n${rows.join("\n")}\n${bad ? byId[bad.id].lose : "Three patients in. Three patients out. Alive."}\n${url}`.replace("Three patients in. Three patients out. Alive.", J.log.length === 3 ? "Three patients in. Three patients out. Alive." : byId[J.log[0].id].win);
}
function leave() { stopLoop(); if (M) { M.key = null; clearTimeout(M.sh); } M = J = null; $("jStage").innerHTML = ""; window.SH.renderHome(); }

// share sheet on phones, clipboard elsewhere
window.SH.send = async (text, btn) => {
  try { if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { if (e && e.name === "AbortError") return; }
  const l = btn.querySelector(".lbl"), o = l.textContent;
  try { await navigator.clipboard.writeText(text); l.textContent = "Copied. Paste it in your group chat"; setTimeout(() => l.textContent = o, 2200); } catch { prompt("Copy your score:", text); }
};

// ---------- wiring ----------
let quitAt = -9e9;
$("jQuit").onclick = () => { if (!M || M.step === 5 || (!M.step && !J.i) || performance.now() - quitAt < 2500) return leave(); quitAt = performance.now(); $("jNo").textContent = "Tap again to leave"; setTimeout(() => { if (M) hud(); }, 2400); };
$("jMute").onclick = () => { save.mute = !save.mute; persist(); hud(); };
document.addEventListener("keydown", e => {
  if (!$("job").classList.contains("active") || !M || e.ctrlKey || e.metaKey || e.altKey) return;
  if (M.key && !(e.target.closest && e.target.closest("button:not(#doseBtn)") && (e.key === " " || e.key === "Enter")) && M.key(e)) return;
  const n = +e.key; if (n >= 1 && n <= 9) { const b = $("jStage").querySelectorAll(".pk,.tg,.kit")[n - 1]; if (b) b.click(); }
});
const focusBtns = [...document.querySelectorAll("#focus button")];
focusBtns.forEach(b => b.onclick = () => { save.focus = b.dataset.f; persist(); home(); beep([500], .04, "triangle", .06); });
$("btnJob").onclick = () => startJob();
function home() {
  focusBtns.forEach(b => { b.classList.toggle("on", b.dataset.f === save.focus); b.setAttribute("aria-pressed", b.dataset.f === save.focus); });
  const pool = inFocus(save.focus), met = pool.filter(m => save.form[m.id]).length;
  $("jobLabel").textContent = !Object.keys(save.form).length ? "Go inside the patient" : save.jobBest ? `${met} of ${pool.length} medicines met. Best ${save.jobBest}` : `${met} of ${pool.length} medicines met`;
}
window.SH.home.push(home); home();
Object.assign(window.SH, { startJob, packOf, FACETS, mastered, inFocus, PLACE, KIND, lower, body });
window.__job = { startJob, get J() { return J; }, get M() { return M; }, aim, dose, warn, tests, epilogue, patient }; // test hook
})();
