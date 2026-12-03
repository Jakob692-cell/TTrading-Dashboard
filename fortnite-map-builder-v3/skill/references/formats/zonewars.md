# Format blueprint: Zone wars / scrims / realistics

> **Read when:** gate 3 for this format - sections 11 (winners vs losers) and 12 (blueprint) first.
>
> Format blueprint of the v3 upgrade (research 2026-11-30, Epic API snapshot 23-29 Nov 2026). It was checked by a second agent (section "Verification" at the end). Re-check numbers you
> build on with `F island` (`F` = `python -I -X utf8 <skill>\scripts\fn_platform.py`). D1 of islands live under 7 days
> is inflated in plain 7-day means; the current script weights by players. Paths starting with `S/` point into the
> research workspace; frames: `references/frames/zonewars/` (with [[frames/zonewars/captions|captions]]); island list: [[formats/islands/zonewars]].

Cluster key `zonewars`. Snapshot: Epic API, 7 full days 23-29 Nov 2026 [api]. 3,258 islands matched the cluster rule;
123 had at least 1,000 players a day, 2.49 M players a day together. Cluster medians over those 123: 28 min per player per
day, 19 min per session, 1.50 sessions a day, D1 26 % / D7 12 % [api, cluster file]. Genre base rate: zone_wars holds
11.0 % of all platform play time, 2 of 59 large islands sit in the no-return band [ref:platform-data.md §2].

Evidence: 26 videos opened (thumbnail + 3 mid-video frames each), 16 pulled for this study and 10 earlier captures in the
same folder re-read; 4 are Shorts, 1 rejected (6EM9gcT3Gq4: Battle Royale nostalgia, not this cluster), 1 shows only a
loading screen (Cwa8AKQ1w2o). Frames: `S/v3/frames/zonewars/`, picks with captions: `references/frames/zonewars/`.
Sub-group medians come from my own pass over the snapshot (`S/v3/zw_work/sub.py`, `sub2.py`), same 123 islands.
(calc) = arithmetic on observed numbers, (guess) = inference. Growth = (players Fri-Sun / Mon-Wed) / 1.38.

Four words in this cluster mean four different session shapes (my reading of frames + island descriptions):

| word | what it is in play | example |
|---|---|---|
| **zone wars** | many players (16-30) on a big map, several storm phases, last player / team wins the round, ROUND x/100 on a persistent server | GO GOATED (4 teams of 4 on flat grass), TILTED (solo FFA in the Tilted Towers POI) |
| **endgame / cup / late game** | zone wars that imitates the last circles of a ranked BR match: ~30 players, natural terrain, moving zones, placement points ("REACH TOP 22 +1 POINT" in one video, "REACH TOP 13 +1 POINT" seen in [yt:CKXMH_tNCMM f2]), 10 rounds | SOLO / DUO CUP ZONE WARS [ENDGAME] |
| **realistics** | 1v1 to 4v4 build fight with BR loot in a tiny mid-air or terrain spot, a short storm, a match score "first to N, win by 2" | PRO REALISTICS, FINEST REALISTIC family |
| **scrims (سكرمز)** | Arabic-titled team modes: one small server per match (2v2 = 4 players), full kit + 999 mats, BR knocks, ~1-min rounds on a small Tilted-style island | the Last STORM family (3dh), gx2 SOLO / DUO SCRIMS RELOAD |

---

## 0 Answers to the lead's questions

**Q1. Round and zone timings.** Not stopwatched; what the frames give:
- **Last STORM (scrims): about 1 to 1.5 minutes per round including the gap.** In one 2v2 video the on-screen clock reads
  18:34:50 at ROUND 07/100, 18:37:53 at ROUND 10/100 and 18:40:37 at ROUND 11/100: 3 rounds in 183 s = 61 s each, but the
  next single round took 164 s; over ROUND 07 -> 11 it is 4 rounds in 347 s = 87 s each (calc, skeptic-corrected; the
  three frames are not equally spaced in play time, so the clip is probably cut) [yt:8Oa_BiPRc8g f1-f3]. In a 5v5 video the native counter reads about 46 / 50 / 54 at 25 / 50 / 75 % of a 17:09
  video: 4 rounds in about 4.3 min = about 64 s (calc, first digit pair blurred) [yt:GAyzcEX8jeo f1-f3]. The native
  storm notice reads "STORM EYE SHRINKS IN 19s" [yt:GAyzcEX8jeo thumb]; phase timers under the minimap 0:05 / 0:07 /
  0:56 [yt:8Oa_BiPRc8g f1-f3].
- **Realistics: about 45 s to 3 min per round.** PRO REALISTICS score 4-2 at 50 % and 7-7 at 75 % of a 23:21 video:
  8 rounds in 5.8 min = 44 s each (calc) [yt:nfTJuxJ7EC8 f2, f3]. FINEST 2v2: 3-3 / 5-3 / 9-5 at 25 / 50 / 75 % of a
  24:53 video = 62-186 s per round (calc) [yt:H2Zx--zlixA f1-f3]. Match = first to 8 / 12 / 20, win by 2
  [yt:E0t-JqMnWCI f1].
- **Cup / endgame: about 3 min per round, 10 rounds per match.** ROUND 2/10 at 25 % and ROUND 4/10 at 75 % of an 11:41
  video (calc) [yt:CKXMH_tNCMM f1, f3]; 30 players alive with storm 0:52 in round 4 [yt:CKXMH_tNCMM f3].
- **TILTED: about 3 min per round (guess).** ROUND 43/100 at about 14.5 min and ROUND 4x/100 (second digit blurred) at
  about 29 min of a 57:54 video [yt:zzWNCfT19vA f1, f2]. Native German notice "AUGE DES STURMS WIRD KLEINER 1 Min.
  26 Sek." [yt:JOiiX9MM23M thumb] = phases of about 1.5 min.
- **GO GOATED:** not measured (lobby frame shows ROUND 01/100 with a 0:41 / 1:15 pre-round timer [yt:v4DXsLub0eY thumb;
  yt:aw9-blHUNxw thumb]).
- The round counter reaches 43-66 of 100 while a video has run only 15-30 min, and session elims under the minimap
  read 21-23 [yt:zzWNCfT19vA f1; yt:2ndnR0DYfbE f1]: the server keeps cycling rounds and **players join a running
  server** (calc, guess on the mechanism).

**Q2. Spawn method.** Four kinds, each tied to one sub-format:
- Pre-round **loadout room** per team, then the round starts on the field (GO GOATED: red booth room with EXTRAS /
  LOADOUT / HEALS / SMGS / RIFLES walls [yt:v4DXsLub0eY thumb]; coloured team bases on the field [yt:aw9-blHUNxw f3]).
- **Inside a POI building with pickaxe only**, guns on the floor (TILTED: "PICK UP ASSAULT RIFLE EPIC x25" in the first
  room, ROUND 01/100 [yt:_vhY0I2DBbU thumb; yt:2ndnR0DYfbE thumb]); the creator's Short also shows a skydive over the
  Tilted roofs (guess: drop-in spawn) [yt:pkYbeD72NjA f1].
- **Inside a small house with the kit already in the quickbar** (pickaxe equipped, guns in slots 2-3, not in hand) and 999 / 999 / 999 mats (Last STORM ROUND 01/100
  [yt:uzn7Zv-bi_Q thumb]).
- **Sky lobby with queue pads "1/2"**, then a countdown "STARTING 00:03" in the arena (FINEST realistics
  [yt:R4WmIhTWVew f2, thumb]).

