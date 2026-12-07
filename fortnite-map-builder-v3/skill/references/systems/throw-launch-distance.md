# System blueprint: the throw / launch / distance simulator in Fortnite

> **Read when:** a throw, kick, shoot, bat, ski-jump, slide or launch "for distance" sim is pitched, or any
> "<VERB> <OBJECT> FOR ANIMALS" title from the current wave - after gates 1-3 (`SKILL.md`), together with gate 7
> ([[roblox-method]]). This file is the **build architecture** for the part that differs from the collection sim:
> the distance verb, the zone ladder, the power stat, the flight and the run back. Everything that is the same (save
> rules, base, collect pad, clocks, codes, live show, money) stays in [[systems/collection-sim]] and is linked by
> section. The **why** per island is in [[formats/animals_evolution]] (the "for animals" cluster) and
> [[formats/brainrot_sims]]; the device facts in [[fortnite-fit]].
>
> Status: written 2026-12-03 from the Epic API snapshot of 23-29 Nov 2026 [api], the format study of 2026-11-30 and
> fresh web guides of the Roblox originals. Numbers tagged **(default)** are design starting values to tune on a private
> code; **(guess)** is inference. Verse here is structure, not compiled code; names marked (verify in digest) were not
> seen in the references.

---

## 0. The one thing to understand first

**On its own, the distance verb does not retain on Fortnite.** Bar used here: D1 >= 30 and >= 1.8 sessions per
player per day [api, 23-29 Nov 2026]. Of the "for animals" titles and the throw / kick / launch / slide islands (counts "41" and "~30": (verify), not re-derived), **none of the ones listed below clears both**. The closest is not a pure throw sim but a collection base with a kick in front:

| Group | Islands (players/day · D1 / D7 · sessions/day · min/session) | What exists |
|---|---|---|
| Near the bar (base behind the verb) | **Kick a Lucky Rot** 5,489 · 29 / **18** · **2.40** · 17.6; THROW FOOD FOR ANIMALS 120,019 · 30 / 9 · 1.70 · 28.9; BREAK AND STEAL FOR ANIMALS 1,022 · 23 / 11 · 1.38 | units on your plot with $/s and levels, offline income, rebirth column on the leaderboard, codes pinpad, a boost timer ("2x 07:08"), an event clock ("KICK CUP 02m:00s"), a run back home under a wave [yt:0qDJ4Gdcf9M f1; yt:yi8DxoTUDYs f1-f2; yt:rJQA6NVbAbA f2] |
| Spike only (same verb, thinner meta) | Shoot Arrows For Animals (Pirates Event) 15,788 · 24 / 0 · 1.34; SKI JUMP FOR ANIMALS 13,741 · 21 / 3 · 1.34; KICK FOOD FOR ANIMALS 4,511 · 25 / 4 · 1.44; BAT FOOD 2,538 · 23 / 5 · 1.40; Throw Keys For Cars 2,727 · D1 - / D7 - (2 days only) · 1.43; TOSS FOR ANIMALS 1,109 · 16 / 6 · 1.25 | the verb, a zone lane, pens; no clock or event layer seen (guess: fewer updates) |
| Counter only | +1 THROW A PLANE 6,978 · 13 / 4 · 1.30; +1 Kick Power For Egg 8,160 · 7 / - · 1.12 | a power number and a lane, nothing owned |
| Not a sim | PARTY GOLF 28,129 · 20 / 4 · 1.21; "slide and chill" obbies 5-34 D1, 1.09-1.64 sessions ((verify) range; only THE SLIDE re-checked) (THE SLIDE 635/day · 34 / 16 · 1.64) | physics toy or chill run; no economy |

