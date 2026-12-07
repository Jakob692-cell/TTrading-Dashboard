# Format blueprint: Box PvP / box fights / piece control

> **Read when:** gate 3 for this format - sections 11 (winners vs losers) and 12 (blueprint) first.
>
> Format blueprint of the v3 upgrade (research 2026-11-30, Epic API snapshot 23-29 Nov 2026). It was checked by a second agent (section "Verification" at the end). Re-check numbers you
> build on with `F island` (`F` = `python -I -X utf8 <skill>\scripts\fn_platform.py`). D1 of islands live under 7 days
> is inflated in plain 7-day means; the current script weights by players. Paths starting with `S/` point into the
> research workspace; frames: `references/frames/boxpvp/` (with [[frames/boxpvp/captions|captions]]); island list: [[formats/islands/boxpvp]].

Written 2026-11-30 for the v3 upgrade of `fortnite-map-builder`. Metrics: Epic data API, 7 full days 23-29 Nov 2026
[api]. Videos: 19 opened (16 long, 3 Shorts), 76 images looked at; frames in `S/v3/frames/boxpvp/`, 10 picks with
captions in `references/frames/boxpvp/`. Growth = (players Fri-Sun / Mon-Wed) / 1.38 (platform, holiday weekend).
Frame positions: f1/f2/f3 are at about 25/50/75 % of the video. Sizes are read off 1280x720 frames (+-1 point).
Tags: `[yt:<id> fN]`, `[api]`, `[web:<short>]`, `[ref:<file> <section>]`, `[skill:<file>]`, `[owner:<file>]`, `(calc)`, `(guess)`.
Web keys: **fn.com/pc2v2** = fortnite.com island page of 0148-0322-5437 seen through search snippets only;
**sk/pc2v2**, **sk/boxpvp** = Sportskeeda map guides (search snippets; the pages answer 403); **gg/boxpvp** =
fortnite.gg info page of 2515-6266-7600 (search snippet); **gg/pc1v1** = fortnite.gg info / history of 8298-6891-9930
(snippet); **gg/duxie** = a third-party piece control island (snippet); **gg/meme** = fortnite.gg pages of older MEME
BOX PVP islands (snippets).

---

## 0 Answers to the lead's questions

**MEME BOX PVP (324K/day, D1 16 / D7 6) vs BOX PVP (572K, 30 / 16) vs Piece Control 2v2 (723K, 33 / 19, 2.38 sessions/day): what differs in play and on screen**

| | MEME BOX PVP - BOX FIGHTS (SOLO) | BOX PVP (hive) | Piece Control 2v2 (bullseye) |
|---|---|---|---|
| Server / match size | at least 8 per round ("LEFT 7" in round 2) [yt:kn7Y3wWQ3og f1]; the native player counter in that frame reads 10 and in f3 "LEFT 4" sits beside a native 9 [yt:kn7Y3wWQ3og f1,f3] (skeptic: so 10+, a counter, not a confirmed server size); exact size not found | 16, free for all [web:gg/boxpvp] [web:sk/boxpvp]; "16" alive at round start [yt:yCD_Ja1d2pU f2] | 4 per match: rematch pad counts "00/04" [yt:-jxdRdEJgi4 f1] |
| Arena | yellow floor, brown wood / curtain walls, several arena skins [yt:GeX2my_vFLA f1] [yt:kn7Y3wWQ3og f1,f3] | wooden box with yellow glowing cages, big yellow "BOX" logo on a wall [yt:yCD_Ja1d2pU thumb] [yt:Vc4_JrrU4-I f1] | 4 x 4 grid (both duos confined to it) [web:sk/pc2v2]; grey-white walls, lilac light [yt:-jxdRdEJgi4 f3] |
| Round length | not measured; rounds run to 16+ in one session [yt:69O7q5gu3nM f3] | not measured; storm notice "eye shrinks in 1 min 47 s" with 16 alive [yt:Vc4_JrrU4-I f1] (skeptic: 1:47 is time remaining at that frame, not the phase length); round length (unverified: the old "2-3.5 min" calc is withdrawn, see section 4) | about 17-33 s per round incl. gaps (calc from one raw video: a 10-2 match inside 201 s) [yt:-jxdRdEJgi4 f1,f2,f3]; match = first to 10 round wins ("Team 10/10") |
| Zone | not visible (minimap hidden) [yt:69O7q5gu3nM thumb] | native storm, purple ring in the minimap [yt:yCD_Ja1d2pU f1] | none seen; round ends when one duo is out (guess) |
| Loadout | pump + AR + a meme power item (finisher pistol, signal remote, or a movement / vent power such as "Pepe: super jump boost", "Amogus: vent button" [yt:GeX2my_vFLA f3]) + shield fish [yt:69O7q5gu3nM f1,f3] | same kit for all; round winner gets legendary loot next round [web:gg/boxpvp] [web:sk/boxpvp]; orange weapons seen [yt:yCD_Ja1d2pU f1] | pump + AR + heals; a new LTM loadout every Thursday [web:fn.com/pc2v2], voted on five cards (Reload / Battle Royale / Chapter 4 Loot / OG / Pump AR 200) [yt:fxhjx2tPkrE f2] |
| Between rounds | back to a lobby: pick 1 of 3 meme power cards, "SELECTION ENDS IN 11", shuffle for 100 coins, shop with win dances [yt:GeX2my_vFLA f3] [yt:69O7q5gu3nM f2] (skeptic: the draft is confirmed in round 1 and again in round 8, "SELECTION ENDS IN 3" [yt:69O7q5gu3nM f2], so it does recur) | spectate the rest of the round (eye counter 7-10) [yt:yCD_Ja1d2pU f1] [yt:-8ryLsBQxiE thumb]; next round in the cage with a 3-2-1 count [yt:yCD_Ja1d2pU f2] | inside a match: own barrier cell, "Barrier Drops In 1" [yt:fxhjx2tPkrE thumb]; after a match: rematch pad, "PLAY AGAIN +15", "FIND A NEW LOBBY" [yt:-jxdRdEJgi4 f1] |
| Custom HUD | 6 groups / 8 items + centre popups (phone call 80 % H) [yt:69O7q5gu3nM thumb,f1] | 1 (code pill) [yt:yCD_Ja1d2pU f1] | 3 + transients [yt:-jxdRdEJgi4 f3] |
| Session [api] | 15.9 min x 1.23 a day | 14.6 min x 1.54 | 9.4 min x 2.38 |

Reading (guess, but every part is backed above): the two leaders that retain keep the fight itself untouched and
put the reason to come back around it - a legendary carry and saved stats (hive), a first-to-10 match with a rematch
pad, a level pill and a weekly loadout (bullseye). MEME BOX PVP changes the fight (powers decide it), adds a lobby trip
and a card choice to every round, and puts 8 HUD items and centre popups on screen. It gets the traffic (x1.5 on the
holiday weekend, the strongest growth of the leaders [api]) but one visit per player per day.

**What the owner's OG BOX PVP would need to compete** (his build: [owner:BX_NOTES.md], [owner:SPEC.md])
1. His core is already hive's core (16 FFA, last one standing, storm, legendary winner kit, saved elims / wins, cage
   start). Copies of that core without hive's name sit at D1 19-24 / D7 4-7: ENDLESS BOX PVP 23 / 4, BOX PVP - BOX FIGHTS (BOX) 24 / 7, BOX PVP [OG MOVEMENT] 19 / 6 [api]. Same core + new label is not enough.
2. **A second, team code in the first-to-N shape.** The retaining variants are team / match formats: piece control
   family median 1.88 sessions/day, D1 27 / D7 12; team box variants 1.73, 24.5 / 11.5; plain solo box 1.33,
   19 / 6 (n = 14 / 12 / 16 islands >= 1,000 players/day) [api] (calc). hive's own SQUAD BOX PVP: D1 41 / D7 30 vs
   its solo BOX PVP 30 / 16 [api] (skeptic: a 15.5K-a-day island; see section 11 point 2 for the caveat).
3. **A visible progress number that every match feeds**: bullseye's pill beside health ("5,981 / 6,000",
   "6,149 / 7,500", "9,573 / 10,000"; skeptic: in the 1v1 video the pill reads 9,573 -> 9,627 -> 9,576 over f1, f2, f3, so it can fall and may be a rating, not a monotone level bar) [yt:-jxdRdEJgi4 f1,f3] [yt:Di0S03XiTIQ f1,f2,f3] with "+10 SCORE" per completed game
   and "+15" for a rematch [yt:Di0S03XiTIQ f3] [yt:fxhjx2tPkrE f2]. His HUD shows static OVERALL / THIS GAME counts;
   THIS GAME ELIMS repeats the native elim counter under the minimap (rule 7 in [ref:hud-budget.md (f)]).
