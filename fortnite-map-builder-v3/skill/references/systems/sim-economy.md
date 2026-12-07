# System blueprint: the sim economy (currencies, curves, rarity, rebirth, big numbers, balancing)

> **Read when:** any sim, tycoon, collection, grow, hatch, climb or idle map needs prices, income, a rebirth or a
> number that runs past a million - after gates 1-3 (`SKILL.md`), together with gate 7 ([[roblox-method]]), and
> before the first line of `sim_economy`. This file is the **maths layer shared by every sim blueprint**: how many
> currencies and when, the price / income / payback formula, rarity and mutation maths, the rebirth ladder, how a
> 10^30 number is stored and shown, and how the whole thing is tuned on a private code. The game loop is in
> [[systems/collection-sim]] (its §5 holds the first start values; this file explains and replaces the maths behind
> them); saves, offline pay and daily gifts in [[systems/sim-progression-save]]; roll tables in [[systems/rng-roll]];
> offers in [[systems/sim-monetization]]; the **why** per island in [[formats/brainrot_sims]].
>
> Status: written 2026-12-03 from the Epic API snapshot (full days before 2026-11-30) [api], the v3 references, 6
> frames of Star Wars Droid Tycoon (two videos, 4 usable frames) and Roblox guides / DevForum threads. Curve defaults
> were checked with a greedy-player simulation (`v3/econ_tools/econ_sim2.py`, tagged **[sim]**): a perfect player,
> so real players need about 1.5-2x the times shown (guess). Numbers tagged **(default)** are design starting values
> to tune, not measured facts. Verse here is structure, not compiled code: every name marked (verify in digest) must
> be checked against the project's Verse digest ([[verse-gotchas]]).

---

## 0. The one thing to understand first

The economy does not make a sim retain; it is the carrier for the parts that do. Every sim on the platform has big
numbers - the ones that return have numbers that **keep paying while the player is elsewhere and that other people
can see and take**.

Sim islands with >= 1,000 players a day (genres steal_collect, tycoon, clicker_evo; 208 islands with D1 data) [api]:

| | Retain (D1 >= 30 and >= 1.8 sessions/day) | Do not retain |
|---|---|---|
| Islands / share of the group's players | 26 / 45.5 % | 182 / 54.5 % |
| Median D1 / D7 | 47.5 / 33 | 14 / 2 |
| Median sessions per player per day | 2.38 | 1.26 |
| Median minutes per player per day | 69 | 29 |
| Examples | STEAL THE BRAINROT 58/48, 3.98; GO UP FOR BRAINROTS 59/54, 6.15; GROW THE BRAINROT 66/66, 3.80; Star Wars Droid Tycoon 59/41, 1.92; Miner Tycoon 2 58/42, 2.39; BUILD A HOUSE 44/25, 1.95 | THROW FOOD FOR ANIMALS 30/9, 1.70; BUILD A SUPERMARKET 15/3, 1.40; +1 Anime Fruit Evolution 18/2, 1.36; Eat the Ice Cream 5/1, 1.14 |
| Economy shape | income **per second** from owned things in a base; a long ladder (rebirth 17-100, numbers to Sp / Oc / Ud); a gate that needs specific owned things; pay while away | one stat bought by repeating a verb (+1 per click), or a finite build list that ends; nothing pays per second; nothing to lose or show |

Source: [api, 23-29 Nov 2026]; ladders [ref:formats/brainrot_sims.md §11 point 7], [yt:StAW64k0HIY f1].

What differs, in economy terms:
1. **Income is a rate, not a click.** Winners pay per second from a base; the "+1" group pays per action, so the
   number stops when the player stops. The per-second rate is what offline pay, steals and the come-back clocks act on.
2. **The ladder never ends but each step is close.** Rebirth ladders of 17+ steps with costs growing ~2.5-4x per step
   (Droid Tycoon 10K -> 130B credits over the 17 rebirths of the guide table [yt:StAW64k0HIY f1], the game goes further; Roblox Steal a Brainrot $500K -> $30Qa over
   19 [web:sab-rebirth]). The finite tycoon ("build the supermarket") is finished - and left - by day 2.
3. **Rebirth asks for things, not only cash.** Both ladders above require named creatures / droids of a given
   mutation tier (Basic, Gold, Diamond, Rainbow) besides the cash [yt:StAW64k0HIY f1], [web:sab-rebirth]. The
   catalogue, the steal and the rebirth become one loop.

