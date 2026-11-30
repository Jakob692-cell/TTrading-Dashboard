# Simulator / tycoon / brainrot game design (loops, onboarding, UI, retention)

Design knowledge for the Roblox-style genres (simulator, tycoon, steal/brainrot, obby with meta),
translated to Fortnite. Paraphrased from openly licensed sources reviewed 2026-11-28:
**[TH]** TabooHarmony/roblox-brain (MIT; field data from ~59 simulator teardowns),
**[DB]** mimmo-the-root/UEFN-dream-bot-team (MIT), **[BM]** brockmartin/roblox-game-skill (no licence -
only rough numbers paraphrased), **[AE]** AshExplained/roblox-skills (MIT). Longer notes with source tags:
`library/roblox_findings.md`. Numbers are field observations, not laws - measure your own map with the
Epic data API (`testing-and-publishing.md`). Economy maths: the `roblox-simulator-economy` skill.
Look and UI art rules: `roblox-look.md`.

## 1. Loop design
- **A-B-C test**: A = the main loop, nameable from title/thumbnail alone; B makes A easier (upgrades,
  pets, tools); C is a long-term goal that needs A (rebirth, index, zones). Missing one = weak map. [TH]
- One upgrade path per action; the run currency always has a final sink. [TH]
- **Cheap early buys are the onboarding**: removing two cheap early items doubled "no purchase in the
  first 10 min" (15 % -> 33 %) and first-minute leavers (7.4 % -> 14.3 %). Re-check the gaps between
  purchases after every economy change. [TH]
- First stage ~10 min, object types revealed one at a time; never introduce and test a mechanic in the
  same beat. [TH]
- Unlock cadence (rough): zone 2 at 5-8 min, zone 3 at 15-25, zone 4 at 45-90; nobody stuck > 10-15 min;
  any tier that takes a free player > 30 min gets retuned. [BM]
- Bosses ~1 min solo with the best tool; party targets scale with the players present, rescale on
  join/leave. [TH]
- Round games had 41-56 s of fixed waiting per round in the references - fill it with something to do;
  measure join->play and round-end->next-play separately. [TH]
- Observed live-ops rhythm: shop restock 3-5 min, server boosts 15 min, events ~hourly, free wheel
  every 1-3 h; friend boost +5-10 % per friend capped at +25-50 %; storage caps in ~58 % of games, with a
  free way to expand. [TH]

## 2. Onboarding
- No forced tutorial: spawn next to the first action, first objective in view, at most a 5-word line; removing a
  tutorial raised D1 in Speed Run Simulator (`roblox-method.md` P5). Where guidance is needed it stays short and
  contextual: under 1 min in total, each earn step <= 3 s and ~5 words, ends where the loop closes, UI hidden until
  needed; a 3-min forced tutorial lost most players within 5 min; 16 -> 12 steps raised completion 33 % -> 58 %. [TH]
- Auto-equip (never an equip step); first objective next to spawn (failure 22 % -> 12 %); no locked or
  unaffordable steps; shops a newcomer shouldn't use are locked; a player who leaves mid-step resumes
  at that step. [TH]
- Idle waiting kills sessions, not a slow first action (first action < 10 s did not help). Gift /
  favourite / daily prompts only after the first payout: gift ~45-60 s, daily panel ~20 s after the
  tutorial, friend invite ~8 min. [TH]
- Show the impressive end state from minute one; guarantee an early rare. Invisible progression was the
  most common playtest failure. [TH]
- Restraint: heavy effects keep first sessions long but burn players out - save spectacle for upgraded
  states (matches the owner's "crisp over flashy"). [TH]
- Spawn -> first interaction <= ~10 s; the two things a newcomer must learn side by side; plots close
  together = social proof. Interactables at eye height (reach measured from the eye). [TH]

## 3. UI conventions (layout - art comes from the owner)
- Can't afford -> red price + error sound, never a purchase prompt. Paid prompts only from a deliberate
  price button; prompts opened as a side effect were closed in a median 1.7 s with zero sales. [TH]
- Payout feedback: coin burst count grows with log(amount) (~5-20 coins), counter rolls up to the real
  value, a summed "+X" fades out, coins fly to the HUD icon which pulses; money pickups by walking over
  them, not by a prompt. [TH]
- One notification per value/countdown, few at once, thick outlines, action buttons off walking paths,
  "Buy 100 / Max" on mobile. [TH]
- Shop panel: centred, thick contrasting outline, title banner, red X top-right over the border; each
  section its own header colour repeated on its buttons; cards = big glossy icon + bold label + price pill
  (green buy / grey owned / gold-purple premium); currency icon always before the number, one icon and
  colour per currency; "best value" as a corner badge; timer pill above a bar whose empty part is a muted
  fill colour; on a 7-day strip today's card is the biggest. [DB]
- Touch targets 44-64 px, phone text >= 14 px (body 24 px), contrast >= 4.5:1, keep UI out of OS gesture
  zones and the touch move/jump area, important UI ~5 % inside the edge. [DB, AE]

## 4. Retention
- Streaks: don't reset on one missed day (freeze); rewards 1x, 1.2x, 1.5x, 2x, 3x; show the day-7 reward
  on day 1; plan a new unlock at the day-3 "2-3 hour wall". [TH, AE]
- Playtime gifts at 1, 5, 10, 15, 30, 60 min, front-loaded, reset per session; never "MUST STAY IN GAME"
  wording - check Fortnite's AFK-XP rules (`testing-and-publishing.md`). [TH]
- Visible pity counter that never resets silently; exact return timers ("Back in 4h 32m"); welcome-back
  screen for offline earnings. [TH]
- **Players must meet**: 93 % of new players played alone where reserved friend slots left one open slot;
  packing servers raised the average from 1.1 to 2.8 players. 1-5 players read as empty - plan solo
  content or packing. Relevant for hub/lobby designs. [TH]
- Update every 2-4 weeks, each < 3 weeks of work, with a named target metric; retire items to reward
  early players. [TH]

## 5. Monetization that fits Fortnite
- People pay to go faster or to show off: sell time, luck, looks, access - never the win; paid effects
  stay out of competitive rounds. In a steal-style map don't sell the steal. [TH]
- **Dark-pattern check before publishing** (from ~60 games): fake or restarting countdowns, invented
  "x15 value" claims; shown odds that differ from the roll or don't sum to 100 %; purchase prompts at a
  failure/shortfall; labels that differ from what is granted; unverifiable rewards for like/favourite;
  "leaving resets progress" wording; earned currency styled as real money; paid harm to other players. [TH]
- Check against Epic's rules before using: paid streak recovery, paid skips, paid server-wide boosts;
  paid random items need the disclosure flags (`testing-and-publishing.md`). Don't copy cheap gacha rolls
  or Robux price ladders.

## 6. Benchmarks (rough - sources disagree)
- Average playtime < 8 min usually means something is broken; ~10+ min is rewarded by Discover.
- Simulator D7 ~2 % is about the 85th-90th percentile; the 90th-percentile tycoon reaches ~15 %.
- Show denominators for small samples ("D1 4/37").
- Thumbnail must show what the player sees in the first minute. [TH]
