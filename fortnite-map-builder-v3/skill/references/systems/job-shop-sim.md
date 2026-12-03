# System blueprint: the job / shop / roleplay work sim in Fortnite

> **Read when:** a "run a store", "cook / serve", "deliver", "clean the X", "work at a Y" or job-roleplay idea is
> pitched - after gates 1-3 (`SKILL.md`), together with gate 7 ([[roblox-method]]). This file is the **build
> architecture** for the one form of this idea that can work, plus how to use the job verb only as an event mode. It
> does not repeat [[systems/collection-sim]]: where a system is the same, it links there (§n) and writes only what
> differs. The **why** for plot builds is in [[formats/tycoons]]; the anomaly-shift variant in [[formats/horror_hide]];
> the town / RP crowd in [[formats/social_rp]]; Fortnite limits in [[fortnite-fit]].
>
> Status: written 2026-12-03 from the Epic API snapshot 23-29 Nov 2026 (`fn_platform.py find` / `island`, own split in
> `S/v3/work_jobshop/`), 6 frames of 2 Fortnite videos (`S/v3/frames/sys_job-shop-sim/`) and Roblox guides found by web
> search today. Numbers tagged **(default)** are design starting values to tune on a private code, not measured facts.
> Verse in this file is structure, not compiled code: check every API name against the project's Verse digest
> ([[verse-gotchas]]).

---

## 0. The one thing to understand first

**The job / shop sim as Roblox and PC players know it does not retain on Fortnite.** Not one island of the type
reaches D1 >= 30 with >= 1.8 sessions a day.

| Group [api, own regex split, live all 7 days] | n | median D1 / D7 | sessions/day | min/day | D1 >= 30 and >= 1.8 sessions |
|---|---:|---|---:|---:|---:|
| Job / shop / clean / deliver titles >= 1,000 players a day (prop hunt, horror, anomaly, 1v1 removed) | 16 | 12 / 2 | 1.22 | 31 | **0** |
| Same, >= 200 a day | 42 | 10 / 1 | 1.21 | 28 | **0** (1 with D1 >= 30, see below) |
| "CLEAN THE <place>" >= 500 a day | 9 | 9 / 1 | 1.19 | 28 | 0 |
| "<job> [ANOMALY]" shift horror >= 1,000 a day | 8 | 14 / 2 | 1.36 | 26 | 0 |
| For contrast: persistent collection sims ([[systems/collection-sim]] §0) | - | 46-68 / 31-67 | 2.3-6.2 | - | all |
| For contrast: retaining tycoons ([[formats/tycoons]] §11) | 12 | 40 / 20 | 1.93 | 58 | - |

The named examples [api]:

| Island | players/day | D1 / D7 | sessions/day | min/session | what it is |
|---|---:|---|---:|---:|---|
| BUILD A SUPERMARKET [TYCOON] 5751-6977-2703 | 64,475 | 15 / 3 | 1.40 | 17.8 | first-person store: order at a terminal, carry boxes, stock, serve; in-game day "STORE CLOSED - TUE - DAY 2" [ref:formats/tycoons.md §3, §11] |
| My Giant Burger 8348-1270-5517 | 36,321 | **22 / 15** | 1.26 | 21.6 | a kitchen plot where bought ingredients stack into one burger that earns per second (frames below) |
| Bus Driver RP 2.0 3290-5970-5104 | 28,379 | 12 / 2 | 1.21 | 23.0 | open-world driving RP; growth x38.8 = a fresh spike |
| PET SHOP TYCOON 1228-7329-7095 | 17,962 | 15 / 6 | 1.37 | 30.2 | shop plot, fading x0.29 |
| CLEAN THE BALL HOUSE 0237-3101-5727 | 13,037 | 21 / 2 | 1.25 | 29.8 | first-person chore, rooms to 100 %, new (x50.7) |
| Sell Pizza [Anomaly] 9139-2158-7208 | 4,376 | 17 / 2 | 1.47 | 19.1 | first-person shift horror |
| RESTAURANT SIMULATOR [CO-OP] TYCOON | 1,351 | 19 / 6 | 1.30 | 29.9 | co-op restaurant |
| 🍕 PIZZA DELIVERY SIMULATOR | 287 | 4 / - | 1.07 | 8.8 | open-world delivery |
| WASH THE CAR / CLEAN THE SNOW | 8,051 / 16,136 | 5 / 1, 5 / 1 | 1.13 / 1.16 | 12.0 / 21.7 | one chore |
| WORK RP V2 2664-6746-8372 | 202 | 33 / 67 | 1.77 | 39.4 | job RP; the only D1 >= 30, but 202 a day: D7 67 > D1 is a small-cohort artefact, not proof |

