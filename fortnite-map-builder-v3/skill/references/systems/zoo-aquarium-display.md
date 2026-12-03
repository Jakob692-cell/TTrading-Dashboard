# System blueprint: the zoo / aquarium / museum display sim in Fortnite

> **Read when:** a zoo, aquarium, museum, gallery, safari park, pet-shop window or any "collect exhibits, visitors pay,
> decorate" idea is pitched or built - after gates 1-3 (`SKILL.md`), together with gate 7 ([[roblox-method]]). This file
> covers only what differs from [[systems/collection-sim]]: **exhibits in enclosures with a habitat match, visitors as
> the visible income rate, decoration as a capped appeal multiplier, the public display value and stars, the showcase
> pedestals and the breakout event**. Save rules, economy tick, collect pad, rebirth, clocks, codes, live show, HUD ring
> and money rules stay there and are linked by section. If the exhibits come out of water use [[systems/fishing-catch]]
> as the source; out of the ground, [[systems/mine-dig-break]]; out of eggs, [[systems/pet-egg-hatch]]. The plot-build
> side (buy pads, build list) is [[systems/tycoon]]; NPC customers were first specified in [[systems/job-shop-sim]] §3.
>
> Status: written 2026-12-03 from the Epic API snapshot of 23-29 Nov 2026 [api] (`fn_platform.py find` / `island` /
> `words`, raw output in `S/v3/zoo_market.txt`), 3 frames of ZOO TYCOON 2 [yt:NF7y-D2rGko f1-f3] and Roblox guides found
> by web search today (keys at the end). Numbers tagged **(default)** are starting values to tune on a private code;
> **(guess)** is inference. Verse here is structure, not compiled code; names marked (verify in digest) were not seen
> in the references.

---

## 0. The one thing to understand first

**The zoo / aquarium / museum tycoon does not retain on Fortnite, and its words pull nobody. A collection base that
*is* a zoo does.** Bar: D1 >= 30 and >= 1.8 sessions per player per day [api, 23-29 Nov 2026].

| Group | Islands (players/day · D1 / D7 · sessions/day · min/session) [api] | What exists |
|---|---|---|
| **Retains** (creature collection on a display base) | **MONSTER COLLECTION** 9597-0931-6909: 29,690 · **63 / 50** · **2.80** · 48.9 (peak CCU 38,773, trend x2.07); **STEAL THE DINO** 1499-6977-1308: 2,663 · **49 / 39** · **3.06**; **Ride A Pet** 1534-2630-5203: 4,298 · 32 / 12 · 1.86 | rolled or stolen creatures that stand in your area and earn, odds labels, a fusion machine, a 30-min pool change (guess: one countdown reading, brainrot_sims §0) and an 81-min event on boards, admin events with the creator [ref:formats/brainrot_sims.md §4, §0 row "Events"] |
| Near, not retaining | THROW FOOD FOR ANIMALS 120,019 · 30 / 9 · 1.70; 🐶 PET HEROES ADVENTURE 11,172 · 29 / 37 · 1.29 | a feed / throw verb with animals as prizes; a hero sim with pets |
| Zoo / aquarium / museum tycoons | ZOO TYCOON 2 70 · 18 / 8 · 1.22; ZOO TYCOON 68 · 13 / 6 · 1.37; MEGA ZOO TYCOON 30 · 8 / 4; Build Your Pet Zoo! 58 · 7 / 3; 🏛️ MUSEUM TYCOON 109 · 8 / 1 · 1.12; AQUARIUM TYCOON 48 · 10 / 5; AQUARIUM TYCOON 2 45 · 14 / 5 | buy-pad build of one park, then nothing (guess, from titles and 3 frames of one) |
| Shop / display skins with traffic | PET SHOP TYCOON 17,962 · 15 / 6 · 1.37 (trend x0.29); CARD SHOP SIMULATOR 718 · 19 / 3 · 1.52; Epic's Sprite Garden 39,614 · 14 / 9 · 1.21 (11 min/player) | a plot without other players' stuff in reach, or a garden you look at [ref:formats/brainrot_sims.md §11 points 4, 10] |
| Chore skins | CLEAN THE AQUARIUM 50 · 17 / 1 · 1.23 | the care chore as the game ([[systems/job-shop-sim]] §0: chores 9 / 1) |

