# System blueprint: the collection / steal simulator in Fortnite

> **Read when:** any steal, collect, grow, hatch or "Roblox-style" simulator is pitched or built - after gates 1-3
> (`SKILL.md`), together with gate 7 ([[roblox-method]]). This file is the **build architecture**: which systems the
> game has, how they connect, where the data lives, which device or Verse module carries each part, the start
> numbers, the build order and the tests. The **why** (what the leaders do, numbers per island) is in
> [[formats/brainrot_sims]]; the look in [[roblox-look]]; loop field data in [[simulator-design]].
>
> Status: written 2026-12-03 from the verified research of 2026-11-30. Numbers tagged **(default)** are design starting
> values to tune on a private code, not measured facts. Verse in this file is structure, not compiled code: check every
> API name against the Verse digest of the project before writing it ([[verse-gotchas]]).

---

## 0. The one thing to understand first

The platform has two kinds of "sims", and they look alike in a thumbnail:

| | Persistent social collection sim (build this) | One-verb novelty sim (do not) |
|---|---|---|
| Examples | STEAL THE BRAINROT, GO UP FOR BRAINROTS, GROW THE BRAINROT, Steal An Egg, Monster Collection | "Eat the Ice Cream", "Drink The Ocean", "+1 X Evolution", "<verb> for eggs" |
| D1 / D7 | 46-68 / 31-67 | median 14 / 2; "for eggs" titles 10 / 2 |
| Sessions per player per day | 2.3-6.2 | 1.1-1.3 |
| What exists | a base that stores and shows the collection and earns per second; other players' bases in reach; clocks at three horizons; a weekly live show; content every few days | one verb and a number |

Source: [[formats/brainrot_sims]] §11, [[formats/animals_evolution]], [[platform-data]] §2 [api, 23-29 Nov 2026].
Copying the leaders' skeleton is not enough either ("Break The Egg": same HUD and clocks, D7 13): the **rhythm of the
clocks and the weekly show** and **daily content rows** are the product. The verb is only the entry ticket.

**One-sentence shape** (gate 1): *"<Verb> <own creatures>, put them in your base, they earn - steal better ones."*
Own theme and own creatures, never the trend's characters (brainrot memes) or a Roblox game's name, art or layout.

---

## 1. System map

```
                 ┌──────────── CLOCKS (events 10-30 min · guaranteed rare 1-2 h · weekly show) ─────────┐
                 v                                                                                          v
 SOURCE ──buy/catch──> CARRY ──place──> BASE (slots, pedestals) ──earn/s──> COLLECT PAD ──cash──> SHOPS / UPGRADES
 (lane, zones,           │  ^                 │   ^                                                  │
  eggs, rolls)           │  └──steal── OTHER PLAYERS' BASES (lock / shield)                          v
                         v                    v                                                REBIRTH (reset cash,
                     RARITY / LUCK <──────── INDEX (collection book, set bonuses)               keep multiplier)
                                                     │
                 LEADERBOARD (cash/s · rebirths · steals) <── PROFILE (persistent) ──> OFFLINE EARNINGS on join
                 CODES keypad (luck, skip, spawn)          DAILY (login stamp, playtime gifts)       LIVE OPS (content rows)
```

