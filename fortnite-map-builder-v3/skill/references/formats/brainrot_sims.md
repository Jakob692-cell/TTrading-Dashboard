# Format blueprint: Steal / collect simulators

> **Build architecture** (systems, save data, devices, Verse modules, start numbers): [[collection-sim]].
> **Read when:** gate 3 for this format - sections 11 (winners vs losers) and 12 (blueprint) first.
>
> Format blueprint of the v3 upgrade (research 2026-11-30, Epic API snapshot 23-29 Nov 2026). It was checked by a second agent (section "Verification" at the end). Re-check numbers you
> build on with `F island` (`F` = `python -I -X utf8 <skill>\scripts\fn_platform.py`). D1 of islands live under 7 days
> is inflated in plain 7-day means; the current script weights by players. Paths starting with `S/` point into the
> research workspace; frames: `references/frames/brainrot_sims/` (with [[frames/brainrot_sims/captions|captions]]); island list: [[formats/islands/brainrot_sims]].

Research file for the v3 upgrade of `fortnite-map-builder`, written 2026-11-30. Metrics = Epic data API, 7 full days
23-29 Nov 2026 via `fn_platform.py` [api]. Growth = (players Fri-Sun / Mon-Wed) / 1.38 (the platform's holiday-weekend
factor). Frames are real mid-video frames (about 25 / 50 / 75 % of each video) plus the creator's thumbnail; sizes are
read off 1280x720 frames as % of screen height (H) / width (W), +-1 point. Tags: `[yt:<id> fN|thumb]`, `[api]`,
`[web:<short>]` (sources at the end of section 14), `[ref:<file> <section>]`, `[skill:<file>]`, `[owner:<file>]`,
`(guess)` = my inference. Frames: `S/v3/frames/brainrot_sims/`, picks with captions in `.../picks/`.

Videos looked at: 21 (14 long videos + 4 Shorts downloaded for this study, 3 re-read from earlier studies' folders):
STEAL THE BRAINROT -Ry293HcVCU, W5tSOjo0jQ4, 0PcVjqJnrYE, qbvqLXxVne4 (Short), re-read 82z_cffBsJY, me4KS9lLWZA;
GO UP FOR BRAINROTS l7r4SFjhb1M, InmuJopeGV0, aZiQ6zl0aLM (Short); Steal An Egg dqBYjl6yUKk, BhDLgqAlIBA, DHP6JRhlrtc
(Short, island = guess); GROW THE BRAINROT HSJhgRmagro, re-read pW2ldHzC0Rg; MONSTER COLLECTION vUOXXNM36C0, of8m4t0Mn8E;
Fight The Brainrot UWC_fWz26R0 (5 months old); Break The Egg OHO0Zf2tV5c; STEAL THE SPRITE! WioxkBaUeJo; Score Goals
For Brainrots fxuYsNtL4AI (Short); "Steal a Verity" kj9nv-2dW7c (island not identifiable). Rejected frames are listed in
[[frames/brainrot_sims/captions|captions]]. YouTube metadata (titles, views) came from the search tool; the watch pages were blocked.

---

## 0 Answers to the lead's questions

| Question | Answer | Evidence |
|---|---|---|
| Are these really the best retainers? | Yes. GROW 66 / 66 with 216 min per player per day; GO UP 59 / 54 with 6.15 sessions a day; STEAL THE BRAINROT 450,098 players a day at 58 / 48 and 3.98 sessions. Within the cluster, the 15 islands with D1 >= 40 hold **80 %** of the cluster's daily players. | [api] |
| Exact first minute | **Not measurable here** (no first seconds in mid-video frames). What is established: you spawn into a compact walled hub where the shop stalls, the clock board and the code keypad stand together; GO UP's keypad is "next to the Upgrade Shop, just before the Brainrot zones"; STB's keypad is "at the centre of the map". Starting cash $100 is an earlier study's reading. Beat sheet in section 3, mostly (guess). | [web:dest-goup], [web:ath-stb], [skill:viral-design.md 4], [yt:InmuJopeGV0 f1] |
| World layout | STB: one red carpet lane through a green walled arena, players' glass-fronted multi-storey bases beside it, stalls and machines around it, event boards on the far wall. GO UP: hub with stalls under a facade clock board, then stacked floors you jump up to. Steal An Egg: home plot with a treadmill and nests, then themed zones where guardians sleep on eggs. GROW: a row of upgrade pedestals and a raid / battle area. | [yt:82z_cffBsJY f2], [yt:InmuJopeGV0 f1], [yt:l7r4SFjhb1M f2], [yt:dqBYjl6yUKk f2,f3], [yt:BhDLgqAlIBA f2,f3], [yt:pW2ldHzC0Rg f3] |
| What does the player do every 10 s | Walk a few metres and press interact: buy from the lane, collect a pad, use a machine, steal / hatch / upgrade. Something pays every few seconds: stacked "+$137.4 B" toasts, "+200/step" on the treadmill, "+5,000" world numbers. | [yt:-Ry293HcVCU f2], [yt:BhDLgqAlIBA f2], [yt:HSJhgRmagro f3] |
| How do steal and defend work | Steal An Egg (seen): hold interact on an egg next to a sleeping guardian ("0.8 EGG STEAL"), carry it overhead, the guardian wakes and chases, one "RUN!!" banner, a "Drop" button, a ring on the floor marks its ground. STB (seen): a "Steals" column on the leaderboard (197-200 for a top player); base slots 26-32 of 32. Defence: a red-barred gate in front of a base is visible; lock length on Fortnite **not found** (Roblox original 60 s). | [yt:dqBYjl6yUKk f2,f3], [yt:-Ry293HcVCU f1], [yt:82z_cffBsJY f2], [yt:me4KS9lLWZA f3], [ref:roblox-method.md P10] |
| Events and their schedule | A clock is always running, at three horizons. Short: STB rotates themed events of about 20 min (Honey, Magical, Dreamy, Void, Gothic, Jungle; the next one 11-40 min away; "Chill Hour" 1 h 20 m away); GROW's next raid boss in 11-13 min, fever in 2 min, 30 s battles; Monster Collection's monster pool shows a 0:30:19 change countdown (every 30 min is (guess), one reading); Steal An Egg's night every few minutes. Mid: "GUARANTEED ASCENDED 1h 49m" (GO UP), a 81-min "heaven event" (Monster Collection). Long: "DIA DE MUERTOS STARTS IN 7d", "ASCENDED SPAWN FOR EVERYONE in 1d 16h / 3d 23h", "ADMIN ABUSE 04d 12h" (Break The Egg). Weekly admin abuse with the creator in game: STB's Saturday window 13:00 UTC + 20:30 UTC wave (earlier study). | [yt:-Ry293HcVCU f1,f2,f3], [yt:82z_cffBsJY f2], [yt:pW2ldHzC0Rg f3], [yt:HSJhgRmagro f3], [yt:of8m4t0Mn8E f1], [yt:InmuJopeGV0 f1], [yt:l7r4SFjhb1M f2], [yt:OHO0Zf2tV5c f1], [skill:viral-design.md 1] |
| Offline progress | Only GROW has evidence: a 27K-view guide is titled "get stronger just by preparing properly and sleeping". STB, GO UP, Steal An Egg: **not found**. Egg hatch timers of 1 h 15 m in Steal An Egg suggest work that finishes while away (guess). | [yt:pW2ldHzC0Rg title], [yt:dqBYjl6yUKk f1] |
| Why is the genre median only D1 22 | Because "steal_collect" is two populations. 19 "X for eggs" one-verb titles: median D1 10 / D7 2, 1.2 sessions a day. 7 brainrot-skinned PvP maps: 14 / 4. 29 base-and-steal sims: 32.5 / 16. The 17 islands with >= 2 sessions a day: median D1 48 / D7 35; the 38 with < 1.5: 14 / 3. Section 11. | [api] |
| What separates leaders from thin copies | A persistent base that shows the collection + other players' bases in reach + clocks at three horizons + a live creator (admin events, codes, admin chat lines) + versions every day or two on the same skeleton. The verb and the theme are copyable and copied (Break The Egg reuses STB's HUD skeleton (logo, leaderboard, event timer, key hints, hotbar; it lacks the boost grid, event schedule list and luck block) and reaches D7 13; same skeleton, not a 1:1 HUD copy, see Verification). | section 11 |

---

## 1 One sentence

**Player's words (18 words):** "Buy or steal the best brainrots, put them in your base, they make money, rebirth, catch the event."

**Leaders' title pattern:** `<VERB> <THE|AN|FOR> <TREND NOUN>`, 2-4 words, all caps or title case, no brackets: STEAL THE
BRAINROT, GO UP FOR BRAINROTS, GROW THE BRAINROT, Fight The Brainrot, Steal An Egg, MONSTER COLLECTION 🎲 [api]. The verb
names the 10-second action; the noun names the collectible. "for brainrots" titles retain (6 islands, median D1 44),
"for eggs" titles do not (19 islands, median D1 10) [api] - the difference is the base loop behind the title, not the
word (section 11). Only one leader carries an emoji (🎲 = rolling); none carries a version or bracket tag.

---

## 2 Reference islands

