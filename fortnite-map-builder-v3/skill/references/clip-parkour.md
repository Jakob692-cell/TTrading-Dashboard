# Clips and the filmed look: parkour / obby / ASMR / satisfying

> **Read when:** gate 6 of [[design-gates]] for any parkour, obby, deathrun, only-up or "satisfying" map, and
> whenever the owner wants a map that films well. Section 1 is the build spec of the four filmed looks, section 2
> the blueprint, section 3 the rules and the clip test.
> **[lead]** One number in this file is out of date against the full snapshot: "ASMR" in a title is no longer
> empty. ASMR FALL GUYS OBBY WAX PARKOUR (0970-4275-5735) has 15,485 players a day and grows about 7x faster than
> the platform, with D1 11 / D7 3; the next ASMR-titled island has 1,698, all others under 600 [api, full
> snapshot]. So the word can bring visitors (in the Fall Guys island type, as a three-word stack: ASMR + OBBY +
> a material), but nobody stays for it. Rule 10 stands in spirit: the title needs a searched format noun; treat
> "ASMR" as an optional extra word for traffic, never as the promise. Clip formats for PvP and simulator maps were
> not studied yet (see `V3_HANDOFF.md`).
>
> Research file of the v3 upgrade (2026-11-30), kept close to the original report so that every rule keeps its
> evidence tag. `fn.py` in the tags is `scripts/fn_platform.py` (same data, the commands take a snapshot folder).
> Paths that start with `S/` point into the research workspace of that day and are not part of the skill; the
> frames named as picks are in `references/frames/tiktok_parkour/` with a [[frames/tiktok_parkour/captions|captions]]. Corrections that the full platform
> snapshot made necessary are marked **[lead]**.
>
> **[lead] Correction from [[formats/parkour]]:** the blueprint below says "one checkpoint per floor, never back to
> the bottom". The parkour data says the opposite for retention: Only Up has no checkpoints (a fall can cost the run)
> and leads at D1 27 / D7 13, while the checkpoint copies sit at D1 13-17 / D7 1-4 (the original's brand is a
> confound). Level lists end inside one session and sit at D1 5-11. So: a continuous climb you can lose, or tag rounds
> with other players; checkpoints only as an easy mode. Treat the filmed look below as the look, [[formats/parkour]]
> as the game.

Snapshot 2026-11-30. Sources: [yt:<id> fN] = frame I looked at (53 videos, contact sheets in
`S/v3/frames/tiktok_parkour/sheets/`, 12 picks + captions in `.../picks/`), [yt-search] = 49 YouTube searches
(35 with `--shorts`; `--shorts --sort views` returns nothing in this environment, so I ranked the relevance results
by views myself), [api] = Epic data API 23-29 Nov, [list] = fortnite.gg list file, [web:...]. (guess) = inference.
I cannot hear audio: every statement about sound comes from titles, captions or visible UI.
Web search was cut off by a usage limit near the end; what that left open is listed in section 8.

**Three findings that change the brief**
1. "ASMR parkour" is a Roblox format, not a Fortnite one. Roblox ASMR-obby Shorts reach 5.3-6.6M views
   [yt-search: sSrVp0UZuVg 5.8M, F-TouGci1MA 5.6M, BA2_SUtL0Xw 5.3M, -t6bzZaMMZ0 6.6M]; the Fortnite ASMR-parkour
   clips found top out at 1-4K views (clone-island clip 1.3K [yt:l6_8wB3L3pk]), and the 14 ASMR-titled Fortnite
   islands sit at 1-53 players now [list]; the 7 parkour / tycoon ones I checked: 18-1,698 players/day, D1 6-12 % [api].
2. Its look is not "a lane over a void". It is a vertical tower shaft with light pastel checker walls and giant
   tactile everyday objects as platforms, filmed from above with a tiny avatar and no HUD (section 1).
3. Clips do not fill islands. A 30K-view Short from this month sits on an island with 41 players/day (section 5).
   What retains inside Fortnite is one continuous climb, co-op escape or tag, not level lists (section 6).

---

## 1. (b) The filmed look - build spec

Four looks carry the views. A = the look to build for "ASMR / satisfying"; B-D are the Fortnite-native looks.

