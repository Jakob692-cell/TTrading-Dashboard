# System blueprint: the merge sim in Fortnite

> **Read when:** a "merge a X", "fuse", "combine 2 into 1", merge-board, merge-conveyor or "merge tycoon" idea is pitched
> or built - after gates 1-3 (`SKILL.md`), together with gate 7 ([[roblox-method]]). This file is the **build
> architecture** of the merge part only: the plot of units, the merge rule, the tier chain, spawn upgrades, the offline
> crate and the bounded raid. Everything the merge sim shares with the collection sim (profile split, codes, index,
> leaderboard, weekly show, money rules) is in [[systems/collection-sim]]; the factory form (belt -> machines -> storage,
> fuse 3) is in [[systems/idle-factory]]. Both are linked, not repeated. Platform limits: [[fortnite-fit]].
>
> Status: written 2026-12-03 from the Epic API snapshot 23-29 Nov 2026 [api] incl. the daily series [api daily], three
> frames of a Fortnite merge island [yt:fzLrh0Bh5mg f1-f3], frames of the Roblox original [yt:vIR5lcHvQGs f2-f3] and
> Droid Tycoon's fuse machine [yt:JXXk9N7QaLk f2]. Numbers tagged **(default)** are design starting values to tune on a
> private code, not measured facts. Verse here is structure, not compiled code: check every API name against the
> project's Verse digest ([[verse-gotchas]]).
> Web keys: [web:atn-man] allthings.how/how-to-become-overpowered-in-merge-a-nuke-roblox (guide) - [web:man-fan]
> roblox-merge-a-nuke.pages.dev/guide (fan site, low trust) - [web:gwo-merge] gameworldobserver.com/2022/07/25/merge-games-trends-analysis-worth-trying-or-not-appmagic
> (mobile merge market, AppMagic interviews) - [web:earnaldo-cmp] earnaldo.com/blog/merge-a-nuke-vs-steal-a-brainrot
> (affiliate aggregator, search snippet only, low trust).

---

## 0. The one thing to understand first

**A merge sim on its own does not retain on Fortnite yet.** No island that is *only* "merge a X" passes both lines
(D1 >= 30 and >= 1.8 sessions per player per day) over a full week. Merge retains as **one system inside the
collection skeleton** (Droid's fuse, MONSTER COLLECTION's fusion machine).

| | Merge inside a collection skeleton (build this) | Standalone "merge a X" (do not, or only as an event) |
|---|---|---|
| Examples | Star Wars Droid Tycoon (fuse 3, "DROIDS REQUIRED 2/3" on the machine [yt:JXXk9N7QaLk f2]); MONSTER COLLECTION (fusion machine [ref:systems/pet-egg-hatch.md §0]) | SUPER MERGE A NUKE, Merge a Rocket, HERO MERGE TYCOON, GUN ARMY: MERGE & SURVIVE, Zombie Merge Tycoon, Merge A Pet, MERGE A BRAINROT |
| Players per day | 97,382 / 29,690 | 6,312 / 899 / 514 / 1,434 / 34 / 163 / 23 |
| D1 / D7 | **59 / 41**, **63 / 50** | 48 / - (decaying, below), 24 / 8, 26 / 17, 13 / 2, 20 / 12, 9 / 3, 4 / 1 |
| Sessions per player per day | **1.92 / 2.80** | 1.84 (decaying) / 1.47 / 1.32 / 1.19 / 1.15 / 1.14 / 1.19 |
| Source of units | **shared**: one belt or roll for the server, rare spawns announced | own plot spawner; nothing to meet other players at |
| Clocks | crate 04:03, mega crate 02:14:02, next mission 19:32 on screen [yt:JXXk9N7QaLk f2] | a base-lock timer and a paid "2x Cash" button [yt:fzLrh0Bh5mg f2] |

All rows [api, 23-29 Nov 2026]. Title words [api `words`]: "merge" 68 islands, 9 with >= 100 players/day, 2 with
>= 1,000, median D1 of those 31; "fuse" 27 islands, none >= 100/day; "combine" 15, none.

