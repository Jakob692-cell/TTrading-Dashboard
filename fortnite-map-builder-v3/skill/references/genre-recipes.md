# Genre recipes

Built from the device inventory of 39 library maps with level data (`library/map_catalog.md` has the
full counts, per-map notes and Drive IDs) plus lessons from the owner's own projects. Counts are
typical (median) per map. Device names are the class names you see in `ListDeviceAssets`.

**This is an inventory of what library maps contain, not a to-do list.** Counts of HUD messages and "Verse worth
adding" lines describe what someone built once; they are not targets. What goes on the screen is decided by gate 4
(`design-gates.md`, `hud-native.md`, `hud-budget.md`), and the format's leaders are in `formats/<format>.md`.

Every map, whatever the genre, has: 1 `Device_ExperienceSettings_V2_UEFN` (island settings), player
spawners (`BP_Creative_Player_Spawner_Prop`), mutator volumes for lobby rules, barriers to gate areas,
HUD messages, and usually an `Device_EliminationManager_V3` + `Device_Accolades_V2` (XP). Decide team
setup in Island Settings first: Fortnite's teams and respawn timer are the source of truth
(`verse-gotchas.md`, `devices-and-assets.md`).

Grid: build tile 512 cm, wall height 384 cm. Most competitive maps snap everything to it.

---

## Zone wars (storm + rounds, builds on)
Loop: spawn on pads -> moving storm over several phases -> last player/team wins the round -> rounds
to N points. Plain OG zone wars was once rejected as "exists a thousand times"; pitch it only with a
fresh, readable hook (`owner-preferences.md`).
- Devices: spawners ~30 (per team clusters), `StormControllerAdvanced_V2` 1 + `StormBeaconAdvanced_V2`
  ~5 (one per phase), item granters ~5 (round loadout), class selector/designer ~15 (team/loadout
  per round), teleporters ~15 (lobby -> zone), weapon mod benches, HUD messages ~12, timed objective /
  player counter for round state, tracker for stats.
- World: open terrain or a POI chunk; storm path must keep fights in mid-size areas; spread loot
  containers if not loadout-based.
