# System blueprint: the slap / push / knockback battle sim in Fortnite (gloves, knock-offs, glove collection)

> **Read when:** a pitch says "slap / push / knock off / bonk / bat / glove / punch / sumo / ragdoll" as the main verb,
> or "Slap Battles in Fortnite" - after gates 1-3 (`SKILL.md`), together with gate 7 ([[roblox-method]]). This file only
> adds what differs from [[systems/collection-sim]]; every system that is the same there is linked by section (§n) and
> not repeated. Slap as the *claim verb at a creature lane* is [[systems/battle-collect]] form A, not this file.
>
> Status: written 2026-12-03 from the platform snapshot of 23-29 Nov 2026 [api], 6 gameplay frames
> (`v3/frames/sys_slap-push-sim/`) and Roblox guides (section 11). Numbers tagged **(default)** are design starting
> values to tune on a private code, not measured facts. Verse and device API names not seen in the references carry
> **(verify in digest)**. Structure, not compiled code.

---

## 0. The one thing to understand first

The knockback verb is fun everywhere and retains almost nowhere. On Fortnite it retains in exactly two shapes, and the
big one is not a slap game at all:

| | Persistent glove arena (build this, niche) | Slap as the verb inside a collection base (build this, scale) | Round-based knockback minigame (do not, or only as an event mode) |
|---|---|---|---|
| Islands [api] | SLAP FIGHTS (8851-5480-5161): **D1 39 / D7 29, 2.53 sessions/day**, 62.9 min/player/day, 24.8 min/session, 1,247 players/day, trend 1.31 | Fight The Brainrot (6980-2761-9936): **61 / 47, 3.64**, 72.9 min, 46,240 players/day; hotbar "Slap / Slot Changer / Speed / Jump / Respawn" [ref:formats/brainrot_sims.md §4] | SLAP GUYS THE PIT 15 / 5, 1.31 (4,740/day; the "Fall Guys category" label is not in the data, (verify)); PENGUIN KNOCKOUT 22 / 5, 1.30 (1,837); MEGA KNOCKBACK FFA 13 / 2, 1.16; MEGA KNOCKBACK 16 / 5, 1.25; SUPER KNOCKBACK MINIGAMES 12 / 3, 1.23; BAT SUMO PILLARS 15 / 7, 1.18; PUSH TO SURVIVE 5 / 1, 1.14; "Slap Battles" (9299-8037-9925) 9 / 0, 11/day; +1 MUSCLE TO SLAP 9 / 1; Hyper Realistic Ragdoll 24 / 2, 1.61 (2,925); +1 RAGDOLL EVOLUTION 10 / 1 (20,329/day) |
| Session length [api] | 24.8 min | 21.1 min | 14.2-26.2 min - **similar**: people like knocking each other off; they do not come back |
| What exists | a slap count that never resets, a glove wall to unlock, a rank bar ("Rating 885 / 1,400" with a rank badge), secret gloves hidden in the lobby and behind codes, a glove-restricted arena portal, an event banner on the loading screen, version 102 [yt:skjiwRPpquw f1-f3] | the whole [[systems/collection-sim]] skeleton (base earns per second, steal, clocks, weekly show); the slap only claims | a round, a platform, a winner; nothing saved, no clock |

Edge cases: PUNCHY 33 / 7, 1.61 (40/day) and Sumo Knockout 34 / 4, 1.17 (16/day) reach D1 30 but not the sessions -
fun for one evening. "Bonk" and "glove" titles: nothing above 35 players/day [api].