**SUPER MERGE A NUKE is a launch spike, not proof yet.** Its week averages pass the line (D1 48, 1.84), but day by day
[api daily]: players 4,038 -> 11,782 -> 9,731 -> 7,468 -> 4,835 (25-29 Nov); D1 0.60 -> 0.68 -> 0.42 -> 0.29 -> 0.30
(25-29 Nov; 30 Nov is a partial day, 797 players, 0.25); sessions per player 2.11 -> 1.94 -> 1.82 -> 1.73 -> 1.56. The
first two cohorts came back, later ones did not ([ref:formats/party_arcade.md] says the same). **Merge a Rocket** (899/day, 24 / 8, 1.47; players doubled 609 -> 1,214 over 23-28 Nov
but D1 stayed 18-28 and sessions 1.3-1.55 on every day, no decay [api daily]) looks like a near 1:1 port of the Roblox original (guess, the original was not played): loading card "Merge rockets / Earn cash / Attack players",
an upgrade panel "Spawn level lvl 1 $15K · Max rockets lvl 2 (7) $9K · Base lock lvl 1 (01:00) $10K", a paid
"2x Cash ONLY V 50!" button in the HUD [yt:fzLrh0Bh5mg f1-f2]. **HERO MERGE TYCOON** is the near miss: D7 12-21 on
every day, but 1.32 sessions - players come back once a day, not twice (guess: no clock that runs while away).

**What differs:** the retainers give the merge a **source shared with others**, **clocks at several horizons** and a
**collection that is shown and kept**; the merge-only islands spawn units on a private plot, so the only contact with
others is a raid, and nothing pulls the player back except offline cash. The merge itself is a good *minute-to-minute*
verb (mobile merge-2 games hit D1 50-60 but D30 ~10, merge-3/5 games keep better at D30 ~15, figures for successful titles only, 2022 mobile [web:gwo-merge]) - it
fills the first 10 minutes; it does not make day 2.

**The form that can retain** (gate 1): *"Grab <own units> from the shared conveyor, set them on your plot where they
earn, tap two of a kind to merge them up the chain - your crate fills while you are away."* That is
[[systems/collection-sim]] with merge as the sink. **As an event mode** a pure merge works inside another sim:
"MERGE FRENZY, 5 min: the belt drops only pairs, every merge jumps two tiers" (default).

**Fortnite fit:** a merge board dragged with a cursor scores C1 = 0 ("cursor / menu / card play ... drag and drop")
[ref:fortnite-fit.md §6.2]. The Roblox original sells it with a mouse pointer on a "Merge" button
[yt:fzLrh0Bh5mg thumb]. In Fortnite the merge is **walk + interact on units standing in the world** (C1 = 2).
Never copy a merge game's name, units (nukes, rockets) or plot layout; the nuke / rocket title shape is already
crowded (MERGE A NUKE, MERGE A ROCKET NUKE, MERGE ROCKET ADVENTURE, all D1 2-5 [api]).

---

## 1. System map

```
        ┌──────── CLOCKS (golden spawn 10-15 min · belt rare 1-2 h · daily · weekly show) ────────┐
        v                                                                                          v
 SHARED CONVEYOR ──grab──> CARRY (gift box) ──open on plot──┐                                 SPAWN UPGRADES
 (rare tiers, feed line)                                    v                                 (level · speed · cap)
 OWN SPAWNER (every 5 s, tier = SpawnLevel) ──────────> PLOT SLOTS (units earn/s) ──> COLLECT PAD ──> CASH ──┘
                                                            │  ^        │
                                         tap A + tap B ─────┘  └─ MERGE 2->1 (next tier) ──> INDEX / BEST TIER
                                                            │
                         LAUNCH PAD: spend a unit -> raid an unlocked plot (takes uncollected cash only) <- LOCK
 OFFLINE CRATE (units + cash until full) ── on join: "Crate 60/60 - merge them!"         REBIRTH (keep index)
 PROFILE · CODES · LEADERBOARD · DAILY ── shared with [[systems/collection-sim]] §1
```