4. **A lobby moment between matches**: rematch pad with a count, "play again" bonus, "find a new lobby" (native
   matchmaking "FINDING SERVER / READY UP (HOLD)") [yt:Di0S03XiTIQ f3], posters for his other codes. He has endless
   rounds inside the box and no place for any of this.
5. **Turn his random Ch1 + Ch2 loadout into the weekly hook**: bullseye's "new LTM loadout every Thursday" with an
   "OG" card among five [web:fn.com/pc2v2] [yt:fxhjx2tPkrE f2]. A random draw every round is invisible to a new
   player; "OG loadout week" is a title, a poster and a reason to return.
6. **No "OG" as the hook word**: "og" in titles: 28 islands >= 1,000/day, median D1 15 [ref:platform-data.md 7];
   BOX PVP [OG MOVEMENT] 2,248/day 19 / 6; MOMMY BOX PVP - OG MOVEMENT 1,898/day 6 / 1 [api].
7. **Code pill top centre** (hive and bullseye both: dark pill, creator name yellow, code white, 3 % H)
   [yt:yCD_Ja1d2pU f1] [yt:-jxdRdEJgi4 f3]; his island only shows Fortnite's grey watermark
   (`ShowWithWatermark`) [owner:BX_NOTES.md].
8. **Update rhythm**: hive BOX PVP was at v307 since a 2022 release when the owner looked [owner:SPEC.md] (about 1.2-1.5 versions a week, calc; release month not given); bullseye posts "Loot Pool Update", "Double Pump LTM", "*NEW* Early Game LTM"
   [web:fn.com/pc2v2]; evergreen PvP islands average about 7 updates a month [owner:fortnite-market-research.md].
9. Look: his cardboard box is close to hive's own cardboard lobby and cardboard-box logo [yt:-8ryLsBQxiE f1] - it
   reads as "a hive map" at thumbnail size (guess). The genre signature in clips is glowing yellow cages + wood
   [yt:yCD_Ja1d2pU thumb].

---

## 1 One sentence - what the player does, and the title pattern of the leaders

"Spawn in my cell, build and pump the others in a small box, win the round, run it back." (17 words)

Title pattern: **format word + team size + one emoji, nothing else.** "Piece Control 2v2 🎯", "Piece Control 1v1 🎯",
"BOX PVP", "SQUAD BOX PVP", "DUO BOX PVP", "PANDVIL Box Fights (2v2) 📦", "RAPID BOXFIGHTS 2v2 🎯" [api]. Creator
brand prefix only for known brands (PANDVIL); the emoji is the creator's mark (🎯 = bullseye, 📦 = pandvil). The
no-return family adds a theme word in front and an SEO tail: "MEME BOX PVP - BOX FIGHTS (SOLO)", "TROLL BOX PVP - BOX
FIGHTS (BOX)", "Duo Brainrot Box PvP - Box Fights" [api]. Word check: "piece control" 752 islands, 11 >= 1,000/day,
median D1 28; "box pvp" 6,674 / 27 / 21; "2v2" 27 >= 1,000, D1 28; "squad" 4 >= 1,000, D1 33; "meme" 19 >= 1,000,
D1 10 [api].

---

## 2 Reference islands

| code | title | creator | players/day | min/player/day | min/session | sessions/day | D1 | D7 | growth vs platform |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| 0148-0322-5437 | **Piece Control 2v2 🎯** (study 1) | bullseye | 722,596 | 22.3 | 9.4 | 2.38 | 33 | 19 | x0.9 |
| 2515-6266-7600 | **BOX PVP** (study 2) | hive | 571,693 | 22.5 | 14.6 | 1.54 | 30 | 16 | x1.0 |
| 8298-6891-9930 | Piece Control 1v1 🎯 | bullseye | 368,428 | 17.8 | 7.6 | 2.35 | 32 | 19 | x0.9 |
| 3340-3042-2195 | MEME BOX PVP - BOX FIGHTS (SOLO) | smuti | 324,491 | 19.6 | 15.9 | 1.23 | 16 | 6 | x1.5 |
| 6366-6217-9042 | Piece Control 3v3 🎯 | bullseye | 161,610 | 22.0 | 10.5 | 2.10 | 25 | 13 | x1.0 |
| 6562-8953-6567 | PANDVIL Box Fights (2v2) 📦 | pandvil | 110,989 | 24.2 | 11.1 | 2.18 | 26 | 13 | x0.9 |
| 5322-1175-3688 | DUO BOX PVP - BOX FIGHTS | box-pvp | 71,245 | 20.6 | 13.5 | 1.54 | 24 | 10 | x1.2 |
| 1032-8514-3619 | TROLL BOX PVP - BOX FIGHTS (BOX) | box-pvp-wpgg | 56,438 | 25.5 | 19.7 | 1.30 | 22 | 7 | x0.9 |
| 8532-9413-6963 | MINIGAME BOX PVP 📦 100+ Minigames 👑 | minigame | 50,826 | 29.9 | 23.9 | 1.25 | 20 | 6 | x1.0 |
| 6145-7952-0729 | DUO BOX PVP | hive | 47,242 | 23.5 | 13.5 | 1.75 | 29 | 17 | x1.0 |
| 8879-3031-2747 | **SQUAD BOX PVP** (study 3, best retainer) | hive | 15,512 | 31.3 | 14.7 | 2.14 | 41 | 30 | x1.0 |
| 2733-4577-9175 | 2v2v2 Piece Control Box Fights Arenas | jogo | 11,939 | 33.0 | 16.3 | 2.03 | 42 | 27 | x1.0 |
| 1201-4025-5610 | PUPO 1V1 (AIM & PIECE CONTROL PRACTICE) | smoka | 3,041 | 23.7 | 8.9 | 2.66 | 42 | 24 | x0.9 |
| 6320-1972-9659 | MEME BOXFIGHTS (SOLO) - new, 3 days | ripstu | 19,329 (38,303 on 29 Nov) | 13.1 | 14.6 | 1.17 | 0 | - | new |
| 8634-8718-1637 | Duo Brainrot Box PvP - Box Fights - new, 4 days | brainrots | 9,822 | 20.6 | 17.3 | 1.22 | 13 | - | new |
| 4274-1432-8830 | Brainrot Box Fights - PvP | brainrots | 7,304 | 22.3 | 18.9 | 1.18 | 14 | 3 | x1.0 |
| 7864-3896-1339 | ENDLESS BOX PVP | hmos | 21,068 | 20.5 | 14.5 | 1.40 | 23 | 4 | x0.5 |
| 4408-6461-1687 | BOX PVP [OG MOVEMENT] | 1v1-a-b-c-ffa | 2,248 | 15.0 | 10.9 | 1.37 | 19 | 6 | x0.8 |
| 0468-0680-2912 | 🤪 GOOFY BOXFIGHTS 📦 | ripstu | 1,911 | 19.3 | 15.6 | 1.21 | 11 | 2 | x0.3 |
| 2205-5067-5544 | ULTIMATE POWERS BOX PVP (Short with 21K views) | lazzyt | 29 | 217 | 112 | 1.78 | 18 | 14 | x0.6 |

All rows [api]; creators from `islands.jsonl` [api].

**Study first, in this order:**
1. **Piece Control 2v2** - the biggest box island and the best repeat rate of any build-fight island above 100K a
   day (2.38 sessions/day; only Murder Mystery, 2.81, beats it among PvP islands that size) [api]
   [ref:platform-data.md 3]; shows the match / rematch / weekly-loadout structure that
   produces repeat visits.
2. **BOX PVP (hive)** - the exact format the owner built; proof that a 1-element HUD and a legendary carry hold
   D1 29 / D7 16 at 572K a day [api].
3. **SQUAD BOX PVP (hive)** - same frame as BOX PVP plus squad select; D1 41 / D7 30, 31 min/day [api]: the cleanest
   evidence that the team version of the same game retains far better.
Use MEME BOX PVP only as the counter-example (section 11).

---

## 3 First 60 seconds

Join, queue and the first seconds were not visible in any frame (YouTube storyboards blocked); timings below are
from mid-video frames and are marked.

**BOX PVP (hive)**
- First screen of a round: the player stands inside a glowing yellow 1 x 1 cage, other cages around, wood floor,
  "BOX" logo on a wall [yt:yCD_Ja1d2pU thumb] [yt:b80CSoB6Zck thumb].
