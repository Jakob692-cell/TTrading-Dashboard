# System blueprint: the grow-bigger / size simulator in Fortnite

> **Read when:** a sim is pitched where the verb is *getting bigger* - "eat to grow", "be tall / be fat for <noun>",
> "+1 size", size tiers, "bigger means stronger or taller", a BIGGEST leaderboard, hole / blob / agar games ("eat the
> city"). Read after gates 1-3 (`SKILL.md`) and gate 7 ([[roblox-method]]). This file only lists **what differs** from
> the collection sim: base, economy, steal, clocks, codes, live show, HUD and money rules are the same and are linked to
> [[systems/collection-sim]] by section number. Trained-stat rules (session buffer, movement tiers, stat gates) come from
> [[systems/training-plus1]]; the why per island is in [[formats/animals_evolution]] (Eat the Ice Cream) and
> [[formats/brainrot_sims]] (GROW THE BRAINROT).
>
> Status: written 2026-12-03 from the Epic API snapshot (full days 23-29 Nov 2026), the references above, 3 frames of one Roblox
> Eat the World Short (`S/v3/frames/sys_size-grow-sim/FguB8daR-xg_*`; EbO0YOcrTuE is an animated clip, not used) and
> Roblox guide pages. No Fortnite size-sim gameplay video was found.
> Numbers tagged **(default)** are design starting values to tune on a private code, not measured facts. Verse here is
> structure, not compiled code; names marked (verify in digest) were not seen in the references.

---

## 0. The one thing to understand first

**No - the grow-bigger sim as its own game does not retain on Fortnite.** Not one size-titled island passes the gate
(D1 >= 30 and >= 1.8 sessions per player per day). On top of that, **Fortnite has no native way to make a player's
avatar bigger**: no device in [[fortnite-fit]] scales the character, and the only route to a different body is a hidden
player plus a replacement character, which the owner ruled out ([ref:fortnite-fit.md §4 "custom player movement"]).
Size retains only when **the thing that grows is owned and earns in a base**, and the eating is the trip that feeds it.

| Island | Shape | Players/day | D1 / D7 | Sessions/day | Min/session | Verdict |
|---|---|---:|---|---:|---:|---|
| GROW THE BRAINROT 0017-2877-1308 | creatures on pedestals level up ("Lv:MAX", HP / ATK), raid boss clock, trades | 55,317 | **66 / 66** | **3.80** | 55.4 | **retains - growth applied to owned creatures, not to you** |
| GROW YOUR BRAINROT FARM 1906-1670-0956 | grow creatures on a farm plot | 73 | 39 / 29 | 1.66 | 26.0 | D1 passes, sessions just under; tiny |
| My Giant Burger 8348-1270-5517 | one giant object on your plot grows (tycoon) | 36,321 | 22 / **15** | 1.26 | 21.6 | no, but D7 holds: an owned big thing keeps a core |
| Eat the Ice Cream 1851-7339-4722 | scoop a shared mountain, BRAIN FREEZE meter, server bar "MOUNTAIN EATEN %" | 42,489 | 5 / 1 | 1.14 | 12.3 | no - the spike (trend x61) of the cluster |
| BE TALL FOR EGGS 2002-4632-0318 | "<size> for <noun>" | 2,103 | 7 / 1 | 1.13 | 16.8 | no |
| EAT EVERYTHING IN A STORE 5363-2451-4875 | eat props in one store | 879 | 16 / 5 | 1.29 | 22.9 | no |
| +1 Grow to Destroy the World 6820-0759-2181 | "+1 size" counter | 807 | 9 / 3 | 1.16 | 17.1 | no |
| Be Fat For Eggs 0489-5886-0668 | "<size> for <noun>" | 404 | 12 / 1 | 1.22 | 29.5 | no |
| +1 BIG to Fight / +1 Fat Per Click / +1 FAT MOG EVOLUTION | size counter with a skin | 147-254 | 4-11 / 2-18 | 1.16-1.19 | 7.7-21.3 | no |
| AGAR: Eat & Grow 4784-0021-9231 | session agar (eat pellets, eat smaller players) | 61 | 19 / - | 1.27 | 11.4 | no - a round, nothing kept |
| EAT THE CITY - HOLE BATTLE 3692-4952-5170 / +1 TALL TO ESCAPE 1433-0990-4114 | hole battle / tall escape | 614 / 968 | - (2 days) | 1.18 / 1.38 | 10.8 / 8.8 | too new; recheck in the next snapshot |

All rows [api, `fn_platform.py find / island`]; shapes from titles and tags except GROW THE BRAINROT
([ref:brainrot_sims.md §4]) and Eat the Ice Cream ([ref:animals_evolution.md Q1]). Title words over the platform:
"tall" 1 island with >= 1,000 players/day (median D1 7), "giant" 2 (median 22), "size", "fat" and "hole" none,
"grow" 1 (GROW THE BRAINROT) [api, `words`].

**What differs between the islands that hold and the rest:**
1. **What grows.** The holders grow something that stays on your plot (creatures on pedestals, a giant burger). The
   losers grow a number on you, or eat down a shared world that runs out ("MOUNTAIN EATEN 71.8 %" - a finish line
   [ref:animals_evolution.md Q1]).
2. **Rate limit without a reason.** Eat the Ice Cream's BRAIN FREEZE meter sends you to a fireplace to wait
   ("Warming up 66 %") [ref:animals_evolution.md Q1]: a stomach limit that produces nothing. A stomach limit is fine
   only when the trip back pays into something that lasts (the base), which is the collection sim's carry trip.
3. **Clocks and the live creator.** GROW THE BRAINROT runs a raid boss on a ~15-min countdown, fever, login stamp and a
   creator typing live ([ref:brainrot_sims.md §4, §7]); no size-titled loser shows any of this in its tags or title
   (the losers' screens were not opened - (guess) for them).

**The Roblox originals are not persistent size sims either.** Eat the World is a timed **Battle Zone**: eat blocks,
throw blocks at others, be the largest when the timer ends; the round clock reads 1:25 -> 1:07 while the size number
jumps 2,100 -> 52,800, with a "Low gravity!" event line under it [yt:FguB8daR-xg f2, f3]
[web:ofzenandcomputing.com eat-the-world]. Upgrades (Maximum Size, Walk Speed, Size Multiplier, Eat Speed) and cash
persist; size does not [web:ofzenandcomputing.com; web:search summary of progameguides / gamertweak] (verify: the skeptic's fetch of ofzenandcomputing.com/eat-the-world-roblox/ returned a site index, not the guide; the timed Battle Zone itself is confirmed by frames f2/f3). Get Tall and Fall
turns height into coins by falling, and coins into eggs and pets across 5 worlds [web:ofzenandcomputing.com
get-tall-and-fall] (verify, page not re-opened) - height is the key, pets are the collection. Both confirm the rule: size is the ticket or the
round, never the product.

**Three forms, one rule:**
- **(b) Lasting map - build this:** *eat in zones -> stomach fills -> carry it home -> feed your creatures on their
  pedestals -> they grow a size tier and earn more -> bigger creatures need bigger food -> farther zone.* Targets:
  D1 >= 40, >= 2.0 sessions/day ([[systems/collection-sim]] §8). This is the GROW THE BRAINROT architecture with an
  own verb; never its creatures, battle screen or layout.
- **(a) Spike - owner's call only:** "<EAT|BE BIG> FOR <noun>" riding a Roblox title on YouTube. Expect D1 5-16, D7
  1-5, 1.1-1.3 sessions/day [api, table above]; worth it only if it ships within days.
- **(c) Event mode inside (b):** a 10-min **Feast Arena** every 20-30 min - everyone starts small, eats pellets,
  bumps rivals to spill their pellets, the biggest three at the end get a guaranteed rare for their base. This is
  where Eat the World's and agar's fun lives on Fortnite.

**One-sentence shape** (gate 1): *"Eat your way through <own place>, haul it home and feed your <own creatures> -
the bigger they grow, the more they earn and the bigger the food they unlock."*

---

## 1. System map

```
 FOOD ZONES (crumbs -> snacks -> meals -> feasts) ──eat (pickaxe / hold)──> STOMACH (capacity, full = go home)
       ^  size gates: "NEED A SIZE-5 PET"                                       │ carry (slower when full)
       │                                                                        v
 ZONE UNLOCKS <── BIGGEST PET TIER <── SIZE (per creature) <──feed── FEEDING TROUGH on your plot (walk-over)
                         │                   │
                         v                   v earn/s grows with size
                 BIGGEST board        BASE (pedestals) ──> COLLECT PAD ──> STOMACH / MOUTH upgrades
 PLAYER FEEL: movement tier from your biggest pet (bounded jump / speed), marker title "TITAN"
 FEAST ARENA (form c, 10 min, session size, top 3 -> guaranteed rare)    rest = collection-sim
```

| # | System | Player-facing job | Must exist at launch? |
|---|---|---|---|
| G1 | Food zones | the verb: every bite pays "+N" at once | yes (3 zones, 3 food sizes each) |
| G2 | Stomach | capacity bar; full = carry home; the trip is the loop | yes (one bar, 3+ upgrade tiers) |
| G3 | Feeding trough | turns a stomach into size on one pedestal | yes |
| G4 | Size per creature | the number that grows on each owned creature, with a named tier | yes (8 tiers) |
| G5 | Size -> income | bigger creature earns more per second | yes |
| G6 | Size gates | bigger food / farther zones need a pet of tier N | yes (3 zones) |
| G7 | Player feel | your biggest pet's tier = your movement tier and title | launch: title + 3 movement tiers |
| G8 | BIGGEST board | the size leaderboard (biggest pet, total size) | yes |
| G9 | Feast Arena | form (c), the size battle as a clock | week 1 |
| G10 | Shrink rebirth | sizes reset, permanent growth multiplier | yes (shown from minute one) |
| - | Profile, currency, source of creatures (eggs / lane), carry, base, collect, steal, luck, index, clocks, show, codes, daily, live ops, money | as [[systems/collection-sim]] §1 rows 1-19 | as there |

Difference to the collection sim: income comes from **size x rarity**, not rarity alone, so a common pet fed for an
hour can beat a fresh rare. Creatures still come from eggs / a lane ([[systems/collection-sim]] §3), and stealing takes
a pet **with its size** - that is why size must stay recoverable (section 5).

---

## 2. Data model and save budget

Same budget and rules as [[systems/collection-sim]] §2. Size lives on the base slot, not in a new map; the player-side
growth state takes map 3 (as [[systems/training-plus1]] §2):

```verse
# Structure sketch - verify syntax against the project's Verse digest before use.
base_slot<public> := class<final><persistable>:   # replaces collection-sim's base_slot (add fields, version 2)
    Id<public>:int = -1
    Mutation<public>:int = 0
    Level<public>:int = 1
    Size<public>:float = 1.0         # new: grows by feeding; float for 10^30-range
    SizeTier<public>:int = 0         # new: derived from Size, saved for fast board sync

sim_growth<public> := class<final><persistable>:   # map 3: eater state
    Version<public>:int = 1
    StomachTier<public>:int = 0      # capacity upgrade owned
    MouthTier<public>:int = 0        # food per bite upgrade owned
    DigestTier<public>:int = 0       # size per food point at the trough
    Shrinks<public>:int = 0          # size rebirths
    BestPetSize<public>:float = 0.0  # BIGGEST board, never lost on rebirth
    BestFeastPlace<public>:int = 0   # best Feast Arena rank

GrowthMap<public>:weak_map(player, sim_growth) = map{}
```

Rules that differ:
- **Stomach contents are session-only.** A crash or leave with a full stomach loses one trip (max ~2 min of eating),
  never size. Write only on feed, upgrade, rebirth and leave.
- **Size is written on feed**, not per bite; at most one write per trough visit.
- Adding `Size` to `base_slot` is a migration: version 2, default 1.0, never rename the old fields.
- No offline size growth (no "grows while away" on the pet itself): offline earnings come from income only
  ([[systems/collection-sim]] §2), so size stays tied to play.

---

## 3. Which device or module carries each system

Only new rows; everything else is [[systems/collection-sim]] §3.

| System | Carried by | Verse needed for | Lesson / limit |
|---|---|---|---|
| Food props | pre-placed props per zone, hidden / shown on respawn (Prop Manipulator, verify options in digest); bite = **pickaxe hit** (native verb [ref:roblox-method.md P1]) or a Button with an interact time for big items | bite value, respawn timer (default 20-60 s), size gate per food | never spawn and destroy props per bite; park and re-show [[systems/collection-sim]] §3 |
| Stomach | HUD bar via Stat Creator or one widget; "FULL - FEED YOUR PETS" HUD Message once | capacity, current fill (session map) | at full, bites stop paying and say so: no silent waste |
| Carry home | **no carried item**: the stomach is a number; Movement Modulator -10 % speed while > 80 % full (default) | apply / remove modulator | a carried prop following the player froze clients (BSE) [ref:fortnite-fit.md §4] |
| Feeding trough | Trigger on a pad in front of each pedestal (walk-over, [ref:simulator-design.md §3: pickups by walking over them]) | empty stomach into that slot's Size | step on = feed the pet you stand in front of; no menu |
| Creature size view | per pedestal 8 parked props of the same creature, one per size tier, pre-scaled in the editor; show the tier's prop, hide the rest | tier from Size | runtime scaling of props by Verse (verify in digest) is not needed and not assumed |
| Size label | world sign over the pedestal: name, tier word, size number, $/s (<= 4 lines) | text on change | world text quirks: signs as textures, live numbers only where they pay [ref:fortnite-fit.md §4] |
| Size gates | Barrier per zone + floor sign "NEED A GIANT PET"; big foods enabled per player only at the tier | gate check on tier change | red sign + error sound, never a purchase prompt |
| Player feel | **Player Movement Settings** device per tier (jump / speed, one active per player) [ref:fortnite-fit.md §3 #32]; Player Marker title "TITAN" | tier -> device | the avatar never grows; say "your pets are huge", not "you are huge" |
| BIGGEST board | Player Reference devices on a wall board; Stat Creator column "Biggest" | sync on feed | names only through Player Reference |
| Feast Arena (form c) | separate walled arena; Timer; Storm Controller (Basic) shrinking the ring [ref:fortnite-fit.md recipe table #2]; pellets as Collectible Objects or parked props (verify); Teleporters in / out | session size, spill on hit, top-3 reward | no real eating of players and no body growth; size = a number over the head via Player Marker (verify field in digest) |

---

## 4. Verse modules

Collection-sim modules stay ([[systems/collection-sim]] §4); `sim_economy` reads size. New:

| Module | Owns | Listens to | Writes |
|---|---|---|---|
| `sim_food` | food table (value, size gate, respawn), bite handling | prop damage / button events | stomach fill (session) |
| `sim_stomach` | capacity, fill, full state, carry slowdown | bites, upgrades, trough | session fill, modulator membership |
| `sim_size` | feed formula, tier thresholds, size -> income factor, shrink rebirth | trough triggers, rebirth confirm | `base_slot.Size / SizeTier`, GrowthMap |
| `sim_size_view` | tier prop swap per pedestal, label text | size tier change, steal / place | prop visibility, sign text |
| `sim_size_gates` | zone and food thresholds by biggest pet tier, movement tier | tier change, join | barrier state, movement device per player |
| `sim_feast` | form (c): arena open, pellets, spill on hit, ranking, reward | `sim_clock` schedule | event size (session), guaranteed-rare grant |

Performance: no loop per bite or per pellet - events only; one 1 s income loop as in the collection sim. Pellet respawn
batched every 5 s (default). Prop swaps only on tier change (8 per pet in its whole life).

---

## 5. Numbers and curves (start values to tune)

All **(default)** unless tagged. Cash, rarity, base, steal and clock tables are [[systems/collection-sim]] §5.

**What the originals show** (anchor, not targets):

| Game | Values | Source |
|---|---|---|
| Eat the World (Roblox) | start Maximum Size 100, Walk Speed 12, Size Multiplier 1, Eat Speed 1; a block is worth 50 (verify, not re-confirmed) | [web:ofzenandcomputing.com eat-the-world] |
| Eat the World (Roblox) | Walk Speed upgrades from 1,000 money; Size Multiplier 40,000 | [web:search summary progameguides / gamertweak; not opened (verify)] |
| Eat the World (Roblox) | Battle Zone round clock in minutes (1:25, 1:07 seen); size 2,100 -> 52,800 within one round; cash 7,448,381,698; "+300", "+1,800" pops | [yt:FguB8daR-xg f2, f3] |
| Get Tall and Fall (Roblox) | 5 worlds; eggs in 4 tiers; height from food, coins from falls | [web:ofzenandcomputing.com get-tall-and-fall] (no numbers given) |

**Size tiers** (per creature; the number explodes, the prop does not):

| Tier | Name (own theme) | Size needed | Prop scale | Income factor |
|---|---|---|---|---|
| 0 | Tiny | 1 | 1.0 | x1 |
| 1 | Small | 100 | 1.2 | x2 |
| 2 | Big | 1K | 1.45 | x4 |
| 3 | Huge | 10K | 1.75 | x8 |
| 4 | Giant | 100K | 2.1 | x16 |
| 5 | Colossal | 1M | 2.5 | x32 |
| 6 | Titan | 10M | 3.0 | x64 |
| 7 | World-sized (event-only look) | 100M | 3.6 | x128 |

Income/s = rarity income ([[systems/collection-sim]] §5) x size factor x rebirth multi. Prop scale caps near 3.6 so a
pedestal row still fits the plot (guess; measure the plot first).
<!-- skeptic: the 8 tier props x pedestals count also stresses the ~30 animated-actor guess only if animated; keep them static. -->

**Stomach and food:**

| Item | Start | Upgrade |
|---|---|---|
| Stomach capacity | 50 points | x2.5 per tier; tier 1 at $50, then x8 price |
| Mouth (points per bite) | crumb 1, snack 5 (zone 1); meal 25 (zone 2); feast 150 (zone 3) | x1.5 per mouth tier |
| Digest (size per point at the trough) | 1.0 | +25 % per digest tier |
| Trip length (eat + walk home) | 45-90 s in zone 1 | farther zones pay more per trip, never more than ~2.5 min per trip |

**Zones** (gated by your biggest pet's tier): zone 2 at tier 2 (minute 5-8), zone 3 at tier 3 (minute 15-25), zone 4
at tier 4 (minute 45-90 or after rebirth 1) [ref:simulator-design.md §1]. Nobody stuck > 10-15 min.

**Steal with size:** a stolen pet keeps its size (the drama), but the victim keeps 50 % of the lost size as a
"leftovers" credit on the trough (default) and the newcomer shield of [[systems/collection-sim]] §4 applies. Target: a
minute-3 player never loses more than ~10 minutes of feeding.

**Shrink rebirth:** all pets back to size 1, keep pets, tiers of upgrades and BestPetSize; +50 % digest per rebirth
(default); first one at total size 1M (default, ~35-50 min, the collection-sim rebirth window); cost x2.5 per rebirth.

**Feast Arena (form c):** every 25 min (default), 10 min long, 4-8 players; start size 10; pellets 1-5; a pickaxe hit
on a rival spills 10 % of his event size as pellets (default); ring shrinks in the last 3 min; top 3 get a guaranteed
Rare+ egg, everyone over size 500 a small egg. Event size never touches pet size.

---

## 6. First 60 seconds / first 10 minutes (target)

| Time | Beat | System |
|---|---|---|
| 0-5 s | loading tip names a clock: "Feast Arena every 25 min!" | clock |
| 5-10 s | spawn on your plot: one Tiny starter pet on a pedestal, the trough pad in front, zone 1 food in view, a Titan pet statue at the hub ("show the end state" [ref:simulator-design.md §2]) | world |
| 10-30 s | pickaxe a crumb: "+1"; the stomach bar fills 6/50 | food, stomach |
| 30-60 s | FULL; walk home; step on the trough: the pet visibly grows to Small; its $/s label doubles | trough, size |
| 1-3 min | first collect; stomach tier 1; second egg from the lane | economy |
| 3-5 min | a neighbour's Huge pet stands in view; first steal attempt nearby | steal |
| 5-8 min | first pet reaches Big: zone 2 opens ("UNLOCKED!"), movement tier 1, title "BIG EATER" | gates, feel |
| 8-10 min | first Feast Arena: 10 min, top 3 get a Rare egg | event (form c) |
| leaving | visible: next Feast 14:20, guaranteed rare in 1 h, next tier at 64 %, pets earn while away (8 h cap) | come-back |

No tutorial panel; at most one 5-word line ("EAT, THEN FEED YOUR PETS") [ref:roblox-method.md P5].

---

## 7. Screen and world

Budget and slots as [[systems/collection-sim]] §7 [ref:hud-budget.md]. Differences:
- **Cash stays the hero** bottom-left; the stomach bar sits right above it, smaller. Eat the World puts cash
  top-centre and a size number bottom-centre [yt:FguB8daR-xg f2] - top-centre is the logo slot in a sim; size belongs
  on the pets. HUD count (skeptic): collection-sim's 7 slots + the stomach bar = 8 groups, the cap of SKILL gate 4; the BIGGEST board must stay in the world, and any further HUD item needs one to go.
- **Size lives in the world:** tier word + size + $/s over each pedestal; the BIGGEST board beside the cash board.
- Bite pops "+N" at the food, summed every 0.5 s; never in the centre.
- In the Feast Arena drop to <= 4 groups: timer top-left, event size bottom-left, top-3 top-right, nothing else.

---

## 8. Build order and tests

1. **Food + stomach + trough + one pet** on a private code (no art). Test: first bite within 10 s of spawn; first
   visible growth inside 60 s; rejoin keeps pet sizes and upgrades.
2. **Size view** (8 tier props per pedestal) and income by size. Test: the tier swap is visible from the hub; no
   frame drop on Low with 6 plots x 8 pedestals.
3. **Gates + movement tiers.** Test: zone 2 between minute 5 and 8 on a stopwatch; tier devices apply per player.
4. **Base economy, steal (with leftovers), clocks, codes** as [[systems/collection-sim]] §8 steps 2-4.
5. **Feast Arena.** Test: at minute 20 two clocks are visible, one under 15 min; a full arena round runs 10 min.
6. Look slice, HUD pass, screenshot review ([[systems/collection-sim]] §8 steps 5-6).
7. **Launch.** Gate after launch (days 1-3): **D1 >= 40 % and >= 2.0 sessions per player per day** (collection-sim
   gate; section 0 uses 30 / 1.8 to sort the market - pick one before quoting, as noted in [[systems/training-plus1]]
   §0). If D1 sits at 5-16 with ~1.2 sessions, you shipped a size counter (section 0): fix the pets, the trip and the
   clocks before adding tiers.

---

## 9. Money within Epic's rules

As [[systems/collection-sim]] §9. Differences for size:
- **Size is income and steal value**, so paid size is paid advantage over other players.
- Fine: x2 digest for 30 min (duration stated), a bigger-stomach pass (saves trips = sells time; skeptic: borderline, since stomach also raises size per trip - keep it to a time boost, not a permanent edge, or move it to (verify) owner's call), cosmetic pet skins
  per tier, trough and pedestal skins.
- **Never:** paid size, paid "skip shrink reset", paid size or pellets in the Feast Arena, paid recovery after a
  steal, paid anything near a prize wheel / luck spin (rule 4.4.15), anything paid near the Feast prize.

---

## 10. Where the one new word goes

Keep the skeleton (eat -> carry home -> feed owned creatures -> they earn -> clocks -> show). Own the rest:
- **the food and the place** (own world to eat: a candy valley, a junkyard, a reef),
- **the eater fiction** (your pets eat what you haul; the trough is a nest, a forge, a kitchen),
- **the tier names** and the Titan statue at the hub.
Title: `<VERB> <FOR|TO GROW> <OWN NOUN>` ("FEED TO GROW <NOUN>", "EAT FOR <NOUN>"); not "+1 SIZE", not "BE TALL FOR
EGGS" (D1 7 [api]) and not a Roblox title. Never copy one game 1:1.
- **Pass:** "FEED THE KAIJU - smash snacks in the city, haul them home and feed your baby kaiju until they tower over
  your plot; bigger kaiju earn more and unlock the harbour; Feast brawl every 25 minutes." (owned growth, base, clock)
- **Fail:** "EAT THE WORLD +1 SIZE - eat everything, become the biggest." Reason: a number on you that Fortnite cannot
  even show, a world that runs out, nothing owned (Eat the Ice Cream 5 / 1, +1 Grow to Destroy the World 9 / 3 [api]).

---

## 11. Open points

- No Fortnite size-sim gameplay was seen (BE TALL FOR EGGS, Be Fat For Eggs, EAT THE CITY): how they show "tall" or
  "fat" on a Fortnite avatar is unknown. Pull storyboards on PC before claiming any device trick.
- Whether props can be scaled at runtime from Verse or Scene Graph (verify in digest); this design avoids it with
  pre-scaled parked props.
- Prop Manipulator damage / hide events, Collectible Object options and Player Marker custom text fields: verify in
  digest before building food and the Feast Arena.
- EAT THE CITY - HOLE BATTLE and +1 TALL TO ESCAPE had 2 days of data; recheck D1 / D7 in the next snapshot before
  calling the hole / battle form dead as its own island.
- Roblox numbers come from one guide page and search summaries; Eat the World's round length and what persists were
  not confirmed on DevForum or the game page.

## Verification (skeptic, 2026-12-03)

- **checked:** 11 island rows re-run in one batch with `fn_platform.py island` (players/day, D1, D7, sessions, min/session all match; "+1 BIG to Fight", "+1 FAT MOG", "+1 Fat Per Click" re-run with `find`: 254 / 222 / 147, D1 11 / 4 / 11, D7 2 / 18 / 3 match); `words` row (tall 1 / median 7, giant 2 / 22, size and fat and hole 0, grow 1) matches; 12 claims against references: 4 maps x 256 KB (collection-sim §2, sim-progression-save §0: ok), Player Movement Settings one active per player (fortnite-fit #32: ok), custom player movement ruled out and carried objects froze clients (fortnite-fit §4: ok), Storm Controller (Basic) (fortnite-fit recipe #2: ok), Player Reference for names (#28: ok), world text as textures (ok), "show the end state" (simulator-design §2: ok), unlock cadence 5-8 / 15-25 / 45-90 (simulator-design §1: ok), GROW THE BRAINROT Lv:MAX / raid ~15 min (brainrot_sims: ok, cadence is a guess there), Eat the Ice Cream "Warming up 66 %" and "MOUNTAIN EATEN 71.8 %" (animals_evolution Q1: ok), rule 4.4.15 (game-feel-rules: ok), Eat the World frames f2/f3 (Battle Zone 1:25 / 1:07, 2,100 / 52,800, cash top-centre, size bottom-centre: ok); gates vs SKILL.md and collection-sim §7-9 (centre free, <= 8 groups, no paid steals / prize wheel / pressure timers: consistent).
- **corrected:** none of the island numbers were wrong. Added a HUD-count note (8 groups exactly), the prize-wheel line in section 9, a borderline flag on the paid stomach pass, and the walk-over source detail.
- **marked (verify):** Eat the World start values and "block worth 50", what persists, Get Tall and Fall details (guide page not reachable by the skeptic); the section 0 / section 8 gate conflict (30 / 1.8 vs 40 / 2.0) stays as already noted; `GetSecondsSinceEpoch`-style and Verse names stay "verify in digest" as drafted. Map 3 is also used by training-plus1: do not combine both modules without splitting.
- **trust:** high for the island table and reference-backed rules; medium for Roblox facts.
