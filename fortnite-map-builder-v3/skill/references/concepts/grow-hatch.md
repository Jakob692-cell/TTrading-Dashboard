# GROW YOUR MONSTERS - concept to spec level (route R1, no editor, no build)

Skill: fortnite-map-builder v3, route R1 up to pitch and spec. Blueprint: [[systems/grow-farm]] as the base (plot,
real-time growth, weather, mutations), with two parts taken from [[systems/pet-egg-hatch]] (the grown thing keeps
working for the player = earns per second on its cell; reveal tiers + world odds). Skeleton: [[systems/collection-sim]].
Data: Epic API snapshot `scratchpad/epic`, full days 23-29 Nov 2026 [api]. Every number tagged **(default)** is a
start value to tune on a private code. Date: 2026-12-03.

Owner-preference check before the pitch ([[owner-preferences]] §8): grow / garden / hatch sims were never rejected.
His one sim on record, Break and Steal an Egg, ended at FFS 5 for three reasons this concept avoids on purpose: it was a
1:1 Roblox port (here: own creatures, own weather, no seed list or layout from Grow a Garden), it spent its effort on
guardian rigs, per-tick followers and custom UI art (here: none at launch; monsters stand still on their cells), and it
had no clock architecture (here: five clocks from minute one). Not a steal-from-base game: nothing on a plot can be
taken.

---

## 1. Pitch (German, design-gates §12)

**GROW YOUR MONSTERS** - „Züchte Monster auf deinem Beet, aber das Wetter mutiert sie live."
- Vorbilder: GROW THE BRAINROT (55.317 Spieler/Tag, D1 66 % / D7 66 %, 3,80 Sessions/Tag, 216 Min. pro Spieler und Tag), MONSTER COLLECTION (29.690/Tag, D1 63 % / D7 50 %, 2,80 Sessions/Tag). Fällt durch: Sprite Garden (39.614/Tag, D1 14 % / D7 9 %, 1,21 Sessions/Tag, 11 Min.), weil dort gesammelt wird ohne Beet, das verdient, und ohne Uhren, die zurückholen.
- Passt zu Fortnite: 7/10 - Verse-Ökonomie, UI-Art von dir
- Tempo: erste Aktion nach 6 s, Runde = Wachs-Loop 8-45 s (Start), Pause 0 s (Sternschnuppe alle 5 min, Wetter alle 15 min)
- Gefühl: alle <= 10 s eine Belohnung, Cash rollt ab Sekunde 14 jede Sekunde; erste 10 s: Reihe ablaufen, Samen ploppen mit Ton in die Erde; Kauf: die Zelle füllt sich sichtbar, das Monster hüpft ins Beet, sein $/s-Schild springt
- HUD: Fortnite-eigen + 4 eigene Elemente (Wetter-Uhr, Cash + Cash/s, Bestenliste, Menüleiste) + 2 kurzzeitige (Server-Zeile, Boost-Timer)
- Clip: Blitz schlägt im Gewitter in ein wachsendes Legendary ein, „CHARGED x15", sein $/s springt von 525 auf 7,9K
- Wiederkommen: alle 5 min fällt ein Sternsamen in die Mitte und 6 Spieler rennen drum / dein Beet wächst offline weiter, Gewitter alle 2 h, Samstag Aurora-Show; fair: Neulinge 15 Min. nicht abschlagbar beim Tragen, Gewinner setzt eine Runde aus, Stardust für alle, die mitgerannt sind, nichts Bezahltes am Stern
  (Das Verb allein hält niemanden - es halten die Basis, die verdient, andere Spieler in Reichweite und die Uhren.)
- Schwachstelle: „Monsters" zieht als Titelwort nichts (Median D1 13 %) - der Klick muss vom Thumbnail und von Clips kommen, und ein Grow-Sim mit eigenem Thema über 10.000 Spieler/Tag gibt es auf Fortnite noch nicht.

---

## 2. Gate log (gates 1-8 + scope trace)

