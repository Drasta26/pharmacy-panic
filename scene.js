// Script Happens: naturalistic medicine art (SVG), side shelving towers, interaction strip and FX
(() => {
"use strict";
const $ = id => document.getElementById(id);
const pick = a => a[Math.floor(Math.random() * a.length)];
const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
let uid = 0;

// Shared gradients and soft shadows, referenced by every item
const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<linearGradient id="gAmber" x1="0" x2="1"><stop offset="0" stop-color="#2a1203"/><stop offset=".18" stop-color="#6e3408"/><stop offset=".38" stop-color="#b8681c"/><stop offset=".47" stop-color="#e0a050"/><stop offset=".56" stop-color="#a85a14"/><stop offset=".86" stop-color="#4f2405"/><stop offset="1" stop-color="#220e02"/></linearGradient>
<linearGradient id="gAmberV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".25"/><stop offset=".15" stop-color="#000" stop-opacity="0"/><stop offset=".9" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>
<linearGradient id="gHdpe" x1="0" x2="1"><stop offset="0" stop-color="#c9ccd1"/><stop offset=".25" stop-color="#f7f8f9"/><stop offset=".45" stop-color="#ffffff"/><stop offset=".75" stop-color="#e4e6ea"/><stop offset="1" stop-color="#aeb3ba"/></linearGradient>
<linearGradient id="gCap" x1="0" x2="1"><stop offset="0" stop-color="#bfc3c9"/><stop offset=".3" stop-color="#fbfbfc"/><stop offset=".55" stop-color="#eceef1"/><stop offset="1" stop-color="#9da3ab"/></linearGradient>
<linearGradient id="gFoil" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9ecef"/><stop offset=".35" stop-color="#b9c0c8"/><stop offset=".6" stop-color="#f4f6f8"/><stop offset="1" stop-color="#9aa3ad"/></linearGradient>
<linearGradient id="gFront" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".08"/></linearGradient>
<linearGradient id="gTopLight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".0"/><stop offset=".85" stop-color="#000" stop-opacity=".0"/><stop offset="1" stop-color="#000" stop-opacity=".10"/></linearGradient>
<linearGradient id="gShine" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="gBlue" x1="0" x2="1"><stop offset="0" stop-color="#1c3f8f"/><stop offset=".35" stop-color="#3b6fd8"/><stop offset=".55" stop-color="#5d8ff0"/><stop offset="1" stop-color="#16326f"/></linearGradient>
<radialGradient id="gShadow"><stop offset="0" stop-color="#2a1d18" stop-opacity=".32"/><stop offset="1" stop-color="#2a1d18" stop-opacity="0"/></radialGradient>
</defs></svg>`;

// Muted, real-world pharma palette (generics are mostly white with one brand colour)
const BRAND = ["#1d5fa8", "#c8323b", "#218a52", "#6a3f9e", "#e08a00", "#0f8f99", "#c2187a", "#2f3a46", "#0b6e4f", "#b84a12", "#4a6fa5", "#8a1c3c"];
const NAMES = ["Amlodipine", "Atorvastatin", "Omeprazole", "Metformin", "Ramipril", "Sertraline", "Paracetamol", "Ibuprofen", "Lansoprazole", "Bisoprolol",
  "Levothyroxine", "Cetirizine", "Loratadine", "Naproxen", "Gabapentin", "Citalopram", "Folic Acid", "Furosemide", "Doxycycline", "Amoxicillin",
  "Simvastatin", "Losartan", "Apixaban", "Mirtazapine", "Prednisolone", "Colecalciferol", "Tamsulosin", "Fluoxetine", "Clopidogrel", "Indapamide"];
const STR = ["5 mg", "10 mg", "20 mg", "40 mg", "50 mg", "100 mg", "250 mg", "500 mg", "1 mg", "25 mg", "2.5 mg"];
const FORM = ["film-coated tablets", "tablets", "hard capsules", "gastro-resistant capsules"];
const FONT = `font-family="Helvetica Neue,Helvetica,Arial,sans-serif"`;

// Medicine carton, 3/4 view, with a few real-world design styles
function carton({ w = 46, h = 60, d = 9, color = pick(BRAND), name = pick(NAMES), str = pick(STR), big = false, style = rint(0, 3) } = {}) {
  const W = w + d, H = h + d, fs = big ? 8.6 : Math.max(4.2, w / 10), id = "c" + (++uid);
  const legal = Math.random() < 0.65 ? "POM" : "P";
  let art = "";
  if (style === 0) { // white box, coloured lower band with a soft curve
    art = `<path d="M0 ${d + h * .58} C ${w * .35} ${d + h * .5}, ${w * .7} ${d + h * .66}, ${w} ${d + h * .56} V ${d + h} H0Z" fill="${color}"/>`;
  } else if (style === 1) { // white box with coloured side stripe and top bar
    art = `<rect x="0" y="${d}" width="${w * .1}" height="${h}" fill="${color}"/><rect x="0" y="${d + h * .62}" width="${w}" height="${h * .05}" fill="${color}" opacity=".85"/>`;
  } else if (style === 2) { // full colour box with white panel
    art = `<rect x="0" y="${d}" width="${w}" height="${h}" fill="${color}"/><rect x="${w * .06}" y="${d + h * .08}" width="${w * .88}" height="${h * .42}" rx="1.5" fill="#fff" opacity=".96"/>`;
  } else { // white box with diagonal swoosh
    art = `<path d="M${w * .2} ${d + h} L${w} ${d + h * .45} V${d + h * .7} L${w * .55} ${d + h}Z" fill="${color}" opacity=".9"/><path d="M0 ${d + h} L${w * .75} ${d + h * .6} V${d + h * .68} L${w * .18} ${d + h}Z" fill="${color}" opacity=".45"/>`;
  }
  const tx = style === 1 ? w * .16 : w * .1, ty = d + h * .2;
  const dark = style === 2 ? "#1d2430" : "#1d2430";
  const side = `<polygon points="${w},${d} ${W},0 ${W},${h} ${w},${H}" fill="${style === 2 ? color : "#eef0f2"}"/>
    <polygon points="${w},${d} ${W},0 ${W},${h} ${w},${H}" fill="#000" opacity="${style === 2 ? .28 : .1}"/>
    ${Array.from({ length: 9 }, (_, i) => `<line x1="${w + 1.6 + i * (d - 3) / 8}" y1="${H * .55 - i * (d / 9)}" x2="${w + 1.6 + i * (d - 3) / 8}" y2="${H * .72 - i * (d / 9)}" stroke="#222" stroke-width="${i % 3 ? .35 : .7}" opacity=".55"/>`).join("")}`;
  return `<svg class="med carton" viewBox="0 0 ${W} ${H + 6}" width="${W}" height="${H + 6}">
  <ellipse cx="${W * .52}" cy="${H + 1.5}" rx="${W * .55}" ry="3.6" fill="url(#gShadow)"/>
  <polygon points="0,${d} ${d},0 ${W},0 ${w},${d}" fill="#fbfbfc"/>
  ${Array.from({ length: 3 }, (_, i) => `<circle cx="${d * .5 + w * .3 + i * 2.2}" cy="${d * .5}" r=".55" fill="#c9cdd2"/>`).join("")}
  <polygon points="0,${d} ${d},0 ${W},0 ${w},${d}" fill="#000" opacity=".03"/>
  ${side}
  <clipPath id="${id}"><rect x="0" y="${d}" width="${w}" height="${h}"/></clipPath>
  <g clip-path="url(#${id})"><rect x="0" y="${d}" width="${w}" height="${h}" fill="#fdfdfd"/>${art}</g>
  <text x="${tx}" y="${ty}" ${FONT} font-weight="700" font-size="${fs}" fill="${dark}" letter-spacing="-.1">${esc(name)}</text>
  ${str ? `<text x="${tx}" y="${ty + fs * 1.2}" ${FONT} font-weight="600" font-size="${fs * .9}" fill="${color}">${esc(str)}</text>` : ""}
  <text x="${tx}" y="${ty + fs * (str ? 2.2 : 1.3)}" ${FONT} font-size="${fs * .58}" fill="#6a7380">${big ? "Oral use · 28 tablets" : pick(FORM)}</text>
  <rect x="${w - fs * 2.6}" y="${d + h * .07}" width="${fs * 2.1}" height="${fs * 1.15}" rx=".8" fill="#fff" stroke="${dark}" stroke-width=".45"/>
  <text x="${w - fs * 1.55}" y="${d + h * .07 + fs * .85}" text-anchor="middle" ${FONT} font-size="${fs * .62}" font-weight="700" fill="${dark}">${legal}</text>
  <rect x="0" y="${d}" width="${w}" height="${h}" fill="url(#gFront)"/>
  <rect x="0" y="${d}" width="${w}" height="${h}" fill="url(#gTopLight)"/>
  <line x1="0" y1="${d}" x2="${w}" y2="${d}" stroke="#fff" stroke-width=".8" opacity=".9"/>
  <line x1="${w}" y1="${d}" x2="${w}" y2="${H}" stroke="#000" stroke-width=".4" opacity=".18"/>
  </svg>`;
}

// Amber glass bottle with ribbed child-resistant cap, dispensing label and tablets showing through
function amber() {
  const w = rint(22, 30), h = rint(46, 60), cap = Math.round(h * .2), sh = cap + 5;
  const pills = Array.from({ length: 6 }, (_, i) => `<ellipse cx="${w * (.25 + (i % 3) * .25)}" cy="${h - 6 - Math.floor(i / 3) * 5}" rx="${w * .1}" ry="2.2" fill="#2a1203" opacity=".35"/>`).join("");
  return `<svg class="med" viewBox="0 0 ${w} ${h + 6}" width="${w}" height="${h + 6}">
  <ellipse cx="${w / 2}" cy="${h + 2}" rx="${w * .56}" ry="3" fill="url(#gShadow)"/>
  <path d="M3 ${sh} Q3 ${sh - 3} 6 ${sh - 4} H${w - 6} Q${w - 3} ${sh - 3} ${w - 3} ${sh} L${w - 1} ${sh + 5} V${h - 2} Q${w - 1} ${h} ${w - 4} ${h} H4 Q1 ${h} 1 ${h - 2} V${sh + 5}Z" fill="url(#gAmber)"/>
  <path d="M3 ${sh} Q3 ${sh - 3} 6 ${sh - 4} H${w - 6} Q${w - 3} ${sh - 3} ${w - 3} ${sh} L${w - 1} ${sh + 5} V${h - 2} Q${w - 1} ${h} ${w - 4} ${h} H4 Q1 ${h} 1 ${h - 2} V${sh + 5}Z" fill="url(#gAmberV)"/>
  ${pills}
  <rect x="2" y="${sh + h * .16}" width="${w - 4}" height="${h * .36}" rx=".6" fill="#fbfaf6"/>
  <rect x="2" y="${sh + h * .16}" width="${w - 4}" height="${h * .36}" fill="url(#gFront)"/>
  <rect x="3.5" y="${sh + h * .19}" width="${(w - 7) * .55}" height="1.1" fill="#1d5fa8" opacity=".85"/>
  <rect x="3.5" y="${sh + h * .24}" width="${w - 7}" height="1.4" fill="#222" opacity=".75"/>
  <rect x="3.5" y="${sh + h * .29}" width="${(w - 7) * .8}" height=".9" fill="#555" opacity=".6"/>
  <rect x="3.5" y="${sh + h * .33}" width="${(w - 7) * .9}" height=".9" fill="#555" opacity=".6"/>
  <rect x="3.5" y="${sh + h * .37}" width="${(w - 7) * .6}" height=".9" fill="#555" opacity=".6"/>
  <rect x="3.5" y="${sh + h * .44}" width="${(w - 7) * .45}" height=".9" fill="#555" opacity=".5"/>
  <rect x="${w * .18}" y="${sh + 2}" width="${w * .09}" height="${h - sh - 6}" rx="1.5" fill="#fff" opacity=".32"/>
  <rect x="${w * .74}" y="${sh + 4}" width="${w * .04}" height="${h - sh - 10}" rx="1" fill="#fff" opacity=".15"/>
  <rect x="1.5" y="0" width="${w - 3}" height="${cap}" rx="1.6" fill="url(#gCap)"/>
  ${Array.from({ length: 10 }, (_, i) => `<line x1="${2.6 + i * (w - 5.2) / 9}" y1="1.4" x2="${2.6 + i * (w - 5.2) / 9}" y2="${cap - 1.4}" stroke="#8d939b" stroke-width=".35" opacity=".8"/>`).join("")}
  <rect x="1.5" y="0" width="${w - 3}" height="1.6" rx=".8" fill="#fff"/>
  </svg>`;
}

// White HDPE tub with coloured screw lid
function tub() {
  const w = rint(28, 36), h = rint(32, 42), col = pick(BRAND);
  return `<svg class="med" viewBox="0 0 ${w} ${h + 6}" width="${w}" height="${h + 6}">
  <ellipse cx="${w / 2}" cy="${h + 2}" rx="${w * .56}" ry="3" fill="url(#gShadow)"/>
  <rect x="1" y="8" width="${w - 2}" height="${h - 8}" rx="3.5" fill="url(#gHdpe)"/>
  <rect x="1" y="${h * .38}" width="${w - 2}" height="${h * .34}" fill="#fff"/>
  <rect x="1" y="${h * .38}" width="${w - 2}" height="${h * .08}" fill="${col}"/>
  <rect x="4" y="${h * .52}" width="${w * .55}" height="1.6" fill="#222" opacity=".75"/>
  <rect x="4" y="${h * .58}" width="${w * .4}" height="1" fill="#666" opacity=".6"/>
  <rect x="1" y="${h * .38}" width="${w - 2}" height="${h * .34}" fill="url(#gFront)"/>
  <rect x="0" y="0" width="${w}" height="9" rx="2" fill="${col}"/>
  ${Array.from({ length: 12 }, (_, i) => `<line x1="${1.5 + i * (w - 3) / 11}" y1="1" x2="${1.5 + i * (w - 3) / 11}" y2="8" stroke="#000" stroke-width=".3" opacity=".25"/>`).join("")}
  <rect x="0" y="0" width="${w}" height="9" rx="2" fill="url(#gFront)"/>
  <rect x="${w * .2}" y="10" width="${w * .08}" height="${h - 14}" rx="1" fill="#fff" opacity=".7"/>
  </svg>`;
}

// Oral solution: amber bottle with white cap and a dosing cup on top
function liquid() {
  const w = rint(26, 32), h = rint(56, 66), neck = 16;
  return `<svg class="med" viewBox="0 0 ${w} ${h + 6}" width="${w}" height="${h + 6}">
  <ellipse cx="${w / 2}" cy="${h + 2}" rx="${w * .56}" ry="3" fill="url(#gShadow)"/>
  <path d="M${w * .34} ${neck} V${neck + 4} Q1 ${neck + 9} 1 ${neck + 16} V${h - 2} Q1 ${h} 4 ${h} H${w - 4} Q${w - 1} ${h} ${w - 1} ${h - 2} V${neck + 16} Q${w - 1} ${neck + 9} ${w * .66} ${neck + 4} V${neck}Z" fill="url(#gAmber)"/>
  <rect x="1" y="${neck + 18}" width="${w - 2}" height="${h * .4}" fill="#fbfaf6"/>
  <rect x="1" y="${neck + 18}" width="${w - 2}" height="${h * .09}" fill="${pick(BRAND)}"/>
  <rect x="4" y="${neck + 18 + h * .14}" width="${w * .6}" height="1.4" fill="#222" opacity=".75"/>
  <rect x="4" y="${neck + 18 + h * .19}" width="${w * .45}" height="1" fill="#555" opacity=".6"/>
  <rect x="1" y="${neck + 18}" width="${w - 2}" height="${h * .4}" fill="url(#gFront)"/>
  <rect x="${w * .2}" y="${neck + 10}" width="${w * .08}" height="${h - neck - 14}" rx="1.5" fill="#fff" opacity=".3"/>
  <path d="M${w * .2} 2 H${w * .8} L${w * .74} ${neck} H${w * .26}Z" fill="#fff" opacity=".88" stroke="#c9cdd2" stroke-width=".5"/>
  ${[5, 8, 11].map(y => `<line x1="${w * .3}" y1="${y}" x2="${w * .45}" y2="${y}" stroke="#7a828c" stroke-width=".4"/>`).join("")}
  </svg>`;
}

// Blister strip leaning against the back of the shelf
function blister() {
  const w = rint(30, 38), h = rint(48, 58), cols = 2, rows = 5;
  let b = "";
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++)
    b += `<ellipse cx="${w * (.3 + c * .4)}" cy="${h * (.14 + r * .18)}" rx="${w * .13}" ry="${h * .055}" fill="#fff" opacity=".85"/><ellipse cx="${w * (.28 + c * .4)}" cy="${h * (.13 + r * .18)}" rx="${w * .05}" ry="${h * .018}" fill="#fff"/>`;
  return `<svg class="med" viewBox="0 0 ${w + 6} ${h + 6}" width="${w + 6}" height="${h + 6}">
  <ellipse cx="${w / 2 + 4}" cy="${h + 2}" rx="${w * .5}" ry="2.6" fill="url(#gShadow)"/>
  <g transform="rotate(-7 ${w / 2} ${h})"><rect x="2" y="0" width="${w}" height="${h}" rx="2.5" fill="url(#gFoil)"/>${b}
  <rect x="2" y="0" width="${w}" height="${h}" rx="2.5" fill="none" stroke="#8b939c" stroke-width=".5"/></g>
  </svg>`;
}

// Blue reliever inhaler (pressurised MDI) standing in its actuator
function inhaler() {
  return `<svg class="med" viewBox="0 0 30 58" width="30" height="58">
  <ellipse cx="15" cy="54" rx="15" ry="3" fill="url(#gShadow)"/>
  <rect x="7" y="0" width="12" height="26" rx="5" fill="url(#gHdpe)"/>
  <path d="M5 22 H21 V50 Q21 53 18 53 H8 Q5 53 5 50Z" fill="url(#gBlue)"/>
  <path d="M19 38 H28 Q29.5 38 29.5 40 V49 Q29.5 51 27.5 51 H19Z" fill="url(#gBlue)"/>
  <rect x="8" y="26" width="3" height="24" rx="1.5" fill="#fff" opacity=".25"/>
  </svg>`;
}

const ITEMS = [[carton, 46], [amber, 18], [tub, 11], [liquid, 9], [blister, 9], [inhaler, 7]];
function randomItem() {
  let t = Math.random() * 100;
  for (const [fn, wgt] of ITEMS) { if ((t -= wgt) < 0) return fn === carton ? carton({ w: rint(30, 46), h: rint(38, 58), d: rint(6, 9) }) : fn(); }
  return carton();
}

// Two shelving towers either side of the game, each shelf a slow robotic conveyor
function buildShelves() {
  ["towerL", "towerR"].forEach((tid, side) => {
    const host = $(tid); if (!host) return;
    let html = "";
    for (let r = 0; r < 7; r++) {
      let items = "";
      for (let i = 0; i < 9; i++) items += randomItem();
      html += `<div class="shelf"><div class="track ${(r + side) % 2 ? "rev" : ""}" style="animation-duration:${rint(120, 190)}s">${items}${items}</div><div class="glass"></div></div>`;
    }
    host.innerHTML = html + `<div class="scanbeam" style="animation-delay:-${side * 4}s"></div>`;
  });
}

// ---------- bottom strip: dangerous pairs slide together and get crossed out ----------
const STRIP = [
  ["Simvastatin", "Amlodipine", "Max simvastatin 20 mg: myopathy risk"],
  ["Warfarin", "Aspirin", "Bleeding risk"],
  ["Sildenafil", "GTN spray", "Severe hypotension"],
  ["Methotrexate", "Trimethoprim", "Bone marrow toxicity"],
  ["Clarithromycin", "Simvastatin", "Rhabdomyolysis risk"],
  ["Lithium", "Ibuprofen", "Lithium toxicity"],
  ["Sertraline", "Tramadol", "Serotonin syndrome"],
  ["Clopidogrel", "Omeprazole", "Less antiplatelet effect"],
  ["Allopurinol", "Azathioprine", "Severe myelosuppression"],
  ["Methadone", "Citalopram", "QT prolongation"]
];
function startStrip(el) {
  if (!el) return;
  let i = Math.floor(Math.random() * STRIP.length);
  el.innerHTML = `<div class="st-a"></div><div class="st-x">✖</div><div class="st-b"></div><div class="st-cap"></div>`;
  const A = el.querySelector(".st-a"), B = el.querySelector(".st-b"), cap = el.querySelector(".st-cap");
  const cycle = () => {
    const [a, b, why] = STRIP[i++ % STRIP.length];
    el.classList.remove("hit"); el.classList.add("reset");
    A.innerHTML = carton({ w: 40, h: 50, d: 7, name: a, str: "", style: rint(0, 3) });
    B.innerHTML = carton({ w: 40, h: 50, d: 7, name: b, str: "", style: rint(0, 3) });
    cap.textContent = `${a} + ${b}: ${why}`;
    void el.offsetWidth; el.classList.remove("reset");
    setTimeout(() => el.classList.add("hit"), 1400);
  };
  cycle(); setInterval(cycle, 4800);
}

// ---------- in-game interaction FX ----------
let cur = null;
function pairStart(card) {
  const ix = $("ix");
  if (!card.pair) { ix.className = "ix"; cur = null; return; }
  const [a, b, danger] = card.pair;
  cur = { danger };
  $("ixA").innerHTML = carton({ w: 64, h: 84, d: 12, name: a, str: "", big: true, style: rint(0, 3) });
  $("ixB").innerHTML = carton({ w: 64, h: 84, d: 12, name: b, str: "", big: true, style: rint(0, 3) });
  ix.className = "ix on";
  pairProgress(0);
}
function pairProgress(p) {
  if (!cur) return;
  const gap = 46 - 30 * Math.min(1, p);
  $("ixA").style.left = `calc(${50 - gap}% - 38px)`;
  $("ixB").style.left = `calc(${50 + gap}% - 38px)`;
  $("ix").classList.toggle("tense", p > 0.6);
}
function speakNo() {
  try {
    if (window.__muted && window.__muted()) return;
    const u = new SpeechSynthesisUtterance("Noooooooo!"); u.pitch = 0.4; u.rate = 0.55; u.volume = 0.9;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  } catch {}
}
function pairResolve(right) {
  if (!cur) return;
  const ix = $("ix"), A = $("ixA"), B = $("ixB"), msg = $("ixMsg");
  ix.classList.remove("tense");
  if (cur.danger && !right) {
    A.style.left = "calc(50% - 64px)"; B.style.left = "calc(50% - 12px)";
    setTimeout(() => {
      ix.classList.add("boom"); msg.textContent = "";
      const n = $("nooo"); n.classList.remove("show"); void n.offsetWidth; n.classList.add("show");
      document.body.classList.remove("quake"); void document.body.offsetWidth; document.body.classList.add("quake");
      speakNo();
    }, 260);
  } else if (cur.danger && right) {
    ix.classList.add("shield"); msg.textContent = "🛡️ Interaction blocked. Phew!";
    A.style.left = "calc(2% - 10px)"; B.style.left = "calc(98% - 66px)";
  } else if (!cur.danger && right) {
    A.style.left = "calc(50% - 70px)"; B.style.left = "calc(50% - 6px)";
    ix.classList.add("hug"); msg.textContent = "🤝 Safe together";
  } else {
    ix.classList.add("shield"); msg.textContent = "🤷 False alarm: these two are fine";
    A.style.left = "calc(2% - 10px)"; B.style.left = "calc(98% - 66px)";
  }
}
function pairClear() { const ix = $("ix"); if (ix) ix.className = "ix"; const m = $("ixMsg"); if (m) m.textContent = ""; cur = null; }

document.body.insertAdjacentHTML("afterbegin", DEFS);
buildShelves();
document.querySelectorAll(".ixstrip").forEach(startStrip);
window.FX = { pairStart, pairProgress, pairResolve, pairClear, carton };
})();
