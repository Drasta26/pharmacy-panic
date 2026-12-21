# 💊 Script Happens: the pharmacy game

A warm, funny swipe game set in a cosy illustrated pharmacy (with parallax shelves and Pip the pill mascot) for pharmacy students, foundation (pre-reg) trainees, and newly qualified and mid-level pharmacists.

Each card is a patient or a prescription. Swipe left or right (or tap, or use ← →) to make the call. Get it right to save the patient and build combos. Get it wrong and you get roasted, earn a ⚖️ strike, and learn a 💡 pearl.

**Play:** open `index.html` in any browser. There is no build step and nothing to install.

## Modes
- **📅 Daily Shift:** 10 patients, the same for everyone each day. You get a Wordle-style 🟩🟥 grid to share, plus a day streak.
- **🔥 Rush Hour:** endless, 3 strikes, and the timer speeds up. It has combos, a ☕ coffee-break extra life, promotions from "Dispensary Liability" to "Superintendent Overlord", and challenge links (`?beat=1234`).
- **📚 Practice:** no timer. Pick a topic, your weakest topic, or "Revise my mistakes".
- **📊 Stats:** accuracy by topic, cards discovered, weakest topic.

## Content
There are 118 cards on UK practice:
- interactions
- red flags
- OTC and responding to symptoms
- law and ethics (CDs, the Responsible Pharmacist, PGDs, emergency supply)
- counselling
- clinical and prescriber-level topics (DOAC dosing, QT, deprescribing)
- calculations

Every card has a short teaching pearl. The content was reviewed against the BNF/BNFC, MHRA Drug Safety Updates, NICE/CKS, FSRH and the Misuse of Drugs Regulations as understood in December 2026.

> ⚠️ This game is for education and fun only. It is not clinical advice. Always check the current BNF, the SmPC and local guidance.

## Add cards
Edit `cards.js`. Each card has `ok` (the correct choice) and `no` (the wrong choice), plus a `pearl` and an optional `roast`. Left and right are shuffled at runtime.

## Host it (to share the link)
Make the repository public, then go to Settings → Pages → Deploy from branch `main` / root. The share text then includes your real game URL.
