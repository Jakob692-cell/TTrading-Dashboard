# MINE ONE BLOCK - trend port concept (route R1, pitch + spec level, no editor)

Date 2026-12-03. Skill: fortnite-map-builder v3, route R1 up to pitch and spec (no editor, no building). Task: the best
open Roblox trend as an own-themed Fortnite sim. Data: Epic API snapshot `scratchpad/epic` (full days 23-29 Nov 2026,
286,132 of 286,156 islands with metrics), `fn_platform.py` runs of today (re-run and checked on the second pass); economy
numbers from `concepts/_sim/econ_v2.py` (greedy player, seed 4, plus 20 seeds for the rebirth time).

**Which trend and why.** The best open Roblox trend for a sim is **One Block Horrors But Gun** (Roblox #11-12 by live
players, 73,843-85,126 live on 30 Nov, under two weeks old [trends-now §1 item 4; roblox-now §1.6]). It is #1 of the five
open opportunities in trends-now §2 (FFS 8), its core verbs are Fortnite's own (pickaxe, shoot), its HUD is already 4
native-style items, and the Fortnite shape is open: `words "one block"` = 33 titles, 1 at >= 100 players a day, **0 at
>= 1,000** (best ONE BLOCK POWERS 229/day, D1 2). The others were rejected for a sim: throw-for-animals and the egg steal
wave are late (82 and 542 titles), battlegrounds and hitman are not sims, river/raft is a finished-run co-op, tower
defence is not a sim on Fortnite yet (2 islands >= 1,000).

**The port in one line.** Not the run (mine a block, survive the nights, finish) - that shape already exists on Fortnite
and nobody returns (LUCKY BLOCK SKYBLOCK [SURVIVAL] 16,389/day, D1 11 / D7 1). The trend's toy (one block in the sky that
keeps giving and changes material) is put in front of the persistent collection-sim skeleton from
[[systems/mine-dig-break]] + [[systems/collection-sim]]: **your block is your source, the island it grows into is your
base, the creatures it drops earn per second, and a falling star in the middle is the thing you do not want someone
else to get.** Own theme (sky stone, phases Moss -> Star), own creatures (Starlings), no voxel/pixel look, no
villager traders, no Minecraft block textures, no name, art or layout of the Roblox game.

---

## 1. Pitch (German, design-gates §12)

```
**MINE ONE BLOCK** - „Mine deinen einen Himmelsblock (für seltene Sternwesen)."
- Vorbilder: MINE FOR BRAINROTS (1.587/Tag, D1 49 %), Miner Tycoon 2 (1.557/Tag, D1 58 %). Fällt durch: LUCKY BLOCK SKYBLOCK [SURVIVAL] (D1 11 %), weil es die One-Block-Form als Lauf ist - keine Basis, die verdient, keine Uhren, niemand, der dir etwas wegschnappt.
- Passt zu Fortnite: 7/10 - Verse-Ökonomie, Treffer-Erkennung ungetestet
- Tempo: erste Aktion nach 5 s, Runde: keine (Endlos-Session, nächster Kauf immer <= 60 s), Pause 0 s
- Gefühl: alle <= 10 s eine Belohnung; erste 10 s: die ersten Hiebe auf den Block, jeder Treffer mit Ton und Riss; Kauf: die Insel wächst Ring um Ring
- HUD: Fortnite-eigen + 4 eigene Elemente (Logo, nächste Uhr, Bestenliste, Coins-Block; Boosts nur wenn aktiv)
- Clip: Ein Block allein im Himmel, drei Pickaxe-Schläge, er wird zu Eis und ein Insel-Ring springt raus - dann schlägt eine Sternschnuppe im Zentrum ein und vier Spieler sprinten über die Brücken.
- Wiederkommen: Sternschnuppe alle 5 Min - wer sie knackt und heimträgt, kriegt sie; Nacht-Angriff alle 15 Min / Insel verdient offline (8 h), Aurora jede Stunde, Samstag Meteorschauer; fair: Neulinge 15 Min. nicht abschlagbar beim Tragen, Gewinner-Pause, Stardust für alle, die mitgemacht haben, nichts Bezahltes an der Sternschnuppe
  (Das Verb allein hält niemanden - es halten die Basis, die verdient, andere Spieler in Reichweite und die Uhren.)
- Schwachstelle: Kein One-Block-Spiel auf Fortnite hält Spieler (alle 15 Inseln D1 0-17 %, die großen 2-13 %), also muss das Halten komplett aus dem Sim-Gerüst kommen - und die Mining-Sims, die halten, sind klein (~1.550/Tag).
```

Gate-1 "aber" form for the gate log: „Es ist ein Mining-Sim, aber du startest auf einem einzigen Block im Himmel." (13 words).

---

## 2. Gate log (real numbers)

