# Format blueprint: Tycoons / build-a-X

> **Read when:** gate 3 for this format - sections 11 (winners vs losers) and 12 (blueprint) first.
>
> Format blueprint of the v3 upgrade (research 2026-11-30, Epic API snapshot 23-29 Nov 2026). It was checked by a second agent (section "Verification" at the end). Re-check numbers you
> build on with `F island` (`F` = `python -I -X utf8 <skill>\scripts\fn_platform.py`). D1 of islands live under 7 days
> is inflated in plain 7-day means; the current script weights by players. Paths starting with `S/` point into the
> research workspace; frames: `references/frames/tycoons/` (with [[frames/tycoons/captions|captions]]); island list: [[formats/islands/tycoons]].

Snapshot 23-29 Nov 2026 [api]; frames of 13 videos (10 long, 3 Shorts) in `S/v3/frames/tycoons/`, picks with captions in
`references/frames/tycoons/`. Metric values below come from `fn_platform.py island` (players-weighted D1/D7); where the
cluster file prints a slightly different D1 (My Giant Burger 20/12 there, 22/15 here; My Snow Cabin 7 vs 8) the `island`
row is used. Growth vs platform = trend / 1.38.

Web sources (snippets and two fetched guide pages, data only):
[web:fn/@epiclabs] fortnite.com/@epiclabs/7865-8305-9184 and /@foad/... (listing snippets: "craft droids, send them on
missions, set them to work for credits"; versions v1.24, v1.27 Droid Fusion event, v1.34 Gonk event);
[web:fn/news-starwars] fortnite.com/news/a-galaxy-of-new-star-wars-games... (30 Apr 2026) and search summary: Droid Tycoon,
Escape Vader, Galactic Siege launched 1 May 2026 by Epic with Lucasfilm/Disney; 26 Jun 2026 publishing rights transferred to
the developers; [web:pcgamer-tips] pcgamer.com/games/action/fortnite-droid-tycoon-tips (compares it to a Steal a Brainrot
style game; adding droid slots and buying Gold/Diamond droids is the fast money); [web:pcgamer-partnered] PC Gamer "new
partnered Star Wars games were not a great showcase of UEFN" (title only); [web:igeeks] igeeksblog.com/fortnite-droid-tycoon-
rebirth-requirements; [web:allthings40] allthings.how/fortnite-star-wars-droid-tycoon-how-to-reach-rebirth-40;
[web:destructoid] Rebirth Station costs 4,000 credits; blueprints dropped around the Sandcrawler; [web:techwiser] joining a
new match resets the conveyor seed; [web:beebom] rare droids appear more after Rebirth 3; [web:fn/@kkslider] Build A House
listing snippets (furniture from a random wheel, money from furniture, paint the house, progress saved; updates: Skyfall
mansion, dance zone, recycler, plush toys, saved layouts, furniture stacking).

---

## 0 Answers to the lead's questions

- **Is Star Wars Droid Tycoon an Epic / IP collaboration?** Yes, both. It is listed under `@epiclabs` and `@foad`; Epic
  launched it on 1 May 2026 as one of three partnered Star Wars islands with Lucasfilm / Disney and handed publishing to the
  developer on 26 Jun 2026 [web:fn/@epiclabs] [web:fn/news-starwars]. The snapshot carries `"category": "Star Wars"` for it
  (3,201 islands carry that category) [api]. The builder, creator code `foad`, also owns THROW FOOD FOR ANIMALS
  (120,019 a day, D1 30 / D7 9) [api]. So: a proven sim studio + the strongest IP + Epic's launch push + 7 months of
  updates (v1.34). Not reproducible as a starting point; its *systems* are. Control: STAR WARS TYCOON 1503-4746-6491 by
  another creator, same IP word, 3,093 a day, 30 / 14 [api] - the IP alone buys ~3K, not 97K.
- **Why it retains (59 / 41, 108 min, 1.92 sessions) and the others do not:** it is not a plot tycoon but a collection sim
  in tycoon clothes: a shared conveyor ("Sandcrawler") spawns droids of rarity tiers for everybody on the server
  [yt:q0EgfmnsDzM f1 feed line] [web:destructoid] [web:techwiser], droids earn per second in your base
  [yt:q0EgfmnsDzM f1], fusion and a Droidex / Scourgedex collection [yt:JXXk9N7QaLk f2] [yt:dfKcmHz2EYU title], 40 rebirths
  in 5 paths plus a Super Rebirth with its own currency [web:allthings40], offline earnings [web:allthings40], and at least
  four clocks on screen at once (crate ~8 min, mission ~30 min, mega-crate mini-event, playtime reward) plus a live event
  [yt:WtMLlAadj6E f2]. BUILD A SUPERMARKET (64,475, 15 / 3) is a first-person job sim with one quest chain and an in-game
  day clock [yt:9ljEMH6cvIw f1-f3]; MY SNOW CABIN (8,988, D1 8 / D7 1) is a Winterfest spike, growth x59.7 [api].
- **First purchase timing:** not measured (no first-seconds footage reachable). What is known: rebirth 1 needs 10,000
  credits + three Basic droids [web:igeeks]; the Rebirth Station itself costs 4,000 [web:destructoid]. Supermarket: a
  a quest card ("Stock the Soda on a shelf", step counter) is visible at store level 2 [yt:9ljEMH6cvIw f2]; the earlier frame at level 1 (XP 0/30) shows no quest card [yt:9ljEMH6cvIw f1], so "from the first second" is not shown (unverified).
- **Buttons vs UI:** no clickable side buttons in any frame. Purchases and actions are world stations with Fortnite's
  interact prompt: crafting station ("TOSS BLUEPRINT ON CRAFTING STATION") [yt:d9FxOyQe6WQ f2 bottom-centre prompt; f1 is a cinematic; f2 and f3 have a streamer face-cam over the left third, HUD read from the right half only],
  fusion machine ("PLACE DROID", "DROIDS REQUIRED 2/3") [yt:JXXk9N7QaLk f2], order terminal ("ORDER") [yt:9ljEMH6cvIw f1],
  door "$5K TO UNLOCK" [yt:RsJU6eAB3n0 f3]. Menus open from key hints ("Open Menu", "Open Index", "Open Journal")
  [yt:wIWiZxJQys0 f1] [yt:RsJU6eAB3n0 f2] [yt:YN7S5_OWPGk f2].
- **What the HUD shows:** money (with multiplier or $/s), clocks, a level bar, a quest card early. Leader ~9 groups;
  BUILD A HOUSE (44 / 25) only 4 groups. HUD weight does not separate winners from losers (section 6).
- **What the plot looks like:** Droid: a hangar-like base with a row of droid bays on pads, each with a floating "$/s" label
  [yt:q0EgfmnsDzM f1], inside a desert town of domed sand-coloured buildings with a cantina and a Sandcrawler
  [yt:WtMLlAadj6E f2] [web:allthings40]. House: a suburban street of side-by-side lots, each with a house and a name sign
  showing "Home Value" and likes [yt:wIWiZxJQys0 f1]. Supermarket: an indoor store, white walls, shelves [yt:9ljEMH6cvIw f2].
- **How long until the last upgrade:** Droid has no last upgrade: rebirth 20 = 2 trillion credits, rebirth 38->39 =
  8 quadrillion, cap 40, then Super Rebirth resets rank and pays Nova Crystals; paths cycle 1-5 [web:igeeks]
  [web:allthings40]. A Short titled "I Beat Fortnite Droid Tycoon" exists (35K views) [yt:PzkRkhoCeYI], so a felt end state
  may exist for top players (guess: from a Short title; the frame only shows level 133 and rainbow droids [yt:PzkRkhoCeYI f1]). Chore sims end at 100 % per zone [yt:YN7S5_OWPGk f1]. Hours to cap: not found.
- **Rebirth:** Droid yes (credits to 0, droids and collection kept, permanent multiplier, more base slots, offline-earnings
  bonus) [web:igeeks] [web:allthings40]. Build A House, Supermarket, Snow Cabin: not found / not seen.
- **What brings a player back tomorrow:** in the retaining islands, things that keep running while away (offline earnings,
  mission timers up to ~30 min, mini-events ~1.5 h, an event "Next Event In 3:46:45") and a collection with holes
  [yt:WtMLlAadj6E f2] [yt:wIWiZxJQys0 f1] [web:allthings40]; in the no-return islands, nothing: a finished yard, a finished
  console, a closed store. Retaining tycoons have 1.55-2.42 sessions/day; no-return ones 1.13-1.17 [api].

## 1 One sentence and title pattern

**Player's words (winner):** "I grab droids off the belt, they make money in my base, I rebirth for bigger droids." (19 words)
**Player's words (loser):** "I shovel the yard until it says 100 %."

Title pattern of the leaders [api]: `<IP or theme> + TYCOON` (Star Wars Droid Tycoon; Infinity Tower Tycoon; Brainrot
Card Tycoon) or `BUILD A <thing>` (BUILD A SUPERMARKET, BUILD A HOUSE, BUILD A RIDE) or `MY <thing> [TYCOON]` (MY PRISON CELL,
MY SNOW CABIN, My Giant Burger). Word check: "tycoon" 4,247 titles, 46 at >= 1,000 a day, median D1 16 (platform-data.md prints 17: different snapshot cut); "build a" 8 at
>= 1,000, median D1 18; "my " 11, median D1 9; "clean the" 8, median D1 11 [api]. The earlier "[tycoon] 6, median D1 14" could not be reproduced (the words tool reads brackets as a regex class) (unverified). The word
does not carry retention; the system behind it does.

## 2 Reference islands

| code | title | creator | players/day | min/player/day | min/session | sessions/day | D1 | D7 | growth vs platform |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| 7865-8305-9184 | **Star Wars Droid Tycoon** (study 1) | foad (Epic Labs launch) | 97,382 | 108.4 | 57.0 | 1.92 | 59 | 41 | x0.81 |
| 8810-6988-0934 | **BUILD A HOUSE** (study 2) | kkslider | 15,153 | 87.6 | 44.8 | 1.95 | 44 | 25 | x0.65 |
| 7672-1003-7237 | **Brainrot Card Tycoon** (study 3) | pwr | 4,347 | 70.9 | 34.9 | 2.06 | 55 | 39 | x0.85 |
| 2311-7649-8274 | Miner Tycoon 2 | blzn | 1,557 | 301.0 | 126.1 | 2.39 | 58 | 42 | x0.74 |
| 5580-1238-2267 | STEAL THE OIL TYCOON | vysenatycoon | 1,914 | 94.4 | 39.7 | 2.42 | 49 | 41 | x0.90 |
| 6586-8735-3733 | Infinity Tower Tycoon | 3xbroteam | 7,901 | 54.2 | 34.1 | 1.59 | 32 | 16 | x1.00 |
| 1503-4746-6491 | STAR WARS TYCOON | ? | 3,093 | 58.0 | 37.4 | 1.55 | 30 | 14 | x0.83 |
| 0273-4922-4171 | SUPER MERGE A NUKE (new) | skri | 6,312 | 43.1 | 22.2 | 1.84 | 48 | - | x3.93 |
| 9400-7358-6968 | MANSION TYCOON (new, 2 days) | santisz | 12,491 | 31.3 | 26.1 | 1.26 | - | - | - |
| 8348-1270-5517 | My Giant Burger | zozoo | 36,321 | 25.7 | 21.6 | 1.26 | 22 | 15 | x2.68 |
| 9300-2105-4340 | MY PRISON CELL [TYCOON] | moskato | 26,932 | 52.1 | 31.9 | 1.61 | 25 | 4 | x0.64 |
| 5751-6977-2703 | BUILD A SUPERMARKET [TYCOON] | octago | 64,475 | 25.7 | 17.8 | 1.40 | 15 | 3 | x1.17 |
| 1228-7329-7095 | PET SHOP TYCOON | octago | 17,962 | 46.7 | 30.2 | 1.37 | 15 | 6 | x0.21 |
| 2189-1274-5815 | Sort The Mall | 3dlab | 18,962 | 43.7 | 24.7 | 1.20 | 15 | 4 | x4.28 |
| 1115-3909-3530 | CUT YOUR GRASS TYCOON | krystal | 23,062 | 33.3 | 25.6 | 1.16 | 9 | 2 | x0.15 |
| 8931-9705-4336 | CLEAN THE SNOW | shardmaps | 16,136 | 27.7 | 21.7 | 1.16 | 5 | 1 | x0.14 |
| 5522-1680-4207 | MY SNOW CABIN [TYCOON] | gommeral | 8,988 | 25.9 | 20.2 | 1.14 | 8 | 1 | x59.7 |
| 2007-1035-9726 | WASH THE CAR | palmito78 | 8,051 | 13.9 | 12.0 | 1.13 | 5 | 1 | x2.70 |

Study first:
1. **Star Wars Droid Tycoon** - the only island with both scale and retention; the full come-back architecture (conveyor,
   collection, rebirth paths, offline earnings, 4+ clocks, weekly versions) is visible in frames and guides.
2. **BUILD A HOUSE** - the proof that a *plot* tycoon without IP can retain (44 / 25) with a 4-group HUD: passive $/s from
   furniture, self-expression, a public "Home Value" sign with likes, a 4-hour event clock, saved layouts.
3. **Brainrot Card Tycoon** - the small-scale version an owner can build: packs on a world stand, 7 groups / ~14 items, D7 39
   [ref:hud-budget.md (e)]; plus Miner Tycoon 2 as the extreme-session outlier (126 min/session).

## 3 First 60 seconds

Evidence is thin: no video showed the join. What the frames and guides establish:
- **Droid Tycoon:** first screen = not seen. Known pieces: an intro cinematic exists in some form (a full-screen comic-style
  scene with no HUD in a mid-video frame, [yt:d9FxOyQe6WQ f1], rejected as play). The economy starts small: rebirth 1 at
  10,000 credits with three Basic droids [web:igeeks]; droids come from the shared Sandcrawler belt [web:destructoid]; a
  blueprint is tossed on the crafting station to build a droid, with a progress bar and an XP pop [yt:d9FxOyQe6WQ f1, f3].
  Seconds to first real action: not measured (guess <= 20 s, the belt is the first thing to walk to).
- **BUILD A SUPERMARKET:** a quest card by level 2 (none in the level-1 frame f1): "Stock the Soda on a shelf" with a step counter, store level 2 with
  XP 3/90, "STORE CLOSED - TUE - DAY 2 - 9:00 AM" [yt:9ljEMH6cvIw f2]; order at a terminal, boxes appear, carry them to the
  shelves [yt:9ljEMH6cvIw f1, f3]. First action guess <= 10 s (the order terminal), first sale not seen.
- **BUILD A HOUSE:** an older capture shows a tutorial quest card top-left ("Fancy Furniture" -> "Fancier Furniture")
  [yt:Z4aGV-bA7O8 f1, f3]; the listing names a random furniture wheel as the purchase [web:fn/@kkslider].
- **CLEAN THE SNOW:** quest "Buy a shovel 0/1" next to the first zone "PICNIC YARD [1/2]" [yt:YN7S5_OWPGk f2].
- Beat by beat with seconds: not established. Stopwatch list in section 7.

## 4 Core loop and rules

**Droid Tycoon (winner).** Verbs: walk, grab / carry (droid, blueprint), interact (deploy, fuse, toss), pickaxe hit (the
"strongest pickaxe" is a goal and a companion grants "+13 Pickaxe Level"; crafting shows "SPEED UP DROID! x18")
[yt:JXXk9N7QaLk title] [yt:WtMLlAadj6E f2] [yt:d9FxOyQe6WQ f3], shoot (DL-44 blaster in the quickbar, a "COMBAT POINTS"
weapon wall) [yt:q0EgfmnsDzM f1] [yt:9BN-tOl-qq4 f2]. Loop: belt spawns rarity-tiered droids for the whole server (feed
lines "Beskar Droid (Common) spawned at the Sandcrawler", "Stellar Droid (Common)...") [yt:q0EgfmnsDzM f1]
[yt:JXXk9N7QaLk f3] -> grab before others [web:destructoid] -> deploy in a bay -> it earns "$/s" shown above it -> upgrade
with chips, fuse 3 into one [yt:JXXk9N7QaLk f2] [web:insider via search] -> missions on a timer -> rebirth when the kiosk's
three droids + credits are met -> Super Rebirth for Nova Crystals (at "rebirth 12" here vs "after cap 40" in sections 0 / 9: sources inconsistent, unresolved) [web:allthings40]. No rounds, no win; a
rebirth is the "level end". Respawn: not seen. What keeps weak players in: income runs without skill, offline earnings,
playtime rewards 0/3 [yt:WtMLlAadj6E f2]. How rules are learned: the rebirth kiosk lists the next requirement; a workshop
perk flags required droids on the belt [web:allthings40]; tutorial not seen.

**BUILD A HOUSE (winner without IP).** Buy furniture (random wheel), place it with Fortnite-style key hints (Nudge, Rotate,
Confirm Placement), furniture pays $/s (24,991/s +35 % on screen), paint, visit others' houses, like them; progress and
layouts saved [yt:wIWiZxJQys0 f1] [web:fn/@kkslider].

**Losers.** BUILD A SUPERMARKET: order -> carry -> stock -> serve, in first person, inside a day / open-close cycle
[yt:9ljEMH6cvIw f1-f3]. CLEAN THE SNOW: walk over snow with a shovel -> bag fills to 60 -> unload at a campfire -> zone % to
100 -> next zone [yt:YN7S5_OWPGk f1, f2]. MY PRISON CELL: earn CPS, unlock doors ("$5K TO UNLOCK"), stay inside at night or
get "BUSTED - respawning in 2" [yt:RsJU6eAB3n0 f1, f3].

## 5 Layout and look

- **Droid Tycoon:** a desert town (sand, domed adobe buildings 2-4 storeys, a red market awning, alien neon signs, a big
  tree for the event) around player bases; bases are indoor bays in a hangar, droids on round pads in a row of at least 4
  [yt:WtMLlAadj6E f2] [yt:q0EgfmnsDzM f1, f3]. Size: not measured; guess bay spacing ~1 tile (512 cm), base ~6 x 4 tiles.
  Event dressing: a red / yellow neon grid dome over the town during Life Day [yt:WtMLlAadj6E f2]. Palette (approx. from
  frames): sand #D8A46A, teal interior #2BB4C2, droid gold #F2C230, UI neon green #3BE58C, rate magenta #C23FDF. Materials:
  clean stylised metal, glowing tier materials (gold, rainbow, purple crystal) on the droids - the tier is the material
  [yt:q0EgfmnsDzM f1] [yt:JXXk9N7QaLk f3] [yt:PzkRkhoCeYI f1]. 160 px read: one glowing tier droid on black + cyan wordmark.
- **BUILD A HOUSE:** a city block of side-by-side lots on a road, real-world houses, Fortnite-default trees, high-rise
  backdrop; 8 players on the server [yt:wIWiZxJQys0 f1]. Palette: grass #5FA83A, sky #4A90E2, house grey #5A5560, HUD
  pale-blue panels #A8C8E0. Thumbnail read: before / after house split [yt:Z4aGV-bA7O8 thumb].
- **BUILD A SUPERMARKET:** one store interior, pastel blue walls #CFE3F2, white shelves, purple trim #6A3FA8, yellow
  #F4C430, cardboard brown boxes; Roblox-plastic look [yt:9ljEMH6cvIw f1-f3]. Thumbnail: hands at a checkout, "$67" register
  [yt:9ljEMH6cvIw thumb] (island art or creator art: not established).
- **CLEAN THE SNOW:** small backyards with fences, picnic tables, snowmen; snow white #F4F7FA over brown earth #6B4A33,
  mint fences #9FD4C0, sky-blue UI #3FA9F5 [yt:YN7S5_OWPGk f2, f3].
- Spawn layout, prop density in numbers: not measured.

## 6 HUD

Star Wars Droid Tycoon, live play [yt:WtMLlAadj6E f2] [yt:q0EgfmnsDzM f1] [yt:d9FxOyQe6WQ f3] [yt:JXXk9N7QaLk f1]:

| element | 3x3 position | size (% H) | native / custom | text |
|---|---|---|---|---|
| mini-event icon + timer + boost "2x" | top-left | ~13 (icon incl.) | custom | "MEGA CRATE - MINI EVENT 01:27:41"; earlier "...SCOURGE 010:14:22" |
| leaderboard row(s) | top-right | ~2 per row | custom | "1. LOOTDADONYOUTUBE 286", "2. HR_369" |
| next crate timer | middle-right | ~5 | custom | "NEXT CRATE 07:41"; "PROTOCOL CRATE READY!" |
| next mission pill | middle-right | ~4.5 | custom | "27:41 NEXT MISSION" |
| playtime reward | middle-left / bottom-left | ~6 | custom | "PLAYTIME REWARD 14:02 0/3" |
| money + multiplier + 4 sub-currencies | bottom-left | money ~4.5, subs ~2 | custom | "48.09Qa 137.7x", "462.21K", "1.90K", "40", "1.26K" |
| player card (avatar, level, multiplier, health/shield bar) | bottom-left | ~8 | custom (health inside it) | "286 549.5x" |
| companion cards | bottom-centre-left | ~4 | custom | "AXI-POD +13 Pickaxe Level", "CHOPPER +50 % crit" |
| level badge + XP bar | bottom-centre | ~3 | custom | "175 10,806 / 20,536 137.8x" (seen in one video only) |
| quickbar (pickaxe, blaster, items) | bottom-right | ~7 | **native** | "DL-44 BLASTER PISTOL" |
| feed line | middle-left | ~1.5 | native-style feed | "Beskar Droid (Common) spawned at the Sandcrawler" |

Custom: ~9 groups, ~18 items. Native kept: quickbar, interact prompt, feed; hidden: minimap, build bar, materials, native
health bars (moved into the player card). In the world instead: per-droid "$/s" and value labels, crafting progress panel,
fusion requirement "2/3", the event countdown "LIFE DAY EVENT 01:18:27": **corrected** - in [yt:WtMLlAadj6E f2] and [f3] it sits at the same screen position (centre) while the scene behind it changes, so it is more likely a screen-space overlay than a world billboard (unverified; the earlier "moves with the camera" claim is not shown). If it is HUD, the Droid leader does put a custom element in the centre box, which contradicts rule 8 below.

Other islands:
- **BUILD A HOUSE** [yt:wIWiZxJQys0 f1]: 4 groups / ~7 items - bottom-left stack (next event 3:46:45; tickets 56 + playtime
  58:29; money 771,576,263 with "24,991/s +35 %", ~4 % H, ~20 % W), middle-left Fortnite key hints (6 lines: Power Slide, Bullet Time, Nudge, Rotate, Open Menu, Confirm Placement), interact hand
  bottom-centre-right, 2-slot quickbar bottom-right; native player-name arrows and player count "8" top-right. World: name +
  Home Value + likes sign, CHALLENGES board.
- **BUILD A SUPERMARKET** [yt:9ljEMH6cvIw f1-f3]: 5 groups - top-centre store level star + XP bar (~4.5 % H, 18 % W),
  money pill middle-left (~3 % H), quest card middle-left (~10 % H, 17 % W), 4 status pills bottom-left (~2 % H each),
  6-slot hotbar bottom-centre (~6 % H). Native HUD all hidden; first-person, no avatar.
- **CLEAN THE SNOW** [yt:YN7S5_OWPGk f2, f3]: 6 groups - logo top-centre, zone task + sub-task top-left, 2 currencies
  top-right, bag 0/60 bottom-left, 2 buttons bottom-centre, timer bottom-right; plus a full-screen zone-complete card [f1].
- **MY PRISON CELL** [yt:RsJU6eAB3n0 f2, f3]: day / night bar top-centre, "TOTAL CPS" pill middle-left, money floating at
  ~x 10 % y 70 %, key hints, 5-slot hotbar; native health and quickbar left on [ref:hud-budget.md (e) agrees].

Budget check against hud-budget.md (sim / tycoon <= 8 groups, <= 20 items): the leader is at ~9 groups / ~18 items - one
group over, items inside. **Correction to the budget:** tycoon leaders span 4 groups (BUILD A HOUSE, 44 / 25) to 9 (Droid,
Miner Tycoon 2); the 7-9 "typical" in hud-budget (b) is too high as a floor - write "4-9 groups; start at 4 (money + rate,
one clock, key hints, quickbar) and add a group only per running clock". Losers sit at 5-6, so the count separates nothing;
what separates is *what* the groups say: winners' extra groups are clocks (crate, mission, event, playtime), losers' are
progress-to-100 and day-state pills. Also new: Droid keeps the **native quickbar** with a weapon - the "all sim leaders hide
the quickbar" line in hud-budget (b) needs "except when a weapon or pickaxe is a verb".