**What differs between the better and the worse rows** (no row retains, so this is "less bad", not "good"):
- **Better (My Giant Burger 22 / 15, RESTAURANT WORLD TYCOON 27 / 9 at 240 a day):** the job produces **owned things
  that keep earning per second on your plot**, a goal with milestones that does not end ("Layers 4/10" with steps 10 /
  25 / 50 / 100), a public name sign on the plot ("Sahalnix's Burger"), a leaderboard row ranked by $/s and a walk-over
  "COLLECT $" pad [yt:ebprvGAke8w f1-f3]. That is the collection-sim skeleton in a kitchen; D7 15 is the best D7 in the
  job cluster (WORK RP V2's 67 is a 202-a-day artefact). Other snapshot cuts print 20 / 12 or "daily 12-14"
  for this island [ref:formats/tycoons.md header, trends-now.md §9]: read 22 / 15 as the top of the range.
- **Worse (WASH THE CAR, CLEAN THE SNOW, PIZZA DELIVERY, BUILD A SUPERMARKET):** the job is the product. A percentage
  that reaches 100 ("Upstairs 95.3 %", "Back Yard 68.0 %", bag 49/105) [yt:FwiSOaB9lok f2, f3]; first person; a store
  that only runs while you play (in-game day); open-world driving with nobody in view; no shared source, no other
  player's stuff in reach [ref:formats/tycoons.md §11 points 2-4]. Players finish the chore once and do not come back.
- Roblox's job hits (Work at a Pizza Place, Bloxburg jobs, Restaurant Tycoon 2, Run a Restaurant!) last because the job
  is either a **social role among other players** or a **plot that runs while away** - not because serving is fun
  on its own (sources in §10).

**So:** never build "the job" as the game. Two forms can work:
1. **Shop as dressing of a collection sim (build this):** *"Stack / cook / stock <own items> off a shared supply
   belt - every item on your counter earns per second, rare ones draw VIP customers."* The job verb (carry, press
   a station, serve) is the entry ticket; the product is the [[systems/collection-sim]] skeleton (base = shop, creatures
   = dishes / products, steal optional). Expected ceiling: unknown on Fortnite; the closest row is 22 / 15.
2. **Job as an event mode (cheap add-on):** a 3-5 min "RUSH HOUR" or a night-shift round inside a sim or hub
   (§5 clocks, §10). The anomaly shift alone is a day-1 spike (median 14 / 2); keep it a mode, never the island.
Co-op job RP (Work at a Pizza Place style roles) only on top of a town that already has a regular crowd
([[formats/social_rp]] §11: hood / town titles 43 / 30 (set not named: unverified), trend cities 8.5 / 2); WORK RP V2 is too small to prove it.

**One-sentence shape** (gate 1): *"Cook <own food> off one belt everyone shares, it earns on your counter, the rare
dish brings the VIP."* Own theme, own items; never a Roblox or Fortnite job game's name, layout or art, and never a 1:1
copy of My Giant Burger's stack (the stack is one idea of many; §10).

---

## 1. System map

```
             ┌──── CLOCKS (rush hour 10-15 min · VIP / critic 1-2 h · daily special · weekly show) ────┐
             v                                                                                         v
 SUPPLY BELT ──grab/buy──> CARRY ──> STATION (cook / stack / shelve, 2-6 s) ──> COUNTER (dish earns $/s)
 (shared, tiered)                         │  ^                                   │      ^
                                          │  └── STAFF (automates a station) ────┘      └── CUSTOMERS (visual rate,
                                          v                                                 VIP tier = event)
                                     RECIPE BOOK (index) <── RARITY / LUCK              REGISTER PAD ──cash──> UPGRADES
                                                                                         (floors, stations, staff)
 SHOP SIGN (name · stars · $/s · likes) ── LEADERBOARD ($/s, dishes, rebirths)          FRANCHISE = REBIRTH
 OFFLINE EARNINGS (needs staff)    CODES keypad    DAILY special    LIVE OPS (dish rows)
```

