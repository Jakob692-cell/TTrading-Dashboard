# System blueprint: the escape-the-hazard simulator in Fortnite

> **Read when:** a sim is pitched where the verb is *run out, grab, get back before the hazard* - "escape tsunami for
> X", "survive lava for X", rising water, a wave, a flood, speed upgrades that open deeper zones. Read after gates 1-3
> (`SKILL.md`) and gate 7 ([[roblox-method]]). This file lists **only what differs** from the collection sim: base,
> collect pad, save rules, codes, live show, HUD rules and money rules are the same and are linked to
> [[systems/collection-sim]] by section number. The why per island is in [[formats/brainrot_sims]] §11.
>
> Status: written 2026-12-03 from the Epic API snapshot (full days 23-29 Nov 2026), the references above, 12 gameplay
> frames (`S/v3/frames/sys_escape-hazard/`) and Roblox guide pages (fan guides, numbers drift between versions).
> Numbers tagged **(default)** are design starting values to tune on a private code, not measured facts. Verse here is
> structure, not compiled code; names marked (verify in digest) were not seen in the references.

---

## 0. The one thing to understand first

**It retains - in exactly one form, and only as a collection sim with a hazard as its source.** Of 12 hazard-sim
islands found ("tsunami|lava|wave|flood" titles in the sim and +1 groups), one passes D1 >= 30 and >= 1.8 sessions:

| | Retains | Does not retain |
|---|---|---|
| Islands | ESCAPE TSUNAMI FOR THE BRAINROTS 7113-0641-3989: 2,539 a day, **D1 44 / D7 33, 2.87 sessions**, 69 min per player, daily D1 36-49 and D7 28-36 all week [api] | Survive Lava for Eggs 5,709, 29 / 6, 1.49 - Survive LAVA for Brainrots! 1,585, 25 / 10, 1.97 - Escape Waves For Eggs 4,434, 11 / 2, 1.19 - Escape Tsunami for Eggs 924, 21 / 7 - ESCAPE TSUNAMI FOR THE BRAINROTS **TYCOON** (name copy) 966, 11 / 2 - Escape Tsunami For Cars 779, 16 / 4 - Steal Eggs From Tsunami 278, 15 - Stop The Tsunami 568, 11 - three "+1 Speed ... Tsunami / Lava" 302-364, D1 1-14 [api] |
| Medians | one island; 13.5 % of the group's 18,753 players a day (calc) | the other 11: D1 **14**, sessions **1.26** (calc) |
| Seen in frames | wave timer "057s" + a zone timer "GOD ZONE SLOW 027s" top-centre; carried creature with name / rarity / "$180.0K/s"; walled straight corridor with the wave wall in view; zone banners ("LEGENDARY ZONE"); keypad codes with a per-player ID; base stalls and an "ADMIN EVENT - New Event in 02:01:54:44" board [yt:sxkp9iXWKL0 f1,f2], [yt:aC0iGaV_kpw f1,f3], [yt:hIr4EBbtcd4 f2] | Survive Lava for Eggs shows the same skeleton (pen with "COMMON $5/S", rebirths, 12/12 slots, leaderboard, "NIGHT IN 2:06") [yt:T8PmNPfgtk4 f2,f3] - and still 1.49 sessions |

Party "floor is lava" is a different product: The Floor Is LAVA 51,308 a day, D1 10 / D7 3, 1.17 sessions; the +1
deathrun cousin +1 Speed Keyboard Escape 22,043, D1 18 [api]. Big click, no return.

What differs (point by point):
1. **A base that earns, behind the run.** Every hazard island with "for eggs" or "+1" in the title sits at D1 1-29;
   the hazard is a source, not the game ([[formats/brainrot_sims]] §11 point 1: "<verb> for brainrots" D1 44 vs
   "<verb> for eggs" D1 10).
2. **Return visits are scheduled.** The retainer runs three clocks at once (wave, zone spawn, multi-day admin board)
   and has code and admin Shorts at 58-106K views (verify: the search is not in the references; the original is from 15 Dec 2025, about 11.5 months old); its CCU peaks on Wed 25 Nov
   (439) and Sat 28 Nov (564) against ~150 on plain days [api] (guess: scheduled events).