```
GATE SHEET - MINE ONE BLOCK - 2026-12-03
1 Sentence:   Sim form "Mine your one sky block (for rare Starlings)" - verb mine (native pickaxe), thing = one block,
              reward = creatures. Aber form: "It's a mining sim, but you start on one single block in the sky."
              13 words, one "but", no "and", the change is a thing visible in the thumbnail (one block in open sky),
              not a system.                                                                          PASS
2 Fit:        Veto check: nothing from fortnite-fit §5 (pickaxe tiers are numbers + VFX, never a pickaxe mesh;
              no paid random items; no XP for time). 8-of-10 verb: "swing the native pickaxe at a prop".
              Systems first 5 min: pickaxe hits D (Prop Manipulator, verify) + V (block HP), coins/income V,
              pedestals D+V, pickaxe stall D (step-on) + V (price), Falling Star D (Capture Item Spawner) + V
              (clock), clocks D (Real Time Clock / Timer) + V, HUD 4 custom (V/device widget).
              FFS 7/10 (C1 2, C2 1, C3 1, C4 2, C5 1) - lowest: C2/C3, one Verse economy package and a sim HUD
              column. C1 is 2 ("swing at props"; the night shooting lifts minutes, not the 8-of-10 verb).
              C4 2: released devices only, <= 24 creatures alive, no per-tick Verse movers (native carry),
              < 1,000 breakable props. C5 1: MINE FOR BRAINROTS 1,587/day, BREAK THE MOUNTAIN 35,907/day.
              Named cost: one Verse economy + a day-1 hit test that decides the build.     NAMED COST (7 = build)
3 Reality:    genre steal_collect (64 islands >= 1,000/day): median D1 22 / D7 9, 1.41 sessions, D1>=30 in 31 %;
              clicker_evo median 13 / 2 (D1>=30 in 7 %); tycoon 14 / 2. Inside the cluster: sessions/day < 1.5 =
              38 islands at 14 / 3; >= 2.0 = 17 islands at 48 / 35 [formats/brainrot_sims §11].
              leaders: STEAL THE BRAINROT 3225-0366-8885 450,098/d, D1 58 / D7 48, 3.98 sessions;
                       GO UP FOR BRAINROTS 7875-7934-3852 215,121/d, 59 / 54, 6.15 sessions
              retainer (same verb): MINE FOR BRAINROTS 3379-0707-4811 1,587/d, 49 / 31, 2.26 sessions;
                       Miner Tycoon 2 2311-7649-8274 1,557/d, 58 / 42, 2.39 sessions, 126 min/session
              losers:  LUCKY BLOCK SKYBLOCK [SURVIVAL] 9860-2610-1282 16,389/d, D1 11 / D7 1, 1.21 sessions
                       (the trend's own shape as a run); BREAK THE MOUNTAIN 2614-5583-6181 35,907/d, 13 / 2, 1.13
                       (mining verb on one shared object, trend x30.5, nobody returns)
              one-block / skyblock islands (`F find "one ?block|skyblock"`: 15 with players): best traffic 16,389
              (D1 11); Skyblock Tycoon With Verity 873/d D1 3; ONEBLOCK BLOCK EDITION 688/d D1 8; ONE BLOCK POWERS
              229/d D1 2; SKYBLOCK [HORROR] 229/d D1 13 - every one with >= 200 players a day at D1 2-13, the two
              at D1 17 have 35-50 players a day.
              what the retainers do that the losers do not: the mined thing goes into a base that stores, shows
              and earns per second; 3-5 clocks at once (10-40 min events, 1-2 h guaranteed, multi-day); other
              players in reach; a weekly show; long ladders (rebirth, rarity). BREAK THE MOUNTAIN and LUCKY BLOCK
              SKYBLOCK have the verb and none of that.
              frames looked at: roblox_now/07_oneblock_progress, trends_now/5KX4pSIn6MI_f3 (One Block, Roblox);
              brainrot_sims/03, 04 (GO UP); brainrot_sims/01, 02 (STEAL THE BRAINROT); brainrot_sims/07 (GROW);
              hud_top/07 (Steal a Brainrot, Roblox); same-verb retainers: v3/frames/sys_mine-dig-break/
              t78kJ-qvW_Q_f1 (MINE FOR BRAINROTS: pickaxe in a custom hotbar, strength 230, quest strip "3/9",
              cash "$0 (x1.0)" + carry "1/1" bottom-left) and eaL1WMk6ZxU_f2 (Miner Tycoon 2: star-rated rocks,
              three timers left, resource column right, native quickbar of 3 kept bottom-right, crosshair).
              title words (`F words`): "one block" 33 titles, 1 >= 100, 0 >= 1,000 (open, demand unproven);
              "mine" 594 / 16 / 5, median D1 39 (mixed with Minecraft titles); "miner" 1 >= 1,000, D1 58;
              "mine for" 1 >= 1,000, D1 49; "block" 11 >= 1,000, median D1 20; "sky" 8, median 20;
              "skyblock" 1, D1 11 (loser word - not used); "island" 4, median D1 5 (not used); "star" 22, median 15
              (caption word only); "night" 12, median 8 (caption word only); "meteor", "crystal", "starling",
              "geode", "aurora"(28, one 1v1 island) - no pull, used only inside the game.
              Pass check: same 8-of-10 verb with >= 1,000/day and D1 >= 25 % = MINE FOR BRAINROTS (1,587, D1 49).
              The exception reason (sims/clicker genre median D1 13-22): the concept copies the retaining
              sub-format (base + clocks + others), not the one-block run.                          PASS
4 HUD:        native settings: Island Settings max players 6, join in progress = spawn, no rounds, respawn 1 s,
              immunity 1 s; HUD Controller: minimap off, build bar off, resources off (Show Wood/Stone/Metal),
              health hidden by day (shown at night - second HUD Controller swap, verify), native quickbar KEPT
              (pickaxe; pistol at night), key-hint list and interact prompt kept; phase progress = native Tracker
              (upper left, Max Trackers on HUD 1, one Tracker per phase); damage numbers: test on props.
              custom: 4 persistent of budget 8 groups (+1 conditional), 12 of 20 items - list in section 8.
              Conflict noted: SKILL gate 6 wants the code via Island Setting; hud-budget rule 4 says a sim shows the
              logo top-centre, "never both" -> code on the loading screen and the hub board.          PASS
5 Speed:      join -> control <= 10 s; spawn -> first swing <= 5 s (block 3 m ahead); first coin pop on hit 1;
              first Starling <= 20 s; first pickaxe upgrade ~23 s (greedy) / <= 40 s (real); loop = one hit
              ~0.7 s (1.5 hits/s, guess), next purchase <= 60 s in the first 10 min (greedy sim: max gap 52 s,
              20 buys); no rounds (one endless session, never EndRound); respawn 1 s on own island; dead time 0
              (Star Core hatch 2:00 and night 90 s run in parallel with a verb); beats: ~90 coin pops/min,
              >= 3 buys/min in minutes 0-2. Defaults overridden: respawn 5 -> 1 s, immunity 5 -> 1 s, HUD message
              5 -> 2 s, no round score / round change, fall damage off.                              PASS (targets)
6 Clip:       10-s clip: one moss block alone in blue sky, 3 swings, it cracks into FROST and the first island
              ring pops out (0-4 s); a white streak lands on the Star Anvil, 4 players sprint the bridges, one
              cracks it, "RUN!!" carry home (4-10 s). Third-person camera 3 m behind the miner.
              first frame / thumbnail: one cyan-blue block in open sky, pickaxe mid-swing, "+16" pop; behind it a
              grown neighbour island with glowing Starlings and a white star streak. Colour identity: cyan block +
              white streak on sky blue. Film mode: HUD Controller "film" preset with all 4 custom elements off
              (creator-only button). Code: loading screen + hub board (see gate 4 conflict).     PASS (to film)
7 Come-back:  one more lap: next pickaxe / next phase always <= 60 s, Falling Star every 5 min, night every 15 min;
              tomorrow: island earns offline 8 h, codes 48 h, Aurora (guaranteed Legendary for everyone) every hour,
              Saturday Meteor Shower; update rhythm 5-12 versions a week in the launch month (new Starling rows,
              a new block phase weekly); target >= 2.0 sessions per player per day, D1 >= 40 %.
              Roblox worksheet + ten checks below: 9 of 10 pass now, #3 needs the grey-box test.   PASS
Scope:        every feature line below carries [owner: ...] / [genre sheet n] / [aber]; offers (one object each, not
              in the recommendation): base steal of Starlings; auto-drill; BIG ROCK server event; VIP.
8 Look:       not built (no editor in this step). Slice to build: one island at phase 1 and phase 4 + the hub corner
              with the Star Anvil, next to brainrot_sims/03 (GO UP hub) and roblox_now/07 (One Block).   OPEN
Weak spot:    the one-block shape has no retainer on Fortnite (12 islands, D1 2-13); all retention must come from
              the skeleton, whose mining versions are small (~1,550/day).
```

