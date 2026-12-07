# System blueprint: the pet care, adopt and trading sim in Fortnite

> **Read when:** an "Adopt Me"-style idea is pitched or built - raise pets through ages by doing their needs, fuse
> grown pets into neon / mega, trade with other players, a home for the pets - after gates 1-3 (`SKILL.md`), together
> with gate 7 ([[roblox-method]]). This file covers only what differs from [[systems/collection-sim]] (profile,
> economy tick, clocks, codes, HUD ring, live show) and [[systems/pet-egg-hatch]] (eggs, hatch odds, index, team
> boosts): **needs and care stations, ages, neon fuse, the home as care base, the trade table, offline nursery**.
>
> Status: written 2026-12-03 from the Epic API snapshot of 23-29 Nov 2026 [api], the v3 references, 7 frames of
> PETS VS BRAINROTS and Ride A Pet, and Roblox guides / DevForum (sources at the end). Numbers tagged **(default)** are
> starting values to tune on a private code. Verse here is structure, not compiled code; names marked (verify in
> digest) were not seen in the references.

---

## 0. The one thing to understand first

**The Adopt Me form - a roleplay town where caring and trading ARE the game - does not retain on Fortnite. Not one
island of that shape reaches the bar** (D1 >= 30 and >= 1.8 sessions per player per day) [api, 23-29 Nov 2026]:

| Island | up/d | min/player | sessions/day | D1 / D7 | What it is |
|---|---:|---:|---:|---|---|
| GROW THE BRAINROT 0017-2877-1308 | 55,317 | 215.5 | **3.80** | **66 / 66** | collection sim; creatures **level up on pedestals** (Lv / HP / ATK); leaderboard has a **trades** column [ref:brainrot_sims.md §2, §6] |
| MONSTER COLLECTION 9597-0931-6909 | 29,690 | 135.5 | **2.80** | **63 / 50** | hatch, pets boost, fuse, index [[systems/pet-egg-hatch]] §0 |
| PETS VS BRAINROTS 1019-5361-6272 | 465 | 103.8 | **2.68** | **66 / 59** | collection sim with pets that carry a **"BOND 1"** level, EQUIP BEST / VAULT stall at home, 5 boost timers [yt:Lhu0CvtcTyw f1,f2] - tiny sample |
| Ride A Pet 1534-2630-5203 | 4,298 | 43.9 | 1.86 | 32 / 12 | rideable dragon, eggs, code keypad, premium market stall [yt:jgF9R24vNo4 f1-f3]; borderline |
| PET SHOP TYCOON 1228-7329-7095 | 17,962 | 46.7 | 1.37 | 15 / 6 | pet-themed tycoon, trend x0.29 |
| Adopt Me in Fortnite 5460-6035-2177 | 521 | 14.9 | 1.24 | **7 / 1** | roleplay / open world port |
| CAT LIFE / DOG LIFE | 1,857 / 539 | 19.1 / 12.7 | 1.27 / 1.30 | 12 / 2, 8 / 2 | play as the pet, minigames |
| Pet Hotel Tycoon / Merge A Pet | 84 / 163 | 21.7 / 20.6 | 1.13 / 1.14 | 4 / -, 9 / 3 | care / merge as a tycoon skin |
| TRADING TYCOON / SPRITE TRADE ZONE / Trade A Sprite! | 501 / 98 / 72 | 30.6 / 2.4 / 2.2 | 1.14-1.51 | 11 / 1, 1 / 0, 1 / 0 | trading as the main verb |
| BOBBY'S DAYCARE [HORROR] / Clone Baby Care (Anomaly) / 7 Days Cat Sitting [HORROR] | 39,392 / 6,732 / 1,318 | 15-27 | 1.24-1.36 | 11 / 2, 13 / 2, 15 / 3 | "care" as a horror shift: big clicks (Clone Baby Care trend x9.9), nobody returns |

Title words [api]: "adopt" 11 islands, 1 with >= 100 players a day; "trade" 23, none; "trading" 10, one; "raise" 13,
none; "care" 4 islands at >= 1,000, all horror, median D1 15; "pets" 9 at >= 100, none at 1,000.

What differs between the two groups:
1. **The care loop rides on an economy.** The retainers' pets earn or boost every second; levelling a pet (GROW's Lv,
   PvB's BOND) raises that output. The non-retainers make care, trade or roleplay the whole loop with no number behind it.
