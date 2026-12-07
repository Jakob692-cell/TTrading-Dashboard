# System blueprint: the fishing / catching simulator in Fortnite

> **Read when:** a fishing, angling, "cast and reel", net / lasso / "catch and tame" or aquarium sim is pitched or
> built, or any "FISH FOR <NOUN>" title - after gates 1-3 (`SKILL.md`), together with gate 7 ([[roblox-method]]).
> This file covers only what differs from [[systems/collection-sim]]: **the cast, the bite, the reel meter, the water
> locations with their own pools, rods and bait, size and weather mutations, the backpack and the aquarium as the base**.
> Save rules, economy tick, collect pad, clocks, codes, live show, HUD ring and money rules stay there and are linked
> by section. A "cast for distance into zones" variant (the "Fish for secret animals" wave) is a distance sim: use
> [[systems/throw-launch-distance]]. Why per island: [[formats/brainrot_sims]] §11; device facts: [[fortnite-fit]].
>
> Status: written 2026-12-03 from the Epic API snapshot of 23-29 Nov 2026 [api], 7 frames of FISH FOR BRAINROTS and
> Roblox guides for Fisch, Fish It! and Catch and Tame (keys at the end). Numbers tagged **(default)** are starting
> values to tune on a private code; **(guess)** is inference. Verse here is structure, not compiled code; names marked
> (verify in digest) were not seen in the references.

---

## 0. The one thing to understand first

**A fishing game as such does not retain on Fortnite. Fishing as the source of a collection base does.** Bar: D1 >= 30
and >= 1.8 sessions per player per day [api, 23-29 Nov 2026]. Of ~60 fish / catch / reel / aquarium islands with
players, **exactly one clears it**:

| Group | Islands (players/day · D1 / D7 · sessions/day · min/session) | What exists |
|---|---|---|
| Retains | **FISH FOR BRAINROTS** 4177-0661-0836: 4,444 · **45 / 13** · **3.14** · 27.6 (86 min/player/day, peak CCU 1,357) | own pond at every base ("...from your base's pond" quest), creatures on pedestals that earn (+$67.2B/s, "$10M" collect pads), stalls EQUIP BEST / COLLECT, 5 rod items on the hotbar, backpack 5/100, a SKILL counter, "EVENT IN 14min", openable "Lucky Rot SECRET" items, a fuse machine, codes keypad, leaderboard Catches / Rebirths / Cash [yt:l5mkWn9dwrM f1-f3; yt:mVkVUVOym1k f2] |
| Near, not fishing | Be a fish 589 · 27 / 19 · 1.58 · 53.7; FISH HEROES 75 · 23 / 12 · 1.30 | an evolution clicker and a hero sim with a fish skin |
| Spike / name ports | Fish Now 2,373 · 16 / 2 · 1.31; Fish for Secret Animals! 1,131 · 11 / - · 1.17 (2,205 -> 153 a day in 8 days [ref:trends-now.md §A]); Fish Deep For Eggs 1,098 · 12 / 1 · 1.20; Fish For Animals 945 · 10 / - · 1.39; CATCH AN EGG 1,349 (2 days) · 1.14 | a cast or throw lane, a luck number, a rarity roll; no clock layer, no earning base seen |
| Fishing without a base | Fishing Simulator 203 · 4 · 0.96; LEGO Monster Fishing 81 · 6 / 2; GO FISHING! 39 · 14 / 4; Magnet fishing 18 · 5 | catch -> sell -> better rod; no reason to come back |
| Aquarium / tame skins | AQUARIUM TYCOON 48 · 10 / 5 · 1.29; Catch And Tame 419 · 5 / 1 · 1.13 (a team deathmatch under the Roblox title) | tycoon or PvP with the word only |
| Steal-a-fish copies | DON'T STEAL MY FISH 43 · 15 / 1 · 1.48; Fishing For Brainrot 54 · 13 / 1 · 1.46; FISH AND STEAL AN EGG 18 · 9 / 1 · 1.19 | the skeleton's words, without clocks or content rate (guess) |

