# Format blueprint: Red vs Blue / Bed Wars / Murder Mystery

> **Read when:** gate 3 for this format - sections 11 (winners vs losers) and 12 (blueprint) first.
>
> Format blueprint of the v3 upgrade (research 2026-11-30, Epic API snapshot 23-29 Nov 2026). It was checked by a second agent (section "Verification" at the end). Re-check numbers you
> build on with `F island` (`F` = `python -I -X utf8 <skill>\scripts\fn_platform.py`). D1 of islands live under 7 days
> is inflated in plain 7-day means; the current script weights by players. Paths starting with `S/` point into the
> research workspace; frames: `references/frames/teams/` (with [[frames/teams/captions|captions]]); island list: [[formats/islands/teams]].

Snapshot 23-29 Nov 2026 (Epic API, [api]); 20 videos pulled, frames of 17 looked at (list in section 14). Frames live in
`S/v3/frames/teams/` (contact sheets in `sheets/`), picks with captions in `references/frames/teams/`.
S = `/tmp/claude-0/-home-user-TTrading-Dashboard/4b9ff467-fe16-501c-9436-d939c3964d01/scratchpad`.

---

## 0 Answers to the lead's questions (short, each with its evidence tag)

**MEGA RED VS BLUE (444K/day, D1 34 / D7 20) vs MONSTER (14.4K, D1 9) and COLD (13.1K, D1 8): what differs?**