| # | System | Player-facing job | Must exist at launch? |
|---|---|---|---|
| 1 | Profile + save | as [[systems/collection-sim]] §1 #1, plus slot tiers and crate | yes |
| 2 | Own spawner | a new unit on the plot every few seconds, tier = spawn level | yes - feeds the verb |
| 3 | **Merge 2 -> 1** | tap a unit, tap its twin: one unit of the next tier | **yes - the verb** |
| 4 | **Tier chain** | named ladder Lv1 ... Lv30+, next tier shown as a silhouette | yes (20+ tiers at launch) |
| 5 | Plot slots | units stand and earn; visible cap "7/8" | yes |
| 6 | Collect pad | pending -> cash, walk-over | yes |
| 7 | Spawn upgrades | spawn level (skip the bottom of the chain), spawn speed, slot cap | yes (the three lines both originals show [yt:fzLrh0Bh5mg f2]) |
| 8 | **Shared conveyor** | higher-tier units for the whole server, grab first | **yes - the social source the merge-only islands lack** |
| 9 | **Offline crate** | spawns and cash pile up while away until full; one bar | **yes, version 1** |
| 10 | Base lock + raid | bounded friction: raid takes uncollected cash, never units | launch: lock; raid in week 1 if steal drama is wanted |
| 11 | Rebirth | cash, slots, units -> 0; index and best tier kept; +multiplier | yes, reachable in session 1-2 |
| 12 | Clocks, codes, index, daily, leaderboard, weekly show, live ops | as [[systems/collection-sim]] §1 #12-18 | same timing as there |
| 13 | Earned auto-merge (low tiers) | removes the chore at the bottom of the chain after rebirth 1 | week 1-2 (offer only) |
| 14 | Monetization | §9 | after the gate |

> **Skeptic conflict note (SKILL.md scope trace):** the "Must exist at launch?" column above says **yes** for #8 conveyor,
> #9 crate and #11 rebirth. The scope trace allows library systems only as a one-line offer, one named object each,
> unless the owner asked for them. Read those three "yes" as "yes if the owner confirms the retaining form (§0)", not as
> a default bundle.
>
> **Scope-trace note (SKILL.md):** a library, not a bundle. The merge idea itself needs only #2-#7. Conveyor, crate,
> clocks and rebirth are what the data says retains (§0); raid, auto-merge, codes and index are offers of one named
> object each until the owner asks for them (no unasked extras, gate 4).

---

## 2. Data model and save budget

Budget and rules as [[systems/collection-sim]] §2 (4 maps x 256 KB, ids and counts only, write on change, whole new
object, version field + migration). A merge plot is tiny: one `int` per slot.

```verse
# Structure sketch - verify syntax against the project's Verse digest before use.
merge_profile<public> := class<final><persistable>:      # map 1: progress
    Version<public>:int = 1
    Cash<public>:float = 0.0          # (default) start at 0: the starter pair earns the first cash
    Tiers<public>:[]int = array{}     # one entry per slot: 0 = empty, n = tier n
    SlotCap<public>:int = 8
    SpawnLevel<public>:int = 1        # tier of every own spawn
    SpawnSpeedLevel<public>:int = 0
    LockLevel<public>:int = 0
    CrateCount<public>:int = 0        # units waiting in the crate (all of tier SpawnLevel)
    CrateLevel<public>:int = 0
    BestTier<public>:int = 1          # highest tier ever made (index + leaderboard)
    Rebirths<public>:int = 0
    LastCountedUnix<public>:int = 0   # (verify in digest: Epic's template stores a date_and_time) [ref:systems/idle-factory §2]
# map 2: sim_social as [[systems/collection-sim]] §2 (index bits per tier, codes, login streak, raids)
MergeMap<public>:weak_map(player, merge_profile) = map{}
```

**Offline formula** (one place, `merge_crate`; same pattern and time source as [[systems/idle-factory]] §2):