| | A. Tactile tower (Roblox ASMR) | B. Open-sky line (Fortnite "satisfying / smooth") | C. Neon tile corridor (Fortnite XP / default deathrun, obby) | D. Panel box + traps (Fortnite "hard parkour") |
|---|---|---|---|---|
| Views | 5.3-6.6M [yt-search] | 14M, 3M, 52K [yt:mc8LSOOCaN0, xtWkU109aBA, NWCWE-zaC3E] | 2M, 10K [yt:R4DMI2lIA3o, eAgdl8Iaiss] | 52K, 32K, 30K, 7K [yt:7KqVmAiYUIQ, tuk1zab2iSE, Qbrz2lWYhRA, rm3jF5vmlMk] |
| Space | shaft, walls on 2-3 sides, cloud sea below [yt:EnEnP7DGrqA f1] | platforms in one line over the BR landscape or fog [yt:a9m1oDi2Otc f1] | closed straight corridor, floor + 2 walls + ceiling [yt:R4DMI2lIA3o thumb] | closed rooms [yt:rm3jF5vmlMk f2] |
| Platform | giant keycaps, butter sticks, crayons, toast, cheese, jelly, candy apples, paw pads, pop-it panels | 1 default wooden build box per jump, launch pads, thin glossy slabs | flat-colour cubes, hexagon pads, coins on the centre line | dark metal blocks covered with spike-trap tiles, tyres, launch pads |
| HUD in clip | none | none | timer (+ code banner) | search pill, timer, best time |

### 1.1 Shapes and sizes
- Platforms are single readable primitives or one oversized everyday object, never detailed scenery
  [yt:QQVTCXTC9bM f1-f3, F-TouGci1MA f1, BA2_SUtL0Xw f1-f3]. One object type per section, repeated 8-30 times.
- Keycaps: rounded-top box with one black letter; stood on as a field (3-5 keys wide) or as a line of single keys
  [yt:sSrVp0UZuVg thumb, 27SkAQ5aMfw f1]. In the Roblox frames one keycap top is about 1-1.5 avatar widths
  [yt:BA2_SUtL0Xw f1]. Fortnite translation (guess, calibrate): walk-field keys 256 cm, jump keys 384-512 cm,
  seam 32-64 cm, key height 128-192 cm. Fortnite's grid is 512 cm with 384 cm height steps [skill:genre-recipes.md].
- Look B uses exactly one default build box (one grid cell) per jump, each next box further and higher
  [yt:mc8LSOOCaN0 f1, xtWkU109aBA f1]; slabs in the fog variant are thin, wider than the player, one per jump
  [yt:a9m1oDi2Otc f1].
- Corridor width in look C is about 3 player-heights, so the third-person camera never touches a wall
  [yt:R4DMI2lIA3o thumb, zze1YDmceos f1] (estimate from frames: 2-3 grid cells).
- Jump distances were not measurable from frames. Gate: before building, lay a test strip with gaps rising in
  64 cm steps, record the largest gap cleared 5 times out of 5 with sprint-jump, and use 60-70 % of it as the
  standard gap and 85 % as the "hard" gap (guess).

### 1.2 Colours (approximate hex read from the frames)
- Rule seen in every A clip: one colour pair per section = platform colour vs contrasting wall colour, walls light.
  apple: keycaps #DB3062 on lime #5ACC41; honey: keycaps #E47646 on purple #6E45D0 [yt:BA2_SUtL0Xw f1, f2];
  butter: #BCA042 / cream #E0E8DC on mint #8BB9AD [yt:F-TouGci1MA f1]; peach checker walls #E8B98D + #F0D1A6 with
  blue #3D7094 and red #D01D20 keys [yt:QQVTCXTC9bM f1]; food: pink #E9B6CF, raspberry #B8346F [yt:-t6bzZaMMZ0
  thumb]; candy: mint #C1E2B1, cream #D8DCBE, pale pink #CFB4C3 over a deep blue sky #093087 [yt:EnEnP7DGrqA f1];
  void variant: flat violet #6300A4 behind magenta #BA1D95 and pale blue #92BAD0 keys [yt:sSrVp0UZuVg thumb].