Title words [api words]: "zoo" 117 islands, **0** above 1,000 players a day (best is a 1v1 map named MAYZOO, 226);
"aquarium" 36 / 0 (none above 100); "museum" 89 / 0 (best a horror map, 522); "exhibit" 6 / 0; "collection" 31 / 1
(MONSTER COLLECTION, D1 63); "pet" 650 / 4, median D1 30. The theme word brings no click on Fortnite; the winner
names the **act of collecting**, not the building.

What differs between the retaining three and the rest:
1. **The source is a roll or a steal other players see**, not a shop list: dice roll with "1/6.2Ud" odds labels
   (MONSTER COLLECTION), steal (STEAL THE DINO). The zoo tycoons sell a fixed animal per pad.
2. **Clocks at several horizons on boards** (30-min pool change, 81-min heaven event, admin events)
   [ref:formats/brainrot_sims.md §0]. ZOO TYCOON 2 also shows clocks (NEXT GOLD EVENT 23:09, GLOBAL BOSS 1:23:09, daily
   23:57:46) and a 7-item hotbar [yt:NF7y-D2rGko f1-f3] - and still sits at 18 / 8 with 70 players a day. Read: the
   skeleton does not help without a crowd in view and a source worth returning to (guess: its frames show two players on
   the leaderboard; a server that looks empty is its own problem [ref:simulator-design.md]).
3. **Peak hour = the creator's show** (MONSTER COLLECTION peak CCU / daily players 1.31) [ref:formats/brainrot_sims.md §11 point 3].

