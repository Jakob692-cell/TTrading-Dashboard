# System blueprint: the mining / digging / breaking simulator in Fortnite ("mine for X", "break the X")

> **Read when:** a sim is pitched where the source verb is *hitting the world*: pickaxe tiers, ore or block layers that
> get harder with depth, a backpack to sell, a huge thing to break ("MINE / DIG / BREAK / DRILL / SMASH <noun>").
> Read after gates 1-3 (`SKILL.md`) and gate 7 ([[roblox-method]]). This file lists only **what differs** from the
> collection sim: base, economy, clocks, codes, live show, HUD rules and money rules are linked to
> [[systems/collection-sim]] by section number. The why per island is in [[formats/brainrot_sims]] §11; native limits
> in [[fortnite-fit]] §4-5.
>
> Status: written 2026-12-03 from the Epic API snapshot (full days 23-29 Nov 2026), the references above, 6 gameplay
> frames and Roblox guide pages. Numbers tagged **(default)** are design starting values to tune on a private code, not
> measured facts. Verse here is structure, not compiled code; names marked (verify in digest) were not seen in the
> references - check them against the project's Verse digest ([[verse-gotchas]]) before writing them.

---

## 0. The one thing to understand first

**Yes, it retains - but only as the source verb of a sim with a base or a deep tycoon behind it.** "Break the big
thing" on its own pulls the most traffic of the whole family and keeps almost nobody. Gate used: D1 >= 30 and >= 1.8
sessions per player per day [api].

| Island | Shape (frames / title) | Players/day | D1 / D7 | Sessions/day | Min/session | Verdict |
|---|---|---:|---|---:|---:|---|
| Miner Tycoon 2 2311-7649-8274 | mine star-rated rocks, 4 resources to Qd / NQd, drills, skills, quests, bosses | 1,557 | **58 / 42** | **2.39** | 126.1 | **retains** (301 min per player per day) |
| MINE FOR BRAINROTS 3379-0707-4811 | mine -> strength gates caves -> carry a creature to base pedestals; rebirth, index, event | 1,587 | **49 / 31** | **2.26** | 44.9 | **retains** |
| Break The Egg 8440-2283-1538 | collection-sim skeleton with a break verb | 6,737 | 36 / 13 | 1.76 | 31.1 | D1 passes, sessions and D7 fail |
| BREAK AND STEAL FOR ANIMALS 8082-6613-0855 | break + steal | 1,022 | 23 / 11 | 1.38 | 27.4 | no |
| BREAK THE MOUNTAIN 2614-5583-6181 | one shared mountain with an HP bar, tool shop, machines | **35,907** (trend x30.5) | 13 / 2 | 1.13 | 21.3 | no - the biggest riser, nobody returns |
| SMASH VERITY FOR SCP MONSTERS 7695-4056-9550 | smash-for clicker tycoon | 20,614 | 13 / 3 | 1.27 | 23.6 | no |
| +1 Drill Evolution 9821-7888-3528 | +1 clicker | 15,762 | 12 / 3 | 1.22 | 32.2 | no |
| DIG DINOS 1305-3213-4657 | dig tycoon, trend x8.7 | 2,352 | 16 / 1 | 1.25 | 32.1 | no |
| Detect And Steal An Egg [Dig] 1661-8482-5209 | detect + dig + steal; peak CCU 1,524 above daily players | 1,255 | 15 / 1 | 1.24 | 27.7 | no - a spike without the loop ([[formats/brainrot_sims]] §11 point 3) |
| Dig for Rocks / Dig For Eggs / BREAK SLIME FOR BRAINROTS / DESTROY THE MOUNTAIN | "<dig / break> for <noun>" | 313-829 | 12-19 / 2-7 | 1.17-1.33 | 25-37 | no |

Source: `fn_platform.py find / island` [api]. Title words over the platform (islands >= 1,000 players/day, median D1):
"miner" 1 island, 58; "mine" 5, 39 (mixed with Minecraft titles); "break" 7, 23; "dig" 6, 15; "drill" 1, 12;
"pickaxe" 1, 7 [api]. Note: both retainers are small (~1,550 a day); the traffic sits with the non-retainers.