- Look B fog variant: slabs #7A09B9 / #A315C1, fog #F6E6F9, mid pink #DB9DCE, white sun disc at the end of the line
  [yt:a9m1oDi2Otc f1]. Look C: neon green #16F737 with seams #1E2841 [yt:R4DMI2lIA3o thumb]; green #13F463 with
  cream cubes #EFEED9 [yt:jp7fc1v5DAg thumb]; cyan #2DD5E5, mint #8DFFB8, violet #480797, magenta #C919A5
  [yt:eAgdl8Iaiss f1, f3]. Look D: panel yellow #C5801B / #F4C953, blocks #2D2831, trap steel #AEA7B2
  [yt:rm3jF5vmlMk f2]; blue #83A4D4 with orange floor #D8A66F [yt:zze1YDmceos f1].
- Counter-example: the Fortnite ASMR-tower clone uses dark walls #125615 and #082521 and an unlit red section;
  the keycaps read muddy [yt:l6_8wB3L3pk thumb, f2]. Gate: wall and floor base colours at 70 % lightness or more,
  platform colours saturated, no section darker than its neighbours.

### 1.3 Materials, sky, lighting
- Materials: glossy plastic keycaps, translucent jelly with a strong highlight, glazed candy, matte checker or
  stud walls in two tones of one hue [yt:RcgOeoTIJy4 f2, EnEnP7DGrqA f1-f3, F-TouGci1MA f1]. No wood, rock, metal
  or grime in look A. Look B is the opposite: stock Fortnite wood and landscape, the skin is the novelty
  [yt:xtWkU109aBA f1].
- Sky: plain daylight blue with clouds or one flat colour; the ground is hidden by cloud, fog or distance in every
  A and B clip [yt:EnEnP7DGrqA f1, a9m1oDi2Otc f1, zRh651HqhIM thumb]. No night, no storm, no horror grade.
- Lighting is even and bright; no clip among the 53 relies on spotlights or deep shadow except the dark clone.

### 1.4 Rhythm, moving parts, feedback
- Repetition is the content: 8-30 identical steps, then the next material [yt:27SkAQ5aMfw f1, YBaAzOis0Uk f1].
- Moving / reactive parts seen: bouncy jelly and paw pads [yt:RcgOeoTIJy4 f2, EnEnP7DGrqA f2], rolling cylinders
  [yt:smJ6KZ6-Nh4 f2], zipline [yt:jp7fc1v5DAg f1], tyres, mushrooms, launch pads [yt:7KqVmAiYUIQ thumb,
  MqF0ka65Gq8 f1, NWCWE-zaC3E f1], speed treadmill [yt:GJcAGMRcneo thumb].
- Per-step feedback: spark burst and "+N" pop-up on every key, coloured trail behind the runner, "LEVEL UP" banner
  [yt:GJcAGMRcneo f1, 27SkAQ5aMfw thumb]. The sound packs are a visible feature: a "Sounds" button in the Fortnite
  port's bar [yt:vekkRrB1Un0 thumb] and sections named after the sound ("APPLE, CAKE, HONEY, THOCKY")
  [yt:BA2_SUtL0Xw]. So: one distinct step sound per material, audible without music (guess: I could not hear it).
- Checkpoint / finish feedback seen: glowing pad, numbered level marker "60" on the floor [yt:R4DMI2lIA3o f3],
  blue chevrons on walls for direction [yt:tuk1zab2iSE, 7KqVmAiYUIQ f1], "Victory Royale" banner at the end
  [yt:VPy4FDAYldg f3, MqF0ka65Gq8 f3], progress % bar [yt:9faoc9Bl1kk f1], height in metres [yt:zRh651HqhIM].
- Section length vs clip length: single-take level clips run about 12 s, 17 s, 26 s and 27 s (derived from the
  in-game timer at the 25 / 50 / 75 % frames) [yt:tuk1zab2iSE, Qbrz2lWYhRA, pi8flqJYU8s, rm3jF5vmlMk]. Build each
  section to be cleared cleanly in 15-25 s; promo clips are cut montages across sections [yt:eAgdl8Iaiss timers
  6:39 and 16:29].

### 1.5 Camera and HUD
- All Fortnite clips looked at are third person from behind; none is first person. Roblox A clips use a high camera
  looking down 45-70 degrees on a small avatar. Minecraft background footage is first person without HUD
  [yt:LofyMQts7hY f1, u7kdVe8q5zs].
