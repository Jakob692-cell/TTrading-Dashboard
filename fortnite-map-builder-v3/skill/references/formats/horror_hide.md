# Format blueprint: Horror / hide and seek / prop hunt

> **Read when:** gate 3 for this format - sections 11 (winners vs losers) and 12 (blueprint) first.
>
> Format blueprint of the v3 upgrade (research 2026-11-30, Epic API snapshot 23-29 Nov 2026). It was checked by a second agent (section "Verification" at the end). Re-check numbers you
> build on with `F island` (`F` = `python -I -X utf8 <skill>\scripts\fn_platform.py`). D1 of islands live under 7 days
> is inflated in plain 7-day means; the current script weights by players. Paths starting with `S/` point into the
> research workspace; frames: `references/frames/horror_hide/` (with [[frames/horror_hide/captions|captions]]); island list: [[formats/islands/horror_hide]].

Written 2026-11-30 for the v3 upgrade of `fortnite-map-builder`. Metrics: Epic API, 7 full days 23-29 Nov 2026 [api]
(`fn_platform.py island / top / find / words`, plus the daily values in `S/epic/metrics.jsonl`). "Growth" = players
Fri-Sun / Mon-Wed divided by the platform's 1.38. Frames: 16 long videos and 4 Shorts pulled, 3 frames + thumbnail each,
all looked at (contact sheets in `S/v3/frames/horror_hide/sheets/`, picks with captions in `.../picks/`). Sizes are read
off 1280x720 frames as % of screen height (H) / width (W), +-1 point. Rejected frames are listed in [[frames/horror_hide/captions|captions]].
Helper scripts: `S/v3/work_horror/` (daily values, sub-group medians, robust D1, palettes).

---

## 0 Answers to the lead's questions

1. **Who retains best?** Not the traffic leaders. Among the 146 islands of the cluster above 1,000 players a day, only
   **TEDDY** (D1 35 / D7 22, 2.70 sessions a day, 3,244 players; daily D1 28-39) and **HIDE OR DIE** (D1 29 / D7 16, 26.5 min per
   session, 33,858 players; daily D1 23-33, so it dips to 23 on 24 Nov - the first draft's "D1 >= 25 on every day" was wrong for it) are the only two above 1,000 a day with a 7-day D1 >= 25; next come **SCREAM AND RUN** (24 / 11 at 47,505 a
   day) and **FNAF - Night Shift Survival** (23 / 11) [api]. The leaders GRILLA (21 / -), GILLA (16 / -) and GRINCH
   PROP HUNT (7 / -) are spikes that are already falling (GRILLA 236,710 players on 25 Nov, 96,960 on 29 Nov, while the
   platform rose 1.38x into the weekend) [api daily].
2. **Correction: Find Anomalies [COOP] is not a retainer.** Its 7-day mean D1 of 29-30 % comes from a 100 % value on its
   second day with players; the daily values are 33, 100, 4, 4, 4, 4 % (median 4 %), D7 0, 9.7 min per session [api
   daily]. [[platform-data]] section 4 lists it with "D1 29" - read daily values before quoting a new island's D1.
3. **Why do the two winners retain (rounds, roles, proximity chat, map size, HUD, camera)?**
   - Rounds and roles: **yes, the separator.** Both are short multiplayer rounds with a 1-vs-many role split re-rolled
     each round: TEDDY "6 survivors vs 1 hunter, the hunter sets traps, survivors repair generators to escape"
     [web:fortnite.com/@goodgamers via search]; HIDE OR DIE shows "YOU ARE KILLER / SURVIVOR - Killer Chance: 15%"
     before a round [yt:sufYzcUMjE0 f1] and up to 10 players against the monster [web:destructoid hide-and-seek codes].
     The 62 cluster islands tagged "first person" (mostly linear escapes) have median D1 8 / D7 1 and **0 of 62** reach
     D1 25 [api, calc].
   - Camera: both winners are third person with the players' own Fortnite skins as survivors [yt:y0TAivZAY78 f1-f3,
     Re5duDUbavk f1]; GILLA offers a "First / Third Person" toggle [yt:tNwSvEaCOMc f1]; SCREAM AND RUN added a
     third-person option after launch [web:fortnite.com 2522-4269-4932 via search].
   - Proximity chat: TEDDY's native party list shows voice icons next to all 6 names [yt:y0TAivZAY78 f3]; GILLA and
     HIDE OR DIE pitch "proximity chat / scare your friends" [skill:viral-design 7]. Effect on retention not
     measurable here (guess: helps; the hangout MIC UP proves voice holds players, 42 / 25 [ref:fortnite-fit 1.5]).
   - Map size: small interior maps, several per island (TEDDY: diner, space-station corridor, neon arcade; HIDE OR
     DIE: playroom theatre, pizzeria, yard; plus new prison and forest maps) [yt:y0TAivZAY78, Re5duDUbavk,
     sufYzcUMjE0; web:fortnite.com hide-or-die via search]. Exact size: not measured.
   - HUD: **not the separator.** TEDDY runs 2 custom groups on top of the native HUD, HIDE OR DIE 5-6, GRILLA 4,
     GILLA 5 [frames, section 6].
4. **The anomaly wave** (Find Anomalies, Sell Pizza, Clone Baby Care): 11 "anomal" titles above 1,000 a day have
   median D1 14 / D7 2; none sits in the D1 <= 12 band, none reaches D7 above 7 [api, calc]. Sell Pizza [Anomaly]
   (4,376 a day, growth x7.5, 28 min per day, D1 16 / D7 2) and Clone Baby Care (6,732, x7.2, D1 13 / D7 2) are
   Roblox shop-shift games re-made ("Cook Pizzas [Anomaly]" on Roblox: check each customer before serving)
   [web:roblox.com / crazygames via search; yt search: Roblox "DO NOT Sell Pizza to ANOMALIES" 25,828 views]. They win
   day 1, not week 1. The only anomaly island with a role split, BE AN ANOMALY OR GUARD, has the group's best D7 (7)
   [api].
5. **Should the skill ever pitch horror? Yes, but only in one form**, and only with the base rate stated: 2 of 146
   cluster islands above 1,000 a day reach D1 >= 25 on a sound 7-day mean (3 if Find Anomalies' artefact is counted) [api, calc]. The form: a round-based asymmetric chase (1 monster
   vs 5-9 survivors, roles re-rolled each round, 5-step objective, 4-8 min rounds, third person in own skins, lobby
   shop with two currencies, at least 3 maps, a new map or monster every 1-2 weeks). Never the forms that fill the
   no-return band: first-person story escapes, seasonal / IP prop hunts, trend-name clones. The owner's own dropped
   idea ("sehr krasse Horror-Map") was never specified [owner:og-rvb-build.md]; the closest proven sibling outside the
   cluster is Murder Mystery (103,459 a day, D1 38 / D7 27, 2.81 sessions) [api], which is the same "hidden role,
   short round" shape with native verbs.
6. Hunch "17 of 30 large horror islands in the no-return band": confirmed for the wider cluster - 78 of 146 (53 %)
   islands above 1,000 a day have D1 <= 12 [api, calc].

---

## 1 One sentence

**Player's words:** "One of us is the monster, the rest hide and fix the generators before the timer runs out."
(17 words; HIDE OR DIE / TEDDY / GORILLA HIDE AND SEEK form [yt:ggawPC4g9X4 f1, web:TEDDY description].)

**Title pattern of the leaders** [api titles]:
- `<MONSTER NAME> [HORROR]` - GRILLA [HORROR], GILLA [HORROR], MOUSE [HORROR], BOBBY'S DAYCARE [HORROR]: a name that
  already trends elsewhere (VR "Gilla", Roblox "Bobby's Daycare", Roblox "MOUSE") [yt search: #gillavr Shorts, Roblox
  walkthroughs 19,890-66,710 views].
- `<VERB> OR / AND <VERB> [HORROR]` - HIDE OR DIE, SCREAM AND RUN, SNAP OR DIE, RUN AND SCREAM, SCREAM AND DIE: the
  imperative pair is the format name; "hide or die" has 10 listed islands and the one above 1,000 is the original
  (D1 29) [api words].
- `<FORMAT> [HORROR]` with a trend skin - GORILLA HIDE AND SEEK [HORROR], GRINCH PROP HUNT, Supermarket Prop Hunt.
- A second bracket for an event or mode: [COOP], [JUPITER], [ROGUELIKE] (BACKROOMS [ROGUELIKE] 19 / 8, FNAF MULTIVERSE
  [ROGUELIKE] 18 / 8) [api].