## 7 Speed

| measure | value | evidence |
|---|---|---|
| time to first action | not measured | - |
| round length | none (no rounds) | [yt] all frames |
| crate cadence (Droid) | <= ~8 min cycle (guess from timers 07:41, 06:56, 06:35, 05:54, 04:03 never above 8 min) | [yt:WtMLlAadj6E f2, f3] [yt:JXXk9N7QaLk f1-f3] |
| mission cadence (Droid) | <= ~30 min cycle (guess; highest seen 27:41) | [yt:WtMLlAadj6E f2], [yt:q0EgfmnsDzM f1-f3] |
| mega-crate mini-event | countdown 01:27:41 and 02:15:56 seen -> every ~2-3 h (guess) | [yt:WtMLlAadj6E f2] [yt:JXXk9N7QaLk f1] |
| playtime reward | 3 per session ("0/3", 14:02 left) | [yt:WtMLlAadj6E f2] |
| event clock (House) | "Next Event In 3:46:45" -> ~4 h cycle (guess) | [yt:wIWiZxJQys0 f1-f3] |
| income | per-droid labels 9.88M/s, 12K/s, 115.20K/s; House 24,991/s | [yt:q0EgfmnsDzM f1] [yt:PzkRkhoCeYI f1] [yt:9BN-tOl-qq4 f1] [yt:wIWiZxJQys0 f1] |
| respawn | Prison Cell "RESPAWNING IN 2" after BUSTED | [yt:RsJU6eAB3n0 f1] |
| day cycle (Prison) | "Day ends in 01:02", "Night ends in 00:41" -> day + night ~2-3 min (guess) | [yt:RsJU6eAB3n0 f2, f3] |
| events per minute | not measured | - |
| minutes per session / sessions per day | Droid 57.0 / 1.92; House 44.8 / 1.95; Supermarket 17.8 / 1.40; Clean the Snow 21.7 / 1.16; Snow Cabin 20.2 / 1.14 | [api] |

