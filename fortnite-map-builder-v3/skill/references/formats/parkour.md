# Format blueprint: Parkour / deathrun / only up / obby

> **Read when:** gate 3 for this format - sections 11 (winners vs losers) and 12 (blueprint) first.
>
> Format blueprint of the v3 upgrade (research 2026-11-30, Epic API snapshot 23-29 Nov 2026). It was checked by a second agent (section "Verification" at the end). Re-check numbers you
> build on with `F island` (`F` = `python -I -X utf8 <skill>\scripts\fn_platform.py`). D1 of islands live under 7 days
> is inflated in plain 7-day means; the current script weights by players. Paths starting with `S/` point into the
> research workspace; frames: `references/frames/parkour/` (with [[frames/parkour/captions|captions]]); island list: [[formats/islands/parkour]].

Snapshot 2026-11-30. Sources: `[api]` = Epic data API, 7 full days 23-29 Nov 2026 (`fn_platform.py island/find/top`, plus my
own per-day and sub-format counts over `S/epic/metrics.jsonl`, marked `[api calc]`); `[yt:<id> fN]` = a frame I looked at
(17 videos, 68 images, contact sheets in `S/v3/frames/parkour/sheets/`); `[yt-search]` = a YouTube result line (views,
age); `[web:...]` = web search snippet (most island pages are not reachable from here, so these are search summaries,
not pages I read); `[ref:<file> <section>]` = the new v3 references; `[skill:<file>]` = v2. `(guess)` = my inference;
`(calc)` = arithmetic on tagged numbers. Growth = (players Fri-Sun / Mon-Wed) / 1.38 (platform value that week).
I cannot hear audio and never saw the first seconds of a session (the frame tool gives the thumbnail plus 3 mid frames).

Rejected frames: [yt:2gP5CQ78qwE f1] (face cam only), [yt:2gP5CQ78qwE f3] (a different island, 4639-9854-0388),
[yt:OOK3N4hUjfE f1] (YouTuber intro card), [yt:FyPzeY0N03A f1] (loading screen; used only for its rule text),
[yt:P_Rf0s1fdV0 f3] (edit overlay), [yt:IRsTE-R6B2c] all (face cam, island not identifiable; used only as a clip format),
[yt:mfOE6jv2OcU] counts only as "a car-ramp parkour island": the title says "Cars Ramp Parkour", no code is visible.

---

## 0 Answers to the lead's questions (short, each with its evidence tag)

**Why does the genre sit at D1 9 %?** Four causes, all visible in this week's data and frames:
1. **The content ends inside one session.** Level pace measured from on-screen timers x level count = the island's
   minutes per session: TRICK SHOT PARKOUR 100+ ~9.6 s per level (LEVEL 60 at 6:27, LEVEL 78 at 9:19
   [yt:OOK3N4hUjfE f2, f3]) x 100 = ~16 min (calc) vs 15.4 min/session [api]; CAR OBBY PARKOUR ~10.6 s per level
   (LEVEL 11/99 at 2:10, 19/99 at 3:35 [yt:Pp-Ashs6gdM f2, f3]) x 99 = ~17.5 min (calc) vs 17.8 [api]; HARD PARKOUR 2767
   (27 levels) finished by a YouTuber at 15:50 on the run timer [yt:rL6cog5H6Js f2] vs 19.5 [api]; ESCAPE PRISON PARKOUR
   FALL GUYS ~7 s per level (70/109 at 6:04, 78/109 at 7:00 [yt:FyPzeY0N03A f2, f3]) x 109 = ~12.7 min (calc) vs its
   sibling PARKOUR ESCAPE PRISON's 11.9 [api]. After the last level nothing is left: sessions per player per day
   1.09-1.20 on every list island [api].
2. **The traffic is XP traffic.** Epic's own quest "Stage 1 of 20 - Earn XP in Deathrun & Platformer Creator-made
   Islands" pops up in play [yt:uu316C4ac-A f3]; every level pays a native XP pop (+5,898 [yt:E8_sex7FtwY f1];
   +3,3xx to +3,7xx [yt:lpVybxypYrA f1-f3]); Cars Only Up counts XP on screen (+59,235 -> +68,843 [yt:zJITN96_dYE]);
   the best-viewed hard-parkour Short is titled "Fortnite Hard Parkour XP Map Level 21" (32K) [yt-search tuk1zab2iSE];
   Epic pays less XP per accolade after a daily amount [web:epicgames.com/help a17000140, via search]. (guess) Players
   come to fill a quest stage or the daily XP, leave when it is done, and have no other reason to return.
3. **Discover waves, not word of mouth.** Daily player curves are single spikes: CARS RAMP PARKOUR 187,827 -> 48,801
   Mon to Sun; CAR OBBY PARKOUR 9,048 -> 180,121 -> 76,534; HARD PARKOUR 9091 596 -> 118,464 in 7 days; HARD PARKOUR
   6767 5 -> 10,974 -> 5,309 [api calc]. Only Up is the one leader that climbs steadily (65,233 -> 98,218) [api calc].
4. **Solo and disposable.** Nothing in a level list needs another player, and the number-series makers replace
   their own islands every few weeks (question 2). D1 among the 24 four-digit-number islands >= 1,000/day (one of them a
   "1000 LEVEL" title): median 10.6, D7 2.4 [api calc].

**The exceptions** (9 of the 33 islands >= 5,000/day have D1 > 12 [api]): one continuous climb (Only Up 28/13,
Only Up Chapter 2 21/7, Cars Only Up 22/4), tag rounds (Hyper Freeze Tag 34/19, ZOMBIE ESCAPE TAG 27/13), a nostalgic
remake (Cizzorz Deathrun 3.0 19/7; "nostalgic" is a guess from the name) and three number-series maps at 15-16 / 2-3 (3013 not re-checked)
(2233, 3013, 6788) [api]. Among the cluster islands >= 1,000/day live all week, the 16 with D1 >= 20 have a median of
1.37 sessions/day and 20.4 min/session; the 57 with D1 <= 12 have 1.13 and 16.0 [api calc]. What the 16 share: a number that is never "done"
(height, best time, jump distance) or other players as the content (tag). Details in section 11.

**CARS RAMP PARKOUR (3909-3021-1392, aurastudio, 142,955/day, D1 11 / D7 2, growth x0.3).** A draining Discover
wave: 187,827 / 179,245 / 215,710 / 163,103 / 123,516 / 82,482 / 48,801 players Mon-Sun [api calc]. The car-ramp
clip I could find shows wide red-yellow and rainbow ramps, half-pipes and thin zig-zag strips over a sea, giant fruit
props (cherries with faces, watermelon slices) and a custom 5-slot hotbar (glove, toolbox, lightning bolt, car, house)
next to the native vehicle gauge [yt:mfOE6jv2OcU f1-f3; island matched by title only]. No description or patch note
found [web, 2 searches]. It is a course you drive once; the two small ramp islands that retain twice as well are
scored by distance (guess, from the title) or secrets: XTREME RAMP JUMP 20/8, CARS RAMP (brogames) 22/7 [api]; the
brogames map and SUPER RAMP have "secret codes" that fill whole YouTube videos (14.6K-24.9K views, a 67K Short)
[yt-search Bbo9ZIXX8BU, 3BTFXtIK4RM, Mxhk4_YZ1Hc].

**The Arabic "HARD PARKOUR <4-digit number>" family (2767: 64,196/day, D1 10 / D7 1).** The number is a **search
key**: the island's own top-centre HUD says "SEARCH 6788 AND PLAY THE MAP!" between two magnifier icons
[yt:lpVybxypYrA f1-f3]; another shows "🔍2310🔍" over the timer [yt:bVEcGB7XcZg f1-f3]; rodrii puts his creator name in
the same slot, "🔍RODRII🔍", alternating with "❤LIKE & FAV❤" [yt:E8_sex7FtwY f1, rL6cog5H6Js f1]. It is not a level
count (titles carry that separately: "20 LEVELS ⭐ 9091"). 23 of the 90 family islands with >= 100 players/day end
in "67" (2767, 3167, 4067, 6767 ...): the "6-7" meme [web:merriam-webster.com/slang/six-seven]; CAR OBBY's lobby even
has a "67" stall [yt:Pp-Ashs6gdM f1]. It is a convention, not a brand: 90 islands, 68 creator codes, 185,828
players/day; 61 carry the Arabic word باركور, 48 a ⭐ [api calc]. Each number is an edition with a short life: rodrii's
2767 fell from 101,815 (Fri) to 28,375 (Sun) while his new Christmas edition 3167 went 2,009 -> 701 -> 23,344; his
older 4567 fell 5,737 -> 563 in the week [api calc]. Play: 27 closed neon rooms (2767), lava floor, spike-trap tiles,
impulse grenades, health fixed at 1, a timer, a 3D level digit, XP per level, and a wall sign "STUCK? WATCH SOLUTION ON
T[ikTok] tt: @rodriicreativo" [yt:E8_sex7FtwY f1-f3]. rodrii's profile has about 72.4K followers [web:fortnite.com/@rodrii,
via search].