3. **The skeleton alone is not enough** (Survive Lava for Eggs has it, 1.49 sessions; a big-creator version reaches
   1.97 sessions but D1 25). (guess) the difference is time on the platform (a community trained on codes and admin
   days) and the egg hatch between grab and base, which takes away the "I carried THAT home" moment. Do not over-read
   one winner: n = 1, 2,539 players a day.

**One-sentence shape** (gate 1): *"Run out to the deep zones, grab a creature, get it home before the wave - it earns
for you; speed takes you deeper."* Own theme, own creatures, own hazard look; never the brainrot memes or the Roblox
game's name, zone names or layout ([[systems/collection-sim]] §0).

**Event-mode use only** (if the owner wants the hazard without a sim): a rising-lava or flood event of 3-5 min inside
another game (everyone climbs, the highest ground pays) - the 51K / D1 10 party map shows the click, not the return.

---

## 1. System map

The collection-sim map ([[systems/collection-sim]] §1) with **the source replaced by a corridor and a hazard**:

```
 BASE ROW (plots, slots, collect pad) ──run──> CORRIDOR: zone 1 | trench | zone 2 | trench | ... | zone 8 (deepest)
      ^   │                                        ^  grab (hold 1 s)            ^
      │   └── SPEED STALL (+1/+5/+10) ──> SPEED TIER (movement device per tier)   │
      │                                                                          WAVE SPAWNER (type roll, timer)
      └── carry home (1..N) <── HIT = carried creatures lost, respawn at own plot <── WAVE FRONT
 REBIRTH: reset SPEED only, keep creatures + cash, +cash multi     CLOCKS: wave 30-60 s · zone spawn · event wave · admin
```

| # | System | Differs from collection sim? | Must exist at launch? |
|---|---|---|---|
| 1-2 | Profile + save, currency + income | same ([[systems/collection-sim]] §2) + speed, carry cap, deepest zone | yes |
| 3 | **Corridor + zones** (source) | new: distance = rarity, all zones open, safe trenches between them | yes (6 zones min, 8 target) |
| 4 | **Wave / hazard** | new: the friction and the drama | yes (1 wave type at test, 4 at launch) |
| 5 | **Speed stat + tiers** | new: the main progression stat | yes |
| 6 | Carry | carry cap 1 at start, upgrades to 3-5 later; carried creatures lost on a hit | cap 1 yes; upgrades week 1 |
| 7 | Base, collect pad, offline earnings | same (§1 rows 6, 7, 16) | yes |
| 8 | **Creature level-up** on the pedestal | new weight: the main cash sink in the original | yes (1 line) |
| 9 | Steal between players | **optional**: the wave is the loss; contested rare spawns are the social friction | no (week 2+, test it) |
| 10 | Rebirth | differs: tied to a speed threshold, resets speed only | yes (reachable in session 1-2) |
| 11 | Index, codes, daily, leaderboard, live show | same (§1 rows 12, 14-17) | as in §1 |
| 12 | **Event waves** (mutation waves, "wacky" chains, admin death wave) | new form of the short clock | 1 event wave at launch |
| 13 | Monetization | same rules + hazard-specific bans (section 9) | after the gate |

---

## 2. Data model and save budget

Same budget and rules ([[systems/collection-sim]] §2: 4 maps x 256 KB, ids not strings, whole-object writes, version
field). Add to map 1 (`sim_profile`), never rename after launch:

```verse
# Additions only - verify syntax against the project's Verse digest before use.
    SpeedLevel<public>:int = 0        # bought +1 steps; reset by rebirth
    CarryCap<public>:int = 1          # 1 at start (Roblox original: 1, up to 7) [web:beebom-walk]
    DeepestZone<public>:int = 1       # for the leaderboard and the "next zone" goal
# base_slot already has Level (creature level-up)
# map 2 (sim_social): WavesSurvived:int, CarriedHomeBest:int (rarity id) - leaderboard stats
```

Do **not** save what is in the hands: carried creatures exist only until home or hit. A player who leaves mid-run
loses the carry (same as a hit); say so nowhere, it is obvious.