To stopwatch later: join -> control; control -> first purchase; gaps between purchases for the first 15 min; belt spawn
interval; time to rebirth 1 and 2 for a fresh account; crate and mission timer full lengths; time to finish the first zone
in CLEAN THE SNOW and the first store day in BUILD A SUPERMARKET; income per second at 1 / 5 / 15 min.

## 8 Feedback and feel

- Reward feedback lives in the world: floating "$/s" and "+$/s" labels in green and magenta over every earning object
  [yt:q0EgfmnsDzM f1, f3]; big hex gold coin icons pop in front of the camera when collecting [yt:q0EgfmnsDzM f1, f2];
  crafting shows a big green "BUILDING <name> <rarity>" banner, a progress bar and "+1,205 XP" [yt:d9FxOyQe6WQ f3];
  Supermarket "+1,092 XP STORE UPGRADE" over the terminal [yt:9ljEMH6cvIw f1]; Prison "+563 XP CELL BUILDER" [yt:RsJU6eAB3n0 f2].
- Server feed announces belt spawns, which turns RNG into a social event ("When RNG smiles on you", 688 views) [yt:roQv_f-7oTE title].
- Fail feedback only in Prison Cell: full-screen red "BUSTED - YOU WERE CAUGHT OUTSIDE" [yt:RsJU6eAB3n0 f1].
- Camera: third person in Droid, House, Prison, Snow; first person in Supermarket [yt:9ljEMH6cvIw f1-f3] (no avatar, a
  "POINTER" hotbar slot). Movement: native; House shows power slide / bullet time hints = a movement item (guess)
  [yt:wIWiZxJQys0 f1]. Sound: not established.
