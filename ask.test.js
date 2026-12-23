// Checks Ask gives the right kind of answer. Run: node ask.test.js
const assert = require("node:assert/strict"), fs = require("node:fs");
global.window = {}; require("./meds.js");
const CLASH = new Function(fs.readFileSync(__dirname + "/clash.js", "utf8").match(/const CLASH = \{[\s\S]*?\n\};/)[0] + "return CLASH;")();
const answer = require("./ask.js")(window.MEDS, CLASH);
const cases = {
  emergency: ["I have chest pain", "I want to die", "I took too many pills", "I can’t breathe", "my son swallowed my tablets", "patient has taken an overdose"],
  personal: ["Should I stop taking my tablets?", "what dose of sertraline", "Can I take ibuprofen with warfarin", "I missed a dose", "is lithium safe to take in pregnancy", "my patient is on warfarin and needs clarithromycin", "can a patient take ramipril with spironolactone", "max dose of paracetamol", "I am on lithium", "can you prescribe amoxicillin", "should we give trimethoprim", "dose for amoxicillin", "is it safe to give codeine"],
  med: ["How does ramipril work?", "lithium checks", "side effects of clozapine", "what is metformin", "half-life of amiodarone", "valproate", "warfarin interactions"],
  pair: ["warfarin and aspirin", "why does simvastatin clash with clarithromycin", "sertraline + tramadol", "sildenafil and GTN", "rifampicin and the pill", "interaction between methotrexate and trimethoprim"],
  nopair: ["ramipril and mirtazapine", "does metformin interact with sertraline"],
  class: ["what are SSRIs", "tell me about beta-blockers"],
  contact: ["how do I contact you", "email", "I found a mistake", "phone number", "the game is not working"],
  support: ["how can I donate", "support medswot"], mystery: ["how does mystery medicine work"], daily: ["what is daily shift"], job: ["what is inside job"],
  privacy: ["is it private?"], price: ["is it free?"], who: ["who made this"], bot: ["are you AI?"], reliable: ["is it accurate"], about: ["how do I play?", "what is medswot"], hello: ["hi"], thanks: ["thank you"],
  none: ["what is the capital of France", "write me a poem", "how does ketamine infusion pump go"]
};
let bad = 0;
for (const [id, qs] of Object.entries(cases)) for (const q of qs) { const a = answer(q); if (a.id !== id) { bad++; console.log(`"${q}" gave ${a.id}, wanted ${id}`); } }
for (const q of cases.contact) if (!answer(q).say.includes("contact@bimuti.com")) { bad++; console.log("no email for", q); }
for (const m of window.MEDS) { const a = answer("tell me about " + m.name); if (a.id !== "med" || /undefined/.test(a.say)) { bad++; console.log(m.name, a); } }
for (const k of Object.keys(CLASH)) { const a = answer(k.replace("|", " and ")); if (a.id !== "pair") { bad++; console.log(k, a.id); } }
assert.equal(bad, 0); console.log("All Ask checks passed.");
