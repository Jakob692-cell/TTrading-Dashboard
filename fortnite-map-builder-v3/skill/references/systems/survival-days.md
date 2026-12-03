# System blueprint: the survival-days simulator ("survive N nights") in Fortnite

> **Read when:** a "survive 99 nights / 100 days", zombie-wave, base-and-campfire or co-op night-survival map is
> pitched (99 Nights in the Forest style), or a sim wants a night / wave clock - after gates 1-3 (`SKILL.md`), together
> with gate 7 ([[roblox-method]]). This file is the **build architecture** for the part that differs from the
> collection sim: the day / night cycle, the gather -> fuel -> camp ladder, the night threat, the saved day count and
> the rescued survivors. Everything that is the same (save rules, clocks, codes, live show, money, HUD rules) stays in
> [[systems/collection-sim]] and is linked by section. The **why** for hazard-clock sims is in
> [[formats/brainrot_sims]] §11; device facts in [[fortnite-fit]]; the Roblox wave in [[roblox-now]].
>
> Status: written 2026-12-03 from the Epic API snapshot of 23-29 Nov 2026 [api], the v3 references and fresh web
> guides of the Roblox original. Numbers tagged **(default)** are design starting values to tune on a private code;
> **(guess)** is inference. Verse here is structure, not compiled code; names marked (verify in digest) were not seen
> in the references.

---

## 0. The one thing to understand first

**As a run ("survive 99 nights, then it is over"), this sim type does not retain on Fortnite.** Bar used here:
D1 >= 30 and >= 1.8 sessions per player per day [api, 23-29 Nov 2026]. Not one "nights / days / zombie survive"
island clears it. What clears it is a **persistent base sim with a hazard clock** - the night or the wave is the
pressure, the base is the product.

| Group | Islands (players/day · D1 / D7 · sessions/day · min/player/day) | What exists |
|---|---|---|
| **Retains** (hazard clock on a saved base) | ESCAPE TSUNAMI FOR THE BRAINROTS 2,539 · **44 / 33 · 2.87** · 69.1; BRAINROT TOWER DEFENSE 2,160 · **47 / 33 · 2.03** · 68.0; Bed Wars 132,866 · 33 / 16 · **2.01** · 44.1 | a base that keeps what you brought home; the hazard every 30-45 s or per round; rebirth ("speed reset to 0, money multiplier +0.5"), carry-upgrade stall, index book, cash x7.0 [yt:y_kZ3Gh7W5Y f2, f3] |
| Near (one half missing) | Survive LAVA for Brainrots! 1,585 · 25 / 10 · 1.97; BUILD TO DEFEND EGGS 738 · 26 / 6 · 2.11; ESCAPE ZOMBIE APOCALYPSE [ROGUELIKE] 1,583 · 34 / 20 · 1.47 · 68.0; ZOMBIEDRIVE 1,152 · 33 / 17 · 1.45 | the frequency without the depth, or a deep run without a reason to come back today |
| **Does not retain** (the run) | 99 NIGHTS WITH VERITY 12,687 · 11 / 3 · 1.29; 99 Nights Into the Wood [SURVIVAL] 4,502 · 12 / 2 · 1.31; 99 Nights in the Forest [ZOMBIE] 2,711 · 3 / 0 · 1.10; 99 Nights in the Arctic 639 · 7 / 0 · 1.19; 100 Days In A Grocery Store 766 · 8 / 1 · 1.23; Zombie Raiders: Loot & Survive 29,610 · 6 / 2 · 1.14 (trend 0.20) | a night counter ("Day 1 \| Multi x1"), health + hunger bars, a deer-like chaser, axe on the hotbar [yt:nONzx7K0iqI f2, f3]; progress ends with the session |
| Co-op waves (fun, no come-back) | ZOMBIES DESERT (CO-OP) 7,291 · 20 / 7 · 1.31; Lighthouse Zombies 5,725 · 21 / 8 · 1.45 · 56.2; Defend the Beach [TOWER DEFENSE] 2,978 · 14 / 3 · 1.20; LUCKY BLOCK SKYBLOCK [SURVIVAL] 16,389 · 11 / 1 · 1.21 | waves in rounds, no saved camp |