- "[HORROR]" in brackets is on 70 of the 146 islands; their median D1 is 9 [api, calc] - the tag files the island,
  it does not hold players.

---

## 2 Reference islands

`*` = study first. Growth "-" = live under 6 days.

| code | title | creator | players/day | min/player/day | min/session | sessions/day | D1 | D7 | growth vs platform |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| 6386-2237-2556 | **\* HIDE OR DIE [HORROR]** | baxiop | 33,858 | 41.6 | 26.5 | 1.58 | 29 | 16 | x0.8 |
| 6890-1483-5306 | **\* TEDDY** | goodgamers | 3,244 | 51.9 | 19.2 | 2.70 | 35 | 22 | x1.0 |
| 2522-4269-4932 | **\* SCREAM AND RUN [HORROR] [JUPITER]** | imthetruth | 47,505 | 22.3 | 15.8 | 1.39 | 24 | 11 | x1.3 |
| 5382-8693-1539 | FNAF - Night Shift Survival | 3dlab | 7,885 | 29.9 | 20.3 | 1.47 | 23 | 11 | x0.9 |
| 5991-1334-7948 | 🌈 RAINBOW HIDE AND SEEK 🌈 | hidehub | 20,729 | 34.5 | 24.8 | 1.40 | 22 | 6 | x1.3 |
| 8198-8669-9805 | BE AN ANOMALY OR GUARD [HORROR] | bux | 1,126 | 33.8 | 25.9 | 1.30 | 21 | 7 | x0.7 |
| 9217-3432-0162 | THE 13TH FRIDAY | dabros_sydney | 1,621 | 33.8 | 24.0 | 1.41 | 20 | 8 | x0.8 |
| 7741-7841-9490 | GRILLA [HORROR] | creatorjamie | 165,300 | 19.1 | 13.5 | 1.42 | 21 | - (8 on 30 Nov) | x0.4 |
| 2081-1655-4296 | GILLA [HORROR] | tameostudio | 131,254 | 14.7 | 12.5 | 1.22 | 16 | - | - (4 days) |
| 8000-9173-4391 | GORILLA HIDE AND SEEK [HORROR] | elmonchito | 59,102 | 16.1 | 12.9 | 1.26 | 17 | - | spike 131,819 on 26 Nov, 29,672 on 28 Nov, back to 59,795 on 29 Nov (D1 daily 19, 21, 12, 7) |
| 9774-9427-4668 | GRINCH PROP HUNT | byorzd | 76,084 | 19.1 | 17.2 | 1.16 | 7 | - | - (3 days) |
| 0117-5302-6732 | Find Anomalies [HORROR] [COOP] | shockmaps | 29,685 | 11.3 | 9.7 | 1.17 | 30 mean / **4 daily** | 0 | x2.6 |
| 9139-2158-7208 | Sell Pizza [Anomaly] | fairgames | 4,376 | 28.2 | 19.1 | 1.47 | 17 | 2 | x7.5 |
| 3902-3392-4913 | Clone Baby Care (Anomaly) | manzo | 6,732 | 17.5 | 11.6 | 1.36 | 13 | 2 | x7.2 |
| 1873-9427-6933 | BOBBY'S DAYCARE [HORROR] | tismacreate | 39,392 | 15.1 | 11.8 | 1.24 | 11 | 2 | x0.4 |
| 4105-3952-9096 | ESCAPE THE T-REX [HORROR] | isaac_ll | 27,623 | 19.8 | 16.2 | 1.20 | 10 | 5 | x0.6 |
| 1245-9511-3686 | Supermarket Prop Hunt 🛒 Mall | jonessyfn | 27,551 | 28.0 | 24.0 | 1.17 | 12 | 2 | x1.2 |
| 2686-6743-3697 | MOUSE [HORROR] | bigwahed | 19,930 | 14.6 | 12.1 | 1.20 | 8 | 1 | x0.5 |
| 0956-3260-1901 | Backrooms Odyssey [HORROR] | backrooms | 18,566 | 12.2 | 9.7 | 1.13 | 2 | 3 | x0.1 |
| 1394-0848-5702 | Mega Supermarket Prop Hunt | mrprophunt | 4,062 | 24.6 | 23.3 | 1.12 | - | - | - (2 days) |
| 1258-6929-0079 | JUPITER 2011 [HORROR] | bigsups | 4,590 | 5.4 | 4.6 | 1.24 | 3 | - | - (3 days) |
| 5253-8468-3364 | Murder Mystery (sibling, other cluster) | - | 103,459 | 51.6 | 18.3 | 2.81 | 38 | 27 | x0.9 |

All rows [api]; creators from `islands.jsonl`. (Skeptic: the live `island` call gave D1 / D7 1-2 points above the first draft for TEDDY, SCREAM AND RUN, GRILLA, GORILLA H&S, Sell Pizza, ESCAPE THE T-REX, Backrooms Odyssey; the rows are corrected to the live call; platform-data.md still carries the older values. Players, minutes, sessions and growth all matched.) Daily curves that matter [api daily]: HIDE OR DIE 28-38K every day, D1
23-33, D7 13-19; TEDDY 2.4K -> 4.6K, D1 28-39; SCREAM AND RUN 31K -> 71K (28 Nov), D1 31 that day; GRILLA 237K -> 97K;
GILLA 106K -> 231K -> 188K, D1 18 -> 14; GORILLA HIDE AND SEEK 132K (26 Nov) -> 30K (28 Nov), D1 19 -> 7; Backrooms
Odyssey 51.7K -> 2.8K; Sell Pizza 649 -> 15.6K.

**Study first, and why:**
1. **HIDE OR DIE** - the only large island (> 30K a day) with D1 >= 25 and D7 >= 15 all week; longest sessions in
   the cluster's top 30 (26.5 min); the full asymmetric kit is visible on screen (roles, 5 generators, 2 lives,
   4 role items, coins + gems, lobby billboards).