Compare the persistent collection sims: D1 46-68, sessions 2.3-6.2 ([[systems/collection-sim]] §0). What differs
between the top row and the rest: (1) **the throw's result is a unit that earns per second on your plot**; (2)
**clocks** (boost timers, a 2-minute "KICK CUP", admin-abuse codes [yt:Cg26DJqXL_I title]); (3) **risk on the way
home** (Kick a Lucky Rot: a wave in view on the run back [yt:0qDJ4Gdcf9M f2]; "caught = unit lost" is documented only for the Roblox original Kick a Lucky Block [web:allthings-kalb: a tsunami per kick chases you, speed scales with distance] - for the Fortnite Rot it is (verify)); (4) a second stat
(Speed next to Kick Power) that the risk makes useful [yt:yi8DxoTUDYs f1]. Kick a Lucky Rot's sessions are short
(17.6 min) but come 2.4 times a day: the come-back layer works, the verb does not carry it. THROW FOOD's daily D1
rose 26 -> 38 % while players halved [[formats/animals_evolution]] §0 - a core stays, but 1.70 sessions is under the bar.

**So build one of two forms, never the bare verb:**
- **(A) Lasting map = collection sim with a distance source.** The throw / launch replaces the lane shop of
  [[systems/collection-sim]] §1 as the SOURCE. Everything else of that blueprint ships too. Target at day 3-7: D1 >= 30,
  sessions >= 1.8, D7 >= 10 (Kick a Lucky Rot is the proof it can).