- Why Droid feels fast: numbers move every second in view, a timer is always near zero somewhere (four clocks), and the
  tier glow of a new droid is visible at 20 m (guess).

## 9 Meta and come-back

| system | Droid Tycoon | BUILD A HOUSE | losers |
|---|---|---|---|
| save | yes (droids, blueprints, collection kept through rebirth) [web:igeeks] | yes, plus saved layouts [web:fn/@kkslider] | Supermarket: store level kept (guess) |
| rank / level | player level 175-291 seen, XP bar [yt:d9FxOyQe6WQ f3] | tickets, home value [yt:wIWiZxJQys0 f1] | store level star [yt:9ljEMH6cvIw f2] |
| rebirth | 40 ranks, 5 paths, Super Rebirth, Nova Crystals, Nova Shop [web:allthings40] [yt:XdKEmLZDl8c title] | not found | not seen |
| collection | Droidex, Scourgedex [yt:dfKcmHz2EYU title] | furniture (wheel) | none |
| clocks | crate ~8 min, mission ~30 min, mega crate, playtime 0/3, event days [yt:WtMLlAadj6E f2] | event ~4 h [yt:wIWiZxJQys0 f1] | Supermarket in-game day; Snow 01:12:21 (meaning unknown) |
| offline | +offline earnings perks [web:allthings40] | not found | not found |
| events | Life Day (orbs), B2EMO winter event "next weekend", Droid Fusion (v1.27), Gonk (v1.34), "Admin"-style mega crates [yt:WtMLlAadj6E] [yt:l8piEmeoPjE] [web:fn/@epiclabs] | Skyfall mansion, dance zone, plush toys [web:fn/@kkslider] | Snow Cabin rides Winterfest (tag "winterfest", x59.7) [api] |
| updates | v1.08 by June, v1.34 by late Nov -> ~1 version a week (calc, dates partly unconfirmed) [web:allthings40] [web:fn/@epiclabs] | several named updates [web:fn/@kkslider] | Prison Cell shows "version 9" [yt:RsJU6eAB3n0 f1] |
| social | shared belt, leaderboard row, blueprints dropped for others [web:destructoid] | name + Home Value + likes sign, 8 per server [yt:wIWiZxJQys0 f1] | Supermarket: not seen |
| monetization | not seen | not seen | MANSION TYCOON "MANSION PASS - 1 REWARD TO CLAIM" (paid or free: not established) [yt:yogPW9vEVdI f1, low quality] |