---

## 3. Which device or module carries each system

Rows not listed are as in [[systems/collection-sim]] §3 (session, base, collect pad, upgrades, rebirth stall, index,
codes keypad, daily, leaderboard, feedback, purchases).

| System | Carried by | Verse needed for | Lesson / limit |
|---|---|---|---|
| Session | Island Settings as §3; **respawn 1 s** (about 3.9 s for a human [ref:fortnite-fit.md §2]); spawn on own plot | - | the hit costs ~4 s, not a minute: the loss is the carry, not the time |
| Corridor | one straight walled runway from the base row; plots side by side at its mouth; zone floors in rarity colours; trenches = 2-3 m deep cuts across the full width every zone border | - | a lane, never an open map ([[roblox-now]] finding 3; [[formats/brainrot_sims]] §11 point 5) |
| Wave visual | one wave prop per wave type (4-5), parked at the far end, moved by **Prop Mover** (verify in digest: per-speed setting, Begin / Reset calls) or Verse `MoveTo` on a parked prop (park-do-not-spawn is from [ref:boxfight-abilities-performance.md §4]; but `MoveTo` on static props hung in Insane Football [ref:fortnite-fit.md §4] - (verify) with a 1-wave test before relying on it) | start / reset per wave | park, do not spawn; at most 3 waves in the corridor at once (default) |
| Wave kill | **Verse front check** at 10 Hz: front position = start + speed x time (from constants, never read back from the prop); a player behind the front and above the trench lip is eliminated (`Damage` / eliminate call: verify in digest) | front math, trench exemption, grace | fallback: Damage Volume segments of 10-20 m enabled in sequence [ref:fortnite-fit.md §3 #16] - more devices, no Verse loop |
| Trench / safe spot | geometry only (the front check ignores players below the lip); Mutator Zone on the base row (no damage) | - | no paid safe spots (section 9) |
| Zone spawns | parked creature props per zone, re-skinned; Button with a hold / interaction time (1 s; setting name: verify in digest - Skilled Interaction is a timing-meter minigame per [ref:fortnite-fit.md §3 #23], not a hold-to-grab, so do not use it for the grab) | spawn table per zone, respawn timer, rare-spawn timer | contested rare: one prop for the whole server, first hand wins |
| Carry | **Capture Item Spawner** for the first carried creature (visible carried object; "drops on elimination" is (verify), the reference lists only Capture Area enter / neutralize events) [ref:fortnite-fit.md §3 #20]; further carried creatures as a Verse list + HUD count | carry list, wipe on hit, place on home | `SetOrigin` of a prop onto a character was not drawn on clients and re-parenting a live entity tree froze a client (BSE) [ref:fortnite-fit.md §4]; never attach props to players by code |
| Speed tiers | one **Player Movement Settings** device per tier (one active per player, highest priority) [ref:fortnite-fit.md §3 #32]; Movement Modulator for timed event boosts | stat -> tier, add / remove player (verify in digest) | `SetLinearVelocity` on players was ignored - never fake speed in Verse ([[systems/training-plus1]] §3) |
| Speed stall | Conditional Button x3 (+1 / +5 / +10) with a world sign of the next price | price curve (Vending Machine stops at 999) | red price when short, no prompt [simulator-design.md §3] |
| Creature level-up | Button on each pedestal + floor text "Lv 7 -> 8  $1.2M" | level curve, income | the main sink: 65-80 % of spend early in the original [web:allthings-base] |
| Wave clock | HUD timer (top-centre, y < 30 %: centre stays free; it is a hazard clock, not a purchase pressure timer, so gate 7 group B does not apply) + horizon VFX + Audio Player siren 5 s before | wave scheduler, type roll | the warning must be readable without the HUD |
| Event waves | same props with another material; VFX Spawner (pre-placed) | mutation roll on creatures inside the wave, chains | mutation via hazard = the Roblox "radioactive / UFO wave" idea [web:gamertweak]; own effects |

---

## 4. Verse modules

Reuse `sim_catalogue`, `sim_profile_store`, `sim_economy`, `sim_base`, `sim_rebirth`, `sim_codes`, `sim_hud`,
`sim_admin` from [[systems/collection-sim]] §4. Replace `sim_source`, drop `sim_steal` at launch, add:

| Module | Owns | Listens to | Writes |
|---|---|---|---|
| `hz_wave` | wave types (speed, colour, weight), schedule, active fronts (<= 3), the 10 Hz front check, grace | wave timer, admin flags | eliminations, WavesSurvived |
| `hz_field` | per-zone spawn tables, respawn timers, contested rare spawn, event mutations | spawn timers, grab interactions | grants a carry |
| `hz_carry` | carried list per player, cap, wipe on elimination, place on reaching home (Capture Area on the plot) | grab, eliminated, capture | Slots via `sim_base` |
| `hz_speed` | SpeedLevel, price curve, tier mapping, rebirth threshold | speed stall buttons, rebirth | SpeedLevel, tier device membership |

The 10 Hz front check is the one fast loop in the island (6 players x 3 fronts = 18 comparisons per tick; 0.1 s is slower than the Sleep(0.01) loops the references ban, but it is the only loop under 0.5 s - keep it that way [ref:boxfight-abilities-performance.md §4]); the
earnings loop stays at 1 s. Position read: `GetTransform` on `fort_character` (verify in digest).

---

## 5. Numbers and curves

All **(default)** unless tagged.

**Base speeds** [ref:level-metrics-and-speed.md §1.2]: run 5.48 m/s, sprint 7.39 m/s, Creative fly 14 m/s. Roblox's
speed stat runs 0 -> 200+ [web:techwiser-zones]; Fortnite cannot make players 20x faster and stay readable, so the
**shown** stat goes 0-200 while the **real** multiplier is compressed:

| Shown speed | 0 | 20 | 40 | 60 | 80 | 100 | 130 | 160 | 200 |
|---|---|---|---|---|---|---|---|---|---|
| Real multiplier | 1.0 | 1.15 | 1.3 | 1.45 | 1.6 | 1.75 | 1.95 | 2.15 | 2.5 |
| Run m/s (calc) | 5.5 | 6.3 | 7.1 | 8.0 | 8.8 | 9.6 | 10.7 | 11.8 | 13.7 |
| Price of the next +1 (25 x 1.17^L) (calc) | 25 | 578 | 13.3K | 308K | ~7M | 165M | ~18B | ~2.0T | ~1.1Qa |

The 1.17x step is from a Roblox fan guide (search summary, page not opened) and matches "100 billion for +1 near
150 speed" [web:allthings-speed]. Above 2.5x, add no speed: open the last zones with events, not with more speed
(guess: faster than Creative fly reads as broken). Sprint stays on (1.2x island default [ref:level-metrics-and-speed.md §1.2]); the run m/s row above is run speed, sprint adds about 1.2-1.35x on top (calc), so Fast / Lightning waves are tuned against sprint, not run.

**Zones** (own names in the real map; Roblox's original has 10 zones, Common 0-10 speed to Divine 200+
[web:techwiser-zones], 90+ creatures over 9 rarities [web:beebom-walk]):

| Zone | Rarity (colour) | Recommended shown speed | Gap from the previous trench (calc = run m/s x 8 s) | Income/s multiple |
|---|---|---|---|---|
| 1 | Common | 0 | 15 m from the base row | 1x |
| 2 | Uncommon | 20 | 50 m | 3x |
| 3 | Rare | 40 | 57 m | 10x |
| 4 | Epic | 60 | 64 m | 35x |
| 5 | Legendary | 80 | 70 m | 150x |
| 6 | Mythic | 100 | 77 m | 800x |
| 7 | Secret | 130-160 | 86-94 m | 3,000x |
| 8 | Deep (event / god zone) | 200 | 110 m | 10,000x+ |

Rule: at the recommended speed one gap takes ~8 s; under-speeded it takes 8 x (needed / own) s. Corridor total about
530 m (calc). Common starts at 5/s (one reading in a lava sim) [yt:T8PmNPfgtk4 f2]; a Legendary at 425/s
[yt:sxkp9iXWKL0 f1]; tier steps as [[systems/collection-sim]] §5.

**Waves** (Roblox original: Super Slow, Slow, Medium, Fast, Lightning; paid "Beast"; event waves Radioactive, UFO,
Wacky chains, Death wave by admins [web:gamertweak]; red = fast, blue = slow [web:beebom-walk]):

| Type | Speed (default) | Weight | Colour | Note |
|---|---|---|---|---|
| Super slow | 3 m/s | 25 % | pale blue | the first wave of every session is this one |
| Slow | 5 m/s | 30 % | blue | |
| Medium | 7 m/s | 25 % | teal | |
| Fast | 10 m/s | 15 % | orange | |
| Lightning | 14 m/s | 5 % | red, crackle | faster than a sprinting player until shown speed ~110 (calc: 14 / 7.39 = 1.9x; run-only 13.7 m/s at speed 200): trenches save everyone early |
| Event: mutation wave | 5 m/s | event only | own theme | creatures it passes (in field and in hands) gain a mutation |

A new wave every **40 s** (default; one frame shows a 57 s countdown, cadence unmeasured [yt:sxkp9iXWKL0 f2]); next
type shown on the HUD timer icon 10 s ahead; siren 5 s ahead. **Grace:** the kill front trails the visual front by
0.3 s (guess: covers server lag so no death reads "it never touched me").

**Carry:** cap 1 -> 2 -> 3 (launch), 5 later (Roblox max 7 [web:beebom-walk]); each step ~10x the previous price.
**Rebirth** (Roblox: speed 40 for rebirth 1, +10 speed per rebirth, +0.5x cash multi each, resets speed only, keeps
creatures, cash and carry [web:allthings-base]): keep that shape, first rebirth at shown speed 40 (~25-40 min of play).
**Creature level-up:** +25 % income per level, cost x1.5 per level (default); in the original a fresh Secret earns
~1M/s and reaches hundreds of billions per second after dozens of levels, collected by walking over base pads
[web:allthings-money].
**Clocks:** wave 40 s (micro), zone rare spawn every 5-10 min with its own timer ("GOD ZONE 027s" form
[yt:sxkp9iXWKL0 f2]), event wave every 15-20 min, guaranteed deep spawn every 1-2 h, admin show weekly
([[systems/collection-sim]] §5 clocks). **Server:** 6 (default).

---

## 6. The first 60 s / first 10 minutes (target)

| Time | Beat | System |
|---|---|---|
| 0-5 s | loading card: logo + one tip naming a clock ("Deep zone opens every hour!") | clock |
| 5-10 s | spawn on own plot at the corridor mouth; in view: zone 1 creatures 15 m away, a wave wall on the horizon, other players' bases, HUD wave timer 0:35 | world |
| 10-20 s | run out, hold 1 s, first Common in hand | field, carry |
| 20-30 s | home, place, "+$5/s" pops | base |
| 30-45 s | first wave (always super slow) rolls in and breaks at the base row - spectacle with no loss | wave |
| 45-60 s | first walk over the collect pad; second grab | economy |
| 1-2 min | first speed +1 (25), +1, +1: the price signs are on the stall at the mouth | speed |
| 2-4 min | zone 2; first death to a slow wave with a creature in hand - lost, re-earned in < 1 min | wave |
| 4-6 min | first trench save (wave passes overhead): the skill moment | wave, trench |
| 6-8 min | first creature level-up on a pedestal; carry cap 2 | base, carry |
| 8-10 min | zone rare-spawn timer hits 0: three players race to one Epic - contact without harm | field |
| leaving ~20 min | visible: "Zone 5 needs speed 80 - you: 62", rebirth bar, next event wave, deep zone in 1 h, offline earnings | come-back |

---

## 7. Screen and world

Budget and layout as [[systems/collection-sim]] §7 and [[hud-budget]]: **<= 8 groups / ~20 items at the edges, centre free** (SKILL gate 4; hud-budget's 7-9 is the observed range, 8 is the cap here), with these changes:
- **Top-centre:** logo, under it the **wave timer** with the next wave's colour icon (the leader puts it there
  [yt:sxkp9iXWKL0 f2]); the zone rare-spawn timer as a second line only while it is under 60 s.
- **Bottom-left:** cash + cash/s, then speed ("SPEED 62") with its multiplier - the one-number stack seen in a lava
  sim (speed + multi over cash + multi over slots) [yt:T8PmNPfgtk4 f3].
- **Bottom-centre above the hotbar:** "1/3" carried count, only while carrying.
- **In the field (action state):** <= 4 groups: wave timer, cash, speed, carry count. Leaderboard and boosts hide.
- **World:** zone banner at each trench ("LEGENDARY ZONE - SPEED 80") [yt:sxkp9iXWKL0 f1]; name / rarity / $/s over
  every creature (<= 3 lines); the wave itself is the biggest object on screen; price signs on the speed stall;
  "Lv 7 -> 8" on pedestals.

---

## 8. Build order and tests

1. **Wave toy** (grey corridor, one wave type, trench, front check, respawn on plot). Test: 20 deaths filmed, none
   where the visual front had not touched the player; a trench save works at every trench.
2. **Zones + carry + base + save** (collection-sim steps 1). Test: first grab <= 20 s, first creature home <= 30 s,
   first collect <= 60 s; a hit drops the carry and never touches placed creatures.
3. **Speed tiers.** Test: tiers change speed per player, not island-wide; stopwatch each gap at the recommended speed
   (8 s +- 2).
4. **Wave types + clocks** (wave, rare spawn, event wave, deep spawn, weekly board). Test: at minute 20 two clocks are
   visible and one is under 15 minutes.
5. **Level-up, rebirth, carry upgrades, codes, index.** Test: no purchase gap > 90 s in the first 10 minutes; deaths
   with a carry are 20-40 % of runs in minutes 2-10 (guess band: fewer is boring, more is unfair).
6. **Look slice, HUD pass, screenshot review** (gates 8, 4, 9).
7. **Launch** with 8 zones, 30+ creatures, one event wave, the first weekly show scheduled. **Gate after launch
   (days 1-3):** D1 >= 40 % and >= 2.0 sessions per player per day (the one retainer: 44 / 2.87 [api]); if not, fix
   the come-back layer (clocks, offline earnings, event waves) before adding zones.

---

## 9. Money within Epic's rules

Same rules as [[systems/collection-sim]] §9. Hazard-specific:
- fine: x2 cash for 30 min, cosmetic wave-proof trail or plot skin, extra base slots, carry +1 ((verify) - [[systems/collection-sim]] §9 does not list it; check the gameplay-advantage flag and that it is not "selling the win" before using it), a stated-duration speed boost;
- never: **paid safe areas** (the Roblox original sells VIP hiding spots [web:beebom-walk] - that sells survival),
  **paid server-wide harder waves** (the original's 19-Robux "Beast Wave" kills other players' runs [web:gamertweak]:
  paid harm; the page only confirms "Beast Wave costs 19 Robux", the harm to others is inference), paid rebirth without speed loss (the original's 89-Robux skip [web:allthings-speed], a paid skip of the
  core curve; check Epic's skip rules first), paid carry recovery after a hit.

---

## 10. Where the one new word goes

Keep the skeleton (base, corridor of zones by distance, wave clock, speed ladder, rebirth on speed, event waves,
weekly show). Own one of:
- **the hazard** (wave, lava, sandstorm, avalanche, stampede, closing storm wall) - Fortnite's storm look is native
  and already reads "run";
- **the noun** at the end of the corridor (own creatures; never brainrot memes);
- **the trench** (dive under water, duck into a bunker, ride a lift up) - the skill moment.
Title shape `<ESCAPE|SURVIVE> <HAZARD> FOR <OWN NOUN>`; the name copy "... TYCOON" sits at D1 11 [api]: the word
brings the click, the base and clocks bring the return.

---

## 11. Open points

- n = 1 retainer (2,539 a day): the evidence that the hazard variant beats a plain collection sim is thin; it is a
  verb swap on [[systems/collection-sim]], not a stronger format.
- Fortnite leader's wave cadence, wave speeds, zone distances and whether it has base stealing: not stopwatched
  (storyboard task, `yt_frames.py --sb 0`).
- Prop Mover per-speed control from Verse, the eliminate call and per-player Player Movement Settings: verify in
  digest; the real cm/s per tier is unmeasured.
- Whether a second carried creature can be shown without attaching props to the player.
- Roblox numbers come from fan guides that disagree (zone speeds, 1.17x step from a search summary).

Sources: [web:beebom-walk] https://beebom.com/escape-tsunami-for-brainrots-walkthrough-beginners-guide -
[web:gamertweak] https://gamertweak.com/wave-types-escape-tsunami-for-brainrots/ -
[web:techwiser-zones] https://techwiser.com/escape-tsunami-for-brainrots-all-zones/ -
[web:allthings-base] https://allthings.how/escape-tsunami-for-brainrots-base-upgrades-how-slots-floors-and-rebirths-really-fit-together/ -
[web:allthings-money] https://allthings.how/escape-tsunami-for-brainrots-money-guide-fastest-ways-to-scale-your-income -
[web:allthings-speed] search summaries of allthings.how / beebom.com / gamertweak.com speed and rebirth guides (not opened) -
Roblox original size: ~72K CCU at one reading, 5.2-5.7B visits, released 15 Dec 2025
https://rowatcher.com/games/9363735110/escape-tsunami-for-brainrots, https://profitable.app/roblox/games/escape-tsunami-for-brainrots
(dates of the readings unclear).

## Verification (skeptic, 2026-12-03)

- **checked:** 36 items. Island rows re-run with `fn_platform.py island` / `find` (7113-0641-3989 retainer row, 11 comparison islands, Floor Is LAVA, +1 Speed Keyboard Escape [Deathrun]); the 12-island count and the sum 18,753 and share 13.5 %; the other-11 medians (D1 14, sessions 1.26 recomputed); daily D1 36-49 / D7 28-36 and CCU 439 (Wed 25 Nov) / 564 (Sat 28 Nov) / ~150 plain days from `metrics.jsonl`; speed-table arithmetic (price 25 x 1.17^L, run m/s, gap = m/s x 8 s, corridor ~530 m); persistence 4 maps x 256 KB (collection-sim §2, sim-progression-save); run 5.48 / sprint 7.39 / fly 14 m/s and sprint 1.2x; Player Movement Settings one active per player; Vending Machine 1-999; `SetLinearVelocity` ignored; Roblox facts re-read on the pages: Beebom (carry up to 7, VIP area, red fast / blue slow, 90+ over 9 rarities), Gamertweak (wave types, Beast 19 Robux, event waves), Allthings base (rebirth speed 40, +10 per step, +0.5x, only speed resets, 65-80 % level-up share), Techwiser (Common 0-10 to Divine 200+, 10 zones); frame files exist for the four cited videos; gates vs SKILL.md and collection-sim §7 / §9.
- **corrected:** price at speed 160 ~3.7T -> ~2.0T and speed 130 ~19B -> ~18B; Skilled Interaction is a timing meter, not a hold-to-grab; Capture Item Spawner reference section (§3 #20, not §4) and its unverified "drops on elimination"; BSE follower lesson misquoted (it was SetOrigin not drawn / re-parenting froze a client); HUD cap 7-9 groups -> <= 8 (SKILL gate 4); Lightning wave "faster than any player" is false with sprint (only below shown speed ~110); sprint vs run basis of the speed table.
- **marked (verify):** hold-time setting name, `MoveTo` on parked wave props (hung in another project), eliminate call / Prop Mover calls (already marked), Capture Item drop on elimination, carry +1 as a paid item, the yt-search view counts, the 1.17x step (search summary, page not opened; the 100B-near-150 check gives ~420B, same order only), paid Beast-wave harm to others (inference).
- **conflicts noted:** top-centre carries logo plus wave timer while collection-sim §7 allows only the logo there (timer is a hazard clock, y < 30 %, accepted); Steal row 9 stays optional and never paid (SKILL gate 7 group B).
- **trust:** medium-high. Platform numbers all match the API snapshot; design numbers are (default) tuning values; Roblox facts are fan-guide level and four pages were confirmed today.
