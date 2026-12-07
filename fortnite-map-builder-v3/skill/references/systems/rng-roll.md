# System blueprint: the RNG / roll simulator in Fortnite

> **Read when:** an "RNG", "roll for auras", "dice", "gacha", "luck" or Sol's-RNG-style game is pitched or built, after
> gates 1-3 (`SKILL.md`) and together with gate 7 ([[roblox-method]]). This file covers only what differs from the base
> architecture in [[systems/collection-sim]] (profile, economy tick, clocks, codes, HUD ring, live show) and from
> [[systems/pet-egg-hatch]] (egg tables, fuse, index); the roll's reveal (tier ladder, timelines, keys, sounds, skip,
> auto) is frame-exact in [[reveal-choreography]] §2.4. What it adds: **the roll as the main verb, the
> 1-in-N ladder, luck stacking, bonus rolls, auto-roll, storage pressure, weather events and crafting from rolls**.
> The why and the leader numbers are in [[formats/brainrot_sims]]; Fortnite fit in [[fortnite-fit]].
>
> Status: written 2026-12-03 from the Epic API snapshot of 23-29 Nov 2026 [api], the v3 references, 6 frames
> (MONSTER COLLECTION, Gacha PvP Battle) and Roblox guides on Sol's RNG (sources at the end). Numbers tagged
> **(default)** are starting values to tune on a private code. Verse here is structure, not compiled code; names
> marked (verify in digest) were not seen in the references.

---

## 0. The one thing to understand first

**The pure Roblox RNG game does not retain on Fortnite and barely exists there.** "Stand still, roll for an aura,
wear it, auto-roll overnight" (Sol's RNG: launched Dec 2023, ~40K concurrent per [web:rowatcher-sols]; all-time peak figures conflict between pages
(156K vs 193K "November 2026" on the tracker page) - (verify), not used as a number) has no working Fortnite copy. The word "rng" sits in 102 listed titles; **one** has
>= 100 players a day, and that one is a Pillars map [api]. **The roll retains only when it is the source of
a collection sim whose results go on working, or the loadout draw of a PvP round.**

Bar: D1 >= 30 and >= 1.8 sessions per player per day [api, 23-29 Nov 2026].

| Island | up/d | min/player | sessions/day | D1 / D7 | What the roll does | Bar |
|---|---:|---:|---:|---|---|---|
| MONSTER COLLECTION 🎲 9597-0931-6909 | 29,690 | 135.5 | **2.80** | **63 / 50** | dice roll (auto toggle) -> monsters with 1/N labels that follow, boost and fuse; stages, index, admin event | **yes** |
| Lucky Block Bedwars 1734-8951-4401 | 17,091 | 41.0 | **1.90** | **33 / 17** | random block draw feeds a base-and-bed PvP round | yes (just) |
| Kick a Lucky Rot 2118-2046-4129 | 5,489 | 40.9 | 2.40 | 29 / 18 | lucky-block kick inside a brainrot sim (gameplay not seen) | borderline |
| PILLARS 7786-0958-2481 | 861,312 | 37.0 | 1.51 | 33 / 18 | a personal random item every 5-6 s, ~40 draws a round [ref:fortnite-fit.md §7] | D1 yes, sessions no |
| Gacha PvP Battle 9332-9453-7208 | 17,128 | 34.9 | 1.26 | 31 / 18 | gacha vending machines (gold 400 G / purple 300 G) decide the weapons, "ROUND 09/30" [yt:QL1j2KoDHbg f1,f2] | D1 yes, sessions no |
| AURA PILLARS / Pillars RNG | 14,735 / 1,291 | 34.0 / 31.4 | 1.51 / 1.53 | 30 / 17, 33 / 13 | the Pillars draw with an aura / RNG skin | D1 yes, sessions no |
| Aura For Brainrots 4382-7452-6587 | 334 | 39.3 | 1.61 | 32 / 12 | aura theme on a steal sim | no |
| BRAINROT RNG🎲 / Anime Dice RNG 🎲 | 67 / 35 | 36.6 / 31.2 | 1.49 / 1.34 | 17 / 0, 14 / 3 | roll-for-creature sims without the leaders' base and clocks | no |
| SOLS RNG / ROLL A BRAINROT [RNG] / +1 Luck to Roll🎲 | 9 / 14 / 7 | 13-17 | 1.0-1.2 | 8 / 0, 7 / 5, 0 / 0 | direct Sol's-style ports | no |