| point | MEGA (and CRAZY, same creator `rvb`) | MONSTER / COLD |
|---|---|---|
| Base layout | Two halves, every wall and floor tile in pure team colour (red ~#ad072d, blue ~#3d4ee7), split by one wall with a yellow arch gate in the middle; minimap also reads red / blue [yt:E5b3tqGBJOA f1,f2], [yt:XSJwawUw_KM f1,f3], [yt:lCQILPPqYT4 f3] | MONSTER: cyan / white / pink arena, the team colours are gone; weapons on an "EXOTIC" sign wall, rank-up arrow gates, a giant gift-box prop [yt:V0cwyjgnXk4 thumb,f1,f2]. COLD: no video found (gap) |
| Weapon wall | Free: dozens of guns hanging on a white wall at the back of the base, walk up and take [yt:PQdpMHjTbe0 thumb]; loading screen promises "All Guns / All Vehicles" [yt:E5b3tqGBJOA f1] | MONSTER: guns cost coins (one pickup prompt seen: "PICK UP UNSTABLE THUNDERCLAP DMR - 50" coin icon; that every gun is priced is (unverified)) and the player starts "Unranked 0/100" [yt:V0cwyjgnXk4 thumb,f3] |
| Respawn / flow | Endless match: the elapsed clock under the minimap reaches 20:33, 31:11, 38:12, 42:07, 75:00, 78:07 while the score keeps climbing (107-60 ... 240-428) [yt:E5b3tqGBJOA f2,f3], [yt:PQdpMHjTbe0 f2,f3], [yt:XSJwawUw_KM f1,f3]; builds reset on a timer without ending the match ("BUILDS ARE BEING RESET!") [yt:PQdpMHjTbe0 f3]; respawn length not measured | MONSTER: score 0-0, round clock 1:22 / 4:01, player counter "1" - the filmed server was empty [yt:V0cwyjgnXk4 thumb,f2] |
| Score display | Plain "RED vs BLUE" + two numbers top-centre under the code, ~3 % H [yt:E5b3tqGBJOA f2]; CRAZY uses a red / blue bar [yt:lCQILPPqYT4 f3] | MONSTER: native-looking "0 [clock] 0" bar; 0-0 [yt:V0cwyjgnXk4 f2] |
| First minute | Spawn in own base next to the gun wall, code terminal and vehicles; first shot within the first minute (guess, not measured) | MONSTER: a shop decision before the first fight (coins, exotic wall, unranked) (guess from f1-f3) |
| Round length | No round end seen in 78 min of clock; server ~7-8 eliminations per minute (calc: 167 at 20:33, 247 at 31:11, 292 at 38:12, 325 at 42:07, 661 at 75:00, 668 at 76:04) | not measured |
| The numbers | 22.7 min per session, 1.60 sessions per day; players rose 319K -> 567K over the week [api] | MONSTER 18.2 min, 1.14 sessions, players fell 27.2K -> 5.2K in 7 days (a Discover test running out); COLD 17.2 min, 1.21 sessions, peak CCU 2,359 on day 4 when 17.4K players came (0.14 that day; 0.18 against the 7-day mean 13.1K; MEGA 0.05 = COLD's traffic is spiky) [api, metrics] |

Verdict: the losers are not worse arenas at first glance; they break the three promises the title makes: **free
guns at once, a full server, the red/blue read**. Losers spend the player's first minute on a shop, on an empty or half
empty server, in a non-team palette - and their first session is 5 minutes shorter (median 17.2 vs 23.0 min per session
over the team-mode islands >= 3,000/day, D1 <= 12 vs D1 >= 25, n = 9 / 14 [api]). Also: MEGA and CRAZY share one
creator (`rvb`), SUPER and STAR WARS RvB share `typicalgamer`: the winners are studios with a shorts channel that sells
secret codes (section 10).

**What keeps Bed Wars (44 min, 2.01 sessions/day)?** A match with a real arc: 4 teams of 3 on 12 slots, a bed with
7,500 HP per team, gold and diamond spawners on timers ("GOLD NEXT SPAWN IN 36 SECONDS"), a shop, and a player counter
that falls 12 -> 11 -> 10 -> 8 as teams are knocked out [yt:ORLeHhmVaB0 f1-f3], [yt:g-0Z1NsVOZg f1-f3]. Each match
ends (so "one more" exists) and each match teaches a lesson (bridge, defend, rush). On top: persistent gems (8,721-8,821
on screen) and XP pops for every pickup ("+1,308 EXP gold", "+620 EXP diamonds") [yt:g-0Z1NsVOZg f2],
[yt:ORLeHhmVaB0 f3]; a new map or loot pool every few weeks (VOLCANO, HIGHRISE, Lucky Blocks LTM) [web:fortnite.com/@goodgamers/7048-8422-2298 via search], version 420 -> 423 seen in two videos (time between them not known, video metadata blocked: "about two weeks" is (unverified)) [yt:g-0Z1NsVOZg thumb], [yt:ORLeHhmVaB0 thumb].

**What keeps Murder Mystery (52 min, 2.81 sessions/day, D1 38 / D7 27)?** Short rounds with a role lottery: a
"Survive" timer read at 2:59 / 2:50 / 2:02 / 1:42 / 1:33 / 0:58 (round about 3 min, guess) and "Game Starting 0:13"
in the lobby [yt:CxG7LLmn9-4 thumb,f2,f3], [yt:F4Opvi69bew f1-f3], [yt:0RrpB6wBUcI f3]; so 4-6 rounds per 18-minute
session (calc). Every round can make you the murderer; the lobby sells the odds ("INCREASED ODDS - higher odds of
becoming the murderer - 75 gold") and perks (Invisibility) [yt:CxG7LLmn9-4 f2]. Quests that pay coins ("Be the Hero 0/1
- 300", "Play 20 minutes 4/20 - 250", "Win round 0/5", "Murderer Win 0/1") [yt:CxG7LLmn9-4 thumb,f2], [yt:meFiPgV2olc f2],
[yt:0RrpB6wBUcI f3], a timed 2x boost ("2x 1h 29m") [yt:meFiPgV2olc f2], rotating themed maps (hotel, house, carnival,
tropical plaza, dark forest) and a version counter that went 396 -> 430 -> 447 [yt:meFiPgV2olc f3], [yt:F4Opvi69bew f2],
[yt:CxG7LLmn9-4 thumb]. Social: proximity play with emotes ("EMOTE TOGETHER") and a creator scene that films "teamers"
(SnowTex, 27-170K views per video) [yt:0RrpB6wBUcI thumb,f1].

---

## 1 One sentence - what the player does, in a player's own words, and the title pattern of the leaders

- Red vs Blue: **"Grab any gun off the wall, run out and kill reds; type secret codes for broken weapons."** (17 words)
- Bed Wars: **"Collect gold, buy gear, bridge over, break their bed, protect yours."** (11 words)
- Murder Mystery: **"Find out who the murderer is before he gets you - or be him."** (13 words)

Title pattern of the leaders: `<ONE ADJECTIVE> RED VS BLUE` + optional 🔴🔵 (MEGA, CRAZY, SUPER - all upper case,
2-4 words, no subtitle) [api]; Bed Wars and Murder Mystery are the bare genre name, title case, no emoji. Adjectives that
did not work this week: MONSTER (D1 9), COLD ... OG RVB (D1 8), FUN (D1 9), VERITY (D1 12) [api]; "OG" + red vs blue:
~220 islands by title regex, one above 100 players/day (COLD, D1 8) [api find; the original "188" could not be reproduced]. CONFLICT: platform-data.md shows "OG" overall is not a dead word (219 islands >= 100 players/day, 67 >= 1,000, median D1 16), so the claim holds for red vs blue only.

---

## 2 Reference islands

Growth = (Fri-Sun / Mon-Wed) / platform 1.38. Creator from `S/epic/islands.jsonl`. **Bold = study first.**

| code | title | creator | players/day | min/player/day | min/session | sessions/day | D1 | D7 | growth vs platform |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| **8234-1352-6956** | **MEGA RED VS BLUE** | rvb | 444,252 | 36.1 | 22.7 | 1.60 | 34 | 20 | x1.13 |
| 2898-7886-8847 | CRAZY RED VS BLUE 🔴🔵 | rvb | 203,546 | 30.2 | 20.5 | 1.48 | 29 | 14 | x1.07 |
| **7048-8422-2298** | **Bed Wars** | goodgamers | 132,866 | 44.1 | 22.0 | 2.01 | 33 | 16 | x1.03 |
| **5253-8468-3364** | **Murder Mystery** | goodgamers | 103,459 | 51.6 | 18.3 | 2.81 | 38 | 27 | x0.90 |
| 2786-2114-8349 | SUPER RED VS BLUE 🔴🔵 | typicalgamer | 45,892 | 32.0 | 22.0 | 1.46 | 28 | 14 | x0.91 |
| 0105-1573-8859 | Winter Rockets VS Cars | 2xvoid | 34,094 | 25.6 | 18.1 | 1.42 | 21 | 6 | x0.99 |
| 7461-7665-4004 | CRAZY RVB RED VS BLUE ROUGE VS BLEU UNC | 1v1v1-1v1-1v1v1 | 29,663 | 31.5 | 21.2 | 1.50 | 28 | 13 | x1.01 |
| 2543-1561-6190 | STAR WARS RED VS BLUE | typicalgamer | 17,388 | 32.0 | 23.7 | 1.36 | 27 | 12 | x1.01 |
| 8820-1065-5051 | 🔴🔵MINECRAFT RED VS BLUE [SHOOTERS] | - | 20,004 | 25.5 | 21.3 | 1.17 | 14 | 5 | x2.21 |
| 3424-1388-0947 | ماب المعرقين PRO 💯 ("sweaty map PRO") | awa | 9,016 | 46.3 | 19.1 | 2.42 | 36 | 20 | x0.93 |
| 1188-8174-4193 | Bed Wars PVP - حرب الاسرة | suii | 3,188 | 44.0 | 20.4 | 2.16 | 37 | 19 | x0.99 |
| 7752-8466-9171 | 🦑Guards vs Players SquidGame Deathmatch | okayfine | 3,418 | 33.4 | 23.6 | 1.42 | 34 | 18 | x1.15 |
| 9426-2772-7549 | Winter Red vs Blue (new, 3 days) | smuti | 8,198 | 30.5 | 23.8 | 1.25 | 25 | - | - |
| 8178-7077-3523 | MURDER MYSTERY (new copy, 4 days) | f1ben | 2,526 | 11.7 | 6.3 | 1.42 | 0-2 | 0 | x456 (launch) |
| 7547-4246-1706 | PANDVIL BED WARS - SOLO (new) | - | 1,211 | 18.8 | 14.0 | 1.26 | 50 (n small) | - | - |
| 0566-9547-3224 | MONSTER RED VS BLUE 🔴🔵RVB | 1v1-1v1-v | 14,368 | 21.1 | 18.2 | 1.14 | 9 | 2 | x0.25 |
| 2543-7578-9440 | COLD RED VS BLUE - OG RVB 🔴🔵 | iceraptor | 13,142 | 20.8 | 17.2 | 1.21 | 8 | 1 | x1.42 |
| 3917-1289-9880 | SNIPER VS RUNNER - NEW SEASON | - | 8,959 | 18.9 | 16.9 | 1.12 | 5 | 1 | x0.56 |

Daily curves [api, metrics.jsonl]: MEGA 319K -> 567K players, D1 0.27-0.37 every day; MONSTER 27.2K -> 5.2K, D1 0.07-0.11;
COLD 5.0K -> 19.2K with a CCU spike of 2,359 on day 4, D1 0.06-0.10; Winter RvB 12.8K (launch) -> 4.8K, D1 0.33 -> 0.14.

**Study first:**
1. **MEGA RED VS BLUE** - the format's ceiling and the simplest screen: free gun wall, endless match, 4 custom HUD
   items, secret-code terminal; also the island the owner's OG RvB tried to be.
2. **Murder Mystery** - best retention in the cluster (D7 27, 2.81 sessions/day) with short rounds + role lottery +
   quest/coin layer; the model for any round-based social mode.
3. **Bed Wars** - the model for "team mode with an arc": objective (bed), economy on timers, elimination of teams;
   44 min per player per day with only 3 custom HUD items.

---

## 3 First 60 seconds

**MEGA RED VS BLUE** (beats from frames; no timings measurable from three mid-video frames)
1. Loading screen = the island itself with two lines of text: "All Guns", "All Vehicles", the red / blue halves, the
   yellow arch, a helicopter [yt:E5b3tqGBJOA f1]. The promise is made before the player can move.
2. Spawn inside the own (team-coloured) base (guess: no frame of the exact spawn); the gun wall, vehicles and the code
   terminal ("computer at the back of your base", keypad, press E) are in the base [web:games.gg mega-red-vs-blue-codes],
   [yt:321RyFv9itI f3].
3. Take guns from the wall: they hang free on a white wall, no price card [yt:PQdpMHjTbe0 thumb].
4. Out through the base front into the shared field; score already counting (the match never restarts) [yt:PQdpMHjTbe0].
- First screen: red or blue walls left and right, the gun wall, the code + "RED vs BLUE n n" top-centre.
- Seconds to first real action: picking a gun <= 10 s, first shot <= 30 s (guess, stopwatch needed).

**CRAZY RED VS BLUE**: a "MEGA RED VS BLUE - NOT READY - READY UP (HOLD)" panel appears top-centre on a 2898 server
[yt:iTxXB5yH7BU thumb] - a ready-up step exists at some point (cause not established).

**Bed Wars**: lobby = purple / magenta room, text "Determining Lobby Type" bottom-left, a bed on display
[yt:g-0Z1NsVOZg thumb], [yt:ORLeHhmVaB0 thumb]; then own island with the bed and the generator; first pickup + XP pop
within the first minute (guess). Wait time for a full 12-player lobby: not measured.

**Murder Mystery**: lobby countdown "Game Starting 0:13" with shop cards on the walls (Invisibility, Increased Odds 75
gold, "Queue Fortilla keycard - 750 gold") [yt:CxG7LLmn9-4 f2]; a player who joins mid-round sees "Partita in corso 2:13"
(match in progress) and waits in the lobby [yt:meFiPgV2olc f2] - up to one round of waiting (<= 3 min, calc).

---

## 4 Core loop and rules

| | Red vs Blue (MEGA / CRAZY / SUPER) | Bed Wars | Murder Mystery |
|---|---|---|---|
| Verbs | shoot, build (wood walls / ramps against the team wall), drive, type codes, buy perks | collect, buy, bridge-build, break, defend, shoot / melee abilities ("Taillade repoussante", "Ruee offensive" key hints) [yt:ORLeHhmVaB0 f3] | walk, hide, emote, deduce; murderer stabs, sheriff shoots [web:sportskeeda murder-mystery] |
| Loop | spawn -> gun wall -> field -> kill / die -> respawn; ~0.45 elims per player per minute (calc, 7-8/min on 16-18 players) | generator tick -> shop -> bridge -> attack / defend bed -> team out | lobby -> role draw -> 3-min round -> result -> lobby |
| Round length | endless; clock counts up past 78:07 [yt:XSJwawUw_KM f3]; build reset cycle (reset interval NOT established: 01:48 at 38:12 is a timer floating over the yellow gate in the world, and 06:55 at 42:07 sits top-right; they may be different timers; the old "every 8-10 min" guess is cut) [yt:PQdpMHjTbe0 f2,f3] | 8-15 min (guess; not measured) | ~3 min (max timer seen 2:59) |
| Win | none needed; team score climbs forever (CRAZY 476 kills at 41:00) [yt:UAbp0NA6MBM f3] | last team with a player standing | survivors outlast the timer or the sheriff kills the murderer; murderer kills all [web:sportskeeda] |
| Respawn | yes (time not measured; owner's build used 1 s [owner:og-rvb-build.md]) | while the bed stands (7,500 HP bed bar [yt:g-0Z1NsVOZg thumb]) | no; dead players wait for the next round (guess) |
| Between rounds | nothing - no round change; vault and build reset are timed events inside the match | lobby room (purple) | lobby with shop, quests, 13 s+ countdown |
| Keeps weak players in | respawn, free guns, perks bought with coins (2x Health 50, Ground Slam 30) [yt:iTxXB5yH7BU f1], secret-code weapons (500x damage, flying) any newcomer can type in [yt:x1oLs_94BjQ title], team score shared | team carries you; resources and XP pop on every pickup | a role lottery: anyone can be the murderer next round; innocents win by surviving; odds can be bought |
| How rules are learnt | none needed: red vs blue is self-explaining; loading-screen promise "All Guns / All Vehicles" | genre convention (Minecraft / Roblox) + "NEXT SPAWN" text | role text in the timer box ("Survive"), role-named quests ("Be the Hero") |

---

## 5 Layout and look

**MEGA / CRAZY (red vs blue arena)**
- Shape: one long rectangular box split in two halves by a wall; a yellow arch gate (CRAZY: the vault door with loot
  behind glass) in the middle of the dividing wall [yt:E5b3tqGBJOA f1], [yt:lCQILPPqYT4 f3], [yt:XSJwawUw_KM f1].
  Size: not measurable; walls look about 6-8 storeys of grid tiles, the field wide enough for a helicopter (guess ~25 x
  50 tiles, unverified).
- Every surface is team-coloured grid tile: red ~#ad072d (walls) / #d0435d (lit floor), blue ~#3d4ee7, the dividing
  line is where the colour flips; minimap shows the same two blocks [yt:E5b3tqGBJOA f2], [yt:PQdpMHjTbe0 thumb],
  [yt:UAbp0NA6MBM f1]. Cover: almost none placed; cover comes from players' wood builds (#bea58a ramps and walls in every
  live frame) [yt:E5b3tqGBJOA f2], [yt:XSJwawUw_KM f1].
- Base back: white wall with dozens of guns hung in rows; topical signs ("KPOP ITEMS", "999,999") and a parked vehicle
  row; secret pedestals ("PICK UP MYTHIC GOLDFISH") [yt:PQdpMHjTbe0 thumb,f1], [yt:XSJwawUw_KM f3].
- Sky / light: flat bright daylight, no fog, no night (all frames).
- 160 px thumbnail read: two solid colour halves + a yellow arch. That is the whole silhouette.

**AWA "sweaty map PRO" (best retainer; its frames carry a face-cam and big overlay numbers such as "19,999 /20", so its HUD row below is (unverified) beyond code + score + rank)**: indoor - a lit lounge / ship hall with wood floor, peg-board weapon wall, long
benches, windows; not red / blue tiles [yt:QprJhJ8qykw thumb,f2,f3]. Team colours live only in the score ("61 ضد 109").

**MONSTER (loser)**: white / cyan (#12e6fd, #1b8be2) tiled room, magenta neon frames, giant red gift with yellow ribbon,
rank-up arrow doors [yt:V0cwyjgnXk4 f1,f2]. No team colour anywhere in the frames.

**Bed Wars**: 4 small islands on open water, rock cliffs, green grass #82b927, sea / sky #8fccd6, cherry-blossom variant
with stilt houses [yt:ORLeHhmVaB0 f1], [yt:g-0Z1NsVOZg f1]; islands linked only by what players build. Lobby: flat
purple / magenta room. Thumbnail read: a bed + one team colour + "NEW <weapon>" card [yt:g-0Z1NsVOZg thumb].

**Murder Mystery**: realistic interiors at human scale (hotel corridor, living room with wardrobe and carpet #795539,
Japanese tea room), plus outdoor themed maps (carnival booths "Pretzels / Popcorn / Pig'n Pinch", tropical plaza, dark
forest) [yt:CxG7LLmn9-4 thumb,f3], [yt:0RrpB6wBUcI f1], [yt:F4Opvi69bew f1,f3], [yt:meFiPgV2olc thumb]. Many rooms, doors,
furniture to hide behind; warm palette. Thumbnail read: a "MURDER MYSTERY" logo + skull + red arrow at a hiding player.

---

## 6 HUD

Frames are 1280 x 720; sizes are read off the frame (+-1 % H). TL/TC/TR, ML/C/MR, BL/BC/BR = 3x3 grid.

| island | element | pos | size % H | native / custom | text seen |
|---|---|---|---:|---|---|
| MEGA | island code | TC | 2.2 | custom | "8234-1352-6956" (no pill, outlined white) |
| MEGA | team score | TC | 3 | custom (or native top-centre score restyled) | "RED vs BLUE 107 60" |
| MEGA | rank / XP progress with gem icon | TR under minimap | 2.5 (icon 5) | custom | "2,890 / 3,600", "11,080" |
| MEGA | perk label | BL above health | 3.5 (icon 6) | custom | "INSTANT RELOAD" |
| MEGA | transient | TC | 3 | custom | "BUILDS ARE BEING RESET!" TC; the "06:55" countdown sits top-right next to the minimap, not under the banner [yt:PQdpMHjTbe0 f3] |
| MEGA | team list, minimap + players / elims / clock, health, quickbar, build bar, materials, elim feed | TL / TR / BL / BR | - | native | "16 · 6 · 20:33" |
| CRAZY | code pill | TC | 2.6 | custom | "RVB 2898-7886-8847" |
| CRAZY | score bar red / blue | TC | 4.4 | custom | "8 [bar] 2", "244 [bar] 232" |
| CRAZY | rank / XP | TR under minimap | 2.5 | custom | "4,220 / 5,300" |
| CRAZY | level bar | ML | 3 | custom (in some frames) | "LVL 59", "LVL 299" |
| CRAZY | killstreak | TL | 2 | custom | "Killstreak:" |
| CRAZY | perk label | BL | 3.5 | custom | "INSTANT RELOAD", "2X HEALTH" |
| CRAZY | transients | TC / C | 10-16 / ~80 | custom | "VAULT OPENS IN: 31:13" (digits ~10 % H, box with label ~16 % H; corrected from 14); "Invisibility" sticker over the centre on activation, ~80 % H tall (corrected from ~30 %), a full-screen popup in mid-fight, which breaks hud-budget rule 10 (no popups over a fight) - not a pattern to copy [yt:UAbp0NA6MBM f3] |
| AWA PRO | code pill + score | TC | 2.5 / 3 | custom | "AWA 3424-1388-0947 / 61 ضد 109" |
| AWA PRO | rank | TR under minimap | 2 | custom | "BRONZE 320/600 XP" |
| AWA PRO | counter | ML | 3 | custom | "10/30" |
| MONSTER | score + clock | TC | 4 | custom | "0 [1:22] 0" |
| MONSTER | rank box | BL above health | 6 | custom | "Unranked 0/100" |
| MONSTER | playtime reward | ML | 6 | custom | "Claim Now! PLAYTIME" |
| MONSTER | XP pop | TC | 2.5 | custom | "+1 428 XP" |
| Bed Wars | team diamonds 1-4 | TR under minimap | 9 | custom | team numbers, crossed when out |
| Bed Wars | gold + diamond counters | MR | 4 | custom | "30 / 1", "80 / 0" |
| Bed Wars | gem total | BL above health | 6 | custom | "8,750" |
| Bed Wars | spawn notice | TC | 5 | custom (transient) | "GOLD - NEXT SPAWN IN 36 SECONDS" |
| Bed Wars | XP pop | C-left | 3 | custom (transient) | "+1 308 EXP - recuperer de l'or" |
| Murder Mystery | role + timer box | TC | ~9 (box 66 px of 720; corrected from 6.5) | custom | "Survive 2:02", "Game Starting 0:13" |
| Murder Mystery | quest tracker | TL | 4 | custom | "Be the Hero 0/1 - 300" |
| Murder Mystery | gems + gold | MR | 6 | custom | "411 / 11,342" |
| Murder Mystery | queued perk slot | MR | 7 | custom | "QUEUED:" |
| Murder Mystery | hand / weapon slot | BR | 6 | custom | hand icon |
| Murder Mystery | boost timer | BL | 6 | custom | "2x 1h 29m" [yt:meFiPgV2olc f2] |

The "goodgamers 7048-8422-2298 version 420" line top-centre and the ping / packet-loss block top-left in the Bed Wars and
Murder Mystery frames are the **filming player's net-stats overlay** (native, player-enabled), not island UI.

Custom count in live play (persistent, not transients): MEGA 4, CRAZY 5-6 (code, score, rank, level, killstreak, perk),
AWA 4, MONSTER 4 (+ an XP pop), Bed Wars 3 (+1 transient), Murder Mystery 5 (6 with the boost).
Native parts hidden: RvB and Bed Wars hide nothing (full combat HUD, minimap kept). Murder Mystery hides health,
minimap, quickbar, build bar and materials and draws one hand slot - correct for a non-combat-first mode.

Against [[hud-budget]] (RvB / Bed Wars <= 4; CONFLICT: hud-budget row for CRAZY counts 4 + 1 transient, this report counts 5-6; frame lCQILPPqYT4 f3 shows code, score, rank, LVL bar and killstreak = 5 persistent, no perk label in that frame, so 5 is the safe count; platform-data.md rounds CRAZY D1 28 and MEGA D7 19 where the daily table gives 29 and 20, a rounding difference only): **MEGA stays inside (4); CRAZY is over (5-6) and still holds D1 29**;
Murder Mystery (5) sits on the horror / hide-and-seek / RP limit (<= 5 groups). Corrections to the budget:
1. Add a **"deduction / party round" row**: native combat HUD hidden, role + timer box top-centre 6-7 % H, quest top-left,
   currencies right-middle, one hand slot - 5 groups.
2. The RvB row should say **"code + score + rank + one perk label = 4; level / killstreak bars push it to 6 and buy
   nothing"** (MEGA 34 / 20 with 4 vs CRAZY 29 / 14 with 6 - same creator, weak evidence, n = 2).
3. The loser MONSTER is inside the budget (4) - HUD count does not separate winners from losers here; **what is shown**
   does: "Unranked 0/100" + "Claim Now! PLAYTIME" (rule 12 of hud-budget) on a 0-0 server.

---

## 7 Speed

| measure | RvB (MEGA) | Bed Wars | Murder Mystery |
|---|---|---|---|
| Time to first action | not measured (guess <= 10 s to a gun, <= 30 s to a shot) | not measured | lobby countdown 13 s seen; a late joiner waits up to one round (<= 3 min, calc) |
| Round length | none - endless match, clock past 78 min | not measured (guess 8-15 min) | ~3 min (timer max seen 2:59) |
| Between rounds | none; build reset banner, score continues | lobby, not measured | "Game Starting 0:13" and up |
| Respawn | not measured | while bed stands, not measured | none in-round (guess) |
| Reward / item cadence | XP +50 steps seen (11,080 -> 11,130 -> 11,180) and "+229 XP PLAYTIME" [yt:PQdpMHjTbe0]; vault countdown 31:13 (CRAZY) | gold spawn countdown 36 s at one reading; XP on every gold / diamond pickup | quest payouts 250-300 coins; one role draw per round |
| Events per minute | 7-8 server eliminations / min on 16-18 players (MEGA, calc); ~10 / min (CRAZY, calc from 382 at 31:35 -> 476 at 41:00) | pickups + fights, not measured | 1 round result per ~3.5 min (calc) |
| Min / session, sessions / day [api] | 22.7 / 1.60 | 22.0 / 2.01 | 18.3 / 2.81 |

Stopwatch later: join -> gun in hand -> first shot (MEGA, MONSTER); death -> back in the field; build-reset interval;
vault interval (CRAZY); Bed Wars generator tick per tier, first bed break, match length, wait for a full lobby; Murder
Mystery round length, role reveal, lobby wait, late-join wait; server size of each leader (players at peak).

---

## 8 Feedback and feel

- Hit / elimination: native damage numbers, knock-down text in the feed, native elimination feed bottom-left
  [yt:E5b3tqGBJOA f2], [yt:PQdpMHjTbe0 f2]. No custom kill banner in MEGA; CRAZY adds a killstreak line and a centre
  sticker when a perk fires ("Invisibility", ~30 % H, transient) [yt:UAbp0NA6MBM f3].
- Reward: XP pops near the crosshair ("+1 308 EXP", "+620 EXP" Bed Wars; "+1 428 XP" MONSTER; "+229 XP PLAYTIME" MEGA).
- Sound: not observable (frames only). Titles say nothing about sound.
- Camera / movement: native third person, current movement, building on (RvB, Bed Wars); vehicles and a helicopter in
  MEGA ("All Vehicles"), a drivable tank-like vehicle with "DRIVE" prompt in CRAZY [yt:lCQILPPqYT4 thumb].
- Why it feels fast: in RvB the next fight is never more than one respawn away and nothing ends; in Murder Mystery the
  round is short and the role changes; in Bed Wars a generator countdown is always running. Why MONSTER feels slow: an
  empty server (0-0) and a price on every gun.

---

## 9 Meta and come-back

| system | MEGA / CRAZY / SUPER | Bed Wars | Murder Mystery | where it lives |
|---|---|---|---|---|
| Saves / rank | rank XP bar (MEGA "x / 3,600"), level (CRAZY "LVL 299") | gems 8,7xx persistent | gems + gold persistent (11,342 gold) | HUD under minimap / above health / right-middle |
| Codes / secrets | keypad terminal at the back of the base; codes give weapons (Rainbow Zapotron 29917, Infinity Blade 32791, Plasma Cannon 43802, 500x damage, flying) [web:games.gg], [yt:321RyFv9itI f3]; CRAZY: codes after a reaction test, a spelling puzzle, an emote in front of a gun [web:destructoid via search]; SUPER: "secret weapon wall", weapon sharing [web:fortnite.com/@typicalgamer via search] | a secret code exists (Short "SECRET CODE IN BED WARS", 390 views) | not found | world (terminal, pedestals), menus (keypad UI) |
| Perks / shops | perk pads with coin prices (2x Health, Ground Slam, Double Pump) [yt:iTxXB5yH7BU f1]; vault on a countdown | item shop for match currency; cosmetic shop [web:fortnite.com/@goodgamers via search] | lobby shop: odds of becoming murderer 75 gold, Invisibility, keycard 750 gold [yt:CxG7LLmn9-4 f2] | world signs in base / lobby |
| Quests | not seen | not seen | 4 kinds seen (Be the Hero, Play 20 minutes, Win round 0/5, Murderer Win) | HUD top-left |
| Events | "POWER HOUR" double admin tokens (SUPER) [web:fortnite.com/@typicalgamer via search], [yt:Q5nv0LTfbOw title]; Halloween secret weapons (CRAZY) [yt:Qo-1yINOleI title]; topical "KPOP ITEMS" sign (MEGA) | new maps (HIGHRISE, VOLCANO), Lucky Blocks LTM [web:fortnite.com/@goodgamers] | Halloween live event with a pumpkin boss [yt:7Id_IV0li8g title]; sets (Galaxy Set) [web] | island page posts, lobby |
| Update rhythm | codes rotate several times a month (Shorts 2-9 days old leak "new" codes) [yt search 2026-11-30] | version 420 -> 423 (interval unknown) | version 396 -> 430 -> 447 (dates of the older two unknown) | net-stats line; island page |
| Monetization seen | none visible in frames (no V-Bucks prompt) | cosmetic shop (in-island, kind not established) | timed 2x boost "1h 29m" (source paid or earned: not established) | - |

---

## 10 How it gets clipped

- **RvB = secret-code Shorts.** Search "<title> red vs blue" returns almost only Shorts about codes: "TOP SECRET WEAPON
  CODES IN SUPER RED VS BLUE" 883K, "CRAZY RED VS BLUE SECRET CODE" 1.6M, "OG SECRET CODE SUPER RED VS BLUE" 1.2M,
  "MEGA RED VS BLUE ... FLY SECRET CODE" 563K, "The owner showed me new codes in Crazy Red vs Blue" 268K, "The Best
  Secret Codes in Crazy Red vs Blue" 195K, "The BEST Loadout in Mega Red vs Blue" 155K, "Here's all the secret codes in
  Mega Red vs Blue!" 116K, "500x damage code" 36-82K [yt search 2026-11-30]. Format: vertical, keypad close-up, the number
  typed huge, 3-6 s of the weapon in use, word-by-word captions ("HERE'S", "BUSTED", "TOO") [yt:321RyFv9itI f1-f3],
  [yt:_CBIiv0T-U4 f1-f3]. The island code is visible in the top-centre HUD in many of them [yt:321RyFv9itI f2 not re-checked; in f3 only "RED vs BLUE 0 7" is visible, the vertical crop hides the code]. Super
  RvB's 883K Short is presented by the creator himself with a face-cam over the keypad [yt:66TiUk7FSZ0 f1-f3].
- Long RvB gameplay uploads get tens to hundreds of views (16, 41, 76, 661) [yt search]: nobody watches RvB for the fight.
- **Murder Mystery = commentary / troll videos**: SnowTex "The Problem With Murder Mystery" 171K, "Exposing Cringe
  Teamers" 70K, "Banning TEAMERS ... [Admin Powers]" 49K; German "mit Youtubern" 19K in 2 days [yt search]. Thumbnail:
  role labels "Sheriff" / "Murderer" over characters, red arrow [yt:0RrpB6wBUcI thumb].
- **Bed Wars = creator group / tournament videos**: "I Hosted A RANKED BEDWARS Tournament!" 234K, "8 CREATORS -> BEDWARS"
  128K, "Bedwars BUT we have CHEATS" 51K [yt search]; daily PS5 gameplay uploads 1-12K (Yujiner). Thumbnails: bed + "NEW"
  item card [yt:g-0Z1NsVOZg thumb], [yt:ORLeHhmVaB0 thumb].
- **Rockets vs Cars = code-keypad Shorts too** ("Secret Items" keypad, island code 0105-1573-8859 shown as a caption)
  [yt:cVwZi4FsxUs f2,f3].
- Losers: MONSTER has one 5-minute upload with 76 views [yt:V0cwyjgnXk4]; COLD has none found.

---

## 11 Winners vs losers inside the cluster

1. **Team colour or nothing (guess: the only filmed loser is MONSTER, n = 1, confounded with its empty server and priced guns).** Every RvB island above D1 25 that was filmed shows red / blue surfaces or a red / blue
   score (MEGA, CRAZY, AWA, SUPER) [yt frames above]; MONSTER (D1 9) replaced them with cyan / white / magenta
   [yt:V0cwyjgnXk4]. Title says "red vs blue", screen must too.
2. **Free guns vs paid guns.** MEGA hangs every gun free on the wall [yt:PQdpMHjTbe0 thumb]; CRAZY sells only perks
   (30-50 coins) on top of free guns [yt:iTxXB5yH7BU f1]; MONSTER prices the guns themselves (50 coins, "EXOTIC") and
   starts the player "Unranked 0/100" [yt:V0cwyjgnXk4]. Result: MONSTER 18.2 min first session vs MEGA 22.7 [api].
3. **One endless match vs restarts.** Winners never end the match (MEGA clock 78 min, score 668 kills); builds reset as an
   event. MONSTER shows a round clock and 0-0 [yt:V0cwyjgnXk4 f2]. A restart on a half-empty server is where players leave
   (guess).
4. **Full servers.** Winners' counters read 12-18 players (12 at 31:11, 16 at 20:33, 17 at 38:12, 18 at 35:19) [yt:E5b3tqGBJOA f2,f3], [yt:PQdpMHjTbe0 thumb,f2]; MONSTER's read 1.
   A small island in a big-server format starts empty; its own decline (27K -> 5K) makes that worse each day [api].
   Bed Wars and Murder Mystery solve it with lobbies that fill before the round (12 slots, 11-12 counters).
5. **Studio + shorts machine.** Leaders come in families: `rvb` (MEGA, CRAZY), `typicalgamer` (SUPER, STAR WARS RvB,
   ZERO BUILD RvB), `goodgamers` (Bed Wars, Murder Mystery, CASH TYCOON 2, PILLARS OF FORTUNE) [islands.jsonl, api].
   Their codes are clipped in 100K-1.6M Shorts every week; losers have no clips.
6. **Secret codes = the come-back reason.** Every leader RvB has a code terminal and rotating code weapons; MEGA's
   codes are 3 weeks old and still clipped [web:games.gg, yt search]. The owner parked this idea [owner:og-rvb-build.md].
7. **Skin-on-format titles spike and drain.** MINECRAFT RvB grows x2.2 but D1 14; CHRISTMAS ... STAR WARS WINTER D1 19 /
   D7 4; Winter Red vs Blue 12.8K on launch day -> 4.8K on day 3, D1 33 -> 14; "RVB SKINS NUKE CHEST" D1 8 with 10.8 min
   per session; "OG" + RvB: 1 of ~220 islands above 100 players [api find]. A theme word gets the click, the core keeps the
   player.
8. **Clones of a hit name fail fast.** "MURDER MYSTERY" (f1ben, new) has 6.3 min per session and D1 0-2 [api] against
   the original's 18.3 / 38: the name without the lobby, roles, quests and maps is nothing.
9. **Session shape.** Team-mode islands >= 3,000/day: D1 >= 25 group median 23.0 min per session (n 14, re-computed), D1 <= 12 group
   17.2 (n 9) [api]. The winner's first session is ~6 min longer - the time a free wall, a full server and an endless
   match buy.
10. **HUD count is not the separator** (MONSTER 4 = MEGA 4); content is: MONSTER shows a playtime claim and an unranked
    bar, MEGA shows score, rank progress and the active perk.

**What the owner's OG RED VS BLUE did differently** [owner:og-rvb-build.md]:
- 10-minute native rounds whose change resets builds -> leaders run one endless match and reset builds as an in-match
  event with a banner; the score never resets.
- 16 players -> leader counters show 16-18 live (server size itself not established).
- OG Chapter 1 weapons only, no vehicles (parked) -> leaders promise "All Guns / All Vehicles" with current-season and
  topical items (KPOP ITEMS, Halloween weapons, "Chapter 7 Season 3 weapons" in SUPER).
- No secret codes, no perks (both parked for "the first update") -> these two are the leaders' clip engine and
  come-back reason.
- Vault priced in saved gold with a Verse price check -> CRAZY opens the vault on a 30+ minute clock that everyone sees.
- Flat field with 70 % free build space and team-coloured floor -> matches the leaders (good); the "OG" word in the
  title -> the data says "OG" + RvB does not pull (1 of ~220).

---

## 12 Blueprint for the skill

**(a) Rules**
1. (guess: n = 1 loser) Paint every wall and floor of each half in one team colour (red ~#ad072d, blue ~#3d4ee7); flip colour exactly at the
   dividing wall; put one yellow gate in that wall.
2. Hang all guns free on the base back wall, reachable within 10 s of spawn; never price a basic weapon.
3. Run one endless match: no round end, team score never resets; reset builds on a timer (interval not measured; (guess) 8-10 min) with a 3 % H top-centre
   banner.
4. Respawn in the own base within 2 s (owner's 1 s is fine); spawn-protect the base with a barrier, not with walls.
5. Fill servers: target 16-20 players; never ship a big-server team mode without a plan for the first 50 CCU
   (Discover test, creator code, shorts).
6. Put a keypad code terminal at the back of each base; ship 4 code weapons at launch and rotate 1-3 codes per week.
7. Sell only perks and buffs for match coins (30-50 coins each, 3-4 pads), never the core guns.
8. Show 4 custom HUD items in RvB: code (2.2-2.6 % H, TC), score (3-4.4 % H, TC), rank progress (2.5 % H under minimap),
   active perk (3.5 % H above health). One transient at a time (build reset, vault countdown <= 14 % H).
9. Give one timed world event per 30-40 min (vault opening, power hour) with a visible countdown.
10. Title: `<ONE ADJECTIVE> RED VS BLUE` + 🔴🔵, upper case, <= 4 words; theme words go into updates, not the title. (Descriptive, not causal: plain "RVB RED VS BLUE" holds D1 32 on 7.7K and CHAOS RVB D1 26 on 4.8K [api]; adjective-less and adjective titles both appear among winners; adjectives FUN/VERITY/MONSTER lost.)
11. For round-based team modes (Bed Wars style): 4 teams x 3 = 12 slots, an objective with HP (bed 7,500), resource
    spawns with a visible "NEXT SPAWN IN n SECONDS" timer, XP on every pickup.
12. For deduction rounds (Murder Mystery style): 3-min rounds, <= 15 s lobby countdown, role shown in a ~9 % H box (measured 66 px of 720 in CxG7LLmn9-4 thumb; hud-budget gives no value)
    top-centre, native combat HUD hidden, 2-4 coin quests top-left.
13. Ship an update at least every 2 weeks (Bed Wars versions 420 and 423 seen in two videos whose upload dates are unknown, so "~2 weeks" is (unverified); Murder Mystery versions 396 / 430 / 447 likewise undated) and post each as a Short with the island code visible.

**(b) NEVER**
- Never replace red / blue with another palette in a map titled red vs blue (MONSTER, D1 9; single filmed case, (guess) that palette alone is the cause).
- Never put a price on the basic weapons or start the player "Unranked 0/100" in front of a shop.
- Never end the match on a timer in an RvB with < 16 players online; never show a 0-0 restart screen.
- Never show a "Claim Now! PLAYTIME" tracker on the HUD (hud-budget rule 12; MONSTER).
- Never title with "OG" + red vs blue, or a skin / meme word, expecting retention (COLD D1 8; SKINS NUKE D1 8).
- Never clone a hit name without its loop (MURDER MYSTERY copy: 6.3 min per session, D1 0-2).
- Never ship an RvB without a code terminal and at least one code-weapon Short ready.

**(c) "One new word" slots**
- Can change: the theme of the code weapons and topical signs (KPOP, Halloween, winter); the vault content and timer;
  the perk list; the mid-wall gate prop; vehicle list; for Bed Wars the island map theme; for Murder Mystery the map
  (hotel, carnival, forest) and the shop item.
- Must keep: two team-coloured halves, free gun wall, endless match with respawn, code terminal, 4-item HUD; Bed Wars:
  bed + generator + team elimination; Murder Mystery: 3 roles, ~3-min rounds, role lottery.

**(d) Pitches**
- Pass: "MEGA-style red vs blue where the vault in the middle wall opens every 30 minutes and the team that holds it
  gets the week's secret code weapon." (keeps everything, one new word: a contested vault)
- Pass: "Bed Wars on four floating winter islands where the diamond generator moves to a new island every 3 minutes."
  (keeps the arc, one new word: a moving generator)
- Fail: "OG red vs blue with Chapter 1 weapons only, 10-minute rounds and a coin shop for the good guns." - three
  breaks at once: OG word (1 of ~220 pull), round restarts on a thin server, paid guns (MONSTER pattern).

---

## 13 Fortnite fit

- Native verbs carrying the loop: shoot, build (wood ramps and walls in every RvB frame), drive (vehicles), melee
  abilities as key hints (Bed Wars), walk / hide / emote (Murder Mystery).
- Native systems: teams and team score, respawn, minimap, elimination feed, item spawners / weapon racks, vehicle
  spawners, barrier / mutator zones for bases, timers.
- Devices / Verse on top: keypad code UI (Verse UI or Pop-up / Button devices; in the owner's build a Verse price check),
  rank + XP save (Verse persistence), perk pads (Button + Item Granter / Health Powerup), vault timer (Timer device +
  Lock / barrier), Bed Wars bed (an objective / prop with HP - device type not established), generators (Item Spawner on
  a timer), Murder Mystery roles (Class Designer + Team Settings, random assignment in Verse), lobby shop with odds
  (Verse).

FFS (fortnite-fit.md 6.2):
- **RvB (MEGA type): FFS 10/10** (C1 3 shoot / build, C2 2 Island Settings + devices run it, Verse only saves rank and
  codes, C3 2 <= 4 small items, C4 2 released features, C5 1 MEGA 444K). Lowest: none.
- **Bed Wars: FFS 9/10** (C1 3, C2 1 one custom objective + resource economy, C3 2, C4 2, C5 1). Lowest: C2.
- **Murder Mystery: FFS 7/10** (C1 2 walk / hide / interact is the 8-of-10 verb, C2 1 role lottery system, C3 1 custom
  HUD with native combat HUD hidden + lobby shop, C4 2, C5 1). Lowest: C1/C3 - named cost "one custom role system and
  a custom HUD".
- Rockets vs Cars (not torn down): C1 3 (shoot rockets / drive), C2 2 likely, C5 1 (34K) - fit high (guess).

---

## 14 Gaps

- **COLD RED VS BLUE: no video found** (searches by title, "OG RVB", creator); its look and first minute are unknown;
  only [api] and the title are used.
- No timing could be measured: respawn time, time to first shot, Bed Wars match length and generator tiers, Murder
  Mystery round and lobby lengths beyond single timer readings; server sizes (max players) of all leaders.
- Island descriptions and patch notes: fortnite.com / fortnite.gg blocked, guide sites 403; descriptions known only
  from search snippets. Dates of Murder Mystery versions 396 / 430 not known (video metadata blocked, HTTP 429).
- Videos looked at: E5b3tqGBJOA, PQdpMHjTbe0, XSJwawUw_KM, 321RyFv9itI (MEGA); iTxXB5yH7BU (titled MEGA, plays CRAZY),
  lCQILPPqYT4, UAbp0NA6MBM, _CBIiv0T-U4 (CRAZY); 66TiUk7FSZ0 (SUPER, Short); V0cwyjgnXk4 (MONSTER); QprJhJ8qykw (AWA PRO);
  g-0Z1NsVOZg, ORLeHhmVaB0, Km3u8wdHp4w (Bed Wars; Km3u mostly face-cam, island not certain); CxG7LLmn9-4, F4Opvi69bew,
  meFiPgV2olc, 0RrpB6wBUcI (Murder Mystery); cCLEbLRFb6I, cVwZi4FsxUs (Rockets vs Cars; cCLE overlay only).
- Not covered: Winter Red vs Blue (new riser) on video, SNIPER VS RUNNER, the Arabic Bed Wars retainer, Guards vs Players.

---

## Verification (skeptic, 2026-11-30)

**Checked [api]:** all 18 islands of section 2 re-run with `island` (players, CCU, min per player, min per session, sessions per player, D1, D7, trend, days); the growth column recomputed as trend / 1.38; the daily curves (MEGA 319K -> 567K, MONSTER 27.2K -> 5.2K, COLD 5.0K -> 19.2K with 2,359 CCU on day 4, Winter RvB 12.8K -> 4.8K, D1 ranges) against metrics.jsonl; creator codes (rvb, typicalgamer, goodgamers, iceraptor, f1ben) against islands.jsonl; the winner / loser session medians re-computed over team_modes islands >= 3,000/day; the CHRISTMAS STAR WARS WINTER (D1 19 / D7 4) and SKINS NUKE CHEST (D1 8, 10.8 min) rows.

**Frames opened (16):** E5b3tqGBJOA f1, f2, f3; PQdpMHjTbe0 thumb, f2, f3; XSJwawUw_KM f3; lCQILPPqYT4 f3; UAbp0NA6MBM f2, f3; iTxXB5yH7BU f1; 321RyFv9itI f3; V0cwyjgnXk4 thumb; ORLeHhmVaB0 thumb, f2, f3; g-0Z1NsVOZg thumb; CxG7LLmn9-4 thumb; meFiPgV2olc f2; QprJhJ8qykw f2.

**Confirmed:** every [api] number in the tables (all 18 rows, all growth values, all daily curves); loading screen "All Guns / All Vehicles" with yellow arch, helicopter, red / blue halves; MEGA HUD (code, "RED vs BLUE 107 60", rank "2,890 / 3,600", "INSTANT RELOAD", native team list / minimap / quickbar); the free gun wall (score 175-99, 18 players); the "BUILDS ARE BEING RESET!" banner with the score still running (201-124); score sums 167 / 247 / 292 / 325 and CRAZY 476 at 41:00 (7-8 kills per minute on 16-18 players holds within one video: 274 at 35:19 -> 325 at 42:07); MONSTER (cyan arena, EXOTIC wall, 50-coin prompt, "Unranked 0/100", "Claim Now! PLAYTIME", 0-0, player counter 1); CRAZY vault "31:13", code pill, red / blue score bar, LVL 59, killstreak, rank; perk pads with x30 / x50 prices; Bed Wars "GOLD NEXT SPAWN IN 36 SECONDS", bed "7,500 | 7,500", four team diamonds, gem counter 8,750-8,821, "Determining Lobby Type", versions 420 and 423 printed; Murder Mystery "Survive 2:02", quest "Be the Hero 0/1 300", gems 411 / gold 11,342, QUEUED slot, one hand slot, "Partita in corso 2:13", "2x 1h 29m" boost; the keypad code 29917; the AWA wood-floor lounge with peg-board weapon wall.

**Corrected (what -> what):**
- COLD "13.6-17.4K players, CCU/players 0.14" -> 2,359 CCU on a 17.4K day = 0.14; 0.18 on the 7-day mean 13.1K.
- Winner median session "22.9" -> 23.0 min (n 14 / 9 confirmed; loser 17.2 confirmed).
- "OG + red vs blue: 188 islands" -> about 220 by title regex, still exactly one above 100 players/day (COLD); 188 not reproducible.
- Murder Mystery role + timer box "6.5 % H" -> about 9 % H (66 px of 720), also in rule 12.
- CRAZY vault countdown "14 % H" -> digits ~10 %, box with label ~16 %; "Invisibility" sticker "~30 % H" -> ~80 % H, so it is a full-screen popup in a fight and breaks hud-budget rule 10 (now stated in the table).
- MEGA "06:55" countdown placed "TC" -> it sits top-right beside the minimap, not under the banner.
- "Winner counters read 16-18 players" -> 12-18 (12 at 31:11).
- Build-reset "every 8-10 min" -> interval not established: "01:48" at 38:12 is a timer floating over the yellow gate and may not be the reset timer; the rule now says interval not measured, (guess) 8-10 min.
- Bed Wars "version 420 -> 423 in about two weeks", rule 13 and "Murder Mystery ~50 versions over the observed span" -> upload dates unknown (metadata blocked), so the time spans are (unverified).
- MONSTER "every gun costs coins" -> one 50-coin pickup prompt seen, the rest (unverified).

**Marked (guess) / (unverified):** the whole "team colour or nothing" rule and (b) first NEVER (only one loser, MONSTER, was filmed; confounded with an empty server and paid guns; COLD has no video); the title rule (plain "RVB RED VS BLUE" D1 32 and "CHAOS RVB" D1 26 are winners without the one-adjective pattern); AWA HUD details (its frames carry a face-cam and large overlay numbers); "382 at 31:35" for the CRAZY rate (frame not re-opened); "island code visible in most Shorts" (321RyFv9itI f3 shows no code; f2 not re-checked); the iTxXB5yH7BU caption "bought with gold earned by eliminations" (the frame shows prices only); XSJwawUw_KM f3 is 640x480 and its score is unreadable, only the clock 78:07 and "PICK UP MYTHIC GOLDFISH" are legible; the Bed Wars team-diamond row (names and distances beside the numbers suggest teammate markers; its "crossed when out" is not seen in the opened frames); the Bed Wars / Murder Mystery thumbnails are edited (controller, emoji, NEW card) but the background is live play, so used only for scene and HUD, not timing.

**Not checked:** frames 66TiUk7FSZ0, _CBIiv0T-U4, F4Opvi69bew, 0RrpB6wBUcI, cVwZi4FsxUs, Km3u8wdHp4w, cCLEbLRFb6I, the YouTube view counts and web snippets of section 9-10 (no network re-check, no search done).

**Conflicts with references:** (1) hud-budget.md counts CRAZY as 4 + 1 transient; frames show 5 persistent, now noted next to the budget comparison. (2) platform-data.md "OG" is not a dead word overall (67 islands >= 1,000/day, median D1 16); the report's claim is valid for red vs blue only, now noted. (3) platform-data.md rounds MEGA D7 to 19 and CRAZY D1 to 28 where the daily table here gives 20 and 29 (rounding only). (4) hud-budget rule 10 forbids popups over a fight; the CRAZY "Invisibility" sticker is one, so it must not be copied, now noted. No conflict found with hud-native, fortnite-fit (FFS values taken as stated, not re-scored), level-metrics-and-speed, roblox-method or clip-parkour (not cross-read line by line).

**Trust: medium-high.** All numbers and the strongest HUD / loop claims hold; the weak parts are the single-loser causal story, timings (none measured), and undated version spans.