**Only Up (4366-9611-6988, army, 78,813/day, D1 28 / D7 13, growth x1.1).** One continuous climb of about 2.7 km
(2,685 m read at 6:47 of a 6:50 world-record run [yt:fpPv0RETsD0 f3]); altitude meter and timer; "if you fall, you
restart from the beginning" (no checkpoints) [web:ginx.tv, island description quoted via search]; a best-time line
under the minimap [yt:fpPv0RETsD0 f2]; a speedrun scene (WR video 149,380 views [yt-search Gabor097oS0]); 1.42
sessions/day [api]. Chapters 2-4 are separate islands by the same maker (7,950 / 4,029 / 2,832 a day, D1 19-21)
[api]. Built in 150+ hours, 110,000+ CCU in July 2023, promoted with Matchmaking Portals [web:fortnite.com news
2024-10-07, via search]; about 0.4 updates per week [skill:viral-design.md].

**CAR OBBY PARKOUR (8176-5117-0074, daydate, new, 65,553/day over 5 days, D1 8).** 9,048 -> 11,784 -> 50,279 -> 180,121
-> 76,534 [api calc]. 99 levels in 10 colour tiers NOOB-EASY-MEDIUM-HARD-EXPERT-INSANE-EXTREME-ULTIMATE-UNREAL-GOD with
player heads on the tier tiles; "SKIP LEVEL" and "BACK TO LOBBY" pads at each level start; run timer; two top-3
boards (TIMES, CHECKPOINTS); coins, x1.25 multiplier, hourly themed events (CANDY ends 09:06, HONEY starts 54:06), a
playtime gift, a candy lobby with vehicles for 52.5K-65K coins [yt:Pp-Ashs6gdM f1-f3]. The full Roblox-obby meta
package on a list of ~17 minutes: D1 8.

**TRICK SHOT PARKOUR 100+ (5452-8755-8383, onyxstudios, 41,378/day, D1 11 / D7 2, growth x1.7).** Each level: slide on
ice or launch off a chevron ramp in a closed corridor and hit a small bullseye with a one-round sniper while
airborne; health 1, shield 1; "LEVEL 60" badge; "Play for 30 Minutes!" tracker; "version 10" watermark
[yt:OOK3N4hUjfE f2, f3]. Sunday spike 26,296 -> 133,587 [api calc]. Its twin TRICK SHOT 100+ FUN (sollyyy, 20,969, 11/2)
adds a "FINISH ALL LEVELS FOR A GIFT 66/100" quest, coins, a "#1 VICTORY ROYALE" checkpoint sign with "+271 XP / NICE
SHOT", a troll "DO NOT CLICK!" button and a world leaderboard board [yt:uu316C4ac-A f1-f3].

**ESCAPE <X> FALL GUYS obbies (Barry 2: 25,122/day, D1 7 / D7 2).** Fall Guys bean avatars on a linear escape course
(dungeon stairs, lava falls), "PROGRESS 48%" bar, timer "06:07:99", "BEST TIME" pill, "version 36" watermark
[yt:2gP5CQ78qwE f2]. The sibling prison obby has 109 levels of ~7 s each and three lines of rules on the loading screen
[yt:FyPzeY0N03A f1-f3]. The bottom of the cluster: PARKOUR ESCAPE PRISON 5/3, JAIL ESCAPE PARKOUR 5/3, ESCAPE MR PICKLE 7/2,
POPPY PLAYTIME ESCAPE DEATHRUN 8/2, ESCAPE FROM CREEPER 4/1 [api]. 36 versions did not lift D1.

**Level length, checkpoints, fall penalty, timer, HUD, co-op / race - summary.**

| | Level lists (hard parkour, trick shot, car obby, escape obby) | Climb (Only Up, Cars Only Up) | Tag (Hyper Freeze Tag) |
|---|---|---|---|
| Unit | level 7-35 s (7 / 9.6 / 10.6 / ~35 s incl. deaths) [yt timers above] | one run; WR 6:50 for ~2.7 km [yt:fpPv0RETsD0] | round, "Remaining time 1:10", ROUND 96/100 [yt:P_Rf0s1fdV0 f1, f2] |
| Checkpoint | one per level (level digit / star tile / numbered floor marker) [yt:E8_sex7FtwY f1, Pp-Ashs6gdM f2, FyPzeY0N03A f2] | none [web:ginx.tv] | n/a |
| Fall / hit | 1 HP: spikes or lava = back to the level start [yt:E8_sex7FtwY f1, OOK3N4hUjfE f2] | back to 0 m / 0 % [yt:zJITN96_dYE f3] | frozen until freed (title) |
| Timer | run timer, often with hundredths [yt:bVEcGB7XcZg, 2gP5CQ78qwE f2] | timer with ms + best time [yt:fpPv0RETsD0 f2] | phase timer |
| HUD | 2-4 custom (car obby ~35 items) | 4 custom | 5-6 custom |
| Co-op / race | none built in; others visible as nameplates only [yt:2gP5CQ78qwE f2] | none (CHAINED TOGETHER tether variant 11/2 [api]) | yes: the other players are the game |

---

## 1 One sentence - what the player does, in a player's own words (max 20 words), and the title pattern of the leaders

**"Jump to the next platform, don't touch the lava, beat every level - or climb to the top without falling."**

Title pattern of the leaders [api titles]: `[VEHICLE] + FORMAT NOUN + [DIFFICULTY] + [COUNT] + [SEARCH NUMBER] + [ARABIC WORD] + [EMOJI]`,
all caps, 3-7 words: CARS RAMP PARKOUR; CAR OBBY PARKOUR; HARD PARKOUR ⭐ 2767 DEATHRUN باركور; TRICK SHOT PARKOUR 100+ 🎯;
ESCAPE BARRY 2 FALL GUYS [Obby]. Only Up is the exception that names a known game and nothing else ("Only Up Fortnite! 🌄").
Format nouns that pull: parkour (56 islands >= 1,000/day, median D1 10), deathrun (30, D1 10), obby (25, D1 8), only up
(12, D1 20) [ref:platform-data.md 7].

---

## 2 Reference islands - table: code, title, creator, players/day, min/player/day, min/session, sessions/day, D1, D7, growth vs platform; mark the 2-3 an agent should study first before building in this format, and why

All [api], creator from `islands.jsonl`. "new" = under 7 days with players.

| | Code | Title | Creator | Players/day | Min/player/day | Min/session | Sessions/day | D1 | D7 | Growth |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| **A** | 4366-9611-6988 | Only Up Fortnite! 🌄 | army | 78,813 | 22.8 | 16.2 | 1.42 | 28 | 13 | x1.1 |
| | 1642-0360-3864 | Only Up Chapter 2! 🌌 | army | 7,950 | 18.8 | 14.9 | 1.26 | 21 | 7 | x1.5 |
| | 2819-1063-6822 | Cars Only Up | iera | 56,772 | 24.4 | 18.8 | 1.25 | 22 | 4 | x2.2 |
| | 2687-7558-1240 | ONLY UP 🚀CHECKPOINTS | beefpower | 970 | 22.3 | 18.3 | 1.23 | 18 | 4 | x1.1 |
| | 1897-9963-4956 | CHAINED TOGETHER 🔗☀️ ONLY UP | gnagames | 7,600 | 18.2 | 15.5 | 1.17 | 11 | 2 | x1.2 |
| | 3909-3021-1392 | CARS RAMP PARKOUR | aurastudio | 142,955 | 18.7 | 15.4 | 1.20 | 11 | 2 | x0.3 |
| | 8176-5117-0074 | CAR OBBY PARKOUR | daydate | 65,553 | 19.6 | 17.8 | 1.13 | 8 | - | x24.6 (new, 5 d) |
| | 2678-5257-1845 | SUPER RAMP | pixelstudio | 30,422 | 17.8 | 14.8 | 1.20 | 10 | 2 | x0.7 |
| | 9465-4421-6613 | XTREME RAMP JUMP 🚀 | nuva | 2,339 | 28.8 | 21.1 | 1.37 | 20 | 8 | x0.8 |
| | 4062-8004-2540 | 🔥CAR TAG🔥 | johnnyblueprint | 1,813 | 29.7 | 20.7 | 1.44 | 28 | 13 | x1.0 |
| **C** | 7514-9726-3396 | HARD PARKOUR ⭐ 2767 DEATHRUN باركور | rodrii | 64,196 | 22.4 | 19.5 | 1.12 | 10 | 1 | x0.8 |
| | 2070-5740-4889 | HARD PARKOUR 🎅🏻⭐ 3167 DEATHRUN باركور | rodrii | 8,685 | 24.2 | 20.1 | 1.09 | 8 | - | new (3 d) |
| | 0174-5878-3294 | HARD PARKOUR 20 LEVELS ⭐ 9091 باركور صعب | 1v1v1v1-1v1v1 | 18,991 | 24.5 | 15.6 | 1.13 | 10 | 2 | x42.2 |
| | 7144-1741-5304 | HARD PARKOUR 6767 ⭐ DEATHRUN باركور 🔥 | zyrostudio | 4,298 | 13.2 | 13.7 | 1.09 | 5 | - | x131.6 (6 d) |
| | 5389-9648-9460 | 2233 ⭐ HARD PARKOUR DEATHRUN باركور | zenasd | 11,177 | 28.3 | 23.9 | 1.18 | 15 | 2 | x0.5 |
| | 3416-9474-6952 | HARD 25 LEVEL (6788) | fiuur | 10,720 | 26.5 | 17.0 | 1.16 | 16 | 3 | x10.8 |
| | 0454-5964-5848 | HARD PARKOUR 20 LEVELS باركور صعب | pxlarized7 | 1,537 | 22.7 | 16.5 | 1.38 | 30 | 14 | x0.7 |
| | 2951-9636-0803 | HARD PARKOUR 15 LEVELS | pxlarized7 | 2,246 | 18.4 | 13.4 | 1.25 | 21 | 16 | x0.3 |
| | 6595-9027-4333 | Cizzorz Deathrun 3.0 Remake | cnoob (FNC) | 7,288 | 31.7 | 24.1 | 1.32 | 19 | 7 | x0.9 |
| | 3981-9815-8837 | Bullseye Sweat Deathrun 2 | bullseye | 25,330 | 23.0 | 21.3 | 1.09 | 6 | 1 | x1.4 |
| | 5452-8755-8383 | TRICK SHOT PARKOUR 100+ 🎯 | onyxstudios | 41,378 | 17.4 | 15.4 | 1.13 | 11 | 2 | x1.7 |
| | 0466-4463-4358 | TRICK SHOT 100+ FUN 🎯(DEATHRUN PARKOUR) | sollyyy | 20,969 | 20.2 | 16.9 | 1.20 | 11 | 2 | x1.5 |
| | 1798-2026-9632 | ESCAPE BARRY 2 FALL GUYS [Obby] | miniarcades | 25,122 | 15.9 | 14.2 | 1.12 | 7 | 2 | x1.3 |
| | 3993-8270-5837 | PARKOUR ESCAPE PRISON | parkourgoat | 24,043 | 12.4 | 11.9 | 1.12 | 5 | 3 | x0.5 |
| | 0970-4275-5735 | ASMR FALL GUYS OBBY WAX PARKOUR 🌈 | homestudio | 15,485 | 15.3 | 13.0 | 1.16 | 11 | 3 | x7.0 |
| | 3234-8803-8095 | +1 Speed Keyboard Escape [Deathrun] | user056321 | 22,043 | 25.2 | 18.9 | 1.27 | 18 | 5 | x0.8 |
| **B** | 9207-7848-7041 | Hyper Freeze Tag❄ハイパー凍り鬼 | lemorion1224 | 6,278 | 35.1 | 21.1 | 1.68 | 34 | 19 | x0.9 |
| | 5263-9200-9917 | ZOMBIE ESCAPE TAG | bloomgg | 7,830 | 30.0 | 20.4 | 1.48 | 27 | 13 | x1.0 |
| | 3516-3502-7404 | School Tag -学校鬼ごっこ- | irobuki | 3,565 | 36.5 | 24.1 | 1.52 | 26 | 14 | x1.0 |