Title words [api words] (verify: counts not re-run, `words` timed out): "fish" 760 islands, 5 above 1,000 players a day, median D1 of those 13; "fishing" 147 / 0;
"reel" 122 / 0; "aquarium" 36 / 0 above 100; "tame" 8 / 0. The word pulls nothing; the leader is a
"<verb> for brainrots" collection sim ([[formats/brainrot_sims]] §11: that group D1 44, 2.6 sessions).

What differs between the leader and the rest: (1) **the catch goes into a base and earns per second** - fishing is the
source, not the game; (2) **a clock on the HUD** (event every ~15 min, ghost icon); (3) **water at home**: the first
casts happen on your own plot, no walk; (4) **rods as visible tiers** and a skill stat; (5) codes (five code Shorts
at 14-53K views [yt search]). Warning from the leader itself: **D7 13** with D1 45 - day 1 works, the week does not
(guess: thin late content or no weekly show; the island is ~5 months old [yt:rZXHpo2wIlM date]). Beat it on D7.

Roblox scale: Fish It! #14, 74,242 live [ref:roblox-now.md]; Fish for Secret Animals! 22,508 live [ref:trends-now.md
§A1]. Fit: plain fishing sim FFS 6, as the collect step of a collection sim 7 [ref:fortnite-fit.md §7.2].

