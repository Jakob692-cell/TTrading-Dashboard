# Box fights, ability systems, performance - proven patterns

Learned from a teardown of Map Academy's BoxPvPTemplate (full notes: `library/boxpvp_template_analysis.md`, raw data in
`MyProject_Iwl8...\BOX_Source\template_analysis\dump.json` + `t3d\`) and the genre leaders on fortnite.gg (2026-11-29).
Techniques are described in our own words; the template's Verse is not to be copied.

## 1. Box-fight core (what makes the genre work)
- Arena: 7 x 7 build tiles x 2 storeys (35.84 x 35.84 x 7.68 m), closed, indestructible, empty floor. 12-16 players FFA.
- Each player = own team (FFA through 16 teams) so team-filtered classic devices work per player.
- **Spawn cage instead of a freeze**: one Barrier device per spawn pad, ZoneShape Hollow Box, 1 x 1 x 3 tiles, bottom
  50 cm below the floor (reaches through floor and ceiling), Enabled during Gameplay only, Block Weapon Fire on,
  Collide with Camera on, Shrink-to-allow-building off. The player can move, aim and pre-build inside his cell but can't
  leave or shoot. Open with one Verse `Disable()` over all cages after the countdown (Verse restarts every round, so a
  plain `Sleep(N)` from OnBegin is enough).
- Countdown 5 s with a Timer device as display only ("Game Starts In"); first shot <= 5 s after spawn.
- **Storm as the round clock**: storm closes to the centre (Basic: radius 30 -> 0, wait 20 s, shrink 120 s, 10 %) and the
  round time limit stays unlimited -> no draws, campers get pushed. A random end position (Advanced storm + Verse) adds
  variety.
- SpawnLimit 1 -> spectate; last team standing ends the round; Slow-Mo on round end, round score 5 s, winner 0 s
  (keep the gap < ~10 s).
- Round change clears builds (Island Settings: keep player builds = off) - no explosive barrels needed for the reset.
- Siphon on elimination, identical loadout for everyone, materials capped (500), infinite durability, nameplates off,
  killfeed on, join-in-progress -> next round, many rounds (100), winner = most round wins.
- Server fill: matchmaking from 1 player, short queue, AutoStart ~15 s, force start at max players + 5 s, backfill on.

## 2. Arena construction tricks
- Build the arena from REAL indestructible build pieces registered on the structural grid (floor tiles, solid walls;
  `bCanBeDamaged false`, `ForciblyStructurallySupported`, `RegisterWithStructuralGrid`): player builds snap and stay
  supported, edge slots are occupied. Ceiling tiles upside down (beams inside).
- **Cone / out-of-box blocker**: 81 indestructible roof pieces (`PBWA_W1_RoofC_C`) 12 cm above the ceiling in a 9 x 9 grid
  (every ceiling cell + one ring outside the walls). They occupy the roof/cone slot of every grid cell above the box, so
  players can't place cones against/through the ceiling or build over the box edge. Invisible from inside.
  (Effect inferred from placement/flags - verify in a client the first time.)
- Own-look arenas (e.g. our cardboard box) can keep custom meshes for the visuals and add the real pieces / roof blockers
  hidden behind them where building must be stopped. If the blockers sit within a few cm of the own ceiling's underside,
  their edges z-fight through it on the client (owner saw thin diamond lines): set them `hidden in game` (collision kept).
- Minimap: a Map Controller device at the arena centre (capture box ~ arena + 1 tile, height 1 storey so the roof is
  not captured, FullFrameMinimap on) -> players see the whole box and where the storm goes. Its MCP option calls throw
  "CurrentMinigame ... ActivateOrDeactivateForAll" in the editor world but apply - read back instead of retrying.
- Advanced storm with beacons: the FIRST shrink uses beacon 1's resize time (towards beacon 2's circle). A short
  phase-1 resize (1 s) makes the first zone "jump" - give every phase a real resize time (15-20 s).

## 1b. Random loadout (OG BOX PVP, 2026-11-29)
- "Random loadout" box fights: per slot one Item Granter holding the whole pool (Grant = Current Item), Verse
  `GrantItemIndex(Agent, i)` with a random index; the first slot's granter does Clear Inventory, the others Keep All;
  a second granter set with the Legendary versions (same order) for winner/rank rewards. One shared draw per round
  keeps it fair. Do not print the weapon names on the HUD: the quickbar already shows them, with the rarity colour
  (an extra kit line was one of the six custom lines the owner's v3 critique was about). Ch1/Ch2 WIDs: dump `/Game/Athena/Items/Weapons` from the
  asset registry (paths are in sub-folders) and check `item_name`; rarity suffix VR = Epic, SR = Legendary.
- Popular Ch1/Ch2 pool used: shotguns Pump/Tac/Heavy/Double Barrel/Combat/Charge/Lever; ARs SCAR/Burst/Heavy/
  Infantry/Tactical AR/Suppressed/Scoped; wildcard Tac/Compact/Suppressed/Rapid Fire/Ch2 SMG, Hand Cannon, Bolt,
  Hunting Rifle, Heavy Sniper. Leave out drum shotgun and launchers (infinite ammo makes them oppressive).
- Barrier look options (BarrierMaterial): Blue Force Field (`M_Barrier_BoundsTranslucent_Blue_Inst`, genre standard),
  Red Force Field, Sky Blue, Transparent, Transparent red, Black, Glossy black, Stone, Brick, Diamond plate, Fog,
  Invisible. Colour/opacity are fixed in the material.

## 3. Ability system architecture (reusable recipe)
- **Assignment**: each round every player gets a random unused class 1..16 (Class Selector = class N + team N); the class
  number is the key for abilities, perks and HUD. A class-specific HUD widget (HUD Message device with a UMG widget) shows
  the player's ability; spectators get the HUD of the player they watch (1 s loop).
- **One button for all abilities**: everyone carries the Signal Remote (`AGID_Creative_HandheldSignalRemoteD`, Signal
  Remote Manager). Primary/secondary fire -> manager fires 16 triggers filtered by Activating Class -> only the owner's
  trigger reports -> Verse maps class -> ability id -> calls that ability's method.
- **Ability device** (one Verse device per ability): @editables for every device it uses (VFX spawner, audio player,
  cinematic, barrier, mutator, teleporter, explosive, prop), tunables (duration, cooldown), a cooldown unit
  (Timer with duration = cooldown + flag, shared "On Cooldown" HUD message). Flow: check cooldown -> start timer ->
  bring effect devices in / enable -> Sleep(duration) -> park them again.
- **Passive perks**: a few seconds after spawn check the class, then subscribe to character events (damaged, crouched,
  jumped, sprinted, DBNO) or grant a powerup once (speed, damage, life steal, crouch heal, jump breaks builds, second
  life, wall hack, invisibility with a card, one-shot pickaxe, double pump).
- **Weapon abilities**: a Conditional Button keyed on the weapon item = "is holding the weapon"; on damage events check
  whether the attacker holds it, apply the effect (freeze, explode, transform, push/pull, send to separate arena).
  Cooldown = Item Remover takes the weapon, a Granter returns it after X s.
- **Build-eraser explosive**: Explosive device, blast radius 10 tiles (whole box) or 1-2 tiles at the player,
  structure damage 5000, player damage 0, damage indestructible off, invisible, no collision/audio/VFX, reset 0.1 s.
- Examples that fit this frame: aimbot (third-person controls device), freeze nearest (prop + stasis), teleport
  forward/behind/swap (teleporters), time travel (stored position), separate 1v1 arena (teleporters + own storm), slow
  motion (cinematic), clones (player reference), flood (water device), cage (prop + barrier), damage/heal zone, NPCs.
- **Do better than the template**: subscribe to events ONCE in OnBegin (the template re-subscribed on every press ->
  N calls after N presses), cooldown per player (weak_map) not per device, refill/shuffle the class pool instead of
  shrinking it forever, don't subscribe both Damaged and DamagedShield for the same effect, no `Sleep(0)` follow loops,
  no hard-coded arena coordinates.
- Market reality: ability box-fight islands have ~0 players (best peaks 217 / 189 / 61); the leaders are plain box pvp
  (hive BOX PVP 10.7K now, 23 min, D1 33 %, D7 18 %; MEME / TROLL / MINIGAME BOX PVP). Abilities are seasoning for a
  mode or an event, not the core.

## 4. Performance rules (why it doesn't lag)
- Small closed arena (short sight lines), 12-16 players.
- Event-driven Verse (spawned, timer success, remote signal, character events); at most one slow loop (>= 0.5-1 s) in
  the core.
- **Park, don't spawn**: every effect prop/device stands once in a hidden storage area far outside the arena (invisible,
  no collision) and is moved in with `TeleportTo`/`MoveTo` and parked again; no runtime SpawnProp churn.
- VFX, audio, cinematics only on demand; HUD through HUD Message widgets / text updates only on change, not rebuilt.
- Fortnite systems do the heavy lifting (round end, storm, scoreboard, spectating).
- Costly patterns to avoid: hundreds of devices per arena with active scripts, many Verse devices each looping in
  OnBegin, `Sleep(0)`/`Sleep(0.01)` loops that TeleportTo every frame, subscriptions added per use (leaks),
  large module-level arrays indexed in loops (see verse-gotchas.md).
- Editor tidiness that scales: device "shelves" in a storage area separated by disabled barriers + billboards and
  matching outliner folders.

## 5. Success rules for round-based PvP (do X because Y)
- First shot <= 5 s after spawn, because players came to fight.
- Force the end with the storm, because campers otherwise stretch rounds.
- Keep the between-round gap < ~10 s, because eliminated players leave during long waits.
- Identical start for everyone (own cell, same loadout and mats, siphon, indestructible arena, no shooting in the cage),
  because players then blame themselves for losses and requeue.
- New situation every round (random spawn; optionally random class/perk), because that creates "one more round".
- Visible/audible feedback (killfeed, elimination sound for the killer, slow-mo, XP toast via Accolades), because
  rewards must be felt - all native or device-driven, no extra HUD line (gate 4 in `design-gates.md`).
- Onboarding without menus: join -> <= 15 s auto start -> own cell + "Game Starts In 5" -> fight.
- Session hooks: many rounds, standing on the scoreboard, saved elims/wins and a winner reward (the leader has them).
- Let spectators understand what they watch, so they stay for the next round.
- Fill servers fast (matchmaking from 1, backfill, join-in-progress next round, social joining).