- Countdown at top centre ("2", about 6 % H); the player already builds a ramp inside the cage; 16 alive
  [yt:yCD_Ja1d2pU f2]. Seconds to the first real action (building): 0 after the round loads (seen). First shot: when
  the cage opens; countdown length not measured (template: 5 s [skill:boxfight-abilities-performance.md]).
- Native storm notice with 16 alive: "eye of the storm shrinks... 1 min 47 s" [yt:Vc4_JrrU4-I f1] (skeptic: the minimap counter beside it reads 16 and 22 on the third number, more than the 15 kills one round allows, so this is probably not the first seconds of a round, and 1:47 is only the time remaining).
- Squads variant: a cardboard lobby with yellow hexagon squad pads and "SELECT YOUR SQUAD 0:02" [yt:-8ryLsBQxiE f1]
  -> the lobby pick lasts seconds (timer start value not seen).

**Piece Control 2v2 (bullseye)**
- Lobby (seen at 0-0 and after matches): purple wall "PIECE CONTROL 2V2", target-shaped REMATCH pad, "PLAY AGAIN +15",
  "FIND A NEW LOBBY", creator board, loadout vote wall, posters for other bullseye maps [yt:-jxdRdEJgi4 f1,f2]
  [yt:fxhjx2tPkrE f2].
- Round start: own barrier cell (light blue), "Barrier Drops In 1" top centre-left [yt:fxhjx2tPkrE thumb] (skeptic: a creator thumbnail with a pasted controller photo and settings panel, weak evidence; the light-blue cell reading is (guess)).
- Then a 2v2 fight in the 4 x 4 grid [web:sk/pc2v2]. Seconds to first action: (guess) under 5 s after the barrier
  drops; not measured.
- Whether a new player lands in the lobby or straight in a match: not established (guess: lobby; skeptic: the "0/10 - 0/10" in that frame are the Team / Enemy score bars, not vote counts, so this is no evidence either way [yt:fxhjx2tPkrE f2]).

**MEME BOX PVP**
- Lobby on a green checkerboard floor with a "ROUND WINNER" podium, shop stalls ("SHOP", "PREMIUM SHOP", win dances
  at 2,500 / 5,000 coins), a free-XP pickup "+2,081 XP" [yt:69O7q5gu3nM f2].
- Card draft before each round: "SELECTION ENDS IN 11", three power cards, SELECT buttons, shuffle 100 coins
  [yt:GeX2my_vFLA f3]. Then the round in the yellow arena.
- Seconds to first fight: draft (up to 11 s) + transfer + any countdown = (guess) 15-20 s per round, against about
  5 s in the cage formats.

---

## 4 Core loop and rules

| | BOX PVP (hive) | Piece Control 2v2 / 1v1 / 3v3 | MEME / TROLL / Brainrot family |
|---|---|---|---|
| Verbs | build, edit, shoot (pump + AR), heal [yt:Vc4_JrrU4-I f1-f3] | same; piece control = taking build pieces from the opponent in a small grid (genre term) | same + use a power (finisher pistol, signal remote) with a 10-25 s cooldown ("10.7", "19.3", "23.4", "24.8") [yt:kn7Y3wWQ3og thumb,f1] [yt:GeX2my_vFLA f2] [yt:uTa-udsok90 f2] |
| Loop | 16-player last one standing per round; storm closes the round [web:gg/boxpvp] [yt:yCD_Ja1d2pU f1] | round = one team eliminated (guess); match = first to 10 rounds [yt:-jxdRdEJgi4 f1,f3]; third-party piece control map: "first to 10 rounds" [web:gg/duxie]; 2v2v2 variant: first to 7 [yt:gNkuKm5lx-I f1] | last one standing per round [yt:uTa-udsok90 f1 loading screen: "Last Man Standing Wins"]; card draft between rounds |
| Round length | (unverified) the old calc "start to 3 alive within about 200 s" does not hold: f2 reads 16 alive / 0 on the third number, f3 reads 3 alive / 19, and 19 is more than the 13 deaths a 16-player round can have, so f2 and f3 are different rounds [yt:yCD_Ja1d2pU f2,f3]; use the <= 3 min target from [ref:level-metrics-and-speed.md 3] | 17-33 s incl. gaps (calc, rough, assumptions in section 7) | not measured |
| Win condition | last one standing; winner gets legendary loot next round [web:gg/boxpvp] (loot claim from the search snippet only; orange weapons in [yt:yCD_Ja1d2pU f1,f3] fit it) | first team to 10 round wins; "Team 1 Wins!" banner [yt:-jxdRdEJgi4 f1] | last one standing; 500 points unlock an "ultimate ability" (Troll) [yt:uTa-udsok90 f1] |
| Respawn | none in a round; spectate (eye 2-10) [yt:Vc4_JrrU4-I f1] [yt:yCD_Ja1d2pU f1] | none in a round (guess); a round lasts seconds | none; "LEFT n" counter [yt:69O7q5gu3nM thumb] |
| Between rounds | spectate -> new round in the cage | barrier cell with "Barrier Drops In n"; after the match: rematch lobby | lobby + 11 s card draft + shop |
| What keeps weak players in | spectating; same kit for all; dropped loot to pick up after a kill ("SLURPFISH x2" pile) [yt:b80CSoB6Zck f2]; short rounds; saved elims and wins [web:gg/boxpvp] | a teammate; each lost round costs seconds; progress pill and "+10 SCORE" per completed game [yt:Di0S03XiTIQ f3] ("even when losing" is unverified: the frame shows a win); "Rematch Bonus +15" [yt:fxhjx2tPkrE f2] | random powers and finishers (guess: they flatten skill); coins and rank tiers |
| How a new player learns | genre knowledge; title says the rule; native key hints (Build / Change Material / Rotate) [yt:yCD_Ja1d2pU f2] | "150 different courses" in the description [web:fn.com/pc2v2] (practice courses, guess); no tutorial seen | the card text explains each power in one line ("Pistol that activates a ... finisher") [yt:GeX2my_vFLA f3] |

---

## 5 Layout and look

**Arena size.** Piece control: 4 x 4 build tiles = 20.5 m square (calc from [web:sk/pc2v2]), height not found;
compact grey-white room [yt:-jxdRdEJgi4 f3] [yt:Di0S03XiTIQ f1]. 2v2v2 Arenas: compact room, grey-white walls,
dark floor [yt:gNkuKm5lx-I thumb,f3]. hive BOX PVP: size not found; frames show sky and green ground beyond and
below the builds [yt:b80CSoB6Zck f1] [yt:yCD_Ja1d2pU f1] (guess: open-topped arena on grass, not a closed ceiling);
the Map Academy template and the owner use 7 x 7 x 2 tiles for 12-16 players [skill:boxfight-abilities-performance.md]
[owner:BX_NOTES.md]. MEME: several arena skins: yellow floor + brown curtain walls, white / glass room
[yt:kn7Y3wWQ3og f1,f3] [yt:GeX2my_vFLA f1].

**Spawn layout.** hive: rows of 1 x 1 cages, about one tile apart, a dozen in view [yt:yCD_Ja1d2pU thumb]
[yt:b80CSoB6Zck thumb] (grid size: guess 4 x 4 for 16). Piece control: one barrier cell per player [yt:fxhjx2tPkrE thumb].

**Cover and prop density.** Zero props in every arena seen: player builds are the only cover [all fight frames].
Lobbies carry the props: boards, pads, posters, stalls [yt:-jxdRdEJgi4 f1] [yt:69O7q5gu3nM f2].

**Palette (approximate, sampled from frames).**
- hive BOX PVP: cage yellow #F5CD1B, wood #AE7D3C / #8B664E, dark wood #625141, white build glare #D6D7D5; storm purple
  in the minimap; lobby cardboard #956E3D / #A48454 with yellow pads #D9D246 [yt:yCD_Ja1d2pU thumb,f1] [yt:-8ryLsBQxiE f1].
- Piece control: lobby purple #8A1FBA + slate #5D5D82, fight light lilac #9192B7, walls grey #B0ACAF; team blue vs
  enemy red bars [yt:-jxdRdEJgi4 f1,f3] [yt:Di0S03XiTIQ f1].
- MEME: floor yellow #D9B440 / #DBC64B, walls brown #6C502B, lobby green checkerboard [yt:GeX2my_vFLA f1] [yt:kn7Y3wWQ3og f1].
- 2v2v2: grey-white #9CA6A1 / #CFD0D2, floor #4C413E [yt:gNkuKm5lx-I f3]. Brainrot: light-blue walls #6AADBC, plank
  floor #CB9D81 [yt:m_F_AIQ1hv0 f1].