| code | title | creator | players/day | min/player/day | min/session | sessions/day | D1 | D7 | growth vs platform | study |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---|
| 3225-0366-8885 | STEAL THE BRAINROT | ferins | 450,098 | 99.6 | 25.0 | 3.98 | 58 | 48 | x1.25 | **FIRST** |
| 7875-7934-3852 | GO UP FOR BRAINROTS | ferins | 215,121 | 121.1 | 19.3 | 6.15 | 59 | 54 | x1.11 | **FIRST** |
| 0017-2877-1308 | GROW THE BRAINROT | takuman_kamikz | 55,317 | 215.5 | 55.4 | 3.80 | 66 | 66 | x0.77 | **FIRST** |
| 6898-9449-5160 | Steal An Egg | gargantuaa | 140,245 | 56.5 | 24.7 | 2.32 | 46 | 32 | x0.84 | owner's format |
| 6980-2761-9936 | Fight The Brainrot | neverty7 | 46,240 | 72.9 | 21.1 | 3.64 | 61 | 47 | x1.50 | |
| 9597-0931-6909 | MONSTER COLLECTION 🎲 | omtxeniki | 29,690 | 135.5 | 48.9 | 2.80 | 63 | 50 | x1.50 | |
| 7672-1003-7237 | Brainrot Card Tycoon | pwr | 4,347 | 70.9 | 34.9 | 2.06 | 55 | 39 | x0.85 | |
| 1499-6977-1308 | STEAL THE DINO | nbrstudios | 2,663 | 56.7 | 18.9 | 3.06 | 49 | 39 | x0.93 | |
| 5580-1238-2267 | STEAL THE OIL TYCOON | vysenatycoon | 1,914 | 94.4 | 39.7 | 2.42 | 49 | 41 | x0.90 | |
| 4554-4413-1515 | FRUITS VS BRAINROTS | pandvil | 7,074 | 57.6 | 18.2 | 3.27 | 46 | 35 | x1.25 | |
| 7411-3894-4219 | Steal A Verity | dopify | 7,246 | 69.4 | 28.3 | 2.49 | 46 | 30 | x0.94 | |
| 6115-4313-4291 | Steal a Verity | ripstu | 6,431 | 34.1 | 24.6 | 1.26 | 12 | 3 | x0.14 | same title, loser |
| 8440-2283-1538 | Break The Egg | smuti | 6,737 | 54.8 | 31.1 | 1.76 | 36 | 13 | x0.91 | skeleton copy |
| 4220-9404-7987 | Sprite Garden | epicgames | 39,614 | 11.1 | 9.2 | 1.21 | 14 | 9 | x0.88 | Epic's own |
| 1228-7329-7095 | PET SHOP TYCOON | octago | 17,962 | 46.7 | 30.2 | 1.37 | 15 | 6 | x0.21 | fading |
| 3709-2906-3605 | STEAL THE SPRITE! | arete_lab | 10,842 | 20.7 | 14.2 | 1.49 | 15 | 5 | x0.46 | loser (video) |
| 5591-8860-8656 | RED VS BLUE VS BRAINROTS 🔴🔵 | bulpo | 9,446 | 25.5 | 19.8 | 1.29 | 13 | 2 | x1.07 | theme-only PvP |
| 8634-8718-1637 | Duo Brainrot Box PvP - Box Fights | brainrots | 9,822 | 20.6 | 17.3 | 1.22 | 13 | - | new (4 d) | theme-only PvP |
| 5032-4212-6706 | STEAL THE BRAINROT EGG | kro20 | 17,430 | 34.9 | 25.2 | 1.47 | - | - | new (2 d) | new riser |
| 2426-9844-3124 | Steal A Present | piller | 2,808 | 35.8 | 28.1 | 1.38 | 24 | - | new (3 d) | new riser |
| 6059-2849-7409 | +1 Kick Power For Egg 9091 3167 | wawa1v1 | 8,160 | 17.7 | 15.1 | 1.12 | 7 | - | x3.17 | no return |
| 3091-7155-7191 | STOP THE EGG 🥚 | maco | 5,043 | 15.9 | 12.6 | 1.22 | 5 | 1 | x5.26 | no return |
| 4716-5682-4385 | DROP FOR EGGS | numberstudiofn | 4,717 | 28.5 | 24.0 | 1.19 | 9 | 2 | x0.80 | no return |

All rows [api]; creators from `islands.jsonl` [api].

**Study first, in this order:**
1. **STEAL THE BRAINROT** - the format's grammar at the largest scale on the platform: lane + base + steal + rebirth +
   machines + event clock + codes keypad + weekly admin show, and the densest HUD that still works (section 6).
2. **GO UP FOR BRAINROTS** - same creator, same economy, but the fetch verb is native movement (jump to higher floors
   where rarer creatures spawn) [web:dest-goup]; it has the highest repeat rate in the cluster (6.15 sessions a day).
   Proof that the skeleton takes a new verb.
3. **GROW THE BRAINROT** - the come-back architecture: creatures level up on pedestals (Lv / HP / ATK), raid boss
   every ~15 min (guess from two countdowns), fever, login stamp, trades, a creator who types live messages into the
   game, version 251 -> 253 in the videos, and a claim of growth while you sleep [yt:pW2ldHzC0Rg f3, title],
   [yt:HSJhgRmagro f1,f2].
Steal An Egg is fourth only because the owner already built this variant (BSE): read it for the carry / guardian verb.

---

## 3 First 60 seconds

Honest state: no video here shows the first seconds of a fresh join; all timings below are (guess) unless tagged.

| Window | Beat | Evidence |
|---|---|---|
| 0-5 s | Loading screen: island name, creator, 2 tips that teach the loop in one line each (seen on the loser Steal the Sprite: "FIND CHESTS ON THE ISLAND FOR RARE SPRITES!", "HOLD YOUR JUMP BUTTON TO TELEPORT TO YOUR BASE!"). For the leaders: not seen. | [yt:WioxkBaUeJo f1] |
| 5-10 s | Spawn in the hub, in view: shop stalls with awnings (UPGRADE SHOP, VIP, PREMIUM SHOP, COLLECTION), a facade board of clocks, the first coloured floor blocks / arches (GO UP); the red lane with walking price-tagged creatures, your empty base with its sign, machines (STB). | [yt:InmuJopeGV0 f1], [yt:82z_cffBsJY f2] |
| 10-30 s | First buy from the lane with the starting cash; cash starts at $100 (earlier reading). An early-game frame shows $10.8 K and "CASH MULTI: x7" on a rebirth sign. | [skill:viral-design.md 4], [yt:me4KS9lLWZA f2] |
| 30-60 s | The creature walks to / stands in your base and earns; a green floor pad shows "Collect $16.2K" - walk over it. | [yt:me4KS9lLWZA f3] |
| 60-180 s | First steal attempt or first theft from you; first event timer read; first code typed at the keypad (the keypad is placed on the spawn-to-zone path in GO UP). | [web:dest-goup] (keypad position); rest (guess) |

**First screen (guess from hub frames):** a bright walled hub, nothing between the player and three things to press,
and a board that says something good happens in under 15 minutes ("STARTS IN 10m 35s") [yt:InmuJopeGV0 f1].
**Seconds to the first real action:** not measured; the hub layout puts a stall within about 15-25 m of the spawn
(guess from the frame's depth: stalls stand on the near side of a 2-3-tile plaza) -> about 3-5 s on foot at 5.48 m/s
[ref:level-metrics-and-speed.md 2].

---

## 4 Core loop and rules

**Verbs (the hand):** walk, press / hold interact, carry, jump (GO UP), run on a treadmill (Steal An Egg), swing a
pickaxe / slap (STB hotbar shows a glove and a pickaxe; Steal An Egg slot 1 is "PICKAXE"; Fight The Brainrot hotbar
"Slap / Slot Changer / Speed / Jump / Respawn") [yt:-Ry293HcVCU f1], [yt:dqBYjl6yUKk f3], [yt:UWC_fWz26R0 f2].
No shooting in any leader.

**Loops as observed:**
- **STEAL THE BRAINROT:** buy a creature from the red lane (its label shows rarity, $ per s and price) -> it stands in
  your base and earns -> collect on a pad -> buy better, or take one from another player's base -> machines (ETERNAL /
  ADMIN MACHINE) and luck tiers raise rarity -> rebirth (top players show 20 rebirths, luck 700, Tier 13) and repeat
  with a multiplier ("CASH MULTI: x7") [yt:-Ry293HcVCU f1], [yt:82z_cffBsJY f2], [yt:me4KS9lLWZA f2,f3],
  [yt:qbvqLXxVne4 f1]. Base capacity is a number on the HUD: "BASE SLOTS 26/32", "30/32" [yt:-Ry293HcVCU f1],
  [yt:82z_cffBsJY f2]. The official description in search: "buy brainrots, let them earn money in your base, steal
  better ones from other players" [web:ath-stb].
- **GO UP FOR BRAINROTS:** jump between stacked platforms to higher floors where rarer brainrots spawn -> bring them
  to the base -> sell / earn -> buy jump upgrades -> higher floors [web:dest-goup]. HUD stats are rebirths, jump
  ("980 / 50") and cash per s; leaderboard columns Rebirths / Jump / Cash/s [yt:InmuJopeGV0 f1], [yt:l7r4SFjhb1M f2].
  Falling or hazards cost something: a revive prompt appears on death and a creator video is titled "Took 2 Revives but
  FINALLY" [ref:hud-budget.md (a)], [yt:KpRZZYzsZ2k title via search].
