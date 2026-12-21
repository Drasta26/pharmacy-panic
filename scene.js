// Script Happens: realistic medicine art (SVG), robotic shelves, and drug-interaction FX
(() => {
"use strict";
const $ = id => document.getElementById(id);
const pick = a => a[Math.floor(Math.random() * a.length)];
const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

// Shared gradients, defined once and referenced by every pack
const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<linearGradient id="gAmber" x1="0" x2="1"><stop offset="0" stop-color="#3a1a02"/><stop offset=".22" stop-color="#8f470b"/><stop offset=".42" stop-color="#d98a2b"/><stop offset=".55" stop-color="#b8661a"/><stop offset=".85" stop-color="#6a3205"/><stop offset="1" stop-color="#2e1401"/></linearGradient>
<linearGradient id="gTub" x1="0" x2="1"><stop offset="0" stop-color="#b9bec6"/><stop offset=".3" stop-color="#ffffff"/><stop offset=".6" stop-color="#eef0f3"/><stop offset="1" stop-color="#a9afb8"/></linearGradient>
<linearGradient id="gCap" x1="0" x2="1"><stop offset="0" stop-color="#cfd3d8"/><stop offset=".35" stop-color="#ffffff"/><stop offset="1" stop-color="#b8bdc4"/></linearGradient>
<linearGradient id="gFront" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".7" stop-color="#000" stop-opacity=".04"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient>
<linearGradient id="gShine" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<radialGradient id="gShadow"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
</defs></svg>`;

const BRAND = ["#0b5fa5", "#d62f3a", "#1f8a4c", "#6b3fa0", "#f29f05", "#00a3ad", "#e4007c", "#2b2b2b", "#0e7c86", "#c2410c"];
const NAMES = ["Amlodipine", "Atorvastatin", "Omeprazole", "Metformin", "Ramipril", "Sertraline", "Paracetamol", "Ibuprofen", "Lansoprazole", "Bisoprolol",
  "Levothyroxine", "Cetirizine", "Loratadine", "Naproxen", "Gabapentin", "Citalopram", "Folic Acid", "Furosemide", "Doxycycline", "Amoxicillin",
  "Simvastatin", "Losartan", "Apixaban", "Mirtazapine", "Prednisolone", "Colecalciferol", "Tamsulosin", "Fluoxetine"];
const STR = ["5 mg", "10 mg", "20 mg", "40 mg", "50 mg", "100 mg", "250 mg", "500 mg", "1 mg", "25 mg"];
const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// A realistic medicine carton in 3/4 view
function carton({ w = 46, h = 60, d = 9, color = pick(BRAND), name = pick(NAMES), str = pick(STR), big = false } = {}) {
  const W = w + d, H = h + d, fs = big ? 9 : 5.2, band = h * (big ? 0.42 : 0.5);
  const legal = Math.random() < 0.6 ? "POM" : "P";
  return `<svg class="med carton" viewBox="0 0 ${W} ${H + 6}" width="${W}" height="${H + 6}">
  <ellipse cx="${W / 2}" cy="${H + 2}" rx="${W / 2}" ry="4" fill="url(#gShadow)"/>
  <polygon points="0,${d} ${d},0 ${W},0 ${w},${d}" fill="#f6f7f9"/>
  <polygon points="${w},${d} ${W},0 ${W},${h} ${w},${H}" fill="${color}" opacity=".85"/>
  <polygon points="${w},${d} ${W},0 ${W},${h} ${w},${H}" fill="#000" opacity=".22"/>
  <rect x="0" y="${d}" width="${w}" height="${h}" fill="#fbfbfc"/>
  <rect x="0" y="${d + band}" width="${w}" height="${h * 0.3}" fill="${color}"/>
  <rect x="0" y="${d}" width="${w}" height="${h * 0.06}" fill="${color}" opacity=".9"/>
  <path d="M0 ${d + band + h * 0.3} q ${w / 2} -${h * 0.12} ${w} 0" fill="${color}" opacity=".35"/>
  <text x="${w * 0.08}" y="${d + h * 0.22}" font-family="Helvetica,Arial,sans-serif" font-weight="700" font-size="${fs}" fill="#1d2430">${esc(name)}</text>
  <text x="${w * 0.08}" y="${d + h * 0.22 + fs * 1.25}" font-family="Helvetica,Arial,sans-serif" font-size="${fs * 0.8}" fill="#56606e">${esc(str)} ${big ? "tablets" : ""}</text>
  <text x="${w * 0.08}" y="${d + band + h * 0.19}" font-family="Helvetica,Arial,sans-serif" font-weight="700" font-size="${fs * 0.85}" fill="#fff">${big ? "28 tablets" : rint(14, 56)}</text>
  <rect x="${w - fs * 2.6}" y="${d + h * 0.86}" width="${fs * 2.2}" height="${fs * 1.2}" rx="1" fill="none" stroke="#1d2430" stroke-width=".5"/>
  <text x="${w - fs * 2.45}" y="${d + h * 0.86 + fs}" font-family="Helvetica,Arial,sans-serif" font-size="${fs * 0.7}" font-weight="700" fill="#1d2430">${legal}</text>
  <rect x="0" y="${d}" width="${w}" height="${h}" fill="url(#gFront)"/>
  <rect x="${w * 0.1}" y="${d}" width="${w * 0.12}" height="${h}" fill="url(#gShine)" opacity=".5"/>
  </svg>`;
}

// Amber glass bottle with child-resistant cap and dispensing label
function amber() {
  const w = rint(22, 28), h = rint(40, 52), cap = 10;
  return `<svg class="med" viewBox="0 0 ${w} ${h + 6}" width="${w}" height="${h + 6}">
  <ellipse cx="${w / 2}" cy="${h + 2}" rx="${w / 2}" ry="3" fill="url(#gShadow)"/>
  <rect x="1.5" y="0" width="${w - 3}" height="${cap}" rx="2" fill="url(#gCap)"/>
  ${Array.from({ length: 7 }, (_, i) => `<line x1="${3 + i * (w - 6) / 6}" y1="1" x2="${3 + i * (w - 6) / 6}" y2="${cap - 1}" stroke="#9aa0a8" stroke-width=".5"/>`).join("")}
  <rect x="3" y="${cap - 1}" width="${w - 6}" height="3" fill="#5a2a03"/>
  <rect x="0" y="${cap + 2}" width="${w}" height="${h - cap - 2}" rx="4" fill="url(#gAmber)"/>
  <rect x="2" y="${cap + h * 0.25}" width="${w - 4}" height="${h * 0.38}" rx="1" fill="#fdfdfb"/>
  <rect x="4" y="${cap + h * 0.29}" width="${w - 8}" height="1.6" fill="#1d2430" opacity=".7"/>
  <rect x="4" y="${cap + h * 0.35}" width="${(w - 8) * 0.7}" height="1.1" fill="#56606e" opacity=".6"/>
  <rect x="4" y="${cap + h * 0.40}" width="${(w - 8) * 0.85}" height="1.1" fill="#56606e" opacity=".6"/>
  <rect x="4" y="${cap + h * 0.52}" width="${(w - 8) * 0.5}" height="1.6" fill="#d62f3a" opacity=".8"/>
  <rect x="${w * 0.16}" y="${cap + 3}" width="${w * 0.12}" height="${h - cap - 6}" rx="2" fill="#fff" opacity=".28"/>
  </svg>`;
}

// White HDPE tub with coloured lid
function tub() {
  const w = rint(26, 34), h = rint(30, 40), col = pick(BRAND);
  return `<svg class="med" viewBox="0 0 ${w} ${h + 6}" width="${w}" height="${h + 6}">
  <ellipse cx="${w / 2}" cy="${h + 2}" rx="${w / 2}" ry="3" fill="url(#gShadow)"/>
  <rect x="0" y="0" width="${w}" height="8" rx="2" fill="${col}"/><rect x="0" y="0" width="${w}" height="8" rx="2" fill="url(#gFront)"/>
  <rect x="${w * 0.15}" y="1" width="${w * 0.1}" height="6" fill="#fff" opacity=".35"/>
  <rect x="1" y="8" width="${w - 2}" height="${h - 8}" rx="3" fill="url(#gTub)"/>
  <rect x="1" y="${h * 0.42}" width="${w - 2}" height="${h * 0.3}" fill="${col}" opacity=".9"/>
  <rect x="4" y="${h * 0.48}" width="${w * 0.5}" height="1.6" fill="#fff"/>
  </svg>`;
}

// Fill the shelves: each row is a slow robotic conveyor with a duplicated track for a seamless loop
function buildShelves() {
  const host = $("shelves"); if (!host) return;
  let html = "";
  for (let r = 0; r < 3; r++) {
    let items = "";
    for (let i = 0; i < 13; i++) {
      const k = Math.random();
      items += k < 0.62 ? carton({ w: rint(34, 52), h: rint(40, 62), d: rint(6, 10) }) : k < 0.84 ? amber() : tub();
    }
    html += `<div class="shelf"><div class="track ${r % 2 ? "rev" : ""}" style="animation-duration:${rint(90, 140)}s">${items}${items}</div><div class="glass"></div></div>`;
  }
  host.innerHTML = html + `<div class="scanbeam"></div>`;
}

// ---------- drug interaction FX ----------
let cur = null;
function pairStart(card) {
  const ix = $("ix");
  if (!card.pair) { ix.className = "ix"; cur = null; return; }
  const [a, b, danger] = card.pair;
  cur = { danger };
  $("ixA").innerHTML = carton({ w: 64, h: 84, d: 12, color: pick(BRAND), name: a, str: "", big: true });
  $("ixB").innerHTML = carton({ w: 64, h: 84, d: 12, color: pick(BRAND), name: b, str: "", big: true });
  ix.className = "ix on";
  pairProgress(0);
}
function pairProgress(p) {
  if (!cur) return;
  const gap = 46 - 30 * Math.min(1, p); // percent from centre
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
window.FX = { pairStart, pairProgress, pairResolve, pairClear, carton };
})();
