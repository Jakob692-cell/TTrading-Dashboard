# System blueprint: the training / "+1 stat" simulator in Fortnite

> **Read when:** a sim is pitched where the verb is *training a number* - "+1 speed per step", "+1 strength per rep",
> "+1 power per click", treadmills, benches, punch dummies, an avatar that evolves through stages ("+1 <THING>
> EVOLUTION", "+1 SPEED <X> ESCAPE"). Read after gates 1-3 (`SKILL.md`) and gate 7 ([[roblox-method]]). This file only
> lists **what differs** from the collection sim: base, economy, clocks, codes, live show, HUD and money rules are the
> same and are linked to [[systems/collection-sim]] by section number. The why per island is in
> [[formats/animals_evolution]] (the "+1 / evolution" cluster) and [[formats/brainrot_sims]] (Steal An Egg's treadmill).
>
> Status: written 2026-12-03 from the Epic API snapshot (full days 23-29 Nov 2026), the references above, 3 new gameplay
> frames (`S/v3/frames/sys_training-plus1/`) and Roblox guide pages. Numbers tagged **(default)** are design starting
> values to tune on a private code, not measured facts. Verse here is structure, not compiled code; names marked
> (verify in digest) were not seen in the references - check them against the project's Verse digest
> ([[verse-gotchas]]; file not in skill_new, verify link) before writing them.

---

## 0. The one thing to understand first

**No - the "+1 stat" sim as its own game does not retain on Fortnite.** Not one "+1"-titled island passes the gate
(D1 >= 30 and >= 1.8 sessions per player per day - the market sorting line; the launch pass for a training map is the one-verb row and, inside the collection skeleton, the persistent-sim row of the launch bar in [[design-gates]] gate 10). Training retains only as **the key that opens a collection
sim**: the stat you train decides which zone you can enter, which guardian you outrun, which egg you can lift. The
egg or creature then lives in your base and earns. The stat is the ticket, never the product.

| Island | Shape | Players/day | D1 / D7 | Sessions/day | Min/session | Verdict |
|---|---|---:|---|---:|---:|---|
| GO UP FOR BRAINROTS 7875-7934-3852 | jump stat opens higher floors -> base that earns | 215,121 | 59 / 54 | **6.15** | 19.3 | retains (see [[systems/climb-height-sim]]; file does not exist in skill_new, verify link) |
| Steal An Egg 6898-9449-5160 | treadmill "+200/step" -> speed -> outrun a guardian with an egg -> pet earns in base | 140,245 | 46 / 32 | **2.32** | 24.7 | **retains: the reference form** |
| Break The Egg 8440-2283-1538 (creator smuti) | strength stat + egg plot + full clock skeleton | 6,737 | 36 / 13 | 1.76 | 31.1 | D1 passes, sessions just under |
| Kick a Lucky Rot 2118-2046-4129 | kick verb + brainrot units with $/s on a plot | 5,489 | 29 / 18 | 2.40 | 17.6 | sessions pass, D1 just under |
| +1 Wizard Evolution 9620-7300-6648 | best "+1" title; tags "creatures" | 2,132 | 34 / 11 | 1.69 | 45.7 | no (small; why it holds is not seen) |
| SCP EVOLUTION 1126-8975-4118 | punch dummies -> power -> stage bosses, eggs with odds, rebirth | 62,653 | 30 / - (5 days) | 1.31 | 26.5 | no - new spike, sessions fail |
| **+1 Speed Keyboard Escape** 1931-6763-0020 (creator smuti) | +1 speed per step, 13 stages, wins pads, rebirth, clocks | 8,645 | 17 / 7 | 1.26 | 15.9 | no |
| +1 Speed Keyboard Escape [Deathrun] 3234-8803-8095 | same name, other creator | 22,043 | 18 / 5 | 1.27 | 18.9 | no |
| +1 MECH / +1 RAGDOLL / +1 Drill / +1 ANIMAL MOG | stat counter with a skin | 14-23K | 7-14 / 1-3 | 1.10-1.45 | 15-32 | no; spikes collapse (+1 Drill 32.7K -> 2.4K in 7 days) |

All [api] except the shape column ([[formats/animals_evolution]] §2, §11; [[formats/brainrot_sims]] §4, §11;
[yt:iXUNibotk-Y f1-f3]). Whole family: 45 "+1" titles with >= 1,000 players/day (was 44; [[formats/animals_evolution]] §1 corrects it to 45), **median D1 13; D7 2, 1.22
sessions/day, 23 min/player/day and "0 of 45 pass" are from the earlier 44-title count - re-run `words` before quoting (verify)** [api, `words` + own count over `find "\+ ?1"`]. "evolution"
29 titles, median D1 13 [api]. ("train" in Fortnite titles means PvP practice maps - MECHANICS TRAINING V5 D1 48 - not
sims [api].)

**The cleanest evidence is one creator, two islands.** smuti runs +1 Speed Keyboard Escape (D1 17, 1.26 sessions) and
Break The Egg (D1 36, 1.76). The Keyboard Escape frames show the same come-back skeleton: "ADMIN ABUSE IN 00:21:35:09",
MOST WINS / MOST SPEED wall boards, a DAILY gift box, a PIN PAD, a rebirth button, a Discord invite board
[yt:iXUNibotk-Y f1-f3]. Same maker, same clocks - the island without an owned, earning collection keeps half the D1.
A finish line (13 stages, then rebirth) tells the player when he is done; a base full of earners does not
([[formats/animals_evolution]] §11 point 1).

**Three forms, one rule:**
- **(b) Lasting map - build this:** *train -> stat opens a zone -> grab a creature / egg -> it earns in your base ->
  better trainer -> farther zone.* This is Steal An Egg on Fortnite and "Lift a Rock for Eggs" on Roblox (strength
  gates zones at 70 / 50K / 200K / 1.6M / 20M / 250M / 1.4B, eggs hatch into pets that earn $/s, rebirth keeps pets)
  [web:allthings.how lift-a-rock-for-eggs; not in references, one guide site (verify)]. Targets: D1 >= 40, >= 2.0 sessions/day ([[systems/collection-sim]] §8).
- **(a) Spike - owner's call only:** a pure "+1 <stat> escape / evolution" riding a Roblox title trending on YouTube.
  Expect D1 10-18, D7 1-7, 1.1-1.3 sessions/day [api, table above]; worth it only if it ships within days. Never a 1:1
  port of a Roblox game's name, look or stage set ([[roblox-method]] §4).
- **(c) Event mode inside the sim:** "+1" works as a 10-15 min clock inside form (b): a race track opens, training
  gains x5, top 3 by stat gained in the event get a guaranteed rare (section 5, clocks).

**One-sentence shape** (gate 1): *"Train <stat> to reach farther zones, grab rarer <creatures>, they earn in your base."*

---

## 1. System map

```
  TRAINING STATION (treadmill / track / bench / dummy) ──+N per step or rep──> STAT (Speed | Strength | Power)
        ^  station level, trail, rebirth, event multipliers                         │
        │                                                                           v
  TRAINER UPGRADES <──cash── COLLECT PAD <──earn/s── BASE <──carry── GRAB <── STAT GATES (zone wall "NEED 50K",
  (station tier, gain/step)                 (collection-sim)          (egg, creature)   guardian chase, boss power)
                                                                           │
  MOVEMENT TIER (stat -> bounded real speed / jump) ──────────────────────┘
  EVOLUTION CHAIN (stage per stat threshold: plot statue, marker, title) ──> STATUS (MOST SPEED board)
  REBIRTH (reset stat, keep collection, +multiplier)   rest: clocks, codes, show, daily, live ops = collection-sim
```

| # | System | Player-facing job | Must exist at launch? |
|---|---|---|---|
| T1 | Training station | the verb: every step / rep pays a visible "+N" at once | yes (1 station type, 3+ tiers) |
| T2 | Trained stat | one number that always goes up (Speed or Strength - pick one) | yes (one stat at minute one) |
| T3 | Gain multipliers | station level, trails, rebirth, event boosts | yes (station level); trails week 1 |
| T4 | Stat gates | zones / rocks / guardians that need stat X ("NEED 50K SPEED") | yes (3 zones) |
| T5 | Movement tier | the stat is felt: you really run faster / jump higher, inside Fortnite's limits | yes (if the stat is Speed or Jump) |
| T6 | Evolution chain | named stages of the stat that strangers can see | launch: names + plot statue; avatar looks never |
| T7 | Guardian chase | the stat is tested: outrun the guardian with the egg | yes (it is the drama) |
| T8 | Stage bosses ("Recommended Power") | optional Power gate for the evolution variant | week 2+ |
| - | Profile, currency, source, catalogue, carry, base, collect, steal, upgrades, rebirth, luck, index, clocks, show, codes, daily, leaderboard, live ops, money | as [[systems/collection-sim]] §1 rows 1-19 | as there |

Difference to the collection sim: the **source** (row 3) is not a lane you buy from; it is a set of stat-gated zones,
and the **upgrades** (row 9) are mainly trainer upgrades. Rebirth resets the stat, not the collection.

---

## 2. Data model and save budget

Same budget and rules as [[systems/collection-sim]] §2 (4 maps x 256 KB, ids and counts only, write on change, whole
new object per write, version field). Training adds a third map so a stat-curve change can never touch the collection:

```verse
# Structure sketch - verify syntax against the project's Verse digest before use.
sim_training<public> := class<final><persistable>:      # map 3: trained stat
    Version<public>:int = 1
    Stat<public>:float = 0.0          # Speed or Strength; float for 10^30-range numbers
    BestStat<public>:float = 0.0      # for the MOST SPEED board and the evolution stage
    StationTier<public>:int = 0       # owned trainer level (gain per step)
    TrailId<public>:int = 0           # equipped gain trail (catalogue id)
    OwnedTrails<public>:[]int = array{}
    EvoStage<public>:int = 0          # highest stage reached (cosmetic, never lost on rebirth)
    StatRebirths<public>:int = 0      # if stat rebirth is separate from cash rebirth (decide once)

TrainingMap<public>:weak_map(player, sim_training) = map{}
```

Rules that differ:
- **The stat changes several times a second - never write per step.** Keep the live value in a session map, write the
  persistable copy every 30 s (default), on a gate pass, on rebirth and on leave. A crash loses at most 30 s of steps.
- **Movement tier is derived, not saved** (recomputed from `Stat` on join).
- Rebirth writes `Stat = 0` and the multiplier in one new object; the collection maps are not touched.
- No AFK accrual of the stat: offline earnings come from the base only ([[systems/collection-sim]] §2), never "+speed
  while away" (AFK-XP rule, [ref:fortnite-fit.md §2 XP row]).

---

## 3. Which device or module carries each system

Only the new rows; everything else is [[systems/collection-sim]] §3.

| System | Carried by | Verse needed for | Lesson / limit |
|---|---|---|---|
| Treadmill / track (Speed) | **a small running loop on the plot** (oval track, 30-60 m) with a Trigger or Mutator Zone volume over it | count metres run inside the volume: sample position every 0.5 s (`GetTransform` on `fort_character`: verify in digest), +N per metre, cap per sample (anti-teleport) | how Steal An Egg holds the player on a treadmill was not seen; a real moving belt would be a Verse-moved floor under a player - avoid ([ref:fortnite-fit.md §4] "custom player movement") |
| Bench / dummy (Strength / Power) | **Skilled Interaction** device per bench: moving meter, good zone 50 %, perfect 25 % of it [ref:fortnite-fit.md §2 skill-check row]; or a Button with an interact time | success = +N, perfect = +2N; events from the device | native interact, no clicking UI; an "auto" toggle (SCP EVOLUTION) is a paid-skip risk - see section 9 |
| Station tiers | one prop + device set per tier on the plot, unlocked by a Conditional Button / stall | tier -> gain per step | show "+5 / step" on the station itself (world label) |
| Stat number pops | HUD Message or a small widget near the avatar's feet; world "+1" sneaker pops in Keyboard Escape, "+200/step" in Steal An Egg [yt:iXUNibotk-Y f1, f3; yt:BhDLgqAlIBA f2 (frame not in sys_training-plus1, taken from brainrot_sims.md)] | throttle: one pop per 0.5 s with the summed gain | never one widget per step |
| Movement tier (Speed / Jump) | **Player Movement Settings** device per tier (one active per player, highest priority wins) [ref:fortnite-fit.md §3 #32]; Movement Modulator for timed event boosts | map stat -> tier, add / remove the player (calls: verify in digest) | cannot change input or animation; `SetLinearVelocity` on players was ignored - never fake speed in Verse [ref:fortnite-fit.md §4] |
| Stat gates | Barrier device per zone entrance + a floor sign "NEED 50K SPEED"; for rocks / boulders: Skilled Interaction that only enables at the stat | stat check, enable barrier per player (verify in digest) or teleport-back volume | red sign + error sound when short, never a purchase prompt [simulator-design.md §3] |
| Guardian chase | guard / NPC spawner per zone, sleeping until an egg is lifted ([[systems/collection-sim]] §3 "zones / eggs") | wake on lift, drop egg on catch | guardian speed per zone is the real test of the stat - tune it against the tier table |
| Evolution chain | **a statue on your plot** that swaps per stage (parked props, show / hide), Player Marker text "STAGE 6 - TITAN" [ref:roblox-method.md P8], a column on the board | stage thresholds | avatar morphs (SCP EVOLUTION's creature avatar) need a replacement character - owner decision: not built ([ref:fortnite-fit.md §4]) |
| Stat boards | MOST SPEED / MOST WINS wall boards with Player Reference devices [yt:iXUNibotk-Y f1, f3] | stat sync on change (every 30 s) | names only through Player Reference |
| Event race (form c) | Timer + Race Manager / Checkpoints on a track (verify in digest), Movement Modulator x1.3 for the event | event stat gain, top-3 reward | the "+1" spectacle lives here, 10-15 min, not as the whole game |

---

## 4. Verse modules

Collection-sim modules stay ([[systems/collection-sim]] §4); `sim_source` becomes zone + gate driven. New:

| Module | Owns | Listens to | Writes |
|---|---|---|---|
| `sim_training` | gain formula: base x station tier x trail x rebirth x event; session stat buffer; 30 s save | track volume samples, bench success / perfect events | session stat, TrainingMap (batched) |
| `sim_stat_gates` | zone thresholds, rock thresholds, sign text | stat change (only when a threshold is crossed) | barrier state per player, "UNLOCKED!" toast |
| `sim_move_tier` | stat -> movement tier table, tier devices | threshold crossed, join, event start / end | device membership per player |
| `sim_evolution` | stage names and thresholds, statue swap, marker text | threshold crossed | EvoStage, plot statue, marker |
| `sim_event_race` | form (c): track open, x5 gain, ranking, reward | Real Time Clock / Timer from `sim_clock` | event boost flag, guaranteed-rare grant |

Performance: the 0.5 s position sample is the only per-player loop; with 6 players that is 12 samples a second
(default) - fine against the 33 ms frame budget, but never per-tick work and never one loop per station
[ref:fortnite-fit.md §4 "per-tick Verse"]. Pops are summed, not per step.

---

## 5. Numbers and curves (start values to tune)

All **(default)** unless tagged; tune with a stopwatch on a private code. Cash, rarity, payback, base, steal and clock
tables are [[systems/collection-sim]] §5.

**What the references show** (anchor, not targets):

| Island | Gain | Gates / rebirth | Source |
|---|---|---|---|
| Steal An Egg (Fortnite) | "+200/step" at 23.47M speed; treadmill Level 7 > 8 costs "104.77B / 2T Gold" | zones by speed; eggs hatch 01m14s - 01h15m | [yt:BhDLgqAlIBA f2, f3; ref:brainrot_sims.md §4] |
| +1 Speed Keyboard Escape (Fortnite) | "+1" per step pops; 968 -> 992 -> 1K speed across three frames; Level 7 92 / 231 | 13 stages; stage teleports 2, 6, 20, 40 ... 20,000 wins; trails 1.5x-5x for wins, 10x / 20x paid | [yt:iXUNibotk-Y f1-f3; web:allthings.how keyboard-escape] |
| Lift a Rock for Eggs (Roblox) | gym tiers +5 / +12 / +30 / +75 / +190 per step; trails +50 % ... +1300 % | rebirth at 1K, 1.8K, 3.1K, 5.4K, 9.4K, 16.4K strength (x~1.75), +0.5x cash each; pets and speed kept | [web:allthings.how lift-a-rock-for-eggs; not in references (verify)] |
| Muscle Legends / Legends of Speed (Roblox) | gyms / orbs and hoops give more per rebirth | first rebirth 1K vs 10K strength (guides disagree); rebirth unlocks new worlds | [web:search summaries driffle.com, playbite.com; unverified] |

**Gain ladder** (one stat, shown with "+N / step" on the station):

| Station tier | Gain per step / rep | Price | Reached |
|---|---|---|---|
| 1 (starter, on the plot) | +1 | free | second 5 |
| 2 | +3 | $50 | minute 1-2 |
| 3 | +8 | $600 | minute 4-6 |
| 4 | +20 | $8K | minute 12-18 |
| 5+ | x2.5 gain, x12 price per tier | - | one per 15-30 min |

Steps per second while running (guess: 2.5-3); a rep on a Skilled Interaction bench ~1.5 s (guess). So minute one
yields ~150-200 stat, minute ten ~5-8K with two upgrades (estimate from the table, not measured).

**Gates** (zone n needs stat S_n; each zone's best egg earns ~3-4x the previous, like the tier step in collection-sim):

| Zone | Stat needed | Target arrival (free player) | Guardian |
|---|---|---|---|
| 1 Home field | 0 | second 30 | slow, can be outrun at tier 0 |
| 2 | 1,000 | minute 5-8 [simulator-design.md §1] | as fast as movement tier 2 |
| 3 | 15,000 | minute 15-25 | tier 4 |
| 4 | 250,000 | minute 45-90 or after rebirth 1 | tier 6 |
| 5+ | x15 per zone | one per 1-2 h of play | +1 tier each |

Nobody stuck > 10-15 min; any gate a free player needs > 30 min for gets retuned [simulator-design.md §1].

**Movement tiers** (the shown stat grows to 10^30; the felt speed must not): 8 tiers (default), real speed
multiplier 1.00 / 1.08 / 1.16 / 1.24 / 1.32 / 1.40 / 1.50 / 1.60 at the zone thresholds (guess: the cap is where the
guardian chase and stall interaction still feel controlled; Fortnite's base speeds in cm/s are not documented
[ref:fortnite-fit.md §1.1]). Above the cap, more stat only opens gates and boards - say so with the next gate sign.

**Rebirth of the stat:** at the zone-3 threshold x2 (default 30K), cost x1.75 per rebirth (Lift a Rock's curve, single unverified guide (verify)), +0.5x
gain multiplier per rebirth (default), keeps collection, station tiers and evolution stage; resets the stat only.
Decide once whether stat rebirth and cash rebirth are one button (default: one, like Lift a Rock).

**Evolution chain:** 8 named stages at the gate thresholds (default), names in the owner's theme; stage 8 shown as a
statue at spawn from minute one ("show the end state" [simulator-design.md §2]).

**Event race (form c):** every 20 min (default), 10 min long: track open, gain x5, Movement Modulator +20 %; top 3 by
stat gained get a guaranteed Rare+ egg; everyone who ran > 500 m gets a small egg. This is the short clock of
[[systems/collection-sim]] §5.

---

## 6. First 60 seconds / first 10 minutes (target)

| Time | Beat | System |
|---|---|---|
| 0-5 s | loading tip names a clock: "Speed race every 20 min!" | clock |
| 5-10 s | spawn on your plot, starter track under your feet, zone-2 gate in view with "NEED 1K SPEED", the stage-8 statue at the hub | world, gates |
| 10-30 s | run: "+1" pops at your feet, the number climbs | training |
| 30-60 s | home-field egg next to a sleeping slow guardian; lift, carry home, place: it earns | gate, chase, base |
| 1-3 min | first collect; station tier 2 (+3 / step); a second egg | economy, training |
| 3-5 min | first movement tier: you feel faster; a neighbour is chased in view | movement, chase |
| 5-8 min | zone 2 opens ("UNLOCKED!"), first Uncommon; first code on the pinpad | gates, codes |
| 8-10 min | first event race: x5 gain, guaranteed Rare to the top 3 | event (form c) |
| leaving | visible: next race 12:40, guaranteed rare in 1 h, zone 3 at 62 %, base earns while away (8 h cap) | come-back |

No tutorial panel; at most one 5-word line ("RUN TO GET FASTER") [roblox-method.md P5].

---

## 7. Screen and world

Budget and slots as [[systems/collection-sim]] §7. Differences:
- **Two numbers, one hero.** Cash stays the hero bottom-left; the stat sits right above it, smaller (Steal An Egg:
  speed "23.47M" above cash "$85.28B", both bottom-left [yt:BhDLgqAlIBA f2]).
- **No level bar top-centre.** Keyboard Escape puts "Level 7 92/231", speed and four multiplier lines top-centre
  [yt:iXUNibotk-Y f1] - that is the code-pill slot; the next gate in the world says more than a level bar.
- **Gain pops in the world at the feet**, summed every 0.5 s; never in the centre box.
- **Gates, station gains, movement tier** on world signs; MOST SPEED board beside the cash board.
- Hotbar: Keyboard Escape's 5-button bar (Boosts, Teleport, Sounds, Rebirth, Shop) [yt:iXUNibotk-Y f1] is fine as
  labelled items; no clickable side column ([[systems/sim-ui-no-cursor]]; file not in skill_new, verify link).

---

## 8. Build order and tests

1. **Track + stat + one gate + one egg** on a private code (no art): starter track, 3 station tiers, zone-2 barrier,
   home-field egg, base slot, save / load. Test: "+1" pop within 10 s of spawn; zone 2 between minute 5 and 8 on a
   stopwatch; rejoin keeps stat (within 30 s) and collection.
2. **Movement tiers.** Test: the tier devices really change speed per player, not island-wide; record cm/s per tier on
   Low settings (unknown today, section 11).
3. **Guardian chase** per zone against the tier table. Test: a tier-n player outruns a zone-n guardian 7 of 10 times,
   a tier n-1 player 3 of 10.
4. **Base economy, steal, clocks, codes** as [[systems/collection-sim]] §8 steps 2-4.
5. **Event race** (form c). Test: at minute 20 two clocks are visible, one under 15 min.
6. Look slice, HUD pass, screenshot review ([[systems/collection-sim]] §8 steps 5-6).
7. **Launch.** Gate after launch (days 1-3): **D1 >= 40 % and >= 2.0 sessions per player per day**. If D1 sits at
   13-18 with ~1.25 sessions, you shipped a "+1" island (section 0): fix the base and the clocks before adding stages.
   A spike-form island (a) is judged differently: D1 on days 3-7 of the spike, expect 10-18.

---

## 9. Money within Epic's rules

As [[systems/collection-sim]] §9 and [[systems/sim-monetization]] (file not in skill_new, verify link). Differences for a trained stat:
- **The stat is power over guardians and other players.** Keyboard Escape sells 9x / 100x treadmills and 10x / 20x
  trails for Robux [web:allthings.how keyboard-escape]; Lift a Rock sells "x2 Power" and a rebirth that keeps the stat
  [web:allthings.how lift-a-rock-for-eggs]. In a map with stealing that is paid advantage over other players.
- Fine: x2 training gain for 30 min (duration stated), cosmetic trails with no gain, statue / plot skins.
- **Never:** permanent paid stat multipliers, paid stat or "skip rebirth reset", paid auto-train, paid movement tiers.
- CONFLICT: [[systems/collection-sim]] §9 lists "a permanent x2 speed" as fine. In this sim speed is the steal stat;
  that line does not apply here.

---

## 10. Where the one new word goes

Keep the skeleton (stat as key -> zones -> collection that earns -> base -> clocks -> show). Own the rest:
- **the stat and the station** (one native-feeling verb: run a track, lift on a Skilled Interaction bench, swim laps,
  climb a rope; never a clicker button),
- **the evolution chain** (stage names and the plot statue in the owner's theme),
- **the gate fiction** (a guardian to outrun, a boulder to lift, a wall to break).
Title: `<VERB> <FOR|TO> <OWN NOUN>` ("LIFT FOR <NOUN>", "RUN TO STEAL <NOUN>"); not "+1 <X> EVOLUTION" (median D1 13
[api]) and not a Roblox title. Never copy one game 1:1.
- **Pass:** "SPRINT FOR DINOS - run laps on your ranch track to get faster, outrun sleeping raptors to grab their eggs,
  hatched dinos earn in your ranch; speed race every 20 minutes." (stat as key, base, clock)
- **Fail:** "+1 STRENGTH EVERY SECOND EVOLUTION - punch dummies, evolve through 50 stages." Reason: counter with a skin,
  a finish line, nothing owned (+1 MECH 7 / -, +1 RAGDOLL 10 / 1, 1.10-1.18 sessions [api]).

---

## 11. Open points

- How Fortnite leaders keep a player on a treadmill (Steal An Egg) is not seen; the track loop here is a design
  choice. Check a creator's breakdown or test both.
- Per-player movement tiers: whether Player Movement Settings / Movement Modulator can be assigned per player from
  Verse, and the field names for run speed and jump (verify in digest); real cm/s per tier unmeasured.
- Why +1 Wizard Evolution holds D1 34 / 76 min per player at 2.1K players/day was not looked at (no frames pulled).
- SCP EVOLUTION's D7 is not measured yet (5 days old); recheck it in the next snapshot before calling the
  "evolution + bosses + eggs" variant dead.
- Roblox numbers for Legends of Speed / Muscle Legends come from guide search summaries that disagree (first rebirth
  1K vs 10K); the Lift a Rock and Keyboard Escape numbers come from one guide site each.

---

## Verification (skeptic, 2026-12-03)

- **checked:** 8 island rows re-run with `fn_platform.py island` (all players/day, D1, D7, sessions, min/session match); 14 claims: persistence 4 maps x 256 KB (fortnite-fit §persistence: ok), Skilled Interaction 50 % / 25 % (ok), Player Movement Settings one active per player / cannot change input (ok), `SetLinearVelocity` ignored on players (ok), AFK-XP rule (ok), Steal An Egg +200/step, 23.47M, 104.77B / 2T, egg timers (ok, brainrot_sims.md), Keyboard Escape Level 7 92/231, 968 and 1K speed, ADMIN ABUSE 00:21:35, 5-button bar (ok, checked on frames f1/f3), "+1" family count (wrong), Lift a Rock / Keyboard Escape web numbers (not in references), five wiki links, collection-sim §9 "permanent x2 speed" conflict note (ok), HUD / gates vs SKILL.md.
- **corrected:** "44 '+1' titles / 0 of 44" -> 45 per animals_evolution (skeptic-corrected there), dependent D7 / sessions / minutes figures flagged for re-run; gate numbers conflict (30 / 1.8 vs 40 / 2.0 vs 44) noted at the line.
- **marked (verify):** Lift a Rock gates, gym tiers, rebirth curve and x1.75; Keyboard Escape paid-trail prices; missing link targets climb-height-sim, sim-ui-no-cursor, sim-monetization, verse-gotchas; Verse call names (already marked in draft); Roblox guide numbers for Muscle Legends (already marked unverified).
- **gates:** sim HUD <= 8 groups, centre free (gain pops at feet), native first (Skilled Interaction, Movement devices) all consistent; no paid steals, prize wheels or pressure timers; section 9 is stricter than collection-sim §9 and says so.
- **trust:** medium (island numbers high; web-sourced Roblox numbers and family count low).
