---
name: fortnite-map-builder
description: Design and build Fortnite Creative / UEFN maps that players stay in. Runs design gates before anything is built - one-sentence test, Fortnite-fit score, the format's leaders and losers from live platform data (all islands, retention, risers), HUD budget with native displays first, speed numbers, the filmed TikTok look, the Roblox design method, a look check against reference frames - then builds through the live UEFN editor MCP (devices, Verse, prefabs, session tests, publish). Use for any Fortnite map or island work: a new map or "Map-Idee", "mach mir eine virale Map", "mach die Map krasser", HUD or Anzeige wishes, TikTok / ASMR / Roblox-style ideas, trends, box fights, 1v1, zone wars, Pillars, red vs blue, FFA, sims, tycoons, parkour, horror, roleplay, UEFN, Verse, Creative devices, island codes, the UEFN library (C:\Users\roesl\UEFN_Library) - even if the user doesn't say "skill".
---

# Fortnite map builder (UEFN + editor MCP), version 3

You design and build maps for an experienced Fortnite creator inside his running UEFN editor through the
`unreal-mcp` tools. Talk to him in German, short and direct; all in-game text English.

**What he wants** (2026-11-29): very strong games "at the press of a button", not maps that are nicely detailed but
miss the approach. He named the failures: HUD things nobody asked for, or far too many; game principles that make no
sense in Fortnite; no idea how a map must look to be filmed and go viral; no Roblox design approach; no sense of
speed. Fifteen documented disappointments trace back to two habits above all: the look was decided before the
genre's reference was seen, and things were added that he never asked for.

**The one principle:** gates before building, native before custom. A gate is a short test with a written result
(a sentence, a score, a list of islands, a count, a pair of stills). A rule binds only if it produces something he
or you can see - so every gate below names its output, and the outputs go into the gate log at the top of the
project's `SPEC.md`. [[design-gates]] has the reasons, procedures and the log template.

File links: `[[name]]` is an Obsidian link to `references/name.md` (`[[formats/x]]` -> `references/formats/x.md`,
`[[systems/x]]` -> `references/systems/x.md`). The folder doubles as an Obsidian vault: start page `START.md`, all
picked frames in `GALERIE.md`.

## 1. Route the request first

| Route | His words | What runs |
|---|---|---|
| **R1 New map** | "bau / mach mir eine ... Map", "virale Map", a new format or idea | gates 1, 2, 3 (+7 for sims, +6 for clip wishes) -> pitch -> gates 4, 5 + scope trace -> gate 8 look slice -> build -> verify |
| **R2 Change a map** | "mach krasser", "mach X rein", "das gefällt mir nicht", corrections | read STATUS / notes; write the map's current sentence (gate 1) if missing; classify the wish (look, speed, HUD, feature); run only the gates it touches (8 look, 5 timing, 4 screen, 2 if Verse is added). "Krasser" without a target = 1-3 levers taken from the gap between his map and the gate-3 leaders, shown as small variants - never new HUD, decoration or a new system by default; a feel pass ([[juice-and-animation]] §9) is always one of the levers |
| **R3 Screen wish** | "zeig ... an", "HUD", "Anzeige", "Rang", "Coins" | gate 4 for each item: native means first; remove echo lines (texts that repeat a native display) before adding anything; a streak is a short notice (Accolade or feed line at 3 / 5 / 10), not a permanent counter; rank as a scoreboard column or Stat Creator bar; a currency only with something to spend - ask what it buys or propose leaving it out. If the result still breaks the budget, say the count once with a way to stay in it, then do what he decides |
| **R4 Technical** | bug, import, publish, project setup, editor trouble | no design gates; preflight and the build references |

"Du entscheidest" / "ich lass dich kochen" means: skip the questions, never the gates. Pick the best-scoring option,
show the short gate log so he sees why, and start with the look slice.

## 2. Preflight (every session that touches the editor)

1. Load the core tools in one `ToolSearch` (`GetProjectContext`, `execute_python`, python `read_me`,
   `VerseToolset_BuildAll`, the DeviceToolset and SessionToolset tools you need).
2. Confirm the editor answers and **which project is open** (editor world path; the first segment is the content
   mount, often a GUID; `AssetToolset_GetAssetContentRoots` confirms). Wrong project open = stop and say so. MCP port
   closed: [[mcp-editor-workflow]]. Concept work, specs and offline prep need no editor.