Title words [api]: "rng" 102 islands, 1 >= 100 a day; "dice" 41, 0; "gacha" 62, 2 (best Gacha PvP Battle); "aura"
367, 5 >= 1,000 (median D1 22; the makeup of the 5 - PvP skins, a roleplay show, "restaurant" matching the regex - was not re-checked: verify); "lucky" 538, 12 >= 1,000 (median D1 21). MONSTER COLLECTION's peak CCU
(38,773) is above its mean daily players: its admin events probably pack the servers (cause not in the data: verify), [[systems/pet-egg-hatch]] §0.

What the two retaining shapes have and the ports do not:
1. **The roll result is capital.** In MONSTER COLLECTION a rolled monster follows, boosts and fuses; in Bedwars and
   Pillars it is the next 30 seconds of the fight. An aura that is only worn is a trophy, and trophies do not bring
   players back on Fortnite.
2. **A world around the roll**: stages to buy ("Stage 2 / 600 / Buy"), FUSION and UPGRADE stalls, an Admin Event
   sign, a capsule machine in the hub [yt:l3s841mcGMg f1-f3]. The ports put a button in an empty room.
3. **The odds are on the object** ("1/6.2Ud", "1/127.6DD") and the pool rotates (0:30:19) [ref:brainrot_sims.md §4].
4. **Clocks and a live creator**: potion timers 29:41 / 19:55, codes that grant "Super Luck Potion x10 - x3 Luck for 10
   minutes", a quest line "Use your Rare Roll Ticket" for the new player [yt:l3s841mcGMg f1,f2].
5. **Sol's RNG's own depth is what copies drop**: biome cycling, luck potions and crafting, gear, co-op raids; most
   RNG games "spike and fade within months" (tracker commentary, not data) [web:rowatcher-sols].

**Platform risk on top:** Epic forbids "playable gambling ... casino-style games, with or without currency" [ref:fortnite-fit.md §5; rule text itself not read] and any
purchase that touches a prize wheel (4.4.15) [ref:roblox-method.md §6]; an idle auto-roll that pays out runs into the
AFK rule ("no XP for time alone"; idle rewards break compliance) [ref:roblox-now.md §1.5], [ref:fortnite-fit.md §5].
A slot-machine look plus paid luck plus AFK rolling is the version most likely to be removed.

**Build this:** a collection sim whose source is a roll. **One-sentence shape** (gate 1): *"Roll for <own things>,
every one works for you - stack luck until the 1-in-a-million drops."* Use the pure aura roll only as an **event
mode** inside it (a 10-minute "rift" where a separate aura ladder is rollable, see §5 Weather). The PvP draw is a
different format: [[formats/pillars]]. Never port Sol's RNG, MONSTER COLLECTION or a Gacha PvP layout 1:1 (rule 1.6).

---

## 1. System map

```
      CLOCKS (weather / rift 10 min · pool rotation 30 min · potion timers · admin event · daily)
          v                    v                          v
 ROLL STATION ──roll (0.7-1.35 s)──> REVEAL (tier colour; rare = server callout) ──keep / auto-delete──> STORAGE (cap)
   ^   │  ^                                                                        │        │
   │   │  └── BONUS ROLL every 10th (x2) · PITY per tier · ROLL TICKETS (codes, quests)   │        └─3+ same─> FORGE
   │   v                                                                           v              (gear: luck,
   │ LUCK STACK = (1 + gear) x bonus + potions + weather  ──────────────> EQUIP (best N work: coins/s, luck)  speed)
   │                                                                               │
   └──── coins <── HOME DISPLAY (equipped results on pedestals earn $/s) <─────────┘     INDEX (1-in-N book)
                                  STAGES (buy the next room: better roll table)        REBIRTH (keep index)
```

