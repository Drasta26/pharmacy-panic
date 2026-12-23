// MedSwot: Mystery Medicine (three patients a day: which medicine did it?) and the Formulary (every medicine you have met)
(() => {
"use strict";
const { save, persist, show, sfx, buzz, confetti, shuffle, rnd, esc, icon, obj, num, list, todayNo, untilTomorrow, packOf, FACETS, mastered, inFocus, PLACE, lower, startJob, send, celebrateLevel } = window.SH, FX = window.FX;
const MEDS = window.MEDS, TESTS = window.TESTS, byId = Object.fromEntries(MEDS.map(m => [m.id, m])), $ = id => document.getElementById(id);
const title = s => s[0].toUpperCase() + s.slice(1);

const CASES = window.CASES, caseOf = Object.fromEntries(CASES.map(c => [c.id, c])), DAILY = 3, STARS = 3;

// save.myst: today's stars, one per finished case. save.mystLog: day -> 1 + stars (older entries: guesses taken).
save.mystLog = Object.fromEntries(Object.entries(obj(save.mystLog)).filter(([, v]) => Number.isInteger(v) && v >= 0 && v <= DAILY * STARS + 1));
save.myst = obj(save.myst); save.myst = { day: num(save.myst.day), s: list(save.myst.s).filter(n => Number.isInteger(n) && n >= 0 && n <= STARS).slice(0, DAILY) };
const ORDER = shuffle(CASES, rnd(20261223)); // the same three cases for everyone on the same day
const casesFor = day => Array.from({ length: DAILY }, (_, i) => ORDER[(((day * DAILY + i) % ORDER.length) + ORDER.length) % ORDER.length]);
const streak = () => { let n = todayNo(), s = 0; if (!save.mystLog[n]) n--; while (save.mystLog[n]) { s++; n--; } return s; };
const stars = n => `<span class="mstars" role="img" aria-label="${n} of ${STARS} stars">${"★".repeat(n)}<i>${"★".repeat(STARS - n)}</i></span>`;

let Q = null; // { daily, day, deck, i, got: [stars] }
let K = null; // this case: { c, bag, clues, stars, out: [ruled out], step: who | fix | done, tried: [fixes ruled out], fixes }
function open(daily) {
  const day = todayNo();
  if (daily) { if (save.myst.day !== day) save.myst = { day, s: [] }; Q = { daily, day, deck: casesFor(day), got: save.myst.s }; }
  else { const today = casesFor(day); Q = { daily: false, deck: shuffle(CASES.filter(c => !today.includes(c))).slice(0, DAILY), got: [] }; }
  show("mystery");
  if (Q.got.length >= DAILY) end(); else begin();
}
function begin() {
  const c = Q.deck[Q.got.length], r = Q.daily ? rnd(Q.day * 10 + Q.got.length) : Math.random;
  K = { c, bag: shuffle(c.bag, r), fixes: shuffle(c.fixes, r), clues: 1, stars: STARS, out: [], tried: [], step: "who", note: "" };
  draw();
}
const face = mood => FX.personFor({ name: K.c.who[0], age: K.c.who[1], sex: K.c.who[2], id: K.c.id }, mood);
function draw() {
  const { c, step } = K, guilty = c.bag[0], solved = step !== "who";
  $("mTitle").textContent = `${Q.daily ? "Patient" : "Practice"} ${Q.got.length + (step === "done" ? 0 : 1)} of ${DAILY}`;
  $("mBody").innerHTML = `<div class="mside${K.note ? " noted" : ""}"><div class="mcase"><div class="mface">${face(step === "done" ? "happy" : solved ? "shock" : "sad")}</div><div><p class="msay">“${esc(c.say)}”</p><p class="mwho">${esc(c.who[0])}, ${c.who[1]}</p><h3>${esc(c.problem)}</h3></div></div>
    ${solved ? "" : `<p class="mask">One of these is causing it. Which one?</p>`}
    <div class="mbag${solved ? " solved" : ""}">${K.bag.map((m, i) => { const out = K.out.includes(m), it = solved && m === guilty; return `<button data-i="${i}" class="${out ? "out" : it ? "guilty" : ""}" ${solved || out ? "disabled" : ""} aria-label="${esc(m[0])} ${esc(m[1])}${out ? ", ruled out" : it ? ", the culprit" : ""}">${packOf(m[0], m[1], 46)}<span><b>${esc(m[0])}</b>${esc(m[1])}</span></button>`; }).join("")}</div></div>
    <div class="mside">    <div class="mnote" aria-live="polite">${K.note}</div>
    ${step === "who" ? `<ol class="mclues">${c.clues.slice(0, K.clues).map(t => `<li>${esc(t)}</li>`).join("")}</ol>${K.clues < c.clues.length ? `<button class="mmore" id="mMore">Another clue<small>costs a star</small></button>` : ""}`
    : step === "fix" ? `<p class="mask">Now what do you do?</p><div class="mfix">${K.fixes.map((f, i) => `<button data-i="${i}" ${K.tried.includes(f) ? `class="out" disabled` : ""}>${esc(f[0])}</button>`).join("")}</div>`
    : `<div class="mwhy"><p><b>${esc(c.fixes[0][0])}.</b></p><p>${esc(c.why)}</p></div><button class="big primary mid" id="mNext">${Q.got.length < DAILY ? "Next patient" : "See how you did"}</button>`}</div>`;
  $("mStars").innerHTML = stars(K.stars);
  if ($("mMore")) $("mMore").onclick = () => { lose(); K.clues++; K.note = ""; draw(); sfx.tap && sfx.tap(); };
  if ($("mNext")) $("mNext").onclick = () => { if (Q.got.length < DAILY) begin(); else end(); $("mScroll").scrollTop = 0; };
  document.querySelectorAll(".mbag button").forEach(b => b.onclick = () => accuse(+b.dataset.i));
  document.querySelectorAll(".mfix button").forEach(b => b.onclick = () => act(+b.dataset.i));
}
const lose = () => { K.stars = Math.max(0, K.stars - 1); };
const said = (cls, head, text) => `<p class="${cls}"><b>${esc(head)}</b> ${esc(text)}</p>`;
function accuse(i) {
  const m = K.bag[i]; if (K.step !== "who" || K.out.includes(m)) return;
  if (m === K.c.bag[0]) { K.step = "fix"; K.note = said("yes", "Got it.", `It's the ${medName(m[0])}.`); sfx.good(2); buzz(20); }
  else { lose(); K.out.push(m); K.clues = Math.min(K.c.clues.length, K.clues + 1); K.note = said("no", `Not ${medName(m[0])}.`, m[2]); sfx.bad(); buzz(40); }
  draw();
}
const medName = n => n[0].toLowerCase() + n.slice(1);
function act(i) {
  const f = K.fixes[i]; if (K.step !== "fix" || K.tried.includes(f)) return;
  if (f !== K.c.fixes[0]) { lose(); K.tried.push(f); K.note = said("no", "Not that.", f[1]); sfx.bad(); buzz(40); return draw(); }
  K.step = "done"; K.note = said("yes", K.stars === STARS ? "Case closed." : "Sorted.", `${K.c.who[0]} is in safe hands.`);
  Q.got.push(K.stars); save.xp += Q.daily ? 5 + K.stars * 5 : 2 + K.stars;
  if (Q.daily && Q.got.length >= DAILY) save.mystLog[Q.day] = 1 + total();
  persist(); draw(); sfx.win(); if (K.stars === STARS) confetti(); celebrateLevel();
}
const total = () => Q.got.reduce((a, b) => a + b, 0);
function end() {
  K = null; const t = total(), max = DAILY * STARS;
  $("mTitle").textContent = Q.daily ? "Mystery Medicine" : "Practice"; $("mStars").innerHTML = "";
  $("mBody").innerHTML = `<div class="mend"><h2>${t === max ? "Nothing gets past you" : t >= max * .6 ? "Good detective work" : "They nearly got away"}</h2><p class="mtotal">${t} of ${max} stars</p>
    <ul>${Q.got.map((n, i) => { const c = Q.deck[i]; return `<li>${packOf(c.bag[0][0], c.bag[0][1], 40)}<div><b>${esc(c.bag[0][0])}</b><span>${esc(c.problem)}</span></div>${stars(n)}</li>`; }).join("")}</ul>
    ${Q.daily ? `<button class="big primary mid" id="mShare">${icon("share")}<span class="lbl">Share my result</span></button>` : ""}<div class="row"><button class="big hot mid" id="mAgain">${Q.daily ? "Practise more" : "Three more"}</button><button class="big soft mid" id="mHome">Home</button></div>
    ${Q.daily ? `<p class="nextdaily">New patients in ${untilTomorrow()}${streak() > 1 ? `. ${streak()} days in a row` : ""}</p>` : ""}</div>`;
  if ($("mShare")) $("mShare").onclick = () => send(shareText(), $("mShare"));
  $("mAgain").onclick = () => open(false); $("mHome").onclick = () => window.SH.renderHome();
}
function shareText() {
  return `🔎 MedSwot: Mystery Medicine #${Q.day} ${total()}/${DAILY * STARS}\n${Q.got.map(n => "⭐".repeat(n) + "▫️".repeat(STARS - n)).join("\n")}\nWhich medicine did it?\n${location.href.split("#")[0].split("?")[0]}`;
}
function help() {
  const el = $("mHelp");
  el.innerHTML = `<div class="paper mh" role="dialog" aria-modal="true" aria-labelledby="mhT"><h2 id="mhT">How to play</h2>
    <p>Each patient has a new problem. One medicine in their bag is causing it.</p>
    <ol><li>Read the clue and tap the culprit.</li><li>Choose what to do about it.</li></ol>
    <p>You start each case with three stars. An extra clue or a wrong tap costs one. There are three new patients a day.</p>
    <button class="big primary mid" id="mhClose">Got it</button></div>`;
  el.classList.add("show"); $("mystery").inert = true; $("mhClose").onclick = closeHelp; $("mhClose").focus({ preventScroll: true });
}
function closeHelp() { if (!$("mHelp").classList.contains("show")) return; $("mHelp").classList.remove("show"); $("mystery").inert = false; $("mHelpBtn").focus({ preventScroll: true }); }
$("mHelpBtn").onclick = help; $("mHelp").onclick = e => { if (e.target === $("mHelp")) closeHelp(); };
$("mBack").onclick = () => window.SH.renderHome();
$("btnMystery").onclick = () => open(true);

// ---------- the formulary ----------
let tab = "all";
function shelf() {
  const pool = inFocus(tab), met = pool.filter(m => save.form[m.id]), areas = [...new Set(pool.map(m => m.area))];
  $("fCount").textContent = `${met.length} of ${pool.length} met, ${pool.filter(m => mastered(m.id) === 4).length} mastered`;
  document.querySelectorAll("#fTabs button").forEach(b => { b.classList.toggle("on", b.dataset.f === tab); b.setAttribute("aria-pressed", b.dataset.f === tab); });
  $("fGrid").innerHTML = areas.map(a => `<h3>${esc(a)}</h3><div class="fshelf">${pool.filter(m => m.area === a).map(m => { const r = save.form[m.id], n = mastered(m.id); return `<button data-id="${m.id}" class="${r ? n === 4 ? "gold" : "met" : "new"}" aria-label="${r ? `${esc(m.name)}, ${n} of 4 skills` : "Not met yet"}">${packOf(r ? m.name : "?", r ? m.str : "", 54)}<span>${r ? FACETS.map(([k]) => `<i class="${r.f[k] ? "on" : ""}"></i>`).join("") : "Not met"}</span></button>`; }).join("")}</div>`).join("");
}
function card(m) {
  const r = save.form[m.id], el = $("fCard"), [n, k] = m.hit.split("|");
  if (!r) { el.innerHTML = `<div class="paper" role="dialog" aria-modal="true" aria-label="Not met yet"><h2>Not met yet</h2><p class="tag">${esc(m.who[0])}, ${m.who[1]}, is in the waiting room. ${esc(m.need)}.</p><button class="big primary mid" id="fPlay">See them now</button><button class="big soft mid" id="fClose">Back to the shelf</button></div>`; }
  else el.innerHTML = `<div class="paper fc" role="dialog" aria-modal="true" aria-label="${esc(m.name)}"><div class="fctop">${packOf(m.name, m.str, 62)}<div><h2>${esc(m.name)}</h2><p>${esc(m.cls)}. ${m.legal === "CD" ? "Controlled drug" : m.legal === "P" ? "Some packs sold in pharmacies" : "Prescription only"}</p><p>${"★".repeat(r.best)}${"☆".repeat(3 - r.best)}</p></div></div>
    <dl><dt>How it works</dt><dd>${title({ block: "blocks", start: "switches on", part: "partly switches on" }[m.act])} the ${esc(lower(n))} (${({ r: "a receptor", t: "a transporter", e: "an enzyme", c: "a channel" })[k]} in the ${PLACE[m.organ]}). ${esc(m.flow[1])}.</dd>
    <dt>Half-life</dt><dd>${esc(title(m.half))}${m.narrow ? ". Narrow window" : ""}</dd><dt>Warn about</dt><dd>${esc(m.se.map((s, i) => i ? s.toLowerCase() : s).join(", "))}</dd>
    <dt>Keep apart</dt><dd>${m.apart.map(([a, w]) => `<b>${esc(a)}.</b> ${esc(w)}.`).join("<br>")}</dd><dt>Checks for ${esc(m.who[0])}</dt><dd>${m.mon.length ? m.mon.map((t, i) => i ? TESTS[t][0].toLowerCase() : TESTS[t][0]).join(", ") : "No routine tests"}</dd><dt>Remember</dt><dd>${esc(m.pearl)}</dd></dl>
    <div class="row"><button class="big primary mid" id="fPlay">Treat again</button><button class="big soft mid" id="fClose">Close</button></div></div>`;
  el.classList.add("show"); $("app").querySelector("#formulary .paper").inert = true; $("fPlay").onclick = () => { closeCard(); startJob([m.id]); }; $("fClose").onclick = closeCard; $("fPlay").focus({ preventScroll: true }); el.querySelector(".paper").scrollTop = 0;
}
function closeCard() { $("fCard").classList.remove("show"); $("app").querySelector("#formulary .paper").inert = false; }
$("fGrid").onclick = e => { const b = e.target.closest("button"); if (b) card(byId[b.dataset.id]); };
$("fCard").onclick = e => { if (e.target === $("fCard")) closeCard(); };
document.addEventListener("keydown", e => { if (e.key === "Escape") { closeCard(); closeHelp(); } });
document.querySelectorAll("#fTabs button").forEach(b => b.onclick = () => { tab = b.dataset.f; shelf(); });
$("btnForm").onclick = () => { tab = save.focus; shelf(); show("formulary"); };
$("fBack").onclick = () => window.SH.renderHome();

function home() {
  const today = save.myst.day === todayNo() ? save.myst.s : [], left = DAILY - today.length, s = streak();
  $("mystLabel").textContent = !left ? `${today.reduce((a, b) => a + b, 0)} of ${DAILY * STARS} stars` : today.length ? `${left} patient${left > 1 ? "s" : ""} left` : s ? `${s}-day streak` : "Which one did it?";
}
window.SH.home.push(home); home();
window.__myst = { open, accuse, act, shelf, get Q() { return Q; }, get K() { return K; } }; // test hook
})();