Where each lives: clocks and money on the HUD ring; requirements, prices, rates and event countdowns in the world; menus
(Droidex, Nova Shop, index, journal) behind key hints.

## 10 How it gets clipped

- Droid Tycoon long videos are guide videos from 2-3 channels: "How I Rebirth/Super Rebirth So FAST" 28,762 views (31 min)
  [yt:d9FxOyQe6WQ]; "STRONGEST Pickaxe" 25,467; "SCOURGEDEX" 17,782; "NEW Update ... NOVA SHOP" 19,508; daily event videos
  3-7K [yt search]. Shorts: "BEST Way To Get Beskar Mythic Droids" 82K [yt:9BN-tOl-qq4], "I Beat Fortnite Droid Tycoon" 35K
  [yt:PzkRkhoCeYI], most others 0.2-3K. Against 97K players a day, YouTube is not the funnel; Discover / IP placement is
  (guess).
- Thumbnail pattern (Droid, one channel, 4 of 4): one glowing tier droid or event icon on a black starfield, cyan
  "DROID TYCOON" wordmark, 2-3 word yellow/white caption with red arrow ("INSANE EARNINGS!", "FUSE THIS ASAP!", "EVENT DETAILS
  REVEALED!") [yt:q0EgfmnsDzM thumb] [yt:JXXk9N7QaLk thumb] [yt:WtMLlAadj6E thumb].
- Plot tycoons clip as before / after: "$1/S" shack vs "$6,357,104/S" mansion [yt:Z4aGV-bA7O8 thumb]; "Day 1 / Day 100"
  cell to pink bedroom [yt:RsJU6eAB3n0 thumb]; Build A House Shorts "I went from this home to this" 16K [yt:8Pu5L_qB1xA],
  "find all secrets codes" 32K [yt:S-fQc7NBr5Y title]. Shorts are vertical crops of play with word-by-word captions
  ("A FEW", "I WENT", "ACTUALLY") and a red arrow [yt:8Pu5L_qB1xA f1-f3].
- The losers barely get filmed: BUILD A SUPERMARKET 125 views (64K players a day) [yt:9ljEMH6cvIw], CLEAN THE SNOW 158
  [yt:YN7S5_OWPGk], MANSION TYCOON 3-5 [yt:yogPW9vEVdI], MY SNOW CABIN: no video found.
- Island code visible: in the Prison Cell recording top-centre ("moskato 9300-2105-4340 version 9") [yt:RsJU6eAB3n0 f1];
  not in Droid or House frames.

## 11 Winners vs losers inside the cluster

Population: 77 cluster islands with >= 1,000 players a day, live all 7 days [api, own split of the snapshot]. 12 reach
D1 >= 30, 29 sit at D1 <= 12.

1. **Session shape is the clearest split.** D1 >= 30 group: median 58 min/day, 36 min/session, **1.93 sessions/day**,
   D1 40 / D7 20. D1 <= 12 group: 24 min/day, 20 min/session, **1.17 sessions/day**, D1 9 / D7 1. All 7 islands with
   >= 1.8 sessions/day have median D1 49 / D7 39 [api]. A tycoon that is played once in one sitting is dead on D1.
2. **Collection of tiers beats a chore with an end.** 8 of the 12 retainers collect rarity-tiered units (droids, cards,
   ore, oil, soccer cards, brainrots: Droid 59/41, Miner Tycoon 2 58/42, Card Tycoon 55/39, Steal the Oil 49/41, Pack a
   Soccer Card 43/24, Score Goals For Brainrots 30/16) [api]. The "do one chore" titles all fail: CLEAN THE SNOW 5/1,
   CLEAN THE FOREST 9/1, CLEAN THE MOON 15/2, WASH THE CAR 5/1, FIX MY CONSOLE 7/0, FIX MY PHONE 8/0, PEEL A POTATO 12/2,
   CUT YOUR GRASS 9/2; "clean" titles median D1 9 [api]. Their goal is a percentage that reaches 100 and a full-screen
   "100 %" card [yt:YN7S5_OWPGk f1, f2]; nothing is left unfinished.
3. **Clocks that run while away.** Droid shows 4 countdowns at once plus a world event clock and has offline earnings
   [yt:WtMLlAadj6E f2] [web:allthings40]; House shows a ~4 h event clock [yt:wIWiZxJQys0 f1]. Supermarket shows an in-game day
   (TUE - DAY 2 - 9:00 AM) that only runs while you play [yt:9ljEMH6cvIw f2]; Prison Cell a 2-3 min day/night cycle that
   punishes (BUSTED) instead of paying [yt:RsJU6eAB3n0 f1-f3] -> 25 / 4.
4. **Other players matter on the plot.** Droid: one belt for the server, rare spawns announced to all, grab first
   [yt:q0EgfmnsDzM f1] [web:destructoid]. House: a public sign per lot with Home Value and likes, 8 players [yt:wIWiZxJQys0 f1].
   Supermarket: own store, first person, no other player in any frame [yt:9ljEMH6cvIw f1-f3] (guess: parallel solo play).
5. **Numbers without a ceiling + rebirth.** Droid credits run to quadrillions (11.31Qa, 48.09Qa) with multipliers 137.7x and
   549.5x [yt:q0EgfmnsDzM f1] [yt:WtMLlAadj6E f2]; rebirth 1 at 10K, 20 at 2T, 39 at 8Qa, then Super Rebirth [web:igeeks]
   [web:allthings40]. House: 771M money, $1.4B home value [yt:wIWiZxJQys0 f1]. Losers' numbers: bag 0/60, $140-$729.
6. **Weekly versions.** Droid v1.34 after ~7 months [web:fn/@epiclabs]; House named content drops [web:fn/@kkslider].
7. **Trend ports spike and empty.** octago's BUILD A SUPERMARKET (a port of a PC job-sim trend; 64,475, 15/3, x1.17) and the
   same creator's PET SHOP TYCOON (17,962, 15/6, x0.21 = fading) [api]; trends-now calls job / shop tycoons "peak" with FFS 7
   [ref:trends-now.md 9]. Sort The Mall rises x4.28 at 15/4; MANSION TYCOON 12,491 after 2 days, no D1 yet [api]. Expect
   the same curve unless they add points 2-5.
8. **Seasonal skin without a loop = one week.** MY SNOW CABIN: growth x59.7 on a "winterfest" tag, D1 8 / D7 1, 20 min
   sessions, 1.14 per day [api]. CLEAN THE SNOW: x0.14, already emptying [api].
9. **IP and studio multiply, they do not create retention.** Droid (IP + Epic launch + foad) 97K at 59/41; STAR WARS TYCOON
   (same IP, other creator) 3,093 at 30/14; foad's own non-IP CARD TYCOON 71 a day and BOOM TYCOON 2 123 a day [api]. The
   systems retain; the IP scales.
10. **HUD size does not decide.** House 4 groups (44/25), Droid ~9 (59/41), Supermarket 5 (15/3), Clean the Snow 6 (5/1),
    Prison Cell 6 (25/4) [section 6].
11. **New riser with the winners' shape:** SUPER MERGE A NUKE (6,312, D1 48, 1.84 sessions/day, x3.93) - merge = a tier
    ladder [api]; gameplay not filmed (gap).

What the failed variants removed compared with the winners: the shared spawn source, the rarity tiers, the offline / timer
layer, the rebirth, and the visible comparison with other players. What they added: a finite map of chores with
percentages, first-person job realism (Supermarket), a fail state (Prison Cell BUSTED), and a seasonal theme.

## 12 Blueprint for the skill

**(a) Rules**
1. Build a tycoon as a collection sim with a plot: a shared spawn source (belt, wheel, pack stand) that drops units in
   >= 4 rarity tiers for the whole server; the plot only stores and multiplies them. (Droid 59/41; 8 of 12 retainers.)
2. Every owned unit shows its income in the world above it ("12.4K/s"); the HUD shows only the total and the multiplier.
3. Run >= 3 clocks from minute one: a short one <= 8 min (crate / restock), a mid one <= 30 min (mission), a long one
   2-4 h (event / mini-event); plus playtime gifts (3 per session). (Droid crate <= 8 min, mission <= 30 min, House 4 h.)
4. Add offline earnings in the first version; tell the player on rejoin what they earned. (Droid rebirth perk; retainers
   1.55-2.42 sessions/day vs losers 1.13-1.17.)
5. Rebirth 1 inside the first session (guess: 15-25 min), cost 1 large number + 3 named units; later rebirths need units
   of higher tiers (Droid: 10K + 3 Basic; rebirth 3 needs a Gold). Rebirth resets money only, never the collection.
6. Numbers never stop: use short suffixes (K, M, B, T, Qa) and multipliers that reach 100x+ by the endgame.
7. Show the plot's worth publicly: a sign at each plot with owner name, value and likes; 8 players per server, plots side
   by side. (House 44/25 with 8 players; sign and 8 seen [yt:wIWiZxJQys0 f1], causal link to retention is a guess.)
8. HUD (conflicts with hud-budget.md 7-9 groups / hidden quickbar, see section 6): start with 4 groups (money + rate bottom-left, one clock, key hints, quickbar) and add one group per running clock;
   cap 9 groups / 20 items; nothing custom in the centre box; event countdowns go on world billboards.
9. Actions are world stations with Fortnite's interact prompt; requirements print on the machine ("DROIDS REQUIRED 2/3").
   No clickable side buttons, no full-screen panels in the loop.
10. Give the pickaxe a job (guess: "SPEED UP DROID! x18" [yt:d9FxOyQe6WQ f3] shows a speed-up, not that the pickaxe causes it) and keep the native quickbar when the pickaxe or a weapon is a
    verb.
11. Ship a version a week for the first 2 months, each with one new tier, unit set or timed event; put the event in the
    world (dome, billboard). (Droid ~1 version / week, v1.34.)
12. Session target 35+ min and 1.8+ sessions per day; gate after launch: D1 < 30 or sessions/day < 1.5 = the come-back layer
    failed, fix that before content. (Retainers 36 min / 1.93; losers 20 min / 1.17.)
13. Thumbnail: one glowing top-tier unit on a dark background or a before / after plot split with two money-per-second
    numbers; title "<theme> TYCOON" or "BUILD A <thing>".

**(b) NEVER**
- Never make the goal a percentage that reaches 100 (clean / wash / fix / peel / cut: median D1 9).
- Never build a parallel solo plot with no shared source and no public comparison (Supermarket 15/3).
- Never ship a seasonal skin as the whole idea (Snow Cabin x59.7 growth, D1 8 / D7 1).
- Never punish on the plot (BUSTED-style fail screens) in an earning loop (guess: n = 1, Prison Cell 25 / 4 is mid, not worst; confounded).
- Never count on IP or a trend word to retain: STAR WARS TYCOON 30/14 vs 59/41; job-tycoon ports 15/3 to 15/6.
- Never put the event countdown or a shop in the centre of the HUD; never a second big money number.
- Never require a tutorial longer than one quest card; never first-person for a tycoon unless the verb needs aim.

**(c) "One new word" slots.** Change: the theme noun and unit set (droids, cards, burgers, ores), the spawn source's look
(belt, wheel, pack machine, crane), the plot's dressing, the event theme, the pickaxe's job. Keep: shared tiered spawn,
per-unit world income labels, 3 clocks + offline earnings, rebirth that keeps the collection, public plot sign, 8 per
server, weekly versions.

**(d) Pitches.**
- Pass: "Grab toy robots off one conveyor everybody shares, park them in your garage to earn per second, fuse three into a
  rarer one, and rebirth for bigger garages - crate every 5 minutes, mission every 30, offline cash." (tier source + clocks
  + rebirth.)