**What differs between the two retainers and the rest** (from frames; the losers' insides were not opened, so the
"absent" side is (guess)):
- **Mining feeds something that stays.** MINE FOR BRAINROTS: mining pops "+2" strength pickups, the strength number
  (230) gates the next cave, the quest says "Grab a Brainrot 4/9", and the creature goes to pedestals on a red lane
  with "COLLECT ALL" [yt:t78kJ-qvW_Q f1,f2]. Miner Tycoon 2: rocks carry 1-3 stars, four resource rows climb to 6.66 Qd /
  91.73 NQd, a drill can be activated to mine for you [yt:eaL1WMk6ZxU f2,f3]. BREAK THE MOUNTAIN shows one shared
  "5.9K / 50K" bar for "WORLD 1 - GREEN HILL", a tool shop and machines - progress lives in the mountain, not in a base
  [yt:YGUTVFopQ9s f2,f3].
- **Clocks and quests on screen.** MINE FOR BRAINROTS: "POISON EVENT 17:14", three boost timers (x2 17:14, x2 57:54,
  x4 13:20), a level bar "23/129", daily quests with "+25,000 XP" accolades, a rebirth slot with a % ring
  [yt:t78kJ-qvW_Q f2,f3]. Miner Tycoon 2: three timers (15:04, 02:32, 00:06), "SKILL / REWARD / UPGRADE AVAILABLE"
  [yt:eaL1WMk6ZxU f2,f3]. No clock is visible in the BREAK THE MOUNTAIN frames (guess: none exists).
- **Long ladders.** Qd / NQd numbers, rebirth multipliers x1.0 -> x3.0 shown next to cash [yt:t78kJ-qvW_Q f1,f3].

**One-sentence shape** (gate 1): *"Mine down through <own layers>; every layer hides better <own creatures> - carry them
to your base, they earn while you dig deeper."* Own layers, own creatures, own big rock. Never MINE FOR BRAINROTS' red
lane, pedestals or name, never Miner Tycoon 2's star rocks 1:1.

**"Break the X" (one giant object) does not retain as an island** (D1 12-16, 1.1-1.3 sessions [api]). Use it only as
an **event inside the sim**: a server-wide "BIG ROCK" with a shared HP bar every 1-2 h, rewards by contribution (§3, §5).

---

## 1. System map (only the changed part; the rest is [[systems/collection-sim]] §1)

```
 HUB + BASES (ring) ──> MINE MOUTH ──> LAYER 1 ──> LAYER 2 ──> ... LAYER N   (gate = pickaxe power >= layer hardness)
                          ^   │ sell pad      │ hit blocks: ore -> BACKPACK (cap)         │ rare block -> CREATURE
                          │   v               v                                           v
                          └── ELEVATOR (to deepest unlocked layer) <── backpack FULL ── carry to BASE (collection-sim)
 PICKAXE TIERS (cash) ──> power ──> faster breaks + deeper layers      BACKPACK UPGRADES (cash) ──> longer trips
 CLOCKS: mine refill 10 min · rich vein 30-60 min · BIG ROCK server event 1-2 h · weekly show (collection-sim §5)
 REBIRTH resets cash, pickaxe, backpack; keeps base, index, deepest-layer record, x multiplier
```

| # | System | Differs from collection-sim? | Must exist at launch? |
|---|---|---|---|
| 1-2, 6-7, 10, 12-19 | profile, currency, base, collect pad, rebirth, index, clocks, show, codes, daily, leaderboard, live ops, money | same - [[systems/collection-sim]] §1 | as there |
| 3 | Source = **layered mine** of breakable blocks, ore and creature table per layer | new | yes (6 layers) |
| 4 | Catalogue: **ores** (sell value) + **creatures** (earn in base), both banded by layer | changed | yes |
| 5 | Carry: ore in a **backpack with a cap**; creatures carried home one at a time | changed | yes (backpack 10, creature cap 1) |
| 8 | Steal: base steal as collection-sim; in the mine **first hit wins** a rare block | changed | base steal: §11; race yes |
| 9 | Upgrades: **pickaxe tier** (hero stat), backpack, then speed / luck | changed | pickaxe + backpack |
| 20 | Hit detection + block HP | new | yes - prototype it on day 1 (it decides the build) |
| 21 | Mine refill (blocks come back on a clock) | new | yes |
| 22 | Elevator / depth shortcut | new | yes |
| 23 | BIG ROCK event (the "break the X" verb as an event) | new - an extra system, build only after the owner asks for or approves it (no unasked extras) | week 1 |
| 24 | Auto-drill (mines while you are away = offline earnings) | new - same: propose, do not add unasked | week 1-2 |

