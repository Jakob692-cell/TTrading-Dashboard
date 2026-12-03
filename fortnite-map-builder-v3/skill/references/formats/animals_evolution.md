# Format blueprint: One-verb novelty sims

> **Read when:** gate 3 for this format - sections 11 (winners vs losers) and 12 (blueprint) first.
>
> Format blueprint of the v3 upgrade (research 2026-11-30, Epic API snapshot 23-29 Nov 2026). It was checked by a second agent (section "Verification" at the end). Re-check numbers you
> build on with `F island` (`F` = `python -I -X utf8 <skill>\scripts\fn_platform.py`). D1 of islands live under 7 days
> is inflated in plain 7-day means; the current script weights by players. Paths starting with `S/` point into the
> research workspace; frames: `references/frames/animals_evolution/` (with [[frames/animals_evolution/captions|captions]]); island list: [[formats/islands/animals_evolution]].

Key `animals_evolution`. Research date 2026-11-30. Metrics: Epic API snapshot, 7 full days 23-29 Nov 2026 [api]
(daily series read from `S/epic/metrics.jsonl`). Growth = (players Fri-Sun / Mon-Wed) / 1.38 (platform that week).
Videos opened: 16 with frames (14 fresh + 2 usable from an earlier rate-limited pull), 4 of them Shorts; 6 further
earlier pulls looked at as thumbnails only. Frames in `S/v3/frames/animals_evolution/`, picks in `.../picks/`.

Rejected frames: `xt8pE7LQows`, `Wc7xQMB9fWk`, `nX0uWygmsHs`, `oWgwgRLCVuY`, `mLIoQxy2TP4` are the **Roblox** original of
Throw Food For Animals (Roblox top bar, Index / Shop / Animals buttons, Roblox avatars), used only as a comparison;
`rJQA6NVbAbA` f1 / f3 are face-cam; `ilnan2vHt68` thumb = f2 (same frame); `96xwrzIA_lA` f1 is the Fortnite lobby; `qkhhbPKN0wk` f1 is a title card.

---

## 0 Answers to the lead's questions

**Q1. What do the better ones do (THROW FOOD FOR ANIMALS, SCP EVOLUTION vs Eat the Ice Cream, Drink The Ocean,
BREAK THE MOUNTAIN, +1 MECH EVOLUTION)?**
1. **Every repeat of the verb is a new roll, not a step toward a finish line.** THROW FOOD: a 0-20 power meter
   ("PERFECT!") [yt:gTeLUykj5sI f2], the food then flies down a long lane through named zones with a luck
   multiplier ("X2.33 LUCK - Forest") [yt:gTeLUykj5sI f3], and the zone decides how rare the animal is
   [web:fortnite.com/@ibralol listing via search; web:bloxodes guide]. SCP EVOLUTION: punch dummies for Power, then
   fight bosses gated by "Stage 13 - Recommended Power: 200B" and open eggs with shown odds (40/30/15/10/4 %)
   [yt:qkhhbPKN0wk f3; yt:C-1mzLnr8DA f3]. The losers show **one shared progress bar to 100 %**: "MOUNTAIN EATEN
   71.8 %" (Eat the Ice Cream) [yt:96xwrzIA_lA thumb], "WORLD 1 - GREEN HILL 5.9K / 50K" (BREAK THE MOUNTAIN)
   [yt:1oDnPqiOYdI thumb, f2]. A finish line tells the player when he is done; a roll never does.
2. **The result of the verb is a thing that keeps earning.** THROW FOOD: animals stand in your pens with "$/s" labels
   [yt:GsjU3DrFSD8 f3; vLMO3gqUh2U f1], earn while offline (Roblox guide only, **not seen in Fortnite**
   [web:bloxodes guide]), pen slots +2 per upgrade ("10 > 12 $40.0M" sign: it shows the next upgrade, not the start
   value) [yt:fqc1CBYoZnE f2; web:bloxodes guide]. (skeptic: fqc1CBYoZnE f2 shows no "$/s" label and nothing about
   offline income.) Eat the
   Ice Cream turns the verb into a currency and a "BRAIN FREEZE" meter that sends you to a fireplace to wait
   ("Warming up 66 %") [yt:96xwrzIA_lA f2]: the verb is rate-limited and produces nothing that lasts.
3. **The numbers that prove it** [api]: THROW FOOD 49 min/player/day, 29 min/session, 1.70 sessions/day, D1 30 vs
   Eat the Ice Cream 15 / 12 / 1.14 / D1 5 and Drink The Ocean 19 / 17 / 1.14 / D1 6. THROW FOOD's daily D1 **rose**
   from 26-30 % to 37-38 % while its daily players fell from 175.5K to 87.9K: the tourists leave, a core stays.
   Eat the Ice Cream went 0.6K -> 127.8K -> 64.5K players/day in 6 days with D1 3-7 % every day.