Roblox shows the same split. **Build a Zoo** (Century Farmers) is the zoo-themed hit: buy eggs off a conveyor that
upgrades by tier, hatch them on your land tiles, animals earn while offline (24 h stored - Build a Zoo's value; ours: 8 h cap, [[systems/collection-sim]] §2), mutations up to x12,
"big animal" showcase platforms, a meteor shower every ~25-30 min [web:ozc-baz-money]; ~10,134 concurrent at one
snapshot, ~456M visits [web:rowatcher-baz] (re-fetched: the same page also shows 584 online / 534M in a sidebar, so it mixes dates; shape only). Its zoo is the base; the loop is [[systems/pet-egg-hatch]] with a conveyor.
"Steal A Zoo!" peaked at 976 concurrent [web:rowatcher-saz]. Classic museum / zoo tycoons (Museum Tycoon: build rooms,
buy artifacts, decor raises visitors, "Collect Your Money Here" circle, some artifacts Robux-only [web:museum-tycoon])
are buy-pad tycoons. "Aquarium Story" as a Roblox title: **not found** by search [web:aquarium-search].

**So build one of two forms:**
- **(A) Lasting map = collection sim whose base is a zoo (or aquarium, or museum hall).** Everything of
  [[systems/collection-sim]] ships; the base slots become enclosures / tanks / plinths; visitors and decor are the
  *look* of the income rate, not a second economy. Target days 3-7: D1 >= 40, >= 2.0 sessions, D7 >= 20 (default).
- **(B) Event mode inside another sim:** "OPEN DAY" (visitors x3 for 5 min, a server bar for a shared gift) or
  "BREAKOUT" (rare animals loose in the hub, first to grab keeps one) on the event clock. Cheap: pre-placed props on a
  Prop Mover, Capture Item Spawners, the existing roll table.
- Never a ticket-price / happiness / cleaning management tycoon (no cursor, no sliders, chores fail: CLEAN THE
  AQUARIUM 17 / 1), never a hunger meter that punishes absence, never a 1:1 port of Build a Zoo, MONSTER COLLECTION or
  any Roblox zoo (name, animal set, conveyor layout, UI) ([[roblox-method]] §4).

**One-sentence shape** (gate 1): *"Catch <own creatures>, give each its habitat in your zoo - visitors pay more for
rarer ones, and the rarest stand on your showcase where everyone sees them."*

---

## 1. System map

```
 SOURCE (one per map: conveyor of crates / eggs · catch with net · dig fossils · fish) ──> CARRY (native)
                                                                                              │
             ┌──────────── CLOCKS (open day 15 min · breakout 1-2 h · daily · weekly show) ─┤
             v                                                                               v
 ENCLOSURES / TANKS / PLINTHS (slots with a BIOME) ──habitat match──> EXHIBIT $/s ──> APPEAL x (decor, capped)
       │                    ^                                              │
       │                    └── DECOR SOCKETS (step-on cycle, levels)      v
       v                                                         VISITORS (NPCs = visible rate) ──> GATE / COLLECT PAD ──> CASH
 SHOWCASE PEDESTALS (big / rarest, seen from the hub)                                                    │
 ZOO SIGN (owner · ZOO VALUE · stars · likes) <── likes from other players walking through               v
 INDEX = GUIDEBOOK (set per biome) · LEADERBOARD (value · rebirths · likes) · CODES · DAILY / OFFLINE     REBIRTH
```

| # | System | Same as collection sim? | Must exist at launch? |
|---|---|---|---|
| 1-2 | Profile + save, currency + income, collect pad | same ([[systems/collection-sim]] §1 rows 1-2, 7) + display map (§2 here) | yes |
| 3 | Source | same idea, one verb per map (see the links in the header) | yes |
| 4 | Catalogue + rarity, **each row with a biome** | same ladder (collection-sim §5) + biome id | yes (30+ rows, 4 biomes) |
| 5 | Carry + place | same (§1 row 5) | yes |
| 6 | **Enclosures with biome + habitat match** | new (slots with a type) | yes |
| 7 | **Visitors** (NPC crowd sized by $/s) | new look, no new economy | yes (cheap version, §3) |
| 8 | **Decor sockets + appeal multiplier** | new | yes (2 sockets per enclosure, 3 levels) |
| 9 | **Zoo sign: value, stars, likes** | as [[systems/tycoon]] row 9 | sign yes; likes and stars only if the owner asks (conflict with "no unasked extras" and the scope trace below: likes are an offer, not a default) |
| 10 | **Showcase pedestals** (big / rarest) | new | yes (1 at launch, 3 by week 2) |
| 11 | Upgrades (more enclosures, bigger enclosures) | same (§1 row 9) | yes |
| 12 | Rebirth | same; keeps exhibits' index, decor levels | yes |
| 13 | Guidebook (index per biome, set bonus) | same (§1 row 12) | week 1 |
| 14 | **Breakout event** (shared contention) | new; the social friction | yes (mid clock) |
| 15 | Steal + defend | optional (conflicts with collection-sim §1 row 8 "yes": deliberate, owner decides); that MONSTER COLLECTION retains without a visible steal is (verify) - brainrot_sims §4 does not say, and §11 below says its steal is not measured | week 2+, only if the owner asks |
| 16 | Clocks, weekly show, codes, daily / offline, leaderboard, live ops | same (§1 rows 13-18) | yes |
| 17 | Monetization | same rules + §9 here | after the gate |

Scope trace: rows 9-10 and 14 are this type's core (status and contention); likes, guidebook sets and steal are
offers, not defaults (SKILL.md: no unasked extras).
---

## 2. Data model and save budget

Same budget and rules as [[systems/collection-sim]] §2 (4 maps x 256 KB, ids and counts only, write on change,
version + add-only migration). The biome of an enclosure is **layout data in Verse, not saved**: slot n always has
the same biome. Add one map:

```verse
# Structure sketch - verify syntax against the project's Verse digest before use.
display_profile<public> := class<final><persistable>:      # map 3: the zoo side
    Version<public>:int = 1
    EnclosureCap<public>:int = 6          # open enclosures (default); slots 0..cap-1 of the layout
    EnclosureSize<public>:[]int = array{} # per enclosure: animals it holds (1-3)
    DecorLevels<public>:[]int = array{}   # per decor socket: 0 = empty, 1-3 = level; socket -> enclosure in layout
    Showcase<public>:[]base_slot = array{} # the big / rarest pedestals (base_slot from collection-sim §2)
    LikesReceived<public>:int = 0
    LikesGivenDay<public>:int = 0
    LikesGivenToday<public>:int = 0
    VisitorsTotal<public>:int = 0         # milestone ladder 100 / 1K / 10K ... (shown, never a 100 % end)
    BestZooValue<public>:float = 0.0
DisplayMap<public>:weak_map(player, display_profile) = map{}
```

Rules that differ:
- **Visitors are never saved and never simulated per person.** Their number on screen is a function of $/s; the money
  is the economy tick of collection-sim §4.
- **Appeal is computed, not stored**: habitat matches + decor levels -> multiplier on join and on change.
- Rebirth: reset cash and enclosure count; **keep decor levels, showcase, likes and the guidebook** (decide once, print
  it on the rebirth stall). The player's decorating work is never wiped (the job-shop rule [[systems/job-shop-sim]] §5).
- Offline: positive only. No hunger, dirt or sickness that runs down while away (the absence penalty is the reason
  management tycoons lose players: no source found for Fortnite, (guess) from the chore rows in §0).

---

## 3. Which device or module carries each system

Rows not listed are carried as in [[systems/collection-sim]] §3 (session 4-8 players default 6, collect pad, rebirth
stall, clocks, codes, daily, leaderboard, feedback, purchases). Source devices: see the linked source blueprint.

| System | Carried by (native first) | Verse needed for | Lesson / limit |
|---|---|---|---|
| World | one walled park: 6 zoo plots in a ring around a hub with the source and the showcase plaza; a path through every plot so visitors and players walk past each other's exhibits | - | compact, next thing within ~15 m [formats/brainrot_sims.md §11 point 5]; never an open-world safari (DINOSAUR PARK DRIVE 14 / 4 [api]) |
| Enclosures / tanks / plinths | pre-placed enclosure props per slot (fence + floor biome decal; glass + water for tanks; plinth + glass case for a museum), hidden until opened: `creative_prop` Show / Hide [ref:systems/tycoon.md §3, itself marked verify] | slot -> biome table, open check | one plot per player, no instancing; enclosure = slot with a look |
| Exhibit on display | parked creature props re-skinned on placement; floating text "Ice Fox · Epic · 1.2K/s · HABITAT x1.25" (<= 4 lines) | which prop, label text | no per-tick followers or AI pets (BSE froze clients [ref:fortnite-fit.md §4]); idle animation only |
| Place | Capture Area per enclosure (carry in = placed) or an **EQUIP BEST** stall at the gate ([[systems/fishing-catch]] §3 Place row) | best-fit by income x habitat | no drag and drop, no cursor |
| Habitat match | world text on the enclosure sign ("FROST · fits: Ice Fox, Yeti"), green glow when matched | biome == creature biome -> x1.25 | the one "decision" in placing; Build a Zoo's habitat bonus is the model [web:baz-search] |
| Decor sockets | 2 sockets per enclosure: a floor pad (Trigger, step-on) cycles 3 pre-placed decor props per level (rock, plant, lamp); Conditional Button "DECOR LV2 $X" | appeal sum, level, price | fixed sockets, never free placement at launch ([[systems/tycoon]] row 15: grid in month 2 if D1 holds) |
| Visitors | **Character devices** standing at the fences (idle / cheer emote), shown or hidden by $/s tier, plus at most 4 walking NPCs per plot from an NPC Spawner (pathing and per-plot show / hide: verify in digest) | crowd tier = f($/s); VIP visitor during events | **<= 30 NPCs alive on the island** [ref:fortnite-fit.md §4 AI crowds, §6 C4]: 6 plots x 4 + 6 in the hub (CONFLICT: §5 "Visitors on screen" allows 4 standing + 4 walking per plot = 48; if standing Character devices count as NPCs, cap standing + walking together at 4 per plot - (verify)); on Switch > ~20 unique NPC skins fall back to default - use 3-4 visitor looks |
| Gate / collect | Trigger pad at the zoo gate + floor text "TICKETS $12.4K" (= collect pad) | sum pending, write cash | walk-over, never a prompt [ref:simulator-design.md §3]; ZOO TYCOON 2 uses a "COLLECTOR $128.9K" world sign [yt:NF7y-D2rGko f3] |
| Zoo sign | Billboard + **Player Reference device** (`Register(Agent)` for the name [ref:systems/tycoon.md §3]) "MAX'S ZOO · VALUE $1.4B · ★★★★ · 132 likes"; Button "LIKE" outside the gate | value, stars, likes per day | names only via Player Reference / UI; Billboard text reliability: [ref:systems/job-shop-sim.md §3] (verify) |
| Showcase pedestals | 3 large pedestals on the hub plaza per player row, or one per plot facing the hub; spotlight VFX pre-placed | which exhibit, x2 income on showcase | the Build a Zoo "big animal" corners [web:ozc-baz-money]; the most-seen object of the map |
| Breakout event | pre-placed creature props on **Prop Mover** paths in the hub, each with a Capture Item Spawner (grab = carry home); HUD message "BREAKOUT! 4:00" | roll for escaped exhibits (server table, Rare+), who grabbed | first come; nobody loses anything; the native carry drops on death |
| Open day | Timer + world board "OPEN DAY IN 9:41"; visitor tier +2 for everyone; server bar "VISITORS TODAY 12,400 / 20,000" on a board | x3 ticket income, shared gift | the job verb as a 5-min event ([[systems/job-shop-sim]] §5 rush hour) |
| Guidebook | hotbar book item or a stall; Stat Creator "Frost 5/8" | biome set bonus | menu opens only by the player |

---

## 4. Verse modules

Reuse `sim_profile_store`, `sim_economy`, `sim_rebirth`, `sim_clock`, `sim_codes`, `sim_hud`, `sim_admin` and the
source module of the chosen verb from [[systems/collection-sim]] §4 (or the fishing / dig / egg file). `sim_base`
becomes `zoo_enclosures`; `sim_steal` waits. New or changed:

| Module | Owns | Listens to | Writes |
|---|---|---|---|
| `zoo_layout` | read-only rows: slot -> biome, enclosure props, decor socket props, showcase pedestals | - | - |
| `zoo_enclosures` | open / size enclosures, place / swap, EQUIP BEST, habitat check | capture areas, equip stall, upgrade buttons | Slots, EnclosureCap, EnclosureSize |
| `zoo_appeal` | appeal multiplier = (1 + 0.25 x matches / slots) x (1 + decor sum), capped; stars | placement, decor changes | (computed) -> `sim_economy` multiplier |
| `zoo_decor` | socket levels, prices, prop swap | decor pads, buttons | DecorLevels |
| `zoo_visitors` | crowd tier from $/s, show / hide Character devices, walking NPC budget, VIP | $/s change (throttled 1 per 2 s), event flags | VisitorsTotal (batched) |
| `zoo_sign` | value, stars, likes, sign text | value change, like buttons | LikesReceived, LikesGiven*, BestZooValue |
| `zoo_events` | breakout roll + prop pool, open-day bar, showcase spotlight | `sim_clock` | grants carryables, server bar |

Performance: one 1 s income loop for the island; visitors change on tier change only; at most 30 NPCs; decor and
enclosures are pre-placed and shown, never spawned (0.3 s hitch per runtime spawn [[systems/collection-sim]] §3).

---

## 5. Numbers and curves (start values to tune)

Rarity ladder, payback curve, rebirth (+50 % cash, cost x2.5, first at ~35-50 min), pity and server size as
[[systems/collection-sim]] §5. Display-specific values, all **(default)** unless tagged:

| Item | Start value | Why |
|---|---|---|
| Starting cash / first exhibit | $100 (default); first Common $40-60 | two buys from the start ([[roblox-method]] P5: 20 = two 10-seed buys) |
| Enclosures | 6 open at start, +1 per upgrade to 24, price x2 each; size upgrade 1 -> 2 -> 3 animals per enclosure at x3 price | slot cap "6/6" is the visible "almost there" |
| Biomes | 4 at launch (e.g. meadow, frost, water, desert), 6 enclosure slots each in the full layout; +1 biome per content wave | each biome = a guidebook set and a decor theme |
| Habitat match | x1.25 per matched exhibit (no Roblox number found; Build a Zoo states a happiness / ticket bonus without a value [web:baz-search]) | one cheap decision per placement |
| Decor | 2 sockets per enclosure, 3 levels: +2 % / +4 % / +6 % appeal each; zoo-wide decor bonus **capped at +100 % (x2)** | decor must matter but never beat a rarer exhibit: a Rare (10x) always beats full decor on a Common (2x) |
| Decor prices | level 1 = 30 s of current income, x4 per level | a buy every minute in the first 10 minutes |
| Mutations | gold x2, diamond x3, shock x5, fire x10 as event rows (Build a Zoo: Gold 2x, Diamond 3x, Electric 5x, Fire 10x, Jurassic 12x [web:ozc-baz-money]); one per exhibit | content rows for the weekly show |
| Showcase | 1 pedestal at launch for free (rarest auto-placed), 2nd at ~$30K (Build a Zoo's first big platform costs 30,000 [web:ozc-baz-money]), 3rd after rebirth 1; showcase exhibit earns x2 | the rarest is seen by everyone in the hub |
| Visitors on screen | tier 1 at $1/s = 1 visitor, +1 per x3 of $/s, cap 4 standing + walking together per plot (24) + 6 hub | the rate made visible inside the 30-NPC budget (was 4 + 4 = 48, over budget) |
| Stars | 1-5 from appeal and rarity variety (count of distinct tiers on display); 5 stars = VIP visitor during open day (x5 ticket for 60 s) | Roblox restaurant rule: 5 stars -> VIP [ref:systems/job-shop-sim.md §5] |
| Zoo value | sum of exhibit income/s x 600 (10 min), shown abbreviated | a big number strangers read on the sign |
| Likes | 1 per visitor-player per zoo per day; +1 % income per 10 likes, cap +10 % | rewards walking through others' zoos, small enough to never be farmed |
| Offline | 8 h cap ([[systems/collection-sim]] §2; Build a Zoo stores 24 h [web:ozc-baz-money] - raise to 12-24 h only if D1 holds and sessions/day stays >= 2) | come back to "+$X while away" |

**Clocks** (collection-sim §5 horizons, display-themed):

| Horizon | Default | What happens |
|---|---|---|
| short | **OPEN DAY** every 15 min, 5 min long | visitors +2 tiers, ticket x3, server bar for a shared gift (Build a Zoo meteor shower every ~25-30 min, ~5 min [web:ozc-baz-money]) |
| mid | **BREAKOUT** every 90 min, 4 min | 6-10 Rare+ creatures loose in the hub, first grab keeps one; board countdown from 15 min before |
| day | login stamp, daily "featured biome" (that biome x2 today) | Real Time Clock (GMT only [ref:systems/sim-ui-no-cursor.md]) |
| week | weekly show: new biome or creature row, server x2, guaranteed Legendary breakout | fixed slot, countdown board from Monday |

---

## 6. The first 60 s and the first 10 minutes (target)

| Time | Beat | System |
|---|---|---|
| 0-5 s | loading card: logo + ONE tip naming a clock ("Breakout every 90 min!") | clock |
| 5-10 s | spawn at your own zoo gate facing the hub: 6 empty enclosures with biome signs, the source 10-15 m away, a neighbour's lit zoo with visitors and a "VALUE $2.1M" sign in view | world, sign |
| 10-25 s | first buy / catch with the starting cash; carry it in; it lands in the matching enclosure, "HABITAT x1.25" glows | source, place, habitat |
| 25-60 s | the first visitor walks up to the fence; second buy; first walk over "TICKETS $" at the gate | visitors, collect |
| 1-3 min | three more exhibits, first Uncommon; first decor pad ("ROCK LV1 $90"): the enclosure changes and $/s ticks up | decor, appeal |
| 3-5 min | "ENCLOSURES 6/6"; first enclosure upgrade; a neighbour likes your zoo (or you see the LIKE button outside theirs) | upgrades, sign |
| 5-8 min | first Rare goes to the showcase pedestal automatically; spotlight; it is visible from the hub | showcase |
| 8-10 min | first OPEN DAY: crowd doubles, tickets x3, the server bar fills; first code from the keypad at the gate | clock, codes |
| leaving at ~20 min | visible: breakout in 1:10:00, next open day 6:12, rebirth bar 40 %, "your zoo sells tickets while away (8 h cap)", guidebook "Frost 3/8" | come-back |

No tutorial panel; world text teaches (biome sign, price on every pad, floor text "TICKETS").

---

## 7. Screen and world

Budget and layout as [[systems/collection-sim]] §7 ([[hud-budget]]: <= 8 groups, centre free, native combat HUD
hidden). Differences:
- **bottom-left stack:** cash (hero) + $/s, then **appeal x1.6** and **stars** as two small counters (2-3 groups).
- **top-right leaderboard:** Zoo value / Rebirths / Likes (SKILL.md gate 4: rank / leaderboard displays only when the owner asked, quote his words; likes column only if likes were asked).
- **top-left:** open day or breakout + mm:ss (the one HUD clock); the others on hub boards.
- **world first:** every enclosure carries its biome, fits and decor level; every exhibit name / rarity / $/s / habitat;
  the zoo sign with value, stars and likes faces the path; the showcase plaza is the hub's centrepiece.
- **ZOO TYCOON 2 as the warning** [yt:NF7y-D2rGko f1-f3]: objective box, cash + "VIP VISIT +77/s" stack, three extra
  currency pills, a 4-column leaderboard, a REWARDS / DAILY MISSIONS / GOLD EVENT / GLOBAL BOSS column, cutscene and
  music toggles and a 7-item hotbar (Teleport, Index, Mission, Heroes, Achievements, Weekly, Builder) = ~10 groups, over
  the budget, with 70 players a day. Its "VIP VISIT +77/s" line is worth taking: the visitor rate as a label, not a panel.
- **hotbar:** guidebook, home teleport, codes; nothing else at launch.

---

## 8. Build order and tests

1. **Toy on a private code (no art):** one zoo plot with 6 enclosures in 2 biomes, the chosen source with 10 rows,
   carry + place + habitat match, gate collect pad, save / load. Test: first exhibit placed within 25 s; first collect
   within 60 s; rejoin rebuilds the zoo in <= 3 s.
2. **Decor + appeal + visitors.** Test: a decor buy changes the enclosure and $/s within 1 s; 6 plots at top tier stay at
   <= 30 NPCs (count them); frame rate on Low and Switch with full crowds.
3. **Six plots, sign, likes, showcase** with 4-6 test players. Test: in 5 minutes every tester walks through another
   zoo; the showcase is readable from the hub at 30 m.
4. **Clocks:** open day + server bar, breakout, daily featured biome, weekly-show board. Test: at minute 20 two clocks
   visible, one under 15 min; breakout pulls 4+ of 6 testers into the hub.
5. **Upgrades, rebirth, guidebook, codes, biomes 3-4.** Test: no purchase gap > 90 s in the first 10 minutes.
6. **Look slice** (gate 8): one finished zoo + the showcase plaza next to a leader frame; HUD pass (gate 4); screenshot
   review (gate 9).
7. **Launch** with 4 biomes, 30+ rows and the first weekly show set. **Gate after launch (days 1-3):** D1 >= 40 and
   >= 2.0 sessions as [[systems/collection-sim]] §8; **day 7: D7 >= 20** (default; MONSTER COLLECTION 50). Under D1:
   fix the come-back layer (open day, breakout, offline tickets). D1 fine, D7 weak: a new biome every 7-10 days and the
   weekly show, not more decor.

---

## 9. Money within Epic's rules

Same rules as [[systems/collection-sim]] §9. Specific to this type:
- fine: x2 tickets for 30 min (stated), extra enclosures, **cosmetic decor sets and enclosure themes** (this type's
  natural shop: looks that do not change appeal), sign glow, a visitor-bus skin, a VIP name tag;
- never: paid exhibits that earn (Museum Tycoon's Robux-only artifacts [web:museum-tycoon] - on Fortnite that is a
  paid advantage without a roll, keep it out), paid appeal / decor levels that raise income, paid breakout grabs or a
  head start at the breakout, paid likes or stars, anything paid near a roll or the breakout (rule 4.4.15).

---

## 10. Where the one new word goes

Keep the skeleton (source -> carry -> enclosure with habitat -> visitors as rate -> collect -> rebirth; showcase,
sign, open day, breakout, weekly show). Own:
- **the creatures and what the building is**: a zoo of own creatures, a deep-sea aquarium, a museum of own artifacts
  (dug with the pickaxe), a monster sanctuary - one theme per map;
- **the biomes** (each a set and an update headline);
- **the source verb** (net, rod, pickaxe, egg conveyor) - one per map, from its own blueprint;
- **the event identity** (what breaks out, who the VIP visitor is).
Title: the words "zoo", "aquarium", "museum" pull nobody on Fortnite [api words]; name the act, not the building:
`CATCH <OWN NOUN>`, `<VERB> FOR <OWN NOUN>`, 2-4 words; put "zoo" in the subtitle or thumbnail (a lit enclosure row
with a crowd and one glowing showcase creature).

---

## 11. Open points

- Character device: per-player / per-plot show and hide, and the NPC Spawner walking path in Verse: (verify in digest);
  the 30-NPC cap is a guess threshold (Epic names 50 for one template) [ref:fortnite-fit.md §4].
- Habitat x1.25, decor cap x2, likes +10 % cap, zoo value = 10 min of income: design defaults, no measured source.
- ZOO TYCOON 2 read from 3 frames of one long gameplay video; why it fails (traffic, crowding, no shared source) is a
  guess. MONSTER COLLECTION's steal / no-steal and fusion numbers: not measured here.
- Build a Zoo numbers come from one unofficial guide page and search summaries (several guide sites returned 403);
  its visitor mechanic is described inconsistently across guides [web:baz-search]. Roblox numbers are shape, not targets.
- "Aquarium Story" (named in the brief): no Roblox game of that name found; maybe a mobile title - ask the owner.

Web keys: [web:ozc-baz-money] ofzenandcomputing.com/build-a-zoo-money-guide/ (fetched 2026-12-03: mutations, conveyor
prices, 24 h offline, platforms, meteor shower); [web:baz-search] search summaries of sportskeeda.com build-a-zoo
beginner's guide, commonsensegamer.com/build-a-zoo-guide/, progameguides.com complete build a zoo guide (conveyor tiers,
habitat bonus, visitors - inconsistent); [web:rowatcher-baz] rowatcher.com/games/8066283370/build-a-zoo;
[web:rowatcher-saz] rowatcher.com/games/9788675660/new-steal-a-zoo; [web:museum-tycoon] progameguides.com
how-to-get-all-free-items-in-museum-tycoon-roblox and sportskeeda museum-tycoon-codes (search summaries), mos.org
game/museum-science-tycoon-press; [web:aquarium-search] search "Roblox Aquarium Story" 2026-12-03, no match.
Frames: `S/v3/frames/sys_zoo-aquarium-display/` (NF7y-D2rGko f1-f3: ZOO TYCOON 2 1969-3283-0306 version 6).

---

## Verification (skeptic, 2026-12-03)

- **checked:** 14 islands re-run against the Epic snapshot (fn_platform island / find / words): MONSTER COLLECTION, STEAL THE DINO, Ride A Pet, THROW FOOD FOR ANIMALS (3347-8458-3151), PET HEROES ADVENTURE, ZOO TYCOON 2, ZOO TYCOON, MEGA ZOO TYCOON, Build Your Pet Zoo!, MUSEUM TYCOON, AQUARIUM TYCOON (1, 2), PET SHOP TYCOON, CARD SHOP SIMULATOR, Sprite Garden, CLEAN THE AQUARIUM, DINOSAUR PARK DRIVE, plus the six `words` rows (zoo 117/0, aquarium 36/0, museum 89/0, exhibit 6/0, collection 31/1, pet 650/4) - all numbers matched, no number changed. 10 strong claims: persistence 4 maps x 256 KB (collection-sim §2), Real Time Clock GMT only (sim-ui-no-cursor), <= 30 NPCs and Switch ~20 skins (fortnite-fit §4, C4), Epic's 50-NPC template figure, rule 4.4.15 (game-feel-rules), Player Reference `Register(Agent)` (tycoon §3), Capture Item Spawner / Area carry (fortnite-fit #20), rebirth +50 % / x2.5 / 8 h offline cap (collection-sim §5, §2), Build a Zoo mutations x2-x12, 24 h offline, 30,000 platform, meteor shower 25-30 min (re-fetched ofzenandcomputing page: all confirmed; conveyor tier prices not checked), Build a Zoo 10,134 concurrent / ~456M visits (confirmed on page, page self-inconsistent).
- **corrected:** visitor cap 4 + 4 per plot (= 48) broke the 30-NPC budget -> 4 together per plot; "30-min pool change" now tagged (guess); claim that MONSTER COLLECTION retains without a visible steal now (verify) and contradicted by §11; row 9 likes/stars "yes" contradicted the scope trace and "no unasked extras" -> owner-asked only; leaderboard line flagged against gate 4.
- **marked (verify):** Character device per-player show / hide and NPC Spawner path (already open in §11); standing Character devices counting toward the NPC cap; MONSTER COLLECTION steal; Billboard text reliability; Roblox "Aquarium Story" (not found); museum-tycoon, rowatcher-saz and aquarium-search web keys not re-fetched.
- **consistency:** HUD (cash + $/s, appeal, stars, one clock, leaderboard, 3 hotbar items) stays <= 8 groups with the centre free; native first holds (props, Capture, Prop Mover, Trigger); money section has no paid steals, prize wheels, paid breakout or pressure timers; steal-optional differs from collection-sim row 8 on purpose and is marked.
- **trust:** high for the island data, medium for Roblox figures and Verse/device details.