2. **TEDDY** - the best D7 (22) and repeat rate (2.70 sessions a day, close to Murder Mystery's 2.81) in the cluster,
   built mostly from native Fortnite HUD and native downed state; made by the studio behind Bed Wars (goodgamers,
   7048-8422-2298) [api creator]; 205 versions by spring 2026 [yt:y0TAivZAY78 f1 watermark].
3. **SCREAM AND RUN** - the largest island with D7 >= 10; shows how a retainer uses trend words (the [JUPITER] event
   pushed it from ~34K to 67-71K a day on the weekend while keeping D1 21-31) and a lean 2-group HUD.

---

## 3 First 60 seconds

Timings: **not measured** (mid-video frames only). What the frames show, in order:

| beat | evidence |
|---|---|
| Fortnite lobby with the island's lobby art (title + monster), "Finding Server 0:01" | [yt:ggawPC4g9X4 thumb] |
| Loading screen = rule card: 3 icon lines (monster: "hunt the gorillas, grab them before time runs out"; survivors: "run, hide and fix the 5 generators to cut the timer. Fail a repair and the monster sees you!"; "Wall kick to escape, close doors in THE BASE and shove others") + "NEW UPDATE" banner | [yt:ggawPC4g9X4 f1] |
| Hub / lobby, not the arena: HIDE OR DIE "NEW LOBBY" (a night-time grass yard by a fence and a dark building, not a street) with billboards for the creator's islands (HIDE OR DIE, SMILY [HORROR]), coins + gems, 6-slot hotbar | [yt:sufYzcUMjE0 f2] |
| GILLA: dusk town hub, "VOTE - MAP 0:06" countdown with "OPEN THE VOTE" prompt, skin shop, LIMITED shop, OBBY | [yt:tNwSvEaCOMc f3] |
| SCREAM AND RUN: playroom lobby with a "PLAYGROUND" portal, mascot props, "+6,882 XP" pop, "Buy" on the hotbar | [yt:J7rgNzyQjAA f1] |
| Rainbow H&S: lobby with a Changing Booth ("Change Outfit") in single-colour rooms, quest panel "Get Rewards Every 10 Minutes Of Playing" | [yt:GHLNlHm_rIM f2] |
| Role reveal: slot-machine column "YOU ARE SURVIVOR / KILLER", "Killer Chance: 15%" | [yt:sufYzcUMjE0 f1, f3] |
| Prop hunts: "Round starting in 0:39" + "You are a PROP" banner with the team logo | [yt:ZZ-Knlt93WM f3] |
| Anomaly shift: "Tutorial" label, then "Day 1" with a task panel ("Feed the Babies") and a bottom-centre guidance line | [yt:3BcFblC9_Ts f1-f3, filmed off a TV, labels only] |

First screen: a hub or the lobby, never the chase. Seconds to the first real action: not measured; guess 20-60 s
(map vote 6 s + pre-round 39 s in the prop hunt) (guess). Stopwatch later: join -> control; join -> role reveal; role
reveal -> first chase; lobby time between rounds.

---

## 4 Core loop and rules

**Winning form (asymmetric chase: HIDE OR DIE, TEDDY, GORILLA HIDE AND SEEK, SCREAM AND RUN):**
- Roles: 1 monster vs 5-9 survivors. TEDDY 6 vs 1 [web:fortnite.com/@goodgamers via search]; HIDE OR DIE up to 10
  players [web:destructoid], killer chance 15 % [yt:sufYzcUMjE0 f1]; GORILLA HIDE AND SEEK "8/9" survivors left
  [yt:ggawPC4g9X4 f2]. Roles re-rolled per round (roulette) [yt:sufYzcUMjE0 f1].
- Survivor verbs: run, hide, repair (5 generators: "gear 0/5" [yt:Re5duDUbavk f2], 5 circles [yt:y0TAivZAY78 f1],
  "fix the 5 generators to cut the timer" [yt:ggawPC4g9X4 f1]), wall kick, close doors, shove [same]. Repairs unlock
  the exits (TEDDY: "no more keys! Repair the generators to unlock the exits") [web:communities.epicgames TEDDY post
  via search]. A failed repair reveals the survivor [yt:ggawPC4g9X4 f1] (a skill check).
- Monster verbs: chase, grab, carry, place traps. HIDE OR DIE killer hotbar: hand, flashlight, camera, bear trap
  [yt:Re5duDUbavk f2]; a survivor carried by the monster [yt:Re5duDUbavk f1]; TEDDY "4 bear traps" [web:TEDDY post
  via search]; TEDDY's hunter hits with a pickaxe-type weapon and the survivor lies in Fortnite's native downed pose
  [yt:y0TAivZAY78 f1].
- Lives: 2 hearts per survivor [yt:Re5duDUbavk f2, ggawPC4g9X4 f2].
- Win: monster catches all before time; survivors finish 5 repairs and escape. End card (viewer's role not shown; first draft said "monster view" - unverified): "6 PLAYERS
  CAUGHT - 4:10 TIME PLAYED - 4 ELIMINATIONS - bananas 0707" [yt:ggawPC4g9X4 f3].
- Round length: 4:10 for one full match [yt:ggawPC4g9X4 f3]; TEDDY "7:30 Game in Progress" [yt:y0TAivZAY78 f1];
  SCREAM AND RUN phase timer "Become the beast 4:54" [yt:eaamalahAZ0 f3]; HIDE OR DIE timer read 06:30:42 and 02:22:50
  (direction not known) [yt:Re5duDUbavk f2, thumb; read as MM:SS:centiseconds by analogy with GILLA's "2:12.16" and GORILLA H&S "01:41:89" (guess)]. So 4-8 min (calc from these reads).
- Respawn: none inside a round (2 lives, then out; guess: spectate). Between rounds: lobby with shop and role roll.
- What keeps weak players in: a second life; the chance to be the monster next round (15 %); SCREAM AND RUN's
  "Become the beast - Find the orb!" (a survivor can turn into the monster) [yt:eaamalahAZ0 thumb, f1]; prop hunts
  where caught hiders switch sides [web:fortnite.com GRINCH PROP HUNT 9631-2482-3879, a different code, via search];
  spectating with PREVIOUS / NEXT PLAYER [yt:GHLNlHm_rIM f1, f3]; currency every round.
- How a new player learns: loading-screen rule card (3 lines with role icons) [yt:ggawPC4g9X4 f1]; the role card;
  two always-on counters (survivors x/y, generators x/5); Fortnite's key-hint list (Use / Previous Item / Next Item /
  Inventory) [yt:Re5duDUbavk f2].

**Gorilla wave (GRILLA, GILLA):** everyone is a gorilla in first person (gorilla hands on screen), a monster hunts in
Backrooms corridors; "LEFT IN THE HUNT" timer (0:57 and 0:08 read) [yt:VVd50nvbAWY f3, JlKgFJY0jq0 f2]; per-player
LV and WINS on a leaderboard [same]. GILLA adds a loot-extraction loop: backpack "2/4", cash "$1,795", weight "4/15
kg", "00:38 ESCAPE!" countdown, flashlight, drop / throw [yt:tNwSvEaCOMc f2] - a Lethal-Company-type run under a
gorilla skin (a copy is even titled "GILLA [LETHAL APE]", 1,575 a day, D1 6) [api]. "GRABBED!" text when caught
[yt:8MbG0RlH3o4 f2].

**Prop hunt / hide and seek:** hunters vs props; Supermarket: round timer 2:30, "PLAYERS HIDING: 8", "PROP PING IN: 7"
(a forced ping countdown), "PROPS REMAINING 7/16", coins, "NEXT ROUND 7 seconds" [yt:DgGa4Y1VErY f1-f3]; Grinch: 8
props, "TIME REMAINING 6:06", Prop-O-Matic in the native quickbar [yt:ZZ-Knlt93WM]. Rainbow: hide as yourself in
single-colour rooms, "a new color every round" [web:fortnite.com/@hidehub via search], 10 rounds ("ROUND 02/10"),
"TIME LEFT 09:49", hiders / seekers as blue / red heart counts [yt:GHLNlHm_rIM f1, f3], up to 32 players and 100+
maps [web:sportskeeda rainbow-hide-seek].

**Linear escape (MOUSE, BOBBY'S DAYCARE, Backrooms Odyssey):** collect keys (6 key icons right-middle), search barrels,
flashlight, run timer; ends with "The End - YOU ESCAPED IN 20:01 - TELEPORTING TO THE ENDING LOBBY IN 6s"
[yt:rkNRwsxiiDc f1-f3]. **Anomaly shift:** Find Anomalies = night guard in an old museum, watch the security cameras
and report anomalies [web:fortnite.com/@shockmaps via search]; Clone Baby Care = co-op days with care tasks
[yt:3BcFblC9_Ts].

---

## 5 Layout and look

| island | world shape | evidence |
|---|---|---|
| HIDE OR DIE | several small interior maps: kids' playroom theatre (stage, red curtain, cardboard sun and clouds, picket fence, green checker floor), a FNAF-style pizzeria (black-white checker floor, round stage, posters), an outdoor yard with paths; new prison and forest maps announced; lobby = night street with lit billboards | [yt:Re5duDUbavk thumb f1 f2, sufYzcUMjE0 f1-f3; web:fortnite.com via search] |
| TEDDY | retro diner (white tables, red chairs, octagonal dark floor), space-station corridor, neon arcade mall with a "Santa Claus" shop front; native markers read 29 m to 630 m (guess: other maps or the lobby in the same island) | [yt:y0TAivZAY78 f1-f3] |
| SCREAM AND RUN | themed maps per event: ball-pit playroom with a clown mascot, school cafeteria with a generator, space station / Mars floor for [JUPITER]; event videos: Backrooms, Play-Place, Jupiter, Halloween "IT" | [yt:J7rgNzyQjAA f1 f2, eaamalahAZ0 f1-f3; yt titles mfhXerWoMzo, 7fC8zuQ9AbM, V33kwa9tuPU] |
| GORILLA HIDE AND SEEK | dark server room with blinking racks, a lit pickup on the floor; "THE BASE" with doors | [yt:ggawPC4g9X4 f1 f2] |
| GRILLA | Backrooms: yellow stained wallpaper, brown carpet, drop ceiling with fluorescent panels, interior windows; corridors about 1 tile wide (guess ~5 m) with frequent turns | [yt:VVd50nvbAWY f1-f3, JlKgFJY0jq0 f1-f3] |
| GILLA | grey warehouse / white-tiled corridors; dusk town hub with shops | [yt:tNwSvEaCOMc f1 f3, 8MbG0RlH3o4 f1 f2] |
| Prop hunts | rooms at giant scale (cave with oversized snowman and furniture; supermarket aisles with giant toys) | [yt:ZZ-Knlt93WM, DgGa4Y1VErY] |
| Rainbow H&S | rooms painted in one colour each (magenta, green, ice blue) | [yt:GHLNlHm_rIM f1-f3] |
| MOUSE | monochrome wooden ship corridors, 1 tile wide (guess) | [yt:rkNRwsxiiDc] |

Size in tiles: **not measured** for any island (no overview shot). Guess for the asymmetric form: 3-5 interior maps of
roughly 10 x 10 to 16 x 16 tiles (50-80 m), rooms 1-3 tiles, corridors 1 tile (guess, from first-person corridor
frames). Spawn layout: not seen. Cover / hiding density: lockers, boxes, stage curtains, rack rows every 1-2 tiles
(guess from frames). Epic's prop hunt sample: 11 players, 3 hunter pads, 8 prop pads [ref:level-metrics-and-speed 2].

**Palette** (approximate, median-cut on frames) [yt frames named]:
- Backrooms (GRILLA): wall yellow #D2B34F, stain ochre #8D6624, carpet #3F2F24; accents gorilla blue #2E97B8, hand red
  #BC1F35 [VVd50nvbAWY f2 f3].
- HIDE OR DIE: walls #151716-#1D1F1C (near black), white timer, monster neon pink #F363F0 (this is the player's view from behind a pink-black monster; whether it is the killer's or a survivor's own view is not shown), red heart [Re5duDUbavk f2].
- GORILLA HIDE AND SEEK: navy #1A2042 / #070B24, cyan gorilla #1C92B0, heart pink #DB026D [ggawPC4g9X4 f2].
- TEDDY: night purple #39146D / #070D4A, lavender #8F7FC5, objective colours #52FD12 / #1AC4FA / #FB8712
  [y0TAivZAY78 f3].
- Thumbnails: GRILLA orange frame #E9AA50 / #FAD77E + purple monster; HIDE OR DIE deep blue #1339B9 on #01031E with a
  red HORROR tag [VVd50nvbAWY thumb, sufYzcUMjE0 thumb].

Materials, sky and light: interiors only, no sky in any gameplay frame of the winners; light = ceiling panels and the
player's flashlight; darkness is the cover (HIDE OR DIE f2 almost black) [frames]. Recognisable at 160 px: **one
monster face filling 50-70 % of the thumbnail with huge eyes or teeth**, a 1-2 word title, often a screaming victim
in a corner [yt:VVd50nvbAWY thumb, sufYzcUMjE0 thumb, lU28D4mjSZY thumb, rkNRwsxiiDc thumb]; v2 says the same
[skill:viral-design 3].

---

## 6 HUD

Positions on a 3x3 grid (TL, TC, TR / ML, C, MR / BL, BC, BR). N = native Fortnite element, C = custom.

**HIDE OR DIE** [yt:Re5duDUbavk f1 f2, sufYzcUMjE0 f1 f2]
| element | grid | size | N/C | text |
|---|---|---|---|---|
| survivors left | TL | 4 % H pill | C | runner icon "6 / 6" |
| generators | TL (under it) | 4 % H | C | gear icon "0 / 5" |
| match timer | TC | digits 7.5 % H, 19 % W, distressed font | C | "06:30:42" |
| key hints | ML | 4 lines, 1.8 % H | N widget | Use / Previous Item / Next Item / Inventory |
| lives | BL | 2 circles, 8 % H | C | hearts |
| role items | BR | 4 slots x 10 % H, dashed, selected red | C | hand, flashlight, camera, bear trap |
| coins + gems | BL | 2 pills, 5 % H, 13 % W | C | "661" / "43" |
| role roll (pre-round only) | C | cards 14-18 % H | C transient | "YOU ARE KILLER - Killer Chance: 15%" |
Custom persistent: 5-6 groups. Native hidden: health, minimap, quickbar, build bar.

**TEDDY** [yt:y0TAivZAY78 f1 f3]
| element | grid | size | N/C | text |
|---|---|---|---|---|
| party list with voice icons | TL | 6 rows, 3 % H each | N | names + speaker icons |
| round timer | TC | 4.5 % H | N style (guess) | "7:30 Game in Progress" |
| generator progress | TC (under timer) | 5 circles, 5.5 % H | C | filled green / blue / orange |
| coins + keys | MR | icon 5 % H, number 2 % H | C | "277" |
| stat row | TR | 1.5 % H | N | time, players 7, elims |
| quickbar | BR | native | N | pickaxe (F), ability "1" x3, item "2" |
| markers | screen edges | native | N | player pins with metres |
Custom persistent: 2 groups. Native shown: quickbar, markers, party list, map hint.

**SCREAM AND RUN** (v43) [yt:eaamalahAZ0 f1 f3]: TL beast icon 8 % H + "Become the beast" 3 % H red + "4:54" 2.5 % H
red (C); BC 3-4 slot hotbar 8 % H with "Buy" / "Use" prompt (C); ML 1 key hint "Settings" (N); off-screen player
marker MR (N); XP pops in world (N accolade). Custom: 2 groups. ([[hud-budget]] counted 6 / ~14 on an older capture
with an objective list; phase-dependent.)

**GRILLA** [yt:VVd50nvbAWY f3]: TR LEADERBOARD 10 rows (first draft said 11), 32 % H x 16 % W, row pitch ~2.9 % H, text ~1.5 % H (C); BL gorilla icon + "4"
3 % H (C, meaning not established); BL "LEVEL 1 / 35 / 100 XP" 2 % + 1.1 % H (C); BC hunt timer panel 10 % H x 11 % W,
digits 4 % H, red under 10 s, "LEFT IN THE HUNT" (C); ML "F Shop" (N widget). Custom: 4 groups.

**GILLA** [yt:tNwSvEaCOMc f1 f2]: TC timer "2:12.16" white / "00:38.76 ESCAPE!" red, 5-7 % H (C); TR leaderboard 12 rows (first draft said 14)
40 % H x 17 % W (C; skeptic re-measured on tNwSvEaCOMc f1: box y 8-298 px of 720); BL monkey-head icon + "6" (not a coin; same icon-plus-number as GRILLA's gorilla "4", meaning still not established) 3.5 % H + LEVEL 2 bar 5 % H (C); BR 3 ability squares 8 % H (hub); BC 3-slot hotbar
9 % H + backpack card 9.5 % H x 16 % W "2 / 4 $1,795 4 / 15 kg" (C, in round); ML 3-4 key hints (N). Custom: 5 groups.

**GORILLA HIDE AND SEEK** [yt:ggawPC4g9X4 f2]: TL runner "8/9" + gear "4/5" 4 % H; TC timer 9 % H on dark panel
24 % W; BL 2 hearts 5 % H + banana "590" pill 4 % H x 12 % W; BC 3 role icons 9 % H; TR "Film Maker" icon 8 % H
(unknown); world label "PLAYER" + 2 hearts over other players. Custom: 4-5 groups - the **same layout as HIDE OR DIE**
(same corners, same counters, same distressed timer) (guess: same kit or a copy).

**RAINBOW HIDE AND SEEK** [yt:GHLNlHm_rIM f1-f3]: TC island code "5991-1334-7948" 4.5 % H x 28 % W cyan; TC "SPECTATING
<name>" + "TIME LEFT 09:49" 3 + 3 % H; TR "ROUND 02/10", players, trophies 1.5 % H (+ native minimap in f1); MR blue
heart 11 (hiders), red heart 1 (seekers), coins 390, 4 % H each; TL quest panel "Keep Playing, Keep Winning! Get
Rewards Every 10 Minutes Of Playing 0/10" + "Created by" panel, 6 % H x 19 % W each; BL native health bar; BR native
spectator buttons. Custom: 5 groups.

**Prop hunts** [yt:DgGa4Y1VErY f1-f3, ZZ-Knlt93WM]: TC timer + "PLAYERS HIDING: 8 | PROP PING IN: 7"; TR "PROPS
REMAINING 7/16" + coins; MR team logo ("TEAM PROP" / "TEAM HUNTERS", 9 % H); Grinch TL "PLAY FOR 60 MINS 0/60" +
"COLLECT 5 CHILL GUY 1/5"; transients "NEXT ROUND 7 seconds", "You are a PROP". Custom: 3-4 groups.

**Budget check against [[hud-budget]] (horror 5-6 groups, hide <= 5):** every island here is inside it. Corrections:
1. The budget is a ceiling, not a target: the best retainer TEDDY uses **2** custom groups and keeps Fortnite's
   quickbar, markers and party list; SCREAM AND RUN also runs on 2. The shared core of the winners is 3 elements:
   objective counter (x/5), phase timer, lives (or the role).
2. The horror timer is the hero number at 7.5-9 % H (HIDE OR DIE, GORILLA H&S), above the 6 % H in hud-budget rule 5.
3. The gorilla wave's leaderboard is a full server list (10-12 rows, 32-40 % H, 16-17 % W) - 5-6x the 7 % H in
   hud-budget's leaderboard type; not proven to help (GRILLA falling, GILLA D1 16) - keep the 7 % H rule.
4. "Hide or die / role" maps hide health and minimap; TEDDY keeps native HUD - both retain, so hiding the native
   HUD is optional in this format, not required.

---

## 7 Speed

| measure | value | evidence |
|---|---|---|
| time to first action | not measured | - |
| round / match length | 4:10 (one asymmetric match, monster wins); 7:30 timer (TEDDY); ~5 min beast phase (SCREAM AND RUN); prop round timer 2:30 (Supermarket), 6:06 (Grinch); Rainbow "TIME LEFT 09:49" x 10 rounds | [yt:ggawPC4g9X4 f3, y0TAivZAY78 f1, eaamalahAZ0 f3, DgGa4Y1VErY f1, ZZ-Knlt93WM thumb, GHLNlHm_rIM f1] |
| short phase timers | GRILLA hunt >= 57 s (0:57 read); GILLA escape 00:38 read | [yt:JlKgFJY0jq0 f2, tNwSvEaCOMc f2] |
| between rounds | "NEXT ROUND 7 seconds" (prop hunt); "Round starting in 0:39" (Grinch pre-round); "VOTE - MAP 0:06" (GILLA); "TELEPORTING TO THE ENDING LOBBY IN 6s" (MOUSE) | [yt:DgGa4Y1VErY f3, ZZ-Knlt93WM f3, tNwSvEaCOMc f3, rkNRwsxiiDc f3] |
| respawn | none in round; 2 lives; spectate when out | [yt:Re5duDUbavk f2, GHLNlHm_rIM f1] |
| currency cadence | HIDE OR DIE coins 508 -> 1,374 -> 1,623 and gems 10 -> 17 -> 23 over 10.9 min of video = about 100 coins and 1.2 gems per minute (calc) | [yt:sufYzcUMjE0 f1-f3] |
| XP cadence | native XP pops "+4,740", "+16,645", "+24,870" (Bobby's Daycare), "+6,882" (Scream and Run), "+20,172" (Hide or Die Short) | [yt:lU28D4mjSZY f1-f3, J7rgNzyQjAA f1, IFAFCEjXP2Y f1] |
| events per minute | not measured | - |
| minutes per session / sessions per day | HIDE OR DIE 26.5 / 1.58; TEDDY 19.2 / 2.70; SCREAM AND RUN 15.8 / 1.39; GRILLA 13.5 / 1.42; Find Anomalies 9.7 / 1.17; cluster median 17.3 / 1.23 | [api] |

[api] pattern: the 23 cluster islands with sessions under 13 min have median D1 8; the 10 with 1.45+ sessions a day
have median D1 18 [api, calc]. A session that ends with the content (a finished story, a solved camera shift) is short
and does not come back.

**Stopwatch later:** join -> control; join -> role reveal; role reveal -> first chase contact; repair time per
generator; skill-check window; round length x5 (survivor win and monster win); caught -> spectate; last catch -> next
role roll; lobby time; coins per round; how often a player becomes the monster in 10 rounds.

---

## 8 Feedback and feel

- **Catch:** "GRABBED!" text centre [yt:8MbG0RlH3o4 f2]; monster face fills the screen (jumpscare framing)
  [yt:tNwSvEaCOMc f2, lU28D4mjSZY f1-f3]; native downed pose (TEDDY) [yt:y0TAivZAY78 f1]; heart lost (BL).
- **Progress:** generator circles fill with colour [yt:y0TAivZAY78 f3]; "x/5" counter; "REPAIR" prompt on a generator
  [yt:J7rgNzyQjAA f2]; timer turns red under 10 s [yt:VVd50nvbAWY f3].
- **Reward:** Fortnite's own purple "+X XP" pops in the world (accolades), large numbers (4,740-24,870) [yt:lU28D4mjSZY,
  IFAFCEjXP2Y]; coins / gems / bananas tick up; end stat card [yt:ggawPC4g9X4 f3].
- **Sound:** not observable; titles promise screams ("SCREAM AND RUN", "Bro Was So Scared He LEFT THE GAME!") [yt
  titles]. Owner rule stands: one short sound per action [ref:level-metrics-and-speed 4].
- **Camera:** winners third person (HIDE OR DIE killer over the shoulder, TEDDY survivors); first person in the gorilla
  wave, SCREAM AND RUN, MOUSE, Bobby's; GILLA toggle, SCREAM AND RUN added third person [frames, web].
- **Movement:** native run, wall kick, shove, doors [yt:ggawPC4g9X4 f1]; gorilla islands give everyone gorilla arms on
  screen (custom first-person body) [yt:VVd50nvbAWY f1-f3].
- **Why it feels fast:** short phase timers (hunt <= 1 min, escape 38 s), a role roll every round, a red timer;
  **why it feels slow:** hub walks, map votes and 39 s pre-rounds; a linear story's 20 min run to "The End".

---

## 9 Meta and come-back

| system | where it lives | evidence |
|---|---|---|
| two currencies (coins + gems) | HUD BL (lobby and round) | HIDE OR DIE [yt:sufYzcUMjE0 f1-f3] |
| one currency (bananas / coins) | HUD BL / MR, end card | GORILLA H&S, TEDDY, Rainbow, prop hunts [frames] |
| level + XP bar, leaderboard with LV and WINS | HUD BL + TR | GRILLA, GILLA [yt:VVd50nvbAWY, tNwSvEaCOMc] |
| shop, wardrobe, skin shop | key hint "F Shop", "Shop / Wardrobe / Swap Item"; GILLA hub shop with gorilla mannequins, LIMITED shop | [yt:VVd50nvbAWY f1, 8MbG0RlH3o4 f1, tNwSvEaCOMc f3] |
| playtime quests | HUD TL panel | Rainbow "Get Rewards Every 10 Minutes Of Playing", Grinch "PLAY FOR 60 MINS" [yt:GHLNlHm_rIM f2, ZZ-Knlt93WM] |
| secret codes (free items) | world (code doors) | "HIDE OR DIE ... FIND ALL SECRETS CODES" 4,945 views, "ALL+6 NEW SECRET CODES" 2,230, Short 23K; "SECRET GILLA CODE" Short [yt search] |
| cross-promotion | lobby billboards | HIDE OR DIE lobby advertises SMILY [HORROR] [yt:sufYzcUMjE0 f2] |
| events | new map + monster per event | SCREAM AND RUN: Backrooms event (3 weeks ago), Play-Place event (13 days), Jupiter (16 h) - about one every 1-2 weeks (calc from upload ages); "NEW MAP & NEW MONSTER in Scream and Run!" Short 63K [yt search] |
| update rhythm | island version in the native watermark | TEDDY version 205 (video 8 months old); SCREAM AND RUN version 38 (video 6 days old) and 43 (16 hours old); GILLA version 8 after 4 days; GRILLA version 4 [frames] |
| content updates | community posts | HIDE OR DIE: new monsters, a prison map, a forest map [web:fortnite.com via search]; TEDDY: 4 bear traps, generators instead of keys [web:TEDDY post via search] |
| monetization | not seen | no V-Bucks prompt in any frame; gems look premium (guess: earned) |

---

## 10 How it gets clipped

- **Long videos are small.** Fortnite horror long-form in the last month: 8-848 views typical (SuperBooZeus "(Fortnite
  Creative 2.0)" series 175-593; LJD 19; WolfRyder 34); walkthrough "(TUTORIAL)" channel Victrail 848-6,607; secret
  code videos 2,230-4,945; a kid-streamer prop hunt 55 [yt search 2026-11-30].
- **The big numbers belong to the originals**, not the Fortnite remakes: "I Played GILLA.." 2,016,043; "The Gilla
  Imposter" 871,305; "I Played EVERY Version of Gilla" 241,416; "I Played Every Gilla Copy…" 227,219; Shorts "Ranking
  the MOST BRUTAL Grilla Moments" 2.3M (#gillavr / #gorillatag tags = the VR game); Roblox "Every Jumpscare - Scream
  And Run" 1.5M; Roblox Bobby's Daycare walkthroughs 19,890-66,710; "2011 Jupiter Incident found footage" Short 1.03M
  (the source of the [JUPITER] word) [yt search; titles and tags, not frame-checked]. Fortnite creators harvest the
  search demand these create.
- **Fortnite Shorts that worked:** "3 NEW Horror Maps in Fortnite!" 5.5M - face-cam bubble top, captions ("and
  eliminate the rest", "which has amazing graphics"), one of the three is TEDDY (code in the native watermark)
  [yt:3Vm-JJesUcY f1-f3]; "NEW MAP & NEW MONSTER in Scream and Run!" 63K; "Hide or Die!" 24K; "HIDE OR DIE ... SECRETS
  CODES" 23K; "Bro Was So Scared He LEFT THE GAME!" 20K; "actually a really fun mini game Hide or die 6386-2237-2556"
  4.6K with the code typed in pink under the timer [yt:IFAFCEjXP2Y f1-f3]. Rejected: "Cat in the Hat Speedrun - Scream
  and run" 195K = AI cat images + reaction cam, no gameplay [yt:_EIWZ8Avv04].
- **Clip formats:** list ("3 new horror maps"), reaction ("so scared he left"), novelty ("new map and new monster"),
  secret codes, "POV the monster is chasing you" [yt titles].
- **Thumbnails:** monster face 50-70 % of the frame, 1-3 word title, a reacting victim or streamer face, "FORTNITE
  CREATIVE 2.0" badge [yt:tNwSvEaCOMc thumb, VVd50nvbAWY thumb, lU28D4mjSZY thumb, rkNRwsxiiDc thumb].
- **Is the code visible?** In raw gameplay Fortnite's own watermark shows creator, code and version top-centre and is
  readable at 720p [yt:VVd50nvbAWY f2, y0TAivZAY78 f1]; Rainbow puts its code on its own HUD (4.5 % H)
  [yt:GHLNlHm_rIM f1]; the 5.5M Short shows TEDDY's code only in the small watermark [yt:3Vm-JJesUcY f2].

---

## 11 Winners vs losers inside the cluster

1. **Round-based roles beat a finished story.** Winners: TEDDY 35 / 22 (1 vs 6, rounds), HIDE OR DIE 29 / 16 (killer
   chance 15 %), SCREAM AND RUN 24 / 11 (become the beast), FNAF Night Shift Survival 23 / 11, THE 13TH FRIDAY 20 / 8,
   BE AN ANOMALY OR GUARD 21 / 7 [api]. Losers: islands tagged "first person" (n = 62): median D1 8 / D7 1, 0 reach
   D1 25, 44 in the D1 <= 12 band [api, calc]. MOUSE ends on "YOU ESCAPED IN 20:01 - teleporting to the ending lobby"
   [yt:rkNRwsxiiDc f3] and holds 8 / 1; Backrooms Odyssey fell from 51,677 to 2,782 players in 7 days with D1 2-3;
   BOBBY'S DAYCARE peaked at 77,665 on 25 Nov and held 11 / 2; ESCAPE THE T-REX 10 / 5; Japanese Horror Boundary
   Shrine (story tag) 5 / 1 [api daily].
2. **The same rules with a trend skin got the traffic, not the return.** GORILLA HIDE AND SEEK uses HIDE OR DIE's
   loop and screen layout (5 generators, 2 hearts, distressed timer, survivors / generators counters top-left)
   [yt:ggawPC4g9X4 f1 f2 vs Re5duDUbavk f2]: 131,819 players on 26 Nov, 29,672 on 28 Nov, D1 19 -> 7 [api daily];
   the original holds 28-38K with D1 23-33. The trend word bought up to 4x the original's daily traffic at its peak
   (131,819 vs about 34,000) and half the return (D1 17 vs 29 as 7-day means).
3. **Trend-name clones fade inside a week.** Six gorilla-titled islands above 1,000 a day: median D1 11.2, D7 1.2
   [api, calc]; GRILLA -59 % from 25 to 29 Nov against a rising platform; GORILLA [HORROR] (katstudios) D1 6 -> 3;
   GILLA [LETHAL APE] D1 6. GRILLA and GILLA give every player a custom gorilla body in first person (C4 cost) and a
   full-server leaderboard, and neither shows a role roll [yt:VVd50nvbAWY, tNwSvEaCOMc]. GILLA's extra loot-escape
   systems (backpack, cash, weight, shop, map vote) did not add play time: 14.7 min per player per day vs GRILLA's
   19.1 [api].
4. **A trend word on an existing retainer works (causality is a guess: the platform rose 1.38x that weekend, the island 2.1x, so about 1.5x above the platform; the weekend alone explains part).** SCREAM AND RUN added [JUPITER] (the "2011 Jupiter Incident"
   found-footage Short, 1.03M views) as an event map: 34,558 -> 71,371 players, D1 31 on 28 Nov, D7 rising 8 -> 14
   [api daily, yt:eaamalahAZ0]. The new single-purpose Jupiter islands: JUPITER 2011 [HORROR] D1 3, 5.4 min per
   day; 2011 JUPITER INCIDENT D1 9 [api]. Same word: event on a loop = growth; island around the word = one visit.
5. **Prop hunt with a seasonal / IP skin stays in the band.** 16 prop-hunt titles above 1,000 a day: median D1 8 /
   D7 2, none reaches 25 [api, calc]. GRINCH 147,792 players on 29 Nov with D1 7; Home Alone 13 / 3; Supermarket 12 / 2
   (27,551 a day, growing, but D1 10-13 every day) [api]. Hide and seek does better when the twist is in the rule,
   not the skin: Rainbow (hide as yourself in a one-colour room, new colour every round, 10 rounds, 100+ maps) 22 / 6
   at 20,729 a day; CHAMELEON HIDE AND SEEK 12 / 2 [api, web].
6. **Anomaly: long first session, no week two.** 11 anomaly titles: median D1 14 / D7 2 [api, calc]. ANOMALY FARM
   31.9 min per session but D7 2; Sell Pizza 19.1 min, 1.47 sessions, D7 2; Find Anomalies 9.7 min, daily D1 4. The
   one with roles (BE AN ANOMALY OR GUARD) has D7 7 - the anomaly theme needs the role split too.
7. **Session shape predicts return.** Cluster islands with >= 1.45 sessions a day (n = 10): median D1 18; under 1.25
   (n = 84): median D1 7 [api, calc]. TEDDY's 2.70 is the cluster high, Murder Mystery (the non-horror sibling with
   hidden roles and short rounds) 2.81 at D1 38 / D7 27 [api].
8. **Meta is needed, not sufficient.** Winners all bank something every round (HIDE OR DIE ~100 coins and ~1.2 gems
   a minute (calc), TEDDY coins, Rainbow coins + playtime quest); but GRILLA / GILLA also have level, XP, wins and a
   shop and still fade [frames, api]. Without the round-and-role loop the meta has nothing to attach to.
9. **Updates are content, not fixes.** Winners add maps and monsters (HIDE OR DIE prison / forest maps and monsters
   [web]; SCREAM AND RUN 3 event maps in 3 weeks, version 38 and 43 in uploads 6 days and 16 hours old [yt]; TEDDY
   version 205 already in a video from about April 2026).
   A finished story has nothing to add but a "Chapter 2" (Bobby's Daycare's Roblox original shipped Chapter 2 as a
   separate release [yt titles]).
10. **HUD does not separate.** Winners range from 2 custom groups (TEDDY, SCREAM AND RUN) to 6 (HIDE OR DIE); losers
    from 3 (MOUSE) to 5 (Grinch) (section 6). The one HUD habit of the weak islands: a permanent playtime tracker
    (Grinch "PLAY FOR 60 MINS", D1 7; Rainbow "Get Rewards Every 10 Minutes", D7 6 against 14-22 for the hide-or-die
    style retainers) [ref:hud-budget e, yt:ZZ-Knlt93WM, GHLNlHm_rIM f2, api].

---

## 12 Blueprint for the skill

### (a) Rules
1. **Pitch horror only as a round-based asymmetric chase:** 1 monster vs 5-9 survivors on an 8-10 player server
   (TEDDY 7 players on its stat row [yt:y0TAivZAY78 f3]; HIDE OR DIE <= 10 [web:destructoid via search, not re-checked]; GORILLA H&S "8/9" survivors left [yt:ggawPC4g9X4 f2] - its server cap of 10 is (guess)). Skeptic note: GORILLA H&S is first person with gorilla arms [yt:ggawPC4g9X4 f2], so it is a trend-skin sibling of this loop, not a proof of the third-person rule below.
2. **Re-roll the monster every round** with a shown chance (HIDE OR DIE: "Killer Chance: 15%") and give out-of-luck
   players a path to the monster role inside the round (SCREAM AND RUN orb) or a side switch when caught.
3. **Survivor objective = 5 repair points**, shown as "x/5" top-left next to "survivors left x/y"; finishing them
   opens the exits or cuts the timer; a failed skill check reveals the survivor.
4. **Round 4-8 min, gap <= 10 s** (measured anchors 4:10, 7:30, ~5:00; prop hunt gap 7 s); no map vote longer than
   6 s; no pre-round over 15 s.
5. **Third person, survivors in their own Fortnite skins (seen for TEDDY and HIDE OR DIE only);** only the monster gets a custom body; first person only as
   a toggle (0 of 62 first-person-tagged islands reach a 7-day D1 25). (guess for causality: the tag group also holds the story escapes, so camera is confounded with format. Counter-example inside the group: SCREAM AND RUN, tagged first person, D1 24 / D7 11 at 47,505 a day, and its own frame shows no avatar, i.e. first person [yt:eaamalahAZ0 f3]. Conflict with the reference: [[fortnite-fit]] 1.4 lists the First Person Camera device as Beta, and the report's rule makes no claim that first person is impossible - it is a preference, not a measured cause.)
6. **Two lives per survivor;** a catch = native downed state or "GRABBED!" + carry, not instant removal; out = spectate
   with previous / next.
7. **HUD core = 3 custom elements** (objective counter TL 4 % H, timer TC 7-9 % H, lives BL) + role items <= 4 slots;
   total <= 5 groups; centre empty except the pre-round role card and the catch text.
8. **Pay every round:** a soft currency (~100 a minute in HIDE OR DIE (calc; video length not re-checkable, metadata fetch failed with 429, so treat as (guess))) and a rare one (~1 a minute) spent in a
   lobby shop on monster skins and survivor items; show the totals in the lobby and on the end card.
9. **End every round on a stat card** (caught, time, eliminations, currency) and go straight to the next role roll.
10. **Launch with >= 3 maps; add a map or a monster every 1-2 weeks, run a named event every 2 weeks** (SCREAM AND
    RUN cadence); a new trend word goes on as an event map of the existing island, not as a new island.
11. **Teach on the loading screen:** 3 lines with role icons (GORILLA H&S); in game only Fortnite's key-hint list.
12. **Proximity voice on** (Attenuate Voice 5 m full / 35 m falloff [ref:fortnite-fit 1.5]) - the winners pitch
    "scare your friends" (effect not measured).
13. **Title = imperative pair or monster name + [HORROR]**, 2-4 words; run `words` first: gorilla words median D1 11.2,
    "jupiter" 8, "anomal" 14, "hide or die" 29 (the original only).
14. **Thumbnail = one monster face filling >= 50 % of the frame**, title <= 3 words, one reacting victim.
15. **Judge D1 by the daily values**, not the 7-day mean (Find Anomalies: mean 30, daily 4).

### (b) NEVER
1. Never pitch a first-person linear story / escape / "chapter" horror (tag "first person": median D1 8 / D7 1, 0 of 62
   reach D1 25; MOUSE "The End" screen).
2. Never pitch a seasonal or IP skin on prop hunt as the hook (16 prop-hunt titles: D1 8 / D7 2; GRINCH 7).
3. Never build a new island around a trend monster or trend word (gorilla wave D1 11.2 / D7 1.2, GRILLA -59 % in 4
   days; Jupiter islands D1 3-9); never copy another island's loop and layout 1:1 (Epic rule 1.6 "Be Original"
   [ref:fortnite-fit 5]); never use brand mascot look-alikes (the clown and cat-in-hat monsters in SCREAM AND RUN are a
   takedown risk (guess)).
4. Never give every player a custom first-person body (gorilla arms) - C4 cost on every player, no proof it holds.
5. Never ship a one-run anomaly shift without a role split (anomaly titles D7 2; the role variant D7 7).
6. Never put a permanent "play for N minutes" tracker or a full-server leaderboard (32-40 % H) on the HUD.
7. Never rely on jumpscares and XP pops as the reason to return (Bobby's Daycare: +24,870 XP pops, D1 11 / D7 2).
8. Never darken with blur or heavy post-process for mood; use interior lighting and the flashlight (owner rule
   [ref:level-metrics-and-speed 4]).

### (c) The "one new word" slots
- **Can change:** the monster (look + one signature ability, e.g. traps, camera, teleport); the map theme set
  (playroom, diner, server room, ship); the repair object (generator -> fuse, battery, pizza order, baby bottle); the
  currency name (bananas); the event word on an event map (Jupiter, Backrooms, Christmas).
- **Must keep:** rounds of 4-8 min; 1-vs-many role re-rolled each round with a visible chance; a 5-step objective
  counter; 2 lives + spectate; third person with own skins; two currencies and a lobby shop; >= 3 maps at launch and
  a map / monster every 1-2 weeks; the 3-element HUD core.

### (d) Pitches
- **Pass:** "LIGHTS OUT [HORROR]: each round one of 8 players becomes the Night Janitor; the others hide, fix 5 fuse
  boxes in 6 minutes and escape - two lives, new map every week." (keeps every must; one new word: fuse boxes / janitor)
- **Pass:** "MALL AFTER DARK [HORROR]: 1 security-guard monster vs 7 shoplifters who steal 5 items and reach the exit;
  caught thieves become the guard's cameras for the rest of the round." (role split + weak-player path; anomaly theme
  as a role, like BE AN ANOMALY OR GUARD)
- **Fail:** "GORILLA DAYCARE [HORROR]: explore a haunted daycare in first person as a gorilla, find 6 keys across 3
  chapters and escape the monster." - one-and-done first-person story (D1 8 / D7 1 band), trend-name clone, custom
  body for every player; it will spike on the word and empty like MOUSE and GORILLA [HORROR].

---

## 13 Fortnite fit

**Native verbs and systems that carry the loop** [ref:fortnite-fit 1-3]: run, sprint, crouch, wall kick, mantle
(survivors); pickaxe / melee hit and native DBNO (TEDDY's downed survivor [yt:y0TAivZAY78 f1]); proximity voice; round
settings (Total Rounds, time limit, Spawn Limit 2 = two lives, Join In Progress = spectate); team settings for the 1 vs N
split (Teams: Custom, team size 1 / 9); Class Designer + Class Selector for monster / survivor loadouts; Item Granter for
role items (trap, camera, flashlight); Skilled Interaction device for generator repairs with a fail event (= "fail a
repair and the monster sees you"); Tracker device for "x/5"; Timer device; Barrier / Lock for exits; Hiding Prop and
Prop-O-Matic for lockers and prop hunts; Accolades for the XP pops; HUD Message for the role card; Day Sequence for
per-area darkness; Changing Booth in the lobby.

**Devices / Verse on top:** role roll with a set chance and a "become the monster" path (small Verse); persistent coins
+ gems and the lobby shop (persistable record, 2 numbers - sim package counted once); custom monster character on a
player (how the leaders do it: not established; guess a custom skeletal mesh / character swap or a hidden player with a
follower mesh - a C4 cost); end-card UI (small Verse UI).

**Fit score** (rubric [[fortnite-fit]] 6):
| concept | C1 verb (3) | C2 frame (2) | C3 screen (2) | C4 engine (2) | C5 proof (1) | FFS |
|---|---:|---:|---:|---:|---:|---:|
| Asymmetric chase as in rule set (a) | 2 (run, hide, interact; monster melee) | 1 (one custom system: role roll + currency / shop) | 2 (<= 4 small elements) | 1 (custom monster body) | 1 (HIDE OR DIE 33,858) | **7 / 10** - cost: the monster character |
| Gorilla-wave clone (custom body for all, first person) | 2 | 1 | 1 (32-40 % H leaderboard) | 0 (custom body per player + first-person camera device) | 1 | **5 / 10** |
| First-person linear escape | 2 | 1 (scripted story flow) | 2 | 1 (First Person Camera device, Beta) | 1 | **7 / 10** |
| Seasonal prop hunt | 2 (hide as a prop) | 2 | 2 | 2 | 1 | **9 / 10** |

Reading: fit does not separate winners from losers here - the native prop hunt scores 9 and retains worst (D1 8),
the linear escape scores 7 like the winning form. **Gate on session shape (rounds + role roll + 5-step objective),
not on fit**, exactly as [[fortnite-fit]] finding 2 warns ("fit is a gate, not a promise").

---

## 14 Gaps

- No timing measured: join -> first action, repair time, skill-check window, real round lengths, lobby time, catch ->
  spectate. Only timer reads in mid-video frames.
- No Fortnite gameplay video found for Find Anomalies [COOP] or Sell Pizza [Anomaly]; Clone Baby Care only filmed off a
  TV (labels readable, no sizes). The anomaly loop is described from search snippets and the Roblox originals.
- TEDDY frames come from an 8-month-old video (version 205); the current version and its maps were not seen.
- Map sizes in tiles, spawn layouts and hiding-spot density: not established (no overview shots).
- How the leaders put a custom monster body on a player (device, Verse or mesh trick): not established.
- Whether proximity chat is on in each island, and its effect: not established (voice icons seen only in TEDDY).
- Meaning of the gorilla icon + number in GRILLA / GILLA (survivors left or currency) and of the "Film Maker" icon in
  GORILLA HIDE AND SEEK: not established.
- Whether GORILLA HIDE AND SEEK and HIDE OR DIE share a creator or a bought kit: not established (identical layout).
- Monetization (V-Bucks items) in any of these islands: not seen.
- fortnite.com island pages and Epic community posts were read only as search snippets (login wall on
  communities.epicgames.com); creator names differ between sources for HIDE OR DIE (baxiop / mc_corbac) and TEDDY
  (goodgamers / atomic).

---

## Verification (skeptic, 2026-11-30)

**Checked.** All 22 [api] rows of section 2 re-run with `island` (one batch); group statistics re-run with `work_horror/groups.py` (146-island cluster); daily curves re-run with `daily.py` (9 islands); creator codes via `islands.jsonl`; BACKROOMS / FNAF MULTIVERSE [ROGUELIKE] via `find`. Frames opened (22): Re5duDUbavk f2; sufYzcUMjE0 f1, f2, f3; y0TAivZAY78 f1, f2, f3; ggawPC4g9X4 f1, f2, f3; eaamalahAZ0 f3; tNwSvEaCOMc f1, f2; GHLNlHm_rIM f1; VVd50nvbAWY f3; DgGa4Y1VErY f1, f2; 3Vm-JJesUcY f1, f2; rkNRwsxiiDc f1, f3; IFAFCEjXP2Y f2.

**Confirmed.** Players, minutes, sessions and growth for all rows; HIDE OR DIE 6/6 + 0/5 + 2 hearts + 4 role items + 4 key hints, "Killer Chance: 15%", coins 508 / 1,374 / 1,623 and gems 10 / 17 / 23; TEDDY 7:30, 5 circles (3 filled in f3), version 205, voice icons, native quickbar and markers, 7 players on stat row; GORILLA H&S rule card (3 lines), 8/9, 4/5, 590 bananas, end card 6 / 4:10 / 4 / 0707; SCREAM AND RUN "Become the beast 4:54", version 43, 3-slot hotbar with Buy; GILLA 00:38 ESCAPE, backpack 2/4 $1,795 4/15 kg, First / Third Person toggle; Rainbow code on HUD, ROUND 02/10, hearts 11 / 1, coins 390; GRILLA 0:08 LEFT IN THE HUNT, LEVEL 1 35/100, F Shop; Supermarket 2:30 / 8 / 7 / 7/16 and 1:43 / 5 / 4 / 4/16 / 250; MOUSE "The End 20:01, teleporting in 6s"; the 5.5M Short layout (face-cam bubble, caption, TEDDY code in watermark); Short IFAFCEjXP2Y code under timer, +20,172 XP. Daily curves of GRILLA, GILLA, GORILLA H&S, SCREAM AND RUN, HIDE OR DIE, TEDDY, Backrooms Odyssey, Sell Pizza, Find Anomalies (33, 100, 4, 4, 4, 4). Cluster stats: first-person n 62 / D1 8 / D7 1 / 0 reach 25; prop hunt n 16 / 8 / 2; anomal n 11 / 14 / 2 and none in the D1 <= 12 band; ppl >= 1.45 n 10 / D1 18; ppl < 1.25 n 84 / D1 7; [HORROR] bracket n 70 / D1 9; BACKROOMS and FNAF MULTIVERSE [ROGUELIKE] 19/8 and 18/8; TEDDY shares creator `goodgamers` with Bed Wars.

**Corrected (what -> what).**
- TEDDY D1 34 -> 35; SCREAM AND RUN 23 / 10 -> 24 / 11; GRILLA D1 20 -> 21; GORILLA H&S D1 15 -> 17; Find Anomalies mean 29 -> 30; Sell Pizza D1 16 -> 17; ESCAPE THE T-REX D7 4 -> 5; Backrooms Odyssey D7 2 -> 3 (live call vs first draft; all in the table and text).
- "TEDDY and HIDE OR DIE hold D1 >= 25 on every day" -> HIDE OR DIE dips to 23 on 24 Nov (daily 23-33); only TEDDY (28-39) holds 25+ daily.
- "81 of 146 (55 %) in the D1 <= 12 band" -> 78 (53 %); first-person band 45 -> 44.
- "D1 >= 25: 2 of 146" -> 2 on a sound mean (3 with the Find Anomalies artefact).
- Gorilla-title group median D1 10.5 / D7 1.3 -> 11.2 / 1.2 (four places); GORILLA H&S 7-day D1 15 -> 17 in the "half the return" comparison.
- GORILLA H&S "launch spike ... fading" -> also rebounded to 59,795 on 29 Nov (D1 still 7).
- GRILLA leaderboard 11 rows -> 10, row height "1.5 % H" -> pitch about 2.9 % H (text 1.5); GILLA leaderboard 14 rows / 31 % H -> 12 rows / about 40 % H; the "4-5x" comparison to hud-budget's 7 % H -> 5-6x; the BL "coin 6" in GILLA -> a monkey-head icon with 6, not a coin.
- HIDE OR DIE lobby "night street" -> night grass yard with billboards.

**Removed or marked unverified.**
- "4:10 monster wins" and "monster view" of the end card: the card shows no role or winner (unverified).
- HIDE OR DIE timer direction and format (read as MM:SS:cs, guess); whether the pink-black figure in Re5duDUbavk f2 is the killer's own view is not shown.
- Currency rate "~100 coins / 1.2 gems a minute": the 10.9 min video length could not be re-checked (video metadata files hold only HTTP 429 errors), so it is a (guess); the three frames also all sit in role-roll / lobby moments, and spending between frames is unknown.
- GORILLA H&S server cap 10 (guess); HIDE OR DIE "up to 10 players" rests on a search snippet not re-checked.
- Rule 5 (third person): causality is a guess; SCREAM AND RUN (first person, D1 24 / D7 11) is a near counter-example.
- "[JUPITER] event pushed SCREAM AND RUN": causality is a guess (platform rose 1.38x, island 2.1x).
- MOUSE's identity in rkNRwsxiiDc is not visible on any checked frame (no code or title); it rests on the search result. Frames of prop hunts come from a streamer video with a face-cam overlay, but the HUD stays fully visible, so counts are usable.
- Not re-checked (web snippets, YouTube view counts, upload ages, Roblox comparisons, palettes, sizes of the other HUD elements): left as cited.

**Conflicts with references.**
- [[platform-data]] still lists Find Anomalies D1 29 (the report's correction stands: daily 4) and older D1 values for GRILLA / GILLA / GORILLA H&S / TEDDY (1-2 points lower).
- [[hud-budget]] says both horror islands hide the native quickbar; TEDDY keeps it (already noted in section 6), and hud-budget gives HIDE OR DIE a 6 % H timer where the frame measures about 7.5-9 % H (noted in section 6).
- [[fortnite-fit]] scores the First Person Camera device Beta (C4 1); the report's camera rule is a preference drawn from tag statistics, not a platform constraint.
- [[level-metrics-and-speed]] gives hide / prop hunt round limits of 5 min plus 30-60 s hold; the report's 4-8 min and "pre-round <= 15 s" rule (rule 4) are partly beyond the measured anchors (7 s gap, 39 s pre-round observed) - treat the <= 15 s as a design target (guess).

**Trust level: medium-high.** Numbers and HUD counts are sound after the corrections; the weak parts are causal statements (camera, trend word, currency rate) and timing, which the report already flags as not measured.
