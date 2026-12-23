// MedSwot: Mystery Medicine cases. A patient has a new problem and one medicine in the bag is behind it.
// C(id, [name, age, sex], quote, problem, bag, clues, fixes, why)
//   bag    [name, strength, why it isn't this one]; the first is always the culprit (the game shuffles them)
//   clues  three, from vague to telling. The first is free.
//   fixes  what to do; the first is right, the others say why not
//   why    how it does it, in a line or two
(() => {
"use strict";
const out = [];
const C = (id, who, say, problem, bag, clues, fixes, why) => out.push({ id, who, say, problem, bag, clues, fixes, why });

C("ankles", ["Barry", 61, "m"], "I've got my ankles from 1974 back. Both of them.", "Swollen ankles",
  [["Amlodipine", "10 mg"], ["Atorvastatin", "20 mg", "Statins trouble muscles, not ankles."], ["Metformin", "500 mg", "Metformin upsets the gut, not the ankles."], ["Levothyroxine", "50 mcg", "At the right dose it only replaces a natural hormone."]],
  ["Both ankles, worse by evening. He isn't breathless.", "Heart and kidney tests are normal.", "It began three weeks after his blood pressure tablet was doubled."],
  [["Ask the prescriber to review the dose"], ["Add a water tablet", "The fluid isn't from too much salt and water, so a diuretic does little. It's treating a side effect with another medicine."], ["Buy bigger slippers", "Comfy, but the cause is still in the bag."]],
  "Amlodipine opens the small arteries more than the veins, so fluid is pushed out around the ankles.");
C("cough", ["Sheila", 57, "f"], "I've been thrown out of the cinema. And the library. And bingo.", "A cough that won't go",
  [["Ramipril", "5 mg"], ["Atorvastatin", "40 mg", "Statins trouble muscles. A lasting dry cough isn't typical."], ["Metformin", "500 mg", "Metformin upsets the gut, not the chest."], ["Folic acid", "5 mg", "Folic acid is very unlikely to cause a cough."]],
  ["Dry and tickly, day and night. No fever, no phlegm.", "Her chest is clear and the X-ray is normal.", "It started a few weeks after a new blood pressure tablet."],
  [["Ask the prescriber about switching to an ARB, such as losartan"], ["Sell her a cough syrup", "It won't stop while the cause continues."], ["Tell her to stop it and wait", "Her blood pressure still needs treating."]],
  "ACE inhibitors stop bradykinin being broken down. It builds up in the airways and tickles.");
C("lips", ["Winston", 66, "m"], "Mmy lipth feel like thofa cuthionth.", "Swollen lips and tongue",
  [["Ramipril", "10 mg"], ["Metformin", "1 g", "Metformin isn't known for swelling the face."], ["Levothyroxine", "75 mcg", "He has taken the same dose for years, and it isn't a usual cause of this."], ["Folic acid", "5 mg", "Allergy to folic acid is very rare. There is a far likelier cause here."]],
  ["It came on over an hour. He has had no new medicines or foods.", "No itch and no hives. His voice sounds thick.", "He has taken his blood pressure tablet for two years."],
  [["Call 999. He must never have an ACE inhibitor again"], ["Give an antihistamine and wait", "This swelling comes from bradykinin, not histamine. His airway could close while you wait."], ["Book him a GP visit tomorrow", "His airway could close tonight."]],
  "This is angioedema from bradykinin. It can strike years after an ACE inhibitor was started.");
C("muscles", ["Priya", 63, "f"], "I sat down on Tuesday. I'm still working on getting up.", "Painful, weak thighs",
  [["Atorvastatin", "80 mg"], ["Lansoprazole", "15 mg", "Muscle pain is uncommon with it, and the blood test points to a likelier culprit."], ["Ramipril", "5 mg", "ACE inhibitors are better known for coughs."], ["Folic acid", "5 mg", "Folic acid isn't known for muscle damage."]],
  ["It began a month after her dose went up.", "Both thighs ache. Her urine looks like cola.", "Creatine kinase is 30 times the upper limit."],
  [["Stop it and send her to hospital today"], ["Suggest paracetamol and carry on", "Muscle is breaking down and can block her kidneys."], ["Halve the tablet", "At this level it must stop, not shrink."]],
  "Statins can damage muscle. Rarely it breaks down fast (rhabdomyolysis) and the kidneys clog.");
C("throat", ["Aoife", 34, "f"], "It's like swallowing a hedgehog. Sideways.", "Sore throat and fever",
  [["Carbimazole", "20 mg"], ["Propranolol", "40 mg", "It slows the heart. It isn't a usual cause of fever or mouth ulcers."], ["Cetirizine", "10 mg", "An antihistamine isn't a likely cause of this."], ["Folic acid", "5 mg", "Folic acid helps make blood cells. It doesn't stop them."]],
  ["She started a new medicine six weeks ago.", "Temperature 38.6. Mouth ulcers too.", "Her neutrophils are 0.2. Normal is above 2."],
  [["Stop it and send her to A&E now"], ["Sell her throat lozenges", "With almost no neutrophils, an infection can kill within hours."], ["Repeat the blood test next week", "She has no defence today."]],
  "Carbimazole can switch off white cell production. Sore throat, fever or mouth ulcers mean an urgent blood count.");
C("blocked", ["Darren", 41, "m"], "I've not been since Thursday. Which Thursday, I couldn't say.", "Constipation",
  [["Clozapine", "300 mg"], ["Metformin", "500 mg", "Metformin usually does the opposite."], ["Levothyroxine", "50 mcg", "Too much of it speeds the gut up. It doesn't stop it."], ["Salbutamol", "100 mcg", "The inhaler works in the airways."]],
  ["It has crept up since a dose increase.", "Nothing for six days. His belly is hard and swollen.", "Now he is vomiting."],
  [["Send him to hospital now"], ["Sell a gentle laxative", "Too late for that. His bowel may be blocked."], ["Suggest more fibre", "Bulk behind a blockage makes it worse."]],
  "Clozapine can slow the gut until it stops. It has killed people, so ask about bowels every time.");
C("shakes", ["Jean", 58, "f"], "I made tea. The carpet had most of it.", "Shaky and slurring",
  [["Lithium carbonate", "800 mg"], ["Omeprazole", "20 mg", "Omeprazole isn't a likely cause of slurred speech."], ["Paracetamol", "500 mg", "At normal doses paracetamol doesn't do this."], ["Folic acid", "5 mg", "Folic acid isn't known for a tremor."]],
  ["She has had a tummy bug for three days and is barely drinking.", "A coarse tremor. She is unsteady on her feet.", "The drug level is 2.1. It should be under 1."],
  [["Hold the next dose and send her to hospital now"], ["Recheck the level next week", "She is toxic now. It can cause fits and lasting brain damage."], ["Tell her to cut out salt", "Less salt makes the kidneys hold on to more lithium."]],
  "When she dries out, her kidneys hold on to lithium and the level climbs into poison.");
C("yellow", ["Ernest", 81, "m"], "Everyone's gone a bit Simpsons.", "Yellow vision and nausea",
  [["Digoxin", "125 mcg"], ["Bisoprolol", "2.5 mg", "It slows the pulse too, but it doesn't turn the world yellow."], ["Apixaban", "5 mg", "Apixaban's problem is bleeding."], ["Atorvastatin", "20 mg", "Statins trouble muscles, not colours."]],
  ["He finished a course of clarithromycin yesterday.", "He sees halos around lights, and he's off his food.", "Pulse 42."],
  [["Hold it and send him to hospital today"], ["Book an eye test", "His eyes are fine. His blood level isn't."], ["Give an anti-sickness tablet", "That hides the warning. The danger is his heart rhythm."]],
  "Clarithromycin blocks the pump that clears digoxin, so the level climbs. Nausea, yellow vision and a slow pulse are the warning.");
C("chest", ["Keith", 68, "m"], "My wife says they're better than hers.", "Sore, swollen breasts",
  [["Spironolactone", "25 mg"], ["Bisoprolol", "2.5 mg", "It slows the heart. Breast swelling isn't a usual effect."], ["Apixaban", "5 mg", "Apixaban's problem is bleeding."], ["Paracetamol", "500 mg", "Paracetamol isn't a cause of this."]],
  ["It came on over four months.", "Both sides, tender behind the nipple. No lump elsewhere.", "He takes a water tablet that also blocks hormones."],
  [["Ask the prescriber about eplerenone instead"], ["Tell him to stop all his heart tablets", "His heart failure would come back fast."], ["Say it's only weight", "It's tender breast tissue, and there's a cause you can fix."]],
  "Spironolactone also blocks male hormone receptors. Eplerenone is choosier, so it does this less.");
C("tingle", ["Moira", 72, "f"], "My feet are at a disco. I wasn't invited.", "Tingling feet and tiredness",
  [["Metformin", "1 g"], ["Ramipril", "5 mg", "ACE inhibitors are better known for coughs."], ["Atorvastatin", "20 mg", "Nerve problems are possible but uncommon. The blood test points elsewhere."], ["Paracetamol", "500 mg", "At normal doses paracetamol doesn't do this."]],
  ["It has built up slowly. Her tablets haven't changed for nine years.", "Her tongue is sore and smooth.", "Vitamin B12 is low."],
  [["Ask the GP to treat the low B12"], ["Tell her to stop the tablet today", "Her sugar would climb. The B12 can be replaced."], ["Say it's just diabetes", "Diabetes can do it too, but a low B12 can be fixed."]],
  "Over years, metformin cuts how much vitamin B12 the gut absorbs. Nerves and blood cells run short.");
C("swallow", ["Dorothy", 76, "f"], "Even custard hurts. Custard, love.", "Pain when swallowing",
  [["Alendronic acid", "70 mg"], ["Colecalciferol", "800 units", "Vitamin D doesn't burn the gullet."], ["Levothyroxine", "50 mcg", "It doesn't burn the gullet."], ["Amlodipine", "5 mg", "It's better known for swollen ankles."]],
  ["It started on Monday morning.", "She takes one of her tablets once a week.", "This week she took it in bed with a sip of tea."],
  [["Stop it and have her seen promptly"], ["Take the next one with milk", "Milk stops it being absorbed, and her gullet may be ulcerated."], ["Crush the next one", "Crushed, it burns the mouth and throat as well."]],
  "It burns if it sits in the gullet. A full glass of plain water, then upright for 30 minutes.");
C("thirst", ["Clive", 70, "m"], "I've drunk the tap. Not from the tap. The tap.", "Very thirsty, always in the loo",
  [["Prednisolone", "40 mg"], ["Omeprazole", "20 mg", "Omeprazole isn't a usual cause of thirst."], ["Paracetamol", "500 mg", "At normal doses paracetamol doesn't do this."], ["Amlodipine", "5 mg", "It's better known for swollen ankles."]],
  ["It began a week after a new course of tablets.", "He's sleeping badly and eating everything.", "His blood glucose is 21."],
  [["Get his glucose treated today, and keep the course going until they advise"], ["Tell him to stop the tablets now", "His illness could flare, and stopping a steroid suddenly can be dangerous. That's for the prescriber to decide."], ["Suggest orange juice for the thirst", "That's sugar on top of sugar."]],
  "Steroids make the liver release sugar and make insulin work less well.");
C("sunburn", ["Callum", 19, "m"], "I was outside for one sausage roll.", "Terrible sunburn",
  [["Doxycycline", "100 mg"], ["Cetirizine", "10 mg", "It isn't a likely cause of sunburn."], ["Salbutamol", "100 mcg", "The inhaler works in the airways."], ["Paracetamol", "500 mg", "At normal doses it isn't a likely cause of sunburn."]],
  ["It was a cloudy day in April.", "Only his face, neck and hands. Everything his T-shirt covered is fine.", "He started an antibiotic for his skin last week."],
  [["Cover up, and ask the prescriber about another option"], ["Suggest a sunbed to build a tan", "Absolutely not."], ["Take it at night instead", "It stays in the skin all day, so night doses don't protect him."]],
  "Doxycycline makes skin react to ultraviolet light, so ordinary daylight burns.");
C("neck", ["Ellie", 20, "f"], "Mm. Mmm! MMM!", "Jaw locked, neck twisted",
  [["Metoclopramide", "10 mg"], ["Paracetamol", "500 mg", "Paracetamol doesn't act on the movement system."], ["Loratadine", "10 mg", "It isn't a likely cause of this."], ["Folic acid", "5 mg", "Folic acid isn't known for this."]],
  ["It came on suddenly this morning.", "Her eyes keep rolling upwards. She is awake and scared.", "Yesterday she started tablets for sickness."],
  [["Stop it and send her to A&E now"], ["Give her a neck massage", "It's her brain's dopamine, not her muscles."], ["Give the next dose early", "That adds more of the cause."]],
  "It blocks dopamine in the brain as well as the gut. Young women are most at risk. An injection usually fixes it within minutes.");
C("zaps", ["Naomi", 37, "f"], "It's like someone's flicking my brain with a wet towel.", "Dizzy, with electric zaps",
  [["Venlafaxine", "150 mg"], ["Loratadine", "10 mg", "It isn't known for this."], ["Omeprazole", "20 mg", "It isn't known for electric zaps."], ["Folic acid", "5 mg", "It isn't known for this."]],
  ["It started on Sunday, after a long weekend away.", "She feels sick, sweaty and tearful.", "One of the boxes is empty. It ran out on Friday."],
  [["Get her a supply today, and never stop it suddenly"], ["Tell her she has got through the worst", "It can last for weeks, and her depression could return."], ["Tell her to double up when she restarts", "Too much, too fast."]],
  "This time the trouble is the missing medicine. Venlafaxine leaves the body quickly, so stopping suddenly brings on withdrawal.");
C("rash", ["Grace", 52, "f"], "It started as a rash. Now it's peeling off on the towel.", "A blistering rash",
  [["Allopurinol", "300 mg"], ["Paracetamol", "500 mg", "It can, but that's very rare, and she has taken it for years."], ["Colecalciferol", "800 units", "Vitamin D isn't a likely cause of this."], ["Amlodipine", "5 mg", "Serious rashes are very rare, and she has taken it for years."]],
  ["She started one new medicine three weeks ago.", "Fever, sore eyes and blisters on her lips.", "The new one was to prevent gout."],
  [["Stop it and call 999"], ["Sell her hydrocortisone cream", "Her skin is dying. Cream won't touch it."], ["Finish the pack and see", "Every extra dose makes it more deadly."]],
  "Allopurinol can trigger Stevens-Johnson syndrome, mostly in the first weeks. She must never take it again.");
C("dizzy", ["Len", 74, "m"], "I stood up for the anthem and woke up under the buffet.", "Faints when he stands",
  [["Tamsulosin", "400 mcg"], ["Atorvastatin", "20 mg", "Statins trouble muscles. They don't drop blood pressure."], ["Metformin", "500 mg", "On its own it rarely causes a low sugar, and it doesn't drop blood pressure."], ["Paracetamol", "500 mg", "At normal doses paracetamol doesn't do this."]],
  ["It's worst when he gets out of bed.", "Blood pressure 138/80 lying down, 102/60 standing.", "It began within days of a new medicine for his prostate."],
  [["Get up slowly, and ask the prescriber to review it"], ["Tell him to drink less", "Drying out would drop his pressure further."], ["Take two, so it settles faster", "He'd be under the buffet for longer."]],
  "It relaxes muscle in the prostate, but also in blood vessels, so pressure falls when he stands.");
C("stools", ["Maggie", 69, "f"], "Without being graphic, love: tar.", "Black, sticky stools",
  [["Naproxen", "500 mg"], ["Ferrous fumarate", "210 mg", "Good suspect: iron does darken stools. But iron doesn't make them sticky and foul, or drop her blood pressure."], ["Amlodipine", "5 mg", "It's better known for swollen ankles."], ["Levothyroxine", "50 mcg", "It doesn't make the stomach bleed."]],
  ["It began yesterday. Her knees have been bad, so she takes more tablets.", "Sticky like tar, with a foul smell.", "She is pale. Pulse 118, blood pressure 92/58."],
  [["Call 999. Take no more of it"], ["Stop the iron and wait", "The iron is innocent, and she is losing blood."], ["Sell her an antacid", "She is bleeding now."]],
  "NSAIDs strip the stomach's protective lining. An ulcer can bleed with no pain at all.");
C("lungs", ["Beryl", 73, "f"], "I used to race the bus. Now the bus waits.", "Slowly getting breathless",
  [["Nitrofurantoin", "50 mg"], ["Colecalciferol", "800 units", "Vitamin D isn't a likely cause of this."], ["Paracetamol", "500 mg", "At normal doses paracetamol doesn't scar lungs."], ["Levothyroxine", "50 mcg", "At the right dose it only replaces a natural hormone."]],
  ["It has crept up over eight months. A dry cough too.", "She takes one tablet every night to prevent water infections.", "The scan shows scarring in both lungs."],
  [["Stop it and get her seen urgently"], ["Give her a salbutamol inhaler", "Her airways aren't tight. Her lungs are scarring."], ["Swap to a higher dose for a week", "More of it means more scarring."]],
  "Taken for months, nitrofurantoin can inflame and scar the lungs. A new cough or breathlessness means stop and check.");
C("sodium", ["Harold", 80, "m"], "Nurse? Lovely. Is this the ferry?", "Newly confused",
  [["Sertraline", "50 mg"], ["Paracetamol", "500 mg", "At normal doses paracetamol doesn't do this."], ["Folic acid", "5 mg", "Folic acid isn't known for confusion."], ["Atorvastatin", "20 mg", "Statins trouble muscles. This blood result points elsewhere."]],
  ["It came on two weeks after he started a new tablet.", "Headache, nausea and unsteady. No fever.", "Sodium is 118. It should be above 133."],
  [["Send him to hospital now"], ["Tell him to drink plenty of water", "More water dilutes his sodium further."], ["Say it's his age", "He was doing the crossword a fortnight ago."]],
  "SSRIs can make the body hold on to water, which dilutes sodium. Older people are most at risk.");
C("bladder", ["Vera", 82, "f"], "There's a cat on the ceiling. He's fine, he pays rent.", "Muddled, and can't pass urine",
  [["Oxybutynin", "5 mg"], ["Paracetamol", "500 mg", "At normal doses paracetamol doesn't do this."], ["Colecalciferol", "800 units", "A normal dose of vitamin D doesn't do this."], ["Levothyroxine", "50 mcg", "She has taken the same dose for years, and it doesn't stop the bladder."]],
  ["Dry mouth, big pupils and seeing things.", "The scan shows a very full bladder.", "It came on two weeks after a new medicine for a weak bladder."],
  [["Stop it, and have her seen today"], ["Suggest cranberry juice", "Filling a bladder that can't empty won't help."], ["Start a dementia tablet", "That treats a side effect as a new disease."]],
  "It blocks acetylcholine, which the bladder needs to squeeze and the brain needs to think.");
C("ketones", ["Tariq", 49, "m"], "I smell of pear drops. I haven't had a pear drop.", "Vomiting and breathing fast",
  [["Dapagliflozin", "10 mg"], ["Metformin", "500 mg", "Good suspect: it can cause lactic acidosis. But these are ketones."], ["Atorvastatin", "20 mg", "Statins trouble muscles."], ["Ramipril", "5 mg", "ACE inhibitors are better known for coughs."]],
  ["He has had a tummy bug and hasn't eaten for two days.", "Deep, fast breathing and fruity breath.", "Glucose is only 11, but ketones are 5.4."],
  [["Stop it and send him to A&E now"], ["His glucose is nearly normal, so send him home", "That's the trap. This ketoacidosis hides behind a normal-looking glucose."], ["Sell him rehydration sachets", "He is becoming dangerously acidic."]],
  "SGLT2 inhibitors can cause ketoacidosis with a near-normal glucose. Pause them when someone is ill and not eating.");
C("furnace", ["Rosa", 67, "f"], "It's January. I'm in a vest. I'm fanning the dog.", "Hot, shaky and losing weight",
  [["Amiodarone", "200 mg"], ["Apixaban", "5 mg", "Apixaban's problem is bleeding."], ["Bisoprolol", "2.5 mg", "It would calm a tremor, not cause one."], ["Atorvastatin", "20 mg", "Statins trouble muscles, not body temperature."]],
  ["It has built up over two months.", "Her pulse is fast again, after a year of calm.", "TSH is almost zero. One of her tablets is full of iodine."],
  [["Get the heart team to see her urgently"], ["Tell her to stop it and wait", "It stays in the body for months, and her heart rhythm still needs a plan."], ["Turn the heating down", "Her thyroid is the one overheating."]],
  "Amiodarone is about one third iodine. It can push the thyroid too fast or too slow, so check it every six months.");
C("hypo", ["Desmond", 71, "m"], "I'm not angry. YOU'RE angry. Why is the wall moving?", "Sweaty, shaky and cross",
  [["Gliclazide", "80 mg"], ["Metformin", "500 mg", "On its own it rarely drops sugar this low."], ["Atorvastatin", "20 mg", "Statins trouble muscles."], ["Ramipril", "5 mg", "It can add a little to a low sugar, but it isn't the main one here."]],
  ["It came on fast, just before a late lunch.", "He took his tablets at breakfast, but skipped breakfast.", "His glucose is 2.6."],
  [["Give fast sugar now, then recheck in 15 minutes"], ["Let him lie down until it passes", "It will get worse. He could have a fit."], ["Give a slice of toast", "Too slow. Fast sugar first, then toast."]],
  "Gliclazide makes the pancreas release insulin whether or not he has eaten.");
window.CASES = out;
if (typeof module !== "undefined") module.exports = out;
})();
