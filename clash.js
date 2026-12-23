// Interaction watch, in depth: how each pair clashes, what you would see, what to do.
// Keyed by the two names in WATCH (scene.js). kind: up = one raises the other, down = one weakens the other, add = the effects stack.
(() => {
"use strict";
const CLASH = {
  "Simvastatin|Amlodipine": { kind: "up", of: "Simvastatin", steps: ["Amlodipine slows CYP3A4", "Simvastatin is cleared slowly", "Its level rises about 1.6 times", "Muscle gets damaged"],
    see: "Muscle pain, tenderness or weakness. Dark urine is an emergency.", act: "Keep simvastatin to 20 mg a day at most, or ask the prescriber about a different statin, such as atorvastatin." },
  "Warfarin|Aspirin": { kind: "add", bars: ["Fewer clotting factors", "Platelets switched off"], end: "Bleeding risk", steps: ["Warfarin cuts clotting factors", "Aspirin stops platelets sticking", "Aspirin also hurts the stomach lining", "A small bleed becomes a big one"],
    see: "Black stools, easy bruising, nosebleeds that won't stop. The INR can look perfectly normal.", act: "Check a prescriber chose both on purpose. If not, call them. For pain, paracetamol is the safer first choice." },
  "Sildenafil|GTN spray": { kind: "add", bars: ["Less cGMP broken down", "More cGMP made"], end: "Blood pressure drop", steps: ["GTN makes more cGMP", "Sildenafil stops cGMP being broken down", "Blood vessels open wide", "Blood pressure crashes"],
    see: "Dizziness, fainting, collapse.", act: "Never together. With chest pain after sildenafil: call 999, say it was taken, and do not use GTN." },
  "Methotrexate|Trimethoprim": { kind: "add", bars: ["Folate blocked", "Folate blocked again"], end: "Bone marrow harm", steps: ["Methotrexate blocks folate use", "Trimethoprim blocks the same pathway", "Bone marrow can't make new cells", "Blood counts crash"],
    see: "Mouth ulcers, sore throat, fever, bruising.", act: "Don't supply. Ask for a different antibiotic. If they have already taken both, they need an urgent full blood count." },
  "Simvastatin|Clarithromycin": { kind: "up", of: "Simvastatin", steps: ["Clarithromycin blocks CYP3A4 hard", "Simvastatin can't be cleared", "Its level shoots up", "Muscle breaks down and can block the kidneys"],
    see: "Severe muscle pain or weakness, dark urine.", act: "Never together. Pause simvastatin for the whole antibiotic course, or ask for a different antibiotic." },
  "Lithium|Ibuprofen": { kind: "up", of: "Lithium", steps: ["Ibuprofen cuts kidney prostaglandins", "Less blood flows through the kidney", "The kidney holds on to lithium", "Lithium reaches a toxic level"],
    see: "Coarse tremor, vomiting, diarrhoea, unsteadiness, slurred speech, confusion.", act: "Offer paracetamol instead. If the prescriber wants an NSAID, lithium levels need checking more often." },
  "Sertraline|Tramadol": { kind: "add", bars: ["More serotonin", "More serotonin"], end: "Serotonin overload", steps: ["Sertraline blocks serotonin reuptake", "Tramadol blocks it too", "Serotonin builds up", "Nerves over-fire, and fits are more likely"],
    see: "Agitation, sweating, tremor, twitching, a fast pulse.", act: "Ask the prescriber about another painkiller, above all with epilepsy. Symptoms need urgent medical help." },
  "Clopidogrel|Omeprazole": { kind: "down", of: "Active clopidogrel", steps: ["Clopidogrel must be switched on by CYP2C19", "Omeprazole blocks CYP2C19", "At least 40% less active drug in studies", "Platelets can clot again"],
    see: "Nothing at all. The first sign may be a heart attack or a blocked stent.", act: "Ask to swap to lansoprazole or pantoprazole. Esomeprazole has the same problem as omeprazole." },
  "Allopurinol|Azathioprine": { kind: "up", of: "Mercaptopurine", steps: ["Azathioprine turns into mercaptopurine", "Xanthine oxidase should clear it", "Allopurinol blocks that enzyme", "Bone marrow is poisoned"],
    see: "Fever, sore throat, bruising, bleeding. Deaths have been reported.", act: "Avoid. If a specialist needs both, azathioprine is cut to a quarter of the usual dose, with close blood counts." },
  "Methadone|Citalopram": { kind: "add", bars: ["Longer QT", "Longer QT"], end: "Dangerous rhythm", steps: ["Methadone slows the heart's reset", "Citalopram slows it too", "The QT interval stretches", "Torsade de pointes can start"],
    see: "Palpitations, blackouts. Sometimes no warning.", act: "Citalopram is contraindicated with other QT-prolonging medicines. Call the prescriber about another antidepressant and an ECG." },
  "Dabigatran|Dronedarone": { kind: "up", of: "Dabigatran", steps: ["P-gp pumps dabigatran back into the gut", "Dronedarone blocks the pump", "Dabigatran more than doubles", "Serious bleeding"],
    see: "Bruising, black stools, blood in urine.", act: "Contraindicated. Call the prescriber today for another plan. Don't just stop the anticoagulant: that risks a stroke." },
  "Morphine|Pregabalin": { kind: "add", bars: ["Slower breathing", "Deeper sedation"], end: "Breathing can stop", steps: ["Morphine dulls the drive to breathe", "Pregabalin sedates the brain too", "Breathing gets slow and shallow", "Oxygen falls"],
    see: "Very hard to wake, slow breaths, blue lips, tiny pupils.", act: "Call 999 and give naloxone if you have it. If both are needed: lowest doses, and warn the family what to watch for." },
  "Rifampicin|Combined pill": { kind: "down", of: "Pill hormones", steps: ["Rifampicin makes the liver build more enzymes", "Pill hormones are cleared fast", "Hormone levels fall", "Ovulation can happen"],
    see: "Breakthrough bleeding, or no sign until a pregnancy.", act: "The pill can't be relied on during rifampicin or for 28 days after. Arrange another method, such as a copper coil." },
  "Ciprofloxacin|Tizanidine": { kind: "up", of: "Tizanidine", steps: ["Ciprofloxacin blocks CYP1A2", "Tizanidine can't be cleared", "Exposure rises about 10 times", "Blood pressure drops, sleepiness hits"],
    see: "Fainting, a slow pulse, extreme drowsiness.", act: "Contraindicated. Ask the prescriber for a different antibiotic." },
  "Colchicine|Clarithromycin": { kind: "up", of: "Colchicine", steps: ["Clarithromycin blocks CYP3A4 and P-gp", "Colchicine loses both exits", "It builds up in cells", "Organs and bone marrow fail"],
    see: "Diarrhoea and vomiting come first. Don't wait for more.", act: "Contraindicated. Ask for a different antibiotic. If they took both, send them to hospital, even if they feel fine." },
  "Ramipril|Sacubitril/valsartan": { kind: "add", bars: ["Less bradykinin cleared", "Less bradykinin cleared"], end: "Angioedema", steps: ["ACE breaks down bradykinin", "Neprilysin breaks it down too", "The two medicines block both", "Bradykinin builds up and tissue swells"],
    see: "Swollen lips, tongue, face or throat.", act: "Never together. Leave 36 hours after the last dose of one before starting the other. For swelling, call 999." },
  "Spironolactone|Trimethoprim": { kind: "add", bars: ["Potassium kept in", "Potassium kept in"], end: "High potassium", steps: ["Spironolactone makes the kidney keep potassium", "Trimethoprim does the same", "Potassium climbs within days", "The heart's rhythm fails"],
    see: "Often nothing. Sometimes weakness or palpitations.", act: "Ask for a different antibiotic. If there is no other choice, potassium needs checking within days. Kidney disease raises the risk." },
  "Itraconazole|Simvastatin": { kind: "up", of: "Simvastatin", steps: ["Itraconazole blocks CYP3A4 hard", "Simvastatin can't be cleared", "Its level shoots up", "Muscle breaks down"],
    see: "Severe muscle pain or weakness, dark urine.", act: "Contraindicated. Pause simvastatin during the course and for two weeks after: itraconazole lingers." }
};
const { WATCH } = window.FX, { esc, packOf, sfx } = window.SH, $ = id => document.getElementById(id);
const KIND = { up: "One pushes the other's level up", down: "One stops the other working", add: "Two effects pile up" };

// A simple picture of the clash. Not to scale: the shape is the message.
function picture(c) {
  const line = (y, t, col) => `<path d="M8 ${y}H312" stroke="${col}" stroke-width="2" stroke-dasharray="5 5"/><text x="312" y="${y - 5}" text-anchor="end" fill="${col}">${t}</text>`;
  if (c.kind === "add") {
    const bar = (x, y, h, col) => `<rect x="${x}" y="${y}" width="46" height="${h}" rx="6" fill="${col}"/>`;
    return `<svg viewBox="0 0 320 104" role="img" aria-label="Each alone stays below the danger line. Together they cross it.">${line(34, "Danger", "#b3261e")}
      ${bar(28, 60, 28, "#3a6ea5")}${bar(110, 60, 28, "#d9803a")}<g class="stack">${bar(196, 60, 28, "#3a6ea5")}${bar(196, 31, 28, "#d9803a")}<rect x="196" y="16" width="46" height="14" rx="6" fill="#c9281f"/></g>
      <text x="51" y="101" text-anchor="middle">Alone</text><text x="133" y="101" text-anchor="middle">Alone</text><text x="219" y="101" text-anchor="middle">Together</text></svg>`;
  }
  const up = c.kind === "up";
  return `<svg viewBox="0 0 320 104" role="img" aria-label="${up ? "Alone the level stays safe. Together it climbs past the danger line." : "Alone the level is high enough to work. Together it falls below that line."}">${up ? line(38, "Too much", "#b3261e") : line(48, "Needed to work", "#157446")}
    <path d="${up ? "M8 90C40 60 60 58 90 66S150 58 180 66 240 60 306 66" : "M8 90C40 26 60 22 90 30S150 22 180 30 240 24 306 30"}" fill="none" stroke="#3a6ea5" stroke-width="4" stroke-linecap="round"/>
    <path class="draw" pathLength="1" d="${up ? "M8 90C40 60 56 62 80 60S130 34 160 24 240 10 306 10" : "M8 90C40 34 56 24 80 34S130 66 160 74 240 80 306 80"}" fill="none" stroke="#c9281f" stroke-width="5" stroke-linecap="round"/>
    <text x="${up ? 306 : 226}" y="${up ? 86 : 18}" text-anchor="end" fill="#2b5580">Alone</text><text x="${up ? 176 : 306}" y="${up ? 14 : 99}" text-anchor="end" fill="#b3261e">Together</text></svg>`;
}
let at = 0, back = null;
const keyOf = w => w[0][0] + "|" + w[1][0];
function draw(i) {
  at = (i + WATCH.length) % WATCH.length;
  const [a, b] = WATCH[at], c = CLASH[keyOf(WATCH[at])], el = $("clash");
  el.innerHTML = `<div class="paper cl" role="dialog" aria-modal="true" aria-labelledby="clName">
    <div class="cltop">${packOf(a[0], a[1], 50)}<svg class="clx" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>${packOf(b[0], b[1], 50)}<div><h2 id="clName">${esc(a[0])} + ${esc(b[0].toLowerCase().replace("gtn", "GTN")).replace("/", "/<wbr>")}</h2><p>${KIND[c.kind]}</p></div></div>
    <figure>${picture(c)}<figcaption>${c.kind === "add" ? `${c.bars[0] === c.bars[1] ? `<i style="background:#3a6ea5"></i><i style="background:#d9803a"></i>Each one: ${esc(c.bars[0].toLowerCase().replace("qt", "QT"))}` : c.bars.map((t, n) => `<span><i style="background:${n ? "#d9803a" : "#3a6ea5"}"></i>${esc(t)}</span>`).join(" ")}<br><b>Together: ${esc(c.end.toLowerCase())}</b>` : `<b>${esc(c.of)} level over time.</b> Not to scale`}</figcaption></figure>
    <ol>${c.steps.map((s, n) => `<li style="--n:${n}"><span>${esc(s)}</span></li>`).join("")}</ol>
    <dl><dt>What you'd see</dt><dd>${esc(c.see)}</dd><dt>What to do</dt><dd>${esc(c.act)}</dd></dl>
    <div class="row"><button class="big primary mid" id="clNext">Next pair</button><button class="big soft mid" id="clClose">Close</button></div></div>`;
  $("clNext").onclick = () => { sfx.tap && sfx.tap(); draw(at + 1); $("clNext").focus({ preventScroll: true }); };
  $("clClose").onclick = close;
}
function open(btn) {
  const strip = [...document.querySelectorAll(".ixstrip")].find(e => e.offsetParent) || document.querySelector(".ixstrip");
  back = btn; draw(+strip.dataset.at || 0);
  $("clash").classList.add("show"); $("app").inert = true; $("clNext").focus({ preventScroll: true });
}
function close() { $("clash").classList.remove("show"); $("app").inert = false; if (back) back.focus({ preventScroll: true }); }
$("clash").onclick = e => { if (e.target === $("clash")) close(); };
document.addEventListener("keydown", e => { if (e.key === "Escape" && $("clash").classList.contains("show")) close(); });
document.querySelectorAll(".ixgo,.ixmore").forEach(b => b.onclick = () => open(b));
window.__clash = { CLASH, keyOf, draw, open, close }; // test hook
})();
