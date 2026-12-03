# Fortnite fit: what the platform carries, what fights you, and the fit score

> **Read when:** gate 2 of [[design-gates]] (before a concept is pitched or built). Section 6 is the fit score,
> section 8 the re-shape rules, section 10 the one-sentence test; sections 1-5 are the lookup tables behind them.
> **[lead]** The genre searches in this file ran on a partial snapshot ("best island found" = lower bound). The
> complete numbers are in [[platform-data]]; where the two differ, [[platform-data]] is right. Two cases matter:
> football is not empty ("Soccer / Football" 1114-3520-5951: 53,751 players a day, D1 19 / D7 16), and "ASMR" in a
> title now has one island at 15,485 players a day (a Fall Guys-type obby, D1 11 / D7 3). Neither changes the
> scores: a word that brings visitors is not a verb that keeps them.
>
> Research file of the v3 upgrade (2026-11-30), kept close to the original report so that every rule keeps its
> evidence tag. `fn.py` in the tags is `scripts/fn_platform.py` (same data, the commands take a snapshot folder).
> Paths that start with `S/` point into the research workspace of that day and are not part of the skill; the
> frames named as picks are in `references/frames/fit_capabilities/` with a `captions.md` (research folder, not shipped). Corrections that the full platform
> snapshot made necessary are marked **[lead]**.
>
> **[lead] Correction from [[formats/boxpvp]]:** the good example "It's box fights, but every round you flip three
> cards and that's your loadout" passes the sentence and fit tests, but its closest live version (MEME BOX PVP's
> per-round 3-card power draft) has the worst retention of the box leaders: D1 15 / D7 5, 1.23 sessions a day. Fit and
> sentence are necessary, not sufficient - gate 3 (winners vs losers of the format) decides.

Study for the `fortnite-map-builder` skill, v3. Written 2026-11-30. Purpose: a concept can be checked against the
platform BEFORE anyone builds it, by any agent, in two minutes, with the same result.

**How to read the tags.** `[api]` = Epic ecosystem API through `fn.py` (7 full days, 23-29 Nov 2026). `[list]` =
fortnite.gg lists of 2026-11-29. `[owner:<file>]` = the owner's recovered memory / project notes. `[skill:<file>]` =
current skill reference. `[web:<key>]` = Epic documentation or another web page, keys resolved in section 11; a key
ending in `*` means I only saw a search-engine summary of that page, not the page itself. `(guess)` = my inference.
"not found" = looked for, not established. No video frames were used in this study (none were required).

**Coverage caveat for `fn.py find`:** the metrics snapshot was still downloading while I worked (55,183 of 286,156
islands at the time of the genre searches). "Best island found" in a genre is therefore a lower bound; islands I
named by code were fetched live and are exact.

---

## 0. The five findings that matter

1. **Where the players are = what the platform does natively.** Of the 112 most-played UEFN islands (468,462 players
   at the moment of the pull), 70 islands holding **73.8 %** of the players are native shoot + build combat; 19
   islands with **17.7 %** are collection sims whose verbs are walk + interact + carry; parkour 2.8 %, hide / chase
   2.6 %, roleplay / social 2.2 %, everything else 0.8 % (two islands: a golf party game and a snake arcade game)
   [list; classification by title regex, a handful of titles are (guess)]. No island in the top 112 has a
   menu-driven, card, management or Verse-simulated-sport core.
2. **The owner's record follows the same line - but fit alone did not save a map.** His lowest-fit project (a football
   game with a Verse-moved ball, own matchmaking and hub) scores 1 / 10 on the rubric below; the best football island
   on the platform has 448 players a day with D1 6 % [api]. His highest-fit projects (OG BOX PVP 10 / 10, OG Red vs
   Blue 10 / 10, 10 FLOORS 8 / 10) were still rejected or dropped twice out of three - for look, hook and loop engine,
   not for platform reasons [owner:og-rvb-build.md, owner:fortnite-market-research.md]. **Fit is a gate, not a
   promise.**
3. **Collection sims are the honest exception, with a price.** They are Verse-heavy and still lead the platform on
   playtime and retention (STEAL THE BRAINROT 99.6 min per player per day, D1 58 / D7 48; GROW THE BRAINROT 215.5 min,
   66 / 66; Steal An Egg 56.5 min, 46 / 32 [api], players-weighted) because the hand does only native things: walk, press interact,
   carry, swing. The price is custom UI art, an economy in Verse and daily updates; on the rubric they land at 6-7,
   never 9-10.
4. **The same hook lives or dies by its verb.** "Hidden killer among us": with native verbs (run, hide, knife, one
   gun) = Murder Mystery, 103,459 players a day, 51.6 min, D1 38 / D7 27; with tasks, meetings and votes = best island
   found 636 players a day, D1 15 / D7 3 [api]. "Cards": as a UI card game = best found 61 players a day; as "open
   packs in the world and build a collection" = Brainrot Card Tycoon 4,347 a day, 70.9 min, D1 55 / D7 39; as "random
   draw decides your weapons" = Gacha PvP Battle 17,128 a day, 34.9 min, D1 30 / D7 18 [api].