```
GATE SHEET - GROW YOUR MONSTERS - 2026-12-03
1 Sentence:   EN title-sentence "Grow monsters on your plot - weather mutates them."            PASS
              DE "Züchte Monster auf deinem Beet, aber das Wetter mutiert sie live." (11 words, one "aber", no "und")
2 Fit:        FFS 7/10 (C1 2, C2 1, C3 1, C4 2, C5 1) - lowest: C2 / C3 (one Verse economy package,
              owner-made UI art for 2 menus)                                                       NAMED COST
3 Reality:    genre steal_collect: 64 islands >= 1,000/d, median D1 22 / D7 9, 1.41 sessions/day,
              2 of 24 large islands in the no-return band; inside the cluster >= 2.0 sessions/day = 48 / 35,
              < 1.5 = 14 / 3
              leaders: GROW THE BRAINROT 0017-2877-1308 55,317/d, D1 66 / D7 66, 3.80 sessions, 215.5 min;
                       MONSTER COLLECTION 9597-0931-6909 29,690/d, 63 / 50, 2.80, peak CCU 38,773
              big:     Steal An Egg 6898-9449-5160 140,245/d, 46 / 32, 2.32
              retainer (garden-themed): FRUITS VS BRAINROTS 4554-4413-1515 7,074/d, 46 / 35, 3.27;
                       Farm Simulator 9621-3035-2804 574/d, 57 / 40, 2.11
              loser:   Sprite Garden 4220-9404-7987 39,614/d, D1 14 / D7 9, 1.21 sessions, 11.1 min
                       (+ literal Grow-a-Garden ports D1 1-6; "<verb> for eggs" group of 19: median D1 10 / D7 2)
              what the retainers do: the grown / hatched thing keeps EARNING in a base other players see;
                       3-5 clocks at once; a weekly creator show (peak CCU / daily players 0.99-1.31);
                       content rows every few days
              frames looked at: brainrot_sims/07 (GROW f3), sys_pet-egg-hatch/dWKgZ3UxJos_f1 + 3Pv5FuHogmg_f3
                       (MONSTER COLLECTION), sys_grow-farm/jsv-hczxM_M_f1 + f2 (Farm Simulator),
                       sys_grow-farm/WI1gLPb7zmA_f3 (Go Garden), brainrot_sims/05 + 06 (Steal An Egg)
              title words: grow 115 / 1 at >= 1,000 / median D1 66 (n = 1: GROW THE BRAINROT);
                       "grow your" 6 / 0; monsters 61 / 2 / 13; monster 316 / 4 / 13 (best MONSTER COLLECTION 63);
                       garden 185 / 2 / 24; star 1,817 / 22 / 15; storm 733 / 10 / 32 (zone-wars storm, not ours);
                       egg 542 / 29 / 12; hatch 41 / 0; seed 18 / 0; weather 8 / 0; mutation 10 / 0;
                       sprout 2 / 0; bloom 44 / 0; slime 43 / 0; critters 3 / 0 (avoid: "Smiling Critters" is
                       a Poppy Playtime IP name)                                                    PASS (with named risk)
4 HUD:        native: Island Code Display = Show (top-centre identity, no custom logo), key-hint list,
              interact prompt; HUD Controller hides health, shield, minimap, quickbar, build bar, resources
              (non-combat sim); custom 4 persistent + 1 conditional + 1 transient = 6 of budget 8 groups,
              ~16 of 20 items; centre box empty                                                    PASS
5 Speed:      first action 6 s ; loop 8-45 s grow at start, collect every 20-40 s ; gap 0 (one endless
              session) ; respawn 1 s (void only, no combat) ; beat every ~7 s in minute 1 ;
              longest dead time <= 10 s (first grow, with a walk in parallel)                    PASS
6 Clip:       10-s clip: storm bolt hits a growing Legendary, label flips to CHARGED x15, $/s 525 -> 7.9K,
              neighbour sprints to his plot ; first frame: one huge cyan-arced monster on a dense plot under a
              violet storm sky, rate number, title ; film mode: yes (Camera item hides custom HUD) ;
              code visible: Island Setting                                                         PASS
7 Come-back:  one more round: Starfall Seed every 5 min (contested), weather window every 15 min ;
              tomorrow: plot grows offline (8 h), daily seed gift, storm every 2 h, Saturday Aurora show ;
              update rhythm: 5-12 versions/week in launch month (2 species + 1 mutation + 1 weather skin per
              update) ; target >= 2.0 sessions/player/day, D1 >= 40 %                               PASS (worksheet below)
Scope:        every feature line in §3 carries [owner] / [genre sheet n] / [aber]; offers: one object each (§3c)
8 Look:       slice = one full plot (2 rows) + seed pad + collect pad + a slice of crater rim, next to
              brainrot_sims/07 (GROW f3) and dWKgZ3UxJos_f1 (MONSTER COLLECTION) - TO DO before roll-out,
              differences must be none beyond own creatures / own weather                         OPEN (pre-build)
Weak spot:    no title pull from the noun; no grow sim with an own theme proven at scale; prop budget
              of 144 monsters on Low settings unmeasured (§11)
```

**Gate 1 detail.** Hand verbs: run (walk the row), press (step-on pads, hold-interact), carry (Star Seed), collect
(walk over the pad) - all in [[fortnite-fit]] §1. "Grow" is the title verb in the imperative-phrase form the leaders use
(GROW THE BRAINROT; 13 of the top 112 titles are imperative phrases). The "aber" is a thing you see: at spawn,
neighbours' plots show glowing Soaked / Frosted / Charged monsters with their mutation name over them, the Weather Tower
names the next window, and the first own mutation lands at ~50 s (newcomer drizzle, §5). Never a system as the "aber".

**Gate 2 detail.** Veto check: nothing from §5 of [[fortnite-fit]] (no Experimental feature, save fits 4 maps x 256 KB,
no paid random items, no copied island, no cosmetics on players). 8-of-10 verb: "walk + press / carry".
Systems in the first 5 minutes: spawn, join-in-progress, no combat, respawn (N); seed pads, row triggers, collect pad,
Conditional Button row gates, Capture Item for the Star Seed, VFX / Audio, Day Sequence sky, HUD Message (D);
growth from timestamps, income, stock roll, weather schedule, mutation rolls, tag-to-drop, save (V, one economy package).
C1 2 (walk + interact / carry), C2 1 (one sim package), C3 1 (currency column + two menus opened on purpose),
C4 2 (released features; nothing moved per tick that others watch; growth changes props 4 times per life), C5 1
(GROW THE BRAINROT 55,317/d). Cost in one line: Verse economy + owner-made UI art for the Index and Rebirth menus.

**Gate 3 genre sheet (10 lines, each from a frame I looked at)**