---

## 2. Data model and save budget (additions only)

Same two-map split, rules and budget as [[systems/collection-sim]] §2. Add to `sim_profile`:

```verse
# Structure sketch - verify syntax against the project's Verse digest before use.
    PickTier<public>:int = 0          # pickaxe tier inside this rebirth cycle; power comes from the table
    BackpackLevel<public>:int = 0     # cap comes from the table (10 at level 0, default)
    BackpackOre<public>:[]int = array{}   # count per ore id; small, saved so a disconnect does not eat a full pack
    DeepestLayer<public>:int = 1      # record, kept through rebirth (index of the dig)
    DrillLevel<public>:int = 0        # auto-drill rate, used by offline earnings
```

Rules that differ:
- **Blocks are never saved.** The mine is shared world state and refills on a clock; only the player's numbers persist.
  The limit is 4 maps x 256 KB per player per map; that is not the issue - thousands of block states per player would be [ref:fortnite-fit.md §2].
- **The backpack is saved** (ids and counts) - losing a full pack on a crash feels like theft by the game.
- **Creatures being carried are not saved** (same as climb: they were never yours until they touched the base).
- Write on sell, on tier buy, on layer record - never per hit. Hits are counted in memory and flushed with the sell.

---

## 3. Which device or module carries each system (only new or changed rows)

Everything not listed: [[systems/collection-sim]] §3. Island settings first: building **off**, native resource gain
from harvesting **off or hidden** (the HUD resource counters off: `Show Wood / Stone / Metal Resource`
[ref:hud-native.md row 14]) so the pickaxe swing does not hand out building mats; fall damage off inside the mine.