5. **Even inside a native genre, the Verse-simulated part is the part that gets thrown out.** OG BOX PVP v1 froze
   players at round start with a mutator, six barrier strips and a Verse "anchor" loop; the owner called the state
   "echt arsch" and ordered the systems of a proven template instead; one hollow-box Barrier device per spawn replaced
   all of it [owner:BX_NOTES.md, S/fn_skill/user_messages.md #908]. FRONTLINE launched with an exotic weapon set and a
   custom loadout strip; after launch the owner ordered normal BR weapons, the native quickbar, visible damage numbers
   and vending machines [owner:frontline-arsenal-v3.md].

Verdict on the lead's hunches: section 9.

---

## 1. (a) Native verbs - what the player's hand already knows, with numbers

Everything in this section works on every island without one line of Verse. Numbers are given where I saw them.

### 1.1 Movement set
| Verb | What Fortnite gives | Numbers / switches | Source |
|---|---|---|---|
| Walk, run, crouch, jump | always | Speeds in cm/s: **not found** in Epic's pages. Tunings selectable: `Ch 4 Movement`, `Ch 5 Movement`, `Ch 6 S1 Ballistic` (no Chapter 1 value) | [owner:uefn-og-movement-settings.md] |
| Sprint | hold to sprint, drains energy, holsters the item; sprint-jump goes higher and farther | Energy Max 100, recharge amount 45, recharge delay 4 s (island defaults) | [web:movement] [web:island-settings] |
| Slide, slide kick | slide "several seconds", flat ground = running speed, faster downhill; kick damages and knocks back | switch `bAllowSliding`, `bAllowSlideKick` | [web:movement] [owner:uefn-og-movement-settings.md] |
| Mantle, hurdle, vault | automatic ledge climb / obstacle clear | mantle fails after the 50 % max-fall-damage point; Epic says: turn mantling OFF for deathruns, escape rooms, sports and racing | [web:movement] |
| Wall kick, wall scramble | kick off walls while sprinting; scramble reaches ledges "two stories high or more" | Player Movement device since 41.00: Infinite Wall Kicks, Maximum Wall Kicks | [web:movement] [web:rn-41.00] |
| Roll landing, boosted jump, shoulder bash | roll cancels lethal falls "higher than one story"; bash opens doors | switches per move | [web:movement] |
| Swim, glide, skydive, glider redeploy | native | Glider Redeploy on / off; Gravity Normal / Low / Very Low / High / Very High | [web:island-settings] |
| "OG" feel | **only** by switching the moves above off (`LocomotionPreset Custom`) | there is no OG switch, no old animations, no pickaxe pull-out; presets are just `Current BR` / `Current Ballistic` | [owner:uefn-og-movement-settings.md] |

Design numbers that follow from the movement set (measured in the owner's projects): a Directional Launcher at speed
25 / angle 35 with low gravity off lands a player 26 m away without fall damage; with low gravity it threw him over a
35 m wall. Drops of 15-23 m need fall damage off. A human respawn takes about 3.9 s even at Respawn Time 1 s (the
elimination camera); test players take 1.2 s [owner:og-rvb-build.md, S/fn_skill/data/subagent_reports/05_*].

### 1.2 Shooting
- Every creator-exposed weapon is a class in the Verse `Weapons` module; an Item Granter silently drops weapons that
  are not exposed (test: add it to a temp granter). Chapter 1 loot exists as `<Item>_BR_CH1S1..S9_<Rarity>`; rarity
  suffix C / UC / R / VR = Epic / SR = Legendary / UR = Mythic [owner:frontline-arsenal-v3.md,
  owner:uefn-og-movement-settings.md].
- Health 100 + shield 100 by default; siphon on elimination is an island value and accepts 200 ("200 pump" genre
  standard); infinite reserve ammo and infinite magazine ammo are island switches [web:island-settings]
  [owner:og-box-pvp-build.md].
- Damage numbers are native and can be hidden or shown by the HUD Controller (`ShowDamageNumbers`) - the owner wants
  them visible [owner:frontline-arsenal-v3.md].
- The hotbar has **5 slots**; a 6th item drops as a pickup that cannot be removed [owner:BX_NOTES.md].
- First person: a First Person Camera device exists (found in the `!Beta` device folder, default FOV 80, no events);
  it needs a compatible ranged weapon in hand; dual-wield, swimming, gliding and skydiving fall back to third person
  [web:fp-cam] [web:fp-news*]. The owner's working trick: the device plus a hidden 0-damage pistol as carrier
  [owner:MEMORY.md "First person camera"].

### 1.3 Building and editing
- Grid: build tile **512 cm**, storey / wall height **384 cm** [skill:genre-recipes.md]. Barrier and mutator sizes use
  the same units [owner:BX_NOTES.md].
- Genre standards seen: 500 of each material, cap 999, +50 per elimination; or "Infinite Building Resources" on
  [owner:OGRVB_SPEC.md] [web:island-settings]. Editing: own builds only (default) or anyone [web:island-settings].
- Build reset is free: "Keep Player Built Structures Between Rounds = Off" clears builds at every round change; inside
  a round an Explosive device with structure damage 5000 / player damage 0 does it [web:island-settings]
  [skill:boxfight-abilities-performance.md].
- Build piece health (wood 150 / stone 300 / metal 450-500 max): third-party sources that disagree by patch
  [web:build-hp*] - treat as approximate.
- Arena pieces must be real, indestructible build pieces registered on the structural grid, or player builds do not
  snap and a reset explosion drops a floating arena [skill:boxfight-abilities-performance.md,
  S/fn_skill/data/subagent_reports/05_*].

### 1.4 Vehicles
The Verse device module lists **37 vehicle spawner classes** [web:devices-api]: ATK, Baller, pickup truck, biplane,
boat, cannon, driftboard, big rig, sedan, quadcrasher, shopping cart, surfboard, taxi, sports car, Octane, Hammerhead
Choppa, helicopter, siege cannon, heavy turret, UFO, tank, armored battle bus, dirt bike, nitro drifter sedan, valet
SUV, sport bike, getaway car, Rocket Racing car, drivable reboot van, war bus, armored transport, X-wing, TIE fighter,
N-1 starfighter, AAT, turbolaser, DF.9. Plus Race Manager / Race Checkpoint, Rocket Racing boost pads, nitro hoops,
fuel pumps, service stations. **Vehicles are not supported on an island with General Physics enabled** [web:physics-start].

### 1.5 Hiding, disguise, emotes, talking
- Prop-O-Matic + its manager device (be a prop), Hiding Prop device (dumpster-type hiding spots), Disguise device,
  Changing Booth (own locker) [web:devices-api] [owner:og-rvb-build.md].
- Emotes are native; a Dance Mannequin device exists [web:devices-api]. Emote-triggered logic: not found.
- Voice: Voice Chat scope Team / All / None; proximity chat = "Attenuate Voice" with full volume to **5 m** and
  falloff to **35 m**; a mandatory HUD element shows who speaks; it cannot be combined with Verse voice channels
  [web:island-settings] [web:proximity*]. A proximity-chat hangout holds 66.8 min per player per day, D1 42 / D7 25
  with 42,409 players a day (MIC UP) [api].

### 1.6 Mobility items and traversal devices
Items players already know: grappler, shockwave, impulse, bouncer, launch pad style items, port-a-fort (Chapter 1
classes exist) [owner:uefn-og-movement-settings.md, owner:fortnite-market-research.md]. Devices: D-Launcher, air vent,
bouncer, crash pad, grind rail, vine rail, zipline, hover platform, skydive volume, rift point, movement modulator
(speed pads), trick tile [web:devices-api] [web:devices-start]. Note: no Battle Royale launch pad in the device
catalog - the Directional Launcher is the stand-in [owner:og-rvb-build.md].

---

## 2. (b) Native systems that come free and already look like Fortnite

"Free" = an Island Settings option or one device; the player has seen the screen a thousand times; nobody has to
draw it.

| System | What you get | Numbers / limits | Trap seen | Source |
|---|---|---|---|---|
| Players, teams | Max Players **1-100** (default 16); Teams: Free for All, Cooperative, Custom or 2-100; Team Size Dynamic / Split Evenly / 1-4 | | "Fortnite's teams are the only teams" - a second team concept in Verse fights the engine | [web:island-settings] [owner:MEMORY.md "FRONTLINE teams"] |
| Matchmaking | privacy (Party Choice / Public / Private), Minimum Players (default 8), Matchmaking Max Players Per Session (default 32); Round Settings: backfill, social joining; Matchmaking Portal device to another island | | island AutoStart applies only on published islands; AutoStart 0 gave a 90 s pre-game | [web:island-settings] [web:rn-39.00] [owner:MEMORY.md] |
| Join in progress | Spawn During New Round / Spawn Immediately / Watch Only (renamed in 39.00) | | | [web:rn-39.00] |
| Rounds | Total Rounds up to **100**; time limit; native round-end and winner screens; builds cleared | round gap about **11 s** | **EndRound restarts the whole Verse program**: session data and Verse UI are wiped; carry state in a persistable record | [web:island-settings] [owner:MEMORY.md "Fortnite round system"] |
| Respawn | Respawn Time (default 5 s), Spawn Limit (Infinite or n; 1 = one life), Individual / Wave | human about 3.9 s at "1 s" | Fortnite's respawn timer survives a Verse `Respawn` (invulnerable redeployers) | [web:island-settings] [owner:MEMORY.md] |
| Spectating | automatic when Spawn Limit is used up; "spectate any" | | | [owner:BX_NOTES.md] |
| Down but not out | Default / Classic / Off / Improved; default Off for teams of 1, Classic for 2+; DBNO device; Reboot Van device | | not available with General Physics | [web:island-settings] [web:rn-39.00] [web:physics-start] |
| Storm | Basic and Advanced Storm Controller + beacons | radii in 5 m steps; damage steps 1-75 % or instant | last beacon radius 0 killed everyone; a 1 s first resize makes the zone "jump" | [owner:BX_NOTES.md] |
| Inventory, quickbar | 5-slot hotbar, pickups, ammo, resources counters | | Item Granter "Clear Inventory" from several granters in one frame arrives out of order (0.3 s gap needed) | [owner:BX_NOTES.md] |
| Elimination feed | on / off | | | [web:island-settings] |
| Scoreboard, top-centre score | Display Scoreboard, Show Top Center Score HUD; custom columns through Stat Creator / Score Manager; Max Trackers on HUD 0-6 (default 1) | | top-centre shows "-1 · TIME · -1" in free for all, "ZIEL -1" without a score goal | [web:island-settings] [owner:og-rvb-build.md] |
| Minimap, overview map | native; Map Controller device captures a custom area (full-frame minimap) | capture = arena + 1 tile, height 1 storey | its MCP option calls throw an error but apply | [skill:boxfight-abilities-performance.md] |
| XP | Accolades device (elimination, win, quest ...) | | no XP for time / standing around (AFK-XP rule) | [owner:BX_NOTES.md] [owner:MEMORY.md "Fortnite dev rules compliance"] |
| Persistence | Verse `weak_map(player, t)`: **4 persistent maps per island**, **256 KB per player per map** (about 24,000 numbers or 200,000 characters); `FitsInPlayerMap` to check | older forum posts say 128 KB - the doc page read today says 256 KB | a rollback of the island resets all saves; data only reachable while the player is online | [web:persist] |
| Quests | Progression API out of Experimental in 43.00 (2026-11-01): quests, per-player or group progress, rewards, native quest UI | | | [web:rn-43.00] |
| Voting | `vote_group_device` + `vote_option_device`: question, options, time limit, max votes, tie event | whether it draws its own UI: not found | | [web:vote] |
| Skill-check minigame | Skilled Interaction device: moving meter, good zone 50 %, perfect zone 25 % of it, success / fail / perfect events | meter 50 % per second | | [web:skilled] |
| Hang-out features | Changing Booth, Item Shop Mannequin (1,316 official characters with store link), Radio / Streaming Radio, Chair, Campfire, Dance Mannequin, Conversation device | 72 music cues in the Creative library, none festive | no commercial songs; Streaming Radio cannot be started per player from Verse | [owner:og-rvb-build.md] [web:devices-api] |
| Purchases | In-Island Transactions device + Verse entitlements; durable, consumable, paid area; **50-5,000 V-Bucks in steps of 50** | 100 % of V-Bucks value to the creator until 2027-01-31, then 50 % | creator must be 18+; see section 5 | [web:iit] |
| Live clock | Real Time Clock device (class exists; doc page gave no text) | | | [web:devices-api] |

---

## 3. (c) Mechanics that devices deliver reliably

Mechanic -> device -> the one option that matters. "Seen" = verified in one of the owner's projects; "doc" = read in
Epic's documentation today; "list" = the device class exists in the Verse API list of 206 device classes
[web:devices-api] but I did not read its options.

| # | Mechanic | Device(s) | The option / fact that matters | Proof |
|---|---|---|---|---|
| 1 | Hold players in place until the countdown ends | Barrier, one per spawn pad | Zone Shape **Hollow Box** 1 x 1 x 3 tiles, bottom 50 cm under the floor, Enabled During Phase = Gameplay Only, Block Weapon Fire on; open with one `Disable()` | seen [skill:boxfight-abilities-performance.md] |
| 2 | Round clock that ends camping | Storm Controller (Basic) or Advanced + beacons | Basic: radius 30 -> 0, wait 20 s, shrink 120 s; Advanced: every phase a real resize time (15-20 s), last beacon radius >= 5 m | seen [owner:BX_NOTES.md] |
| 3 | One life per round, then watch | Island Settings | Spawn Limit 1 + Join In Progress Behavior "Spawn During New Round" | seen |
| 4 | Endless fight with instant return | Island Settings | Respawn Time 1 s; one endless round (no EndRound = no 11 s gap) | seen [owner:V1 SPEC.md] |
| 5 | Refill on elimination ("siphon") | Island Settings | `HealthSiphonValue` up to 200 | seen |
| 6 | Same loadout for everyone | Item Granter | first granter "Clear Inventory", Grant = All Items | seen |
| 7 | Random loadout | Item Granter per slot holding the pool | Grant = Current Item + Verse `GrantItemIndex(Agent, i)`; one shared draw per round | seen [skill:boxfight-abilities-performance.md] |
| 8 | Weapon wall, free or priced | Vending Machine **V2** (`PID_Device_VendingMachine`) | cost 1-999 or no override; the legacy machine fails session validation | seen [owner:frontline-arsenal-v3.md] |
| 9 | Buy with a saved currency | Button + Item Granter | price check in Verse (a Verse counter; gold bars are lost on death and round change) | seen [owner:og-rvb-build.md] |
| 10 | Reset builds inside a round | Explosive device | structure damage 5000, player damage 0, invisible, reset 0.1 s | seen |
| 11 | Reset builds between rounds | Island Settings | Keep Player Built Structures Between Rounds = Off | seen |
| 12 | Safe lobby / base | Mutator Zone + **hollow** Barrier box | no damage, no fire, no build; a solid barrier box blocked the spawn pads (players fell from the sky) | seen [owner:og-rvb-build.md] |
| 13 | No building above a height | Mutator Zone | placed from the wall top upward | seen |
| 14 | Stop building out of a closed box | 81 indestructible roof pieces above the ceiling | hidden in game, collision kept | seen (effect needs one human check) |
| 15 | Jump into the arena | Directional Launcher | speed 25, angle 35, low gravity off = 26 m | seen |
| 16 | Stage parkour with saved progress | Player Checkpoint + Damage Volume (kill floor) | one checkpoint per stage (about 150 per map in the library), about 73 damage volumes | library [skill:genre-recipes.md] |
| 17 | Race with laps | Race Manager + Race Checkpoint; vehicle spawners; Rocket Racing boost pads | options not read | list |
| 18 | Hide as a prop | Prop-O-Matic Manager; Hiding Prop | options not read (doc page empty) | list |
| 19 | A ball | **Ball Spawner** | ball is shoved by bodies, **shot, or hit with the pickaxe**; default size 2.28; Respawn Delay 1.0; **consumed when it touches a Capture Area** (= goal detection); events: touched player, touched ground | doc [web:ball] |
| 20 | Carry an object to a goal (flag, "ball in hands") | Capture Item Spawner + Capture Area; Carryable Spawner | Capture Area has enter / neutralize events | doc / list [web:rn-40.00] |
| 21 | Hold a zone | Capture Area | OnNeutralize added in 40.00 | doc |
| 22 | Fishing | **Fishing Zone** | Pool Type: Battle Royale / Device Inventory (your own items) / **Trigger Only** (just fires On Caught) / Fish Only | doc [web:fishing] |
| 23 | Timing minigame (lockpick, reel, craft) | Skilled Interaction | zone sizes and meter speed; success / perfect events | doc [web:skilled] |
| 24 | Map / mode / loadout vote | Vote Group + Vote Option | time limit, max votes per player, tie event | doc [web:vote] |
| 25 | Waves of enemies | Creature Spawner + Creature Manager; Guard, NPC, Wildlife Spawner; Sentry; Automated Turret | keep the number alive low: section 4 | list |
| 26 | Abilities on one button | Signal Remote item + Signal Remote Manager + class-filtered triggers | park effect devices, do not spawn them | seen in a template [skill:boxfight-abilities-performance.md] |
| 27 | Classes / hidden roles | Class Designer + Class Selector; Team Settings & Inventory | class number is the key for perks and HUD | library |
| 28 | Leaderboard podium | Score Manager + Player Reference | player names can only be shown by Player Reference devices or UI, never as free world text | seen [owner:SYSTEMS_NOTES.md] |
| 29 | Custom stat column | Stat Creator; Tracker | Max Trackers on HUD 0-6 | doc / list |
| 30 | Whole-arena minimap | Map Controller | FullFrameMinimap on | seen |
| 31 | Hide / show HUD parts, damage numbers, native quickbar | HUD Controller | `ShowDamageNumbers`; 43.00: Interact and Pickup overridable | seen / doc |
| 32 | Speed zones, movement rules per area or class | Movement Modulator; Player Movement Settings | preset Current BR / Current Ballistic; one active device per player (highest priority); **cannot change input or animations** | doc [web:pm-device] |
| 33 | First person | First Person Camera device | compatible weapon in hand | doc |
| 34 | Side view, top view, fixed camera | Fixed Angle / Fixed Point / Orbit camera devices + Side Scroller / Third Person controls | options not read | list |
| 35 | Per-player sky / mood by area | Day Sequence device with trigger volume | works per player | seen [owner:MEMORY.md "UEFN zone skies"] |
| 36 | Per-player in-world clock, per-player zone | Timer device; Barrier device | | seen [owner:MEMORY.md "UEFN timer + barrier devices"] |
| 37 | Proximity voice hang-out | Island Settings Voice Chat | Attenuate Voice on, 5 m / 35 m | doc |
| 38 | Physics toys (push, topple, pinball) | Island Settings "Enable Physics (Beta)" + Fort Physics component on props; 18 tested devices (air vent, bouncer, D-Launcher, pinball bumper / flipper, prop mover, teleporter, trigger, volume, water, crash pad, explosives, carryable spawner ...) | **<= 50 simulated simple shapes**; no vehicles; no mantle, slide, zipline, grind rail, DBNO | doc [web:physics-start] |
| 39 | XP | Accolades | award on actions only | seen |
| 40 | Saved progress | Verse persistable record | 4 maps, 256 KB each per player | doc |
| 41 | Quests with native UI | Progression API | released 43.00 | doc |
| 42 | Skin hall, own-locker change | Item Shop Mannequin; Changing Booth | display and store link only | seen |
| 43 | Music choice | Audio Player (136 accepted cues), Radio, Streaming Radio | per-player loops by Audio Player; no commercial songs | seen |
| 44 | Secret code doors, vaults | Lock + Conditional Button + Button; Bank Vault | every key-item write replaces the key components (tooling trap) | seen / list |
| 45 | Dialogue with a character | Conversation device (UEFN only), Character device | weighted random lines since 40.00 | doc |
| 46 | Elimination hooks | Elimination Manager | "On Elimination" passes the eliminator, "On Eliminated" the victim | [S/fn_skill/data/subagent_reports/15_*] |
| 47 | Scheduled live moment | Real Time Clock | options not read | list |
| 48 | Selling things | In-Island Transactions device | 50-5,000 V-Bucks; rules in section 5 | doc |

Facts about devices as a whole: in UEFN you bind on the receiving device's function; devices do not talk to Scene
Graph entities without Verse glue; "no device sends a 'round won' event, so a winner reward beyond resources needs
Verse"; an Item Granter's cycle index is per device, not per player [web:devices-start]
[S/fn_skill/data/subagent_reports/15_*].

**What Verse is for when the fit is right ("plumbing"), measured on OG BOX PVP:** 976 lines of Verse in five files next
to 60+ devices: subscribe to spawn / elimination / storm events, draw a random index, call `GrantItemIndex`, enable and
disable 16 barriers, teleport to a spawn, write two saved numbers, carry one flag over `EndRound`, set four small HUD
texts [S/fn_skill/other_files/.../BOX_Source/verse/]. Nothing in it moves an object every tick.

---

## 4. (d) Fragile, laggy or expensive in Verse - with the lesson from the owner's projects

| Thing a concept may ask for | Why it is fragile here | Lesson already paid for | Do instead |
|---|---|---|---|
| **Custom player movement** (dash, wall-run, OG movement, speed changes by code) | Verse runs on the server; `SetLinearVelocity` was ignored on players; the Player Movement device cannot change input or animations; island movement switches are global, not per player. 39.00 added velocity / impulse / force calls on `fort_character`, tied to the physics character (Beta) | Real "OG movement" in the trend maps is a hidden player plus a replacement character with hand-made animations; delay grows with the players nearby; leaders run **5-6 players per server**; `play_animation_layer` has only FullBody / UpperBody. Owner decision: start without it | Movement switches + speed tunings + movement modulators + mobility items. Claim "OG rules", never "OG movement" [owner:uefn-og-movement-settings.md, owner:MEMORY.md "UEFN Verse runtime gotchas"] [web:pm-device] [web:rn-39.00] |
| **A ball or any body moved by Verse** | positions arrive in bursts from the server; `MoveTo` on static props hangs | Insane Football: dribble jitter, fixed only with an alpha-beta filter and 2-tick `MoveTo`; a "movement lock" and a "stuck-walking fix" were needed around it | native Ball Spawner (shoot / pickaxe / shove; Capture Area = goal) or a physics prop under General Physics (Beta) [owner:MEMORY.md "Ball smoothing", "Teams + movement lock"] [web:ball] |
| **General Physics** (Beta) | physics character loses mantling, sliding, ziplines, grind rails, DBNO; vehicles unsupported; more than 50 simulated simple shapes hurt; devices cannot be children of physics props; several devices misbehave (air vent kills momentum, pinball flipper reset) | not used by the owner yet | fine for a small party toy (one ball, a few props); not for a mode that needs full movement or vehicles [web:physics-start] [web:rn-37.40] |
| **Own session flow** (hub, queues, concurrent arenas, own rounds, deploy screen) | you rebuild what Island Settings, Round Settings and matchmaking do, and you own every edge case | Insane Football: a matchmaking audit with invariants I1-I8, a stress simulator, "70 players / 11 arenas", party sync, hot-reload pitfalls. FRONTLINE: Fortnite's respawn timer survived the Verse respawn (invulnerable redeployers) | one arena per server; Fortnite matchmaking fills it; native respawn [owner:MEMORY.md "Matchmaking audit + stress sim", "FRONTLINE teams/launch fix"] |
| **Round logic in Verse** | `EndRound` restarts the Verse program; UI and session maps are gone | a multi-line `else if` compiled and ended rounds in a loop | native rounds + one persistable "carry" record [owner:og-box-pvp-build.md] |
| **Custom UI art and big panels** | Verse UI can be built, but canvas-drawn art looks flat; layering by nesting depth; controller focus and key prompts are work; `SetText` costs about 50 microseconds | owner: "flach / Arsch"; he generates final art himself from spec packs; big centre popups and "RUN COMPLETE" panels rejected | native HUD + at most a few small text clusters; shops as places in the world [owner:MEMORY.md "UI art: owner generates it", "Verse perf costs"] [skill:owner-preferences.md] |
| **Text in the world** | billboard text was hidden or misplaced; player names cannot be drawn as world text | BSE needed a glyph-atlas material; wall clocks were built from scene-graph quads with a digit atlas | signs as textures; live numbers only where they pay (one clock); names through Player Reference or HUD [owner:MEMORY.md "UEFN world text", owner:SYSTEMS_NOTES.md] |
| **Text input** (names, chat commands, codes typed by the player) | no text-entry widget found in Epic's widget pages (not found); a `text_channel` is noted for 43.00 in the skill but I could not confirm it in the release notes | - | buttons, keypads built from buttons, votes [skill:verse-gotchas.md.PARTIAL] |
| **Complex inventories / custom items** | Scene Graph "Custom Items and Inventory" is Experimental (40.00) = cannot publish; hotbar is 5 slots | BSE's held pickaxe works only through the beta custom-item path and "needs an owner click"; a 6th item becomes an undeletable pickup; granters race each other | keep to 5 real items; progress as numbers in a persistable record, not as item stacks [web:rn-40.00] [owner:MEMORY.md "Held-item pickaxe works"] |
| **AI crowds** | no official island-wide cap found; Epic recommends at most **50** walker NPCs for one of its templates; forum reports put the practical cap around 90-100; on Switch more than about 20 unique NPC skins fall back to the default | test players wander into the storm; wildlife NPC templates are Experimental | at most 30 alive at once, in waves; turrets and traps do the killing [web:npc*] [web:rn-43.00] |
| **Followers and carried objects** (pets, carried egg) | `SetOrigin` to a character looked right on the server but was not drawn on clients | BSE: pets follow by `SetGlobalTransform` every tick; never re-parent a live entity tree (client froze) | few followers per player, small servers (the sim leaders run 4-8 players per server) [owner:MEMORY.md "Scene-graph re-parent", S/fn_skill/raw/full_tool_log.md #580] [S/fn_skill/data/subagent_reports/16_*] |
| **Per-player worlds** (own instance, own dungeon, own version of the map) | one server = one shared world; there is no instancing. Per-player is available only for UI, a few devices (day sequence, barrier, timer, audio) and physically separate plots | BSE / tycoons: one physical plot per player; this is why sim servers are small | separate plots or arenas in the same level; teleport, do not instantiate [owner:MEMORY.md "UEFN zone skies", "UEFN timer + barrier devices"] |
| **Per-tick Verse** | server target 33.3 ms per frame (30 FPS); a vector / struct build costs about 25 microseconds, a native call about 2 | a big module-level array indexed in a loop froze the server (no movement acknowledgements) | event-driven code, at most one slow loop (>= 0.5 s) in the core; "park, don't spawn" [web:rn-43.00] [owner:MEMORY.md "Verse perf costs", "Verse module array cost"] [skill:boxfight-abilities-performance.md] |
| **Own character animations** | authoring on the Fortnite skeleton works but is a pipeline (ref pose -> Blender -> import) | owner reverted a hand pose ("vorher war es besser") | only when the animation IS the hook [owner:MEMORY.md "UEFN character animation"]; `play_animation_controller` (v41.10) plays an imported one-shot on the character, still a pipeline; celebration poses are an offer, never a default, and it is no dribble / trick system [ref:juice-and-animation §1] |
| **Large own worlds** | publishing budget **300 MiB**; imported meshes get a Low / Medium LOD trap; low-memory clients did not load spatial cells | FRONTLINE: "auf Low Quality extrem verbuggt", houses closed from inside, 10-minute autosaves at 12-16 thousand actors | small arenas from real Fortnite pieces; always-loaded only what gameplay needs [web:memory] [owner:uefn-low-quality-lods.md] [skill:mcp-editor-workflow.md] |
| **Own art for the level** | a first render that looks like a blockout is judged as the result | "nimm doch meine Map, deins ist scheiße" | build from real Fortnite pieces and the genre's standard look [owner:og-rvb-build.md] |
| **Scene Graph** (Beta) | "use caution when shipping"; no Fortnite or Fab assets in entities by default; components start before devices exist; Scene Graph cameras did not activate on play servers in 43.00 | re-parenting froze a client | entities only for small things devices cannot do (a digit, a held mesh) [web:scenegraph-issues] [web:rn-43.00] |
| **Custom sound / music** | only Creative audio validated for a long time; own WAV import by agents since 43.12; no licensed songs | stadium sound system was a project of its own | Audio Player cues, radio devices [owner:MEMORY.md "Stadium sound system"] |

---

## 5. (e) Impossible or forbidden

**Platform limits (no workaround)**
- More than 100 players on an island; more than 100 rounds [web:island-settings].
- Publishing above the 300 MiB memory budget [web:memory].
- Publishing with any Experimental feature. Experimental on 2026-11-30 as far as the release notes say: Scene Graph
  skeletal animation (41.00), Verse Abilities API / Ability System and the Telekineticon (42.00), wildlife NPC
  templates, Health and Damage Pipeline, `timer` / `playable` classes, Gaussian splats (43.00), Custom Items and
  Inventory (40.00), Scene Graph camera API and modifiers (42.00) [web:rn-40.00..43.00].
- More than 4 persistent maps per island or more than 256 KB per player per map [web:persist].
- Vehicles together with General Physics [web:physics-start].
- Changing a player's ping ("0 ping" is a title keyword) [owner:V1 SPEC.md].
- Putting a Fortnite outfit or pickaxe on a player who does not own it; maps that did it used ripped models and were
  taken down [owner:og-rvb-build.md].
- A per-player switch between movement generations (needs a replacement-character system)
  [owner:uefn-og-movement-settings.md].
- Commercial songs; any real brand or film character outside Epic's own licensed devices [owner:og-rvb-build.md]
  [skill:genre-recipes.md].
- Client-side code, custom input mapping or custom locomotion animation through settings [web:pm-device].
- Instanced copies of the world per player or per party (section 4).
- Items bought in one island working in another; gifting between players [web:iit].

**Epic's rules (the Fortnite Developer Rules, version dated 2026-04-29; the rule page itself is behind a login and
was NOT read - the points below come from search summaries, Epic's documentation and the owner's notes)**
- No playable gambling, raffles or casino-style games, with or without currency; purchases must not affect prize
  wheels (change of January 2026) [web:rules*].
- No gameplay advantage based on Epic cosmetics (November 2025) [web:rules*].
- No copying of other developers' islands (clarified March 2026; rule 1.6 "Be Original") [web:rules*]. A Roblox
  studio sued a Fortnite creator who copied its UI, art and level design; the map was shut down
  [S/fn_skill/assistant_messages.md #588].
- In-island sales: no visual cosmetics that overlap the Item Shop; anything with a gameplay advantage must be
  flagged "Consequential to Gameplay"; paid random items need the item list with percentages and are blocked in some
  regions; no direct purchase prompts to under-18s in some regions; all sales final; creator 18+ [web:iit].
- Thumbnails must show real gameplay of the island; no creator-code adverts and no real photos of people in the
  island; profanity in name or description fails moderation [web:moderation].
- No XP for being AFK / for time alone [owner:MEMORY.md "Fortnite dev rules compliance"].
- An IARC age rating is part of publishing [web:devprogram*].

---

## 6. (f) The Fortnite-fit score (FFS), 0-10

**What it measures:** how much of the concept the platform carries for you. It does NOT measure whether the idea is
fresh, pretty or retentive - a concept needs the other gates too (hook, look, loop). An agent applies it to a
one-paragraph concept in two minutes.

### 6.1 Procedure (do the steps in this order)
1. **Veto check.** If the paragraph needs anything from section 5, the score is **0 - "not buildable as stated"**.
   Stop and reshape.
2. **Name the 8-of-10 verb.** "In 8 of 10 seconds of the core loop the player's hand does ___." One verb phrase.
3. **List every system the player touches in the first five minutes** and mark each N (native setting / screen),
   D (device) or V (must be written in Verse).
4. **Score C1-C5** with the table. Score the concept **as the paragraph states it**, not as you would rescue it. If
   the paragraph is silent on a point, assume the naive implementation. Between two levels, take the lower.
5. **Proof lookup** for C5: `fn.py find "<format or verb word>" 5`, or the list file.
6. Add up. Report as `FFS n/10 (C1 a, C2 b, C3 c, C4 d, C5 e)` plus the one lowest criterion in words.

### 6.2 Criteria
| | Criterion | Weight | Question | Levels |
|---|---|---|---|---|
| **C1** | Core verb | 3 (30 %) | What does the hand do in 8 of 10 seconds? | **3** = native combat or native movement is the challenge: shoot, build, edit, pickaxe / melee fight, run-and-jump - with Fortnite's weapons and movement (island switches allowed), and the verb keeps its native consequence (damage, eliminations, builds, falling). **2** = another native verb is the loop: walk + press interact, carry, swing at props, drive a native vehicle, hide as a prop, fish with the native rod, talk by proximity voice. **1** = a native verb is only a stand-in or the action is mostly watched: hitting a ball with pickaxe or bullets as the whole game, pressing pads to choose from lists, idle watching. **0** = the action does not exist natively and is simulated: custom character movement or animation, a Verse-moved ball or body, cursor / menu / card play, typing, drag and drop. |
| **C2** | Frame | 2 (20 %) | Who runs the session - Fortnite or your Verse? | **2** = Island Settings + Round Settings + devices run join, teams, spawn, rounds, win, respawn, score. Verse only stores, draws and relays (saves, rank, random loadout, small HUD numbers, a price check). **1** = exactly one custom Verse system is the progression or the objective (a sim economy package - currency + plot + upgrades + rebirth - counts as one; or one ability / class system; or one custom objective such as a moving front line or collapsing floors). **0** = two or more custom systems the player must learn, or the session flow itself (hub, queues, arena assignment, own round logic, own deploy screen, own matchmaking) is rebuilt in Verse. |
| **C3** | Screen | 2 (20 %) | Does Fortnite's HUD stay in charge? | **2** = native HUD + at most 4 small custom elements (this is a fit score; the stricter per-genre HUD budget of gate 4 still applies, e.g. 2 for box / 1v1 / FFA); nothing must be opened to play the first five minutes. **1** = one persistent custom panel (currency column, objective strip) or shop / upgrade menus the player opens on purpose (final art must come from the owner). **0** = the game is played inside custom full-screen UI for more than 20 % of the time, or needs text input, or needs player names / long live text in the world. |
| **C4** | Engine risk | 2 (20 %) | Does it stay on released, cheap features? | **2** = released features only; nothing moved by Verse every tick that other players watch; at most 30 NPCs alive; at most 5,000 placed actors (guess threshold from the owner's cases). **1** = exactly one of: one Beta feature (General Physics, Scene Graph entities, First Person camera device, custom held item); one Verse-driven object per player moved every tick (pet, carried item); 31-50 NPCs alive; own imported character animations; more than 5,000 placed actors or own terrain. **0** = an Experimental feature; Verse-simulated physics; a custom character-movement system; more than 50 physics bodies or more than 50 NPCs; two or more items from level 1. |
| **C5** | Proof | 1 (10 %) | Do Fortnite players already do this verb in this session shape? | **1** = a live island with the same 8-of-10 verb has >= 1,000 unique players a day [api]. **0** = none found, or not checked. |

### 6.3 Bands
| FFS | Meaning | What the skill does |
|---|---|---|
| 9-10 | native | pitch and build; spend the effort on hook, look and loop |
| 7-8 | fits, one named cost | build; the pitch names the cost in one line ("one custom objective", "one custom panel") |
| 5-6 | Verse-heavy | only as the collection-sim package or on the owner's explicit order, with the cost list (Verse economy, UI art from the owner, small servers, frequent updates); otherwise reshape with section 8 and re-score |
| 0-4 | does not fit | never pitch; reshape with section 8 and re-score; if the hook does not survive the reshape, say so |

### 6.4 Calibration anchors (memorise these four)
- **10** = box fight / 1v1 / zone wars built from Island Settings, storm, barriers and granters (OG BOX PVP).
- **7** = lean collection sim: walk + interact, one economy package, one currency column, no per-tick followers.
- **5** = team shooter with own deploy screen, own objective, own arsenal menu and a huge own world (FRONTLINE v1).
- **1** = sport with a Verse-moved ball, own matchmaking and hub (Insane Football).

---

## 7. (g) Worked examples - 14 concepts scored

### 7.1 The owner's seven projects (what was built, the score, what happened as far as the notes tell)

| Project | 8-of-10 verb as built | C1 | C2 | C3 | C4 | C5 | FFS | Lowest criterion |
|---|---|---|---|---|---|---|---|---|
| Insane Football / Illegal Soccer | dribble and kick a Verse-moved ball | 0 | 0 | 1 | 0 | 0 | **1** | verb, frame, engine |
| Break and Steal an Egg | walk, swing a custom pickaxe, carry, steal | 2 | 1 | 1 | 0 | 1 | **5** | engine risk |
| COMET CREW (tycoon) | walk + interact on a plot | 2 | 1 | 1 | 1 (guess) | 1 | **6** (guess) | frame, screen |
| FRONTLINE (as launched) | shoot (first person) | 3 | 0 | 1 | 0 | 1 | **5** | frame, engine |
| 10 FLOORS | shoot while floors disappear | 3 | 1 | 1 (guess) | 2 | 1 | **8** | one custom objective |
| OG BOX PVP (current) | shoot + build in a box | 3 | 2 | 2 | 2 | 1 | **10** | - |
| OG Red vs Blue (V1 spec) | shoot + build, two teams | 3 | 2 | 2 | 2 | 1 | **10** | - |

**Insane Football / Illegal Soccer - FFS 1.**
Built: a football game in arenas with a ball driven from Verse (`MoveTo`, smoothing filter), teams and a movement lock,
a Rivals-style persistent hub with Solo / Duo / Trio / Squad queues and concurrent arena matches ("70 players / 11
arenas"), LED scoreboards from crate props with digit-atlas materials, own UI material module, a stadium sound system,
a practice ground with party flow, later a "drop-in mode" replacing the hub, a trailer director mode; renamed ILLEGAL
SOCCER on 2026-10-14 [owner:MEMORY.md, about 15 index lines].
What happened: every one of those lines is a system Fortnite does not carry (C2 = 0), and the central verb needed
jitter fixes (C1 = 0, C4 = 0). Market side: the owner's own research on 2026-11-21 / 22 found "football niche max 342"
and "no evergreen in Sports & Racing" [owner:fortnite-market-research.md]; today the best football island found has 448
players a day, 10.3 min, D1 6 % / D7 1 % (REAL SOCCER) [api]. An island titled exactly "Illegal Soccer" exists (code
6594-3553-5060): 19 players a day, 10.0 min per player, D1 5 % / D7 1 % [api] - whether it is the owner's island is
**not confirmed** (the creator code is not in his notes). After this project the owner's rule became "real maps over
Verse sims ... Verse only as plumbing" [owner:MEMORY.md "Real maps over Verse sims"].

**Break and Steal an Egg - FFS 5.**
Built: a playable Verse port of a Roblox collection game: ten zones, eggs to break, pets, guardians with keyframed
animation, bases to claim, hub with stalls, shop and free-reward window, per-zone skies, a held-item pickaxe through
the beta item path, world text from a glyph atlas, a full custom UI (v5) [owner:MEMORY.md; S/fn_skill/raw/full_tool_log.md #580].
What happened: the verbs fit (walk, swing, carry: C1 = 2) and the genre is the strongest on the platform (Steal An Egg:
140,245 players a day, 56.5 min, D1 46 / D7 31 [api]). The pain was all in C3 / C4: the owner called the build
"richtig scheiße" and the UI "flach", took over the UI art himself, and sent it through at least five look rounds
(guardians, eggs, skies, gates, hub v12); followers needed per-tick transforms; billboard text did not render
[owner:bse-roblox-references.md; full_tool_log #580]. Outcome on the platform: not found (two islands carry the exact
title with 10 players a day each [api]; ownership unknown). His conclusion afterwards: Verse-heavy simulators are "in
Fortnite noch nicht so gut" [skill:owner-preferences.md]. Legal note: a 1:1 port of another studio's game is also a
rule problem (section 5), separate from fit.

**COMET CREW - FFS 6 (guess).** Built: an own toy-style tycoon rebuilt on 2026-11-01 with a design document, an
economy simulation, a layout generator and agents [owner:MEMORY.md "COMET CREW build"]. Known feedback: judged from
screenshots ("sieht Arsch aus"), pale low-relief fields read as flat grey planes, a top-down plan had to be agreed
before building, stations must open on step-on, first person versus third person was flipped [skill:owner-preferences.md].
Outcome: not found; no island with that title is listed [api island list]. The details of the build are in notes that
exist only on the owner's PC, so C4 is a guess.

**FRONTLINE - FFS 5.**
Built: a first-person team shooter on an own generated valley map (terrain meshes, villages, foliage instancing,
landmarks, rain, fires), with HQs, a deploy flow (REDEPLOY / RETURN TO HQ), a moving front line with a rotating
PRIORITY sector, kits and an arsenal, rank with saved RP, events [owner:MEMORY.md, about 15 index lines].
What happened: the verb is native (C1 = 3) but the frame was rebuilt in Verse (deploy, line objective, arsenal: C2 = 0)
and the world was heavy (C4 = 0: "auf Low Quality extrem verbuggt", low-memory clients, LOD traps
[owner:uefn-low-quality-lods.md]). On 2026-11-24 the note reads **"nobody gets it"**: a top-centre objective strip and
HOW TO WIN cards were added, PRIORITY switched off, rounds shortened to 12 min [owner:MEMORY.md "FRONTLINE objective"].
The same day the owner ordered the exotic weapon set out: normal BR weapons, native quickbar, visible damage numbers,
vending machines [owner:frontline-arsenal-v3.md]. Market side: "team-objective shooters (TDM, domination, conquest,
CTF) all under 250" [owner:fortnite-market-research.md]. Every correction moved the map toward native systems - the
direction the score predicts.

**10 FLOORS - FFS 8.**
Built: a tower-collapse free for all; floors hidden through tags and `creative_prop.Hide` (the Prop Manipulator
failed), a generated ten-storey tower, team files [owner:MEMORY.md "10 FLOORS build"].
What happened: dropped on 2026-11-28 after three iterations - "echt arsch die Map" [owner:og-rvb-build.md]. The
platform was not the problem. The owner's own Pillars study names it: the Pillars engine is a personal random item
every 5-6 s (about 40 draws a round); 10 FLOORS had one shared loadout every 25 s (9 draws, no personal luck) and
leaned "fair / competitive"; no tower-collapse map above 330 players exists [owner:fortnite-market-research.md].
Instant-death boundaries also felt unfair to him [skill:owner-preferences.md]. **A fit of 8 did not make it a good
game.**

**OG BOX PVP - FFS 10** (the first version: 8).
Built in two days: a 7 x 7 x 2 tile cardboard box, 16 spawns, native rounds, storm as clock, siphon 200, random
Chapter 1 + 2 loadout, winner gets the Legendary versions, saved eliminations and wins; self-test 22 of 22; checked in
[owner:og-box-pvp-build.md, owner:BX_NOTES.md]. Version 1 used a mutator freeze + six barrier strips + a Verse anchor
loop and an own "STORM CLOSING" text line (C3 = 1, C4 = 1): the owner called the state "echt arsch" and both were
replaced by the template's device solution (hollow-box cages) and by Fortnite's own storm notice
[S/fn_skill/user_messages.md #908, #1268]. All later owner requests were small and concrete (face the middle, zoom the
minimap, shadows off, darker cardboard). Outcome: no human playtest and no publication yet (not found).

**OG Red vs Blue - FFS 10, never shipped.**
Spec: 16 players, OG rules through island switches, free weapon wall of vending machines, vault for gold, saved
loadout, rank [owner:OGRVB_SPEC.md]. What happened in one day: the agent's first arena render looked like a blockout ->
"nimm doch meine Map, deins ist scheiße"; converted to a winter free for all -> the owner sent a reference of the
genre standard (one huge empty box, one wall tile, spawn ledges); rebuilt as that; then "So ein Schwachsinn, lösche
alles" -> 1v1 map -> wiped -> box PvP [owner:og-rvb-build.md, S/fn_skill/timeline.md]. The reason for calling the
free for all nonsense was not said. By then it had collected a ledge-spawn system with spawn protection, wall clocks
from scene-graph quads, a music panel, a vault, a TOP PLAYERS list, and a crosshair picker and podium were in work -
against a genre standard of "almost no props" (guess: accumulation of custom systems plus a format without a hook).
Named risks from the start: 13,215 Red vs Blue islands exist; without an OG movement system the map has no trend hook
[owner:og-rvb-build.md]. **Fit 10, still not a map: look and hook decided.**

### 7.2 Seven typical new ideas (scored as a naive one-paragraph pitch, then as reshaped)

| Idea, as usually pitched | 8-of-10 verb | C1 | C2 | C3 | C4 | C5 | FFS | Reshaped to | FFS after |
|---|---|---|---|---|---|---|---|---|---|
| ASMR parkour | run and jump | 3 | 2 | 2 | 2 | 1 | **10** | - (fit is not its problem) | 10 |
| Football manager | choose in menus | 0 | 0 | 0 | 2 | 0 | **2** | club tycoon you walk through | 7 |
| Card battler | play cards in a UI | 0 | 0 | 0 | 2 | 0 | **2** | box fight / Pillars with a 3-card draw per round | 10 |
| Fishing simulator | cast and reel (native rod) | 2 | 1 | 1 | 2 | 0 | **6** | fish as the collect step of a steal / collection sim | 7 |
| Tower defence (top-down, 100+ creeps) | place towers from a menu, watch | 1 | 0 | 1 | 0 | 0 | **2** | 4-player "hold the fort": build, turrets, waves <= 30 | 9 |
| Racing league | drive a native vehicle | 2 | 2 | 2 | 2 | 1 | **9** | - (format, not fit, is the question) | 9 |
| Social deduction (tasks, meetings, votes) | walk + interact on tasks | 2 | 1 | 1 | 2 | 0 | **6** | murder mystery: run, hide, knife, one gun | 9 |

Notes per idea:
- **ASMR parkour.** Player Checkpoint + damage volumes + native movement: the platform carries all of it. The risk is
  elsewhere: search "asmr" returns 12 islands with players, the best has 53 players now (a tycoon); the best ASMR
  parkour has 14 players now [list]. Parkour itself: TRICK SHOT PARKOUR 41,378 players a day but D1 11 / D7 2; Only Up
  78,813 a day, D1 27 / D7 13 [api]. So the label does not pull and the genre retains weakly - a look / trend / loop
  problem for the parkour studies, not a fit problem.
- **Football manager.** Decisions in menus are the game: nothing native. No island with "manager" in title or tags had
  data [api, partial snapshot]. The hook that survives: owning and growing a club.
- **Card battler.** As a UI game: "card game" tag best found 61 players a day; "Card Wars" 0 [api]. See section 8.2.
- **Fishing simulator.** The Fishing Zone device and the Skilled Interaction device cover casting, catching and a
  reel minigame without custom UI [web:fishing] [web:skilled]. C5 = 0: no fishing island above 18 players a day found
  [api, partial snapshot] - so do not lead with "fishing"; attach it to a proven loop (islands titled "FISH AND STEAL
  AN EGG" exist; their numbers: not checked).
- **Tower defence.** The tag's best island found has 8 players a day [api, partial snapshot]. The native relatives
  work: Bed Wars (build + defend + PvP) 132,866 players a day, 44.1 min, D1 33 / D7 16; zombie co-op survival 7,291-7,626
  a day, 26 min, D1 14-20 [api].
- **Racing league.** Race Manager, checkpoints and 37 vehicle types are native. But pure circuit racing found: 107
  players a day, D1 9 (Formula Racing - Spa); the driving islands with players use driving for something else: Winter
  Rockets VS Cars 34,094 a day (D1 21 / D7 6), DRIVE CITY RP 14,689 a day, 40.3 min (D1 30 / D7 17), Cars Only Up
  151.7K players in 24 h [api] [list]. "League" (seasons, tables) is plumbing; it is not a hook.
- **Social deduction.** Tasks + meetings + votes need a full lobby that talks; best found 636 players a day, D1 15 /
  D7 3 (IMPOSTOR LEGACY). The native-verb version of the same hook, Murder Mystery: 103,459 a day, 51.6 min, 2.81
  sessions per player per day, D1 38 / D7 27 [api].

---

## 8. (h) Re-shape rules: from low fit to high fit without losing the hook

### 8.1 The seven rules
1. **Split hook from verb.** Write the hook as a noun phrase a thumbnail could show ("a giant ball", "opening packs",
   "a hidden killer", "your own club"). Write the verb separately. Keep the hook, replace the verb.
2. **Swap to the nearest native verb** (table below). If the native verb can keep its normal consequence (bullets
   still eliminate players), C1 goes to 3.
3. **Turn every menu into a place.** A choice becomes a pad, a wall of vending machines, a pedestal, a door. Shops
   open on step-on. This is also the owner's stated taste [skill:owner-preferences.md].
4. **Replace simulated bodies with native ones.** Ball -> Ball Spawner or one physics prop; units -> creatures /
   guards; cars -> vehicle spawners. Never a body moved by Verse every tick.
5. **Give the session back to Fortnite.** One arena per server, native rounds or one endless round, native respawn,
   matchmaking fills the server. No hub with queues.
6. **Size the server to the verb.** Sims 4-8 players, replacement-character movement 5-6, box fights 16, physics
   under 50 bodies [S/fn_skill/data/subagent_reports/16_*] [owner:uefn-og-movement-settings.md] [web:physics-start].
7. **Borrow a proven loop engine and let the hook be the one new word.** Random personal item every 5-6 s (Pillars),
   instant reset (1v1), steal-and-defend (sims), last one standing with a storm (box). Then re-score. If the hook is
   gone after the swap (a "manager" without decisions in menus), tell the owner and offer the nearest native hook.

| Non-native verb in the pitch | Nearest native verb | Device that carries it |
|---|---|---|
| kick / throw a ball | shoot it, pickaxe it, shove it; or carry it | Ball Spawner + Capture Area; Capture Item Spawner; Carryable Spawner |
| play a card | receive a random item / perk | Item Granter + `GrantItemIndex`; class per round |
| open a pack | walk to it and press interact; the content appears as a prop on your plot | button / conditional button, prop on a pedestal |
| manage a team / business | buy and place things on a plot you walk through | sim package |
| place a tower from above | build with Fortnite building; buy a turret at a spot | building, Sentry / Automated Turret, traps |
| aim-and-time minigame | Skilled Interaction meter | Skilled Interaction device |
| discuss and vote | proximity voice; or drop the meeting entirely | Voice Chat settings; Vote Group |
| level-select menu | portals / doors in a lobby; map vote | Teleporter, Matchmaking Portal, Vote Group |
| type a code | press buttons in order | Button + Lock |
| custom dash / double jump | mobility item or device | grappler, shockwave, bouncer, D-Launcher, movement modulator |

### 8.2 Worked example 1 - "football"
- Hook: a ball and two goals; everybody understands the score. Naive pitch: 5v5 football with dribbling, passing,
  shooting, fouls, a league. FFS 1-2 (C1 0: no kick or dribble exists; a Verse ball jitters - the owner has been there).
- Which native verbs can carry a ball game:
  1. **Shoot the ball.** The Ball Spawner ball reacts to bullets, pickaxe hits and bodies; a Capture Area consumes it
     = goal; Respawn Delay 1.0 puts a new one on the spot [web:ball]. Players keep their guns, so bullets still
     eliminate (respawn in a few seconds): the fight around the ball is a real Fortnite fight. C1 3, C2 2, C3 2, C4 2,
     C5 1 = **10**.
  2. **Pickaxe the ball** (Epic's own "Make a Soccer Game" tutorial: a physics prop ball moved with the pickaxe, a
     Verse game manager counts goals) [web:soccer*]. Needs General Physics (Beta): no slide, no mantle, no vehicles,
     no DBNO. C1 1 (the pickaxe is only a bat), C4 1 = **7**.
  3. **Carry the ball** (American football = capture the flag): Capture Item Spawner or Carryable + Capture Area as
     end zone; run, shoot the carrier, pick it up. All devices. **10**.
  4. **Drive into the ball** (car football): vehicles cannot be combined with General Physics [web:physics-start];
     whether vehicles push the Ball Spawner ball: **not found** - test before pitching.
- Sentence after the reshape: "It's Red vs Blue, but you win by shooting a giant ball into their goal."
- Honest warning to attach: the word "football" does not pull on this platform (best found 448 players a day, D1 6 %
  [api]); a physics ball party game can pull but retains weakly (PARTY GOLF, tag "physics": 28,129 players a day,
  trend x3.3 in the week, D1 18 / D7 4 [api]). So ship it as a mode or event of a proven format ("FOOTBALL BOX PVP"
  islands exist with 42-51 players a day - the label alone is not enough either), not as a sports sim.

### 8.3 Worked example 2 - "card battler"
- Hook: collecting, the thrill of the draw, a deck that is yours. Naive pitch: turn-based duels in a card UI. FFS 2.
- The Fortnite-native version of **collecting**: packs are objects in the world; you walk up, press interact, the
  card appears as a big figure on your plot and earns for you - a collection sim with a card skin. Proof: Brainrot
  Card Tycoon, 4,347 players a day, 70.9 min, D1 55 / D7 39 [api]. FFS 6-7 (sim package).
- The Fortnite-native version of **battling**: the cards are your loadout. Each round (or every few seconds) every
  player draws - weapon card, perk card, heal card - shown as three small icons; then the fight is a normal box fight
  or Pillars round. Mechanically this is the proven "random item" engine: Pillars hands a random item every 5-6 s
  [owner:fortnite-market-research.md]; Gacha PvP Battle holds 17,128 players a day, 34.9 min, D1 30 / D7 18 [api].
  Devices: one Item Granter per slot with the pool + `GrantItemIndex`, exactly what OG BOX PVP already does
  [skill:boxfight-abilities-performance.md]. Saved "deck" = which cards a player has unlocked into his pool
  (a persistable record). FFS **10**.
- Sentence: "It's box fights, but every round you flip three cards and that's your loadout."
- What does not survive: turn-based play and a hand of cards on screen. Say so.

### 8.4 Worked example 3 - "tower defence"
- Hook: my defence holds against waves; I get stronger between waves. Naive pitch: top-down, towers placed from a
  menu on a path, hundreds of creeps. FFS 2 (C4 0: crowd; C1 1: placing and watching).
- Native version: Fortnite already has a build-and-defend verb. 4 players co-op (or 2 teams), a core object to
  protect, building ON, creature waves of at most 30 alive from Creature Spawners, turrets and traps bought at fixed
  spots with elimination gold (Sentry / Automated Turret devices, vending machines), a storm or timer per wave, native
  rounds = waves. Verse: one wave manager (C2 1). FFS **9** (3 + 1 + 2 + 2 + 1; proof: zombie co-op survival islands
  at 7.3-7.6K players a day, Bed Wars at 132,866 [api]).
- Sentence: "It's zombie survival, but you build the fort and buy turrets between waves."
- What does not survive: the top-down view and mass crowds.

(Short fourth, same method: social deduction -> drop tasks, meetings and votes; keep the hidden killer -> murder
mystery; 636 vs 103,459 players a day [api].)

---

## 9. The lead's hunches - verdict

| Hunch | Verdict | Evidence |
|---|---|---|
| The concepts that failed for the owner replaced native play with a Verse simulation (ball physics, custom movement, big panels) | **Partly confirmed.** True for the worst case (Insane Football, FFS 1) and for the parts of FRONTLINE and Break and Steal an Egg that hurt (deploy / objective / arsenal; UI; followers). **Refuted as a complete explanation:** 10 FLOORS (FFS 8), the free for all and OG Red vs Blue (FFS 10) were native and were still dropped - for loop engine, look and missing hook | section 7.1 |
| The concepts that worked kept shooting / building / moving and used Verse only as plumbing | **Confirmed in direction, unproven in outcome.** The only project that survived the owner's review (OG BOX PVP) is the most native one, and 73.8 % of top-112 players are on such islands. But none of the owner's maps is established as a market success in the recovered notes (not found) | sections 0, 7.1 [list] |
| Collection sims are the honest exception: Verse-heavy but working, because the verbs are walking and interacting | **Confirmed**, with two additions. (1) The exception has a price list: custom UI art, economy code, small servers (4-8), frequent updates. (2) There are two more non-combat verbs with large proof: hide / role play with a hidden killer (Murder Mystery 103K a day) and proximity-voice hang-outs (MIC UP 42K a day, 66.8 min) [api] | sections 0, 1.5 |

---

## 10. (i) The one-sentence test

**The sentence:** *"It's `<a format the friend already plays>`, but `<one change he can see in the first 30 seconds>`."*
For a sim the title itself is the sentence: *"`<verb>` `<thing>` (to `<get what>`)"*.

**Rules (all must hold):**
1. The format is one of the words players already search and click: of the 112 most-played islands, **90** carry a
   known format word in the title (1v1, box, zone wars, pillars, FFA, red vs blue, parkour, tycoon, hide and seek,
   prop hunt, gun game, scrims, realistics, piece control, only up, bed wars ...) and **13** are an imperative verb
   phrase (STEAL THE BRAINROT, GROW THE BRAINROT, THROW FOOD FOR ANIMALS, BREAK THE MOUNTAIN, BUILD A HOUSE ...);
   together 101 of 112 [list; my regex]. The owner's own data: risers are "known format + one new title word"
   [owner:fortnite-market-research.md].
2. Exactly one "but". No "and", no second clause.
3. Every verb in the sentence is in section 1 (shoot, build, edit, run, jump, drive, hide, carry, steal, collect,
   press, fish, talk).
4. The change is visible: a thing in the world or a rule the first round shows - not a system (ranks, quests,
   currencies, seasons are never the "but").
5. A 14-year-old could say it in a voice chat without explaining a word; at most 15 words.

**Why a concept that cannot be said this way fails:**
- Discovery is a title and a thumbnail. A player decides on two or three words; the leaders' titles ARE the sentence.
  The Pillars leader's whole pitch is five lines and its strongest clone's tagline is one ("Build Or Launch Yourself To
  Enemy Pillars! Don't Fall!") [owner:fortnite-market-research.md].
- If the "but" needs a second sentence, it is a system, and systems are what scored C2 = 0 above. FRONTLINE needed
  HOW TO WIN cards after "nobody gets it" [owner:MEMORY.md].
- If the format half is missing, the player has no matchmaking instinct (what do I do in the first five seconds?),
  and the platform has no native frame for it - the sentence test is a 10-second version of the fit score.
- The owner decides fast once the idea is that short [skill:owner-preferences.md].

**Five good**
| Sentence | Why it passes |
|---|---|
| "It's box fights, but the whole lobby is in one cardboard box." | format + one visible thing; all native (OG BOX PVP) |
| "It's box fights, but every round you flip three cards and that's your loadout." | format + visible rule; verb unchanged |
| "It's Red vs Blue, but you win by shooting a giant ball into their goal." | format + one object; shooting stays shooting |
| "It's Pillars, but everyone only gets snipers." | the pattern of a live riser (INFINITE PILLARS SNIPER, 4,452 players now [list]) |
| "Steal eggs from other bases and hatch them." | sim form: verb + thing + reward; walk, carry, interact |

**Five bad**
| Sentence | Why it fails |
|---|---|
| "It's a football game with ranked queues, a hub, practice mode and special moves." | no known Fortnite format, four systems, verb not native (this was Insane Football) |
| "It's a tactical first-person frontline shooter where teams push sectors and redeploy from HQ." | every noun needs explaining; the "but" is a system (FRONTLINE: "nobody gets it") |
| "It's a card game where you build a deck and duel other players turn by turn." | no native verb, no Fortnite format |
| "It's an ASMR parkour with satisfying sounds." | names a format, but the "but" cannot be seen in a thumbnail or in the first 30 seconds as stated; "ASMR" in the title tops out at 53 players now [list]. It has to become a visible thing ("... but every block is a keyboard key that clicks") - and that needs the parkour look studies |
| "It's a free for all with ledges, a vault, music buttons, a crosshair picker and a leaderboard podium." | format without a "but": a list of features is not a change. This is the free for all that was deleted |

---

## 11. Sources

**Owner and skill files (all under S = /tmp/claude-0/-home-user-TTrading-Dashboard/4b9ff467-fe16-501c-9436-d939c3964d01/scratchpad):**
`S/fn_skill/data/memory/MEMORY.md` (index of all 90 notes), `og-rvb-build.md`, `og-box-pvp-build.md`,
`fortnite-market-research.md`, `fortnite-data-api.md`, `frontline-arsenal-v3.md`, `uefn-og-movement-settings.md`,
`uefn-low-quality-lods.md`, `bse-roblox-references.md`; `S/fn_skill/other_files/.../BOX_Source/BX_NOTES.md`,
`SPEC.md`, `verse/*.verse`, `OG_Source/OGRVB_SPEC.md`, `OG_Source/systems/SYSTEMS_NOTES.md.PARTIAL`,
`V1_Source/SPEC.md`; skill references [[owner-preferences]], [[genre-recipes]],
[[boxfight-abilities-performance]], [[simulator-design]], `mcp-editor-workflow` (PC-only), the fragments of
[[verse-gotchas]], [[devices-and-assets]], [[device-cookbook]], `library/own_projects.md`; agent summaries
`S/fn_skill/data/subagent_reports/05_*, 07_*, 13_*, 15_*, 16_*, 17_*`; `S/fn_skill/timeline.md`,
`user_messages.md`, `assistant_messages.md`, `raw/full_tool_log.md` (#580: excerpts of three notes that otherwise
exist only on the owner's PC).

**Web keys (Epic documentation unless stated; read 2026-11-30; `*` = search summary only):**
- `island-settings` dev.epicgames.com/documentation/en-us/fortnite/island-settings-in-unreal-editor-for-fortnite
- `memory` .../fortnite/memory-management-in-unreal-editor-for-fortnite
- `persist` .../fortnite/using-persistable-data-in-verse
- `rn-37.40`, `rn-39.00` (2025-11-29), `rn-40.00` (2026-03-19), `rn-41.00` (June 2026), `rn-42.00` (2026-08-20),
  `rn-43.00` (2026-11-01): .../fortnite/<version>-fortnite-ecosystem-updates-and-release-notes
- `physics-start` .../uefn/getting-started-with-physics ; `soccer*` .../fortnite/make-a-soccer-game
- `movement` .../fortnite/player-movements-in-fortnite-creative ; `pm-device` .../fortnite/using-player-movement-devices
- `devices-api` .../fortnite/verse-api/fortnitedotcom/devices (206 device classes) ; `devices-start`
  .../fortnite/getting-started-with-devices-in-fortnite
- `ball` .../fortnite/using-ball-spawner-devices-in-fortnite-creative ; `fishing`
  .../fortnite/using-fishing-zone-devices-in-fortnite-creative ; `skilled`
  .../fortnite/using-skilled-interaction-devices-in-fortnite-creative ; `vote`
  .../fortnite/verse-api/fortnitedotcom/devices/vote_group_device
- `fp-cam` .../fortnite/using-first-person-camera-devices-in-fortnite-creative ; `fp-news*`
  create.fortnite.com/news/fortnite-first-person-now-available-as-an-experimental-feature-in-uefn-and-creative
- `iit` .../fortnite/in-island-transactions-overview-in-fortnite
- `scenegraph-issues` .../fortnite/scene-graph-known-issues-in-fortnite (updated for 42.00)
- `moderation` .../fortnite-creative/island-moderation-tips-and-faqs-in-fortnite-creative
- `rules*` legal.epicgames.com/fortnite/developer-rules and its change log (login wall; not read)
- `proximity*` create.fortnite.com/news/introducing-proximity-chat-... ; `devprogram*`
  .../fortnite/fortnite-developer-program ; `npc*` .../uefn/twdu-configuring-walker-npcs-... and Epic forum threads
  on NPC caps (anecdotal) ; `build-hp*` gamerevolution.com, gamewith.net (third party, patch dependent)

## 12. Gaps (named, not filled)
1. The Fortnite Developer Rules text itself (login wall): rule numbers and exact wording for gambling, cosmetics, XP,
   copying and transactions were not read; the lines in section 5 are from summaries and from Epic's documentation.
2. Outcomes of the owner's published islands: not in the recovered notes. "Illegal Soccer" (19 players a day) and two
   "Break and Steal an Egg" islands (10 a day each) exist under creator codes that his notes do not mention.
3. Movement and weapon base numbers (walk / sprint speed in cm/s, jump height, build-piece health for the current
   season): not in Epic's pages; third-party values disagree.
4. Device option pages that rendered empty (Prop-O-Matic Manager, Real Time Clock, the device index) and questions
   left open: does the Vote Group device draw its own UI; do vehicles push the Ball Spawner ball; is there a text-entry
   widget; the real NPC cap per island.
5. The genre "best found" figures for fishing, tower defence, card and manager come from a snapshot covering 19 % of
   all islands; re-run `fn.py find` when the snapshot is complete.
