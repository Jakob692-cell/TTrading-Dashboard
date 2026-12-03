# System blueprint: the speed / race upgrade simulator in Fortnite ("run faster, race, unlock zones")

> **Read when:** a sim is pitched where the upgrade is *speed* - run or drive faster, a race on a track every few
> minutes, speed tiers, zones or "worlds" that open by speed (Legends of Speed, Race Clicker, Escape Tsunami For
> Brainrots, "+1 Speed ..." escapes, car upgrade sims). Read after gates 1-3 (`SKILL.md`) and gate 7 ([[roblox-method]]).
> This file only lists **what differs** from the collection sim: base, economy, clocks, codes, live show, HUD and money
> rules are the same and are linked to [[systems/collection-sim]] by section number. A *trained* speed stat (treadmill,
> "+1 per step") is [[systems/training-plus1]]; this file covers speed that is **bought, raced and spent on distance**.
> The why per island is in [[formats/brainrot_sims]] §11; native movement and vehicles in [[fortnite-fit]] §1.1, §1.4.
>
> Status: written 2026-12-03 from the Epic API snapshot (full days 23-29 Nov 2026), the references above, 6 gameplay
> frames (`S/v3/frames/sys_speed-race-sim/`, YouTube auto-thumbnails of three shorts) and Roblox guide pages. Numbers
> tagged **(default)** are design starting values to tune on a private code, not measured facts. Verse here is
> structure, not compiled code; names marked (verify in digest) were not seen in the references - check them against the
> project's Verse digest ([[verse-gotchas]]; file not in skill_new, verify link) before writing them.

---

## 0. The one thing to understand first

**No - a speed / race sim as its own game does not retain on Fortnite.** Not one circuit-race, "+1 speed" or pure driving island
passes the gate (D1 >= 30 and >= 1.8 sessions per player per day) [api]; the only racing-tagged pass is Prison Breakout (30 / 1.80, exactly on the line, open-world PvP chase, not a race). Speed retains only as **the key that decides
how far you get before a clock runs out, and what you bring home to a base that earns**: Escape Tsunami For The
Brainrots (run out along a lane, grab, run back before the wave) and Steal An Egg (speed outruns the guardian). The race
itself works as the **short clock** inside that sim, never as the product.

| Island | Shape | Players/day | D1 / D7 | Sessions/day | Min/session | Verdict |
|---|---|---:|---|---:|---:|---|
| ESCAPE TSUNAMI FOR THE BRAINROTS 7113-0641-3989 | speed decides zone reach on one lane; wave every ~60 s; units earn $/s in base | 2,539 | 44 / 33 | **2.87** | 24.0 | **retains - the reference form** (small) |
| Steal An Egg 6898-9449-5160 | speed (treadmill) outruns zone guardians; pets earn in base | 140,245 | 46 / 32 | **2.32** | 24.7 | retains ([[systems/training-plus1]] §0) |
| GO UP FOR BRAINROTS 7875-7934-3852 | the jump cousin of the same shape | 215,121 | 59 / 54 | 6.15 | 19.3 | retains ([[systems/climb-height-sim]]) |
| +1 Escape a Brainrot 8344-0475-7589 | escape verb + brainrot base | 375 | 28 / 20 | 1.89 | 40.7 | sessions pass, D1 just under |
| Prison Breakout 8238-3374-0527 | open-world PvP chase, tagged race | 1,882 | 30 / 14 | 1.80 | 27.8 | on the line (passes at 30 / 1.80); not a sim |
| Airport Drive / MILITARY DRIVE / REAL DRIFT / TERMINAL DRIVE | open-world driving, no economy | 3.3-10.5K | 28-36 / 16-21 | 1.46-1.57 | 22-29 | D1 passes, **sessions fail** |
| CAR CRASH BATTLE 3652-0494-8746 | car arena, crash for cash | 6,130 | 30 / 11 | 1.47 | 19.4 | sessions fail |
| Escape Tsunami for Eggs / FOR CARS / ...TYCOON | same verb and lane, other noun or thinned skeleton | 779-966 | 21 / 7, 16 / 4, 11 / 2 | 1.23-1.38 | 15-23 | no |
| +1 Speed Keyboard Escape (two islands) | +1 speed per step, stages to a finish | 8,645 / 22,043 | 17-18 / 5-7 | 1.26-1.27 | 16-19 | no ([[systems/training-plus1]]) |
| SUPER RAMP / Monaco Grand Prix F1 / Moto X Freestyle | pure ramp or circuit racing | 8.1-30.4K | 10-13 / 2 | 1.20-1.26 | 13-15 | no |
| Lucky Block Race / RACE FOR EGGS / RUN FOR EGG | race as a wrapper around a prize | 0.3-16.9K | 8-18 / 0-4 | 1.15-1.28 | 16-21 | no |