**So build one of two forms:**
- **(A) Lasting map = collection sim with water as the source.** Everything of [[systems/collection-sim]] ships; the
  lane shop is replaced by water locations. Target at days 3-7: D1 >= 40, >= 2.0 sessions, **D7 >= 18** (above the
  leader's 13).
- **(B) Event mode:** a 5-minute "frenzy" in another sim's hub pond (guaranteed Rare+ per catch, server-wide), on the
  event clock. Cheap: one Fishing Zone, one rod granter, the existing roll table.
- Never a pure "catch, sell, buy rod" fishing sim, and never a 1:1 port of Fisch, Fish It! or FISH FOR BRAINROTS
  (name, creature set, map layout) ([[roblox-method]] §4).

**One-sentence shape** (gate 1): *"Fish <own creatures> out of ever stranger waters, put them in your aquarium, they
earn - the rare ones fight back."*

---

## 1. System map

```
 HOME POND (own plot) ─┐
 LOCATIONS (lake, reef, lava, ice, event trench: own pool + luck) ─┐
                       v                                           v
 ROD + BAIT ──> CAST ──> BITE (native) ──> REEL METER (Rare+ only) ──> REVEAL (rarity · size · mutation over the water)
   ^                                              │ fail = it escapes (one cast lost)         │
   │                                              v                                           v
 ROD SHOP / BAIT SHOP <── CASH <── COLLECT PAD <── AQUARIUM TANKS ($/s) <── EQUIP BEST ── BACKPACK (n / cap) ──> SELL PAD
                             │
                             └──> REBIRTH (reset cash + rods, keep aquarium + index, xN)
 CLOCKS (weather 15 min · hot spot · guaranteed rare hour · weekly show) - CODES - BESTIARY per location - LEADERBOARD
```

| # | System | Same as collection sim? | Must exist at launch? |
|---|---|---|---|
| 1 | Profile + save | extend ([[systems/collection-sim]] §2) + fishing map (§2 here) | yes |
| 2 | Currency + income, collect pad | same (§1 rows 2, 7) | yes |
| 3 | **Rod (item) + cast + bite** | new (replaces the lane) | yes |
| 4 | **Water locations** with own pool, luck, unlock | new | yes (home pond + 4 locations; +1 every 1-2 weeks) |
| 5 | **Reel meter** for Rare and up | new | yes |
| 6 | Catalogue + rarity, pooled **per location** | same ladder (§5), new pools | yes (36+ rows) |
| 7 | **Size + weather mutation** on each catch | new | size: yes; weather: yes (it is the short clock) |
| 8 | **Backpack + sell pad + EQUIP BEST** | new (replaces carry) | yes |
| 9 | Aquarium = base (tanks = slots) | same (§1 row 6), new look | yes |
| 10 | **Rod tiers + bait** | new (replaces most upgrades) | rods yes (5); bait week 1 |
| 11 | Rebirth | same, resets rods | yes |
| 12 | Bestiary (index per location) | same (§1 row 12) | yes (it is the reason to try every water) |
| 13 | **Hot spot** (extra beyond collection-sim: weather, hot spot, bait, size, mutation are all additions; ship only what the pitch names) (server-wide rare water, first come) | new; the social friction | yes |
| 14 | Steal + defend | same (§1 row 8) | week 2+, optional (leader's steal not seen) |
| 15 | Fuse machine, openable lucky items | as [[systems/pet-egg-hatch]] | week 1-2 (extra: offer only if asked; no unasked extras, SKILL.md gate 4) |
| 16 | Clocks, weekly show, codes, daily / offline, leaderboard, live ops | same (§1 rows 13-18); leaderboard adds Catches + biggest | yes |
| 17 | Monetization | same rules + §9 here | after the gate |

---

## 2. Data model and save budget

Same budget and rules as [[systems/collection-sim]] §2. Two add-only changes there (allowed by its migration rule):
`Size<public>:int = 0` and `Weather<public>:int = 0` on `creature_stack` and `base_slot`. Plus a third map:

```verse
# Structure sketch - verify syntax against the project's Verse digest before use.
fishing_profile<public> := class<final><persistable>:     # map 3: the water side
    Version<public>:int = 1
    RodTier<public>:int = 0           # best owned rod; rods are tiers, not separate saves
    BaitCounts<public>:[]int = array{} # index = bait id, value = casts left
    ActiveBait<public>:int = 0        # 0 = worm (free, endless)
    BagCap<public>:int = 10           # backpack size (default)
    Bag<public>:[]creature_stack = array{}  # caught, not yet placed or sold
    LocationsOpen<public>:int = 1     # bit mask: 1 = home pond
    AnglerXP<public>:int = 0          # the "skill" number; level = f(XP)
    Catches<public>:int = 0
    PityByLocation<public>:[]int = array{}  # casts since last Legendary+ per location
    BiggestId<public>:int = -1        # leaderboard "biggest catch"
    BiggestSize<public>:int = 0
FishingMap<public>:weak_map(player, fishing_profile) = map{}
```

Rules that differ:
- **A catch is decided by Verse, never by the native fish item.** The Fishing Zone only says "this player caught
  something here"; the roll, size and mutation are computed and saved as ids.
- Write the bag on change (catch, sell, place), at most once per catch; the cast itself writes nothing.
- Rebirth: **reset cash and RodTier, keep aquarium, bestiary, AnglerXP and opened locations** (decide once, show it
  on the rebirth stall). Bait counts survive.

---

## 3. Which device or module carries each system

Rows not listed are carried as in [[systems/collection-sim]] §3 (session, collect pad, rebirth stall, index board,
clocks, codes, daily, leaderboard, feedback, purchases). Island setting: 6-8 players (default 6), no rounds.

| System | Carried by (native first) | Verse needed for | Lesson / limit |
|---|---|---|---|
| Rod in hand | **Item Granter** on spawn and on rebirth grants the native fishing rod item (verify in digest: which rod items Creative exposes; fortnite-fit §3 row 22 lists only the Fishing Zone, no rod item) | rod tier is a Verse number, not a different item | the leader shows 5 rod items on the hotbar [yt:l5mkWn9dwrM f1]; one native rod + a tier number keeps the hotbar small (collection-sim §7 allows <= 10 slots, but fortnite-fit §2 row "Inventory" says the hotbar is 5 slots and advises <= 5 real items: use 5 as the limit, verify) |
| Cast + bite | **Fishing Zone** device per water location, Pool Type **Trigger Only** (fires On Caught) [ref:fortnite-fit.md §3 row 22] | On Caught -> which location, who; `fishing_zone_device` event name (verify in digest) | the native rod gives cast, bobber, wait and the hook for free (C1 = 2 [ref:fortnite-fit.md §6.2]); never a Verse-moved bobber |
| Reel meter | **Skilled Interaction** device: moving meter, good zone 50 %, perfect 25 % of it, 50 %/s, success / fail / perfect events [ref:fortnite-fit.md §2] | started for Rare+ only; one device per difficulty tier at each dock | can Verse start it for one agent, and can two players use one device at once: (verify in digest). Fallback: a pending rare waits on a "REEL IN" Skilled Interaction post at the water's edge, 0-2 m away |
| Water locations | Water volumes / Fortnite water props, each with its Fishing Zone; Barrier or Lock + Conditional Button at the gate; world sign "REEF · LUCK x1.8 · ODDS" | location table, unlock check | one biome per location, prefabs first; walking distance hub -> any water <= 15 m [[formats/brainrot_sims]] §11 point 5 |
| Home pond | a small water volume + Fishing Zone on every base plot | pool = location 0 | the leader's first quest is "catch from your base's pond" [yt:l5mkWn9dwrM f1]: first cast without a walk |
| Reveal | parked creature prop per location rises from the water, re-skinned per roll; floating text name / rarity / size / $/s; VFX + Audio pre-placed per rarity | which prop, which effect | never spawn effects at runtime (0.3 s hitch) [[systems/collection-sim]] §3 feedback row |
| Backpack | Verse list; count shown on the HUD next to cash ("BAG 7/10") | add, full check ("BAG FULL - SELL OR PLACE" floor text) | no carry device needed: catches are not physical, so no drop-on-death |
| Sell | walk-over **Trigger** pad at each dock ("SELL $X") | sum of bag value, clear bag | walk-over, never a prompt [simulator-design.md §3] |
| Place | **EQUIP BEST** Button stall at the aquarium (the leader's stall row: + / EQUIP BEST / COLLECT / settings [yt:l5mkWn9dwrM f3]) | fill tanks with the best bag items, rest back to bag | no drag and drop, no cursor ([[systems/sim-ui-no-cursor]]) |
| Aquarium | tank props per slot (glass + water decal), parked creature props inside, Conditional Button "+1 TANK" | slot array, $/s | one plot per player; tanks are just slots with a look |
| Rods / bait shop | stall + Conditional Button per tier (Vending Machine V2 stops at 999: real prices in Verse) | price, tier, bait counts | bait chosen by a Button on the dock ("BAIT: SHRIMP x7 · tap to switch"), never a menu |
| Weather | Real Time Clock / Timer + **Day Sequence** device per location for the sky ([ref:fortnite-fit.md §3 row 35]) + pre-placed VFX (rain, snow, gold motes) | weather id -> mutation table; HUD timer | the short clock of the map; one weather at a time |
| Hot spot | pre-placed bubble VFX at 6 spots, one extra Fishing Zone each, enabled one at a time; board "HOT SPOT IN 4:12 - REEF" | pick spot, luck x3, 3 min window | the social moment: everyone runs to the same water |
| Angler level | Stat Creator column or a HUD counter ("SKILL 12" as the leader) | XP per catch, level curve | no Accolade XP for idle; XP only on real catches |

---

## 4. Verse modules

Add to [[systems/collection-sim]] §4 (`sim_profile_store`, `sim_economy`, `sim_base` as aquarium, `sim_rebirth`,
`sim_clock`, `sim_codes`, `sim_hud`, `sim_admin` stay; `sim_source` is replaced by the six below; `sim_steal` waits).

| Module | Owns | Listens to | Writes |
|---|---|---|---|
| `fish_locations` | read-only rows: location id, Fishing Zone ref, pool ids, luck, unlock rule, reel tier offset, biome | - | - (each update adds a water) |
| `fish_cast` | per-player state: idle -> waiting -> hooked -> reeling -> landed / escaped; pending rare | Fishing Zone On Caught, Skilled Interaction events | Catches, AnglerXP |
| `fish_roll` | rarity x size x weather mutation in the location's pool; luck stack; pity per location | `fish_cast` hooked | PityByLocation, the rolled stack |
| `fish_gear` | rod tiers, bait counts and switching, luck and retry numbers | shop buttons, dock bait button, rebirth | RodTier, BaitCounts, ActiveBait |
| `fish_bag` | backpack, sell value, EQUIP BEST, bag upgrades | sell pad, equip stall | Bag, BagCap, Cash, Slots |
| `fish_weather` | schedule, current weather, mutation chance, hot spot | Real Time Clock / Timers | world boards, HUD timer |

Performance: the native rod does the cast and the wait, so no per-tick work per player; one reveal prop per location
re-skinned; at most 6 reels running at once.

---

## 5. Numbers and curves (start values to tune)

**Cycle time (default):** walk 0-5 s + cast 1 s + native bite wait (not controllable, measure: guess 3-8 s) + reel
(Common / Uncommon land at once, Rare+ 2-4 s meter) + reveal by class (0.8 / 1.3 / 1.35 s, [[reveal-choreography]] with the fish-catch substitution of its §2.3) = **one catch every 8-15 s**. Reference: Fisch's
fastest catch is 1.2 s + 6.8 s / (1 + progress speed) [web:rblxguide-fisch]; Catch and Tame commons 2-3 s, rarer ones
longer [web:cat-guides].

**Locations and pools** (6 at launch; shown odds sum to 100 %; ladder and income multiples of
[[systems/collection-sim]] §5):

| Location | Unlock (default) | Luck shown | Common | Uncommon | Rare | Epic | Legendary | Mythic | Secret |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| 0 Home pond | spawn | x1.0 | 70 | 25 | 5 | - | - | - | - |
| 1 Lake (hub) | $500, minute 2-4 | x1.3 | 55 | 28 | 14 | 3 | - | - | - |
| 2 Reef | $25K, minute 8-12 | x1.8 | 40 | 30 | 20 | 8.5 | 1.5 | - | - |
| 3 Lava pool | rod tier 3, minute 20-30 | x2.5 | 30 | 28 | 25 | 12 | 4.5 | 0.5 | - |
| 4 Ice hole | rebirth 1 | x3.5 | 20 | 25 | 28 | 18 | 7.5 | 1.5 | - |
| 5 Storm trench | event only (weekly show, hot spot) | x5.0 | - | - | 30 | 35 | 25 | 8 | 2 |

Each location holds its own 6-8 creatures (Fish It! keeps species per island; its Epic example is 1 in 1,500
[web:fishit-guides]). Luck stack = rod x bait x location x event, **capped at x25 shown** (default) so displayed odds
stay true. Pity: Legendary+ after 150 casts in one location (default), counter on the location sign. Guaranteed first
Rare by cast 8 (default) so the meter appears inside minute 2.

**Reel meter by rarity** (Skilled Interaction options, one device per tier):

| Rarity | Good zone (default) | Meter speed | On fail |
|---|---|---|---|
| Common, Uncommon | no meter | - | - |
| Rare | 50 % (native default) | 50 %/s | escapes; pity +1 |
| Epic | 40 % | 60 %/s | escapes |
| Legendary | 30 % | 70 %/s | escapes; rod tier 2+ gives one retry |
| Mythic, Secret | 25 % | 85 %/s | escapes; rod tier 4+ gives one retry |

Perfect = size one class up. A fail loses one cast (~10 s), never items or cash (bounded loss, [[roblox-method]] §5).
Fisch's Control widens the bar (30 % + Control x 100 %, cap 0.7) [web:rblxguide-fisch]; here rods give retries
instead, so the device count stays at 4 per dock (one per difficulty row).

**Size** (every catch): S 60 % x1 · M 28 % x1.5 · L 10 % x2.5 · XL 2 % x5 income (default); "XL" badge on the tank.

**Weather mutation** (catch-time, 15 % chance during the weather, default): Rain -> "Charged" x1.5; Snow -> "Frozen"
x2; Golden hour -> "Gold" x3 (rare weather); event-only "Rainbow" x5. Catch and Tame runs 17 weather / map mutations
from x1.1 to x4 that can stack [web:allthings-cat]; keep it to one mutation per creature at launch.

**Rods** (5 at launch; Fisch spans 2,000 -> 40,000 -> 250,000 -> 5,000,000 coins [web:allthings-fisch]):

| Tier | Price (default) | Luck | Extra | When |
|---|---|---|---|---|
| 0 Starter | free | x1.0 | - | spawn |
| 1 | $750 | x1.25 | - | minute 2-3 |
| 2 | $12K | x1.6 | Legendary retry | minute 8-12 |
| 3 | $200K | x2.2 | opens lava pool | minute 20-30 |
| 4 | $5M | x3.0 | Mythic retry | after rebirth 1 |
| 5+ | x20 per tier | x1.35 per tier | - | content rows |

**Bait** (cash only, never V-Bucks): worm free, endless, x1; shrimp $60 / 10 casts x1.3; glow bait $2.5K / 10 casts
x1.8 and +5 % mutation chance; event bait (codes, daily gift, weekly show) = next cast Rare+.

**Bag:** 10 (default) -> +5 per upgrade, price x2.2, to 100 (the leader shows /100 [yt:l5mkWn9dwrM f1]). Sell value =
60 s of the creature's income (default): selling commons funds the first rods; placing the best earns.

**Aquarium:** tanks start at 6 (default), +1 per upgrade to 30, price x2 per tank. Payback curve, rebirth (x1.5 cash
per rebirth, first at ~35-50 min) and the clock horizons as [[systems/collection-sim]] §5, with: weather every 15 min
for 5 min (the leader shows an event every ~15 min [yt:l5mkWn9dwrM f1-f3]); hot spot every 20 min, 3 min window,
luck x3; guaranteed Legendary bite for everyone every 2 h (default).

---

## 6. The first 60 s and the first 10 minutes (target)

| Time | Beat | System |
|---|---|---|
| 0-5 s | loading card: logo + ONE tip that names a clock ("Golden hour every 15 min!") | clock |
| 5-10 s | spawn on your dock, rod already in hand, floor arrows to your own pond (the leader's arrows [yt:l5mkWn9dwrM f1]); in view: the hub lake, the weather board, a neighbour's lit aquarium | world |
| 10-20 s | first cast; native bite; a Common lands with its reveal over the water | cast, roll |
| 20-40 s | two more catches; pill "CATCH 3 IN YOUR POND 3/3" (one line; conflict: collection-sim §7 keeps top-centre for the logo only, so put it top-left under the quest box) | cast |
| 40-60 s | EQUIP BEST stall: three tanks light up, "+$/s" pops; first collect | aquarium, economy |
| 1-2 min | guaranteed Rare by cast 8: first reel meter, first win | reel |
| 2-4 min | rod tier 1; bag full message -> sell pad on the dock; lake gate opens ($500) | gear, bag, locations |
| 4-8 min | lake catches, first Epic chance; a neighbour lands something gold in view | locations |
| 8-10 min | first weather (rain: "Charged" catches); hot spot board 4:00; first code from the keypad on the dock | clocks, codes |
| leaving at ~20 min | visible: next golden hour, hot spot in mm:ss, reef at 70 % of its price, rebirth bar, "your aquarium earns while away (8 h cap)", bestiary "Lake 5/8" | come-back |

No tutorial panel beyond one-line pills; the leader's quest box ("Starter Quest 1/5") is the upper limit.

---

## 7. Screen and world

Budget and layout as [[systems/collection-sim]] §7 ([[hud-budget]]). Differences:
- **HUD count (gate 4):** bottom-left stack (cash, cash/s, BAG, angler level = 2-3 groups), top-right leaderboard, bottom-right clock, top-left quest pill, hotbar: 6-7 groups, inside the <= 8 budget; not formally run through the gate-4 form.
- **bottom-left stack:** cash (hero) + cash/s, then **BAG 7/10** and the angler level as two small counters (leader:
  SKILL counter above cash [yt:l5mkWn9dwrM f1]).
- **top-right leaderboard:** Catches / Rebirths / Cash (as the leader) or Biggest catch instead of Catches.
- **bottom-right:** weather or event + mm:ss (leader: "EVENT IN 14min" with an icon).
- **while reeling** (<= 3 groups): the native meter, cash, key hint; leaderboard and boosts hidden.
- **reveal:** in the world over the water (name, rarity, size, $/s); Rare+ add the small top-centre tier line of [[reveal-choreography]] §3.5 (Legendary+ 2.0 s), never the centre box (owner taste; collection-sim §7 "centre free").
- **world:** every water carries a sign (name, luck, odds, pity counter, bestiary n / N); the dock carries SELL,
  BAIT and the rod-shop arrow; the aquarium shows each tank's $/s; the weather board in the hub.
- **hotbar:** rod, codes / bestiary book, base teleport; not 5 rods (one rod + tier number).

---

## 8. Build order and tests

1. **Toy on a private code (no art):** native rod granter, home pond with a Trigger-Only Fishing Zone, `fish_cast` +
   `fish_roll` with 10 rows, reveal prop, one Skilled Interaction for Rare. Test: first catch within 20 s of spawn;
   measure the native bite wait (10 casts, stopwatch); 3 of 5 testers cast again unprompted for 60 s
   ([[roblox-method]] §5 check 3).
2. **Bag, sell, EQUIP BEST, aquarium, collect, save** ([[systems/collection-sim]] §8 step 1). Test: first $/s inside
   60 s; rejoin keeps bag, tanks, rod tier.
3. **Locations 1-3, rods 0-3, reel tiers.** Test: no gap > 90 s between buys in 10 minutes; a Rare meter is won by
   4 of 5 new players; two players fishing the same water do not block each other's meter.
4. **Clocks:** weather + mutation, hot spot, guaranteed hour, daily, weekly-show board. Test: at minute 20 two clocks
   visible, one under 15 min; the hot spot pulls 3+ of 6 test players to one water.
5. **Rebirth, bait, bestiary, codes, lava + ice.**
6. **Look slice** (gate 8): home dock + aquarium + the lake in the final look next to a leader frame; HUD pass
   (gate 4); screenshot review (gate 9).
7. **Launch** with 6 locations, 40+ rows, the weather schedule and the first weekly show set (storm trench opens in it).
   **Gate after launch (days 1-3):** D1 >= 40 and >= 2.0 sessions per player per day, as [[systems/collection-sim]] §8;
   **plus at day 7: D7 >= 18.** Under D1: fix the come-back layer (weather, hot spot, offline income). D1 fine but D7
   at the leader's 13: the problem is week depth - a new water every 7-10 days, the weekly show, bestiary set
   rewards - not more fish in old waters.

---

## 9. Money within Epic's rules

Same rules as [[systems/collection-sim]] §9. Specific to this type:
- fine: x2 cash 30 min (stated), bigger bag, extra tanks, cosmetic rod skins and line trails, aquarium decor, a
  permanent x2 walk speed in the hub;
- never: paid rods with luck (Fish It! sells Gold / Hyper rods at Luck 110-130 % [web:fishit-guides] - paid luck),
  paid bait, paid reel success or retries, paid access to event waters, anything paid near the hot spot or a
  guaranteed bite (rule 4.4.15).

---

## 10. Where the one new word goes

Keep the skeleton (water -> cast -> reel -> rolled catch -> aquarium earns -> rebirth; weather, hot spot, codes,
weekly show). Own:
- **what comes out of the water** (own creature family; never brainrot memes, never Fisch's or Fish It!'s species);
- **the waters** (each a biome with one idea: lava, ice, sky lake, sewer, space pool) - every new water is the
  update headline;
- **the catching tool**, if not a rod: a net, a lasso (Catch and Tame's lasso + tap meter [web:cat-guides]), a
  magnet - same Fishing Zone / Skilled Interaction pair behind it, only the item and the words change (verify in
  digest that a non-rod item can fire the zone; else keep the rod);
- **the weather identity** and the storm-trench show.
Title: `FISH FOR <OWN NOUN>` or `<VERB> <OWN NOUN>`, 2-4 words; "fishing", "reel" and "aquarium" in a title pull
nobody [api words].

---

## 11. Open points

- Native bite wait in Creative and whether Fishing Zone options change it: not measured (step 1 test).
- Which rod items Creative grants, and whether a Trigger-Only Fishing Zone fires for every rod: (verify in digest).
- Whether Verse can start a Skilled Interaction for one agent, and its multi-user behaviour: (verify in digest); the
  fallback "REEL IN" post is a design proposal.
- FISH FOR BRAINROTS: steal rules, rod prices, first-minute timings and its event content not seen beyond 7 frames
  (PC task: storyboards with `yt_frames.py --sb 0` on l5mkWn9dwrM); its D7 13 cause is a guess.
- Catch and Tame numbers come from unofficial guide sites; Roblox numbers are for shape, not targets.

Web keys: [web:rblxguide-fisch] rblxguide.com/games/fisch/updates/stats-explained-guide (search summary);
[web:allthings-fisch] allthings.how/fisch-best-rods-progression-guide-lvl-1/; [web:allthings-cat]
allthings.how/every-catch-and-tame-mutation-ranked-by-multiplier-and-how-to-get-each-one/; [web:cat-guides]
bloxinformer.com/wikis/catch-and-tame/ and catchandtame-com.pages.dev (search summaries, unofficial);
[web:fishit-guides] sportskeeda.com/roblox-news/fish-it-a-beginner-s-guide, allthings.how/fish-it-rod-tier-list-and-how-to-get-every-rod/
(search summaries). Frames: `S/v3/frames/sys_fishing-catch/` (l5mkWn9dwrM f1-f3, thumb; mVkVUVOym1k f1-f3).

---

## Verification (skeptic, 2026-12-03)

- **checked:** 24 island rows re-run with `fn_platform.py` (FISH FOR BRAINROTS 4,444 / 45 / 13 / 3.14 / 27.6 / 86 min / CCU 1,357; Be a fish; FISH HEROES; Fish Now; Fish for Secret Animals! 1,131 / 11; Fish Deep For Eggs; Fish For Animals; CATCH AN EGG; Fishing Simulator 203; LEGO Monster Fishing; GO FISHING!; Magnet fishing; AQUARIUM TYCOON; Catch And Tame; DON'T STEAL MY FISH; Fishing For Brainrot; FISH AND STEAL AN EGG), plus claims: 4 maps x 256 KB (fortnite-fit §2), Fishing Zone Trigger Only, Skilled Interaction 50 % / 25 % / 50 %/s, Vending Machine V2 999, Day Sequence per player, rule 4.4.15 (roblox-method), 2,205 -> 153 and 22,508 (trends-now), Fish It! 74,242 (roblox-now), FFS 6 / 7 (fortnite-fit §7.2), rebirth +50 %, 8 h offline cap, HUD <= 8 groups (collection-sim).
- **corrected:** all island numbers matched, none changed. Fixed: hotbar limit (5 vs <= 10 conflict), centre and top-centre HUD conflicts noted at the lines, unasked-extras flag on fuse / hot spot rows.
- **marked (verify):** title-word counts (script timed out), hotbar size, rod item name, reel-meter zone and speed rows (defaults, not Epic values), yt frame claims and Roblox guide numbers (not re-opened), fortnite-fit "§6.2 C1 = 2" and "§2" section cites not opened.
- **trust:** medium-high. Data rows high; device behaviour (Skilled Interaction per agent, non-rod items) stays open as the draft says.