| System | Carried by | Verse needed for | Lesson / limit |
|---|---|---|---|
| Mining verb | **the player's own native pickaxe** (harvesting tool) on placed props | - | swinging at props is a C1 = 2 native verb ("swing at props") [ref:fortnite-fit.md §6.2]. You cannot give a player a Fortnite pickaxe he does not own [ref:fortnite-fit.md §5]; a held custom pickaxe needs the beta custom-item path (BSE: "needs an owner click") [ref:fortnite-fit.md §4] - so **tiers are numbers and VFX, never a new mesh in the hand** |
| Hit detection | **Prop Manipulator** device per block group (damaged / destroyed events; field and event names: (verify) - not seen in the references, only its failure at hiding is documented) | per-hit: subtract the player's power from the block's Verse HP, play the hit effect | the owner's Prop Manipulator failed at hiding floors in 10 FLOORS and `creative_prop.Hide` worked [ref:fortnite-fit.md §7] - test both on day 1; fallback below |
| Block HP | Verse map block-id -> HP; the prop itself has high native health so it does not break by Fortnite's own numbers | hardness per layer, power per tier | one event per hit, no polling; a hit on a block above your tier shows "NEED PICKAXE 5" floor text |
| Block break | `creative_prop.Hide` (or Prop Manipulator hide; verify in digest) + a parked VFX Spawner + Audio Player per layer; per-hit squash, crack stage and pitch-stepped hit sound as the geode of [[reveal-choreography]] §2.2 | grant ore / roll for a creature | park, don't spawn (0.3 s server hitch at runtime spawn) [[systems/collection-sim]] §3 "Feedback" |
| Fallback hit detection | a Skilled Interaction or hold-interact on each block ("hold to dig") | same | C1 stays 2 (walk + interact), but the pickaxe feel is lost - only if the hit test fails [ref:fortnite-fit.md §6.2; §3 row 23] |
| Layers | stacked rooms / terraces below the hub, each a 10 x 10 block field (default), one big sign "LAYER 3 - PICKAXE 3" | - | Roblox Treasure Hunt Simulator runs 10 x 10 dig sites that reset every 30 min, hardness 5 / 50 / 150 by depth band [web:wikibooks-ths] |
| Layer gate | geometry + hardness: blocks of layer N cannot be damaged below tier N-1 | gate check in the hit handler | no barrier, no door: the rock is the gate |
| Elevator | Teleporter pair per unlocked layer at the mine mouth + one up-teleporter on each layer to the sell pad | enable per player by DeepestLayer (per-player enable: (verify) - not in the references) | depth must not be re-dug after a rejoin |
| Backpack | a number, not items (hotbar is 5 slots; item stacks are fragile) [ref:fortnite-fit.md §4] | cap check, "FULL" state | storage caps appear in ~58 % of Roblox sims, always with a free way to expand [ref:simulator-design.md §1] |
| Sell pad | Trigger on a floor pad at the mine mouth and next to every second layer's elevator | sum ore x price x multipliers -> cash | walk-over, never a prompt [ref:simulator-design.md §3] |
| Creature in rock | a "glowing block" variant prop; the last hit plays the geode post-hit timeline of its class ([[reveal-choreography]] §2.2: free at 0.46 / 1.05 / 1.35 / 2.8 s), then a **Capture Item Spawner** gives the native carry | roll table per layer, pity | same carry rule as [[systems/collection-sim]] §3 "Carry"; cap 1 |
| Mine refill | Timer device (10 min, default) -> Verse shows all hidden blocks of the layer, rerolls rare blocks | refill, reroll | the refill countdown is the short clock on the HUD and on a board at the mine mouth |
| Rich vein | 1 of N pre-placed vein props per layer enabled by the clock | which vein, guaranteed rarity | first hit wins; announce 60 s before ("VEIN IN LAYER 4 SOON") |
| BIG ROCK event | one large prop in the hub with a world HP bar (scene-graph digit quads or a texture bar; live numbers only where they pay [ref:fortnite-fit.md §4]) | shared HP scaled to players present, contribution per player, reward tiers | bosses ~1 min solo with the best tool, party targets rescale on join / leave [ref:simulator-design.md §1] |
| Auto-drill | a prop drill on the player's base plot with an on / off look | drill rate x time -> ore into a capped store, collected on the base pad | Miner Tycoon 2 shows "Activate Drill" and a running timer [yt:eaL1WMk6ZxU f2]; feeds the offline-earnings rule of collection-sim §2 |
| Upgrade stalls | Conditional Button / stall + small menu on step-on; a Conversation device NPC is fine for "talk to the smith" | price curves | MINE FOR BRAINROTS sells strength multipliers (x2, x25) at an NPC stall with "SPEAK!" [yt:t78kJ-qvW_Q f3] |

---

## 4. Verse modules (new ones; reuse the rest)

Reuse unchanged: `sim_catalogue`, `sim_profile_store`, `sim_economy`, `sim_base`, `sim_steal`, `sim_rebirth`,
`sim_clock`, `sim_codes`, `sim_hud`, `sim_admin` ([[systems/collection-sim]] §4). `sim_source` becomes:

| Module | Owns | Listens to | Writes |
|---|---|---|---|
| `mine_layers` | layer table: id, hardness, ore table, creature table, block list, refill time | refill timers | block HP map (session only), hidden set |
| `mine_hits` | hit handler: power from PickTier x rebirth, damage, break, first-hit-wins on rare blocks | Prop Manipulator damaged events (verify in digest) | block HP, triggers `mine_loot` |
| `mine_loot` | ore grant into the backpack, creature roll + pity, "FULL" state | `mine_hits` | BackpackOre, grants a carryable |
| `mine_sell` | price per ore, multipliers, sell | sell pad triggers | Cash, clears BackpackOre, one save |
| `mine_depth` | DeepestLayer, elevator enables, "first time on layer N" reward | layer entry triggers | DeepestLayer |
| `mine_bigrock` | event HP, contributions, reward tiers | `sim_clock` start, hits on the big rock | server flags, rewards |
| `mine_drill` | auto-drill rate, store cap, offline share | 1 s economy loop (one loop for the island) | drill store on the base |

Performance: a hit is an event, not a tick. Keep **visible breakable props per server under ~1,000** (guess: 6 layers x
100 blocks + vein and event props), well inside the ~5,000 placed-actor line [ref:fortnite-fit.md §6.2 C4]. No physics
debris (General Physics is Beta and >50 simulated shapes hurt [ref:fortnite-fit.md §4]); the break is a hide + a parked
VFX burst.

---