Study first:
- **A - Only Up (4366-9611-6988).** The only parkour island that holds both scale and return (78.8K/day, 28/13,
  still growing three years in). It shows what replaces a level list: one height number, a timer to beat, a fall
  that costs real progress, and nothing else on screen [yt:fpPv0RETsD0 f2, Gabor097oS0 f1-f3].
- **B - Hyper Freeze Tag (9207-7848-7041).** The best-retained island in the genre class (34/19, 1.68 sessions/day):
  parkour movement as the means, other players as the content, 100 short rounds [yt:P_Rf0s1fdV0 f1, f2]. Study it when
  the owner wants "parkour with friends".
- **C - HARD PARKOUR 2767 (7514-9726-3396).** The traffic engine of the level list: search number, XP per level,
  1 HP, closed neon rooms, a TikTok funnel on the wall. Study it for what pulls the first visit, and as the
  counter-example for retention (10/1) [yt:E8_sex7FtwY, rL6cog5H6Js].

---

## 3 First 60 seconds - beat by beat as far as the evidence shows; what the first screen shows; seconds to the first real action (mark guesses)

The first seconds were never in a frame (tool limit). What the evidence does show:

| Beat | Level list (hard parkour / trick shot / escape obby) | Climb (Only Up / Cars Only Up) | Car obby with lobby |
|---|---|---|---|
| Loading screen | island title + creator + 3 short rule lines: "Have Fun With Your Friends / Don't Get Caught By a Guard / Escape From Prison" [yt:FyPzeY0N03A f1] | not seen | not seen |
| First screen | (guess) level-1 room with the top-centre search pill and the timer starting; the HUD of later levels is the same at all times [yt:E8_sex7FtwY f1-f3] | Cars Only Up spawn at 0 m / 0 %: grass by a lake, a golf cart and two dirt bikes parked, a "THANK YOU" board on the left [yt:zJITN96_dYE f3] | a candy hub with vehicle pedestals, a 2x-coins stall, event boards; the full HUD is already up [yt:Pp-Ashs6gdM f1] |
| First real action | jump, about 2-5 s after spawn (guess) | get into a vehicle or jump, 2-5 s (guess) | walk or drive to the course entrance: distance not seen (guess 10-30 s) |
| 0-60 s | a practised player reaches level 3 at 0:57-1:10 on the timer [yt:lpVybxypYrA f1-f3]; trick shot ~6 levels a minute (calc from 9.6 s/level) | WR pace: 367 m at 1:19 [yt:Gabor097oS0 f1] | ~5-6 levels a minute once on course (calc from 10.6 s/level) |
| How rules are taught | not seen as text; the level itself (lava = death, chevrons = direction, a target on the wall) [yt:OOK3N4hUjfE f2, E8_sex7FtwY f3] | the altitude number and the visible ground | tier bar, level number painted on the track [yt:Pp-Ashs6gdM f2] |

Seconds to first action: not measured. Stopwatch list in section 7.

---

## 4 Core loop and rules - verbs, loop and round length, win condition, respawn, between rounds, what keeps weak players in, how a new player learns the rules

**Verbs.** Sprint, jump, mantle / climb, slide on ice, launch off ramps, ride launch pads and impulse grenades
("IMPULSE GRENADE" 2 or 7 in the quickbar [yt:E8_sex7FtwY f2, bVEcGB7XcZg f2]); trick shot adds aim + shoot a 1-round
sniper or pistol mid-air [yt:OOK3N4hUjfE f2, kTnGPh4fazE f1]; car formats: drive, boost, jump, exit the car
(key hints "Space Handbrake / Honk / Left Ctrl Switch Seat / E Exit (Hold) / Jump" [yt:Pp-Ashs6gdM f2]).

**Loops (three sub-formats).**
1. *Level list* (hard parkour, trick shot, obby, escape obby): enter level N -> clear 7-35 s of obstacles -> touch the
   checkpoint (level digit, star tile, gold coin, "#1 VICTORY ROYALE" sign) -> XP pop -> level N+1. Win = last level;
   then confetti [yt:rL6cog5H6Js thumb, f3] and nothing more. Fail = touching lava, spikes or the void with 1 HP ->
   back to the level start. Round = the whole list, 12-20 min (section 0).
2. *Climb* (Only Up, Cars Only Up): one route upward through themed zones (temple stairs, golf course with a golf
   cart, floating rocks, space with a moon at the top) [yt:fpPv0RETsD0 f1-f3, Gabor097oS0 f1-f3]; fail = fall; the
   penalty is the height lost, down to 0 m [yt:zJITN96_dYE f3]. Win = the top; the timer then becomes a speedrun
   number (WR 6:50 [yt:fpPv0RETsD0]). The run is rarely finished in one sitting: a streamer titled a 1 h 46 min stream
   "I can't end stream until I beat Fortnite Only Up" [yt-search xXiTtewCUQQ].
3. *Tag* (Hyper Freeze Tag): hunter selection 8 s -> start countdown -> round with "Remaining time 1:10" -> next
   round, up to ROUND 100 [yt:P_Rf0s1fdV0 f1, f2].

**Respawn.** Health 1 in hard parkour and trick shot [yt:E8_sex7FtwY f1, OOK3N4hUjfE f2]: every hazard kills at once.
Respawn delay: not measured. v2 notes the default respawn time is 5 s and must be cut [ref:level-metrics-and-speed.md 1.7].

**Between rounds.** Lists have no rounds. Car obby offers "BACK TO LOBBY" and "SKIP LEVEL" pads at each level start
[yt:Pp-Ashs6gdM f2]. Trick shot carries Signal Remotes in the quickbar (C, D) [yt:OOK3N4hUjfE f3, uu316C4ac-A f2]
(guess: back to checkpoint or skip).

**What keeps weak players in.** Skip-level pads (car obby), the TikTok solution sign (rodrii), XP for every cleared
level even if the list is never finished, coins for collected rings in Cars Only Up ("+1" pops, ROAD COIN x2,559) even
after a fall to 0 m [yt:zJITN96_dYE f1-f3], tier bars that show other players' heads on easier tiers
[yt:Pp-Ashs6gdM f2]. Only Up keeps nobody "in" by design: it relies on the drama of the fall (guess).