All [api]. Genre "racing" (32 islands >= 1,000 players/day): median D1 17, D7 4, 1.27 sessions; 12 % reach D1 30
[api, `genres`]. Title word "racing": 1 island >= 1,000 players/day, D1 5; "speed" 15 islands, median D1 17 [api,
`words`]. Escape Tsunami's trend 1.41 is close to the platform's 1.38 [api, `summary`]: holding, not spiking.

**What differs between the two groups:**
1. **A base that earns.** The retainer's units carry "$180.0K/s" and "$425/s" labels and go home [yt:sxkp9iXWKL0 f1,
   f2]; the races, ramps and "+1" escapes pay a number or a win count and end at a finish line.
2. **A clock under a minute, on every trip.** A wave countdown ("057s") and a zone timer ("GOD ZONE ... 027s") sit
   top-centre [yt:sxkp9iXWKL0 f2]. Every run is a bet: one more zone or home now. Circuit races have one clock per
   round and nothing between.
3. **Distance is the rarity ladder.** Zones are named by rarity along one lane ("LEGENDARY ZONE", "GOD ZONE")
   [yt:sxkp9iXWKL0 f1, f2]; speed buys reach. Legends of Speed opens cities by progress instead (Snow City, Magma
   City) [web:sportskeeda 5-things; web:supercheats] - a teleport menu, not a distance bet.
4. **The copies prove the noun and the skeleton matter, not the verb:** same lane and wave with eggs (D1 21), cars
   (16) or a thinned "tycoon" (11) fail [api].
5. **Driving islands get the first day (D1 28-36) but not the second visit (1.46-1.57 sessions)**: no clock, no base.
   [[fortnite-fit]] "Racing league": pure circuits ~D1 9; driving retains only when used for something else.