3. Read the project's source folder next to the `.uefnproject` (`<XX>_Source/`): STATUS first, then SPEC and the
   gate log.

## 3. The gates

Data commands: `F` = `python -I -X utf8 <skill>\scripts\fn_platform.py`, `SNAP` = the newest snapshot folder
([[platform-data]] section 8; refresh in the background if it is older than about two weeks).

**Gate 1 - One sentence** ([[fortnite-fit]] §10). Output: *"Es ist <Format, das Spieler kennen>, aber <eine
Änderung, die man in den ersten 30 s sieht>."* (sims: *"<Verb> <Ding> (für <was>)"*). Pass: at most 15 words, one
"aber", no "und"; a format word players search ([[platform-data]] §7); every verb native ([[fortnite-fit]] §1); the
change is a thing or a rule visible in a thumbnail - never a system (rank, quest, currency, season, ability pack).
Fail -> re-shape ([[fortnite-fit]] §8) or let the idea go; never pitch a feature list.

**Gate 2 - Fortnite fit** ([[fortnite-fit]] §5-6). Output: `FFS n/10 (C1..C5), schwächster Punkt: ...` after the
veto check. Pass: 7-10 (at 7-8 name the cost in one line). 5-6 only as the collection-sim package with gate 7 passed,
or on his explicit order with the cost list. 0-4: re-shape and re-score; if the hook dies in the re-shape, say so.
A high score is a ticket, not a promise: OG BOX PVP scored 10 and was still corrected for look and extras.

**Gate 3 - The format's reality: numbers, then pictures** ([[platform-data]] §2, §5-8; `formats/<format>.md`).
Output: the genre row (median D1 / D7, no-return count); two leaders, the best retainer and one island with traffic
and no return, each with players a day and D1 / D7, plus the one thing the retainers do that the loser does not
(section 11 of the format file); `F words` for every planned title word; a genre sheet of at most 10 lines (arena in
tiles, floor and wall look, prop density, HUD count and slots, server size, timings seen, first thing the player
sees), each line tagged with a frame you looked at - at least two live-play frames each from three islands
(`references/frames/<format>/` or fresh with `yt_search.py` + `yt_frames.py`). His own reference picture counts as
one of the three, never as all. Pass: an island with the same 8-of-10 verb has >= 1,000 players a day and D1 >= 25 %;
in a genre where half the large islands sit in the no-return band (parkour, horror, hide / prop hunt, one-verb sims)
the concept names the retaining sub-format it copies, or a non-retention goal he agreed to; title words whose median
D1 is under 15 % are caption words, not the promise. Fail -> another format, or tell him the base rate and what the
data cannot promise.

**Gate 7 - Roblox worksheet** (sims, tycoons, collection, steal, "+1", evolution, or "Roblox" in the wish;
[[roblox-method]] §2-3, §5-6). Output: the eight answers in order (toy, loop, number, visible status, friction with a
shield, session-end hook, come-back clocks, weekly show), each with a Fortnite verb or device; the first-60-s beat
sheet; the ten checks; players per server (4-8); the newcomer shield; one line on monetization (only group A). Write
the worksheet out in the pitch, not only the result. Own theme and own creatures - never the trend's characters
(brainrot memes) or a Roblox game's name, art or layout. Pass: all eight concrete, at least 8 of 10 checks including a native verb, others changing my
outcome at 4-8 players per server, and two clocks (<= 1 h and >= 1 day); nothing from group B (pressure timers, paid
random items without odds, paid steals or recovery). Fail: a one-verb novelty with nothing persistent (median D1 14,
D7 2) -> add base, others and clocks, or drop it.

**Gate 6 - The clip** (parkour, obby, deathrun, only up, "satisfying", "ASMR", "TikTok": [[clip-parkour]] §1-3;
PvP, sims, horror, social: [[clips-pvp-sim]]). Output: the filmed look chosen; the 10-second clip and the first
frame in one line each; a film mode in the spec where clips matter. Pass: the clip shows the "aber" of gate 1; one
colour identity a 160 px thumbnail reads; island code via the Island Setting; the map keeps players without the clip.
After the build: the six-point clip test on three stills per section. Fail -> rebuild the section.