**How rules are learned.** By dying. No tutorial text was seen in any frame; the course is self-explanatory: lava,
spikes, chevron arrows on walls, a target on the back wall, the next platform in view [yt:E8_sex7FtwY f3,
OOK3N4hUjfE f2]. The loading screen carries up to three rule lines [yt:FyPzeY0N03A f1].

---

## 5 Layout and look - arena or world shape and size (512 cm tiles or metres; guess allowed and marked), spawn layout, cover and prop density, palette (3-5 colours with approximate hex read from frames), materials, sky and light, what makes it recognisable in a 160 px thumbnail

Hex values come from a median-cut colour count of each frame's play area (largest clusters first).

| Sub-format | Shape and size | Materials, sky, light | Palette (approx. hex) | 160 px read |
|---|---|---|---|---|
| Climb (Only Up) | One vertical route ~2.7 km tall (2,685 m at the end of a WR [yt:fpPv0RETsD0 f3]; = ~700 storeys of 384 cm (calc)); floating oversized props (gates, stairs, crates, a comet, a fan, cartoon-faced machines) above an island-and-sea landscape that stays visible below [yt:Gabor097oS0 f1-f3]; biome bands (temple, golf course, rocks, space) | stock Fortnite props and terrain, daylight, clouds, then black space with a moon [yt:fpPv0RETsD0 f3] | terracotta #BB6832, earth #4C4232, grass #688D59, sea #3D8B91; top: space #101010 + moon #8C898F | a tiny figure on a floating prop with the map far below (guess; no island tile seen) |
| Vehicle climb (Cars Only Up) | same idea, ~2.5 km (912 m = 37 % (calc)) [yt:zJITN96_dYE f1, f2]; wooden ramps with yellow edges in the sky, fire rings, chevron boards [yt:zJITN96_dYE thumb] | Fortnite landscape at dusk in play; YouTube thumbnail in purple dusk with battle bus and balloon | grass #123712, cliff #51685D; thumbnail purples #6C78B1 / #253562 | supercar with boost flames on a sky ramp |
| Level list (hard parkour) | closed rooms, one per level; (guess) 2-4 tiles wide, 4-10 tiles long, 2-3 storeys high; floors of slabs and blocks over a lava floor; grid-panel walls on 3-4 sides [yt:E8_sex7FtwY f1-f3, rL6cog5H6Js f1-f3, bVEcGB7XcZg] | glossy flat colour, spike-trap tiles, chevron panels, 3D level digits, white confetti at the end; no sky | violet #9D0AC7 / #B303EE, deep violet #42127F, cyan #62D9E2 / #78C1B3, lava yellow #DBCC5A / #FDEA36; 2767 finale: royal blue #0D06AA + cyan #01BCC1 + lava orange #FD7702; 6788: blue #5A8CEE + red climb wall #E50105 | violet-cyan room with orange lava and a giant level number (YouTube "27 LEVEL" thumb [yt:E8_sex7FtwY thumb]) |
| Trick shot | closed corridor (guess 2 tiles wide, 2 storeys high) ending in a ramp; small bullseye on the back wall [yt:OOK3N4hUjfE f2, f3] | ice floor, metal frame grid, chevron launch panels | teal #22DBBC / #9BE5D8 or magenta #A509B4 / #550E73 per level | skeleton with rainbow sniper, bullseye over a planet, "9,999M" [yt:OOK3N4hUjfE thumb] |
| Car obby / car ramp | open track over a themed void; track ~1-2 tiles wide (guess), checkerboards, half-pipes, numbered level markers painted on the floor [yt:Pp-Ashs6gdM f2, f3, mfOE6jv2OcU f1-f3] | candy world (pink sky, candy props) or sea + clouds with giant fruit | car obby: sky #CC327D, pink ground #DC99DA, checker orange #E38421 / yellow #EBB711; car ramp: red #D80008, sea #2AB99C, sky #81ACC7 | "+100 LEVELS" + yellow supercar in a rainbow mesh tube + red arrow [yt:Pp-Ashs6gdM thumb] |
| Escape obby (Fall Guys) | linear dungeon or prison course; stairs, lava falls, pastel round pads; a plane over a city [yt:2gP5CQ78qwE f2, FyPzeY0N03A f2, f3] | stone, lava, pastel plastic | slate #394B5B, lava #D19157 / #F9B409, grey-blue #8496C1 | a grotesque character face + "ESCAPE PARKOUR" [yt:FyPzeY0N03A thumb] |

Spawn layout: one start point; Cars Only Up parks a golf cart and two dirt bikes at the spawn [yt:zJITN96_dYE f3]; car
obby spawns in a hub [yt:Pp-Ashs6gdM f1]. Cover density: not applicable; prop density in lists = one obstacle type per
level, 3-10 platforms in view (guess from frames). For the filmed look and the four looks A-D see
[ref:clip-parkour.md 1]; the hard-parkour rooms here match its look D, trick shot its look C.

Note on thumbnails: the images above are YouTube thumbnails; whether they equal the island tiles was not established.

---

## 6 HUD - table of every element seen in live play: element | 3x3 grid position | size (% of screen height) | native or custom | text. Custom count per island; native parts hidden; does the leader stay inside the budget in hud-budget.md? any correction to that budget

Sizes read off 1280x720 frames (Shorts rescaled), +-1 point. TC = top-centre, TL/TR = top corners, ML/MR = middle
edges, BL/BC/BR = bottom.

| Island | Element | Pos | Size | Native / custom | Text |
|---|---|---|---|---|---|
| Only Up [yt:fpPv0RETsD0 f2, Gabor097oS0 f1-f3] | island code | TC | 1.5 % | custom (plain text + 2 small icons) | "4366-9611-6988" |
| | run timer pill | TC under the code | 4-5 % | custom | "3:45.192", clock icon; frame colour changes by zone |
| | altitude | BC (y ~86 %) | 1.5-2 % | custom | "- 1038m -" |
| | best time | TR under the minimap | 1.5-2 % | custom | "BEST 02:4x" yellow + a red line |
| | minimap, health (no shield), quickbar with pickaxe | TR / BL / BR | native | native | - |
| | level-up toast (transient) | ML | 4 % | native | "LVL 319" |
| HARD PARKOUR 2767 / 27-level (rodrii) [yt:E8_sex7FtwY f1-f3, rL6cog5H6Js f1-f3] | search / like pill, rotating | TC | 4-4.5 % | custom | "🔍RODRII🔍" or "❤LIKE & FAV❤" |
| | run timer | TC under the pill | 2.5 % | custom | "2:08" ... "15:50" |
| | XP pop (transient) | centre, above the player | 2.5 % | native | "+5,898 XP" |
| | health bar | BL | native | native | "1" |
| | quickbar | BR | native | native | pickaxe + 2 device items, or impulse grenades |
| | world: level digit, solution sign | world | - | world | "8"; "STUCK? WATCH SOLUTION ON T... tt: @rodriicreativo" |
| HARD 25 LEVEL (6788) [yt:lpVybxypYrA f1-f3] | search block | TC | ~11 % (number ~7 %) | custom | "SEARCH 6788 AND PLAY THE MAP!" between 2 magnifiers |
| | run timer | TC under it | ~3 % | custom | "0:57" ... "1:10" |
| | XP pop | centre | ~2 % | native | "+3,567" + Arabic XP label |
| 2310 DEATHRUN HARD PARKOUR [yt:bVEcGB7XcZg f1-f3] | search number | TC | ~5.5 % | custom | "🔍2310🔍" |
| | timer pill | TC | ~3 % | custom | "03:59.86" (purple) |
| TRICK SHOT PARKOUR 100+ [yt:OOK3N4hUjfE f2, f3] | playtime tracker | TL | 4.5 % (30 % W) | custom | "Play for 30 Minutes! 7/30" |
| | run timer | TC | 2.5 % | custom | "6:27" |
| | score row | TR | 3.5 % | native scoreboard | "1st TOFFEEBOYA... 60" |
| | level badge | BL above health | 7.5 % | custom | "LEVEL 60" |
| | health + shield | BL | native | native | 1 / 1 |
| | quickbar + ammo | BR | native | native | "1/∞ SUPPRESSED SNIPER RIFLE", "SIGNAL REMOTE C" |
| | watermark | TC | 1.5 % | native | "onyxstudios 5452-8755-8383 version 10" |
| TRICK SHOT 100+ FUN [yt:uu316C4ac-A f1-f3] | search pill + star row | TC | 4.5 % | custom | "🔍 SOLLYY" |
| | gift quest panel | TL | 8 % (17 % W) | custom | "!GIFT FINISH ALL LEVELS FOR A GIFT! 66/100" |
| | coin pill | ML | 6 % | custom | "66" |
| | run timer | TC | 2.5 % | custom | "11:52" |
| | quest toast (transient) | TL | 6 % | native | "Stage 1 of 20 - Earn XP in Deathrun & Platformer Creator-made Islands" |
| Cars Only Up [yt:zJITN96_dYE f1-f3] | code pill with magnifier | TC | ~3 % | custom | "2819-1063-6822" |
| | progress bar | TC | ~2.5 % | custom | "37 %" red-to-green |
| | run timer | TC | ~3 % | custom | "6:32" |
| | altitude | BC | ~2 % | custom | "- 912m -" |
| | XP + coin counter | MR | ~5 % (2 lines) | custom | "+59,235 XP / ROAD COIN x1,830" |
| CAR OBBY PARKOUR [yt:Pp-Ashs6gdM f1-f3] | title logo | TC | 3 % | custom | "CAR OBBY PARKOUR" |
| | difficulty tier bar (10 tiles + heads) | TC | 9 % (45 % W) | custom | "NOOB LVL 1-10 ... GOD LVL 90-100" |
| | run timer | TC | 5 % | custom | "2:10.18" |
| | TIMES top 3 | TL | 8 % | custom | "TIMES TOP 3 / YOU" |
| | CHECKPOINTS top 3 | TR | 13 % | custom | "60 cp / 51 cp / 50 cp / #7 YOU 10 cp" |
| | event pills | MR | 10 % | custom | "CANDY ENDS IN 09:06 / +1.25x COINS +1 BOOST/3 MIN / HONEY STARTS IN 54:06" |
| | currency stack | BL | 15 % | custom | coins "6.25K", boost "x1", "x1.25", spins "0", gift "27:10" |
| | key hints | ML | 8 % | native | Handbrake / Honk / Switch Seat / Exit / Jump |
| | 6-slot hotbar | BC | 7 % | custom | glove, aura, house, kart, basket, spin |
| | level + progress bar | BC | 4 % | custom | "LEVEL 11/99", "16 m" |
| | speedometer | BR | 12 % | native vehicle HUD | "58" |
| ESCAPE BARRY 2 [yt:2gP5CQ78qwE f2] | logo | TC | 7 % | custom | "BARRY ESCAPE" |
| | timer pill | TR | 5 % | custom | "06:07:99" |
| | best-time pill | TR | 5 % | custom | "BEST TIME" |
| | progress bar | BC | 5 % (32 % W) | custom | "PROGRESS 48%" |
| ESCAPE PRISON PARKOUR FALL GUYS [yt:FyPzeY0N03A f2, f3] | level tracker | TL | 8 % | native tracker look | "EscapeLevel 70/109" |
| | run timer | TC | 3 % | custom | "6:04" |
| | score row | TR | 3.5 % | native | "1st MBT_IS_LOVI... 70" |
| Hyper Freeze Tag [yt:P_Rf0s1fdV0 f1, f2] | phase banner + timer | TC | 8 % | custom | "開始まで/Until starts 04", "残り時間/Remaining time 1:10" |
| | round counter | TR | 2 % | custom | "ROUND 96/100" |
| | team counters | MR | 6 % | custom | "7/7", "11/14", "4" |
| | skill button | BL | 10 % | custom | dash icon |
| | coin / stats list | ML | 12 % | custom | "SavedCoin 24" |
| | start countdown (transient) | centre | 10 % | custom | "3" |