**Three forms, one rule:**
- **(b) Lasting map - build this:** *buy speed -> reach a farther zone on the lane before the wave -> carry a rarer
  creature home -> it earns -> buy more speed and carry space.* Race every few minutes as the short clock. Targets as
  [[systems/collection-sim]] §8 (D1 >= 40, >= 2.0 sessions = the persistent-sim row of the launch bar,
  [[design-gates]] gate 10; this file's 30 / 1.8 is the market sorting line only).
- **(a) Spike - owner's call only:** a pure "+1 speed race" riding a Roblox trend. Expect D1 10-18, 1.2-1.3 sessions.
- **(c) Event mode inside another sim:** the scheduled race of §5 alone, as the 8-10 min clock of any collection sim.

**One-sentence shape** (gate 1): *"Run farther before the wave, grab rarer <creatures>, they earn in your base."*

---

## 1. System map

```
  SPEED SHOP (+1 / +5 / +10) ──cash──> SPEED LEVEL ──> MOVEMENT TIER (bounded real speed) / VEHICLE TIER (car variant)
        ^                                    │
        │                                    v
  COLLECT PAD <──earn/s── BASE <──carry── LANE ZONES by distance (Common ... God) <── SPEED GATES ("NEED SPEED 30")
  (collection-sim)         ^       │          ^            │
                           │       │      SHELTERS     WAVE CLOCK (every ~60 s sweeps the lane: carried units lost)
               CARRY CAP (1..7) <──┘
  RACE EVENT (every 8 min: start grid, hoops, finish; top 3 + personal best rewards) ──> WINS board
  REBIRTH (reset speed + cash at speed 40, +10 each; keep collection)   rest: clocks, codes, show, daily = collection-sim
```

| # | System | Player-facing job | Must exist at launch? |
|---|---|---|---|
| S1 | Speed level + shop | one bounded number you buy up: "+1 / +5 / +10" | yes |
| S2 | Movement tier (or vehicle tier) | you feel every few levels: really faster | yes |
| S3 | Lane + zones by distance | rarity grows with distance; 6-8 named zones | yes (5 zones) |
| S4 | Wave clock | the trip timer: home or shelter before it hits | yes (it is the drama) |
| S5 | Shelters | pockets on the lane to wait out a wave: far trips become hops | yes |
| S6 | Carry cap | how many units one trip brings (1 -> 7) | yes (cap 1-3 at launch) |
| S7 | Speed gates | a barrier per late zone: "NEED SPEED 30" | yes (zones 5+) |
| S8 | Race event | 60 s race every 8 min, rewards for top 3 and personal best | week 1 (launch: the wave carries the short clock) |
| S9 | Wins / speed boards | MOST WINS, FASTEST LAP, HIGHEST SPEED | with S8 |
| - | Profile, currency, catalogue, base, collect, upgrades, rebirth, luck, index, clocks, show, codes, daily, leaderboard, live ops, money | as [[systems/collection-sim]] §1 rows 1-7, 9-19 | as there |

Differences to the collection sim: the **source** (row 3) is the lane, priced in distance and risk, not cash; **steal**
(row 8) is optional - the wave is the loss mechanic (carried units only, never placed ones). Whether the Fortnite
original has stealing was not seen (section 11).

---

## 2. Data model and save budget

Same budget and rules as [[systems/collection-sim]] §2. Speed adds a third map so a speed-curve change cannot touch the
collection:

```verse
# Structure sketch - verify syntax against the project's Verse digest before use.
sim_speed<public> := class<final><persistable>:          # map 3: speed and race
    Version<public>:int = 1
    SpeedLevel<public>:int = 0        # small bounded int (0..~70 per rebirth), not a 10^30 float
    CarryCap<public>:int = 1
    VehicleTier<public>:int = 0       # car variant only; 0 = on foot
    BestZone<public>:int = 0          # farthest zone ever reached (cosmetic, kept on rebirth)
    RaceWins<public>:int = 0
    RacesRun<public>:int = 0
    BestLapMs<public>:int = 0         # personal best on the event track; 0 = none

SpeedMap<public>:weak_map(player, sim_speed) = map{}
```

Rules that differ:
- **Speed level is an integer the player buys**, not a stat that ticks per step: write on purchase, on rebirth, on race
  end. No 30 s buffer needed (that is [[systems/training-plus1]] §2).
- **Carried units are never saved.** A unit is in the profile only after it is placed; leaving or dying mid-trip loses
  it, as the wave does [web:techwiser tsunami-survival].
- Movement / vehicle tier is derived from `SpeedLevel` / `VehicleTier` on join, never stored.

---

## 3. Which device or module carries each system

Only the new rows; everything else is [[systems/collection-sim]] §3.

| System | Carried by | Verse needed for | Lesson / limit |
|---|---|---|---|
| Speed shop | a stall on the plot or hub, step-on opens a small menu; three buttons +1 / +5 / +10 (Roblox original: cyan ring opens the menu, three buy sizes [web:beebom speed]) | price curve, level cap per rebirth | red price + error sound when short, never a purchase prompt [ref:simulator-design.md §3] |
| Movement tier | **Player Movement Settings** device per tier, one active per player (highest priority) [ref:fortnite-fit.md §3 #32] | level -> tier, add / remove player (calls: verify in digest) | cannot change input or animation; `SetLinearVelocity` on players is ignored - never fake speed in Verse [ref:fortnite-fit.md §4] |
| Vehicle tier (car variant) | one **vehicle spawner** class per tier on a pad at the base (cart -> quadcrasher -> sedan -> sports car -> Rocket Racing car; 37 classes exist) [ref:fortnite-fit.md §1.4] | tier -> which pad is enabled for the player (verify in digest) | vehicles do not work with General Physics on; top speed per class not documented (verify) |
| Lane + zones | one long walled lane from the base row outwards; floor colour and a zone banner per zone; prop spawners for units (park and re-skin) | zone spawn tables, rarity per zone | the frame shows a walled corridor with a zone banner over it [yt:sxkp9iXWKL0 f1, f2] |
| Wave | **visual:** a wave prop on a **Prop Mover** (or a Cinematic Sequence device, verify in digest) sweeping the lane; **damage:** a row of **Damage Volumes** along the lane, enabled one segment after another by Verse in step with the visual | segment timing, kills only players outside shelters | never one big moving damage volume moved per tick by Verse; segments are parked devices switched on / off |
| Shelters | pockets in the lane walls, each a **Mutator Zone** or volume that marks "safe" | skip damage for players inside | readable from 30 m: a lit doorway, not a sign |
| Carry | **Capture Item Spawner** per unit for the first unit (native carry, drop on death) [[systems/collection-sim]] §3 "Carry"; extra units as a count in Verse with "x3" on the carry widget | carried list, drop all on death or wave | never per-tick followers for 7 units (carried objects set by `SetOrigin` were not drawn on clients; per-tick `SetGlobalTransform` followers only for a few units; re-parenting froze a client) [ref:fortnite-fit.md §4] [ref:fortnite-fit.md §4] |
| Speed gates | **Barrier** per late zone + floor sign "NEED SPEED 30" ([[systems/training-plus1]] §3 "Stat gates") | level check per player (verify in digest) | gate the zone, not the lane start: everyone can still run zone 1-4 |
| Race event | **Race Manager + Race Checkpoint** on a separate loop track [ref:fortnite-fit.md §3 #17, options not read]; Teleporter to the grid; Barrier at the start dropped after a 3-2-1; **Movement Modulator** (verify: speed-boost option not read in references) or Rocket Racing boost pads / nitro hoops [ref:fortnite-fit.md §1.4] as hoops on the track | schedule, staggered start, ranking, rewards | race events and finish order: verify in digest; the track is off the lane so the wave keeps running for others |
| Boards | MOST WINS / HIGHEST SPEED with Player Reference devices; scoreboard column via Stat Creator | sync on change | as [[systems/collection-sim]] §3 "Leaderboard" |

---

## 4. Verse modules

Collection-sim modules stay ([[systems/collection-sim]] §4); `sim_source` becomes `sim_lane`, `sim_steal` is
optional. New:

| Module | Owns | Listens to | Writes |
|---|---|---|---|
| `sim_speed` | level, price curve (+1 / +5 / +10), cap per rebirth, tier table | speed shop buttons, rebirth | SpeedMap, tier device membership |
| `sim_lane` | zone table (distance, rarity, unit pool), spawn refill, speed gates | zone pickups, gate volumes | grants a carried unit |
| `sim_wave` | wave cycle (warning, sweep, calm), segment timings, shelter set | one timer (the island's single slow loop if possible, 0.5 s steps) | damage volume states, wave board, HUD timer |
| `sim_carry` | carried list, cap, drop on death / wave, deposit on base entry | capture events, elimination, base volume | profile on deposit (batched) |
| `sim_race` | schedule (from `sim_clock`), grid, staggered start, checkpoints, ranking, rewards | Race Manager events (verify in digest), Timer | RaceWins, BestLapMs, reward grants |

Gate 7 note: the 60 s wave is a gameplay hazard clock (group A, announced countdown), not a purchase pressure timer (group B); never attach a purchase prompt or discount to it. The race event, vehicle variant and S9 boards are optional blueprint modules - build them only when the owner asks (SKILL.md: no unasked extras).

Performance: the wave is the only moving system; it switches parked devices, never moves damage per tick. With 6
players the race needs no per-tick work: Race Manager reports checkpoints and finishes (verify in digest).

---

## 5. Numbers and curves (start values to tune)

All **(default)** unless tagged. Cash, rarity, payback, base and clock tables are [[systems/collection-sim]] §5.

**What the references show** (anchor, not targets):

| Game | Speed shape | Races / clock | Source |
|---|---|---|---|
| Escape Tsunami For Brainrots (Roblox) | speed bought +1 / +5 / +10, each dearer; rebirth at speed 40, then +10 per rebirth, speed resets; carry 1 -> 7 | wave kills, carried units lost, base units safe; blue waves slower | [web:beebom speed; web:techwiser speed-guide; web:allthings.how carry-upgrades; web:techwiser tsunami-survival] |
| ESCAPE TSUNAMI FOR THE BRAINROTS (Fortnite) | units "$425/s" (Legendary) to "$180.0K/s" (God) | wave countdown "057s", zone timer "027s" | [yt:sxkp9iXWKL0 f1, f2] |
| Legends of Speed (Roblox) | steps from orbs and hoops, counts in quadrillions ("3.503Qa"), gems as second currency; rebirth from level 50 (one guide, unnamed in the search summary - unverified) | races "every few minutes"; "Race in progress (45)..." top-centre, checkered finish line | [yt:6kU7p09f5tM f1, f2; yt:4gQfMSp7Z78 f2; web:supercheats; web:legends-of-speed-rebirth.pages.dev (low trust)] |
| Race Clicker (Roblox) | click to build speed at the start | race to the finish inside 2 min | [web:allroblox race-clicker; one source] |

**Speed level** - keep it a small integer like the Roblox original, not a 10^30 number: the player can feel it and the
movement cap is never hidden behind inflation.

| Item | Default |
|---|---|
| Start level | 0 (base movement 1.00) |
| Price of +1 | $25 x 1.18^level (default); +5 and +10 are the sum, no discount |
| Movement tiers | a new tier every 5 levels: 1.00, 1.05 ... capped at **1.60** (12 tiers) - cap is a guess shared with [[systems/training-plus1]] §5 |
| Rebirth | at level 40, then +10 per rebirth (Roblox guide [web:techwiser speed-guide]); resets speed and cash, keeps collection, carry cap and BestZone; +0.5x cash multiplier |
| Above the cap | more levels only open gates; the sign says so |

**Lane and zones** (Fortnite run / sprint speed in cm/s is not documented [ref:fortnite-fit.md §1.1]; the distances
assume ~6 m/s sprint (guess) - measure first, then scale every distance by the measured value):

| Zone | Far edge | Unit income (x Common) | Speed gate | Target first arrival (free player) |
|---|---|---|---|---|
| 1 Common | 30 m | 1x | none | second 15 |
| 2 Uncommon | 60 m | 3x | none | minute 1-2 |
| 3 Rare | 100 m | 10x | none (wave decides) | minute 4-6 |
| 4 Epic | 150 m | 35x | none (one shelter hop) | minute 8-12 |
| 5 Legendary | 210 m | 150x | level 20 | minute 18-25 |
| 6 Mythic | 280 m | 800x | level 30 | minute 40-60 |
| 7 God / Secret | 360 m | 3,000x+ | level 40 (= first rebirth) | after rebirth 1 |

Rarity per zone follows the collection-sim ladder; within a zone 80 % its own tier, 20 % the next (default).

**Wave:** every 60 s (default; the original shows a 57 s countdown [yt:sxkp9iXWKL0 f2]): 5 s warning (sound + board),
20 s sweep from the far end to the base row, 35 s calm. Shelters every 40 m. Rule of thumb: the round trip to zone n
at the matching tier takes 70-85 % of the calm window plus one shelter hop per 100 m. Event waves (slow "blue" wave,
x2 wave) are the 10-15 min short clock of [[systems/collection-sim]] §5.

**Carry cap:** 1 at start, +1 per upgrade to 7 (Roblox cap [web:allthings.how carry-upgrades], single guide site - verify); price x3 per step,
first upgrade by minute 5.

**Race event (form c, week 1):** every 8 min (default; "every few minutes" [web:supercheats]), 60 s to finish (the
frame shows a 45 s countdown [yt:6kU7p09f5tM f1]); 400 m loop with 6-10 hoops (Movement Modulator +20 % for 2 s - option not read, verify; fallback: Rocket Racing boost pads / nitro hoops, which the reference lists as native).
**Staggered start:** slower tiers start ahead (0.5 s per tier, default) so a minute-5 player can place. Rewards: finish
= 60 s of your base income; top 3 = a guaranteed Rare / Epic / Legendary unit; beating your BestLapMs = one free speed
level. Joining is optional (a pad at the hub, 15 s window); the lane keeps running.

**Vehicle variant:** replace movement tiers by 5 vehicle tiers (cart, quadcrasher, sedan, sports car, Rocket Racing
car), lane x3 long, vehicle tier unlocked by speed level 0 / 10 / 20 / 30 / 40 (default). Vehicles are earned, never
sold (section 9).

---

## 6. First 60 seconds / first 10 minutes (target)

| Time | Beat | System |
|---|---|---|
| 0-5 s | loading tip names a clock: "The wave comes every minute!" | wave |
| 5-10 s | spawn on your plot at the lane mouth; in view: zone banners down the lane, a God unit on a pedestal at the hub ("show the end state" [ref:simulator-design.md §2]), wave board "0:41" | world, lane, wave |
| 10-25 s | run into zone 1, pick up a Common, run home; it earns | lane, carry, base |
| 25-60 s | the first wave sweeps the lane while you stand safe at home - you see what it does | wave |
| 1-3 min | first speed +5 at the stall; first Uncommon from zone 2; first collect | speed, economy |
| 3-5 min | a run to zone 3; the wave warning sounds mid-trip; first shelter use | wave, shelters |
| 5-8 min | carry cap 2; first movement tier ("SPEED TIER 2" toast); first code | carry, speed, codes |
| 8-10 min | first race opens at the hub pad; staggered start; top-3 or personal-best reward | race (week 1) |
| leaving | visible: next race 6:12, guaranteed rare in 1 h, "zone 5 needs speed 20 - you have 14", base earns while away | come-back |

No tutorial panel; one 5-word line at most ("GRAB IT BEFORE THE WAVE") [ref:roblox-method.md P5].

---

## 7. Screen and world

Budget and slots as [[systems/collection-sim]] §7. Differences:
- **The wave timer is the action clock**: top-centre under the logo, big and white (hud-budget: a timer the player
  must act on [ref:hud-budget.md (c) #3]); the event / race timer stays top-left. The Fortnite original puts the
  code pill top-centre [yt:sxkp9iXWKL0 f2] - do not copy it; a sim uses the logo.
- **Speed level above cash, bottom-left**, smaller than cash, with the tier ("SPEED 14 - TIER 3"); keep it in the cash group, not a 9th group. Count: logo, wave timer, event / race timer, leaderboard, key hints, cash + speed, hotbar + carry count, boosts = 8 groups (SKILL.md gate 4 limit; CONFLICT with [[systems/collection-sim]] §7 top-centre = logo only: the wave timer shares the top-centre slot under the logo, hud-budget (c) #3 allows a timer under the identity element, but drop the leaderboard or boosts group if a 9th appears). Centre stays free.
- **Carry count** next to the hotbar ("2/3"), not a second panel; the original's hotbar shows a carry-hands item
  [yt:sxkp9iXWKL0 f1-f3].
- **In the world:** zone banners with rarity name and colour; unit labels name / rarity / $/s ([[roblox-method]] P4);
  "NEED SPEED 30" on gates; shelters lit; the race grid with a checkered line (Legends of Speed's finish
  [yt:6kU7p09f5tM f1]).
- **During a race** drop to <= 4 groups: race clock, position "3/6", lap time, nothing else.

---

## 8. Build order and tests

1. **Lane + speed + wave on a private code** (no art): 4 zones, speed stall, 3 movement tiers, wave with segment damage
   and 2 shelters, one base slot row, save / load. **Test first:** measure sprint m/s per tier on Low settings and
   rescale section 5's distances; the tier device must change one player only.
2. **Carry + loss.** Test: a unit carried into a wave is lost, placed units never are; a minute-2 player loses at most
   one trip.
3. **Wave tuning.** Test: a tier-n player reaches zone n and back in 7 of 10 waves, a tier n-1 player 3 of 10.
4. **Base economy, clocks, codes, rebirth** as [[systems/collection-sim]] §8 steps 1, 3-4.
5. **Race event (week 1).** Test: a minute-5 player places top 3 in 1 of 3 races (staggered start works); race end
   returns players to their plots.
6. Look slice, HUD pass, screenshot review ([[systems/collection-sim]] §8 steps 5-6).
7. **Launch.** Gate after launch (days 1-3): D1 >= 40 % and >= 2.0 sessions per player per day
   ([[systems/collection-sim]] §8). If D1 sits at 10-18 with ~1.25 sessions, the island plays as a race or "+1" map
   (section 0): fix the base and the wave rhythm before adding zones. If D1 passes but sessions stay ~1.5 (the
   driving-island pattern), the come-back clocks are missing.

---

## 9. Money within Epic's rules

As [[systems/collection-sim]] §9. Differences for speed:
- **Speed wins races and reach.** Never sell speed levels, movement tiers, "x2 speed" or skips past speed gates; the
  collection-sim line "a permanent x2 speed" does not apply here (same CONFLICT as [[systems/training-plus1]] §9).
- **Never sell vehicles** - Epic forbids it [ref:roblox-method.md §4]; the car variant earns every vehicle.
- Fine: x2 cash for 30 min (duration stated), cosmetic trails, base skins, extra base slots.
- Never sell carry slots or "wave-proof" effects: both change who gets home alive (the win, not time or looks); CUT here - the draft's earlier "one extra carry slot if off in races" and "wave-proof effects" lines conflicted with [[roblox-method]] §6 (sell time, looks, access, never the win) and SKILL.md gate 7.
- Race rewards are never paid entries or paid re-tries.

---

## 10. Where the one new word goes

Keep the skeleton (speed as key -> distance zones -> carry home -> base that earns -> wave and race clocks -> show).
Own the rest:
- **the hazard** (a wave, an avalanche, lava, a stampede, a sandstorm - one readable sweep with a countdown),
- **the creatures** (own designs and names),
- **the race identity** (track look, hoops, the weekly-show race with the creator).
Title: `<ESCAPE|OUTRUN> <HAZARD> FOR <OWN NOUN>`; not "+1 SPEED ..." (median D1 13 for "+1" titles [ref:systems/training-plus1.md §0])
and not a Roblox title. Never copy one game 1:1 (name, lane layout, zone names, art).
- **Pass:** "OUTRUN THE AVALANCHE FOR YETIS - buy speed, sprint up the mountain lane, grab rarer baby yetis, get home
  or into an ice cave before the avalanche; yetis earn in your lodge; sled race every 8 minutes." (speed as key, base,
  under-a-minute clock, race as the short event)
- **Fail:** "SPEED RACE SIMULATOR - race every 2 minutes, wins buy speed, speed wins races." Reason: race as the
  product with a win count and no base (racing median D1 17 / 1.27 sessions; RACE FOR EGGS D1 8 [api]).

---

## 11. Open points

- Whether ESCAPE TSUNAMI FOR THE BRAINROTS (Fortnite) has stealing, shelters in the walls, or how its wave damage is
  built: not seen (3 auto-thumbnails only). Watch a full video before copying the shelter idea's numbers.
- Fortnite sprint speed in m/s and the real speed per Player Movement Settings tier: unmeasured; every distance in
  section 5 scales with it.
- Race Manager / Race Checkpoint options and Verse events (start, checkpoint, finish order): not read (verify in
  digest); a Verse-only race with Trigger volumes is the fallback.
- Vehicle top speed per spawner class and whether a vehicle spawner can be enabled per player: not documented here.
- Legends of Speed numbers (race interval, rebirth from level 50, world requirements) come from fan guides that
  disagree; Escape Tsunami's rebirth 40 / +10 and carry 1 -> 7 come from single Roblox guide sites.

---

## Verification (skeptic, 2026-12-03)

- **checked:** 20 island rows re-run (6 codes with `fn_platform.py island` batch; the 14 code-less rows via `find` on the same snapshot) plus `genres` (racing median D1 17 / D7 4 / 1.27 / 12 % ok) and `words` (racing 1 island D1 5, speed 15 islands median 17 ok), `summary` trend 1.38. 10 claims: persistence 4 maps x 256 KB (fortnite-fit §2: ok); Player Movement Settings one active per player / cannot change input (#32: ok); `SetLinearVelocity` ignored on players (§4: ok, but 39.00 added Beta physics-character calls); 37 vehicle spawner classes and the five tier names (§1.4: ok); vehicles vs General Physics (ok); Race Manager / Checkpoint options not read (ok, flagged); Capture Item Spawner native carry, drop on death (collection-sim §3: ok); Epic forbids selling vehicles (roblox-method §6: ok); "+1" titles median D1 13 (training-plus1 §0: ok); hud-budget (c) #3 timer rule (ok). Roblox facts (rebirth 40 / +10, carry 1 -> 7, Legends of Speed) and the frame readings (`$180.0K/s`, `057s`) are web / YouTube only and not in the references: left tagged, now marked single-source.
- **corrected:** "Not one race ... passes the gate" (Prison Breakout, racing-tagged, passes at 30 / 1.80) reworded; Escape Tsunami trend "equals" 1.38 -> "close to"; Escape Tsunami copies row checked and left as 1.23-1.38 (a briefly planned change was wrong); Lucky Block / RACE FOR EGGS rows: sessions 1.15-1.28, minutes 16-21 (was 19-21); BSE "froze clients" cause was re-parenting, not per-tick followers; carry-slot and wave-proof sales cut (money rules); HUD group count and top-centre CONFLICT noted.
- **marked (verify):** Movement Modulator speed-boost option, +20 % hoop numbers, Roblox carry cap 7, all Verse call names (already tagged), Prop Mover / Cinematic wave visual, per-player vehicle spawner enable.
- **trust:** medium-high. All island numbers match the snapshot; design numbers are tagged (default); Roblox and frame facts are single-source.
