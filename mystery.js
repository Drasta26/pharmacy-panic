// Script Happens: Mystery Medicine (one a day, six guesses) and the Formulary (every medicine you have met)
(() => {
"use strict";
const { save, persist, show, sfx, beep, confetti, shuffle, pick, rnd, esc, icon, obj, num, list, todayNo, untilTomorrow, packOf, FACETS, mastered, inFocus, PLACE, lower, startJob, send, celebrateLevel } = window.SH;
const MEDS = window.MEDS, TESTS = window.TESTS, byId = Object.fromEntries(MEDS.map(m => [m.id, m])), $ = id => document.getElementById(id);
const title = s => s[0].toUpperCase() + s.slice(1), GUESSES = 6;

// save.myst: today's guesses. save.mystLog: day -> guesses taken (0 = beaten by it)
save.mystLog = Object.fromEntries(Object.entries(obj(save.mystLog)).filter(([, v]) => Number.isInteger(v) && v >= 0 && v <= GUESSES));
save.myst = obj(save.myst); save.myst = { day: num(save.myst.day), g: list(save.myst.g).filter(id => byId[id]).slice(0, GUESSES) };
const ORDER = shuffle(MEDS, rnd(20261201)); // same medicine for everyone on the same day
const answerFor = day => ORDER[((day % ORDER.length) + ORDER.length) % ORDER.length];
const streak = () => { let n = todayNo(), s = 0; if (!save.mystLog[n]) n--; while (save.mystLog[n]) { s++; n--; } return s; };

let Q = null; // { a: answer, g: guesses, daily, day, over }
const act = m => `${m.act === "block" ? "Blocks" : "Activates"} ${{ r: "receptor", t: "transporter", e: "enzyme", c: "channel" }[m.hit.split("|")[1]]}`;
// g right, y close, r wrong
function compare(m, a) {
  const [, k] = m.hit.split("|"), [, ak] = a.hit.split("|"), blk = x => x.act === "block";
  return [
    [m.area, m.area === a.area ? "g" : m.group === a.group ? "y" : "r"],
    [act(m), k === ak && blk(m) === blk(a) ? "g" : k === ak || !blk(m) && !blk(a) ? "y" : "r"],
    [title(PLACE[m.organ]), m.organ === a.organ ? "g" : "r"],
    [m.dle === "None routine" ? "No routine tests" : m.dle, m.dle === a.dle ? "g" : "r"]
  ];
}
const HEADS = ["Used for", "How it works", "Acts in", "Main check"];
const heads = () => `<div class="mhead">${HEADS.map(h => `<span>${h}</span>`).join("")}</div>`;
const cells = (m, a) => compare(m, a).map(([t, c], j) => `<i class="${c}" style="--d:${j * .16}s">${esc(t)}<em class="sr">${{ g: ", match", y: ", close", r: ", no match" }[c]}</em></i>`).join("");
const KEY = `<div class="mkey"><i class="g">Match</i><i class="y">Close</i><i class="r">No match</i></div>`;
// Worked examples: [guess, hidden, what each of the four boxes tells you]. The second is for days when the first would give the answer away.
const EXAMPLES = [
  ["metformin", "atorvastatin", ["Not diabetes, but still a physical health medicine", "It also blocks an enzyme", "It also acts in the liver", "Its main check isn't kidney and salts"]],
  ["salbutamol", "codeine", ["Not breathing, but still a physical health medicine", "It also activates a receptor", "It doesn't act in the airways", "It also needs no routine tests"]]
];
function example() {
  const [m, a, says] = EXAMPLES.find(e => !e.slice(0, 2).includes(Q.a.id)), hit = compare(byId[m], byId[a]);
  return `<div class="mex"><h3>Example: you guess ${esc(byId[m].name)}</h3>${heads()}<div class="mrow">${cells(byId[m], byId[a])}</div><ul>${says.map((s, i) => `<li class="${hit[i][1]}">${s}</li>`).join("")}</ul><p>So the hidden medicine could be <b>${esc(byId[a].name)}</b>.</p></div>`;
}
function help() {
  const el = $("mHelp");
  el.innerHTML = `<div class="paper mh" role="dialog" aria-modal="true" aria-labelledby="mhT"><h2 id="mhT">How to play</h2>
    <p>One medicine is hidden. Find it in six guesses. Each guess fills four boxes that compare your medicine with the hidden one.</p>${KEY}
    <dl><dt>Used for</dt><dd>The condition it treats. Yellow means a different condition, but both are mental health medicines or both are physical health medicines.</dd>
    <dt>How it works</dt><dd>Whether it blocks or activates its target, and the type of target. Yellow means part of this is right.</dd>
    <dt>Acts in</dt><dd>The main place in the body where it works.</dd>
    <dt>Main check</dt><dd>The test or measurement to keep an eye on.</dd>
    <dt>Extra clues</dt><dd>A side effect after two wrong guesses, a patient's words after three, and the first letter after five.</dd></dl>
    <button class="big primary mid" id="mhClose">Got it</button></div>`;
  el.classList.add("show"); $("mystery").inert = true; $("mhClose").onclick = closeHelp; $("mhClose").focus({ preventScroll: true }); el.firstChild.scrollTop = 0;
}
function closeHelp() { if (!$("mHelp").classList.contains("show")) return; $("mHelp").classList.remove("show"); $("mystery").inert = false; $("mHelpBtn").focus({ preventScroll: true }); }
$("mHelpBtn").onclick = help; $("mHelp").onclick = e => { if (e.target === $("mHelp")) closeHelp(); };
function open(daily) {
  const day = todayNo();
  if (daily) { if (save.myst.day !== day) save.myst = { day, g: [] }; Q = { a: answerFor(day), g: save.myst.g, daily, day }; }
  else { const pool = inFocus(save.focus).filter(m => m !== answerFor(day)); Q = { a: pick(pool), g: [], daily: false }; }
  Q.over = Q.g.length >= GUESSES || Q.g.includes(Q.a.id);
  show("mystery"); $("mIn").value = ""; draw(); picker();
}
function draw(fresh) {
  const { a, g } = Q, won = g.includes(a.id), wrong = g.filter(id => id !== a.id).length;
  $("mTitle").textContent = Q.daily ? `Mystery Medicine #${Q.day}` : "Mystery Medicine: practice";
  $("mHow").textContent = g.length ? `${Q.over ? "" : `${GUESSES - g.length} guess${GUESSES - g.length > 1 ? "es" : ""} left`}` : `One of ${MEDS.length} medicines is hidden. Type any medicine and the colours show how close you are. You have six guesses.`;
  $("mRows").innerHTML = !g.length ? KEY + example() : KEY + heads() + g.map((id, i) => `<div class="mrow ${fresh && i === g.length - 1 ? "fresh" : ""}"><b>${esc(byId[id].name)}</b>${cells(byId[id], a)}</div>`).join("");
  const clues = []; if (!won && !Q.over) { if (g.some(id => id !== a.id && compare(byId[id], a).every(c => c[1] === "g"))) clues.push("All four match, but it is a <b>different medicine</b>"); if (wrong >= 2) clues.push(`Can cause <b>${esc(a.se[1].toLowerCase())}</b>`); if (wrong >= 3) clues.push(`A patient says <b>“${esc(a.say)}”</b>`); if (wrong >= 5) clues.push(`Starts with <b>${a.name[0]}</b>, ${a.name.replace(/[^a-z]/gi, "").length} letters`); }
  $("mClue").innerHTML = clues.length ? clues.map(c => `<p>${c}</p>`).join("") : ""; $("mClue").classList.toggle("on", !!clues.length);
  $("mPick").style.display = Q.over ? "none" : ""; $("mEnd").innerHTML = "";
  if (Q.over) {
    $("mEnd").innerHTML = `<div class="mwin">${packOf(a.name, a.str, 70)}<div><h2>${won ? pick(["Got it", "Nailed it", "Clinically impressive"]) : `It was ${esc(a.name)}`}</h2><p>${esc(a.name)} ${{ block: "blocks", start: "switches on", part: "partly switches on" }[a.act]} the ${esc(lower(a.hit.split("|")[0]))}. ${esc(a.flow[1])}.</p></div></div><p class="pearl2">${esc(a.pearl)}</p>
    ${Q.daily ? `<button class="big primary mid" id="mShare">${icon("share")}<span class="lbl">Share my guesses</span></button>` : ""}<div class="row"><button class="big hot mid" id="mAgain">${Q.daily ? "Practise one" : "Another"}</button><button class="big soft mid" id="mTreat">Treat with it</button></div>${Q.daily ? `<p class="nextdaily">Next mystery in ${untilTomorrow()}${streak() > 1 ? `. ${streak()} days in a row` : ""}</p>` : ""}`;
    if ($("mShare")) $("mShare").onclick = () => send(shareText(), $("mShare")); $("mAgain").onclick = () => open(false); $("mTreat").onclick = () => startJob([a.id]);
  }
  const box = $("mScroll"); if (fresh) box.scrollTop = Q.over ? 0 : box.scrollHeight;
}
function shareText() {
  const won = Q.g.includes(Q.a.id), sq = { g: "🟩", y: "🟨", r: "⬜" };
  return `🔎 Script Happens: Mystery Medicine #${Q.day} ${won ? Q.g.length : "X"}/${GUESSES}\n${Q.g.map(id => compare(byId[id], Q.a).map(x => sq[x[1]]).join("")).join("\n")}\n${location.href.split("#")[0].split("?")[0]}`;
}
function guess(id) {
  if (Q.over || Q.g.includes(id)) return; Q.g.push(id); const won = id === Q.a.id; Q.over = won || Q.g.length >= GUESSES;
  if (Q.daily) { if (Q.over) { save.mystLog[Q.day] = won ? Q.g.length : 0; save.xp += won ? 40 : 10; } persist(); } else if (Q.over) { save.xp += won ? 10 : 3; persist(); }
  $("mIn").value = ""; $("mIn").blur(); draw(true); picker();
  const c = compare(byId[id], Q.a); c.forEach(([, k], i) => setTimeout(() => beep([{ g: 740, y: 560, r: 300 }[k]], .07, "triangle", .08), i * 160));
  if (won) setTimeout(() => { confetti(); sfx.win(); celebrateLevel(); }, 850); else if (Q.over) setTimeout(sfx.bad, 850);
}
// No list to browse: names appear only once you type, so a spelling slip never costs a guess
const FEW = 6;
function near(a, b) { // letters to change to get from one word to the other
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) row = row.reduce((out, _, j) => (out.push(j ? Math.min(row[j] + 1, out[j - 1] + 1, row[j - 1] + (a[i - 1] !== b[j - 1])) : i), out), []);
  return row[b.length];
}
function matches(v) {
  const all = MEDS.filter(m => !Q.g.includes(m.id)).sort((a, b) => a.name.localeCompare(b.name)), low = m => m.name.toLowerCase();
  const hits = [...all.filter(m => low(m).startsWith(v)), ...all.filter(m => !low(m).startsWith(v) && (low(m) + " " + m.cls.toLowerCase()).includes(v))];
  return hits.length || v.length < 4 ? hits : all.filter(m => near(v, low(m).slice(0, v.length + 1)) <= 2 || near(v, low(m)) <= 2);
}
function picker(note) {
  const v = $("mIn").value.trim().toLowerCase(), hits = v ? matches(v) : [], used = v && MEDS.some(m => Q.g.includes(m.id) && near(v, m.name.toLowerCase()) <= (v.length < 4 ? 0 : 2));
  const msg = used && !hits.length ? "You have already tried that one." : v && !hits.length ? "That one isn't in the game. Try another." : note === "choose" ? "Tap the one you mean." : "";
  $("mList").innerHTML = (msg ? `<p>${msg}</p>` : "") + hits.slice(0, FEW).map(m => `<button data-id="${m.id}">${esc(m.name)}</button>`).join("");
}
$("mIn").oninput = () => picker();
$("mForm").onsubmit = e => {
  e.preventDefault(); const v = $("mIn").value.trim().toLowerCase(); if (!v) return $("mIn").focus();
  const hits = matches(v), exact = hits.find(m => m.name.toLowerCase() === v), sure = exact || hits.length === 1 && hits[0].name.toLowerCase().startsWith(v) && hits[0];
  if (sure) guess(sure.id); else picker("choose");
};
$("mList").onclick = e => { const b = e.target.closest("button"); if (b) guess(b.dataset.id); };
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
  const n = todayNo(), done = save.mystLog[n], s = streak();
  $("mystLabel").textContent = done ? `Got it in ${done}` : done === 0 ? "Back tomorrow" : save.myst.day === n && save.myst.g.length ? `${GUESSES - save.myst.g.length} guesses left` : s ? `${s}-day streak` : "Six guesses";
}
window.SH.home.push(home); home();
window.__myst = { open, guess, get Q() { return Q; }, shelf, compare }; // test hook
})();
