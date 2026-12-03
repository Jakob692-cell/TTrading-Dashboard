# System blueprint: the plot tycoon / BUILD A <thing> in Fortnite

> **Read when:** any tycoon, "build a X", "my X", base-builder or classic Roblox buy-pad tycoon is pitched or built -
> after gates 1-3 (`SKILL.md`), together with gate 7 ([[roblox-method]]). This file is the **build architecture**: which
> systems the game has, how they connect, where the data lives, which device or Verse module carries each part, the start
> numbers, the build order and the tests. The **why** (leaders, losers, frames) is in [[formats/tycoons]]; loop field data
> in [[simulator-design]]; if the idea is really "collect creatures and steal them", use [[systems/collection-sim]].
>
> Status: written 2026-12-03 from the format research of 2026-11-30, the Epic API snapshot 23-29 Nov 2026 and Epic's
> device / Verse pages read today. Numbers tagged **(default)** are design starting values to tune on a private code, not
> measured facts; [calc] values come from those defaults. Verse in this file is structure, not compiled code: check every
> API name against the project's Verse digest before writing it ([[verse-gotchas]]).

---

## 0. The one thing to understand first

The word "tycoon" covers two products that look alike in a thumbnail:

| | Persistent plot tycoon (build this) | Finite buy-pad / chore tycoon (do not) |
|---|---|---|
| Examples [api] | Star Wars Droid Tycoon 97,382/d; BUILD A HOUSE 15,153/d; Miner Tycoon 2; Brainrot Card Tycoon; Infinity Tower Tycoon | YOUTUBER 3 TYCOON, HACKER TYCOON, GUN TYCOON 2, Mansion Tycoon, BUILD A SUPERMARKET, CUT YOUR GRASS TYCOON |
| D1 / D7 [api] | 59/41, 44/25, 58/42, 55/39, 32/16 | 17/2, 18/4, 24/3, 12/1, 15/3, 9/2 |
| Sessions per player per day [api] | 1.92, 1.95, 2.39, 2.06, 1.59 | 1.34, 1.39, 1.39, 1.22, 1.40, 1.16 |
| What exists | a plot whose earners come from a **shared tiered source**, a **public plot value**, clocks that run while away, a rebirth that keeps the collection, weekly versions | a fixed list of pads that builds one house, then nothing; or a chore that ends at 100 % |

Genre row: 85 tycoons >= 1,000 players a day, median D1 14 / D7 2, 1.26 sessions a day [api, re-run 2026-12-03 on the 23-29 Nov snapshot; platform-data.md §2 still prints 15 / 2 from an older run]. Twelve title-picked buy-pad tycoons >= 1,000 a day (the six above plus CHRISTMAS MANSION 2 16/3, CRIMINAL 22/6, PRISON TYCOON 18/3, SQUID GAME 22/8, KPOP DEMON 20/10, CHRISTMAS FACTORY 9/3; the draft said "ten" but names twelve - skeptic fix): median D1 17.5 / D7 3, 1.37 sessions [api, own pick by title - gameplay not checked, (guess) that all twelve are buy-pad builds; "Mansion Tycoon" here = 5144-0890-3710, not the 2-day-old MANSION TYCOON 9400-7358-6968]. The retaining group: 1.55-2.42 sessions a day [ref:formats/tycoons.md §0, §11].

So the classic buy-pad build is **the toy, not the product**. It carries the first 10 minutes. What carries day 2 is the
same as in the sims: a source other players compete at, units in rarity tiers, a visible number on your plot that
strangers read, clocks, offline earnings. The build list must never end; it restarts bigger on rebirth.

**One-sentence shape** (gate 1): *"Build your <thing> piece by piece - every piece earns, the rare ones come off the
<shared source>."* Own theme, own units; never a Roblox tycoon's name, layout or art ([[owner-preferences]] §9).

---

## 1. System map

