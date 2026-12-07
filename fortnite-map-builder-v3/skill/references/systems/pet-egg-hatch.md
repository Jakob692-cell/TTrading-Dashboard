# System blueprint: the pet / egg hatching simulator in Fortnite

> **Read when:** a pet sim, an egg / hatch / roll sim, a "fuse your monsters" or "collect them all" pet game is pitched
> or built - after gates 1-3 (`SKILL.md`), together with gate 7 ([[roblox-method]]). This file covers only what
> differs from the base architecture in [[systems/collection-sim]] (profile, economy tick, clocks, codes, HUD ring,
> live show): **eggs as the source, hatch odds, pets that boost, fuse / variants, the index**. The why and the leader
> numbers are in [[formats/brainrot_sims]]; Fortnite fit in [[fortnite-fit]]. How an egg and its reveal look:
> [[object-design]] §2.2, §3; the reveal itself (timelines, keys, sounds, HUD, repeat / skip / multi / auto, Verse):
> [[reveal-choreography]]; reveal lengths: the one rule of [[game-feel-rules]] §3.
>
> **Every egg or hatch answer states the money line once** (§9, [[systems/sim-monetization]] §9): a paid egg is a
> paid random item - odds shown at the stand before purchase, `PaidRandomItem`, blocked for restricted players,
> nothing paid near a luck spin or wheel (rule 4.4.15); better sell passes, not eggs.
>
> Status: written 2026-12-03 from the Epic API snapshot of 23-29 Nov 2026 [api], the v3 references, 6 frames of
> MONSTER COLLECTION and Roblox guides (sources at the end). Numbers tagged **(default)** are starting values to tune
> on a private code. Verse here is structure, not compiled code; names marked (verify in digest) were not seen in the
> references.

---

## 0. The one thing to understand first

**Yes, the pet sim retains on Fortnite - but only when the hatched pet goes on working for the player.** Eggs as a
one-off prize at the end of a run do not. The split, with D1 >= 30 and >= 1.8 sessions per player per day as the bar
[api, 23-29 Nov 2026]:

| Island | up/d | min/player | sessions/day | D1 / D7 | What the egg / pet does |
|---|---:|---:|---:|---|---|
| MONSTER COLLECTION 🎲 9597-0931-6909 | 29,690 | 135.5 | **2.80** | **63 / 50** | roll / hatch with 1/N odds, pets follow and boost, fuse machine, index, stages to buy, admin event; no steal seen |
| Steal An Egg 6898-9449-5160 | 140,245 | 56.5 | **2.32** | **46 / 32** | stolen egg hatches on a timer (1 m 14 s to 1 h 15 m) into a pet that earns in the base |
| Be an Egg 5493-3346-9368 | 5,302 | 62.3 | 2.43 | 38 / **8** | passes the bar on day 1, collapses by day 7 (gameplay not seen) |
| Ride A Pet 1534-2630-5203 | 4,298 | 43.9 | 1.86 | 32 / 12 | borderline (gameplay not seen) |
| Break The Egg 8440-2283-1538 | 6,737 | 54.8 | 1.76 | 36 / 13 | leaders' HUD skeleton without their rhythm [[formats/brainrot_sims]] §11 |
| 🐶 PET HEROES ADVENTURE 8039-8238-9814 | 11,172 | 63.5 | 1.29 | 29 / 37 | adventure with pets and a coin hunt (D7 > D1: small returning cohort, trend x3.65) |
| PET SHOP TYCOON 1228-7329-7095 | 17,962 | 46.7 | 1.37 | 15 / 6 | tycoon skin, fading (trend x0.29) |
| Sprite Garden ("Epic" unverified: the API row gives no creator) 4220-9404-7987 | 39,614 | 11.1 | 1.21 | 14 / 9 | collect sprites, no economy behind it |
| "<verb> for eggs" group (19 islands) | - | 27.7 | 1.2 | median 10 / 2 | egg is the run's prize, not an inhabitant of a base |

