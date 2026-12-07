# System blueprint: the grow / garden / farming simulator in Fortnite

> **Read when:** a "plant, wait, harvest, sell" idea is pitched (garden, farm, orchard, "Grow a ..."), or when weather
> and mutations are planned for any sim - after gates 1-3 (`SKILL.md`) and gate 7 ([[roblox-method]]). This file is a
> **delta on [[systems/collection-sim]]**: wherever a system is the same (profile, codes, leaderboard, weekly show,
> money rules) it links there and writes only what differs. The why of the skeleton is in [[formats/brainrot_sims]].
>
> Status: written 2026-12-03 from the platform snapshot of 23-29 Nov 2026 [api], the skill references, web guides on
> the Roblox original and 6 frames from two Fortnite farm islands. Numbers tagged **(default)** are start values to
> tune on a private code. Verse here is structure, not compiled code; names marked (verify in digest) were not seen in
> the references.

---

## 0. The one thing to understand first

**The bare garden loop does not retain on Fortnite. Growing retains only as the time engine of the persistent social
collection sim** (plot = base, crops = the collection with rarity and mutations, weather = the short clock).

| | Retains (D1 >= 30 and >= 1.8 sessions / player / day; this table's own cut, looser than the launch gate of D1 >= 40 and 2.0 in §8) | Near | Does not retain |
|---|---|---|---|
| Islands | GROW THE BRAINROT 55,317 / day, D1 66 / D7 66, 3.80, 215.5 min; FRUITS VS BRAINROTS 7,074, 46 / 35, 3.27; Farm Simulator (aokgames) 574, 57 / 40, 2.11, 158.1 min; Jump For Plants 302, 40 / 15, 1.99 | Go Garden (sypherpk) 1,759, 34 / 21, 1.75; GROW YOUR BRAINROT FARM 73, 39 / 29, 1.66 | Sprite Garden (Epic) 39,614, 14 / 9, 1.21, 11.1 min; CUT YOUR GRASS TYCOON 23,062, 9 / 2; BUILD A FARM [TYCOON] 13,878, 13 / 7; GARDEN VS BRAINROTS 422, 24 / 12; Grow Beanstalk for Eggs 365, 21 / 2; THROW A SEED 167-172, 14-22 / -; GROW A TREE 113, 17 / 7 |
| Literal "Grow a Garden" ports | - | - | GROW A GARDEN TYCOON 79 / day, D1 2 / D7 0; Grow a Garden [STEAL FRUITS] 72, 6 / 0; GROW A GARDEN 🐔 44, 1 / 0 |
| What exists | plot / pedestals that keep and show the collection; growth that finishes while away; a live event pill ("Gold Rush LIVE 9:34"), 2x boosts, storage caps (576 / 800, seen in frame f2), a collectible counter (2 / 10), tier zones, a server feed ("Legendary Silkworm spawned in town"); GROW: raid boss every ~15 min, fever, login stamp | the creator as performer (Go Garden's update Shorts reach 19-31K (verify: the video metadata read failed with HTTP 429, views not seen)) | a plot and a verb; one-off seasonal themes (Grow a Snowman 388, Grow A Christmas Tree 308 players a day: 2 days, no D1 yet) |

Sources: [api, fn_platform find / island, 23-29 Nov 2026]; Farm Simulator HUD [yt:jsv-hczxM_M f1,f2,f3]; Go Garden
[yt:WI1gLPb7zmA f2,f3; frames show a face-cam creator over a dense plot, title and channel not read (verify)]; GROW [[formats/brainrot_sims]] §2-3. Title words [api `words`]: "grow" 115 islands, 1 above
1,000 players a day; "garden" 185 / 2, median D1 24; "farm" 797 / 4, median D1 14.

**What differs between the two columns** is not the verb: Sprite Garden had Epic's traffic and kept 14 %. The
retainers wrap the wait in the collection-sim come-back layer (clocks at three horizons, a base other players see,
content rows); the ports copy the Roblox name and the plot and stop there. Caution: the garden-themed retainers are
small (574 and 302 players a day); the proof at scale is GROW THE BRAINROT and FRUITS VS BRAINROTS, which grow or plant
**creatures / units**, not vegetables.

**What growing adds to the collection sim** (and why to use it): the wait itself is a clock. A crop that ripens in 45 min
or 8 h is a personal, honest return timer, and growth while offline is the strongest come-back hook of the Roblox
original ("your garden literally grows while you are offline" on its game page [web:roblox.com GAG listing] (verify wording); "Grows
Offline" on the icon, update every Saturday [ref:roblox-method.md P12]).

**One-sentence shape** (gate 1): *"Plant <own seeds> on your plot, they grow while you're away - weather turns them
rare."* Own crops, own mutation names, never the name, seed list or art of Grow a Garden.
**Event-mode alternative:** if the owner wants a garden without a new island, run "garden week" as a weekly-show
skin inside an existing collection sim (plant pots on the base, a weather twist) - the cheapest test of the theme.

---

## 1. System map

```
       ┌──── CLOCKS: seed restock 5 min · weather 15 min · storm / guaranteed seed 1-2 h · weekly show ────┐
       v                                                                                                  v
 SEED STALL ──buy──> SEED POUCH ──walk the row──> PLOT CELLS (stage 0-3) ──ripe──> FRUIT ON PLANT (cap)
 (stock board)                                         ^    │ grows by real time, also offline       │
                                                       │    └──── WEATHER / NIGHT roll mutations ────┤
                                                       │                                          harvest
        NEIGHBOUR PLOTS ──pick overripe fruit──> BASKET (cap) <────────────────────────────────────┘
                                                   │
                                                   └──sell──> SELL STALL ──cash──> SEEDS / PLOT ROWS / TOOLS / REBIRTH
 INDEX (crops x mutations) · LEADERBOARD (best fruit, cash/s) · PROFILE + OFFLINE GROWTH · CODES · DAILY
```

| # | System | Same as / differs from collection-sim | Must exist at launch? |
|---|---|---|---|
| 1 | Profile + save | differs: cells store times, not earnings (§2) | yes |
| 2 | Currency | same, one currency [[systems/collection-sim]] §1 #2 | yes |
| 3 | Seed stall + restock | replaces the lane: stock list rolled every 5 min | yes |
| 4 | Crop catalogue + rarity | same ladder as creatures, plus grow time and regrow | yes (6+ tiers, 12+ crops) |
| 5 | Plant + harvest ("walk the row") | replaces carry + place | yes |
| 6 | Plot (the base) | differs: rows of cells, visible growth stages | yes |
| 7 | Basket + sell stall | replaces the collect pad; basket cap forces a sell trip | yes |
| 8 | Weather + night | new: the short clock and the mutation source | yes (2 weathers) |
| 9 | Mutations | new as a system: per-fruit multipliers, stack rule | yes (natural 2 + weather 2) |
| 10 | Picking from neighbours | replaces steal: only overripe fruit, bounded | launch-light (one rule), tune week 1 |
| 11 | Upgrades / tools | rows, watering can (speed), sprinkler (area mutation chance) | yes (2-3 lines) |
| 12 | Rebirth | same idea; resets plot and cash, keeps index [[systems/collection-sim]] §5 | shown at launch, reachable session 2 |
| 13 | Index | crops x mutations grid | week 1 |
| 14 | Offline growth + welcome back | differs: natural, from timestamps (§2) | yes |
| 15 | Codes, daily, leaderboard, weekly show, live ops | same [[systems/collection-sim]] §1 #13-18 | yes |
| 16 | Pets / helpers | Roblox original's later layer; skip until D1 holds | no (month 2) |
| 17 | Monetization | same rules, plus a grow-specific "never" list (§9) | after the gate |

---

## 2. Data model and save budget

Same 4 maps x 256 KB per player [ref:fortnite-fit.md §2] and the same rules (write on change, whole new object,
version field, ids not strings) as [[systems/collection-sim]] §2. What differs: **a crop is stored as a start time,
never ticked.** Stage, ripeness and the number of fruit waiting are computed from `PlantedUnix` and `LastPickUnix` the
moment anyone looks or walks the row. This makes offline growth free and keeps the server quiet.

```verse
# Structure sketch - verify syntax against the project's Verse digest before use.
plot_cell<public> := class<final><persistable>:
    CropId<public>:int = -1            # -1 = empty
    PlantedUnix<public>:int = 0        # first ripening = PlantedUnix + GrowSec(CropId)
    LastPickUnix<public>:int = 0       # multi-harvest: fruit waiting = min(Cap, (Now - LastPick) / RegrowSec)
    FruitMuts<public>:[]int = array{}  # one bit-set per waiting fruit (<= cap 8): mutations rolled online
    SizeSeed<public>:int = 0           # deterministic size roll per fruit, no stored sizes

fruit_stack<public> := class<final><persistable>:
    CropId<public>:int = 0
    MutBits<public>:int = 0            # bit per mutation id
    SizeBucket<public>:int = 0         # 0 normal .. 3 huge
    Count<public>:int = 0

grow_profile<public> := class<final><persistable>:      # map 1: progress
    Version<public>:int = 1
    Cash<public>:float = 20.0          # starting cash (default)
    Rows<public>:int = 2               # plot rows unlocked (default 2 of 6)
    Cells<public>:[]plot_cell = array{}            # Rows x 8
    Seeds<public>:[]int = array{}                  # count per catalogue id
    Basket<public>:[]fruit_stack = array{}
    BasketCap<public>:int = 30
    Rebirths<public>:int = 0
    LastSeenUnix<public>:int = 0
```

Map 2 (index bits per crop x mutation, best fruit value, codes, streak) as `sim_social` in [[systems/collection-sim]] §2.
Budget: 48 cells x ~12 numbers + a 40-stack basket ≈ 1,000 numbers per player, about 4 % of one map's ~24,000
[ref:fortnite-fit.md §2]. Rules specific to growing:
- **Real time only:** use the same real-time source as Epic's LEGO template (`factory_manager.verse`)
  [ref:roblox-method.md P12]; never count elapsed seconds in a loop (a server restart would lose them). Which Verse call gives real time is not established in the references (collection-sim §11 says the same) - (verify in digest).
- **Offline growth has no separate time cap but is bounded by the fruit cap**: a plant holds at most `Cap` fruit, so a
  Mythic with cap 8 and regrow 1 h fills in 8 h - the same 8 h ceiling as collection-sim offline earnings (default; Legendary cap 8 at 30 min fills in 4 h, so only Mythic reaches it).
- **Weather speed-up and stored start times:** "+50 % growth" (table in §5) cannot come out of `PlantedUnix + GrowSec` alone. Fix (default): when a weather ends, for every online plant shift `PlantedUnix` and `LastPickUnix` back by 50 % of the overlap with the weather; offline plants get no bonus. (Conflict found by the skeptic; the draft did not reconcile the two.)
- **Offline fruit get no weather mutations**, only the natural rolls (Gilded / Prism) at harvest. Being online in
  weather is the reason to come back at the 15-min horizon (default).
- On leave the plot's props are parked and the plot is freed for the next joiner; the data stays in the save.

---

## 3. Which device or module carries each system (device ladder)

Rows that are the same as [[systems/collection-sim]] §3 (session, codes, daily, leaderboard, feedback, purchases,
weekly show) are not repeated. Session difference: max players **4-6** (default 6; the Roblox original caps at 4
[ref:roblox-method.md P9]).

| System | Carried by | Verse needed for | Lesson / limit |
|---|---|---|---|
| World | one walled arena: hub (seed stall, sell stall, weather board) in the middle, 6 fenced plots in a ring, every plot visible from the hub | - | dense planted plot is the thumbnail [yt:WI1gLPb7zmA f3]; compact as in [[formats/brainrot_sims]] §11 point 5 |
| Seed stall | Button per stock slot (6-8) on a stall + world board with price, stock left and "Restock 3:12"; Pop-Up Dialog for "buy 1 / buy all" | stock roll, price check, per-player stock | stock is per player (guess for the original), so nobody is sniped at a shared stall |
| Plant + harvest | **one Trigger device per row** (8 cells): walking the row plants the selected seed into empty cells and harvests ripe fruit | row state, seed selection, fruit roll | one verb, no per-cell buttons (6 plots x 48 cells would be 288 devices); a Skilled Interaction "perfect harvest" bonus is week-2 spice [ref:fortnite-fit.md §3 #23] |
| Seed selection | hotbar item "Seed pouch" opens a 6-card picker (CONFLICT with "native first / no unasked extras": a custom picker menu; native-first default = step on a seed pad at the plot edge, picker only if pads test badly); or step on a seed pad at the plot edge | selected id | <= 5 real items [ref:fortnite-fit.md §4]; seeds are numbers in the save, never item stacks |
| Growth visuals | parked prop pool per crop (4 stage meshes) moved into a cell on stage change; VFX Spawner (pre-placed) sparkle on ripe | stage from timestamps, checked every 5 s per plot | never per-tick scaling; stage changes are 4 events per crop life; `creative_prop` `TeleportTo` / `Show` / `Hide` (verify in digest) |
| Basket + sell | Trigger on the sell stall (walk-over), floor text "SELL"; HUD basket count | value = base x size x mutations | walk-over, never a prompt [ref:simulator-design.md §3]; "basket full" is the sell cue |
| Weather | **Day Sequence device** for sky / light (per-player capable [ref:fortnite-fit.md §3 #35]); pre-placed VFX Spawners for rain / frost / lightning; Audio Player; Timer device for 15-min loop; Real Time Clock for the hourly storm | schedule, mutation rolls at event start + every 30 s on online plots | a rain particle field over 6 plots, not per plant; `day_sequence_device` API (verify in digest); sky is per-player, weather and mutation rolls are per server |
| Lightning hit | one pre-placed VFX + Audio per plot, moved to a random ripe plant every 20 s of a storm | pick cell, apply "Charged" | the clip moment; announce in the server feed |
| Picking from neighbours | Trigger per row reacts to non-owners only when the fruit is overripe and the fence is open; Barrier device as fence lock | overripe check, per-hour limit, owner alert | the steal equivalent; numbers in §5 |
| Plot rows / tools | Conditional Button on the plot fence per locked row; tool stall with a small menu on step-on | price curves | Vending Machine stops at 999 [[systems/collection-sim]] §3 |
| Index | hotbar book; Stat Creator "crops 14 / 40, mutations 9 / 30" | index bits | menu opens only by the player |
| Server feed | HUD Message device: "Prism Moonfruit harvested by ..." | rarity threshold | Farm Simulator does this ("Legendary Silkworm spawned in town") [yt:jsv-hczxM_M f1]; names via UI only |

---

## 4. Verse modules

Same style as [[systems/collection-sim]] §4: small, event-driven, one slow loop. Modules that change:

| Module | Owns | Listens to | Writes |
|---|---|---|---|
| `grow_catalogue` | crop rows: id, tier, seed price, GrowSec, RegrowSec (0 = single), Cap, base value, stage props, allowed mutations | - | - (content of each update) |
| `grow_mutations` | mutation rows: id, name, multiplier, source (natural / weather / event), exclusivity; stack formula | - | - |
| `grow_store` | load, migrate, save on change; on join: recompute every cell from timestamps, welcome-back summary | join / leave | profile maps |
| `grow_plot` | plot assignment, row walk (plant / harvest), stage visuals, fence lock | row triggers, 5-s plot pass | Cells, Seeds, Basket |
| `grow_shop` | 5-min stock roll per player, pity for rare seeds, sell value | restock timer, stall buttons, sell trigger | Cash, Seeds, Basket |
| `grow_weather` | weather schedule, active weather per server, mutation rolls on online plots, lightning | Timer, Real Time Clock | FruitMuts, world boards, HUD timer |
| `grow_pick` | overripe rule, limits, alerts, bounded losses | foreign row triggers | both players' Cells / Basket |
| `sim_codes`, `sim_hud`, `sim_admin`, `sim_rebirth` | as in [[systems/collection-sim]] §4; `sim_admin` adds "force weather" for the show | | |

Performance: the only loop is a 5-s pass per occupied plot that updates stage props whose stage changed (max 48 cells,
most unchanged). Weather rolls run on events, not per fruit per tick. Props on screen: 6 plots x 48 cells = 288 crop
props plus parked pools; keep crop meshes low-poly and measure on Low settings (actor limit is a guess, §11).

---

## 5. Numbers and curves (start values to tune)

**Starting cash and the first lap** - the Roblox original's sourced opening: 20 cash = two seeds at 10, first crop
ripe in 7.6 s, two crops sell for 62 (about 3x), next seed costs 50 [ref:roblox-method.md §3, P5-P6]. Same shape, own
numbers: start 20 (default), first seed 10, ripe in 8 s, sells ~30 (default).

**Crop ladder** (all (default); price ~5-7.5x per tier (10, 50, 300, 2,000, 15,000, 100,000, 750,000), payback per [[systems/collection-sim]] §5 stages):

| Tier | Seed price | First grow | Regrow | Fruit cap | Value / fruit | Role |
|---|---|---|---|---|---|---|
| Common A | 10 | 8 s | single | 1 | 30 | first lap, 3x return |
| Common B | 50 | 30 s | single | 1 | 140 | minute 1-3 |
| Uncommon | 300 | 90 s | 45 s | 5 | 80 | first multi-harvest = the base starts "earning" |
| Rare | 2,000 | 5 min | 2 min | 6 | 500 | minute 10-30 |
| Epic | 15,000 | 20 min | 8 min | 6 | 3,000 | come back in 1 h |
| Legendary | 100,000 | 1 h | 30 min | 8 | 25,000 | stock only on rolls |
| Mythic | 750,000 | 3 h | 1 h | 8 | 200,000 | fills overnight (8 h) |
| Event / secret | event-only | - | - | - | 3,000x+ Common | weekly show, rainbow look |

Roblox reference values (for scale, not to copy): carrot 10 / sells 18-22, strawberry 50, blueberry 400, the latter
two multi-harvest [web:beebom.com seed-shop guide], [web:pcgamesn.com/grow-a-garden/value], [web:videogamer.com seeds
tier list]. Fruit size: each fruit rolls 0.8-1.6x value (default), 1 % "huge" at 5x (guess); shown in kg on the fruit.

**Restock:** every 5 min (default; the original restocks seeds and gear every 5 min, eggs every 30 min
[web:pcgamesn.com stock tracker], [web:allthings.how]). Common and Uncommon always in stock; Rare 30 %, Epic 10 %,
Legendary 3 %, Mythic 0.5 % per restock (default); pity: a Legendary seed guaranteed after 24 restocks without one
(= 2 h, doubles as the mid clock), counter on the stall board.

**Mutations** (own names; multipliers on value; stack rule: 1 + Σ(m - 1), max 3 per fruit, exclusive pairs never
both) - the original's range is x2 up to about x240 (verify the top), with Gold x20 at 1 % and Rainbow x50 at 0.1 % as natural rolls and
weather mutations from x2 (Wet) up [web:pockettactics.com/grow-a-garden-mutations] (web only, not in the references); its stack rule differs between
guides, so set your own and show it:

| Mutation (example name) | x | Source | Chance (default) |
|---|---|---|---|
| Gilded | 15 | natural, at harvest (also offline) | 1 % |
| Prism | 40 | natural, at harvest | 0.1 % |
| Soaked | 2 | rain | 20 % of growing fruit per rain |
| Frosted | 3 | frost (replaces 25 % of rains - the original's share is (verify) [web:sportskeeda / beebom weather guides]) | 20 % |
| Glacial | 10 | Soaked + Frosted combine | combination |
| Moonkissed | 3 | night (1 of 3 nights) | 10 % |
| Charged | 25 | storm lightning, 1 plant per plot per 20 s | hit plants only |
| Show mutation | 50-100 | weekly show only | admin |

**Weather clock** (three horizons, same board logic as [[systems/collection-sim]] §5 clocks):

| Horizon | Default | Original for scale |
|---|---|---|
| short | rain or frost every 15 min, 5 min long; +50 % growth speed while it lasts | rain ~every 20 min, 5 min until the restock; rain and frost +50 % growth (all (verify), web only) [web:sportskeeda / ginx / beebom] |
| short | day / night cycle 20 min (Day Sequence) | - |
| mid | storm with lightning every 1-2 h on the Real Time Clock, guaranteed Legendary seed restock every 2 h | thunderstorm rare, ~1 in 40 restocks (verify) [web:ginx.tv] |
| day | login stamp, daily seed gift | - |
| week | admin weather show at a fixed slot | Admin Abuse one hour before the Saturday update [ref:roblox-method.md P13] |

**Picking from neighbours:** only fruit ripe for > 5 min (default) can be picked by others; max 3 fruit per neighbour
per 10 min (default); owner gets a HUD alert and a 15 s window to walk back (the picker's basket drops on contact - CONFLICT: collection-sim §3 gets this from Capture Item, but fruit here are numbers in a save, not carried items; either carry one "picked fruit" Capture Item per pick, or drop the rule and keep only the 15 s alert + owner re-lock); newcomers' plots are immune for 10 min. Target: a careless
player loses at most ~10 min of harvest. The original sells taking neighbours' crops for Robux [ref:roblox-method.md
P10] - that is the part never to copy (§9).

**Plot:** 2 rows of 8 at start, up to 6 rows (default); each row ~3x the previous. **Basket:** 30 fruit (default),
upgrades +20. **Rebirth:** first one at ~45 min of play (default), +50 % sell value, cost x2.5; clears plot and seeds,
keeps index and plot rows.

---

## 6. The first 10 minutes, beat by beat (target)

| Time | Beat | System |
|---|---|---|
| 0-5 s | loading card: logo + one tip that names a clock ("Rain every 15 min turns crops rare!") | clock |
| 5-10 s | spawn on your own empty plot facing the hub; in view: the seed stall with a restock timer, neighbours' full plots with glowing fruit, the weather board | world |
| 10-20 s | buy two Common A seeds with the 20 cash; walk the row - both planted | shop, plot |
| 20-30 s | sprouts grow in visible stages, ripe at 8 s; walk the row again - harvested, "+2" into the basket | plot |
| 30-60 s | walk over SELL: 20 -> ~60; buy Common B and more A seeds | sell |
| 1-3 min | first Gilded roll in the server feed (someone else's); basket full message teaches the sell trip | mutations, social |
| 3-5 min | first Uncommon (multi-harvest): fruit keep coming without replanting - the plot now "earns" | catalogue |
| 5-8 min | first restock with a Rare in stock; row 3 unlock on the fence; a code on the path | restock, upgrades, codes |
| 8-12 min | first rain: sky turns, +50 % growth, "Soaked" fruit; neighbours run to their plots | weather |
| leaving at ~20 min | visible: an Epic ripening in 18 min, a Rare regrowing, "next storm 1:12:00", rebirth bar at 30 %, "your plot grows while you're away" | come-back |

No tutorial. Every plant shows name, tier, time left and fruit waiting over the cell (<= 3 lines); the row trigger
floor says "WALK TO PLANT / HARVEST".

---

## 7. Screen and world

HUD budget and placement as [[systems/collection-sim]] §7 (<= 8 groups, centre free, native combat HUD hidden)
[ref:hud-budget.md (b), (f)]. Changes for growing:
- **top-left:** the weather pill with its timer ("RAIN 3:41", "STORM IN 0:12:30") replaces the event timer - the
  Farm Simulator shape "Gold Rush (Uncommon) LIVE 9:34 / BEGINS IN 0:12" [yt:jsv-hczxM_M f1,f2];
- **bottom-left:** cash (hero number) + basket "24 / 30"; Farm Simulator shows three storage bars (576 / 800) there
  [yt:jsv-hczxM_M f2] - one basket number is enough;
- **world, not HUD:** restock countdown on the stall, time-to-ripe over each plant, the storm board in the hub,
  a seed-pity counter on the stall;
- server feed for rare harvests (one line, fades) instead of a toast stack.
Group count (gate 4): weather pill, leaderboard, key hints, cash + basket, hotbar, boosts, logo = 7, server feed = 8 (at the limit; drop the feed first if one more group is wanted; the HUD alert for picking in §5 counts only in action state, as collection-sim §7 drops to <= 4 groups there).
Menus: seed picker and tool shop only on step-on or the hotbar pouch; centred modal with a red X (Farm Simulator's
tier teleport menu is this shape [yt:jsv-hczxM_M f1]). Final UI art from the owner.

---

## 8. Build order and tests

1. **Toy on a private code (no art):** one plot, 2 rows, seed stall, row triggers, sell stall, 8 catalogue rows,
   save / load from timestamps. Test: first plant within 20 s, first sell within 60 s; leave for 30 min, rejoin -
   the Uncommon shows the right number of fruit; a server restart does not reset growth.
2. **Clocks:** restock 5 min, rain / frost 15 min, night, the hourly storm, the weather board. Test: at minute 20 two
   clocks are visible and one is under 15 min; a rain visibly changes at least one fruit for every online player.
3. **Mutations + index + sizes.** Test: shown chances equal rolled chances over 10,000 rolls (debug button); the stack
   rule is printed in the index.
4. **Picking from neighbours** with 3-6 testers. Test: nobody loses more than ~10 min of harvest; immune newcomers.
5. **Upgrades, rebirth, codes.** Test: no purchase gap > 90 s in the first 10 minutes.
6. **Look slice** (gate 8): one full plot in final look, measured on Low settings with 6 full plots (frame time,
   prop count). **HUD pass** (gate 4), screenshot review (gate 9).
7. **Launch** with 20+ crops and 10+ mutations, first weekly weather show scheduled. **Gate after launch (days 1-3):**
   D1 >= 40 % and >= 2.0 sessions per player per day (as [[systems/collection-sim]] §8). Grow-specific read: if
   minutes per session are high but sessions per day stay < 1.8, the wait is not pulling players back - shorten the
   Epic / Legendary grow times or add a rare-weather slot before adding crops.

---

## 9. Money within Epic's rules

Same rules as [[systems/collection-sim]] §9 [ref:roblox-method.md §6]. Grow-specific:
- fine: cosmetic plot skins, fences, scarecrows, watering-can trails; extra plot rows or basket size; x2 growth for
  30 min on **your own plot** (duration stated);
- check first against Epic's rules: paid "skip growth" on a single crop, paid server-wide weather (both are listed as
  "check first" in [ref:simulator-design.md §5]) - default: do not sell weather;
- never: paid picking from neighbours or paid protection (the original sold crop theft [ref:roblox-method.md P10]),
  paid mutation rolls or a paid "weather spin" (rule 4.4.15 covers paid prize wheels / luck spins [ref:roblox-method.md §6]; applying it to weather is this file's reading, (verify)), purchase prompts when a crop
  dies or the basket is full, "your crops will rot" pressure.

---

## 10. Where the one new word goes

Keep the skeleton (plot, wait, weather clock, mutations, neighbours, weekly show, content rows). Own:
- **the crops** (own designs and names; fantasy or odd crops read better in a thumbnail than real vegetables - the
  winners at scale grow creatures or units, not carrots),
- **the weather identity** (what falls from the sky and what it does: ash, candy rain, meteor showers),
- **the verb at the plot** - walking the row is the default; alternatives that fit Fortnite's hand: water with a
  sprayer, swing the pickaxe to harvest (verify the prop-hit event in the digest), launch seeds (THROW A SEED: D1 14-22,
  a verb without the base [api]).
Title shape: `GROW <THE|YOUR> <OWN NOUN>` in 2-4 words; never "Grow a Garden" - its three literal ports sit at D1 1-6.
Content rows per update: 2 crops + 1 mutation + 1 weather skin (default).

---

## 11. Open points

- Garden-themed retainers are small (Farm Simulator 574, Jump For Plants 302 players a day); a vegetable garden sim at
  10,000+ players a day on Fortnite does not exist in the snapshot. Treat the theme as unproven, the skeleton as proven.
- Grow times, regrow times and stock odds of the Roblox original: guides disagree and a sequel (Grow a Garden 2) reportedly
  changed them [web:nerdschalk.com, web:driffle.com] (verify, not in the references); numbers above are own defaults, not measured.
- Go Garden, Farm Simulator and Jump For Plants loops were seen in 3 frames each or not at all (Jump For Plants:
  title only); stopwatch their first 10 minutes (PC task, `yt_frames.py --sb 0`).
- Whether per-player seed stock or shared stock retains better: not established.
- Prop budget for 6 full plots (288 crop props + pools + weather VFX) on Low settings and mobile: measure.
- Prop-hit (pickaxe) harvest event and `day_sequence_device` per-player blend API: verify in the Verse digest.
- The Roblox original's peak was short-lived (peak CCU of about 21M on 21 Jun 2025 and a multi-million average in the following weeks [web:pocketgamer.biz] - exact figures 21.3M / 5.5M / 2.7M not in the references (verify)); its long-term curve in 2026 was not found.

---

## Verification (skeptic, 2026-12-03)

- **checked:** 52 items. 31 island numbers (all rows of the §0 table, the three literal ports, the snow / Christmas islands, the `words` counts for grow / garden / farm) re-run with `fn_platform.py` against snapshot epic (23-29 Nov 2026); 10 strong claims against the references; 11 consistency points against `collection-sim.md` and `SKILL.md` gates.
- **corrected (numbers):** all island values matched. Added the missing players-a-day for GARDEN VS BRAINROTS (422), Grow Beanstalk for Eggs (365), THROW A SEED (167-172), GROW A TREE (113), Grow a Snowman (388), Grow A Christmas Tree (308); tier price ratio is 5-7.5x, not 5-6x.
- **corrected (logic):** (1) "+50 % growth in weather" contradicted the start-time-only data model - fix written into §2; (2) "offline growth uncapped" reworded (only Mythic reaches the 8 h ceiling); (3) "basket drops on contact via Capture Item" does not fit numbers-in-a-save fruit - flagged in §5.
- **confirmed in references:** 4 maps x 256 KB, ~24,000 numbers (fortnite-fit §2, line 169); rule 4.4.15 prize-wheel ban (roblox-method §6); 20 cash / 7.6 s / 62 / 50 opening (roblox-method P5-P6); Admin Abuse before the Saturday update (P13); server cap 4 (P9); Farm Simulator frames (Gold Rush LIVE 9:34 / BEGINS IN 0:12, 576 / 800 storage, "Legendary Silkworm spawned in town", Ground / Tier menu with red X); Skilled Interaction and Day Sequence rows; hotbar 5 slots; Sprite Garden = Epic's own; end-of-launch gate D1 >= 40 and 2.0 matches collection-sim §8; HUD <= 8 groups, centre free; no paid steals, prize wheels, pressure timers.
- **marked (verify):** Go Garden Shorts 19-31K and the Go Garden video identity (metadata read failed, HTTP 429); Roblox CCU peak figures; Grow a Garden 2; mutation range top x240; frost share of rains; rain interval and +50 % growth; storm 1-in-40; the weather reading of rule 4.4.15; real-time Verse source; `creative_prop` / `day_sequence_device` API names (already marked); Roblox listing wording.
- **conflicts with collection-sim / gates (noted at the line):** custom seed picker vs native first; Capture Item drop for picked fruit; HUD at exactly 8 groups; Roblox-original "Admin" show and paid x2 own-plot growth fine under gate 7 group A, paid skip growth stays "check first".
- **trust:** medium-high. Platform numbers high; Roblox web facts and the sources of the Go Garden clip are medium; the numbers in §5 are labelled defaults, not measurements.