4. **Same origin, same spike - different floor.** All six are Fortnite ports of Roblox titles that were trending on
   YouTube in the same weeks (Roblox Throw Food For Animals released 18 Sep 2026 [web:axeetech / progameguides via
   search]; "Eat ALL the Ice Cream in Roblox" 343K-657K views [yt:ApzTAojG7-s, TYUpTx-dBjk]; "+1 Mech Evolution
   Roblox" codes video [yt:G2qxfG8Vd-Y]). The spike shape (x10-x60 growth) is the same for winners and losers; what
   separates them is what the player owns after the spike.

**Q2. Does any one-verb sim keep D7 above 10 %, and why?**
- **No pure one-verb sim does at scale.** Of 82 cluster islands >= 1,000 players/day the median D7 is 2 % [cluster
  file]. THROW FOOD is the best pure one at D7 9 (daily D7 8-10 %) [api].
- **Three do, and all three are steal / collect bases with a verb in front:** Kick a Lucky Rot D1 29 / **D7 18**,
  2.40 sessions/day, 5.5K/day, growth x1.1; Break The Egg D1 36 / **D7 13** (daily D7 rising 7 -> 18 %), 1.76
  sessions/day, 6.7K/day; BREAK AND STEAL FOR ANIMALS D1 23 / **D7 11**, 1.0K/day [api]. On screen they carry the
  come-back architecture of the brainrot sims: a plot of units with "$/s" and levels, event countdowns ("TOXIC EVENT
  ACTIVE 40m 29s", "ADMIN ABUSE 04d 22h 40m 30s"), "INVITE FRIEND - each friend = 20 % cash boost", "PLAYTIME
  MILESTONES", a night clock, codes, rebirth [yt:BkxzjLDPwvM f1, f3; yt:rJQA6NVbAbA f2].
- The cluster's "best retainers" Vibe Place (D7 31), Room Simulator (26) and PrimeM (18) are hangout / RP islands
  the regex caught, **not** this format (tags "exploration, role playing") [api].

**Q3. Should the skill ever pitch this format?** Only in one of two named forms, never as the default:
- **(a) Spike (traffic, 1-2 weeks):** a one-verb title that rides a verb trending right now. Expect D1 5-15, D7 1-2,
  1.1-1.2 sessions/day [api: Eat, Drink, MECH, +1 SCP]. Only worth it if it can ship within days and the owner wants
  reach, not a lasting map. In practice the leaders here are near-copies of a Roblox game's name, look and loop; the
  skill must not pitch a 1:1 port (IP risk, [[roblox-method]] section 4).
- **(b) Lasting map:** the verb is the entry ticket to the collection-sim package (variable-outcome verb -> unit that
  earns $/s on your plot -> rebirth -> clocks and events). Floor seen at the survivors: D1 >= 25, D7 >= 10, sessions/day >= 1.7 (THROW FOOD,
  Kick a Lucky Rot, Break The Egg); the launch pass is [[design-gates]] gate 10 (persistent-sim row). Fit score of that package: 5-6 (Verse-heavy band, [[fortnite-fit]] 6.3), so it
  is pitched with the cost list.
- Never pitch a finish-line verb ("eat / drink / break 100 % of X").

---

## 1 One sentence

**Player's words:** "You throw food as far as you can, a better animal comes, it makes you money, you throw again."
(18 words) [yt:gTeLUykj5sI f1-f3; web:bloxodes guide]

**Title pattern of the leaders:** `<VERB> <OBJECT> FOR <COLLECTIBLE>` in caps (THROW FOOD FOR ANIMALS, Shoot Arrows For
Animals, SKI JUMP FOR ANIMALS, KICK FOOD FOR ANIMALS, Throw Keys For Cars), or `+1 <THING> EVOLUTION` / `<THING>
EVOLUTION` (SCP EVOLUTION, +1 RAGDOLL EVOLUTION, +1 Drill Evolution), or `<VERB> THE <HUGE THING>` (Eat the Ice
Cream, Drink The Ocean, BREAK THE MOUNTAIN). Title-word check [api, `fn_platform.py words`]:
"for animals" 7 islands >= 1,000/day, median D1 **23**; "evolution" 29, median D1 13; "+1" 45 (was 42; corrected by skeptic), median D1 13;
"throw" 4, D1 19; "break" 7, D1 23 (was 5; corrected by skeptic); "eat" 1 (D1 5); "drink" 1 (D1 6). Event suffixes in titles: "(Pirates Event)",
"PIRATE EVENT", "[ADVENTURE]", "[EGGS]".

---

## 2 Reference islands

| code | title | creator | players/day | min/player/day | min/session | sessions/day | D1 | D7 | growth vs platform |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| 3347-8458-3151 | **THROW FOOD FOR ANIMALS** (study 1) | foad | 120,019 | 49.5 | 28.9 | 1.70 | 30 | 9 | x0.4 |
| 1126-8975-4118 | **SCP EVOLUTION** (study 2) | kirra | 62,653 | 34.0 | 26.5 | 1.31 | 30 | - (5 days) | x3,123 (new; trend 4,309.51 / 1.38) |
| 2118-2046-4129 | **Kick a Lucky Rot** (study 3) | hmos | 5,489 | 40.9 | 17.6 | 2.40 | 29 | 18 | x1.1 |
| 8440-2283-1538 | Break The Egg | smuti | 6,737 | 54.8 | 31.1 | 1.76 | 36 | 13 | x0.9 |
| 8082-6613-0855 | BREAK AND STEAL FOR ANIMALS | miniarcades | 1,022 | 37.8 | 27.4 | 1.38 | 23 | 11 | x1.2 |
| 8809-5211-4922 | Shoot Arrows For Animals (Pirates Event) | dab | 15,788 | 38.4 | 26.0 | 1.34 | 24 | 0 (1 day) | x43.6 |
| 2741-2095-6417 | SKI JUMP FOR ANIMALS | gako | 13,741 | 39.0 | 29.9 | 1.34 | 21 | 3 | x6.7 |
| 1679-1641-4012 | KICK FOOD FOR ANIMALS | gako | 4,511 | 35.9 | 24.9 | 1.44 | 25 | 4 | x0.55 |
| 1588-2673-2130 | BAT FOOD FOR ANIMALS! | extremstudios | 2,538 | 34.7 | 25.8 | 1.40 | 23 | 5 | x0.25 |
| 3839-6909-9802 | Throw Keys For Cars (new) | topostudios | 2,727 | 38.7 | 32.0 | 1.43 | - | - | new (2 days) |
| 2614-5583-6181 | BREAK THE MOUNTAIN | palmito78 | 35,907 | 25.0 | 21.3 | 1.13 | 13 | 2 | x22.2 |
| 1851-7339-4722 | Eat the Ice Cream | sara1995 | 42,489 | 15.2 | 12.3 | 1.14 | 5 | 1 | x44.4 |
| 1961-0471-7062 | Drink The Ocean | freezy | 26,766 | 18.8 | 16.7 | 1.14 | 6 | 2 | x9.8 |
| 3326-2952-3371 | NUKE YOUR CITY | bkz.fn | 21,920 | 33.6 | 26.8 | 1.28 | 16 | 2 | x10.7 |
| 7187-9853-0108 | +1 MECH EVOLUTION | elmonchito | 14,209 | 17.2 | 15.4 | 1.10 | 7 | - | x15.4 |
| 2888-5155-4061 | +1 SCP Evolution | ripstu | 9,717 | 21.7 | 19.3 | 1.19 | 10 | 0 | x3.6 |
| 0802-4239-6826 | +1 ANIMAL MOG[ADVENTURE] | jomap | 23,452 | 22.3 | 15.5 | 1.45 | 14 | 3 | x0.2 |
| 6563-6623-3767 | +1 RAGDOLL EVOLUTION | mapman | 20,329 | 18.7 | 16.0 | 1.18 | 10 | 1 | x0.7 |
| 9821-7888-3528 | +1 Drill Evolution | larpstudios | 15,762 | 43.6 | 32.2 | 1.22 | 12 | 3 | x0.14 |
| 2137-4009-1603 | +1 Anime Fruit Evolution | nitromaps | 16,378 | 42.4 | 30.9 | 1.36 | 18 | 2 | x0.57 |
| 2707-4821-1957 | Bug Evolution (new) | ripsti | 8,077 | 29.1 | 25.2 | 1.20 | 0 / 24 day-2 | - | new |
| 7531-9676-3156 | +1 Baddie Evolution (new) | ripsti | 4,321 | 23.2 | 19.6 | 1.19 | 12 | - | x8.4 |

All [api]; creators from `islands.jsonl`; all built in UEFN.

**Study first:**
1. **THROW FOOD FOR ANIMALS** - the only pure one-verb sim at scale with a real floor (D1 rising to 38 %, D7 8-10 %,
   1.70 sessions/day). Study the verb-as-roll (meter -> lane -> zone -> rarity) and the pen that earns $/s.
2. **Kick a Lucky Rot** - the highest D7 (18) and sessions/day (2.40) of any verb-titled island (unverified superlative:
   checked only against the 22 islands of the table): shows what the verb needs behind it (brainrot units with $/s and
   levels, "MANAGE BRAINROT" prompt, a boost-timer grid bottom-right, KICK CUP 02m:00s; "sell menu" not seen)
   [yt:rJQA6NVbAbA f2]. Note: f2 carries a streamer face-cam at the left, so HUD counts from it are not clean.
3. **SCP EVOLUTION** - the "+1 / evolution" family done well: Power number, stage bosses with a recommended power,
   eggs with odds, rebirth and prestige, auto toggles, and visible version bumps (5 -> 8 in about a day)
   [yt:qkhhbPKN0wk f2, C-1mzLnr8DA f1]. Its D7 is not measured yet: study the loop, not the retention claim.

---

## 3 First 60 seconds (THROW FOOD FOR ANIMALS, Fortnite)

What the evidence shows (order from tutorial texts; no timings measurable from mid-video frames; the order of the two
tutorial pills is (guess): 1DRdbXMdXYY shows "go to the throw area" and gTeLUykj5sI f1 shows "train at your bar" in
different videos, never in sequence):
1. Spawn in the hub: a flat green checker field with pens and fences, a "Food Shop - Buy better food!" stall, an
   "Equip Best" stand, a training pull-up bar (unverified: no bar visible in gTeLUykj5sI f1; the tutorial text only
   says "your bar"), a "Codes" pinpad (seen in fqc1CBYoZnE f2, 1DRdbXMdXYY f1); the lane entrance is at one end [yt:gTeLUykj5sI f1;
   fqc1CBYoZnE f2]. Hotbar slot 1 already holds the food item (paw icon, "USE") [yt:gTeLUykj5sI f1].
2. Tutorial pill top-centre: **"GO TO THE THROW AREA AND THROW YOUR FOOD"** [yt:1DRdbXMdXYY f1, f2].
3. At the throw spot: a vertical power meter (0-20) appears, press to stop it, "PERFECT!" / "+20 POWER", red
   "CANCEL" [yt:gTeLUykj5sI f2]. Roblox guide: meter 0-20, tap near 20 to throw farthest; first food (carrot) is free
   [web:bloxodes guide].
4. Camera follows the food down a straight lane; the zone name and luck multiplier hang over the lane ("X1.85 LUCK -
   Forest") [yt:fqc1CBYoZnE f3]. HUD is hidden during the flight [yt:gTeLUykj5sI f3].
5. An animal comes to eat it and is added to the collection (not seen as a frame; [web:fortnite.com @ibralol listing
   via search] says the farther it lands, the rarer the animal).
6. Second tutorial step: **"TRAIN AT YOUR BAR TO GAIN 3 LEVELS"** [yt:gTeLUykj5sI f1] - the pull-up bar raises
   Strength (the "23" next to the arm icon), which raises throw power.

First screen: the hub, not the lane. Seconds to first real action: **not measured**; (guess) <= 15 s, because slot 1
already holds the food and the first instruction points to one place.

SCP EVOLUTION first screen (from frames): a training hall of punch dummies with "+28" numbers; the player avatar is a
small SCP-like creature; "Level 8 128/624" and "816 Power" (was 818) top-centre [yt:C-1mzLnr8DA f1]. Eat the Ice Cream: first
person with a spoon; ilnan2vHt68 f1 is a shop interior with an EXIT door (not the mountain), and it is a
tablet / touch-control capture (touch buttons on the right) [yt:ilnan2vHt68 f1; f3 not rechecked; 96xwrzIA_lA f1 is a Fortnite lobby, rejected].

---

## 4 Core loop and rules

**THROW FOOD FOR ANIMALS**
- Verbs: walk, interact (train on bar, buy food, equip, place animal, enter code), time a press (meter).
- Loop: train (Strength up) -> throw (meter, distance, zone, luck) -> animal -> place in pen (earns $/s, also offline)
  -> buy better food / bar upgrade / pen slots -> throw farther [web:bloxodes guide; yt:fqc1CBYoZnE f2-f3].
  Food price ladder (Roblox original; step ratios x5, x27, x5, x10, x5, not a flat x5-x10; not seen in Fortnite):
  carrot free, apple $30, banana $150, toast $4K, orange $20K, pear $200K,
  cheese $1M; each pen upgrade +2 slots; completing a biome's Index pays cash [web:bloxodes guide]. Fortnite sign
  "10 > 12 $40.0M" matches the +2 rule [yt:fqc1CBYoZnE f2].
- Loop length: one throw is a meter press plus a flight; **not measured** (guess 8-15 s).
- Win condition: none; long goals are rarer animals, farther zones (Forest ... Cursed Carnival in the Roblox version
  [yt:xt8pE7LQows thumb]), Index completion, leaderboard (Strength / Animals / Cash) [yt:gTeLUykj5sI f1].
- Respawn: no damage seen. Between rounds: no rounds.
- What keeps weak players in: no fail state; even a bad throw yields an animal; income runs while away; luck
  multipliers make a weak throw occasionally great ("1 in 62,960" pop in the Roblox clip [yt:xt8pE7LQows f3]).
- Learning: two tutorial pills top-centre, one instruction each [yt:1DRdbXMdXYY f1; gTeLUykj5sI f1].

**SCP EVOLUTION (+1 / evolution family)**
- Verb: click / punch (with "Auto" and "Auto click" toggles in the button bar) [yt:C-1mzLnr8DA f1].
- Loop ("Rebirth To Level Up!" pill not seen in C-1mzLnr8DA f1/f3 or qkhhbPKN0wk f2/f3: unverified): punch dummies -> Power -> Level bar -> "Rebirth To Level Up!" -> stage bosses with "Recommended Power"
  -> eggs (CLASS-D, SECURITY; odds row 40/30/15/10/4 %) -> pets multiply Power -> prestige [yt:C-1mzLnr8DA f2-f3;
  qkhhbPKN0wk f2-f3]. Boss hits show "-40.6M" in the world [yt:qkhhbPKN0wk f2].
- "+1" means the stat climbs by one per click / second (title convention; guess from the genre).
- Weak players: auto-click, so the loop runs without skill.

**Losers' loops**
- Eat the Ice Cream: scoop with a spoon (hand / spoon / mixer / bomb tools in a 4-5 slot bar), scoops -> money ->
  tools / hats; "BRAIN FREEZE" meter fills, then you sit at a fireplace "Warming up"; a server-wide "MOUNTAIN EATEN %"
  bar; a day / night bar [yt:96xwrzIA_lA thumb, f2, f3; ilnan2vHt68 f1-f3]. Once the mountain is gone the game is done
  (guess from the 100 % bar; weak: the bar reads 71.8 % in 96xwrzIA_lA thumb but 3.7 % in ilnan2vHt68 f1, so it is
  per server and probably resets; no frame shows 100 % or what happens then).
- BREAK THE MOUNTAIN: hit with tools (hammer, drill vehicles in a tool shop, "BOMB PACK"), carry capacity bar
  "$16 / $400", sell, world progress "5.9K / 50K" [yt:1oDnPqiOYdI thumb, f1, f3]. A mining sim with a fixed world goal.

---

## 5 Layout and look

**THROW FOOD FOR ANIMALS** (from frames; sizes are guesses, marked)
- Shape: a walled rectangular hub with the pens around the edge, and one long straight **throw lane** leaving it,
  walls on both sides, a white centre line, distance stripes across it, zone props per biome (trees, cacti, rocks)
  [yt:gTeLUykj5sI f3; vLMO3gqUh2U f3]. (guess) hub about 8 x 8 tiles of 512 cm (~40 m); lane 3-4 tiles wide and
  20+ tiles long per zone - the lane recedes to a vanishing point in every flight frame.
- Spawn: hub centre; pens, shop, bar and pinpad within a few seconds' walk (guess).
- Prop density: low in the hub (fences, stalls, signs); medium in the lane (zone dressing on the banks).
- Palette (read from frames): grass green #01a800 / #009c00, checker wall orange-brown #724703 with lighter squares
  ~#c8782a, fence dark brown #571d11, sky #a2cde0, lane white #fefefc. Voxel / "Minecraft-like" blocks, flat
  unlit-looking colours, checkerboard on every big surface [yt:gTeLUykj5sI f1, f3].
- Sky and light: bright midday, blue sky with a few clouds, no fog.
- 160 px thumbnail recognisability: a giant **rainbow** creature (gorilla) + a thrown food item with a white arc + a
  rarity number "1 IN 999B" on the orange checker wall [yt:gTeLUykj5sI thumb]. The look is lifted almost 1:1 from the
  Roblox original (same checker walls and green field [yt:mLIoQxy2TP4 thumb, f1]).

**SCP EVOLUTION**: indoor facility hall, lavender-grey tiles #a19ba5 / #b9aebc, yellow-black hazard stripes, red
accents #9c1501; rows of dummies on coloured pads; slides and props in the background; voxel creatures
[yt:C-1mzLnr8DA f1-f3]. Thumbnail: three photo-real creepy creatures "DANGER 1 / 50 / 999" with a Fortnite Fishstick
running away [yt:C-1mzLnr8DA thumb].

**Eat the Ice Cream**: a pastel snow valley, giant soft-serve mountain (pink #c998b8, snow white #f0e9f0), sky
#5a97c4, low-poly ice cliffs, a wooden shop with TOOLS / HATS / EXIT signs [yt:96xwrzIA_lA thumb, f3].

**BREAK THE MOUNTAIN**: low-poly green hill, pine trees, log-cabin shops ("TOOL SHOP"), yellow-black machines, a grey
mountain behind [yt:1oDnPqiOYdI thumb, f3].

---

## 6 HUD

THROW FOOD FOR ANIMALS, measured on [yt:gTeLUykj5sI f1] (1280x720) and [yt:fqc1CBYoZnE f1, f3]:

| element | 3x3 position | size (% H) | native / custom | text |
|---|---|---|---|---|
| Strength counter | bottom-left | 3 % | custom | arm icon + "23" |
| Cash + income rate | bottom-left | 3.5 % (hero number) | custom | "$9.90K +$563" |
| Boost badges (2x VIP, 2x) | bottom-left | 3.5 % | custom | icons |
| Button column (4: index book, shop, strength, settings) with key glyph | middle-left | 7 % each, 34 % total | custom | key "ctrl + 1" under the stack |
| Hotbar, 6 slots, slot 1 = food | bottom-centre | 7.5 %, 30 % W | custom | "USE" |
| Leaderboard (5 rows) | top-right | 11 %, 27 % W | custom | "# Player Name / Strength / Animals / Cash" |
| "SUPPORT! FAVORITE & RECOMMEND" banner | top-centre | 5.5 % | custom | text |
| Island name + code pill | top-centre (small, above the banner) | ~2 % | custom | "ThrowFoodForAnimals 3347-8458-3151" [yt:vLMO3gqUh2U f2] |
| Level + XP bar (seen later) | top-left | 3 %, 12 % W | custom | "LVL 38 76,565 XP TO LVL 39" [yt:fqc1CBYoZnE f3] |
| Tutorial pill (transient) | top-centre | 7.5 %, 43 % W | custom | one instruction |
| Power meter (transient, during throw) | **centre** | ~36 % | custom | "PERFECT!", "+20 POWER", red CANCEL |
| Native: health, minimap, build bar, quickbar, resources | - | - | **hidden** | - |

Custom persistent groups: 6 (bottom-left stack, button column, hotbar, leaderboard, support banner + code, XP bar),
about 18 items. During the lane flight the whole HUD is hidden [yt:gTeLUykj5sI f3].

Other islands (custom groups, persistent):
- SCP EVOLUTION: 7 groups / ~25 items - Level + XP bar + Power top-centre with the code and "version N" in tiny text
  above it; leaderboard top-right (5 rows, ~13 % H, 22 % W); boosts and counters middle-left (x5, x8, x12, trophies,
  rebirths); custom health bar "100/100" bottom-left; 8-button bar bottom-centre (Auto, Click, Shop, Rebirth, Pets,
  Prestige, Free, Auto; ~8 % H, 30 % W, OFF toggles); "SPECIAL" button bottom-right. Transient: "Stage 13 /
  Recommended Power: 200B" across the centre (measured by skeptic in qkhhbPKN0wk f3: about 65 % H, text from y 8 % to 75 %, not ~35 %; it covers the player and the level bar) and "Rebirth To Level Up!" pill (unverified) [yt:C-1mzLnr8DA f1-f3;
  qkhhbPKN0wk f2-f3].
- Eat the Ice Cream: 5 groups - "MOUNTAIN EATEN 71.8 %" pill top-centre (~5 % H); day / night bar top-right; scoops,
  money, BRAIN FREEZE bar stacked bottom-left (~4.5 % H each); 4-5 slot tool bar bottom-centre (~9 % H); clock
  "23:42" / "05:51" / "03:19" bottom-right (called "playtime" before; function unknown, (guess) a round or event timer:
  the values differ in every frame); "Close" button top-right while warming up, so the warm-up may be skippable
  [yt:96xwrzIA_lA thumb, f2; ilnan2vHt68 f1].
- Break The Egg (retainer): 8+ groups - event block top-left (event + "ADMIN ABUSE" countdown), invite-boost and
  rebirth as world signs, leaderboard top-right, "PLAYTIME MILESTONES" panel right, key hints middle-left (Inventory /
  Use / Next / Previous), multiplier + strength + cash + slots bottom-left (cash ~5 % H), hotbar with units' $/s
  bottom-centre, "NIGHT IN 5:05" bottom-right, transient "Code reward: Kangaroo" / "Unlocked Clock!" bottom-centre
  [yt:BkxzjLDPwvM f1-f3].

**Budget check** ([[hud-budget]] rule 1: sim <= 8 groups, <= 20 items): THROW FOOD (6 / ~18) and Eat the Ice Cream
(5) are inside; SCP EVOLUTION (7 / ~25) and Break The Egg (8+ / ~30) are over on items. HUD load does not separate
winners from losers here either (Eat the Ice Cream has the leanest HUD and the worst D1).

**Corrections to the budget:**
1. Rule 2 (centre box empty) needs an exception: **the core verb's own timing meter may sit in the centre while the
   verb is being performed**, then vanish (THROW FOOD's meter, ~36 % H) [yt:gTeLUykj5sI f2]. Same for a stage /
   boss banner of <= 2 s (guess on duration).
2. A **flight / result camera with the HUD hidden** is part of the loop in throw sims [yt:gTeLUykj5sI f3]; the budget
   should say "hide the HUD during the payoff shot".
3. (skeptic) Break The Egg's "PLAYTIME MILESTONES" panel and 5 timers on screen contradict [[hud-budget]] rule 12
   (no permanent "play for N minutes" panel; playtime rewards belong on a lobby board) and its 8-group budget (38
   items only for event-driven sims). The report listed them as retainer traits without noting the conflict; the
   retention link is correlation (Break The Egg D7 13), not proof that the panel works. THROW FOOD's HUD also has a
   fifth custom counter (orb "0" above Strength in vLMO3gqUh2U f1).
4. A "SUPPORT! FAVORITE & RECOMMEND" banner appears permanently top-centre in THROW FOOD [yt:gTeLUykj5sI f1]: that is
   a meme-ad element that rule 12 would cut; it did not stop 120K/day, but it is not evidence for it either.

---

## 7 Speed

| item | value | evidence |
|---|---|---|
| Time to first action | not measured; (guess) <= 15 s, food pre-equipped in slot 1 | [yt:gTeLUykj5sI f1] |
| One throw (meter + flight) | not measured; (guess) 8-15 s | - |
| Rounds / between rounds | none | - |
| Respawn | not seen | - |
| Reward cadence | every throw yields an animal (guess from listing); income ticks per second ("+$563", "$/s" labels) | [yt:gTeLUykj5sI f1; vLMO3gqUh2U f1] |
| Training cadence | 1 rep -> XP -> Strength; tutorial asks for 3 levels | [yt:gTeLUykj5sI f1; web:bloxodes] |
| SCP EVOLUTION hit cadence | number pops "+28" / "+57" per punch on several dummies at once | [yt:C-1mzLnr8DA f1-f2] |
| Eat the Ice Cream gating | BRAIN FREEZE 0-100 % -> forced warm-up at fireplace | [yt:96xwrzIA_lA f2] |
| Events per minute | not measured | - |
| Minutes per session / sessions per day [api] | THROW FOOD 28.9 / 1.70; SCP EVOLUTION 26.5 / 1.31; Kick a Lucky Rot 17.6 / **2.40**; Break The Egg 31.1 / 1.76; Eat the Ice Cream 12.3 / 1.14; Drink The Ocean 16.7 / 1.14; BREAK THE MOUNTAIN 21.3 / 1.13; +1 MECH 15.4 / 1.10 | [api] |

Read: the losers have **short sessions and no second session** (1.10-1.14/day). The retainers' advantage is not
longer sessions (Kick a Lucky Rot's are short, 17.6 min) but more of them (2.40/day): clocks and offline income bring
the player back.

**To stopwatch later:** join -> first throw; meter cycle time (0 -> 20 -> 0); flight length per zone; animal arrival
after landing; time to the first pen placement; minutes to the first food purchase and the first pen upgrade; income
per second at 1 / 5 / 15 min; Eat the Ice Cream brain-freeze fill and warm-up length; SCP EVOLUTION minutes to the
first rebirth; event clock lengths in Break The Egg / Kick a Lucky Rot.

---

## 8 Feedback and feel

- **Throw:** meter with a green top band, "PERFECT!" in green, "+20 POWER" pop, then a chase camera that rides the
  food down the lane - the payoff is a shot, not a number [yt:gTeLUykj5sI f2-f3]. The zone name and luck multiplier
  float in the world over the lane (not in the HUD) [yt:fqc1CBYoZnE f3].
- **Rarity:** the Roblox original shows a full-screen "1 in 62,960" rarity card with clover particles and a hidden
  name ("E___PSE DRAGO_") [yt:xt8pE7LQows f3]; the Fortnite version's rarity card was not seen (gap).
- **Collection:** animals stand in the hub / pens with name, rarity and "$/s" overhead labels (e.g. "Huge Cow Rare",
  small text reads about "$884.00/s" in GsjU3DrFSD8 f3, was "$504.00/s"; "Huge Horse $1.20M/s" in vLMO3gqUh2U f1;
  GsjU3DrFSD8 f1 shows no label); giant translucent "huge" variants dominate the hub [yt:vLMO3gqUh2U f1].
- **Codes:** a numeric PINPAD (no text input in Fortnite) -> "CODE REDEEMED!" with a reward tile "+100" Strength
  [yt:GsjU3DrFSD8 f2, f3].
- **Click sims:** cracked-dummy bursts with stone debris, number pops, big negative numbers on bosses
  [yt:C-1mzLnr8DA f1; qkhhbPKN0wk f2].
- Sound: not observable from frames; titles say nothing about sound.
- Camera: third person in the hub; scripted chase camera for the throw (THROW FOOD); first person with a held spoon
  (Eat the Ice Cream) [yt:ilnan2vHt68 f1].
- Why THROW FOOD feels fast: every press produces a visible flight and a creature (guess); why Eat the Ice Cream
  feels slow: a progress bar that moves 0.1 % per scoop and a forced warm-up (guess from frames).

---

## 9 Meta and come-back

| system | THROW FOOD | SCP EVOLUTION | Eat the Ice Cream | Break The Egg / Kick a Lucky Rot (retainers) |
|---|---|---|---|---|
| Saves | collection + pens persist, offline income [web:bloxodes] | Level, Power, pets (guess) | not seen | plots, units, rebirths [yt:BkxzjLDPwvM f1] |
| Ranks / boards | leaderboard top-right (HUD) | leaderboard top-right (HUD) | none seen | leaderboard top-right |
| Quests | 2-step tutorial pills | "Rebirth To Level Up!" | none seen | PLAYTIME MILESTONES (HUD panel right) |
| Shops | Food Shop, Equip Best, pen upgrades (world stalls / signs) | Shop, Pets, eggs on pedestals (button bar + world) | TOOLS / HATS shops (world) | Trail Shop, Sell Shop, Rebirth (world signs) |
| Codes | PINPAD in world, weekly codes videos | not seen | not seen | PINPAD (both) [yt:BkxzjLDPwvM f2; 13Dx7St1cCY f2] |
| Events / clocks | not seen in Fortnite frames; Roblox has Admin Abuse, Thanksgiving, Deep Freeze [web:bloxodes links; yt:efs6pVYxkCA title] | not seen | day / night bar | "TOXIC EVENT ACTIVE 40m 29s", "ADMIN ABUSE 04d 22h", "MUERTOS EVENT", "NIGHT IN 5:05", "KICK CUP 02m:00s" |
| Social | leaderboard | leaderboard | shared mountain % | "INVITE FRIEND - each friend = 20 % cash boost" (world sign) |
| Monetization seen | "2x VIP" and "2x" badges bottom-left (guess: paid boosts) [yt:gTeLUykj5sI f1] | "Free" button (free reward) | none seen | not seen |
| Update rhythm | weekly code videos ("ALL+4 NEW SECRET CODES", 7 days old; "ALL NEW" 1 day old) | "version 5" -> "version 8" in the code watermark between videos 2 days and 23 h old | not found | Break The Egg: "MUERTOS ADMIN EVENT" (1 month ago) -> "TOXIC EVENT" (2 weeks ago) -> "ATLANTIC EVENT" (8 days ago) in video titles [yt:jUTiR3_4sZs, BkxzjLDPwvM, OHO0Zf2tV5c] |

Where things live: progression numbers in the HUD; prices, rates, upgrades, events and invites on world signs;
codes on a world pinpad.

---

## 10 How it gets clipped

| format | examples (views) | island code visible? |
|---|---|---|
| (skeptic: all view counts, ages and lengths in this table are unverified; the saved meta files of the frame pulls hold only HTTP 429 errors, so none can be re-checked here) Fortnite "secret codes" long-form (1:40-4:16) | THROW FOOD: gTeLUykj5sI 11,975; fqc1CBYoZnE 6,812; aPJHzVvpxUc 1,185; vLMO3gqUh2U 181. Break The Egg: jUTiR3_4sZs 3,438; BkxzjLDPwvM 2,606; OHO0Zf2tV5c 355 | yes, the island's own name + code pill top-centre [yt:vLMO3gqUh2U f2; fqc1CBYoZnE f1] |
| Fortnite codes Shorts | THROW FOOD: 1DRdbXMdXYY 25K; iFu3zIoFUEw 11K; o1V3Qf1cXxQ 11K; 0YJTX1BNYeY 3.9K; GsjU3DrFSD8 123 (code in title). Kick a Lucky Rot: g1NQAQKSDd0 72K; 13Dx7St1cCY 65K; R8kQbJpJ_cw 29K. Break The Egg: hi_AAAaKPRg 13K; YzHe4pQ1LIs 8.9K | code pill small at top; "NEW 4 CODES TODAY" overlay [yt:1DRdbXMdXYY thumb] |
| Fortnite gameplay long-form | SCP EVOLUTION: C-1mzLnr8DA 9 views; qkhhbPKN0wk 119; Eat the Ice Cream: ilnan2vHt68 17; 96xwrzIA_lA 6; BREAK THE MOUNTAIN: 1oDnPqiOYdI 0 | yes (SCP: "kirra 1126-8975-4118 version 8") |
| **Roblox original**, long-form | Throw Food For Animals: SSundee mLIoQxy2TP4 974,406; Silver kpIGYga6rj8 942,254; Dash Roblox tSGzOTTeyPE 415,353; BachaBlox 356,285; SkellyBlox 288,389; Vindooly 217,812; peach plays 123,197. Eat the Ice Cream (Roblox): Techy Plays 656,587; OTTER 459,021; WhykuPlays 343,262. +1 Mech Evolution (Roblox): ShadBlox 65,996; WhykuPlays 34,287 | - |
| **Roblox original**, Shorts | xt8pE7LQows 1.5M ("BIGGEST INFINITE THROW"); Wc7xQMB9fWk 1.3M; nX0uWygmsHs 40K ("MAX STRENGTH") | - |

Patterns:
- **Fortnite clips of this format are codes videos** (a numeric pinpad on screen, "ALL NEW SECRET CODES" title), not
  gameplay highlights. Their reach is 0.1-72K, i.e. 1-2 orders of magnitude below the Roblox original's clips.
- The Fortnite island's discovery traffic most likely comes from players searching the **Roblox title** that YouTube
  made famous (guess, supported by: identical titles, the Fortnite spike lagging the Roblox video wave by 1-3 weeks,
  and almost no Fortnite gameplay videos).
- Thumbnails: one giant creature (rainbow gorilla, rainbow dragon, creepy SCP faces), a rarity number ("1 IN 999B",
  "DANGER 999", "1 in 250"), a mascot or Fishstick reacting, and the verb drawn as an arc or a swing
  [yt:gTeLUykj5sI thumb; C-1mzLnr8DA thumb; BkxzjLDPwvM thumb; 0qDJ4Gdcf9M thumb: "NOOB -> GOAT" rarity ladder
  COMMON...OG with "$1.97QI+/s LVL 50"].
- Roblox clip hooks: "HOUR 1 -> HOUR 24", "NOOB to PRO", "I got to the ending", "biggest infinite throw", rarity cards
  [yt:oWgwgRLCVuY thumb; xt8pE7LQows f3].

---

## 11 Winners vs losers inside the cluster

1. **Roll vs finish line.** Winners: each repeat of the verb draws a random, tiered outcome (distance zone x luck ->
   rarity; egg odds; boss stage). Losers: the verb fills a shared bar to 100 % (MOUNTAIN EATEN %, WORLD 1 5.9K / 50K).
   Numbers: THROW FOOD D1 30 / D7 9 / 1.70 sessions vs Eat the Ice Cream 5 / 1 / 1.14 and BREAK THE MOUNTAIN 13 / 2 /
   1.13 [api; frames in 0 Q1].
2. **The outcome must be an owned, earning unit.** THROW FOOD animals earn $/s in pens, offline too; Kick a Lucky Rot
   and Break The Egg units sit on plots with $/s and levels. Eat the Ice Cream and Drink The Ocean convert the verb
   into a bar and a currency only. Daily D1 of THROW FOOD climbed 26 -> 38 % while players halved; Eat the Ice Cream
   stayed 3-7 % every day of its spike [api daily].
3. **Clocks and social multipliers make the second session.** Kick a Lucky Rot (2.40 sessions/day, D7 18) and Break
   The Egg (1.76, D7 13) show event countdowns, admin-abuse timers, night clocks, playtime milestones and an invite
   boost; none of the six lead-question islands show more than a day / night bar [yt:BkxzjLDPwvM f1-f3;
   rJQA6NVbAbA f2; 96xwrzIA_lA thumb]. THROW FOOD (1.70) sits between: offline income, no clocks seen in Fortnite.
4. **A gate that stops the verb kills sessions.** Eat the Ice Cream's BRAIN FREEZE forces a warm-up wait
   [yt:96xwrzIA_lA f2]; its 12.3 min/session is the shortest of all cluster leaders [api].
5. **Codes as a weekly reason to come back - and the only Fortnite clip channel.** THROW FOOD, Kick a Lucky Rot and
   Break The Egg have a world pinpad and a stream of "new codes" videos and Shorts (up to 72K views); none was found
   for Eat / Drink / MECH / BREAK THE MOUNTAIN [section 10].
6. **Visible, frequent updates.** SCP EVOLUTION shows version 5 -> 8 within about a day; Break The Egg changes its
   event every 2-3 weeks [section 9]. Losers: no version or event found.
7. **The spike is not the signal.** +1 ANIMAL MOG went 38.1K -> 6.4K in 7 days with D1 11-20 %; +1 Drill Evolution
   32.7K -> 2.4K; +1 RAGDOLL 38.0K -> 13.5K [api daily]. Spikes of x10-x60 happen to winners and losers alike
   (growth column, section 2). Judge a format by D1 on days 3-7 of the spike, not by day-1 players.
8. **"For animals" beats "evolution" and "eat / drink".** Median D1 of >= 1,000/day islands: "for animals" 23,
   "evolution" 13, "+1" 13, "eat" 5, "drink" 6 [api words]. The "for animals" family wraps the verb in a collection
   (animals) by its very title; the "+1 evolution" family is a stat counter with a skin.
9. **What failed variants removed or added:** KICK FOOD / BAT FOOD / SKI JUMP / Shoot Arrows "for animals" keep D1
   21-25 but D7 only 0-5 [api] - same verb-to-collection core, smaller scale and (guess) fewer updates and no event
   layer; NUKE YOUR CITY (D1 16 / D7 2) adds destruction spectacle without a collection; +1 MECH / +1 SCP copies (D1
   7-10) keep the "+1" counter and drop the stage / egg / rebirth depth that SCP EVOLUTION shows.

---

## 12 Blueprint for the skill

**(a) Rules (only for form (b), the lasting map; form (a) spike is an owner decision, see 0 Q3)**
1. Write the loop as `verb -> random tiered outcome -> owned unit that earns per second -> upgrade -> verb`; if any
   arrow is missing, do not build (THROW FOOD D1 30 vs Eat the Ice Cream 5).
2. Each verb press must produce a result within 15 s (guess threshold; stopwatch THROW FOOD before fixing it).
3. Give the verb 3-5 outcome tiers driven by skill (meter 0-20) **and** luck (zone multiplier), so a weak throw can
   still roll high.
4. Show the outcome as a payoff shot: hide the HUD and follow the object for the flight [yt:gTeLUykj5sI f3].
5. Units live on the player's plot with an overhead label `name / rarity / $ per s`; pen slots grow by 2 per upgrade
   ("start at about 10" is unverified: the "10 > 12" sign is a next-upgrade price, $40.0M) [yt:fqc1CBYoZnE f2;
   web:bloxodes].
6. Income runs offline; say so on a world sign at the pen. (Roblox guide only; not seen in Fortnite. Needs Verse
   persistence: 4 maps x 256 KB per player, [[fortnite-fit]] persistence row; offline accrual itself is a guess.)
7. Price ladder steps are x5 to x27 per food tier (free, 30, 150, 4K, 20K, 200K, 1M in the Roblox reference: x5, x27,
   x5, x10, x5), so "x5-x10" was too tight; take it as a (guess) [web:bloxodes].
8. Ship with at least 2 clocks visible from the hub (event countdown, night / day or restock) - the retainers show
   3-4; the losers 0-1 [section 11.3]. (guess as a cause: n = 2 retainers, correlation only; THROW FOOD has D7 9
   and 1.70 sessions with no clock seen. Consistent with [[roblox-method]] gate 9: two clocks, <= 1 h and >= 1 day.)
9. Add a world PINPAD for numeric codes and publish 3-5 new codes per week (the codes video is the format's only
   Fortnite clip channel, up to 72K views per Short).
10. Bump a visible version or event every 1-3 weeks (SCP EVOLUTION v5 -> v8; Break The Egg event every 2-3 weeks).
11. HUD: <= 6 custom groups, hero cash 3.5-5 % H bottom-left, hotbar <= 6 slots bottom-centre, leaderboard top-right
    <= 5 rows; the verb meter may use the centre only while the verb runs.
    CONFLICTS: [[hud-budget]] rule 5 gives a sim hero number 5-6.5 % H (this report measured 3.5 % in THROW FOOD, so
    it is the lower, observed value); [[fortnite-fit]] says the native hotbar has 5 real slots (THROW FOOD draws 6
    custom slots with one item: it is custom UI, so the "<= 6" is not a native fact; [[hud-budget]] rule 8 allows
    <= 10); [[hud-budget]] rule 2 forbids anything persistent in the centre box, and the exception here is the
    report's own proposal (single frame gTeLUykj5sI f2), not a v3 rule yet.
12. Tutorial: at most 2 one-line pills top-centre, the first one pointing to the verb spot; the verb item is
    pre-equipped in slot 1 [yt:1DRdbXMdXYY f1; gTeLUykj5sI f1].
13. Target metrics before calling it a success: D1 >= 25 on day 3-7, D7 >= 10, sessions/day >= 1.7 (THROW FOOD 1.70,
    Break The Egg 1.76, Kick a Lucky Rot 2.40).
    These are the observed floor of the three survivors here (D1 29-36, 1.70-2.40 sessions), not the launch pass.
    The pass is the launch bar of [[design-gates]] gate 10: inside the collection package the persistent-sim row
    (D1 >= 40 %, >= 2.0 sessions); THROW FOOD (1.70) and Break The Egg (1.76) would not pass it.
14. Put an invite multiplier (+20 % per friend in the reference) on a world sign near spawn, not in the HUD
    [yt:BkxzjLDPwvM f1].

**(b) NEVER**
1. Never a shared "eat / drink / break 100 % of X" bar as the goal (Eat 5/1, Drink 6/2, MOUNTAIN 13/2).
   (guess on cause: three islands, correlation only; Roblox-port quality, no update layer and no collection are
   confounded with the bar; the bar is per server and resets (71.8 % vs 3.7 %), so "finish line" is not proven.)
2. Never gate the verb with a forced wait (BRAIN FREEZE warm-up) in the first 10 minutes. (guess: the frame shows a
   "Close" button, so the wait may be skippable; the 12.3 min/session [api] is solid, the cause is not.)
3. Never a "+1 stat" counter with a skin and nothing to collect (+1 MECH D1 7, +1 SCP D1 10, +1 RAGDOLL D1 10).
4. Never port a Roblox title 1:1 (name, look, creature set): IP and duplicate-demotion risk ([[roblox-method]] 4).
5. Never judge success by the spike (x10-x60 growth happened to the worst islands too).
6. Never put a permanent "SUPPORT / FAVORITE" ad banner in the HUD (rule 12 of [[hud-budget]]).
7. Never pitch this format as a quick "viral" idea without naming which of the two forms it is and its target D7.
8. Never a text code field; Fortnite has no text input - numeric pinpad only (C3 = 0 in [[fortnite-fit]]).

**(c) The "one new word" slots**
- May change: the verb (throw, kick, shoot, bat, ski-jump, fish, toss: all appear with D1 19-25 [api]); the object
  (food, keys, arrows); the collectible family (animals, cars, creatures); the lane theme per zone; the event names.
- Must keep: the verb produces a tiered random result; the result is a unit that earns per second on your plot; a
  distance / stage ladder with named zones; a training stat that makes the verb stronger; codes; clocks.

**(d) Pitches**
- PASS: "Kick a snowball down a frozen lane; the farther zone it reaches, the rarer the penguin that rolls out to
  join your igloo pen and earn coins per second." (roll + owned earning unit + lane ladder)
- PASS: "Cast a fishing line with the native rod from your dock; distance and lure decide the rarity of the sea
  creature that fills your aquarium plot, with a weekly tide event." (native verb, roll, plot, clock)
- FAIL: "Drink the whole lake with a straw - the server shares one progress bar to 100 %." Reason: finish-line verb,
  nothing owned, no reason for a second session (Drink The Ocean D1 6 / D7 2, 1.14 sessions/day).

---

## 13 Fortnite fit

- Native verbs that carry it: walk + interact (train, buy, place, code), native fishing rod (Fish For Animals exists,
  945/day, D1 10 [api]), pickaxe / melee swing at props (BREAK / KICK variants), native movement for ski jump.
- Devices / Verse on top: power meter (Verse UI), the thrown object's flight and chase camera (Verse-moved prop +
  camera device; guess on implementation), animal spawn and rarity roll (Verse), pens with per-second income
  (Verse persistence), pinpad codes (Verse UI), leaderboard (Verse UI or native), day / event clocks (timer devices
  + Verse).
- Fit score for "THROW FOOD"-style as built, procedure of [[fortnite-fit]] 6.1:
  C1 core verb = **1** (timing a meter, then watching the flight; 8 of 10 s are walking + pressing),
  C2 frame = **1** (one sim economy package), C3 screen = **1** (a currency column + shop menus),
  C4 engine risk = **1** (one Verse-moved object per player per throw + many idle animals in pens),
  C5 proof = **1** (120,019 players/day) -> **FFS 5/10 (C1 1, C2 1, C3 1, C4 1, C5 1)**, lowest: the verb is a
  stand-in. Band 5-6: only as the collection-sim package with the cost list.
- Re-shaped variant (verb = native fishing rod cast or pickaxe swing at a native prop, rarity rolled on catch,
  plot income): C1 2, C2 1, C3 1, C4 2, C5 1 -> **FFS 7/10**, cost named: "one sim economy package".
- Click "+1 / evolution" sims (SCP EVOLUTION): C1 1 (auto-click), C2 1, C3 1 (8-button bar), C4 1 (avatar morphs /
  pets following), C5 1 -> **5/10**.
- Finish-line sims (Eat the Ice Cream): C1 2 (swing / interact), C2 1, C3 1, C4 2, C5 1 -> 7/10 - **fit is high and
  retention is the worst**: the fit score does not predict return; gate 11-style loop checks must sit beside it.

---

## 14 Gaps

- No timings: meter cycle, flight length, first-action time and reward cadence are not measured (frames only).
- Drink The Ocean (Fortnite) and +1 MECH EVOLUTION (Fortnite): no Fortnite gameplay video found; their loops are
  inferred from the title and the Roblox originals only (the "Drink the Ocean" long videos found are of unverified
  platform).
- Fortnite THROW FOOD's rarity card, events (if any), monetization details and the exact roll formula were not seen.
- Kick a Lucky Rot frames are 5 months old (the island has changed since); Break The Egg was seen in one 2-week-old
  video.
- Release dates, version counts and descriptions of the Fortnite islands: not available from the API; fortnite.com
  pages not reachable; web search found nothing for the exact Fortnite titles except one similar listing.

## Verification (skeptic, 2026-11-30)

**Checked.** All 22 [api] rows of section 2 with `fn_platform.py island` (players, mpp, m/play, p/pl, D1, D7, trend, days,
creator, UEFN) and the growth column (trend / 1.38); the daily series in `metrics.jsonl` behind the section 0 / 11 claims
(THROW FOOD D1 and players, Eat the Ice Cream, Break The Egg daily D7, ANIMAL MOG, Drill, RAGDOLL, SCP, Kick a Lucky Rot,
Shoot Arrows); the `words` title counts; the cluster header (82 islands >= 1,000, D7 median 2); Fish For Animals.
Frames opened (20): gTeLUykj5sI f1 f2 f3 thumb; fqc1CBYoZnE f2 f3; GsjU3DrFSD8 f1 f3; vLMO3gqUh2U f1 f3; 1DRdbXMdXYY f1;
96xwrzIA_lA f2 thumb; ilnan2vHt68 f1; BkxzjLDPwvM f1; C-1mzLnr8DA f1 f3; qkhhbPKN0wk f2 f3; 1oDnPqiOYdI f1 f2;
rJQA6NVbAbA f2; 0qDJ4Gdcf9M thumb.

**Confirmed.** All player, minutes, session, D1 and D7 figures in section 2; THROW FOOD D1 26-30 -> 37-38 % while players
175.5K -> 87.9K, daily D7 8-10; Eat the Ice Cream 0.6K -> 127.8K -> 64.5K with D1 3-7 %; Break The Egg daily D7 7 -> 17 (18
on the partial 30 Nov); +1 ANIMAL MOG 38.1K -> 6.4K, Drill 32.7K -> 2.4K, RAGDOLL 38.0K -> 13.5K; "for animals" 7 / D1 23,
"evolution" 29 / 13, "throw" 4 / 19, "eat" 1 / 5, "drink" 1 / 6; cluster 82 islands, D7 median 2; Fish For Animals 945/day, D1 10.
Frame facts: tutorial pills ("TRAIN AT YOUR BAR TO GAIN 3 LEVELS", "GO TO THE THROW AREA AND THROW YOUR FOOD"), 6-slot hotbar
with the paw item pre-equipped, 4-button column, bottom-left Strength + cash "$9.90K +$563", 5-row leaderboard, SUPPORT banner,
meter with "+20" / "PERFECT!" / CANCEL in the centre, chase-camera frames with "X2.33 LUCK Forest" and no HUD, "10 > 12 $40.0M"
sign, "Codes" pinpad and "CODE REDEEMED! +100", Warming up 66 % + BRAIN FREEZE, MOUNTAIN EATEN 71.8 %, 5.9K / 50K and
$16 / $400, SCP 8-button bar / "Stage 13 Recommended Power 200B" / egg odds 40-30-15-10-4 / "-40.6M", Break The Egg event timers,
INVITE FRIEND 20 %, PLAYTIME MILESTONES, NIGHT IN 5:05, NOOB -> GOAT rarity ladder thumbnail.

**Corrected (what -> what).**
- SCP EVOLUTION growth x3,127 -> x3,123 (4,309.51 / 1.38); minor.
- Title words: "break" 5 islands -> 7; "+1" 42 -> 45 (D1 medians unchanged).
- "818 Power" -> 816 Power (C-1mzLnr8DA f1).
- Stage banner "~35 % H" -> about 65 % H (qkhhbPKN0wk f3).
- "$504.00/s Huge Cow Rare [GsjU3DrFSD8 f1, f3]" -> about $884.00/s in f3 (small text); f1 shows only the pinpad.
- Q1.2 cited fqc1CBYoZnE f2 for "$/s labels" and offline income: that frame shows neither; $/s labels re-sourced to GsjU3DrFSD8 f3 /
  vLMO3gqUh2U f1; offline income is Roblox-guide only.
- ilnan2vHt68 f1 is a shop interior (EXIT door) on a touch-control capture, not "a spoon in front of the mountain".
- Price ladder "x5-x10 per tier" -> ratios are x5, x27, x5, x10, x5.
- Eat the Ice Cream clock called "playtime" -> function unknown (values 23:42 / 05:51 / 03:19), (guess) timer.

**Removed or marked unverified.** Pull-up bar in the hub (not visible in the cited frame); order of the two tutorial pills (two
different videos); "Rebirth To Level Up!" pill (not seen in the four SCP frames checked); pen slots "start at about 10" (sign is a
next-upgrade price); offline income in Fortnite; "game is done at 100 %" for Eat the Ice Cream (bar is 71.8 % in one video, 3.7 % in
another, so per server and resets); "forced wait" (a Close button is on screen); Kick a Lucky Rot "sell menu" and its superlative over
all verb-titled islands; every view count, age and length in section 10 (meta files hold only HTTP 429 errors) and the Roblox release date
and food prices (web, not re-fetched); the 18-word player sentence and the Roblox 0-20 meter text come from the web guide, only the
"+20" label is visible in the Fortnite frame. rJQA6NVbAbA f2 has a streamer face-cam, so its HUD is not clean.

**Conflicts with the v3 references (noted next to the rules).** (1) [[roblox-method]] gate: sims under D1 40 or 2 sessions/day failed,
while rule 13 targets D1 >= 25 / 1.7. (2) [[hud-budget]] rule 12 (no permanent playtime panel) vs Break The Egg's PLAYTIME MILESTONES
treated as a retainer trait; rule 1 budget (8 groups / 20 items, 38 for event sims) vs Break The Egg 8+ / ~30. (3) [[hud-budget]]
rule 2 (centre box empty) vs the report's meter exception, which rests on one frame. (4) [[fortnite-fit]]: native hotbar 5 slots vs
rule 11 "<= 6". (5) [[hud-budget]] rule 5 hero number 5-6.5 % H vs 3.5 % measured. Minor: platform-data.md shows D1 19 for Shoot Arrows /
SKI JUMP and 31 for THROW FOOD where the island call gives 24 / 21 / 30 (different rounding or window; report uses the island call).
Fit-score arithmetic (5, 7, 5, 7) adds up and matches the 5-6 band row.

**Trust: medium-high.** API numbers and the central frame claims hold; the causal story (roll vs finish line, clocks, codes) is
correlation over 3 survivors and 3 losers and should be read as a pattern, not a rule proven by evidence; Fortnite timings and
monetization remain not measured.
