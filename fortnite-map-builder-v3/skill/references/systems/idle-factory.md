# System blueprint: the idle / factory sim in Fortnite

> **Read when:** an idle, incremental, clicker, factory, conveyor, "merge a X" or "<thing> factory tycoon" idea is
> pitched or built - after gates 1-3 (`SKILL.md`), together with gate 7 ([[roblox-method]]). This file is the **build
> architecture** for the factory part only: production, storage, offline output, belts, machines, merge. Everything the
> factory shares with the collection sim (profile, codes, leaderboard, weekly show, money rules) is in
> [[systems/collection-sim]] and is linked, not repeated. The **why** per island is in [[formats/tycoons]] and
> [[formats/brainrot_sims]]; the platform limits in [[fortnite-fit]].
>
> Status: written 2026-12-03 from the Epic API snapshot 23-29 Nov 2026 [api], the tycoon research of 2026-11-30 and a
> doc check of Epic's LEGO Santa's Toy Factory template the same day [web:epic-lego]. Numbers tagged **(default)** are
> design starting values to tune on a private code, not measured facts. Verse here is structure, not compiled code:
> check every API name against the project's Verse digest ([[verse-gotchas]]).
> Web keys: [web:epic-lego] dev.epicgames.com/documentation/en-us/fortnite/lego-santas-toy-factory-in-unreal-editor-for-fortnite -
> [web:gag-offline] bloxinformer.com/wikis/grow-a-garden and gamepressure.com (pets no longer grow offline) -
> [web:mh-reinc] devforum.roblox.com/t/miners-haven-reincarnation-4-5-2020/511714 - [web:ef-offline]
> earnaldo.com/blog/the-everything-factory-free-robux-guide (affiliate site, low trust) - [web:fs-listing]
> roblox.com/games/5288164730/Factory-Simulator.

---

## 0. The one thing to understand first

**A standalone idle factory does not retain on Fortnite.** A factory that is the earning engine *under a collection of
tiered units* does. Same machines, same belts in a thumbnail; opposite numbers:

| | Factory under a collection (build this) | Standalone idle / factory / clicker (do not) |
|---|---|---|
| Examples | Star Wars Droid Tycoon, Miner Tycoon 2, STEAL THE OIL TYCOON, Brainrot Card Tycoon, SUPER MERGE A NUKE (new), GROW THE BRAINROT (pedestals that level while you play) | CHRISTMAS FACTORY TYCOON, Pizza Factory Tycoon, CRUSH FACTORY, ZOMBIE TYCOON APOCALYPSE, CHARGE YOUR PHONE WITH POTATOES, "+1 Kick Power For Egg", Be The Biggest Streamer |
| D1 / D7 | 48-66 / 39-66 | 3-15 / 0-6 |
| Sessions per player per day | **1.84-3.80** | **1.10-1.25** |
| What the factory makes | **units with a rarity** (droids, ore, oil, cards, nukes) that are owned, shown and merged | money from a fixed line; a number goes up |
| Other players | one shared spawn source, grab first; public plot value | parallel solo plots |
| While away | offline earnings, mission timers, 3-4 clocks | nothing; the line stops when you leave |

Numbers [api, 23-29 Nov 2026]: Droid 97,382/day, 59/41, 1.92; Miner Tycoon 2 58/42, 2.39; STEAL THE OIL 49/41, 2.42;
Card Tycoon 55/39, 2.06; SUPER MERGE A NUKE 6,312/day, D1 48, 1.84 (6 days live); GROW THE BRAINROT 66/66, 3.80 (note: [[formats/brainrot_sims]] lists 68 / 67 for the same island; the snapshot row gives 66 / 66 - use the snapshot). Losers:
CHRISTMAS FACTORY TYCOON 9/3, 1.15; Pizza Factory 9/0, 1.18; CRUSH FACTORY 13/6, 1.13; ZOMBIE TYCOON 15/3, 1.21; CHARGE
YOUR PHONE 7/-, 1.10; +1 Kick Power 7/-, 1.12; Be The Biggest Streamer 3/-, 1.25 (144/day). Platform: tycoon genre median D1 14 / D7 2, 1.26 sessions; title word
"factory" 272 islands, 1 above 1,000/day, D1 9; "idle" 26 islands, none above 100/day; "clicker" none above 100/day;
"merge" 2 above 1,000/day, median D1 31 [api `words`].