- Pass: "BUILD A TREEHOUSE: spin a furniture wheel, every piece earns per second, your treehouse sign shows its value and
  likes to the 7 neighbours, a 4-hour storm event drops rare pieces." (public value + clock + collection.)
- Fail: "CLEAN THE BEACH: shovel sand off 6 beaches until each says 100 %, buy a bigger bucket." Reason: finite chore, no
  shared source, no clock, nothing unfinished at minute 20 (cluster "clean" median D1 9).

## 13 Fortnite fit

Native verbs carrying the loop: walk, interact (grab, deploy, fuse, buy), carry, pickaxe swing, optional native weapon.
Native systems: interact prompts, item granters, quickbar, key-hint list, player count, persistence (save device), feed.
On top in Verse / devices: economy package (currency, income tick, multipliers, rebirth, offline earnings), shared spawn
belt with tier rolls, per-object world labels (billboards), clocks, leaderboard row, plot ownership and sign.

FFS [ref:fortnite-fit.md 6]:
- **Star Wars Droid Tycoon as built:** C1 2 (walk + interact + carry, pickaxe a stand-in), C2 1 (one sim economy package),
  C3 1 (persistent currency ring + menus), C4 1 (many animated droids per player on pads, per-object labels; guess), C5 1
  -> **FFS 6/10**, lowest C3 / C4 (UI art and object count).