- **Steal An Egg:** train on the treadmill ("+200/step") -> speed stat rises (23.47M -> 35.35M between two frames) ->
  run into a zone, hold interact on an egg beside a sleeping guardian -> carry it home while the guardian chases ->
  the egg hatches on a timer ("Egg 01m14s", "01h15m") into a pet that earns -> upgrade treadmill (Level 7 > 8 costs
  "104.77B / 2T Gold") and base [yt:BhDLgqAlIBA f2,f3], [yt:dqBYjl6yUKk f1,f2,f3]. The island's own text: steal eggs
  from pets, hatch eggs, earn money from pets, upgrade treadmill and base, train on the treadmill for speed
  [web:fn-sae snippet].
- **GROW THE BRAINROT:** creatures stand on pedestals and level to "Lv:MAX" (HP 1,465,000 / ATK 1,465,000 shown per
  creature), each pedestal has an upgrade arrow; a "TO BATTLE" sign, 30-second battles, a raid boss on a countdown,
  eggs on a checkerboard field, inventory 30-52 / 70 [yt:pW2ldHzC0Rg f3], [yt:HSJhgRmagro f2,f3].
- **MONSTER COLLECTION 🎲:** roll (dice button with an "ON" auto toggle) -> monsters with odds labels ("1/6.2Ud",
  "1/127.6DD") appear -> fuse at the fusion machine (BONUS signs) -> upgrade / shop / rebirth / index from a bottom bar;
  the monster pool on a world board shows a change countdown of 0:30:19 (cadence (guess)) [yt:of8m4t0Mn8E f1,f2]. Boss battles arrive in admin events
  [yt:of8m4t0Mn8E title].

**Loop length:** one buy-earn-collect lap is seconds to a minute (guess); a session is 19-55 min [api]; rebirth
cadence: not measured.
**Round / win condition:** none. No rounds in STB, GO UP, Steal An Egg or GROW (no round counter seen). Fight The
Brainrot's leaderboard shows "ROUND 01/100" [yt:UWC_fWz26R0 f1] - an endless session using the round counter (guess).
The "win" is the leaderboard row (cash, rebirths, steals) and the rarest creature.
**Respawn:** a "RESPAWN" item sits in STB's and Fight's hotbar (self-respawn as a menu item) [yt:W5tSOjo0jQ4 f1],
[yt:UWC_fWz26R0 f2]; GO UP shows a revive prompt on death [ref:hud-budget.md (a)]. Respawn time: not measured.
**What keeps weak players in:** losses are small against an income that never stops; event luck and codes hand out
rares to everyone ("ASCENDED SPAWN FOR EVERYONE", code-spawned rares; a Monster Collection video caption says that
this time even players who missed "the fateful minute" were sure to get the new monster) [yt:l7r4SFjhb1M f2],
[web:ath-stb], [yt:vUOXXNM36C0 f3]; "Invite friend: each friend = 20 % cash boost" (Break The Egg) [yt:OHO0Zf2tV5c f3].
**How a new player learns:** by world text - every object carries its name, rarity, rate and price; floor text says
"Collect"; signs say SHOP / UPGRADE SHOP / REBIRTH; Fortnite's key-hint list shows 4-6 custom actions
[yt:82z_cffBsJY f2], [yt:l7r4SFjhb1M f2], [yt:-Ry293HcVCU f1]. No tutorial panel seen in any leader frame. Brainrot
Card Tycoon shows a tutorial tracker early [ref:hud-budget.md (a)].

---

## 5 Layout and look

| Island | Shape and size | Spawn and layout | Cover / props | Palette (approx hex from frames) | Sky and light |
|---|---|---|---|---|---|
| STEAL THE BRAINROT | One walled rectangular arena; perimeter wall ~2 storeys of brown panels; central red lane; bases as 2-3-storey glass-front display blocks on both sides (guess: arena ~25 x 15 tiles, 128 x 77 m) | lane in the middle, machines and stalls between lane and bases, boards on the far wall | no cover; dense stalls, machines and walking creatures; floor = flat grass | carpet #E50005, grass #069803-#12BD0F, wall #A16B5D, base white / glass, money #55AE27 | clear noon, light-blue sky, short shadows; events re-skin it (Void: purple sky and floor) [yt:W5tSOjo0jQ4 f1] |
| GO UP FOR BRAINROTS | Hub plaza + castle-like grey facade + stacked coloured floor blocks and glowing arches; upper floors are open platforms (one frame: floating islands with pink trees) | hub with 5 stalls + keypad on the way to the zones [web:dest-goup] | open platforms, few props, big creatures | lime floor #0DC505, cyan #10CBE0, magenta #BB26E5, stone #8D8E9E, pale sky #B6D5E7 | bright, flat, near-white sky on high floors [yt:l7r4SFjhb1M f2,f3] |
| Steal An Egg | Home plot (grass, wooden fences, treadmill, nests) + themed zones (underwater / luminous with teal floor, desert, jungle) | home -> zone by running; zones have guardian rings on the floor | fences, nests, stalls (SELL, Speed Shop, Trails Shop), leaderboard board "MOST MONEY/S" | grass lime, fence magenta / cyan blocks; zone teal #3A8E90 and deep blue #083388 | bright day + a night cycle ("in 3m 4s") [yt:dqBYjl6yUKk f3] |
| GROW THE BRAINROT | Low-poly faceted walls in blue / red / yellow, checkerboard battle floor, pedestal row | not seen | pedestals, machines, boards | magenta floor #CD3CCD, purple sky #6B008E (event skin), checker beige / brown | event skies change the whole palette [yt:HSJhgRmagro f2,f3] |
| MONSTER COLLECTION | Flat lime field, teal walls with gold trims, machine stations | not seen | machines, a world odds board | lime #98F137, teal #0B889A, coin gold #ECCC33 | bright, flat [yt:of8m4t0Mn8E f1] |
| Loser: STEAL THE SPRITE! | Battle Royale-style open terrain: grass field, trees, rocks, stairs to nowhere | not seen; "hold jump to teleport to your base" tip implies the base is far | chests scattered in the field | dark olive grass #44552D, purple night sky #542EB5 | dusk / night [yt:WioxkBaUeJo f2,f3] |