| # | System | Player-facing job | Must exist at launch? |
|---|---|---|---|
| 1 | Profile + save | everything below survives leaving | yes |
| 2 | Currency + income | one number that always goes up, with its rate | yes (one currency at minute one) |
| 3 | Source | where new creatures come from (lane / zones / eggs / rolls) | yes |
| 4 | Creature catalogue + rarity | what can be owned, how rare, what it earns | yes (6+ named tiers) |
| 5 | Carry + place | bring a creature home, put it on a slot | yes |
| 6 | Base | stores, shows and pays; visible slot cap ("26/32") | yes |
| 7 | Collect pad | turns stored earnings into cash ("Collect $16.2K") | yes |
| 8 | Steal + defend | take from others; lock / shield; carry-home drama | yes (this is the social friction) |
| 9 | Upgrades | base slots, speed / jump / luck, multipliers | yes (2-3 lines) |
| 10 | Rebirth | reset cash for a permanent multiplier | yes (shown from minute one, reachable in session 1-2) |
| 11 | Luck + machines | raise rarity odds (machines, luck tiers) | launch: luck stat; machines in week 1-2 |
| 12 | Index | collection book, set bonuses | week 1 |
| 13 | Clocks + events | reasons to come back at 3 horizons | yes |
| 14 | Weekly live show | creator in game, server-wide boost, new content reveal | first one in week 1 |
| 15 | Codes keypad | luck / skip / spawn codes, 48 h expiry | yes (cheap, drives video content) |
| 16 | Daily + offline earnings | login stamp, playtime gifts, "you earned X while away" | yes |
| 17 | Leaderboard | visible status: cash/s, rebirths, steals | yes |
| 18 | Live ops | new creatures / mutations / zones as data rows | from day 1, 5+ versions a week in launch month |
| 19 | Monetization | sell time, looks, luck within Epic's rules | after D1 is proven |

---

## 2. Data model and save budget

Fortnite gives **4 persistent maps per island, 256 KB per player per map** (`weak_map(player, t)` with a
`<persistable>` class; check with `FitsInPlayerMap`) [ref:fortnite-fit.md §2]. That is plenty if the profile stores
**ids and counts, never names or strings per creature**. A creature in the catalogue is a data row in Verse; the save
holds only "which id, how many, which mutation, which slot".

Split the profile over two of the four maps so a version change in one part cannot corrupt the other:

```verse
# Structure sketch - verify syntax against the project's Verse digest before use.
creature_stack<public> := class<final><persistable>:
    Id<public>:int = 0            # catalogue row
    Mutation<public>:int = 0      # 0 = none, 1 = gold, 2 = rainbow ...
    Count<public>:int = 0

base_slot<public> := class<final><persistable>:
    Id<public>:int = -1           # -1 = empty
    Mutation<public>:int = 0
    Level<public>:int = 1

sim_profile<public> := class<final><persistable>:        # map 1: progress
    Version<public>:int = 1
    Cash<public>:float = 100.0    # starting cash (default) - float for 10^30-range numbers
    Rebirths<public>:int = 0
    LuckTier<public>:int = 0
    SlotCap<public>:int = 8
    Slots<public>:[]base_slot = array{}
    Inventory<public>:[]creature_stack = array{}
    LastSeenUnix<public>:int = 0  # for offline earnings

sim_social<public> := class<final><persistable>:         # map 2: meta and stats
    Version<public>:int = 1
    IndexBits<public>:[]logic = array{}   # owned-ever per catalogue id
    Steals<public>:int = 0
    TimesStolenFrom<public>:int = 0
    BestCashPerSec<public>:float = 0.0
    LoginDay<public>:int = 0
    LoginStreak<public>:int = 0
    RedeemedCodes<public>:[]int = array{} # code ids, not strings

ProfileMap<public>:weak_map(player, sim_profile) = map{}
SocialMap<public>:weak_map(player, sim_social) = map{}
```