- **BUILD A HOUSE:** C1 1 (place / rotate furniture via custom placement is close to menu play; between levels take the
  lower), C2 1, C3 1, C4 1 (player-placed props x 8 plots), C5 1 -> **FFS 5/10**.
- **Reshaped lean tycoon (rules above, 4-group HUD, droids static on pads, labels as billboards, belt via item spawners):**
  C1 2, C2 1, C3 1, C4 2, C5 1 -> **FFS 7/10**, named cost "one economy package".
- **CLEAN THE X chore sim:** C1 2, C2 1, C3 1, C4 1 (many collectible snow pieces), C5 1 -> 6, but retention fails anyway:
  fit is not the problem, the missing come-back layer is.

## 14 Gaps

- First 60 seconds of any tycoon (join -> first purchase) and all stopwatch timings: no early-session footage reachable.
- MY SNOW CABIN: no video and no description found; its gameplay is unknown beyond the title and tags.
- Server sizes (except House 8), plot counts, map sizes in tiles; monetization of any tycoon (Droid Nova Shop is earned;
  Mansion Pass unclear).
- Droid Tycoon's real-time hours to rebirth 1 / 10 / 40; the exact crate and mission timer lengths (only upper bounds).
- SUPER MERGE A NUKE (D1 48, new) and My Giant Burger (22/15, x2.68) were not filmed in this pass.