| # | System | Player-facing job | Must exist at launch? |
|---|---|---|---|
| 1-2 | Profile, currency, income | as [[systems/collection-sim]] §1 rows 1-2 | yes |
| 3 | Roll station + roll table | the verb: press, see the 1-in-N result | yes (it is the toy) |
| 4 | Reveal + server callout | the decelerating tier-ladder climb ([[reveal-choreography]] §2.4: stand free at 0.68 / 1.09 / 1.35 s, 2.8 s for 1-in-10K+); rare rolls shown to everyone | yes |
| 5 | Result catalogue (1-in-N ladder) | what can be rolled, how rare, what it does | yes (12+ named steps from 1/2 to 1/100,000) |
| 6 | Equip + effects | the best N results work: $/s at home, luck, roll speed | yes (auto-equip best) |
| 7 | Storage + auto-delete | cap, lock, "delete below Rare" | yes (cap visible: "18/30") |
| 8 | Luck stack | one visible luck number and its parts | yes |
| 9 | Bonus roll + pity | every 10th roll x2; guaranteed tier after N | yes |
| 10 | Auto-roll | rolls continue while the player stands in the ring | after roll 100 (default), week 1 latest |
| 11 | Potions + roll tickets | timed luck / speed, one-shot rare rolls | yes (from codes, quests, daily) |
| 12 | Stages | buy the next room, better table | yes (stage 2 at 5-8 min) |
| 13 | Weather / rift events | server-wide luck window with event-only results | first one in week 1 |
| 14 | Forge (craft from rolls) | turn spare results into luck gear | week 1-2 |
| 15 | Index, rebirth, clocks, codes, daily, leaderboard, live show | as [[systems/collection-sim]] §1 | yes |
| 16 | Steal | not needed (MONSTER COLLECTION retains without it) | no |
| 17 | Monetization | passes and looks, never rolls or luck | after the gate |

---

## 2. Data model and save budget

Same rules as [[systems/collection-sim]] §2 (4 maps, 256 KB per player per map, ids not strings, write on change,
version + migration). Results are stacks as in [[systems/pet-egg-hatch]] §2. What is new: **counters that must never
reset silently, timed boosts stored as real end times, and the player's delete filter.**

```verse
# Structure sketch - verify syntax against the project's Verse digest before use.
timed_boost<public> := class<final><persistable>:
    # NOTE (skeptic): EndsUnix and SecondsLeft are redundant; keep one (store seconds left, as the default below says).
    Kind<public>:int = 0          # 0 luck, 1 roll speed, 2 coins
    Amount<public>:float = 0.0    # +1.0 = +100 %
    EndsUnix<public>:int = 0      # real time; decide once whether potions tick offline (default: no, store seconds left)
    SecondsLeft<public>:int = 0

rng_profile<public> := class<final><persistable>:      # map 1: progress
    Version<public>:int = 1
    Coins<public>:float = 0.0
    Stage<public>:int = 1
    Rebirths<public>:int = 0
    StorageCap<public>:int = 30
    Results<public>:[]result_stack = array{}   # as pet_stack: Id, Variant, Count, Locked
    Equipped<public>:[]int = array{}
    Boosts<public>:[]timed_boost = array{}
    Tickets<public>:[]int = array{}            # per ticket tier: count (MONSTER COLLECTION shows 3 dice counters)
    Gear<public>:[]int = array{}               # forged gear ids, equipped slots

rng_meta<public> := class<final><persistable>:         # map 2: counters and settings
    Version<public>:int = 1
    TotalRolls<public>:int = 0                 # unlocks auto-roll, quests; also drives the bonus roll
    PityCount<public>:[]int = array{}          # per guarded tier: rolls since last hit
    BestRollN<public>:float = 0.0              # rarest "1 in N" ever rolled - the status number
    DeleteBelowTier<public>:int = 0            # auto-delete filter, player-set
    AutoRollOn<public>:logic = false
    IndexBits<public>:[]logic = array{}
```

Budget: a few KB. At 1 roll / s a naive save writes 60 times a minute: keep rolls in memory, write on a Rare+ keep,
on storage changes and every 30 s (default).

---

## 3. Which device or module carries each system

Rows not listed (session, collect pad, clocks, codes, daily, leaderboard, purchases) as [[systems/collection-sim]] §3;
egg-stand, fuse and index rows as [[systems/pet-egg-hatch]] §3.

