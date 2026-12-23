# MedSwot: the pharmacy game

A warm, funny game for pharmacy students, foundation trainees, and newly qualified and mid-level pharmacists.

Pick a medicine, dive inside the patient, land it on its target and hold its level in the safe window while side effects and bad pairings turn up. Then find out what happened to them.

**Play:** open `index.html` in any browser. There is no build step and nothing to install.

## Modes
- **Inside Job:** the main game. Three patients a shift. Choose the medicine, drag it to its target, then keep the level in the green while other medicines try to join in. Warn about the real side effects and book the right checks. Play all medicines, mental health only or physical health only.
- **Mystery Medicine:** three patients a day, the same for everyone. Each has a new problem, and one medicine in the bag is causing it. Tap the culprit, then choose what to do. Extra clues and wrong taps cost stars. Unlimited practice too.
- **Formulary:** every medicine you meet goes on your shelf, with four skills to master for each.
- **Daily Shift:** ten prescriptions to check. Tap the two things that clash, or hand it out if it's safe. Ten patients, the same for everyone. One scored go, a spoiler-free grid to share, and a streak. You can quit and carry on. Afterwards you can stay on for overtime: against the clock until three mistakes, with a tea break and a choice of power-up every fifth patient. Challenge links work with `?beat=1234`.
- **Practice:** no timer. By topic, your weak spot, expert only, or your own mistakes. Calculations are typed, with new numbers each time.
- **Scores:** the optional leaderboard, plus accuracy by topic, career level and an album of the patients you've looked after.

## Content
49 medicines in `meds.js` (17 mental health, 32 physical health). Their side effects, interactions and half-lives were compared with the UK SmPCs on medicines.org.uk in December 2026. Case choices, checks and tips follow UK practice but were not all individually sourced. The dose stage is a speeded-up model for learning, not a dosing tool.

166 UK cases: 74 prescriptions in `scripts.js` (46 with a danger, 28 safe) and 92 counter questions in `cards.js`.

Many were checked against SmPCs, the MHRA, NICE, SPS and FSRH guidance in December 2026, but no registered professional has formally signed them off.

> This game is for education and fun only. It is not clinical advice. Always check the current BNF, the SmPC and local guidance.

## Add cases
- **Medicine:** add an `M(...)` entry in `meds.js`, with its half-life in `HL`. Inside Job and the Formulary read from it.
- **Mystery case:** add a `C(...)` entry in `cases.js`. The culprit goes first in the bag, the right action first in the fixes.
- **Prescription:** add an `S(...)` (danger) or `safe(...)` line in `scripts.js`. The format is explained at the top of the file. The first fix is the right one; the game shuffles them.
- **Question:** add a card in `cards.js` with `ok` (right), `no` and `no2` (wrong) and a `pearl`.

## Host it (to share the link)
Make the repository public, then go to Settings → Pages → Deploy from branch `main` / root. The share text then includes your real game URL.

## Leaderboard (optional)
The game works fully without this. To switch on a global leaderboard with an optional email sign-in (one-tap magic link, no passwords):
1. Create a free project at supabase.com.
2. In the SQL editor, run:
```sql
create table scores (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users,
  name text not null check (char_length(name) between 2 and 20),
  mode text not null check (mode in ('rush','daily')),
  day int, score int not null check (score between 0 and 200000),
  right_count int, created_at timestamptz default now()
);
alter table scores enable row level security;
create policy "anyone can read" on scores for select using (true);
create policy "signed-in users add their own" on scores for insert with check (auth.uid() = user_id);
```
3. Under Authentication → URL configuration, add your game's URL.
4. Put the project URL and the public anon key in `config.js`.

Note: scores are submitted from the browser, so a determined cheat could fake one. Moderate names and scores in the Supabase table view if needed.

## Website (medswot.bimuti.com)
- `.github/workflows/pages.yml` builds and publishes the site on every push to `main`, once this repository is public. `build.sh` lists exactly which files go out; `site-extras/` holds the icons, link preview, 404 page and `CNAME`.
- DNS lives in Cloudflare (bimuti.com): `CNAME medswot -> drasta26.github.io`.
- `ask.js` is Ask and Support. Ask matches ready-made answers from `meds.js`, `clash.js` and its own `TOPICS` on the visitor's device: no AI model, no key, nothing sent. After changing it, run `node ask.test.js`.
- The font is Figtree, self-hosted (SIL Open Font License, see `figtree-LICENSE.txt`).