**Materials, sky, light.** Default Fortnite build pieces (wood, brick, metal seen) [yt:Vc4_JrrU4-I f3]
[yt:b80CSoB6Zck f3]; the arena itself in plain wood or grey; bright flat daylight, no fog; bullseye lobby under a
purple sky, a Halloween orange sky with bats in late October / November [yt:p5bZPG-il3w f1] [yt:fxhjx2tPkrE f1].

**What makes it recognisable at 160 px.** hive: glowing yellow cage boxes in rows on a wood floor + a yellow "BOX PVP" logo on a cage wall [yt:yCD_Ja1d2pU thumb] (skeptic: the logo is about 20 % of the frame width and half hidden; the huge text in that thumbnail is a "#1 VICTORY ROYALE" overlay next to a pasted controller photo). bullseye: the red / white / blue target-and-dart logo, purple + white block letters
[yt:-jxdRdEJgi4 thumb]. Meme family: a grid of meme stickers (doge, trollface, John Pork, "67", Italian brainrot) on
a wood-box background with "MEME / TROLL BOXFIGHTS" in yellow and white [yt:dXTZ8lnS_10 thumb] [yt:uTa-udsok90 thumb].

---

## 6 HUD

Elements seen in live play (positions on a 3 x 3 grid: TL TC TR / ML C MR / BL BC BR). Size = % of screen height.

| island | element | grid | size (% H) | native / custom | text |
|---|---|---|---:|---|---|
| BOX PVP | code pill | TC | 3 (15 % W) | custom | "HIVE 2515-6266-7600" (name yellow, code white, dark pill) [yt:yCD_Ja1d2pU f1] |
| BOX PVP | round-start count | TC (y 14-20 %) | 6 | native countdown (guess) | "2" [yt:yCD_Ja1d2pU f2] |
| BOX PVP | minimap with storm + storm timer / alive / third counter | TR | 20 + 2 | native | "0:39 · 2 · 4" [yt:yCD_Ja1d2pU f1] (skeptic: the third number reads 0 / 4 / 19 in yCD f2 / f1 / f3 and 22 / 36 in Vc4 f1 / f3, more than a 16-player round allows, so it is not per-round elims; what it counts is not established) |
| BOX PVP | storm phase notice | TC | 5 | native | "L'œil de la tempête rétrécit... 1 min 47 s" [yt:Vc4_JrrU4-I f1] |
| BOX PVP | spectator count, health / shield, quickbar, materials, build bar, key hints | BL / BR / ML | native sizes | native | "eye 10", "100 / 100" [yt:yCD_Ja1d2pU f1] |
| SQUAD BOX PVP | code pill | TC | 4 (20 % W) | custom | "HIVE 8879-3031-2747" [yt:-8ryLsBQxiE f1] |
| SQUAD BOX PVP | squad select timer (lobby, transient) | TC | 9 (26 % W) | custom | "SELECT YOUR SQUAD 0:02" [yt:-8ryLsBQxiE f1] |
| SQUAD BOX PVP | team list, minimap with storm | TL, TR | native | native | [yt:-8ryLsBQxiE f2] |
| Piece Control 2v2 | code pill | TC | 3 (21 % W) | custom | "Bullseye 0148-0322-5437" + target icon [yt:-jxdRdEJgi4 f3] |
| Piece Control 2v2 | team score bars (minimap hidden, slot reused) | TR | 6 (2 rows, 10 % W) | custom | "Team 5/10", "Enemy 1/10", blue / red [yt:-jxdRdEJgi4 f3] |
| Piece Control 2v2 | level / progress pill | BL, right of health | 3.9 (9 % W) | custom | "6,149 / 7,500" gem icon [yt:-jxdRdEJgi4 f3] |
| Piece Control 2v2 | round-start line (transient) | TC-left | 2.5 | custom | "Barrier Drops In 1" [yt:fxhjx2tPkrE thumb] |
| Piece Control 2v2 | match result (transient) | BC | 2.5 | custom | "Team 1 Wins!" [yt:-jxdRdEJgi4 f1] |
| Piece Control 1v1 | score toasts (transient) | BC | 2-3 | custom | "Completed Game +10 SCORE" [yt:Di0S03XiTIQ f3] |
| Piece Control 1v1 | XP toast + level bar (transient) | TL | 4-5 | native accolade (guess) | "Win A Match +7,758 XP" under an orange "VICTORY" tag; "LVL 184 · 34,881 XP to LVL 185" [yt:Di0S03XiTIQ f2,f3] (the "+4,912 XP" and "+327" popups in hive frames are very likely the same native XP toast, (guess)) |
| Piece Control 1v1 | matchmaking panel (after "find a new lobby") | TC | 12 | native | "PIECE CONTROL 1V1 · FINDING SERVER · READY UP (HOLD)" [yt:Di0S03XiTIQ f3] (panel measured about 19 % H, not 12) |
| 2v2v2 Arenas | code text | TC | 3 (15 % W) | custom | cyan magnifier + "2733-4577-9175" [yt:gNkuKm5lx-I f3] |
| 2v2v2 Arenas | round label + 3 team scores | TR (minimap slot) | 3 + 3 x 3.5 | custom | "Round 5", red 1/7, blue 1/7, green 2/7 [yt:gNkuKm5lx-I f3] |
| 2v2v2 Arenas | rank badge | BL beside health | 6 | custom | tier icon [yt:gNkuKm5lx-I thumb] |
| MEME BOX PVP | code pill | TC | 4 (14 % W) | custom | "3340-3042-2195" (no name) [yt:69O7q5gu3nM thumb] |
| MEME BOX PVP | round pill | TC-left (y 14-23 %) | 9 (23 % W) | custom | "ROUND 6" [yt:69O7q5gu3nM thumb] |
| MEME BOX PVP | players-left pill | TC-right | 9 (12 % W) | custom | "LEFT 2" |
| MEME BOX PVP | rank bar (minimap hidden) | TR | 6 (22 % W) | custom | "DIAMOND 1580/3000" |
| MEME BOX PVP | coins + elims + wins | TL | 6 + 5 | custom | "2820", "46", "22" |
| MEME BOX PVP | power card with cooldown | BL above health | 17 (22 % W) | custom | "Tung Sahur - Pistol that activates a Tung Sahur finisher" [yt:69O7q5gu3nM thumb] |
| MEME BOX PVP | phone-call popup (transient, during fights) | C | 80 (22 % W) | custom | "John Pork is calling.." [yt:69O7q5gu3nM f1] [yt:kn7Y3wWQ3og thumb] |
| MEME BOX PVP | card draft (lobby) | C | about 45 (63 % W) | custom | "SELECTION ENDS IN 11", 3 cards, "SHUFFLE POWERS 100" [yt:GeX2my_vFLA f3] |
| Brainrot Box Fights | title + code pill | TC | 3.5 | custom | "BRAINROT BOXFIGHTS 4274-1432-8830" [yt:m_F_AIQ1hv0 f1] |
| Brainrot Box Fights | rank panel + players + wins + cash | TR | 7 + 3 x 4 | custom | "SILVER 200 / 250", "3", "0", "18" [yt:m_F_AIQ1hv0 f1] |
| Brainrot Box Fights | power card, cooldown line | BL, BC | 12, 3 | custom | "LOW TAPER FADE ...", "AVAILABLE IN 3.2", "POWER READY · USES LEFT: 2" [yt:m_F_AIQ1hv0 f1,f3] |
| TROLL BOX PVP | power card, cooldown, stats stack | BL, BC, MR | 12, 4, 3 x 3.5 | custom | "CHICKEN JOCKEY ...", "Cooldown: 23.4", "Players: 10 · Wins: 1 · 70" [yt:uTa-udsok90 f2] |

**Custom count (persistent in live play):** BOX PVP 1; SQUAD BOX PVP 1; Piece Control 2v2 3 (+ 2 transients);
2v2v2 Arenas 3; TROLL 3-4 groups; Brainrot Box Fights 5-6 groups; MEME BOX PVP 6 groups / 8 items + a centre popup.

**Native parts hidden:** hive keeps all of them (minimap carries the storm). Piece control and 2v2v2 hide only the
minimap and put the team score in its slot. MEME and Brainrot hide the minimap and put a rank bar there - in a
storm format, so the player loses the storm map (MEME frames show no storm ring anywhere, only the native counters "2 · 4" [yt:69O7q5gu3nM thumb,f3]; TROLL keeps a storm-coloured minimap in its frame [yt:uTa-udsok90 f2], so "the meme family hides the minimap" holds for MEME and Brainrot only;
Brainrot keeps the native storm notice text [yt:m_F_AIQ1hv0 f2,f3]).