- **(B) Event mode inside another sim:** a timed distance contest ("farthest kick in 2 minutes wins a guaranteed
  rare") on a clock, like KICK CUP. Cheap, social, reuses the lane. Use this when the owner's main map is a
  collection or tycoon sim.
- A **spike port** of the current "for animals" wave (expected D1 15-25, D7 0-5, 1.1-1.4 sessions, 1-2 weeks) is
  an owner decision for reach only; never a 1:1 port of the Roblox title's name, look or animal set ([[roblox-method]] §4).

**One-sentence shape** (gate 1): *"<Throw/kick/launch> your <object> as far as you can - the farther zone gives a
rarer <own creature> that earns on your plot - get it home before <the wave>."*

---

## 1. System map

```
 TRAIN (power stat) ──> VERB SPOT (meter: skill) ──> FLIGHT / LAUNCH (payoff shot, HUD hidden)
        ^                                                   │
        │                                                   v
   POWER SHOP (weights, gear)          ZONE LADDER (distance band -> pool + luck xN, world sign over the lane)
        ^                                                   │ roll (rarity x mutation, pity)
        │                                                   v
  CASH <── COLLECT PAD <── BASE (slots, $/s) <── place ── CARRY HOME ──(wave / timer: lose the carried unit only)
        │                                                   ^
        └──> REBIRTH (reset power + cash, keep base, xN)    SPEED stat (outrun the wave)
 CLOCKS (boost 10-15 min · distance cup · guaranteed far-zone hour · weekly show) - CODES - LEADERBOARD (best distance)
```

| # | System | Same as collection sim? | Must exist at launch? |
|---|---|---|---|
| 1 | Profile + save | extend ([[systems/collection-sim]] §2) + launch fields (§2 here) | yes |
| 2 | Currency + income | same (§1 rows 2, 7) | yes |
| 3 | **Power stat + training stations** | new | yes (one station type, 4+ tiers) |
| 4 | **Verb spot + meter** | new (replaces the lane shop) | yes |
| 5 | **Flight / launch + payoff shot** | new | yes |
| 6 | **Zone ladder by distance** (bands, luck per zone, biome per zone) | new | yes (8+ zones; leaders 11-20) |
| 7 | Creature catalogue + rarity | same, but pooled **per zone** | yes |
| 8 | **Carry home + wave** (risk on the way back) | new; replaces steal as the launch friction | yes (this is what the retainer has) |
| 9 | Speed stat | new | yes (second line in the power shop) |
| 10 | Base, collect pad, upgrades | same (§1 rows 6, 7, 9) | yes |
| 11 | Projectile / gear tiers (food, ball, sled) | new: raises rarity odds, not distance | week 1 |
| 12 | Rebirth | same idea, resets **power** | yes (first at ~1K power) |
| 13 | Steal + defend | same (§1 row 8) | week 2+, optional (the wave is the friction) <!-- CONFLICT: collection-sim §1 row 8 lists steal as "yes" at launch (social friction); roblox-method check 7 needs another player to change my outcome within 5 min - here only the cup and visible plots do; decide before gate 7 -->
| 14 | Index per zone, set bonus | same (§1 row 12) | week 1 |
| 15 | Clocks + **distance cup** | same + cup | yes (boost timer + cup + daily) |
| 16 | Weekly live show, codes, daily / offline, leaderboard, live ops | same (§1 rows 14-18); leaderboard adds best distance | yes |
| 17 | Monetization | same rules (§9) | after the gate |

---

## 2. Data model and save budget

Same budget and rules as [[systems/collection-sim]] §2 (4 maps x 256 KB, ids and counts, version + migration, write on
change). Add a third map so the launch part can change without touching the base:

```verse
# Structure sketch - verify syntax against the project's Verse digest before use.
launch_profile<public> := class<final><persistable>:      # map 3: the distance side
    Version<public>:int = 1
    Power<public>:float = 0.0         # trained stat; float, grows to 10^5+ in the Roblox ladders
    PowerPerRep<public>:float = 2.0   # from the best owned station tier (default)
    StationTier<public>:int = 0
    Speed<public>:int = 100           # % of base run speed (default)
    GearTier<public>:int = 0          # food / ball / sled tier: rarity odds
    BestDistance<public>:float = 0.0  # shown number (metres or "studs"), leaderboard
    FarthestZone<public>:int = 0
    PityCount<public>:int = 0         # throws since last Legendary+
    Throws<public>:int = 0
    CupBest<public>:float = 0.0       # this week's cup result; reset by week id
    CupWeek<public>:int = 0
LaunchMap<public>:weak_map(player, launch_profile) = map{}
```

Rules that differ:
- **Distance is a computed number, not a physics result.** Save Power and gear; compute the shown distance at throw
  time (§5). Never store or trust a landing position.
- Write after each throw only the counters that changed (Throws, PityCount, BestDistance); training writes at most
  every 10 s (batch the reps).
- Rebirth: **reset Power, keep stations, gear and base** (Kick a Lucky Block keeps weights, units and base
  [web:allthings-kalb]); decide once and write it on the rebirth stall.

---

## 3. Which device or module carries each system

Rows not listed here are carried as in [[systems/collection-sim]] §3 (session, base, collect pad, upgrades, index,
clocks, codes, daily, leaderboard, feedback, purchases). Island setting: 4-8 players (default 6), no rounds.

| System | Carried by (native first) | Verse needed for | Lesson / limit |
|---|---|---|---|
| Training | a station prop + **Button** (interact per rep) or a Trigger on a treadmill pad; VFX / Audio pre-placed | rep -> Power += PowerPerRep x multipliers | one press per rep; no auto-train while AFK (Epic AFK rule applies to XP; keep training active anyway [ref:fortnite-fit.md §2 XP row]) |
| Meter | **Skilled Interaction device**: moving meter, good zone 50 %, perfect 25 % of it, success / fail / perfect events, 50 %/s [ref:fortnite-fit.md §2] | map fail / good / perfect to a meter factor | native meter = no custom centre UI; this resolves the centre-box conflict in [[formats/animals_evolution]] §6 |
| Launch the player (ski jump, cannon, slide ramp) | **Directional Launcher**, one per distance band, each tuned to land in its band; slide ramp with `bAllowSliding` on, downhill; Skydive volume / low gravity for far bands [ref:fortnite-fit.md §1.1, §1.6] | pick which launcher the roll chose; enable it for that player for 3 s | measured: speed 25 / angle 35 lands 26 m; low gravity clears 35 m+ [ref:fortnite-fit.md §1.1]; no General Physics (it removes sliding and ziplines) |
| Throw an object (food, ball, arrow) | **parked prop per player** on a pre-authored path per band: Prop Mover device for straight runs; arcs via a Cinematic Sequence device (verify in digest: per-instigator playback) | choose the band first, then play that band's path | never a per-tick Verse-moved projectile (Insane Football jitter, `MoveTo` hangs) [ref:fortnite-fit.md §4]; never a physics prop per throw (<= 50 simulated shapes) |
| Kick variant with a real ball | native **Ball Spawner** (shoot / pickaxe / shove) [ref:fortnite-fit.md §4 row 2] | read the band by Trigger volumes along the lane | physics distance is noisy: fine for the event cup (B), not for the economy roll (A) |
| Payoff shot | player-launch: the native camera already follows; object: Fixed Point / Orbit camera device per lane section (options not read [ref:fortnite-fit.md §3 row 34]) | hide custom HUD during flight, restore on land | HUD hidden in flight is the leaders' standard [yt:gTeLUykj5sI f3 via animals_evolution §6] |
| Zone ladder | Trigger volumes per band (landing check for player launch); world signs "ZONE 4 · LUCK x2.3"; **Day Sequence device** per zone for the sky (per player works [ref:fortnite-fit.md §3 row 35]) | band table, luck per band | zone dressing as Fortnite prefabs, one biome per band |
| Creature at landing | parked creature props per zone, re-skinned on roll; Capture Item / Carryable Spawner for the carry ([[systems/collection-sim]] §3 carry row) | roll table per zone, pity | do not morph the player into the unit (Kick a Lucky Rot does, frames 0qDJ4Gdcf9M f2-f3): disguise is extra risk; carry is native |
| Wave on the way home | a wall prop on a **Prop Mover** for the look + **Damage Volume / Mutator Zone** per band enabled in sequence by a Timer (stepped, not per tick) | wave speed from band, "caught" = drop the carried unit, no elimination | the wave takes only the carried unit, never the base (bounded loss, [[roblox-method]] check 8) |
| Speed stat | Movement Modulator pads on the home lane, or speed via Player Movement device per tier (verify in digest: per-player speed) | tier -> modifier | island movement switches are global [ref:fortnite-fit.md §4 row 1]; test per-player first |
| Distance cup (event) | Timer device (2 min) + Real Time Clock for the schedule; billboard for the top 3 | best distance in window, reward | server-wide, fixed times; reward = guaranteed far-zone roll |

---

## 4. Verse modules

Add to the modules of [[systems/collection-sim]] §4 (`sim_profile_store`, `sim_economy`, `sim_base`, `sim_clock`,
`sim_codes`, `sim_hud`, `sim_admin` stay; `sim_source` is replaced by the three below; `sim_steal` waits for week 2).

| Module | Owns | Listens to | Writes |
|---|---|---|---|
| `launch_power` | rep handling, station tiers, power curve, rebirth reset of Power | station Buttons / Triggers, rebirth confirm | Power, StationTier, Speed |
| `launch_throw` | the throw state machine per player: idle -> meter -> flight -> landed -> carrying -> home / caught; band choice; flight playback; HUD hide | Skilled Interaction events, band Triggers, Timers | Throws, BestDistance, FarthestZone |
| `launch_zones` | read-only band table: distance range, luck, pool ids, launcher / path per band, wave step time | - | - (data rows: each update adds a zone) |
| `launch_roll` | rarity x mutation roll inside the band's pool, gear odds, pity | `launch_throw` landed event | grants the carryable, PityCount |
| `launch_wave` | wave start / steps / stop per player, caught check | landed event, home Capture Area | drops the carried unit |
| `launch_cup` | weekly id, window, best per player, top 3 board | Real Time Clock / Timer | CupBest, CupWeek |

Performance: one active flight per player (6 at most), no per-tick work; the wave is stepped by a Timer (0.5-1 s
steps), not moved per frame; creature props parked per zone and re-skinned.

---

## 5. Numbers and curves (start values to tune)

**Distance formula (default).** Power grows exponentially (station tiers x2.5 per tier, see below), so distance must
grow with log(Power) or the lane runs out:

`shown_distance = 12 m x (1 + log2(1 + Power / 2)) x meter_factor x zone_bonus`

| Meter result (Skilled Interaction) | meter_factor (default) | Extra |
|---|---|---|
| fail (outside good zone) | 0.6 | still lands, still rolls (no fail state [[formats/animals_evolution]] §4) |
| good | 0.9 | - |
| perfect | 1.0 | luck x1.5 for this roll (Kick a Lucky Block: perfect = extra distance + luck [web:allthings-kalb]) |

Meter cycle at the native 50 %/s: 2 s per sweep [ref:fortnite-fit.md §2]; first-time players should hit "good" in
most tries (good zone 50 %).

**Zone ladder** (8 at launch, +1-2 per week; Kick a Lucky Block has 11 [web:allthings-kalb], Throw Food For Animals 20
with 8-12 animals each [web:ofzen-zones]). Zone spans widen as they go (TFFA zone level spans grow from 27 levels in zone 1 to ~349 in zone 20 [web:ofzen-zones]).

| Zone | Shown distance (default) | Luck shown over the lane | Pool | Physical band (player launch) |
|---|---|---|---|---|
| 1 | 0-25 m | x1.0 | Common / Uncommon | launcher 1 |
| 2 | 25-45 m | x1.3 | + Rare | launcher 2 |
| 3 | 45-70 m | x1.6 | + Epic | 3 |
| 4 | 70-100 m | x2.0 | | 4 |
| 5 | 100-140 m | x2.5 | + Legendary | 5 |
| 6 | 140-190 m | x3.2 | | 6 |
| 7 | 190-250 m | x4.0 | + Mythic | 7 |
| 8 | 250 m + | x5.0 | + Secret (event) | 8 (skydive volume) |

Shown distance and physical landing are separate: the band is computed, then the band's launcher or path plays. The
physical lane stays ~1 tile (5 m) per band for the first zones and 2-3 tiles later (guess: total lane 150-250 m).

**Rarity** inside a zone: the ladder of [[systems/collection-sim]] §5, multiplied by the zone luck and gear tier;
odds shown on the zone sign, summing to 100 %. Pity: Legendary+ after 120 throws (default), counter visible.

**Power stations** (Roblox reference: per-lift power / price 2 free, 5 $7.5K, ~10-45 (no price), 50 $500K, 150 $7.2M, ~400-450 $350M,
1,000 $6.3B, 2,500 $85B, 6,250 $1.2T [web:allthings-kalb]; i.e. power x2.5-3 per tier for price x14-67):

| Tier | Power per rep (default) | Price (default) | When |
|---|---|---|---|
| 0 | 2 | free | spawn |
| 1 | 5 | $1,000 | minute 2-4 |
| 2 | 12 | $15K | minute 8-12 |
| 3 | 30 | $250K | minute 20-30 |
| 4+ | x2.5 per tier | x15 per tier | then the clocks carry it |

Rep cadence: one rep per ~0.7 s of pressing (default). First rebirth at **1,000 Power** -> cash x2, Power reset,
stations and base kept (Kick a Lucky Block 1K -> x2 [web:allthings-kalb]; Mega Ramp 1K -> x2, ~11K -> x3, 25K -> x4
[web:allthings-megaramp]). Target: first rebirth at ~35-50 min (as [[systems/collection-sim]] §5).

**Gear / projectile tiers** (food, ball, sled): raise rarity odds, not distance (TFFA: Strength sets distance; the food sets the rarity, the landing zone also matters for which animal
[web:ofzen-guide]). Price steps x5 to x27 (TFFA: free, 30, 150, 4K, 20K, 200K, 1M, 12M,
60M, 650M [web:ofzen-guide, confirmed]).

**Wave (form A):** starts when the unit is picked up; reaches the base lane end in `8 s + 3 s x zone` at Speed 100 %
(default); each Speed tier (+10 %) buys ~1 zone of margin. Zone 1-2 waves cannot catch a player who walks straight
home (newcomer shield by design). Caught = unit drops and returns to the pool; the throw still pays a small cash
consolation (default 10 % of the unit's 60 s income).

**Base:** slots start at 8 (default), +2 per upgrade (TFFA "10 > 12" sign [[formats/animals_evolution]] §4).

**Cycle time target:** walk to spot 3-5 s + meter 1-2 s + flight 3-6 s + roll reveal 0.7-1.35 s by class ([[reveal-choreography]] §2.4) + walk / run home 8-20 s
= **one result every 15-35 s** (TFFA guess 8-15 s for meter + flight [[formats/animals_evolution]] §7).

**Clocks:** as [[systems/collection-sim]] §5 plus the **distance cup**: every 15 min (default), 2 min window
("KICK CUP 02m:00s" [[formats/animals_evolution]] §0), top 3 get a guaranteed roll in their farthest zone; boost timer
x2 training 10 min every 30 min (TFFA pop-up event doubles training speed [web:ofzen-guide]).

---

## 6. The first 60 s and the first 10 minutes (target)

| Time | Beat | System |
|---|---|---|
| 0-5 s | loading card: logo + ONE tip naming a clock ("Distance Cup every 15 min!") | clock |
| 5-10 s | spawn on your empty plot; in view: the verb spot at the lane head with its sign, the lane with zone signs and luck, other players' full plots, the cup board | world |
| 10-20 s | walk onto the spot; Skilled Interaction meter; first throw / launch (gear tier 0 pre-equipped or no item needed) | meter |
| 20-30 s | flight with HUD hidden; zone 1 sign passes; landing, rarity reveal over the creature | flight, roll |
| 30-50 s | carry it home (zone 1 wave cannot catch you); place on slot; "+$/s" pops | carry, base |
| 50-60 s | collect pad; second throw already affordable (it is free) | economy |
| 1-3 min | three throws; the training station sign "+2 per rep" in the path home; first 10 reps | power |
| 3-5 min | first station upgrade ($1,000); first zone-2 landing; first Rare | power, zones |
| 5-8 min | first Speed tier; first wave that comes close (zone 3); someone else wins the cup in view | wave, cup |
| 8-10 min | first own cup; gear tier 1; code from the pinpad on the path | clocks, codes |
| leaving at ~20 min | visible: next cup countdown, boost in 12:40, rebirth bar at ~40 %, "your plot earns while away (8 h cap)" | come-back |

No tutorial panel; at most two one-line pills top-centre ("THROW AT THE RED SPOT", "TRAIN TO THROW FARTHER") <!-- CONFLICT: collection-sim §7 has only the logo top-centre and teaches by world text; pills are an unasked extra - prefer world signs -->
([[formats/animals_evolution]] §12 rule 12).

---

## 7. Screen and world

Budget and layout as [[systems/collection-sim]] §7 ([[hud-budget]] rules 1, 8). Differences:
- **bottom-left stack:** <!-- CHECK: collection-sim §7 already puts cash + cash/s + rebirth multiplier here; adding Power and Speed -> count the groups against the <= 8 / ~20 items budget in the gate-4 form --> cash (hero) + cash/s, **Power** and **Speed** as two small counters above it (Kick a Lucky Rot
  shows exactly Speed / Kick Power / cash / multi [yt:yi8DxoTUDYs f1]); no third stat.
- **top-right leaderboard:** columns Rebirths / Best distance / Cash (leader: Rebirths / Kick / Cash [yt:0qDJ4Gdcf9M f1]).
- **meter:** the native Skilled Interaction meter only, only while the verb runs. <!-- CHECK: where the native meter draws is not in the references (options not read); collection-sim §7 / hud-budget rule 2 keep the centre free - confirm it is off-centre or world-anchored (verify) -->
- **flight:** whole custom HUD hidden; zone name + luck hang in the world over the lane ("X2.33 LUCK - Forest"
  [[formats/animals_evolution]] §8).
- **during the run home** (<= 4 groups): cash, a wave distance bar or the wave itself in view, key hints.
- **world:** distance stripes across the lane every 5 m with numbers; each zone gate a sign (name, luck, odds); the
  station shows "+N per rep" and its next tier price; the cup board top 3 near spawn.
- Not on the HUD: "SUPPORT / FAVORITE" banner (TFFA has one; [[hud-budget]] rule 12 cuts it), playtime panels.

---

## 8. Build order and tests

1. **Toy on a private code (no art):** verb spot + Skilled Interaction + 3 bands + the chosen carrier (launcher per
   band, or prop path per band) + a creature at landing. Test: a new player throws within 20 s; 5 of 5 testers can
   say which zone they reached; 3 of 5 throw again unprompted for 60 s ([[roblox-method]] check 3).
2. **Base, carry, collect, save** from [[systems/collection-sim]] §8 step 1, with the roll per zone. Test: first unit
   earning inside 60 s; rejoin keeps Power, base and best distance.
3. **Power + Speed + wave.** Test: stopwatch the curve - no gap > 90 s between buys in 10 minutes; a zone-1/2 unit
   can never be lost; a zone-4 run is lost by a Speed-0 player about 1 in 3 times (default).
4. **Clocks:** boost timer, distance cup, daily, guaranteed far-zone hour, weekly-show board. Test: at minute 20 two
   clocks visible, one under 15 minutes.
5. **Rebirth, gear tiers, index per zone, codes.**
6. **Look slice** (gate 8): the lane head and zone 1-2 in the final look next to a leader frame; then the HUD pass
   (gate 4) and the screenshot review (gate 9).
7. **Launch** with 8 zones, 40+ creature rows, the first cup schedule and the first weekly show set.
   **Gate after launch (days 3-7):** D1 >= 30, >= 1.8 sessions per player per day, D7 >= 10. Under it: fix the come-back
   layer (clocks, cup, offline income, wave drama) before adding zones. If after two fix rounds D1 stays under 25,
   the distance verb is a spike: move it into form (B) as the event mode of a collection sim.
   (Conflict noted: [[roblox-method]] gate says D1 40 / 2.0 for sims; no distance sim reaches that on Fortnite today,
   so this file uses the type's observed ceiling. Kick a Lucky Rot 29 / 2.40 would just miss on D1.)

---

## 9. Money within Epic's rules

Same rules as [[systems/collection-sim]] §9. Specific to this type:
- fine: x2 training for 30 min (duration stated), extra base slots, cosmetic projectile trails / sled skins, a
  permanent x2 walk speed **in the hub only**;
- never: paid distance, paid perfect meter, paid "keep Power on rebirth" (the Roblox original sells exactly that for
  99 Robux [web:allthings-kalb] - a direct win purchase), paid wave immunity, any paid item near the cup or a luck roll.

---

## 10. Where the one new word goes

Keep the skeleton (power -> meter -> distance zone -> rolled unit -> plot earns -> rebirth; clocks, cup, codes). Own:
- **the verb and the object** - pick one Fortnite's hand already does: launch yourself off a ski ramp or cannon
  (native launcher, the strongest fit), slide down a hill, kick a native ball, cast the native fishing rod; a thrown
  food prop is the weakest fit (Verse-shown flight). FFS: TFFA as built 5/10; reshaped with a native verb 7/10
  [[formats/animals_evolution]] §13;
- **the collectible family** (own creatures; never brainrot memes or the Roblox animal set);
- **the wave** (avalanche behind a ski jump, tide behind a kick, stampede behind a throw) and the cup name.
Title: `<VERB> <OBJECT> FOR <OWN NOUN>`, 2-4 words; "for animals" median D1 23 vs "+1" 13 [api words via
[[formats/animals_evolution]] §1] - the base behind the verb decides, not the word.

---

## 11. Open points

- No timings measured on Fortnite: meter sweep, flight length, run-home time, wave speed of Kick a Lucky Rot
  (PC task: storyboards with `yt_frames.py --sb 0` on 0qDJ4Gdcf9M).
- Whether the Fortnite leaders compute the band (as here) or use real physics: not visible in frames (guess: computed).
- Per-player movement speed by device and per-instigator Cinematic Sequence playback: (verify in digest) before §3 rows
  "Speed stat" and "Throw an object" are built.
- Directional Launcher tuning per band beyond the one measured pair (25 / 35 -> 26 m): measure 8 bands on a private code.
- The wave as stepped damage / mutator volumes is a design proposal; no leader frame shows how theirs is built.

Web keys: [web:allthings-kalb] allthings.how/kick-a-lucky-block-beginner-guide-weights-zones-and-rebirth-path/;
[web:allthings-megaramp] allthings.how/mega-ramp-for-lucky-blocks-in-roblox-how-luck-zones-and-power-work/;
[web:ofzen-zones] ofzenandcomputing.com/throw-food-for-animals-zones-level-requirements-and-animals/;
[web:ofzen-guide] ofzenandcomputing.com/throw-food-for-animals-beginner-guide/ (12 Nov 2026); [web:theclick / axeetech]
search snippets only (theclick.gg ?p=112122, axeetech.com ?p=120541). Guides disagree on zone counts (10-20); all
Roblox numbers are references for shape, not targets. Frames: `S/v3/frames/sys_throw-launch-distance/`.

---

## Verification (skeptic, 2026-12-03)

- **Checked:** 33 items. 19 island rows re-run with `fn_platform.py island` / `find` on snapshot `epic` (players/day, D1, D7, sessions, min/session: all match except one); 4 Roblox web pages re-opened (allthings Kick a Lucky Block, allthings Mega Ramp, ofzen TFFA zones and guide); 10 claims against `fortnite-fit.md` (Skilled Interaction 50 % / 25 %, Directional Launcher 25 / 35 = 26 m and low-gravity 35 m, bAllowSliding, General Physics limits, Ball Spawner, Capture Item, Day Sequence per player, AFK-XP rule, global movement switches) and `collection-sim.md` (4 maps x 256 KB, modules, HUD <= 8 groups, Epic money rules).
- **Corrected:** (1) Throw Keys For Cars: was 1,097 · 19 / - · 1.54, snapshot says 2,727 players/day, D1 and D7 not yet available (2 days), 1.43 sessions. (2) "Wave chases you, caught = unit lost" was sourced to Kick a Lucky Rot via the Kick a Lucky Block page: that page is the Roblox original; the Rot claim is now (verify). (3) TFFA zone span "27 -> 346" was wrong: 27 levels in zone 1 to ~349 in zone 20. (4) Power-station reference list was misaligned (6.3B is the 1,000 tier, not 6,250) and "price x15-50" is x14-67. (5) TFFA food: food sets rarity, landing zone also matters.
- **Marked (verify):** counts "41 for-animals titles / ~30 throw islands"; the "slide and chill" D1 / session range; "caught = unit lost" for the Fortnite Rot; Cinematic Sequence per-instigator playback, per-player speed (already marked); native meter position vs. the free centre.
- **Conflicts noted in place (HTML comments):** steal at launch (collection-sim row 8) vs week 2; top-centre pills vs logo-only top-centre; HUD count in the bottom-left stack. No paid steals, prize wheels or pressure timers found; native-first and no-unasked-extras hold except the pills and the new distance cup (cup = a clock, acceptable under gate 7 if the owner wants it).
- **Confirmed unchanged:** Kick a Lucky Block rebirth 1K -> x2 keeping weights / units / base, 99 Robux keep-power purchase, 11 zones, Mega Ramp 1K / ~11K / 25K -> x2 / x3 / x4, TFFA 20 zones with 8-12 animals, TFFA food prices, pop-up event doubling training.
- **Trust:** medium-high. Island numbers and Roblox facts verified; Verse and device behaviour is structure not compiled code, and the Fortnite wave and per-player device claims rest on design proposals.