**Materials:** smooth plastic and flat colour, voxel creatures, glossy rarity effects (rainbow / galaxy / "Ascended"),
no realistic textures in any leader [yt:l7r4SFjhb1M f2], [yt:dqBYjl6yUKk f3]. The loser uses Fortnite's realistic BR
terrain [yt:WioxkBaUeJo f3].
**What makes it recognisable at 160 px:** one giant glossy creature with a floating rate label, the red lane on green
(STB), the floating "$ per s" numbers. In thumbnails: the creature + a rainbow or green rate number ("TREX EGG
$89,121Sp/s"; "Gorlock Forbidden $4.5Qi/s LVL 201") [yt:BhDLgqAlIBA thumb], [yt:l7r4SFjhb1M thumb].
**Size:** no leader frame allows a tile count; the STB arena estimate above is (guess). Rule from the metrics file:
first interactable inside ~15 m in view [ref:level-metrics-and-speed.md 2].

---

## 6 HUD

All leaders hide Fortnite's health, minimap, quickbar, build bar and resources [ref:hud-budget.md (b)]; confirmed again
in every leader frame here. The one loser with video keeps the whole native combat HUD [yt:WioxkBaUeJo f3].

**STEAL THE BRAINROT** [yt:-Ry293HcVCU f1,f2,f3], [yt:W5tSOjo0jQ4 f1], [yt:82z_cffBsJY f2]

| element | 3x3 position | size (% H) | native / custom | text |
|---|---|---|---|---|
| logo | TC | 6.7 (10.5 % W) | custom | STEAL THE BRAINROT (rainbow letters) |
| event timer | TL | title 2.5 + time 3 | custom | "HONEY EVENT: 10:45" |
| leaderboard | TR | 6 (31 % W), 1 row | custom | # / Player Name / Rebirths / Steals / Luck / Cash; "Luck Tier - 13", "BASE SLOTS: 26/32" |
| event schedule | MR | 3 entries, 2.6 + 1.5 each | custom | "HONEY EVENT ENDS IN 10m 46s / CHILL HOUR STARTS IN 1h 20m 45s / MAGICAL EVENT STARTS IN 11m 15s" |
| boost grid | BR | 20 (13 % W), 15 icons | custom | "4x / 8x" + mm:ss under each |
| luck + tier + money | BL | money 4.7 (15 % W) | custom | clover "700 +70", "TIER-13", "$281.7 Sp" |
| gain toasts | BL above money | 2 each, stacked 3 | custom, transient | "+$137.4 B / +$68.7 B" |
| hotbar | BC | 8.3 (37 % W), 7-8 slots | custom | glove, pickaxe, boots, arrow, device, book, trophy (+ RESPAWN skull, ghost in another capture) |
| key hints | ML | 5 x 1.4 | native widget | OPEN INVENTORY / USE / Q OPEN PREMIUM SHOP / NEXT ITEM / PREVIOUS ITEM |
| interact prompt | C | 3 | native | "E ETERNAL MACHINE" |
| XP accolade | TC-C | small | native | "+1,363 XP BRAINROT PURCHASED" |

Custom groups: 8 persistent (logo, event timer, leaderboard, schedule, boosts, money block, hotbar, + key hints as
native). Same count as the hud_top study (8 / ~38 items) [ref:hud-budget.md (d)].

**GO UP FOR BRAINROTS** [yt:InmuJopeGV0 f1,f2,f3], [yt:l7r4SFjhb1M f1,f2] (a face-cam covers the top-left timer and half the leaderboard in InmuJopeGV0 f1 and l7r4SFjhb1M f2; the 2-row leaderboard and the TL timer are read from other frames and are not re-verified)

| element | 3x3 | size (% H) | native / custom | text |
|---|---|---|---|---|
| logo | TC | 6.5 (12.5 % W) | custom | GO UP FOR BRAINROTS |
| event timer | TL | 2.5 + 3 | custom | "FAIRY EVENT: 18:22" |
| leaderboard | TR | 12 (27 % W), 2 rows | custom | Player Name / Rebirths / Jump / Cash/s |
| event signs | MR | 2 entries, 2.5 each | custom | "RADIOACTIVE EVENT in 10m 36s / ASCENDED SPAWN FOR EVERYONE in 1h 49m 35s" |
| stats panel | BL | 9 (15 % W); cash text 2.5 | custom | rebirths 75, jump 980 / 50, "$134 Oc", "40x", "$415 Sx/s" |
| hotbar | BC | 7 (47 % W), 10 slots | custom | shop crate, hand, card, 7 empty |
| key hints | ML | 5 x 1.4 | native | TOGGLE JUMP / OPEN INVENTORY / USE / NEXT ITEM / PREVIOUS ITEM |
| boost icon | BR | 4 | custom | wave icon "05:34" |
| inventory (on demand) | C modal | ~85 (65 % W) | custom | INVENTORY grid of cards + EQUIPPED row, red X |

Custom groups: 7 persistent. Money is small here (2.5 % H inside a panel), not the hero number.

**Steal An Egg** [yt:dqBYjl6yUKk f1,f2,f3], [yt:BhDLgqAlIBA f2,f3] (letterboxed recordings; % of the full 720)

| element | 3x3 | size (% H) | native / custom | text |
|---|---|---|---|---|
| logo | TC | 7.5 (8 % W) | custom | STEAL AN EGG |
| Shop / Index (+ x2 Speed) buttons, gear | ML | 4.6 each (10 % W) | custom | "Shop/Index/Settings" caption with a key glyph |
| Eggs / Pets buttons | MR | 6 each | custom | F4 "Eggs/Pets", badge "6" |
| speed + money | BL | 5 each | custom | sneaker "2.71B", "$7.46T" |
| event pill | BR | 12 (22 % W) | custom | "Find Luminous Eggs! ENDS IN 00d:00h:47m:33s" / "Event Soon!" |
| night timer | BR | 3.5 | custom | cloud-moon "in 3m 4s" |
| hotbar | BC | 5, 3 slots | custom | PICKAXE / 2 / 3, "Unequip" |
| camera zoom hint | TR | 2 | custom | "Zoom 2/5" |
| hold prompt | C | 6 | native | "0.8 EGG STEAL" |
| carry state | TC + BC | "RUN!!" 8 (17.5 % W); "Drop" 6 (9 % W) | custom, transient | replaces Shop / Index / money while carrying |

Custom groups: 8 in normal state, **4 in carry state**. The HUD is state-dependent - nobody else in the sample does this.

**GROW THE BRAINROT** [yt:HSJhgRmagro f2,f3], [yt:pW2ldHzC0Rg f3] (Japanese client)

| element | 3x3 | size (% H) | native / custom | text |
|---|---|---|---|---|
| Fortnite watermark | TC | 2 | native | "takuman_kamikz 0017-2877-1308 version 251 / 253" |
| Favourite / Like pills | TC | 4 (15 % W) | custom | "お気に入り / いいね" |
| leaderboard | TR | 9 (23 % W), 4 rows | custom | player / rebirths / (defeats, guess) / trades received |
| raid / battle / fever clocks | TL-ML | 4-6 per line | custom | "next raid boss in 11:27", "battle time 0:30", "fever in 2:19" |
| 4 stat pills | ML | 3.3 each (8.5 % W) | custom | 34 / 12.88Qa / 132.2M / 268.4K |
| pet portrait | ML | 12 | custom | "Lv.5" |
| event timers | MR | 3 + 2 | custom | "PIRATE 1:12", "ends in 0:01:21" |
| SKIP buttons + boosts | BR | 6 | custom | SKIP x2 with timers, 200x / x2 / 20x with timers |
| hotbar | BC | 7 (33 % W), 8 slots | custom | pickaxe, bags, skull, hat, ghost |
| inventory count | BL | 4 | custom | "インベントリ 30/70" |
| admin message | TC | 3, two lines | custom, transient | "TAKUMAN: It's an incredible bonus time for just 2 minutes!!" (Japanese + English) |

Custom groups: 9-10.

**MONSTER COLLECTION 🎲** [yt:of8m4t0Mn8E f1,f2,f3]: party list TL (2 rows, 6 % H), leaderboard TR (12 % H, 25 % W),
4 currency rows ML (5 % H each), dice counters above the bar, a 7-button labelled bar BC (12.5 % H, 57 % W) with
controller glyphs to select (RB / R1) and confirm (RT / R2), potion timers BL, event panel BR ("天国イベント", luck
x1000, bonus 27 %). Custom groups: 7.

**Loser STEAL THE SPRITE!** [yt:WioxkBaUeJo f2,f3]: native health / shield, quickbar, materials, team portraits all
on; custom: "SPRITE EVENT IN 02:23" banner TC (5.5 % H, 34 % W), "TREASURE EVENT IN 08:16" TL, a level badge with
XP bar TL, sprite currency TL, quest tracker MR, and a transient "TREASURE EVENT IN 08:15" banner of 12.5 % H x 52 % W
at y 17-29 %. Custom groups: 5 + 1 transient over a full combat HUD.

**Skeleton copy Break The Egg** [yt:OHO0Zf2tV5c f1,f2,f3]: logo TC, leaderboard TR (Rebirths / Strength / Cash), event
TL ("ATLANTIS EVENT ACTIVE 08m 43s / ADMIN ABUSE 04d 12h 08m 44s"), key hints ML, multiplier + strength + cash + slots
BL, hotbar BC, "NIGHT IN 3:19" BR, world "PLAYTIME MILESTONES 3 MINUTES" boards. 7 groups - STB's skeleton - at D7 13.

**Custom count per island:** STB 8, GO UP 7, Steal An Egg 8 (4 while carrying), GROW 9-10, Monster Collection 7,
Break The Egg 7, Steal the Sprite 5 + full native HUD.

**Against the budget in hud-budget.md** (sim <= 8 groups and <= 20 items; 38 only for an event-driven sim): STB, GO UP,
Steal An Egg and Monster Collection sit on 7-8; GROW is over at 9-10 and is the best retainer on the platform. All keep
the centre free except the native interact / hold prompt. **Corrections to the budget:**
1. **The hero number is not always money and not always big.** STB money 4.7 % H, Steal An Egg 5 %, but GO UP's cash is
   2.5 % H inside a stats panel and GROW's is a 3.3 % H pill. Rule 5 should read: "one primary number may be larger";
   GO UP's primary number is jump (the verb's stat).
2. **State-dependent HUD is a leader pattern.** Steal An Egg drops shop / index / money while carrying and shows only
   "RUN!!" + "Drop". Count the budget per state; the action state should carry <= 4 groups.
3. **Rule 11 (no clickable side buttons) is too strict.** Two working no-cursor answers exist: key-glyph button stacks
   (Steal An Egg [ref:hud-budget.md (d)]) and a bumper-navigated labelled bar with controller glyphs (Monster
   Collection). Allow either when the glyphs are drawn on screen.
4. **The identity slot can hold a support ask.** GROW puts Favourite / Like pills top-centre under Fortnite's own
   watermark; GO UP and Steal An Egg put "SUPPORT! FAVORITE & RECOMMEND" / "SUPPORT! SAVE & LIKE" on world signs
   [yt:InmuJopeGV0 f1], [yt:dqBYjl6yUKk f1]. Allowed: one support ask, on a world sign or a small pill, never a popup.
5. **Admin message line** (creator types to everyone, top-centre, 2 lines, bilingual) is a 13th element type, transient
   [yt:HSJhgRmagro f1,f2].

---

## 7 Speed