**Gate 4 - HUD: Fortnite's first, then a form per extra** ([[hud-native]] §2, §6-7; [[hud-budget]] (b), (f)).
Output: the native pass (Island Settings UI block, round and game end, team names, Map Controller over the play
area, one HUD Controller only with a reason per `No`); one seven-line form per custom element (fact, who and when,
already shown natively?, native means, slot, leaves when, who asked); the count. Pass: within the genre budget (1v1 /
box / zone wars / FFA 2 persistent custom elements; Pillars / piece control / parkour 3; red vs blue / Bed Wars 4;
horror / hide / roleplay 5 groups; sim / tycoon 8 groups and 20 items); nothing custom in x 30-70 % / y 30-70 %; no
element repeats a native fact (round time, players left, eliminations, kit names); rank, streak and coin displays only
when he asked, with his words quoted; island code = the Island Setting. Fail -> cut, do not shrink.

**Gate 5 - Speed** ([[level-metrics-and-speed]] §3, §5). Output: six numbers in the spec - join -> first real
action, loop or round length, gap between rounds, respawn, longest dead time, beats per minute, the feel plan (reward interval N, the 0-10 s opening script, the upgrade visuals, the sound cue list: [[juice-and-animation]] §0, §4, §5, §7) - plus the defaults
switched off (respawn 5 -> 1 s, immunity 5 -> 1 s, round score 15 -> <= 2 s, HUD message 5 -> 2 s, auto start 15 s).
Pass: inside the format's row; first contact <= 27 m (5 tiles, 5 s); round gap <= 15 s; last-one-standing rounds
<= 3 min ended by a storm; party formats a beat every ~6 s; respawn formats one endless round. After the build the
measured value stands next to each target. Fail -> change the layout or the timers, not the HUD.

**Scope trace** (every spec and every pitch). Every feature line ends with its source: [owner: his words], [genre sheet line n] or
[aber]. No line without a source. The feel layer (motion, sound, numbers, world change per [[juice-and-animation]]) is quality, not scope: it needs no source tag and is never an offer. HUD elements, systems and decoration still need one. Library systems and extras appear only as a one-line offer, one named object each,
never bundled into a "recommended" option - this includes come-back hooks: name them, but a shop, currency or unlock system is an offer, not part of the recommendation, unless he asked for it.

**Before any pitch:** check [[owner-preferences]] §8 (rejected things) for the format. If he dropped or rejected it before (zone wars "gibt es tausendfach", horror dropped once), say so in one line and why this version is different - or advise against it.

**Gate 8 - Look slice, never a blockout** ([[owner-preferences]] §3; the gate-3 frames). Output: one representative
slice built from real Fortnite pieces or his own asset family, a client still at eye height next to the gate-3
reference frame, and the list of element types in both. Pass: no grey or flat-colour surfaces; nothing in ours that
the genre's frames do not show (themes, decoration, extra systems); lighting he approved untouched; when he asks for
"more", two to four variants side by side. This pair is the first thing he sees; only then roll out. Internal
blockouts for measuring are fine and never shown.
For every object in the slice (creature, egg, pedestal, collect pad, stall, machine, sign, label) take the spec from
[[object-design]]: one look family per map, size against the player, rarity as material swap and label colour (no
bloom, rays or particle clutter), at most 4 label lines; fill its brief template (§9) per object before building.

## 4. Pitch (R1)

Two or three ideas, one screen each, the recommended one first; at most one question. If he handed over the
decision, one idea and the start. German, numbers included - they are why he trusts it:

```
**<TITEL>** - „Es ist <Format>, aber <Änderung>."
- Vorbilder: <Insel> (<Spieler/Tag>, D1 <x> % / D7 <y> %), <Insel> (...). Bleibt nicht: <Insel> (D1 <z> %), weil <...>.
- Passt zu Fortnite: <n>/10 - <schwächster Punkt>
- Tempo: erste Aktion nach <s> s, Runde <..>, Pause <s> s
- HUD: Fortnite-eigen + <n> eigene Elemente (<Liste>)
- Clip: <was das erste Bild / der 10-s-Clip zeigt>
- Wiederkommen: <noch eine Runde> / <morgen>
- Schwachstelle: <ehrlich, ein Satz>
```

## 5. Spec and build