```
              ┌────── CLOCKS (restock <= 8 min · mission <= 30 min · event 2-4 h · daily · weekly show) ──────┐
              v                                                                                                v
 SHARED SOURCE ──grab/buy──> CARRY ──place──> PLOT SLOTS (earners, tiers, mutations) ──$/s──> CASH ──> BUY PADS
 (belt / wheel / crane,       (native)            ^          │                                    │    (build list:
  tiers for the server)                           │          v                                    v     walls, floors,
                                                  │     PLOT VALUE ──> PUBLIC SIGN (name, value, likes) earner slots)
                                                  │                         ^ likes from visitors       │
           INDEX (collection, set bonus) <────────┘                                                     v
  LEADERBOARD (value · rebirths)  <── PROFILE (persistent) ──> OFFLINE EARNINGS (storage cap)     REBIRTH (cash + build
  CODES keypad      DAILY gift / streak       MISSION timer (runs while away)      LIVE OPS rows    list reset, keep units,
                                                                                                   multiplier, bigger plot)
```

| # | System | Player-facing job | Must exist at launch? |
|---|---|---|---|
| 1 | Profile + save | plot, units, cash survive leaving | yes |
| 2 | Plot ownership | one plot per player, claimed on join, rebuilt from the save | yes |
| 3 | Build list (buy pads) | step on a priced pad, the next piece of the plot appears | yes (the toy; 40 pads in stage 1) |
| 4 | Currency + income | one number that always goes up, with its rate | yes (one currency at minute one) |
| 5 | Earners in slots | units / machines on the plot that pay per second, label above each | yes |
| 6 | Shared tiered source | belt / wheel / crane that drops units in >= 6 tiers for the whole server | yes (this is the retention core) |
| 7 | Collect | earnings go to cash (auto, or a collect pad when storage exists) | yes |
| 8 | Upgrades | level an earner, add slots, expand storage | yes (2 lines) |
| 9 | Public plot sign + likes | owner name, plot value, likes; visitors like | yes (cheap, the status layer) |
| 10 | Rebirth | reset cash and build list for a multiplier and a bigger stage | yes (shown from minute one, reached in session 1-2) |
| 11 | Clocks | restock, mission, event, daily, weekly at fixed horizons | yes (>= 3 running at minute one) |
| 12 | Offline earnings | "your plot made $X while away", capped by storage | yes |
| 13 | Index + mutations | collection book; gold / rainbow variants as content rows | index week 1; mutations week 1-2 |
| 14 | Leaderboard | plot value, rebirths | yes |
| 15 | Free placement (nudge / rotate) | put a unit anywhere on a grid | no - fixed slots at launch, grid in month 2 if D1 holds |
| 16 | Saved layouts, plot paint | self-expression | week 3+ |
| 17 | Codes keypad | luck / cash codes for videos, 48 h expiry | optional at launch |
| 18 | Weekly show + live ops | new tier, unit set or event as data rows | from week 1; ~1 version a week |
| 19 | Monetization | time, looks, slots within Epic's rules | after the gate in section 8 |

**Scope-trace conflict (SKILL.md scope trace, gate 7):** rows 9 (sign + likes), 13 (index, mutations), 15-17 (layouts, paint, codes), 19 (monetization) and the "yes" at launch for them are *library extras*, not defaults. The owner must ask for each, or they appear only as a one-line offer with one named object each; only the retention core (rows 1-8, 10-12, 14) is the recommendation. Tycoons.md rule 7 supports the public sign, but its causal link to retention is a guess.

No steal by default: the social friction is **contention at the shared source** (who grabs the Mythic) and the public
value sign. That covers gate 7 check 7 without loss aversion. A steal layer turns this into [[systems/collection-sim]].

---

## 2. Data model and save budget