All [api]; Bed Wars from [ref:fortnite-fit.md §7.2] and the same snapshot. Title words: "nights" median D1 **8**
(4 islands >= 1,000/day), "survive" 15, "zombie" 14, "defense" 14, "tsunami" 44 (one island) [api words].

What differs between the top row and the rest:
1. **What you bring home stays.** Tsunami: brainrots carried when the wave hits are lost, placed ones are safe
   [web:beebom-ets]. The 99-night ports keep nothing after the run (guess from the frames: no base value, no
   saved count on screen).
2. **The hazard is short and frequent**, not a 7-hour campaign. Tsunami waves every 30-45 s [web:techwiser-ets];
   the Roblox original's cycle is 4.5 min (3 day + 1.5 night), so 99 nights without multipliers is ~7 h 25 min
   [web:99n-daylength] - longer than any Fortnite session (sims 19-55 min [ref:roblox-method.md §4]).
3. **A number rises between hazards** (cash/s, multiplier, rebirths). The run islands show only "Day n".
4. The Roblox original has a lobby meta the ports skipped: diamonds -> classes in a daily-rotating shop, diamonds
   from chests, badges, surviving 50 / 99 nights and a repeatable stronghold [web:gamesradar-99n-classes]
   [web:99N-devforum] **(verify: the GamesRadar page could not be read in the skeptic pass; daily rotation and
   diamond prices unconfirmed)**. On Roblox that meta, not the run, is the come-back (guess).

**So build one of two forms, never the bare run:**
- **(A) Lasting map = a camp sim where nights are the clock.** Your camp (fire tier, structures, rescued survivors) is
  saved; the **day count is saved and continues on rejoin**; each night survived adds days x multiplier. The night is
  the hazard of the tsunami sims: you lose what you carry, never the camp. Target at day 3-7: D1 >= 30, sessions >= 1.8.
- **(B) Event mode** in another sim: "NIGHT FALLS" for 90 s every few minutes (Steal An Egg runs a night every few
  minutes [ref:formats/brainrot_sims.md §7]) or a 10-minute "Blood Night" on the weekly show. Cheap, reuses the base.

**One-sentence shape** (gate 1): *"Chop by day, feed your fire, hold the night - your camp grows while you are away."*
Own place, own threat, own survivors; never the forest-and-deer cast, the cultists or the four named kids.

---

## 1. System map

```
           ┌──── CLOCKS (night every 4.5 min · Blood Night every 5th · eclipse hourly · daily · weekly show) ────┐
           v                                                                                                  v
 GATHER (day) ──chop / mine──> CARRY (bag) ──deposit──> CAMP: FIRE TIER ──light ring──> MAP OPENS (fog walls drop)
  trees, rocks, crates          │   ^ lost on death       │  structures (walls, turrets, beds)          │
                                v   │                     v                                             v
                          NIGHT THREAT (waves <= 30 alive, chaser, Blood Night boss)          SURVIVORS (rescue, carry home)
                                │ survive                 │ produce while away                       │ catalogue + perks
                                v                         v                                             v
                    DAYS SURVIVED (saved) x MULTIPLIER ──> REACH 99 = REBIRTH (new biome, gems, keep survivors)
                    LEADERBOARD (days · best night · rescues) <── PROFILE ──> OFFLINE CAMP OUTPUT on join
```

| # | System | Player-facing job | Must exist at launch? |
|---|---|---|---|
| 1 | Profile + save | camp, days and survivors survive leaving | yes ([[systems/collection-sim]] §2 rules) |
| 2 | Day / night cycle | the clock with consequences; one capital word per phase (DAY / NIGHT / BLOOD NIGHT) | yes |
| 3 | Gather | chop / mine with the pickaxe, open crates | yes (wood + one second resource) |
| 4 | Carry + deposit | bag of resources, dropped on death, deposited at the fire | yes |
| 5 | Camp: fire tier | the hero ladder; each tier opens the map and unlocks the next bench row | yes (6 tiers) |
| 6 | Structures | walls, turrets, traps, beds bought at the bench and placed on fixed sockets | yes (3 rows) |
| 7 | Night threat | waves and one chaser; Blood Night boss | yes |
| 8 | Days + multiplier | saved count; rescued survivors raise the multiplier | yes |
| 9 | Survivors (the collection) | found beyond the fog, carried home, live at camp, give a perk and output | yes (8+ in rarity tiers) |
| 10 | Co-op | neighbours' camps in view, revive (DBNO), the boss scales with players | yes |
| 11 | Rebirth at 99 | reset fire tier, keep survivors, new biome skin, gems | shown from minute one; reachable in week 1 |
| 12 | Gems + classes | earned meta currency; classes as perks | week 1-2 |
| 13 | Offline camp output | "Your camp gathered 1,240 wood while you were away" | yes |
| 14 | Clocks, codes, daily, leaderboard, live show | as the collection sim | yes ([[systems/collection-sim]] §1 rows 13-17) |
| 15 | Live ops | new biome, threat, survivor rows | from day 1 ([[systems/sim-live-ops]]) |
| 16 | Hunger / thirst | - | **no** (an extra the leaders do not need; add only if the owner asks) |
| 17 | Steal | - | **no** (co-op type; the night is the friction) |