If a pitch is a "+1 <stat>" clicker, build it as an event mode inside a sim with a base, or as a training verb that
feeds the base ([[systems/training-plus1]]) - never as the whole economy.

---

## 1. System map

```
  SOURCES (lane, zones, rolls, steal) ──price──> OWNED UNITS (row id, mutation, traits) ──income/s──> PENDING
        ^                                               │                                         │ collect
        │ luck x weights                                 │ x mutation x traits                     v
  RARITY TABLE  <── luck tier, events, codes            │ x rebirth multiplier x timed boosts    CASH (float)
                                                         v                                         │
  REBIRTH GATE (cash + named units) ──reset──> MULTIPLIER (+0.5 per rebirth) ──> SUPER REBIRTH (week 2+)
        │                                                                                          │ sinks
        └── keeps: index, gems, cosmetics            SINKS: units, slot upgrades, luck items priced in minutes of income
  FORMATTER (K ... Ud, 4 digits, truncate) ──> HUD cash, world price labels, toasts, leaderboard
```

| # | Economy system | Player-facing job | Must exist at launch? |
|---|---|---|---|
| 1 | Main currency (cash) | the one number that always goes up, with its rate | yes - the only currency at minute one |
| 2 | Catalogue rows + payback curve | every price feels close but not instant | yes (12+ rows, 30+ at launch per [[systems/collection-sim]] §8) |
| 3 | Rarity table + luck | rare things are rare, visible odds | yes (6 tiers) |
| 4 | Mutations / traits | same creature, bigger number | one mutation layer at launch; traits week 2+ |
| 5 | Rebirth ladder | reset for a permanent multiplier | yes, 10+ steps defined, first reachable in session 1-2 |
| 6 | Big-number formatter | 4.5e30 reads as "$4.5No" | yes |
| 7 | Second currency (gems / tokens) | rebirth-proof rewards from index, events, dailies | week 1-2, never at minute one |
| 8 | Event currency | spent in the event shop, ends with the event | with the first event series |
| 9 | Super rebirth | second prestige layer for the top players | week 2-4, when the first players reach rebirth 10-15 |
| 10 | Ledger + debug pad | every cash change logged; tuning on a private code | yes (debug pad never on the live code) |

---

## 2. Data model and save budget

Profile classes, migrations and the 4 x 256 KB budget are in [[systems/sim-progression-save]] §2 (canonical) and
[[systems/collection-sim]] §2. The economy adds only these fields; everything else (multipliers, prices, odds) is
**derived from data rows at load time and never saved**, so a re-tune does not need a migration.

```verse
# Structure sketch - verify syntax against the project's Verse digest before use.
sim_wallet<public> := class<final><persistable>:      # lives in the progress map
    Version<public>:int = 1
    Cash<public>:float = 100.0         # (default) start; float = IEEE double: range ~1.8e308, ~15-16 digits (verify in digest)
    LifetimeCash<public>:float = 0.0   # never decreases; drives "best" stats, not rebirth
    Gems<public>:int = 0               # second currency: ints suffice, never above ~1e6
    EventTokens<public>:int = 0
    EventId<public>:int = 0            # tokens of an old event convert to gems on load (rate in the event row)
    Rebirths<public>:int = 0
    SuperRebirths<public>:int = 0
    BoostEndUnix<public>:[]int = array{}   # timed boosts as end times (real time), not durations
```

Rules that differ from the save file:
- **Cash is the only float that matters; counts stay int.** Verse `int` is 64-bit (max ~9.2e18, verify in digest)
  and overflows long before the ladder ends; a float does not.
- **Precision:** a double holds ~15-16 significant digits (2^53 = 9.0e15; the gap between doubles at 1e18 is 128). At $1e18 cash, adding $5 changes
  nothing. So **every fixed reward is expressed in minutes of the player's current income**, never as a flat amount
  (default: daily gift 10 min, code reward 5 min, event chest 15 min) - [[systems/sim-progression-save]] §5 does the
  same for the daily stamp.
- **Clamp** cash at 1e300 (default) on every write; stacked multipliers (mutation x trait x rebirth x boost x admin
  event) must not reach the float's infinity.
- Size: the wallet is < 200 bytes; the budget pressure is in the unit inventory, not here.

---

## 3. Which device or module carries each system

Rows not listed are carried as in [[systems/collection-sim]] §3. The economy is the one place a sim honestly needs
Verse; devices carry the input, the feedback and the selling.