- HUD in the highest-viewed clips: nothing at all [yt:mc8LSOOCaN0, xtWkU109aBA, sSrVp0UZuVg, F-TouGci1MA,
  BA2_SUtL0Xw]. The Roblox ASMR Tower has a real HUD (currency, Shop, Index, Portal, Checkpoint, Pets, Trails,
  gift timers, a vertical rainbow progress bar with player heads) and a "show ui" toggle that creators switch off
  before filming [yt:EnEnP7DGrqA f1 vs f2, LWvfS2xJW-o f1 vs f3].
- When a HUD is kept it is: height + timer (Only Up) [yt:NaArJJN5Az0 f1]; timer + best time + title pill with
  heart and thumbs-up icons [yt:Qbrz2lWYhRA]; a 4-digit search number between magnifier icons [yt:rm3jF5vmlMk f2,
  zze1YDmceos f1]; a 12-digit code pill [yt:1gH39SvmIcs f1].
- Must NOT be in frame: hotbar slots with daily-reward and quest icons [yt:l6_8wB3L3pk thumb], shop button bars
  and multiplier text [yt:vekkRrB1Un0 thumb], net-debug text [yt:tuk1zab2iSE f1, y5KKkakpkc4 f1], dark corners,
  the ground, other game areas behind the course.

## 2. (d) Blueprint: satisfying parkour that films well AND retains

Skeleton = the best-retained parkour pattern in Fortnite (one continuous climb, height number, timer: Only Up
D1 27 / D7 13 at 78.8K players/day [api]) dressed in look A. Do not copy any one game's layout, names or art.

| Item | Value | Backed by |
|---|---|---|
| Structure | one tower, 10 material floors, climbed without loading or level select | Only Up 27/13 vs level lists 9-11 / 1-3 [api] |
| Floor | 15-25 s clean run, 20-40 steps, one object type, one colour pair, one step sound | clip takes 12-27 s; colour pairs [yt:BA2_SUtL0Xw] |
| First clear | 12-20 min for an average player | genre sessions 15-22 min [api] |
| Checkpoint | one per floor boundary, auto-saved; fall = back to the floor start, never to the bottom | hard-parkour like rates 55-67 % (8 of 9 listed) vs Only Up 82.7 % [list] |
| Shaft | 3-4 grid cells inner width, walls on 3 sides, 4th side open to sky for the camera (guess) | camera clearance [yt:R4DMI2lIA3o thumb] |
| Walls | two-tone checker, 70 %+ lightness, hue contrasting the platforms | section 1.2 |
| HUD, play mode | height in m, run timer, personal best; nothing else on screen while climbing | [yt:NaArJJN5Az0 f1, Qbrz2lWYhRA] |
| HUD, film mode | one button at spawn hides every widget for that player | "show ui" toggle [yt:EnEnP7DGrqA f1] |
| Code | 4-digit search number in the title and on a small top-centre pill; pill hidden in film mode | [yt:rm3jF5vmlMk f2], [skill:viral-design.md 8] |
| Replay reasons | saved best time, server leaderboard at spawn, race start pad every 5 min, 1 new floor per week | p/pl is only 1.1-1.4 in the genre [api]; School Tag at version 101 [yt:y5KKkakpkc4 f1] |
| Players | 8-12 on one tower so runners see each other | tag and co-op retain best (section 6) |
| Meta (later) | step counter that raises speed, cosmetic trails, sound pack choice | +1 Speed Keyboard Escape 17 / 5-7 at 22K + 8.6K players/day [api] |

