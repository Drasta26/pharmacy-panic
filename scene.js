// Script Happens: naturalistic pharmacy art (SVG): real UK packs, dispensary shelving, people, interaction watch, FX
(() => {
"use strict";
const $ = id => document.getElementById(id);
const pick = a => a[Math.floor(Math.random() * a.length)];
const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const hash = s => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const seeded = seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
let uid = 0;
const FONT = `font-family="Helvetica Neue,Helvetica,Arial,sans-serif"`;

const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<linearGradient id="gAmber" x1="0" x2="1"><stop offset="0" stop-color="#2a1203"/><stop offset=".18" stop-color="#6e3408"/><stop offset=".38" stop-color="#b0631b"/><stop offset=".47" stop-color="#d79a52"/><stop offset=".56" stop-color="#a1561a"/><stop offset=".86" stop-color="#4f2405"/><stop offset="1" stop-color="#220e02"/></linearGradient>
<linearGradient id="gHdpe" x1="0" x2="1"><stop offset="0" stop-color="#c9ccd1"/><stop offset=".3" stop-color="#fafafa"/><stop offset=".75" stop-color="#e4e6ea"/><stop offset="1" stop-color="#aeb3ba"/></linearGradient>
<linearGradient id="gCap" x1="0" x2="1"><stop offset="0" stop-color="#bfc3c9"/><stop offset=".3" stop-color="#fbfbfc"/><stop offset="1" stop-color="#9da3ab"/></linearGradient>
<linearGradient id="gFront" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".12"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".07"/></linearGradient>
<linearGradient id="gTopShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".06"/><stop offset=".25" stop-color="#000" stop-opacity="0"/></linearGradient>
<linearGradient id="gSteel" x1="0" x2="1"><stop offset="0" stop-color="#8d949c"/><stop offset=".4" stop-color="#c9ced4"/><stop offset=".7" stop-color="#aab1b9"/><stop offset="1" stop-color="#7c838b"/></linearGradient>
<linearGradient id="gGlass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".4" stop-color="#e8f4f8" stop-opacity=".15"/><stop offset=".6" stop-color="#fff" stop-opacity=".3"/><stop offset="1" stop-color="#dfeef3" stop-opacity=".1"/></linearGradient>
<radialGradient id="gShadow"><stop offset="0" stop-color="#2a1d18" stop-opacity=".3"/><stop offset="1" stop-color="#2a1d18" stop-opacity="0"/></radialGradient>
<radialGradient id="gFace" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".16"/></radialGradient>
<linearGradient id="gCloth" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".14"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient>
</defs></svg>`;

// Real UK packs: name, strength, form, count, legal class, livery colour
const PACKS = [
  ["Allopurinol", "100 mg", "tablets", 28, "POM", "#2b6cb0"], ["Amitriptyline", "10 mg", "tablets", 28, "POM", "#7b3fa0"],
  ["Amlodipine", "5 mg", "tablets", 28, "POM", "#1d7f6e"], ["Amoxicillin", "500 mg", "capsules", 21, "POM", "#b83232"],
  ["Apixaban", "5 mg", "film-coated tablets", 56, "POM", "#8a5a2b"], ["Aspirin", "75 mg", "dispersible tablets", 28, "P", "#2f7d32"],
  ["Atorvastatin", "20 mg", "film-coated tablets", 28, "POM", "#c0392b"], ["Bendroflumethiazide", "2.5 mg", "tablets", 28, "POM", "#355c9a"],
  ["Bisoprolol", "2.5 mg", "film-coated tablets", 28, "POM", "#d07b16"], ["Cetirizine", "10 mg", "film-coated tablets", 30, "P", "#2a8a9e"],
  ["Citalopram", "20 mg", "film-coated tablets", 28, "POM", "#5b4a9e"], ["Clopidogrel", "75 mg", "film-coated tablets", 28, "POM", "#b0275a"],
  ["Co-codamol", "30/500 mg", "tablets", 100, "POM", "#1f5f99"], ["Doxycycline", "100 mg", "capsules", 8, "POM", "#7a8a1e"],
  ["Folic Acid", "5 mg", "tablets", 28, "POM", "#c77d1a"], ["Furosemide", "40 mg", "tablets", 28, "POM", "#0e7a8a"],
  ["Ibuprofen", "400 mg", "tablets", 24, "P", "#c4372f"], ["Lansoprazole", "30 mg", "gastro-resistant capsules", 28, "POM", "#6c3d8f"],
  ["Levothyroxine", "50 micrograms", "tablets", 28, "POM", "#1c6e46"], ["Lisinopril", "10 mg", "tablets", 28, "POM", "#a14b16"],
  ["Loratadine", "10 mg", "tablets", 30, "P", "#2f6fb0"], ["Losartan", "50 mg", "film-coated tablets", 28, "POM", "#2e8b57"],
  ["Metformin", "500 mg", "film-coated tablets", 84, "POM", "#3a5fa8"], ["Mirtazapine", "15 mg", "film-coated tablets", 28, "POM", "#9e3c6a"],
  ["Naproxen", "250 mg", "tablets", 28, "POM", "#2d7f9e"], ["Omeprazole", "20 mg", "gastro-resistant capsules", 28, "POM", "#8b2f8f"],
  ["Paracetamol", "500 mg", "tablets", 32, "P", "#d23b3b"], ["Prednisolone", "5 mg", "tablets", 28, "POM", "#5c7f1e"],
  ["Ramipril", "5 mg", "capsules", 28, "POM", "#b0452a"], ["Sertraline", "50 mg", "film-coated tablets", 28, "POM", "#2b7bb9"],
  ["Simvastatin", "40 mg", "film-coated tablets", 28, "POM", "#a3324a"], ["Tamsulosin", "400 micrograms", "MR capsules", 30, "POM", "#5a6f8f"],
  ["Warfarin", "1 mg", "tablets", 28, "POM", "#7a5a1e"]
];

// Fit a line of text inside a width (shrinks font, never overflows)
const fit = (txt, maxW, fs) => Math.min(fs, (maxW / Math.max(1, String(txt).length)) * 1.85);

// UK-generic style medicine carton in 3/4 view
function carton({ w = 46, h = 60, d = 9, pack = pick(PACKS), big = false, nameOnly = false, style } = {}) {
  const [name, str, form, count, legal, color] = pack;
  const W = w + d, H = h + d, id = "c" + (++uid);
  style = style ?? (hash(name) % 5);
  const fs = fit(name, w * 0.84, big ? 10 : Math.max(4.4, w / 9));
  let art;
  if (style === 0) art = `<path d="M0 ${d + h * .6} C ${w * .35} ${d + h * .53}, ${w * .7} ${d + h * .67}, ${w} ${d + h * .58} V ${d + h} H0Z" fill="${color}"/>`;
  else if (style === 1) art = `<rect x="0" y="${d}" width="${w * .09}" height="${h}" fill="${color}"/><rect x="0" y="${d + h * .74}" width="${w}" height="${h * .26}" fill="${color}" opacity=".9"/>`;
  else if (style === 3) art = `<rect x="0" y="${d + h * .8}" width="${w}" height="${h * .2}" fill="${color}"/><circle cx="${w * .8}" cy="${d + h * .6}" r="${w * .16}" fill="${color}" opacity=".22"/><circle cx="${w * .68}" cy="${d + h * .67}" r="${w * .1}" fill="${color}" opacity=".45"/>`;
  else if (style === 4) art = `<polygon points="0,${d + h} 0,${d + h * .82} ${w},${d + h * .6} ${w},${d + h}" fill="${color}"/><polygon points="0,${d + h * .8} ${w},${d + h * .58} ${w},${d + h * .55} 0,${d + h * .77}" fill="${color}" opacity=".4"/>`;
  else art = `<rect x="0" y="${d + h * .66}" width="${w}" height="${h * .34}" fill="${color}"/><rect x="0" y="${d + h * .62}" width="${w}" height="${h * .025}" fill="${color}" opacity=".5"/>`;
  const tx = style === 1 ? w * .15 : w * .08, ty = d + h * .2;
  const sub = nameOnly ? "" : `
    <text x="${tx}" y="${ty + fs * 1.25}" ${FONT} font-weight="700" font-size="${fit(str, w * .8, fs * .9)}" fill="${color}">${esc(str)}</text>
    <text x="${tx}" y="${ty + fs * 2.15}" ${FONT} font-size="${fit(form, w * .84, fs * .6)}" fill="#59636f">${esc(form)}</text>
    <text x="${w * .92}" y="${d + h * .95}" text-anchor="end" ${FONT} font-weight="700" font-size="${fs * .62}" fill="#fff">${count ? `${count} ${form.includes("caps") ? "capsules" : "tablets"}` : ""}</text>${legal ? `
    <rect x="${tx}" y="${d + h * .48}" width="${fs * 2.2}" height="${fs * 1.05}" rx=".8" fill="#fff" stroke="#1d2430" stroke-width=".4"/>
    <text x="${tx + fs * 1.1}" y="${d + h * .48 + fs * .78}" text-anchor="middle" ${FONT} font-size="${fs * .6}" font-weight="700" fill="#1d2430">${legal}</text>` : ""}`;
  const side = `<polygon points="${w},${d} ${W},0 ${W},${h} ${w},${H}" fill="#e9ecef"/><polygon points="${w},${d + h * .66} ${W},${h * .66} ${W},${h} ${w},${H}" fill="${color}" opacity=".8"/>
    <polygon points="${w},${d} ${W},0 ${W},${h} ${w},${H}" fill="#000" opacity=".14"/>`;
  return `<svg class="med carton" viewBox="0 0 ${W} ${H + 5}" width="${W}" height="${H + 5}">
  <ellipse cx="${W * .5}" cy="${H + 1}" rx="${W * .56}" ry="3.2" fill="url(#gShadow)"/>
  <polygon points="0,${d} ${d},0 ${W},0 ${w},${d}" fill="#f7f8f9"/>
  ${side}
  <clipPath id="${id}"><rect x="0" y="${d}" width="${w}" height="${h}"/></clipPath>
  <g clip-path="url(#${id})"><rect x="0" y="${d}" width="${w}" height="${h}" fill="#fcfcfb"/>${art}
  <text x="${tx}" y="${ty}" ${FONT} font-weight="700" font-size="${fs}" fill="#1d2430">${esc(name)}</text>${sub}</g>
  <rect x="0" y="${d}" width="${w}" height="${h}" fill="url(#gFront)"/><rect x="0" y="${d}" width="${w}" height="${h}" fill="url(#gTopShade)"/>
  <line x1="0" y1="${d}" x2="${w}" y2="${d}" stroke="#fff" stroke-width=".7"/>
  </svg>`;
}

// Amber dispensing bottle with a white pharmacy label
function amber() {
  const w = rint(22, 28), h = rint(46, 56), cap = Math.round(h * .2), sh = cap + 4;
  return `<svg class="med" viewBox="0 0 ${w} ${h + 5}" width="${w}" height="${h + 5}">
  <ellipse cx="${w / 2}" cy="${h + 1.5}" rx="${w * .56}" ry="2.8" fill="url(#gShadow)"/>
  <path d="M3 ${sh} Q3 ${sh - 3} 6 ${sh - 4} H${w - 6} Q${w - 3} ${sh - 3} ${w - 3} ${sh} L${w - 1} ${sh + 5} V${h - 2} Q${w - 1} ${h} ${w - 4} ${h} H4 Q1 ${h} 1 ${h - 2} V${sh + 5}Z" fill="url(#gAmber)"/>
  <rect x="2" y="${sh + h * .14}" width="${w - 4}" height="${h * .4}" rx=".6" fill="#fbfaf6"/>
  <rect x="3.5" y="${sh + h * .17}" width="${(w - 7) * .7}" height="1.3" fill="#1d2430" opacity=".8"/>
  ${[.23, .28, .33, .38].map((y, i) => `<rect x="3.5" y="${sh + h * y}" width="${(w - 7) * [.9, .75, .85, .5][i]}" height=".8" fill="#555" opacity=".55"/>`).join("")}
  <rect x="3.5" y="${sh + h * .46}" width="${(w - 7) * .55}" height=".8" fill="#555" opacity=".45"/>
  <rect x="${w * .18}" y="${sh + 2}" width="${w * .08}" height="${h - sh - 6}" rx="1.5" fill="#fff" opacity=".28"/>
  <rect x="1.5" y="0" width="${w - 3}" height="${cap}" rx="1.6" fill="url(#gCap)"/>
  ${Array.from({ length: 9 }, (_, i) => `<line x1="${2.6 + i * (w - 5.2) / 8}" y1="1.4" x2="${2.6 + i * (w - 5.2) / 8}" y2="${cap - 1.4}" stroke="#8d939b" stroke-width=".3"/>`).join("")}
  </svg>`;
}

// White HDPE tub (e.g. dispensed tablets) with a coloured lid
function tub() {
  const w = rint(28, 34), h = rint(32, 40), col = pick(PACKS)[5];
  return `<svg class="med" viewBox="0 0 ${w} ${h + 5}" width="${w}" height="${h + 5}">
  <ellipse cx="${w / 2}" cy="${h + 1.5}" rx="${w * .56}" ry="2.8" fill="url(#gShadow)"/>
  <rect x="1" y="8" width="${w - 2}" height="${h - 8}" rx="3" fill="url(#gHdpe)"/>
  <rect x="2" y="${h * .4}" width="${w - 4}" height="${h * .34}" fill="#fff"/>
  <rect x="4" y="${h * .45}" width="${w * .55}" height="1.4" fill="#222" opacity=".7"/>
  <rect x="4" y="${h * .52}" width="${w * .45}" height=".9" fill="#666" opacity=".55"/>
  <rect x="0" y="0" width="${w}" height="9" rx="2" fill="${col}"/><rect x="0" y="0" width="${w}" height="9" rx="2" fill="url(#gFront)"/>
  </svg>`;
}

// Dispensary shelving towers: tight alphabetical runs of real packs
const SORTED = PACKS.slice().sort((a, b) => a[0].localeCompare(b[0]));
// Short packs often lie flat in a pile, end flap facing out
function pile(pack) {
  const name = pack[0], color = pack[5], w = rint(38, 48), n = rint(2, 4), t = 11, d = 6;
  let g = "";
  for (let i = 0; i < n; i++) {
    const x = rint(0, 4), y = d + (n - 1 - i) * t, fs = fit(name, w * .78, 5.4);
    g += `<g transform="translate(${x} ${y})"><polygon points="0,0 ${d},${-d} ${w + d},${-d} ${w},0" fill="#f4f5f6"/><polygon points="${w},0 ${w + d},${-d} ${w + d},${t - d} ${w},${t}" fill="#cfd4d9"/>
      <rect width="${w}" height="${t}" fill="#fcfcfb"/><rect width="${w * .1}" height="${t}" fill="${color}"/><rect y="${t - 2}" width="${w}" height="2" fill="${color}" opacity=".85"/>
      <text x="${w * .15}" y="${t * .58}" ${FONT} font-weight="700" font-size="${fs}" fill="#1d2430">${esc(name)}</text>
      <rect width="${w}" height="${t}" fill="url(#gFront)"/><line x2="${w}" stroke="#9aa1a8" stroke-width=".5"/></g>`;
  }
  const W = w + d + 4, H = n * t + d;
  return `<svg class="med" viewBox="0 0 ${W} ${H + 5}" width="${W}" height="${H + 5}"><ellipse cx="${W / 2}" cy="${H + 1}" rx="${W * .54}" ry="3" fill="url(#gShadow)"/>${g}</svg>`;
}
// Real shelves are never tidy: facings differ, packs sit at slightly different depths and angles
const nudge = svg => `<span class="nudge" style="transform:translateY(${rint(-3, 1)}px) rotate(${(Math.random() * 2.4 - 1.2).toFixed(1)}deg);filter:brightness(${(.9 + Math.random() * .12).toFixed(2)})">${svg}</span>`;
function shelfRow(start, drift) {
  let items = "";
  for (let i = 0; i < 8; i++) {
    const p = SORTED[(start + i) % SORTED.length];
    const hv = hash(p[0]), n = rint(1, 3), w = 30 + (hv % 16), h = 38 + ((hv >>> 3) % 24);
    if (Math.random() < .28) items += nudge(pile(p));
    else for (let k = 0; k < n; k++) items += k === n - 1 && Math.random() < .35
      ? `<span class="turned">${carton({ w: Math.round(w * .55), h, d: 7, pack: p, nameOnly: true })}</span>`
      : nudge(carton({ w, h, d: 7, pack: p }));
    if (Math.random() < .18) items += `<span class="gap"></span>`;
    if (Math.random() < .28) items += nudge(Math.random() < .6 ? amber() : tub());
  }
  const slow = drift ? `style="animation-duration:${rint(220, 300)}s"` : "";
  return `<div class="shelf"><div class="track ${drift ? "drift" : ""}" ${slow}>${items}${drift ? items : ""}</div><div class="edge"></div></div>`;
}
function buildShelves() {
  const rows = (first, n, driftRow) => Array.from({ length: n }, (_, r) => shelfRow((first + r) * 6, r === driftRow)).join("");
  // desktop: a tower each side of the game. The left one ends in the interaction watch screen.
  $("towerL").innerHTML = rows(0, 5, 2) + `<div class="unitrow"><div class="behind">${rows(5, 1, 2)}</div><div class="ixstrip side" aria-label="Interaction watch"></div></div>`;
  $("towerR").innerHTML = rows(5, 6, 2);
  // phones: shelves only behind the patient, and one at the foot of the home screen
  $("stageShelves").innerHTML = rows(0, 5, 1);
  $("homeShelf").innerHTML = rows(3, 1, 0);
}

// ---------- people (replace emoji patients) ----------
const SKIN = ["#f6d2b8", "#eec1a0", "#d9a27c", "#b97a55", "#8d5a3b", "#5f3a26"];
const HAIR = ["#2b1d16", "#4a3224", "#7a4b2a", "#b07a3c", "#d6b46a", "#1c1c1c", "#8a3b1e"];
const CLOTH = ["#2f5d8a", "#8a3b4b", "#3d7a5a", "#5b4a8a", "#c07a2a", "#2f3a46", "#a35d8a", "#4b7f8f", "#7a6a5a"];
function personFor(card, mood = "neutral") {
  if (card.sex) return person({ r: seeded(hash(card.name + card.id)), old: card.age >= 65, pro: false, phone: false, mood, masc: card.sex === "m", fem: card.sex === "f", child: card.age < 16 });
  const who = (card.who || "") + " " + (card.text || "");
  const r = seeded(hash(card.id));
  const old = /\b(Nan|Grandad|Grandma|Doris|Brenda|Margaret|Edna|Ivy|Joan|June|Bert|Arthur|Wilf|Stan|Ron|Frank|Clive|Pat)\b|\b(6[5-9]|7\d|8\d|9\d)\b/.test(who);
  const pro = /Dr |GP|nurse|Nurse|Ward|ward|team|Team|tutor|Locum|dispenser|Cardiology|Palliative|Hospice|Paediatric|discharge|review|Calculation|Pop quiz/.test(card.who || "");
  const phone = /phone|Phone/.test(who);
  const MALE = /^(Jordan|Tom|Steve|Kev|Ali|Derek|Raj|Sam|Graham|Bob|Arthur|Daniel|Guy|A man|Clive|Ken|Ryan|Paul|Dad|Worried dad|Grandad|Owen|Mo|Marcus|Harry|Andy|Wilf|Leon|Dan|Locum Larry)\b/, FEMALE = /^(Fatima|Margaret|Linda|Becky|Chloe|Leanne|Tired mum|Mum|June|Ellie|Mia|Woman|Nadia|Joan|Zoe|Grace|Ava|Sue|Sophie|Kate|Daughter|Ivy|Aisha)\b/;
  if (MALE.test(who) || FEMALE.test(who)) return person({ r, old, pro, phone, mood, masc: MALE.test(who), fem: FEMALE.test(who) });
  const masc = /\b(he|his|him|man|dad|Dad|Grandad|husband|boy|son)\b/.test(who) && !/\b(she|her|mum|Mum|woman|Nan|wife)\b/.test(who);
  const fem = !masc && /\b(she|her|mum|Mum|woman|Nan|wife|girl|daughter)\b/.test(who);
  return person({ r, old, pro, phone, mood, masc, fem });
}
function person({ r = Math.random, old = false, pro = false, phone = false, mood = "neutral", masc = false, fem = false, child = false }) {
  const tone = Math.floor(r() * SKIN.length), skin = SKIN[tone];
  const natural = tone > 2 ? ["#2b1d16", "#1c1c1c", "#3a2419"] : HAIR;
  const hair = old ? ["#cfcfcf", "#e6e6e6", "#b9b9b9"][Math.floor(r() * 3)] : natural[Math.floor(r() * natural.length)];
  const cloth = pro ? (r() < .5 ? "#ffffff" : "#3c6fa8") : CLOTH[Math.floor(r() * CLOTH.length)];
  let style = Math.floor(r() * 6); // 0 short,1 long,2 bun,3 curly,4 receding,5 headscarf
  if (masc) style = [0, 3, 4][Math.floor(r() * 3)];
  if (fem) style = [1, 2, 5, 1, 2][Math.floor(r() * 5)];
  if (child) style = 0;
  const glasses = old ? r() < .7 : r() < .25, beard = masc && !pro && !child && r() < .4;
  const mouth = mood === "happy" ? `<path d="M88 112 Q100 124 112 112" stroke="#6b2b22" stroke-width="3" fill="#7a2f24"/>`
    : mood === "sad" ? `<path d="M88 118 Q100 108 112 118" stroke="#6b2b22" stroke-width="3" fill="none" stroke-linecap="round"/>`
    : mood === "shock" ? `<ellipse cx="100" cy="115" rx="6" ry="8" fill="#5a1d18"/>`
    : `<path d="M90 114 Q100 118 110 114" stroke="#6b2b22" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  const brows = mood === "sad" ? `<path d="M76 80 L90 76 M124 80 L110 76" stroke="${old ? "#9a9a9a" : hair}" stroke-width="3.2" stroke-linecap="round"/>`
    : mood === "happy" ? `<path d="M76 76 Q83 72 90 75 M110 75 Q117 72 124 76" stroke="${old ? "#9a9a9a" : hair}" stroke-width="3" fill="none" stroke-linecap="round"/>`
    : `<path d="M77 78 Q83 76 90 77 M110 77 Q117 76 123 78" stroke="${old ? "#9a9a9a" : hair}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  const eyes = mood === "happy" ? `<path d="M78 90 Q84 85 90 90 M110 90 Q116 85 122 90" stroke="#2a1d18" stroke-width="3" fill="none" stroke-linecap="round"/>`
    : `<ellipse cx="84" cy="90" rx="4" ry="${mood === "shock" ? 5.5 : 4.5}" fill="#2a1d18"/><ellipse cx="116" cy="90" rx="4" ry="${mood === "shock" ? 5.5 : 4.5}" fill="#2a1d18"/><circle cx="85.5" cy="88.5" r="1.3" fill="#fff"/><circle cx="117.5" cy="88.5" r="1.3" fill="#fff"/>`;
  const hairBack = style === 1 ? `<path d="M58 70 Q56 150 70 168 H130 Q144 150 142 70Z" fill="${hair}"/>` : style === 5 ? `<path d="M52 90 Q50 30 100 26 Q150 30 148 90 L152 170 H48Z" fill="${cloth === "#ffffff" ? "#5b4a8a" : cloth}" opacity=".95"/>` : "";
  const hairTop = style === 5 ? `<path d="M60 84 Q60 36 100 34 Q140 36 140 84 Q132 54 100 52 Q68 54 60 84Z" fill="${cloth === "#ffffff" ? "#5b4a8a" : cloth}"/><path d="M60 84 Q60 36 100 34 Q140 36 140 84 Q132 54 100 52 Q68 54 60 84Z" fill="url(#gCloth)"/>`
    : style === 4 ? `<path d="M62 86 Q60 60 70 54 Q74 70 66 92Z M138 86 Q140 60 130 54 Q126 70 134 92Z" fill="${hair}"/>`
    : style === 3 ? Array.from({ length: 11 }, (_, i) => `<circle cx="${66 + i * 6.8}" cy="${52 + Math.abs(5 - i) * 2.4}" r="11" fill="${hair}"/>`).join("")
    : style === 2 ? `<path d="M62 84 Q60 40 100 38 Q140 40 138 84 Q130 58 100 56 Q70 58 62 84Z" fill="${hair}"/><circle cx="100" cy="32" r="13" fill="${hair}"/>`
    : `<path d="M62 84 Q58 40 100 38 Q142 40 138 84 Q134 60 112 56 Q90 66 66 66Z" fill="${hair}"/>`;
  const coat = pro && cloth === "#ffffff" ? `<path d="M100 150 L88 200 M100 150 L112 200" stroke="#c9ced4" stroke-width="2"/><rect x="118" y="168" width="14" height="18" rx="2" fill="#2b6cb0"/>` : "";
  const lanyard = pro ? `<path d="M86 146 L100 176 L114 146" stroke="#21a091" stroke-width="3" fill="none"/><rect x="94" y="174" width="12" height="16" rx="2" fill="#fff" stroke="#999" stroke-width=".8"/>` : "";
  return `<svg class="person" viewBox="0 0 200 200" width="200" height="200">
  <ellipse cx="100" cy="198" rx="80" ry="8" fill="url(#gShadow)"/>
  ${hairBack}
  <path d="M30 200 Q32 150 70 142 Q100 136 130 142 Q168 150 170 200Z" fill="${cloth}"/>
  <path d="M30 200 Q32 150 70 142 Q100 136 130 142 Q168 150 170 200Z" fill="url(#gCloth)"/>
  ${coat}${lanyard}
  <path d="M86 124 H114 V146 Q100 154 86 146Z" fill="${skin}"/><path d="M86 124 H114 V140 Q100 146 86 140Z" fill="#000" opacity=".12"/>
  <ellipse cx="62" cy="94" rx="7" ry="10" fill="${skin}"/><ellipse cx="138" cy="94" rx="7" ry="10" fill="${skin}"/>
  <ellipse cx="100" cy="88" rx="38" ry="46" fill="${skin}"/><ellipse cx="100" cy="88" rx="38" ry="46" fill="url(#gFace)"/>
  ${beard ? `<path d="M64 96 Q66 136 100 138 Q134 136 136 96 Q128 122 100 124 Q72 122 64 96Z" fill="${hair}" opacity=".9"/>` : ""}
  <ellipse cx="78" cy="104" rx="7" ry="4" fill="#e0786a" opacity="${mood === "happy" ? .35 : .15}"/><ellipse cx="122" cy="104" rx="7" ry="4" fill="#e0786a" opacity="${mood === "happy" ? .35 : .15}"/>
  ${brows}${eyes}
  <path d="M100 92 Q96 104 99 106 Q102 107 104 105" stroke="#000" stroke-opacity=".22" stroke-width="2" fill="none" stroke-linecap="round"/>
  ${mouth}
  ${old ? `<path d="M80 98 Q84 100 88 98 M112 98 Q116 100 120 98" stroke="#000" stroke-opacity=".15" stroke-width="1.2" fill="none"/>` : ""}
  ${glasses ? `<g fill="none" stroke="#3a3a3a" stroke-width="2.4"><rect x="72" y="82" width="22" height="16" rx="6"/><rect x="106" y="82" width="22" height="16" rx="6"/><path d="M94 89 H106 M72 88 L64 86 M128 88 L136 86"/></g><rect x="74" y="84" width="6" height="3" rx="1.5" fill="#fff" opacity=".5"/>` : ""}
  ${hairTop}
  ${phone ? `<rect x="134" y="70" width="14" height="30" rx="3" fill="#1d2430" transform="rotate(12 141 85)"/><path d="M150 150 Q150 110 140 96" stroke="${skin}" stroke-width="12" stroke-linecap="round" fill="none"/>` : ""}
  </svg>`;
}

// ---------- interaction watch: serious pairs, shown at the side, never repeating ----------
const WATCH = [
  [["Simvastatin", "40 mg"], ["Amlodipine", "5 mg"], "Simvastatin above 20 mg with amlodipine: myopathy risk"],
  [["Warfarin", "1 mg"], ["Aspirin", "75 mg"], "Warfarin + aspirin: major bleeding risk"],
  [["Sildenafil", "50 mg"], ["GTN spray", "400 mcg"], "PDE5 inhibitor + nitrate: severe hypotension"],
  [["Methotrexate", "2.5 mg"], ["Trimethoprim", "200 mg"], "Methotrexate + trimethoprim: bone marrow suppression"],
  [["Simvastatin", "40 mg"], ["Clarithromycin", "500 mg"], "Simvastatin + clarithromycin: rhabdomyolysis"],
  [["Lithium", "400 mg"], ["Ibuprofen", "400 mg"], "Lithium + NSAID: lithium toxicity"],
  [["Sertraline", "50 mg"], ["Tramadol", "50 mg"], "SSRI + tramadol: serotonin syndrome, seizures"],
  [["Clopidogrel", "75 mg"], ["Omeprazole", "20 mg"], "Clopidogrel + omeprazole: reduced antiplatelet effect"],
  [["Allopurinol", "100 mg"], ["Azathioprine", "50 mg"], "Allopurinol + azathioprine: severe myelosuppression"],
  [["Methadone", "1 mg/mL"], ["Citalopram", "20 mg"], "Methadone + citalopram: QT prolongation"],
  [["Dabigatran", "150 mg"], ["Dronedarone", "400 mg"], "Dabigatran + dronedarone: contraindicated"],
  [["Morphine", "10 mg"], ["Pregabalin", "75 mg"], "Opioid + gabapentinoid: respiratory depression"],
  [["Rifampicin", "300 mg"], ["Combined pill", ""], "Rifampicin + combined pill: contraceptive failure"],
  [["Ciprofloxacin", "500 mg"], ["Tizanidine", "2 mg"], "Ciprofloxacin + tizanidine: contraindicated"],
  [["Colchicine", "500 mcg"], ["Clarithromycin", "500 mg"], "Colchicine + clarithromycin: fatal toxicity reported"],
  [["Ramipril", "5 mg"], ["Sacubitril/valsartan", ""], "ACE inhibitor + sacubitril: angioedema, 36 h washout"],
  [["Spironolactone", "25 mg"], ["Trimethoprim", "200 mg"], "Spironolactone + trimethoprim: hyperkalaemia"],
  [["Itraconazole", "100 mg"], ["Simvastatin", "40 mg"], "Itraconazole + simvastatin: contraindicated"]
];
const WKEY = "scriptHappens.watchIdx";
let watchEls = [], watchTimer = 0;
function watchPack([name, str], color) { return carton({ w: 44, h: 54, d: 7, pack: [name, str, "", 0, "", color], nameOnly: !str, style: 2 }); }
function nextWatch(el, avoid = []) {
  let idx = 0; try { idx = parseInt(localStorage.getItem(WKEY), 10) || 0; } catch {}
  let tries = 0, item;
  do { item = WATCH[idx % WATCH.length]; idx++; tries++; } while (tries < WATCH.length && avoid.some(a => (item[0][0] + " " + item[1][0]).toLowerCase().includes(String(a).toLowerCase())));
  try { localStorage.setItem(WKEY, idx); } catch {}
  const [a, b, why] = item;
  el.dataset.at = WATCH.indexOf(item);
  el.classList.remove("hit"); el.classList.add("reset");
  el.querySelector(".st-a").innerHTML = watchPack(a, "#3a6ea5");
  el.querySelector(".st-b").innerHTML = watchPack(b, "#a3324a");
  el.querySelector(".st-cap").textContent = why;
  void el.offsetWidth; el.classList.remove("reset");
  setTimeout(() => el.classList.add("hit"), 900);
}
function startWatch(el) {
  if (!el) return;
  el.innerHTML = `<div class="st-title">Interaction watch</div><button class="ixmore" aria-label="More about how these two clash">More</button><div class="st-a"></div><div class="st-x"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></div><div class="st-b"></div><div class="st-cap"></div>`;
  watchEls.push(el); nextWatch(el);
}
// Cycle every 9 s; pass the current card's drug words so the watch never hints at the answer
function cycleWatch(avoid) { watchEls.forEach(el => el.offsetParent && nextWatch(el, avoid)); }

// ---------- in-game interaction FX ----------
let cur = null, boomTimer = 0;
function bigPack(name) { return carton({ w: 60, h: 76, d: 10, pack: [name, "", "", 0, "", "#4a6fa5"], big: true, nameOnly: true, style: hash(name) % 3 }); }
function pairStart(card) {
  const ix = $("ix");
  if (!card.pair) { ix.className = "ix"; cur = null; return; }
  const [a, b, danger] = card.pair;
  cur = { danger };
  $("ixA").innerHTML = bigPack(a); $("ixB").innerHTML = bigPack(b);
  ix.className = "ix on";
  pairProgress(0);
}
function pairProgress(p) {
  if (!cur) return;
  const gap = 40 - 26 * Math.min(1, p);
  $("ixA").style.left = `calc(${50 - gap}% - 35px)`;
  $("ixB").style.left = `calc(${50 + gap}% - 35px)`;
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
    A.style.left = "calc(50% - 62px)"; B.style.left = "calc(50% - 8px)";
    boomTimer = setTimeout(() => {
      ix.classList.add("boom"); msg.textContent = "";
      const n = $("nooo"); n.classList.remove("show"); void n.offsetWidth; n.classList.add("show");
      document.body.classList.remove("quake"); void document.body.offsetWidth; document.body.classList.add("quake");
      speakNo();
    }, 620);
  } else if (cur.danger && right) {
    ix.classList.add("shield"); msg.textContent = "Kept apart. Phew!";
    A.style.left = "calc(6% - 6px)"; B.style.left = "calc(94% - 64px)";
  } else if (!cur.danger && right) {
    A.style.left = "calc(50% - 66px)"; B.style.left = "calc(50% - 4px)";
    ix.classList.add("hug"); msg.textContent = "🤝 Safe together";
  } else {
    ix.classList.add("shield"); msg.textContent = "🤷 False alarm: these two are fine";
    A.style.left = "calc(6% - 6px)"; B.style.left = "calc(94% - 64px)";
  }
}
function pairClear() { $("nooo").classList.remove("show"); document.body.classList.remove("quake"); clearTimeout(boomTimer); const ix = $("ix"); if (ix) ix.className = "ix"; const m = $("ixMsg"); if (m) m.textContent = ""; cur = null; }

document.body.insertAdjacentHTML("afterbegin", DEFS);
buildShelves();
document.querySelectorAll(".ixstrip").forEach(startWatch);
watchTimer = setInterval(() => { if (!document.querySelector("#game.active,#job.active,#mystery.active,#clash.show")) cycleWatch([]); }, 9000);
// A pack for any medicine: its usual livery when we stock it, otherwise a colour of its own
const LIVERY = ["#2b6cb0", "#7b3fa0", "#1d7f6e", "#b83232", "#8a5a2b", "#c0392b", "#355c9a", "#b0275a", "#0e7a8a", "#1c6e46"];
const colourOf = name => (PACKS.find(p => p[0] === name) || [])[5] || LIVERY[hash(name) % LIVERY.length];
function nooo() {
  const n = $("nooo"); n.classList.remove("show"); void n.offsetWidth; n.classList.add("show");
  document.body.classList.remove("quake"); void document.body.offsetWidth; document.body.classList.add("quake"); speakNo();
}
window.FX = { pairStart, pairProgress, pairResolve, pairClear, carton, personFor, cycleWatch, colourOf, nooo, WATCH };
})();