| System | Carried by | Verse needed for | Lesson / limit |
|---|---|---|---|
| Roll station | a ring on the floor in front of a big dice / altar prop: **Trigger** (or Mutator Zone) for "inside the ring", a **Button** with interact text "Roll"; the bar's Roll entry does the same | cooldown, roll, bonus counter | the hand: walk in, press interact - native [ref:fortnite-fit.md §6 C1 = 2]; no cursor click |
| Auto-roll | same ring; a toggle in the bar ("Roll OFF / ON") as MONSTER COLLECTION shows [yt:l3s841mcGMg f1] | per-player loop at the cooldown while inside the ring | stops on leaving the ring; grants **no Accolades XP** (AFK rule) [ref:fortnite-fit.md §5]; Fortnite's idle kick and its timing (verify) |
| Reveal | a reveal pedestal in front of the ring: parked result props swapped in, **VFX Spawner** + **Audio Player** per tier pre-placed; HUD Message one line "RARE - 1 in 150" | tier -> effect | class by 1 in N: < 100 = A (0.68 s), 100-999 = B (1.09 s), 1,000-9,999 = C (1.35 s), >= 10,000 = S (2.8 s) ([[reveal-choreography]] §0, §2.4); Sol's RNG lets players skip animations below a chosen rarity [web:ath-sols]: here repeat forms + skip of [[reveal-choreography]] §4 |
| Big-roll moment | the class-S timeline (2.8 s, ladder to the top segment, 300 ms silent hold, turn) - **no camera device**: withdrawn 2026-12-04, the owner rejects cutscenes ([[owner-preferences]] §8) | class S | the world pedestal is the stage |
| Server callout | HUD Message to all ("<name> rolled ECLIPSE - 1 in 250,000"); world board "BEST ROLLS TODAY" via Player Reference | tier threshold | status visible to strangers [ref:roblox-method.md P8]; names via Player Reference only |
| Equip / display | home pedestals show the equipped results as parked props; equipped boosts as floating clovers | effect sums | no per-tick followers ([[systems/pet-egg-hatch]] §3: BSE froze clients) |
| Aura on the body | **not** at launch: a VFX that follows a player (verify in digest) is the C4 risk; spike-test as in §8 step 6 | follow logic | if it fails, the aura lives on the pedestal and in the leaderboard column "Best 1/250K" |
| Storage / delete | a hotbar Backpack item opens a modal (cards, lock, "Delete all below Rare"); storage-full line names the fix | stacks, filter | Sol's: storage starts at 6, full storage interrupts rolling with a warning [web:ath-sols]; here 30 and never silent |
| Potions / tickets | consumables in the profile; used from the bar; timers BL | boost list, expiry | timers count real playing seconds (default) |
| Weather / rift | **Real Time Clock** + Timer for the schedule; sky change with a Day Sequence device (verify in digest); a portal prop + **Teleporter** to a rift room with its own roll ring | event table, server luck | one event at a time; countdown on a world board and the HUD timer |
| Forge | stall prop + Button; modal recipe list | recipe check, consume, grant gear | Sol's gear recipes eat rolled auras (e.g. one each of Common, Uncommon, Good, Rare) [web:ath-sols] |
| Stages | gate prop "Stage 2 / 600" + Conditional Button + Barrier until bought [yt:l3s841mcGMg f3] | stage, table per stage | each stage = a new roll room, not a new menu |
| PvP draw (other format) | **Item Granter** per slot with the pool + `GrantItemIndex` [ref:fortnite-fit.md §8.3]; Vending Machine as a visible gacha [yt:QL1j2KoDHbg f1] | pool weights | see [[formats/pillars]] |

---

## 4. Verse modules

Keep `sim_profile_store`, `sim_economy`, `sim_clock`, `sim_codes`, `sim_hud`, `sim_admin` from
[[systems/collection-sim]] §4 and `pet_index` from [[systems/pet-egg-hatch]] §4. Replace the source and base modules:

| Module | Owns | Listens to | Writes |
|---|---|---|---|
| `rng_catalogue` | result rows: id, name, 1-in-N, effect type + value, prop id, stage, event flag | - | - (content of each update) |
| `rng_luck` | the luck stack: gear, potions, weather, rebirth, bonus roll; one `GetLuck(Player)` | boost changes, clock | - (read by `rng_roll`, shown by `sim_hud`) |
| `rng_roll` | cooldown, the roll, bonus counter, pity, tickets | ring button, bar, `rng_auto` | Results, PityCount, TotalRolls, BestRollN |
| `rng_auto` | one loop per player in the ring; start / stop | ring enter / leave, toggle | AutoRollOn |
| `rng_reveal` | 1-in-N -> class, plays the ladder + pedestal timelines of [[reveal-choreography]] §2.4 (template §5), callout threshold, repeat / skip | `rng_roll` result | - |
| `rng_storage` | cap, lock, delete filter, storage-full stop | keep events, backpack modal | Results, DeleteBelowTier |
| `rng_forge` | recipes, consume, gear grant | forge stall | Results, Gear |
| `rng_weather` | event schedule, sky, server luck, event-only rows | Real Time Clock, Timers | server flags |