| # | Line | Frames |
|---|---|---|
| 1 | Arena: compact, walled, bright; every base in view; next interactable inside ~15 m | brainrot_sims/07 (GROW pedestal row), 3Pv5FuHogmg_f3 (MC walled corridor) |
| 2 | Floor / wall: saturated smooth plastic - lime grass + cyan / white walls (MC), violet / pink (GROW), warm cartoon farm (Farm Sim) | dWKgZ3UxJos_f1, brainrot_sims/07, jsv-hczxM_M_f2 |
| 3 | Base = a row of the collection, each object with a 2-3 line label (Lv / HP / ATK in GROW; odds "1/22.1Sx" in MC) | brainrot_sims/07, dWKgZ3UxJos_f1 |
| 4 | Dense plot = the money shot: one big rare plant towers over many small ones | WI1gLPb7zmA_f3 (Go Garden) |
| 5 | HUD: currencies bottom-left (MC 3 rows, Farm Sim storage + gems + cash), leaderboard top-right, labelled bottom bar with RB / R1 glyphs (MC 7 buttons late, 3 early), event pill top-left | dWKgZ3UxJos_f1, 3Pv5FuHogmg_f3, jsv-hczxM_M_f2 |
| 6 | Clocks on screen at once: GROW raid 12:50 + fever 2:19 + event 30:42:34; MC giant world countdown "00d 02h 54m 43s"; Farm Sim "Gold Rush BEGINS IN 0:12"; Steal An Egg night "in 3m 4s" + event "ENDS IN 47m" | brainrot_sims/07, 3Pv5FuHogmg_f3, jsv-hczxM_M_f1, brainrot_sims/05 |
| 7 | Server feed one line, left-middle: "Legendary Silkworm spawned in town" | jsv-hczxM_M_f1 |
| 8 | Carry state: HUD drops, one red "RUN!!" banner top-centre, a "Drop" button bottom-centre, a path line on the floor | brainrot_sims/06 |
| 9 | First thing seen: own base / a priced gate ("Stage2 600") and a countdown | 3Pv5FuHogmg_f3, brainrot_sims/07 |
| 10 | Menus: centred modal with a red X (Farm Sim "Ground - Tier 1/2/3"); hold-interact radial 0.8 s on the steal | jsv-hczxM_M_f1, brainrot_sims/05 |

Server size of the genre: 4-8 ([[roblox-method]] P9; collection-sim default 6). Pass rule met: an island with the same
8-of-10 verb has >= 1,000 players a day and D1 >= 25 % (GROW THE BRAINROT 55,317 / 66 %). The bare grow loop sits in the
no-return band (Sprite Garden 14 %, literal ports 1-6 %), so the concept names the retaining sub-format it copies: the
persistent social collection sim (base that earns + others in reach + 3-horizon clocks + weekly show).

**Gate 4 forms** (7 lines each: fact / who + when / native already? / native means / slot / leaves when / who asked)

| Element | Fact | Who, when | Native already? | Native means | Slot | Leaves when | Asked by |
|---|---|---|---|---|---|---|---|
| A Weather / clock pill | the soonest clock: current weather + time left, else "STARFALL IN 2:10" | everyone, always; changes every second | none - checked: no native weather or event timer | Timer device shows one countdown, but not a choice of the soonest of 4 clocks -> Verse UI | top-left, below nothing | never (one HUD timer is the genre minimum) | genre sheet 6; retention-hooks rule 2 (at most one HUD timer) |
| B Cash + cash/s | the one number and its rate | everyone, every second | none (no resource counter for custom cash) | Stat Creator bar could show cash but not the rate -> Verse UI | bottom-left, hero number 5-6 % H | never | genre sheet 5; roblox-method P7 |
| C Leaderboard (3 rows: cash/s, rebirths, stars caught) | who is ahead | everyone, changes every few s | native scoreboard (Tab) shows the same columns on demand | Stat Creator columns in the native scoreboard = the always-on copy is custom | top-right, 3 rows, 7 % H | never; hidden in carry state | genre sheet 5; roblox-method check 6 |
| D Bottom bar (Index, Seeds, Rebirth %, Camera) | menus without a cursor | everyone; grows 2 -> 4 buttons with progress | none | hotbar slots cannot carry labels / fill bars -> Verse UI with bumper glyphs | bottom-centre, <= 4 slots | hidden in carry state | genre sheet 5 + 10; hud-budget rule 11 |
| E Server feed line (transient) | a rare event happened ("MIA GOT THE STAR SEED", "LEO grew a PRISM Stormhorn") | everyone, <= 1 per 30 s | none | HUD Message device to all, 2-3 s | top-centre below the code display | after 3 s | genre sheet 7; retention-hooks #8 |
| F Boost timer (conditional) | a free boost from a code / show is running, mm:ss | the boosted player, only while it runs | none | Verse UI (HUD Message cannot hold a live timer) | bottom-right | when the boost ends | genre sheet 5 (boost grid); only exists while a boost runs |

Rebirth progress lives only in the bar button's fill (each fact once). Prices, grow timers, odds, pity, restock time,
mutation names and $/s are world text over the object, never HUD. No Tracker line (the top-left slot is the clock pill;
the floor text teaches). Carry state drops to 3 groups: pill, cash, "RUN HOME!" transient (+ native prompt).

**Gate 5 detail** - defaults switched off: respawn 5 -> 1 s, HUD message 5 -> 2 s (server feed 3 s), Auto Start
15 s (never Off), Join in Progress = Spawn, no rounds, no round score screen, damage off outside the Starfall tag rule.

**Gate 7 - Roblox worksheet** ([[roblox-method]] §2, §3, §5, §6)

