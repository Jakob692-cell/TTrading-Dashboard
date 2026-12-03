# Format blueprint: FFA / pit / OG movement / gun game

> **Read when:** gate 3 for this format - sections 11 (winners vs losers) and 12 (blueprint) first.
>
> Format blueprint of the v3 upgrade (research 2026-11-30, Epic API snapshot 23-29 Nov 2026). It was checked by a second agent (section "Verification" at the end). Re-check numbers you
> build on with `F island` (`F` = `python -I -X utf8 <skill>\scripts\fn_platform.py`). D1 of islands live under 7 days
> is inflated in plain 7-day means; the current script weights by players. Paths starting with `S/` point into the
> research workspace; frames: `references/frames/ffa_og/` (with [[frames/ffa_og/captions|captions]]); island list: [[formats/islands/ffa_og]].

Research for `fortnite-map-builder` v3, 2026-11-30. Sources: Epic API snapshot 23-29 Nov 2026 `[api]` (plus the partial
30 Nov value where it matters), 18 videos with 3 frames + thumbnail each `[yt:<id> fN]` (frames in
`S/v3/frames/ffa_og/`, 10 picks with captions in `references/frames/ffa_og/`), web search snippets `[web:...]`, the v3
references `[ref:...]`, the owner's notes `[owner:...]`. `(calc)` = arithmetic on tagged numbers, `(guess)` = inference.

**One number to read first.** The API's 7-day D1 mean contains a 100 % value on the first day an island has players
(computed on a few hundred visitors). For new islands that inflates the mean. Cleaned D1 ("D1c" below) drops values
>= 99 % and days whose previous day had < 1,000 players `(calc from [api] daily series)`.

| island | D1 in the cluster file | daily D1 series [api] | D1c |
|---|---:|---|---:|
| CHAPTER 2 FFA [OG MOVEMENT] | 53 | 27 Nov 100 % (on 1,115 players) - 28 Nov 28 % - 29 Nov 31 % - 30 Nov (partial) 22 % | **30** |
| Relentless Battlegrounds | 62 | 26 Nov 100 % (12 players) - 27 Nov 58 % (12 players the day before) - 28 Nov 50 % - 29 Nov 41 % - 30 Nov (partial) 29 % | **45** (falling) |
| The Pit - Free For All | 26 | 23 Nov 2 % (artefact) then 31 / 26 / 32 / 29 / 32 / 31 % | **30** |
| INFINITE ONE SHOT GUN GAME | 16 | 13-17 % every day | **16** |

---

## 0 Answers to the lead's questions (short, each with its evidence tag)

1. **What is CHAPTER 2 FFA [OG MOVEMENT]?** A free-for-all shooter with building, played with a replacement "OG movement"
   character (a skeleton model with old animations) on a recreated Chapter 2 island whose fight location rotates
   ("NEXT LOCATION" + countdown "9" top-centre) `[yt:Dkrd28qU6C8 f3]`, pink-framed Chapter 2 minimap, purple points pill
   by the health bar `[yt:Dkrd28qU6C8 f1-f3]`, `[yt:HYQ_3toL-I8 f1]`. Creator `gifu`, who already runs OG MOVEMENT FFA
   [GIFU] (21,684 players/day, D1c 27 / D7 8) and three "CHAPTER n LATE GAME" zone-wars maps (4-17K/day) `[api]`. So it is
   a proven product re-dressed in the era that is being talked about this week (Shorts "Fortnite 2 is coming" 484K,
   "The End of Fortnite Chapters" 758K, "Fortnite's Shutting Down..." 887K views; OG Pass ends 5 Dec)
   `[yt search titles 2026-11-30]`, `[web:beebom.com / player.one via search: OG Pass ends December 5]`.
