# Script Happens: the pharmacy game

A warm, funny game for pharmacy students, foundation trainees, and newly qualified and mid-level pharmacists.

A patient puts a prescription on your counter. Tap the two things that clash (or the one plain mistake), then pick the fix. If it's safe, hand it out. Let a bad one through and you find out what happened to them.

**Play:** open `index.html` in any browser. There is no build step and nothing to install.

## Modes
- **Daily Shift:** ten patients, the same for everyone. One scored go, a spoiler-free grid to share, and a streak. You can quit and carry on.
- **Rush Hour:** three strikes against the clock. Every fifth patient there's a tea break and a choice of power-up. Challenge links work with `?beat=1234`.
- **Practice:** no timer. By topic, your weak spot, expert only, or your own mistakes. Calculations are typed, with new numbers each time.
- **My stats:** accuracy by topic, career level and an album of the patients you've looked after.

## Content
166 UK cases: 74 prescriptions in `scripts.js` (46 with a danger, 28 safe) and 92 counter questions in `cards.js`.

Many were checked against SmPCs, the MHRA, NICE, SPS and FSRH guidance in December 2026, but no registered professional has formally signed them off.

> This game is for education and fun only. It is not clinical advice. Always check the current BNF, the SmPC and local guidance.

## Add cases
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