**Title and tags.** "ASMR" in a title pulls nobody: best ASMR-titled island 53 players now [list]. Nouns that do
carry players this week [api]: ONLY UP 78.8K/day, CARS RAMP 143K, HARD PARKOUR + number 64K, TRICK SHOT PARKOUR
41K, +1 SPEED KEYBOARD ESCAPE 22K. Pattern: `<OBJECT> ONLY UP <4-digit>` or `+1 <VERB> <OBJECT> ESCAPE`, 3-5 words,
caps. Keep "ASMR", "satisfying", "keyboard" for the clip caption, hashtags and island description. Tags used by
the leaders: parkour, deathrun, just for fun, plus platformer or escape [api]. Epic's Developer Rules ban "XP",
"AFK" and coin images in names and thumbnails [web:legal.epicgames.com/fortnite/developer-rules, via search
summary, not read directly]. Thumbnail: one giant glossy object + the runner + the 4-digit number; portrait
1440 x 1920 and landscape 1920 x 1080 are mandatory since 2026-10-22, keep about 200 px free top and bottom
[web:dev.epicgames.com/documentation/en-us/fortnite/making-thumbnails-and-videos-in-fortnite-creative].

## 3. (f) Ten rules + clip test

1. Decide the look (A-D) before the first prop and build only that; never mix detailed scenery into look A or C.
2. One object type, one colour pair, one step sound per section; 8-30 repeats; then change all three together.
3. Walls and floor at 70 %+ lightness, platforms saturated, even daylight, ground hidden. Dark sections fail
   [yt:l6_8wB3L3pk f2].
4. Each section is one clean 15-25 s take with its start and end visible from the start pad.
5. Third-person framing: 3-4 cells of free width, nothing between camera and runner, no ceiling lower than 2 cells
   above head height in look A and B (guess).
6. Play HUD = height or level, timer, best time. Shop, quests, daily rewards and currency live at spawn, never on
   the course. A film-mode switch hides everything.
7. The search key (4-digit number or 12-digit code) is in the title, on the thumbnail and on a small pill; clips
   keep it on screen for the full length [yt:eAgdl8Iaiss, MqF0ka65Gq8, l680vKhps3Q, VPy4FDAYldg].
8. Every step answers: sound, particle, pop-up or squash. Every section end answers bigger: banner, number, pad.
9. The map must pass as a game without clips: saved progress, timer, leaderboard, other players in view, a
   weekly addition. Measure D1 on day 1-3; under 20 % fix the first floor before filming more.
10. Never promise in the title what Fortnite players do not search: "ASMR", "satisfying", "relaxing" belong in
    captions. Title = searched format noun + object + number.

**Clip test (run on 3 screenshots per section, taken with the play camera in film mode, cropped to the centre 9:16)**
1. Runner, current platform and the next 3 platforms are all visible and unobstructed.
2. At most 3 dominant colours; platform vs wall contrast is obvious in a 160 px thumbnail of the shot.
3. Zero widgets, text, hotbar, debug text or unrelated geometry in the crop; the horizon line is sky or wall.
4. The repeated object is recognisable in under 1 s by someone who has never seen the map (keycap, butter, crayon).
5. No pixel region darker than about #404040 covering more than 10 % of the crop (guess threshold).
6. Laying the three shots side by side shows three different colour pairs = three different sections.

## 4. (a) Taxonomy of short-video formats