```
elapsed     = clamp(Now - LastCountedUnix, 0, CrateFillSeconds(CrateLevel))   # the crate is the only cap
CrateCount  = min(CrateCount + floor(elapsed / OfflineSpawnSeconds), CrateCap(CrateLevel))
Pending    += IncomePerSec(Tiers, Rebirths) * elapsed                          # stops when the crate is full
```

Rules that differ:
- **One cap, one bar.** Offline cash and offline units both stop when the crate is full (no 8 h cash cap beside it).
  Not a real conflict with [[systems/collection-sim]] §2 (8 h cap): the crate cap (1 h at start, +1 h per level, 8 h at most, §5) *is* that cap, applied once to cash and units together; same reason as [[systems/idle-factory]] §2.
- **Offline makes units, not merges.** The return is the moment the player merges the crate himself ("Crate 60/60"):
  the verb is the reward. No silent auto-merge offline.
- A merge is one write (two slots -> one); batch saves every 30 s as collection-sim, plus on rebirth.

---

## 3. Which device or module carries each system (device ladder)

Session (6 players, no rounds), world ring, collect pad, rebirth stall, codes, index, daily, leaderboard, feedback and
purchases: as [[systems/collection-sim]] §3. Merge-specific rows:

| System | Carried by | Verse needed for | Lesson / limit |
|---|---|---|---|
| Slot | a pedestal prop + **Button device** per slot, interaction text set per state ("MERGE Lv3", "SELECTED", "EMPTY") (verify in digest: Button interaction-text setter) | slot state, selection | 8-24 slots x 6 plots = up to 144 buttons (guess: fine; measure device count) |
| Unit look | one prop per slot, swapped on merge: `SpawnProp` the new tier, `Dispose` the two old ones (verify in digest) - or a Scene Graph mesh swap (Beta, "use caution when shipping") | tier -> asset table | event-driven, never per tick; test 6 players merging every 2 s for hitches [ref:fortnite-fit.md §4 "Per-tick Verse"] |
| Merge (tap-tap) | interact on unit A (it glows, its twins glow), interact on a twin -> merge; VFX Spawner + Audio Player pre-placed per plot | tier check, write | no carry-follower: the selected unit stays on its pedestal (BSE froze clients with per-tick followers [ref:fortnite-fit.md §4]) |
| Tier labels | "Lv7" and "$/s" over each unit as textures or a digit atlas; the chain board as one sign | - | world text is unreliable; live numbers only where they pay [ref:fortnite-fit.md §4 "Text in the world"] |
| Own spawner | Timer loop in `merge_spawn` fills the first empty slot; "7/8 FULL" sign on the plot | spawn interval, cap | when the plot is full, online spawns stop (default; no hidden overflow); the FULL sign is the merge prompt |
| Shared conveyor | belt mesh with a panner material + pooled props moved by Prop Mover / animated track, as [[systems/idle-factory]] §3; the grabbed unit becomes a **gift box** carried with a **Capture Item Spawner** | spawn table, tier roll, pity, feed line | one carry mesh for all tiers (a box with a tier sticker) avoids a carry asset per tier; opens into the unit on the plot |
| Spawn upgrades | Conditional Button stall per line ("SPAWN LEVEL 3 -> 4  $1.2K") | cost curves | Vending Machine prices stop at 999: prices in Verse |
| Offline crate | one crate prop with 4 fill stages + Pop-Up Dialog on join "Your crate: 60 units, $1.2M" (verify: Pop-Up Dialog `Auto Display` lists Pregame Lobby / Game Start [ref:hud-native.md]; "on join" in a no-round sim is untested) | §2 formula | the dialog is the only modal that opens by itself - shown once, after spawn, never before the player can move [ref:systems/idle-factory §3] |
| Lock | Barrier device around the plot, Timer device for duration; lock button on the plot | lock length, cooldown | the lock is bought with cash, never V-Bucks (§9) |
| Raid (week 1) | launch pad per plot (Capture Area), target board of 5 buttons with Player Reference names; flight as a Cinematic Sequence or Prop Mover path (verify) | target check, cash transfer | "Attack players" in Merge a Rocket wrecks a castle plot [yt:fzLrh0Bh5mg f1, f3]; here the hit is VFX only, nothing is destroyed |