**Owner-preferences §8 check (rejected things).** Horror was considered and dropped once: the night here is not horror
(no scares, no dark rooms) - it is a 90-second daylight-sim raid you shoot, on a bright map. His own Break and Steal an
Egg had the look and the Verse body but no clock architecture, a beta held pickaxe and a 1:1 port
([[formats/brainrot_sims]] §11): this version is the opposite - native pickaxe, tiers as numbers, five clocks, an own
theme. No golden beacon beams (star warning = white light pillar), no ticking markers, no purple/crown/candy decoration.

**Gate 3 genre sheet (10 lines, each tagged with a frame I looked at).**
1. Arena: compact, enclosed or edged space; own plot in a ring around a shared centre; next thing to press within
   ~15 m [brainrot_sims/02 STB lane + bases; 03 GO UP hub].
2. Floor and wall look: bright saturated flat colours, smooth plastic, clean sky; no realistic BR terrain
   [03 lime/teal; 07 GROW purple; loser 09 caption: BR terrain].
3. Prop density: medium; stalls carry one word (UPGRADE SHOP, VIP, SHOP); objects carry 3-4 world-label lines (name,
   rarity, $/s, level) [03; 04 GO UP creature labels].
4. HUD: 7-8 custom groups, centre free; logo top-centre, event timer top-left, leaderboard top-right, cash
   bottom-left, hotbar bottom-centre; STB keeps the pickaxe in its hotbar [01, 02 STB; 03, 04 GO UP].
5. Server size 4-8 (collection-sim §3; no frame shows a count).
6. Timings seen: event clocks 10-40 min on boards ("RADIOACTIVE EVENT in 10m 36s", "HONEY EVENT 10:45"), guaranteed
   spawn "1h 49m 35s", multi-day "3d 23h" [03, 04, 01].
7. First thing seen: own plot + priced source + a clock board [03].
8. One Block (Roblox): one block in a sky-blue void growing outward; "Progress 53/70" and "146/240" top-centre;
   "Night falls in 1:15" bottom-right; 9-slot hotbar with guns + pickaxe; a trader stall; 4 HUD groups
   [roblox_now/07; trends_now/5KX4pSIn6MI_f3].
9. Rarity and rate numbers float over creatures; collect pad as floor text "Collect $129.3 Sx" [04; 07 GROW pedestals
   "Lv:MAX / HP / ATK"].
10. Native combat HUD (health, minimap, build bar, resources) hidden in every leader; the loser keeps it [01-04; 09
   caption].

---

## 3. System list (blueprint: [[systems/mine-dig-break]] on [[systems/collection-sim]])