**Custom count per island (persistent, live play):** Only Up 4; rodrii 2; 6788 2; 2310 2; Trick Shot 100+ 3 (+ native
score row); Trick Shot FUN 4; Cars Only Up 5 (9-10 in another capture [ref:hud-budget.md a]); Escape Barry 2 4; Escape
Prison FG 1-2; Car Obby 9 groups / ~35 items; Hyper Freeze Tag 5-6.
**Native parts hidden:** none in the foot-parkour maps (health, minimap in Only Up, quickbar all on); car maps keep the
native vehicle gauge; Car Obby and Hyper Freeze Tag hide the minimap.
**Budget check against [ref:hud-budget.md f rule 1] (parkour <= 3):** Only Up is at 4 if the best-time line counts; the
hard-parkour leaders are at 2; Trick Shot 3; Escape Barry 4; Car Obby 9 groups (and D1 8).
**Corrections to the budget:**
1. Raise parkour to **<= 4** when the 4th is the personal best (Only Up 28/13 shows it); every element must be one of:
   search key or code, run timer, progress number (height, %, level), best time.
2. The parkour identity element is a **search keyword**, not the 12-digit code: a 4-digit number or the creator name
   between magnifier icons, 4-11 % H, top-centre ("SEARCH 6788 AND PLAY THE MAP!") [yt:lpVybxypYrA, bVEcGB7XcZg,
   E8_sex7FtwY]. Only Up shows the 12-digit code as 1.5 % H plain text. The budget's "<= 3 % H pill" is too small for
   what the number-series leaders use; allow up to ~7 % H for the number itself.
3. A rotating second text in the identity slot ("LIKE & FAV") is used by the 64K leader [yt:rL6cog5H6Js f1]; it is a
   transient, count it as such (one at a time).
4. Health shown as "1" is a design signal in this format (one-hit fail), not leftover native HUD.

---

## 7 Speed - time to first action, round length, between rounds, respawn, reward or item cadence, events per minute, minutes per session and sessions per day [api]; each with evidence or "not measured"; then the list of what to stopwatch later

| Measure | Value | Evidence |
|---|---|---|
| Join -> first real action | not measured; (guess) 2-5 s in lists and climbs, longer in hub maps | section 3 |
| Level / section length | 7 s (escape prison FG, 70 -> 78 in 56 s); 9.6 s (trick shot, 60 -> 78 in 172 s); 10.6 s (car obby, 11 -> 19 in 85 s); ~35 s average incl. deaths over 27 levels (2767, final level at 15:50); ~20-25 s early levels (6788, level 3 at 0:57-1:10); level 5 of 2310 spans 3:44 -> 4:16 in one Short | [yt:FyPzeY0N03A f2, f3], [yt:OOK3N4hUjfE f2, f3], [yt:Pp-Ashs6gdM f2, f3], [yt:rL6cog5H6Js f2], [yt:lpVybxypYrA], [yt:bVEcGB7XcZg] (calc) |
| Full run ("round") | lists 12-20 min (calc above); Only Up WR 6:50 for ~2.7 km = ~6.6 m/s average climb (calc); casual Only Up clear: not measured (a 1 h 46 min "until I beat it" stream [yt-search xXiTtewCUQQ]); Escape Barry 48 % at 6:07 -> ~12.7 min if linear (guess) | [yt:fpPv0RETsD0 f3, Gabor097oS0], [yt:2gP5CQ78qwE f2] |
| Between rounds | none in lists and climbs; tag: hunter selection 8 s + start countdown 4 s seen | [yt:P_Rf0s1fdV0 f1, f3] |
| Respawn after a fail | not measured | - |
| Reward cadence | an XP pop per level = every 7-35 s; Cars Only Up road coins "+1" several per second of driving in coin lines | [yt:E8_sex7FtwY f1, zJITN96_dYE f1] |
| Events per minute | 2-8 cleared levels per minute in lists (calc from level lengths) | above |
| Minutes per session / sessions per day | lists 11.9-23.9 min, 1.09-1.20; Only Up 16.2, 1.42; tag 20.4-24.1, 1.48-1.68 | [api] |

What to stopwatch later (on a PC with full video): join -> control; control -> first jump; fail -> control (respawn
delay at a checkpoint and after a fall to 0 m); seconds per level for levels 1-10 and 20-27 for an average player (not
a speedrunner); number of deaths per level; time and height of the first fall in Only Up; minutes to 500 m and 1,000 m
for a casual Only Up player; lobby -> course in Car Obby; cost and effect of "SKIP LEVEL"; XP per level and the level
at which XP pops shrink; how long each rotating top-centre text stays.

---

## 8 Feedback and feel - hit, elimination and reward feedback, sound (from titles and UI only), camera, movement, why it feels fast or slow

- **Fail feedback:** one-hit death at 1 HP on lava and spike tiles [yt:E8_sex7FtwY f1-f3, OOK3N4hUjfE f2]; the
  climb's fail is the long fall itself with the ground in view [yt:Gabor097oS0 f1] and the altitude number dropping to
  "0m" [yt:zJITN96_dYE f3]. A Cars Only Up Short is titled "One Mistake and It's ALL OVER" [yt-search zJITN96_dYE].
- **Reward feedback:** native XP text per level ("+5,898 XP", "+3,567") [yt:E8_sex7FtwY f1, lpVybxypYrA]; "+271 XP"
  and "NICE SHOT" under a "#1 VICTORY ROYALE" sign at a trick-shot checkpoint [yt:uu316C4ac-A f1]; gold Fortnite coin
  at a level end [yt:ENvSfweiZgg f3]; "+1" coin pops on road coins [yt:zJITN96_dYE f1]; white confetti at the final
  level [yt:rL6cog5H6Js thumb, f3]; the run-timer frame changes colour between Only Up zones [yt:Gabor097oS0 f2 vs f3].
- **Sound:** not heard. A guide warns Only Up players "not to confuse the season-change music with checkpoints"
  [web:thenerdstash.com, via search], so each zone has its own music cue (guess).
- **Camera:** third person from behind everywhere; chase camera on vehicles [all frames]. Trick shot is aimed from the
  same camera while airborne (guess; scope not seen).
- **Movement:** stock Fortnite movement plus impulse grenades, ice slides, chevron launch ramps, red wall-climb panels
  [yt:bVEcGB7XcZg f2, lpVybxypYrA f2, OOK3N4hUjfE f2]; vehicles: supercars, golf cart, dirt bikes, quads
  [yt:zJITN96_dYE, IRsTE-R6B2c].