Title words [api]: "egg" 29 islands with >= 1,000 players a day, median D1 12; "hatch" and "fuse" have **zero** islands
at >= 1,000; "pet" 4 (one is a 1v1 map). The word sells nothing; the loop behind it does.

What the two retainers have and the rest do not:
1. **The pet is capital, not a trophy**: it earns per second or multiplies coins / luck, so every hatch changes the
   next minute [ref:brainrot_sims.md §4, §11 point 1].
2. **Two axes of rarity**: species tier x variant (MONSTER COLLECTION's fuse machine with BONUS signs; Steal An Egg's
   mutations) [yt:dWKgZ3UxJos f2], [ref:brainrot_sims.md §4].
3. **The odds are on the object**: "1/22.1Sx", "1/5.6Sp" float over each monster; a world board lists the pool and
   "monster change in 0:30:19" [yt:dWKgZ3UxJos f1,f2], [ref:brainrot_sims.md §4].
4. **Clocks at every horizon**: hatch timers that finish while away (Steal An Egg), pool rotation ~30 min, a world
   countdown "Admin Event starts in 00d 04h 27m" and a BOSS EVENT portal (MONSTER COLLECTION) [yt:3Pv5FuHogmg f1,f3].
5. **A creator-run event**: MONSTER COLLECTION's peak CCU (38,773) sits above its mean daily players [api]; its admin
   stream drew 34.8K views [ref:brainrot_sims.md §10].