**Near misses** (D1 >= 30 but < 1.8 sessions): Infinity Tower Tycoon 32/16, 1.59; Toy Factory Tycoon 37/20, 1.60 (209
players/day, too small to trust); STAR WARS TYCOON 30/14, 1.55; CASH TYCOON 2 30/14, 1.43; Lumberjack Heroes 30/15, 1.47
(349/day) [api]. They have the tycoon skeleton (plot, upgrades, rebirth) but players come once a day: what they lack
against Droid is the shared tiered source and the clocks that run while away ([[formats/tycoons]] §11 points 2-3).

What differs, in one line: the retainers produce **things** with a tier and a place in a collection, and **storage that
fills while you are gone**; the losers produce a number. Epic's own factory template is built around exactly that
come-back: "the factory keeps producing toys even when the player is not in the game as long as there is room in the
factory container" [web:epic-lego]; Grow a Garden sells "your plants grow even while you're offline" [web:gag-offline] (verify: bloxinformer returned 403 on re-check, quote not re-read; secondary guides agree crops grow offline while pet levelling stopped, gamepressure).

**Use as an event mode:** a pure factory works as a 5-10 min server event inside a collection sim ("OVERCLOCK: every
belt x3, merge costs halved") - not as the game.

**One-sentence shape** (gate 1): *"Grab <own units> off the shared belt, put them to work in your factory, they fill
your storage even while you are away - merge three into a rarer one."* Own units and theme; never a Roblox game's
name, art or layout, never the Droid/Star Wars look.

**Compliance first:** offline output computed on rejoin is fine (Epic's template does it [web:epic-lego]). Not fine:
XP for time or standing still (AFK-XP rule, [[fortnite-fit]] §5), "must stay in game" wording, rewards for continuous
watching ([[roblox-method]] refuse list). Income may tick while the player stands; **Accolades only on real actions**
(merge, mission sent, rebirth).

---

## 1. System map

```
              ┌──────── CLOCKS (crate <= 8 min · mission <= 30 min · mini-event 2-3 h · weekly show) ────────┐
              v                                                                                              v
 SHARED BELT ──grab──> CARRY ──place──> MACHINE SLOTS ──output/s──> STORAGE (cap!) ──collect──> CASH ──> UPGRADES
 (tiered units,           (native)        │   ^   │                     ^      │                         (machine level,
  server-wide feed)                       │   │   └─send──> MISSIONS ───┘      │                          storage, belts)
                                          v   │      (timer, runs offline)     v                               │
                                       MERGE 3->1 ──> INDEX           OFFLINE REPORT on join             REBIRTH (cash -> 0,
                                                                     ("+1.2M while away, storage 100 %")   units + index kept)
 PUBLIC PLOT SIGN (value/s, likes) · LEADERBOARD · CODES · DAILY ── shared with [[systems/collection-sim]] §1
```

| # | System | Player-facing job | Must exist at launch? |
|---|---|---|---|
| 1 | Profile + save | as [[systems/collection-sim]] §1 #1, plus production state | yes |
| 2 | Shared belt (source) | tiered units for the whole server, grab first; feed line on rare spawns | yes - the social friction of this form (replaces steal) |
| 3 | Unit catalogue + rarity | what can work in a machine, its output/s | yes (6+ tiers) |
| 4 | Machine slots | a unit in a machine produces per second; visible cap "6/12" | yes |
| 5 | **Storage** | output piles up in one container with a cap; fill shown on the container | **yes - this is the come-back** |
| 6 | Collect | storage -> cash, walk-over pad on the container | yes |
| 7 | **Offline production** | storage keeps filling while away, up to the cap; one welcome-back report | **yes, version 1** |
| 8 | Upgrades | machine level, storage size, belt speed / luck | yes (3 lines) |
| 9 | Merge / fuse | 3 of a tier -> 1 of the next (the tier ladder that "merge" titles sell) | yes |
| 10 | Missions | send a unit away for 15-30 min, it returns with loot (runs offline) | week 1 |
| 11 | Active boost ("overclock") | hit a machine with the pickaxe for a short x2: gives the hands a job | yes (cheap) |
| 12 | Rebirth | cash -> 0, units and index kept, +multiplier, +storage hours | yes, reachable in session 1 |
| 13 | Clocks + events | as [[systems/collection-sim]] §5 clocks, factory cadence in §5 below | yes |
| 14 | Public plot sign | owner, output/s, likes, readable from the belt | yes |
| 15 | Index, codes, daily, leaderboard, weekly show, live ops | as [[systems/collection-sim]] §1 #12-18 | same timing as there |
| 16 | Steal | optional; the shared belt already carries the friction (**differs from [[systems/collection-sim]] §1 #8 where steal is a launch must**; deliberate) | no (week 3+ only if D1 holds and players ask; never paid) |
| 17 | Monetization | §9 | after the gate |

> **Scope-trace note (SKILL.md):** this table is a library of systems, not a recommended bundle. In a real pitch every row needs a source ([owner: his words], [genre sheet line n] or [aber]); missions, overclock, index, codes, daily, leaderboard, rebirth and public sign are offers of one named object each until he asks for them. Production + storage + collect + offline report is the only part the "factory" idea itself requires.

---

## 2. Data model and save budget

Budget and rules as [[systems/collection-sim]] §2 (4 maps x 256 KB, ids and counts only, write on change, whole new
object, version field). What the factory adds is **time**: the save must hold when production was last counted.

Epic's template shows the pattern: `factory_manager.verse` (Factory Manager device) "measures how much time has passed
while the player was away by using persistent data and the Real Time Clock device", then computes production for that
span; persistence lives in `player_info.verse` as `PlayerInfoMap` (a `weak_map` from player to `player_info`) with a
`Version` field; time helpers in `real_time_device.verse`, `date_and_time.verse`, `time_interval.verse`; prices, max
levels, speeds and storage sizes in `upgrade_config.verse`; four belts share one factory storage [web:epic-lego].
**Copy that time source; do not invent one.**

```verse
# Structure sketch - verify syntax against the project's Verse digest before use.
machine_slot<public> := class<final><persistable>:
    UnitId<public>:int = -1        # catalogue row working here; -1 = empty
    Mutation<public>:int = 0
    Level<public>:int = 1          # machine upgrade level

factory_profile<public> := class<final><persistable>:    # map 1: production
    Version<public>:int = 1
    Cash<public>:float = 50.0      # starting cash (default)
    Stored<public>:float = 0.0     # output in the container, not yet collected
    StorageLevel<public>:int = 0
    SlotCap<public>:int = 6
    Slots<public>:[]machine_slot = array{}
    Inventory<public>:[]int = array{}   # unit ids carried / benched (counts packed per id if large)
    Rebirths<public>:int = 0
    LastCountedUnix<public>:int = 0     # (verify in digest: the template stores a date_and_time, not an int)
    MissionEndUnix<public>:[]int = array{}  # one per mission bay; 0 = idle
    MissionUnitId<public>:[]int = array{}

# map 2: sim_social exactly as [[systems/collection-sim]] §2 (index bits, codes, login streak, best rate)
FactoryMap<public>:weak_map(player, factory_profile) = map{}
```

**Offline formula** (one place, `fac_offline`):

```
elapsed   = clamp(Now - LastCountedUnix, 0, SanityCapSeconds)      # negative = clock skew -> 0; SanityCapSeconds only guards bad clocks (e.g. 30 days), the gameplay limit is StorageCap
produced  = PermanentRatePerSec(profile) * elapsed * OfflineEfficiency
Stored    = min(Stored + produced, StorageCap(StorageLevel, Rebirths))
missions  = every MissionEndUnix <= Now is "ready" (loot granted at the bay, not silently)
```

Rules that differ from the collection sim:
- **Count while online too**: write `LastCountedUnix` with the 30 s batch save, not only on leave - a crash or a
  kicked client fires no clean leave event (guess; the template's own advice is to test by ending the game, waiting
  2 min, starting again [web:epic-lego]).
- Timed boosts (x2 for 30 min, overclock) never count offline; only permanent multipliers do.
- Storage cap is the offline cap: no second hidden limit. The player sees one bar fill. **Conflict with [[systems/collection-sim]] §2 (offline cap default 8 h):** here the cap is the storage size (20 min -> 12 h, §5); deliberate, because the factory's come-back is the storage bar - keep one rule per game, do not stack both.
- "Every time you push changes to the session, the factory progress will be reset" [web:epic-lego]: test offline
  maths on a private published code with real saves, never only in an edit session.

---

## 3. Which device or module carries each system (device ladder)

Session, world ring, carry, collect pad, rebirth stall, codes, index, daily, leaderboard, feedback and purchases: as
[[systems/collection-sim]] §3. Factory-specific rows:

| System | Carried by | Verse needed for | Lesson / limit |
|---|---|---|---|
| Shared belt | a belt mesh with a **scrolling (panner) material** for motion + a pool of parked unit props re-skinned per spawn, moved by Prop Mover devices or an animated track (verify in digest: Prop Mover options) | spawn table, tier roll, pity, "rare spawned" feed line | never move props by Verse `MoveTo` per tick (positions arrive in bursts, static props hang [ref:fortnite-fit.md §4]); never physics-sim the belt (<= 50 simulated shapes) |
| Grab | **Capture Item Spawner** / Carryable Spawner as the unit in hand, native drop on death | which unit the item stands for | as collection-sim; grab-first is the drama |
| Machine slot | a machine prop per slot + Capture Area or Button "PLACE"; unit prop parked on the machine | slot array, rate per slot | one physical plot per player; machines static, no animated rigs (C4 of [[fortnite-fit]]) |
| Production line visuals | **fake**: a short looped VFX (sparks / puffs) and the belt panner; product props are not simulated | none | Roblox factory games (Miner's Haven style) move ore physically through upgraders into a furnace (verify: the Miner's Haven post [web:mh-reinc] only mentions processed ore, furnaces and reincarnation, and the Factory Simulator listing [web:fs-listing] mentions workers and "factory segments", not ore or conveyors); in Fortnite the value is computed and the line is decoration |
| Storage | one container prop with 4 fill stages (mesh or material swap at 25 / 50 / 75 / 100 %) + "FULL" light | fill %, cap | world text is unreliable: stages are meshes, **one** live number on the container at most [ref:fortnite-fit.md §4 "Text in the world"] |
| Collect | Trigger on a pad in front of the container (walk-over) | Stored -> Cash | never a prompt [ref:simulator-design.md §3] |
| Offline report | **Pop-Up Dialog** on join, one button "COLLECT" | the formula of §2 | shown once, after spawn, never before the player can move |
| Merge / fuse | a merge machine: Capture Area or Button "PLACE UNIT", requirement on the machine "2/3"; VFX Spawner + Audio Player on success | tier check, consume 3, grant 1 | requirement printed on the machine, as Droid's "DROIDS REQUIRED 2/3" [ref:tycoons.md §0] |
| Missions | a mission bay per plot: Button "SEND", world timer on the bay | end time, loot table | runs on real time, so it also runs offline |
| Overclock | pickaxe hit on the machine (damage event on a prop, verify in digest) or Button "hold" as fallback; Timer device for duration | x2 for 20 s, cooldown | gives the hand a native verb (C1 = 2); keep the native quickbar if the pickaxe is a verb ([[formats/tycoons]] §6) |
| Upgrades | Conditional Button on each machine ("LV 4 -> 5  $1.2K") | cost curves | Vending Machine prices stop at 999: real prices in Verse |
| Public plot sign | a sign prop + Player Reference device for the name + one number | output/s, likes | names only via Player Reference / UI |
| Clocks | Real Time Clock (events, daily), Timer devices (crate, overclock), world boards | `sim_clock` | as collection-sim |

---

## 4. Verse modules

Reuse from [[systems/collection-sim]] §4 unchanged: `sim_catalogue` (units instead of creatures), `sim_profile_store`,
`sim_clock`, `sim_codes`, `sim_hud`, `sim_admin`, `sim_rebirth` (keeps units). Add or replace:

| Module | Owns | Listens to | Writes |
|---|---|---|---|
| `fac_time` | current UTC from the template's real-time device; no other time source | Real Time Clock | - |
| `fac_production` | rate per slot (unit tier x machine level x multipliers), 1 s tick into Stored, cap check | 1 s loop (the only loop), slot changes | Stored |
| `fac_offline` | §2 formula on join, welcome-back dialog, LastCountedUnix in the 30 s save | join, save batch | Stored, LastCountedUnix |
| `fac_belt` | server-wide spawn table, tier roll, pity, spawn interval, feed line | belt timer | grants a carryable |
| `fac_machines` | place / remove, machine level, slot cap | capture areas, buttons | Slots, SlotCap |
| `fac_merge` | 3 -> 1 rules, index bit on new tier | merge machine | Slots / Inventory, IndexBits |
| `fac_missions` | send, end time, loot, ready state | bay buttons, join | MissionEndUnix, MissionUnitId |
| `fac_overclock` | short boost, cooldown, anti-macro (one hit per 0.5 s counts) | pickaxe / button | session-only boost |

Performance: identical to collection-sim §4 - one 1 s loop for the whole island, sums per plot, parked props.

---

## 5. Numbers and curves (start values to tune)

Rarity ladder, payback stages and purchase gaps: as [[systems/collection-sim]] §5 (payback 5-10 s at minute 0-1, no
gap > 60-90 s in the first 10 minutes). Factory-specific, all **(default)** unless tagged:

**Storage and offline** (the curve that decides sessions per day):

| Stage | Storage holds (at current rate) | Why |
|---|---|---|
| session 1 start | 20 min of output | the first "FULL" happens in the first session; the player learns the loop |
| after storage upgrade 1-3 | 2 h | fills between school / lunch / evening visits |
| rebirth 1+ | +1 h per rebirth, cap 12 h | Droid sells "offline earnings" as a rebirth perk [ref:tycoons.md §0] |
| offline efficiency | 100 % into storage | the cap is the only limit; one honest bar |

Target: the storage is **full again within 3-5 h** for an average player at day 2-3, so the natural return is two or
more times a day (retainers 1.84-3.80 sessions, losers 1.10-1.25 [api]).

**Machines:** slot cap 6 at start, +1 per upgrade to 24; slot cost x2 per slot. Machine level cost x1.15 per level, output
+10 % per level, a x2 milestone every 25 levels (classic idle convention, (guess)). Unit tier: ~4-6x price, ~3-4x output of
the tier below, as collection-sim.

**Merge:** 3 of a tier -> 1 of the next (Droid fuses 3 [ref:tycoons.md §4]); the merged unit earns ~3.5x one input, so a
merge is a small gain (+17 %) plus a free slot. Show the ladder on the merge machine.

**Belt:** one unit every 4 s for the server (guess; Droid's belt interval not measured [ref:tycoons.md §7]); rare tiers
announced in the feed; pity as collection-sim (120 rolls). With 6 players a belt every 4 s = one grab chance every
~24 s per player: tune so nobody stands > 30 s without a grab.

**Overclock:** x2 output for 20 s, cooldown 60 s; pickaxe hits only count on the own machines.

**Rebirth:** first at ~20-30 min of play (tycoon rule 15-25 min (guess) [ref:tycoons.md §12]); Droid: 10,000 credits +
three Basic droids [web:igeeks via tycoons.md §0]; requirement = one big number + 3 named units of a tier; +50 % output
per rebirth; cash -> 0, units and index kept.

**Clocks** (factory cadence, from Droid's on-screen timers [ref:tycoons.md §7]):

| Horizon | Default | Shown where |
|---|---|---|
| short | crate on the belt every 6-8 min (Droid <= ~8 min) | HUD timer + belt board |
| mid | mission return 15-30 min (Droid <= ~30 min) | bay timer in the world |
| long | mini-event every 2-3 h ("OVERCLOCK: belts x3") | hub board |
| session | playtime gifts 3 per session (Droid "0/3") at 5 / 15 / 30 min | one HUD line, never "must stay" |
| away | storage full in h:mm | on the container + in the leave beat |
| week | admin show as collection-sim | board |

**Server:** 6 players (default; Droid not measured, House 8 [ref:tycoons.md §5]).

---

## 6. First 60 s and first 10 minutes (target)

| Time | Beat | System |
|---|---|---|
| 0-5 s | loading tip names the come-back: "Your factory works while you sleep!" | offline |
| 5-10 s | spawn on the own plot facing the belt; in view: belt with tiered units, two neighbours' running factories with their output/s signs, the crate timer | world, belt |
| 10-20 s | grab the first unit off the belt (free tier), carry it 10-15 m home | belt, carry |
| 20-30 s | place it in machine 1: sparks, "+$1/s" pops | machines |
| 30-60 s | storage shows its first stage; walk over the collect pad; buy machine level 2 | storage, upgrades |
| 1-3 min | three more grabs, first Uncommon; first pickaxe overclock (hint line "Hit to overclock") | belt, overclock |
| 3-5 min | first merge (3 Commons waiting on the merge machine "3/3") | merge |
| 5-8 min | storage FULL for the first time (20 min cap at this rate: guess, tune) -> first storage upgrade | storage |
| 8-10 min | crate drops on the belt, server feed "Rare <unit> on the belt!"; first Rare | clock |
| leaving at ~20 min | visible: storage "full in 1:52", mission back in 24:10, rebirth bar 60 %, next mini-event 1:41:00 | come-back |

No tutorial panel; each machine prints its one verb ("PLACE", "MERGE 2/3", "SEND", "LV 4 -> 5").

---

## 7. Screen and world

HUD as [[systems/collection-sim]] §7, but start smaller: **4 groups** (cash + output/s bottom-left, one clock top-left,
key hints middle-left, quickbar bottom-right because the pickaxe is a verb), and add one group per running clock, **hard cap 8 groups / ~20 items** (gate 4 and [[systems/collection-sim]] §7; [[formats/tycoons]] §6 notes Droid sits at ~9 groups, one over the budget - do not copy that; BUILD A HOUSE retains at 4). Storage fill, machine levels, mission
timers and the merge ladder live **on the objects**, not in the HUD. The welcome-back dialog is the only modal that
opens by itself, once per join. Roblox merge games run a clickable left column (Leaderboards / Index / Rebirth), a
"Locked (00:55)" and "Upgrade" bar top-centre and a "x2 Cash ONLY 9" Robux button right [yt:vIR5lcHvQGs f2, f3]: none of
that ports (no cursor in play; no paid button in the HUD; centre box free).

World: the belt runs through the middle of the plot ring so every plot sees it; each plot is machine row -> storage ->
collect pad in a line of <= 15 m; the public sign faces the belt.

---

## 8. Build order and tests

1. **Production core on a private code** (no art): 1 machine slot, storage with cap, collect pad, save / load,
   `fac_offline`. Test: end the game, wait 2 min, rejoin -> Stored grows by exactly rate x 120 s (capped) [web:epic-lego
   test method]; a crash-quit loses at most 30 s; negative elapsed gives 0.
2. **Shared belt + tiers + grab** with 3-6 test players. Test: first grab within 20 s; nobody waits > 30 s for a grab.
3. **Machines, upgrades, merge, overclock.** Test: no purchase gap > 90 s in the first 10 minutes (stopwatch list); first
   merge before minute 5.
4. **Storage curve + clocks + missions.** Test: at minute 20 two clocks are visible and one is under 15 min; storage at the
   20-min mark fills in 1-3 h.
5. **Rebirth, index, codes, daily** as collection-sim. Test: rebirth 1 in session 1 for a stopwatch player.
6. **Look slice, HUD pass, screenshot review** (gates 8, 4, 9).
7. **Launch** with 30+ unit rows and 6+ tiers. **Gate after launch (days 1-3):** D1 >= 35 % and >= 1.8 sessions per
   player per day (the line that separates the retaining factories, [api]). If D1 holds but sessions < 1.5, the storage /
   offline layer is wrong (cap too long or too short, report not seen): fix that before content. If D1 < 25, the first
   10 minutes fail. Then a version a week, each with a tier, a unit set or a timed event (Droid ~1 version a week
   [ref:tycoons.md §9]).

---

## 9. Money within Epic's rules

As [[systems/collection-sim]] §9. Factory specifics:
- fine: x2 production for 30 min (stated), extra machine slot, bigger storage (more hours, not instant fill), cosmetic
  belt / machine skins, a permanent auto-collect (flag "Consequential to Gameplay").
- never: a purchase prompt when the storage is FULL or on the welcome-back dialog (storage full is a shortfall: no prompts at a shortfall, [[systems/collection-sim]] §9); nothing paid near a prize wheel or luck spin (rule 4.4.15); paid steals or recovery; pressure or restarting countdowns on a purchase; "skip the
  wait" offers on a restarting timer; paid crates without the odds list (disclosure only, never combined with a spin / wheel); rewards for liking or favouriting (the
  Roblox original's "FREE NUKES: 1. join group 2. like game 3. claim" board [yt:vIR5lcHvQGs f2] is an unverifiable-reward
  pattern [ref:simulator-design.md §5]).

---

## 10. Where the theme goes (the "one new word")

Keep: shared tiered belt, machines that show their output, storage that fills while away, merge 3 -> 1, rebirth that
keeps the units, 3+ clocks, public plot sign, weekly versions. Own:
- **the product** (what the units are and what the factory makes: toy robots, potions, snow creatures - own designs),
- **the machine verb** (pickaxe overclock, a lever, feeding the furnace),
- **the event identity** (what the 2-3 h mini-event changes on the belt).
Title: "factory" and "idle" do not pull players (factory: 1 island > 1,000/day, D1 9; idle: none > 100/day) [api];
use `<OWN NOUN> TYCOON` or `MERGE <OWN NOUN>` and let the system carry retention.

---

## 11. Open points

- SUPER MERGE A NUKE (D1 48, 6 days live) was not filmed; the merge rules above lean on Droid's fuse and on frames of a Roblox nuke-merge game [yt:vIR5lcHvQGs f2-f3] (frames re-read: "Locked (00:55)", "Upgrade", Leaderboards / Index / Rebirth column, "x2 Cash ONLY 9", FREE NUKES join-group / like-game board all visible; the video's title and channel are not recorded - the meta call hit HTTP 429 - so that it is the original of SUPER MERGE A NUKE is an inference, (verify)), whose "Locked (09:11)" may mean a base lock (steal?) - not established.
- Droid's belt interval, storage size and offline-earnings formula: not measured (only "offline earnings" as a perk).
- Storage-fill hours (20 min -> 2 h -> 12 h) are a design guess; tune against the gate's sessions per day.
- `date_and_time` vs an int Unix field: read `player_info.verse` / `date_and_time.verse` in the template before writing
  `LastCountedUnix`; Prop Mover options and pickaxe damage events on props: verify in digest.
- Whether a clean leave event fires on crash / disconnect in Verse: not verified (the 30 s write covers it).
- The Everything Factory's offline rule ("scales with output when you left") comes from an affiliate site [web:ef-offline];
  use only as a hint.

## Verification (skeptic, 2026-12-03)

- **checked:** 24 island rows re-run through `fn_platform.py island` / `find` / `words` (Droid, Miner Tycoon 2, STEAL THE OIL, Card Tycoon, SUPER MERGE A NUKE, GROW THE BRAINROT, 6 losers, 5 near misses, 4 title-word counts, tycoon genre median) plus 12 strong claims: Epic LEGO template (8 quotes, page re-fetched), 4 maps x 256 KB, 50-simulated-shapes and `MoveTo` limits, Vending Machine 999, AFK-XP rule, tycoons.md section refs (§0, §4, §5, §6, §7, §9, §11, §12), Grow a Garden offline, Factory Simulator / Miner's Haven, the vIR5lcHvQGs frames f2 / f3.
- **corrected:** (1) loser sessions range 1.10-1.21 -> 1.10-1.25 (Be The Biggest Streamer 1.25 added to the list); (2) HUD cap "8-9" -> hard 8 groups (gate 4); (3) offline formula had `OfflineCapSeconds` beside "no second hidden limit" -> renamed `SanityCapSeconds`, storage is the only gameplay cap; (4) §9 shortfall wording was ambiguous -> explicit no prompts at a shortfall / full storage, plus prize wheel, paid steal, pressure timer bans; (5) GROW THE BRAINROT 66/66 vs 68/67 in brainrot_sims noted; (6) conflicts with collection-sim marked: offline cap (8 h vs storage 20 min-12 h), steal optional vs launch must, scope-trace note on the systems table.
- **marked (verify):** Grow a Garden quote (source 403, secondary sources agree); Roblox factory ore/upgrader/furnace claim (neither cited page states it); the nuke-merge video being the original of SUPER MERGE A NUKE (title / channel missing); Epic's `upgrade_config.verse` contents and the `date_and_time` vs int field (not read in the template code); Prop Mover options and pickaxe damage events on props (already flagged, not in any reference file); Pop-Up Dialog "on join" use (device exists in hud-native, join timing untested); all **(default)** numbers remain design guesses.
- **not changed, consistent:** all island numbers (D1 / D7 / sessions / players per day) match the snapshot exactly; word counts (factory 272 / 1 above 1,000 / D1 9; idle 26 / none above 100; merge 2 above 1,000 / median D1 31; tycoon median D1 14 / D7 2 / 1.26) match; centre free, native quickbar, no paid steal / wheel / pressure timer, 6 players, 4 maps x 256 KB all agree with SKILL.md and collection-sim.
- **trust:** high for the data section (§0, §10), medium for the architecture (§2-§9: the template facts are verified, the numbers are tagged defaults and unplayed).
