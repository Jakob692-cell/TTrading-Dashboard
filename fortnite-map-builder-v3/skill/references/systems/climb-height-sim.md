# System blueprint: the climb / height simulator in Fortnite ("go up for X")

> **Read when:** a sim is pitched where the fetch verb is *going up* - jump upgrades, stacked floors with rarer loot
> higher up, a fall or hit that costs what you carry ("GO UP / JUMP / CLIMB / ROCKET UP FOR <noun>"). Read after gates 1-3
> (`SKILL.md`) and gate 7 ([[roblox-method]]). This file only lists **what differs** from the collection sim: the base,
> economy, clocks, codes, live show, HUD rules and money rules are the same and are linked to
> [[systems/collection-sim]] by section number. The why per island is in [[formats/brainrot_sims]] (GO UP rows) and
> [[formats/parkour]] (the pure climb); native movement facts in [[fortnite-fit]] §1.1.
>
> Status: written 2026-12-03 from the Epic API snapshot (full days 23-29 Nov 2026), the references above, 7 gameplay
> frames and Roblox guide pages. Numbers tagged **(default)** are design starting values to tune on a private code, not
> measured facts. Verse here is structure, not compiled code; names marked (verify in digest) were not seen in the
> references - check them against the project's Verse digest ([[verse-gotchas]]) before writing them.

---

## 0. The one thing to understand first

**Yes, this sim type retains on Fortnite - but only one island proves it, and only with the whole collection-sim
skeleton behind the climb.** The climb verb alone does not retain: every copy that kept the verb and thinned the rest
sits at D1 7-27. Gate used: D1 >= 30 and >= 1.8 sessions per player per day [api].

| Island | Shape | Players/day | D1 / D7 | Sessions/day | Min/session | Verdict |
|---|---|---:|---|---:|---:|---|
| GO UP FOR BRAINROTS 7875-7934-3852 | jump floors + base that earns + 3-horizon clocks + live show | 215,121 | 59 / 54 | **6.15** | 19.3 | **retains** (highest repeat rate of the whole brainrot cluster) |
| Jump For Plants 4851-5203-0051 | jump-for + tycoon base | 302 | 40 / 15 | 1.99 | 62.8 | retains, but tiny; D7 weak |
| Infinity Tower Tycoon 6586-8735-3733 | tower as a tycoon build, not a climb | 7,901 | 32 / 16 | 1.59 | 34.1 | D1 passes, sessions fail |
| Only Up Fortnite! 4366-9611-6988 | pure climb, one height number, no economy | 78,813 | 28 / 13 | 1.42 | 16.2 | no - best parkour, still a run you finish |
| Jump For SCP Monsters / Jump For Eggs / DOUBLE JUMP FOR BRAINROTS | same verb, same noun shape | 929 / 2,187 / 938 | 27/10, 25/12, 25/5 | 1.49-1.52 | 23-26 | no |
| SKI JUMP FOR ANIMALS 2741-2095-6417 | distance jump, clicker_evo, trend x9.18 | 13,741 | 21 / 3 | 1.34 | 29.9 | no - traffic riser without a come-back |
| CLIMB AND JUMP TOWER / Climb Scary Worm Tower | tower climb | 2,440 / 7,353 | 20/7, 11/2 | 1.28 / 1.45 | 25.3 / 6.0 | no |
| Rocket Up / GLIDE / GO UP / CLIMB FOR EGGS; SUPER JUMP FOR BRAINROTS | "<up-verb> for <noun>" copies | 31-1,489 | 2-17 / 0-6 | 1.18-1.50 | - | no |

Source: `fn_platform.py find / island` on the snapshot [api]. Title words over the platform: "climb" 3 islands with
>= 1,000 players/day, median D1 **12**; "jump" 6, median 20; "tower" 9, median 16; "up" 68, median 24 [api].