2. **Trading is a side column, never the verb.** GROW counts "trades received" on its leaderboard; every island named
   after trading sits at D1 1-11. A market needs a reason to want a pet (income, rarity, status) first.
3. **Clocks and the base** as in [[systems/collection-sim]] §0: boost timers, world countdowns ("Tropical Event 4H 17M
   27S"), restock "4:41" on the stalls, an ADMIN CONSOLE event panel [yt:Lhu0CvtcTyw f1,f2].
4. **Care as horror pulls traffic, not returns**: usable as a weekly event mode (§10), not as the island.

**The form that can retain - one-sentence shape (gate 1):** *"Hatch <own pets>, raise them from baby to grown by
meeting their needs - grown pets earn more, four grown fuse into a glowing neon, trade them with the server."*
It is [[systems/pet-egg-hatch]] with **age as the level axis** and **trade as the social friction instead of steal**.
Roblox scale for the theme: Adopt Me peak CCU figures (1.6M April 2020, 1.92M April 2021) and the current 0.6-0.7M are **(verify)** - not in the references, web pages disagree [web:am-record], [web:wiki-am], [web:rowatcher-am]; that scale says
nothing about Fortnite (see [[roblox-method]] §4). Never port Adopt Me's town, ages, names or art 1:1 (rule 1.6).

---

## 1. System map

```
  CLOCKS (need timers 60-90 s · egg rotation 30 min · nursery offline · daily · weekly show)
     v                         v                                              v
 EGG ──hatch──> BABY PET ──equip──> HOME (pedestals + care stations) ──earn/s──> COINS ──> eggs, home upgrades
                    │                  │  ^        need bubble over pet           ^
                    │                  v  │                                       │
                    │        CARE: do the need at a home or hub station ──> +age points, +coins
                    v                         │
               AGES 1..5 (income x age) ──Full Grown x4 same──> NEON FUSE ──> neon baby ──ages──> x4 ──> MEGA
                    │                                                                     │
                    └──────── TRADE TABLE (hub, 2 pads, both confirm, 5 s countdown) <─────┘
           INDEX (species x variant)   LEADERBOARD (coins/s · neons · trades)   NURSERY (1 pet ages offline)
```

| # | System | Player-facing job | Must exist at launch? |
|---|---|---|---|
| 1-2 | Profile, currency, income | as [[systems/collection-sim]] §1 rows 1-2 | yes |
| 3-5 | Eggs, hatch, catalogue | as [[systems/pet-egg-hatch]] §1 rows 3-5 | yes (fewer eggs: 2 in zone 1) |
| 6 | Needs | a pet asks for food / bath / sleep / play every 60-90 s while placed at home | yes (this is the toy) |
| 7 | Care stations | where a need is met: 3 at home, 3 in the hub | yes (home 3; hub 3 in week 1 if late) |
| 8 | Ages | 5 stages; each stage raises the pet's income and size | yes |
| 9 | Home | the plot: pedestals, stations, upgrades (more pedestals, faster stations) | yes |
| 10 | Neon / mega fuse | 4 Full Grown same species -> neon baby; 4 full neon -> mega | neon yes; mega week 2 |
| 11 | Trade table | swap pets with another player on the server | **week 1, not day 1** - after save and dupe tests pass (§8) |
| 12 | Nursery | one pet ages while the player is away | yes (the come-back clock of this format) |
| 13 | Index, clocks, codes, daily, live show | as [[systems/pet-egg-hatch]] / [[systems/collection-sim]] | yes |
| 14 | Steal | **no** (**CONFLICT** with [[systems/collection-sim]] §1 row 8, which marks steal + defend "yes, the social friction"; intentional swap to trade, so gate 7 question 7 "does another player change my outcome" rests on trade alone and must be shown in the pitch) - stealing a raised pet is the "children crying" case [ref:roblox-method.md P10] | no |
| 15 | Followers / riding | one lead pet walking or a mount | **no** - engine risk [[systems/pet-egg-hatch]] §3 |
| 16 | Roleplay town, babies, jobs | Adopt Me's family roleplay | no (Adopt Me in Fortnite: D1 7) |
| 17 | Monetization | untradeable passes only | after the gate |

---

## 2. Data model and save budget

Rules as [[systems/collection-sim]] §2 (4 maps, 256 KB per player per map, ids not strings, write on change,
version + migration). What changes: **a growing pet has its own state, so it cannot live in a stack.** Growing pets
are single records (capped); Full Grown pets of one species and variant stack, as in [[systems/pet-egg-hatch]] §2.

```verse
# Structure sketch - verify syntax against the project's Verse digest before use.
pet_record<public> := class<final><persistable>:
    Uid<public>:int = 0           # per-player counter; trade moves the record, receiver assigns a new Uid
    Species<public>:int = 0
    Variant<public>:int = 0       # 0 normal, 1 neon, 2 mega
    Age<public>:int = 0           # 0 baby .. 4 full grown
    AgePoints<public>:int = 0     # points inside the current stage
    Pedestal<public>:int = -1     # -1 = in storage
    NeedId<public>:int = 0        # 0 none, 1 food, 2 bath, 3 sleep, 4 play, 5 swim, 6 camp
    NeedSinceUnix<public>:int = 0
    TradeLockUntil<public>:int = 0  # unix; set after a trade (default 0 = off, see §5)

care_profile<public> := class<final><persistable>:      # map 1 (progress)
    Version<public>:int = 1
    Coins<public>:float = 0.0
    HomeTier<public>:int = 0      # unlocks pedestals and station speed
    PedestalCap<public>:int = 4
    Growing<public>:[]pet_record = array{}        # cap 40 (default)
    Grown<public>:[]pet_stack = array{}           # pet-egg-hatch §2 stacks (Full Grown only)
    NurseryUid<public>:int = -1
    NurseryStartUnix<public>:int = 0
    NextUid<public>:int = 1

care_meta<public> := class<final><persistable>:         # map 2
    Version<public>:int = 1
    IndexBits<public>:[]logic = array{}           # species x variant, as pet-egg-hatch
    TasksDone<public>:int = 0
    NeonsMade<public>:int = 0
    TradesDone<public>:int = 0
    TradeUnlocked<public>:logic = false
```

Budget: 40 growing records x 10 ints + 200 stacks is a few KB; confirm with `FitsInPlayerMap` [ref:fortnite-fit.md
§2]. Do not count needs while the player is offline (Adopt Me ages only through tasks done [web:tryhard-grow]); on
join, clear stale needs and start fresh timers - nothing punishes an absence.

**Trade writes:** both players' map-1 objects are rebuilt and set in **one function with no suspend between the two
sets**; inside one server both profiles are in the same `weak_map` [ref:fortnite-fit.md §2]. Whether a failure
mid-way rolls back both sets (transactional semantics of `<transacts>` on persistable writes) is **(verify in
digest)** - until verified, build the swap so the first write removes, the second adds, and a crash between them
loses a pet rather than duplicating one (DevForum: take from both, save, then credit [web:df-dupe]).

---

## 3. Which device or module carries each system

Rows not listed (session, world ring, collect pad, clocks, codes, daily, leaderboard, feedback, purchases) as
[[systems/collection-sim]] §3; eggs, hatch, index, inventory modal as [[systems/pet-egg-hatch]] §3.

| System | Carried by | Verse needed for | Lesson / limit |
|---|---|---|---|
| Session | Island Settings: **8 players** (default; top of the sim band 4-8 [ref:roblox-method.md P9]), endless, join in progress | - | a trade needs a partner on the server: fuller servers, not bigger ones |
| Pet on its pedestal | parked prop per species, moved onto the pedestal on equip; size per age by scale (verify in digest: scale on a prop transform) | which prop, which scale | no per-tick followers (BSE froze clients) [ref:fortnite-fit.md §4] |
| Need bubble | world icon / text over the pedestal ("HUNGRY") - a Billboard or text prop per pedestal (**(verify)**: [ref:fortnite-fit.md §4] says billboard text was hidden or misplaced in Fortnite and prefers signs as textures - fallback: one icon prop per need (bowl / soap / moon), no text); HUD Message toast only for the first need | need timer per pet | the need is shown where the pet is, not as a HUD list |
| Home care stations | bowl, bath, bed props + **Volume / Trigger** zone each; Button "Feed (3 s)" with interact time; VFX Spawner + Audio Player pre-placed | which pets have this need, age points | one press serves every pet at home with that need (no per-pet walking) |
| Hub care stations | park, pool, campfire as zones in the shared hub: stand 5 s inside (Volume enter / exit) | timer per player in zone | brings players to one spot = trade partners in view [ref:simulator-design.md §4 "players must meet"] |
| Age up | VFX Spawner (pre-placed per pedestal) + Audio Player; HUD Message "Mochi is now a TEEN!"; Accolades on age up (an action, not time) | stage thresholds | parked effects, no runtime spawning (0.3 s hitch) [[systems/collection-sim]] §3 |
| Neon fuse | machine prop in the hub + Button; modal lists only fuse-ready sets; VFX + Audio; neon = same prop + glow VFX on its pedestal | 4 records -> 1, index bit | Adopt Me loses all four into one neon newborn [web:twinfinite-neon]: show the loss and the gain on the confirm |
| Home | own plot in the ring; upgrade tiers are pre-placed hidden props shown on purchase (tycoon pattern [[systems/tycoon]]); Conditional Button for each tier | HomeTier, PedestalCap | no free furniture placement: no persistent player building exists |
| Trade table | two floor pads facing each other at the hub (Volume each); both occupied -> UMG grid for both players with `ui_input_mode.All` [ref:systems/sim-ui-no-cursor.md §3]; leaving a pad cancels | offers, accept state, countdown, swap | a grid needs the cursor modal; it opens only because both stepped on (player action) |
| Trade callout | HUD Message to the two players only; a world board "Last trades" with Player Reference names | trade feed | names only via Player Reference [ref:hud-native.md §2] |
| Nursery | crib prop at home + world text "Ready in 3:12:40"; Trigger to put a pet in / take out | real-time ageing | real-time source from Epic's LEGO template [ref:roblox-method.md P12] (not verified as code) |
| Bond / pet level (alternative) | if ages feel too slow, a PvB-style "BOND n" number per pet [yt:Lhu0CvtcTyw f2] | - | pick ages OR bond, not both |

---

## 4. Verse modules

Keep `sim_profile_store`, `sim_economy`, `sim_clock`, `sim_codes`, `sim_hud`, `sim_admin` from
[[systems/collection-sim]] §4 and `pet_catalogue`, `egg_tables`, `pet_hatch`, `pet_index` from
[[systems/pet-egg-hatch]] §4. Replace `pet_team` / `pet_fuse` with:

| Module | Owns | Listens to | Writes |
|---|---|---|---|
| `care_needs` | need timers per placed pet (one 1 s loop for the island, not per pet), need table per species | 1 s loop, equip / unequip | NeedId, NeedSinceUnix |
| `care_stations` | station -> need mapping, serve all matching pets, task reward | station Buttons, Volume enter / exit | AgePoints, Coins, TasksDone |
| `pet_age` | stage thresholds per rarity, age up, scale + effect | AgePoints changes | Age, record -> stack at Full Grown |
| `pet_home` | pedestals, equip best, home tiers, prop placement | home buttons, inventory modal | Pedestal, HomeTier, PedestalCap |
| `pet_neon` | 4 -> 1 fuse, variant rules, confirm | fuse button + modal | Growing, Grown, IndexBits, NeonsMade |
| `pet_nursery` | one pet, real-time ageing, cap | join, crib trigger | AgePoints, NurseryStartUnix |
| `trade_table` | session per pad pair: offers (<= 4 pets a side), accept flags, 5 s countdown, cancel rules, swap | pad Volumes, modal buttons, player leave | both profiles, TradesDone, TradeLockUntil |

Trade rules in `trade_table` (all from Roblox practice): any change to an offer **un-accepts both** sides; after
both accept a **5 s countdown** in which either can cancel [web:df-tradesafety], [web:creation-trade]; a pet in an
open offer cannot be fused, nursed or deleted; re-check ownership of every offered pet on the server right before the
swap; cancel on leave, death or pad exit; no currency in trades at launch (pets for pets: no price talk, no
coin-for-pet market that invites outside deals). Performance: nothing per tick per pet besides the need timer sum.

---

## 5. Numbers and curves (start values to tune)

Rarity tiers, colours and egg odds as [[systems/collection-sim]] §5 and [[systems/pet-egg-hatch]] §5. Care-specific
values, all **(default)** unless tagged:

**Ages and tasks.** Adopt Me: 6 stages, Common 56 tasks to Full Grown, Legendary 189 [web:tryhard-grow] or 275
(other guides; sources disagree) [web:dotesports-ages]. That pace fits a 6.6-min-session platform poorly; Fortnite
sims run 19-55 min sessions [ref:roblox-method.md §4]. Here: **5 stages**, tasks per stage:

| Rarity | Baby -> Young | -> Teen | -> Adult | -> Full Grown | Total | ~minutes at 1 task / 45 s |
|---|---:|---:|---:|---:|---:|---:|
| Common | 2 | 4 | 6 | 8 | 20 | 15 |
| Uncommon | 3 | 5 | 8 | 10 | 26 | 20 |
| Rare | 4 | 7 | 10 | 14 | 35 | 26 |
| Epic | 5 | 9 | 14 | 20 | 48 | 36 |
| Legendary | 6 | 12 | 18 | 26 | 62 | 47 |
| Mythic | 8 | 15 | 24 | 33 | 80 | 60 |

Several pets with the same need are served by one task, so a full home ages 4-8 pets in parallel.

**Needs:** a placed pet asks every 60-90 s; a home task takes 3 s, a hub task 5 s; each task pays 10-20 s of the
player's current income. Six needs (food, bath, sleep at home; play, swim, camp in the hub). Adopt Me's list for
reference: bored, dirty, hungry, sick, sleepy, thirsty plus camping / pool / school / beach events [web:tryhard-grow].
No "sick" or neglect state: nothing gets worse when ignored, the pet just stops ageing.

**Income by age:** Baby 1.0x, Young 1.5x, Teen 2.0x, Adult 3.0x, Full Grown 4.0x of the species base.
**Variants:** normal 1x, neon 6x, mega 36x - so a full neon (24x) beats the four Full Grown it ate (16x), and it frees
three pedestals. Neon / mega ages through the same 5 stages with the same task counts (Adopt Me does the same
[web:dotesports-ages]); a mega therefore costs 16 grown pets [web:ggrecon-trade].

**Home:** 4 pedestals at start, +1 per tier to 12; tier price x2.2; tier 2 also cuts home task time 3 s -> 2 s.
**Nursery:** 1 pet, +1 age point per 20 min away, cap 8 h (= 24 points); second crib as a home tier, never paid.
**Trade:** unlocks at the first Full Grown pet (~15 min; Adopt Me gates trading behind a short safety quiz, the
"Trade License" [web:ggrecon-trade]; Pet Simulator 99 behind a rebirth [web:esports-ps99]); <= 4 pets a side;
5 s countdown; TradeLockUntil off at launch, turn on (10 min) only if a dupe or scam pattern shows up.
**Clocks:** need timers (seconds), egg rotation 30 min, "Care Rush" 5 min every 15 min (needs x2 often, task rewards
x2; **note** gate 7 group B: it must stay a bonus, never a penalty or a countdown that punishes absence - and it is an extra clock, an offer unless asked), nursery (hours), daily, weekly show with a neon egg drop for everyone present.

---

## 6. First 60 s and first 10 minutes (target)

| Time | Beat | System |
|---|---|---|
| 0-5 s | spawn on the home plot; a free starter egg on the crib: "Hatch!" | hatch |
| 5-10 s | 0.8 s class-A hatch ([[reveal-choreography]] §2.1), baby pet on pedestal 1; bubble "HUNGRY" over it within 3 s | needs |
| 10-20 s | bowl next to the pedestal: "Feed (3 s)"; coins fly; +1 age point | care station |
| 20-50 s | bubble "SLEEPY" -> bed; **age up to YOUNG** (glow, size step, sound) inside 60 s | age |
| 1-3 min | first Basic Egg; two pets ask for the same need, one press serves both | eggs, care |
| 3-5 min | first hub need ("PLAY"): walk to the park, other players and their glowing neons in view; trade table seen | hub stations |
| 5-8 min | home tier 1 (+1 pedestal); first Care Rush starts | home, clock |
| ~15 min | first Full Grown; "TRADE unlocked" toast; fuse machine shows "1/4 for NEON" | age, neon, trade |
| leaving | visible: nursery "Ready in 7:59:00", next egg rotation, 2/4 for neon, admin show countdown | come-back |

No tutorial panel; the need bubble is the tutorial (one Tracker line at most, "Raise a pet to TEEN").

---

## 7. Screen and world

HUD budget and slots as [[systems/collection-sim]] §7 and [[systems/pet-egg-hatch]] §7 (<= 8 groups, centre free).
Changes:
- **bottom-right:** boost timers + the Care Rush panel as ONE group; no pet-needs list on the HUD - needs live over
  the pets. PvB shows 5 boost timers top-left and an event console [yt:Lhu0CvtcTyw f2]: one panel, not two.
- **bottom-centre bar:** Pets, Index, Eggs, Home, (Trade appears when unlocked) - grows with progress, as
  MONSTER COLLECTION and PvB's labelled bar (WEAPONS / BRAINROTS / PETS / EGGS / POTIONS) [yt:Lhu0CvtcTyw f1].
- **top-right leaderboard:** coins/s · neons · trades (GROW's "trades received" column [ref:brainrot_sims.md §6]).
- **World:** per pet "Mochi · TEEN · 3/9 · $1.2K/s" (<= 4 lines; **CONFLICT** with [ref:fortnite-fit.md §4] - live numbers as world text only "where they pay (one clock)", names cannot be drawn as own world text; **(verify)** or show age as prop size + icon and income on the inventory modal); need bubble; neon glow; nursery and egg countdowns
  on boards; the trade table under a big sign in the hub.
- **Trade state:** the modal fills the centre for both players; everything else hides to <= 4 groups
  [ref:hud-budget.md]. Each card shows species, age, variant, rarity colour and income/s - the honest value hint
  (Adopt Me players look values up on outside sites [web:ggrecon-trade]; show what the pet does instead).

---

## 8. Build order and tests

1. **Toy on a private code:** starter egg, 6 species, 3 home stations, 5 ages, pedestals, save / load.
   Test: first age up < 60 s after spawn; 5 testers age a pet to TEEN within 5 min without help.
2. **Pace:** stopwatch a Common to Full Grown (target 15 min) and a Legendary (45-50 min); no 90 s gap without a need.
3. **Neon fuse + index + home tiers.** Test: the confirm states "4 Full Grown -> 1 NEON baby"; index bit set.
4. **Nursery + clocks.** Test: rejoin after 2 h shows +6 age points; two clocks visible at minute 20.
5. **Trade table, 2 testers then 8:** swap 1:1 and 4:4; change an offer during the countdown (both un-accept);
   leave / die / step off during the countdown (cancel, nothing moves); full storage on the receiver (refuse before
   the countdown); rejoin both after a trade (pets where they should be, none twice). 50 scripted trades, then a
   pet count per player before = after. **Ship trade only when all pass.**
6. **Look slice, HUD pass, screenshot review** (gates 8, 4, 9).
7. **Launch** with 30+ species x normal / neon, trade on in week 1. **Gate after launch (days 1-3):** D1 >= 40 % and
   >= 2.0 sessions per player per day (as collection-sim), else fix the come-back layer (nursery, Care Rush, egg
   rotation, show) before content. Trade health: the leaderboard trades column moves on most servers by day 3;
   if not, the partner density or the unlock is wrong, not the feature count.

---

## 9. Money within Epic's rules

As [[systems/collection-sim]] §9 and [[systems/pet-egg-hatch]] §9 (no paid eggs, nothing near a luck spin). Trading
adds one hard line: **nothing bought with V-Bucks may become tradeable value.** Gifting purchases between players is
not possible on Fortnite [ref:fortnite-fit.md §5], and a paid item that converts into a tradeable pet would be the same
thing by the back door (verify against the rules text). So:
- fine: x2 coins, +1 nursery crib, faster station animation, cosmetic pedestal / home skins, a name tag - all bound
  to the buyer, never shown in a trade window;
- never at launch: paid age potions (they turn V-Bucks into older, tradeable pets; Adopt Me's own age potions cannot
  be traded [web:tryhard-grow]), paid neon, paid eggs, a paid "trade pass", coins in trades;
- never: anything that values pets in real money, links to outside value sites, rewards for likes.
Whether Epic restricts player-to-player trading of earned items at all was not found in the references (verify).

---

## 10. Where the one new word goes

Keep the skeleton (eggs -> pets that earn -> care raises them -> fuse -> trade -> clocks -> show). Own:
- **the creatures and their ages** (own species, own stage names and looks; not Adopt Me's Newborn ... Full Grown,
  not its neon / mega naming if the owner wants distance - "glow" and "radiant" work);
- **the needs** (a theme makes them: space pets need fuel, oxygen, stars; ocean pets need currents);
- **the hub stations** - the one place the server meets;
- **the event identity (an offer, not part of the build - scope trace: [owner: not asked]):** "Night Shift" as the weekly event - a 10-minute horror-tinted care rush in a dark hub,
  the one honest use of the care-horror traffic (BOBBY'S DAYCARE 39K a day, D1 11) inside a format that keeps players.
Title shape: `RAISE <OWN NOUN>` or `<OWN NOUN> DAYCARE`, 2-4 words; never "Adopt", "Trade" or "Trading" as the hook
(none of those titles has 1,000 players a day [api]).

---

## 11. Open points

- No Fortnite island of this exact shape was measured: the verdict rests on adjacent retainers (GROW, MONSTER
  COLLECTION, PvB at 465 players a day) and on the failure of trade- / adopt-named islands. Prototype and gate.
- PvB's "BOND" level and GROW's trade flow were seen in frames only; how they work (trade UI, unlocks) was not watched.
- Transactional rollback of two persistable writes in one Verse function: (verify in digest) before trade ships.
- Prop scaling per age and glow per variant on parked props: (verify in digest); fallback is one prop per age.
- Epic's rule text on player-to-player trading and on purchases turning into tradeable value: not read (login wall).
- Adopt Me task counts differ between guides (Legendary 189 vs 275); only the shape is used here.

**Web sources:** [web:tryhard-grow] tryhardguides.com/how-to-grow-pets-in-adopt-me (fetched: stages, tasks per
rarity, needs, age potions untradeable) · [web:dotesports-ages] dotesports.com/roblox/news/all-roblox-adopt-me-pet-ages-and-levels
(search summary) · [web:twinfinite-neon] twinfinite.net/roblox/how-to-make-neon-pet-adopt-me (search summary: 4 Full
Grown -> 1 neon newborn) · [web:ggrecon-trade] ggrecon.com/guides/adopt-me-trading-for-beginners-need-to-knows-before-you-offer
(fetched: Trade License quiz, both confirm, mega = 16 pets, outside value site) · [web:am-record]
playadopt.me/news/cute-pet-collecting-roblox-game-adopt-me-sets-new-record · [web:wiki-am] en.wikipedia.org/wiki/Adopt_Me!
(search summary) · [web:rowatcher-am] rowatcher.com/games/383310974 (fetched, figures inconsistent) · [web:esports-ps99]
esports.gg/guides/roblox/how-to-trade-in-pet-sim-99 (search summary: booths, rebirth unlock) · [web:df-tradesafety]
devforum.roblox.com/t/trade-system-safety/2069970 · [web:df-dupe] devforum.roblox.com/t/preventing-duping-methods-in-trading/2688896 ·
[web:creation-trade] creation.dev/blog/roblox-trading-system-design (DevForum and creation.dev: search summaries).
Frames: `v3/frames/sys_pet-care-trade/` (Lhu0CvtcTyw = PETS VS BRAINROTS, jgF9R24vNo4 = Ride A Pet codes short).

---

## Verification (skeptic, 2026-12-03)

- **checked:** 14 island rows and 6 title-word rows re-run with `fn_platform.py island/find/words` (all up/d, min/player, sessions, D1 / D7, trend match); ages table sums and minutes (45 s per task), neon 24x vs 16x, nursery 24 points and 2 h = 6 points recomputed; 10 strong claims: 4 maps x 256 KB and `FitsInPlayerMap` (backed, fortnite-fit / tycoon.md), Roblox session 6.6 min and Fortnite sims 19-55 min (roblox-method §4, backed), `ui_input_mode.All` for grids (sim-ui-no-cursor, backed), no gifting on Fortnite (fortnite-fit §5, backed), 0.3 s hitch for runtime spawns (collection-sim §3, backed), Player Reference for names (hud-native, backed), LEGO template real-time source (roblox-method P12, backed), billboard / world text (CONFLICT, now marked), Adopt Me CCU peaks (not in references, now marked), SKILL gates (HUD <= 8 groups, centre free, no paid steals / wheels, no unasked extras).
- **corrected:** need-bubble / world-text lines marked (verify) with the fortnite-fit §4 conflict; Adopt Me CCU figures demoted to (verify); steal vs collection-sim row 8 conflict noted; Care Rush marked as extra clock, bonus only; "Night Shift" marked as offer, not part of the build. No island number was wrong.
- **marked (verify / not backed):** transactional rollback of persistable writes; prop scale per age; PvB BOND and 5 boost timers (frames not in the reference folder); Epic rules on player trading; Adopt Me CCU; "care islands all horror" (only the top ones were looked at).
- **trust:** medium-high - numbers solid, Verse and UI claims are structure only.