**Budget check against [ref:hud-budget.md (b), (f) rule 1].** Leaders stay inside it: BOX PVP 1 (budget box <= 2),
Piece Control 3 (budget <= 3), 2v2v2 3. The meme family breaks it 2-4x and sits at D7 3-7 [api].
**Corrections to the budget:**
1. Piece Control 1v1 does show the name + code pill top centre in its lobby [yt:Di0S03XiTIQ f3] (the budget file
   says "no pill visible").
2. The third piece-control element is a progress pill (level x / y), not a currency - it belongs to library type 4
   (rank / level badge), placed beside health at <= 4 % H.
3. Add a lobby rule: transients in the between-match lobby (score toasts "+10 / +15", "Team n Wins!", squad timer)
   do not count against the budget, but a full-screen draft or shop between **every round** does (MEME).
4. MEME's code pill measured 4 % H / 14 % W in a 720p capture (budget table: 2.5 % / 10 % from another capture) -
   same element, capture difference.

---

## 7 Speed

| Measure | BOX PVP | Piece Control 2v2 | MEME BOX PVP |
|---|---|---|---|
| Join -> first action | not measured | not measured | not measured |
| Round start -> first action | 0 s: building inside the cage during the count [yt:yCD_Ja1d2pU f2] | barrier cell, "Barrier Drops In 1" [yt:fxhjx2tPkrE thumb]; not measured | not measured |
| Round length | (unverified; use the <= 3 min target); storm notice 1:47 remaining with 16 alive [yt:Vc4_JrrU4-I f1] | 17-33 s incl. gaps (calc, rough: f2 shows a finished 10-2 match and f1 a finished 10-0 match [yt:-jxdRdEJgi4 f1,f2]; 201 s apart only if the video is 13:24 long, which could not be re-checked because the saved meta files hold HTTP 429 errors, and it assumes exactly one match between f1 and f2; 5-1 after 6 rounds at f3) | not measured; 16+ rounds per session [yt:69O7q5gu3nM f3] |
| Between rounds | spectate rest of round + count; not measured | barrier cell + count; between matches a rematch lobby | lobby + card draft up to 11 s [yt:GeX2my_vFLA f3] + transfer (guess 15-20 s total) |
| Respawn | none in a round | none in a round (guess) | none in a round |
| Reward / item cadence | legendary kit once per round won [web:gg/boxpvp]; XP "+4,912" in the squad lobby [yt:-8ryLsBQxiE f1] | "+10 SCORE" per completed game, "+15" per rematch, "+7,758 XP" per match win [yt:Di0S03XiTIQ f2,f3] [yt:fxhjx2tPkrE f2] | power cooldown 10-25 s (seen 10.7-24.8 s); coin totals of 75-3,050 seen across sessions, earn rate not measured [yt:kn7Y3wWQ3og f1] [yt:69O7q5gu3nM f3] |
| Events per minute | about 0.3 eliminations per player per minute ((guess)-grade calc: 0.94 per round [ref:level-metrics-and-speed.md 3] over an assumed 3 min round) | 2-3 round results per minute (calc) | not measured |
| Minutes per session x sessions/day [api] | 14.6 x 1.54 | 9.4 x 2.38 | 15.9 x 1.23 |

**Stopwatch later** (in the client, 5 samples each): join -> control; round start count length (hive, bullseye);
cage / barrier open -> first damage; full round length (hive x5, piece control x10); round end -> next control;
match length (first to 10); rematch lobby dwell time; MEME draft + transfer time; time spent spectating per round.

---

## 8 Feedback and feel

- **Hits:** native damage numbers kept everywhere ("38", "93", "147") [yt:yCD_Ja1d2pU f1] [yt:fxhjx2tPkrE f3]
  [yt:b80CSoB6Zck f1]; a purple "+327" floats mid-screen at a round start (meaning not established)
  [yt:yCD_Ja1d2pU f2]; native edit prompts. Nothing custom on hits.
- **Eliminations:** native kill feed lines bottom-left [yt:yCD_Ja1d2pU f3] [yt:m_F_AIQ1hv0 f3]; hive drops the loser's
  loot as a pickup pile [yt:b80CSoB6Zck f2]; siphon refill (100 / 100 seen right after fights) [yt:yCD_Ja1d2pU f1];
  meme family: a comic "finisher" (giant smiley ball, dance emote, John Pork phone call) [yt:GeX2my_vFLA f2]
  [yt:69O7q5gu3nM f1].
- **Round / match reward:** Fortnite's "#1 VICTORY ROYALE" banner appears in the hive clip thumbnails
  [yt:yCD_Ja1d2pU thumb] (whether the island shows it: not established); bullseye "Team n Wins!" + "Completed Game
  +10 SCORE" + XP toast [yt:Di0S03XiTIQ f2,f3].
- **Sound:** not observable. Creators title their raw videos "ASMR" with keyboard / controller (TundraFn, Ragequit,
  SarfØx) - build / edit clicks are the sound of the genre (from titles only).
- **Camera / movement:** native third person, default movement in every frame; movement settings (sprint, slide,
  mantle on or off) cannot be told from stills.
- **Why it feels fast:** no walking - the enemy is one or two tiles away from the first second; piece control rounds
  last seconds; the cage lets players act during the count. MEME feels slower per round (lobby trip + draft)
  (guess from the structure in section 3).

---

## 9 Meta and come-back

| | Saves / rank | Quests / shops | Events / schedule | Update rhythm | Monetization seen | Where it lives |
|---|---|---|---|---|---|---|
| BOX PVP (hive) | elims and wins saved [web:gg/boxpvp]; XP awarded (+4,912) [yt:-8ryLsBQxiE f1] | none seen | none seen | v307 since a 2022 release [owner:SPEC.md] | none seen | HUD: code pill only; lobby (squads): "FOLLOW CREATOR" world sign [yt:-8ryLsBQxiE f1] |
| Piece Control (bullseye) | level pill (thresholds 6,000 -> 7,500 -> 10,000), score +10 / +15, season and lifetime leaderboards [web:fn.com/pc2v2] [yt:-jxdRdEJgi4 f1,f3] | 150 courses (practice) [web:fn.com/pc2v2] | "New LTM loadout every Thursday" [web:fn.com/pc2v2]; "Updates On Thursdays!" sign [yt:fxhjx2tPkrE f2] | posts "Loot Pool Update", "Double Pump LTM", "*NEW* Early Game LTM" within weeks [web:fn.com/pc2v2]; XP status "Awarding" [web:gg/pc1v1] | none seen | progress pill beside health; vote wall, rematch pad, creator board with 5 socials, posters for own maps - all in the lobby world |
| MEME BOX PVP | rank tiers Bronze 70/100 -> Gold 280/500 -> Platinum 520/1000 -> Diamond 1580/3000 [yt:kn7Y3wWQ3og f1,f3] [yt:69O7q5gu3nM thumb] | coins; shop: win dances 2,500 / 5,000 coins; "PREMIUM SHOP" stall; card shuffle 100 coins [yt:69O7q5gu3nM f2] [yt:GeX2my_vFLA f3] | none seen | not found | "PREMIUM SHOP" stall (contents not seen) | HUD (coins, rank, round, left) + lobby stalls |
| TROLL BOX PVP | Bronze I 27/100, wins, points; "500 points unlock an ultimate" [yt:uTa-udsok90 f1,f3] | card select, "-500 MYTHIC", "-100 SHUFFLE", "PLAYTIME REWARDS" gift [yt:uTa-udsok90 f3] | none seen | not found | not seen | lobby wall of 30+ meme cards (an index) [yt:uTa-udsok90 f3] |

Portfolio as meta: both leading creators run families of codes, one per team size (bullseye: Piece Control 1v1 /
2v2 / 3v3, RAPID BOXFIGHTS 1v1 / 2v2 / 3v3, PIECE PVP; hive: BOX PVP, DUO BOX PVP, SQUAD BOX PVP) [api], and
bullseye advertises the others in its lobby [yt:-jxdRdEJgi4 f1]. Evergreen PvP islands average about 7 updates a
month and 12-player servers [owner:fortnite-market-research.md].

---

## 10 How it gets clipped