| Measure | Value | Evidence |
|---|---|---|
| Time to first action | not measured; stall in view at spawn (guess 3-5 s) | [yt:InmuJopeGV0 f1] |
| Round length | no rounds | frames |
| Between rounds | none | - |
| Respawn | not measured; self-respawn hotbar item (STB, Fight), revive prompt (GO UP) | [yt:W5tSOjo0jQ4 f1], [yt:UWC_fWz26R0 f2], [ref:hud-budget.md (a)] |
| Reward cadence | toasts stacked 3 at a time by the money (STB); "+200/step" per treadmill step and "+1K" pops (Steal An Egg); "+5,000 / +100" world pops (GROW) - interval not measured | [yt:-Ry293HcVCU f2], [yt:BhDLgqAlIBA f2,f3], [yt:HSJhgRmagro f3] |
| Steal action | hold interact, radial showing "0.8" (guess: seconds left of a short hold) | [yt:dqBYjl6yUKk f3] |
| Hatch | one egg 1 m 14 s, another 1 h 15 m | [yt:dqBYjl6yUKk f1] |
| Battle / bonus windows | GROW battle 30 s, bonus time 2 min, fever every few minutes (2:19 to next) | [yt:pW2ldHzC0Rg f3], [yt:HSJhgRmagro f1] |
| Event cadence | STB themed events ~20 min long (timer 19:40 at start), next start 11-40 min away; GROW raid boss every ~12-15 min (guess from 11:27 and 12:50); Monster Collection pool change countdown 0:30:19 (cadence (guess)); Steal An Egg night every few min, events ~1 h | section 0 tags |
| Long clocks | 1 h 49 m guaranteed spawn; 1-4 day "for everyone" spawns; 7 d themed event; 4 d 12 h admin abuse | [yt:InmuJopeGV0 f1], [yt:l7r4SFjhb1M f2], [yt:82z_cffBsJY f2], [yt:OHO0Zf2tV5c f1] |
| Event spike | peak CCU / mean daily players: Fight 1.37, Monster Collection 1.31, GO UP 1.16, GROW 0.99, STB 0.90; cluster D1 >= 40 median 0.38; D1 <= 12 median 0.07 | [api] |
| Minutes per session / sessions per day | STB 25.0 / 3.98; GO UP 19.3 / 6.15; Steal An Egg 24.7 / 2.32; GROW 55.4 / 3.80; Fight 21.1 / 3.64; Monster Collection 48.9 / 2.80 | [api] |

**Stopwatch list for later:** join -> control; control -> first purchase; lane spawn interval and walk time of a lane
creature; collect-pad payout interval; base lock duration and cooldown (STB); steal hold time and carry distance home
(Steal An Egg, STB); guardian wake-up and chase speed vs player speed; hatch time of the first three eggs; time to first
rebirth for a free player; GO UP seconds per floor at the starting jump; death -> control; event length and gap over
one full evening; admin-abuse start time vs Discover peak; number of "+X" events per minute in minute 1, 5, 20.

---

## 8 Feedback and feel

- **Reward feedback:** stacked "+$X" toasts above the money counter (3 visible at once) [yt:-Ry293HcVCU f2]; large
  floating "+200/step" and "+1K" in the world at the treadmill [yt:BhDLgqAlIBA f2]; "+5,000" world pops at collection
  points [yt:HSJhgRmagro f1,f3]; Fortnite's native XP accolade on a purchase ("+1,363 XP BRAINROT PURCHASED")
  [yt:-Ry293HcVCU f3].
- **Rare feedback:** lightning and glow at the machine as a rare appears [yt:-Ry293HcVCU f2]; rarity words with colour
  ("Secret", "Eternal", "Ascended", "Forbidden") and glowing / galaxy materials on the creature [yt:l7r4SFjhb1M f2],
  [yt:qbvqLXxVne4 f3]; odds shown as "1/6.2Ud" over a monster - the odds are the spectacle [yt:of8m4t0Mn8E f1].
- **Threat feedback (steal):** the guardian's "ZZZ" sign while asleep, a red / green ring on its ground, "RUN!!" banner,
  a pink line while carrying [yt:dqBYjl6yUKk f2,f3].
- **Sound:** not observable from frames; no title mentions it. Not found.
- **Camera:** third person; Steal An Egg adds 5 zoom levels ("Zoom 2/5") [yt:dqBYjl6yUKk f2,f3].
- **Movement:** speed and jump are the upgrade stats (Steal An Egg speed 2.71B; GO UP jump 980-1000); STB's hotbar holds
  speed boots [yt:dqBYjl6yUKk f3], [yt:l7r4SFjhb1M f2], [yt:-Ry293HcVCU f1]. How a stat of billions maps to the real
  movement speed: not found (guess: tiers of a movement modulator).
- **Why it feels fast:** every few metres there is something to press, every few seconds a number grows, a clock
  under 15 minutes is always on screen. Nothing makes the player wait in a lobby. (synthesis)

---

## 9 Meta and come-back

| System | Where it lives | Evidence |
|---|---|---|
| Save / persistence | everything (cash in Sp / Oc / Qi, rebirths 20-100, collections) carries across sessions | numbers in all frames; [ref:fortnite-fit.md 2] persistence 4 x 256 KB |
| Rebirth + multiplier | leaderboard column, "CASH MULTI" world sign, rebirth stall / button | [yt:me4KS9lLWZA f2], [yt:-Ry293HcVCU f1], [yt:of8m4t0Mn8E f1] |
| Luck tier | HUD (clover 700, TIER-13), machines | [yt:-Ry293HcVCU f1] |
| Index / collection | hotbar book (STB), Index button (Steal An Egg), 図鑑 button (Monster Collection), COLLECTION stall (GO UP) | frames |
| Shops | world stalls (SHOP, UPGRADE SHOP, SPEED SHOP, TRAILS SHOP, SELL) + one premium shop on a key ("Q OPEN PREMIUM SHOP") | [yt:82z_cffBsJY f2], [yt:InmuJopeGV0 f1], [yt:BhDLgqAlIBA f3] |
| Events | HUD timers + world boards | section 0 |
| Codes | keypad device in the hub / map centre; codes give luck, cooldown skips, direct rare spawns; some expire in 48 h | [web:ath-stb], [web:dest-goup], keypad modal [yt:OHO0Zf2tV5c f2], "CODES" stall [yt:kj9nv-2dW7c f1] |
| Daily | "LoginStamp" board with a gift (GROW); "PLAYTIME MILESTONES 3 / 5 / 8 MINUTES" boards (Break The Egg) | [yt:pW2ldHzC0Rg f3], [yt:OHO0Zf2tV5c f1,f2,f3] |
| Social | leaderboards with steals / trades; Grow's trade column; invite-friend +20 % cash per friend (Break The Egg); party list (Monster Collection) | frames |
| Live creator | admin abuse (creator in game, server-wide luck "1,000x"), admin chat lines in the HUD | [yt:HSJhgRmagro f1,f2], [yt:aZiQ6zl0aLM f1-f3] |
| Update rhythm | GROW version 251 (video 5 d old) -> 253 (2 d old); GO UP "v300" on 2026-11-21; leaders 7.5-11.8 versions a week (unverified: figure not found in viral-design.md) | [yt:pW2ldHzC0Rg f3], [yt:HSJhgRmagro f2], [owner:fortnite-market-research.md], [skill:viral-design.md 6] |
| Monetization seen | "[VIP]" tag on leaderboard names, VIP stall, premium shop, "x2 Speed" button (Steal An Egg, guess paid), skip buttons (GROW, guess paid); STB sold a 4,900 V-Bucks "Lucky Rot" loot box and a 100 V-Bucks wheel spin in January 2026 | [yt:-Ry293HcVCU f1], [yt:InmuJopeGV0 f1], [yt:BhDLgqAlIBA f2], [yt:HSJhgRmagro f3], [web:kotaku] |
| Discover asks | "SUPPORT! FAVORITE & RECOMMEND" (GO UP facade), "SUPPORT! SAVE & LIKE" (Steal An Egg sign), Favourite / Like pills (GROW) | [yt:InmuJopeGV0 f1], [yt:dqBYjl6yUKk f1], [yt:HSJhgRmagro f3] |
| Community | Steal An Egg runs an "official community server", 94.3K followers, posts like "THE RIFT IS OPENING" | [web:fn-sae snippet] |

Rule caution: paid luck and wheels touch Epic's prize-wheel rule (4.4.15, January 2026) [ref:roblox-method.md 6].
Do not copy the Lucky Rot / wheel sales.

---

## 10 How it gets clipped

| Format | Examples (views) | Pattern |
|---|---|---|
| Admin-abuse livestream, 1.5-2 h | Avxry "I Got 11 Eternals in ADMIN ABUSE" 39.7K, "x2 ADMIN ABUSE + GUARANTEED ETERNAL" 31.1K; お祭りくん Monster Collection admin event 34.8K | the event is the show; title = event + guaranteed rarity |
| Edited 10-20 min | Modern Plays "I Played EVERY Admin Abuse Event" 2.9K (17 h old) / 8.1K; Hexsona "From Noob to Pro" 4.5K; ぴすチャンネル GROW guide 27K, "1 in a million dragon egg" 16.4K | event list, before / after, rare pull |
| Arabic gaming channels (GO UP) | Bador 124K (3 d), m7ub 46K, tiger 36.9K | GO UP is huge with Arabic creators |
| Japanese channels (GROW, Monster Collection) | へむちゃんねる "why this map is buzzing" 12.3K; Shorts 31-87K | both retainers have strong Japanese coverage |
| Codes videos | Fortnite 2.O "ALL+N SECRET CODES" 155-468 views, one per island per week | low views, many uploads; codes are a content engine |
| Shorts | GO UP "PARTY EVENT ... NEW SECRET CODES" 103K; "Ascended Spawn ... Part 80 / 82" 35K / 27K (a numbered series); STB JP "new absolute character" 86K; Monster Collection "god pull" 87K; SypherPK + Maddynf Steal An Egg 27K; Score Goals For Brainrots creator Shorts 13-27K | 9:16 centre crop over a blurred copy, burned-in captions of the admin's announcements ("Admin: 100 new jump upgrades", "Admin: new rarity - ASCENDED") [yt:aZiQ6zl0aLM f1-f3]; two stacked face cams + caption bar [yt:DHP6JRhlrtc f1]; island code burned at the top of every frame [yt:fxuYsNtL4AI f1-f3] |
| Roblox noise | Roblox Steal an Egg videos (FoltynPlays 1.0M, fiveuy 0.6-2.2M) dominate "steal an egg" searches | the Fortnite port lives in the Roblox game's search shadow |