## 5. Numbers and curves (start values to tune)

All **(default)** unless tagged. Tune with a stopwatch on a private code.

**Hit and break** (pickaxe swing rate on props: not measured - assume ~1.5 hits/s (guess)):

| Your tier vs layer | Hits to break a normal block | Note |
|---|---|---|
| tier = layer | 2-3 | the "right" feel: a block every ~2 s |
| tier one below | 8-12 | possible but slow - the visible reason to upgrade |
| tier two+ below | no damage | floor text "NEED PICKAXE n" |
| one above | 1 | the reward of an upgrade is felt at once |

**Layers and pickaxe:** layer hardness x4 per layer, pickaxe power x3.5-4 per tier, ore value x5 per layer (so each
layer pays more per second, not only per block). Treasure Hunt Simulator steps hardness 5 -> 50 -> 150 across its
first bands [web:wikibooks-ths]; Roblox shovel ladders run from 100 coins to 225,000 with level locks at 7 / 12 / 21 /
55 [web:gamezebo-digit]. Launch with **6 layers** (default), add one layer a week as content.

**Backpack:** start **10** ore (Treasure Hunt Simulator starts at 10 [web:wikibooks-ths]); fills in ~25-35 s on
layer 1; each upgrade +50 % cap, price x2. **A sell trip never takes more than ~10 s** (sell pad at the mouth and at
every second elevator). First upgrade affordable after the second sell.

**Creature drops:** 1 creature-block per ~40 blocks on layer 1 (default), rarer bands deeper; **the first glowing
block is placed in view of the spawn** so every player carries a creature home inside 90 s. Pity and rarity ladder as
[[systems/collection-sim]] §5.

**Clocks** (in addition to collection-sim §5):