| # | System | Player-facing job | Must exist at launch? |
|---|---|---|---|
| 1-2 | Profile, currency + income | as [[systems/collection-sim]] §1 rows 1-2 | yes |
| 3 | Supply belt (source) | shared conveyor / market cart that spawns ingredients or stock in rarity tiers for the server | yes - the only place players compete |
| 4 | Item catalogue + rarity | ingredients, dishes / products, 6+ tiers, $/s each | yes (12+ dish rows) |
| 5 | Carry | bring a crate / ingredient to your shop | yes |
| 6 | Station | turn ingredients into a dish: one press, short timer, visible progress | yes (2 stations) |
| 7 | Counter / display slots | the dish sits and earns; visible cap ("Counter 8/12") | yes |
| 8 | Customers | walk in, sit, leave money visibly; **a display of the rate, not a task list** | yes (cheap version, §3) |
| 9 | Register / collect pad | pending cash -> wallet ("COLLECT $") | yes |
| 10 | Upgrades | stations, counter slots, second floor, speed | yes (2-3 lines) |
| 11 | Staff (automation) | a helper runs one station; required for offline earnings | yes (1 helper by minute 10) |
| 12 | Shop sign + rating | name, stars, $/s, likes - readable by strangers | yes |
| 13 | Franchise (rebirth) | reset cash, keep recipe book, +multiplier, bigger shop | yes (shown from minute one) |
| 14 | Recipe book (index) | dishes ever made, set bonuses ("Full Breakfast +10 %") | week 1 |
| 15 | Clocks + events | rush hour, VIP / critic, daily special, weekly show | yes |
| 16 | Steal / poach | take a dish from an unlocked counter | optional (collection-sim lists steal as a must-have; here it is deliberately optional, and SKILL.md gate 7 asks for "others changing my outcome": the shared belt carries that); if used, exactly as [[systems/collection-sim]] §3 / §5 |
| 17 | Codes, daily, offline, leaderboard, live ops | as [[systems/collection-sim]] §1 rows 15-18 | yes |
| 18 | Monetization | §9 | after the gate |

Not at launch, ever: a store that closes, an in-game day that stops income, a cleanliness chore that punishes, price
typing, change-counting, first-person mode, a delivery map larger than the arena.

---

## 2. Data model and save budget

Same budget and rules as [[systems/collection-sim]] §2 (4 maps x 256 KB, ids and counts only, write on change, whole
new object, version + migration, float cash, real time for offline) [ref:fortnite-fit.md §2]. What differs: the
"creature" is a dish, and stations, staff and floors are levels, not objects.

```verse
# Structure sketch - verify syntax against the project's Verse digest before use.
counter_slot<public> := class<final><persistable>:
    DishId<public>:int = -1       # catalogue row, -1 = empty
    Quality<public>:int = 0       # 0 normal, 1 gold, 2 rainbow (the mutation of the collection sim)

shop_profile<public> := class<final><persistable>:        # map 1: progress
    Version<public>:int = 1
    Cash<public>:float = 50.0      # starting cash (default)
    Franchises<public>:int = 0     # rebirths
    CounterCap<public>:int = 6
    Counter<public>:[]counter_slot = array{}
    StationLevels<public>:[]int = array{}   # index = station id
    StaffLevels<public>:[]int = array{}     # index = station id, 0 = no helper
    FloorsUnlocked<public>:int = 1
    LastSeenUnix<public>:int = 0

shop_meta<public> := class<final><persistable>:           # map 2: book, rating, stats
    Version<public>:int = 1
    RecipeBits<public>:[]logic = array{}    # dish made ever, per catalogue id
    StarsX10<public>:int = 10               # 1.0 star; int avoids float drift on the sign
    Likes<public>:int = 0
    CustomersServed<public>:int = 0
    VipServed<public>:int = 0
    BestCashPerSec<public>:float = 0.0
    LoginDay<public>:int = 0
    LoginStreak<public>:int = 0
    RedeemedCodes<public>:[]int = array{}
```