**Thumbnails:** one huge glossy creature + a giant rate number in rainbow or green ("$89,121Sp/s", "$4.5Qi/s LVL 201")
[yt:BhDLgqAlIBA thumb], [yt:l7r4SFjhb1M thumb]; event banners ("LIVE EVENT!", "HONEY EVENT", "ADMIN ABUSE")
[yt:dqBYjl6yUKk thumb], [yt:W5tSOjo0jQ4 thumb], [yt:-Ry293HcVCU thumb]; before / after splits ("1 MIN | 1 HOUR",
"⚔??? | ⚔9,676") [yt:0PcVjqJnrYE thumb], [yt:UWC_fWz26R0 thumb]; odds ("1/100万") [yt:HSJhgRmagro thumb]; shocked face
or anime avatar on one side.
**Island code visible?** Never in the leaders' HUD (logo instead). It appears in video titles of mid-size channels
("MAP CODE: 6898-9449-5160") and burned into creator-made Shorts; Fortnite's own watermark (creator, code, version)
shows top-centre in GROW captures [yt:HSJhgRmagro f2].
**Clips do not equal players:** Score Goals For Brainrots has 6+ Shorts at 1-27K views with the code and 1,905 players a
day [api]. None of the no-return islands (DROP FOR EGGS, STOP THE EGG, +1 Kick Power) turned up with a gameplay video.

---

## 11 Winners vs losers inside the cluster

64 islands with >= 1,000 players a day [api]. The cluster is not one genre; it is a winner group and three failure
groups.

| Group | n | median D1 / D7 | sessions/day | min/player/day | examples |
|---|---:|---:|---:|---:|---|
| D1 >= 40 (the winners) | 15 | - | - | - | STB, GO UP, Steal An Egg, GROW, Fight, Monster Collection, Steal A Verity (dopify), FRUITS VS BRAINROTS, FISH FOR BRAINROTS, Card Tycoon, STEAL THE DINO, ESCAPE TSUNAMI FOR THE BRAINROTS, BRAINROT TOWER DEFENSE, STEAL THE OIL TYCOON, MINE FOR BRAINROTS - **80 % of the cluster's players** |
| base / steal / collect titles | 29 | 32.5 / 16 | 1.7 | 48 | includes all winners except the "for brainrots" ones |
| "<verb> for brainrots" | 6 | 44 / 23.5 | 2.6 | 77.5 | GO UP, Fish, Mine, Escape Tsunami, Score Goals, Survive Lava |
| "<verb> for eggs" / "+1 ... for egg" | 19 | 10 / 2 | 1.2 | 27.7 | Kick Power 7, STOP THE EGG 5, DROP 10, Run 8, Be Tall 7, Skate 10 |
| brainrot-skinned PvP | 7 | 14 / 4 | 1.3 | 22 | Brainrot Box Fights 13-14, RED VS BLUE VS BRAINROTS 12 / 2, STEAL THE SPRITE! 14 / 5 |
| sessions/day >= 2.0 | 17 | 48 / 35 | - | - | |
| sessions/day < 1.5 | 38 | 14 / 3 | - | - | |

All [api]; grouping by title regex, a handful of titles could be misfiled.

What the retaining islands do that the others do not, point by point:

1. **A persistent base that stores and displays the collection, against a one-shot run.** Every winner keeps earning
   things in a base (STB "BASE SLOTS 30/32", GROW pedestals with Lv / HP / ATK, Steal An Egg pets and treadmill level,
   GO UP "Collect $129.3 Sx" pads) [yt:82z_cffBsJY f2], [yt:pW2ldHzC0Rg f3], [yt:BhDLgqAlIBA f3],
   [yt:l7r4SFjhb1M f2]. The "for eggs" titles are named after a single run verb (kick, drop, stop, run, be tall, skate)
   and sit at D1 10 / 1.2 sessions [api]; the same verb-for-reward pattern with brainrots that go into a base (GO UP,
   Mine, Fish, Escape Tsunami) sits at D1 43-57 [api]. (guess: the "for eggs" islands are +1-style clickers where the
   egg is a prize, not an inhabitant of a base - no gameplay video of them was found to confirm.)
2. **Return visits are designed, and they show in sessions per day.** >= 2 sessions a day: D1 48 / D7 35; < 1.5: 14 / 3
   [api]. The tools that produce return visits are all visible in the winners' frames: event clocks of 10-40 minutes,
   multi-hour guaranteed spawns, multi-day "for everyone" spawns, login stamps, a pool-change countdown of about 30 min (section 7, cadence (guess)).
   The skeleton copy Break The Egg has the clocks on the HUD but D7 13 and 1.76 sessions [api], so a clock alone does not
   do it either.
3. **A scheduled mass event with the creator present.** Peak CCU / mean daily players: STB 0.90, GROW 0.99, GO UP 1.16,
   Monster Collection 1.31, Fight 1.37 - one hour of the week is as big as an average day. The D1 >= 40 group's median is
   0.38, the D1 <= 12 group's 0.07 [api]. Admin lines in the HUD and admin-announcement Shorts (103K) show the creator
   as performer [yt:HSJhgRmagro f1,f2], [yt:aZiQ6zl0aLM f1]. One spike without retention exists (Detect And Steal An
   Egg [Dig]: ratio 1.21, D1 17) - the spike needs the base loop behind it.
4. **The theme without the loop fails.** Seven brainrot-skinned PvP maps: D1 14 / D7 4 [api] - worse than plain box
   PvP (BOX PVP 29 / 16; genre median 23 / 9) [ref:platform-data.md 2,3]. Epic's own Sprite Garden gets 39,614 players a
   day (guess: featured traffic) but 11 minutes per player and D1 14 [api].
5. **Compact walled plot in view, not an open world.** STEAL THE SPRITE! (10,842 a day, D1 14 / D7 5, shrinking x0.46)
   puts a steal theme on Battle Royale terrain: open field, chests to hunt, weapons and the full combat HUD, base reached
   by a "hold jump to teleport" trick [yt:WioxkBaUeJo f1,f2,f3]. Every winner frame shows a bright enclosed space with
   the next thing to press inside ~15 m [yt:82z_cffBsJY f2], [yt:InmuJopeGV0 f1].
6. **Same title, opposite outcome - execution, not the word.** "Steal A Verity" (dopify) 46 / 30, 2.49 sessions vs
   "Steal a Verity" (ripstu) 15 / 3, 1.26, shrinking x0.14 [api]. "Steal An Egg" (gargantuaa) 46 / 31 vs STEAL AN EGG
   [BRAINROTS] 12 / 3, Clean And Steal an Egg 7, DETECT AND STEAL AN EGG 24 / 2 [api]. The title word brings the click;
   it does not bring day 2.
7. **Depth you can see.** Winners' numbers run to Sp, Oc, Qi, DD, Ud (10^24 and beyond), rebirths to 20-100, luck tiers
   to 13+, rarity ladders with 6+ named tiers (Common ... Secret, Eternal, Ascended, Forbidden, Divine)
   [yt:-Ry293HcVCU f1], [yt:InmuJopeGV0 f1], [yt:of8m4t0Mn8E f1], [yt:l7r4SFjhb1M f2]. The ladder is long enough that the
   leaderboard is never finished. Thin copies: not measured (no frames).
8. **Daily versions on a stable skeleton.** GROW 251 -> 253 within days, GO UP v300, leaders 7.5-11.8 versions a week (unverified: figure not found in viral-design.md)
   [yt:pW2ldHzC0Rg f3], [yt:HSJhgRmagro f2], [owner:fortnite-market-research.md], [skill:viral-design.md 6]. The
   updates are content rows: new creature, new mutation, new event skin ("Admin: new rarity - ASCENDED, 2 new
   Brainrots", "100 new jump upgrades") [yt:aZiQ6zl0aLM f1,f3]. Version counts of the losers: not found.
9. **The HUD gate is not the separator.** Winners carry 7-10 custom groups, the open-world loser 5 + native HUD, the
   skeleton copy 7 (section 6). Heavy edges are fine in this format; what the losers add is a combat HUD and a large
   banner toward the centre [yt:WioxkBaUeJo f3].
10. **Fading tycoons are not this format.** PET SHOP TYCOON (17,962 a day, D1 17 / D7 5, x0.21) - a plot tycoon without
    other players' stuff in reach [api]; same as the platform's tycoon median 15 / 2 [ref:platform-data.md 2].

**What the owner's "Break and Steal an Egg" (BSE) did not do that the leaders do** [owner:MEMORY.md BSE lines],
[owner:bse-roblox-references.md], [ref:fortnite-fit.md 7.1]:
- **No clock architecture in the notes.** BSE has ten terraced zones, a hub with stalls, a "Free Reward window (3
  tasks)" and one "??? Titanic Egg / Spawns In" board copied from the Roblox reference. The leaders run 3-5 clocks at
  once (10-40 min events, 1-2 h guaranteed spawn, multi-day spawns, weekly admin show) plus a codes keypad. That is the
  part that produces 2.3-6.2 sessions a day.