| # | Question | Answer (Fortnite verb / device) |
|---|---|---|
| 1 | Toy | walk a soil row and pods pop into the ground behind your feet, "plip" per cell; 8 s later each bursts into a monster (run + Trigger per row, VFX + Audio pre-placed) |
| 2 | Loop | plant -> grow (8-45 s early) -> the monster earns $/s on its cell -> walk over the collect pad -> buy a better seed -> replace the weakest; one lap 8-40 s at the start |
| 3 | Number | cash with cash/s, bottom-left; moves every 1 s from second 14 (Verse UI) |
| 4 | Visible status | a neighbour's plot of glowing mutated monsters with mutation words and $/s over each; plot sign "MIA - $12.4K/s" (Player Reference); Star monsters on the Star Bed seen from the crater; leaderboard top-right |
| 5 | Friction + shield | Starfall race: hold 0.8 s, carry (Capture Item), a 0.5 s tag drops it. Shield: nothing on a plot can be taken, 15-min newcomer carry shield, winner sits out one spawn, Stardust for everyone who tried |
| 6 | Session-end hook | a Legendary "Ready in 24:10", rebirth bar 35 %, Stardust 3/5, next storm on the tower |
| 7 | Come-back clocks | <= 1 h: Starfall 5 min, weather 15 min; 2 h: storm; day: offline growth (8 h) + daily Epic seed; Legendary pity 2 h |
| 8 | Weekly show | Saturday 20:30 UTC Aurora show with the owner as admin; content rows each update (2 species + 1 mutation + 1 weather skin) |

First-60-s beat sheet: 0-3 s loading card names the clocks -> 3-5 s spawn on the own plot, end state in view (neighbours
at $12K/s, you at $0) -> 5-10 s seed pad + "WALK TO PLANT", HUD = pill, cash, bar -> 10-20 s first plant with the free
seeds, walk to the stall -> 20-30 s "8s" counts down over the pods -> 30-40 s reveal + "$1/s" -> 40-60 s "Collect $26",
the next seed is affordable, the loop is closed -> 60-180 s first contact: the drizzle's SOAKED monster, a neighbour's
Star grab in the feed, the restock timer on the stall.

Ten checks: 1 title says the verb in 3 words - pass; 2 native verbs, playable with the custom HUD hidden (prices and
$/s are world text) - pass; 3 testers repeat the row walk for 60 s unprompted - **open until the grey-box test**; 4 first
interaction 6 s, first earned reward ~35 s, first upgrade ~37 s - pass; 5 one primary number moving every 1 s - pass;
6 status readable at 20 m - pass; 7 another player changes my outcome within 5 min (Starfall), 6 per server - pass;
8 the only loss is an uncollected Star Seed - pass; 9 leaving at minute 20: unfinished goal + clocks <= 1 h and >= 1 day
- pass; 10 weekly drop is data rows, group A only - pass. **9 of 10 now, check 3 decides at build step 1.**
Players per server: 6. Newcomer shield: 15 min carry protection + double first Stardust + guaranteed Rare stock on the
first stall visit. Monetization (group A only, after the gate): permanent Cash x2 and time-boxed own-plot Grow x2 with
the duration stated; nothing paid near the weather, the mutations, the Starfall or a random roll.

---

## 3. System list (from the blueprints)

### 3a. At launch

| # | System | Blueprint row | What it is here | Source |
|---|---|---|---|---|
| 1 | Profile + save | grow-farm §2 | cells store `SeedId`, `PlantedUnix`, `MutBits`, `SizeBucket`; growth computed from timestamps, never ticked; save on change; version field | [genre sheet 3] |
| 2 | One currency (cash) | grow-farm #2 | cash only; no gems at launch | [genre sheet 5] |
| 3 | Plot = base | grow-farm #6 + pet-egg-hatch #8 | 2 rows x 4 cells at start, up to 6 rows (24 cells); a grown monster stays on its cell and earns $/s into the plot's collect pad | [genre sheet 3] |
| 4 | Plant + grow ("walk the row") | grow-farm #5 | step on a seed pad at the row start (selects that seed), walk the row: one Trigger per row plants into empty cells; when the row is full a better seed replaces the weakest **unmutated** monster (refund 25 %) | [genre sheet 3] |
| 5 | Collect pad | collection-sim | walk over the pad at the plot gate: "Collect $1.2K" roll-up | [genre sheet 3] |
| 6 | Seed stall + restock | grow-farm #3 | per-player stock, restock every 15 min on the UTC grid; Common / Uncommon always; Rare+ rolled; odds + pity on the stall board | [genre sheet 6] |
| 7 | Monster catalogue + rarity | grow-farm #4, pet-egg-hatch #5 | 7 tiers, 24 species at launch (own names, §7) | [genre sheet 3] |
| 8 | Weather + night | grow-farm #8 | Rain and Frost windows every 15 min (5 min long), Thunderstorm every 2 h, 20-min day / night cycle | [aber] |
| 9 | Mutations | grow-farm #9 | 10 at launch: 3 natural (Shiny, Prism, Giant), 5 weather (Soaked, Frosted, Glacial, Moonlit, Charged), Starborn, Aurora (show only) | [aber] |
| 10 | Starfall Seed (contested timed spawn) | retention-hooks §3 | every 5 min a star crashes in the crater: hold 0.8 s, carry home, a tag drops it | [owner: secret egg - "not about the egg, I don't want someone else to get it"] |
| 11 | Star Bed | pet-egg-hatch #10 (incubator) | one special cell per plot; a delivered Star Seed grows in 2:00 with a server reveal | [owner: secret egg] |
| 12 | Row unlocks | grow-farm #11 | Conditional Button on the fence per locked row, price on a sign | [genre sheet 9] |
| 13 | Rebirth | grow-farm #12 | visible from minute 1 (bar fill), first at ~40 min | [genre sheet 3] (GROW leaderboard counts rebirths) |
| 14 | Offline growth + welcome back | grow-farm #14 | growth continues from timestamps; grown monsters earn 50 % offline into the pad, cap 8 h; one welcome line | [owner: "top sim games that keep players"] |
| 15 | Codes keypad, daily seed gift, leaderboard, weekly show | collection-sim #13-18 | keypad on the spawn path (48 h codes); one free Epic seed per UTC day at the stall; top-right board; Saturday Aurora show | [genre sheet 6] |
| 16 | Server feed | grow-farm §3 | one line for Legendary+ grows, Prism / Charged mutations, Star grabs / hatches | [genre sheet 7] |
| 17 | Film mode | gate 6 | "Camera" bar button hides the custom HUD for clips | [owner: films his own trailers and clips] |