| Format | Examples (views) | Thumbnail / title pattern | Code visible? |
|---|---|---|---|
| Raw "ASMR" handcam sessions, 10-24 min | Ragequit "Fortnite BOX PVP📦Controller🎮GamePlay😴" 7K-88K (88K 4 mo, 40K 2 wk); TundraFn "Fortnite 2v2 Piece Control😍 AULA F75 ASMR💤" 0.6-1.8K; Quxn "PS5 Controller 🤯 Fortnite Piece Control 2v2 🎯" 5.5K / 56K | the map's own look + a controller / keyboard picture + "240hz" [yt:-jxdRdEJgi4 thumb] [yt:yCD_Ja1d2pU thumb] | yes - the island's code pill is in every frame [yt:yCD_Ja1d2pU f1] [yt:-jxdRdEJgi4 f3] |
| Story / reaction long-form with voice chat | TRAbsurd "I Tried To Pull A Mom😍 - Fortnite 2v2 Piece Control" 17.9K; "The Toughest Kid Of All Time" 49.7K; Jayverk "DESTROYING FORTNITE KIDS AS PEELY IN 1V1 PIECE CONTROL" 4.2K | real-person photo + a quote ("BOY YOU CANNOT HANDLE ME") + the target logo [yt:p5bZPG-il3w thumb]; creator face + quote [yt:Di0S03XiTIQ thumb] | yes in gameplay segments |
| YouTuber tournaments in the meme / minigame variants | DaveNite "The FORTNITE MEME BOXFIGHT Tournament" 97K / 40K, "5 YOUTUBERS = MEME BOX FIGHT" 64K; Loserfruit "MINIGAME Box Fight Tournament" 56.5K; Techy "FORTNITE BRAINROT BOXFIGHTS" 1.23M, 896K (7-11 months ago) | cartoon / AI-styled creator portraits with guns, meme characters [yt:O_jRNGPZysE thumb] [yt:m_F_AIQ1hv0 thumb] | partly (code pill visible in Techy's frames [yt:m_F_AIQ1hv0 f1]); several used private codes (DaveNite's map 1146-7216-6816 has 1,510 players/day, D1 14 / D7 3 [api]) |
| Shorts | "Heroes Box PvP in Fortnite!" 23K: face cam top, gameplay bottom, island thumbnails cut in, one big word per beat [yt:qps7nLefMHM f1-f3]; "map: Ultimate Powers box pvp code: 2205 5067 5544" 21K but Battle Royale footage [yt:jSPwRK6jvkA f1] - the island has 29 players/day [api]; tips Short "Use THESE Fortnite Boxfighting Tips" 198K, HUD hidden, no island [yt:DLFvp1PVy9w f1]; piece-control drills Shorts 0.4-3K | caption words, pointing hand overlay | code in the title only |

Reading: the format's clip economy is skill and voice-chat drama; the clips that carry the code in the HUD are
long raw sessions. Viral meme / brainrot videos (up to 1.2M views) sit next to islands with D7 3 [api]: clips
bring visitors, not regulars (same as [ref:platform-data.md 7]).

---

## 11 Winners vs losers inside the cluster

Variant medians over the islands with >= 1,000 players a day whose title names the format [api] (calc):

| group | n | players/day (sum) | min/session | sessions/day | D1 | D7 |
|---|---:|---:|---:|---:|---:|---:|
| piece control / practice | 14 | 1,332,084 | 12.9 | 1.88 | 27 | 12 |
| plain box, teams (duo / trio / squad / 2v2-4v4) | 12 | 362,596 | 13.5 | 1.73 | 24.5 | 11.5 |
| plain box, solo / FFA | 16 | 683,744 | 15.6 | 1.33 | 19 | 6 |
| novelty (meme / troll / brainrot / minigame / football / sprite) | 15 | 529,578 | 17.4 | 1.25 | 15 | 5 |

What the retaining islands do that the no-return and fading ones do not:
1. **Matches, not just rounds.** Piece control plays first to 10 (2v2v2: first to 7) with rounds of seconds and a
   rematch pad after the match [yt:-jxdRdEJgi4 f1] [yt:gNkuKm5lx-I f1]. The format group with matches has 1.88
   sessions/day vs 1.33 for solo last-one-standing (skeptic: minutes per player per day are equal, 22.3 vs 22.5, so more sessions mostly means shorter sessions, 9.4 vs 14.6 min; D1 / D7 is the stronger signal). Exception that proves the frame matters: hive's solo BOX PVP
   holds 1.54 and 30 / 16 with brand and carry - its no-name copies (ENDLESS BOX PVP 23 / 4, x0.5; BOX PVP - BOX FIGHTS (BOX) 24 / 7; BOX PVP [OG MOVEMENT] 19 / 6) do not [api].
2. **Teams of friends.** Same creator, same frame: hive SQUAD BOX PVP 41 / 30, DUO BOX PVP 29 / 17, BOX PVP 30 / 16   [api]. 2v2v2 Arenas 42 / 27 [api]. Caveat (skeptic): SQUAD BOX PVP has only 15.5K players a day and is reached from hive's own lobby, a self-selected audience; its copy SQUAD BOX PVP - BOX FIGHTS (9222-5093-4490, 15,953/day) sits at D1 35 / D7 9 [api]. Teams alone are not enough (PANDVIL 4v4 19 / 10, RAPID BOXFIGHTS 3v3 15 / 6 [api]).
3. **The fight stays pure.** All retainers seen: same kit for everyone, no powers, native HUD around 1-3 elements
   [yt:yCD_Ja1d2pU f1] [yt:-jxdRdEJgi4 f3] [yt:gNkuKm5lx-I f3]. The failed variants added powers and finishers on a
   10-25 s cooldown, a card draft and a shop between rounds, coins, rank tiers and 5-8 HUD groups
   [yt:69O7q5gu3nM thumb] [yt:m_F_AIQ1hv0 f1] [yt:uTa-udsok90 f2,f3] - and land at 1.17-1.33 sessions/day, D7 2-7
   [api]. Longer sessions (17.4 min median) do not make up for it: one visit, then gone.
4. **Progress that every match feeds, shown as one number.** Piece control: level pill + "+10 / +15 score" +
   season / lifetime leaderboards [yt:Di0S03XiTIQ f3] [web:fn.com/pc2v2]. The meme family has more progress systems
   (coins, rank tiers, shop) but no single "almost there" number; quantity of meta does not help (guess from the
   numbers above).
5. **Weekly reason to return.** Bullseye: new LTM loadout every Thursday, vote wall, update posts
   [web:fn.com/pc2v2] [yt:fxhjx2tPkrE f2]. MINIGAME BOX PVP's "100+ minigames" (23.9 min/session, 1.25 sessions/day,
   20 / 6) shows that variety inside one session is not the same thing [api].
6. **Copies of a no-return island inherit no-return.** ripstu's MEME BOXFIGHTS (SOLO) copies the leader's title:
   38,303 players on 29 Nov, D1 0 after 3 days [api] (treat the 0 with care, few days); the same creator's GOOFY
   BOXFIGHTS fades (x0.3, 11 / 2); Duo Brainrot Box PvP 13; Brainrot Box Fights 14 / 3; BRAINROT BOXFIGHTS MEME BOX
   PVP 13 / 3; DaveNite's tournament map MEME BOXFIGHTS 14 / 3 [api].
7. **Clips do not create regulars.** Ultimate Powers box pvp: 21K-view Short with the code, 29 players/day [api]
   [yt:jSPwRK6jvkA]; brainrot boxfights: 1.2M-view videos, today 7K a day at D7 3 [api].
8. **A storm map stays visible in storm formats.** hive keeps the native minimap with the storm [yt:yCD_Ja1d2pU f1];
   MEME replaces it with a rank bar [yt:69O7q5gu3nM thumb]. Piece control may hide it because there is no storm.

What the failed variants removed: the minimap (meme family), the single code-with-name pill (MEME shows a bare code),
the short gap between rounds (lobby trip), and the equal start (powers drawn by rarity: "LEGENDARY" vs "RARE" cards
[yt:GeX2my_vFLA f3]).

---

## 12 Blueprint for the skill