Offline earnings are paid **only for stations with a helper** (Roblox: a restaurant earns offline when enough staff
runs it [web:rar-wiki]); cap 8 h (default). That makes staff the bridge between "I did the job" and "it runs while I
am away" - the come-back layer the losing job sims lack.

---

## 3. Which device or module carries each system (device ladder)

Only the rows that differ from [[systems/collection-sim]] §3 (session, world, codes, daily, leaderboard, feedback and
purchases are the same; server 6-8, endless session, no rounds).

| System | Carried by | Verse needed for | Lesson / limit |
|---|---|---|---|
| World | one walled food court: 6-8 shop plots side by side around a central supply belt; neighbours' counters visible | - | no open city, no store interior per player behind doors (BUILD A SUPERMARKET's private interior = no one in view) |
| Supply belt | Prop Mover track with a pool of parked crate props + Capture Item Spawner / Carryable Spawner per lane slot; feed line on rare spawns | tier roll, re-skin, "Golden Crate spawned" message | pool, never spawn per tick; the shared belt is the Droid Tycoon lesson [ref:formats/tycoons.md §0] |
| Carry | Capture Item Spawner / Carryable Spawner (native carry, drops on death) | which item the crate stands for | per-tick followers froze BSE clients [ref:fortnite-fit.md §4] |
| Station | Button or Trigger with Fortnite's interact prompt ("E COOK BEEF PATTY" [yt:ebprvGAke8w f2]); Timer device for cook time; VFX Spawner + Audio Player pre-placed | recipe check (inputs -> dish), quality roll | one press, then wait 2-6 s; no mini-game, no aiming |
| Counter | Capture Area or Trigger per slot; dish props parked and re-skinned; Billboard per slot for name / tier / $/s (verify: fortnite-fit §4 reports billboard text hidden or misplaced; fall back to the sims' method) | slot array, income | <= 4 lines per label, as in the sims |
| Customers | **Character devices** seated at fixed tables (idle / emote), shown or hidden by income tier; at most 4-6 walking NPCs per plot from an NPC Spawner (pathing via Verse NPC behaviour, verify in digest) | arrival rate = f($/s), VIP flag | keep <= 30 NPCs alive on the island (a guess threshold; fortnite-fit §4 finds no official cap, Epic advises <= 50 for one template, forum ~90-100) [ref:fortnite-fit.md §4 AI crowds]; customers never block the player and never need serving by hand |
| Register | Trigger on a floor pad + floor text "COLLECT $X" [yt:ebprvGAke8w f3] | sum pending, write cash | walk-over, never a prompt [simulator-design.md §3] |
| Staff | a Character device in uniform at the station + Conditional Button "HIRE $X" | automation rate per station | staff are scenery plus a number; no walking AI staff |
| Upgrades / floors | Conditional Button / Vending Machine V2 (<= 999 only) on a stall; floor gate = Barrier device that drops ("ACCESS SECOND FLOOR - unlock it in upgrades" [yt:ebprvGAke8w f1]) | price curves | real prices in Verse |
| Shop sign | Billboard + Player Reference device at each plot: owner name, stars, $/s, likes; like = Button for visitors (1 per visitor per day) | rating, like count | names only via Player Reference / UI [ref:collection-sim §3] |
| Delivery side job (optional, week 2+; CONFLICT with SKILL.md "no unasked extras": build only if the owner asks, otherwise cut) | a native vehicle (pickup truck, taxi or similar from the 37 spawner classes [ref:fortnite-fit.md §1.4]) + Race Checkpoint devices as 3 drop-offs inside the arena ring | tip payout, cooldown | 60-90 s loop; no open map; vehicles cannot coexist with General Physics |
| Recipe book | hotbar item or stall; Stat Creator "dishes n / N" | recipe bits, set bonuses | opens only by the player |
| Clocks | Real Time Clock (daily special, weekly show), Timer devices (rush hour, VIP), world boards | event scheduler | as [[systems/collection-sim]] §3 |

---

## 4. Verse modules

Reuse `sim_profile_store`, `sim_economy`, `sim_rebirth`, `sim_clock`, `sim_codes`, `sim_hud`, `sim_admin` and, if
stealing is on, `sim_steal` from [[systems/collection-sim]] §4. New or changed:

| Module | Owns | Listens to | Writes |
|---|---|---|---|
| `shop_catalogue` | ingredient rows, dish rows (inputs, station, tier, $/s, prop asset, quality table), set bonuses | - | - (data; each update adds rows) |
| `shop_belt` | shared belt spawn table, tier roll, pity, rare-spawn feed line | belt timer, pickups | grants a carryable |
| `shop_station` | recipe check, cook timer, quality roll, auto-cook when staffed | station buttons, carry drop, staff tick | dish into the next free counter slot |
| `shop_customers` | arrival rate from $/s, visual seat table, VIP roll during events | economy tick, clock events | show / hide Character devices, VIP payout |
| `shop_staff` | hire / level helpers, automation rate, offline eligibility | hire buttons | StaffLevels |
| `shop_rating` | stars from dish tiers + variety (never from chores), likes | economy changes, like buttons | StarsX10, Likes, sign text |

One slow loop (>= 1 s) for income and staff together; customers update on change of $/s, not per tick.

---

## 5. Numbers and curves (start values to tune)

All **(default)** unless tagged; tune with a stopwatch on a private code. Payback curve, rarity ladder, steal limits,
server size: as [[systems/collection-sim]] §5. Job-specific values:

| Item | Start value | Why |
|---|---|---|
| Starting cash | $50; first ingredient crate $10-20 | two buys from the start, Grow a Garden's 20 -> two 10-seed rule [ref:roblox-method.md P5] |
| First dish on the counter | <= 30 s after spawn; first collect <= 60 s | cheap early buys are the onboarding [simulator-design.md §1] |
| Cook time | 2 s (tier 1) to 6 s (tier 4+); stations halve it per upgrade, min 1 s | one press then wait; never a timing mini-game |
| Counter slots | 6 at start, +1 per upgrade to 30, price x2 each | slot cap = the visible "almost there" |
| Second floor | at ~8-12 min of play (zone 2 rule 5-8 min stretched for the station step) | "ACCESS SECOND FLOOR" gate seen [yt:ebprvGAke8w f1]; unlock cadence [simulator-design.md §1] |
| Staff | first helper by minute 8-10 (price ~3 min of income); one helper per station; each level +25 % station speed | Roblox: hire to automate, then income runs alone [web:rar-wiki] [web:retail2] |
| Customers on screen | 1 per $2/s at the start, capped at 6 seated + 4 walking per plot | the rate made visible; never more NPCs than the budget (30 = guess, Epic names 50 for one template) |
| Stars | 1.0 -> 5.0 from the share of tier-3+ dishes and recipe variety; 5.0 unlocks VIP visits for that shop | RT2: 5 stars brings VIP customers [web:rt2] |
| Milestones | dishes served 10 / 25 / 50 / 100 / 250 ... with a gift each | the "Layers 4/10 · 10 25 50 100" bar [yt:ebprvGAke8w f2]; a ladder, never a 100 % end |
| Franchise (rebirth) | first at ~35-50 min; +50 % cash per franchise, cost x2.5; keeps recipe book, stars and staff levels, clears counter and cash | collection-sim §5 rebirth; never reset what the player built by hand twice |
| Offline | staffed stations only, 8 h cap, shown on join ("Your crew earned $X") | §2 |

**Clocks** (same horizons as [[systems/collection-sim]] §5, job-themed):

| Horizon | Default | What happens |
|---|---|---|
| short | **RUSH HOUR** every 12 min, 3 min long | customers x3, belt drops x2, a server-wide "dishes served" bar fills for a shared gift - the job verb as a 3-minute event |
| mid | VIP / food critic every 1-2 h | visits the top 3 shops by stars; pays a rare ingredient; announced in the feed |
| day | daily special dish (one ingredient worth x3 today) + login stamp | Real Time Clock; "Taco Tuesday"-style specials exist on Roblox [web:rar-wiki] |
| week | admin show: new dish row reveal, server-wide x2 | fixed slot, countdown board |

Weather-style modifiers ("raincoat customers pay +50 %" [web:rar-wiki]) are cheap event skins for the short clock.

---

## 6. First 60 s and first 10 minutes (target)

| Time | Beat | System |
|---|---|---|
| 0-5 s | loading card: logo + one tip naming a clock ("RUSH HOUR every 12 min!") | clock |
| 5-10 s | spawn behind your own empty counter; in view: the belt with priced crates, two neighbours' busy shops with signs, "RUSH HOUR in 9:41" board | world, belt, sign |
| 10-25 s | grab a $10 crate from the belt, carry it 10-15 m to your station | belt, carry |
| 25-35 s | press the station ("E COOK ..."), 2 s, the dish lands on the counter with "+$1/s"; a customer sits down | station, counter, customers |
| 35-60 s | first walk over "COLLECT $"; second crate | register |
| 1-3 min | 3-4 more dishes, first Uncommon (glowing); a rare crate is announced and a neighbour grabs it first | rarity, belt |
| 3-5 min | "Counter 6/6 - upgrade"; first station upgrade | upgrades |
| 5-8 min | first code on the path; stars 1.0 -> 2.0 on your sign | codes, rating |
| 8-10 min | hire the first helper ("your crew earns while you are away"); RUSH HOUR starts | staff, clock |
| leaving at ~20 min | visible: next rush hour, VIP in 1 h 12 m, franchise bar at 40 %, "crew earns 8 h offline" | come-back |

No tutorial panel; one quest card at most, as the leaders do ("GOAL: Build the biggest burger! - Buy foods from the
conveyor 4/10" [yt:ebprvGAke8w f1]).

---

## 7. Screen and world

HUD as [[systems/collection-sim]] §7 (<= 8 groups / ~20 items, centre free, native combat HUD hidden)
[ref:hud-budget.md]. What a job sim adds or changes:
- **Third person only.** Every first-person job island in the table is a loser (Supermarket 15 / 3, Clean the Ball
  House 21 / 2, Sell Pizza 17 / 2) [api] [ref:formats/tycoons.md §12(b)].
- **One quest card top-left** for the first 10 minutes, then it becomes the event timer (My Giant Burger keeps
  "GOAL" + step counter there [yt:ebprvGAke8w f1]).
- **No percentage bar to 100 %** anywhere (the chore HUD: "Back Yard 68.0 %", bag "96 / 138" [yt:FwiSOaB9lok f3]).
- Bottom-left money + "$67/s" pill, top-right leaderboard row by $/s [yt:ebprvGAke8w f3]; nothing else permanent.
- World carries the job: price on every crate, "E COOK <DISH>" prompts, $/s over each dish, "COLLECT $" floor text,
  the shop sign with name / stars / likes, the RUSH HOUR board over the belt.
- No order screens, no price keypad, no checkout scanning: Roblox Supermarket Simulator types prices and counts change
  [web:allthings-supermarket]; Fortnite shows no cursor in play ([[systems/collection-sim]] §7) and no text-entry widget was found (verify: [[fortnite-fit]] §4 says "not found", not "does not exist"). The earlier link [[systems/sim-ui-no-cursor]] has no file; removed.

---

## 8. Build order and tests

1. **Toy on a private code (no art):** belt, carry, one station, counter, collect pad, 12 dish rows, save / load.
   Test: first dish on the counter <= 30 s, first collect <= 60 s; rejoin keeps everything.
2. **Staff + offline + floors.** Test: a helper by minute 10; leave for 30 min, rejoin, the welcome-back line pays the
   right amount; second floor at 8-12 min on a stopwatch.
3. **Shared pressure:** belt rare spawns with feed line, VIP / critic, shop signs with stars and likes (steal only if
   chosen). Test with 4-6 players: a rare crate is contested in the first 5 minutes; every plot is readable from the belt.
4. **Clocks:** rush hour, VIP, daily special, weekly-show board. Test: at minute 20 two clocks are visible, one under
   15 min.
5. **Franchise, recipe book, codes.** Test: no purchase gap > 90 s in the first 10 minutes.
6. **Look slice, HUD pass, screenshot review** (gates 8, 4, 9).
7. **Launch** with 30+ dish rows. **Gate after launch (days 1-3): D1 >= 30 % and >= 1.8 sessions per player per day**
   (the line no job island crosses today); the target is the collection-sim line (D1 >= 40, >= 2.0). Below 30 / 1.8:
   fix the come-back layer (offline crew, rush hour, VIP, belt drama) before adding dishes. D1 <= 21 on day 1-3 = the
   form failed ([[roblox-method]] P2); strip it to a collection sim, do not add more job realism.
8. **Event-mode variant** (if the job is only a mode inside another sim or hub): Test: the rush-hour mode is joined by
   >= 50 % of the players present and does not lower minutes per session.

---

## 9. Money within Epic's rules

As [[systems/collection-sim]] §9 (time, looks, access; never the win, never harm). Job-specific:
- CONFLICT note: the belt's rare crates and "rare dish" odds are a luck roll; keep every paid item away from them (rule 4.4.15 prize wheel / luck spin, from 2026-01-20, [[systems/collection-sim]] §9), and no pressure or restarting countdowns on purchases (rush hour is a free event clock, never tied to a buy prompt).
- fine: x2 cash for 30 min, an extra counter row or floor (Roblox sells plot expansion as a pass [web:rar-wiki]),
  shop decor / sign skins, a VIP name tag;
- never: paid customers or VIP visits taken from other shops, a paid "skip the rush hour" for the whole server, paid
  star rating, paid recovery of a stolen dish, prompts at a full counter, outfits / emotes.

---

## 10. Where the theme goes (the "one new word")

Keep: shared tiered belt, carry, one-press station, counter that earns per second, crew + offline, shop sign with
stars, rush hour + VIP + weekly show, franchise. Own the rest:
- **the job noun** - open words on Fortnite: barber, bakery, internet cafe (1-222 players a day for the best title)
  [ref:trends-now.md §9]; "clean the" is spent (median D1 9-11) [ref:formats/tycoons.md §1];
- **the dish / product set** (own designs and names; the tiers are the material: gold, rainbow, galaxy);
- **the station's one verb** - stack, bake, cut, wash, pour - always one press and a short wait;
- **the event identity** (rush hour theme, the critic, the daily special).

Roblox originals, for the shape only - never their names, menus or art:
- **Work at a Pizza Place** (Dued1): six interdependent roles (cashier, cook, boxer, delivery, supplier, manager); a
  manager can be voted out by 8 workers; job cash buys furniture for your own house [web:sportskeeda-wapp] (verify the "8 workers" vote number: only a search snippet). Lesson:
  the job is a **social role**; on Fortnite only as a role split inside a town crowd, not as a solo sim.
- **Welcome to Bloxburg jobs:** shared work level, promotion points = level² + 10 (40,915 to level 50; verify: snippet only, the sum does not obviously follow from the formula), mood sets pay
  [web:bloxburg-wiki]. Lesson: the job feeds a home you build; the job alone is the grind.
- **Restaurant Tycoon 2 / Run a Restaurant!:** stars and cleanliness drive customers, 5 stars -> VIP; staff ratio 1
  waiter per 4 tables, 1 chef per stove; income continues offline when staffed; floors raise customer rate; weather and
  weekday specials [web:rt2] [web:rar-wiki]. Lesson: the plot runs while away - take staff + offline + specials.
- **Retail Tycoon 2 / Roblox Supermarket Simulator:** trucks to a loading dock, shelves, empty shelves lose customers;
  price keypad, scanning, change [web:retail2] [web:allthings-supermarket]. Lesson: the logistics and checkout realism
  are exactly what does not port (no cursor, no typing; BUILD A SUPERMARKET 15 / 3).

Title shape: `<NOUN> TYCOON`, `BUILD A <NOUN>`, `MY GIANT <NOUN>`; the word brings the click, the system brings day 2
([[formats/brainrot_sims]] §11 point 6).

---

## 11. Open points

- No job-type island retains on Fortnite, so this blueprint's form is **unproven**; the nearest evidence is My Giant
  Burger (22 / 15) and the retaining tycoons. Treat the gate in §8 as the real test and be ready to fall back to a
  plain [[systems/collection-sim]].
- My Giant Burger's systems were read from 3 frames of one creator video (secret-code walkthrough, f1-f3, no first
  minute); its belt, offline earnings and clocks were not seen. CLEAN THE BALL HOUSE frames are from a stream (f2, f3).
- NPC customers: the walking-NPC path in Verse and the Character device's per-player visibility are not verified
  here (verify in digest); the <= 30 alive budget is the owner's guess limit.
- Roblox numbers come from fan guides found by search (some are low-quality SEO pages): treat Bloxburg promotion maths,
  RT2 VIP at 5 stars and the Run a Restaurant offline rule as directions, not values.
- WORK RP V2 (202 a day, D1 33, 1.77 sessions, 69 min/day) is the only hint that job RP can hold a small crowd; watch
  it in the next snapshot before pitching job RP.

Sources (web, read 2026-12-03): [web:sportskeeda-wapp] sportskeeda.com Work at a Pizza Place guides (snippets);
[web:bloxburg-wiki] welcome-to-bloxburg.fandom.com, bloxodes.com jobs page (snippets); [web:rt2] gamingroute.com and
earnaldo.com RT2 guides (snippets, weak); [web:rar-wiki] runarestaurant.pages.dev (fetched); [web:retail2] deltiasgaming.com /
allthings.how Retail Tycoon 2 (snippets); [web:allthings-supermarket] allthings.how Roblox Supermarket Simulator (fetched).
Frames: [yt:ebprvGAke8w f1-f3] My Giant Burger walkthrough; [yt:FwiSOaB9lok f2, f3] CLEAN THE BALL HOUSE stream.

---

## Verification (skeptic, 2026-12-03)

- **checked:** 41 items. 7 island rows re-run with `fn_platform.py island` (BUILD A SUPERMARKET, My Giant Burger, Bus Driver RP 2.0, PET SHOP TYCOON, CLEAN THE BALL HOUSE, Sell Pizza [Anomaly], WORK RP V2: every players/day, D1 / D7, sessions, min/session and growth value matches); PIZZA DELIVERY SIMULATOR, WASH THE CAR, RESTAURANT SIMULATOR [CO-OP], RESTAURANT WORLD TYCOON (27 / 9, 240) matched via `find` / `jobq2.py`; CLEAN THE SNOW matched formats/tycoons.md §2; the four group rows of the §0 table re-run with `work_jobshop/jobq2.py` (n 16 / 42 / 9 / 8, medians, 0 hits of D1 >= 30 and >= 1.8 sessions; 1 island with D1 >= 30 in the >= 200 group = WORK RP V2); tycoons §11 (12 / 40 / 20 / 1.93 / 58); persistence 4 maps x 256 KB (fortnite-fit §4, doc page); Vending Machine V2 cost <= 999; 37 vehicle spawner classes; vehicles vs General Physics; Capture Item / Carryable Spawner carry; Run a Restaurant page (offline earnings with staff, raincoat +50 %, Taco special, plot-expansion pass: re-fetched, confirmed); trends-now §9 (barber 222, bakery 8, internet cafe 8); roblox-method P5 (Grow a Garden 20 = two 10); consistency with collection-sim and the SKILL.md gates.
- **corrected:** (1) towns "43 / 27" -> 43 / 30 (unverified set), 43 / 27 belongs to the >= 2.0-sessions group in social_rp; (2) My Giant Burger D7 15 "best in the cluster" now says job cluster, with the 20 / 12 and daily 12-14 readings of other cuts; (3) broken link [[systems/sim-ui-no-cursor]] removed (file does not exist); (4) "Fortnite has no text input" softened to not found; (5) NPC <= 30 marked as a guess (Epic says 50 for one template).
- **marked (verify):** Billboard text reliability (fortnite-fit §4); text-entry widget; Work at a Pizza Place "8 workers" vote; Bloxburg 40,915 maths; Character device per-player visibility and NPC pathing (already open in §11); RT2 VIP at 5 stars (weak snippets); frames [yt:...] not re-watched here. Conflicts noted in place: delivery side job vs "no unasked extras"; steal optional vs collection-sim "yes"; luck rolls vs rule 4.4.15 (§9). HUD (<= 8 groups, centre free, native first), no paid steals, no prize wheel, no pressure timers: consistent.
- **trust:** high for all island numbers and the group table; medium for Roblox facts and Verse / device behaviour (structure, not compiled).
