# Level metrics, speed budgets and feel

> **Read when:** gate 5 of [[design-gates]] (speed budget) and whenever you size an arena, a jump, a spawn layout
> or a round. Section 3 is the speed budget per format, section 2 the sizing rules, section 5 the ten rules. Many
> timings of the leaders are still (guess): the last column of the section 3 table says what to stopwatch, and
> `V3_HANDOFF.md` describes how (storyboard sheets on the PC).
>
> Research file of the v3 upgrade (2026-11-30), kept close to the original report so that every rule keeps its
> evidence tag. `fn.py` in the tags is `scripts/fn_platform.py` (same data, the commands take a snapshot folder).
> Paths that start with `S/` point into the research workspace of that day and are not part of the skill; the
> frames named as picks are in `references/frames/fortnite_metrics/` with a [[frames/fortnite_metrics/captions|captions]]. Corrections that the full platform
> snapshot made necessary are marked **[lead]**.

Every number is tagged: `[web:…]` read on the web today, `[owner:…]` measured or set in the owner's projects,
`[skill:…]` already in the v2 skill, `[api]` Epic data API 23-29 Nov 2026, `[yt:<id> fN]` seen in a frame,
`(calc)` arithmetic on tagged numbers, `(guess)` inference. "not found" = searched, no source.