**Q3. Loadout source.** Wall pick (GO GOATED, CUP with a random-dice option [yt:CKXMH_tNCMM f1], INFINITE LATE GAME
"ITEM ARMORY" with ~40 guns [yt:TNffKtghbVA thumb]); floor loot (TILTED); granted kit (Last STORM, realistics: FINEST
rotates "New Loadout - Try a new Loadout +200" [yt:R4WmIhTWVew thumb]). All use current-season Battle Royale guns
(Reaper Modular Sniper, Holo Twister AR, Enhanced Havoc Shotgun [yt:8Oa_BiPRc8g f1-f3]; TILTED adds new loot per season,
e.g. Lock-On AR, Bank Shot Pistol [web:fortnite.com/@prettyboy via search]). Players drop their kit on death
(guns, chug jug, rockets on the floor [yt:7hR-sK6RZmU f1; yt:GUt9psABn6k f2]).

**Q4. Team selection.** No team picker seen on screen. Team size is chosen by **picking the island**: 3dh publishes 1v1,
2v2, 3v3, 4v4, 5v5, Duo, Trio, Squad, 1v1v1 and Reload versions [web:fortnite.com/@3dh via search]; FINEST and chap
publish "1v1 to 4v4" islands that queue the player into the size he picks in a lobby ("1/2" pad) [yt:R4WmIhTWVew f2].
GO GOATED fixes 4 teams of 4 [web:sportskeeda via search]. The Last STORM 2v2 server holds 4 players
[web:games.gg/the-last-storm-2v2].

**Q5. HUD.** Leaders carry **0-2 custom elements**; the rest is native, including the "ROUND x/100" + trophy line,
which localises (German "RUNDE", Arabic "الجولة") and is therefore native (guess, strong) [yt:JOiiX9MM23M f2;
yt:XQP1bbpOG90 f2]. Last STORM: 0 custom [yt:8Oa_BiPRc8g f3]. TILTED: 1 (code text; the green clock is the native Round Timer, see the skeptic note
in section 6) [yt:_vhY0I2DBbU f1]. GO GOATED: 2 (team diamonds, gem + coin) [yt:v4DXsLub0eY f3]. Realistics: 2 (top strip,
score) [yt:nfTJuxJ7EC8 f2; yt:H2Zx--zlixA f1]. Detail in section 6.

**Q6. What do realistics and scrims add over plain zone wars?** Not more stuff: a **smaller, faster session**.
- Realistics add a **match score** (first to N, win by 2), a fixed small team size and a mid-air arena; round 45 s to
  3 min [yt:E0t-JqMnWCI f1; yt:nfTJuxJ7EC8 f2].
- Scrims add a **tiny private-feeling server** (4 players for 2v2), the real BR duo rules (knocks [yt:8Oa_BiPRc8g f3]),
  saved eliminations, Arabic titles and 1-min rounds [web:games.gg/the-last-storm-2v2].
- On retention: Arabic scrims (n = 36) median D1 33 / D7 17, 1.63 sessions a day, **0 of 36** in the no-return band;
  realistics (n = 25) 23 / 10; "zone wars" titles (n = 49) 25 / 11 [api, calc]. Realistics alone do not retain
  better; the **"1v1 to 4v4" pick-your-size islands** do: n = 7, median 38 / 27, 2.27 sessions a day [api, calc].

**Q7. Why do the Arabic Last STORM maps retain (2v2: 189,202 players a day, D1 41 / D7 26, 2.05 sessions a day)?**
Five things line up (each tagged; the weighting is a guess):
1. **Duo-sized servers**: the 2v2 server holds 4 players [web:games.gg]. A match needs one other duo, so there is no
   wait for 16-30 players, and the player is always next to a friend (2v2, 3v3 and 5v5 all retain: 41/26, 33/20,
   44/29 [api]).
2. **Short rounds**: ~64 s per round in the 5v5 video (46 -> 50 -> 54 in equal video thirds, readable), 61-164 s (avg 87 s)
   in the 2v2 video (calc above) = roughly 10-14 rounds in a 15.1-min session (calc, skeptic-corrected from "about 14").
3. **Real BR feel with no setup**: full current-season kit + 999 mats on spawn [yt:uzn7Zv-bi_Q thumb], knocks and
   finishes like ranked duos [yt:8Oa_BiPRc8g f3], a Tilted-style clock-tower island [yt:8Oa_BiPRc8g thumb].
4. **Saved eliminations and XP** [web:games.gg]; native-only HUD; updated often (versions 31 / 48 / 50 are readable in the watermarks [yt:7hR-sK6RZmU f3; yt:8Oa_BiPRc8g f1; yt:uzn7Zv-bi_Q thumb]; the video
   ages ("nine months", "five months") could not be re-checked because the saved metadata files hold only HTTP 429 errors (unverified)).
5. **A language community with a home**: Arabic-titled scrims are the best-retaining block in the cluster (above);
   3dh warns publicly against copycats of the name [web:fortnite.com/@3dh via search], and the UI the player sees is
   localised [yt:XQP1bbpOG90 f2]. German-, Turkish-, Spanish- or French-titled islands: none reaches 1,000 players a day
   [api: `words`]. So the language effect is Arabic-specific and cannot be assumed for German (guess).
   The two Last STORM "clutch" variants (1v2, 2v3) fail at 16 / 5 and 14 / 1 [api]: same brand, same island, broken
   team balance. The brand alone does not carry.

**Q8. The owner rejected zone wars as "exists a thousand times". What would make a new one stand out?** The data says the
winners do not differ by theme or title joke; they differ by **session shape**. Themes and joke words lose (place /
theme titles n = 6: 12 / 3; meme words n = 4: 8 / 2 [api, calc]); uneven teams lose (clutch n = 7: 16 / 6); extra
modes under the same brand do not add (TILTED Names Off 25 / 12 and All Weapons 27 / 13 equal the original 25 / 12)
[api]. What wins: small server + team-size choice + ~1-min rounds + match score + saved stats + current BR loot.
A new island stands out only if its one new word changes **what happens every round** inside that shape (section 12c),
and the pitch must name the session shape, not the map theme. Even then the leaders are 189-319 k players a day with
1,300+ versions (GO GOATED "version 1,345" [yt:v4DXsLub0eY thumb]): the owner's objection is partly right - entry
needs a reason (guess).

---

## 1 One sentence

- **Player's words (max 20):** "Spawn with my duo, full mats, storm closes fast, we fight the other duo, next round
  in a minute."
- **Title pattern of the leaders:** `[format word] + [team size or range] + [brand]` plus one emoji at most.
  - GO GOATED! Zone Wars 🌀; TILTED ZONE WARS ⭐ (AM); the Last STORM 🌀 - 2v2 سكرمز العاصفه; SPEED 2V2 REALISTICS -
    FINEST REALISTIC; SOLO CUP ZONE WARS [ENDGAME]; PRO REALISTICS (1v1 to 4v4) [api].
  - The storm emoji 🌀 recurs (GO GOATED, the whole 3dh family, "2V2 STORM CLUTCH 🌀") [api].
  - The team size or mode word is in the title of 7 of the 9 leaders; GO GOATED and TILTED have none (skeptic-corrected from
  "8 of 9") [cluster file].
  - Title word medians among islands >= 1,000 a day: "سكرمز" 30 islands D1 34; "scrims" 13, D1 33; "zone wars" 48 (author: 47), D1 25;
    "endgame" 16, D1 25; "realistics" 15, D1 23; "late game" 6 (author: 5), D1 19; "ranked" 7, D1 26 [api: `words`].

---

## 2 Reference islands

All [api]. ★ = study first.