**What differs between GO UP and the rest** (seen in frames, the losers' features not opened - treat as (guess) for
them): a base that earns per second while you climb ("Collect $129.3 Sx" pad, creatures with LVL 400 labels)
[yt:l7r4SFjhb1M f2]; rebirths 75-100 at the top [yt:KpRZZYzsZ2k f3]; a clock at every horizon at once ("LAVA EVENT
17:46", "GALAXY EVENT in 52m", "ASCENDED SPAWN FOR EVERYONE in 3h 41m") [yt:KpRZZYzsZ2k f3]; events that re-skin the
whole tower (lava, galaxy, summer, radioactive, fairy) [yt:KpRZZYzsZ2k f3], [yt:InmuJopeGV0 f3]; version 300 by
2026-11-21 and a numbered Shorts series ("Ascended Spawn ... Part 86") [ref:brainrot_sims.md §9, §10], [yt-search
eSkrfcM9eq0]; new floors as news ("There's a NEW Secret Floor", 70K views; a live stream titled "14th Floor")
[yt-search s-daqorHuzE, pHhWOikKaVg]. The pure climb (Only Up) keeps players longest per run but has nothing to come
back for; the "for eggs" copies have the verb and a prize but (guess) no earning base and no clock.

**The climb sim's own rhythm:** short sessions, many visits (19.3 min x 6.15 a day) - not the long sit of GROW (55.4 min
x 3.8) [ref:brainrot_sims.md §7]. Design every system for "come back in 20 minutes", not "stay for an hour".

**One-sentence shape** (gate 1): *"Jump-upgrade your way up <own place>; rarer <own creatures> wait higher; carry them
down to your base before something knocks you off - they earn while you climb again."*
Own place, own creatures, own hazards. Never GO UP's brainrots, its castle facade, its floor colours or its name.

**If the owner wants a pure climb without the skeleton** (Only Up style): ship it only as an **event mode** inside a
sim - a weekly "Tower Rush" where the top finishers get a guaranteed rare for their base - not as its own island
([[formats/parkour]] §11: lists and runs end at D1 5-28 with 1.1-1.4 sessions).

---

## 1. System map (only the changed part; the rest is [[systems/collection-sim]] §1)

```
 HUB + BASES (ground) ──climb──> FLOOR 1 ──> FLOOR 2 ──> ... FLOOR N (gate = jump tier; rarer table each floor)
      ^                              │ grab (first player wins the spawn)                 │
      │                              v                                                    v
      └──── carry down (drop shaft) <── CARRY (1 at start, upgrade 1->5) ── hazard hit / void ──> carry LOST,
                                                                                              respawn in hub
 JUMP UPGRADES (cash) ──> JUMP TIER ──> reach next floor     REBIRTH resets jump + cash, keeps base, x multiplier
 CLOCKS: floor events re-skin the tower · "guaranteed <top rarity> for everyone" · weekly show (collection-sim §5)
```

| # | System | Differs from collection-sim? | Must exist at launch? |
|---|---|---|---|
| 1-2, 6-7, 10, 12-19 | profile, currency, base, collect pad, rebirth, index, clocks, show, codes, daily, leaderboard, live ops, money | same - [[systems/collection-sim]] §1 | as there |
| 3 | Source = **stacked floors**, each with its own spawn table | new | yes (8-10 floors) |
| 4 | Catalogue + rarity, **banded by floor** | changed | yes (6+ tiers) |
| 5 | Carry **down** with a carry cap | changed | yes (cap 1, upgrade line in week 1) |
| 8 | Steal -> **the fall is the friction**; spawn race between players | changed | spawn race yes; base steal: see §11 |
| 9 | Upgrades: **jump** (hero stat), carry cap, then speed / luck | changed | jump + carry at launch |
| 20 | Jump tiers (movement) | new | yes - prototype it on day 1 (it decides the build) |
| 21 | Hazards + void (what a fall costs) | new | yes (2 hazard types) |
| 22 | Drop shaft (the safe way down) | new | yes |

---

## 2. Data model and save budget (additions only)

Same two-map split, rules and budget as [[systems/collection-sim]] §2. Add to `sim_profile`:

```verse
# Structure sketch - verify syntax against the project's Verse digest before use.
    JumpLevel<public>:int = 0         # upgrade level inside this rebirth cycle; display value comes from the table
    CarryCap<public>:int = 1          # creatures carried at once (default)
    BestFloor<public>:int = 1         # highest floor ever reached (index of the climb, kept through rebirth)
    FloorBits<public>:[]logic = array{}   # floors reached this cycle, for "first time on floor N" rewards
```

Rules that differ:
- **Carried creatures are not saved.** Leaving, a hazard or the void while carrying loses them; they were never yours
  until they touched the base. This keeps each trip a small run with a stake.
- **Height is not saved either** (no checkpoint): a rejoin starts in the hub. The jump tier makes the re-climb fast
  (target in §5); per-floor checkpoints are not added by default ([[formats/parkour]] §11 point 3: checkpoint copies
  of Only Up 13-18 / 1-4 vs the original 28 / 13).