| # | Format | Examples (views) | Frame layout / first frame | Camera, run | Text | Length |
|---|---|---|---|---|---|---|
| 1 | Clean "satisfying / smooth" run with a licensed skin | mc8LSOOCaN0 14M, xtWkU109aBA 3M, XvIJ4pXyGq0 56K, NWCWE-zaC3E 52K (GreenNinjaGold) | full 9:16, skin from behind, platform, sky; no HUD | 3rd person, single line of jumps | one count-up caption ("10?", "150?", "100K?") | not measurable |
| 2 | Roblox ASMR tower / obby | sSrVp0UZuVg 5.8M, F-TouGci1MA 5.6M, BA2_SUtL0Xw 5.3M, -t6bzZaMMZ0 6.6M, QQVTCXTC9bM 261K | facecam top 30-40 % (often holding the real squishy), gameplay below; or full frame | high top-down, tiny avatar, slow steps | title bar; ranked sound names; "comment your favourite sound" | not measurable |
| 3 | Level walkthrough "Level N" | tuk1zab2iSE 32K, Qbrz2lWYhRA 30K, 7KqVmAiYUIQ 52K, zze1YDmceos 3.8K | square or 16:9 crop, black bars with "Level 21 is impossible" on top and code below | 3rd person, one take of one level | level + code, persistent | 12-27 s (timer-derived) |
| 4 | Map-maker promo with code | rm3jF5vmlMk 7.1K, eAgdl8Iaiss 10K, MqF0ka65Gq8 6.6K, VPy4FDAYldg 99K, l680vKhps3Q 71K, QtR-LFGIm7E 538K | code on screen all the time, word-by-word captions, end card = island tile [yt:jp7fc1v5DAg f3] | 3rd person, cut montage | "MAP CODE:", hook words | about 26-56 s (2 clips) |
| 5 | Streamer reaction / record (Only Up) | zRh651HqhIM 15M, QUiAeovDorw 10M, NaArJJN5Az0 1.8M, oKMrv2c95eI 1M | facecam top, gameplay below, HUD height + timer | 3rd person, edited highlights or shortcut tutorial | "1st Shortcut" | not measurable |
| 6 | Handcam input ASMR (not parkour) | vFB_swirofw 1.5M, 1gH39SvmIcs 420K | keyboard or controller cam on one half, build-fight gameplay on the other | 3rd person | "NEW ASMR VIDEO OUT" | not measurable |
| 7 | Simulator "secret code" clips | vekkRrB1Un0 180K, io_dpjxEdMo 140K, GJcAGMRcneo 123K | square crop, one giant hook word, dense sim HUD visible | 3rd person run on a key lane | hook word per beat | not measurable |
| 8 | Game footage as background plate | bwSAamZgbdw 13M, Vk7idr90WaQ 25M (skits over Roblox keycap footage); LofyMQts7hY 534K, u7kdVe8q5zs 4.2M (Minecraft "no copyright") | person keyed in front, or pure HUD-less run for re-use | first person (Minecraft), 3rd (Roblox) | none on the source footage | Shorts to 2.5 h |

Sound: titles and UI point to keyboard clicks, "thocky / clicky", mouth sounds and squishy sounds; whether clips
carry music was not established (no audio here).

## 5. (c) Funnel: do clips fill the island?

| Clip (views, age) | Island in the clip | Players/day, D1 [api] |
|---|---|---|
| Qbrz2lWYhRA 30K (this month), tuk1zab2iSE 32K | HARD PARKOUR 26 LEVELS 7577-8319-8409 | 41, 15 % |
| 7KqVmAiYUIQ 52K (age unknown) | 50 LEVEL HARD DEATHRUN 6792-2534-2918 | 55, 10 % |
| VPy4FDAYldg 99K (age unknown) | Swag Lines Trickshot Simulator 6197-3058-3773 | 188, 18 % |
| 9faoc9Bl1kk 53K (2 y) | Obby but you're on a Bike HD 3946-4663-2923 | 13, 16 % |
| smJ6KZ6-Nh4 19K (2 y), creator's own launch | OBBY PARKOUR 300+ LEVELS 1012-7767-4028 | no players in the window |
| eAgdl8Iaiss 10K (1 y) | Ultimate Parkour [OMEGA] 2963-4330-0718 | 6, 8 % |
| rm3jF5vmlMk 7.1K + 2 more at 1.7-1.9K (this month) | 2310 DEATHRUN HARD PARKOUR 0773-3066-6958 | 18 (3 days of data) |
| l6_8wB3L3pk 1.3K | ASMR TOWER OBBY PARKOUR 7819-9269-1708 | 321, 12 % |
| ENvSfweiZgg 2.9K, XVfX6SaA6lA 23 (this month, titles credit the maker) | HARD PARKOUR 4067 7992-0582-6754 | 1,054, 13 % |
| no clip of this island found in 2 searches | HARD PARKOUR 2767 7514-9726-3396 (same maker code "rodrii") | 64,196, 10 % |
| zze1YDmceos 3.8K (2 days) | HARD 25 LEVEL (6788) 3416-9474-6952 | 10,720, 17 %, trend x14.9 |

- Reading: on YouTube Shorts, tens of thousands of views leave islands at 6-190 players/day, and the islands with
  10K-64K players/day have clips at 23-3.8K views. Players and Shorts views are decoupled; the big hard-parkour
  islands are fed from inside Fortnite (Discover, search) or from TikTok, which I could not read (section 8).