- **Effort went into the look and the Verse body, not the loop's rhythm.** BSE: guardians with keyframed glide,
  catch / fling and a jointed rig, per-tick followers, a beta held-item pickaxe, glyph-atlas world text, five look rounds.
  Steal An Egg's guardian moment is three cheap things: a sleeping sign, a floor ring and a "RUN!!" banner with a "Drop"
  button [yt:dqBYjl6yUKk f2,f3].
- **No live creator layer.** No admin events, admin chat lines, code keypad or Shorts plan in the notes; the leaders'
  content engine is exactly that (codes videos weekly, admin Shorts 103K).
- **A full custom UI (v5) judged "flach", against a native-first sim HUD.** The leaders keep Fortnite's key-hint list,
  native interact / hold prompts and the native XP accolade, and put most information on world labels.
- **A 1:1 port.** BSE is a port of a Roblox game; STEAL THE BRAINROT is licensed by Epic [web:pcgn]; copying a game's
  layout, UI and characters is a rule and legal problem [ref:fortnite-fit.md 5]. The leaders show that the skeleton is
  common property and the content (creatures, events, verb twist) is the own part.
- **Server and social:** BSE's server size and steal rules are not in the notes (not found); the leaders run small
  servers (4-8) [skill:viral-design.md 7] with leaderboards that count steals and trades.

---

## 12 Blueprint for the skill

### (a) Rules

1. **Build the base loop first, the verb second.** A base that stores and displays the collection, earns per second
   and has a visible slot cap ("26/32"). No base = no build: "<verb> for eggs" without it sits at D1 10 [api].
2. **Put other players' stuff in reach.** Bases of all 4-8 players within one walled arena; a steal or trade path to
   another player's collection within the first 5 minutes; a "Steals" or "Trades" column on the leaderboard.
3. **Every object is self-explaining in the world:** name, rarity, $ per s, price or level floating over it, at most
   4 lines; floor text on every pad ("Collect"); stall signs with one word.
4. **Three clocks at three horizons from minute one:** one short (event or raid every 10-30 min), one mid (guaranteed
   rare in 1-2 h), one long (1-7 days). At least one on the HUD, the rest on world boards.