**(a) Rules**
1. Pick the session shape first: a team match (2v2 / 3v3 / 2v2v2) to 7-10 round wins, rounds of 20-40 s; or a
   12-16 FFA last one standing with a storm round <= 3 min. Ship the team version as its own code - team / match
   variants retain at 1.73-1.88 sessions/day vs 1.33 for solo FFA [api] (sessions/day partly reflects shorter sessions at equal minutes per day; D1 / D7 27 / 12 and 24.5 / 11.5 vs 19 / 6 is the cleaner evidence; the skeptic's re-derivation of the piece control group gives 1.88 sessions, D1 28, D7 13, within one point; exact membership not reproducible).
2. Arena: 4 x 4 tiles for 2v2 piece control [web:sk/pc2v2]; 7 x 7 x 2 tiles for 12-16 FFA
   [skill:boxfight-abilities-performance.md]; zero props on the floor - builds are the cover.
3. Start every round in an own 1 x 1 barrier cell with a 3-5 s count; allow building inside it (hive: ramp at "2"
   [yt:yCD_Ja1d2pU f2]; bullseye "Barrier Drops In n" [yt:fxhjx2tPkrE thumb]).
4. Same kit for everyone: pump + AR + 1-2 heals; full refill on elimination; one carried reward for the winner
   (legendary loot next round [web:gg/boxpvp]).
5. HUD: one code pill (creator name + code, dark, <= 3 % H, <= 21 % W) + at most 2 more: team score in the minimap
   slot (only without storm) and one progress pill beside health (<= 4 % H). Native everything else.
6. Show one progress number every match feeds (level x / y with rising thresholds, seen 250, 750, 6,000, 7,500, 10,000 [yt:fxhjx2tPkrE f2,thumb] [yt:-jxdRdEJgi4 f1,f2]), +10 for a completed game, +15 for a rematch [yt:Di0S03XiTIQ f3] [yt:fxhjx2tPkrE f2]. (guess that the pill lifts D1 / D7: no comparable island without it was checked; the 1v1 pill went 9,573 -> 9,627 -> 9,576, so it may be a rating that can fall.)
7. After a match: a rematch pad with a live count ("00/04"), "play again" bonus, a "find a new lobby" pad (native
   matchmaking), creator board, posters for your other codes - all as world objects [yt:-jxdRdEJgi4 f1].
8. One weekly content beat on a fixed day: a loadout LTM chosen on a vote wall of about 5 cards (bullseye: every
   Thursday) [web:fn.com/pc2v2].
9. Keep the native storm and minimap in storm formats; storm: 1:47 remaining was seen at one frame with 16 alive [yt:Vc4_JrrU4-I f1] (guess that this is phase 1; the owner's 116 s storm and 3 min limit from [ref:level-metrics-and-speed.md 3] stay the rule).
10. Title: format word + team size + one emoji ("Piece Control 2v2 🎯", "SQUAD BOX PVP"); one code per team size.
11. Update at least weekly; post the update as a named LTM ("Double Pump LTM", "Early Game LTM") [web:fn.com/pc2v2].
12. Spectators must see the fight: keep the spectate cam and the kill feed native; nameplates off
    [skill:boxfight-abilities-performance.md].
13. Thumbnail: the arena with its start cells in one strong colour (hive: glowing yellow #F5CD1B on wood) [yt:yCD_Ja1d2pU thumb]; "format word in huge letters" is (guess): the hive thumbnail itself shows only a mid-sized logo.

**(b) NEVER**
1. Never put powers, finishers or ability cooldowns into the core box fight (meme / troll / brainrot family:
   D7 2-7, 1.17-1.33 sessions/day [api]).
2. Never send players to a lobby, card draft or shop between every round (MEME: up to 11 s draft + transfer
   [yt:GeX2my_vFLA f3]).
3. Never show a centre popup during a fight (MEME phone call, 80 % H [yt:69O7q5gu3nM f1]; round 4 with 2 left, so in-round; whether it is the player's own power or an enemy finisher is not established, (guess) a finisher effect).
4. Never hide the minimap in a storm format to show a rank bar (MEME and Brainrot do and retain badly, but that is confounded with their powers: no clean test, so (guess)).
5. Never clone a leader's title or add the SEO tail "- BOX FIGHTS (SOLO)" (copies at D1 0-14 [api]).
6. Never use "OG" as the hook word in a box title (BOX PVP [OG MOVEMENT] 2,248/day, 19 / 6; "og" median D1 15 [api]).
7. Never show a native fact again in custom UI (elims this game, players alive) [ref:hud-budget.md (f) 7].
8. Never let an FFA round run past 3 min without the storm forcing the end (the average loser watches half of it
   [ref:level-metrics-and-speed.md 3]).

**(c) "One new word" slots**
- Can change: team bracket (2v2v2, 1v2 clutch), the weekly loadout theme (OG, Reload, Chapter 4, pump only), the
  winner's carry, first-to-N, the arena skin (one colour + one material), the lobby (vote wall, rematch pad).
- Must keep: native build + edit + shoot, own-cell start, same kit for everyone, short rounds, siphon refill,
  native storm / minimap / kill feed, <= 3 custom HUD elements, a saved progress number.

**(d) Pitches**
- Pass: "It's piece control 2v2, but every Thursday the lobby votes which chapter's loadout everyone uses." (format
  + one visible rule; the fight is unchanged; matches the bullseye retainer pattern.)
- Pass: "It's squad box PvP, but the winning squad carries legendary loot into the next round." (hive's carry on the
  best-retained team frame, D7 31 [api].)
- Fail: "It's box fights, but every round you draft a meme superpower and buy win dances with your coins." (that is
  MEME BOX PVP: biggest traffic, D1 16 / D7 6, 1.23 sessions/day [api]; powers change the fight, the draft and shop
  add a lobby trip to every round.)

---

## 13 Fortnite fit

- **Native verbs and systems that carry the loop:** build, edit, shoot, heal; Island Settings (teams, health 100 /
  100, siphon, building, materials, no respawn in a round); round settings (rounds, keep builds off, join in
  progress -> next round); storm; spectating; kill feed; damage numbers; native matchmaking (READY UP panel)
  [yt:Di0S03XiTIQ f3]; accolade XP toasts (guess, native).
- **Devices on top:** Barrier per spawn (hollow box 1 x 1 x 3) [skill:boxfight-abilities-performance.md]; storm
  controller; item granters for the kit and the legendary carry; Map Controller; (guess) a matchmaking portal for
  "find a new lobby", a trigger zone with player count for the rematch pad, switches / buttons for the vote wall,
  leaderboards for season / lifetime.
- **Verse on top:** saved progress (level x / y, score, elims / wins), legendary carry across EndRound (persistable,
  [owner:og-box-pvp-build.md]), small HUD (code pill, score bars, progress pill), first-to-N match counter, weekly
  loadout pick.
- **Fit score (sub-scores are the author's own judgement, (guess)) [ref:fortnite-fit.md 6]:** BOX PVP / Piece Control: C1 3, C2 2, C3 2, C4 2, C5 1 = **10**. MEME BOX
  PVP: C1 3, C2 1 (one power system), C3 1 (persistent custom panels + draft screen), C4 2 (guess), C5 1 = **8** -
  and the worst retention of the leaders. In this cluster fit does not predict retention among the high scorers; it
  only keeps you in the safe ground.

---

## 14 Gaps

- No first seconds, join flow, queue time or sound for any island (storyboards blocked); every timing in section 7
  except the piece-control round estimate is unmeasured.
- hive BOX PVP's arena size, height, open or closed top, spawn grid and countdown length; the island description and
  thumbnail directly (fortnite.gg / fortnite.com blocked; snippets only).
- MEME BOX PVP's server size and round length; the new riser MEME BOXFIGHTS (SOLO) (ripstu) was not found on YouTube
  (the "meme boxfights" stream showed 6920-5457-5803 instead).
- Whether piece control's rematch / matchmaking pads are a matchmaking portal device or Verse; how the level pill
  thresholds are computed; what "150 courses" are in play.
- Owner's OG BOX PVP has no human playtest and no published numbers [owner:BX_NOTES.md], so it could not be compared
  on metrics.

---

## Verification (skeptic, 2026-11-30)

**Checked.**
- [api]: re-ran `F island` on all 21 codes in the report (19 table islands + DaveNite's 1146-7216-6816 + the ripstu riser), all columns (players, min/player/day, min/session, sessions/day, D1, D7, trend / growth, days); `F words` for piece control / box pvp / 2v2 / squad / meme / og; the brainrot copies by `F find`; the group medians of section 11 against `F top --class box_pvp` (>= 1,000/day, 63 islands).
- Frames opened (27 images): yCD_Ja1d2pU thumb, f1, f2, f3; -jxdRdEJgi4 f1, f2, f3; fxhjx2tPkrE thumb, f2; Di0S03XiTIQ f1, f2, f3; -8ryLsBQxiE f1, f2; Vc4_JrrU4-I f1, f3; b80CSoB6Zck f2; 69O7q5gu3nM thumb, f1, f2, f3; GeX2my_vFLA f3; kn7Y3wWQ3og f1, f3; uTa-udsok90 f1, f2; m_F_AIQ1hv0 f1; gNkuKm5lx-I f1, f3. Also grepped the owner files (BX_NOTES.md, SPEC.md, ed_bx.py) and the five v3 references.
- The saved `*_meta.json` files hold only HTTP 429 errors, so video lengths, titles and view counts of section 10 and the "13:24" length behind the round-length calc could not be re-checked (not re-researched, per the task).

**Confirmed (no change needed).**
- All players/day, min/player/day, min/session, sessions/day and trend-derived growth values in the section 2 table; "word check" figures for piece control (752 / 11 / 28), box pvp (6,674 / 27 / 21), 2v2 (27, D1 28), squad (4, D1 33), meme (19, D1 10); ULTIMATE POWERS 29 players/day; ripstu riser days = 3, D1 0; BRAINROT BOXFIGHTS MEME BOX PVP 13 / 3, Brainrot Box Fights 14 / 3, DaveNite's MEME BOXFIGHTS 14 / 3.
- Frame claims: hive code pill TC with name yellow / code white, 3 % H, native HUD otherwise, spectator eye, 100 / 100, build hints, damage number "38", cage glow with count "2" and a ramp built during it, 16 alive; Piece Control 2v2 lobby (REMATCH pad "00/04" visible in f2, "PLAY AGAIN +15", "FIND A NEW LOBBY", creator board with 5 socials, "Team 1 Wins!", Team / Enemy bars in the minimap slot, progress pill beside health, 5,981 -> 6,039 -> 6,149 of 6,000 -> 7,500); loadout vote wall with five toggles and "Pump AR 200", "Rematch Bonus +15 SCORE!", "Updates On Thursdays!" sign; Piece Control 1v1 pill + FINDING SERVER / READY UP panel + "Completed Game +10 SCORE"; MEME HUD (6 groups, code pill 3.9 % H / 14 % W without name, ROUND / LEFT pills, DIAMOND bar in the minimap slot, coins / elims / wins, power card, phone popup about 80 % H), card draft (SELECTION ENDS IN 11, LEGENDARY / RARE cards, SHUFFLE POWERS 100); TROLL loading screen text and cooldown 23.4; Brainrot HUD (rank panel + 3 stat bars + power card + "AVAILABLE IN 3.2"); 2v2v2 (code pill with cyan magnifier, Round + three /7 scores, rank badge, native team list); squad lobby (hexagon pads, timer 0:02, FOLLOW CREATOR, yellow BOX PVP sign); dropped-loot pile "SLURPFISH x2"; owner facts (v307 / 2022, OVERALL / THIS GAME HUD, random Ch1 + Ch2 loadout, ShowWithWatermark).

**Corrected (what -> what).**
- D1 / D7 by one point against the tool (the report seems to have truncated): BOX PVP 29 -> 30 (D7 16 ok); Piece Control 1v1 D7 18 -> 19; MEME BOX PVP 15 / 5 -> 16 / 6; Piece Control 3v3 D1 24 -> 25; DUO BOX PVP - BOX FIGHTS D1 23 -> 24; MINIGAME 19 / 5 -> 20 / 6; hive DUO BOX PVP D1 28 -> 29; SQUAD BOX PVP 40 / 31 -> 41 / 30; Duo Brainrot D1 14 -> 13; ENDLESS BOX PVP D1 24 -> 23; BOX PVP - BOX FIGHTS (BOX) D1 23 -> 24 (code 9103-3285-1293); GOOFY BOXFIGHTS D1 12 -> 11; MOMMY BOX PVP D1 5 -> 6; PANDVIL 4v4 D7 9 -> 10. Fixed in every place they occur (table, answers, section 11, pitches).
- Piece Control 1v1 matchmaking panel 12 % H -> about 19 % H.
- "storm phase 1 notice about 1:45 after the round start" -> 1:47 is time remaining at one frame (hive's own timer elsewhere reads 1:01 at 8 alive, [ref:level-metrics-and-speed.md 3]); rule 9 now says so and defers to the owner's 116 s / 3 min limit.
- Hive round length "2-3.5 min (calc)" -> withdrawn as (unverified): the minimap's third number reads 0 / 4 / 19 (yCD f2 / f1 / f3) and 22 / 36 (Vc4), more than a 16-player round allows, so f2 and f3 are different rounds and the third number is not per-round elims. Piece control 17-33 s kept as (calc, rough) with its two assumptions stated (one match between f1 and f2; 13:24 length not re-checkable).
- "vote wall shows 0/10 - 0/10" -> those are Team / Enemy score bars, no evidence about lobby vs match for a new player.
- Hive thumbnail "huge yellow BOX PVP word" -> a mid-sized logo (about 20 % of width, half hidden); the huge text there is the "#1 VICTORY ROYALE" overlay; rule 13 now marks "format word in huge letters" (guess).
- Meme loadout "finisher pistol or signal remote" -> also movement / vent powers (Pepe super jump, Amogus vent).
- MEME server size "at least 8" -> native counter reads 10 (still not a confirmed server size).
- "Card draft before each round" -> confirmed in round 1 and round 8 (new cite 69O7q5gu3nM f2).
- "the meme family hides the minimap" -> true for MEME and Brainrot; TROLL keeps a storm-coloured minimap [yt:uTa-udsok90 f2].
- 1.5 versions a week (hive) -> 1.2-1.5 (release month unknown).
- Progress thresholds "6,000 -> 7,500 -> 10,000" -> also 250 and 750 seen (fxhjx f2, thumb).

**Removed / marked unverified.**
- "(even when losing)" for the +10 score: unverified (frame shows a win).
- "Barrier Drops In" cell colour and the fxhjx thumb as "a live frame": it is a composited creator thumbnail, weak evidence; cell colour (guess).
- Hive round length and the storm-at-round-start claim: (unverified), see above. "0.3 elims per player per minute": marked (guess)-grade.
- Rule 6 effect (pill lifts retention): (guess); rule 13 wording: (guess); NEVER 3 (phone popup source) and NEVER 4 (minimap hiding) carry "(guess)" caveats because they are confounded with the powers system.
- The "+4,912 XP" / "+327" popups: probably native XP toasts, (guess); not evidence of a custom reward system.
- Not re-checkable here (no video metadata, search snippets only): all section 10 view counts and titles, the web-snippet facts (fn.com / sk / gg: 16 players, 4x4 grid, loot to the winner, 150 courses, Thursday loadouts, first to 10 for third-party maps), ripstu's "38,303 on 29 Nov", "19 videos / 76 images".

**Weak points of the logic (kept, caveated in place).**
- sessions/day favours short-session formats at equal minutes per day (22.3 vs 22.5): the 1.88 vs 1.33 comparison is mostly session length; D1 / D7 (27 / 12 vs 19 / 6) is the stronger signal.
- SQUAD BOX PVP (41 / 30) is a 15.5K-a-day island fed from hive's lobby; its copy SQUAD BOX PVP - BOX FIGHTS has 35 / 9. "Best evidence that teams retain" is one creator's pair, not a rule.
- Section 11 group medians re-derived approximately (piece control group: sessions 1.88, D1 28, D7 13; report 27 / 12; sums within 0.5 %); the membership is a judgement call.
- Fit-score sub-scores are the author's own (guess).

**Conflicts with the v3 references.**
- hud-budget.md (rows for BOX PVP / MEME), roblox-method.md and fortnite-fit.md quote BOX PVP 29 / 16 and MEME 15 / 5; the tool gives 30 / 16 and 16 / 6 (one-point truncation difference, same direction as the corrections above).
- hud-budget.md quotes MEME code pill 2.5 % H / 10 % W; measured 3.9 % H / 14 % W in the 720p frame (the report already says so; confirmed).
- hud-budget.md header already carries the lead's correction that Piece Control 1v1 shows the name + code pill; the frame confirms it, so the report's "Corrections to the budget" item 1 is already applied there (the body of that file was not re-read for leftovers).
- platform-data.md section 7 gives title word "og" as 28 islands >= 1,000/day, median D1 15; `F words "og"` now returns 67 / 16 (possibly counts tags or substrings). Conclusion (below-norm D1) holds either way.
- level-metrics-and-speed.md says storm timers 1:01 at 8 alive / 0:08 at 5 alive: consistent with the corrected reading that the storm timer is time remaining, not time since round start.
- No conflict found with clip-parkour.md or hud-native.md; level-metrics rules (7 x 7 x 2 tiles, <= 3 min FFA round, own cell with 3-5 s count) agree with rules 2, 3 and NEVER 8.

**Trust level: medium-high.** All metrics now match the tool; the frame-level HUD, loop and lobby claims hold. Medium weight stays on timings (none measured), on web-snippet facts, and on the causal reading in section 11 (retention differences are correlations between different islands and creators).