Web keys: **fw/** = fortnite.fandom.com/wiki/ (read through the wiki API; raw copies in `research/_fm_tmp/`),
**epic/** = dev.epicgames.com/documentation/en-us/fortnite/ (page slug shortened), **forum/N** =
forums.unrealengine.com/t/…/N. Research stopped early (usage limit): only 4 videos were looked at.

---

## 1. Metrics sheet

### 1.1 Grid and bodies
| Thing | Value | Source |
|---|---|---|
| Build tile / storey | 512 cm / 384 cm | [web:epic/architectural-modeling-guidelines], [web:fw/Building], [skill:genre-recipes] |
| Player build pieces | floor 512 x 512 x 32, wall 512 x 16 x 384, ramp 512 x 512 x 384 (36.9 deg (calc)), cone 512 x 512 x 192 | [web:fw/Building] |
| Epic modular kit | wall 512 x 384 x 24, half wall 192, quarter wall 96 | [web:epic/architectural-modeling-guidelines] |
| Player | 192 cm tall, 80 cm wide; one forum user measured ~166 cm in UEFN | [web:epic community tutorial 3VKJ "Level Design Fundamentals", search excerpt], [web:forum/2417015] |
| Door / window | door 144 x 216; window 105 x 128 (sized so it can be mantled) | [web:epic 3VKJ, excerpt] |
| Cover | low 96 cm (crouched player), high >= 288 cm | [web:epic 3VKJ, excerpt] |
| Mantle | "up to 520 cm"; a wall that must block climbing has to be higher. Wall scramble reaches ledges >= 2 storeys | [web:epic 3VKJ, excerpt], [web:epic/player-movements] - verify in client |
| Materials | 10 per piece, cap 500 each = 50 pieces per material | [web:fw/Building], [web:epic/island-settings] |

### 1.2 Movement (Battle Royale values; Creative uses the same unless overridden)
| State | Speed | Tile (5.12 m) in | Source |
|---|---|---|---|
| Run | 5.48 m/s | 0.93 s (calc) | [web:fw/Movement], [web:pockettactics.com/fortnite/map-speed] |
| Crouch run | 4.18 m/s | 1.22 s (calc) | [web:fw/Movement] |
| Slow jog (stick / force jog) | 2.0 m/s | 2.56 s (calc) | [web:fw/Movement] |
| Sprint | 7.39 m/s real, 6.47 average with recovery | 0.69 s (calc) | [web:fw/Movement] |
| Slide | keeps entry speed; on flat = run speed, faster downhill | - | [web:fw/Movement], [web:epic/player-movements] |
| Swim / wade | 5.49 / 2.5 m/s | | [web:fw/Movement] |
| Glide / skydive / Creative fly | 18.5 m/s horizontal / 12.75 max / 14 m/s | | [web:fw/Movement] |
| Terminal fall | 37 m/s | | [web:fw/Movement] |

- Sprint energy, BR: 6.67 s of sprint, 6.22 s recovery [web:fw/Movement]. Creative island defaults: Energy 100, cost 20/s
  (= 5 s (calc)), recharge delay 4 s then 45/s (= 6.2 s to full (calc), matches the wiki), Sprint Speed Multiplier 1.2x,
  Sprint Jump Multiplier 1.2x [web:epic/island-settings]. BR ratio sprint/run is 1.35 (calc); the box-PvP template set 1.4x on
  Ch 4 speeds [owner:subagent report 11].
- Switches: Locomotion Preset Custom / Current BR / Current Ballistic; Movement Speed Tunings Ch 4 / Ch 5 / Ch 6 S1 Ballistic;
  single switches for sprint, slide, mantle, hurdle, boosted jump, roll landing, wall kick, wall scramble
  [owner:uefn-og-movement-settings.md], [web:epic/island-settings]. Verse: `fort_locomotion_component` run / sprint / walk speed
  in cm/s, `fort_jump_component.JumpVelocity` in cm/s - Epic publishes no default values [web:epic verse-api characters].
- **Jump height and jump length: not found.** No Epic page, wiki page or search result gives them. (guess) a standing jump
  clears a quarter wall (96 cm) and not a half wall (192 cm); a running jump crosses about one tile, a sprint jump about
  1.2-1.35x that. Bound that is certain: a 512 cm gap needs 0.93 s of air time at run speed (calc). Measure once (1.8).

### 1.3 Falling
| Fall | Result | Source |
|---|---|---|
| <= 3 storeys (11.5 m) | no damage | [web:beebom.com/did-fortnite-remove-fall-damage] ("more than three stories"), 2019 playground test via search |
| 3 2/3 walls (14.1 m (calc)) to ~15 m | first damage, about 10-11 HP | [web:fw/Fall_damage], [web:dotesports via search] |
| 5 walls (19.2 m) / 6 walls (23 m) | 49 / 99 HP | 2019 playground test via search (old, one source) |
| about 30 m (8 storeys) | lethal before v40.40; since v40.40 (May 2026) health set to 1, shields stripped, "splat" animation without control | [web:fw/Fall_damage], [web:beebom] |
- Damage hits health, ignores shield. None on water, bouncer, launch pad, crash pad; a mantle during the fall cancels it
  [web:fw/Fall_damage], [web:epic/player-movements]. Island setting Fall Damage On / Off, type Thresholds / Linear
  [web:epic/island-settings]. Owner's FFA has spawn ledges 15 and 23 m up, so fall damage is off [owner:ARENA_NOTES.md].

### 1.4 Building
| Piece | Start HP | Max HP | Full after | Source |
|---|---|---|---|---|
| Wood wall / floor-stair-roof | 90 / 84 | 150 / 140 | 4 s / 3.5 s | [web:gfinityesports.com how-to-build, updated Feb 2026] |
| Stone wall / other | 99 / 93 | 300 / 280 | 11.5 s / 12 s | same |
| Metal wall / other | 110 / 101 | 500 / 460 | 24.5 s / 22.5 s | same |
- Conflict: [web:fw/Materials_(Battle_Royale)] lists 150 / 400 / 600. Verify in the client before using stone or metal numbers.
- Turbo build: first piece 0.15 s after holding, each further piece 0.05 s; 0.15 s lock before a destroyed piece can be
  replaced [web:fw/Building]. Edit time: not found.
- A full wood wall falls to 5 AR hits = 0.73 s, a fresh one (90 HP) to 3 hits = 0.36 s (calc from 1.5).

### 1.5 Weapons (current wiki stats) and time to kill
| Weapon | Body dmg | Shots/s | Headshot | Falloff | Source |
|---|---|---|---|---|---|
| Pump shotgun | 87-119 | 0.7 | x2, capped 165-205 | starts 7 m, 78 % at 10 m, 49 % at 15 m, nothing past 31 m | [web:fw/Pump_Shotgun] |
| Tactical shotgun | 79 (common) | 1.5 | x1.75, cap 120-140 | starts 8.5 m, 90 % at 10 m, 70 % at 15 m, max 30 m | [web:fw/Tactical_Shotgun] |
| Assault rifle | 30-36 | 5.5 | x1.5 | starts 50 m, 80 % at 75 m, 66 % at 95 m | [web:fw/Assault_Rifle] |
| SMG (classic stats) | 14-16 | 15 | x2 | starts 24 m, 80 % at 35 m, 65 % at 50 m | [web:fw/Submachine_Gun], [web:fortnite.com/news/battle-royale-accuracy via search] |
| Bolt sniper | 99-121 | 0.75 | x2.5 | none | [web:fw/Bolt-Action_Sniper_Rifle] |

TTK bands (calc, body shots, all hits land): **200 HP (100 + 100)**: AR 6-7 hits = 0.9-1.1 s, SMG 13-15 hits = 0.8-0.9 s,
pump 2 hits = 1.4 s, tac 3 hits = 1.3 s; a legendary pump headshot (cap 205) is the genre's "200 pump" one-shot.
**100 HP**: AR 0.36-0.55 s, pump 1 hit. So: one-shot modes = instant, 100 HP = about 0.5 s, 200 HP = about 1 s.

### 1.6 Mobility and vehicles
- Bouncer: about 3 tiles up, no fall damage [web:fw/Bouncer]. Launch pad: "several tiles" up, then glider at 18.5 m/s
  [web:fw/Launch_Pad, fw/Movement]. Grappler range, shockwave distance, launch pad height in metres: not found.
- Cars: Whiplash limit 70 km/h = 19.4 m/s = 3.5x run [web:fw/Victory_Motors_Whiplash via search]; Quadcrasher about
  36 km/h unboosted (indirect, one article). Vehicle maps need 3-4x the on-foot spacing (calc).

### 1.7 Engine timing defaults that cost speed
| Setting | Default | Fast value used | Source |
|---|---|---|---|
| Respawn Time / Spawn Immunity | 5 s / 5 s | 1 s / 1 s | [web:epic/island-settings], [owner:V1_Source/SPEC.md, OGRVB_SPEC.md] |
| Game Start Countdown | 3 s (Epic FFA sample 5 s) | 5 s in own cell | [web:epic/island-settings], [skill:boxfight-abilities-performance] |
| Auto Start | Epic FFA sample 60 s; Off = a 90 s countdown on public islands | 15 s, force start at max players + 5 s | [web:epic/create-a-free-for-all-game], [owner:MEMORY.md frontline-teams], [owner:subagent report 11] |
| Matchmaking queue | 5 s main + 5 s overtime | 5 s, from 1 player | [web:epic/island-settings], [owner:subagent report 11] |
| Round Winner / Round Score display | 3 s / 15 s (prop hunt sample 3 / 7) | 2 s / 1.5 s | [web:epic FFA + prop hunt samples], [owner:BX_NOTES.md] |
| Round change | restarts Verse, about 11 s | avoid in respawn formats | [owner:V1_Source/SPEC.md] |
| Round Time Limit | 5 min | 3 min as fallback behind a storm | [web:epic/island-settings], [owner:BX_NOTES.md] |
| HUD Message display time | 5 s (Epic parkour sample 2 s) | <= 2 s | [web:epic/using-hud-message-devices], [web:epic/verse-parkour-template] |
| Health recharge delay | 6.5 s | | [web:epic/island-settings] |
- Storm facts [owner:BX_NOTES.md]: radii only in 5 m steps; damage steps 1, 2, 5, 7, 10, 15, 20, 25, 50, 75 %; the last
  beacon's radius already applies when the phase before it ends; measured phase ends 31 / 61 / 91 / 116 s; cages opened
  42 ms after the countdown hit 0.

### 1.8 Calibration course (build once in a test island, then replace every (guess) above)
Gap ladder 256 to 896 cm in 64 cm steps (run and sprint); step ladder 64 to 576 cm in 32 cm steps (jump, mantle on and
off); 10-tile strip with two triggers for run / sprint / crouch time (expected 9.3 / 6.9 / 12.2 s (calc)); drop ladder
3 to 9 storeys with fall damage on (Thresholds and Linear); one wall of each material with an AR for hits-to-break.

---

## 2. Sizing rules per genre

Time to contact = distance / 5.48 m/s. "First contact <= 5 s" therefore means <= 27 m = 5 tiles on foot (calc).

| Genre | Arena and spacing | Basis |
|---|---|---|
| Box fight, 12-16 FFA | 7 x 7 tiles x 2 storeys (35.8 m, 80 m2 per player (calc)); 16 spawns on a 4 x 4 grid, 1024 cm centre to centre (1.9 s apart (calc)); farthest pair 50.7 m = 9.3 s; cage 1 x 1 x 3 tiles; floor empty | [owner:BX_NOTES.md], [skill:boxfight-abilities-performance] |
| 1v1 build fight | flat 12 x 12 tiles (61.4 m), spawns 40 m apart = 3.6 s each to the middle (calc); rim 2 storeys; no-build above 12 storeys | [owner:V1_Source/SPEC.md] (own plan, not measured on a leader) |
| FFA sandbox box, 16 | 133 x 102 m, walls 36 m, 852 m2 per player (calc), long side 24 s on foot; spawn ledges 10.2 x 7.7 m at 15 and 23 m; lobby 25.6 x 51.2 m behind the wall. Empty floor: builds are the cover | [owner:layout.json, ARENA_NOTES.md] |
| Red vs Blue, 2 x 8 | same field; base 25.6 m deep; 16 pads in 2 rows, 256 cm apart; 40 vending machines 192 cm apart with 1.6 m clear in front; stairs 384 up over 512 | [owner:layout.json v4] |
| Zone wars | first circle radius 50 m, then 30 / 20 / 10 / 5 m (Epic sample); owner's box storm 30 / 20 / 10 / 5 / 5 m | [web:epic/zone-wars], [owner:bx_config.verse] |
| No-build arena shooter | plaza 25-30 m, corridors 8-12 m, dense dressing; a 60 m plaza was rejected as an empty box | [skill:owner-preferences 5] |
| Pillars, 12 | pillar spacing: not found; tops look about one tile wide and neighbours are reached with a 2-3 piece bridge (guess) | [yt:k1QRo8s8XBA f1,f2] |
| Prop hunt / hide and seek | Epic sample: 11 players, 3 hunter pads, 8 prop pads, 15-20 collectibles | [web:epic/design-a-prop-hunt-game] |
| Simulator / tycoon | first interactable <= 10 s from spawn = inside 55 m, better in view inside 15 m (guess); plots side by side; 4-8 players | [skill:simulator-design 2], [skill:viral-design 7] |

Cross-genre rules:
- **Sightlines**: cap open sightlines at 50 m (10 tiles) for AR play, 24 m (4.7 tiles) for SMG play; shotgun fights happen
  inside 7-15 m (1.4-3 tiles) because a pump keeps only 49 % at 15 m [web:fw weapon pages].
- **Cover spacing without building**: a 200 HP player dies in about 1 s under AR fire and covers 5.5 m in that second, so
  cover every 5-8 m (1-1.5 tiles) on main routes (calc + guess). Heights 96 / >= 288 cm. With building on, leave the floor
  empty: a wall stands 0.15 s after the button [web:fw/Building], [skill:owner-preferences 3].
- **Readability**: 3-5 recognisable engagement points per outdoor area, two main fight directions per route, every room
  two exits, a weapon next to each spawn, long-range weapons on high ground, no dead ends except small spawn or loot
  alcoves [web:epic/level-design-best-practices], [web:epic/create-a-free-for-all-game].
- **Corridors and doors**: >= 512 cm clear where players build, door openings >= 144 x 216, at least one tile of clear
  space in front of any text a player must read [web:epic 3VKJ excerpt], [web:epic/onboarding-players].
- **Drops**: intended drops <= 3 storeys, or fall damage off (1.3). **Anti-climb**: walls >= 2 storeys (768 > 520).
- **Parkour gaps** (as a share of the measured run-jump J; cm values assume J = 512 and are (guess)): easy <= 50 % (256),
  medium 60-75 % (320-384), hard 85-95 % (448-480), never above 95 % without a sprint lane. Platforms: easy >= 256 x 256,
  hard >= 128 x 128 (guess). Step-ups without mantle <= 96 cm (guess). One checkpoint per stage
  [skill:genre-recipes: ~150 checkpoints for 150 stages]. Missed easy jumps should cost nothing (Epic's obby sample drops
  the player into water to retry) [web:epic/build-your-own-lego-obstacle-course].

---

## 3. Speed budget per format

Honest state: **no leading island publishes its timings** (confirmed again; same finding as subagent report 08). Documented
= Epic samples, the owner's builds, four videos. Everything else is (guess) and is listed for the stopwatch pass.
`[api]` columns: m/play = minutes per session, p/pl = sessions per player per day.

| Format (leaders, m/play, p/pl [api]) | Join -> first real action | Round / loop | Between rounds | Respawn | Max dead time | "Happened to me" per min | To verify by stopwatch |
|---|---|---|---|---|---|---|---|
| **Pillars / party last-one-standing** (PILLARS 24.6 / 1.51; SUPER 23.8 / 1.57; SNIPER 25.6 / 1.28) | <= 15 s to spectate a live round, own pillar next round (guess) | 2-4 min (guess); storm timer read 1:17 with 12 of 12 alive, 0:43 with 8 alive [yt:k1QRo8s8XBA f2,f1] | <= 10 s (guess) | none | rest of round, <= 3 min (guess) | 10 item grants (every 6 s; copies use 5-10 s) [web:island pages via search], [yt:k1QRo8s8XBA "NEXT ITEM IN 5s / 1s / 0s"] + XP pops "+86 XP" | join -> control; round start -> first item; item interval; round start -> first storm move; full round; last elim -> next control; winner screen |
| **1v1 build fight** (Rezon 10.9 / 2.19; [4.6.4] 11.0 / 2.24; 0 BHE 18.0 / 1.51) | <= 10 s (guess); 2 players per server | one fight 20-60 s (guess), endless | no round change | 1 s, immunity 1 s [owner:V1 SPEC] | 2 s (guess) | 1-3 fight ends (guess) | queue -> spawn; elim -> both ready; build reset duration; fights per 5 min |
| **Box fights 16 FFA** (BOX PVP 14.6 / 1.54; MEME 15.9 / 1.23; Piece Control 2v2 9.4 / 2.38) | auto start 15 s, own cell, first shot <= 5 s after spawn [skill:boxfight], [owner:report 11] | template storm 20 s wait + 120 s shrink; owner 116 s storm, 3 min limit [owner:BX_NOTES]; hive shows a centre count "2" with 16 alive and storm 1:01 at 8 alive, 0:08 at 5 alive [yt:smfynj35rl8 f2,f3,f1] | winner 2 s + score 1.5 s + ~11 s restart [owner] -> target <= 15 s | none; 4-6 spectators watch the filmed player [yt:smfynj35rl8 f1,f3] | half a round on average (calc), <= 2.5 min | 0.94 elims per player per round (15 / 16, calc) + storm step every ~30 s [owner] | join -> cell; countdown length; first elim; storm phase times; round length x5; last elim -> next countdown; time spent spectating |
| **Zone wars** (GO GOATED 19.4 / 1.73; TILTED 22.3 / 1.37; Last Storm 2v2 15.1 / 2.05) | <= 20 s (guess) | Epic sample 5 x (10 s wait + 60 s shrink) = 5.8 min max, damage 5-10 % [web:epic/zone-wars]; leaders 3-5 min (guess) | <= 15 s (guess) | none, or instant in "infinite" variants [skill:genre-recipes] | <= round | not found | spawn -> first zone move; phase count and times; round length; gap; team-pick time |
| **FFA / pit** (The Pit 21.8 / 1.42; CH2 FFA 13.4 / 1.43; 1V1 WITH EVERY GUN 23.4 / 1.57) | armed in the arena <= 10 s [skill:viral-design 4] | endless; owner 10-min rounds only to reset builds [owner:OGRVB_SPEC] | one ~11 s restart per 10 min | 1 s [owner]; Epic sample 5 s is too slow | 1-3 s | see RvB (guess) | join -> weapon in hand; death -> control; spawn -> first damage dealt or taken; elims per 5 min |
| **Red vs Blue** (MEGA 22.7 / 1.60; CRAZY 20.5 / 1.48) | base spawn, wall, out <= 15 s (guess) | >= 14.5 min: timer 3:22 at score 7:10, later ~14:3x at 96:47 [yt:dP5lLRg5Ko4 f1,f3; counting up assumed] | not found | 1 s [owner] | <= 3 s | server 5-10 elims per min with 16-18 players = 0.3-0.6 kills and as many deaths each (calc from [yt]) | join -> first shot; round timer direction and length; elims per min at 5 / 10 / 15 min; death -> back in fight |
| **Bed Wars** (22.0 / 2.01, trios) | first resource pickup <= 10 s (guess) | match 8-15 min (guess) | not found | 3-5 s while the bed stands (guess) | rest of match after bed loss | not found | generator tick; first bed break; match length; respawn; time spectating after bed loss |
| **Steal / collect simulator** (STEAL THE BRAINROT 25.0 / 3.98; GO UP 19.3 / 6.15; Steal An Egg 24.7 / 2.32; GROW 55.4 / 3.80) | own base, first purchase <= 20 s [ref:game-feel-rules §3]; first interaction <= 10 s [skill:simulator-design] | no rounds; Roblox original: base locked 30 s on join, lock 60 s, +10 s per rebirth [web:guides via search]; restock 3-5 min, boosts 15 min, events hourly [skill:simulator-design]; event countdown "STARTS IN 25m 57s" on screen [yt:me4KS9lLWZA f2] | - | instant (guess) | 0 | >= 4 (income tick, collect pad, purchase, new creature) (guess) | spawn -> first purchase; lane spawn interval; lock length; collect interval; steal carry time; minutes to first rebirth |
| **Tycoon** (YOUTUBER 3 35.8 / 1.34; HACKER 32.1 / 1.39) | first buy <= 10 s; no purchase gap > 60-90 s in the first 10 min (guess); zone 2 at 5-8 min [skill:simulator-design] | one long session, D7 2-4 % [api] | - | instant | 0 | 2-4 (guess) | list of purchase gaps for the first 15 min; income per s at 1 / 5 / 15 min |
| **Parkour / only up** (Only Up 16.2 / 1.42; 500-level 22.1 / 1.13; Cizzorz remake 24.1 / 1.32) | first jump <= 5 s (guess) | stage 10-30 s (guess); Epic parkour sample runs on a 30 s timer, +10 s per pickup [web:epic/verse-parkour-template]; Only Up has no checkpoints, a fall can send the player back to the start [web:guides via search] | - | <= 1-2 s at the checkpoint (guess; default is 5 s) | 2 s | 2-6 checkpoints (guess) | spawn -> first jump; seconds per stage for stages 1-20; fall -> control; fails per stage |
| **Horror** (GRILLA 13.5 / 1.42; Phantom Investigation 24.7 / 1.32) | first sign of the threat <= 60 s (guess) | not found | not found | not found | not found | not found | spawn -> first scare; scares per 5 min; death -> control; run length |
| **Hide and seek / prop hunt** (Rainbow H&S 24.8 / 1.40; prop hunts 22-23 / 1.15-1.22) | pick and hide at once | Epic sample: hunters held 30 s, round limit 5 min, 5 rounds, coins after 1 min, coin reset 30 s; island pages: 60 s hide + 6 min seek [web:epic/design-a-prop-hunt-game], [web:island pages via search] | winner 3 s + score 7 s (Epic sample) | none | rest of round <= 5 min | not found | hide time; round length; found -> next round; seeker wait |
| **Murder Mystery** (18.3 / 2.81, highest PvP repeat rate) | not found | not found | not found | none (guess) | not found | not found | role reveal; round length; lobby wait |

Reading the [api] columns: short-session formats with high p/pl (GO UP 6.15, STEAL 3.98, Murder Mystery 2.81, Piece
Control 2.38, 1v1 2.2) are the ones with the smallest dead time per loop; last-one-standing formats sit at 1.2-1.6.

Budget rules that follow:
- Epic's XP guidance: accolades not more often than once per second, typically every 2-10 minutes
  [web:epic/using-accolades-devices]. XP cannot be the frequent beat; the frequent beat is an item, a hit, a coin.
- Roblox round games had 41-56 s of fixed waiting per round [skill:simulator-design]; the owner's box map shows 14.5 s is
  reachable (2 + 1.5 + 11 s (calc)).
- In a last-one-standing round the average eliminated player watches half the round (calc, eliminations spread evenly), so
  the round length is the dead-time dial.

---

## 4. Feel: what a Fortnite island can and cannot do

**Native, free, already client-side**: damage numbers (the player chooses cumulative or list; the creator can only hide
them with HUD Controller "Show Damage Numbers") [web:epic/using-hud-controller-devices]; hit-marker and elimination sounds
[web:fw/Elimination]; elimination feed, "Show Resource Feed on Eliminations", top-centre score HUD, island code display
[web:epic/user-interface-settings]; player action alert ("Eliminated X"); native elimination effect; end-of-round slow
motion [web:epic/island-settings]; accolade splash (Small = reticle note, Large = icon + title + text)
[web:epic/using-accolades-devices].

**Devices**: VFX Spawner - 6 burst effects (Explosion Small / Medium / Large / Electrical, Dust Poof, Small Splash), about
44 continuous ones (Confetti, Sparkles, Fireworks, Embers ...), colour tint, visibility by team or class, a sound list
(Pickup, Impact, Heal, Woosh ...); it has **no size or intensity option** [web:epic/using-vfx-spawner-devices]. Audio
Player - heard by everyone / instigator only / registered players, played at the device or at the instigator, volume,
attenuation 4 m + 32 m [web:epic/using-audio-player-devices]. HUD Message - recipient triggering player / team / all, 13
intro and outro animations (fade, zoom, bounce, slides), layers and priorities, text size 18 by default
[web:epic/using-hud-message-devices]. Post Process - 33 effects, blend in / out, for all or the instigator; Epic's samples:
Action Lines 3 s with 0.25 s blends on a x3 speed boost, Spooky 0.5 s blend, CCTV 0.2 s
[web:epic/using-post-processing-devices, post-process-device-design-examples]. Cinematic Sequence - visible to everyone /
instigator / instigator's team, "uses a lot of memory" [web:epic/using-cinematic-sequence-device]; a Level Sequence can
carry a camera-shake track (Epic's sample: Perlin noise, amplitude and frequency 3) [web:forum/1321876]. Prop motion -
Verse animation controller keyframes (Epic's sample: 200 cm + 90 deg in 0.5 s, EaseOut; OneShot / PingPong / Loop)
[web:forum/1321876]; `TeleportTo` / `MoveTo` [skill:boxfight-abilities-performance].

**Verse**: character damaged / eliminated events drive per-player sounds and UI; UMG widgets take Verse fields that drive
materials and UI animations (since v38.00, one way only, widget -> Verse events not yet); UI materials for radial, linear
and pip meters [web:epic/38-00 release notes].

**Cannot, or not safe**:
- **Controller haptics: no creator API.** A request was only "forwarded" (Nov 2024) [web:forum/2106870]; the side effect
  that a camera shake rumbled the pad stopped working and is backlogged (Sept-Oct 2025) [web:forum/2659468].
- **Runtime VFX spawning hitches**: `SpawnParticleSystem` froze servers for 0.3 s and more, bug open since Nov 2025; VFX
  from a placed device did not hitch [web:forum/2678335]. Same rule as the skill: park, do not spawn.
- Per-hit hit-stop, per-player time dilation, restyled native damage numbers and VFX visible to one single player (only team or class): not possible. Possible since: own animation on the real character (v41.10), global slow motion through a sequence (fragile), prop scale with easing. Corrected list: [[juice-and-animation]] §1.
- Verse feedback runs on the server, so it arrives one ping late (guess); only native feedback is predicted on the client.

### Feedback per action (sequence, not stack; recipes in [[juice-and-animation]]; owner limits from [[owner-preferences]] 3, 4, 6, 8)

The device view only. What must happen per action and its caps: [[game-feel-rules]] §2 (binding); timings and
recipes: [[juice-and-animation]] §3.

| Action | Layers available | Device / system | Owner-safe intensity |
|---|---|---|---|
| Hit an enemy | native damage number + native hit sound | nothing to build; never hide them | native only; no extra VFX |
| Eliminate | native alert and feed + one own sound to the killer + siphon number | Audio Player (instigator only), island siphon | own kill sting to the killer, +1 semitone per elimination this round; "+200" siphon pop over the health bar; stat line pulses; no centre popup; optional burst Dust Poof at the victim [ref:juice-and-animation §3] |
| Get eliminated | native effect + 1 s respawn or instant spectate | island settings | no second screen, no post process |
| Round start | 3-2-1 or "STARTING IN n", last 3 s larger + cage opens | HUD text (owner's bx_roundhud: 40 px white, 54 px gold at <= 3) [owner:BX_NOTES], Barrier | small top-centre text; a tick per second rising in pitch for 3-2-1, a GO sting at 0, "FIGHT" 1 s [ref:juice-and-animation §3] |
| Round win | native round screen + slow motion + accolade | island settings, Accolades (Large splash) | about 5 s in total; one placed burst by default |
| Item granted (Pillars beat) | icon swap + countdown text + auto-equip | HUD widget (hive: arrow icon turns into a gift at 0 s [yt:k1QRo8s8XBA f3]) | one small top-centre widget; no VFX |
| Pickup / coin / payout | pickup sound + counter roll + "+X" near the counter | VFX Spawner sound "Pickup", Verse UI | sound + counter roll + 1-8 coin meshes / icons to the counter; never particles |
| Purchase / cannot afford | confirm sound + price turns green / red + error sound | Audio Player, Verse UI | no dialog; one parked Dust Poof at the build spot |
| Checkpoint | short sound + checkpoint lights up + 2 s line | Audio Player, emissive material swap, HUD Message 2 s | emissive glow without bloom halo; no particles |
| Fail / fall | instant return + soft sound | Damage Volume, 1 s respawn | no red flash, no shake |
| Speed boost / launch | whoosh + Action Lines <= 3 s, blend 0.25 s | Post Process (instigator), Audio Player | low strength, off by default; never Radial Blur, Simple Blur, Heatwave |
| Storm / zone step | native storm notice + own small timer | storm devices | native only (owner switched his own storm line off) [owner:BX_NOTES] |
| Rank up / streak | accolade + badge change + one sound | Accolades, Verse UI | rank up: Small splash; streak: sound + Accolade at 3 / 5 / 10, a pill only if he asked [ref:juice-and-animation §5b] |
| Low health | native bar; optional Vignette | Post Process (instigator) | off by default; low strength if asked |

Never for this owner: continuous particle effects as ambience, blur effects, Neon Party / Retro / Halftone grades, large
centre popups, more than one message layer at once [skill:owner-preferences 3, 4, 8].

---

## 5. Ten rules for speed and readability

1. **Five-tile rule.** The first enemy or the core interactable is <= 27 m (5 tiles, 5 s at 5.48 m/s) from every spawn,
   or in view at once. Box fights use 2 tiles.
2. **Kill the defaults.** Respawn 5 -> 1 s, immunity 5 -> 1 s, round score 15 -> <= 2 s, HUD message 5 -> 2 s, auto start set
   to 15 s (Off = a 90 s countdown on public islands).
3. **Round gap <= 15 s, measured.** A round change alone costs about 11 s; winner + score screens get the remaining 3.5 s.
   Respawn formats use one endless round, or a round only every 10 min.
4. **Last-one-standing rounds <= 3 min**, ended by a storm (owner: 116 s), because the average loser watches half of it.
5. **A beat every 6 s in party formats** (the Pillars item timer), every fight end in duels, about one kill or death per
   minute in team fights (0.3-0.6 each). XP is not the beat: Epic's own pace is one accolade per 2-10 min.
6. **Sightline caps from falloff**: 50 m for AR maps, 24 m for SMG maps, fights designed for 7-15 m where shotguns lead.
7. **One grid**: 512 / 384 everywhere; corridors >= 512 where players build; doors >= 144 x 216; cover 96 or >= 288;
   anti-climb walls >= 768.
8. **Drops <= 3 storeys (1152 cm) or fall damage off.** Nothing in between: 4-6 storeys only punishes.
9. **Parkour is measured, not guessed**: gaps at 50 / 60-75 / 85-95 % of the measured run-jump, a checkpoint every stage,
   back in control <= 2 s. No parkour stage ships before the calibration course (1.8) has been run.
10. **Pre-placed, short, sequenced**: <= 2 overlapping sounds (each <= 0.5 s), bursts placed never spawned, one small line (<= 2 s);
    devices parked in the level, never spawned at runtime; no continuous particles, no blur, no haptics promised.

---

## 6. Gaps
- Jump height, jump length, edit time, grappler / shockwave / launch pad distances: not found anywhere.
- Stone and metal max HP conflict (300 / 500 vs 400 / 600); mantle "520 cm" and player height 192 vs 166 cm need a client check.
- Round, countdown and gap timings of every leader (section 3) are unpublished; the Epic community tutorial and
  fortnite.com island pages could not be opened here (read through search excerpts only).
- Only 4 videos were looked at (Pillars, Box PvP, Mega Red vs Blue, Steal the Brainrot); no frames for zone wars, Bed Wars,
  1v1, parkour, horror, hide and seek. Frames: `frames/fortnite_metrics/`, picks with captions in `picks/`.