2. **Why does it "retain 53 %"?** It does not: D1c is **30 %** (28 / 31 %, partial 30 Nov 22 %) `[api]`. That is still
   the FFA genre's top band (genre median 18 [ref:platform-data 2]; The Pit 30) and twice the gun-game median (16). Its
   traffic is a Discover push, not YouTube: 1.1K -> 4.2K -> 307K -> 569K players on 26-29 Nov `[api]`, while the only
   YouTube videos found have 18 views `[yt:Dkrd28qU6C8, HYQ_3toL-I8]`. Retains because the base game (gifu's OG FFA)
   already retained, plus the system the label promises (real OG character) and the era word at the right moment (guess
   for the weighting; the facts are tagged above). Minutes are low: 19 min/player/day, 13.4 min/session `[api]`.
3. **What is Relentless Battlegrounds?** Not a shooter: a hero brawler in the style of Roblox's "The Strongest
   Battlegrounds" (Shorts tag it `#thestrongestbattlegrounds #tsbg #robloxfortnite`) `[yt:GnYiQ8_waOk title]`. Players
   pick an element fighter ("Water Warrior"), fight with base punches, combo chains ("Keep Pressing for Full Combo",
   "AURA KICK COMBO"), element abilities on quickbar slots with cooldown digits ("ICE RAIN", water geyser, ice spikes),
   dash (double jump), block and an ULTIMATE meter; health and shield are scaled up (1,000 + 2,400) so fights last
   `[yt:pgDyb9EngP4 f1-f3]`, `[yt:lFWv_5SNf88 f1-f3]`. On death the screen offers a locked fighter for a timed trial
   ("Early Access - Use this character before unlocking - TEST CHARACTER", "Early Access Ending In: 1m 43s")
   `[yt:pgDyb9EngP4 f2,f3]`. Creator `glowvector`, a single island `[api]`.
4. **Why does it retain like that?** D1c 45 (50 % then 41 %, falling to 29 % on the partial 30 Nov), 45 min/player/day,
   25.4 min/session, 1.67 sessions/day `[api]` - the most minutes and the best D1 in the cluster. Reasons seen: a new verb
   inside the FFA frame (combo melee + abilities instead of guns), a roster to unlock with a free trial at the death
   screen, long fights (bars of 1,000 + 2,400 in `[yt:pgDy f3]`, but 371 + 360 and 105 + 0 in `[yt:lFWv f2,f3]`: max is per fighter, unverified) with knockback ragdolls `[yt:lFWv_5SNf88 f2]`, small lobbies (3-8 players in
   the frames) `[yt:lFWv_5SNf88 thumb; pgDyb9EngP4 f3]`. The decay 58 -> 50 -> 41 -> 29 says the core is strong but the
   content is thin for a mass audience (guess). Every other "Battlegrounds" island is tiny: Sorcerer 668/day, Cursed
   Fruit 576 (D1 22), Anime 556 (D1 21), My Hero Academia 149, "THE STRONGEST BATTLEGROUNDS" copies 22-68/day with D1
3-5 `[api]`. The word does nothing; the execution does.
5. **The Pit (226K, D1c 30 / D7 10)** is the format standard: a safe spawn zone with an all-weapons wall, then a drop
   down a chute into a deep walled pit with a checkerboard floor; unlimited respawns, automatic build resets
   `[yt:ljR-Y29QYUE f1 loading screen, f2, f3]`, `[yt:EEhv_Wi-k-s f1,f2]`. One custom HUD element (a gem pill); lifetime
   eliminations in the native scoreboard rows; version 886 -> 892 in about two weeks `[yt:EEhv_Wi-k-s f2; ljR-Y29QYUE f2]`.
   Stable 164-297K a day, D7 rising 10 -> 16 % through the week `[api]`.
6. **INFINITE ONE SHOT GUN GAME (112K, 16 / 4, fading)**: each kill gives the next weapon, everyone has 1 HP, a random
   item every ~20 s, ranked RP tiers, weekly quests, in a Tilted-style town `[yt:cVe4dCNpDyM f1-f3; S_wSkTsf79U f2,f3]`.
   Players fell 150K (24 Nov) -> 58K (29 Nov) `[api]`. 32 gun-game / one-shot islands above 1,000 a day (skeptic count: title regex `gun ?game|one ?shot`, class ffa_gungame; first pass 28) have a median D1 16 / D7 4 `[api calc]`: the rule tweak brings visits, not regulars. Its HUD is the heaviest in the cluster (4 persistent custom elements + a transient quest tracker) `[yt:S_wSkTsf79U f3]`.
7. **OG movement feel**: not a setting. A replacement character (skeleton or default-style model) plays Chapter 1
   animations; the native HUD is replaced by a Chapter 1 replica (compass top-centre, health / shield bars bottom-centre,
   timer / players / elims top-right) and the sky gets the saturated "OG lighting" `[yt:taxRFbQ5ww0 f1, thumb]`,
   `[yt:qPwkg-YgWwA f2 "Mouvements d'origine / Affichage des PV personnalisé / Réapparitions instantanées"]`. Reviewers
   judge animation accuracy and "delay", which grows with players nearby; leaders run 5-6 players per server
   `[owner:uefn-og-movement-settings.md, transcript of Intangible's review 254K views]`.
8. **Loadout picking**: four patterns. Wall of item cards (The Pit, 1V1 WITH EVERY GUN) `[yt:ljR-Y29QYUE f3]`, [ref:hud-budget
   d]; character / pickaxe / OG-toggle wall (gifu) `[yt:_wU8wQJdvXg f2]`; a fighter roster (Relentless); no picking at all
   (gun game: the kill picks the weapon). The two with walls keep the wall next to the drop into the arena.
9. **Respawn speed**: every leader advertises it ("Unlimited Respawns", "Réapparitions instantanées") but the seconds
   could not be measured from 3 frames: **not measured**. **Arena size**: not measured; shapes in section 5.
   **HUD**: section 6.
10. **What the owner's FFA lacked** (his WINTER FFA -> box FFA v3, deleted as "Schwachsinn") `[owner:og-rvb-build.md,
    OGRVB_SPEC.md]`: (a) a hook it was allowed to claim - he had OG rules through island switches but no OG character
    system, so no "OG MOVEMENT" in the title; the leaders with that word all run a system; (b) something to collect
    beyond gold / rank (finishers, fighters, secrets, new weapons with NEW! tags); (c) an update path - a fixed wall of 29
    Chapter 1 items vs The Pit's all-weapons wall at version 892; (d) a server size that fits a system (16 players vs
    5-8 in OG and brawler lobbies); (e) less around the fight: music panel, booths, skin hall, wall clocks, TOP PLAYERS,
    crosshair picker, podium, Christmas tree - none of the leaders shows any of these. What he had right: ledge / drop
    spawns, automatic build resets, 1 s respawn, saved loadout, a pick wall - all of them are in The Pit (section 11).

## 1 One sentence - what the player does, in a player's own words (max 20 words), and the title pattern of the leaders

**"Jump in, grab any gun, fight everyone, die, you're back in a second - and builds reset by themselves."** (18 words)
OG variant: "OG Fortnite again: old movement, old guns, endless free for all." Brawler variant: "Pick an element hero
and combo people into the air."

Title pattern of the leaders: **[novelty word] + FFA / Free For All + [bracket hook]**, 2-5 words, 0-1 emoji:
"The Pit - Free For All", "CHAPTER 2 FFA [OG MOVEMENT]", "OG Movement [FFA]", "INFINITE ONE SHOT GUN GAME FFA 🎯",
"Martoz Turtle Fights FFA 📦", "Fortnite Finishers FFA", "Relentless Battlegrounds" (the only one without "FFA": it
names a genre from Roblox instead) `[api titles]`. Creator brand in brackets is common in the OG niche ("[GIFU]",
"(OOGGHI)") and a season label marks updates ("(☃️ UPDATE)"). "FFA" alone does nothing: 12,984 titles carry it (first pass: 12,839; `F words` today), 63 are
above 1,000 a day [ref:platform-data 7].

## 2 Reference islands - table

Growth = players Fri-Sun / Mon-Wed divided by the platform's 1.38 `[api calc]`. D1c see the top of the file.
**STUDY FIRST** marks the three an agent should open before building in this format.

| code | title | creator | players/day | min/player/day | min/session | sessions/day | D1 (D1c) | D7 | growth vs platform |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| 6155-1398-4059 | 1V1 WITH EVERY GUN (1v1 genre, matched by "every gun") | hive | 627,498 | 36 | 23.4 | 1.57 | 32 (32) | 17 | x1.0 |
| 4590-4493-7113 | **The Pit - Free For All - STUDY FIRST** | thepitland | 226,120 | 31 | 21.8 | 1.42 | 27 (30) | 11 | x1.1 |
| 6384-0743-5068 | CHAPTER 2 FFA [OG MOVEMENT] | gifu | 220,340 (4 days) | 19 | 13.4 | 1.43 | 30 (30) (cluster file said 53; the tool now returns 30) | - | new |
| 0245-2385-9880 | INFINITE ONE SHOT GUN GAME FFA 🎯 | ryzenchicken | 112,442 | 26 | 21.0 | 1.22 | 15 (16) | 4 | x0.5 |
| 1491-0855-8283 | OG Movement [FFA] | isweaz | 56,793 | 16 | 11.8 | 1.46 | 24 (20) | 16 | x0.2 |
| 9481-9173-5194 | **Relentless Battlegrounds - STUDY FIRST** | glowvector | 55,414 (5 days) | 45 | 25.4 | 1.67 | 46 (45) | - | new |
| 8861-0619-7858 | FORT WORLD [WORLD PVP] | af-create | 55,165 | 25 | 15.4 | 1.80 | 16 (16) | 8 | x3.8 |
| 8358-1562-3628 | SNIPER ARENA | nvq | 45,363 | 22 | 17.8 | 1.23 | 16 (17) | 3 | x1.0 |
| 8068-9359-0183 | SUPER PIT UNC | unc | 24,097 | 30 | 20.4 | 1.49 | 31 | 14 | x1.2 |
| 1513-6690-9481 | Martoz Turtle Fights FFA 📦 | martoz | 24,464 | 24 | 15.0 | 1.59 | 39 | 26 | x0.9 |
| 1187-8591-3945 | OG MOVEMENT FFA (OOGGHI) (☃️ UPDATE) | oogghi | 22,335 | 25 | 14.9 | 1.70 | 36 | 15 | x0.9 |
| 0238-6027-0639 | OG MOVEMENT FFA [GIFU] | gifu | 21,684 | 21 | 13.4 | 1.55 | 27 (27) | 9 | x1.2 |
| 9883-5619-8599 | **Fortnite Finishers FFA - STUDY FIRST** | sun.pirate | 7,280 | 52 | 24.3 | 2.14 | 37 | 25 | x1.0 |
| 0216-0521-8038 | The Circle - Free For All | hive | 3,824 | 32 | 20.9 | 1.53 | 35 | 20 | x0.9 |
| 3256-2350-0756 | CRAZY 1V1 FFA - ALL GUNS & RIDES (owner's reference) | hozzy | 10,575 | 31 | 19.9 | 1.55 | 25 | 9 | x1.0 |
| 6718-2788-9269 | BUILD 1V1 FFA - ALL GUNS & RIDES (new copy of that title) | playmaps | 1,637 | 24 | 20.3 | 1.37 | 11 | 3 | x34.5 |
| 2623-0915-4217 | CHEST FREE FOR ALL STAR WARS FFA TOKEN (no return) | kazbestudio | 15,235 | 19 | 15.2 | 1.19 | 11 | 1 | x1.9 |
| 0110-3210-3529 | Lets Play RBLX (no return) | gamergang | 10,959 | 16 | 14.5 | 1.14 | 7 | 2 | x1.3 |
| 2712-8725-2692 | INFINITE CAR DRIVE PARKOUR FFA (no return, parkour) | flamexstudios | 10,562 | 22 | 19.7 | 1.11 | 8 | 0 | x1.5 |

All `[api]`; creator codes from `S/epic/islands.jsonl` (gifu, glowvector, thepitland, ryzenchicken, oogghi, sun.pirate re-checked). Skeptic re-run: D1 / D7 cells re-read from `F island`; the tool differs from the first-pass cluster file by 1-4 points on several islands, by 23 on Chapter 2 FFA (53 -> 30) and 16 on Relentless (62 -> 46); see Verification.

Why these three first:
- **The Pit**: the evergreen standard of the shooter FFA - safe spawn + pick wall + drop into a pit + auto build reset,
  1 custom HUD element, constant item updates; 226K a day at D1c 30 with D7 climbing to 16 % during the week `[api]`.
  Build rules for the plain FFA come from here.
- **Relentless Battlegrounds**: what a new verb does inside the same frame - best D1c (45) and most minutes (45) of the
  cluster in its first week, and the death-screen trial offer is the cleanest Roblox-style unlock seen in this format.
- **Fortnite Finishers FFA**: the D7 lesson - 52 min/player/day, 2.14 sessions/day (highest in the cluster), D7 25,
  carried by a collection (finishers to unlock, secret codes, streak unlocks, saved gold and loadout)
  `[api]`, `[web:fortnite.com/@sun.pirate/9883-5619-8599 via search snippet]`.
  For an OG build, add OG MOVEMENT FFA (OOGGHI) as the fourth: the OG niche's best retainer (D1 36 / D7 15) with a
  weekly update label in the title.

## 3 First 60 seconds - beat by beat as far as the evidence shows; what the first screen shows; seconds to the first real action (mark guesses)

Three mid-video frames never show the first seconds; the loading screens and lobbies below are what was captured.

**The Pit** `[yt:ljR-Y29QYUE f1,f2,f3]`, `[yt:EEhv_Wi-k-s f1,f2]`
1. Loading screen: key art + "THE PIT - FREE FOR ALL" logo and three lines: "Big Respawn Free For All Arena with all
   weapons / Automatic Build Resets / Unlimited Respawns". The promise is read before the first frame of play.
2. Spawn in the "SPAWN / SAFE ZONE" (the minimap capture labels it) next to a wall of item cards; walk up, press E,
   the item goes into the quickbar.
3. A chute with a big down arrow leads over the edge; the player drops several storeys into the pit (fall damage off
   (guess: the drop is long and nobody takes damage in the frames)).
4. First real action: (guess) 10-20 s on the first visit (wall + drop), under 5 s after a respawn if the loadout is kept.
   Not measured.

**Relentless Battlegrounds** `[yt:pgDyb9EngP4 f1-f3; lFWv_5SNf88 f1-f3]`
1. First screen: not captured. In play the player stands on the plaza with a default-style fighter; key hints "Block /
   Dash (Double Jump)" on the left teach the two extra verbs.
2. Base punches are slot 2 of the quickbar; abilities sit in slots 3-5 with cooldown digits, so the first punch is
   one click away (guess: < 5 s from spawn on a 3-8 player plaza).
3. First death: the RESPAWNING screen shows a locked fighter card with "TEST CHARACTER" - the first upsell comes at the
   first death, not at spawn `[yt:pgDyb9EngP4 f2]`.

**OG MOVEMENT FFA [GIFU]** (same creator as Chapter 2 FFA) `[yt:_wU8wQJdvXg f2]`
1. Lobby on a grass hill: a wall with 3 character cards, pickaxe cards and an "OG MOVEMENT ON/OFF" card; the HUD shows
   "OG MOVEMENT FFA [GIFU]" top-centre and the points pill reads "--".
2. Pick by walking up and interacting; then into the fight (route not captured).

**OG Movement [FFA] (isweaz)**: loading screen in French lists "OG movement / custom HP display / instant respawns"
`[yt:qPwkg-YgWwA f2]`; a phone menu (Outfit, Tools, Tag, Code, Stats) is the settings / cosmetics entry
`[yt:qPwkg-YgWwA f3; b5BRQP4sdz8 f1]`.

**INFINITE ONE SHOT GUN GAME**: spawn in a town with the first gun of the ladder in hand; nothing to pick
`[yt:cVe4dCNpDyM f1]`. First action (guess) < 5 s.

**CHAPTER 2 FFA**: first 60 s not found (no lobby or loading screen captured).

## 4 Core loop and rules - verbs, loop and round length, win condition, respawn, between rounds, what keeps weak players in, how a new player learns the rules

| | The Pit | Chapter 2 FFA / OG FFAs | Relentless Battlegrounds | One Shot Gun Game | Finishers FFA | Martoz Turtle Fights |
|---|---|---|---|---|---|---|
| verbs | shoot, build, edit, pick from wall, drop | shoot, build, edit with OG movement | punch combo, ability, dash, block, ultimate | shoot (1 HP), pick up random item | melee, parry, finisher | shoot + build in boxes ("turtle") |
| loop | pick -> drop -> fight -> die -> respawn | fight -> location moves ("NEXT LOCATION") -> fight | fight -> charge ultimate -> die -> trial offer | kill -> next weapon; random item every ~20 s | fight -> streak -> unlock finishers | fight -> streak -> reset |
| round | endless; "Automatic Build Resets" (interval not seen) `[yt:ljR f1]` | endless; location rotation (interval not measured) `[yt:Dkrd f3]` | endless (no round UI seen) | endless ("INFINITE") | endless; timed events "ONLY FINISHERS FOR 0:29" `[yt:AkWg f2]` | builds reset every minute `[web:fortnite.gg/island/1513-6690-9481 via search]` |
| win condition | none; scoreboard of lifetime eliminations (528 -> 529 while the session goes 18 -> 19) `[yt:EEhv f1,f2]` | none seen; points pill | none; native scoreboard (1st 63 elims in one lobby) `[yt:pgDy f1]` | none; TOP 5 BY RANK by RP `[yt:S_wS f2,f3]` | streak, finisher count | MVP "highest round killstreak", current / best streak `[yt:QiY thumb]` |
| respawn | "Unlimited Respawns" | "instant respawns" (isweaz) | RESPAWNING screen, length not measured | not measured | not measured | not measured |
| between rounds | nothing | nothing | nothing | nothing | nothing | 1-minute build reset |
| keeps weak players in | instant return, all weapons free, nothing lost on death, big arena to hide | nostalgia; nothing lost on death | big HP pool, block / dash escape, ultimate as a comeback, a new fighter to try at every death | random items; any kill advances you | parry, haki counter, finishers are fun even when losing (guess) | 6-player lobby (max 6) `[web:fortnite.gg via search]` |
| learning | 3 loading-screen lines + wall | none needed (it is Fortnite as players remember it) | native key hints + "Keep Pressing for Full Combo" prompt | none needed | "Haki / Parry Count" labels | none |

Health: The Pit 100 + 100 `[yt:EEhv f1]`; Relentless 1,000 health + up to 2,400 shield `[yt:pgDy f3]`; gun game 1
`[yt:S_wS f3]`; Martoz 100 + 83 shown, "150 HP" piece label `[yt:QiY thumb]`; OG FFAs 100 + 100 `[yt:taxR thumb]`.
Materials: The Pit 10,000 shown + "x 10K" resource feed per elimination `[yt:EEhv f1]`.

## 5 Layout and look - arena or world shape and size, spawn layout, cover and prop density, palette, materials, sky and light, what makes it recognisable in a 160 px thumbnail

| island | shape | size | spawn | cover / props | palette (approx. hex from frames) | sky / light | 160 px read |
|---|---|---|---|---|---|---|---|
| The Pit | deep rectangular pit, walls of a tall gold grid tile, checkerboard floor | floor about 12-20 tiles per side (guess, 9 x 7 checks visible in one top view) `[yt:EEhv f2]`; walls many storeys (the drop takes the frame from top to floor) | safe zone with pick wall above the pit, chute with down arrow | none placed; player builds are the cover | royal blue #0638a9, gold #f8cc52 / shaded #8d6d28, navy #122047; wall cards purple #602975, yellow #e0ab1c | flat, bright, no visible sky inside | blue-yellow checkerboard + gold walls |
| Relentless Battlegrounds | flat plaza with a tile grid, trees in kerbed beds along the edge, navy grid wall | not measured (minimap square, guess 60-100 m) | not seen | none; a "GO UP" sign at the edge `[yt:lFWv thumb]` | lilac-grey paving #a799ac / #978fa4, navy wall #253554, tree green, ability VFX cyan #68abb7, ULTIMATE red | daylight, neutral | VFX (water geyser, ice spikes, lava cracks) on grey: the abilities are the look |
| Chapter 2 FFA | recreated Chapter 2 island, fight location rotates | island-scale | not seen | heavy player building (wood ramps / walls) | wood #d3a677 / #957257, pale cyan sky #a4d8db, pink minimap frame #c045a9 | bright day | "CHAPTER 2" badge in Chapter 2 orange `[yt:Dkrd thumb]` |
| OG MOVEMENT FFA (OOGGHI) | open grass island in the sea, mountain backdrop | not measured | not seen | none placed | sky blue #0a7bd9, cyan #0cb0b6, white-blue builds #d2edf8 | saturated "OG lighting", purple clouds `[yt:taxR f1]` | OG skeleton or default skin + "OG MOVEMENT" 3D text |
| One Shot Gun Game | Tilted-style town (clock tower, houses, roads) | town-scale | in the town | dense: buildings, fences, hedges | grass #76af36, stone #bcc1b1, road #4c5249 | bright day | Peely + revolver + yellow "INFINITE ONE SHOT! GUN GAME" `[yt:cVe4 thumb]` |
| Finishers FFA | flat white floor, slate-blue walls, a wrestling ring, white cones | not measured | not seen | ring ropes only | white #d6d0ce, slate blue #4c6b90 | flat | a finisher pose |
| Martoz Turtle Fights | indoor room with blue wall panels and ceiling tiles | small (max 6 players) | not seen | player boxes | panel blue #3978af, grey #555964 | indoor | not seen |
| Owner's box FFA v3 | one huge empty box, dark paver floor, walls of one blue grid tile, 11 spawn ledges | 133 x 102 m (26 x 20 tiles), walls 35.84 m, 852 m2 per player at 16 `[owner:OGRVB_SPEC.md; ref:level-metrics 2]` | lobby room in the west wall, then ledges | none | blue grid + dark floor | noon | not built |

Shared look traits of the winners: one strong two-colour floor or a VFX-led look, no props placed in the fight space,
builds or abilities make the clutter. The owner's reference "one huge empty box" is the genre standard and matches The
Pit's emptiness; his v1 winter dress (Christmas tree, presents, snowmen) was the opposite `[owner:og-rvb-build.md]`.

## 6 HUD - table of every element seen in live play

Sizes read on 1280 x 720 frames, % of screen height (H) / width (W), +-1 point. Grid: TL TC TR / ML C MR / BL BC BR.

| island | element | grid | size | native / custom | text |
|---|---|---|---|---|---|
| Relentless `[yt:pgDy f3; lFWv f1-f3]` | island name pill, magnifier | TC | 3.3 % H, 17 % W | custom (same template as many islands, [ref:hud-budget c1]) | "Relentless Battlegrounds" |
| | minimap + players / elims + scoreboard rows | TR | 27 % H | native | "1st THEATEAMX2 23" |
| | key hints | ML | 1.5 % H per line | native widget | "Block", "Dash (Double Jump)" |
| | "Dash Ready" label | BL above health | 2.2 % H | custom | "Dash Ready" (green) |
| | health / shield bars with raised max | BL | native size | native, custom values | 1,000 / 2,400 |
| | ULTIMATE meter | BL under health | 3 % H, 14.5 % W | custom | "ULTIMATE" red / black |
| | ability icons with cooldown digits | BR quickbar | native slots | native quickbar, custom items | 11, 6, 4 |
| | ability name / combo hint | BR left of quickbar | 1.5 % H | custom, transient | "AURA KICK COMBO", "ICE RAIN", "Keep Pressing for Full Combo" |
| | trial countdown | BR bottom edge | 2.5 % H | custom | "Early Access Ending In: 1m 43s" |
| | trial card on death | C | about 55 % H x 23 % W | custom, transient (death only) | "Early Access / Water Warrior / Use this character before unlocking / TEST CHARACTER" |
| The Pit `[yt:EEhv f1,f2; ljR f2,f3]` | Fortnite watermark | TC | 2 % H, grey | native | "thepitland 4590-4493-7113 version 886" |
| | gem pill | TL | 4-5 % H, 9-10 % W | custom | gem icon + "15" `[yt:ljR f2]` (number not readable in `[yt:EEhv f1]`) |
| | minimap with painted capture | TR | 27 % H | native slot, custom capture | "SPAWN / SAFE ZONE" |
| | players / elims / clock + scoreboard rows | TR under minimap | 1.8 % H per row | native | "1st TTV_4.K99 13,353" (lifetime elims) |
| | resource feed | MR | 1.8 % H | native | "x 10K" x3 |
| | quickbar, ammo, materials | BR | native | native | "10000" |
| | pick prompt at the wall | C-right | 2 % H | native interact | "PICK UP TYPHOON BLADE" |
| One Shot Gun Game `[yt:S_wS f2,f3; cVe4 f1-f3]` | code pill | TC | 4 % H, 16 % W | custom | "0245-2385-9880" |
| | TOP 5 BY RANK panel | TR | 26 % H, 23 % W | custom | rank icon, name, "6600 RP" |
| | RANDOM ITEM countdown | MR | icon 11 % H + 2 lines 3 % H | custom | "RANDOM ITEM 20" |
| | rank badge | BL above health | 7 % H, 13 % W | custom | "GOLD II 125/225 +10" |
| | weekly quest panel | TL | 8 % H, 14 % W | transient: only in `[yt:cVe4 f3]`, absent in cVe4 f1, f2 and S_wS f2, f3; looks like the native quest tracker (guess) | "Stage 1 of 5 - Complete Weekly Quests", "+20,000 XP" |
| | XP accolade | TR-MR | 2.5 % H | native | "+703 XP ELIMINATION" |
| | elimination banner | C-low (y 75 %) | 5 % H | custom, transient | "ELIMINATION! metroV8 tm" |
| | player count | TL | 2 % H | native-style | "15" |
| | health | BL | native | native | "1" |
| Chapter 2 FFA `[yt:Dkrd f1-f3; HYQ f1]` | title pill | TC | about 3 % H | custom | "CHAPTER 2 FFA [OG MOVEMENT]" in orange |
| | location countdown | TC, y 15-28 % | label 1.5 % H, digit 5 % H | custom, (guess) transient | "NEXT LOCATION 9" |
| | purple bar | TL | 3 % H, 14 % W | custom, unreadable | - |
| | minimap with pink frame | TR | 18 % H | native slot, restyled frame | Chapter 2 island |
| | points pill | BL-BC beside health | 2.4 % H | custom | flame icon + "1,050" (blurred, may read "41,050" `[yt:Dkrd f3]`) |
| | health bars, small numbers | BL | native-like | (guess) native or Chapter 2 replica | "100 / 100" |
| OG FFA (OOGGHI) `[yt:taxR thumb, f1]` | compass bar | TC | 7 % H, 23 % W | custom replica of Chapter 1 (thumb only: `[yt:taxR f1]` still shows small native-style counters and "Left Ctrl / M" top-right, so the replica is not proven for the whole video) | "NW 330 N 15 NE", "343" |
| | clock / players / elims | TR | 3 % H | custom replica | "0:42 18 11" |
| | points pill | BC left of health | 2.5-4 % H | custom | "32,576" |
| | health / shield bars | BC | 3.5 % H, 13 % W | custom replica (Chapter 1 position) | "100 / 100" |
| | 5-slot quickbar with numbers | BR | 6 % H | custom replica | 1-5 |
| Finishers FFA `[yt:AkWg f1-f3]` | streak counter | TL | 7 % H | custom | "1 STREAK" |
| | haki / parry labels | BL above health | 2 % H each, 10 % W | custom | "Haki: 7", "Parry Count: 0" |
| | finisher label | BL | 2 % H | custom | "Finisher Equipped: 32" |
| | event line | TC-C | 2 % H | custom, transient | "ONLY FINISHERS FOR 0:29" |
| | server clock | BR edge | 2 % H | custom | "Server Time: 00:46" |
| | XP accolade | TC | 2 % H | native | "ELIMINATION WITH FINISHER +1,398 XP" |
| Martoz Turtle Fights `[yt:QiY thumb, f1-f3]` | name pill, red | TC | 3 % H, 10 % W | custom | "TURTLE FIGHTS" |
| | leaderboard + streak block | TR | 27 % H, 14 % W | custom | "#1 ... 28", "MVP highest round killstreak 8", "CURRENT STREAK 1", "BEST STREAK 2" |
| | XP accolade, elimination banner | TR / C-low | 2.5 / 4 % H | native / custom transient | "+1,698 XP ELIMINATION X4", "ELIMINATION!" |

**Persistent custom count per island**: The Pit 1 (gem pill); Martoz 2 (pill, board); OOGGHI 1 net (points pill; the
replica HUD replaces native elements 1:1); Chapter 2 FFA about 3 (pill, points pill, bar); Relentless 4 (pill, dash
label, ultimate meter, trial timer); Finishers 4 (streak, haki / parry, finisher label, clock); One Shot Gun Game 4 persistent (pill, top-5 panel, random item, rank badge) + 1 transient quest tracker (skeptic: first pass counted 5).

**Native parts hidden**: gun game hides the native minimap (player count moved TL) `[yt:S_wS f3]`; OOGGHI swaps the bottom and top-centre modern HUD for a Chapter 1 replica `[yt:taxR thumb]`, but `[yt:taxR f1]` still shows native-style counters top-right (skeptic correction); all others keep minimap, health, quickbar, materials. Nobody puts a
persistent custom element in the centre box; the only centre items are transients (elimination banner, death-screen
trial card, pick prompt).

**Against [ref:hud-budget b] (FFA / Pit typical 1, max 3)**: The Pit confirms 1. Corrections:
- Split the row: **shooter FFA <= 2**; **ability or finisher brawler FFA <= 4**, because the meters and counters
  (ultimate, dash, haki / parry, streak) are the game's state, not decoration (Relentless D1c 45, Finishers D7 25).
- **Replica HUDs** (OG Chapter 1 / Chapter 2 look) count 0 when they replace native elements 1:1 and stay in the native
  positions of that era; count only what is added (OOGGHI adds 1).
- The heaviest HUD in the cluster belongs to the fading leader (gun game, 4 persistent + 1 transient, D7 4): consistent with the rule that over-
  budget HUDs show up in weak islands, not proof of cause [ref:hud-budget e].
- A death screen may carry one offer card in the centre (Relentless); [ref:hud-budget f rule 10] allows a centre
  popup only on death - this is that case.

## 7 Speed

| item | value | evidence |
|---|---|---|
| time to first action | not measured; guesses: The Pit 10-20 s first visit (wall + chute), < 5 s after respawn; gun game < 5 s; Relentless < 5 s | `[yt:ljR f2,f3]` (layout), (guess) |
| round length | endless in all leaders; The Pit "Automatic Build Resets" (interval not seen); Martoz builds reset every 60 s | `[yt:ljR f1]`, `[web:fortnite.gg/island/1513-6690-9481 via search]` |
| between rounds | none seen | frames |
| respawn | advertised as unlimited / instant (The Pit, isweaz); Relentless shows a RESPAWNING screen; seconds not measured | `[yt:ljR f1; qPwkg f2; pgDy f2]` |
| item / reward cadence | gun game: random item, counters read 5, 8, 14, 19, 20 -> interval >= 20 s (guess 20-30 s); Chapter 2 FFA: location change countdown "9" (interval not measured); Finishers: "ONLY FINISHERS FOR 0:29" event | `[yt:cVe4 f1-f3; S_wS f2,f3; Dkrd f3; AkWg f2]` |
| events per minute | Relentless, 3-player lobby: leader 10 -> 16 elims (rows read 10 in `[yt:lFWv f2]`, 16 in f3: confirmed); the 4:47 video span could not be re-checked because the meta files hold no video length = about 1.25 / min (unverified); filmed player 6 -> 11 = about 1 / min (calc, assumes unedited video). The Pit: filmed player 18 -> 32 elims over 7.5 min of video = about 1.9 / min (calc), but the round clock jumps (11:47 -> 12:58 -> 20:31) so the video is cut: treat as an upper bound | `[yt:lFWv f2,f3; EEhv f1-f3]` |
| min / session, sessions / day [api] | The Pit 21.8 / 1.42; Chapter 2 FFA 13.4 / 1.43; Relentless 25.4 / 1.67; gun game 21.0 / 1.22; OOGGHI 14.9 / 1.70; Martoz 15.0 / 1.59; Finishers 24.3 / 2.14; Fort World 15.4 / 1.80 | `[api]` |

The short-session OG maps (13-15 min) still reach 1.4-1.7 sessions a day; the gun game has long sessions but the lowest
repeat rate (1.22). Repeat rate, not session length, separates them (consistent with [ref:platform-data 1]).

**Stopwatch list for later** (storyboards on the PC): The Pit join -> weapon in hand -> landing in the pit; death ->
control; build-reset interval; Chapter 2 FFA location interval and what happens at the switch (teleport or storm);
Relentless spawn -> first hit, cooldown of each ability, ultimate charge time, respawn seconds, trial length (the timer read 1m 43s in one frame; a second value is unverified); gun game random-item interval and weapons per ladder; OG FFAs respawn seconds and server size;
eliminations per player per 5 min in each.

## 8 Feedback and feel

- **Hit / elimination**: native damage numbers stay on everywhere (blue "150" in Relentless `[yt:lFWv f2]`, "20" in
  Finishers `[yt:AkWg f1]`); XP accolades with a line of text ("ELIMINATION WITH FINISHER - You are that much better
  +1,398 XP", "+1,698 XP ELIMINATION X4") `[yt:AkWg f1; QiY thumb]`; gun game and Martoz add a pink "ELIMINATION!"
  banner with the victim's name just below the centre `[yt:S_wS f3; QiY thumb]`; The Pit adds nothing custom, only
  the native resource feed "x 10K" `[yt:EEhv f1]`.
- **Abilities (Relentless)**: large world VFX per ability - water geyser about 3 tiles high, ice spike fields, lava
  cracks, ragdoll knock-ups `[yt:pgDy f1,f3; lFWv f1-f3]`. The VFX are the look of the island; [ref:level-metrics 4]
  warns that runtime-spawned VFX hitch servers - how Relentless does it is not established.
- **OG feel**: old animations on a replacement character, Chapter 1 HUD replica, saturated sky; reviewers name "delay"
  as the main failure, growing with nearby players `[owner:uefn-og-movement-settings.md]`. The Chapter 1 replica puts
  health bottom-centre and the compass top-centre `[yt:taxR f1]`.
- **Sound**: titles only - keyboard-ASMR uploads of OG and Chapter 2 maps ("Aula f75 ASMR OG chapter 2 movement FFA",
  "Using OG Pickaxe animation ... Keyboard ASMR") `[yt titles: Dkrd28qU6C8, FwkcJDAnRaI]`: the OG niche is also
  consumed as a relaxing feel product. Nothing else on sound found.
- **Camera**: third person everywhere; no camera tricks seen.
- **Why fast or slow**: fast = no lobby between deaths, weapon in hand at once (gun game), drop straight into the pit
  (The Pit); slow = the big HP pools of Relentless (1,000 + 2,400 in one frame) make fights long (guess), and that is where its 45 min come from.

## 9 Meta and come-back

| island | saves / ranks | collection / quests | events and schedule | update rhythm | where it lives |
|---|---|---|---|---|---|
| The Pit | lifetime eliminations (shown in native scoreboard rows), gem currency | all weapons, a "NEW!" tag on the newest card | not seen | version 886 (2 weeks ago) -> 892 (1 day ago) `[yt:EEhv f2; ljR f2]` | HUD pill (gems), native rows (elims), world wall (items) |
| Relentless | roster of element fighters with locks | fighters to unlock; timed trial "Early Access" (1m 43s left in `[yt:pgDy f3]`; the 1m 23s value was not found in the frames the skeptic re-opened: unverified) | trial timer | live 5 days; label "Early Access" | death-screen card, BR timer, a menu icon TR `[yt:pgDy f2]`, "GO UP" world sign (purpose not seen) |
| Chapter 2 FFA | points pill (meaning not established) | not seen | location rotation | 4 days old | HUD |
| OG FFAs | rank "ZENITH 4,680" (isweaz), points | character / pickaxe wall, OG toggle (gifu); quests "Travel 1000 m / Eliminate 40 players / Play for 20 minutes" in one OG map `[yt:_wU8 f3]` | seasonal update label "(☃️ UPDATE)" (oogghi) | oogghi weekly-type label; gifu re-dress into Chapter 2 | lobby wall, phone menu (Outfit / Tools / Tag / Code / Stats) `[yt:qPwkg f3]` |
| Gun game | ranked RP tiers BRONZE I ... GOLD II (100-225 RP per tier, +10 per kill) | weekly quests 5 stages, +20,000 XP | random item | creator ships seasonal copies (WINTER / TILTED / BLITZ versions) `[api titles]` | HUD (rank BL, board TR, quest TL) |
| Finishers | eliminations, loadout, unlocks, gold saved | finishers in 6 families (anime, hero, fighting, samurai, wrestling, domain expansions), secret finishers, abilities unlocked by streaks | "ONLY FINISHERS FOR 0:29"; a seasonal finisher (Super Saiyan flight) | version 111 -> 124 between two captures | `[web:fortnite.com/@sun.pirate/9883-5619-8599 via search]`, `[yt:AkWg f1,f2]` |
| Martoz | streaks (current / best, MVP of the round) | not seen | build reset every minute | version 338 | `[web:fortnite.gg via search]`, `[yt:QiY thumb]` |

Monetization: none seen directly. Relentless's "Use this character before unlocking" can be an unlock by play or by
purchase - not established. No V-Bucks prices seen in any frame.

## 10 How it gets clipped

| format | examples (views) | thumbnail / title pattern | code visible |
|---|---|---|---|
| review / ranking long video | "I Tested Every OG Movement Map in Fortnite" 254K (4 weeks); "I Tested The 'Best' OG Fortnite Movement Maps.." 85K; "Which is the best OG movement map???" 308 | four-panel verdict thumbnail "TRASH / 10/10 / REAL / MAP" with skeleton and default skins `[yt:_wU8 thumb]` | inside the video (island pill) |
| relaxed gameplay / keyboard ASMR | "Relaxing OG movement map gameplay (Oogghi's FFA)" 10K; "This FFA Map Is Criminally Underrated..." 12.5K; Chapter 2 FFA keyboard-ASMR 18 views | gameplay still, no text `[yt:taxR thumb]`; edit overlays "CHAPTER 2 / 144 HZ / 5 likes?" + keyboard `[yt:Dkrd thumb]` | pill in the HUD |
| creator stream with code overlay | isweaz "BEST OG MOVEMENT FFA" 262-538 views | yellow-white 3D "OG MOVEMENT" + skeletons `[yt:qPwkg thumb]` | yes, big "MAP CODE : 1491-0855-8283" overlay `[yt:qPwkg f1,f3]` |
| Shorts "map with X" | "Og movement map with skin changer and emotes" 74K; "OG Movement Is Back In This Fortnite Map" 34K; "Add back OG Movement for me" 12K; "Want OG movement use this map!" 9K; "OG MOVEMENT FFA Map code: 1491-0855-8283" 5.3K | vertical crop, one line of text | code in the title |
| Shorts "secrets" | "#Finishers More secret codes..." 51K; "showing another secret code in fortnite finishers ffa" 8.5K; "HOW TO GET EVERY SECRET IN 1V1 WITH EVERY GUN" 15K (long); "...ALL GUNS & DRIVE FFA ... FIND ALL SECRETS PART 19" 4.8K | - | in the title |
| Shorts "series" | "FINISHER 14/29 - COLD" 473K (a different island, Murder Vs Survivors) `[yt:ajuM f1]`; "reasons to play turtle fights..💀" 122K | counter "14/29" in the frame | code in the overlay |
| brawler Shorts | "Can You Survive This Element Combo In Relentless Battlegrounds" 2.1K; "Fortnite relentless battlegrounds fight #tsbg #robloxfortnite" 114 | mobile crop, caption "LIKE TO BE INSANE" `[yt:GnYi thumb]` | island pill only |
| plain session videos | The Pit 13-29 views; gun game 111-113 views | key art or loading screen; Peely with revolver + "INFINITE ONE SHOT! GUN GAME" `[yt:cVe4 thumb]`; scope + "INFINITE ONE SHOT" `[yt:S_wS thumb]` | gun game code pill always on screen |

Reading: the three biggest islands of the cluster (The Pit, Chapter 2 FFA, Relentless) have almost no YouTube presence
(18-260 views per video found): their traffic is Discover, not clips. What YouTube rewards in this niche is the
**review / "is it real OG?"** format and the **secrets / collection counter** ("14/29", "every secret") - i.e. a
collection gives the clip its hook. View counts are from `yt_search.py` on 2026-11-30.

## 11 Winners vs losers inside the cluster

Numbers `[api]` unless tagged; D1c where the artefact matters.

1. **A new verb inside the FFA frame beats a rule tweak.**
   - New verb: Relentless (melee combos + element abilities) D1c 45, 45 min/day, 1.67 sessions; Finishers (finisher
     collection + parry) D1c 37 / D7 25, 52 min, 2.14 sessions; Martoz (box fights in a 6-player FFA) 39 / 26.
   - Rule tweak: 32 gun-game / one-shot islands >= 1,000/day (first pass 28), median D1 16 / D7 4 (confirmed); the leader drops 150K -> 58K in five
     days; 25 sniper islands >= 1,000/day (skeptic count, first pass 21) median D1 18 / D7 6 `[api calc]`.
   - Failed variants removed fight length: one shot = 1 HP `[yt:S_wS f3]`, so building, healing and comebacks are gone.
2. **The era word works only with the system behind it, and with a base that already retains.**
   - OG islands with a replacement-character system: OOGGHI 36 / 15, gifu 27 / 8, GON'S OG MOVEMENT 1V1 24 / 8, Chapter 2
     FFA D1c 30. Label-heavy titles: "1X1 1C1 1V1 SKIN OG MOVEMENT" 6 / 2, "ZXRKE'S FFA [OG MOVEMENT]" 16 / 4, "MOMMY BOX
     PVP - OG MOVEMENT" 5 / 1 `[api]`. Reviewers call label-only maps "fake" `[owner:uefn-og-movement-settings.md]`
     (which of these use a real system is not verified).
   - Chapter 2 FFA = gifu's retaining OG FFA (27 / 8) re-dressed into Chapter 2 in the week Chapter 2 / "Fortnite 2" is
     discussed. The title word "chapter [12]" alone: 770 islands, 9 above 1,000/day, median D1 19 [ref:platform-data 7].
3. **Updates, visibly.** The Pit 886 -> 892 in two weeks with a NEW! tag on the wall; Finishers 111 -> 124; Martoz version
   338; OOGGHI's title carries "(☃️ UPDATE)". The OG leader that collapses (isweaz OG Movement [FFA] 114K -> 18K, D7 19 ->
   3 % within the week) shows no update marker in title or frames (guess: update rhythm is one cause; Discover ending a
   test is another).
4. **Something to collect or to own makes D7.** The islands with D7 >= 20 and >= 2,000 players a day are Martoz 26
   (streaks, MVP), Finishers 25 (finishers + secret codes), Tank Royale 21 (classes; not viewed) and hive's The Circle
   20 (not viewed) `[api]`; the two that were viewed both show a collection or streak layer. The Pit shows lifetime
   eliminations and gems. The gun game has ranked RP and weekly quests but D7 4: rank is
   necessary, not sufficient - it measures, it does not give the player anything new to own.
5. **Small lobbies in system-heavy variants.** Martoz max 6 `[web:fortnite.gg via search]`; Relentless lobbies of 3 and
   8 seen; OG leaders 5-6 per server `[owner]`. The Pit had 11 players in `[yt:EEhv f1]` but 2 in `[yt:ljR f2]`, so server fill varies; the gun game 15-16. Small
   samples, no causal claim; but a replacement-character or VFX-ability system needs <= 8 (delay) `[owner]`.
6. **HUD weight follows the loser.** Gun game 4 persistent custom elements + 1 transient (D7 4); The Pit 1 (D7 10-16); Martoz 2 (D7 26). Brawlers
   need 4 because meters are the game (section 6).
7. **Theme spin-offs of a hit die; the mode spin-off lives.** thepitland: The Pit 226K, Zero Build 12.2K (20 / 10), a duplicate "The Pit™" 24.6K (16 / 8), Star Wars 59/day, Heroes 88/day, Red vs Blue 20/day. ryzenchicken: WINTER ONE SHOT
   3.7K (13 / 0), GUN GAME BLITZ 814, TILTED 514 `[api]`. A new rule (zero build) keeps an audience; a new skin does not.
8. **Copying the leader's title without its content returns nothing.** "BUILD 1V1 FFA - ALL GUNS & RIDES" (playmaps, new)
   1,637/day, D1 10; the original "CRAZY 1V1 FFA - ALL GUNS & RIDES" (hozzy, v273 per the owner's notes) 10,575/day, 25 / 9
   `[api]`, `[owner:og-rvb-build.md]`. "Battlegrounds" copies: 22-668/day, D1 0-22 (tool today).
9. **Traffic without return = a borrowed word.** Seven token / chest titles riding the Pirate Shop token event (tokens
   drop from Battle Royale chests, Creative is not named as a source `[web:gamesradar.com/shacknews.com via search]`):
   median D1c 5 / D7 1, 10 min/day; "CHEST FREE FOR ALL STAR WARS FFA TOKEN" 15,235/day, 10 / 1. "Lets Play RBLX" (the
   Roblox word) 7 / 2; "INFINITE CAR DRIVE PARKOUR FFA" (a parkour map wearing "FFA") 7 / 0 `[api]`.
10. **What the owner's FFA did against this list** `[owner:og-rvb-build.md, OGRVB_SPEC.md]`:
    - had: 1 s respawn, saved loadout, all-weapons wall, drop / ledge spawns, automatic build reset every 10 min, wall
      clock, saved gold / elims / rank, 2 custom HUD lines (within budget) - this is The Pit's skeleton (point 5 of
      section 0);
    - lacked: a claimable novelty (OG word without a system was forbidden by his own rule), a collection (no finishers,
      fighters, secrets, NEW items), an update path (fixed 29 Chapter 1 items), the fitting server size (16 in 133 x 102 m
      for a map that wanted the OG label), and restraint (winter tree, music panel, booths, skin hall, TOP PLAYERS,
      crosshair picker, podium - none seen in any leader). His fit score was 10 [ref:fortnite-fit 7.1]; the format had
      no reason to exist next to The Pit at 226K.

## 12 Blueprint for the skill

### (a) Rules

1. **Name the novelty before the arena.** An FFA pitch must change exactly one of: verb (brawler, finishers), era
   (OG / Chapter n with a real system), weapon rule, place, collection. "FFA" alone: 12,984 islands, 63 above 1,000/day.
2. **Default to a 100 + 100 HP fight with building or a parry / block verb.** One-shot (1 HP) as the main mode: median
   D1c 16 / D7 4 over 28 islands. One shot only as a timed event or side mode.
3. **Respawn setting 1 s, nothing lost on death, back in the fight <= 5 s** (human floor about 3.9 s with the elimination
   camera [owner]). No lobby between deaths; the saved loadout comes back with the respawn.
4. **Pick wall next to the drop.** Spawn zone with the wall and the drop into the arena <= 5 tiles apart; first visit to
   the fight <= 20 s (guess bound from The Pit's layout), later visits <= 5 s.
5. **Arena = one shape readable at 160 px**: a deep walled pit with a two-colour floor, a flat paved plaza with a grid
   wall, or a real chapter place. No props in the fight space; player builds or abilities are the cover.
6. **Server size by system**: plain shooter FFA 12-16 (guess: frames show 11, 2 and 15-16 players, no source for a target); OG replacement character or VFX ability kit <= 8 (5-6 on OG
   leaders, 3-8 in Relentless lobbies, 6 on Martoz).
7. **HUD**: shooter FFA <= 2 persistent custom elements (The Pit 1, Martoz 2); brawler / finisher FFA <= 4; OG replica
   HUD replaces native 1:1 and counts only its additions. The heaviest HUD seen (4 persistent + 1 transient) belongs to the fading gun game.
8. **Show one saved number in the native scoreboard rows** (lifetime eliminations, The Pit: 528 lifetime next to 18 this
   session); rank tiers optional and never the hook (gun game RP: D7 4).
9. **Give D7 a collection of >= 20 unlockables earned by play** (the threshold 20 is a guess; Finishers shows "Finisher Equipped: 32" and 6 families, collection-D7 link is correlation over 4 islands) (finishers, fighters, weapons, secrets); Finishers FFA has
   6 finisher families and secret codes (D7 25, 2.14 sessions/day); the "14/29" counter is what Shorts clip.
10. **Ship a visible update every week**: a version step plus a NEW! tag in the world (The Pit 886 -> 892 in 2 weeks,
    Finishers 111 -> 124, Martoz v338, oogghi "(☃️ UPDATE)").
11. **Use the death screen for the one offer** (Relentless: locked fighter trial; trial length not measured, "about 2 min" is a guess); never a popup during a
    fight.
12. **(guess) A server-wide change every 30-60 s keeps an endless FFA moving** when it changes where or how you fight ("NEXT
    LOCATION 9", "ONLY FINISHERS FOR 0:29"); a random item every 20 s in the corner (gun game) did not hold players.
    Intervals are (guess) until stopwatched.
13. **Era words only with the system** (CONFLICT with [ref:fortnite-fit 252]: the skill's owner decision is "start without real OG movement; claim OG rules, never OG movement"; this rule and the first Pass pitch assume the character kit is built, so they apply only if the owner overrides that decision): "OG MOVEMENT" needs a replacement character with old animations, the era HUD
    replica and the old lighting; without it the label scores as fake (D1 5-16 for label-heavy titles).
14. **Title**: novelty word first, "FFA" as the format tag, second hook in brackets, <= 5 words, <= 1 emoji
    ("CHAPTER 2 FFA [OG MOVEMENT]"); run `fn_platform.py words` on every word [ref:platform-data 8].
15. **Re-dress a retaining base, not a new one** (guess for the Chapter 2 case: same creator `gifu` is verified in the API, but that Chapter 2 FFA is a re-dress of the OG FFA is inferred, no frame or text shows it): gifu's 27 / 8 OG FFA became the 220K Chapter 2 FFA; theme spin-offs
    of an unchanged mode get 20-90 players a day (The Pit Star Wars / Heroes / RvB).

### (b) NEVER

1. Never "OG MOVEMENT", "Chapter n" or "OG" in a title without the replacement-character system behind it.
2. Never one-shot / 1 HP as the only mode of an FFA.
3. Never more than 2 persistent custom HUD elements in a shooter FFA, never a persistent element in the centre box.
4. Never an event or token word (Pirate token, chest, Star Wars) in the title of a PvP map: median D1c 5 / D7 1.
5. Never a lobby with music panels, booths, skin halls, podiums or crosshair pickers between spawn and the first fight.
6. Never decorate the fight space (trees, presents, landmark) in a pit / box FFA: the genre standard is empty.
7. Never copy a leader's title pattern without its content ("BUILD 1V1 FFA - ALL GUNS & RIDES": D1 10 vs 25).
8. Never ship a fixed weapon set with no update plan; the leader's wall changes every week.

### (c) The "one new word" slots

| keep (the frame) | change exactly one (the word) |
|---|---|
| endless FFA, 1 s respawn, nothing lost on death | **verb**: element brawler, finishers, box / turtle fights, melee |
| native shooting + building (or one native-feeling melee kit) | **era**: OG (Chapter 1), Chapter 2, Chapter 5 - with system + HUD replica + lighting |
| weapon in hand <= 5 s after respawn; pick wall at the drop | **weapon rule**: all weapons, snipers only, gun game (as mode, not identity) |
| automatic build reset, empty fight space | **place**: pit, chapter POI with rotation, Tilted-style town, ring |
| <= 2 custom HUD elements (<= 4 for brawlers), saved eliminations | **collection**: finishers, fighters, secrets, OG pickaxes |
| weekly update with a NEW! marker | - |

### (d) Pitches

- **Pass** (conflicts with [ref:fortnite-fit 252] unless the owner allows the OG character kit): "OG Chapter 1 pit for 8: a real OG movement character, Chapter 1 HUD, every elimination fills a wall of 24 OG
  pickaxes you keep." (era + collection, small server, frame kept)
- **Pass**: "Element brawler FFA for 8 on a paved plaza: punch combos, dash, block, an ultimate; after each death you may
  test one locked fighter for a short timed trial (length: guess)." (new verb, death-screen offer)
- **Fail**: "16-player winter FFA in a huge empty box with a Christmas tree, music panel, skin hall and every Chapter 1
  weapon, OG rules through island switches." Fails rules 1, 13 and NEVER 1, 5, 6: no claimable novelty (OG without a
  system), decoration in the fight space, a lobby before the fight, nothing to collect - it is The Pit minus its updates.

## 13 Fortnite fit

Native verbs and systems that carry the loop: shooting, building, editing (C1 = 3); Island Settings for free for all,
respawn time, infinite ammo and materials, siphon, fall damage off, "Keep Player Built Structures Between Rounds = Off"
or an explosive device for build resets; vending machines / item granters for the pick wall; native scoreboard rows
and resource feed; accolades for XP [ref:fortnite-fit 1-2].

Devices / Verse on top: saved eliminations and loadout (persistent `weak_map`), points / gems, a location rotation
(teleporters or barriers + timer), a random-item timer, a rank, finisher / fighter unlocks; for OG: a replacement
character with own animations (not a setting) [owner:uefn-og-movement-settings.md].

| variant | C1 verb | C2 frame | C3 screen | C4 engine | C5 proof | FFS | lowest |
|---|---:|---:|---:|---:|---:|---:|---|
| Pit-style shooter FFA (The Pit, owner's box FFA) | 3 | 2 | 2 | 2 | 1 | **10** | - |
| Gun game / one shot | 3 | 2 | 1-2 (4 persistent custom elements on the leader) | 2 | 1 | **9-10** | screen |
| OG movement FFA with replacement character | 3 | 2 | 2 (replica HUD) | 0 (own character animations + one per-player object every tick = two level-1 items) | 1 | **8** | engine: name the cost "OG character kit, <= 8 players" |
| Element brawler (Relentless) | 2 (custom melee / ability items stand in for weapons; damage and eliminations stay native) | 1 (one ability / class system) | 2 | 1 (VFX-heavy abilities; implementation not established) | 1 | **7** | frame + engine |
| Finishers FFA | 2 | 1 | 2 | 1 (own finisher animations, guess) | 1 | **7** | frame |

Scores follow [ref:fortnite-fit 6.2]; C4 for Relentless and Finishers is (guess). The cluster confirms that fit is a gate,
not a predictor: the 10s (owner's FFA, gun game) are not where the retention is; the 7s with a new verb are.

## 14 Gaps

- First 60 seconds, respawn seconds, build-reset and location intervals, trial length: not measured (3 mid-video
  frames). Stopwatch list in section 7.
- Chapter 2 FFA: one blurred 4:3 capture and one overlaid Short; its lobby, server size, weapon set and location list
  not seen. Whether its D1 holds after the Discover push: only the partial 30 Nov value (22 %).
- Relentless: how abilities and VFX are built (Verse, devices, custom items), whether "unlocking" is by play or
  purchase, server size limit, the "GO UP" area.
- FORT WORLD [WORLD PVP] (55K/day, x3.8, 1.80 sessions/day, tags "strategy, base building, board game, simulator") and
  CHEST FREE FOR ALL STAR WARS FFA TOKEN: no video found; described from metrics and title only.
- The Pit's arena size (guess 12-20 tiles per side), the exact item count on its wall, and the meaning of its timer.
- Monetization (in-island purchases) not seen in any frame.
- Island descriptions of Chapter 2 FFA, Relentless, The Pit and the gun game: not found through web search
  (fortnite.gg / fortnite.com not reachable from here).

## Verification (skeptic, 2026-11-30)

**Checked.** All [api] rows of section 2 (19 codes, one `F island` call), plus `F words` for FFA / OG / chapter / battlegrounds, title searches for "battleground" and "pit", creator codes in `islands.jsonl`, and medians for gun-game / one-shot (title regex) and sniper islands. Frames opened (17): EEhv f1, f2; ljR f1, f2; pgDy f2, f3; lFWv f2, f3; S_wS f1, f2, f3; cVe4 f1, f2, f3; Dkrd f3; AkWg f1; taxR f1 + thumb; QiY thumb; _wU8 f2, f3; qPwkg f2.

**Confirmed.** Pit: loading-screen three lines, version 886 / 892, SPAWN / SAFE ZONE capture, checkerboard + gold wall pit, down-arrow chute, 528 -> 529 row next to session elims 18 -> 19, resource feed "x 10K", gem pill "15" (ljR f2). Relentless: pill, 8 players, scoreboard 23 / 1 / 1, key hints, Dash Ready, ULTIMATE bar, 1,000 / 2,400 bars, cooldown digits, "Early Access Ending In: 1m 43s", Water Warrior TEST CHARACTER card on the RESPAWNING screen, 150 damage number, leader 10 -> 16 and filmed player 6 -> 11. Gun game: code pill, TOP 5 BY RANK, RANDOM ITEM counters 20 / 5 / 14 / 8 / 19, GOLD / BRONZE badge, elimination banner, +703 XP, no native minimap, health 1. Chapter 2: NEXT LOCATION 9, pink Chapter 2 minimap, purple TL bar, skeleton character, wood building. Finishers: 1 STREAK, Haki 7, Parry Count 0, finisher XP line. Martoz: leaderboard, MVP / streak block, ELIMINATION banner, +1,698 XP. gifu lobby wall with 3 characters and OG MOVEMENT ON/OFF card, "--" pill. isweaz loading screen (French list, code overlay). Gun-game median D1 16 / D7 4. Creator codes (gifu x2, glowvector, thepitland, ryzenchicken, oogghi, sun.pirate).

**Corrected (what -> what).**
- D1 / D7 (tool today): Chapter 2 FFA D1 53 -> 30; Relentless 62 -> 46; The Pit 26/10 -> 27/11; gun game 16/4 -> 15/4; OG Movement [FFA] 21/13 -> 24/16; Fort World 20/9 -> 16/8; Super Pit 30 -> 31; gifu 26/8 -> 27/9; BUILD 1V1 FFA 10/4 -> 11/3; chest token 10 -> 11; parkour FFA 7 -> 8; "The Pit(TM)" 15/8 -> 16/8; Battlegrounds copies D1 2-22 -> 0-22, TSB copies 2-7 -> 3-5.
- Titles with "FFA": 12,839 -> 12,984 (63 above 1,000 confirmed).
- Gun game persistent custom HUD elements 5 -> 4 (the weekly quest tracker is in only 1 of 6 frames, so transient, likely native); the heavy-HUD conclusion stands.
- OOGGHI "hides the whole modern HUD / full Chapter 1 replica": only the thumb shows it; taxR f1 still shows native-style counters top-right.
- Gun-game / one-shot island count 28 -> 32 (median unchanged); sniper 21 islands D1c 21 -> 25 islands D1 18 / D7 6.
- "3,400 effective HP": only one frame shows 1,000 + 2,400; other frames show 371 + 360 and 105 + 0, so max HP is per fighter.
- Gem pill text "0 / 15": only "15" is readable.

**Removed or marked unverified.** Trial timer value 1m 23s (not found in any frame re-opened); trial length "about 2 min" now (guess); the 4:47 video span for events per minute (video lengths missing from the meta files, which all hold HTTP 429 errors); Chapter 2 points pill "1,050" (blurred, may be 41,050); "version 886 two weeks ago / 892 one day ago" (versions seen, video ages not re-checkable); rules 6 (server size 12-16), 9 (threshold 20), 12 (30-60 s cadence), 15 (re-dress claim for Chapter 2) now carry (guess). The Pit server fill varies (11 players in EEhv f1, 2 in ljR f2).

**Conflicts with references.**
- [ref:platform-data] still lists first-pass values (Chapter 2 53/-, Relentless 62, Pit 26/10, gun game 16/4, OG Movement [FFA] 21/13); the tool returns 30, 46, 27/11, 15/4, 24/16 today. Needs the same correction there.
- [ref:hud-budget] says FFA / Pit typical 1, max 3; this report splits it (shooter <= 2, brawler <= 4) and says so in section 6.
- [ref:fortnite-fit 252] says start without OG movement and claim only "OG rules"; report rule 13 and the first Pass pitch assume a real OG character kit. Conflict now noted next to both.

**Trust: medium-high.** Numbers and HUD/frame claims are solid after correction. Weak spots: all timing claims (not measured), rules 6, 9, 12, 15 (guesses), and the retention-causation story (correlation over a handful of islands).