---

## 4. Verse modules

Reuse unchanged from [[systems/collection-sim]] §4: `sim_profile_store`, `sim_economy` (income = sum over slots,
1 s loop), `sim_clock`, `sim_codes`, `sim_hud`, `sim_admin`; `sim_catalogue` holds tiers instead of creatures;
`sim_rebirth` clears the slots and keeps `BestTier`. Add:

| Module | Owns | Listens to | Writes |
|---|---|---|---|
| `merge_board` | slot array, selection state per player, slot cap, prop swap | slot buttons | Tiers, SlotCap |
| `merge_rules` | 2 -> 1 check (same tier, both owned, neither in flight), result tier, index bit on a new best | `merge_board` | Tiers, BestTier, IndexBits |
| `merge_spawn` | own spawn timer per plot, spawn level and speed | 1 s loop (shared with economy) | Tiers |
| `merge_belt` | shared conveyor table, rare roll, pity, feed line | belt timer | grants a gift box |
| `merge_crate` | offline formula, welcome dialog, unpack crate into free slots on demand | join, crate button | CrateCount, Pending |
| `merge_lock_raid` | lock timer and cooldown, raid rules, newcomer shield (first 10 min) | lock button, launch pad | Cash of both players, raid counters |

Performance: identical to collection-sim §4 - one 1 s loop, sums per plot, no per-tick work per unit.

---

## 5. Numbers and curves (start values to tune)

Payback stages and purchase gaps: as [[systems/collection-sim]] §5 (payback 5-10 s at minute 0-1, no gap > 60-90 s in
the first 10 minutes). Merge-specific, all **(default)** unless tagged:

**Merge rule: 2 -> 1.** Both originals merge two [web:atn-man] (re-read 2026-12-03: "Two identical missiles merge into a single nuke one tier higher") [web:man-fan] ((verify), not re-fetched). Conflict with [[systems/idle-factory]] §5
(fuse 3, as Droid [yt:JXXk9N7QaLk f2]): deliberate - in a merge sim the merge *is* the verb and must happen every
10-20 s early; in a factory it is a sink. One rule per game, never both.

**Tier income:** Lv1 = $1/s, **x2.5 per tier**. Two Lv n earn 2 x; one Lv n+1 earns 2.5 x: a merge is +25 % income and
one free slot - both reasons are visible. Lv10 = 3,815 $/s, Lv20 = 3.6e7 $/s (abbreviate as collection-sim §2).

**Chain length:** reaching Lv n from Lv1 spawns takes 2^(n-1) spawns. At one spawn per 5 s: Lv4 in 40 s, Lv6 in 2.7 min,
Lv8 in 10.7 min, Lv10 in 43 min - so **spawn level** (spawns start at a higher tier) carries progress after minute 5.
Launch with 30+ tiers; show the next 3 as silhouettes on the chain board.

| Upgrade line | Start | Step | Cost curve |
|---|---|---|---|
| Spawn level | Lv1 | +1 tier | first at ~4-6 min of income; x3 per level (Merge a Rocket: $15K at level 1 [yt:fzLrh0Bh5mg f2]) |
| Spawn speed | 5 s | -0.5 s to 2 s | x2 per level |
| Slot cap | 8 | +1 to 24 | x2 per slot (Merge a Rocket starts "Max rockets lvl 2 (7)" [yt:fzLrh0Bh5mg f2]) |
| Lock | 60 s | +30 s to 10 min | x2.5 per level (Merge a Rocket lvl 1 = 01:00 [yt:fzLrh0Bh5mg f2]; Roblox original seen at 09:11 [yt:vIR5lcHvQGs f3]) |

**Lock cooldown:** 30 s between locks [web:atn-man]. **Raid:** costs one unit of Lv >= 5 (a sink), takes 10 % of the
target's uncollected cash, never units or upgrades; locked and shielded plots cannot be targeted. The Roblox original
"resets progress" of a raided base [web:atn-man] - **refused**: a minute-3 player never loses more than ~10 min of income
(collection-sim §5 rule).