---

## 2. Data model and save budget

Same budget and rules as [[systems/collection-sim]] §2 (4 maps x 256 KB, ids and counts, write on change, version
field, whole-object writes, Unix time for offline output). What differs is the record:

```verse
# Structure sketch - verify syntax against the project's Verse digest before use.
camp_socket<public> := class<final><persistable>:
    Kind<public>:int = 0           # 0 = empty, 1 = wall, 2 = turret, 3 = trap, 4 = bed ... (catalogue row)
    Level<public>:int = 1

survival_profile<public> := class<final><persistable>:   # map 1: progress
    Version<public>:int = 1
    DaysSurvived<public>:int = 0   # the hero number; never reset by death
    BestNight<public>:int = 0      # longest unbroken night streak in one session (status)
    Rebirths<public>:int = 0       # times 99 was reached
    FireTier<public>:int = 1       # 1..6
    FuelInFire<public>:int = 0     # progress inside the tier
    Wood<public>:int = 0
    Stone<public>:int = 0
    Scrap<public>:int = 0
    Sockets<public>:[]camp_socket = array{}
    Survivors<public>:[]int = array{}  # survivor catalogue ids at camp
    Gems<public>:int = 0
    LastSeenUnix<public>:int = 0

survival_meta<public> := class<final><persistable>:      # map 2: meta and stats
    Version<public>:int = 1
    ClassBits<public>:[]logic = array{}
    ActiveClass<public>:int = 0
    Rescues<public>:int = 0
    BossKills<public>:int = 0
    LoginDay<public>:int = 0
    LoginStreak<public>:int = 0
    RedeemedCodes<public>:[]int = array{}
```

Rules that differ:
- **Carried resources are session data, not saved**: the bag drops on death and on leave (the tsunami rule). Only
  deposited resources are written.
- **Days are written at dawn**, once per night, for every player present and alive at dawn (or revived before it).
- Resources as `int` (no 10^30 economy here; a survival camp reads better in plain counts).

---

## 3. Which device or module carries each system

Device ladder and session settings as [[systems/collection-sim]] §3 (one endless session, no `EndRound`, join in
progress = spawn immediately). Rows that differ or are new:

| System | Carried by | Verse needed for | Lesson / limit |
|---|---|---|---|
| Session | Island Settings: max players **5** (default; guides refer to a 5-player 99N lobby, difficulty scaling with team size [web:99n-lobby] **(verify: page not pinned)**), Cooperative team, respawn 5 s, DBNO on | - | one team; a second team concept in Verse fights the engine [ref:fortnite-fit.md §2] |
| World | ring of 5 camp plots at the edge of a clearing; forest outward in 6 rings; each ring closed by a fog wall | which rings are open per player | no instancing: the rings open per server on the highest present tier (guess: simplest fair rule) |
| Day / night | **Day Sequence device** (sky and light, works per player) [ref:fortnite-fit.md §3 #35] + **Timer device** as the phase clock [§3 #36] | phase loop, night number, Blood Night every 5th | one Verse loop for the whole cycle; no per-tick light changes |
| Gather | pickaxe on **Prop Manipulator** trees / rocks (damage event per hit, verify in digest); crates as Button + Item Spawner | ledger: +n per hit into the bag | do not depend on Fortnite's native wood counter: it is not saved and empties on death |
| Carry + deposit | bag = Verse number shown on HUD; deposit = Trigger on the fire ring (walk-over) | bag -> camp transfer | walk-over, never a prompt ([[simulator-design]] §3) |
| Fire tier | **Campfire device** (native heal (verify: listed in fortnite-fit §2 only as a hang-out device)) as the visual core + pre-placed VFX Spawner per tier; Barrier devices as the fog walls, disabled per tier | tier cost, ring opening | park all tier VFX, enable / disable; never spawn ([[systems/collection-sim]] §3 Feedback) |
| Structures | fixed sockets on the plot; each socket a Conditional Button + pre-placed prop / **Sentry** / **Automated Turret** / trap enabled on buy | socket array, price check | fixed sockets beat free placement (no grid code, no clipping) (guess); Fortnite building may stay ON inside the plot only (Mutator Zone outside) |
| Night threat | **Creature Spawner + Creature Manager** for waves; **Guard Spawner** for the chaser (verify options) | wave budget per night, alive cap | **<= 30 alive** on the island [ref:fortnite-fit.md §4 AI crowds]; turrets and traps do most of the killing |
| Blood Night boss | one Guard / Creature with a health multiplier; HUD Message "BLOOD NIGHT" | health x players present, rescale on join / leave | boss ~1 min solo with the best tool, party target scales ([[simulator-design]] §1) |
| Survivors | **Capture Item Spawner** in the outer rings = native carry, drops on death, returns [ref:fortnite-fit.md §3 #20]; at camp a parked prop per socket | catalogue roll, perk, output | the carry state drops the HUD to <= 4 groups (Steal An Egg rule) |
| Revive | DBNO setting / Reboot Van device | - | DBNO not available with General Physics; do not enable physics |
| Classes | Class Designer + Class Selector pad in a lobby corner | which classes are unlocked | class number is the key for perks [ref:fortnite-fit.md §3 #27] |
| Weapons / tools | Item Granter per bench row, Vending Machine V2 for cheap ones | unlock check | 5-slot hotbar: pickaxe, weapon, torch / heal, index, one free |
| Leaderboard | Player Reference board "MOST DAYS"; Stat Creator column | stat sync at dawn | names only through Player Reference or UI |
| Status over head | **Player Marker** with the day tier ("DAY 40+"), Marker Text fixed per device (the <= 24 character limit is **(verify)**, not in the references) [ref:roblox-method.md P8] | tier change | 99N floats each player's day count over the head [ref:roblox-method.md P8] |

---

## 4. Verse modules

Small, event-driven, one slow loop ([[systems/collection-sim]] §4). Shared modules reused as they are:
`profile_store`, `clock`, `codes`, `hud`, `admin`. New or changed:

| Module | Owns | Listens to | Writes |
|---|---|---|---|
| `sv_catalogue` | rows: survivors (id, rarity, perk, output/min), structures (kind, price, level curve), threats (wave tables per night band), biomes | - | - (data; the content of each update) |
| `sv_cycle` | phase (DAY / DUSK / NIGHT / DAWN), night number of this server, Blood Night flag, Timer and Day Sequence calls | one 1 s loop | phase events to all modules |
| `sv_waves` | spawn budget per night, alive count, boss scaling | phase events, creature eliminated (verify event name in digest) | spawner enable / disable |
| `sv_gather` | bag per player (session), hit yields, crate rolls | prop damage events (verify in digest), crate buttons | bag |
| `sv_camp` | fire tier and fuel, fog walls, sockets, structure buys | deposit trigger, socket buttons | FireTier, FuelInFire, Sockets |
| `sv_days` | days x multiplier at dawn, best streak, rebirth at 99 | DAWN event, player eliminated / revived | DaysSurvived, BestNight, Rebirths |
| `sv_survivors` | rescue rolls, perks, offline output (cap 8 h), multiplier from survivors | capture events, join | Survivors, Rescues |
| `sv_meta` | gems, class unlocks, daily class shop rotation (from the date) | gem events, class pad | Gems, ClassBits |

Performance: creature count is the budget, not Verse. Keep wave spawns staggered (default: groups of 3-5 every
4-6 s) so the server does not take 30 spawns in one frame (guess; spawn cost not measured).

---

## 5. Numbers and curves (start values to tune)

**Cycle** (default; Roblox original 3:00 day + 1:30 night [web:99n-daylength] (verify: from search summaries, one guide says ~10 min)):

| Phase | Length (default) | Threat |
|---|---|---|
| DAY | 3:00 | none in the clearing; wildlife in rings 3+ |
| DUSK | 0:15 warning, sky turns, "NIGHT IN 0:15" | - |
| NIGHT | 1:30 | waves, chaser; fire ring safe from the chaser only (guess: a safe spot keeps the young players) |
| DAWN | 0:05 banner "+3 DAYS" | days written |
| Blood Night | every 5th night (~22 min) | boss + double drops |

**Days and multiplier:** days per night survived = 1 + survivors' multiplier bonus (default +1 per Rare-or-better
survivor, cap x6). 99N uses the same idea: rescuing kids raises the day multiplier [web:99n-daylength]. Target
(default): Day 99 in **~3-4 h of play** for a player who rescues, spread over 3-6 sessions - never in one sitting.
Death during a night: that night gives 0 days to you, the bag drops; days already saved are never lost.

**Fire tiers** (6 tiers like the original [web:rblxguide-campfire]; costs in wood-equivalents, default):

| Tier | Cost to reach | Opens | Bench row |
|---|---|---|---|
| 1 | start | clearing + ring 1 | axe upgrade, wall |
| 2 | 20 | ring 2 | first turret, bed |
| 3 | 70 | ring 3 (first survivor) | trap, torch |
| 4 | 220 | ring 4 | turret 2, gun |
| 5 | 650 | ring 5 | turret 3, Blood Night gear |
| 6 | 1,800 | ring 6 (boss lair) | top tier, eternal flame look |

The original ramps 6 logs -> 11 -> 50-75 -> 70-120 -> 275-350 logs, plus coal from the first upgrade, fuel canisters
from 2 -> 3, biofuel from 3 -> 4 and oil barrels from 4 -> 5 [web:rblxguide-campfire; page says figures are wiki,
unverified]. The ratio is uneven (1.8x, 4-7x, ~1.5x, ~3-4x), not a steady 2.5-3.5x; the curve above (3.5x, 3.1x, 3.0x,
2.8x) is a smoothed own design (default), not a copy.

**Gather yields** (default): tree 3 wood per hit, 5 hits; rock 2 stone per hit; crate 5-20 scrap. First fire tier
inside **60 s** of play.

**Threat per night n** (default): alive cap = min(4 + 2 x players + n_band, 30); band rises every 5 nights of the
server's session, so a fresh server starts gentle even for a day-80 player (the server night, not the saved days,
sets difficulty).

**Survivors** (rarity ladder as [[systems/collection-sim]] §5): Common 60 % ... Mythic 0.1 %; pity: guaranteed Rare
by the 5th rescue (default). One guaranteed Rare survivor in ring 3 on the first visit (early rare, [[simulator-design]] §2).

**Offline camp output:** survivors at camp gather wood / stone per minute (default 2/min per Common, x3 per tier),
cap 8 h; shown on join.

**Rebirth at 99:** reset FireTier and Sockets, keep Survivors and Gems, +50 gems, biome skin changes, days restart at 0
with a permanent +1 multiplier (default).

**Clocks:** night every 4.5 min (short), Blood Night ~22 min, eclipse hourly = guaranteed Epic survivor in ring 4 for
everyone (mid), daily class shop rotation + login stamp (day), weekly live show "the 99th night" (week).

---

## 6. The first 60 s / first 10 minutes (target)

| Time | Beat | System |
|---|---|---|
| 0-5 s | loading card: logo + ONE tip "Your camp keeps burning while you're away" | offline output |
| 5-10 s | spawn at your own dark fire pit; in view: a lit neighbour camp with turrets, the fog wall, a board "NIGHT IN 2:48" | world, cycle |
| 10-30 s | pickaxe on the glowing tree 5 m away; "+3" floats; bag counter rises | gather |
| 30-60 s | walk into the fire ring: deposit, fire jumps to tier 2, ring 1 fog drops; banner "FIRE II" | camp |
| 1-3 min | first wall and first turret on sockets; DUSK warning | structures |
| 3-4.5 min | first NIGHT: a short wave the turret mostly handles; chaser seen at the fog edge | threat |
| 4.5 min | DAWN "+1 DAY" - the saved number appears for the first time | days |
| 5-8 min | ring 3 opens; first survivor (guaranteed Rare) carried home under a timer; multiplier x2 | survivors |
| 8-10 min | second night with a neighbour; revive or be revived | co-op |
| leaving at ~20-25 min | visible: "Day 9 - x2", Blood Night in 6:10, eclipse in 41 min, "camp gathers while you are away (8 h)" | come-back |

No tutorial panel; world text and the one capital phase word teach ([[roblox-now]] §4 rule 4).

---

## 7. Screen and world

HUD budget: day <= 6 groups, night and carry <= 4 groups ([[hud-budget]]; horror leaders run 5-6). Skeptic note:
this stays inside the sim gate (<= 8 groups, centre free, carry <= 4 per [[systems/collection-sim]] §7); the 6 is
stricter than the sim cap and level with the horror cap (<= 5 groups in hud-budget rule 1), so count it at the gate-4
form. Unlike the collection sim (which hides native health), **keep Fortnite's native health and shield** (there is
combat; deliberate conflict with collection-sim's "native combat HUD hidden"); hide minimap, build bar outside the
plot, native resource counters.

| Slot | Element |
|---|---|
| top-centre | ONE phase line: "NIGHT 12 · 0:47" or "DAY · NIGHT IN 2:10" + multiplier ("x3") - the Fortnite port shows "Day 1 \| Multi x1" there [yt:nONzx7K0iqI f2] |
| top-right | leaderboard (days), 2-3 rows |
| bottom-left | days survived (hero number) + bag (wood / stone / scrap) |
| bottom-centre | native health / shield + hotbar (pickaxe, weapon, torch / heal, index) |
| bottom-right | active boosts with timers (day only) |
| centre | nothing but the interact prompt |

World first: price and level on each socket, tier name on the fire, "RING 3 - FIRE III" on the fog walls, survivors
with name and perk over the head, boards for Blood Night and eclipse. Menus only on the bench (step-on), centred
modal with red X ([[systems/sim-ui-no-cursor]]).

---

## 8. Build order and tests

1. **Toy on a private code:** one plot, trees, fire with 3 tiers, cycle, one wave table. Test: first deposit and tier
   inside 60 s; a night is survivable solo with one turret; dawn writes days; rejoin keeps camp and days.
2. **Threat pass with 1, 3 and 5 players.** Test: <= 30 alive at peak; no server hitch at wave start; boss ~1 min
   solo; a death costs at most the bag and one night's days.
3. **Survivors + carry + multiplier + offline output.** Test: first Rare by minute 8; offline output on rejoin.
4. **Clocks, codes, classes, daily** ([[systems/collection-sim]] §8 step 3). Test: at minute 20 two clocks visible,
   one under 10 min.
5. **Look slice** (gate 8), **HUD pass** (gate 4), screenshot review (gate 9).
6. **Launch** with 3 biomes' worth of rows ready as data. **Gate after launch (days 1-3):** D1 >= 30 and >= 1.8
   sessions per player per day. If D1 passes but sessions stay ~1.3-1.5 (the run islands' band), the come-back layer
   is missing: shorten the clocks, raise offline output, add the hourly eclipse before content. If D1 < 20, fold the
   night into a collection sim as form (B).

---

## 9. Money within Epic's rules

As [[systems/collection-sim]] §9. Fine here: x2 gather for 30 min, camp and fire skins, extra sockets, a cosmetic
lantern trail. Never: paid revive, paid "skip night", paid day-streak protection or recovery, paid boss kills, paid
classes that fight better (the gameplay-advantage flag is **(verify)**, not in the references; prefer classes for
gems only). Also keep the night countdown free of purchase prompts: it is a world clock, not a pressure timer, only
as long as no offer is tied to it (gate 7 group B). Extras (classes, gems, Player Marker, rebirth) are the draft's
proposal: add them only when the owner asks or the pitch needs them (no unasked extras).

---

## 10. Where the one new word goes

Keep the skeleton (camp, fire ladder, saved days, night clock, survivors, clocks). Own the rest:
- **the place and its fog** (frozen lake, sunken ship, moon base, haunted carnival),
- **the threat** (one own chaser with a silhouette readable at 30 m; the deer and the cultists are the original's
  cast and not free to take),
- **who you rescue** (own survivor designs; the collection is the identity).
Title shape: name what you keep, not only the count - "nights" alone pulls D1 8 [api words]; the hazard + keep
pattern ("<ESCAPE / SURVIVE> <HAZARD> FOR <OWN NOUN>") is the one at D1 44.

---

## 11. Open points

- No Fortnite survival-days island with a saved camp was found: form (A) is unproven here; the proof is borrowed from
  hazard-clock sims (tsunami, tower defence) and Bed Wars.
- Cycle length on Fortnite: 4.5 min is the Roblox original's (guide figure; one other guide says ~10 min
  [web:99n-daylength]); stopwatch it on a private code against session length.
- Prop Manipulator damage event, Creature Manager / Guard Spawner options and their eliminated events: verify in digest.
- Creature spawn cost at wave start on Switch / Low settings: not measured.
- Whether rings should open per server (highest tier) or per player (per-player Barrier): fairness test with 5 players.

Sources: [web:99N-devforum] devforum.roblox.com/t/creator-spotlight-the-story-behind-99-nights-in-the-forest/4036940 ·
[web:rblxguide-campfire] rblxguide.com/games/99-nights-in-the-forest/campfire · [web:99n-daylength]
backyarddrunkard.com/game-guides/99nitf-day/ and playgama.com/blog/game-faqs/how-long-does-one-day-last-in-99-nights-in-the-forest/
(search summaries) · [web:gamesradar-99n-classes] gamesradar.com/games/simulation/99-nights-in-the-forest-classes-all ·
[web:99n-lobby] web search summary of 99N class / kid guides (pcgamer, gamesradar; exact page not pinned) ·
[web:beebom-ets] beebom.com/escape-tsunami-for-brainrots-walkthrough-beginners-guide · [web:techwiser-ets]
techwiser.com/escape-tsunami-for-brainrots-tsunami-survival-guide · frames in `v3/frames/sys_survival-days/`.

---

## Verification (skeptic, 2026-12-03)

- **Checked:** 17 islands (all numbers in the §0 table: players/day, D1, D7, sessions/day, min/player, trend) against the Epic snapshot with `fn_platform.py find`, plus the five `words` figures (nights 8 / 4, survive 15, zombie 14, defense 14, tsunami 44); 10 strong claims (persistence 4 x 256 KB, Day Sequence #35, Timer #36, Capture Item Spawner #20, Creature Spawner / Manager / Guard #25, Class Designer / Selector #27, Player Reference / Stat Creator, <= 30 NPCs, DBNO vs General Physics, Steal An Egg night in brainrot_sims §7, Tsunami carry-loss via Beebom, 6 campfire tiers via rblxguide); the two video frames (Tsunami rebirth "+0.5", port "Day 1 | Multi x1"); consistency with collection-sim and SKILL.md gates. Arithmetic checked: 99 x 4.5 min = 7 h 25 min, Blood Night 5 x 4.5 = 22.5 min, Day 9 at ~22 min.
- **Corrected:** (1) campfire ratio claim "each tier ~2.5-3.5x" was wrong (real ramp 1.8x, 4-7x, ~1.5x, ~3-4x) and the extra-material tiers were misplaced; reworded and labelled the own curve as smoothed. (2) HUD §7: added the conflict notes (native health kept vs collection-sim hiding it; 6 groups vs horror cap 5, sim cap 8). (3) §9: night countdown not tied to offers; extras marked as owner-ask only. No island number was wrong.
- **Marked (verify):** GamesRadar class meta (daily shop, diamonds; page unreadable); 5-player 99N lobby page not pinned; 4.5 min day cycle (search summaries, one guide says ~10 min); Campfire device "native heal"; Player Marker <= 24 characters; paid-class gameplay-advantage flag; Prop Manipulator / Creature Manager / Guard Spawner events (already marked in §11). Roblox devforum and backyarddrunkard / playgama pages not re-fetched.
- **Trust:** medium-high. Island data and device ladder are backed; Roblox-side facts and all (default) numbers are design values or secondary sources.