- Level walkthroughs are watched by people already stuck in the map (guess): the funnel runs island -> clip.
- The viral reach belongs to content creators, not maps: the 14M / 3M / 52K GreenNinjaGold clips show no code and
  no map name at all [yt frames]; the Only Up clips at 1-15M are streamer highlights [yt:zRh651HqhIM].
- Two things still make clips worth it. (1) Epic's Trending row (portrait tiles, live since 2026-11-11) "primarily
  looks for growth from players finding your island themselves" via search, island codes, links, creator pages,
  and weighs algorithmic rows less [web:forums.unrealengine.com/t/discover-update-and-new-trending-row-nov-2026/
  2854196]. A few hundred direct joins in one evening count for more there than their number suggests (guess).
  (2) The Hero carousel needs an uploaded trailer: 15-30 s, 16:9, MOV / ProRes, no overlaid text or logos, UI
  avoided; the separate gameplay video must be uncut with UI [web:dev.epicgames.com ... making-thumbnails-and-
  videos]. The same clean takes serve both.
- The searchable 4-digit number is a shared convention of at least 8 different makers ("HARD PARKOUR ⭐ NNNN
  DEATHRUN" + the Arabic word for parkour: creator codes rodrii, zyrostudio, zenasd, moloch, starybtw, texture,
  fiuur, 1v1v1v1-1v1v1 [api]). It shortens the path from clip to island; it does not fix retention (D1 10-17).
- Roblox shows the ceiling of the pure ASMR tower even with millions of views: ASMR Tower (created 2026-05-28)
  peaked at 15.5K CCU, was top-trending 21 Jun - 6 Jul, and averaged about 1.1K CCU by late August with a
  7.6-minute session [web:rotrends.com/game/10236023188]. The keyboard format that lasted is the incremental
  one (+1 Speed Keyboard Escape: about 396K CCU on 2026-07-22 per a third-party blog [web:earnaldo.com, via
  search summary]). The tower itself moved to a build-your-own tycoon variant with a restocking item shop
  [yt:9BNShMEJEb0 f1, f2].

## 6. In-game reality by sub-format [api, 7 days]

| Sub-format | Island | Players/day | min/session | plays/player | D1 / D7 |
|---|---|---|---|---|---|
| Co-op roguelike escape | THE BANK HEIST 0243-3963-9174 | 8,812 | 30.4 | 1.68 | 33 / 16 |
| Continuous climb | Only Up Fortnite! 4366-9611-6988 | 78,813 | 16.2 | 1.42 | 27 / 13 |
| Tag with parkour | School Tag 3516-3502-7404 | 3,565 | 24.1 | 1.52 | 26 / 14 |
| Co-op roguelike escape | ESCAPE 3815-6126-3210 | 24,758 | 30.7 | 1.44 | 26 / 9 |
| Climb in a vehicle | Cars Only Up 2819-1063-6822 | 56,772 | 18.8 | 1.25 | 21 / 4 |
| Soft obby | Squishy Obby 9785-7153-9928 | 1,187 | 10.4 | 1.28 | 19 / 7 |
| Incremental run | +1 Speed Keyboard Escape 3234-8803-8095 | 22,043 | 18.9 | 1.27 | 17 / 5 |
| Level list, easy | 1000 LEVEL OBBY PARKOUR 2228-5758-0657 | 4,787 | 22.5 | 1.28 | 16 / 5 |
| Trick-shot levels | TRICK SHOT PARKOUR 100+ 5452-8755-8383 | 41,378 | 15.4 | 1.13 | 11 / 2 |
| Vehicle ramp | CARS RAMP PARKOUR 3909-3021-1392 | 142,955 | 15.4 | 1.20 | 11 / 2 |
| Hard parkour number series | HARD PARKOUR 2767 7514-9726-3396 | 64,196 | 19.5 | 1.12 | 10 / 1 |
| Default deathrun | 500+ LEVEL DEFAULT DEATHRUN 9386-6875-7537 | 6,574 | 22.1 | 1.13 | 9 / 2 |
| ASMR-titled (best / typical) | ASMR TYCOON 0045-4126-6765 / ASMR OBBY SATISFYING PARKOUR 7099-4332-0745 | 1,698 / 193 | 16.7 / 8.7 | 1.27 / 1.14 | 11 / 3 and 9 / 2 |