**Offline crate:** offline spawn every 60 s; crate 60 units = full in 1 h at start, +1 h per crate level, 8 h cap. Target:
full again within 3-5 h at day 2-3, so the natural return is twice a day (the 1.8-sessions line, [api]).

**Shared conveyor:** one gift box every 6 s for the server, tier = SpawnLevel of the grabber + 1 to + 3, rare + 6 with a
feed line ("Lv14 on the belt!"); pity as collection-sim (120 boxes). Nobody waits > 30 s for a grab chance.

**Rebirth:** first at ~30-45 min; cost x2.5 per rebirth; +50 % cash per rebirth (collection-sim); clears cash, slots,
upgrades; keeps index and `BestTier`. The Roblox original caps at 3 rebirths [web:atn-man]; here no cap, the chain is
the content. **Earned auto-merge** (offer): after rebirth 1, tiers below SpawnLevel - 2 merge by themselves.

**Clocks:** golden spawn every 10-15 min for 3 min (own spawns +2 tiers); conveyor rare every 1-2 h; daily and weekly
as collection-sim §5. Content: new tiers at the top of the chain each week (Roblox original: Fridays [web:atn-man]).

---

## 6. First 60 s and first 10 minutes (target)

| Time | Beat | System |
|---|---|---|
| 0-5 s | loading card: logo + ONE tip that names a clock ("Golden spawn every 10 min!") | clock |
| 5-10 s | spawn on the own plot; **two Lv1 units already stand there**, both glowing "MERGE"; in view: the conveyor, neighbours' plots with Lv9-Lv12 units and their $/s signs | world |
| 10-15 s | first merge (tap, tap): Lv2, pop sound, "+$2.5/s" | merge |
| 15-60 s | a unit spawns every 5 s; three more merges -> **Lv4 before 60 s**; first walk over the collect pad | spawn, collect |
| 1-3 min | first slot-cap sign "8/8 FULL - merge!"; first spawn-speed upgrade | slots, upgrades |
| 3-5 min | first gift box grabbed off the conveyor (Lv+2); a neighbour locks his plot in view | conveyor, lock |
| 5-8 min | spawn level 2: own spawns start one tier higher; chain board shows Lv8 silhouette | upgrades, chain |
| 8-10 min | golden spawn event (3 min): spawns +2 tiers, first Lv8 | clock |
| leaving at ~20 min | visible: crate "full in 1:00 h", next golden spawn 6:12, conveyor rare in 0:48 h, rebirth bar 45 % | come-back |

No tutorial panel; each object prints its one verb ("MERGE Lv3", "COLLECT", "SPAWN LV 2 -> 3  $480").

---

## 7. Screen and world