**One-sentence shape** (gate 1): *"Hatch <own creatures>, equip the best, they boost you - fuse them into rarer ones."*
Steal is **optional** here (MONSTER COLLECTION retains without it); status comes from what others see: rare pets on
display, server-wide hatch callouts, the leaderboard [ref:roblox-method.md P8]. Never port Pet Simulator, MONSTER
COLLECTION or Steal An Egg 1:1 (rule 1.6, and the owner's BSE port ended at FFS 5 [ref:fortnite-fit.md §7]).

---

## 1. System map

```
         CLOCKS (pool rotation 30 min · incubator timers · boss / admin event · daily gift)
            v                         v                                  v
 COINS ──buy──> EGG STAND ──hatch (instant)──> PET INVENTORY ──equip──> EQUIPPED TEAM (boosts: coins, luck, speed)
   ^       ^      │                                 │   │                      │
   │       │      └─buy rare egg─> INCUBATOR (real-time timer, finishes offline) ──> hatch
   │       │                                        │   └─3-5 same─> FUSE MACHINE ──> gold / rainbow variant
   │       └── STAGES / ZONES (buy the next gate: better eggs)                         │
   └── EARN: display pedestals at home ($/s) + breakables in zones (pickaxe) <──────────┘
                     INDEX (species x variant, milestone rewards)   REBIRTH (keep pets, reset coins)
```

| # | System | Player-facing job | Must exist at launch? |
|---|---|---|---|
| 1-2 | Profile, currency, income | as [[systems/collection-sim]] §1 rows 1-2 | yes |
| 3 | Egg stands + egg tables | where pets come from; price, odds list per egg | yes (3 eggs in zone 1, 2 per later zone) |
| 4 | Hatch moment | the class timeline of [[reveal-choreography]] §2.1: stand free at 0.8 / 1.3 / 1.35 s (Common-Uncommon / Rare-Epic / Legendary-Mythic; the egg regrows after the walk, next hatch at 1.42 / 1.92 / 2.17 s), 2.8 s only for 1-in-10K+ ([[game-feel-rules]] §3 caps) | yes (it is the toy) |
| 5 | Pet catalogue + rarity | species, tier, boost values | yes (6+ tiers, 24+ species) |
| 6 | Inventory + storage cap | own, sort, delete / sell for coins | yes (cap visible: "37/50") |
| 7 | Equip team + boosts | the best N pets multiply coins / luck | yes (auto-equip best) |
| 8 | Display pedestals (home) | pets standing at home earn $/s and are seen | yes (this is the "base" of this sim) |
| 9 | Stages / zones | buy the next gate, better eggs | yes (zone 2 at 5-8 min) |
| 10 | Incubators (timed eggs) | rare eggs that finish later, also offline | week 1 (launch with 2 slots if ready) |
| 11 | Fuse / variants | 3-5 same -> gold -> rainbow | yes (the second axis; cheap to build) |
| 12 | Luck, pity, multi-hatch, auto-hatch | odds up, guaranteed tier, faster hatching | luck + pity yes; multi / auto week 1 |
| 13 | Index | species x variant book, milestone rewards | yes (the long goal from minute one) |
| 14 | Rebirth | reset coins, keep pets, permanent multiplier | yes (shown; reachable in session 1-2) |
| 15 | Clocks, events, live show, codes, daily | as [[systems/collection-sim]] §1 rows 13-16 | yes |
| 16 | Steal eggs (optional variant) | only if the pitch is a steal game | no - see §10 |
| 17 | Followers | 1 lead pet walking behind the player | **no** - engine risk (§3), test first |
| 18 | Monetization | passes, not eggs | after the gate |

---

## 2. Data model and save budget

Same rules as [[systems/collection-sim]] §2 (4 maps, 256 KB per player per map, ids not strings, write on change,
version + migration). What changes: **pets are stacks, eggs in incubators carry a finish time, the index has two
dimensions.**

```verse
# Structure sketch - verify syntax against the project's Verse digest before use.
pet_stack<public> := class<final><persistable>:
    Species<public>:int = 0       # catalogue row
    Variant<public>:int = 0       # 0 normal, 1 gold, 2 rainbow, 3+ event
    Count<public>:int = 0
    Locked<public>:logic = false  # protected from fuse / delete

incubator_slot<public> := class<final><persistable>:
    EggId<public>:int = -1        # -1 = empty
    ReadyUnix<public>:int = 0     # real time; hatches offline

pet_profile<public> := class<final><persistable>:      # map 1 (progress, as collection-sim)
    Version<public>:int = 1
    Coins<public>:float = 0.0
    Gems<public>:float = 0.0      # second currency, from fuse / index / dailies only
    Stage<public>:int = 1
    Rebirths<public>:int = 0
    StorageCap<public>:int = 50
    EquipCap<public>:int = 3
    Pets<public>:[]pet_stack = array{}
    Equipped<public>:[]int = array{}          # indices into Pets
    Incubators<public>:[]incubator_slot = array{}
    Pity<public>:[]int = array{}              # per egg line: hatches since last Legendary+

pet_meta<public> := class<final><persistable>:         # map 2
    Version<public>:int = 1
    IndexBits<public>:[]logic = array{}       # Species * VariantCount + Variant
    IndexClaimed<public>:[]int = array{}      # milestone ids
    TotalHatched<public>:int = 0
    RarestHatch<public>:int = 0               # for the "best pull" board
```

Budget check: 200 stacks x 4 numbers + 300 index bits is a few KB (fine); confirm with `FitsInPlayerMap`
[ref:fortnite-fit.md §2]. Stacks, never one record per pet: Pet Simulator players own hundreds to thousands of pets
[web:ps99-slots]. Store counts per (species, variant) and let the inventory UI expand them.

---

## 3. Which device or module carries each system

Rows not listed (session, world ring, collect pad, clocks, codes, daily, leaderboard, feedback, purchases) as
[[systems/collection-sim]] §3.

| System | Carried by | Verse needed for | Lesson / limit |
|---|---|---|---|
| Egg stand | a stand prop + Button (interact "Hatch 1 - 250") or Conditional Button; odds board as world text above the stand | price check, weighted roll, pity | world odds board ("Common 60 % ... 1/1,000") like MONSTER COLLECTION's pool board [yt:dWKgZ3UxJos f1] |
| Hatch moment | egg prop at the stand, **VFX Spawner** + **Audio Player** pre-placed per stand, the plinth ring as the stand's one tier light (`M_TierLight`), 4 pre-cut shell pieces, a pooled Reveal prop; HUD Message for the name ([[reveal-choreography]] §3.6 device list) | which effect per tier: [[reveal-choreography]] §2.1 | native "chest opening" is already the hatch [ref:roblox-method.md §2 table]; no full-screen cutscene; parked effects, no runtime spawning |
| Server callout | HUD Message to all for Legendary+ ("X hatched a MYTHIC!") | tier check | status visible to strangers [ref:roblox-method.md P8] |
| Pet inventory / equip | a stall or hotbar item opens a centred modal (cards, lock, delete, "Equip best") | stacks, sort, auto-equip | menu only on purpose; auto-equip best by default [web:ps99-slots], [ref:simulator-design.md §2] |
| Equipped team (visual) | **pedestals around the player's home plot** show the equipped pets as parked props; one shared vault of hidden props per species | which prop goes where | no per-tick followers: BSE needed `SetGlobalTransform` per tick and froze clients; `SetOrigin` was not drawn [ref:fortnite-fit.md §4] |
| Lead follower (optional) | one prop per player following with a 0.25-0.5 s step (guess) | follow loop | counts as C4 = 1 [ref:fortnite-fit.md §6]; MONSTER COLLECTION shows 10+ followers per player [yt:dWKgZ3UxJos f1] - its method is unknown, measure before copying |
| Display earning | Trigger on the home collect pad; pedestal prop + floor text "$/s" | per-pet income sum | as collection-sim collect pad |
| Breakables (zone verb) | coin piles / crates as props the pickaxe hits; Prop Manipulator damaged event (verify in digest) | coin drop x team multiplier | native verb (pickaxe) beats a menu; "PICKAXE TO SPEED UP!" over a timed pack is a seen pattern [ref:hud-budget.md (d)] |
| Incubator | nest prop + world text "Ready in 12:40" / "Ready!"; Trigger to claim | real-time finish, offline hatch | real-time source from Epic's LEGO template [ref:roblox-method.md P12] |
| Fuse machine | machine prop + Button; modal to pick the stack; VFX + Audio | rule check, always-succeeds result | MONSTER COLLECTION has a FUSE stall in the hub [yt:3Pv5FuHogmg f1] |
| Stages | gate prop with world text "Stage 2 - 600" + Button / Conditional Button; Barrier until bought | stage unlock, saved | MONSTER COLLECTION: ring gate "Stage2 600", corridor stages up to "Stage28" [yt:3Pv5FuHogmg f3], [yt:dWKgZ3UxJos f2] |
| Index | hotbar book / stall, modal grid; world board "INDEX 41 / 96" via Billboard | bits, milestones | hotbar Index button on both retainers [ref:brainrot_sims.md §9] |
| Quest line (early) | Tracker device ("Use your Rare Roll Ticket") | step advance | MONSTER COLLECTION shows one quest box top-left for a new player [yt:3Pv5FuHogmg f2] |
| Boss event | portal prop + Teleporter to an arena; Creature Spawner / Guard for the boss | event schedule, damage share | <= 30 NPCs alive [ref:fortnite-fit.md §3 row 25]; pets add damage as a number, not as bodies |

---

## 4. Verse modules

Keep `sim_profile_store`, `sim_economy`, `sim_clock`, `sim_codes`, `sim_hud`, `sim_admin` from
[[systems/collection-sim]] §4. Replace `sim_source` / `sim_base` / `sim_steal` with:

| Module | Owns | Listens to | Writes |
|---|---|---|---|
| `pet_catalogue` | species rows: id, name, tier, boost type + value, prop id, egg membership | - | - (content of each update) |
| `egg_tables` | per egg: price, weighted rows, pity line, shown odds text (generated from the same weights) | - | - |
| `pet_hatch` | roll (luck, pity, event multiplier), multi-hatch, auto-hatch while inside the stand zone (reveal playback, multi stagger and auto cycle: `reveal.verse`, [[reveal-choreography]] §4-5) | stand buttons, zone enter / leave | Pets, Pity, TotalHatched, IndexBits |
| `pet_incubator` | timed eggs, offline completion, claim | join, incubator triggers | Incubators, Pets |
| `pet_team` | equip / auto-equip, boost sums (coins, luck, speed), pedestal visuals | inventory changes | Equipped; boost values for `sim_economy` |
| `pet_fuse` | fuse rules, variant up, locks | fuse button + modal | Pets, IndexBits |
| `pet_index` | completion %, milestones, rewards | IndexBits changes | IndexClaimed, Gems |
| `pet_stage` | stage gates, egg availability per stage | gate buttons | Stage |
| `pet_boss` (week 2+) | boss HP from team power, rewards | event start | Coins, event eggs |

Roll rule: one `GetRandomFloat(0.0, TotalWeight)` (verify in digest) per egg on the server, the effect plays
after the result [web:devforum-873006]. Shown odds = weight / total, rounded, summing to 100 %; luck multiplies the
weights of Rare+ and renormalizes - never shows odds that sum above 100 % the way some Roblox games do
[web:devforum-3253448]. Performance: pedestal visuals change only on equip; no per-pet loops.

---

## 5. Numbers and curves (start values to tune)

Rarity tiers and colours: as [[systems/collection-sim]] §5. Pet-specific values, all **(default)**:

**Eggs** (zone 1 shown; each later zone x5-8 price):

| Egg | Price | Odds Common / Uncommon / Rare / Epic / Legendary / Mythic | Hatch |
|---|---|---|---|
| Starter (free once at spawn) | 0 | guaranteed Uncommon | instant |
| Basic Egg | 50 coins | 60 / 25 / 10 / 4 / 0.9 / 0.1 % | instant; reveal by class ([[reveal-choreography]]: 0.8 / 1.3 / 1.35 s) |
| Spotted Egg | 400 | 45 / 30 / 16 / 7 / 1.8 / 0.2 % | instant |
| Nest Egg (incubator) | 2,500 | 0 / 40 / 35 / 18 / 6 / 1 % | 5 min (first), later 1-8 h |
| Event Egg | event currency | event species only, top tier 1/1,000-1/10,000 | 20 min - 2 h |

Egg price = 30-60 s of the player's current income at that stage, so the next hatch is always close
[ref:simulator-design.md §1 cheap early buys]. Reference points: Roblox Steal an Egg's top tier is 1/12,500, its stock
resets every 5 min, luck x2 at the top of each hour [web:ath-sae]; Bubble Gum Simulator INFINITY puts secrets at
1/50M-1/2B [web:sk-bgsi] (verify) - tiny odds need multi-hatch and luck stacking to be reachable; start with 1/1,000-1/10,000.

**Pity:** Legendary+ guaranteed after 120 hatches of one egg line, counter shown on the stand ("Pity 87/120")
[ref:simulator-design.md §4]; guides describe 100 as the common Roblox value [web:devforum-873006] (verify, page not opened). The 120 is our default, not from a reference.

**Pet boosts:** coins multiplier per pet: Common +5 %, Uncommon +15 %, Rare +40 %, Epic +120 %, Legendary +400 %,
Mythic +1,500 %; equipped boosts add, then multiply with rebirth. Display income per pet at home = 1 / 3 / 10 / 35 /
150 / 800 x base (collection-sim ladder).

**Variants (fuse):** normal 1.0x, gold 1.25x, rainbow 1.5x (Pet Simulator 99: rainbow ~20 % over gold, ~50 % over
normal [web:twinfinite-rainbow] (verify, page returned 403)). Fuse 5 same -> 1 gold, 5 gold -> 1 rainbow, **always succeeds** (Pet Simulator X's
Golden / Rainbow machines could fail and eat the pets, 13 % chance quoted for rainbow [web:pgg-psx-rainbow] (verify, 403) - do not
copy the loss). Cost: coins only, ~2 min of income.

**Slots:** equip 3 -> 8 (Pet Simulator 99: 3 -> 10 [web:ps99-slots] (verify)); storage 50 -> 200 (+25 per upgrade, price x2);
incubators 2 -> 6; multi-hatch 1 -> 3 -> 8 (Pet Simulator 99 sells extra hatch slots [web:tryhard-multi]).

**Stages:** stage 2 at 5-8 min, stage 3 at 15-25 min, then every 20-40 min [ref:simulator-design.md §1];
MONSTER COLLECTION's stage 2 gate reads 600 [yt:3Pv5FuHogmg f3].

**Rebirth:** keeps pets and index, resets coins and stage; +50 % coins per rebirth; first at ~40 min.

**Index milestones:** rewards at 10 / 25 / 50 / 75 / 100 % of species (gems, an equip slot, a title, a rainbow egg).
Pet Simulator 99 opens index rewards at the third rebirth [web:pgg-ps99-daycare] (verify, 403 source); here from minute one.

**Clocks:** egg pool / featured egg rotates every 30 min (MONSTER COLLECTION reading 0:30:19 [ref:brainrot_sims.md §7]);
luck event 10-15 min every hour; boss event every 2-4 h; admin show weekly; incubators set the personal horizon.

---

## 6. First 60 s and first 10 minutes (target)

| Time | Beat | System |
|---|---|---|
| 0-5 s | spawn on the home plot, one free Starter Egg on the nest in front: "Hatch!" | hatch |
| 5-10 s | the 0.8 s class-A hatch (guaranteed Uncommon: no tell, no climb; the green creature and its pop + tick sound say the tier), pet appears on pedestal 1 (pedestal pets idle-bob and hop 20 cm / 250 ms on every collect), auto-equipped; "+15 % coins" floats | hatch, team |
| 10-30 s | three coin piles between home and the Basic Egg stand; pickaxe them, coins fly to the HUD | breakables |
| 30-60 s | first Basic Egg (50); second pet on pedestal 2; first collect at the home pad | stands, display |
| 1-3 min | 4-6 more hatches; pity counter seen on the stand; someone's MYTHIC callout on screen | luck, callout |
| 3-5 min | first 5-of-a-kind: fuse machine glows "FUSE READY"; first gold pet | fuse |
| 5-8 min | Stage 2 gate affordable; Spotted Egg; first Nest Egg into an incubator ("Ready in 5:00") | stage, incubator |
| 8-10 min | luck event starts (x2 for 5 min); index board passes 10 % -> gems | clock, index |
| leaving | visible: incubator "Ready in 1:12:40", next egg rotation 14 min, admin event countdown, index 18/96 | come-back |

No tutorial panel; one Tracker line at most ("Hatch 5 pets") [yt:3Pv5FuHogmg f2], [ref:simulator-design.md §2].

---

## 7. Screen and world

HUD budget and slots as [[systems/collection-sim]] §7 (<= 8 groups, centre free). Changes:
- **bottom-left:** coins (hero number), gems, luck stat - MONSTER COLLECTION shows 3 currency rows there (coins, gems, luck clover; frame f1)
  [yt:dWKgZ3UxJos f1]; keep it to 2-3.
- **bottom-centre:** a labelled bar navigated with the bumpers (Index, Pets, Hatch-auto toggle, Upgrade, Shop,
  Rebirth) that **grows with progress**: MONSTER COLLECTION shows 3 buttons to a new player (Index, BackPack, Roll
  "OFF") and 7 late [yt:3Pv5FuHogmg f2], [yt:dWKgZ3UxJos f1]. Roll-ticket counters go into this same group, not a new one.
- **Count (gate 4):** top-centre logo, top-left event, top-right leaderboard, middle-left key hints, bottom-left currencies,
  bottom-centre bar, bottom-right = 7 groups; the boost timers and the event panel share bottom-right as ONE group (8 max).
  Never add the roll-ticket or pity counter as a 9th HUD group: pity lives on the stand as world text.
- **bottom-right:** potion / boost timers (MONSTER COLLECTION: two potions 28:01 / 38:17) and the event panel
  ("luck x1000, bonus 27 %") only while an event runs [yt:3Pv5FuHogmg f2], [yt:dWKgZ3UxJos f2].
- **World:** odds over every egg and pet ("1/22.1Sx"), equipped boosts as floating clovers ("2X / 4X / 8X"), stage
  gates with price, a giant world countdown for the admin event, DAILY GIFT box and community board in the hub
  [yt:dWKgZ3UxJos f1], [yt:3Pv5FuHogmg f1,f3].
- **Hatch state:** during a hatch drop to egg + result line (<= 4 groups), as Steal An Egg does while carrying
  [ref:brainrot_sims.md §6].

---

## 8. Build order and tests

1. **Toy on a private code:** one stand, 3 eggs, 12 species, the hatch reveal, auto-equip, pedestals, save / load.
   Test: first hatch <= 10 s after spawn; 10 testers hatch 5+ pets in the first 2 minutes.
2. **Odds audit:** 100,000 simulated rolls per egg in a debug button; observed rates within +-5 % (relative) of the
   shown odds; pity fires at the stated count; luck never pushes shown odds past 100 %.
3. **Fuse + index + storage.** Test: first fuse within 5 min; storage full message names the fix (delete / upgrade).
4. **Stages, incubators, offline.** Test: rejoin after 2 h hatches the incubator egg with a welcome-back line.
5. **Clocks** (rotation, luck event, boss, admin board). Test: at minute 20 two clocks visible, one under 15 min.
6. **Follower spike (optional):** 1 lead pet per player, 8 players, Low settings, 15 min. Pass = no client freeze,
   no frame drop > 10 % vs off; otherwise ship pedestals only.
7. **Look slice, HUD pass, screenshot review** (gates 8, 4, 9).
8. **Launch** with 40+ species x 3 variants, 3 stages, first admin show scheduled. **Gate after launch (days 1-3):**
   D1 >= 40 % and >= 2.0 sessions per player per day (the two retainers: 46-63 / 2.3-2.8 [api]), else fix the
   come-back layer (incubator timers, rotation, events) before adding species. Then content as data rows: a new egg +
   6-8 species every few days.

---

## 9. Money within Epic's rules

As [[systems/collection-sim]] §9, plus the egg-specific line: **do not sell eggs for V-Bucks.** A paid egg is a paid
random item: item list with percentages, `PaidRandomItem` flag, blocked for restricted players, and nothing paid near
a luck spin (rule 4.4.15) [ref:roblox-method.md §6], [ref:fortnite-fit.md §5]. Sell what MONSTER COLLECTION sells
instead - permanent passes, no randomness: coins x2 (250 V), auto-collect (100 V), a fixed item pack (150 V), drop
rate x2 (400 V), welcome-back reward x2 (200 V) [yt:dWKgZ3UxJos f3]. Here: x2 coins, +1 equip slot, +2 incubators,
auto-hatch pass, cosmetic pedestal skins (no "faster hatch animation": repeat and skip are free, [[reveal-choreography]] §4). Paid luck boosts touch odds: do NOT sell them at launch (conflicts with collection-sim §9 "nothing paid near a luck spin";
whether a hatch counts as a luck spin under rule 4.4.15 is (verify)); if added later, flag "Consequential to Gameplay". Monetize after the gate passes.

---

## 10. Where the one new word goes

Keep the skeleton (eggs -> pets that work -> fuse -> index -> clocks -> live show). Own:
- **the creatures and the egg identity** (own species, own egg looks; the owner makes or commissions the art; no
  Pokemon-like, no brainrot, no Pet Simulator species);
- **the zone verb** that earns the coins: pickaxe breakables (default), fishing with the native rod, or a jump course
  per stage - one verb, native [ref:fortnite-fit.md §1];
- **the second axis**: gold / rainbow is the safe default; a theme word (elements, sizes, "mutation weather") is the
  hook;
- **optional steal variant:** if the pitch is "steal eggs", take the whole steal layer from [[systems/collection-sim]]
  §3 / §5 and hatch on a timer at home as Steal An Egg does - that is a different format with its own leaders.

Title shape: `<VERB> <OWN NOUN>` or `<OWN NOUN> COLLECTION`, 2-4 words; avoid "for eggs" (the group sits at D1 10 [api]).

---

## 11. Open points

- How MONSTER COLLECTION moves 10+ followers per player without freezing clients is not known; measure before
  promising followers (BSE failed exactly there).
- MONSTER COLLECTION's income source (stages, food drops - its shop sells "food drop x2") and whether it has a home
  plot were not seen in 6 frames; a gameplay stopwatch on PC is needed.
- Be an Egg and Ride A Pet pass the day-1 bar but were not watched; why Be an Egg drops to D7 8 is unknown.
- A pickaxe-damage event on props for breakables: device and event name (verify in digest).
- Real-time source for incubators / offline: from Epic's LEGO template (not verified here).

**Web sources:** [web:ps99-slots] gamertweak.com/get-more-pet-slots-pet-simulator-99 and
tryhardguides.com/how-to-equip-more-pets-in-pet-simulator-99 · [web:tryhard-multi]
tryhardguides.com/how-to-hatch-multiple-eggs-at-once-in-pet-simulator-99 · [web:twinfinite-rainbow]
twinfinite.net/guides/rainbow-pets-pet-simulator-99 · [web:pgg-psx-rainbow]
progameguides.com/roblox/where-is-the-rainbow-machine-in-pet-simulator-x-roblox · [web:gfinity-psx-fuse]
gfinityesports.com/roblox/fuse-pets (fuse 3-12 pets, 2,500 diamonds) · [web:pgg-ps99-daycare]
progameguides.com/roblox/how-to-use-the-daycare-in-pet-simulator-99-roblox · [web:ath-sae]
allthings.how/steal-an-egg-divine-eggs-odds-stock-timers-and-luck-boosts · [web:sk-bgsi]
sportskeeda.com/roblox-news/the-overlord-bubble-gum-simulator-infinity-overview-get · [web:devforum-873006]
devforum.roblox.com/t/help-on-a-random-chance-feature-egg-hatching-system/873006 · [web:devforum-3253448]
devforum.roblox.com/t/how-do-popular-games-code-their-rarity-system/3253448.
Frames: `v3/frames/sys_pet-egg-hatch/` (dWKgZ3UxJos = MONSTER COLLECTION admin event stream, 3Pv5FuHogmg = new player).

---

## Verification (skeptic, 2026-12-03)

- **checked:** 10 strong claims plus all island rows. All 8 island rows (up/d, min/player, sessions, D1/D7, trend) re-run with `fn_platform.py island` and match. Title words re-run with `words`: egg 542 / 29 at 1,000+ / median D1 12; hatch 41 / 0; fuse 27 / 0; pet 650 / 4 (Peterbot 1v1 is the 1v1 map). "<verb> for eggs" list found 19+ islands, consistent with brainrot_sims §0 (19). Persistence 4 maps x 256 KB, `FitsInPlayerMap`, rule 4.4.15, `PaidRandomItem`, `SetGlobalTransform` / `SetOrigin`, <= 30 NPCs, 0:30:19 countdown, 34.8K admin stream, hud-budget "PICKAXE TO SPEED UP!" all backed by the references. MONSTER COLLECTION frames: "1/22.1Sx", "Stage2 600", 7-button bar, shop prices 250 / 100 / 150 / 400 / 200 V, all seen. Steal An Egg 1/12,500, 5 min stock, luck x2 hourly backed by allthings.how (fetched).
- **corrected:** "4 currency rows" -> 3 seen in frame f1; HUD count made explicit (7 groups plus boost / event merged, <= 8) and roll-ticket merged into the bottom bar; paid luck boosts removed from the launch list (conflict with collection-sim §9); pity 120 marked as our default; "Sprite Garden (Epic)" creator claim marked unverified. All island numbers were right, no edits.
- **marked (verify):** Pet Simulator 99 rainbow bonus, PSX 13 % loss, BGSI odds, PS99 slots, daycare index, devforum roll / pity pages (403 or not opened); Verse `GetRandomFloat` and the Prop Manipulator damage event (no reference names them); real-time offline source from Epic's LEGO template (pattern only, not read as code).
- **consistency:** HUD <= 8 groups, centre free, native-first (Button / Trigger / VFX / Audio), no steal by default, no paid steals / prize wheels / pressure timers: consistent. Watch: boss event, rebirth and gems are extras beyond collection-sim; keep them as offered, not default, unless the owner asks.
- **trust:** high for numbers and frame facts; medium for Roblox side facts.