- **Why it feels fast:** a fail costs 7-35 s in a list, so the retry loop is short; the level counter climbs every
  few seconds. **Why the climb feels heavy:** one fall can erase minutes, which is the tension and the clip moment.

---

## 9 Meta and come-back - saves, ranks, quests, shops, events and their schedule, update rhythm (version numbers in titles, patch notes), monetization seen, and where each lives (HUD, world signs, lobby, menus)

| Island | Saves / ranks | Quests / events | Shop / monetization | Update rhythm | Where |
|---|---|---|---|---|---|
| Only Up | best time (HUD, under minimap) [yt:fpPv0RETsD0 f2]; progress saved: no (fall = restart) [web:ginx.tv] | none seen | none seen | ~0.4 versions/week, last 2026-10-17 [skill:viral-design.md]; new chapters as new islands (2, 3, 4) [api] | HUD only |
| HARD PARKOUR number series | level progress (checkpoints) | Epic's XP quests from outside [yt:uu316C4ac-A f3] | none seen; "LIKE & FAV" prompt; TikTok solution sign | new edition = new island and number (2767 -> 3167) [api calc] | HUD pill, world walls |
| TRICK SHOT 100+ | level badge, native score = level | "Play for 30 Minutes!" playtime quest [yt:OOK3N4hUjfE f2] | none seen | "version 10" [yt watermark] | HUD |
| TRICK SHOT 100+ FUN | world leaderboard board [yt:uu316C4ac-A f3] | "FINISH ALL LEVELS FOR A GIFT" [yt:uu316C4ac-A f1] | coins | not seen | HUD + world |
| CAR OBBY | TIMES and CHECKPOINTS top-3 boards, tier bar with player heads | hourly themed events (CANDY / HONEY, ~1 h apart from the timers), playtime gift (27:10 left) [yt:Pp-Ashs6gdM f2] | vehicles for 52.5K-65K coins, 2x coins stall, coin boost, multiplier x1.25, SKIP LEVEL pad (price not seen) [yt:Pp-Ashs6gdM f1, f2] | not seen (5 days live) | HUD, lobby stalls, world pads |
| Cars Only Up | XP and road coins counted | not seen | not seen | not seen | HUD |
| ESCAPE BARRY 2 | best time | none seen | none seen | "version 36" [yt:2gP5CQ78qwE f2] | HUD |
| Ramp maps (SUPER RAMP, CARS RAMP, MEGA RAMP SURVIVAL) | - | "secret codes" to find and enter [yt-search l7Pef_0qdu0, Bbo9ZIXX8BU, 6uJ7kY_H3zk] | not seen | not seen | world (guess: keypad) |

Version counts do not track retention here: Escape Barry 2 at version 36 has D1 7; Only Up at ~0.4 updates/week has
28/13. In-island purchases exist since January 2026 [web:respawn.outlookindia.com, via search]; no paid item was seen
in any parkour frame.

---

## 10 How it gets clipped - video and Short formats with view counts, thumbnail and title patterns, whether the island code is visible

| Format | Examples (views, age) [yt-search] | Code / number visible? |
|---|---|---|
| Speedrun / world record, full length (Only Up) | "World Record 6:57.767 Only Up Chapter 1 Speedrun" 149,380 (4 mo); "Only Up WR 6:50.359" 587 (3 w); "Only up all events 7:47" 2,613 | island HUD shows the 12-digit code [yt:Gabor097oS0, fpPv0RETsD0] |
| Level walkthrough Short: square game crop, "Hard Parkour / Level N" above, code or number below | "Fortnite Hard Parkour XP Map Level 21" 32K; "Hard Parkour Deathrun 40 Levels (Level 4-5)" 11K; "... Level 24" 7K; "Map code: 2310" 7.1K; maker's own "LVL 7 HARD PARKOUR ⭐ 4067 ... by Rodriicreativo" 2.9K, LVL 9 403, LVL 10 141; the 6788 Short 761 | yes, for the whole clip, and the island's own HUD repeats the search number [yt:bVEcGB7XcZg, lpVybxypYrA]; the 4067 Short adds a support-a-creator line "USE CODE: DIEGO97" [yt:ENvSfweiZgg] |
| "I tried the N-level challenge" long walkthroughs | AndrewM 27-level 508 (8 d), 100-level trick shot 302 (2 w); KingH3872 13 | watermark only |
| Face-cam reaction long video | "Can I Escape From Barry's Prison But on Fortnite" 173,924 (3 mo) [2gP5CQ78qwE] | watermark only |
| Car ramp jump distance Short | "INSANE Car Ramp Jump in Fortnite" 50K and 23K; "Can This Car Fly 250M?" 50K; "THE CODE OF THE BEST REAL CARS MEGA RAMP MAP: 1136-1288-0969" 71K | mostly no code; the 71K one is all code |
| Secret-code videos for ramp maps | SUPER RAMP Short 67K; MBT long videos 24.9K and 14.6K; "ALL SECRET CODES" 21.6K | yes, code in title |
| Car parkour / car obby | Shorts 0.4K-6.7K; Car Obby walkthrough 9 views (14 h) [Pp-Ashs6gdM] | sometimes |

Thumbnail patterns (YouTube): giant level count ("27 LEVEL", "+100 LEVELS") in yellow / white with black outline
[yt:E8_sex7FtwY thumb, Pp-Ashs6gdM thumb]; one hero object (supercar, rainbow sniper, grotesque face) [yt:Pp-Ashs6gdM,
OOK3N4hUjfE, FyPzeY0N03A thumbs]; a red arrow; saturated purple / cyan / lava orange. Titles: "Level N", "XP Map",
"Code:", "Impossible", "One Mistake".
Funnel finding: as in [ref:clip-parkour.md 5], clips and players are decoupled: the 64K-a-day 2767 family has maker
Shorts at 141-2,900 views, while a 32K-view Short promotes a level of an XP map. New here: the funnel also runs the
other way: rodrii paints "STUCK? WATCH SOLUTION ON TIKTOK" with his handle on a level wall [yt:E8_sex7FtwY f1], so the
island feeds his TikTok, not the reverse. TikTok itself was not readable.

---

## 11 Winners vs losers inside the cluster - what the retaining islands do that the no-return and fading ones do not; what the failed variants added or removed. This is the most important section: concrete, every point tied to islands and numbers.

Sub-format medians, islands >= 1,000 players/day matched by title [api calc]:

| Sub-format | Islands | Players/day together | Median D1 | Median D7 | Median sessions/day |
|---|---:|---:|---:|---:|---:|
| Only Up family (incl. Cars Only Up) | 9 | 164,070 | 20.7 | 4.6 | 1.3 |
| Vehicle ramp / car obby / car drive | 20 | 275,733 | 12.1 | 2.2 | 1.2 |
| Level list ("N LEVELS", "500+") | 10 | 25,356 | 14.9 | 3.9 | 1.2 |
| Four-digit number series | 24 | 165,449 | 10.6 | 2.4 | 1.1 |
| Trick shot | 4 | 66,562 | 9.9 | 1.5 | 1.1 |
| Escape / Fall Guys obby | 13 | 143,542 | 6.7 | 2.1 | 1.1 |
| Tag (genre class, not in the title regex) | 4 | 19,486 (calc) | 27.5 | 13.5 | 1.50 |

1. **One run with a number you can lose beats a list you can finish.** Only Up 28/13 and its own chapters 19-21 / 5-7
   vs every list leader at 6-11 / 1-2 (2767 10/1, Trick Shot 11/2, Car Obby 8, Barry 7/2) [api]. Lists end at the
   session length (section 0); the climb does not: a speedrunner needs 6:50, a streamer 1 h 46 min
   [yt:fpPv0RETsD0; yt-search xXiTtewCUQQ].
2. **Same vehicles, different structure.** Cars Only Up 22/4 (climb, fall to 0 m) vs CARS RAMP PARKOUR 11/2 and CAR
   OBBY 7 (courses) vs CAR TAG 28/13 (tag) vs XTREME RAMP JUMP 20/8 and CARS RAMP by brogames 22/7 (small; secret codes
   seen for brogames [yt-search Bbo9ZIXX8BU], a distance score assumed for XTREME RAMP JUMP (guess)) [api]. The car is not the problem; the finite course is.
3. **Checkpoints do not help the climb.** The original Only Up has none and leads (28/13); the checkpoint copies sit at
   ONLY UP CHECKPOINTS 18/4, ONLY UP! CHECKPOINTS 13/3, Only Up! Don't Fall! (Checkpoints) 13/4, Only Up Tower
   Checkpoints 14/1 [api]. Brand and age confound this (the original is from 2023), so: no evidence that checkpoints
   raise retention in a climb. This contradicts the checkpoint line of [ref:clip-parkour.md 2] (see Surprises).
4. **Other players as content is the strongest lever.** Hyper Freeze Tag 34/19 at 1.68 sessions/day, ZOMBIE ESCAPE TAG
   27/13 (1.48), School Tag 26/14 (1.52), CAR TAG 28/13 (1.44) vs 1.09-1.20 for every list [api]. A co-op tether alone
   is not enough: CHAINED TOGETHER ONLY UP 11/2, CHAINED TOGETHER 2 11/2 [api].