**The roll (one rule, server-side, cheap):** draw `U` in [0, 1) once (`GetRandomFloat`, verify in digest), divide by
luck, then walk the table from the rarest row down: the first row whose cumulative chance (rarest first) is above
`U / Luck` wins. Effect: every row rarer than the "Common" floor gets `chance x Luck`, Common shrinks, odds still sum to
100 %; when luck is very high the lowest rows drop out. This is the "divide the roll by luck" method from the DevForum
threads [web:devforum-3126566], [web:devforum-2067038]; the exponent method (`N^(1/Luck)`) bends the rare end harder and
is the alternative. **Shown odds are generated by the same function at the player's current luck** ("1 in 64 -> 1 in
21 with your luck"). The effect plays after the result is fixed [web:devforum-873006].

**Luck stack** (Sol's RNG's published form: Final = ((1 + gear) x bonus-roll multiplier + potions and weather) x VIP)
[web:sols-luck]. Here the same shape without the paid factor: `Luck = ((1 + Gear) x Bonus + Potions + Weather) x
(1 + 0.1 x Rebirths)` (default). Show the parts on one tooltip: "Luck x4.2 = gear 1.5 x bonus 2 + potion 1.0 + rift 0.2".

Performance: one cooldown loop per rolling player (<= 8 per server), parked and re-skinned reveal props, no
per-result tick.

---

## 5. Numbers and curves (start values to tune)

**The 1-in-N ladder** (launch: 14 steps; names and looks are yours). Sol's RNG for scale: Common 1/2, Uncommon 1/4,
Good 1/5, Rare 1/16 [web:ath-sols checked]; the steps 1/64 ... 1/16,384, 1/350,000 and "400+ auras" were not found in the pages (verify); the rarest, Monarch, is 1 in 3 billion [web:sols-luck checked]. MONSTER COLLECTION labels reach "1/127.6DD" (10^39 range) [ref:brainrot_sims.md §7].

| Step | 1 in N (default) | Effect when equipped (default) | Expected wait at 1 roll / s, luck 1 |
|---|---:|---|---|
| 1-3 | 2 / 4 / 8 | $1 / 2 / 4 per s | seconds |
| 4-5 | 16 / 50 | $10 / 30 per s, +2 % luck | < 1 min |
| 6-7 | 150 / 500 | $100 / 400 per s, +5 % luck | 2.5 / 8 min |
| 8-9 | 2,000 / 8,000 | $2K / 9K per s, +10 % luck, -5 % cooldown | 33 min / 2.2 h |
| 10-11 | 30,000 / 100,000 | $40K / 150K per s, +25 % luck | 8 h / 28 h at luck 1 -> reachable only with stacked luck |
| 12-14 | 250K / 1M / 5M | +50-100 % luck, title on the board | the long goal; event and weekly-show targets |
| event | 1/1,000-1/50,000 inside the rift | rift-only looks | 10-minute window |

Rule: income per step grows ~2-4x while rarity grows ~3-4x, so a new personal best always pays; the rarest launch
steps are about luck and status, not income.

