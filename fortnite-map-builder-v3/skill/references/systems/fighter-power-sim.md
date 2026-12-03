# System blueprint: the fighter-power simulator in Fortnite (train power, beat zone bosses, gear tiers, fighter team)

> **Read when:** a pitch says "anime / sword / boxing / fighter / slayer / power sim": train a power number, beat an NPC
> boss per zone, buy better gloves / blades, collect fighters that fight with you - after gates 1-3 (`SKILL.md`),
> together with gate 7 ([[roblox-method]]). This file only adds what differs from [[systems/collection-sim]]; the
> trained stat is [[systems/training-plus1]], the fight-to-claim engine and the raid are [[systems/battle-collect]].
> Those systems are linked by section (§n), not repeated. Native verbs and the fit score: [[fortnite-fit]].
>
> Status: written 2026-12-03 from the platform snapshot of 23-29 Nov 2026 [api], 6 new gameplay frames
> (`S/v3/frames/sys_fighter-power-sim/`), the references and Roblox guide pages. Numbers tagged **(default)** are design
> starting values to tune on a private code, not measured facts. Verse and device names not seen in the references
> carry **(verify in digest)**. Structure, not compiled code.

---

## 0. The one thing to understand first

**No - the fighter-power sim as its own game does not retain on Fortnite.** No island whose whole game is "train power ->
next zone boss -> next world" passes the line used here (D1 >= 30 and >= 1.8 sessions per player per day); the four that
pass (rows 1-4) have a base that earns or followers, and the stat is only the key.
The power number retains only as **the key and the damage of a collection sim**: the fighters you win or summon live
on your dojo, earn per second and add to every hit; the big bosses come on a clock.

| Island [api] | Shape | Players/day | D1 / D7 | Sessions/day | Verdict |
|---|---|---:|---|---:|---|
| Fight The Brainrot 6980-2761-9936 | beat lane creatures, they earn in your base; boss board | 46,240 | 61 / 47 | **3.64** | retains: the fight inside the skeleton |
| MONSTER COLLECTION 9597-0931-6909 | roll monsters that **follow and boost** you, fuse, stages, admin event; no steal seen | 29,690 | 63 / 50 | **2.80** | retains: followers as capital |
| Steal An Egg 6898-9449-5160 | trained speed is the key to zones, eggs earn in base | 140,245 | 46 / 32 | **2.32** | retains: stat as key |
| ANIME CARD FARM 9179-9467-4986 | anime-themed card farm, small | 464 | 43 / 19 | 1.88 | retains (small) |
| Relentless Battlegrounds 9481-9173-5194 | PvP ability arena, element kits, 5 days old | 55,414 | 46 / - | 1.67 | not a sim; D1 falls daily 58 -> 50 -> 41 [ref:trends-now.md §1 item 3] |
| LOOT TO FORGE SWORDS 6951-3250-0427 | loot -> forge swords | 789 | 34 / 6 | 1.62 | no: sessions fail, D7 collapses |
| SLAYER LEGENDS 6674-2610-0256 | boss-battle RPG | 535 | 36 / 17 | 1.44 | no |
| SCP EVOLUTION 1126-8975-4118 | punch dummies -> power -> "Stage 13 - Recommended Power: 200B" | 62,653 | 30 / - | 1.31 | no (5 days old) |
| +1 BOXING SIMULATOR 4388-4237-1339 | train strength + health, ring fights, weight classes, boss event, rebirth | 19,450 | 14 / 4 | 1.31 | no; trend **0.14** (collapsing) |
| +1 Anime Fruit Evolution 2137-4009-1603 | +1 power evolution | 16,378 | 18 / 2 | 1.36 | no |
| +1 Boxing Evolution 2822-0113-1062 | punch bags, glove tiers, Auto toggles | 3,618 | 20 / 3 | 1.29 | no |
| ANIME HEROES / ANIME BATTLEGROUNDS / Mecha Fighters / SLAYER EVOLUTION | RPG / FFA / PvE fighters | 1,632 / 556 / 424 / 680 | 24/4, 21/5, 15/2, 8/- | 1.19-1.32 | no |
| Aetheria 1314-6986-8879 | creature RPG with bosses | 94,821 | 20 / 16 | 1.21 | no; trend 0.43 |