5. **One weekly live show** with the creator in game (admin abuse) at a fixed slot (STB: Saturday 13:00 UTC, second
   wave 20:30 UTC (unverified)) and a countdown board for it; plan for peak CCU >= 0.5x daily players in that hour (guess: the D1 >= 40 group's median ratio is 0.38, only the top 5 reach 0.9-1.4; 0.5x is a stretch target, not a norm). Saturday 13:00 / 20:30 UTC slot (unverified: not found in viral-design.md or the references).
6. **A codes keypad on the spawn-to-zone path** (Lock / Conditional Button keypad), codes that give luck, a cooldown skip
   or a spawn, 48 h expiry, one new code per update.
7. **First interactable in view at spawn, inside 15 m**; first purchase affordable with the starting cash (STB: $100);
   first collect pad payout in the first minute (guess targets until stopwatched).
8. **A payout or a "+X" every few seconds in minute one** (toasts stacked by the counter, world pops at the pad).
9. **A long, readable ladder:** 6+ named rarity tiers in colour, rebirth with a visible multiplier ("CASH MULTI x7"),
   numbers abbreviated to the 10^30s and beyond.
10. **HUD: 7-8 custom groups at the edges, centre free, native combat HUD hidden.** One primary number = the verb's stat
    (money, jump or speed); action states (carrying, battle) drop to <= 4 groups.
11. **No cursor: menus as hotbar items, key-glyph button stacks or a bumper-navigated labelled bar;** inventory as a
    centred modal with a red X, opened by the player only.
12. **Ship content rows, not systems:** new creature, new mutation, new event skin, new floor. Target >= 5 versions a week
    in launch month (leaders 7.5-11.8, unverified) [skill:viral-design.md 6].
13. **Gate after launch:** D1 >= 40 and >= 2.0 sessions a day by day 3, or fix the come-back layer before adding content
    [api thresholds from section 11; ref:roblox-method.md 5].
14. **One support ask, no more:** a world sign "FAVORITE & LIKE" in the hub or a small top-centre pill.

### (b) NEVER

1. Never ship a "<verb> for eggs" one-run island in this format: 19 titles, median D1 10 / D7 2 [api].
2. Never put the theme on PvP and call it this format (7 brainrot PvP maps: D1 14 / D7 4) [api].
3. Never use open Battle Royale terrain, scattered chests and the native combat HUD for a collect sim (STEAL THE SPRITE!
   D1 14, shrinking) [yt:WioxkBaUeJo f3].
4. Never sell the steal, the protection, luck rolls or wheel spins (STB's 4,900 V-Bucks loot box and 100 V-Bucks wheel
   predate the prize-wheel rule) [web:kotaku], [ref:roblox-method.md 6].
5. Never copy a specific game's layout, HUD art, characters or names (licensed STB exists; a copy was sued)
   [skill:roblox-look.md 0], [web:pcgn].
6. Never leave a clock-free screen: if nothing is due within 15 minutes, the island has no reason for a second visit.
7. Never let a banner or panel enter the centre box during play; transients (RUN!!, admin line) sit top-centre or
   bottom-centre and leave.
8. Never spend the first build rounds on guardian rigs, per-tick followers and custom UI art before the clock / base /
   steal loop has been tested on a private code (owner's BSE lesson).

### (c) The "one new word" slots

**Can change (one at a time):** the fetch verb (buy from a lane, jump up floors, run on a treadmill and steal, roll
dice, fish, mine, escape a wave, score goals, fight); the collectible noun (brainrot, egg, monster, dino, fruit, card,
oil, present); the setting skin and the event themes; the way rarity is shown (odds, mutation names).
**Must keep:** base that stores and shows the collection; other players' bases in reach; income per second; rebirth
ladder; 3-horizon clocks; weekly live show; codes keypad; world labels; small walled arena; 4-8 players; daily
content rows.

### (d) Pitches

- **Pass:** "DIVE FOR PEARLS - dive deeper floors of a reef to grab rare pearls, carry them home past a sleeping giant
  clam, they earn coins while you're away; reef event every 20 minutes, guaranteed rainbow pearl every 2 hours."
  (new verb + noun on the full base / steal / clock skeleton; native swim / carry)
- **Pass:** "CLIMB FOR DINOS - jump-upgrade your way up a volcano where rarer dinos hatch higher, carry them to your nest,
  other players can raid unlocked nests." (GO UP's proven traversal verb, a new noun, steal kept)
- **Fail:** "+1 Speed Every Second For Eggs - run a track, the faster you are the rarer the egg at the finish."
  Reason: one-run verb with the egg as a prize, no base, no other players' stuff, no clock - the "for eggs" group sits
  at D1 10 / 1.2 sessions [api].

---

## 13 Fortnite fit

**Native verbs that carry the loop:** walk, press / hold interact (native hold radial seen on "EGG STEAL"), carry,
jump, run, pickaxe / slap [yt:dqBYjl6yUKk f3], [yt:-Ry293HcVCU f1].
**Devices / Verse on top (as far as the frames suggest; implementation not seen):**
- base slots, income per second, rebirth, luck tiers, collection index: Verse economy + persistence (4 maps x 256 KB)
  [ref:fortnite-fit.md 2];
- buying from the lane / stalls: conditional button + item granter or interact on props with a Verse price check
  [ref:fortnite-fit.md 3 #9];
- carrying home: Capture Item Spawner + Capture Area (carry and return) [ref:fortnite-fit.md 3 #20];
- guardians: Guard / Creature spawners kept low in number [ref:fortnite-fit.md 4];
- clocks: Real Time Clock + Timer device + world boards; night cycle: Day Sequence device [ref:fortnite-fit.md 2,3];
- codes keypad: Lock + Conditional Button + Button [ref:fortnite-fit.md 3 #44];
- XP on purchase: Accolades [yt:-Ry293HcVCU f3];
- jump / speed upgrades: Movement Modulator tiers (guess);
- HUD: HUD Controller hides the native parts, Verse UI for the ring; world labels as textured signs or digit atlases
  [ref:fortnite-fit.md 4 "Text in the world"];
- quests / login stamp: Progression API (43.00) or a Verse daily record [ref:fortnite-fit.md 2].

**Fit score (rubric fortnite-fit.md 6.2):**

| Island as observed | C1 verb | C2 frame | C3 screen | C4 engine | C5 proof | FFS |
|---|---:|---:|---:|---:|---:|---:|
| STEAL THE BRAINROT (walk + interact + carry; economy + machines + events) | 2 | 1 (borders 0: events and machines are extra systems) | 1 | 1 (walking lane creatures moved per tick, guess) | 1 | **6** |
| GO UP FOR BRAINROTS (jumping between platforms is the challenge) | 3 (guess: native run-and-jump with raised jump) | 1 | 1 | 1 | 1 | **7** |
| Steal An Egg (treadmill, steal, carry, guardian chase) | 2 | 1 | 1 | 0 (guardian AI + carried egg per player) | 1 | **5** |
| Lean new build per section 12 (walk / jump + carry, one economy package, events as data on Real Time Clock, <= 8 HUD groups, Capture Item carry, guardians <= 10) | 2-3 | 1 | 1 | 2 | 1 | **7-8** |

Lowest criterion everywhere: frame and screen - the format lives on one custom Verse system plus a custom HUD; the cost
line in the pitch reads "one sim economy package + custom HUD ring + daily content". This is the honest exception the
fit file names: the hand does native things, the platform does not run the economy [ref:fortnite-fit.md 0 #3].

---

## 14 Gaps

- **First 60 seconds of any leader:** not seen; starting cash, first price, distance spawn -> first stall, onboarding
  text are unmeasured (only a loser's loading screen and an earlier $100 reading).
- **Steal / defend rules on Fortnite:** STB base lock duration, cooldown, what a thief carries and how far, what a victim
  can do; Fortnite-specific rebirth thresholds - not found (web results are about the Roblox original).
- **Offline progress:** only GROW has a title claim; STB, GO UP, Steal An Egg not established.
- **The "for eggs" islands' gameplay:** no gameplay video found for DROP FOR EGGS, STOP THE EGG, +1 Kick Power; their
  mechanics in section 11 are inferred from titles, tags and metrics.
- **Sound, animation timing, toast frequency:** not observable from three frames.
- **Server size of each leader** (4-8 from an earlier study only), event schedule over a full week (only snapshots of
  timers), admin-abuse times for GO UP / GROW / Monster Collection.
- **Monster Collection and GROW island descriptions** were not found through search; their loops come from frames only.
- fortnite.com and fortnite.gg island pages were not opened (blocked); the Steal An Egg description is a search snippet.

**Web sources (opened unless marked snippet):**
- [web:ath-stb] allthings.how/steal-the-brainrot-fortnite-codes/ (codes keypad at the centre of the map, code rewards, 48 h expiry; updated June 2026)
- [web:dest-goup] destructoid.com/go-up-for-brainrots-fortnite-codes/ and fdaytalk.com/go-up-for-brainrots-codes/ (search snippets: core loop, keypad next to the Upgrade Shop; page 403)
- [web:fn-sae] fortnite.com/@gargantuaa/6898-9449-5160 (search snippet: how-to-play list; community server 94.3K followers)
- [web:kotaku] kotaku.com/fortnite-steal-the-brainrot-gambling-vbucks-2000658885 (12 Jan 2026: 4,900 V-Bucks Lucky Rot loot box, 100 V-Bucks wheel spin, 1.09M CCU)
- [web:pcgn] pcgamesn.com/fortnite/creative-steal-the-brainrot-roblox-clone-1-million-players (15 Dec 2025: officially licensed, 1,019,725 peak)
- [web:theclick] theclick.gg/steal-the-brainrot-admin-abuse-guaranteed-secret/ (updated 4 Oct 2026: admin abuse is creator-driven, no fixed schedule stated; codes give machine luck, skips, spawns)

---

## Verification (skeptic, 2026-11-30)

**Checked.** All 22 reference-island rows in section 2 re-run with `fn_platform.py island` (players, min/player, min/session, sessions, D1, D7, trend; growth = trend / 1.38 recomputed for every row). Peak-CCU ratios in section 7 recomputed (STB 0.90, GO UP 1.16, GROW 0.99, MC 1.31, Fight 1.37: all correct). Cluster statistics of section 11 re-run on the snapshot. 12 frames opened: -Ry293HcVCU f1, dqBYjl6yUKk f2 + f3, InmuJopeGV0 f1, l7r4SFjhb1M f2, HSJhgRmagro f2, WioxkBaUeJo f3, OHO0Zf2tV5c f1, of8m4t0Mn8E f1 + f2, UWC_fWz26R0 f1, BhDLgqAlIBA f2. (pW2ldHzC0Rg f3 not found in this frames folder; its claims, raid boss 11:27, fever 2:19, Lv:MAX / HP, LoginStamp, are not re-verified.)

**Confirmed.** STB HUD (logo TC, single-row leaderboard TR with Steals 200 / Rebirths 20 / Luck 700, BASE SLOTS 26/32, event timer TL, 3-line schedule MR, 15-icon boost grid BR, luck + TIER-13 + $281.7 Sp BL, 7-slot hotbar, 5 key hints, "E ETERNAL MACHINE"). Steal An Egg: "0.8 EGG STEAL" hold radial, ZZZ sign, Zoom 2/5, Shop / Index, event pill, "in 3m 4s", and the carry state (RUN!! + Drop only, pink line, red floor ring, shop / money gone); +200/step and 23.47M in BhDL f2. GO UP: board "GUARANTEED ASCENDED 1h 49m 35s", RADIOACTIVE EVENT 10m 36s, ASCENDED SPAWN FOR EVERYONE 3d 23h 22m, "SUPPORT! FAVORITE & RECOMMEND", 10-slot hotbar with 3 filled, "Collect $129.3 Sx", rarity / rate / LVL labels. GROW: watermark with version 253, Favourite / Like pills, 4-row leaderboard, admin line, 4 stat pills, SKIP x2 and boosts, inventory 52/70. Sprite loser: full native HUD plus a large centred "TREASURE EVENT IN 08:15" banner. Break The Egg: ADMIN ABUSE 04d 12h 08m 44s, NIGHT IN 3:19, PLAYTIME MILESTONES. Monster Collection: 7-button bar with RB / R1 and RT / R2 glyphs, odds "1/127.6DD" (f2), heaven event 81 min 41 s, rows of currencies. Fight The Brainrot: "ROUND 01/100", Steals / Rebirths columns.

**Corrected (what -> what).**
- D1 / D7 in the section 2 table and the section 0 / section 4 text: STB 56/47 -> 58/48; GO UP 57/53 -> 59/54; GROW 68/67 -> 66/66 (GROW is no longer ahead of GO UP on D7 by 14 points, it is 66 vs 54); Steal An Egg D7 31 -> 32; Fight 57/44 -> 61/47; Monster Collection 58/48 -> 63/50; STEAL THE DINO D1 48 -> 49; FRUITS VS BRAINROTS 44 -> 46; Steal a Verity (ripstu) D1 15 -> 12; Break The Egg D1 35 -> 36; PET SHOP TYCOON 17/5 -> 15/6; STEAL THE SPRITE! D1 14 -> 15; RED VS BLUE VS BRAINROTS 12 -> 13; Duo Brainrot Box PvP 14 -> 13; DROP FOR EGGS D1 10 -> 9. Players, minutes, sessions and growth factors were all right. Rows 3 and 4 of section 11 (D1 14 / D7 4 for PvP etc.) were left as written; they rest on the same snapshot and differ by at most 1-3 points.
- GO UP jump stat "950 / 50" -> "980 / 50" (InmuJopeGV0 f1; l7r4SFjhb1M f2 shows 1000 / 50); section 8 "950 / 1000" -> "980-1000".
- "Break The Egg reproduces STB's HUD 1:1" -> same skeleton only: the frame has no boost grid, no event schedule list and no luck block.
- "Monster Collection pool changes every 30 min" -> the frame shows one countdown (0:30:19) to the next change; the 30-minute cadence is (guess). Changed in sections 0, 4, 7 and 11.
- Section 11 cluster numbers re-run: 61 islands (report: 64), D1 >= 40 holds 82 % (report: 80 %), sessions >= 2: 17 islands, D1 / D7 49 / 35 (report 48 / 35), sessions < 1.5: 35 islands, 13 / 3 (report 38, 14 / 3), peak/mean ratio 0.38 and 0.07 confirmed. Differences come from the title-regex grouping and missing D1 values; they do not change any rule. Group counts "19 eggs" and "6 for brainrots" reproduce only approximately (26 / 5 with my regex): treat them as +-5.

**Marked unverified.** The STB Saturday 13:00 / 20:30 UTC admin slot (earlier study; not in viral-design.md or any v3 reference). "Leaders 7.5-11.8 versions a week" (not found in viral-design.md). The first-minute beat sheet in section 3 was already (guess). Rule 5's "peak CCU >= 0.5x daily players": the D1 >= 40 median is only 0.38, so 0.5x is a stretch target, now marked (guess). The GO UP top-left timer and the 2-row leaderboard: a webcam covers them in both cited frames (InmuJopeGV0 f1, l7r4SFjhb1M f2), so those two HUD rows rest on other frames; noted in section 6. Frames with a face cam should not count as clean HUD evidence by the CTX rule.

**Conflicts with references.** (1) Rule 10 (7-8 custom groups) agrees with hud-budget.md; the report's own claim that GROW at 9-10 is "the best retainer" is wrong after the recount (D7 66 vs GO UP 54 is true, but D1 66 vs GO UP 59 is not far apart) and only shows that the budget is not the separator. (2) Rule 11 (no clickable buttons) is already softened in hud-budget.md line 18 (bar allowed with controller path); consistent. (3) The report's "hero number not always money" differs from hud-budget.md rule 5 (one hero number): stated in section 6. No other contradiction found with platform-data.md, fortnite-fit.md, roblox-method.md, clip-parkour.md.

**Trust: medium-high.** API numbers now match the snapshot; HUD descriptions match the frames I opened; remaining weak spots are the (guess) timings, the unverified admin schedule and version rate, and the not re-opened frames (about 9 of 21 videos).