## Verification (skeptic, 2026-11-30)

**Checked.** All [api] rows of the section 2 table (18 islands) re-run with `fn_platform.py island`; growth = trend / 1.38 recomputed for each; the THROW FOOD FOR ANIMALS / CARD TYCOON / BOOM TYCOON 2 numbers, the 3,201 Star Wars category count, the 12 retainer / chore island figures and the word table; the section 11 split recomputed from the snapshot (77 islands >= 1,000 a day live 7 days; D1 >= 30: 12 islands, median 58 min, 36 min/session, 1.93 sessions, D1 40 / D7 20; D1 <= 12: 29 islands, 24 min, 20 min/session, 1.17, 9 / 1; >= 1.8 sessions: 7 islands, D1 49 / D7 39). Frames opened (15): WtMLlAadj6E f2 f3, q0EgfmnsDzM f1 f3, wIWiZxJQys0 f1, 9ljEMH6cvIw f1 f2, JXXk9N7QaLk f2, RsJU6eAB3n0 f1 f3, YN7S5_OWPGk f1 f2, d9FxOyQe6WQ f1 f2 f3, Z4aGV-bA7O8 f1, PzkRkhoCeYI f1, 9BN-tOl-qq4 f2.

**Confirmed.** Every table row's players, minutes, sessions, D1 / D7, growth (all match; MANSION TYCOON 2 days). Droid HUD texts and positions (timers 01:27:41, 07:41, 27:41, 14:02 0/3, 48.09Qa 137.7x, 4 sub-currencies, leaderboard, companion cards, native quickbar with DL-44, level badge 175 10,806/20,536); per-droid "9.88M/s", "+25.80M/s", "387.82T" labels; feed line; "PLACE DROID" / "2/3" fusion; "BUILDING GUNRUNNER EPIC", "+1,205 XP"; House stack (3:46:45, 56, 58:29, 771,576,263, 24,991/s +35 %, sign with $1.4B and 132 likes, 8 players, 2-slot quickbar); Supermarket pills, hotbar, star 2 3/90, "STORE CLOSED TUE DAY 2"; Snow HUD (89 %, Buy a shovel 0/1, 35 / 13, 0/60, 01:12:21, 100 % card); Prison (Night ends 00:41, $5K TO UNLOCK, TOTAL CPS 7/sec, BUSTED, RESPAWNING IN 2, "version 9"); Z4aGV "Fancy Furniture" card; COMBAT POINTS wall.

**Corrected (what -> what).**
- Supermarket "quest card from the first second" -> no card in the level-1 frame f1; card appears by level 2 (f2).
- Crafting prompt cited at d9FxOyQe6WQ f1 -> it is in f2; f1 is a cinematic. f2 and f3 carry a streamer face-cam (left third), now stated.
- House key hints "5 lines" -> 6.
- Life Day countdown "world billboard that moves with the camera" -> same screen position in f2 and f3, likely screen-space overlay (unverified); contradicts rule 8 if HUD.
- "[tycoon] 6, median D1 14" word stat -> not reproducible, marked unverified; "tycoon" median D1 16 here vs 17 in platform-data.md.
- Super Rebirth timing "rebirth 12" vs "after cap 40" -> flagged as inconsistent between sources.
- "I Beat Fortnite Droid Tycoon" end state -> (guess).

**Marked unverified / (guess).** All YouTube view counts and video titles (the meta files are empty after HTTP 429, so they could not be re-checked; they come from the search listing); all web-guide numbers (rebirth costs, 40 ranks, Nova Crystals) and the 1 May / 26 Jun 2026 launch dates (search snippets only; one search here could not confirm Rebirth 40 numbers); crate / mission / event cadences stay upper-bound guesses as the report says; pickaxe-speed-up rule; "never punish on the plot" (n = 1); public-sign causality.

**Conflicts with references.** hud-budget.md (tycoon 7-9 groups; all sim/tycoon leaders hide the native quickbar; money up to 6.5 % H) vs this report (4-9 groups; Droid keeps the quickbar; House money ~4 % H): the report states the override in section 6, which the frames support (Droid f2 quickbar visible). hud-budget.md "centre empty for leaders" vs the Life Day overlay (see above). platform-data.md "tycoon" word median D1 17 vs 16 here. No conflict found with fortnite-fit.md, roblox-method.md (Card Tycoon 55/39, Snow Cabin 7/1 vs 8/1 here: use island row) or level-metrics.

**Trust: medium-high.** Numbers and HUD readings are solid; weaker parts are web-sourced progression numbers, view counts and the "first 60 seconds" (not observed).