- Write `BestFloor` and `FloorBits` on change, never per tick; the floor number comes from a trigger, not from polling
  the player's position.

---

## 3. Which device or module carries each system (only new or changed rows)

Everything not listed: [[systems/collection-sim]] §3. Island settings first: **fall damage off** (drops of 15-23 m
need it off [ref:fortnite-fit.md §1.1]); **mantle, wall scramble, wall kick, glider redeploy, building off** - each one
lets a player skip a floor gate (Epic itself advises mantling off for deathruns [ref:fortnite-fit.md §1.1]); sprint
on, and measure every gap **with** sprint-jump; gravity Normal (gravity is a global switch, not a per-player upgrade).

| System | Carried by | Verse needed for | Lesson / limit |
|---|---|---|---|
| Floors | static platforms (props / build pieces) stacked over the hub; one big sign per floor: "FLOOR 4 - JUMP 140" | - | the gate is **geometry**: the gap to floor N is too high for tier N-1; no barrier, no door |
| Floor detection | one Trigger volume on each floor's landing | set current floor, "first time" reward, HUD floor number | event-driven; never poll positions |
| Jump tiers | one **Player Movement Settings** device per tier with a raised jump value (field name: verify in digest); highest priority wins, one active per player [ref:fortnite-fit.md §3 #32] | map JumpLevel -> tier device, add / remove the player (calls: verify in digest) | it cannot change input or animation, and `SetLinearVelocity` on players was ignored [ref:fortnite-fit.md §4] - never fake the jump in Verse. **Fallback** if jump height is not exposed: per-floor Bouncer / Directional Launcher pads that a Verse check enables per tier |
| "Toggle jump" | a hotbar item or an Input Trigger device (verify in digest) that swaps to the base-jump tier | swap tier | GO UP shows a "TOGGLE JUMP" key hint; a big jump overshoots small platforms (guess why) [yt:pHhWOikKaVg f2] |
| Floor spawns | 4-6 spawn points per floor (default): parked creature props re-skinned per roll + Button / Skilled Interaction to grab | roll from the floor's table, spawn timer, first-grab-wins | GO UP labels a floor creature with a countdown ("20 s") [yt:TPsfRbw-_U0 f2]; park props, never spawn per tick |
| Carry | cap 1: **Capture Item Spawner** native carry ([[systems/collection-sim]] §3 "Carry"); cap 2-5: a Verse list + a "Carrying 2/3" counter | which ids are carried, drop all on elimination / void | no per-tick follower props on the player (BSE froze clients) |
| Hazards | Prop Mover / animated props (rolling logs, boulders, sweeping bars) + Damage Volumes on their lanes, cycled by a Timer device | - (schedule is device-side); Verse only listens to eliminations | Roblox model: logs, boulders, waves; a hit sends you back to the lobby; short-lived safe zones between sweeps [web:rosenberry-jfb] |
| Void | Damage Volume (kill floor) around and below the tower footprint, outside the drop shaft | on elimination while carrying: clear carry, toast "Lost: Epic <name>" | same device pair as stage parkour [ref:fortnite-fit.md §3 #16] |
| Drop shaft | an open centre shaft from every floor to the hub, no hazards in it; fall damage off | - | the safe way down is the reward for reaching the shaft; it is not a teleporter (a teleporter home removes the stake) |
| Respawn | Island Settings respawn 1 s, spawn pads in the hub at the foot of the tower | - | a human respawn still takes ~3.9 s [ref:fortnite-fit.md §1.1]; GO UP offers "Respawn" or "V 100" revive on death [yt:KpRZZYzsZ2k f3] - see §9 |
| Event re-skin | pre-placed variant props / material swaps per event, Day Sequence device for sky | swap set on event start | lava turns the tower red and adds lava hazards (seen) [yt:KpRZZYzsZ2k f3] |

---

## 4. Verse modules (new ones; reuse the rest)

Reuse unchanged: `sim_catalogue`, `sim_profile_store`, `sim_economy`, `sim_base`, `sim_rebirth`, `sim_clock`,
`sim_codes`, `sim_hud`, `sim_admin` ([[systems/collection-sim]] §4). `sim_steal` is replaced; `sim_source` becomes:

| Module | Owns | Listens to | Writes |
|---|---|---|---|
| `climb_floors` | floor table: id, height, jump tier needed, spawn table, spawn points, event skin | floor landing triggers | BestFloor, FloorBits, current floor per player (session only) |
| `climb_spawns` | per-floor roll, spawn timer, first-grab-wins, guaranteed-rare drop on the top floor | spawn timers, grab buttons | grants a carry |
| `climb_jump` | JumpLevel -> display value -> tier device; toggle state | upgrade purchase, toggle, rebirth, join | JumpLevel; tier device membership |
| `climb_carry` | carried ids (session), cap, deliver to base, loss on elimination | grab, base capture area, elimination event | CarryCap; hands creatures to `sim_base` |

One slow loop for earnings stays the only loop ([[systems/collection-sim]] §4). Hazards run on devices, not in Verse.

---

## 5. Numbers and curves (start values to tune)

All (default) unless tagged. Rarity tiers, income multiples, price = income/s x payback, rebirth cost x2.5 and clocks:
[[systems/collection-sim]] §5. What the climb adds:

**Jump stat (the hero number).** Display starts at **50** and the top of GO UP sits at ~970-1000 after 75-100
rebirths [yt:TPsfRbw-_U0 f2] (new player: jump 50, 0 rebirths), [yt:KpRZZYzsZ2k f3], [yt:l7r4SFjhb1M f2]. Display
value is a label; the real movement has 10-12 tier devices (guess: Fortnite jump height in cm is not documented
[ref:level-metrics-and-speed.md]).

| Floor | Jump needed (display) | Best tier on the table | Reach target for a free player |
|---|---:|---|---|
| 1 | 50 | Common / Uncommon | second 10 |
| 2 | 70 | Uncommon | minute 1-2 |
| 3 | 100 | Rare | minute 4-6 |
| 4 | 140 | Rare / Epic | minute 8-12 |
| 5 | 190 | Epic | minute 15-25 |
| 6 | 250 | Epic / Legendary | session 2 |
| 7 | 320 | Legendary | first rebirth cycle end |
| 8 | 400 | Legendary / Mythic | after rebirth 2-3 |
| 9-10 | 500-620 | Mythic | rebirth 5+ |
| event / secret floor | - | event tier | clock only |

Roblox reference shapes (both from guide sites that disagree with each other): zone gates x10 apart (1,000 / 10,000 /
100,000 jump power) [web:bgames-jfb]; rebirth resets jump power, keeps the creatures in the base, 9 rebirth levels at
+0.5x each up to 5x [web:rosenberry-jfb-rebirth]. Escape Tsunami For Brainrots uses the same shape horizontally with
speed instead of jump: 10 rarity bands from 0-10 speed (Common) to 180+ (Celestial) [web:techwiser-etfb].

**Jump upgrade:** +10 display per level (default; Roblox shop sells +2 and +10 steps [web:rosenberry-jfb]); cost x1.35
per level, first one affordable with the first delivered creature's earnings (inside 60 s). Keep the collection-sim
gap rule: no purchase gap > 60-90 s in the first 10 minutes.

**Time per floor:** 8-15 s of jumping at the needed tier (guess - "GO UP seconds per floor" is on the stopwatch list
[ref:brainrot_sims.md §7]). Re-climb from the hub to the best unlocked floor <= 60 s, to the top <= 90 s. A fall must
cost the carry and about one minute, never more.

**Carry cap:** 1 at start, +1 per upgrade up to 5 (default; Roblox's "Storage" upgrade line, kept about level with jump
[web:bgames-jfb]). Upgrade 2 costs about 3x the floor-3 creature.

**Hazards:** sweep cycle 6-10 s with a 2-3 s safe window, a telegraph 1 s before (VFX / sound); none on floors 1-2;
one more hazard type every 2-3 floors (default). Target: a careful player loses a carry on < 1 trip in 5 below floor
5; on the top floors about 1 in 3.

**Spawns:** 4-6 points per floor, respawn 20-30 s, despawn after 20 s unclaimed (default, from the "20 s" label
[yt:TPsfRbw-_U0 f2]). First grab wins; with 6 players on the server the race is the social friction.

**Guaranteed rare clock:** "<top tier> spawn for everyone" every 2-4 h into **everyone's base**, not on the top floor,
so a new player gets the moment too (GO UP: "ASCENDED SPAWN FOR EVERYONE in 1h 49m / 3h 41m / 3d 23h") [yt:InmuJopeGV0
f1], [yt:KpRZZYzsZ2k f3].

**Rebirth:** resets jump level and cash, keeps base and index, +50 % cash multiplier (collection-sim default), first
one at the floor-7 stage (~35-50 min); GO UP top players show 40-59x cash multipliers [yt:KpRZZYzsZ2k f3],
[yt:l7r4SFjhb1M f2]. **Server:** 6 players (default).

---

## 6. First 60 seconds / first 10 minutes (target)

| Time | Beat | System |
|---|---|---|
| 0-5 s | loading card: logo + one clock tip ("Rare spawn for everyone every 2 hours!") | clock |
| 5-10 s | spawn in the hub facing the tower: floor 1 one jump away with a glowing creature on it, your empty base behind you, a board with the next event, other players high up on floor 6 | world, floors |
| 10-25 s | jump to floor 1, grab a Common, drop down the shaft, walk it into your base; "+$" starts | spawns, carry |
| 25-60 s | collect pad, first jump upgrade (50 -> 60); the floor-2 sign now reads "JUMP 70 - 1 more" | economy, jump |
| 1-3 min | floor 2; first Uncommon; another player grabs the spawn you wanted (the race, seen before it costs you) | spawns |
| 3-5 min | first carry lost to a sweeping log on floor 3 - a toast, respawn in the hub, re-climb in < 30 s | hazards, void |
| 5-8 min | carry cap 2; first code at the keypad on the hub-to-tower path (GO UP puts it by the Upgrade Shop [web:dest-goup]) | carry, codes |
| 8-10 min | first event re-skins the tower for 5 min with a rare on floor 4 | clock |
| leaving at ~15-20 min | visible: next event mm:ss, guaranteed rare for everyone in 1 h 40 m, next floor "JUMP 190", "your base earns while you're away (8 h cap)" | come-back |

No tutorial. The floor signs teach the gate; the toast teaches the fall cost.

---

## 7. Screen and world

Budget and slots as [[systems/collection-sim]] §7, with three changes:
- **Hero number = jump** (the verb's stat), bottom-left in the stats block with rebirths and cash; money stays small
  (GO UP: cash 2.5 % H inside the panel, jump the primary number) [ref:brainrot_sims.md §6].
- **Current floor** as one small item next to jump ("FLOOR 4"); no height in metres, no % bar, no second copy of the
  same value (Cars Only Up shows progress three ways and sits at 22 / 4 [ref:hud-budget.md]).
- **Climbing state <= 4 groups:** event timer, jump + floor, "Carrying 2/3", key hints. Leaderboard, boosts and
  schedule fade while carrying; they come back in the hub.
World first: each floor sign carries the jump needed and the best rarity on it; each creature carries name, rarity,
$/s and its countdown [yt:l7r4SFjhb1M f2], [yt:TPsfRbw-_U0 f2]. Leaderboard columns: Rebirths / Jump / Cash/s, like
GO UP's [yt:KpRZZYzsZ2k f3] - showing jump makes the climb itself the status. No paid-revive modal (§9).

---

## 8. Build order and tests

1. **Jump tier proof (day 1, before anything else):** 3 tier devices, 3 platforms, mantle / scramble / wall kick off.
   Test: tier 1 cannot reach platform 2 even with sprint-jump; tier 2 can in <= 3 tries; switching tier takes effect in
   < 0.5 s. If jump height is not exposed per player, switch to the launcher fallback (§3) now, not after art.
2. **Floors 1-5 + spawns + carry 1 + base + collect + save** (no art). Test: grab within 25 s, first delivery and
   collect within 60 s; rejoin keeps base, jump level and BestFloor; a carried creature is gone after a rejoin.
3. **Hazards + void + drop shaft.** Test with 3-6 players: hub -> best floor <= 60 s; a careful player loses < 1 carry
   in 5 below floor 5; nobody loses more than ~1 minute of value to one fall.
4. **Clocks, codes, upgrades (jump, carry), rebirth, index** as [[systems/collection-sim]] §8 steps 3-4. Test: no
   purchase gap > 90 s in the first 10 minutes; at minute 20 two clocks visible, one under 15 minutes.
5. **Look slice** (gate 8): the hub corner plus floors 1-3 in the final look next to a leader frame; then roll out.
6. **HUD pass** (gate 4) per state (hub / climbing), screenshot review (gate 9).
7. **Launch** with 8-10 floors, 30+ catalogue rows, one event skin and the first weekly show scheduled.
   **Gate after launch (days 1-3):** D1 >= 40 % and >= 2.0 sessions per player per day (GO UP's own bar is 6.15; the
   climb copies sit at 1.2-1.5). If sessions fail but D1 passes, the clocks are too slow for a 20-minute rhythm - fix
   them before adding floors. If D1 fails, test the first 3 floors and the fall cost first. Then 5+ versions a week:
   a new floor, a new hazard, a new event skin, new creature rows.

---

## 9. Money within Epic's rules

As [[systems/collection-sim]] §9 (time, looks, access; disclosure for paid random items; nothing near a luck spin).
Climb-specific:
- fine: a cosmetic trail while jumping, a jump-landing effect, x2 cash for 30 min, a permanent extra carry slot
  (access, stated), a VIP room with its own spawn points (GO UP has a gated VIP room [yt:TPsfRbw-_U0 f2]) - test that
  the VIP room does not hold a rarer table than free players can reach, or it sells the win;
- **never a paid revive that keeps the carry.** GO UP shows "Respawn | V 100" on death [yt:KpRZZYzsZ2k f3]: that is a
  purchase prompt at a failure and paid recovery, both on the do-not list ([[simulator-design]] §5 dark-pattern
  check; [[systems/collection-sim]] §9). Respawn is free and instant;
- never sell jump levels or floors directly (that is the win in this format); sell time (x2 cash) instead.

---

## 10. Where the one new word goes

Keep: base that earns, floors banded by rarity, jump as the stat, the fall cost, 3-horizon clocks, weekly show,
codes, content rows. Own one word at a time ([[formats/brainrot_sims]] §12 c):
- **the place** you go up: a volcano, a beanstalk, a skyscraper site, a cloud reef - floors as its layers;
- **the noun** that waits higher (own creatures, never brainrots or a Roblox game's characters);
- **the hazard family** (lava bursts, wind gusts, falling crates) - it is the identity of every event skin;
- the up-verb itself may change (rocket, glide, bounce) only if it stays native movement - the data say the verb is
  not what retains ("for eggs" copies with rocket / glide / climb sit at D1 9-17 [api]).
Title shape: `<UP-VERB> FOR <OWN NOUN>` or `<UP-VERB> THE <PLACE>` in 2-4 words. Pass example: "CLIMB FOR DINOS"
([[formats/brainrot_sims]] §12 d).

---

## 11. Open points

- **Does GO UP have base steal?** Its leaderboard has no Steals column (Rebirths / Jump / Cash/s)
  [yt:KpRZZYzsZ2k f3], so this file assumes the fall + spawn race replace stealing (guess). Check one full video; if
  steal exists, add [[systems/collection-sim]] §3 "Steal / defend" unchanged.
- **Jump height per player:** the exact Player Movement Settings field and the add / remove calls are not in the
  references (verify in digest); Fortnite's jump height in cm is not documented. Build step 1 answers both.
- **What "980 / 50" on GO UP's stats panel means** (owned jump vs active jump after "TOGGLE JUMP"?) [yt:InmuJopeGV0
  f3], [yt:pHhWOikKaVg f2]: not established.
- Not stopwatched: seconds per floor, hub -> top time, hazard cycle and revive / respawn time on GO UP (PC task,
  storyboards with `yt_frames.py --sb 0`).
- Roblox numbers come from guide sites that contradict each other (rebirth 30 vs 30-45 min, zone thresholds); none is
  an official wiki. Use them as shapes, not values.

Sources (web): [web:rosenberry-jfb] rosenberryrooms.com/jump-for-brainrots-ultimate-beginner-guide/;
[web:rosenberry-jfb-rebirth] rosenberryrooms.com/jump-for-brainrots-rebirth-guide/; [web:bgames-jfb]
brainrotgames-dy7.pages.dev/guides/jump-for-brainrots-guide/; [web:techwiser-etfb]
techwiser.com/escape-tsunami-for-brainrots-all-zones/; [web:dest-goup] destructoid.com/go-up-for-brainrots-fortnite-codes/
(via [[formats/brainrot_sims]]). Frames: `v3/frames/sys_climb-height-sim/` (TPsfRbw-_U0, pHhWOikKaVg),
`v3/frames/brainrot_sims/` (InmuJopeGV0, l7r4SFjhb1M), `v3/frames/hud_top/` (KpRZZYzsZ2k).