5. **Meta bolted onto a list does not rescue it.** CAR OBBY adds a 10-tier bar, two top-3 boards, coins, x1.25
   multiplier, hourly events, playtime gift, vehicle shop and skip pads (~35 HUD items) [yt:Pp-Ashs6gdM f1-f3] and
   lands at D1 8 in week 1 [api]. TRICK SHOT 100+ adds a "Play for 30 Minutes!" quest and a level badge: 11/2
   [yt:OOK3N4hUjfE; api]. Same finding as [ref:hud-budget.md e] for the playtime tracker.
6. **Update count does not rescue it either.** ESCAPE BARRY 2 at version 36: 7/2; TRICK SHOT 100+ at version 10: 11/2;
   Only Up at ~0.4 updates/week: 28/13 [yt watermarks; skill:viral-design.md; api].
7. **Level count is irrelevant.** Titles with <= 30 levels: median D1 11.0 (19 islands >= 300/day); 31-100: 8.9 (7);
   over 100: 9.9 (12) [api calc]. "1000 LEVEL OBBY PARKOUR" 16/5, "500+ LEVEL DEFAULT DEATHRUN" 9/2 [api].
8. **Roblox-IP escape obbies are the floor.** Barry 7/2, PARKOUR ESCAPE PRISON 5/3, JAIL ESCAPE 5/3, Mr Pickle 7/2,
   Poppy Playtime 8/2, Creeper 4/1 [api]: a known character face buys the click (Barry face-cam video 174K
   [yt-search]), the 7-second levels [yt:FyPzeY0N03A] give nothing to come back for. Epic's originality rule 1.6 also
   weighs against IP copies [ref:fortnite-fit.md 5].
9. **The number series is a traffic machine with built-in decay.** Its makers reissue: rodrii 2767 -> 3167, 4567 fading
   5,737 -> 563 [api calc]. D1 can reach 15-16 (2233, 6788; 3013 not re-checked) but D7 stays 2-3 [api] because the 15-27 levels are
   done in one sitting. The two small pxlarized7 lists that do return (HARD PARKOUR 20 LEVELS 30/14, 15 LEVELS 21/16)
   carry no search number and have flat, slowly falling traffic (1,680 -> 1,139; 3,924 -> 1,009) [api calc]; what they
   do differently was not seen (no footage found).
10. **What the failed variants added or removed.** Added a vehicle to a list (CAR OBBY 8, Car Trickshot 1888-9653-4316:
    178/day, 9 [api; yt:kTnGPh4fazE]); added a sim economy (CAR OBBY); added an ASMR material skin (ASMR FALL GUYS OBBY
    WAX 11/3 [api]); added checkpoints to a climb (13-18 / 1-4); added a co-op chain to a climb (11/2). Removed the
    climb's single number (CARS RAMP PARKOUR: a course instead of a height, 11/2). None added other players or a
    persistent number.

---

## 12 Blueprint for the skill - (a) 10-15 imperative rules with numbers; (b) a NEVER list (5-8 points); (c) the "one new word" slots: what a new island in this format can change and what it must keep; (d) two one-sentence pitches that would pass and one that would fail, with the reason

**(a) Rules**
1. Build one continuous run with one score number (height in m, distance, or % to the top), not a numbered level
   list: Only Up family median D1 20.7 vs number series 10.6, trick shot 9.9, escape obby 6.7 [api calc].
2. Make the first full clear take longer than one session for an average player (target 2+ sessions; lists that end
   in 12-20 min = their session length end at D1 5-11) [section 0].
3. Give a time to beat: run timer with hundredths top-centre, personal best under the minimap, a speedrun board at
   spawn (guess: no board was seen in any frame) (Only Up WR 6:50, WR video 149K views) [yt:fpPv0RETsD0 f2; yt-search].
4. Let a fall cost real progress in a climb; do not add per-floor checkpoints by default (checkpoint copies 13-18 / 1-4
   vs 28/13). Test both on day 1-3 before deciding.
5. If the format is a list anyway, put one checkpoint per level, 1 HP, and keep each level 10-35 s for a good player
   (measured 7-35 s); target the respawn at <= 2 s (stopwatch) [ref:level-metrics-and-speed.md 5 rule 9].
6. Where the owner allows it, put other players into the loop: tag rounds of about 2 min, 100 rounds, roles re-drawn
   each round (Hyper Freeze Tag 34/19, 1.68 sessions/day) [api; yt:P_Rf0s1fdV0].
7. HUD <= 4 small custom elements: search key or code (TC), run timer (TC), progress number (BC), best time (under the
   minimap). Keep native health, quickbar and minimap. Nothing in the centre except transients.
8. Put a unique 4-digit search number in the title and in the top-centre HUD as "SEARCH NNNN" between magnifiers
   (90 islands use it, 185.8K players/day) [yt:lpVybxypYrA; api calc]; avoid "XP" and "AFK" in title and thumbnail
   [ref:clip-parkour.md 2].