| code | title | creator | players/day | min/player/day | min/session | sessions/day | D1 | D7 | growth vs platform |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| 3305-1551-7747 | 🐐 GO GOATED! Zone Wars 🌀 ★ | theboydilly | 319,111 | 33.5 | 19.4 | 1.73 | 31 | 17 | x1.0 |
| 3729-0643-9775 | TILTED ZONE WARS ⭐ (AM) | prettyboy | 284,213 | 30.5 | 22.3 | 1.37 | 25 | 12 | x0.9 |
| 7441-9489-4182 | the Last STORM 🌀 - 2v2 سكرمز العاصفه ★ | 3dh | 189,202 | 31.0 | 15.1 | 2.05 | 41 | 26 | x0.9 |
| 6570-5231-1418 | SPEED 2V2 REALISTICS - FINEST REALISTIC | finest | 139,881 | 26.0 | 16.0 | 1.63 | 26 | 15 | x1.0 |
| 5075-1953-0397 | SOLO CUP ZONE WARS [ENDGAME] | alvivb | 76,190 | 22.4 | 12.7 | 1.78 | 32 | 19 | x1.0 |
| 7950-6306-4857 | 1V1 SPEED REALISTICS - FINEST REALISTIC | finest | 74,274 | 20.6 | 13.0 | 1.59 | 28 | 16 | x0.9 |
| 3537-4087-0888 | PRO ZONE WARS (1V1 TO 4V4) | chap | 68,911 | 24.1 | 14.6 | 1.65 | 28 | 16 | x1.0 |
| 6568-3461-2958 | DUO CUP ZONE WARS [ENDGAME] | alvivb | 67,763 | 24.7 | 14.6 | 1.71 | 28 | 16 | x1.0 |
| 3181-8882-6695 | the Last STORM 🌀 - 3v3 سكرمز العاصفه | 3dh | 66,550 | 32.0 | 18.8 | 1.71 | 33 | 20 | x0.9 |
| 8189-6786-4181 | 🏆 سكرمز المعرقين SOLO SCRIMS RELOAD 🏆 | gx2 | 58,742 | 32.0 | 20.1 | 1.60 | 35 | 21 | x0.9 |
| 9520-0654-8075 | PRO REALISTICS (1v1 to 4v4) ★ | chap | 53,785 | 35.8 | 17.6 | 2.05 | 40 | 30 | x0.9 |
| 6242-8952-3865 | 🥇🏆🇵🇸سكرمز فلسطين 🇵🇸🏆🥇 | osa96 | 50,935 | 32.5 | 18.7 | 1.76 | 39 | 24 | x1.2 |
| 5359-1094-9607 | INFINITE LATE GAME (riser) | yapmaps | 41,413 | 20.1 | 15.6 | 1.30 | 22 | 5 | x4.8 |
| 9854-1829-8735 | 1V1-4V4 REALISTICS - FINEST (PRO) | finest | 33,335 | 36.3 | 16.2 | 2.27 | 36 | 25 | x1.2 |
| 2202-9105-4524 | the Last STORM 🌀 - 5v5 سكرمز العاصفه | 3dh | 32,914 | 40.2 | 20.0 | 2.02 | 44 | 29 | x0.9 |
| 8887-1914-7284 | ELITE ZONE WARS [1V1 TO 4V4] | cee_slay | 21,259 | 42.4 | 18.1 | 2.35 | 38 | 27 | x0.9 |
| 1810-4078-2709 | SCRIMS 1V1 سكرمز (new, 3 days) | frozenarctic | 8,270 | 19.2 | 14.5 | 1.40 | 23 | - | - |
| 8641-6982-3116 | Velor 1v1-4v4 Realistics (best retainer, small) | vyxonclan | 2,649 | 44.3 | 9.2 | 5.06 | 50 | 36 | x1.4 |
| 7178-4764-1649 | 🌈 GAY TILTED ZONE WARS (fader) | philip2w | 46,931 | 22.9 | 18.2 | 1.25 | 15 | 3 | x0.7 |
| 9646-8598-9174 | Gay Tilted Zone Wars 2 (no return) | tikicantbuild | 13,320 | 13.7 | 11.5 | 1.14 | 4 | 1 | x0.5 |
| 9353-8330-7446 | GOTH MOMMY ZONE WARS (no return) | weiland | 7,577 | 19.6 | 17.0 | 1.15 | 6 | 1 | x0.6 |
| 5078-8037-2196 | 1V2 CLUTCH REALISTICS - FINEST SPEED 2V1 | finest | 7,307 | 22.0 | 18.6 | 1.19 | 13 | 5 | x0.9 |
| 6791-7475-7946 | 2V3 CLUTCH REALISTICS - FINEST SPEED 3V2 (no return) | finest | 3,640 | 22.3 | 20.1 | 1.11 | 7 | 3 | x1.2 |

Study first:
1. **the Last STORM 2v2** - the best retention at scale in the cluster (41 / 26 at 189 k) with zero custom HUD, tiny
   servers and ~1-min rounds: the shape to copy.
2. **PRO REALISTICS (1v1 to 4v4)** - the pick-your-size + match-score shape (40 / 30, 2.05 sessions a day); its sibling
   PRO ZONE WARS by the same creator sits at 28 / 16, so the realistic shape, not the creator, makes the difference.
3. **GO GOATED** - how a 16-player team zone wars holds 319 k players: loadout room, 4 team colours, a gem economy
   and 1,345 versions.

---

## 3 First 60 seconds

No video shows the join itself (first seconds are not available here); beats are stitched from lobby and early-round
frames.

| beat | GO GOATED | TILTED | Last STORM | FINEST realistics |
|---|---|---|---|---|
| first screen | red loadout booth, walls of item cards, "ROUND 01/100", pre-round timer 0:41-1:15 [yt:v4DXsLub0eY thumb; yt:aw9-blHUNxw thumb] | a lobby with world portals ("LIMITED TIME CHRISTMAS SHOP", RELOAD) [yt:pkYbeD72NjA f2]; a Short of live play is captioned "lobby in 20 seconds" [yt:YTLPrmOAMk8 thumb] | inside a small brick/wood house, full kit in the quickbar, 999 mats, storm 0:12 [yt:uzn7Zv-bi_Q thumb] | sky lobby with a REALISTICS banner, queue pads "1/2", stat board "Elim Rate 80 %" [yt:R4WmIhTWVew f2] |
| next | pick weapons from the walls (grab cards) | drop into Tilted (guess from [yt:pkYbeD72NjA f1]) or spawn inside a building with pickaxe only [yt:2ndnR0DYfbE thumb] | storm notice, walk out | "STARTING 00:03" countdown in the arena, "New Loadout +200" [yt:R4WmIhTWVew thumb] |
| first real action | build / shoot on the field | pick up floor loot ("PICK UP ... x25") | shoot the other duo | build fight |
| seconds to first real action | not measured; pre-round timer suggests 40-75 s in the loadout room (guess) | "20 seconds" per a Short caption (uploader unknown) [yt:YTLPrmOAMk8] | <= 15 s (guess: kit in hand at spawn) | 3 s after the countdown + queue time (guess) |

The fastest leaders put the guns in the quickbar at spawn (pickaxe equipped, skeptic-corrected); the loadout-room leader (GO GOATED) spends the longest before the
first shot but compensates with 4 teams and progress items (guess).

---

## 4 Core loop and rules

- **Verbs:** build, edit, shoot, heal, rotate with the storm. Pick up loot in the floor-loot variants. No custom verb in
  any leader [all frames].
- **Loop:** spawn -> (pick / receive kit) -> storm phases close -> fight -> last player or team wins the round -> short
  victory callout "VICTORY / WIN ROUND" [yt:v4DXsLub0eY f1, f2; yt:ZFq22fT0iOA f1, f3] -> next round on the same server.
- **Round length:** ~1 min (scrims), ~0.75-3 min (realistics), ~3 min (cup, TILTED) (section 0).
- **Win condition:** round win per player / team; match end at 100 rounds (zone wars, scrims: "ROUND x/100"), 10 rounds
  with placement points (cup: "REACH TOP 22 +1 POINT", "REACH TOP 10 +1 POINT" [yt:VA19nyyGx5M thumb, f2]), or a match
  score "first to 8 / 12 / 20, win by 2" (realistics [yt:E0t-JqMnWCI f1]). GO GOATED shows team wins as 4 coloured
  diamonds, values 1-4 seen [yt:aw9-blHUNxw f2, f3].