What differs from the mining blueprint, and why: the source is **on your own plot** (your block), so there is no
mine mouth, no backpack and no sell pad - coins land on every hit and Starlings place themselves on the next free
pedestal (a sell walk would add dead time with no decision; game-feel §0 rule 3). Layers become **phases of one
block**; the layer gate becomes "NEED PICKAXE n" on the block. The shared, contested source is the **Falling Star**
in the hub.

**At launch**

| # | System | Carried by | Source |
|---|---|---|---|
| 1 | Profile + save (coins, pickaxe tier, phase + step, slots, Starlings, rebirths, index bits, Stardust, last-seen) | Verse persistence, 2 maps (collection-sim §2) | [genre sheet 4] |
| 2 | Coins + coins/s - one currency at minute one | `sim_economy`, 1 s loop | [genre sheet 4, 9] |
| 3 | **The One Block**: 7 phases (Moss, Stone, Frost, Ember, Crystal, Void, Star), progress steps per phase, material swap per phase | 1 block prop per island + parked material variants; hit detection Prop Manipulator (verify) or hold-to-mine fallback; `mine_hits`, `mine_layers` | [aber] |
| 4 | Geodes -> **Starlings** (own creatures, 7 phase lines x 6 rarities = 42 rows + Starborn line) | `mine_loot` roll table + pity; parked creature props re-skinned on placement | [genre sheet 9] |
| 5 | Pedestals = base slots (start 6, up to 24 at launch) with world labels (name, rarity, $/s) | pedestal props + Verse slot array | [genre sheet 3, 9] |
| 6 | Island growth: one ring of land per phase (1x1 tile -> 5x5 tiles at phase 7) = visible status | parked hidden props shown per phase | [aber] |
| 7 | Pickaxe tiers 1-14 (power x2 per tier; numbers + hit VFX, never a mesh) | step-on stall next to the block, 1 press; Verse price | [genre sheet 3] |
| 8 | **Falling Star** (contested 5-min spawn, crack, carry, drop on hit, deliver, 2:00 hatch, Stardust catch-up, winner cooldown, newcomer carry shield) | Real Time Clock / Verse UTC slot, 4 parked star props + Button/hit count, Capture Item Spawner, Capture Area per island, `hook_secret_egg` structure (retention-hooks §3) | [owner: "Every 5 minutes a secret egg spawns with a timer - it is not about the egg, it is that I do not want someone else to get it" (retention-hooks §0)] |
| 9 | **Night raid** (90 s every 15 min; pistol granted at dusk, removed at dawn; Fortnite's own creatures, <= 4 per island, <= 24 alive) | Day Sequence (verify), Creature Spawner x6, Item Granter + Item Remover, HUD Controller swap (verify) | [genre sheet 8] |
| 10 | **Aurora**: guaranteed Legendary geode for every present player, every hour (claimed by mining it: an action, not presence) | `sim_clock` slot + forced roll | [genre sheet 6] |
| 11 | Offline earnings (8 h cap) + one welcome-back pop-up | `LastSeenUnix`, Pop-Up Dialog on join | [genre sheet 6] |
| 12 | Rebirth (needs Star phase complete) + multiplier, shown from minute one on the block sign | stall + Pop-Up confirm, `sim_rebirth` | [genre sheet 4] |
| 13 | Codes keypad in the hub (2-4 live, 48 h) | Buttons keypad, `sim_codes` | [genre sheet 6] |
| 14 | Leaderboard (Name / Phase / Rebirths / $/s) | Player Reference board in the hub + HUD top-right | [genre sheet 4] |
| 15 | Clock board in the hub (next star, night, Aurora, Saturday show) | Billboards / world text | [genre sheet 6, 7] |
| 16 | Weekly show board (Saturday 20:30 UTC Meteor Shower) with countdown from Monday | world board + `sim_show` | [genre sheet 6] |

**Week 1-4**

| Week | Adds (content rows first, systems only when the data asks) | Source |
|---|---|---|
| 1 | First Meteor Shower (Sat 20:30 UTC). Index book (n/42 per phase line, set bonus +10 % income per finished line) as a hub stall. 2 new Starling rows per update, 5-12 versions in the week | [genre sheet 6, 9] |
| 2 | Phase 8 (new block material) as content; mutations on Starlings (Gold x2, Diamond x3, Rainbow x10; shown on the index); luck stat from codes only | [genre sheet 9] |
| 3 | Night variant skin (new creature colour + new night Starling line); second weekly ritual slot only if sessions/day < 2.0 | [genre sheet 6] |
| 4 | Super rebirth when the top of the leaderboard reaches rebirth 10-15; monetization (section 7) only after the D1 gate passes | [genre sheet 4] |

**Offers, one line each, not in the recommendation:** (a) base steal of Starlings across the bridges with a 60 s
lock and newcomer shield - only if the 6-player test shows parallel solo play; (b) auto-drill on the island
(offline mining); (c) BIG ROCK server event (mine-dig-break §1 #23); (d) VIP tag + lounge.

---

## 4. Hook stack (retention-hooks: 5 picked + the loop's own bar)

| Horizon | Hook (#) | When (UTC grid) | Visible where | Line held |
|---|---|---|---|---|
| 0-60 s | block progress bar, next geode every ~10-20 steps, next pickaxe always <= 60 s (#29 endowed/almost-done; not counted) | continuous | Tracker upper left; "NEED PICKAXE n" on the block | head start real |
| 5 min | **Falling Star** (#1 secret spawn + #8 broadcast + #37 carry chase) | every 5 min at mm:00, mm:05 ...; paused during Aurora and the show | hub board "FALLING STAR 3:12"; HUD clock (soonest only); T-60 line "FALLING STAR IN 60 s - EAST ANVIL"; T-10 white light pillar | won by speed, no draw; nothing paid near it; loser gets Stardust |
| 15 min | **Night raid** (#7 cycle-start event) | 90 s at mm:07, mm:22, mm:37, mm:52; T-60 warning at mm:06 | sky goes dusk-blue in every view; HUD clock | rewards by kills (skill), respawn 1 s, nothing lost |
| 1 h | **Aurora - Legendary for everyone** (#2) | 3-min window every hour at hh:30 (default; widen to 2 h, even hours, if Legendaries flood the index) | hub board "AURORA IN 0:42:10"; sky ribbon during it; a glowing Aurora geode appears on every island's block and is claimed with 3 hits | present players who mine it (an action, not presence: AFK rule), never paid |
| day | **Offline earnings 8 h cap** (#32) + codes keypad (skeleton) | on join; 1 new code per publish, 48 h life | welcome-back pop-up once; keypad board | never the only hook (THROW FOOD has it and no clocks: 30 / 9) |
| week | **Saturday Meteor Shower** (#13) | Sat 20:30 UTC, 10 min: one star per minute, creator in one server, new phase or Starling reveal | board with countdown from Monday; thumbnail swap | never sell access or server luck |

No two announcements inside the same 60 s: star warnings at mm:04, mm:09 ...; night warning at mm:06 (60 s after a
star spawn, 3 min before the next one); Aurora warning at hh:29 (star mm:30 paused); show replaces star and night.

**Falling Star rules** (retention-hooks §3 values, tuned to mining):
1. Lands on 1 of 4 points of the Star Anvil (each equally far from the 6 islands, +-10 %), point from the slot id,
   never twice in a row.
2. **Crack it:** 8 pickaxe hits from anyone - every hit counts 1 regardless of tier (fair to newcomers); the hit
   that cracks it pops the **Star Core**, first to hold-interact 0.8 s carries it (hold can be interrupted by a hit).
3. **Carry home:** native Capture Item carry, carrier slowed 15 %, white beacon, "RUN!!" transient; a pickaxe hit on
   the carrier drops it on the spot (verify - native drop is on elimination; else Verse damage event), dropper locked
   out 3 s.
4. **Deliver** on your island's Star Pedestal: hatches in 2:00 with a server line; content rolled on grab: Epic
   70 % / Legendary 25 % / Mythic 4.5 % / Starborn 0.5 % (odds on the anvil board), at your current phase.
5. Unclaimed after 30 s: "GONE" puff. Winner cooldown: last winner cannot grab the next one.
6. **Stardust:** everyone who hit the star or was within reach of the carrier gets 1; each night kill gives 1 (cap 4
   per night); 10 Stardust = your own Star Core (~30-40 min of honest trying). Counter on your Star Pedestal (world),
   not on the HUD.
7. Newcomer (first 15 min): own carry cannot be knocked out; first Stardust counts double.

---

## 5. First 10 minutes, beat by beat (greedy simulation x 1.5-2 for a real player)

| Time (greedy) | Beat | System |
|---|---|---|
| 0-5 s | loading card: logo + one line "A FALLING STAR LANDS EVERY 5 MINUTES!" | clock |
| 5-10 s | spawn on your 1x1 rock with one MOSS block 3 m ahead, pickaxe in hand; in view: the Star Anvil with the board "FALLING STAR 3:12", two grown neighbour islands, your pickaxe stall | world |
| 10-15 s | first swings: crack sound + "+1" pop per hit, Tracker "MOSS 4/70" moves | `mine_hits` |
| ~13-20 s | first geode bursts: a Mossling lands on pedestal 1, "+1.5/s" label | `mine_loot`, base |
| ~23 s | pickaxe 2 ($50) at the stall, one press: hits now count double (felt at once) | upgrade |
| 35-50 s | PHASE UP: block turns to STONE, ring 1 of land pops out, guaranteed Uncommon geode, 0.46 s class-A reveal after the last hit ([[reveal-choreography]] §2.2); "NEED PICKAXE 3" on the block; pedestal 7 ($150) | phase, island |
| 1:00-1:40 | pickaxe 3 ($200) and 4 ($800); pedestals 8-10; coins/s 13 -> 110 | economy |
| ~1:50-2:30 | phase 3 FROST; first Rare likely | phase |
| by 5:00 | first Falling Star: T-60 line, white pillar at T-10, race over the bridges; "MIA GOT THE STAR CORE - stop her before she's home!"; everyone who hit it gets Stardust | Falling Star |
| 3:50-7:10 | phase 4 EMBER; pickaxe 6-8; income ~1,700/s at 5:00 | phase |
| within 15:00 (first at mm:07) | first NIGHT: sky to dusk, pistol granted, 4 Fortnite creatures per island; kills pay 30 s of income + Stardust; dawn after 90 s, pistol removed | night |
| 7:00-10:00 | Star Core hatch reveal on someone's island ("LEO HATCHED A LEGENDARY"); pedestals 16-18; phase 5 CRYSTAL comes at ~12 min greedy | hatch, base |
| leaving at ~20 min | visible: Tracker "CRYSTAL 310/480", next star 2:41, night 9:10, Aurora 0:42:10, block sign "REBIRTH AT STAR PHASE - x1.5", "Your island earns while you're away (8 h)" | come-back |

Greedy simulation (stdlib script `concepts/_sim/econ_v2.py`, 1.5 hits/s, buys the cheapest of pickaxe/slot): 20 buys
and a longest purchase gap of 52 s in the first 10 minutes; phase completions at 0:35, 1:52, 3:51, 7:12, 12:13, 20:23,
32:19 (seed 4); Star phase finished (rebirth) after 27-38 min over 20 seeds = ~45-60 min for a real player.

---

## 6. Feel checklist items that matter most here (game-feel-rules §12)

| # | Check | Why it matters for this map | Pass |
|---|---|---|---|
| 2-3 | Promise seen / done | the thumbnail is one block + a pickaxe; it must be in front of the player at spawn | block in view at 0 s, first hit <= 5 s |
| 7 | Silent inputs | a pickaxe hit that does nothing reads as broken - a too-low tier must answer too | 0 silent: every hit = crack sound + pop or a red "NEED PICKAXE 5" |
| 8 | Response time | Verse handles every hit; the pop must feel native | <= 100 ms sound/flash (native), <= 1 s number; frame-step the capture in the day-1 test |
| 9 | "No" feedback | stall with too little coins | error sound + red price, no dialog |
| 16 | Waits occupied | 2:00 hatch, 30 s night lead | both run while you keep mining |
| 17 | Fixed beat | coins move every hit (~0.7 s) and every 1 s from pedestals | count beats at min 1, 5, 20 |
| 20 | Goal distance | purchase gap first 10 min | <= 60 s (greedy 52 s) |
| 22 | Reveal tiers | phase-up and geodes are the moments | by class per [[reveal-choreography]]: Common / Uncommon <= 1 s, Legendary / Mythic 1.35 s with a server line, only 1-in-10K+ 2.8 s (Starborn galaxy) |
| 23 | Odds and pity | geode odds, Star Core odds | on the stall and the anvil board, sum 100 %, pity Legendary after 120 geodes visible |
| 24 | Broadcasts | star grab, hatch, Legendary+ | one line <= 3 s, <= 1 per 30 s |
| 27 | Fair deaths | night creatures | hits telegraphed, respawn 1 s on own island, nothing lost |
| 28 | Lost progress | the only thing you can lose is a carried core | rejoin keeps everything; no base steal at launch |
| 30 | Effects | block glow and star trail | emissive surfaces, no continuous particles, no bloom halo |
| 33 | Ending and come-back | leave screen | >= 3 come-back reasons visible at minute 20 |
| 34 | Dark patterns | timers, contest, odds | none from section 11 / retention-hooks §4 refuse rows |

---

## 7. Start numbers (all (default), tune on a private code)

**Block phases and pickaxe** (layer x4 hardness, tier x2 power: 2 tiers per phase; mine-dig-break §5):

| Phase | Material | Steps (1st time) | Hardness | Entry pickaxe | Coins per step | Starling base $/s |
|---|---|---:|---:|---:|---:|---:|
| 1 | Moss | 70 | 1 | 1 | 1 | 1.5 |
| 2 | Stone | 120 | 4 | 3 | 4 | 6.75 |
| 3 | Frost | 200 | 16 | 5 | 16 | 30.4 |
| 4 | Ember | 320 | 64 | 7 | 64 | 137 |
| 5 | Crystal | 480 | 256 | 9 | 256 | 615 |
| 6 | Void | 700 | 1,024 | 11 | 1,024 | 2,770 |
| 7 | Star | 1,000 | 4,096 | 13 | 4,096 | 12,450 |

Steps per hit = pickaxe power / hardness (power 2^(tier-1)); below 0.5 = no damage + "NEED PICKAXE n". One geode
every 20 steps; a guaranteed geode (Uncommon or better) at each phase-up. After phase 7 the block stays at Star
(endless) until rebirth.

**Rarity table** (geodes; Star Core has its own row; collection-sim §5, sim-economy §5):

| Tier | Chance | Income x Starling base | Look |
|---|---:|---:|---|
| Common | 60 % | 1x | plain material |
| Uncommon | 25 % | 3.5x | green rim |
| Rare | 10 % | 12x | blue glow |
| Epic | 4 % | 43x | purple glow |
| Legendary | 0.9 % | 150x | gold glow, <= 1.5 s reveal, server line |
| Mythic | 0.1 % | 525x | red animated, <= 1.5 s reveal (2.5-3 s only for 1-in-10K+ tiers, [[game-feel-rules]] §3) |
| Starborn | Star Core 0.5 % / Aurora never / show only | 3,000x | galaxy surface (owner's "rarest galaxy") |

Star Core roll: Epic 70 / Legendary 25 / Mythic 4.5 / Starborn 0.5 %. Aurora: Legendary 100 %. Pity: Legendary
after 120 geodes without one, counter on the stall.

**Prices and "payback"** (pickaxe price = 50 x 4^(tier-2); slots = 150 x 2.3^k; greedy sim, seed 4; "s of income" =
price / pedestal income per second at the moment of purchase - mining coins come on top, so the felt wait is shorter):

| Buy | Price | Bought at | s of income |
|---|---:|---:|---:|
| Pickaxe 2 | $50 | 0:23 | 33 |
| Pickaxe 3 | $200 | 0:57 | 21 |
| Pickaxe 5 | $3.2K | 2:08 | 17 |
| Pickaxe 7 | $51.2K | 5:10 | 30 |
| Pickaxe 9 | $819K | 8:36 | 32 |
| Pickaxe 11 | $13.1M | 14:27 | 74 |
| Pickaxe 13 | $210M | 25:04 | 150 |
| Pickaxe 14 (max at launch) | $839M | 30:48 | 208 |
| Pedestal 7 / 10 / 16 / 24 | $150 / $1.8K / $270K / $212M | 0:41 / 1:50 / 6:59 / 27:10 | 15 / 12 / 28 / 64 |

Pedestal income at 1 / 5 / 10 / 20 / 30 min (greedy): 16 / 1,660 / 29.6K / 655K / 4.0M coins/s; mining itself is <= 3 % of income
after minute 5 - its job is progress and geodes. Rule from sim-economy §5: never let one buy cost more than ~20 min of
income without a clock carrying it. Full pedestals: a new Starling replaces your weakest if better, otherwise it is
paid out as 120 s of its income (a full base never destroys a reward).

**Rebirth:** needs the Star phase completed (greedy 27-38 min, real ~45-60 min); reward: income multiplier
1 + 0.5 x r, +1 starting pedestal, a ring on the block per rebirth (status); resets coins, pickaxe, phase, island
rings and geode Starlings; keeps index, Stardust, and every Star Core creature (they rescale to your phase). Rebirth
2+ needs the Star phase again (faster with the multiplier: sim-economy's x3 shape).

**Night:** 90 s, <= 4 Fortnite creatures per island (<= 24 alive), kill = 30 s of your income + 1 Stardust (cap 4 a
night); player damage low, respawn 1 s on own island.

**Server size:** 6 players, 6 islands in a ring (collection-sim default; leaders 4-8). Offline cap 8 h.

**Money (one line, group A only, after the D1 gate):** Coins x2 for 30 min of play (100 V), Coins x2 forever (400 V),
+4 pedestals (250 V), block skins (cosmetic) - never a paid Star Core, star head start, paid hits on the star, paid
geode rolls without odds, or anything near a wheel (4.4.15).

---

## 8. HUD list (gate 4): slots and count

**Native (kept or set):** native quickbar bottom-right (pickaxe; pistol at night only) | interact prompt centre |
key-hint list middle-left (<= 6 lines: "HOLD E GRAB STAR", etc.) | Tracker upper left = phase progress "FROST
146/200" (one Tracker per phase, Max Trackers on HUD 1; if a Tracker cannot be stepped from Verse per hit, fallback =
one thin custom bar bottom-centre, still counted) | health: hidden by day, shown at night (HUD Controller swap,
verify) | minimap, build bar, resources: off.

**Custom (each with its form):**

| # | Element | Slot | Fact / who & when | Native already? / native means | Leaves when | Source |
|---|---|---|---|---|---|---|
| 1 | Logo "MINE ONE BLOCK" | top-centre, <= 7 % H, <= 16 % W | identity / everyone, always | no / none for a logo | never | [genre sheet 4] |
| 2 | Soonest clock "FALLING STAR 2:41" / "NIGHT 0:58" / "AURORA 2:15" | top-centre under the logo (slot C) - the native Tracker owns upper left | next contested event / everyone, always | Timer device display possible (position undocumented) -> try first | changes to the next clock; hidden in film mode | [owner: secret egg] [genre sheet 6] |
| 3 | Leaderboard: header + 3 rows (Name / Phase / Rebirths / $/s) | top-right | who is ahead / everyone, always | scoreboard has no rate column / Player Reference board in the hub too | never | [genre sheet 4] |
| 4 | Coins (hero, 5-6 % H, green) + coins/s + multiplier x1.5 | bottom-left | the one number / everyone, always | no native currency fits (gold caps at 999 per price) | never | [genre sheet 4] |
| 5 | Active boosts with timers (code x2 etc.) | middle-right (bottom-right is the native quickbar) | boost and minutes left / only while one is active | no | when the last boost ends | [genre sheet 4] |

**Transients** (one at a time, top-centre under the clock, <= 2-3 s): star T-60 line, grab / hatch lines, "NIGHT
FALLS", "PHASE UP: FROST".
**Count:** 4 persistent custom groups + 1 conditional = 5 of 8; items: logo 1 + clock 1 + leaderboard 4 + coins 3 +
boosts <= 3 = 12 of 20. Centre box (x 30-70 %, y 30-70 %): empty except the interact prompt. No value twice (phase
progress only in the Tracker; prices, odds, Stardust, rebirth cost on world signs).

---

## 9. The look in 6 lines

1. **Palette:** sky #8FD3FF to horizon #E6F6FF; island grass #63C33A, cliff rock #8A7766; block phases Moss #5FAE3E,
   Stone #A3ABB5, Frost #8EE3FF, Ember #FF6A2B, Crystal #C77DFF, Void #3A2A6B, Star #FFF1B0; money green #3BE36B,
   timers white #FFFFFF, highlight row #FFE14D; night sky #18203A.
2. **Materials:** islands from real Fortnite cliff / rock / grass pieces (asset names to pick at gate 8); the block is
   a rounded stone cube prop with emissive seams that swap per phase; rarity = common plain, rare glowing, rarest
   galaxy; no voxel or pixel textures (trade dress of the block game).
3. **Creatures:** own Starlings (Mossling, Pebblet, Frostling, Emberling, Prismling, Voidling, Starling), small,
   glossy, one shape idea each; final art from the owner (spec pack); night enemies are Fortnite's own creatures.
4. **World layout:** 6 islands in a ring, centres 9 tiles (46 m) from the middle; each starts 1x1 tile and grows one
   ring per phase to 5x5 tiles; bridges 3-4 tiles to the hub; a soft cloud layer 2 storeys below teleports fallers home
   (no death).
5. **Hub:** the Star Anvil (5x5 tiles, 4 landing points), clock board, leaderboard board, codes keypad, odds board;
   upgrade stalls live on each island beside the block.
6. **Light:** bright calm midday, no bloom, no haze, no ambient particles; night = 90 s dusk blue; the star trail is
   a clean white line and the warning a white light pillar (never golden).

**First frame / thumbnail:** a single cyan Frost block floating in open sky, the player mid-swing with a "+16" pop,
behind it a grown neighbour island with glowing Starlings and a white star streak heading for the anvil. Reads at
160 px as one cyan cube + one white streak on sky blue. Only real in-game elements (Epic's thumbnail rule); the owner
renders it himself.

---

## 10. Build order with tests, and the gate after launch

| Step | Build | Test (pass) |
|---|---|---|
| 1 | **Day-1 hit test** (internal, never shown): 30 block props, Prop Manipulator, native pickaxe; building off, resource gain off | a hit event for 50 of 50 swings with the hitting player; prop never breaks by native health; hide/restore 100x; latency hit -> pop <= 100-200 ms; pickaxe usable with the HUD set as in gate 4. Fail -> hold-to-mine fallback before anything else |
| 2 | **Look slice (gate 8)**: one island at phase 1 and phase 4 + hub corner with the anvil, real pieces | client still at eye height next to brainrot_sims/03 and roblox_now/07; element list; owner says yes before roll-out |
| 3 | One island loop: block phases 1-3, coins pop, geodes, pedestals, pickaxe stall, save/load, offline earnings | first swing <= 5 s, first Starling <= 20 s, first pickaxe <= 40 s, rejoin keeps all, welcome-back once |
| 4 | 6 islands + hub + bridges, phases 1-7, island rings, slots to 24 | phase 3 by 3-6 min (real), purchase gap <= 60 s in the first 10 min (stopwatch list), visible breakables < 1,000 |
| 5 | Falling Star complete (clock, warnings, crack, carry, drop on hit, deliver, hatch, Stardust, cooldown, shield) | 3-6 players: a contest in the first 5 min and someone else wins one; carrier drop works; odds board = data |
| 6 | Night raid (sky, granter/remover, creatures, HUD swap) | 6 players on Low: no hitch, 0 unexplained deaths, nothing lost |
| 7 | Aurora, codes, rebirth, index stub, leaderboard, show board | at minute 20 two clocks visible and one < 15 min; rebirth reachable at 45-60 min real |
| 8 | HUD pass + screenshot checklist (hud-budget f), playtest checklist (game-feel §12), film mode | 5 of 8 groups, 12 of 20 items, centre box empty, 0 silent inputs |
| 9 | Launch: 7 phases, 42 Starling rows + Starborn, first Meteor Shower scheduled; launch Fri-Sun 16-20 UTC with one burst of direct joins ("search ONE BLOCK") | - |

**Gate after launch** (`F island SNAP <code>` on days 1-3): sim target D1 >= 40-44 % and >= 2.0 sessions per player
per day. D1 < 20 % = fix the first five minutes before adding anything. High minutes with low sessions (the BREAK
THE MOUNTAIN pattern: 21 min, 1.13 sessions) = the mine is fun and the come-back is missing: fix clocks, Star, offline
earnings before new phases. If D1 >= 30 and D7 >= 15: ship 5-12 versions a week as content rows.

---

## 11. Honest weak spot, and what the data cannot promise

- **The shape has no retainer on Fortnite.** All 15 one-block / skyblock islands with players sit at D1 0-17 (every
  one above 200 players a day at 2-13); the biggest
  (LUCKY BLOCK SKYBLOCK, 16,389/day) keeps 1 % to day 7. Everything that should hold players comes from the sim
  skeleton, and the mining sims that hold are small (MINE FOR BRAINROTS 1,587/day, Miner Tycoon 2 1,557/day). There is
  no island that proves "one block + base + clocks" together.
- **"Open" may mean "no demand".** "one block" has 0 islands above 1,000 a day; that is an opening only if Fortnite
  players search the word. Throw a Seed showed a Roblox hit's name does not pull on Fortnite by itself (best copy ~170
  a day while the Roblox original set records).
- **The data is old for this trend.** Snapshot days end 29 Nov; today is 3 Dec and ports now take 4-11 days, so a
  "one block" port may already be live. Re-pull the island list (`F pull-list`, `F find "one ?block|skyblock"`) before
  building; Roblox numbers come from web trackers not re-checked.
- **The build hinges on one untested device behaviour:** a per-hit event with the hitting player from a Prop
  Manipulator (mine-dig-break §11). The fallback (hold to mine) keeps C1 at 2 but loses the pickaxe feel the thumbnail
  sells.
- **No base steal at launch** keeps losses tiny but risks parallel solo play; the Star is the only friction. If the
  6-player test is quiet, the steal offer becomes the first fix.
- **Not measured:** native pickaxe swing rate on props (1.5 hits/s is a guess, every time in section 5 scales with
  it), whether native damage numbers show on props, the HUD Controller swap at night, creature behaviour on small
  floating islands, and every Roblox timing (no first minute of One Block was filmed).
- **Not promised:** any D1, D7 or sessions-per-day value. The numbers above are the bar the island must clear on days
  1-3, not a forecast.