Rules:
- **Write on change, not per tick**; batch writes (a purchase, a placement, a collect, every 30 s of earnings).
- **Always write a whole new object** (persistable classes are immutable): construct a copy with the changed field.
- **Version field + migration** in both classes: never rename or remove a field after launch, only add with defaults
  (the owner's OG BOX PVP `bx_carry` record works this way) [owner:og-box-pvp-build.md].
- **Numbers:** cash as `float` (10^30-range); show abbreviated (K, M, B, T, Qa, Qi, Sx, Sp, Oc, No, Dc ...).
- **Real time** for offline earnings and daily stamps: store a Unix time on leave / periodically. Epic's LEGO template
  computes offline production and a daily gift this way (`factory_manager.verse`, `daily_gift.verse`)
  [ref:roblox-method.md P12]; copy its time source, do not invent one. Cap offline earnings (default: 8 h).
- A rollback of the island resets saves: test migrations on a private code with real saves first.

---

## 3. Which device or module carries each system (device ladder)

Island setting -> device -> widget carried by a device -> Verse. Verse is the economy and the glue, not the movement,
not the session flow ([[fortnite-fit]] §4).

| System | Carried by | Verse needed for | Lesson / limit |
|---|---|---|---|
| Session | Island Settings: max players **4-8** (default 6), no rounds (one endless session), join in progress = spawn immediately, respawn 1 s | - | EndRound restarts Verse; sims have no rounds, so never call it |
| World | one walled arena: hub in the middle, 6 base plots in a ring, the source (lane / zones) in view from every plot | - | compact: next thing to press within ~15 m [formats/brainrot_sims.md §11 point 5] |
| Source: lane | creature props moving on a track (prop mover / animated track) + Button or Trigger per creature to buy | price check, spawn table, rarity roll | park a pool of props and re-skin; never spawn and destroy per tick |
| Source: zones / eggs | Trigger zones + Item / prop spawners; Skilled Interaction for "hold to grab" | roll table, guardian state | Steal An Egg's guardian moment = a sleeping sign, a floor ring and a "RUN!!" banner - cheap, not a rig |
| Carry | **Capture Item Spawner** / Carryable Spawner (native carry, drop on death, return) | which creature the carried item stands for | BSE: per-tick followers via `SetGlobalTransform` and re-parenting froze clients; use the native carry [ref:fortnite-fit.md §4] |
| Place / base | Capture Area per slot or one per base; pedestals as props; Conditional Button for "upgrade slot" | slot array, earnings per second | one physical plot per player (no instancing) |
| Collect pad | Trigger on the pad + floor text | sum pending earnings, write cash | walk-over, never a prompt [simulator-design.md §3] |
| Steal / defend | Capture Item on the victim's slot becomes takeable while the base is unlocked; Barrier device as the lock (60 s default); Mutator Zone for "no steal" in the hub | lock timer, newcomer shield, steal count | losses re-earned in minutes; never sell the steal or the protection |
| Upgrades | Conditional Button / Vending Machine V2 for cheap ones; a stall that opens a small menu on step-on | price curves | Vending Machine prices stop at 999 - real prices in Verse |
| Rebirth | a stall + Pop-Up Dialog to confirm | reset, multiplier | show the multiplier on a world sign ("CASH MULTI x7") |
| Luck / machines | Button + VFX Spawner (pre-placed) + Audio Player | odds table, pity counter | odds visible and honest; pity counter never resets silently |
| Index | a book item on the hotbar or a stall; Stat Creator for "collected n / N" | index bits, set bonuses | menu opens only by the player |
| Clocks / events | **Real Time Clock** for scheduled events; Timer devices for 10-30 min loops; billboards / world boards for countdowns | event scheduler, server-wide boosts | at least one clock on the HUD, the rest on world boards |
| Weekly live show | the creator joins the live island; Verse admin commands behind a creator-only button | server-wide luck, guaranteed spawns, reveal | fixed weekly slot, countdown board from Monday |
| Codes | keypad from Buttons + Lock / Conditional Button on the spawn-to-zone path | code table (ids), expiry, one redemption per player | no text input exists: codes are button sequences or a keypad |
| Daily / offline | world board + Pop-Up Dialog on join ("Welcome back: +$X while away") | date check, streak with freeze | no AFK XP; playtime gifts must not say "must stay" |
| Leaderboard | Player Reference devices on a board; scoreboard columns via Stat Creator | stat sync on change | names only through Player Reference or UI, never as world text |
| Feedback | Accolades (XP on real actions only), VFX Spawner, Audio Player, HUD Message | which effect per rarity | park effect devices, do not spawn at runtime (0.3 s server hitch) |
| Purchases | In-Island Transactions device + Verse entitlements | entitlement checks | section 9 |

---

## 4. Verse modules (the economy and the glue)

Keep each module small and event-driven; one slow loop (>= 1 s) in the whole island for earnings.

| Module | Owns | Listens to | Writes |
|---|---|---|---|
| `sim_catalogue` | creature rows: id, name, rarity, base income/s, price, prop asset, mutation table | - | - (read-only data, the content of each update) |
| `sim_profile_store` | load on join, migrate, save on change, offline earnings on join | player join / leave | ProfileMap, SocialMap |
| `sim_economy` | income tick (every 1 s: sum of slots x multipliers into pending), prices, collect | 1 s loop, collect trigger | pending per base, Cash |
| `sim_source` | lane spawn table, zone / egg rolls, luck, pity | lane timer, buy buttons, zone triggers | grants a carryable |
| `sim_base` | slot array, place / remove, slot cap upgrades, lock timer | capture areas, buttons | Slots, SlotCap |
| `sim_steal` | steal rules, shield for newcomers (default: first 10 min, and bases under 10 % of server median), steal counters | capture events on foreign slots | Steals, TimesStolenFrom, slot moves |
| `sim_rebirth` | cost curve, reset, multiplier | rebirth confirm | Rebirths, Cash, Slots (kept or cleared - decide once) |
| `sim_clock` | event schedule, server boosts, guaranteed spawns | Real Time Clock, Timers | world boards, HUD timer |
| `sim_codes` | code table, expiry, redemption | keypad sequence | RedeemedCodes |
| `sim_hud` | the 7-8 HUD groups, update on change only | economy / clock events | UI (widgets carried by devices where possible) |
| `sim_admin` | creator-only commands for the live show | creator button | server-wide flags |

Performance: no per-tick work per creature; earnings summed per base per second; visual creatures are parked props
re-skinned on placement; at most ~30 animated actors near a player (guess limit; BSE froze clients with per-tick
followers).

---

## 5. Numbers and curves (start values to tune)

All **(default)**: starting points from the leaders' visible numbers and [[simulator-design]], to be tuned on a private
code with a stopwatch.

**Rarity ladder** (6+ named tiers in colour, Fortnite's own rarity colours first):

| Tier | Roll chance (lane / egg) | Income/s multiple of Common | Colour |
|---|---|---|---|
| Common | 60 % | 1x | grey |
| Uncommon | 25 % | 3x | green |
| Rare | 10 % | 10x | blue |
| Epic | 4 % | 35x | purple |
| Legendary | 0.9 % | 150x | per [[object-design]] §3 of the map's family: (a) Fortnite orange, (b) Roblox look gold |
| Mythic | 0.1 % | 800x | (a) gold + galaxy, (b) red; animated in both |
| Secret / event tiers | event-only | 3,000x+ | rainbow / galaxy (owner's rule: common normal, rare glowing, rarest galaxy) |

Shown odds must equal the real odds and sum to 100 %. Pity: a guaranteed Legendary after N rolls without one
(default 120), counter visible.

**Price and payback** (the core curve): creature price = income/s x payback time. Payback rises with progression so the
next buy always feels close but not instant:

| Stage | Payback of a new buy (default) | Gap between affordable buys |
|---|---|---|
| minute 0-1 | 5-10 s | first buy with the starting cash ($100); first collect payout inside 60 s |
| minute 1-10 | 20-60 s | no gap > 60-90 s (cheap early buys are the onboarding: removing two raised first-minute leavers 7 % -> 14 %) |
| minute 10-30 | 2-5 min | zone 2 at 5-8 min, zone 3 at 15-25 min |
| hour 1+ | 10-30 min | the guaranteed-rare clock and events carry this stage |

Tier step: each catalogue tier costs about 4-6x the previous and earns about 3-4x (so payback grows ~1.3-1.5x per tier).

**Rebirth:** first rebirth reachable in session 1-2 (default ~35-50 min of play); each rebirth +50 % cash multiplier
(default; leaders show "CASH MULTI x7" early and 20-100 rebirths at the top); cost x2.5 per rebirth. Rebirth resets cash
and the lane progress; decide once whether placed creatures stay (STB-style: the collection is the identity - keep the
index, clear the slots).

**Base:** slot cap starts at 8 (default), +1 per upgrade up to 32 (leaders show 26-32); each slot upgrade costs ~2x the
previous.

**Steal:** base lock 60 s after a steal or on demand (Roblox original: 60 s, +10 s per rebirth seen); newcomer shield;
carried creature drops back home on death (native capture-item behaviour). Target: a minute-3 player can never lose
more than ~10 minutes of earnings.

**Clocks** (three horizons from minute one):

| Horizon | Default | Shown where |
|---|---|---|
| short | lane restock / event every 10-15 min, 5 min duration (luck x2, mutation rain, boss) | HUD timer top-left + hub board |
| mid | guaranteed rare spawn every 1-2 h for everyone on the server | hub board |
| day | login stamp, daily gift, a "for everyone" spawn on a fixed day | hub board |
| week | admin show at a fixed slot (pick the owner's audience peak; platform peaks 16-20 UTC, weekends) | board with countdown from Monday, thumbnail swap |

**Server:** 6 players (default; leaders 4-8).

---

## 6. The first 10 minutes, beat by beat (target)

| Time | Beat | System |
|---|---|---|
| 0-5 s | loading card: logo + ONE tip that names a clock ("Rare egg every hour!") | clock |
| 5-10 s | spawn on your own empty plot facing the hub; in view: the lane with price-tagged creatures, other players' full bases, one board with "next event in 9:41" | world, source, clock |
| 5-10 s | first buy with the $100 starting cash (cap 20 s): price pulses, press dips, chime, "-$100"; creature lifts and follows; drop-in on pedestal 1 with "$10/s" pop | source, carry, juice |
| 10-60 s | money rolls every 1 s; pad counts in the world; first collect flies icons to the counter; second buy drops in; first cheap stat upgrade felt at once; a gain every 5-10 s | economy, juice |
| 1-3 min | three more buys, the first Uncommon; someone steals from a neighbour in view (drama you see before it happens to you) | steal |
| 3-5 min | first slot-cap message ("8/8 - upgrade base"); first upgrade | base |
| 5-8 min | zone 2 / better lane tier unlocks; first code from the keypad (on the path) | source, codes |
| 8-10 min | first short event starts: luck x2 for 5 min; first Rare | clock, luck |
| leaving at ~20 min | visible: next event countdown, guaranteed rare in 1 h, rebirth progress bar at 40 %, "base earns while you are away (8 h cap)" | come-back |

Second by second, with sound and motion per beat: [[juice-and-animation]] §5a; the premium pass (§9 there) runs
before the build is shown.

No tutorial panel. World text teaches: every object carries name, rarity, $/s, price; pads say "Collect"; stalls carry
one word.

---

## 7. Screen and world

HUD budget for sims: <= 8 groups / ~20 items at the edges, centre free, native combat HUD hidden (health, minimap,
quickbar, build bar, resources) [ref:hud-budget.md]. In action states (carrying, stealing) drop to <= 4 groups.

| Slot | Element |
|---|---|
| top-centre | the native Island Code Display (owner: logo only on the loading screen and small in the lobby, [[owner-preferences]] §4; the leaders' logo <= 7 % H is their choice, not ours) |
| top-left | current event + mm:ss |
| top-right | leaderboard (header + 2-3 rows) |
| middle-left | Fortnite's key-hint list (<= 6 custom actions) |
| bottom-left | cash (the one hero number, 3-6 % H) + cash/s + rebirth multiplier |
| bottom-centre | hotbar (<= 10 slots): index book, codes, respawn / base teleport, x2-speed if owned |
| bottom-right | active boosts with timers |
| centre | nothing but Fortnite's interact prompt |

World first: prices, rarity, $/s and levels float over each object (<= 4 lines); boards for clocks and schedules;
"CASH MULTI x7" on the rebirth stall. Menus (shop, index, rebirth) open only when the player steps on a stall or
presses the hotbar item: centred modal, red X top-right. No clickable side-button column (no cursor in play); a
labelled bar navigated with the bumpers is fine. Final UI art comes from the owner (spec pack), text-only until then.

---

## 8. Build order and tests

1. **Toy + base + collect on a private code** (no art): one lane, one base, collect pad, 10 catalogue rows, save /
   load, offline earnings. Test: a new player buys within 20 s and collects within 60 s; rejoin keeps everything.
2. **Steal + lock + shield** with 3-6 test players. Test: a steal happens in the first 5 minutes; nobody loses more than
   ~10 minutes of earnings; carried creatures return on death.
3. **Clocks:** short event, guaranteed rare, daily stamp, the weekly-show board. Test: at minute 20 at least two clocks
   are visible and one is under 15 minutes.
4. **Upgrades, rebirth, codes, index.** Test: no purchase gap > 90 s in the first 10 minutes (stopwatch the list).
5. **Look slice** (gate 8): one plot + the hub corner in the final look next to a leader frame; then roll out.
6. **HUD pass** (gate 4) and the screenshot review (gate 9).
7. **Launch** with 30+ catalogue rows and the first weekly show scheduled. **Gate after launch (days 1-3):** D1 >= 40 %
   and >= 2.0 sessions per player per day, or fix the come-back layer (clocks, steal drama, offline earnings) before
   adding content. Then 5+ versions a week as content rows.

---

## 9. Money within Epic's rules

Sell **time, looks and access**, never the win and never harm to others [ref:roblox-method.md §6]:
- fine: x2 cash for 30 min (duration stated), extra base slots, cosmetic trails / pedestal skins, a VIP tag, a
  permanent x2 speed;
- with disclosure only: paid random items (item list with percentages, `PaidRandomItem` flag, blocked for restricted
  players);
- never: paid steals, paid protection or recovery, anything paid near a prize wheel or luck spin (rule 4.4.15, from
  2026-01-20), pressure or restarting countdowns on purchases, prompts at a shortfall, "XP" / "Battle Pass" wording,
  outfits / emotes.
Monetize after the gate-after-launch passes; a sim that does not retain earns nothing from purchases anyway.

---

## 10. Where the theme goes (the "one new word")

Keep the skeleton (base, source, steal, clocks, show, content rows). Own the rest:
- **the creatures** (own designs, own names; the owner makes the art or gets it made),
- **the verb at the source** - one verb that fits Fortnite's hand: buy from a lane, jump up floors (GO UP), fish,
  mine with the pickaxe, train on a treadmill and outrun a guardian (Steal An Egg),
- **the event identity** (what happens in the 5-minute event and the weekly show).
Title shape: `<VERB> <THE|FOR> <OWN NOUN>` in 2-4 words; the "<verb> for brainrots" group retains at D1 44, the
"<verb> for eggs" group at 10 - the difference is the base behind the verb, not the word.

---

## 11. Open points

- Fortnite-specific steal rules of the leaders (lock length, carry rules, rebirth thresholds) were not measured; the
  numbers above come from the Roblox originals and visible HUD values.
- Starting cash, first price and the distance spawn -> first stall of the Fortnite leaders: not stopwatched (PC task,
  storyboards with `yt_frames.py --sb 0`).
- The real-time source in Verse for offline earnings: take it from Epic's LEGO template code; not verified here.
- Animated-actor limit per player area (~30) is a guess from the owner's BSE problems; measure on Low settings.