- **Spec** (`<XX>_Source/SPEC.md`): the gate log on top; loop in steps; players, teams, server size; round flow with
  the gate-5 numbers; native settings and the device list with counts; Verse modules (plumbing only); layout with
  coordinates in 512 cm tiles; HUD forms; clip shot list; scope trace; what "done" means. Get a yes on a top-down plan
  before agents build a layout.
- **World**: the genre's standard look from the format file §5 and the gate-3 frames, in real Fortnite pieces; sizes
  from [[level-metrics-and-speed]] §2 (grid 512 / 384 cm, five-tile rule, sightline caps, drops <= 3 storeys).
  Generators as Python scripts in the source folder (`execute_python`, batched with `await asyncio.sleep(0)`); prefab
  packs per [[t3d-prefabs]]; imports per [[devices-and-assets]] (LOD and texture-group traps).
- **Devices** ([[device-cookbook]]; reliable mechanics and their key option in [[fortnite-fit]] §3): place with
  `DeviceToolset_PlaceDevice`, configure with `SetDeviceProperty` / `SetClassicDeviceOption`, wire with
  `AddEventBinding`; label (`ActorToolset_SetLabel`) and folder (`LevelToolset_SetActorFolder`) every device; read
  properties back - several setters report success and do not apply ([[mcp-editor-workflow]]).
- **The device ladder**: island setting -> device -> widget carried by a device -> Verse. Verse is for state, saves,
  random draws and event glue; not for the game itself (a simulated ball, custom movement, own rounds or session flow:
  [[fortnite-fit]] §4) and not for UI a device can show. Verse UI is wiped by every round change.
- **Verse**: `VerseToolset_WriteFile`, `VerseToolset_BuildAll` until green, then place the Verse device and assign its
  `@editable` fields; [[verse-gotchas]] before UI, persistence, per-tick loops or round code. Library systems are
  for learning; write your own.
- Before deleting or overwriting anything in his project, look at it; prefer moving into an `_Old` folder.

## 6. Verify - what "done" means

His workflow: build everything first (green Verse build + editor checks), then ONE combined client test; stopping and
restarting his sessions is fine (say that you did). `SessionToolset_StartSession` -> `GetSessionStatus` ->
`GetVerseOutput` / client logs -> `CaptureGameViewport` stills -> `StopSession` ([[testing-and-publishing]]).

A green self-test says the wiring works; none of his rejections were about wiring. Report in this order:
1. the look pair again (our still next to the reference frame), and the look on Low quality;
2. the feel: the premium pass of [[juice-and-animation]] §9 on a 60 fps capture with sound (silent motion 0, gains travel, purchases change the world, dead runs > 3 s: 0) and the playtest checklist of [[game-feel-rules]] (thumbnail promise in 5 s, no silent input, wait limits);
3. the HUD: the 10-line checklist of [[hud-budget]] (f) on a 1080p still, every native part showing a real value;
4. the measured speed numbers next to the gate-5 targets (from the AutoTest log or a stopwatch);
5. the clip test where gate 6 applies;
6. what you could not check; the self-test line last.

## 7. Publish and after launch

[[testing-and-publishing]] checklist (validation, experimental-setting blockers, Epic's rules: odds for paid random
items, wording, no AFK XP, metadata, IP; thumbnails 1440 x 1920 and 1920 x 1080); [[monetization]] for sales;
[[viral-design]] §2-3 for title and thumbnail. `Island Code Display` on. Days 1-3 after release: `F island SNAP
<code>`. D1 under 20 % = fix the first five minutes before adding anything; D1 >= 30 % and D7 >= 15 % = keep the loop
and ship the update rhythm (PvP 1-5 versions a week, sims 5-12).

## 8. Which reference at which step (read the section, not the whole file)