9. Pay a native XP accolade per section (7-35 s; award on actions only, no XP for time or standing around, and no "XP" in names or thumbnails, see rule 8 and [ref:fortnite-fit.md] XP row) - it brings quest traffic ("Earn XP in Deathrun & Platformer
   Creator-made Islands" [yt:uu316C4ac-A f3]) - but never count it as the reason to return.
10. With vehicles, make it a climb (Cars Only Up 22/4), tag (CAR TAG 28/13) or a distance score (XTREME RAMP JUMP
    21/8; the distance mechanic is a guess from its title), never a finite ramp course (CARS RAMP PARKOUR 11/2, CAR OBBY 8)
    [api].
11. Ship sequels as new chapters of the same name, not as replacement islands (Only Up Chapter 2-4: 7.9K / 4.0K / 2.8K,
    D1 19-21) [api].
12. Show the ground or the void below the route so the fall threat is visible in every frame [yt:Gabor097oS0 f1];
    use stock Fortnite props and biomes stacked upward (Only Up) or one neon room per level (hard parkour) - pick one.
13. Use native verbs and items as the obstacles: sprint-jump, mantle off (Epic's own deathrun advice
    [ref:fortnite-fit.md 1.1]), impulse grenades, launch pads, ice, vehicles; Verse only for the height readout, the
    timer and saving the best time.
14. Judge it on day 1-3 by D1 and sessions/day, not by Short views: under D1 20 % or 1.25 sessions/day, change the
    structure (rule 1, 4 or 6), not the skin.

**(b) NEVER**
1. Never pitch "N LEVELS / 100+ / 1000 LEVEL" as the game: level count does not move D1 (11.0 / 8.9 / 9.9) [api calc].
2. Never bolt a sim economy (shop, events, multipliers, skip pads, two leaderboards) onto a level list and expect
   return (CAR OBBY: ~35 HUD items, D1 8).
3. Never show a "Play for N minutes" tracker (TRICK SHOT 100+ 11/2; 4 of 10 weak islands [ref:hud-budget.md e]).
4. Never skin a Roblox escape IP or character (Barry, Mr Pickle, Poppy Playtime: D1 4-8; originality rule).
5. Never more than 4 custom HUD elements while running.
6. Never replace your own island with a new number to restart traffic; it resets D7 (2767 -> 3167).
7. Never treat clip views as players: 32K-view Shorts promote islands with tiny audiences; the 64K/day leader has
   clips at 141-2,900 views [yt-search; ref:clip-parkour.md 5].

**(c) "One new word" slots**
- Can change: the vehicle (supercar, golf cart, dirt bike, quad), the prop theme of the stacked world (toys, food,
  keycaps, candy), the mobility tool (impulse grenade, grappler, launch pad, a one-shot trick shot), the score unit
  (m, km, %), the social layer (tag roles, a tether for two), the search number.
- Must keep: one run with a visible progress number; a timer and a best time; instant fail with a fast return; the
  ground or void in view; <= 4 HUD elements; native Fortnite movement; first jump within seconds of spawn.

**(d) Pitches**
- Pass: "CARS ONLY UP 🔍6767 - drive a 2 km tower of giant toys; one miss drops you to the ground; beat your best
  time." (climb + vehicle + time to beat; Cars Only Up 22/4, Only Up 28/13).
- Pass: "PARKOUR TAG - two-minute rounds on a neon jump tower; taggers freeze runners, a teammate's touch unfreezes
  them." (other players as content; Hyper Freeze Tag 34/19).
- Fail: "HARD PARKOUR 1000 LEVELS with a car shop, hourly events, coin multipliers and a skip-level pad." Reason: a
  finite list plus bolted-on sim meta; the list ends in one session (D1 ~10) and the meta did not lift CAR OBBY above 7.

---

## 13 Fortnite fit - native verbs and systems that carry the loop, devices / Verse on top, fit score with the rubric in fortnite-fit.md (C1-C5)

**Native verbs that carry the loop:** run, sprint-jump, mantle (switch off for deathrun per Epic), slide on ice, wall
scramble, impulse grenades and launch pads, vehicle driving and jumping, sniper and pistol shots for trick shots, falling
with fall damage [ref:fortnite-fit.md 1.1, 1.4, 1.6; frames above].
**Native systems seen in the leaders:** native scoreboard row as level score ("1st NAME 60") [yt:OOK3N4hUjfE f2]; a
native-looking tracker "EscapeLevel 70/109" [yt:FyPzeY0N03A f2]; native XP pops from accolades [yt:E8_sex7FtwY f1];
health set to 1 (island setting, guess); island watermark with version [yt:OOK3N4hUjfE f2].
**Devices:** Player Checkpoint + Damage Volume per level (v2 library: ~150 checkpoints, ~73 damage volumes for 150
stages [skill:genre-recipes.md]); Signal Remote items in the quickbar ("SIGNAL REMOTE C / D") [yt:OOK3N4hUjfE f3,
uu316C4ac-A f2]; vehicle spawners; Timer / Tracker / Score Manager; Accolades for XP; HUD Message for the top text;
Movement Modulator for speed strips.
**Verse on top (plumbing only):** altitude readout from the player's height, run timer with hundredths, best time and
progress in a persistable record, rotating identity text, a best-times board.

**Fit scores** (`FFS n/10 (C1, C2, C3, C4, C5)`):
- Climb (Only Up type): **FFS 10/10 (3, 2, 2, 2, 1)** - native run-jump with real falling, Island Settings run the
  session, 4 small HUD numbers, released features (watch the actor count on a 2.7 km route: over 5,000 placed actors
  would drop C4 to 1 (guess)), 78.8K/day proof.
- Level-list hard parkour: **FFS 10/10 (3, 2, 2, 2, 1)** - fits perfectly and still retains badly: fit is a gate, not
  a promise [ref:fortnite-fit.md 0].
- Vehicle climb: **9/10 (2, 2, 2, 2, 1)** - driving is a native verb but not the C1=3 combat / movement level.
- Car obby with economy: **6/10 (2, 1, 1, 1, 1)** - economy package (C2 1), persistent panels (C3 1), a hub plus 99
  levels likely over 5,000 actors (C4 1, guess).
- Parkour tag: **9/10 (3, 1, 2, 2, 1)** - one custom system (freeze / role logic) (C2 1).

---

## 14 Gaps - what you could not establish

- First seconds of any session, respawn delay after a fail, time to first jump: not seen (frame-tool limit).
- CARS RAMP PARKOUR (the number 1): no clip verified by code; the car-ramp frames are title-matched only
  [yt:mfOE6jv2OcU]; no description found.
- Why pxlarized7's two small lists return (30/14 and 21/16): no footage found in two searches.
- Average (non-speedrunner) Only Up clear time and how many players ever reach the top; whether Only Up saves height
  between sessions (descriptions say a fall restarts; a rejoin was not checked).
- Skip-level price in CAR OBBY; whether any parkour leader sells anything; the exact XP per level and when it shrinks
  (Epic gives no number; one third-party figure of 60,000 XP/day was not verified [web:allthings.how, via search]).
- Island descriptions for most leaders (fortnite.com pages blocked; search found none for 3909, 8176, 5452, 2819).
- Hyper Freeze Tag only from a 7-month-old video; School Tag and Zombie Escape Tag not looked at.
- TikTok (where the Arabic number series may get its clips), audio, mobile vs PC share, server sizes.


## Verification (skeptic, 2026-11-30)

**Checked.** All [api] rows of the section 2 table (29 islands, one `fn_platform.py island` call), growth values (trend / 1.38), and 17 frame claims: E8_sex7FtwY f1; OOK3N4hUjfE f2, f3; Pp-Ashs6gdM f2, f3; P_Rf0s1fdV0 f1; 2gP5CQ78qwE f2; FyPzeY0N03A f2, f3; zJITN96_dYE f1, f3; fpPv0RETsD0 f2, f3; lpVybxypYrA f1; uu316C4ac-A f3. Also the clip-parkour.md, hud-budget.md and level-metrics-and-speed.md lines the report leans on.

**Confirmed.** Players/day, min/player, min/session, sessions/day, D7 and growth for all islands except those listed below; Only Up 2,685 m at 6:47 and 3:45 / 1,038 m (f2, f3); 2767 frame (RODRII pill, 2:08, +5,898 XP, health 1, solution wall sign, quickbar); Trick Shot LEVEL 60 at 6:27 / LEVEL 78 at 9:19, health 1 + shield 1, "Play for 30 Minutes!" tracker, version 10 watermark; Car Obby tier bar, TIMES / CHECKPOINTS boards (60 / 51 / 50 cp, #7 YOU 10 cp), event pills (CANDY 09:06, HONEY 54:06), 27:10 gift, 6-slot hotbar, LEVEL 11/99 at 2:10 and 19/99 at 3:35; Barry 2 timer, BEST TIME, PROGRESS 48 %, version 36; Cars Only Up 0 % / +68,843 / ROAD COIN x2,559 and 912 m / 37 % / +59,235; 6788 search block with 0:57 timer; Hyper Freeze Tag ROUND 96/100, "Until starts 04", 7/7 and 4 counters; SOLLYY pill, "Stage 1 of 20" quest toast, minimap-free HUD. Pace calcs (9.6 s, 10.6 s, ~7 s per level) are correct arithmetic on the visible timers.

**Corrected (what -> what, all in place).**
- D1 values (API gives): Only Up 27 -> 28; Cars Only Up 21 -> 22 (so "21/4" -> "22/4"); ONLY UP CHECKPOINTS 17 -> 18 (copy range 13-17 -> 13-18); CAR OBBY PARKOUR 7 -> 8 (every "D1 7" / "CAR OBBY 7"); XTREME RAMP JUMP 21 -> 20; HARD PARKOUR 9091 11 -> 10; HARD PARKOUR 6767 4 -> 5; 2233 16 -> 15; 6788 17 -> 16 (series range "16-17" -> "15-16", 3013 not re-checked); ESCAPE BARRY 2 6 -> 7; +1 Speed Keyboard Escape 17 -> 18; pxlarized7 15 LEVELS 19/15 -> 21/16.
- D7: PARKOUR ESCAPE PRISON 2 -> 3.
- ESCAPE PRISON PARKOUR FALL GUYS level count: 108 -> 109 (frames show 70/109 and 78/109); full run 12.6 -> 12.7 min.
- These are rounding-sized (1 point) except 2951 (19/15 -> 21/16); no conclusion changes. The old integer values (27 for Only Up, 7 for Car Obby) also appear in the v3 references; the live tool now returns the corrected ones.

**Marked / softened.** Rule 3 "speedrun board at spawn" marked (guess): no frame shows one. Rule 9 now states the XP limits (action-based only, no "XP" in name or thumbnail). Frame [yt:2gP5CQ78qwE f2] has a face-cam over the left 40 % of the screen; the right-hand HUD it is used for is clean, but it is borderline under the "no face-cam covering the HUD" rule: treat the Barry HUD numbers as read from the right half only. Car Obby's own logo reads "CAR BOBBY PARKOUR" in f2 (the island title is CAR OBBY PARKOUR); harmless. [yt:uu316C4ac-A f3] shows the quest toast as "Quest Completed!", i.e. Epic's quest popped on completion, not as a prompt during play.

**Not re-checked (unverified).** The `[api calc]` aggregates over metrics.jsonl: sub-format medians (section 11 table), "9 of 33 islands >= 5,000/day", "16 with D1 >= 20 median 1.37 / 20.4", level-count medians 11.0 / 8.9 / 9.9, the 23-of-90 "67" family count, daily curves; all [yt-search] view counts, all [web] claims, the 3013 island, the 4567 / 4067 / 3167 daily series. Colour hexes and HUD size percentages were not re-measured, only eyeballed as plausible against the frames. Frames not opened: mfOE6jv2OcU, rL6cog5H6Js, bVEcGB7XcZg, Gabor097oS0, ENvSfweiZgg, kTnGPh4fazE.

**Conflicts with references.**
- clip-parkour.md section 2 blueprint says "one checkpoint per floor"; this report (rule 4, section 11 point 3) disagrees. clip-parkour.md itself carries a lead note agreeing with this report, so the conflict is already flagged, but note that the evidence is confounded by brand and age (the original is from 2023), and the report's own "test both" wording is the right strength.
- hud-budget.md f rule 1 (parkour <= 3): the report raises it to <= 4 and says so explicitly (Only Up's best-time line); consistent with hud-budget's own "Only Up shows 4 custom elements".
- clip-parkour.md (title rule: avoid "XP"): rule 9 pays XP accolades; reconciled above, but a map whose whole pitch is XP (the SOLLYY island's giant XP signs, uu316C4ac-A f3) is exactly what Epic's naming rule targets.
- Integer drift: references quote Only Up 27/13 and Car Obby 7; the current API says 28/13 and 8.

**Trust: medium-high.** API numbers and the cited frame claims hold up; structural conclusions (climb beats list, tag beats list, meta does not rescue) stand because they rest on large D1 gaps (28 vs 5-11), not on the 1-point corrections. The weakest parts are the uncommitted aggregate medians and the reasoning about why pxlarized7's lists retain.