- **Respawn:** none inside a round; teams have knocks (DBNO) like BR: "KNOCKED DOWN" in GO GOATED [yt:4apjqAtDBjg f1;
  yt:ZFq22fT0iOA f2], "knocked out ... with a rifle" in Last STORM [yt:8Oa_BiPRc8g f3]. "Infinite" titles (INFINITE
  LATE GAME) carry their own lobby with training bots [yt:TNffKtghbVA f3]; their respawn rule not seen.
- **Between rounds:** spectating natively ("SPECTATING DT RISE", previous / next player [yt:nfTJuxJ7EC8 f1]); then the
  next spawn. Gap length not measured.
- **What keeps weak players in:**
  - the round is short, so death costs about one minute at most (scrims) (calc);
  - teammates (2v2-5v5) revive and carry (knocks) [yt:8Oa_BiPRc8g f3];
  - progression that pays for presence: GO GOATED gem + coin totals (about 15,95x gems and 46x,xxx coins on one account, digits small in the thumbnail; the f1 frame reads 15995 / 461230;
    "Gem Earning Calibrating" line) [yt:v4DXsLub0eY thumb]; FINEST pays "+200" for trying a new loadout and shows an
    "XP REWARD 1 min" bar [yt:R4WmIhTWVew thumb]; Battle Pass XP pops "+544 ELIMINATION XP" [yt:_vhY0I2DBbU f3].
- **How a new player learns the rules:** he already knows them. Every rule is Battle Royale's endgame. No tutorial,
  no rule card seen in any frame. The only taught rule is a loading-screen line ("*NEW SETTING* Win by 2")
  [yt:E0t-JqMnWCI f1].

---

## 5 Layout and look

| | GO GOATED | TILTED | Last STORM | Realistics | Cup / endgame |
|---|---|---|---|---|---|
| world | flat, open grass field with low hills on the horizon; 4 team bases (coloured cubes, e.g. a yellow 3x2-tile block) [yt:aw9-blHUNxw f3; yt:v4DXsLub0eY f1] | Tilted Towers POI: brick blocks, clock tower, streets; also a hub with portals [yt:_vhY0I2DBbU f1; yt:JOiiX9MM23M f3] | small island: clock tower, a few brick/wood houses, a pier, sea all round [yt:8Oa_BiPRc8g thumb, f3; yt:7hR-sK6RZmU f1] | mid-air or a small terrain patch; almost only player builds on screen [yt:nfTJuxJ7EC8 f2; yt:H2Zx--zlixA f2] | natural terrain: sand, rocks, red-pink foliage, some houses [yt:CKXMH_tNCMM f3] |
| size (guess) | field ~60-100 tiles across (512 cm tiles; minimap safe circle much smaller than the field) | one BR POI, ~40-60 tiles | ~20-30 tiles (one clock tower + 4-6 houses) | one zone of 5-10 tiles | BR-scale terrain chunk, ~100+ tiles |
| cover / props | none except the bases: "no maps or buildings apart from the starting bases" [web:sportskeeda via search] | dense: the whole POI | medium: houses + crates + containers [yt:8Oa_BiPRc8g f1] | none (builds are cover) | sparse natural cover |
| palette (approx. hex from frames) | grass #83c01f / #a4d766, base yellow #f8e23e, lobby red #ea5b41, sky #92a9bc | brick #44353d, plaster #cebcb4, slate #5c6572, light stone #e6dcd5 | grass #7b906e, stone #bbaca7, sea blue #4eacd6 | sky cyan #1dbce0, build white #cfd4cb | sand #c2a183, rose-brown #9d7072, rock #b9b7ae |
| sky / light | bright daylight | bright daylight | bright daylight, haze over sea | bright, cloudless cyan | bright, pastel |
| recognisable at 160 px | a goat logo and red lobby; "VICTORY" yellow banner over green | "3729-0643-9775" in white text + Tilted brick | clock tower + giant "2V2" / "3v3" outlined text | the giant team size or the creator's word ("FINEST", "PRO") | "CUP ZONE WARS" red title strip |