| Horizon | Default | Shown where |
|---|---|---|
| short | mine refill every 10 min per layer (Treasure Hunt: 30 min [web:wikibooks-ths]); staggered so one layer is always fresh | HUD timer + board at the mine mouth |
| short | event 5 min (double ore, poison / lava skin on a layer); MINE FOR BRAINROTS runs a "POISON EVENT" timer [yt:t78kJ-qvW_Q f2] | HUD top |
| mid | rich vein every 30-60 min, announced 60 s ahead | board |
| mid | BIG ROCK every 1-2 h: shared HP = 60 s x (sum of present players' power) (default); everyone who hit it gets a reward tier by share | hub board, HUD bar during the event |

**Rebirth:** as collection-sim §5; resets cash, pickaxe tier, backpack and the elevator; keeps base creatures, index,
DeepestLayer record and the multiplier (Treasure Hunt rebirth: resets tools, packs and pets, keeps cosmetics, +0.5
multiplier [web:wikibooks-ths]). The elevator reset is what makes the re-dig fast and satisfying with the multiplier.

---

## 6. First 60 seconds / first 10 minutes (target)

| Time | Beat | System |
|---|---|---|
| 0-5 s | loading card with ONE tip that names a clock ("The mine refills every 10 min!") | clock |
| 5-10 s | spawn on your plot facing the mine mouth; in view: layer 1 blocks, a glowing block, the sell pad, others' bases | world |
| 10-20 s | first swings; a block breaks in 2-3 hits; "+1 Copper" pops | mine_hits |
| 20-45 s | backpack "10/10 FULL" -> sell pad 5 m away -> first cash; first pickaxe tier affordable | sell, upgrades |
| 45-90 s | the glowing block: a creature; carry it to the base; it earns per second | carry, base |
| 2-4 min | pickaxe 2: layer 1 blocks break in one hit (felt upgrade); layer 2 opens; first backpack upgrade | depth |
| 4-6 min | someone takes a rare block in front of you (first hit wins); a rich vein is announced | race, clock |
| 6-10 min | first mine refill ("LAYER 1 REFILLED"), first event (double ore 5 min), layer 3 sign in view ("PICKAXE 3") | clock |
| leaving at ~20 min | visible: refill countdown, BIG ROCK in 47 min, rebirth bar, "drill mines while you are away (8 h cap)" | come-back |

No tutorial panel. MINE FOR BRAINROTS uses a one-line quest strip with arrows on the floor ("Follow the arrows to the
first cave 3/9") [yt:t78kJ-qvW_Q f1]; the native Tracker / Progression quests can carry that strip
[ref:fortnite-fit.md §3 rows 29, 41].

---

## 7. Screen and world

HUD budget as [[systems/collection-sim]] §7 (<= 8 groups, centre free) [ref:hud-budget.md]. Changes:
- **bottom-left:** cash + multiplier + **backpack "7/10"** (the second number the player needs; MINE FOR BRAINROTS
  stacks cash "(x2.0)", strength multiplier and carry "0/1" in this corner [yt:t78kJ-qvW_Q f2]).
- **top-left:** the nearest clock (refill or event); the BIG ROCK HP bar replaces it during the event (top-centre).
- **quickbar (conflict, (verify)):** [[systems/collection-sim]] §7 hides the native quickbar for sims, but here the native pickaxe is the verb. Whether the pickaxe stays usable with the quickbar hidden is untested - test it in the day-1 hit test; if not, keep the native quickbar (hotbar 5 slots) and drop the custom hotbar row.
- **group count:** bottom-left cash/multiplier/backpack, top-left clock, top-right leaderboard, top-centre logo / BIG ROCK bar, bottom-right boosts, crosshair, key hints = 7 groups, inside the <= 8 gate, centre free except the crosshair and Fortnite's interact prompt; the BIG ROCK bar sits top-centre, never in x 30-70 % / y 30-70 %.
- **crosshair:** keep it - the pickaxe aims (Miner Tycoon 2 keeps a crosshair [ref:hud-budget.md table]).
- **native damage numbers:** test them on props (HUD Controller `ShowDamageNumbers` [ref:fortnite-fit.md §3 row 31]);
  if they show Fortnite's own numbers rather than your Verse damage, switch them off and use a parked "+ore" pop.
- World: one sign per layer (name + pickaxe needed), the refill board at the mouth, "NEED PICKAXE n" on blocks you
  cannot hurt, star or colour marks for block rarity (Miner Tycoon 2 puts 1-3 stars over each rock [yt:eaL1WMk6ZxU f2]).

---

## 8. Build order and tests

1. **Day 1: the hit test** (decides the build). 30 props, a Prop Manipulator, native pickaxe. Test: a hit event arrives
   for every swing (count 50 swings), the prop does not break by native health, hide + restore works 100 times, resource
   gain is off. If any fails, switch to the hold-to-dig fallback (§3) before building anything else.
2. **One layer + backpack + sell + save.** Test: first block <= 20 s, first sell <= 45 s, rejoin keeps the backpack.
3. **6 layers, pickaxe tiers, elevator, creatures to the base** (base from [[systems/collection-sim]] §8 step 1).
   Test: a creature reaches the base inside 90 s; layer 3 at 6-10 min; no purchase gap > 90 s in the first 10 min.
4. **Clocks:** refill, event, rich vein, BIG ROCK with 1, 3 and 6 players (HP rescales). Test: at minute 20 two clocks
   are visible and one is under 15 minutes.
5. **Rebirth, codes, index, auto-drill**; then look slice, HUD pass and screenshot review as collection-sim §8 steps 5-6.
6. **Launch** with 6 layers, 30+ creature rows, 12+ ore rows. **Gate after launch (days 1-3):** D1 >= 40 % and >= 2.0
   sessions per player per day ([[roblox-method]] §5). If it fails and minutes per session are high but sessions low
   (the BREAK THE MOUNTAIN pattern: 21 min, 1.13 [api]), the mine is fun and the come-back is missing: fix clocks,
   base earnings and auto-drill before adding layers.

---

## 9. Money within Epic's rules

As [[systems/collection-sim]] §9. Mining-specific:
- fine: x2 ore for 30 min (duration stated), a permanent backpack size bonus, a "sell anywhere" item (time), cosmetic
  hit effects and block-break trails, an extra auto-drill slot;
- never: paid damage or a paid share of the BIG ROCK reward (that sells the win against other players), paid rights to
  a rich vein, paid "skip the layer gate" that lets a buyer take rare blocks from free players, anything paid near a
  luck spin (rule 4.4.15).

---

## 10. Where the one new word goes

Keep the skeleton (layers, pickaxe tier, backpack + sell, base, clocks, show). Own:
- **what is in the rock** (own creatures, fossils, crystals - the thing that goes to the base),
- **the layers' identity** (each layer a biome: ice, lava, crystal, sky-cave; events re-skin a layer),
- **the big rock** (what breaks in the server event and what falls out of it).
Title shape: `MINE <FOR|THE> <OWN NOUN>`; "dig" and "break" titles retain worse than "mine / miner" on today's data
([api] words above) - the word is not the cause (§0), but there is no reason to pick the weaker one.

---

## 11. Open points

- Does a Prop Manipulator (or any device) report **every pickaxe hit** with the hitting player, and does it still fire
  when the prop's native health is high or the prop is set invulnerable? Not in the references - day-1 test (§8 step 1).
- Native pickaxe swing rate on props and whether native damage numbers show on props: not measured.
- Base steal in a mining sim: MINE FOR BRAINROTS is classed steal_collect [api] but no steal was seen in 3 frames;
  launch with the in-mine race and collection-sim's steal only if the 3-6 player test shows the base loop is too quiet.
- MINE FOR BRAINROTS ties mining to a **strength** stat instead of bought pickaxe tiers [yt:t78kJ-qvW_Q f2]; which
  feels better on Fortnite (grind the stat vs buy the tier) is untested - try both on the private code.
- Roblox originals' exact numbers (Mining Simulator 2 backpack sizes, layer depths, rebirth costs) were not found in a
  readable source; the guides that came up were blocked or promotional [web:pgg-ms2]. The Treasure Hunt Simulator
  tutorial is the only numeric source used.

Sources (web): [web:wikibooks-ths] https://en.wikibooks.org/wiki/Roblox_Studio_Tutorials/Treasure_Hunt_Simulator -
[web:gamezebo-digit] https://www.gamezebo.com/walkthroughs/dig-it-shovel-progression/ - [web:pgg-ms2]
https://progameguides.com/roblox/how-to-rebirth-fast-in-roblox-mining-simulator-2/ (search summary only, page 403).
Frames: `v3/frames/sys_mine-dig-break/` (t78kJ-qvW_Q = MINE FOR BRAINROTS, eaL1WMk6ZxU = Miner Tycoon 2,
YGUTVFopQ9s = BREAK THE MOUNTAIN).

---

## Verification (skeptic, 2026-12-03)

- **checked:** 24 items. All island rows re-run with `fn_platform.py island` (9 codes) and `find` (the 4 small "dig / break" islands: ranges 313-829 players, D1 12-19, D7 2-7, 1.17-1.33 sessions, 25-37 min all hold) plus `words` for the title-word stats (miner / mine / break / dig / drill / pickaxe all match). Roblox facts re-read on the cited pages: Treasure Hunt Simulator (10 x 10 sites, 30-min reset, strength 5 / 50 / 150, start pack 10, rebirth resets tools / packs / pets, keeps skins, +0.5 multiplier) and Dig It (100 to 225,000 coins, level locks 7 / 12 / 21 / 55). Section refs in fortnite-fit (§2 persistence, §3 rows 23 / 29 / 31 / 41, §4 custom items and General Physics, §5 pickaxe, §6.2 C1 / C4, §7 10 FLOORS), hud-native row 14, simulator-design (58 % storage caps, bosses ~1 min) and collection-sim (0.3 s hitch, rule 4.4.15, HUD <= 8 groups) all found.
- **corrected:** "256 KB per map" -> "4 maps x 256 KB per player per map" (§2). Prop Manipulator damaged / destroyed events and per-player teleporter enable now carry (verify) (§3). Added the quickbar conflict with collection-sim §7 (hidden quickbar vs native pickaxe) and the 7-group HUD count (§7). Systems 23 / 24 (BIG ROCK, auto-drill) marked as unasked extras that need approval (§1). No island number was wrong.
- **marked (verify):** hit-event availability of Prop Manipulator, per-player Teleporter enable, native pickaxe with hidden quickbar, native swing rate (~1.5 hits/s stays a guess), Mining Simulator 2 numbers (not found, already stated in §11).
- **gates:** no paid steals, prize wheels or pressure timers appear; the vein announcement and refill clocks are info clocks, not purchase timers. Native first holds except block HP in Verse (justified, tested day 1).
- **trust:** high for numbers and Roblox facts; medium for the Fortnite device behaviour, which rests on an untested day-1 hit test.