- Verse seen in library maps: ranked/points with persistence, kill-streak display, speed rounds, moving spawn
  pads, FNCS-style points (don't use FNCS branding). Any display among these passes gate 4 first; streaks read
  better as an Accolade or a feed line than as a permanent counter (`hud-native.md` section 2).
- Library: ForeverZW, Scrims, SoloZoneWarsEndGame_, duolategame / endgameduozw (PBWA building kit),
  zonewars1v14v4, Euphoriax "Infinite Zonewars" (moving pads, instant respawn).

## Box fights / box PvP
**Read `boxfight-abilities-performance.md` first** - the proven 7x7x2 recipe (spawn cages, storm clock, roof-cone
blockers, round settings, ability system, performance) from the BoxPvPTemplate teardown.
Loop: players fight inside closed boxes; round reset rebuilds the box; often several arenas with a
lobby and arena assignment.
- Devices: teleporters ~16 (box to box / lobby), barriers ~40 (box walls/gates), triggers (many),
  item granters ~11, billboards ~11 (scores), timers ~2, class selector + designer ~11,
  player references (podiums), movement modulators, item remover, conditional buttons.
- World: box shells from PBWA/brick wall kits on the 512 grid; a lobby with voting/menu.
- Verse: arena manager (assign/recycle arenas), ability library (powers on buttons/guns), menu manager,
  loadout voting, rank.
- Library: InfiniteBoxFights, REALBOX, MinigamesBOXPVP, boxpvp1_food_fight, BoxPvPTemplate (nested in
  `mapacademy boxpvp`), Map Academy ability modules (study only).

## 1v1 / build fights
Loop: two players, fixed loadout, fight, builds reset, repeat; often a pre-lobby and several arenas.
- Devices: explosive barrels ~8 (build reset), spawners ~4, item containers ~24 (loadout chests),
  teleporters ~8, triggers ~7, barriers ~6, class selector/designer ~3, switches, buttons, phone booth,
  mod bench, save point, matchmaking portal.
- World: small arenas (100-900 actors), mirrored, lobby with settings buttons.
- Verse: instant respawn, build reset, HP buttons, prop hide - all tiny.
- Library: 1v1map_prelobby, AllinOne1v1, realistic1v1, commission3_build_1v1, Aimbot1v1, clix 1v1
  (streamer name - don't reuse the branding).

## Gun game / one shot
Loop: each elimination gives the next weapon tier; first to finish the ladder wins. One-shot variant:
every hit kills.
- Devices: spawners ~18 spread over the area, item granters ~25 (one per tier) or class designers per
  tier, HUD messages, score manager, game end, elimination manager, accolades; bounce props
  (hop flowers, tire bouncers, air vents) for movement; RNG device for random ladders.
- World: one POI-sized area (Tilted, Greasy Grove, a yacht) with lots of sight-line breaks.
- Verse: ladder manager (grant next weapon on elimination, end at last tier), one-shot damage, kill-
  streak UI, instant respawn, rank. Himez/Frozen Pawn gun-game sources show random and fixed ladders.
- Library: Gungametemplate (device-only), Yacht_GunGame2, greasygrove/tilted one-shot, one shoot sniper.

## Red vs Blue / TDM
Loop: two teams, big prop-built level, loadouts from vending machines/chests, team score to win.
- Devices: vending machines ~77, chests ~240, spawners ~36, movement modulators ~26, billboards ~23,
  barriers ~20, conditional buttons ~16 (doors/shops), class designer ~7, HUD messages, mod benches,
  mounted turrets, item spawners, save points, air vents, grind rails, fixed-point camera.
- World: 2,300-3,400 actors of obstacle-course/agency kits; mirrored halves.
- Verse seen: kill counter + team score display, persistent rank + progress bar. The team score is native (Island
  Setting `Show Top Center Score HUD` with a score goal, `hud-native.md`); a Verse score display repeats it. Rank
  only when the owner asks for it (Stat Creator shows it natively).
- Library: Redvblue / red / SuperpowerRedvsblueTDM / Darth Vader variant are the SAME level
  (PrisonerVSCops.umap) - one study is enough; drop the film characters. battlefield, rvb_zb.
- Owner's current RvB project: OG RED VS BLUE (no OG movement system - owner decision).

## Pit / FFA
Loop: free-for-all in a central pit, weapons from spawners around the ring, respawn fast, leaderboard.
- Devices: item spawners around the ring (~125 in BasicPit), triggers + billboards (UI pickers like
  the crosshair system), spawners ~13, barriers ~10, mutator volumes, timers, explosive barrels,
  grind rails; score manager + player references for a podium leaderboard.
- Packs: `PitFFA_pack` T3D device packs (weapon wall, vault, crosshair picker, sky lobby,
  leaderboard, lobby UI) - paste them with `t3d-prefabs.md`; several need a Verse device or
  replacement materials first (pack table there).
- Verse: crosshair system (library version is per-team, rewrite it per-player for FFA), leaderboard
  manager (sorts score manager values into player references), lucky/spinner wheel, elimination VFX,
  keypad UI.
- Set Island Settings teams to individual (FFA), short respawn, and handle the sky-lobby drop.
- Library: BasicPit, gogoated (hero-select FFA), PitFFA pack.

## Obby / parkour
Loop: stages with a checkpoint each; falling = back to checkpoint; progress persists.
- Devices: per stage 1 `Prop_PlayerCheckpoint_V2` + 1 collectible (~150 each), damage volumes ~73
  (kill floors), barriers, buttons (skip stage/shop), signal remote manager, tracker, score manager,
  HUD message, accolades.
- World: stage-based, 3,000-7,400 actors (every stage prop is its own actor) - watch memory and
  streaming; group stages in folders; generate stage layouts with a script.
- Verse: daily gift, cosmetic shop with persistence, back-to-checkpoint, stage skip.
- Library: obby150parkour (= sehaj150levels, identical), easyparkourindefault, ihatethisgameobby.

## Tycoon
Loop: claim a plot, buy droppers/upgrades with a currency, income ticks, rebirth multiplies.
- Devices: buttons / conditional buttons as buy pads, item granters, vending machines, HUD messages,
  trigger volumes for plot claim, prop movers/animated props for droppers, tracker.
- Loop, pacing, onboarding and shop rules for tycoon/simulator/steal maps: `simulator-design.md`;
  the look: `roblox-look.md`.
- Verse does the economy (costs, income/s, rebirth, offline earnings, persistence) - use the
  `roblox-simulator-economy` skill's cost-curve maths and translate to Verse.
- Library: TycoonPackV1 (VFX/material/texture pack: coin values, buy/claim icons, hammers),
  Map Academy Premium Tycoon (resource framework, plots, pets, rebirth) and Frozen Pawn Tycoon
  assets - study only. Owner's own tycoon: COMET CREW (makemerichdaddy), GDD/econ sim in CC_Source.

## Minigames / other
- Free build vs bot (`FreeBuildBOT` pack): a floor prop teleported to random grid offsets
  (512 cm sideways, 384 cm height steps) each time the NPC spawner's bot is eliminated - a compact
  example of `creative_prop.TeleportTo` + `npc_spawner_device`.
- Color switch, zombie waves (Zombie_Apocalypse, Map Academy zombies: wave manager, buyable doors,
  perks, mystery box), weapons UI system, powers wheel (PowersWheelAssets).
- mcdonald1 uses a real brand - study the mechanics only.

## Choosing a starting point
1. Device-only template close to the genre (e.g. Gungametemplate) -> study its wiring with
   `ListEventBindings` after opening it as its own project, then rebuild in the new island.
2. T3D packs for self-contained systems (lobbies, pickers, leaderboards).
3. Verse systems: read the library code to understand the design, then write a fresh implementation
   (licences on most third-party code forbid redistribution).