**Cooldown:** 1.0 s base (default; Sol's base value was not found), roll-speed gear and potions down to 0.4 s. The
effective cycle is never shorter than the reveal: max(cooldown, `T_free` + 220 ms) - with the repeat forms 0.44 s (A)
/ 0.68 s (B) ([[reveal-choreography]] §4).
Sol's speed potion -25 % for 30 s [web:gamezebo-potions checked], Eclipse device +50 % luck and -25 % cooldown [web:ath-sols checked].

**Bonus roll:** every 10th roll x2 luck, counter under the Roll button ("x2 Luck Ready") [web:rblxguide-sols]; gear can
move it (Sol's: the Gravitational device/gauntlet makes the bonus roll x6 [web:rblxguide-sols], [web:sols-luck]; "10 -> 6 rolls" and "x3" were not found: cut).

**Luck sources** (default; Sol's for scale: Lucky Potion +100 % for 60 s, Fortune +150-250 % for 5-10 min, gear +25 %
to +100 % (higher tiers up to +1,200 % not found: verify) [web:gamezebo-potions checked], [web:ath-sols checked]):

| Source | Default | Where from |
|---|---|---|
| luck potion | +100 % for 5 min | daily gift, quests, codes |
| super luck potion | x3 for 10 min | codes (MONSTER COLLECTION's exact wording [yt:l3s841mcGMg f1]) |
| gear (forge) | +10 % -> +25 % -> +60 % -> +150 % | 4 tiers over the first week |
| equipped results | +2 % to +100 % each | §5 ladder |
| rift / weather | +50 % server-wide for 10 min, plus event rows | every 45-60 min |
| weekly show | x10 server-wide for 30 min | admin |
| rebirth | +10 % per rebirth | permanent |

Cap visible luck at x50 at launch (default) so the 1/1M step cannot be farmed in a week.

**Pity:** guaranteed step 6 (1/150) after 300 rolls without one; step 8 (1/2,000) after 4,000 (default); counters
shown at the station ("Pity 212/300") [ref:simulator-design.md §4].

**Auto-roll:** unlocked at 100 total rolls (default; Sol's unlock claims - after 5,000
rolls, or by joining the group - come from [web:sk-sols], which returned 403: verify). Runs only inside the ring, stops on storage full, never pays XP.

**Storage:** 30 -> 150 (+15 per upgrade, price x2); auto-delete filter defaults to "below step 4" after the first full
storage (Sol's starts at 6 slots, first expansion 400 coins [web:ath-sols]).

**Weather / rift** (Sol's for scale: Windy 1/500 per second, 2 min; Glitched 1/30,000 per second, 2 min on bloxodes (164 s from pgg: not re-checked, verify), its own
auras [web:bloxodes-biomes checked], [web:pgg-biomes]): one scheduled rift every 45-60 min, 10 min long, plus a rare random
"storm" (1-2 a day per server, 3 min) with its own 3 rows. Scheduled first, random second: the clock must be readable.

**Stages:** stage 2 at 600 coins (MONSTER COLLECTION's reading [yt:l3s841mcGMg f3]) ~5-8 min in; each stage shifts the
table one step up (a stage-3 roll cannot land below step 3).

---

## 6. First 60 s and first 10 minutes (target)

| Time | Beat | System |
|---|---|---|
| 0-5 s | spawn in the hub facing the big dice; floor ring "ROLL" 5 m away; board "RIFT in 12:30" | station, clock |
| 5-15 s | first roll; 0.68 s class-A reveal on the pedestal (ladder locks on green): "UNCOMMON - 1 in 4", auto-equipped, "+$2/s" floats | roll, equip |
| 15-60 s | 20 more rolls; the 10th shows "x2 Luck Ready" and lands a Rare (first roll ticket guarantees it, default) | bonus, ticket |
| 1-3 min | first collect at home; storage 12/30; a stranger's "1 in 8,000" callout on screen | economy, callout |
| 3-5 min | quest line "Use your Rare Roll Ticket" [yt:l3s841mcGMg f1]; first 1/150; luck shows x1.3 | ticket, luck |
| 5-8 min | Stage 2 gate (600) affordable; new room, better table; daily luck potion (+100 %, 5 min) | stage, potion |
| 8-10 min | 100 rolls reached: Auto-roll unlocked; first storage-full message names the fix (filter / upgrade) | auto, storage |
| leaving | visible: rift in 14 min, pity 212/300, potion 3:10 left, best roll "1 in 500", weekly show board | come-back |

No tutorial panel; one quest line at most.

---

## 7. Screen and world

HUD budget as [[systems/collection-sim]] §7 (<= 8 groups, centre free). Changes:
- **bottom-centre bar** (bumper-navigated, glyphs drawn): Index, Backpack, Roll with ON/OFF; ticket counters above it -
  exactly the MONSTER COLLECTION layout for a new player (3 entries, "Roll OFF", counters 5 / 305 / 4805)
  [yt:l3s841mcGMg f1]. It grows with progress (Forge, Stage, Rebirth).
- **bottom-left:** coins (hero), luck ("x4.2" with clover - MONSTER COLLECTION shows clover 10), potion timers
  (29:41 / 19:55 style) [yt:l3s841mcGMg f2]. Keep to 3 rows plus timers. (Skeptic: [[systems/collection-sim]] §7 puts boosts with timers bottom-right and the hotbar bottom-centre; here the bar replaces the hotbar and timers sit bottom-left - decide one layout at gate 4. Group count: bar+counters, bottom-left, top-right, top-left, top-centre line = 5 <= 8, centre free: ok.)
- **top-right:** leaderboard Player / Rebirth / Coins / **Best roll** (the status column of this genre).
- **top-left:** rift / event timer; quest line only for new players.
- **centre:** free. The reveal happens on the world pedestal in front of the player, not as a centre card; one
  transient line top-centre for the tier name (same slot MONSTER COLLECTION uses for "CODE REDEEMED!").
- **World:** 1-in-N on every pedestal and in the odds board over each station (generated, at the viewer's luck);
  "BEST ROLLS TODAY" board in the hub; stage gates with price; rift portal with countdown.
- **No casino look:** no slot reels, lever, coin shower or "JACKPOT" word; a dice, an altar or a star map
  ([ref:fortnite-fit.md §5] "casino-style games"). The honest stand-in for a reel's deceleration is the tier ladder
  of [[reveal-choreography]] §2.4: it only ever lights tiers at or below the result.

---

## 8. Build order and tests

1. **Toy on a private code:** ring, Roll button, 14-step table, reveal pedestal, auto-equip, save / load.
   Test: first roll <= 10 s after spawn; first Rare inside 60 s for 10 of 10 testers.
2. **Odds audit:** a debug button rolls 1,000,000 times at luck 1, 3 and 50; observed rates within +-5 % (relative)
   of the shown odds for steps 1-8; shown odds sum to 100 %; pity fires at the stated count; bonus roll every 10th.
3. **Luck stack + potions + tickets + codes.** Test: the tooltip parts multiply to the shown luck; potions survive a
   rejoin with their seconds left.
4. **Storage, filter, auto-roll.** Test: 30 min of auto-roll never writes the profile more than ~70 times; leaving the
   ring stops it; no Accolades fire from auto-rolls.
5. **Stages, forge, rift, weekly-show board.** Test: at minute 20 two clocks visible, one under 15 min.
6. **Aura-on-body spike (optional):** one following VFX per player, 8 players, Low settings, 15 min. Pass = no freeze,
   frame drop <= 10 %; otherwise pedestals only.
7. **Look slice, HUD pass, screenshot review** (gates 8, 4, 9). Check the casino-look list in §7.
8. **Launch** with 14 steps x 2 stages + one rift table and the first weekly show scheduled. **Gate after launch
   (days 1-3):** D1 >= 40 % and >= 2.0 sessions per player per day (MONSTER COLLECTION 63 / 2.80 [api]). Sessions low
   but D1 fine = the clocks are weak (rift cadence, potion timers, pity visibility); D1 low = the result does not work
   for the player (income per step, home display). Then content as data rows: a new stage or 6-10 results every few
   days, a new rift table weekly.

---

## 9. Money within Epic's rules

As [[systems/collection-sim]] §9, and stricter, because the whole game is a draw:
- **never sell rolls, roll tickets, luck, luck potions, roll speed or rift access.** Each of these is a purchase that
  touches the draw (4.4.15 prize-wheel rule, from 2026-01-20) or a paid random item (`PaidRandomItem`, odds list,
  blocked for restricted players) [ref:roblox-method.md §6], [ref:fortnite-fit.md §5]. Sol's "Quick roll" gamepass
  (100 Robux) and VIP luck factor [web:ath-sols], [web:sols-luck] do not transfer.
- fine: storage slots, an extra equip slot, home pedestal and reveal skins (own looks, not Item Shop look-alikes), a
  VIP tag, x2 coins for 30 min (duration stated), auto-collect - none of them changes an odd.
- never: a paid "reroll", a paid pity skip, a timer that pushes a purchase near the station.
Monetize after the gate passes.

---

## 10. Where the one new word goes

Keep the skeleton (roll -> result works -> luck stack -> stages -> rift clock -> weekly show -> content rows). Own:
- **the thing that is rolled** and what it does (own creatures, own aura names and looks; never Sol's aura names or
  MONSTER COLLECTION monsters);
- **the roll object** - a dice, a wish star, a cast of the fishing rod, a meteor you crack with the pickaxe: the verb at
  the station may be a native one (pickaxe hit = roll) as long as one press = one result;
- **the rift identity** (what the 10-minute weather looks like and which rows it adds).
Title shape: `ROLL FOR <OWN NOUN>`, `<OWN NOUN> COLLECTION 🎲` or `<OWN NOUN> LUCK`, 2-4 words. Avoid "RNG" in the title
(102 titles, 1 above 100 players a day [api]); MONSTER COLLECTION carries only the 🎲.

---

## 11. Open points

- Whether a free roll station with a dice look counts as "casino-style" under Epic's rule text was not read (the rule
  page is behind a login [ref:fortnite-fit.md §5]); check before publishing and keep §7's no-casino list.
- Fortnite's idle kick timing and whether auto-roll inside a ring is treated as AFK farming: not verified.
- A VFX that follows a player (aura on the body): device / API not seen in the references (verify in digest; §8 step 6).
- MONSTER COLLECTION's roll cooldown, what its three dice counters mean (assumed: ticket tiers) and its auto-roll
  unlock were not stopwatched; Lucky Block Bedwars and Kick a Lucky Rot were not watched.
- Sol's RNG base cooldown and current potion values: guides disagree between game eras; numbers above are scale, not
  targets.

**Web sources:** [web:rowatcher-sols] rowatcher.com/news/sol-s-rng-and-the-luck-based-game-craze-why-players-keep-rolling
and rowatcher.com/games/5361032378 (peak 156K, third-party tracker) · [web:ath-sols]
allthings.how/sol-s-rng-on-roblox-how-to-play-full-guide (odds ladder, storage 6 / 400 coins, gear, quick roll 100
Robux, cutscene skip) · [web:sols-luck] sol-s-rng.pages.dev/guides/luck-formula (luck formula, every 10th roll x2,
Monarch 1 in 3B) · [web:rblxguide-sols] rblxguide.com/games/sols-rng/updates/beginners-guide (x2 Luck Ready, gear changes
to the bonus roll) · [web:gamezebo-potions] gamezebo.com/walkthroughs/sols-rng-potions · [web:sk-sols]
sportskeeda.com/roblox-news/sol-s-rng-guide-features-faqs (auto-roll unlock claims) · [web:pgg-biomes]
progameguides.com/roblox/all-biomes-and-weathers-in-sols-rng-and-what-they-offer-roblox · [web:bloxodes-biomes]
bloxodes.com/wiki/sols-rng/biomes · [web:devforum-3126566] devforum.roblox.com/t/help-with-factoring-in-luck-in-rng-systems/3126566
· [web:devforum-2067038] devforum.roblox.com/t/what-is-the-logic-behind-a-luck-system/2067038 · [web:devforum-873006]
devforum.roblox.com/t/help-on-a-random-chance-feature-egg-hatching-system/873006.
Frames: `v3/frames/sys_rng-roll/` (l3s841mcGMg = MONSTER COLLECTION new-player codes video, QL1j2KoDHbg = Gacha PvP
Battle).


## Verification (skeptic, 2026-12-03)

- **checked:** 28 items. Island rows re-run with `fn_platform.py island` (6 codes: MONSTER COLLECTION, Lucky Block Bedwars, Kick a Lucky Rot, PILLARS, Gacha PvP Battle, Aura For Brainrots) and `words` / `find` for the unlisted islands (AURA PILLARS, Pillars RNG, BRAINROT RNG, Anime Dice RNG, SOLS RNG, ROLL A BRAINROT, +1 Luck to Roll) and the title-word counts (rng 102/1, dice 41/0, gacha 62/2, aura 367/5, lucky 538/12, median D1 22 and 21): all matched. Claims checked against pages or references: 4 maps x 256 KB, Epic casino / prize-wheel / AFK-XP rules, PaidRandomItem, GrantItemIndex, Real Time Clock, Day Sequence, Sol's launch and ~40K, luck formula, every-10th-roll x2, Monarch 1 in 3B, storage 6 / 400 coins, quick roll 100 Robux, speed potion, Eclipse, Windy / Glitched, collection-sim HUD and money gates.
- **corrected:** Sol's all-time peak 156K (tracker page says 193K, inconsistent: now unverified); bonus-roll gear claim ("10 -> 6 rolls, x3") cut to the checked x6; Fortune potion range +50-250 % -> +150-250 %; Glitched duration 164 s vs 2 min (both shown); 4.4.15 citation moved from fortnite-fit §5 (does not contain it) to roblox-method §6; redundant `SecondsLeft` / `EndsUnix` fields flagged; HUD timer slot conflict with collection-sim §7 noted.
- **marked (verify):** Sol's ladder steps above 1/16 and "400+ auras", gear up to +1,200 %, auto-roll unlock claims (page 403), why MONSTER COLLECTION's peak exceeds its daily players, composition of the 5 "aura" titles >= 1,000, camera-device options, Epic's rule text (never read), idle-kick timing. No conflict with the gates: no steal, no paid luck or rolls, no pressure timers, centre free, no extras added.
- **trust:** medium-high. All island numbers verified; platform-rule and Roblox-number claims verified or marked; Verse is structure only.