HUD as [[systems/collection-sim]] §7 (sim budget <= 8 groups / ~20 items, centre free, native combat HUD hidden
[ref:hud-budget.md]), but start with **5 groups**: cash + $/s bottom-left, one event timer top-left, leaderboard
top-right, key hints middle-left (native), boosts bottom-right (conflict with gate 4 / no unasked extras: boosts exist
only once x2 cash is sold, §9 after the gate - at launch this is 4 groups; leaderboard and a cash counter need the
owner's words, gate 4). Tier numbers, $/s, slot cap, crate fill and lock timer live
**on the objects**. Not ported from the originals: the clickable "Leaderboards / Index / Rebirth" column, the
"Locked (00:55)" / "Upgrade" bar top-centre, the "x2 Cash ONLY 9" and "2x Cash ONLY V 50!" buttons and the
"FREE NUKES: join group, like game, claim" board [yt:vIR5lcHvQGs f2-f3] [yt:fzLrh0Bh5mg f2] - no cursor in play, no paid
button in the HUD, no reward for likes. Upgrades open only on stepping onto the stall (centred modal, red X top-right).

World: plots of 8-24 pedestals in a 4-wide grid, each plot <= 15 m deep; the conveyor runs through the middle of the
ring so every plot sees it; the chain board and the crate stand at the plot entrance.

---

## 8. Build order and tests

1. **Merge toy on a private code** (no art): one plot, 8 slots, spawner, tap-tap merge, 20 tiers, collect pad, save /
   load. Test: first merge within 15 s; Lv4 within 60 s; a selection never leaves a unit stuck "SELECTED" after the
   player walks away (timeout 10 s, default).
2. **Prop swap stress:** 6 test players merging every 2 s for 10 min. Test: no server hitch on the plots (watch
   movement acknowledgements); fall back to Scene Graph swap or a pooled-props design if it hitches.
3. **Upgrades + crate + offline.** Test: end the game, wait 2 min, rejoin -> crate +2, pending = rate x 120 s
   [ref:systems/idle-factory §8 test method]; no purchase gap > 90 s in the first 10 minutes (stopwatch list).
4. **Shared conveyor + lock** with 3-6 players. Test: nobody waits > 30 s for a grab chance; a lock blocks a raid.
5. **Clocks, rebirth, index, codes** as collection-sim. Test: at minute 20 two clocks visible, one under 15 min.
6. **Raid** (if wanted). Test: a raided player loses <= 10 min of income; a newcomer is never a target.
7. **Look slice, HUD pass, screenshot review** (gates 8, 4, 9).
8. **Launch** with 30+ tiers. **Gate after launch:** judge **cohorts of days 4-7, not days 1-2** - SUPER MERGE A NUKE
   showed D1 60-68 on its first two cohorts, 42 on the third and 25-30 after [api daily]. Pass = D1 >= 35 and >= 1.8 sessions per
   player per day on days 4-7. If D1 holds but sessions < 1.5, the crate / clock layer is wrong; if D1 < 25, the first
   10 minutes fail. Then a version a week, each with new top tiers or a timed event.

---

## 9. Money within Epic's rules

As [[systems/collection-sim]] §9. Merge specifics:
- fine: x2 cash for 30 min (duration stated), extra slots, bigger crate (more hours, not instant fill), cosmetic unit
  skins and pedestal looks, a permanent faster spawn or a permanent low-tier auto-merge (sells time; flag
  "Consequential to Gameplay") - the Roblox original sells "Auto Merge" and "x2 Spawn Rate" [yt:vIR5lcHvQGs f2].
- never: paid raids, paid lock time or protection, paid recovery after a raid; a purchase prompt on "8/8 FULL" or on
  the welcome-back dialog (shortfall moments); a paid button in the HUD; rewards for joining a group or liking the
  island; paid tier rolls without the odds list (disclosure flag), and nothing paid near a spin or luck wheel
  (rule 4.4.15).

---

## 10. Where the one new word goes

Keep: shared conveyor, plot that earns, tap-tap merge 2 -> 1, a long visible chain, spawn level, offline crate, clocks,
weekly top tiers. Own:
- **the unit and its chain** (own designs that visibly grow tier by tier: a seed that becomes a tree, a pebble that
  becomes a planet - never nukes / rockets / brainrots from the trend),
- **the merge moment** (what the two units do when they meet: own VFX and sound, crisp, not a screen flash),
- **the event identity** (what the golden spawn and the weekly show change).
Title: `MERGE <OWN NOUN>` or `<OWN NOUN> MERGE TYCOON`; "merge" pulls (2 islands >= 1,000/day, median D1 31 [api]),
"fuse" and "combine" do not (none >= 100/day [api]).

---

## 11. Open points

- Gate 2 is not scored here: no `FFS n/10` is claimed for the merge form (C1 = 2 for walk + interact is argued in §0
  only; up to 144 slot buttons and prop swaps are C4 risks). Score it in the pitch.
- SUPER MERGE A NUKE was not filmed: how it merges in Fortnite (tap-tap, carry, pad), its plot size and whether it
  has a shared source are unknown. Its D1 trend may recover with updates; re-check with the next snapshot.
- The Roblox original's numbers come from guides and a fan site ([web:atn-man], [web:man-fan]); the claim of ~12,700
  CCU and 5.4M visits in two weeks is an aggregator snippet [web:earnaldo-cmp] (low trust, page 410 on fetch).
- [yt:vIR5lcHvQGs] is RoBros, "We Merged the STRONGEST NUKES in Roblox!" (title and channel as stated by the draft author;
  `frames/sys_idle-factory/vIR5lcHvQGs_meta.json` holds only an HTTP 429 error, so this is (verify); [[systems/idle-factory]]
  §11 still says "not recorded"); "Locked (09:11)" fits a lock that upgrades to ~10 min.
- Merge 2 vs 3 on Fortnite is untested; the mobile retention gap [web:gwo-merge] is a different market (2022).
- Prop swap method (`SpawnProp` / `Dispose` vs Scene Graph mesh swap) and the Button interaction-text setter: verify
  in the digest and in test 2 before building 24 slots per plot.

---

## Verification (skeptic, 2026-12-03)

- **checked:** 9 island rows plus 4 title-word counts re-run with `fn_platform.py island` / `find` / `words` (Droid
  97,382 / 1.92 / 59-41; MONSTER COLLECTION 29,690 / 2.80 / 63-50; SUPER MERGE A NUKE, Merge a Rocket, HERO MERGE
  TYCOON, GUN ARMY, Zombie Merge, Merge A Pet, MERGE A BRAINROT: all players, D1 / D7 and sessions match), the
  SUPER MERGE A NUKE daily series (players, D1, sessions per player recomputed from `metrics.jsonl`), and the daily
  series of Rocket, HERO, Droid, MONSTER. Claims: 4 maps x 256 KB (fortnite-fit §2), Vending Machine 999, rule 4.4.15,
  Capture Item Spawner carry, Scene Graph Beta, BSE per-tick freeze, C1 "cursor / drag and drop" = 0, Pop-Up Dialog,
  [web:atn-man] re-fetched (2 -> 1, 30 s lock cooldown, 3 rebirth cap, Friday updates, "resets progress"),
  [web:gwo-merge] re-fetched (D1 50-60 / D30 ~10 merge-2, D30 ~15 merge-3/5), frames re-read (Merge a Rocket panel
  $15K / $9K / $10K, 01:00, "2x Cash ONLY V 50!"; RoBros "Locked (00:55)" and "(09:11)", Auto Merge and x2 Spawn Rate
  boards, FREE NUKES; Droid fusion "2/3", Next Crate 04:03, Mega Crate 02:14:02, Next Mission 19:32).
- **corrected:** Rocket "flat for 7 days" (players doubled; retention flat); HERO D7 range 13-21 -> 12-21; SUPER MERGE
  D1 series labelled by day (0.25 is a partial 30 Nov) and the gate text "25-30 after" now includes the 42 on day 3;
  gwo-merge figures scoped to successful titles, 2022 mobile; the "conflict with collection-sim 8 h" is not a conflict;
  scope-trace and HUD conflicts noted next to the lines (conveyor / crate / rebirth "yes at launch", boosts group).
- **marked (verify):** Pop-Up Dialog "on join" in a no-round sim; [web:man-fan] (not re-fetched); RoBros title and
  channel of vIR5lcHvQGs (meta file is a 429 error); "near 1:1 port" of Merge a Rocket (guess); Button interaction-text
  setter, `SpawnProp` / `Dispose`, Cinematic Sequence or Prop Mover raid flight (already flagged in the draft, not in
  any reference); ~12,700 CCU / 5.4M visits snippet [web:earnaldo-cmp] (low trust, unchanged); "Consequential to
  Gameplay" flag use for auto-merge (flag name is in references, applicability is a guess); all **(default)** numbers.
- **not re-checked:** [web:earnaldo-cmp] page (410); platform-data 58 / 48 for MONSTER COLLECTION in older tables vs 63 / 50 (resolved 2026-12-03: 63 / 50 is the players-weighted value; platform-data §6 now carries it)
  from the live API (the draft uses the API value).
- **trust:** medium-high. Every island number now matches the API snapshot; the design numbers are defaults by label;
  the Verse and device lines stay structure, not compiled code.