| System | Carried by | Verse needed for | Lesson / limit |
|---|---|---|---|
| Buy a unit / upgrade | Conditional Button or Button + Item Granter / prop re-skin | the price check and the deduction (`econ_ledger`) | Vending Machine V2 prices stop at 999 [ref:fortnite-fit.md §3 #8]: any real price lives in Verse |
| World price labels | static text baked per catalogue row (texture or billboard set once) | nothing at runtime | live world text is unreliable (billboards hidden / misplaced) [ref:fortnite-fit.md §4]; prices depend only on the row, so labels never change - **apply the rebirth multiplier to income, never to prices** |
| Cash + rate + multiplier on the HUD | Verse UI text (verify in digest: `text_block`), bottom-left | formatter, update on change | the one custom number widget; Stat Creator values are ints (verify in digest) and cannot hold 1e30 |
| Rebirths / steals / index count | Stat Creator (HUD bar, scoreboard column, its own persistence) [ref:roblox-method.md P7] | mirror the int on change | ints only; cash/s column needs Verse text on a board |
| "+$" toasts | HUD Message device, one summed line | sum per 1 s | one toast per second, not per unit [ref:simulator-design.md §3] |
| Rebirth gate | stall + Pop-Up Dialog (confirm; native, no extra HUD), world board with the next requirement | cost, named-unit check, reset | the board shows cash progress as a bar and the named units as icons |
| Daily / codes / event rewards | as [[systems/sim-live-ops]] | reward = minutes of income | flat rewards become noise after day 2 |
| Real time | Real Time Clock device (options not read) [ref:fortnite-fit.md §2]; Verse time source from Epic's LEGO template | boost end times, offline pay | copy the template's time source [ref:roblox-method.md P12] |
| Tuning telemetry | Analytics device (verify in digest) or Verse `Print` on the private code only | funnel events: first buy, row unlocks, rebirth n | without logs the gate after launch is blind |
| Purchases | In-Island Transactions device, 50-5,000 V-Bucks in steps of 50 [ref:fortnite-fit.md §2] | entitlement -> multiplier source | [[systems/sim-monetization]] |

---

## 4. Verse modules

**Dangling links:** [[systems/sim-progression-save]], [[systems/sim-live-ops]], [[systems/sim-monetization]], [[systems/rng-roll]], [[systems/training-plus1]] are not in the skill folder yet (only collection-sim.md is); sim-monetization etc. must exist before shipping.

Splits `sim_economy` of [[systems/collection-sim]] §4 into four small modules; one 1 s loop for the whole island stays.

| Module | Owns | Listens to | Writes |
|---|---|---|---|
| `econ_curve` | pure functions only: `Income(row, mutation, traits)`, `Price(row)`, `RebirthCost(r)`, `Multiplier(r, super)`, `MinutesOfIncome(m)`, rarity weights after luck | - | nothing (tested in isolation) |
| `econ_ledger` | the **only** place cash changes: `Add(player, amount, reason)` / `Spend(...)` with clamp, logging and a save request | every system that pays or charges | `sim_wallet` |
| `bignum_format` | number -> text: suffix table, 4 significant digits, truncation | - | - |
| `econ_debug` | private-code tools: x10 time scale on the income loop, "give 1 h of income", jump to rebirth n | creator-only button, a compile-time flag | ledger (reason "debug") |

Formatter (structure; verify `Floor`, `ToString` and failure syntax in the digest):

```verse
Suffixes:[]string = array{"", "K", "M", "B", "T", "Qa", "Qi", "Sx", "Sp", "Oc", "No", "Dc", "Ud", "DD", "Td",
                          "Qad", "Qid", "Sxd", "Spd", "Ocd", "Nod", "Vg"}
FormatBig(X:float):string =
    var V:float = X
    var I:int = 0
    loop:                                  # divide, never Log10: no rounding across the boundary
        if (V < 1000.0 or I >= Suffixes.Length - 1) then break
        set V = V / 1000.0
        set I += 1
    # keep 4 significant digits, TRUNCATE: 999.99K must read "999.9K", never "1000K"
    Decimals := if (V >= 100.0) then 1 else if (V >= 10.0) then 2 else 3   # strip trailing zeros afterwards
    ...                                     # Floor(V * 10^Decimals) as int, insert the dot, append Suffixes[I]
```

Rules: one formatter for HUD, toasts, boards and the leaderboard; truncate, never round up (the DevForum's classic
"9999 shows 10.0k" bug [web:df-suffix]); beyond the table (10^66) switch to "1.23e66" (default); under 1,000 show
whole numbers.

---

## 5. Numbers and curves (start values to tune)

All **(default)** unless tagged; checked with the greedy simulation **[sim]** (perfect play, 12 s per purchase for
walking and carrying, slot upgrades on, no steals, no boosts).

**Catalogue rows - income, payback, price.** One formula, two knobs:
`Income(row) = 2 x 3.5^row $/s` and `Payback(row) = 10 s x 1.45^row`, so `Price(row) = Income x Payback`
(each row earns 3.5x and costs ~5.1x the previous one - inside collection-sim's "costs 4-6x, earns 3-4x").

| Row | Income/s | Payback | Price | Greedy player first owns it [sim] |
|---|---|---|---|---|
| 0 | 2 | 10 s | 20 | 0:00 (start $100) |
| 1 | 7 | 14 s | 102 | 0:12 |
| 2 | 24.5 | 21 s | 515 | 1:00 |
| 3 | 85.8 | 30 s | 2.61K | 2:24 |
| 4 | 300 | 44 s | 13.3K | 3:30 |
| 5 | 1.05K | 64 s | 67.3K | 5:24 |
| 6 | 3.68K | 93 s | 342K | 8:00 |
| 7 | 12.9K | 135 s | 1.73M | 12:18 |
| 8 | 45K | 195 s | 8.8M | 17:24 |
| 9 | 158K | 283 s | 44.7M | 24:36 |
| 10 | 552K | 411 s | 227M | 34:54 |
| 11 | 1.93M | 596 s | 1.15B | 49:30 |

[sim] results: 55 purchases and a longest gap of 14 s in the first 10 min; longest gap 40 s in minutes 10-30; rate
$30/s at 1 min, $35K/s at 10 min, $2.3M/s at 30 min. The rarity bands sit on the rows: income multiples 1 / 3.5 / 12 /
43 / 150 / 525 match [[systems/collection-sim]] §5's 1 / 3 / 10 / 35 / 150 / 800 within ~35 %. Every new row adds about
half an order of magnitude: **row 25 earns ~7.8e13/s (T), so Sp / Oc numbers come from multipliers and weeks of rows,
not from the launch catalogue.**

Tuning rules: if early buys come too fast, raise `Payback(0)`, not the growth; if the 20-40 min stretch drags, lower
the payback growth (1.45 -> 1.40); never let one row's payback exceed ~20 min without an event or clock carrying it
([[simulator-design]] §1: nobody stuck > 10-15 min).

**Slots:** start 8, +1 per upgrade to 32, cost $1,000 x 2.2^k [sim: 16 slots at 10 min, 22 at 30, 26 at 60].

**Rarity and luck** (spawn odds as [[systems/collection-sim]] §5; deep roll maths in [[systems/rng-roll]]):
- Luck multiplies the weights of Rare and above, then renormalises: `w' = w x L` for those tiers; the shown odds are
  always the post-luck odds and sum to 100 %.
- Lane check: at one spawn every 3 s (default), Legendary (0.9 %) shows about every 5.5 min, Mythic (0.1 %) about
  every 50 min - so the hourly guaranteed spawn of the clocks is what a newcomer actually sees.

**Mutations and traits** (Roblox originals disagree, so pick once and print the rule on the index):
- One mutation per unit, multiplying income: Gold x2, Diamond x3, Rainbow x10 (default). Roblox Steal a Brainrot
  lists Rainbow x10 (Gold 1.25, Diamond 1.5-2) [web:sab-mut]; Grow a Garden Gold x20, Rainbow x50, mutually
  exclusive [web:gag-mut].
- Traits (week 2+) add among themselves, then multiply the mutation: `M = Mutation x (1 + sum(Traits - 1))` - the
  additive-then-multiply rule the Grow a Garden guides describe [web:gag-mut]; caps runaway stacks.

**Rebirth ladder:** `RebirthCost(r) = $10M x 3^r` (default; r = rebirths owned; **conflict: [[systems/collection-sim]] §5 says x2.5 per rebirth - this file replaces it, update that line**) + 2-3 named units of a mutation tier
(Droid Tycoon and STB pattern [yt:StAW64k0HIY f1], [web:sab-rebirth]); reward: income multiplier `1 + 0.5 x r`
(additive, like STB's MULTI x0.5 -> x19 over 19 rebirths [web:sab-rebirth]), +1 base slot, start cash after rebirth = 1 % of the cost paid (STB pays a cash reward of $5K at rebirth 1 for $500K and $250T at
rebirth 19 for $30Qa, about 1 % / 0.8 % [web:sab-rebirth]; the page does not call it "start cash"). Resets cash, units and lane progress; keeps index,
gems, cosmetics ([[systems/collection-sim]] §5).

| Growth per rebirth / multiplier step | Greedy minutes per rebirth 1-10 [sim] | Reading |
|---|---|---|
| x2.5 / +0.5 | 23, 15, 16, 14, 16, 14, 17, 17, 20, 25 | flat - no rising wall, rebirths become routine |
| **x3 / +0.5 (default)** | 23, 16, 17, 18, 17, 19, 24, 23, 29, 38 | quick second run (the multiplier feels strong), then each run a bit longer |
| x4 / +1 (STB-like) | 23, 12, 12, 13, 14, 16, 18, 19, 24, 30 | similar shape, numbers explode faster |
| Field: Droid Tycoon | 10K, 150K, 975K, 2.95M ... 130B; x15, x6.5, x3, x3, x1.8, x1.8, x1.5, then **about x2.5 flat from rebirth 8** (36M after 14.5M) | [yt:StAW64k0HIY f1] |
| Field: STB (Roblox) | $500K ... $30Qa over 19 steps, geometric mean **x3.97** | [web:sab-rebirth] |

Real players at 1.5-2x the greedy time (guess) land the first rebirth at ~35-45 min, matching
[[systems/collection-sim]] §5. Never price rebirth in a loop of single purchases: if a "rebirth max" button exists, use
the closed form of the geometric sum (DevForum warns loops stall at high counts [web:df-rebirth]).

**Super rebirth** (week 2-4): needs rebirth 15 (default), resets rebirths to 0, grants x2 permanent on top (default);
Droid Tycoon has one, paying its own currency (Nova Crystals); sources disagree whether it opens at rebirth 12 or after cap 40 [teardowns/tycoons.md, web:allthings40] (the earlier "47K views" title cite was not backed by any file and is cut). Ship it when the top of the
leaderboard reaches rebirth 10-15, not at launch.

**Sinks scaled to income:** luck item 5 min of income, cosmetic trail 30 min, event-shop items in tokens; the main sink
is rebirth itself. **Steal loss cap:** a stolen unit is worth <= 10 min of the victim's income at minute 3
([[systems/collection-sim]] §5) - true by construction while the lane shows rows up to the player's best + 2.

**Currencies:** one at minute one ([[roblox-method]] check 5). A second currency only when it has its own source
(index, dailies, events - never the lane) and its own sink (cosmetics, machines), from week 1-2. Fortnite leaders run
several counters later in the game (Droid Tycoon: credits "68.18B" with "16.4x" under it plus three smaller counters
[yt:C58OhBm_1s4 f2]; GROW 4 stat pills [ref:formats/brainrot_sims.md §6]), but none at the first spawn.

---

## 6. First 60 s / first 10 min beat sheet (economy view)

The beats are [[systems/collection-sim]] §6; these are the numbers behind them [sim, defaults above].

| Time | Cash / rate | Economy beat |
|---|---|---|
| 0-12 s | $100 -> $80, rate $2/s | first buy (row 0) with the starting cash |
| 12-60 s | rate $2 -> $30/s, 5 purchases | row 1 at 0:12; second buy after a collect; the number moves every second |
| 1-3 min | rate ~$300/s (interpolated) | row 2 at 1:00, row 3 at 2:24; first "8/8 slots" and first slot upgrade ($1,000) in this window (guess) |
| 3-5 min | rate $2.3K/s at 5 min, cash reads in K | row 4-5; the Uncommon / Rare colours appear |
| 5-10 min | rate $35K/s at 10 min | row 6 at 8:00; first code reward = 5 min of income; first event x2 |
| leave at ~20 min | rate ~$480K/s, cash in M | rebirth bar ~30-40 % on the board, "earns while away (8 h cap)" ([[systems/sim-progression-save]] §5) |

---

## 7. Screen and world

HUD budget and slots: [[systems/collection-sim]] §7 and [[hud-budget]]. Economy-specific rules:
- **Bottom-left block:** cash as the hero number (green, outline, 5-6.5 % H [ref:hud-budget.md §2 #2]), cash/s under
  it, the multiplier beside it ("x16.4" as in Droid Tycoon [yt:C58OhBm_1s4 f2]). Currency icon before the number, one
  icon and colour per currency [ref:simulator-design.md §3].
- **Same formatter everywhere** (HUD, toasts, price labels, boards): "$1.15B" on the label must equal "$1.15B" in the
  wallet, or players distrust the price.
- **Can't afford:** price label red + error sound, never a purchase prompt [ref:simulator-design.md §3].
- **Roll-up:** the cash counter counts up to the real value; coins burst by log(amount), 5-20 coins
  [ref:simulator-design.md §3].
- **World:** price, rarity, $/s on each unit (static per row, section 3); the rebirth stall shows "next: $10M + 2 Gold
  <unit>" with a bar; odds board by the lane with post-luck odds.

---

## 8. Build order and tests

1. **Curve sheet + simulation before Verse** (1 h): enter the row formula, slots and rebirth; run the greedy sim.
   Test: first buy <= 15 s, no gap > 60 s in the first 10 min (greedy), row 6 by 8-10 min, rebirth 1 by 20-30 min
   greedy.
2. **`econ_curve` + `bignum_format`** with a private-code self-test that prints 0, 999, 9,999, 999,999, 1e15,
   9.999e17, 1e33, 1e66, 1e300. Test: no "1000K", no "10.0k", trailing zeros stripped, prices equal the sheet.
3. **`econ_ledger` + save:** every cash change through one function. Test: rejoin keeps cash to the last digit shown;
   adding a 5-minute reward at $1e18 changes the number.
4. **Stopwatch run** with 3 fresh accounts (no debug): log the time of every purchase. Test: no gap > 90 s in the
   first 10 min ([[systems/collection-sim]] §8 step 4); real times <= 2x the [sim] table.
5. **Rebirth chain** with `econ_debug` (x10 time scale): rebirths 1-10. Test: each run time rises gently (the
   default table's shape); the second run is faster than the first; no row needs > 20 min at any rebirth.
6. **Remove `econ_debug`** from the published build (compile flag off) - check on the live code that the button is
   gone.
7. **Gate after launch** ([[systems/collection-sim]] §8 step 7: D1 >= 40, >= 2.0 sessions/day). Economy checks in
   the same days 1-3: median time to first rebirth 30-60 min (guess band); share of returning players with rebirth
   >= 1 above half (guess). If D1 fails, fix the come-back layer first; re-tune curves only if the stopwatch shows
   gaps. **Live re-tunes never lower what players own:** change prices of rows not yet released, add rows, raise
   multipliers in events - never cut income of owned units.

---

## 9. Money within Epic's rules

Offers and the rule list: [[systems/sim-monetization]] and [[systems/collection-sim]] §9. Economy-specific lines:
- A paid "x2 cash" multiplies everything: count it once, **multiplicatively with the rebirth multiplier but never
  stacked with itself**; state the duration ([[roblox-method]] §6).
- **Do not sell the main currency or rebirths.** The leaderboard (cash/s, rebirths) is the status; selling it makes
  status purchasable and touches "gameplay advantage" flags (Consequential to Gameplay) [ref:fortnite-fit.md §5].
- Nothing paid touches a luck roll or a wheel (rule 4.4.15, from 2026-01-20) [ref:roblox-method.md §6]; paid random
  items need percentages and the `PaidRandomItem` flag.
- Monetize after the gate after launch passes.

---

## 10. Where the one new word goes

The maths is common property (every leader runs price = income x payback and a geometric rebirth ladder); copying a
game's exact ladder, names and numbers 1:1 is not. Own:
- **the unit of the number** (cash, credits, honey, watts) and its icon - the word players say ("I have 4 Qi
  <unit>"),
- **the mutation names and looks** (Fortnite's own rarity colours first; own tier names above Mythic),
- **the name of the prestige** (rebirth, ascend, franchise, overhaul) and of the super layer,
- the **numbers themselves**: tune the two knobs (3.5x income, 1.45x payback) and the ladder (x3) on the own
  stopwatch, never from another game's table.

---

## 11. Open points

- The Fortnite leaders' own catalogue prices, payback per row and starting cash are not measured (only Droid Tycoon's
  rebirth costs from a fan table [yt:StAW64k0HIY f1]); storyboards with `yt_frames.py --sb 0` on a PC could time them.
- Real-player factor vs the greedy sim (1.5-2x) is a guess; measure it with the stopwatch run in step 4.
- Verse float range, int range, `Floor` / `ToString` behaviour, Stat Creator's value type and the Analytics device
  are not verified here (verify in digest).
- Roblox guides disagree on mutation / trait stacking and on STB's rebirth table; the defaults above are a choice,
  not a copy (sources: [web:sab-mut], [web:gag-mut] search summaries; [web:sab-rebirth] opened).
- `econ_sim2.py` lives in the research workspace (`v3/econ_tools/`); worth moving into `scripts/` as a tuning tool
  once it reads the curve from the same data rows as Verse.

Sources (opened 2026-12-03 unless marked): [web:sab-rebirth] allthings.how/steal-a-brainrot-rebirth-guide-first-rebirth-requirements-and-rewards/
- [web:df-suffix] devforum.roblox.com/t/suffix-number-causes-round-up-issue/2395159 - [web:df-rebirth]
devforum.roblox.com/t/simulator-rebirth-formula/3162074 and /t/rebirths-math-problem/768366 (search summaries) -
[web:sab-mut] beebom.com/steal-a-brainrot-mutations-and-traits-list (search summary) - [web:gag-mut]
allthings.how/grow-a-garden-mutations-all-types-how-to-get-them-stacking/ (search summary) - suffix convention K ... Dc:
devforum.roblox.com/t/formatnumber-universal-number-formatting-system-for-roblox/3974899 (search summary). Frames:
`v3/frames/sys_sim-economy/` (C58OhBm_1s4 f2, StAW64k0HIY f1-f2; C58OhBm_1s4 f1/f3 and StAW64k0HIY f3 show no HUD).

---

## Verification (skeptic, 2026-12-03)

- **checked:** 40 numbers / claims. All 8 island rows re-run with `fn_platform.py island` (STB 58/48 3.98, GO UP 59/54 6.15, GROW 66/66 3.80, Droid 59/41 1.92, Miner 58/42 2.39, THROW 30/9 1.70, SUPERMARKET 15/3 1.40, Ice Cream 5/1 1.14) plus BUILD A HOUSE 44/25 1.95 and +1 Anime Fruit 18/2 1.36 via `find`; the 26 / 182 group (45.5 % / 54.5 % of players, D1 47.5 / 13.7, D7 33 / 2, sessions 2.38 / 1.26, minutes 69 / 29) recomputed from the snapshot (208 islands); the row table and [sim] results re-run with `econ_sim2.py` (first rebirth at 10M = 22:37); 4 x 256 KB, Vending 999, Real Time Clock, 50-5,000 V-Bucks, rule 4.4.15, `PaidRandomItem`, Consequential to Gameplay, hud-budget 5-6.5 % H, simulator-design UI rules against the reference files; Droid Tycoon table (frame f1) and HUD "68.18B / 16.4x" (frame f2); STB rebirth page (opened).
- **corrected:** sessions median 2.39 -> 2.38; "10^30 reads as $4.5Qi" -> 4.5e30 = $4.5No; Droid ladder ratios (x2.5 flat starts at rebirth 8, not 7; rebirths 4-7 are x1.8 / 1.8 / 1.5); STB multiplier x0.5 -> x19 (not x1), the $5K..$250T is a per-rebirth cash reward; Droid ladder labelled as the 17-row guide; "$90M" first-rebirth example -> $10M; "How To Super Rebirth 47K views" cut (no file backs it), replaced by teardowns/tycoons.md (Nova Crystals, threshold disputed).
- **marked / flagged:** x2.5 vs x3 rebirth conflict with collection-sim §5 (noted at the line); dangling links to sim-progression-save, sim-live-ops, sim-monetization, rng-roll, training-plus1; Roblox mutation values and DevForum threads remain search-summary only; Verse int/float limits, `Floor`/`ToString`, Stat Creator int type, Analytics device stay (verify in digest). Gates: HUD <= 8 groups, centre free, native first, no paid steals / wheels / pressure timers: no conflict found (cash block bottom-left is within collection-sim §7; second currency only week 1-2; x2 cash paid is allowed there too, but fortnite-fit flags gameplay-advantage items "Consequential to Gameplay" - flag it when selling).
- **trust:** medium-high. Numbers are reproducible; mechanics beyond the opened sources are defaults, not measured facts.
