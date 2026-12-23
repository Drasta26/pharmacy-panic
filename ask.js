// MedSwot Ask and Support.
// Ask gives ready-made answers from this game's own content (meds.js, clash.js and the TOPICS below).
// It runs only on this device: no AI model, no key, nothing typed is sent or stored. It never advises on real patients.
(() => {
"use strict";
const EMAIL = "contact@bimuti.com", MAIL = [EMAIL, "mailto:" + EMAIL], KOFI = "https://ko-fi.com/drasta_uk", SITE = "https://medswot.bimuti.com/";
const CHECK = "For learning only. Check the BNF and SmPC.";

// 1. Safety first: checked before any other answer.
const EMERGENCY = /\b(chest pains?|heart attack|having a stroke|(can'?t|can ?not|struggling to|unable to|hard to) breathe?|not breathing|(throat|tongue|face|lips) (is |are )?(closing|swelling|swollen)|allergic reaction|anaphyla\w*|(i|he|she|they|patient|child|son|daughter|mum|dad|friend|has|have) .{0,20}overdos\w*|(took|taken|swallowed) (too many|a lot|all)|too many (pills|tablets|capsules)|unconscious|having a (fit|seizure)|suicid\w*|kill(ing)? myself|want to die|end (my life|it all)|don'?t want to (live|be here)|self[- ]?harm\w*|(hurt|harm|cut)(ing|ting)? myself|swallowed)\b/;
const PERSONAL = /\b(my (patients?|dose|medicines?|medication|meds|tablets|pills|doctor|gp|mum|dad|mother|father|son|daughter|child|baby|wife|husband|partner|symptoms?|blood)|(should|can|could|may|must|shall|do) (i|we|he|she|they|you|my \w+|a patient|the patient) (\w+ )?(take|stop|start|keep|mix|combine|halve|double|skip|switch|change|give|have|prescribe|supply|dispense|drink)|i('m| am) (on|taking|pregnant|ill|unwell|allergic)|i (take|took|missed|forgot|feel|have been)|(i|he|she|patient)('ve| has| have)? (been prescribed|missed)|(this|a|the|real) patient (is|on|has|takes|with)|(what|which|right|maximum|max|usual|starting|safe) (is the )?(\w+ )?(dose|dosage)|dos(e|age) (of|for)|how (much|many) .{0,25}\b(take|give)|pregnan\w*|breast ?feed\w*|safe to (take|give|mix)|(best|what|which) (medicine|medication|tablet|drug)s? (for|should|is best) (me|my))\b/;

// 2. About the game. First match wins, in this order.
const TOPICS = [
  ["bot", /\b(are you (a |an )?(real|human|ai|bot|robot|person|chatgpt|claude)|what are you|who are you|how do you work|is this (a |an )?(real|ai|bot|robot))\b/,
    "I'm Ask, an automatic helper, not a person. I give ready-made answers from MedSwot. I don't use a live AI model, so I can miss things."],
  ["support", /\b(donat\w*|ko-?fi|chip in|tip|fund|support (medswot|you|the game|this))\b/, "MedSwot is free. If it helps you, you can chip in on Ko-fi or share it with a colleague.", ["Support MedSwot", "#support"]],
  ["contact", /\b(contact|e-?mail|human|someone|support|complain\w*|complaint|report|bug|broken|not working|doesn'?t work|mistakes?|errors?|wrong|phone|telephone|call you|feedback|suggest\w*|get in touch|reach you|help me)\b/,
    "You can reach us at contact@bimuti.com. If you've spotted a mistake in the game, please tell us which medicine or question.", MAIL],
  ["mystery", /\b(mystery|six guesses|wordle|guess(es|ing)?|yellow|green)\b/,
    "Mystery Medicine hides one medicine a day. You have six guesses. Each guess compares your medicine with the hidden one: what it's used for, how it works, where it acts and the main check. Green is a match and yellow is close. Extra clues appear after two, three and five wrong guesses."],
  ["job", /\b(inside job|go(ing)? inside|aim|target|safe window|dose stage)\b/,
    "Inside Job is the main game. Choose a medicine for the patient, aim it at the right target in the body, hold its level in the safe window, warn about side effects, then pick the checks. There are three patients in a round."],
  ["daily", /\b(daily( shift)?|streak|overtime|rush( hour)?|ten patients|shift)\b/,
    "Daily Shift gives everyone the same ten patients each day. Check each prescription and decide if it's safe. When you finish, you can stay for Overtime and keep going for a high score."],
  ["practice", /\b(practi[cs]e|revis\w*|topics?|exam|foundation|gphc)\b/, "Practice lets you pick a topic and play at your own pace, with no timer. It's for learning and isn't an official exam resource."],
  ["formulary", /\b(formulary|collect\w*|stars?|master(ed|y)?|unlock\w*|how many medicines)\b/, "The Formulary is your collection. Each medicine you treat a patient with is added, with how it works, what to warn about, what to keep apart and what to check. There are 49 to meet."],
  ["watch", /\b(interaction watch|clash(es)?|red cross|tap the two)\b/, "Interaction watch shows pairs of medicines that clash badly. Press More to see how each clash happens, what you'd see and what to do. You can also ask me about a pair, such as warfarin and aspirin."],
  ["privacy", /\b(privacy|private|my data|personal data|track\w*|cookies?|gdpr|secure|analytics|adverts?|ads)\b/, "No sign-up, adverts or trackers. Your scores stay in your browser on this device, and what you type here isn't sent anywhere.", ["Privacy", "#support"]],
  ["saved", /\b(sav(e|ed|ing)|lost my|progress|another (phone|device)|new phone|reset|clear)\b/, "Your progress is saved in this browser on this device. It doesn't move to another phone or computer, and clearing your browser's data removes it."],
  ["scores", /\b(scores?|leader ?boards?|stats|points|xp|level|rank)\b/, "Scores shows your own stats, streak and level. The shared leaderboard is optional and isn't switched on yet."],
  ["reliable", /\b(accura\w*|reliab\w*|trust|correct|sources?|references?|evidence|bnf|smpc|made with ai|who checked)\b/, "MedSwot was made with AI, for education and fun only, and it may contain errors. For real patients, use official sources like the BNF and SmPC."],
  ["who", /\b(who (made|makes|built|runs|owns|created|is behind)|bimuti|drasta|founder|creator|company)\b/, "MedSwot is made by Bimuti, which makes simple, private apps for medicines, AI and mind.", ["bimuti.com", "https://bimuti.com/"]],
  ["name", /\b(name|swot|mean(s|ing)?)\b/, "A swot is British slang for someone who studies hard. MedSwot is for people who swot up on medicines."],
  ["price", /\b(free|cost\w*|price\w*|pay|paid|subscription)\b/, "MedSwot is free, with no sign-up and no adverts."],
  ["install", /\b(install|download|app store|google play|iphone|android|home screen)\b/, "MedSwot runs in your web browser on a phone, tablet or computer. There's nothing to download."],
  ["about", /\b(medswot|this game|the game|play|how do i|what is this|start|games?|modes?)\b/, "MedSwot is a pharmacy game for students, trainees and pharmacists. Play Inside Job to treat patients from the inside, Daily Shift for ten prescriptions to check, or Mystery Medicine for one hidden medicine a day."],
  ["thanks", /\b(thanks?|thank you|cheers|bye|goodbye|great|perfect)\b/, "You're welcome. Happy swotting."],
  ["hello", /^(hi+|hello|hey|good (morning|afternoon|evening))\b/, "Hello. Ask me about the game, a medicine in it, or a pair that clashes."]
];

// 3. Medicines and pairs, straight from the game's own cards.
const ALIAS = { valproate: "sodium valproate", epilim: "sodium valproate", alendronate: "alendronic acid", glyceryl: "gtn spray", gtn: "gtn spray", nitrate: "gtn spray", "the pill": "combined pill", "contraceptive pill": "combined pill", entresto: "sacubitril/valsartan", sacubitril: "sacubitril/valsartan" };
const PLACE = { brain: "brain", heart: "heart", vessels: "blood vessels", lungs: "lungs", liver: "liver", stomach: "stomach", kidney: "kidneys", pancreas: "pancreas", thyroid: "thyroid", bone: "bones", blood: "blood", immune: "immune system", bugs: "bacteria" };
const BOOST = ["diazepam", "zopiclone"]; // they help GABA work at its receptor, rather than switching it on themselves
const ACT = { block: "blocks", start: "switches on", part: "partly switches on" };
const low = s => s.toLowerCase();
const has = (q, w) => new RegExp("(^|[^a-z])" + w.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&") + "s?($|[^a-z])").test(q);

function makeAnswer(MEDS, CLASH) {
  const pairs = Object.entries(CLASH).map(([k, c]) => [...k.split("|"), c]);
  const names = [...new Set([...MEDS.map(m => m.name), ...pairs.flatMap(p => p.slice(0, 2)), ...MEDS.flatMap(m => m.apart.map(a => a[0]))].map(low))];
  const med = n => MEDS.find(m => low(m.name) === n);
  const both = (a, b) => {
    const p = pairs.find(p => [a, b].includes(low(p[0])) && [a, b].includes(low(p[1])));
    if (p) return `${p[0]} and ${low(p[1]).replace("gtn", "GTN")}: ${p[2].steps.map((s, i) => `\n${i + 1}. ${s}`).join("")}\nWhat you'd see: ${p[2].see}\nWhat the game teaches: ${p[2].act}`;
    for (const [x, y] of [[a, b], [b, a]]) { const m = med(x), hit = m && m.apart.find(k => low(k[0]) === y); if (hit) return `${m.name} and ${low(hit[0])}: ${hit[1]}.`; }
  };
  const PART = {
    se: [/\b(side[- ]?effects?|adverse|warn\w*|cause)\b/, m => `Side effects in the game: ${m.se.map((s, i) => i ? low(s) : s).join(", ")}. Not a full list.`],
    mon: [/\b(monitor\w*|checks?|tests?|bloods?|levels?)\b/, m => `Main check in the game: ${low(m.dle) === "none routine" ? "no routine test" : m.dle}.`],
    apart: [/\b(interact\w*|avoid|clash\w*|mix\w*|with|apart|together)\b/, m => `Keep apart: ${m.apart.map(a => `${a[0]}. ${a[1]}.`).join(" ")} Not a full list.`],
    how: [/\b(how .*work|mechanism|moa|target|receptor|act(s|ion)?|works?)\b/, m => {
      const n = m.hit.split("|")[0], t = /^[A-Z][a-z]/.test(n) ? n[0].toLowerCase() + n.slice(1) : n, the = /(receptor|transporter|pump|channel|enzyme|builder|ribosome)/.test(t) ? "the " : "";
      return `${m.name} ${BOOST.includes(m.id) ? "boosts" : ACT[m.act]} ${the}${t} in the ${PLACE[m.organ]}. ${m.flow[1]}.`;
    }],
    half: [/\bhalf[- ]?li(fe|ves)\b/, m => `Half-life: ${m.half}.`]
  };
  return raw => {
    const q = low(raw).replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, " ").trim();
    if (EMERGENCY.test(q)) return { id: "emergency", say: "This sounds urgent. If someone is in danger, call 999 now. For urgent medical help, call NHS 111. If you're struggling and need to talk, Samaritans are free on 116 123, day or night.", links: [["Call 999", "tel:999"], ["Call 111", "tel:111"], ["Call Samaritans", "tel:116123"]] };
    if (PERSONAL.test(q)) return { id: "personal", say: "I can't advise on doses or on a real person's medicines. Please use the BNF and SmPC, or ask a pharmacist or prescriber. If it's urgent, call NHS 111, or 999 in an emergency. I can explain how a medicine in the game works." };
    let found = names.filter(n => has(q, n)); Object.entries(ALIAS).forEach(([a, n]) => { if (has(q, a) && !found.includes(n) && names.includes(n)) found.push(n); });
    if (found.length > 1) {
      const hits = []; found.forEach((a, i) => found.slice(i + 1).forEach(b => { const s = both(a, b); if (s) hits.push(s); }));
      if (hits.length) return { id: "pair", say: hits.join("\n\n") + "\n\n" + CHECK };
      if (PART.apart[0].test(q) || /\band\b|\+/.test(q) && !Object.keys(PART).some(k => PART[k][0].test(q))) return { id: "nopair", say: "MedSwot doesn't cover that pair. That doesn't mean it's safe. Check the BNF." };
    }
    const ms = found.map(med).filter(Boolean);
    if (ms.length) {
      const want = Object.keys(PART).filter(k => PART[k][0].test(q)), keys = want.length ? want : ["how", "se", "mon", "apart"];
      return { id: "med", say: ms.slice(0, 2).map(m => `${m.name} (${m.cls})\n${keys.map(k => PART[k][1](m)).join("\n")}${want.length ? "" : `\nRemember: ${m.pearl}`}`).join("\n\n") + "\n\n" + CHECK };
    }
    if (found.length) { const ps = pairs.filter(p => low(p[0]) === found[0] || low(p[1]) === found[0]); if (ps.length) return { id: "pair", say: ps.slice(0, 2).map(p => both(low(p[0]), low(p[1]))).join("\n\n") + "\n\n" + CHECK }; }
    const cls = [...new Set(MEDS.map(m => m.cls))].find(c => has(q, low(c)));
    if (cls) return { id: "class", say: `${cls} in the game: ${MEDS.filter(m => m.cls === cls).map(m => m.name).join(", ")}. Ask me about one of them.\n\n${CHECK}` };
    const t = TOPICS.find(t => t[1].test(q));
    if (t) return { id: t[0], say: t[2], links: t[3] && [t[3]] };
    return { id: "none", say: "I don't have an answer to that. I can only answer from what's in MedSwot. For anything else, email contact@bimuti.com.", links: [MAIL] };
  };
}
if (typeof document === "undefined") { module.exports = makeAnswer; return; } // used by ask.test.js only

// 4. The two windows. Everything typed is added as text, never as HTML.
const $ = id => document.getElementById(id), answer = makeAnswer(window.MEDS, window.__clash.CLASH);
const IDEAS = ["How does ramipril work?", "Warfarin and aspirin", "Lithium checks", "How do I play?"];
let back = null, root = null;
function open(id, btn) {
  if (root) shut(true); else back = btn;
  root = $(id); root.classList.add("show"); $("app").inert = true;
  const first = id === "ask" && matchMedia("(hover:hover) and (pointer:fine)").matches ? $("askIn") : root.querySelector(".x");
  first.focus({ preventScroll: true }); fit();
}
function shut(keep) { if (!root) return; root.classList.remove("show"); root = null; if (!keep) { $("app").inert = false; if (back) back.focus({ preventScroll: true }); } }
const vv = window.visualViewport;
function fit() { if (root && vv && vv.scale < 1.01) { root.style.top = vv.offsetTop + "px"; root.style.height = vv.height + "px"; } } // stay above the phone keyboard
if (vv) { vv.addEventListener("resize", fit); vv.addEventListener("scroll", fit); }

function line(who, text, links) {
  const m = document.createElement("div"); m.className = "am " + who; m.textContent = text;
  if (links && links.length) { const r = document.createElement("div"); r.className = "alinks"; links.forEach(([t, u]) => { const a = document.createElement("a"); a.textContent = t; a.href = u; if (u === "#support") a.onclick = e => { e.preventDefault(); open("support"); }; else if (/^https/.test(u)) { a.target = "_blank"; a.rel = "noopener noreferrer"; } r.append(a); }); m.append(r); }
  $("askLog").append(m); return m;
}
function ask(text) { $("askIdeas").hidden = true; const q = line("me", text), a = answer(text); line("it", a.say, a.links); $("askLog").scrollTop = q.offsetTop - $("askLog").offsetTop - 8; }
IDEAS.forEach(t => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; b.onclick = () => ask(t); $("askIdeas").append(b); });
$("askForm").onsubmit = e => { e.preventDefault(); const v = $("askIn").value.trim(); if (!v) return; $("askIn").value = ""; ask(v); };
document.querySelectorAll("[data-open]").forEach(b => b.onclick = () => open(b.dataset.open, b));
["ask", "support"].forEach(id => { $(id).onclick = e => { if (e.target === $(id) || e.target.closest(".x")) shut(); }; });
document.addEventListener("keydown", e => { if (e.key === "Escape") shut(); });
$("supKofi").href = KOFI;
$("supShare").onclick = async () => {
  const l = $("supShare").querySelector("span"), text = "MedSwot: a free pharmacy game. Treat patients from the inside and swot up on medicines.";
  try {
    if (navigator.share) { await navigator.share({ title: "MedSwot", text, url: SITE }); l.textContent = "Thank you for sharing"; return; }
    await navigator.clipboard.writeText(`${text} ${SITE}`); l.textContent = "Copied, ready to paste";
  } catch (e) { if (!e || e.name !== "AbortError") l.textContent = SITE.replace("https://", "").replace("/", ""); }
};
})();