Common look: Battle Royale materials and props, default daylight, no custom art. The storm on the minimap is the
saturated magenta/purple (#c445ad sampled) that frames every clip [yt:_vhY0I2DBbU f1]. The only custom-built set
pieces are lobbies (loadout booths, armory walls, sky lobbies) [yt:v4DXsLub0eY thumb; yt:TNffKtghbVA thumb;
yt:R4WmIhTWVew f2].

---

## 6 HUD

Sizes are % of 720 px screen height, +-1 point. Grid: TL TC TR / ML C MR / BL BC BR.

| island | element | grid | size | native / custom | text |
|---|---|---|---|---|---|
| all | island watermark "creator code version N" | TC | 1.5 % | native (guess: same format on 3 creators' islands) | "theboydilly 3305-1551-7747 version 1,345" [yt:v4DXsLub0eY thumb]; "3dh 7441-9489-4182 version 48" [yt:8Oa_BiPRc8g f3] |
| all | storm timer, alive, elims under the minimap | TR | 1.8 % | native | "0:56 / 4 / 6" [yt:8Oa_BiPRc8g f3] |
| all | round counter + trophy | TR under minimap | 1.8 % | native (localises: "RUNDE", "الجولة") | "ROUND 11/100" [yt:8Oa_BiPRc8g f3; yt:JOiiX9MM23M f2; yt:XQP1bbpOG90 f2] |
| all | storm notice | TC, below the top edge | 3 % with icon | native | "STORM EYE SHRINKS IN 19s" [yt:GAyzcEX8jeo thumb] |
| all | team list, health, quickbar, build bar, mats, kill feed | TL / BL / BR / ML | native | native | - |
| GO GOATED | 4 team-score diamonds | TR, under the minimap | 4 % | custom | "4 / - / - / 4" in team colours [yt:v4DXsLub0eY f3] |
| GO GOATED | gem + coin icons with totals | MR | 4 % | custom | "15995 / 461230" [yt:v4DXsLub0eY f1] |
| GO GOATED | "VICTORY" + "WIN ROUND" | upper centre, transient | 7 % | custom (transient) | [yt:v4DXsLub0eY f1, f2] |
| TILTED | island code as outlined white text | TC | 3 % | custom | "3729-0643-9775" [yt:_vhY0I2DBbU f1] |
| TILTED | green clock + number | TR, in the native row | 1.8 % | native: hud-native.md row 6 lists the Round Timer as a green clock in the storm / alive / elims row (skeptic; frames show it in that row) | "5:32", "4:07" [yt:_vhY0I2DBbU f1; yt:2ndnR0DYfbE f1] |
| Last STORM | nothing custom | - | - | - | [yt:8Oa_BiPRc8g f1-f3] |
| PRO REALISTICS | strip: name, XP bar, timer, code | TC | 2.5 % | custom | "PRO REALISTICS  XP ▮▮▮  02:15  9520-0654-8075" [yt:nfTJuxJ7EC8 f2] |
| PRO REALISTICS | score boxes | TR, minimap slot | 4 % | custom | "4 - 2" blue / red [yt:nfTJuxJ7EC8 f2] |
| FINEST | "XP REWARD 1 min" bar + "FINEST 🔍" pill | TC | 3 % | custom | [yt:H2Zx--zlixA f1] |
| FINEST | score table | TR, under minimap | 5 % (3 rows) | custom | "YOU 3 👑 / OPPONENT 3 👑 / FIRST TO 20  WIN BY 2" [yt:H2Zx--zlixA f1] |
| FINEST | "STARTING 00:03" / "New Loadout +200" | TC, transient | 6 % | custom | [yt:R4WmIhTWVew thumb] |
| SOLO CUP | "CUP ZONE WARS" title strip | TC | 2.5 % | custom | [yt:CKXMH_tNCMM f3] |
| SOLO CUP | "REACH TOP 22 +1 POINT" | ML, transient | 5 % | custom | [yt:VA19nyyGx5M thumb] |
| SOLO CUP | "YOUR STATS" card + "$ 407" | MR (lobby only) | 12 % + 4 % | custom | [yt:CKXMH_tNCMM f1] |
| INFINITE LATE GAME | "Playtime 9/15" quest pill | TL | 3 % | custom | [yt:TNffKtghbVA thumb] |
| INFINITE LATE GAME | level / XP "20/60" | BL above health | 3 % | custom | [yt:TNffKtghbVA thumb] |
| GOTH MOMMY | code pill, "2/20 MIN" XP bar, "UNRANKED" / "BRONZE I" badge | TC, TL, BL | 3-4 % each | custom | [yt:GUt9psABn6k f1-f3] |

Custom persistent count: Last STORM 0; TILTED 1 (the green clock is the native Round Timer [ref:hud-native.md row 6]); GO GOATED 2; PRO REALISTICS 2; FINEST 2;
SOLO CUP 1 in play (+ stats in lobby); INFINITE LATE GAME 3+; GOTH MOMMY 3.

Native parts hidden: none in any leader. Realistics move the native storm / alive / elims column to the left of the
minimap (BR layout) and put the score under it [yt:H2Zx--zlixA f1]; that is native, not hidden.

Budget check against [[hud-budget]] (zone wars <= 2): all leaders stay inside. **Corrections:**
1. The "RUNDE x/100" line counted as custom for TILTED in hud-budget.md (a) is native (it localises and appears identically
   on GO GOATED, TILTED and Last STORM). TILTED's custom count is 1 (code text), possibly 2.
2. Add: the best-retaining leader (Last STORM 2v2, 41 / 26) has **0** custom elements; the budget is a ceiling, and 0 is a
   valid design.
3. HUD load does not separate winners from losers here either: the no-return GOTH MOMMY carries 3 custom systems (XP bar,
   rank badge, code pill) [yt:GUt9psABn6k f3] and still sits at 6 / 1 [api]. Same conclusion as the [lead] note in
   hud-budget.md.

---

## 7 Speed

| measure | value | evidence |
|---|---|---|
| time to first real action | TILTED "lobby in 20 seconds"; Last STORM kit in hand at spawn (<= 15 s guess); GO GOATED 40-75 s loadout room (guess) | [yt:YTLPrmOAMk8 thumb; yt:uzn7Zv-bi_Q thumb; yt:v4DXsLub0eY thumb] |
| round length | scrims ~61-64 s incl. gap (calc); realistics 44-186 s (calc); cup ~3 min (calc); TILTED ~3 min (guess) | section 0 |
| between rounds | not measured; FINEST countdown "STARTING 00:03" | [yt:R4WmIhTWVew thumb] |
| respawn | none in a round; knocks (DBNO) in team modes | [yt:8Oa_BiPRc8g f3; yt:ZFq22fT0iOA f2] |
| reward / item cadence | FINEST "XP REWARD 1 min" bar; INFINITE "Playtime 9/15"; elimination XP pops (+544) | [yt:H2Zx--zlixA f1; yt:TNffKtghbVA thumb; yt:_vhY0I2DBbU f3] |
| events per minute | session elims 21-23 by ROUND 43-66 on TILTED (about 0.5 elims per round for the filmed player, calc) | [yt:zzWNCfT19vA f1; yt:2ndnR0DYfbE f1] |
| minutes per session / sessions per day | GO GOATED 19.4 / 1.73; TILTED 22.3 / 1.37; Last STORM 2v2 15.1 / 2.05; PRO REALISTICS 17.6 / 2.05; Velor 9.2 / 5.06; SOLO CUP 12.7 / 1.78 | [api] |
| rounds per session | Last STORM 2v2 about 14 (15.1 / 1.05, calc); SOLO CUP about 4 (12.7 / 3, calc) | calc |

Reading: the islands with the shortest rounds (scrims, realistics, Velor) have the highest sessions per day (2.0-5.1);
the long-round FFA (TILTED) has the lowest (1.37) at the same minutes per day [api]. Same pattern as level-metrics-and-
speed.md section 3 (short dead time -> high p/pl).

Stopwatch later: join -> control; spawn -> first shot; each storm phase (wait + shrink) for rounds 1, 5, 20; last elim ->
next spawn; time spent spectating per round; GO GOATED loadout-room time; FINEST queue time at the "1/2" pad; gap after a
realistics point.

---

## 8 Feedback and feel

- **Hit:** native damage numbers ("313" on a build [yt:4apjqAtDBjg f1]); native shield / health bars.
- **Knock / elimination:** native "KNOCKED DOWN <name>" and "ELIMINATED <name>" centre-bottom callouts
  [yt:4apjqAtDBjg f1, f3; yt:_vhY0I2DBbU f3]; native kill feed bottom-left; "+544 ELIMINATION XP" [yt:_vhY0I2DBbU f3].
- **Round win:** GO GOATED's big yellow outlined "VICTORY" + small "WIN ROUND" [yt:v4DXsLub0eY f1, f2;
  yt:ZFq22fT0iOA f1, f3]; realistics: the score box ticks up [yt:H2Zx--zlixA f1-f3].
- **Reward:** gem / coin totals tick (GO GOATED), "+200" for a new loadout (FINEST), XP bars (PRO REALISTICS, FINEST)
  [frames above].
- **Sound:** not available from frames. Titles of the clips sell keyboard / controller sound ("ASMR", "Satisfying
  Keyboard Sounds", "Handcam") [yt search titles: _vhY0I2DBbU, zzWNCfT19vA, T5S31YRW9Ik].
- **Camera / movement:** native third person, native BR movement and building; edits at full speed.
- **Why it feels fast:** no custom verb to learn, guns in the quickbar at spawn (scrims; realistics not seen), rounds of about a minute,
  BR loot the player already masters. **Why GO GOATED feels slower:** the loadout room before each match and a 16-player
  field (guess).

---

## 9 Meta and come-back

| system | island | where it lives | evidence |
|---|---|---|---|
| persistent gem + coin economy, weapons earned ("How to Get The AR in Go Goated", "Finally got the GOLD one") | GO GOATED | HUD MR counters; loadout walls; Shorts by players | [yt:v4DXsLub0eY thumb; yt search titles dMJe4yjNtgE, zw3AnH9py6Q] |
| redeem-code panel at the base (codes for weapons) | GO GOATED | world panel | [web:progameguides go-goated-codes via search] |
| very high update rhythm: version 1,341 -> 1,345 across four uploads (the "about 8 days" is unverified: no upload dates in the saved metadata) | GO GOATED | native watermark | [yt:ZFq22fT0iOA thumb; yt:aw9-blHUNxw thumb; yt:4apjqAtDBjg thumb; yt:v4DXsLub0eY thumb] |
| creator-voice Shorts that answer wishes ("Add the Midas Masterpiece to Go Goated!" - "the reason we can't"; "Would these weapons ruin Go Goated!?", 12K views) | GO GOATED | YouTube Shorts | [yt:4apjqAtDBjg f1-f3] |
| limited-time Christmas shop, RELOAD portal, community vote "YES OR NO?" | TILTED | world-sign portals in a hub | [yt:pkYbeD72NjA f2, f3] |
| new season loot added per patch; variants (Names Off, All Weapons, Duos, Trios, Heroes) | TILTED | separate islands | [web:fortnite.com/@prettyboy via search; api] |
| saved eliminations, XP | Last STORM | not on HUD | [web:games.gg] |
| version 31 -> 48 -> 50 (the "~9 months" span is unverified) | Last STORM | native watermark | [yt:7hR-sK6RZmU f3; yt:8Oa_BiPRc8g f1; yt:uzn7Zv-bi_Q thumb] |
| rule patches as headline ("*NEW SETTING* First to 8/12/20", "Win by 2") | FINEST | loading screen | [yt:E0t-JqMnWCI f1] |
| per-player stat board (elim rate), loadout coins, seasonal decoration (pumpkins) | FINEST | sky lobby world signs | [yt:R4WmIhTWVew f2] |
| rank in title ("RANKED", "رانك"), n = 5, median 33 / 19 | gx2, osa96 | title + rank badge | [api] |
| "YOUR STATS" card (trophies, accuracy) and coins | SOLO CUP | lobby HUD only | [yt:CKXMH_tNCMM f1] |
| Discord sign "TELL US WHAT TO ADD!" | INFINITE LATE GAME | world sign | [yt:TNffKtghbVA thumb] |

Monetization: none seen (no V-Bucks prompts, no paid items) in any frame. Battle Pass XP is the outside reward
[web:sportskeeda via search; yt:_vhY0I2DBbU f3].

---

## 10 How it gets clipped

| format | examples (views) | notes |
|---|---|---|
| long "ASMR / handcam" gameplay, 15 min - 1 h | TILTED: "[1 HOUR] PS5 Controller ... Handcam ... Tilted Zone Wars" 503,054; "Controller.exe ... Tilted Zone Wars" 363,553; "Wooting 60 HE ASMR Chill ... Tilted Zone Wars" 6,031 [yt search] | thumbnail = sleepy emoji + keyboard / mouse or controller photo over a lobby frame, the island code readable top-centre [yt:zzWNCfT19vA thumb; yt:_vhY0I2DBbU thumb; yt:2ndnR0DYfbE thumb] |
| skin-of-the-day gameplay series | Ragequit "*NEW* <skin> SKIN🐐Fortnite 3v3v3v3 Go Goated Zone Wars Gameplay" 1.8-10.5K, one every 1-3 days [yt search] | thumbnail = the new skin in the red loadout booth + controller [yt:v4DXsLub0eY thumb] |
| pro / wager matches | "Peterbot VS Veno 1V1 Realistics" 3.9-10.4K; "I Hosted a 2v2 Pro's ONLY Realistics Tournament!" 35,546; "PeterBot Rise VS Veno GMoney in 2v2 Realistics" 7,314 [yt search] | thumbnail = player names over 4 skins [yt:nfTJuxJ7EC8 thumb]; island code visible in play [yt:nfTJuxJ7EC8 f2] |
| Arabic walkthrough / map-code videos | "[WALKTHROUGH] FORTNITE 3DH THE LAST STORM 🌀 - 2V2 ... MAP CODE: 7441-9489-4182" 1,756; 5v5 gameplay 1,066 [yt search] | small view counts: the Last STORM's 189 k a day do not come from YouTube (guess: Discover + friends + TikTok, not checked) |
| Shorts | creator dev Short "Would these weapons ruin Go Goated!?" 12K; "Tilted Zone Wars Win 🏆" 5.8K; creator's "Should I add a limited time shop..." 1K; "lobby in 20 seconds" [yt search; yt:4apjqAtDBjg; yt:YTLPrmOAMk8; yt:pkYbeD72NjA] | vertical crop of live play + one caption line; the code sits at the top of the crop [yt:YTLPrmOAMk8 thumb] |
| joke Shorts of meme islands | "Gay Tilted Zone Wars 🥀" 17 views, 2 s, only the loading screen [yt:Cwa8AKQ1w2o] | the joke is the whole clip; no gameplay shown |

Island code visible: yes in TILTED (custom top-centre text) and in every UEFN leader via the native watermark; PRO
REALISTICS shows it in its HUD strip [frames above].

---

## 11 Winners vs losers inside the cluster

All numbers [api]; groups computed over the 123 islands >= 1,000 players a day (calc).

1. **Session shape beats theme.** Within the same creators, the pick-your-size island beats the fixed-size one:
   chap PRO REALISTICS (1v1 to 4v4) 40 / 30, 2.05 sessions vs chap PRO ZONE WARS (1V1 TO 4V4) 28 / 16, 1.65;
   FINEST 1V1-4V4 (PRO) 36 / 25, 2.27 vs FINEST SPEED 2V2 26 / 15, 1.63 and SPEED 3V3 17 / 8, 1.44. All "1v1 to 4v4"
   titles: n = 7, median 38 / 27, 2.27 sessions a day. Velor 1v1-4v4 Realistics: 50 / 36, 5.06 sessions a day at 9.2 min
   per session.
2. **Uneven teams mostly fade (skeptic: not a clean collapse).** "Clutch" 1v2 / 2v3 variants, n = 7, median 16 / 6, 1.30 sessions;
   but the largest one, MARTOZ 1V2 CLUTCH REALISTICS 2V1 DUO (6809-4712-6549), has 42,879 players a day at 20 / 12, 1.30
   sessions, so the effect is "weaker than the leaders", not a wall [api]. FINEST 1V2 CLUTCH
   13 / 5, 2V3 CLUTCH 7 / 3 (no-return band); 3dh 1v2 clutch 16 / 5, 2v3 clutch 14 / 1. Same brands, same maps, the only
   change is an unfair fight by design.
3. **Small servers + friends retain; bigger squads fade.** gx2: SOLO 35 / 21, DUO 35 / 21, TRIO 26 / 14, SQUAD 17 / 8.
   alvivb cup: SOLO 32 / 19, DUO 28 / 16, TRIO 20 / 11. prettyboy TILTED: solo 25 / 12, DUOS 22 / 8, TRIOS 19 / 8. 3dh is
   the exception (5v5 44 / 29) - guess: a 10-player friend group is a fixed clan/stream audience.
4. **Arabic scrims are the strongest block.** n = 36, median 33 / 17, 25 of 36 at D1 >= 30, 0 of 36 at D1 <= 12. Latin
   "scrims" n = 4, 33 / 16. "zone wars" titles n = 49, 25 / 11; "realistic" n = 25, 23 / 10.
5. **Joke identities do not return.** Meme words (Gay, Goth Mommy, Femboy) n = 4, median 8 / 2: Gay Tilted Zone Wars 2
   4 / 1 at 13,320 a day; GOTH MOMMY 6 / 1; FEMBOY 10 / 3; 🌈 GAY TILTED 15 / 3 at 46,931 a day. GOTH MOMMY has more
   systems than the leaders (XP bar, rank badge) [yt:GUt9psABn6k f1-f3]; its only promise is the title and a giant anime
   image over a gothic manor [yt:GUt9psABn6k thumb]. Same finding as the pillars teardown (meme words median 11 / 4).
6. **Place / theme reskins do not return either.** Titles with a place or theme word (Desert, Retrac, WWII, City,
   Christmas) n = 6, median 12 / 3: Desert Zone Wars 9 / 3, PROJECT RETRAC LATEGAME 8 / 1 (7.0 min per session).
7. **Choice walls and Discords do not buy retention.** INFINITE LATE GAME: armory wall of ~40 guns, training bots,
   "TELL US WHAT TO ADD!", playtime quest and XP [yt:TNffKtghbVA thumb, f3] - 41,413 a day, growth x4.8, but 22 / 5 and
   1.30 sessions. A spike (x4.8) with D7 5 is a Discover push, not a home (guess).
8. **Variants under a brand neither help nor hurt.** TILTED original 25 / 12, NAMES OFF 25 / 12, ALL WEAPONS 27 / 13,
   ALL/NAMES OFF 25 / 13. Variant islands harvest the same players; they do not change the curve.
9. **Zero build is not a hook here (weakened by the skeptic).** The author's set (n = 6 "zone wars / endgame" zero-build titles,
   median 25 / 12, 10,459 players a day) is a hand-picked subset. All 15 islands with "zero build" in the title and >= 1,000 a day:
   median 27 / 14, 84,942 players a day, and several retain well (Rapid 2V2V2 Zero Build 43 / 32, Zero Build 2v2-4v4 by H8
   39 / 29) [api, skeptic calc]. Claim narrowed: zero build does not lift the big zone-wars brands (GO GOATED Zero Build 23 / 11
   at 1,922 a day); it is not a proven weakness of the genre.
10. **Ranked / reload words are neutral to positive.** "Infinite / respawn / reload" in the cluster n = 16, 31 / 15 (skeptic
    re-run; the author's "reload n = 13, 32 / 14" could not be reproduced: unverified); rank words n = 5, 33 / 19 (both mostly
    Arabic scrims, so confounded).
11. **What the winners do that the losers do not** (one line each): guns in the quickbar at spawn (Last STORM) or a short,
    fixed pre-round (GO GOATED); a server sized for one friend group (2-8 players) or a team match with a score; 0-2
    custom HUD elements; current-season loot patched in; version counts in the hundreds to thousands; titles that say
    format + size, never a joke.

---

## 12 Blueprint for the skill

### (a) Rules

1. Pick the sub-format by session shape first: scrims (2-10 players, ~1-min rounds), realistics (first-to-N score),
   cup (10 rounds, ~30 players, placement points) or zone wars (16-player teams); write the shape in the pitch.
2. Default team mode: let the player choose 1v1, 2v2, 3v3 or 4v4 (pads in the lobby); "1v1 to 4v4" islands median
   D1 38 / D7 27, 2.27 sessions a day [api].
3. Never ship uneven teams as the main mode (clutch 1v2 / 2v3: median 16 / 6, worst 7 / 3; best case MARTOZ 20 / 12 at 42,879 a day, so "weaker", not "impossible") [api].
4. Size the server to the match: 2v2 = 4 players (Last STORM 2v2, 41 / 26) [web:games.gg]; do not pad a 2v2 into a
   16-player server.
5. Put the full kit and max mats in the quickbar at spawn (999 / 999 / 999 in Last STORM [yt:uzn7Zv-bi_Q thumb]; pickaxe is the equipped item there);
   first shot <= 15 s after spawn (guess target).
6. Round target 60-90 s including the gap for 2v2-5v5 (scrims 64 s in the 5v5 video, 61-164 s in the 2v2 video, calc); 2-3 min only for 16-30-player endgame. Conflict: level-metrics-and-speed.md §3 guesses 3-5 min for zone-wars leaders; this report's frames favour 1-1.5 min for scrims, ~3 min for cup / TILTED (guess).
7. Use 100 rounds per server (native "ROUND x/100") or a match score "first to 8 / 12 / 20, win by 2"; show the score in
   the minimap slot, max 3 rows, <= 5 % H [yt:H2Zx--zlixA f1].
8. Use current-season Battle Royale weapons and patch them in each season; announce rule changes on the loading screen
   [yt:E0t-JqMnWCI f1].
9. Keep knocks (DBNO) on in team modes; it is the BR duo feel [yt:8Oa_BiPRc8g f3].
10. HUD: 0-2 custom elements; the round counter, storm timer, alive and elims are native; never add a custom storm
    line (owner rule [ref:hud-native.md]).
11. Save eliminations and wins per player and show them in the lobby on a world board, not in live play
    [yt:R4WmIhTWVew f2; web:games.gg].
12. Map: one small BR-style POI chunk (20-30 tiles across) with a landmark seen from every spawn (clock tower) for
    scrims; a flat field with 4 coloured bases for 4-team zone wars; storm magenta stays the dominant HUD colour.
13. Title: format word + team size + one short brand word, at most one emoji (🌀); no joke identity, no place name as the
    hook [api].
14. Plan updates as part of the design: leaders show version 48-1,345 [native watermark]; one patch per week with one
    visible item (new loot, a shop, a rule).
15. Lobby meta lives in the world: portals to variants, a limited shop sign, a stat board (TILTED, FINEST, SOLO CUP)
    [yt:pkYbeD72NjA f2; yt:R4WmIhTWVew f2; yt:CKXMH_tNCMM f1].

### (b) NEVER

1. Never pitch "zone wars on a new map" as the idea; the theme is not a hook (theme titles 12 / 3).
2. Never put a meme or identity joke in the title (8 / 2; up to 46,931 players a day and still D7 3).
3. Never make a mode where one side is outnumbered by design.
4. Never add a weapon armory with dozens of guns as the main feature (INFINITE LATE GAME 22 / 5).
5. Never add a rank badge, XP bar and code pill on top of each other to "add depth" (GOTH MOMMY 6 / 1 with three custom
   systems).
6. Never make the player wait for a 16-player lobby to fill for a 2v2.
7. Never hide the native BR HUD in this format (no leader does).
8. Never split players over Trio / Squad variants first; ship Solo and Duo (gx2 / alvivb: trio -9 to -12 D1 points,
   squad -18).

### (c) The "one new word" slots

| keep (non-negotiable) | may change (one at a time) |
|---|---|
| native storm, BR weapons, building / editing, BR movement, knocks in team modes | the arena: one new landmark POI or a vertical / water / night chunk (look only) |
| short rounds (60-90 s scrims, <= 3 min endgame) and a server sized for the match | the round rule that changes every round: a random loadout per round (FINEST "New Loadout +200"), a moving zone pattern, a win-by-2 score |
| 0-2 custom HUD elements | the team-size menu (1v1-4v4 pads) and how friends queue together |
| title = format + size + brand | the meta: saved elims / wins board, weekly season-loot patch, limited lobby shop |
| current-season loot | language-community naming (Arabic works; German has no >= 1,000-player proof [api: `words`]) |

### (d) Pitches

- **Pass:** "2v2 STORM SCRIMS: 4-player servers, full kit and max mats at spawn, 70-second rounds (guess, measured range 61-164 s) on a small clock-tower
  island, first to 12 with win by 2, your elims saved on a lobby board." (shape of Last STORM + realistics score.)
- **Pass:** "1V1 TO 4V4 REALISTICS: step on the 1v1 / 2v2 / 3v3 / 4v4 pad with your friends, a new random BR loadout every
  round for +coins, first to 8, weekly season-loot patch." (shape of PRO REALISTICS 40 / 30 + FINEST's rotating loadout.)
- **Fail:** "GOTH CANDY ZONE WARS: 16 players on a spooky candy island with 40 guns on a wall, a rank badge and a 2v3
  clutch mode." Joke identity (8 / 2), theme as hook (12 / 3), armory (22 / 5), uneven teams (16 / 6), stacked HUD
  systems (GOTH MOMMY 6 / 1).

---

## 13 Fortnite fit

- **Native verbs that carry the loop:** shoot, build, edit, heal, rotate with the storm; knocks and revives in teams;
  Battle Royale weapons [ref:fortnite-fit.md §1].
- **Native systems:** Island Settings (teams, round count up to 100, DBNO on, eliminations), Round Settings, the native
  HUD (storm timer, alive, elims, round counter), spectating, kill feed, Battle Pass XP [all leader frames].
- **Devices on top:** Storm Controller (Advanced) + beacons per phase; Item Granter (kit at spawn, Grant on Timer /
  random cycle for a per-round loadout [ref:hud-native.md §2]); Item Spawners or floor loot (TILTED style); Class
  Designer / Selector for 1v1-4v4 pads; Teleporters lobby -> arena; Player Counter for queue pads ("1/2");
  Barrier spawn cages [ref:fortnite-fit.md §3]; End Game device; Tracker / stat board; Map Controller.
- **Verse only for:** saved elims / wins / coins (persistence), the first-to-N + win-by-2 score panel, the per-player
  random loadout draw (a shared granter cycles one index [ref:hud-native.md §2]).
- **FFS for the plain format: 10 / 10** (C1 3 build + shoot; C2 2 rounds and teams by settings; C3 2 native HUD + <= 2;
  C4 2 released features; C5 1 = 123 islands >= 1,000 a day). This is the calibration anchor in
  [ref:fortnite-fit.md §6.4].
- **FFS for the scrims / realistics blueprint in 12d: 9 / 10** (C2 1: one Verse score + persistence system; everything
  else as above). Lowest criterion: C2 (the score panel and saves are custom).

---

## 14 Gaps

- No stopwatch: join -> first shot, storm phase times, gap between rounds and queue time are inferred from round counters
  and on-screen clocks, not timed. The digit of the TILTED round at 50 % was unreadable.
- Server sizes are known only for the Last STORM 2v2 (4) and GO GOATED (16); not for TILTED, cup, FINEST or PRO.
- Island descriptions came only through search snippets (fortnite.com and fortnite.gg are blocked); GO GOATED's gem
  economy (what gems buy) and the meaning of TILTED's green clock were not established.
- Where the Last STORM's 189 k players a day come from (Discover rows, TikTok, Arabic creators) was not checked; YouTube
  view counts for it are small.
- No gameplay frame of the meme islands Gay Tilted Zone Wars 2 or FEMBOY ZONE WARS (only a loading screen); their
  in-game difference from the originals is unknown.
- Sound and hit feel cannot be judged from frames.

---

## Verification (skeptic, 2026-11-30)

**Checked.**
- [api]: all 23 table islands re-pulled with `island`; every players / min / session / sessions / D1 / D7 / growth number matches
  (growth recomputed as trend / 1.38). Group statistics re-run with the author's `sub.py` plus my own title-regex pass:
  Arabic scrims, latin scrims, realistic, zone-wars word, meme words, clutch, "1v1 to 4v4", team sizes, creator families
  (gx2, alvivb, prettyboy, finest, 3dh, chap), place / theme titles, no-return list.
- Frames opened (all four images each, plus zoomed HUD crops): 8Oa_BiPRc8g, GAyzcEX8jeo, nfTJuxJ7EC8, H2Zx--zlixA,
  v4DXsLub0eY (incl. zoom of thumb), CKXMH_tNCMM, uzn7Zv-bi_Q, TNffKtghbVA, R4WmIhTWVew, zzWNCfT19vA, _vhY0I2DBbU,
  2ndnR0DYfbE (HUD crop), E0t-JqMnWCI, GUt9psABn6k = 14 videos.

**Confirmed.**
- Every [api] row of section 2 (D1 / D7 differ by 1 point in the cluster file only through rounding).
- Round clock readings 18:34:50 / 18:37:53 / 18:40:37 at ROUND 07 / 10 / 11 and storm timers 0:05 / 0:07 / 0:56 [8Oa f1-f3];
  0 custom HUD elements, 999 mats, current-season guns, version 48 [8Oa].
- 5v5 counter 46 / 50 / 54 [GAyz f1-f3]; PRO REALISTICS strip + scores 3-0 / 4-2 / 7-7 [nfTJ]; FINEST score table, first
  to 20 / 12, win by 2, "STARTING 00:03", "New Loadout +200", sky lobby "1/2" and "Elim Rate 80.00%" [H2Zx, R4Wm, E0t]; the
  loading screen text "first to 8 / 12 / 20", "Win by 2" [E0t f1].
- GO GOATED: loadout room, ROUND 01/100, timer 0:41, version 1,345, VICTORY banners, 4 team diamonds, gem + coin counters
  15995 / 461230 [v4DX]; CUP: ROUND 2/10 and 4/10, 30 alive, dice option, YOUR STATS + $407 [CKXMH]; INFINITE LATE GAME:
  ITEM ARMORY, TELL US WHAT TO ADD, Playtime 9/15, 20/60, training bots, matchmaking pad [TNff]; TILTED: ROUND 43/100, 21 elims,
  ROUND 66/100, 23 elims, +544 ELIMINATION XP [zzWN, 2ndn, _vhY]; GOTH MOMMY: code pill, 2/20 MIN XP, UNRANKED / BRONZE I [GUt9].
- Group statistics: arabic 36 (33 / 17, 25 at D1 >= 30, 0 at <= 12), latin scrims 4, realistic 25 (23 / 10), "1v1 to 4v4" 7
  (38 / 27, 2.27), clutch 7 (16 / 6), meme words 4 (8 / 2), rank words 5 (33 / 19), gx2 / alvivb / prettyboy / FINEST family
  numbers, TILTED variants 25 / 12, 25 / 12, 27 / 13.
- platform-data.md agrees on the zone_wars row (59 large islands, 2 in the no-return band, 11.0 % of play time).

**Corrected (what -> what).**
- Last STORM 2v2 "61 s per round" -> 61 s only for rounds 07-10; round 10 -> 11 took 164 s; ROUND 07 -> 11 = 87 s per round; the
  clip is cut, so use "1 to 1.5 min". The 5v5 video (64 s per round, equal video thirds) is the sturdier number. "About 14 rounds
  per session" -> roughly 10-14. Section 0, Q7 point 2, rule 6 and the pitch (70 s marked guess) edited.
- "Full kit in hand / gun in hand at spawn" -> guns sit in the quickbar, the pickaxe is the equipped item [uzn7 thumb]
  (section 0 Q2, section 3, section 8, section 11, rule 5).
- "Team size in the title of 8 of the 9 leaders" -> 7 of 9.
- TILTED green clock "not established" -> native Round Timer per hud-native.md row 6; TILTED custom count = 1.
- Word counts: "zone wars" 47 -> 48, "late game" 5 -> 6 (medians unchanged).
- "Uneven teams collapse" -> weaker, not a wall: MARTOZ 1V2 CLUTCH has 42,879 players a day at 20 / 12 (rule 3 and section 11.2 reworded).
- "Zero build is not a hook, n = 6, 25 / 12, 10,459 a day" -> that was a hand-picked subset; all 15 zero-build islands >= 1,000:
  median 27 / 14, 84,942 a day, several at 33-43 D1. Claim narrowed (section 11.9).
- GO GOATED gem / coin totals in the thumbnail (15,956 / 461,780) -> digits not legible; the readable f1 value is 15995 / 461230.
- "REACH TOP 22 / 10" -> also "REACH TOP 13" seen in CKXMH f2; the mechanism holds.

**Removed or marked unverified.**
- "Reload n = 13, 32 / 14": not reproduced (cluster "infinite / respawn / reload" n = 16 is 31 / 15); marked unverified.
- Version-age claims ("31 nine months ago, 48 five months ago", "1,341 -> 1,345 in about 8 days"): saved meta files contain only
  HTTP 429 errors, no dates; marked unverified.
- Not re-checked (no frame opened): VA19nyyGx5M, XQP1bbpOG90 and JOiiX9MM23M localisation claim ("RUNDE" / Arabic round counter),
  pkYbeD72NjA, YTLPrmOAMk8 "20 seconds" caption, the web-search facts (games.gg 4-player 2v2 server, sportskeeda 4x4 teams,
  3dh warning, redeem codes) and the "no German / Turkish / Spanish / French island >= 1,000 a day" claim. Treat as (unverified).
- Frame-timing claims for PRO REALISTICS (44 s per round) and FINEST (62-186 s) rest on equal-thirds spacing of possibly cut
  videos: keep as (calc, weak).

**Conflicts with references.**
- level-metrics-and-speed.md §3: zone-wars round "3-5 min (guess)", gap <= 15 s (guess). This report: scrims 1-1.5 min, cup / TILTED
  ~3 min; noted at rule 6.
- hud-budget.md counted "RUNDE x/100" as custom for TILTED; hud-native.md row 7 lists it as native, the report follows hud-native
  (consistent); the green clock is hud-native row 6 (native).
- platform-data.md lists SCRIMS 1V1 (1810-4078-2709) at 13,385 players a day; the live island call gives 8,270 (3 days with
  players). Not resolved here; the report keeps the island-call number.
- roblox-method.md P14 (PvP 1-5 versions a week): rule 14 "one patch per week" is inside it.

**Trust: medium.** All numbers and the strongest frame claims check out; the weak points are round timing (cut clips, no
stopwatch), unverified web and age claims, and a few over-strong "collapse / not a hook" generalisations now narrowed.