What separates SLAP FIGHTS from the knockback party maps is **persistence plus things to find**, not the arena:
the same HUD without them fails (the "Slap Battles FN" frame shows a slap counter, a knock-off counter, a "White
Glove!" pill and a 30-min playtime reward [yt:ZUtZHiEv_T0 f2]; that island sits at D1 9 today [api], frame 2 years old).
The ceiling is honest too: the best persistent glove arena has 1,247 players a day; the slap verb reaches tens of
thousands only inside the collection base. **Default recommendation: form A below with the come-back layer of
[[systems/collection-sim]]; if the owner wants a mass-scale sim, use form B = [[systems/battle-collect]] form A with a
glove as the hand.** Form C (a knock-off weekend arena inside another sim) is an event mode, never a launch.

**One-sentence shape** (gate 1): *"Slap players off the arena, earn slaps, unlock and find <own> gloves."*
Own glove cast and own arena theme; never Slap Battles' name, glove names (Default, Diamond, ZZZZZZZ ...), lobby or
art, never another island's layout.

**Roblox original, for scale** (not to copy): Slap Battles - "a game about slapping people into oblivion using
different gloves with unique abilities"; you earn slaps by slapping, spend them on gloves; abilities on E
[web:roblox-sb]. 379 gloves: 155 bought with slaps, 152 unlocked by badges, 8 for Robux [web:robloxden-gloves] (re-opened: these three add to 315; the other ~64 sit in tables not counted here).
Second currency (Null Shards) for slap-effect crates, codes pay slaps [web:sb-search].

---

## 1. System map (form A, only the additions to [[systems/collection-sim]] §1)

```
         ┌── CLOCKS: arena event 10-15 min · secret glove spawn 1-2 h · daily glove quest · weekly show ──┐
         v                                                                                                 v
 LOBBY (safe) ──portal──> ARENA (platform over the void) ──hit──> SLAP (+1) ──knock-off credit──> SLAPS (+3)
   │  glove wall (prices)          │  ^  newcomer arena (Default glove only)          │
   │  secret gloves (hidden)       │  └── DUEL portal (1v1, trophies)                 v
   │  code machine (keypad)        └── fall = elimination ──> respawn in lobby   GLOVE WALL: unlock -> equip
   v                                                                               │
 BADGE GLOVES <── quests (Progression API): "knock off 50", "win 10 duels", "find 3 secrets"
 RANK BAR (rating from knock-offs, never lost in the first tiers) · LEADERBOARD (slaps · knock-offs · rank)
```

| # | System | Player-facing job | Must exist at launch? |
|---|---|---|---|
| 1, 13-17, 19 | profile, clocks, weekly show, codes, daily, leaderboard, money | as [[systems/collection-sim]] §1 | as there |
| 2' | Currency = slaps | +1 per hit, more per knock-off; one number that only goes up | yes |
| 3' | Arena + void | the toy: platform, edges, fall = out | yes (this is the verb) |
| 4' | Glove catalogue | 15+ gloves at launch, each one ability or one twist, priced in slaps | yes (15+, then 2-3 per update) |
| 5' | Knock-off credit | the last slapper within a few seconds gets the elimination | yes |
| 6' | Lobby (safe hub) | spawn, glove wall, portals, secrets; no slapping | yes |
| 7' | Newcomer arena | Default-glove-only arena (SLAP FIGHTS "WHITE GLOVE ONLY" portal [yt:skjiwRPpquw f2]) | yes (this is the shield) |
| 8' | Social friction | the knock-off itself; loss = only a respawn, never slaps | yes |
| 20 | Badge gloves | gloves unlocked by deeds, not slaps (Roblox: ~40 % of all gloves) | 5 at launch |
| 21 | Secret gloves | hidden in the lobby / map, found by hitting or touching a prop; code-machine gloves | 3 at launch (content for videos) |
| 22 | Rank / rating | a bar to the next rank badge; arena status | yes |
| 23 | Duel | 1v1 portal, trophy count (SLAP FIGHTS "Swap Quickbar Duel" trophy [yt:skjiwRPpquw f2]) | week 1-2 |
| 9, 10, 11, 12 | upgrades, rebirth, luck, index | the glove wall **is** the index; no rebirth, no luck (nothing is rolled) | no |
| - | base, steal, collect pad, offline earnings | not in form A (form B keeps them: [[systems/battle-collect]]) | no |

---

## 2. Data model and save budget

Same 4-map / 256 KB budget and rules as [[systems/collection-sim]] §2 (ids not strings, write on change, version +
migration). Form A needs one progress map plus the social map of collection-sim; far below 1 KB per player:

```verse
# Structure sketch - verify syntax against the project's Verse digest before use.
slap_profile<public> := class<final><persistable>:      # map 1: progress
    Version<public>:int = 1
    Slaps<public>:int = 0              # spendable
    TotalSlaps<public>:int = 0         # lifetime, leaderboard, never spent
    KnockOffs<public>:int = 0
    Rating<public>:int = 0             # rank bar
    DuelWins<public>:int = 0
    EquippedGlove<public>:int = 0      # 0 = Default
    OwnedGloves<public>:[]logic = array{}   # one bit per glove id (slap, badge, secret, code alike)
    SecretsFound<public>:[]logic = array{}
    QuestProgress<public>:[]int = array{}   # badge counters, if the Progression API does not hold them
SlapMap<public>:weak_map(player, slap_profile) = map{}
# SocialMap (login day, streak, redeemed code ids) as in collection-sim §2.
```

- `int` is enough: Roblox's dearest slap gloves sit at 50,000-62,000 slaps [web:sb-search]; no 10^30 numbers here.
- "Last slapped by" is **session state only** (player -> attacker, time), never saved.
- Write on spend, unlock, knock-off batches (every 10 s of play) and on leave; never per hit.

---

## 3. Which device or module carries each system

Everything in [[systems/collection-sim]] §3 for session, codes, daily, leaderboard, feedback and purchases stays.
Changes and additions:

| System | Carried by | Verse needed for | Lesson / limit |
|---|---|---|---|
| Session | Island Settings: max players 8 (default), one endless round, respawn time 1 s, spawn in the lobby, join in progress = spawn immediately; player damage off or health irrelevant | - | a human respawn still takes ~3.9 s (elimination camera) [ref:fortnite-fit.md §1.1]; never call EndRound |
| The glove (the hand) | **Signal Remote** item with a glove icon in slot 1 + Signal Remote Manager (SLAP FIGHTS and the old Slap Battles FN both show "SIGNAL REMOTE" under a glove icon [yt:skjiwRPpquw f2], [yt:ZUtZHiEv_T0 f2]); primary fire = slap, secondary = glove ability [ref:boxfight-abilities-performance.md §3] | target pick: nearest player in a cone in front (range 3.5 m, 70° (default)); cooldown; impulse | one remote for all gloves: the equipped glove id decides the effect, not the item |
| Knockback | Verse velocity / impulse call on `fort_character` (added 39.00, tied to the **physics character (Beta)**) (verify in digest) [ref:fortnite-fit.md §4] | direction = attacker -> victim + upward share; strength = glove x combo | `SetLinearVelocity` was ignored on players [ref:fortnite-fit.md §4]. **Fallback if impulse fails the latency test:** a native knockback item as the glove (Kinetic Blade "Knockback Slash" seen in a party map [ref:formats/party_arcade.md]; shockwave / impulse items players know [ref:fortnite-fit.md §1.6]) - then gloves differ by look and ability, not by code-driven push |
| Physics character side effects | Island Settings "Enable Physics (Beta)" if the impulse needs it | - | loses mantle, slide, zipline, grind rail, DBNO; <= 50 simulated simple shapes; air vent kills momentum [ref:fortnite-fit.md §3 row 38, §4]. **No mantle is a feature here** (nobody climbs back onto the platform) |
| Arena + void | static platform over a void; **Damage Volume** under it as the kill floor (instant elimination) [ref:fortnite-fit.md §3 row 16]; edges low and readable | knock-off credit | no barrier at the edge; a lip of 0.5 m max (guess) |
| Knock-off credit | Damage Volume agent-entered event (verify in digest) + Elimination Manager (it passes eliminator / victim [ref:fortnite-fit.md §3 row 46]; that a fall has no eliminator is an assumption, (verify)) | last slapper within 4 s (default) gets +3 slaps, KnockOffs +1, rating | without this, falls credit nobody and the rank means nothing |
| Lobby | Mutator Zone (no damage) + the Signal Remote disabled inside (Conditional Button / class filter (verify)); spawn pads inside it | slap off in the lobby | the lobby is where gloves, secrets and boards live; nothing pushes there |
| Portals | Teleporter per arena: ARENA (all gloves), NEWCOMER (Default glove only, first 10 min or rating < rank 2 (default)), DUEL (1v1, two pads), EVENT (opens with the clock) | portal gate checks | one arena per portal on the same island; no own matchmaking [ref:fortnite-fit.md §4 "own session flow"] |
| Glove wall | glove props on pedestals in the lobby with world labels (name, ability in 3 words, price); step-on Button / Conditional Button to buy; equip on step | price check, unlock bit, equip | prices in Verse, Vending Machine stops at 999 [ref:systems/collection-sim §3] |
| Glove abilities | park the effect devices (VFX Spawner, Audio Player, Explosive with player damage 0, Barrier, Teleporter, Prop) and bring them in on use [ref:boxfight-abilities-performance.md §3] | per-glove ability method, cooldown timer | never spawn effect devices at runtime (0.3 s hitch) [ref:systems/collection-sim §3] |
| Badge gloves | **Progression API** quests (out of Experimental in 43.00, native quest UI) [ref:fortnite-fit.md §2]; Tracker device as fallback | quest -> unlock bit | names of the Verse calls: (verify in digest) |
| Secret gloves | hidden props with a Button or Trigger; a code machine (keypad of Buttons + Lock / Conditional Button) that grants a glove (SLAP FIGHTS "CODE MACHINE IV GLOVE" video [yt:4FOPqqL5axw title]) | secret bits, code ids | each update adds one secret: that is the video content |
| Rank | Stat Creator bar or scoreboard column + rank badge; Accolades on knock-offs and duel wins (actions only) | rating curve | no XP for time [ref:fortnite-fit.md §2] |
| Duel (an extra the owner has not asked for: confirm before building; same for rank bar and code machine, gate 'no unasked extras') | two pads -> Teleporter into a small 1v1 platform; Timer 90 s (default) | pairing, trophies | optional at launch |
| Event arena | Real Time Clock + Timer; arena variants as pre-built platforms switched by Teleporter destination | event table | floor variants cost props, not Verse |

---

## 4. Verse modules (additions)

Keep `sim_profile_store`, `sim_clock`, `sim_codes`, `sim_hud`, `sim_admin` from [[systems/collection-sim]] §4. Drop
`sim_economy`, `sim_base`, `sim_steal`, `sim_rebirth`, `sim_source` in form A.

| Module | Owns | Listens to | Writes |
|---|---|---|---|
| `slap_glove_catalogue` | glove rows: id, name, unlock type (slaps / badge / secret / code / event), price, knockback x, cooldown, ability id, look | - | - (content of each update) |
| `slap_hit` | target pick in the cone, knockback impulse, combo, cooldown, +1 slap | Signal Remote primary fire (manager event) | Slaps, last-hitter table |
| `slap_ability` | per-glove secondary effect, parked devices, cooldown | Signal Remote secondary fire | - |
| `slap_credit` | last hitter within 4 s, knock-off rewards, rating | Damage Volume entered, Elimination Manager | KnockOffs, Rating, Slaps |
| `slap_arena` | portal gates (newcomer rule, glove-only events), duel pairing | teleporter pads, `sim_clock` | - |
| `slap_wall` | buy / equip, unlock bits, badge and secret unlocks | wall buttons, quest events, secret props, code machine | OwnedGloves, EquippedGlove |

Performance: no loop at all in the hit path (event-driven); one 1 s loop for clocks; at most 8 players with the
physics character; glove effects pre-placed. The one risk is **latency**: Verse runs on the server, so the push lands
after a round trip - measure it in step 1 before anything else ([ref:fortnite-fit.md §4]: OG-movement maps run 5-6
players because delay grows with players nearby).

---

## 5. Numbers and curves (start values to tune)

Clocks, codes, daily and server size defaults: [[systems/collection-sim]] §5 unless overridden here. All **(default)**
unless tagged.

**The feel of the verb:**

| Value | Start | Why |
|---|---|---|
| slap range / cone | 3.5 m / 70° | forgiving on a controller; a miss must still feel like a swing |
| cooldown | 0.7 s (guess, Roblox gloves differ per glove [web:sb-search]) | spam-proof, still rhythmic |
| knockback, Default glove | ~8 m horizontal on flat ground | 3-4 hits push a player from the middle of a 40 m platform; 1 hit at the edge |
| combo | +15 % per hit on the same target within 2 s, cap +60 % | rewards chasing, not camping the edge |
| arena | round platform, 40 m across for 8 players; void 30 m below; respawn into the lobby | measure walking time edge to edge ([ref:level-metrics-and-speed.md]) |
| credit window | 4 s from the last slap to the fall | short enough to be fair |

**Slaps and the glove wall** (the purchase gap rule of [[systems/collection-sim]] §5 applies: no gap > 60-90 s in
minute 1-10):

| Source / price | Value |
|---|---|
| per hit | +1 slap (Roblox: slaps come from slapping [web:roblox-sb]) |
| per knock-off credited | +3 slaps, +rating |
| duel win | +10 slaps, +1 trophy |
| expected rate | 10-20 slaps a minute for an active player (guess - stopwatch on the private code) |
| glove prices, first ten | 15, 25, 25, 40, 65, 85 are the Roblox original's opening ladder [web:robloxden-gloves, re-opened: Diamond 15, ZZZZZZZ 25, Extended 25, Dual 40, Brick 65, Snow 85]; 125, 175, 350, 475, 795 continue the shape and are own start values, not checked against the page; use the *shape*, not the gloves |
| mid / top gloves | 1.5K, 3K, 6K, 12K, 25K, 50K (Roblox tops out at 15K-62K slaps [web:sb-search]) |
| badge gloves | deeds, not time: "knock off 50", "win 10 duels", "find 3 secrets", "survive an event to the end" |
| secret gloves | one per update, found in the world or from the code machine |

Gloves are **sidegrades**: each adds one ability (pull, dash, spin, wall, swap places) or one twist; raw knockback stays
inside +-25 % of Default. Upgrades to "become more powerful" (SLAP FIGHTS' loading line [yt:skjiwRPpquw f1]) cap at
+30 % knockback in total. In a PvP verb, power creep is the newcomer killer; collection depth comes from the number of
gloves and secrets, not from stats.

**Rank:** rating +10 per knock-off, +25 per duel win, -5 per own fall from rank 3 on (never below the rank floor);
ranks every 200-600 points (SLAP FIGHTS shows "885 / 1,400" [yt:skjiwRPpquw f2]).

**Clocks specific to slapping:**

| Horizon | Default | Shown where |
|---|---|---|
| short | arena event every 12 min, 3 min long: shrinking floor, ice floor, x2 slaps, "one glove for all", boss slap (one huge glove pushes everyone) | HUD timer top-left + lobby board |
| mid | secret glove spawn every 1-2 h somewhere in the lobby / map, 5 min to find | lobby board |
| day | daily glove quest (badge progress x2), login stamp | lobby board |
| week | weekly show: new glove reveal, creator in the arena, boss-slap event | board with countdown from Monday; loading screen "UPDATE! EVENT!" banner as SLAP FIGHTS [yt:skjiwRPpquw f1] |

**Server:** 8 (default; seen 4 and 8 in frames [yt:skjiwRPpquw f2], [yt:ZUtZHiEv_T0 f2]); fewer reads as empty, more
makes the platform a pinball table and adds latency.

---

## 6. The first 10 minutes, beat by beat (target)

Same frame as [[systems/collection-sim]] §6; the differences:

| Time | Beat | System |
|---|---|---|
| 0-5 s | loading card: 3 lines, one names a clock ("Slap them off! New glove event every 12 min") | clock |
| 5-10 s | spawn in the lobby facing the NEWCOMER portal 10 m away; in view: the glove wall with prices 15 / 25 / 25, the board "EVENT IN 9:41", players flying off the arena in the background | world |
| 10-25 s | through the portal; first slap lands, +1 pops, the target slides 8 m | hit |
| 25-90 s | first knock-off credit ("+3") ; 15 slaps -> back to the wall, first glove bought and equipped by stepping on it | credit, wall |
| 1.5-5 min | second and third gloves (25, 25); first ability use; first time knocked off (respawn in the lobby, slaps kept) | ability |
| 5-8 min | a badge quest pops in the native quest UI ("knock off 10: 6/10"); someone finds a secret glove in view | badge, secret |
| 8-10 min | the newcomer timer ends -> main ARENA; first arena event starts (shrinking floor) | arena, clock |
| leaving at ~20 min | visible: next event 7:30, secret glove spawn 0H 48M, rank bar 60 %, next glove 340 / 475, a quest at 8/10 | come-back |

No tutorial panel; the portal, the wall labels and one 5-word line ("Hit = E" style key hint) teach it.

---

## 7. Screen and world

HUD budget as [[systems/collection-sim]] §7 (<= 8 groups, centre free, action states <= 4). This is a fight on a
small platform, so aim lower: **<= 5 custom groups**.

| Slot | Element |
|---|---|
| top-left | event + mm:ss |
| top-right | leaderboard (slaps, knock-offs, rank) - native scoreboard columns via Stat Creator first |
| bottom-left | slaps (the hero number) + "next glove 340 / 475" + rank bar with badge |
| bottom-centre | hotbar: glove (Signal Remote), 1 ability item if the glove needs one, glove book |
| middle-left | key hints (slap, ability) and the "X fell!" lines of the elimination feed (native feed first) |
| hidden | health, shield, minimap, build bar, resources (no damage in this mode) |

SLAP FIGHTS also shows a player list with health bars top-left and the slap count top-centre [yt:skjiwRPpquw f2]; take
the count, drop the list. World first: glove labels (name, 3-word ability, price, OWNED tick), portal signs, event
board, rank badge over each player's head only if the owner asks (Player Marker [ref:roblox-method.md P8]).

---

## 8. Build order and tests

1. **The verb on a private code (no art), 2 then 6 players:** Signal Remote slap, impulse, void, credit. Test: the
   push starts within ~0.2 s of the click for a remote tester (guess threshold - film it); 3 of 5 testers keep slapping
   unprompted for 60 s; a knock-off credits the right player. If the impulse is late or ignored, switch to the native
   knockback item (section 3 fallback) before building anything else.
2. **Slaps + glove wall (10 gloves) + save.** Test: first glove bought inside 2 min; rejoin keeps slaps, gloves, rank.
3. **Newcomer arena + lobby safety.** Test: a 3-minute player is never in the same arena as a rank-5 player; nobody can
   be pushed in the lobby.
4. **Clocks, badge quests, secrets, codes.** Test: at minute 20 two clocks are visible and one is under 15 min; every
   quest names its deed, none counts time.
5. **Abilities on 5 gloves, duel portal.** Test: no glove wins more than 60 % of duels in a 50-duel sample.
6. **Look slice, HUD pass, screenshot review** (gates 8, 4, 9).
7. **Launch** with 20+ gloves (5 badge, 3 secret) and the first weekly show scheduled. **Gate after launch (days 1-3):**
   D1 >= 35 % and >= 2.0 sessions per player per day (SLAP FIGHTS 39 / 2.53). At D1 ~15-25 and 1.2-1.3 sessions the
   map has fallen into the party-minigame group: add persistence and clocks (secrets, quests, events), not arenas.
   If D1 holds but players per day stay in the hundreds, the ceiling is the format: move to form B.

---

## 9. Money within Epic's rules

All of [[systems/collection-sim]] §9 applies. Slap-specific:
- fine: cosmetic glove skins and slap effects (trail, sound, hit spark) sold directly with the item shown; x2 slaps for
  30 min with the duration stated and flagged "Consequential to Gameplay"; a VIP lobby tag;
- with disclosure only: a paid random effect box (odds per item, `PaidRandomItem`, blocked for restricted players) - the
  Roblox original sells crates of slap effects for its second currency [web:sb-search]; prefer direct sales;
- never: a paid glove with more knockback or an instant-kill glove (Roblox's "OVERKILL" gamepass kills on touch
  [web:sb-search]), paid knockback immunity, paid revenge, paid entry to the newcomer arena for veterans, slaps-for-
  V-Bucks stacks that skip the wall (Roblox stacks 2x + 5x = 7x slaps [web:sb-search] - one x2 time boost at most),
  emotes, "XP" wording, a prize wheel.

---

## 10. Where the one new word goes

Keep the skeleton (arena over a void, slap count, glove wall, secrets, quests, clocks, show). Own the rest:
- **the glove cast**: own objects in the hand (a fish, a frying pan, a pillow, a cactus mitt) with own names and one
  ability each - the "new glove" clip is the marketing,
- **where they fall**: the void as a theme (lava, space, a toilet bowl, the sea with a shark),
- **the event identity**: what the 3-minute event does to the platform.
Title shape: `SLAP <THE|FOR> <OWN NOUN>` or `<OWN NOUN> SLAP`, 2-3 words; "SLAP FIGHTS" and "SLAP GUYS" are taken, and
the word alone brings nothing (the "Slap Battles" island with 11 players a day and SLAP GUYS at D1 15 prove it [api]).

---

## 11. Open points

- **Knockback in Verse:** the exact impulse / velocity call on `fort_character`, whether it needs the physics character
  (Beta) and whether a Beta island setting publishes; the push latency for a remote player. Measure in step 1.
- How SLAP FIGHTS pushes (Signal Remote + Verse, or a native item) and its prices, glove count ("65 Gloves" is a
  copy's title, 9234-3818-3875, 0 players [api]) and rank rules: not seen beyond 3 frames of one creator video.
- Whether a Mutator Zone or class filter can switch the Signal Remote off in the lobby: (verify in digest).
- Whether the Damage Volume entered event fires before the elimination (credit order): test.
- Roblox numbers: glove prices 15-85 re-checked on robloxden, 125-795 not (opened); 15K-62K top prices, gamepasses, Null Shards from search
  summaries only (fandom wiki 402, sportskeeda 403). Sources: [web:roblox-sb] roblox.com/games/6403373529 (opened);
  [web:robloxden-gloves] robloxden.com/game-codes/slap-battles/guides/slap-battles-all-gloves (opened); [web:sb-search]
  search summaries of thenerdstash.com (gravity glove), gameranx.com (R/C glove guide), allthings.how,
  sportskeeda.com (7 best gamepasses), ginx.tv (null shards), dotesports.com (tier list).
- Frames: [yt:skjiwRPpquw f1-f3] SLAP FIGHTS loading card, lobby portals "WHITE GLOVE ONLY" / ARENA, HUD;
  [yt:ZUtZHiEv_T0 f2] an older "Slap Battles FN" island (2 years old). No frame shows a knock-off in flight.

---

## Verification (skeptic, 2026-12-03)

- **checked:** 34 (all 20 island rows re-run through `fn_platform.py island` / `find` against the snapshot; persistence 4 x 256 KB, Signal Remote, physics-character limits, 3.9 s respawn, Progression API 43.00, Vending 999, 0.3 s hitch, Mutator Zone, `PaidRandomItem` / Consequential to Gameplay against `fortnite-fit.md` and `collection-sim.md`; Roblox 379 / 155 / 152 / 8 and the opening glove prices against robloxden, re-opened).
- **corrected:** session range 14.5 -> 14.2 min (+1 MUSCLE TO SLAP); glove ladder had skipped Dual 40 (now 15, 25, 25, 40, 65, 85); "11-player" Slap Battles -> 11 players a day; Roblox glove split no longer implies it sums to 379.
- **marked (verify):** "Fall Guys category" for SLAP GUYS; Damage Volume event name and "a fall has no eliminator"; glove prices 125-795 and Roblox top prices 15K-62K (search summaries only); Verse impulse call (already marked).
- **gate notes:** HUD 5 custom groups, centre free (<= 8, ok); native leaderboard / feed first (ok); no paid steals, prize wheels or pressure timers (ok; event countdowns are announcements, not pressure). Duel, rank bar and code machine are unasked extras, flagged in section 3. Form A drops base / steal by design, consistent with collection-sim.
- **trust:** medium-high. Island numbers all match the API; Verse and Roblox price claims beyond the opened pages remain open.