Title words [api, `words`]: "anime" 6 islands >= 1,000 players/day, median D1 17; "boxing" 2, median 17; "sword",
"slayer", "fighter(s)": none >= 1,000; "battlegrounds" 1 (Relentless, 46).

**What differs.** The losers have the full come-back dress and still fail: +1 BOXING SIMULATOR shows DAILY QUESTS, a
BOSS EVENT banner, a ring timer 01:20, a leaderboard Rebirths / Wins / Cash and XP accolades ("+26 XP defeated another
player in the ring") [yt:FkaFyOPxgK4 f2]. What it lacks is the same thing smuti's "+1" island lacked
([[systems/training-plus1]] §0): **nothing owned that earns while you are away, and a finish line** (weight classes,
stages, worlds). The winners turn every fight result into a creature / fighter on your plot with $/s, and keep 3-4
clocks running. Players like the fight in both groups (24-31 min per session in the "+1" / evolution losers, 41-46 in LOOT TO FORGE and SLAYER LEGENDS [api]); they only return
where something of theirs keeps working.

**Three forms, one rule:**
- **(b) Lasting map - build this:** *train power -> beat the zone boss -> it drops a fighter -> the fighter stands on
  your dojo, earns and adds to every hit -> next zone.* Shape of Anime Fighters Simulator (Roblox: equipped fighters
  attack the enemy you click, each world ends with a quest boss, raids drop shards) [web:gamerempire-afs], Arm
  Wrestle Simulator (beat the final boss of a world to open the next) [web:aws-search] and Saber Simulator (swing to
  build strength, periodic bosses pay by damage share) [web:saber-search], carried by the collection skeleton.
- **(a) Spike - owner's call only:** "+1 <power> evolution" riding a trend. Expect D1 14-20, D7 2-4, 1.3 sessions/day
  [api, table]. Never a 1:1 port of a Roblox game's name, cast, zones or look ([[roblox-method]] §4).
- **(c) Event mode inside (b):** ring duels in power brackets or a "battlegrounds" round as a 10-15 min clock, never
  the whole game (Relentless Battlegrounds is a PvP FFA format, not this sim).

**One-sentence shape** (gate 1): *"Punch <own bosses> zone by zone, they drop <own fighters> - your dojo team earns and
hits with you."* Own fighter cast and own bosses, never anime IP (names, looks, moves) [ref:roblox-now.md §1.2, §1.5].

---

## 1. System map (additions to [[systems/collection-sim]] §1)

```
  TRAINING DUMMIES (pickaxe hits) ──+N power per hit──> POWER (player stat)          GEAR RACK (gloves / blades)
         ^ gear tier x rebirth x event                    │                      ──gear tier = gain per hit──┘
         │                                                v
  REBIRTH (reset power + cash,             HIT DAMAGE = POWER x (1 + TEAM / 10)
   keep fighters, +multiplier)                            │
                                                          v
  ZONE BOSS (per zone, respawns) ──beaten──> FIGHTER DROP ──> DOJO (pedestals, base) ──earn/s──> COLLECT ──> cash
         │ first defeat opens zone n+1               ^              │ top-N fighters = TEAM (derived)
         v                                           │              v
  SUMMON STALL per zone (cash, honest odds) ─────────┘       DOJO SIGN "TEAM 1.2K · POWER 48K"
  RAID BOSS on the clock (server co-op)  ·  RING DUELS (event, brackets)  ·  rest = collection-sim
```

| # | System | Player-facing job | Must exist at launch? |
|---|---|---|---|
| 1-7, 9-10, 12-19 | profile, currency, catalogue, carry, base, collect, upgrades, rebirth, index, clocks, show, codes, daily, leaderboard, live ops, money | as [[systems/collection-sim]] §1 | as there |
| F1 | Training dummies | the verb: every pickaxe hit pays "+N power" at once | yes (one dummy type per zone) |
| F2 | Power | the trained number; damage against bosses | yes (one stat at minute one) |
| F3 | Gear tiers | gloves / blades raise power per hit; visible on the rack and the dojo | yes (4 tiers) |
| F4 | Zone bosses | one boss per zone, respawning; first defeat opens the next zone | yes (3 zones) |
| F5 | Fighters | won from bosses or summoned; stand on the dojo, earn $/s, add TEAM power | yes (this is the base) |
| F6 | Team power + equip | top N fighters count automatically (3 -> 5), shown on the dojo sign | yes |
| F7 | Summon stall (extra: not asked by the owner, offer as one line per the scope trace in `SKILL.md`) | cash buys a roll from the zone's fighter table, odds on a board | yes |
| F8 | Raid boss (extra, same rule: offer, do not bundle; it is the <= 1 h clock gate 7 needs) | server co-op boss on the short clock | yes ([[systems/battle-collect]] §1 row 22) |
| F9 | Fighter levels / fuse | sink for duplicates (Level Up x1 / x5 / x10) | week 1 ([[systems/battle-collect]] §1 row 20) |
| F10 | Ring duels | opt-in PvP in power brackets, trophies only | week 2, event mode (c) |
| F11 | Lead follower | one fighter walking behind you | **no** - engine risk, spike test first (§3) |
| 8 | Steal | **conflict with [[systems/collection-sim]] §1 row 8 ("yes, social friction"): this file drops it at launch; the gate-7 "others change my outcome" check must then come from the shared boss / raid, the TEAM signs and the neighbour's dojo view - confirm before pitching.** Not at launch: MONSTER COLLECTION retains without it [ref:systems/pet-egg-hatch.md §0]; add only if the gate fails | no |

Difference to [[systems/battle-collect]]: there the defeated creature *is* the prize and the player's hit is fixed;
here a **trained power number** scales the hit and the boss is a gate, the fighter is its drop. Difference to
[[systems/training-plus1]]: the stat opens zones by **beating a boss**, not by a "NEED 50K" wall.

---

## 2. Data model and save budget

Same 4-map / 256 KB budget and rules as [[systems/collection-sim]] §2. Fighters are `base_slot` rows with `Level`
([[systems/battle-collect]] §2) - one catalogue row per fighter. Map 3 holds the fight progress; it **replaces** both
`battle_progress` and `sim_training` (do not use three maps for one sim; map 4 stays free for a later system):

```verse
# Structure sketch - verify syntax against the project's Verse digest before use.
fighter_progress<public> := class<final><persistable>:      # map 3
    Version<public>:int = 1
    Power<public>:float = 0.0          # trained stat; session buffer, saved every 30 s, on gate, rebirth, leave
    BestPower<public>:float = 0.0      # leaderboard column
    GearTier<public>:int = 0           # owned top gear (gain per hit)
    ZoneCleared<public>:int = 0        # highest zone whose boss this player beat (opens zone n+1)
    BossDefeats<public>:int = 0
    Shards<public>:int = 0             # raid currency, introduced at the first raid, never at minute one
    PityCount<public>:int = 0          # summons since the last guaranteed Legendary - never reset silently
    EquipCap<public>:int = 3           # 3 -> 5
    Trophies<public>:int = 0           # ring duels (form c)
FighterMap<public>:weak_map(player, fighter_progress) = map{}
```

Rules that differ: **Team is derived** (sum of the top `EquipCap` fighters' power), never saved; power is never
written per hit ([[systems/training-plus1]] §2); **no power while away** - offline earnings come from the dojo only
(capped, [[systems/collection-sim]] §2), never "+power while AFK" (AFK-XP rule [ref:fortnite-fit.md §5]).

---

## 3. Which device or module carries each system

Everything in [[systems/collection-sim]] §3 stays (session 4-8 players, plots, collect pad, clocks, codes, boards).
New rows only:

| System | Carried by | Verse needed for | Lesson / limit |
|---|---|---|---|
| Training dummy (the verb) | **native pickaxe** on a parked dummy prop with **Prop Manipulator** damaged event (verify in digest); fallback: **Skilled Interaction** bench ([[systems/training-plus1]] §3) | +N per hit, throttled pop (one summed "+N" per 0.5 s) | no clicker button, no "Auto" toggle: +1 Boxing Evolution ships "Auto / Click" twice on its bar [yt:TPT_KENUXNo f2] |
| Power pops | world "+N" at the dummy; native damage numbers on (HUD Controller `ShowDamageNumbers`) [ref:fortnite-fit.md §3 row 31] | summing | never one widget per hit |
| Zone boss | a big prop (or one Guard / Creature spawner NPC used as the body) whose **real HP lives in Verse**: each pickaxe hit event subtracts `Power x (1 + Team/10)`; HP as a world label; at 0 the prop plays its defeat (VFX Spawner, Audio Player) or the NPC is eliminated (`fort_character.Damage` (verify in digest)) | HP, contribution per player, drop roll, respawn | native pickaxe damage does not know Power - the number must be Verse; Health and Damage Pipeline is Experimental, do not use [ref:fortnite-fit.md §5] |
| Zone gates | Barrier per zone entrance, opened **per player** when `ZoneCleared` >= n (per-player barrier (verify in digest) or teleport-back volume); sign "RECOMMENDED POWER 2K" | gate state per player | SCP EVOLUTION's "Stage 13 - Recommended Power: 200B" [ref:frames/animals_evolution qkhhbPKN0wk f3]: advice, the boss is the lock |
| Gear rack | stall on the plot: Conditional Button per tier + world price labels; the tier prop appears on the dojo rack | price check (Vending Machine stops at 999) | the hand keeps the pickaxe: a player's pickaxe cannot be swapped for a skin he does not own [ref:fortnite-fit.md §5]; a native melee item via Item Granter only if one exists (verify in digest) |
| Fighters on the dojo | collection-sim base: pedestals with parked, re-skinned fighter props, name / rarity / $/s / power over each (<= 4 lines) | slot array, $/s, team sum | park, never spawn per tick |
| Fighters "fighting with you" | **no moving fighters at launch**: their part shows as the TEAM factor in the damage number and one pre-placed VFX beam from the dojo sign on a boss kill | - | Anime Fighters' fighters run to the enemy [web:gamerempire-afs]; that is per-tick NPC movement (C4 risk) |
| Lead follower (optional) | one prop per player following on a 0.25-0.5 s step (guess) | follow loop | BSE froze clients with per-tick followers [ref:fortnite-fit.md §4]; Relentless Battlegrounds shows one pet companion per player [ref:frames/trends_now KPWcPsU-Ofw f1] and MONSTER COLLECTION 10+ - method unknown; spike test as [[systems/pet-egg-hatch]] §8 step 6 |
| Summon stall | Button + VFX Spawner + Audio Player at one "star" per zone; odds board beside it | roll table, pity | odds shown = odds rolled, sum 100 % ([[roblox-method]] §6) |
| Raid boss | as [[systems/battle-collect]] §3 "Raid boss"; Mutator Zone in the arena | HP scaled to players present | everyone who hit gets a drop |
| Ring duels (c) | one ring with two pads, Timer, native pickaxe damage at normal health, Elimination Manager for the win [ref:fortnite-fit.md §3 row 46] | bracket by BestPower, trophies | power does not change PvP damage: no paid advantage in the ring |
| Dojo sign / status | world sign "TEAM 1.2K · POWER 48K"; Player Marker word for the zone title [[roblox-method]] P8 | sync on change | status visible 20 m away |

---

## 4. Verse modules (additions)

Keep `sim_catalogue`, `sim_profile_store`, `sim_economy`, `sim_base`, `sim_rebirth`, `sim_clock`, `sim_codes`,
`sim_hud`, `sim_admin` ([[systems/collection-sim]] §4), `battle_raid` and `battle_units` ([[systems/battle-collect]] §4).
No `sim_steal` at launch.

| Module | Owns | Listens to | Writes |
|---|---|---|---|
| `fp_training` | gain = base x gear x rebirth x event; session power buffer; 30 s save | dummy damaged events | session Power, FighterMap (batched) |
| `fp_team` | Team = sum of top `EquipCap` fighter powers (auto-equip, never an equip step [simulator-design.md §2]) | slot changes, level-ups | cached Team, dojo sign |
| `fp_boss` | zone boss HP, damage per hit, contribution table, respawn timer, drop roll, first-clear flag | boss damaged events, join / leave | BossDefeats, ZoneCleared, grants a fighter |
| `fp_zones` | per-player gate state, sign text | ZoneCleared change, join | barrier / volume per player |
| `fp_gear` | tier table, price check, rack prop | rack buttons | GearTier |
| `fp_summon` | per-zone roll table, pity | summon buttons | slots / inventory, PityCount |
| `fp_ring` (c, week 2) | brackets, timer, trophy grant | ring pads, Elimination Manager | Trophies |

Performance: hits are events, not a loop; the boss HP label updates at most every 0.2 s (default); one 1 s earnings
loop island-wide; no moving fighters; at most 30 NPCs alive (6 zone bosses + raid fit easily) [ref:fortnite-fit.md §4].

---

## 5. Numbers and curves (start values to tune)

Cash, rarity ladder, payback, dojo slots, rebirth cost and clocks: [[systems/collection-sim]] §5. Fight length,
equip 3 -> 5, unit levels, raid HP and pity: [[systems/battle-collect]] §5. Additions, all **(default)** unless tagged:

**What the references show** (anchors, not targets):

| Game | Power | Bosses / zones | Gear / team | Source |
|---|---|---|---|---|
| +1 BOXING SIMULATOR (Fortnite) | strength 290 -> ~557 (x1), health 4.15K -> 8.30K (x2) | ring duel 89 s, HP bars 8.29K vs 8.14K; weight class Flyweight -> Super Flyweight; BOSS EVENT banner | gloves | [yt:FkaFyOPxgK4 f2, f3] |
| +1 Boxing Evolution (Fortnite) | 38 -> 90 -> 1.6K power at Level 2 -> 4 -> 9 | dummies labelled x12 / x60 / x100 / x600 | glove pedestals priced 1.2K / 3K / 8K (x2.5-2.7 per tier) | [yt:TPT_KENUXNo f1-f3] |
| Anime Fighting Simulator X (Roblox) | training areas need 100 / 1K / 10K / 100K / 1M / 10M / 100M / 1B strength for 2x / 5x / 15x / 50x / 100x / 500x / 1,000x / 3,000x; training ticks while standing in the area | - | - | [web:allthings-afsx] |
| Anime Fighters Simulator (Roblox) | click adds damage to the fighters' attacks | each world: defeat quests, then the world's final boss; raids = bosses with far more HP, drop shards | 3 equip slots -> 5 (two upgrades); paid +3 slots 359 Robux | [web:gamerempire-afs], [web:afs-search] (search summary) |

**Power gain ladder (gear):** use [[systems/training-plus1]] §5 "gain ladder" as the gear table: tier 1 free (+1 per
hit), tier 2 +3 ($50), tier 3 +8 ($600), tier 4 +20 ($8K), then x2.5 gain for x12 price. Pickaxe ~2 hits/s (guess,
[[systems/battle-collect]] §5), so minute one gives ~120-200 power.

**Damage:** hit damage = Power x (1 + Team / 10). Team = sum of the top N fighters' power; a fighter's power = its
$/s (one stat per row, as [[systems/battle-collect]] §5). Training gain does **not** scale with Team (one upgrade path
per action [simulator-design.md §1]): gear and rebirth raise training, fighters raise damage and income.

**Zone ladder** (each zone's boss solo in 40 s at its recommended power with that zone's typical team; bosses ~1 min
solo with the best tool [simulator-design.md §1]):

| Zone | Recommended power | Boss HP (at RP, Team ~ zone typical) | First clear (free player) | Fighter table |
|---|---|---|---|---|
| 1 Yard | 100 | ~10K | minute 1-2 | Common-Uncommon |
| 2 | 2K | ~400K | minute 5-8 | up to Rare |
| 3 | 40K | ~15M | minute 15-25 | up to Epic |
| 4 | 1M | ~800M | minute 45-90 or after rebirth 1 | up to Legendary |
| 5+ | x25 per zone | x50 per zone | one per 1-2 h | +1 tier each |

Zone gaps follow the unlock cadence of [simulator-design.md §1]; nobody stuck > 10-15 min. AFS X steps x10 per area
[web:allthings-afsx]; x20-25 here because gear and fighters also grow.

**Boss share:** respawn 60 s after defeat; every player with >= 10 % of the damage gets a roll from the zone table,
top damage gets one tier better; first clear guarantees one fighter. Saber Simulator pays bosses by damage share
[web:saber-search]. Pity: guaranteed Legendary summon after 120 rolls ([[systems/collection-sim]] §5).

**Rebirth:** resets Power and cash, keeps fighters, gear and zones cleared; +0.5x training and +0.5x cash per rebirth;
first at zone-3 clear (~35-50 min). Decide once; AFS / Saber reset the stat and keep the team [web:afs-search],
[web:saber-search] (search summaries).

**Clocks:** raid boss every 15 min, 3 min long; ring duel event every 20 min, 5 min, three brackets by BestPower
(the weight-class idea of +1 BOXING SIMULATOR, as an event); guaranteed Mythic summon for everyone every 1 h; weekly
show reveals the next zone boss. Server 6.

---

## 6. First 60 seconds / first 10 minutes (target)

| Time | Beat | System |
|---|---|---|
| 0-5 s | loading tip names a clock: "Raid boss every 15 minutes - everyone who hits gets a fighter!" | clock |
| 5-10 s | spawn on your dojo; in view: a dummy, the Yard boss with its HP bar 20 m away, other dojos with TEAM signs, "RAID IN 9:41" board | world |
| 10-30 s | first hits on the dummy: "+1" pops, power 0 -> 40 | training |
| 30-60 s | gear tier 2 on the rack ($50 from the first collect of the starter fighter's earnings); "+3" per hit | gear, economy |
| 1-3 min | first Yard boss with a neighbour: HP falls, "FIGHTER DROP!" -> it walks to a pedestal (carry) and earns; Team 0 -> 2 | boss, fighters |
| 3-5 min | next boss dies visibly faster (team taught without text); first summon at the star | team, summon |
| 5-8 min | zone 2 opens on first clear ("ZONE 2 OPEN"); first code on the pinpad | zones, codes |
| 8-12 min | first raid: everyone teleports, ~60 s, every hitter gets a drop | raid |
| leaving ~20 min | visible: raid 11:20, guaranteed Mythic 0H 38M, zone 3 at "RECOMMENDED 40K" with 18K power, rebirth bar 40 %, "dojo earns while you are away (8 h cap)" | come-back |

No tutorial panel: +1 Boxing Evolution puts "Tutoriel 2/6 - Punch the bag to gain Power!" in the centre box
[yt:TPT_KENUXNo f1]; here a 5-word sign on the dummy does it ("HIT TO GAIN POWER").

---

## 7. Screen and world

HUD as [[systems/collection-sim]] §7, budget <= 8 groups, centre free [ref:hud-budget.md §(f) rules 1-2]. Differences:
- **One group for the numbers:** cash (hero) bottom-left, power and TEAM as two small lines inside it. +1 BOXING
  SIMULATOR stacks five lines (strength, health, rebirths, trophies, cash) plus a weight-class bar on the left and a
  DAILY QUESTS panel with "PLAYTIME" top-left [yt:FkaFyOPxgK4 f2]: cut to cash + power + team; quests and playtime
  rewards go on a hub board (rule 12: no playtime tracker on the HUD).
- **No level bar top-centre** (+1 Boxing Evolution "Level 9 350/1.1K" + "1.6K Power" [yt:TPT_KENUXNo f3]): top-centre
  is the logo; during a boss or raid the boss HP bar sits there and shop / collect groups hide ([[systems/battle-collect]] §7).
- **No Auto / Click / Free buttons** on the bar (no cursor, no auto-train); hotbar <= 5 native items: pickaxe, dojo
  teleport, index book, codes.
- **World first:** recommended power on zone gates, HP + name over bosses, "+N / hit" on dummies, gear prices on the
  rack, $/s and power over each fighter, TEAM / POWER on the dojo sign; summon odds on a board beside the star.
- Ring duel (c) only: two HP bars + a timer top-centre for its 5 minutes, then gone (transient, rule 10).

---

## 8. Build order and tests

1. **The verb on a private code (no art):** one dummy, gear tiers 1-3, power, one Yard boss with Verse HP, one
   fighter drop on a pedestal, save / load. Test: "+1" within 10 s of spawn; 3 of 5 testers keep hitting unprompted for
   60 s; the Yard boss dies in 30-50 s at 100 power.
2. **Team power.** Test: with 2 fighters the same boss dies visibly faster (stopwatch, >= 20 % faster); rejoin keeps
   fighters, gear, ZoneCleared and power (within 30 s).
3. **Zones 1-3 + gates + summon.** Test: zone 2 between minute 5 and 8, zone 3 between 15 and 25 for a free player;
   odds board sums to 100 %; pity never resets without a reward.
4. **Dojo economy, clocks, codes** as [[systems/collection-sim]] §8 steps 1, 3, 4. **Raid** as [[systems/battle-collect]]
   §8 step 3 (solo and 6-player kill both 50-70 s).
5. **Follower spike (optional):** one lead fighter per player, 8 players, Low settings, 15 min; pass = no client freeze
   ([[systems/pet-egg-hatch]] §8 step 6). Fail = pedestals only.
6. Look slice, HUD pass, screenshot review (gates 8, 4, 9).
7. **Launch** with 3-4 zones, 30+ fighter rows, raid schedule live. **Gate after launch (days 1-3):** D1 >= 40 % and
   >= 2.0 sessions per player per day ([[systems/collection-sim]] §8; the 30 / 1.8 line of §0 only sorts islands).
   If D1 sits at 14-20 with ~1.3 sessions, you shipped a "+1 power" island: fix the dojo earnings and the clocks before
   adding zones. If D1 holds but sessions < 1.8, add bounded friction (steal from an unlocked dojo,
   [[systems/collection-sim]] §3) or a second short clock before content.

---

## 9. Money within Epic's rules

All of [[systems/collection-sim]] §9, [[systems/training-plus1]] §9 and [[systems/battle-collect]] §9 apply.
Fighter-specific:
- fine: x2 training gain or x2 cash for 30 min (duration stated, "Consequential to Gameplay"), dojo / pedestal skins,
  an extra equip slot (flagged; AFS sells +3 slots [web:afs-search]); the ring stays fair because power does not
  change PvP damage;
- with disclosure only: paid summons = paid random items (item list with percentages, `PaidRandomItem` flag, blocked
  for restricted players) [ref:roblox-method.md §6];
- never: a named top fighter for money (AFS: one secret character for 49,999 Robux [web:afs-search], search summary),
  paid auto-train / "Auto" toggles, paid power or skip of the rebirth reset, paid raid revives or extra raid entries,
  a paid spin near any wheel (rule 4.4.15), anime-IP cosmetics, "XP" / "Battle Pass" wording.

---

## 10. Where the one new word goes

Keep the skeleton (dojo that earns, zones, raid clock, weekly show, content rows) and the proven verb (pickaxe on
dummies and bosses). Own the rest:
- **the fighter cast** (own designs and names - the fighter drop off a beaten boss is the clip),
- **the gear fiction** (gloves, blades, staffs, paws - one family, own art on the rack),
- **the boss per zone** (one new zone boss per weekly show as a content row).
Title: `<VERB> <FOR|THE> <OWN NOUN>` ("PUNCH FOR FIGHTERS", "BEAT THE <OWN NOUN>"), 2-4 words; not "+1 <X>
EVOLUTION" (median D1 13-17 [api]), not a Roblox or anime title. Never copy one game 1:1.
- **Pass:** "PUNCH FOR NINJA CATS - punch training dummies, beat the zone boss cat, it drops a ninja cat for your dojo
  that earns and hits with you; raid boss every 15 minutes." (power as key, owned fighters earn, clock)
- **Fail:** "+1 STRENGTH ANIME FIGHTER EVOLUTION - punch bags, evolve through 40 weight classes." Reason: counter with a
  finish line, nothing owned that earns (+1 BOXING SIMULATOR 14 / 4, 1.31 sessions, trend 0.14 [api]).

---

## 11. Open points

- Whether pickaxe hits on a prop fire a damaged event per hit (Prop Manipulator) and whether native damage numbers
  show on props; per-player barriers; `fort_character.Damage` on a guard used as a boss body: verify in digest.
- A native melee weapon item (sword) grantable by Item Granter: not in the references (verify in digest); until then
  gear is a number and a rack prop.
- How Relentless Battlegrounds and MONSTER COLLECTION move companions without freezing clients: unknown; measure.
- SCP EVOLUTION (5 days) and Relentless Battlegrounds (5 days) have no D7 yet; recheck both next snapshot.
- Roblox numbers come from guide sites: [web:gamerempire-afs]
  gamerempire.net/anime-fighters-simulator-roblox-beginners-guide/ (opened); [web:allthings-afsx]
  allthings.how/anime-fighting-simulator-every-training-area-requirement-and-multiplier/ (opened, AFS X version);
  [web:afs-search] gamerempire.net/anime-fighters-simulator-roblox-characters-guide/, destructoid.com (search summary);
  [web:saber-search] deltiasgaming.com, sportskeeda.com/roblox-news/saber-simulator-dungeons-guide (search summary);
  [web:aws-search] holdtoreset.com/arm-wrestle-simulator-stages, sportskeeda.com (search summary).
- Anime Defenders (Roblox) is tower defence (gems, summons, ~15-wave chapters, AFK mode; sportskeeda beginner guide,
  search summary): use [[systems/battle-collect]] form B and [[fortnite-fit]] §8.4, not this file.

---

## Verification (skeptic, 2026-12-03)

- **checked:** 24 items. All 12 coded island rows re-run with `fn_platform.py island` (players/day, D1/D7, sessions, trend,
  age): all match. The 4 uncoded rows (ANIME HEROES 1,632 24/4; ANIME BATTLEGROUNDS 556 21/5; Mecha Fighters 424 15/2;
  SLAYER EVOLUTION 680 8/-) re-run with `find`: match. Title words re-run with `words`: anime 6 / median 17, boxing 2 / 17,
  sword, slayer, fighter(s) none >= 1,000, battlegrounds 1 (46): match. Relentless D1 58 / 50 / 41: backed by trends-now.
  Strong claims: 4 maps x 256 KB (backed: tycoon.md, pet-egg-hatch.md), `ShowDamageNumbers` (fortnite-fit row 31), Vending
  Machine V2 cost 1-999 (fortnite-fit row 8), Health and Damage Pipeline Experimental (fortnite-fit §5), <= 30 NPCs
  (fortnite-fit C4), rule 4.4.15 and `PaidRandomItem` (roblox-method §6), Elimination Manager hooks (row 46), gear ladder
  ($50 / $600 / $8K, x2.5 / x12: training-plus1 §5), Skilled Interaction (fortnite-fit), and the AFS X training-area table
  (100 ... 1B for 2x ... 3,000x, ticks while standing: fetched allthings.how page) and AFS click / boss / raid-shards
  (fetched gamerempire.net page).
- **corrected:** (1) §0 claim "not one island of the family passes" reworded - four islands in the table do pass; the
  stat is only their key. (2) "24-31 min per session in the losers" -> 41-46 for LOOT TO FORGE and SLAYER LEGENDS.
  (3) Conflict marked at F-table row 8: collection-sim lists steal as a launch system, this file drops it.
  (4) F7 summon stall and F8 raid marked as extras to offer, not bundle (scope trace).
- **marked / left open:** Prop Manipulator damaged event, `fort_character.Damage`, per-player barrier, native melee via Item
  Granter stay (verify in digest) - not in the references. AFS "3 equip slots -> 5 (two upgrades)", the 359 / 49,999 Robux
  prices, Saber Simulator and Arm Wrestle claims rest on search summaries only (page fetch not done for them); keep the
  tags. Raid / ring / summon timings and all zone numbers are **(default)**, not data. Gates: HUD <= 8 groups (one numbers
  group), centre free, native pickaxe first, no paid steal / wheel / pressure timer: consistent with SKILL.md gates 4, 7 and
  collection-sim §7 / §9; the hotbar <= 5 here is stricter than collection-sim's <= 10 and matches the 5-slot hotbar.
- **trust:** high for the island numbers; medium for Verse / device names (digest check pending) and for the Roblox rows
  that rest on search summaries.