### 3b. Week 1-4

| Week | Adds (content rows on existing systems, no new system) | Gate that unlocks it |
|---|---|---|
| 1 | Index (species x mutations book, milestone rewards at 25 / 50 / 75 / 100 %); 2 species + 1 mutation; first Aurora show | blueprint grow-farm #13 is week 1 |
| 2 | Rows 7-8 (to 32 cells) if the Low-settings prop measure passes; a third weather ("Pollen Gale", Dusted x4) | prop budget test §10 step 6 |
| 3 | Picking-from-neighbours **only if** D1 holds and testers ask for more friction: overripe-only, 3 per 10 min (blueprint §5) - default stays off | D1 >= 40 % on days 1-3 |
| 4 | Monetization group A (§7 last table) after the launch gate; 2 species + 1 weather skin per update continues | launch gate passed |

### 3c. Offers, not part of the recommendation (one object each)

- A V-Bucks shop (one item to start: Cash x2 forever).
- One lead monster that follows the player (engine risk: BSE froze clients with per-tick followers - test first).
- A raid boss every 12-15 min like GROW (would be a second verb; [[systems/battle-collect]]).
- Trading between players.

---

## 4. Hook stack and timeline

Five hooks (retention-hooks recipe 2.2 Grow sim + the owner's contested spawn), one per horizon, on one UTC grid:

| # | Hook (catalogue #) | Horizon | Interval and offset (UTC) | Holds | Line held |
|---|---|---|---|---|---|
| H1 | **Starfall Seed** - contested timed spawn (#1, #8, #37) | ~5 min | mm:00, :05, :10 ... ; T-60 s HUD line naming the spot, T-10 s white light pillar; despawn 30 s; paused during the storm and the show | session | first to touch wins; no draw, nothing paid; losers get Stardust |
| H2 | **Weather window** - mutation roll on growing monsters (#21) | 15 min | Rain at :07:30 and :37:30, Frost at :22:30 and :52:30, 5 min each | session | being away never destroys anything; weather never sold |
| H3 | **Thunderstorm** - guaranteed strike for everyone present (#2 + #10) | 2 h | even UTC hours, replaces the :37:30 rain (hh:37:30-hh:42:30); 1 strike per plot per 60 s, at least 1 on every online plot | session + return | present players only; no paid catch-up |
| H4 | **Your plot grows while you're away** + daily Epic seed (#31, #32, #34) | day | growth from timestamps (Mythic 2 h, Legendary 30 min), 50 % offline income, cap 8 h; free Epic seed per UTC day | return | the gift is free; no "your monsters will wilt" pressure |
| H5 | **Saturday Aurora show** (#13, #57) | week | Sat 20:30 UTC, 30 min; board countdown from Monday; owner in game as admin | return (+ session on the day) | show access and server luck never sold |

Not hooks but visible clocks of systems: seed restock every 15 min at mm:02:30 (stall board only, server line only when a
Legendary+ is in your stock); night 5 min of every 20 (sky only). Spacing check inside every 15-min block: :00 star,
:02:30 restock, :05 star, :07:30 weather, :10 star, :12:30 weather ends silently - no two announcements in the same 60 s.

**Timeline as the player feels it**

| When | What pulls | Where it shows |
|---|---|---|
| 0-60 s | 8-s Puffcaps pop, collect pad fills, first buy at the stall, newcomer drizzle makes the first SOAKED monster | world labels over cells, cash roll-up |
| 5 min | Starfall Seed (H1): race 6 players to the crater, RUN HOME, Star Bed reveal 2:00 later | pill "STARFALL IN 0:58", T-60 line, light pillar, feed line |
| 15 min | weather window (H2): plant before rain, hope for Soaked; Frost after Rain on a slow grower = Glacial x8 | pill "RAIN 4:12", sky + rain VFX, labels flip |
| 1 h | Legendary seeds grow 30 min, Glacial needs a monster that sees both rain and frost; storm countdown on the tower; rebirth bar ~100 % | world timers "Ready in 22:10", Weather Tower "STORM IN 1:12:40", bar fill |
| day | offline growth + 8 h income cap; daily Epic seed; Legendary pity (8 restocks = 2 h) carries into tomorrow | welcome-back line, stall board "DAILY SEED READY" |
| week | Aurora show: Aurora x40 on growing monsters, star shower (3 seeds at once), Legendary seed gift to all present, new species launched live | tower board "AURORA SHOW IN 4d 03h", thumbnail swap |

---

## 5. The first 10 minutes, beat by beat (target, from the economy run in §7)

| Time | Beat | System | Feel rule |
|---|---|---|---|
| loading | card: logo + "STARS FALL EVERY 5 MINUTES" + "RAIN MUTATES YOUR MONSTERS" | loading screen | game-feel §1: <= 3 lines naming the clocks |
| 0-3 s | spawn on your own plot, facing the crater: Weather Tower ("STARFALL IN 3:12 / RAIN IN 6:40"), two neighbours' plots full of glowing mutated monsters, seed stall 12 m ahead | world | promise seen <= 5 s |
| 3-6 s | step on the glowing seed pad at row 1 (2 free Starter Puffcap seeds), walk the row: plip-plip, two pods in the soil, "8s" over each | plant | first action <= 10 s; every input answers (sound + pod) |
| 14 s | pods burst into two grey Puffcaps, "$1/s" over each; cash starts rolling | grow, income | reveal <= 1 s for low tiers |
| 15-30 s | walk 12 m to the stall, buy 2 Puffcaps with the starting $20; red price + soft error on anything too dear | stall | "no" = sound + red price, no dialog |
| 30-40 s | collect pad at the gate shows "Collect $26": walk over it; first Mossmaw (70) | collect, stall | first earned reward <= 60 s |
| ~45-60 s | **newcomer drizzle**: a small cloud over your plot for 20 s; the growing Mossmaw comes out **SOAKED x2** with a blue sheen | weather (per-plot, once per account) | the "aber" in minute 1 |
| 1-2 min | 8 cells full of Commons, $8-25/s; first Thornpup (Uncommon, 500) at ~2 min | stall, plot | purchase gap <= 60-90 s (run: max 73 s) |
| 2-5 min | T-60 "STARFALL IN 60s - NORTH MEADOW", light pillar at T-10, star crashes; first race; newcomer can't be tagged while carrying (15 min); someone's grab in the feed | H1 | a contested spawn with 3+ players inside 5 min |
| ~4 min | row 3 gate ($1,500) on the fence | rows | next goal <= 1-3 min away |
| 5-6 min | first Rare (Glowtoad 3,500) from the guaranteed first-visit stock; daily Epic seed claimed, planted: "Ready in 7:58" | stall, H4 | a long timer runs in parallel |
| 7-8 min | rain window (if the grid falls here; otherwise the next one by minute 22): sky turns, players run to plant | H2 | something happens to me every 6-30 s |
| ~7-9 min | row 4 ($8,000); income ~$100-250/s | rows | numbers move every second |
| ~10 min | first Epic grows (Voltbloom, $150/s); feed "Leo grew a LEGENDARY Stormhorn"; rebirth bar 3 % | grow, feed | Epic reveal 1.3 s (class B, [[reveal-choreography]]), Legendary+ to the feed |
| leaving (~20 min) | visible: a Legendary "Ready in 24:10", "STORM IN 1:12:40", rebirth 35 %, Stardust 3/5, "Your plot grows while you're away (8 h)", "DAILY SEED tomorrow" | come-back | >= 3 come-back reasons on screen |

No tutorial panel. Floor text "WALK TO PLANT" on every row, "COLLECT" on the pad, "SEEDS" on the stall.

---

## 6. Feel checklist items that matter most here ([[game-feel-rules]] §12)

| # | Check | Pass for this map |
|---|---|---|
| 2-3 | Promise seen / done | mutated monsters + tower in view at spawn; first plant by 6 s |
| 7 | Silent inputs | 0: row walk = plip per cell + pod; pad = roll-up tick; locked row = error + red price |
| 8 | Response time | Verse results (plant, buy, collect) land <= 1 s; plant sound is the Trigger's own if the device carries one (verify), else <= 1 ping |
| 16 | Waits occupied | every grow timer runs in parallel with something to do; nothing blocks the player |
| 17 | Fixed beat | cash moves every 1 s from second 14 |
| 20 | Goal distance | purchase gap <= 60-90 s in the first 10 min (economy run: max 73 s) |
| 22 | Reveal tiers | Common / Uncommon <= 1 s (0.8), Rare / Epic 1.3 s, Legendary / Mythic 1.35 s, Star (1-in-10K+) 2.8 s with server line ([[reveal-choreography]] §0 and its grow substitution in §2.3; caps of [[game-feel-rules]] §3); >= 3 visibly different tiers |
| 23 | Odds and pity | stall board odds = rolled odds; Starfall odds on the tower; Legendary pity "5/8" on the stall |
| 24 | Broadcasts | Legendary+ / Prism / Charged / Star only, <= 1 per 30 s, 3 s |
| 28 | Lost progress | the only loss is a carried Star Seed (not yet yours); plot contents can't be taken; rejoin keeps all |
| 30 | Effects | rain, frost, lightning = pre-placed VFX Spawners per plot; no runtime spawning, no bloom, no ambient particles |
| 32 | Performance | 6 plots x 24 monsters on Low settings: no hitch on a reveal or a lightning strike |
| 33 | Ending / come-back | leave screen shows >= 3 reasons (sims) |
| 34 | Dark patterns | no "your monsters will wilt", no paid weather / mutation / star head start, no offer after a lost carry |

---

## 7. Start numbers (all (default))

**Monster tiers and seeds** (price ~7x per tier, income ~3.5x -> payback doubles per tier; collection-sim stage table)

| Tier | Species at launch (own) | Seed price | In stock per 15-min restock | Grow time | $/s on the cell | Payback | Colour / look |
|---|---|---|---|---|---|---|---|
| Common A | Puffcap, Pebblepup | 10 | always | 8 s | 1 | 10 s | grey `#B8C0CC`, plain |
| Common B | Mossmaw, Burrbug | 70 | always | 20 s | 3.5 | 20 s | grey, plain |
| Uncommon | Thornpup, Dewbat, Rootrunner, Cactoad | 500 | always | 45 s | 12 | 42 s | green `#3DDC5A` |
| Rare | Glowtoad, Lanternmoth, Petalfin, Bramblebear | 3,500 | 70 % (1-3); first visit 3 guaranteed | 2 min | 42 | 83 s | blue `#2F8CFF`, soft glow |
| Epic | Voltbloom, Orchidra, Gustwing, Emberroot | 25,000 | 30 % (1) + daily gift | 8 min | 150 | 2.8 min | purple `#A64DFF`, glow |
| Legendary | Stormhorn, Sunmane, Gloomvine Wyrm | 175,000 | 8 % (1); pity after 8 restocks (2 h) | 30 min | 525 | 5.6 min | gold `#FFB81C`, strong glow |
| Mythic | Starmaw, Aurorex, Nebulotus | 1,250,000 | 1.5 % (1) | 2 h | 1,850 | 11 min | red `#FF3355`, animated glow |
| Star | Cometcub, Starseer | Starfall only | - | 2:00 on the Star Bed | 8,000 | - | galaxy material |

Economy run (greedy player, `concepts/_work/econ.py`, launch cap 6 rows, mutations and Starfall ignored): income
$8.5/s at 1 min, $100/s at 5 min, $250/s at 10 min, $550/s at 20 min, $830/s at 30 min, $1,290/s at 60 min; row 3 at
~4 min, first Rare ~5 min, first Epic ~10 min; cash $400K at 30 min, so the $750K rebirth lands at ~38-42 min; max
purchase gap in the first 10 min 73 s. Mutations and stars lift this; tune on the private code.

**Mutations** (multiply $/s; stack 1 + Σ(m - 1); max 3 per monster; Glacial replaces Soaked + Frosted)

| Mutation | x | Source | Chance |
|---|---|---|---|
| Shiny | 3 | natural, at grow-complete (also offline) | 2 % |
| Prism | 10 | natural | 0.2 % |
| Giant (size) | 2 | natural | 1 % |
| Soaked | 2 | Rain / newcomer drizzle | 25 % of growing monsters per window |
| Frosted | 3 | Frost | 20 % |
| Glacial | 8 | Soaked + Frosted on one growing monster | combination |
| Moonlit | 3 | night (5 of every 20 min) | 10 % per night |
| Charged | 15 | storm lightning, grown or growing | struck monsters only (1 per plot per 60 s) |
| Starborn | 5 | every Star Seed | always |
| Aurora | 40 | Saturday show only | 20 % of growing monsters |

**Starfall Seed roll** (on grab, shown on the tower, sums to 100 %): Epic 70 % / Legendary 25 % / Mythic 4.5 % /
Star 0.5 %; always Starborn x5. Grows 2:00 on the Star Bed, then moves into the weakest unmutated cell. Stardust:
everyone who touched the seed or stood within 6 m of the carrier at the claim gets 1; 5 = an own Star Seed (~25 min
of honest trying). Winner sits out one spawn. Hold 0.8 s, carrier slowed 15 %, tag = touch for 0.5 s within 1.5 m,
re-grab lock 3 s.

**Plot rows:** start 2 rows x 4 cells; row 3 $1,500, row 4 $8,000, row 5 $40,000, row 6 $200,000 (launch cap 24 cells);
rows 7-8 $1M / $4M in week 2. **Collect pad:** income accumulates on the pad, no cap online; offline 50 %, 8 h cap.
**Rebirth:** first at $750,000 cash (~40 min), +50 % income each, cost x2.5; clears monsters, cash and seeds, keeps
rows, Stardust and (week 1) the Index. **Server:** 6 players, 6 plots in a ring; newcomer shield 15 min (cannot be
tagged while carrying; first Stardust counts double).

**Money (group A only, after the launch gate):** Cash x2 forever 400 V; Grow x2 on your own plot for 30 min of play
100 V; Auto-collect 150 V; offline cap 8 -> 16 h 200 V; fence / plot skins 100-300 V (cosmetic). Never: seeds for
V-Bucks (paid random roll), weather, mutations, a Star Seed notifier or head start, paid growth skip (check Epic first),
purchase prompts after a lost carry. Paid multipliers add, max 3.5x; rebirths overtake them.

---

## 8. HUD list (slots and count)

| Slot | Element | Type | Items |
|---|---|---|---|
| top-centre | Island Code Display | native setting (identity, replaces a logo) | 1 |
| top-centre, below | server feed line | custom transient, 3 s | 1 |
| top-left | weather / clock pill | custom persistent | 2 (name + timer) |
| top-right | leaderboard: cash/s, rebirths, stars caught | custom persistent | 4 (header + 3 rows) |
| middle-left | Fortnite key-hint list | native widget | 2-3 lines |
| bottom-left | cash (hero) + cash/s | custom persistent | 2 |
| bottom-centre | bar: Index, Seeds, Rebirth (fill), Camera | custom persistent, grows 2 -> 4 | 2-4 |
| bottom-right | boost timer | custom conditional | 0-2 |
| centre | Fortnite interact prompt only | native | - |

Count: 8 groups (6 custom: 4 persistent + 1 conditional + 1 transient; 2 native) of budget 8; ~16 items of 20.
Hidden by HUD Controller: health, shield, minimap, quickbar, build bar, resources. Carry state: 3 groups. Final UI art
from the owner (spec pack), not drawn by script.

---

## 9. The look

1. Palette: meadow lime `#7BE04A` / plot-edge grass `#4FB83A`; soil beds cocoa `#6B3F2A` with furrows `#4A2A1C`; paths cream `#F2E6C9`; crater rim lilac-slate `#8C7BB8` with moss tops `#5FAE4A`.
2. Skies (Day Sequence): day `#6EC8FF`, rain `#5C7FA8`, frost pale `#BFE3F5`, storm violet `#3B2A6B` with bolts `#E9F4FF`, night `#2A2160`, Aurora = galaxy; one colour identity for thumbnails: violet storm + electric cyan `#29E3FF`.
3. Materials: smooth plastic (roughness 0.4, metallic 0), chunky bevelled shapes, real Fortnite farm / garden pieces (wooden fences, planter boxes, stall awnings) or his own asset family; emissive only for rarity (Rare up) and mutations (Charged arcs `#29E3FF`, Frosted crust `#CFF3FF`, Soaked sheen `#3FA9FF`); no bloom, no ambient particles.
4. Layout: a round crater ~11 x 11 tiles (512 cm), rim 2 storeys high and open to the sky; 6 fenced plots (each ~2 x 3 tiles, rows of 4 cells) in a ring; the central meadow (~4 tiles across) holds the Weather Tower and 5 Starfall spots, each 12-15 m from every plot (+-10 %).
5. Hub stalls on the meadow edge between plots, one word each in 3D light boxes: SEEDS, INDEX, REBIRTH, CODES; collect pad and seed pads at each plot gate; plot sign with owner name + $/s.
6. Labels: over every cell max 3 lines (name, tier colour + mutation words, $/s or "Ready in 7:58"); Star Seed glow white-cyan `#DFF6FF` / mint `#7CFFD9`, never a golden beam (owner rejected golden beacons).

**First frame (spawn):** your empty plot with two glowing seed spots in front, the Weather Tower centre-frame with
"STARFALL IN 3:12", two neighbours' plots behind it packed with glowing Frosted and Charged monsters, the SEEDS stall
12 m away. **Thumbnail:** one huge Stormhorn with cyan Charged arcs on a dense glowing plot, a white bolt from a violet
storm sky, a giant rate number "$12.4M/s", title GROW YOUR MONSTERS - readable at 160 px as violet + cyan + one creature.

---

## 10. Build order, tests and the gate after launch

1. **Toy on a private code (no art):** 1 plot, 2 rows, seed pad, row triggers, collect pad, stall, 8 species, save /
   load from timestamps. Test: first plant <= 10 s, first collect <= 60 s; leave 30 min and rejoin - growth and
   offline income correct; a server restart does not reset growth.
2. **Clocks:** UTC grid (Starfall 5 min, weather 15 min, restock 15 min, storm 2 h, night), Weather Tower, pill. Test:
   no two announcements within 60 s over a 2-h log; at minute 20 two clocks visible, one under 15 min.
3. **Starfall contest** with 3-6 testers. Test: a contest in the first 5 min; grabs contested; tag-to-drop works without
   damage (Verse proximity check, verify); no player wins > 40 % of stars in 30 min; newcomer carry shield holds.
4. **Mutations + odds audit.** Test: 10,000 debug rolls per source within +-5 % of shown odds; Glacial combine works;
   a rain visibly changes at least one monster for every online player; offline monsters get natural rolls only.
5. **Rows, rebirth, codes, daily seed.** Test: no purchase gap > 90 s in the first 10 min; first rebirth at 35-50 min.
6. **Prop budget:** 6 plots x 24 monsters + stage pools + weather VFX on Low settings and a phone, 15 min. Pass: no
   hitch > 10 % frame time on a strike or reveal; else stages 0-2 become shared tinted meshes.
7. **Look slice (gate 8):** one full plot in final look next to the GROW and MONSTER COLLECTION frames, shown to him
   first; **HUD pass (gate 4)** on a 1080p still; **screenshot review (gate 9)** with measured speed numbers.
8. **Launch** with 24 species, 10 mutations, first Saturday Aurora show scheduled. **Gate after launch (days 1-3,
   `F island SNAP <code>`):** D1 >= 40 % and >= 2.0 sessions per player per day. If minutes per session are high but
   sessions stay < 1.8, the waits are not pulling players back - shorten Epic / Legendary grow times or add a weather
   slot before adding species. D1 under 20 % = fix the first five minutes first.

---

## 11. Honest weak spot and what the data cannot promise

**Weak spot:** the title noun pulls nothing ("monster" / "monsters" median D1 13 % over 2-4 islands that are mostly PvP
and horror; every alternative noun checked has 0 islands at 1,000+), and the only grow sim at scale, GROW THE
BRAINROT, rides the brainrot trend word that this concept refuses on purpose. Traffic has to come from the thumbnail,
the storm clip and his channel.

**What the data cannot promise:**
- No grow / garden sim with an own theme sits above 10,000 players a day; the garden-themed retainers are small
  (Farm Simulator 574, Jump For Plants 302, Sprout Kingdom Vs Brainrots 238). The skeleton is proven, the theme is not.
- All comparisons are one week of correlations (23-29 Nov 2026); the contested spawn's own effect was never isolated
  from base, rarity and offline income.
- Tag-to-drop without weapon damage, the per-plot weather visual on a per-server roll, the Day Sequence per-player API,
  and a real-time Verse clock are unverified in the digest; the prop budget for 144 visible monsters on Low is a guess.
- Discover traffic, the payer share and the right Aurora show hour for his audience are unknown until launch.
- Every number in §7 is a default from a greedy-player model, not a stopwatch of a real player.