Why (guess, from the pattern): what retains has a reason to return that is not "more levels" - a height you can
lose and a time to beat, other players to chase or help, a number that grows. Level lists are consumed once
(1.1 plays per player, D7 1-3). This corrects [skill:viral-design.md] section 5, which gives one band (D1 7-27)
for "obby / deathrun": the spread is by sub-format, 9-11 for level lists against 26-33 for climb, tag and co-op.

## 7. (e) How to film it (for the owner)

- Film in film mode (HUD off), third person, one section per take, 15-25 s, no deaths in the take.
- Two masters per section: full 9:16 with nothing but the run (format 1, the one with the highest ceiling), and a
  1:1 crop with title on top and the search number or code below (format 4) [yt:rm3jF5vmlMk f2].
- Put the code or number on screen from the first to the last frame, never only at the end.
- Make it a numbered series, one section per clip ("Floor 3 - butter"); series titles are the norm ("Level 21",
  "Satisfying Roblox Tower part 53") [yt-search]. Add one comment prompt: rank the sounds or pick the best floor
  [yt:BA2_SUtL0Xw, -t6bzZaMMZ0 f3].
- A handcam or facecam strip on the top third is the proven ASMR framing if he wants input sounds
  [yt:vFB_swirofw, sSrVp0UZuVg]. Record game audio without music so the step sounds are the track (guess).
- Cut one 15-30 s 16:9 version without text for Epic's trailer slot and one uncut take with HUD for the gameplay
  video slot [web:dev.epicgames.com ... making-thumbnails-and-videos].
- Post in the evening before a planned server-fill hour, so direct joins land together for the Trending row (guess).

## 8. Hunches and gaps

| Hunch | Verdict |
|---|---|
| Viral look = long straight repetitive lane of glossy / neon blocks over sky or void, strong gradient, one take, no HUD | Partly. True for Fortnite looks B and C and for Roblox key lanes [yt:a9m1oDi2Otc, R4DMI2lIA3o, 27SkAQ5aMfw]. False for the ASMR format itself (tower shaft, pastel checker walls, giant objects, top-down) and for hard parkour (closed panel boxes). "No HUD" holds for every clip above 1M except Only Up (height + timer). |
| Roblox and Minecraft parkour footage is mostly background under other content | Confirmed for Minecraft: first-person HUD-less "no copyright" uploads at 4.2M and 534K, and #minecraftparkour's related tags are #reddit, #redditstories, #askreddit [web:hashtagradar.com/hashtag/minecraftparkour, undated]. Roblox ASMR footage is used both ways (skits at 13M and 25M in front of it; a "No Copyright Gameplay" upload exists). Fortnite parkour as background footage: not found [yt-search "fortnite parkour gameplay no copyright"]. |
| The island gains few players, so the map must work as a game | Confirmed with numbers (section 5), with the Trending-row nuance. |

Gaps
- TikTok itself was not readable (tag pages return an empty shell). Hashtag sizes come from an undated third-party
  tracker and are only good for proportions: #minecraftparkour 186.8K posts / 9.4B views, #fortnitecreative
  257.8K / 5.9B, #obby 271.5K / 4.1B, #onlyup 90.2K / 2.7B, #deathrun 29.2K / 1.4B, #keyboardasmr 46.5K / 1.0B,
  #asmrgaming 6.4K / 250M [web:hashtagradar.com/hashtag/<tag>]. #fortniteparkour: not found. Whether the
  Arabic hard-parkour islands are fed by TikTok: not established.
- No audio, no first seconds, no exact clip lengths, most upload dates unknown (Shorts search returns ages only
  sometimes). The 12-27 s figures are timer-derived from four clips.
- Not looked up (search limit): TikTok and YouTube payout programme terms, Epic's marketing playbook page
  (HTTP 403; only a search summary: "include the island code in everything", clips of 15-30 s), and how to hide
  the stock Fortnite HUD per player in UEFN. The film-mode switch in rule 6 must be verified by the device work.
- No footage found of the current number 1, TRICK SHOT PARKOUR 100+ (5452-8755-8383); its look is inferred from
  two sibling maps [yt:MqF0ka65Gq8, pi8flqJYU8s]. Fortnite jump reach in cm: not established, hence the test strip.