**4 persistent maps per island, 256 KB per player per map** (Epic's page read 2026-11; older forum posts say 128 KB - [ref:fortnite-fit.md §2] marks it [web:persist], so test with `FitsInPlayerMap`), `weak_map(player, t)` of a `<persistable>` class, check with
`FitsInPlayerMap` [ref:fortnite-fit.md §2]. The build list is a **counter**, not a list of pieces: piece *n* exists
when `BuildStep >= n`. Units are ids and counts, never strings.

```verse
# Structure sketch - verify syntax against the project's Verse digest before use.
plot_slot<public> := class<final><persistable>:
    UnitId<public>:int = -1          # -1 = empty; catalogue row
    Mutation<public>:int = 0         # 0 none, 1 gold, 2 rainbow ...
    Level<public>:int = 1

unit_stack<public> := class<final><persistable>:
    UnitId<public>:int = 0
    Mutation<public>:int = 0
    Count<public>:int = 0

tycoon_profile<public> := class<final><persistable>:     # map 1: progress
    Version<public>:int = 1
    Cash<public>:float = 50.0        # starting cash (default); float for 10^30-range numbers
    Rebirths<public>:int = 0
    Stage<public>:int = 1            # which build list (grows with rebirths)
    BuildStep<public>:int = 0        # pads bought in the current build list
    Slots<public>:[]plot_slot = array{}
    Storage<public>:[]unit_stack = array{}
    StorageLevel<public>:int = 0     # offline cap and unit storage
    LastSeenUnix<public>:float = 0.0 # offline earnings and daily stamp

tycoon_social<public> := class<final><persistable>:      # map 2: meta and stats
    Version<public>:int = 1
    IndexBits<public>:[]logic = array{}   # owned-ever per catalogue id
    LikesReceived<public>:int = 0
    LikesGivenDay<public>:int = 0         # day number of the last like round
    LikesGivenToday<public>:int = 0
    BestValue<public>:float = 0.0
    LoginDay<public>:int = 0
    LoginStreak<public>:int = 0
    RedeemedCodes<public>:[]int = array{}
    LayoutCells<public>:[]int = array{}   # later: grid cell * 4 + rotation per slot, packed in one int
```

Rules (same as [[systems/collection-sim]] §2): write on change, never per tick (a pad, a placement, a collect, every 30 s
of earnings); always write a whole new object; version field + add-only migration; cash as `float`, shown abbreviated
(K, M, B, T, Qa, Qi ...); a rollback of the island resets saves, so test migrations on a private code with real saves.

**Real time:** `GetSecondsSinceEpoch()` returns Unix seconds and **the same value for the whole transaction**, so store
the leave time in one transaction and compute the gap in another [web:dev.epicgames.com verse-api getsecondssinceepoch;
module path /Verse.org/Verse, type (verify in digest); (verify: name and same-value-per-transaction claim are not in references/)]. Epic's LEGO Santa's Toy Factory template does exactly this
(`factory_manager.verse` with the Real Time Clock and persistent data; `daily_gift.verse`, `player_info.verse`,
`upgrade_config.verse` with one price row per level) and caps offline production by **room in the factory container**
[web:dev.epicgames.com lego-santas-toy-factory] (verify: file names and the container cap are not in references/). Copy that pattern: offline earnings fill storage, storage is upgradeable.

---

## 3. Which device or module carries each system (device ladder)

Island setting -> device -> widget carried by a device -> Verse. Verse is the economy and the glue ([[fortnite-fit]] §4).

| System | Carried by | Verse needed for | Lesson / limit |
|---|---|---|---|
| Session | Island Settings: max players **8** (default; BUILD A HOUSE runs 8 [ref:formats/tycoons.md §5]), no rounds, join in progress = spawn immediately, respawn 1 s | - | EndRound restarts Verse; never call it |
| Safe world | Mutator Zone over the whole map: no damage, no build | - | combat off unless a weapon is the verb |
| Plot ownership | 8 physical plots, Player Spawner per plot (disabled until claimed) + Teleporter "home" on the hotbar | free plot on join, release on leave, map player -> plot | one physical plot per player, no instancing [ref:fortnite-fit.md §4] |
| Build pieces | **pre-placed props, hidden at start**, shown in order: `creative_prop.Show()` / `Hide()` from Verse arrays (show also enables collision, hide disables it) [web:verse-api creative_prop/show, /hide]; or a Prop Manipulator per piece group (`ShowProps` / `HideProps`, "Start Hidden") [web:prop-manipulator doc] (verify: not in references/; CONFLICT: the owner's 10 FLOORS build dropped the Prop Manipulator because it failed and used tags + `creative_prop.Hide` [ref:fortnite-fit.md, 10 FLOORS] - default to `creative_prop.Show` / `Hide`) | reveal pieces 1..BuildStep on claim, staggered over ~2 s | never `SpawnProp` for the plot: Epic's page says 100 per script device, 200 per island; forum says far more (conflict, verify) [web:verse-api spawn_prop_result]. Prop Manipulator collision on hidden props: not stated (verify) |
| Buy pads | Trigger on the floor (step-on, the owner's rule [ref:owner-preferences.md §4]) + Billboard "WALLS $250" (150 chars in the intro but 512 in the option - Epic's page contradicts itself [ref:hud-native.md doc conflicts]; keep text short; `SetText`, `ShowText` / `HideText` (verify)) [web:billboard doc, verse-api billboard_device] | price check, owner check, next pad appears | can't afford = red price + error sound, never a purchase prompt [ref:simulator-design.md §3]; Vending Machine prices stop at 999 |
| Earner slots | pedestal props + one Billboard per slot ("Gold Drill - Epic - 12.4K/s") | slot array, $/s sum | ~96 billboards for 8 x 12 slots: performance (guess), measure on Low |
| Earner "work" visual | one looping animated prop or pre-placed VFX Spawner per earner; no physical drops | - | the Roblox dropper -> conveyor -> collector chain as moving physics props would hit the ~50 simulated shapes limit [ref:fortnite-fit.md §3 #38]; fake it visually, pay in Verse |
| Shared source | belt of props on a prop mover / animated track in the hub; Button per unit (`SetInteractionText` with the price) [web:verse-api button_device] (verify: method names not in references/) | spawn table, tier roll, server feed line | park a pool of props and re-skin, never spawn per tick |
| Carry home | Capture Item Spawner (native carry) -> Capture Area on the plot | which unit the item stands for | no steal, so drop-on-death just returns it; BSE froze with per-tick followers [ref:fortnite-fit.md §4] |
| Collect | auto into cash while online; a collect pad (Trigger + floor text) only for offline storage | storage -> cash | walk-over, never a prompt |
| Upgrades | Button / Conditional Button on the earner (`SetItemCountRequired`, `SetInteractionText`) [web:verse-api conditional_button_device] (verify: method names not in references/) | price curve | the menu opens on the player's action only |
| Plot sign + likes | Player Reference device on the sign (`Register(Agent)`, names only this way) [web:verse-api player_reference_device] [ref:fortnite-fit.md §3 #28] + Billboard "Value $1.4B · 132 likes" + Button "LIKE" | value sum, likes per day | one like per visitor per plot per day (default) |
| Rebirth | a stall + Pop-Up Dialog to confirm | reset, multiplier, next stage | the next requirement printed on the stall ("REBIRTH: all 40 pads + 3 Rare") |
| Mission clock | **Timer device with Use Persistence + Load Elapsed Time** (runs while the player is away) [web:timer doc] (verify: references/ only show Timer per player / everyone [hud-native §6] and Tracker persistence; "Load Elapsed Time" and run-while-away are unbacked) | reward | native per-player clock, no Verse time maths |
| Event / daily clocks | **Real Time Clock**: GMT only, Duration Type, repeats in hours / days / weeks, `TimeReachedEvent` [web:rtc doc, verse-api real_time_clock_device] (GMT-only is backed by hud-native.md; the rest and the event name: verify) | event state, server boost | at least one clock on the HUD, the rest on world boards |
| Placement (later) | Input Trigger devices for Nudge / Rotate / Confirm, shown in the key-hint list ("Show on HUD", "HUD Description") [web:input-trigger doc] | grid snap, collision check | input can lag up to ~1 s on the round trip [web:input-trigger doc] (verify: not in references/): snap moves, never free aim |
| Leaderboard | Player Reference devices on a hub board; Stat Creator for a scoreboard column | stat sync on change | - |
| Feedback | Accolades on real actions, VFX Spawner, Audio Player, feed line for Legendary+ drops | which effect per tier | no XP for time (AFK rule) |
| Purchases | In-Island Transactions device + Verse entitlements | entitlement checks | section 9 |

---

## 4. Verse modules (the economy and the glue)

Small, event-driven; one slow loop (1 s) for earnings in the whole island.

| Module | Owns | Listens to | Writes |
|---|---|---|---|
| `tyc_catalogue` | build list rows per stage (pad id, price, piece group, income or look), unit rows (id, name, tier, $/s, prop), mutation table | - | - (the content of each update) |
| `tyc_profile_store` | load, migrate, save on change, offline earnings into storage on join | join / leave | ProfileMap, SocialMap |
| `tyc_plot` | claim / release plots, reveal pieces 1..BuildStep, home teleport | join / leave, home button | plot ownership (session only) |
| `tyc_pads` | next pad visible, price label, owner check, purchase | pad triggers | BuildStep, Cash |
| `tyc_economy` | 1 s tick: sum of slots x level x mutation x rebirth multi; prices | 1 s loop | Cash, pending |
| `tyc_source` | belt spawn table, tier roll, pity, feed line for Legendary+ | belt timer, unit buttons | grants a carry item |
| `tyc_slots` | place / swap / store units, slot cap | capture areas, buttons | Slots, Storage |
| `tyc_sign` | plot value, likes, sign text | likes, value changes (throttled to 1 per 2 s) | LikesReceived, billboards |
| `tyc_rebirth` | requirement, reset, multiplier, next stage | rebirth confirm | Rebirths, Stage, BuildStep, Cash |
| `tyc_clock` | restock, event schedule, server boosts | Real Time Clock, Timers | world boards, HUD timer |
| `tyc_codes`, `tyc_admin`, `tyc_hud` | as in [[systems/collection-sim]] §4 | - | - |

Performance: no per-tick work per earner; pieces revealed in batches with a short sleep between; visuals are parked props;
plot release hides all pieces of the leaving player so the next joiner's save can be shown (test the hide + show swap with
8 players joining at once).

---

## 5. Numbers and curves (start values to tune)

All **(default)** unless tagged; tune on a private code with a stopwatch.

**Build list, stage 1** (the toy): 40 pads; start cash $50; pad 1 costs $20; each pad x1.30 the previous; every third pad
is a look pad (walls, roof, stairs: no income, unlocks the next earner pads); an earner pad pays back in 8 s at pad 1,
x1.13 longer per pad. With only pads, this gives [calc, a 3 s walk per pad assumed; skeptic re-ran the simulation 2026-12-03: pad 1 pays 20/8 = 2.5 per s, not 3.5; other rows moved by <= 11 s]:

| Pad | Cost | Income/s after it | Minute reached | Wait before it |
|---|---:|---:|---:|---:|
| 1 | $20 | 2.5 | 0:03 | 0 s (starting cash) |
| 10 | $212 | 35 | 1:04 | 5 s |
| 20 | $2.9K | 185 | 3:18 | 17 s |
| 30 | $40K | 680 | 9:54 | 57 s |
| 35 | $150K | 1.6K | 17:45 | ~2 min |
| 40 | $556K | 3.0K | 32:01 | ~4 min |

So the first 10 minutes have no gap over 60 s (cheap early buys are the onboarding: removing two raised first-minute
leavers 7 % -> 14 % [ref:simulator-design.md §1]); after minute 15 the source and the clocks carry the gaps. Belt units
shorten stage 1 to about 20-30 min (guess) - rebirth 1 inside session 1 [ref:formats/tycoons.md §12 rule 5].

**Unit tiers at the shared source** (6+ tiers, Fortnite's rarity colours first; owner: common plain, rare glowing,
rarest galaxy [ref:owner-preferences.md §3]):

| Tier | Belt chance | $/s vs Common | Price vs Common |
|---|---|---|---|
| Common | 60 % | 1x | 1x |
| Uncommon | 25 % | 3x | 4x |
| Rare | 10 % | 10x | 15x |
| Epic | 4 % | 35x | 60x |
| Legendary | 0.9 % | 150x | 300x |
| Mythic | 0.1 % | 800x | 2,000x |
| Event tiers | event-only | 3,000x+ | event currency |

Shown odds = real odds, summing to 100 %; pity: a Legendary at the latest after 120 rolls a player saw (counter visible).
Mutations as rows: gold x2 / x5 cost, rainbow x4 / x20 cost; BUILD A HOUSE's Onyx is "income 4x, purchase cost 100x"
[web:search kkslider Build A House notes, unverified].

**Plot:** 12 earner slots in stage 1 (default), +2 per rebirth up to 30; storage 8 h of current income (default, the
offline cap), +2 h per storage level. **Rebirth:** requirement = all stage pads + 3 units of a named tier (Droid: 10,000
credits + three Basic droids [web:igeeks via formats/tycoons.md §0]); +50 % cash multiplier per rebirth; resets cash and
the build list, keeps units, index and likes; every 3rd rebirth unlocks the next stage (a new floor or a bigger plot
dressing). Numbers never stop: multipliers reach 100x+ late (Droid 137.7x-549.5x on screen [ref:formats/tycoons.md §11]).

**Clocks** (Droid shows four at once [ref:formats/tycoons.md §6, §7]):

| Horizon | Default | Shown where |
|---|---|---|
| short | belt restock with a guaranteed Rare+ every 5 min (Droid crate <= ~8 min) | HUD timer top-left + hub board |
| mid | mission timer 30 min, persistent, runs while away (Droid <= ~30 min) | world board on the plot; HUD only while < 1 min |
| long | server event every 3 h for 10 min: luck x2 or a themed tier (Droid mini-event ~2-3 h, House ~4 h) | hub board |
| day | daily gift + streak with one freeze (1x, 1.2x, 1.5x, 2x, 3x; day 7 shown on day 1 [ref:simulator-design.md §4]) | gift prop on the plot |
| week | the weekly show at a fixed slot; countdown from Monday | hub board, thumbnail swap |

Playtime gifts: 3 per session at 5 / 15 / 30 min, front-loaded, on a board, never "must stay" wording.
**Server:** 8 players (default), plots side by side. (Conflict note: collection-sim §3 uses 4-8, default 6, and simulator-design says 1-5 players read as empty - with 8 plots plan solo-friendly pacing and test with 2-3 players; House runs 8 [formats/tycoons.md §12 rule 7].)

---

## 6. The first 60 s and the first 10 minutes (target)

| Time | Beat | System |
|---|---|---|
| 0-5 s | loading card: logo + ONE tip naming a clock ("Rare delivery every 5 min!") | clock |
| 5-10 s | spawn on your own empty plot (foundation only), pad 1 glowing within 5 m, the belt and two finished neighbour plots with value signs in view | plot, pads, sign |
| 10-20 s | pad 1 ($20 of $50): the first earner appears with a build-up effect, "+$2.5/s" over it | pads, economy |
| 20-60 s | pads 2-6, the first look pad raises a wall; money visibly rolls up every second | pads |
| 1-3 min | first walk to the belt: buy a Common, carry it home, place it; a Legendary drop hits the feed for someone else | source, carry |
| 3-5 min | "SLOTS 6/12" sign; first earner upgrade; first like from a visitor or a prompt on a neighbour's sign | upgrades, sign |
| 5-8 min | restock with a guaranteed Rare; second floor of the plot starts | clock, source |
| 8-10 min | ~30 pads bought; rebirth stall shows "REBIRTH: 30/40 pads · 1/3 Rare" | rebirth |
| leaving ~25 min | visible: mission timer 18:00 left, event in 1:40:00, storage "fills in 8 h", rebirth at 90 % | come-back |

No tutorial panel; at most one 5-word HUD line for the first pad. World text teaches: every pad has a name and price,
every earner name / tier / $/s, the rebirth stall its requirement.

---

## 7. Screen and world

Budget: sim / tycoon <= 8 groups / ~20 items, nothing custom in the centre box [ref:hud-budget.md (f) 1-2]. Tycoon
leaders span 4 groups (BUILD A HOUSE, 44/25) to ~9 (Droid) and the count did not separate winners from losers
[ref:formats/tycoons.md §6]: **start at 4, add one group per running clock, stop at 8.** Native combat HUD hidden
(health, minimap, build bar, resources); keep the native quickbar only if the pickaxe or a weapon is a verb.

| Slot | Element |
|---|---|
| top-centre | island logo (<= 7 % H) |
| top-left | next restock / current event + mm:ss (the one HUD clock) |
| top-right | leaderboard header + 2 rows (plot value) - add only when the board in the hub is not enough |
| middle-left | Fortnite's key hints (<= 6): Home, Index, later Nudge / Rotate / Confirm |
| bottom-left | cash (the hero number, 5-6.5 % H [hud-budget (f) 5: sim money 5-6.5 %; counters <= 4 %]) + $/s + rebirth multiplier |
| bottom-centre | hotbar (<= 10): home teleport, index book; or the native quickbar if the pickaxe works |
| bottom-right | active boosts with timers (only while one runs) |
| centre | nothing but Fortnite's interact prompt |

World first: pad prices, earner labels, rebirth requirement, plot sign, mission timer, event countdown on boards. Menus
(index, upgrades) open only on the player's action, centred modal, red X top-right. UI art from the owner (spec pack).

---

## 8. Build order and tests

1. **Toy on a private code** (no art): one plot, 40 pads, 12 slots, save / load, plot claim / release. Test: pad 1 within
   10 s; no gap > 60 s in the first 10 min (stopwatch list); rejoin rebuilds the plot from the save in <= 3 s.
2. **Shared source + carry + 8 plots** with 4-8 test players. Test: someone sees another player grab a Rare in the first
   5 min; 8 joins at once rebuild 8 plots without a hitch; a leaving player's plot frees cleanly.
3. **Clocks + offline:** restock, persistent mission timer, Real Time Clock event, daily gift, offline storage. Test: at
   minute 20 two clocks are visible and one is under 15 min; rejoin after 2 h shows "+$X while away" capped by storage.
4. **Sign, likes, rebirth, index.** Test: rebirth 1 reachable in 20-35 min; value readable on a neighbour sign at 20 m.
5. **Look slice** (gate 8): one finished plot + the belt next to the gate-3 frames; then roll out.
6. **HUD pass** (gate 4) and the screenshot review (gate 9).
7. **Launch** with 30+ unit rows, stage 1-2 build lists, the first weekly show scheduled. **Gate after launch (days 1-3):**
   D1 >= 30 % and >= 1.5 sessions per player per day ([ref:formats/tycoons.md §12 rule 12]; target 40 % / 1.8, the
   leaders' 1.92-1.95; the tycoon row of the launch bar in [[design-gates]] gate 10; a tycoon built on the collection skeleton uses the persistent-sim row), or fix the come-back layer (source, clocks, offline, sign) before adding content. Then about one
   version a week (Droid reached v1.34 in ~7 months [ref:formats/tycoons.md §9]).

---

## 9. Money within Epic's rules

Sell **time, looks and room**, never the win [ref:roblox-method.md §6]; details in [[monetization]]:
- fine: x2 cash for 30 min (duration stated), extra slots or storage, plot paint / themes, pedestal skins, a sign glow,
  saved layout slots;
- with disclosure only: paid random units (odds list, `PaidRandomItem`, blocked for restricted players);
- never: anything paid on or near a wheel or luck roll (rule 4.4.15, from 2026-01-20) - so a furniture **wheel** source
  stays free, no paid spins or luck; prompts at a shortfall; restarting countdowns; "XP" / "Battle Pass" wording.
Monetize after the gate in section 8 passes. (SKILL.md gate 7 asks for one line on monetization, group A only: treat this section as an offer, not part of the recommendation, unless he asked for sales. Link note: [[monetization]], [[verse-gotchas]], [[testing-and-publishing]] are not in `references/` of this package - dead links until added.)

---

## 10. Where the theme goes (the "one new word")

Keep: buy-pad build, shared tiered source, per-earner world labels, public plot sign, 3+ clocks with offline storage,
rebirth that keeps units, 8 per server, weekly versions [ref:formats/tycoons.md §12 (c)]. Own:
- **the thing being built** (treehouse, garage, aquarium, space dock) and its units;
- **the source's look and verb**: a belt (Droid), a free wheel (House), a crane, a pickaxe node that restocks (Prop
  Manipulator resource override "Restock On Delay", 15 s default [web:prop-manipulator doc] (verify: not in references/; same Prop Manipulator caution as section 3));
- **the event identity** (storm, meteor night, delivery rush).
Title: `BUILD A <THING>` or `<THEME> TYCOON`. Word check [api]: "tycoon" 46 islands >= 1,000/d, median D1 16; "build a" 8,
median 18; "house" 12, median 18; "mansion" 7, median 12 = a caption word, not the promise. Thumbnail: before / after
plot split with two $/s numbers, or one glowing top-tier unit on a dark ground [ref:formats/tycoons.md §10].

---

## 11. Open points

- First 60 s of any Fortnite tycoon (join -> first pad, starting cash, pad count) never filmed: all section 5-6 timings
  are defaults; stopwatch a leader (PC task, `yt_frames.py --sb 0`).
- The twelve-island buy-pad median is picked by title, not by gameplay; Infinity Tower Tycoon (32/16, droppers + keys to
  special rooms + daily rewards [web:search 3xbroteam listing]) and CASH TYCOON 2 (30/14) may show what a plain buy-pad
  tycoon needs to reach D1 30: not filmed.
- Prop Manipulator: whether hidden props keep collision; `SpawnProp` limits (doc 100 / 200 vs forum 20,000).
- Billboard cost with ~100 live labels on Low settings; Real Time Clock is GMT only, so the weekly slot is set in UTC.
- Plot claim on 8 simultaneous joins and the reveal time of 40 pieces x 8 plots: not measured.
- How BUILD A HOUSE does free placement (Input Trigger + Verse grid assumed, guess) and whether its likes affect anything.

---

## Verification (skeptic, 2026-12-03)

**Island numbers** (re-run with `fn_platform.py island` / `find` / `genres` / `words` on the epic snapshot, 23-29 Nov): the five
persistent leaders (Droid 59/41 1.92, HOUSE 44/25 1.95, Brainrot Card 55/39 2.06, Miner 2 58/42 2.39, Infinity Tower 32/16 1.59)
and the six buy-pad rows (YOUTUBER 3 17/2 1.34, HACKER 18/4 1.39, GUN 2 24/3 1.39, Mansion Tycoon 5144 12/1 1.22, SUPERMARKET 15/3
1.40, GRASS 9/2 1.16) match. Word check (tycoon 46 / 16, build a 8 / 18, house 12 / 18, mansion 7 / 12) matches.
**Corrected:** genre median D1 15 -> 14 (platform-data.md is older); "ten" buy-pad islands -> twelve (median 17.5 / 3 / 1.37);
pad 1 income 3.5 -> 2.5 per s and the minute column (re-simulated, other rows moved <= 11 s); hero-number size 4-6.5 -> 5-6.5 % H.
Brainrot Card Tycoon is classed `steal_collect` by the script, tycoon by formats/tycoons.md (not changed).

**Claims checked (10+):** 4 x 256 KB + `FitsInPlayerMap` (backed, fortnite-fit §2; forum says 128 KB); Mutator Zone safe world (#12, backed); ~50 simulated
shapes (#38, backed); Player Reference for names (#28, backed); Capture Item + Capture Area carry (#20, backed); EndRound restarts Verse (backed);
Real Time Clock GMT-only (backed, hud-native); rule 4.4.15 and `PaidRandomItem` (backed, roblox-method §6); Vending Machine 999 (backed);
Droid four clocks / crate <= 8 min / rebirth 10K + 3 Basic / v1.34 (backed, tycoons.md). **Not backed by references/, now marked (verify):**
`GetSecondsSinceEpoch` behaviour, LEGO Santa template details, Prop Manipulator methods and Restock On Delay, Timer "Load Elapsed Time",
Input Trigger lag, Button / Conditional Button method names. **Conflicts marked:** Prop Manipulator failed in the owner's 10 FLOORS build;
Billboard 150 vs 512 characters; SpawnProp 100 / 200 vs forum (was already open).

**Consistency:** HUD (8 groups / 20 items, logo <= 7 %, empty centre) fits SKILL gate 4 and hud-budget (f); tycoons.md says cap 9, SKILL says 8, kept 8.
First pad <= 10 s fits gate 5. Conflicts noted in the lines: gate-after-launch 30 % / 1.5 here vs 40 % / 2.0 in collection-sim; server 8 vs 4-8;
launch extras (likes, index, mutations, codes, layouts, monetization) are offers under the scope trace; three links (`monetization`, `testing-and-publishing`, `verse-gotchas`) point to PC-only files not in this package (SKILL.md §10).

**Trust: medium.** Numbers are solid; the Verse / device method names are unverified against the Verse digest; all pad, tier and clock values stay (default).