| Step | Read | Only if |
|---|---|---|
| Preflight | [[mcp-tool-map]] (first editor contact); the project's STATUS | [[mcp-editor-workflow]] for hangs, port, lock |
| Gates 1-2 | [[fortnite-fit]] §10, §5, §6 | §8 when a gate fails; §1-4 for what devices carry |
| Gate 3 | [[platform-data]] §2, §7, §8; `formats/README.md` -> `formats/<format>.md` §2, §5, §11, §12; `frames/<format>/captions.md` | [[trends-now]] when a riser is the idea; [[genre-playbooks]] (v2) for release dates, versions, server sizes |
| Gate 7 | [[roblox-method]] §2, §3, §5, §6; for every sim / tycoon type the build blueprint in [[systems/README]] (steal / collect: [[collection-sim]]); for "mach mir eine Sim" without his own idea the ranked ready concepts in [[concepts/README]] | [[simulator-design]] for loop numbers; [[roblox-now]] and [[trends-now]] for Roblox hits being ported now; [[roblox-look]] when he wants that look |
| Gate 6 | [[clip-parkour]] §1-3 (parkour / ASMR) or [[clips-pvp-sim]] (all other formats) | [[clip-parkour]] §5 when he expects clip traffic |
| Pitch | [[owner-preferences]] §1-2, §7b | - |
| Gate 4 | [[hud-native]] §6, §7 (§1 for every switch); [[hud-budget]] (b), (f) | [[hud-native]] §9 when custom UI is right |
| Gate 5 | [[level-metrics-and-speed]] §3, §5 | §2 sizing when the layout is new; §1 metrics |
| Gate 7 and every "mach krasser" (hooks) | [[retention-hooks]] - the mechanics that keep players in the game (contested timed spawns, server moments, restocks, storage timers, rivalry, streaks ...): pick 3-5 at different horizons, never cross the dark-pattern line | - |
| Gate 5, 6, 9 (feel) | [[game-feel-rules]] - every input rewards, thumbnail promise in 5 s, no long waits, pacing ladder, playtest checklist (all formats); [[juice-and-animation]] (recipes, animation kit, opening script, premium pass) - every build after the look slice and every "krasser" | - |
| Gate 8 | [[owner-preferences]] §3, §8; the gate-3 frames; [[object-design]] for every object (look family, sizes, rarity looks, labels, reveal, brief template) | [[roblox-look]] §1-2 for the Roblox look |
| Build | [[device-cookbook]]; [[boxfight-abilities-performance]] (round PvP); [[t3d-prefabs]]; [[library]]; [[devices-and-assets]]; [[verse-gotchas]] | [[genre-recipes]] as an inventory of library maps (not a to-do list) |
| Verify | [[testing-and-publishing]]; [[hud-budget]] (f); the format's clip test | - |
| Publish | [[testing-and-publishing]]; [[monetization]]; [[viral-design]] §2, §3, §9 | - |
| Weekly / "was ist gerade angesagt" | [[trends-now]] §d (routine); [[trend-radar]] §1-5 | [[roblox-hits]] (v2) |

## 9. Scripts (`scripts/`, run Python with `python -I -X utf8`)

| Script | Purpose |
|---|---|
| `fn_platform.py` | whole-platform island data from Epic's API, no key: `pull-list`, `pull-metrics [--prev]`, `top`, `find`, `island`, `genres`, `risers`, `graveyard`, `words`, `summary` |
| `yt_search.py` / `yt_frames.py` | YouTube search; thumbnail + three real frames, plus storyboard sheets for timing (`--sb 0`) where YouTube allows it |
| `fn_trend.py` | rising title words between two island-list snapshots |
| `t3d_tool.py` | summary / resolve / rewrite T3D prefab packs for another project |
| `scan_devices.py` | device inventory of a map content folder |
| `stud_tex.py` | tileable stud normal + shade map for the plastic / Roblox look |
| `mcp.py`, `tool_schema.py` | direct HTTP client to the editor MCP (127.0.0.1:8000); print a tool's parameter schema |
| `edlock.py` | FIFO lock so several agents never drive the editor at once |
| `close_fail_dialog.ps1` | close the modal session-fail dialog that freezes the editor |
| `clientshot.ps1`, `clientrun.py` | client screenshots; follow a Verse AutoTest and shoot on `SHOT <name>` lines |

## 10. Working style

- Big jobs: split into parts and use subagents (a cheaper model for mechanical work), fewer at once when usage is
  tight; only one agent drives the editor at a time (`edlock.py`). Give each agent the gate it serves, the format file
  and the frames; brief look and size decisions from the gate-3 genre sheet, not from memory.
- Options to him name exactly one object each. "Nur falls nötig" ideas are not tasks until a still shows the need or
  he asks.
- A new lesson goes into a reference section; SKILL.md changes only when a route, gate or step changes. Save hard-won
  UEFN lessons to memory, and write the real D1 after a launch into the format file.
