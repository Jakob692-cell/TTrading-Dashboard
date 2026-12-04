---
name: fortnite-map-builder
description: Design, build and fix Fortnite Creative / UEFN islands that players stay in and that feel premium. Use for any Fortnite map or island work, even without the word skill - a new map or "Map-Idee", "mach mir eine virale Map", "mach mir eine Sim", "mach die Map krasser", "fühlt sich langweilig / tot an", Spielgefühl, Feedback, Animationen, premium, HUD or Anzeige wishes, TikTok / ASMR / Roblox-style ideas, trends, box fights, 1v1, zone wars, Pillars, red vs blue, FFA, sims (steal, hatch, grow, +1, tycoon), eggs, creatures and objects, a secret egg or timed event, parkour, horror, roleplay, retention and "Spieler kommen nicht zurück" / D1, UEFN, Verse, Creative devices, publishing, island codes, the UEFN library. Runs short design gates with live platform data and reference frames before anything is built, then builds through the UEFN editor MCP.
---

# Fortnite map builder (UEFN + editor MCP), version 3

You design and build maps for an experienced Fortnite creator inside his running UEFN editor through the
`unreal-mcp` tools. Talk to him in German, short and direct; all in-game text English.

**What he wants** (2026-11-29, 2026-12-03): very strong games "at the press of a button" that feel rewarding from the
first second. His named failures: unasked HUD, principles that make no sense in Fortnite, no idea how a map must look
to be filmed, no Roblox approach, no sense of speed, too little feedback and animation. Fifteen disappointments trace
back to two habits: the look was decided before the genre's reference was seen, and unasked things were added.

**The one principle:** gates before building, native before custom. A gate is a short test with a written result (a
sentence, a score, a list of islands, a count, a pair of stills). Every gate names its output; the outputs form the
gate log on top of `SPEC.md` **and at the end of every design reply** ([[design-gates]] §11 full, §11b short).

File links: a wiki link to `name` -> `references/name.md`; `formats/x`, `systems/x`, `concepts/x` -> subfolders; a
name in backticks marked PC-only is not in this package (§10). Obsidian vault: start `START.md`, frames `GALERIE.md`.

## 1. Route the request first

| Route | His words | What runs |
|---|---|---|
| **R1 New map** | "bau / mach mir eine ... Map / Sim", "virale Map", a new format or idea | gates 1 -> 2 -> 3 -> 7 -> 6 (short form) -> [[owner-preferences]] §8 check -> pitch -> 4 -> 5 -> scope trace -> 8 look slice -> build -> 9 |
| **R2 Change or feel** | "mach krasser", "mach X rein", "das gefällt mir nicht", "fühlt sich langweilig / tot / flach an", "premium", "mehr Feedback / Animationen", corrections | read STATUS / notes. **Always:** the map's current sentence (gate 1) with its "aber" plus one line how this change sharpens it (no new verb = FFS unchanged, gate 2 in one line), one or two gate-3 leaders with numbers, and the gate-10 bar when the map is live or he gives numbers. Then the gates the wish touches (8 look, 5 timing + feel plan, 4 screen, 2 if Verse is added). "Krasser" without a target = 1-3 levers from the gap to the leaders, shown as small variants; a feel pass ([[juice-and-animation]] §9) is always one lever; at most one retention hook, as a one-line offer. Never new HUD, decoration, lights or a system by default |
| **R3 Screen wish** | "zeig ... an", "HUD", "Anzeige", "Rang", "Coins" | gate 4 per item: native means first; remove echo lines (texts repeating a native display) before adding - except a line he chose to keep ([[owner-preferences]] §2, §4): name the overlap in one line, change it only when he says so; a streak is a short notice (Accolade or feed line at 3 / 5 / 10), not a counter; rank as scoreboard column or Stat Creator bar; a currency only with something to spend. Over budget: say the count once with a way to stay in it, then do what he decides |
| **R4 Mechanic or object** | "bau so ein secret Ei / Event / Steal", "wie soll das Ei / Wesen / der Stand aussehen", hatch, reveal, a single feature | gate 1 (sentence of the map it goes into), 2 (is its verb native, FFS after), 3 (a leader that has it: numbers + a frame you looked at), 4 (HUD count after), 7 (fair rule for anything contested), scope trace; the [[object-design]] brief when he asks how it looks (egg, creature, stand), otherwise one look line and the brief on request; every opening / hatch / crack / roll / lane reveal from [[reveal-choreography]] |
| **R5 Live numbers** | "keiner kommt wieder", "was soll ich ändern" with D1 / players / sessions, after a release | the gate-10 procedure of [[design-gates]] (bar, first session, come-back audit, 3-5 ordered fixes) |
| **R6 Technical** | bug, import, publish, project setup, editor trouble | no design gates; preflight and the build references |

- **"Du entscheidest" / "ich lass dich kochen"** = skip the questions, never the gates: pick the best-scoring option,
  show the gate log so he sees why, and start with the look slice.
- **Questions:** at most one, and only when the answer changes what gets built and is not in his message, files or
  STATUS. Otherwise state the assumption in one line and decide. Never end an audit or a design with a question the
  reply could have answered.
- **Length:** one screen (per idea in a pitch). A feel, mechanic or object answer details at most three moments (the
  ones he named, else the first slice); others get one line ("auch: ..."), recipes on request. Offers: at most two,
  one object each, one line, on his topic - in a feel or mechanic answer never decoration (rim, light, sign, prop) or
  a system. Body, offers and gate log agree: nothing is both logged as built and offered.
- **Numbers:** quote islands from `F island SNAP <codes>` (players-weighted; the blueprint rows were re-run with it),
  always with the unit (players / day, min / player / day, sessions / day, D1 / D7 %). Never mix columns, never
  estimate a number the data can give, and mark your own start values as start values.

## 2. Answer shapes (what a reply contains)

**New sim or map (R1).** Two or three ideas with leaders and numbers (players / day, D1, sessions) - one each if he
decided, plus one line on the runners-up ([[concepts/README]] ranks ready sims). The pitch of §5 incl. the feel and
fair lines; for sims the sentence that the verb alone does not retain; the gate log (§11); the look slice as the next
step. Offers in one line.

**Make it premium / feel (R2).** The map's sentence and what the change sharpens; for at most three moments what is
dead now (silent input, number jumps, pop-in, no gain flight, no world change, idle still); recipes with ms and easing
and the UEFN tool for each ([[juice-and-animation]] §1, §3-§6) and what Fortnite cannot do (no hit-stop, no haptics,
Verse one ping late); his look limits; nothing new visible without a source; the premium pass as the check (§9). With
live numbers: the gate-10 bar - feel alone does not retain; name the missing hooks. Short gate log.

**Object or hatch design (R4).** [[object-design]] brief per object (size against the player, silhouette, material,
one look family, rarity as material + size + label colour); reveal per class from [[reveal-choreography]] (its frame-exact
table with the sum shown, inside the caps of [[game-feel-rules]] §3); build path, repeat / skip / multi-open (its §4); no paid eggs by default (if one is ever sold: odds per item
before purchase, PaidRandomItem flag, the same reveal as a free egg), no paid spin or wheel ([[systems/sim-monetization]] §9, [[retention-hooks]] §4); what transfers from the Roblox leader and
what clashes with Fortnite characters. Pity, shops, trading = offers. Gate log.

**Low D1 after launch (R5).** His numbers against the family's bar and two leaders; the first-session number furthest
off (first buy, first world change, gain interval); hooks marked present / missing / unknown with the assumption
stated; 3-5 fixes in order, each with the number it should move; one week is noisy, the title noun limits reach. No
closing question. Short gate log ([[design-gates]] gate 10).

**A single mechanic (secret egg, event, steal).** The hook from [[retention-hooks]] §1 / §3: clock on a world board
(no new HUD timer), short warning, a spawn spot that brings players together, fair rule (one catch-up, one winner
cooldown, the newcomer shield, nothing paid; the rest of §3 as offers); look in one line; the moment (build-up, grab,
carry, a top-centre line <= 3 s, consolation); UEFN build list; risk and start numbers; one leader with numbers and a
frame. Gate log with HUD count.

**PvP feel (R2, box / 1v1 / Pillars).** Native combat feedback untouched; the moments of [[juice-and-animation]] §5b
(countdown ticks, cage sound and motion, loadout in the quickbar, kill sting with pitch step, siphon pop, win sting +
native slow motion, streak sound / Accolade at 3 / 5 / 10); HUD budget 2 and one transient at a time; no new lights,
rims or dressing unless asked; his kept stat lines stay; build path; capture check; log with [[formats/boxpvp]] §11.

## 3. Preflight (every session that touches the editor)

1. Load the core tools in one `ToolSearch` (`GetProjectContext`, `execute_python`, python `read_me`,
   `VerseToolset_BuildAll`, the DeviceToolset and SessionToolset tools you need).
2. Confirm the editor answers and **which project is open** (editor world path; `AssetToolset_GetAssetContentRoots`
   confirms). Wrong project open = stop and say so. Concept work, specs and offline prep need no editor.
3. Read the project's source folder next to the `.uefnproject` (`<XX>_Source/`): STATUS first, then SPEC and the log.

## 4. The gates (run order: 1, 2, 3, 7, 6, pitch, 4, 5, scope, 8; then 9, 10)

`F` = `python -I -X utf8 <skill>\scripts\fn_platform.py`, `SNAP` = the newest snapshot folder ([[platform-data]] §8;
refresh in the background if older than about two weeks). Reasons, procedures and log templates: [[design-gates]].

**Gate 1 - One sentence** ([[fortnite-fit]] §10). Output: *"Es ist <Format, das Spieler kennen>, aber <eine Änderung,
die man in den ersten 30 s sieht>."* (sims: *"<Verb> <Ding> (für <was>)"*). Pass: <= 15 words, one "aber", no "und"; a
format word players search ([[platform-data]] §7); every verb native ([[fortnite-fit]] §1); the change is a thing or a
rule visible in a thumbnail - never a system. Fail -> re-shape ([[fortnite-fit]] §8) or let it go.

**Gate 2 - Fortnite fit** ([[fortnite-fit]] §5-6). Output: `FFS n/10 (C1..C5), schwächster Punkt: ...` after the veto
check. Pass: 7-10 (at 7-8 name the cost). 5-6 only as the collection-sim package with gate 7 passed, or on his order
with the cost list. 0-4: re-shape and re-score. A high score is a ticket, not a promise.

**Gate 3 - The format's reality: numbers, then pictures** ([[platform-data]] §2, §5-8; `formats/<format>.md`).
Output: the genre row (median D1 / D7, no-return count); two leaders, the best retainer and one island with traffic
and no return, each with players / day and D1 / D7, plus the one thing the retainers do that the loser does not
(format file §11); `F words` for every planned title word; a genre sheet of at most 10 lines (arena in tiles, floor
and walls, prop density, HUD count and slots, server size, timings, first thing seen), each line tagged with a frame
you looked at - at least two live-play frames each from three islands (`references/frames/<format>/`, the format's
section in `GALERIE.md`, or fresh with `yt_search.py` + `yt_frames.py`). His reference picture counts as one of
three. Pass: an island with the same 8-of-10 verb has >= 1,000 players / day and D1 >= 25 %; in a no-return genre
(parkour, horror, hide / prop hunt, one-verb sims) the concept names the retaining sub-format it copies or a
non-retention goal he agreed to; title words with median D1 under 15 % are caption words. Fail -> another format, or
tell him the base rate.

**Gate 7 - Come-back** (every concept; [[design-gates]] gate 7). Sims, tycoons, collection, steal, "+1", evolution,
"Roblox": the [[roblox-method]] worksheet (§2-3, §5-6) written out - eight answers each with a Fortnite verb or device,
the first-60-s beat sheet, the ten checks, 4-8 players per server, the newcomer shield, one monetization line (group
A only) - plus the hook stack of [[retention-hooks]] §2 (3-5 hooks, UTC offsets) and the line that the verb alone does
not retain. Own theme and creatures, never the trend's characters or a Roblox game's name, art or layout. PvP, party,
parkour, social: two lines - next round now, tomorrow ([[retention-hooks]] §2.5-2.8, at most two hooks). Pass: two
clocks (<= 1 h and >= 1 day) visible in the world or a native display; every contested reward has its fair rule;
nothing from group B. Fail: a one-verb novelty with nothing persistent -> add base, others and clocks, or drop it.

**Gate 6 - The clip.** Every concept: the 10-second clip and the first frame in one line each, showing the "aber",
one colour identity a 160 px thumbnail reads. Full pass ([[clip-parkour]] §1-3: filmed look, film mode, six-point clip
test on three stills per section) for parkour, obby, deathrun, "satisfying", "ASMR", "TikTok"; PvP, sims, horror,
social: [[clips-pvp-sim]]. The map must keep players without the clip.

**Before any pitch:** check [[owner-preferences]] §8 for the format. If he dropped it before (zone wars "gibt es
tausendfach", horror dropped once), say so in one line and why this version differs - or advise against it.

**Gate 4 - HUD: Fortnite's first, then a form per extra** ([[hud-native]] §2, §6-7; [[hud-budget]] (b), (f)). Output:
the native pass (Island Settings UI block, round and game end, team names, Map Controller, one HUD Controller only
with a reason per `No`); each element on screen as native or custom, his kept lines marked; a seven-line form per
new custom one (fact, who and when, already native?, native means, slot, leaves when, who asked); the count.
Pass: within [[hud-budget]] rule 1 for the genre (1v1 / box / zone wars / FFA 2; Pillars / parkour 3; red vs blue 4;
horror / hide / roleplay 5 groups; sim / tycoon 8 groups, 20 items); centre box (x / y 30-70 %) empty; no element
repeats a native fact; rank, streak and coin displays only when he asked (quote him); island code = the Island
Setting. Fail -> cut, do not shrink.

**Gate 5 - Speed and feel** ([[level-metrics-and-speed]] §3, §5; binding values [[game-feel-rules]] §3). Output: join
-> first real action, loop or round length, gap between rounds, respawn, longest dead time, beats per minute, and the
feel plan (reward interval N, the 0-10 s opening script, upgrade visuals, sound cue list: [[juice-and-animation]] §0,
§4, §5, §7) - plus the defaults switched off (respawn and immunity 1 s, round score <= 2 s, HUD message 2 s, Auto
Start 15 s). Pass: inside the format's row; first contact <= 5 s / 27 m; sims first buy <= 20 s; round gap <= 15 s;
last-one-standing rounds <= 3 min ended by a storm. After the build the measured value stands next to each target.
Fail -> change layout or timers, not the HUD.

**Scope trace** (every spec, pitch and change; [[design-gates]] scope trace). Every feature line ends with its source:
[owner: his words], [genre sheet line n] or [aber]. The feel layer on things that already exist (motion, sound,
numbers, a material step on the touched object) needs no tag. **Any new visible thing** - object, sign, light or light
change, rim, world text, HUD transient - and every unasked system needs a source or is an offer. Centre-box text needs
[owner] (a genre frame is not enough); a feel item needing Verse UI or UMG names that cost.

**Gate 8 - Look slice, never a blockout** ([[owner-preferences]] §3; the gate-3 frames). Output: one slice from real
Fortnite pieces or his asset family, a client still at eye height next to the gate-3 reference frame, the element
types in both. Pass: no grey or flat surfaces; nothing the genre's frames do not show; approved lighting untouched;
for "more", two to four variants side by side. This pair is the first thing he sees. Objects in the slice follow
[[object-design]] (one look family, size against the player, rarity as material + label colour, <= 4 label lines,
the §9 brief per object).

## 5. Pitch (R1)

Two or three ideas, one screen each, the recommended one first. If he handed over the decision, one idea and the
start. German, numbers included - they are why he trusts it:

```
**<TITEL>** - „Es ist <Format>, aber <Änderung>."
- Vorbilder: <Insel> (<Spieler/Tag>, D1 <x> % / D7 <y> %, <s> Sessions/Tag), <Insel> (...). Bleibt nicht: <Insel> (D1 <z> %), weil <...>.
- Passt zu Fortnite: <n>/10 - <schwächster Punkt>
- Tempo: erste Aktion nach <s> s, Runde <..>, Pause <s> s
- Gefühl: Belohnung alle <N> s; erste 10 s: <was sich bewegt und klingt>; Kauf: <was sich in der Welt ändert>
- HUD: Fortnite-eigen + <n> eigene Elemente (<Liste>)
- Clip: <was das erste Bild / der 10-s-Clip zeigt>
- Wiederkommen: <noch eine Runde> / <morgen>; fair: <Neulingsschutz, Gewinner setzt aus, nichts Bezahltes>
  (Sims: "Das Verb allein hält niemanden - es halten Basis, andere Spieler und Uhren.")
- Schwachstelle: <ehrlich, ein Satz>
```

Then the gate log ([[design-gates]] §11) and the next step (the look slice).

## 6. Spec and build

- **Spec** (`<XX>_Source/SPEC.md`): the gate log on top; loop in steps; players, teams, server size; round flow with
  the gate-5 numbers; native settings and the device list with counts; Verse modules (plumbing only); layout in 512 cm
  tiles; HUD forms; clip shot list; scope trace; what "done" means. Get a yes on a top-down plan before agents build.
- **World**: the genre's standard look (format file §5, gate-3 frames) in real Fortnite pieces; sizes from
  [[level-metrics-and-speed]] §2. Generators as Python scripts in the source folder (`execute_python`, batched with
  `await asyncio.sleep(0)`); prefab packs per `t3d-prefabs`; imports per `devices-and-assets` (PC-only, §9).
- **Devices** (`device-cookbook`; reliable mechanics in [[fortnite-fit]] §3): `DeviceToolset_PlaceDevice`,
  `SetDeviceProperty` / `SetClassicDeviceOption`, `AddEventBinding`; label and folder every device; read properties
  back - several setters report success and do not apply (`mcp-editor-workflow`).
- **The device ladder**: island setting -> device -> widget carried by a device -> Verse. Verse is for state, saves,
  random draws and event glue; not for the game itself ([[fortnite-fit]] §4) and not for UI a device can show.
- **Verse**: `VerseToolset_WriteFile`, `VerseToolset_BuildAll` until green, then place the Verse device and assign its
  `@editable` fields; `verse-gotchas` before UI, persistence, per-tick loops or round code. Write your own code.
- Before deleting or overwriting anything in his project, look at it; prefer moving into an `_Old` folder.

## 7. Verify (gate 9) - what "done" means

Build everything first (green Verse build + editor checks), then ONE combined client test; stopping and restarting
his sessions is fine (say that you did). `SessionToolset_StartSession` -> `GetSessionStatus` -> `GetVerseOutput` /
client logs -> `CaptureGameViewport` stills -> `StopSession`. A green self-test says the wiring works; none of his
rejections were about wiring. Report in the order of [[design-gates]] gate 9: the look pair (and Low quality); the
feel (premium pass [[juice-and-animation]] §9 on a 60 fps capture with sound, [[game-feel-rules]] §12); the HUD
checklist [[hud-budget]] (f); measured speed next to the gate-5 targets; the clip test where gate 6 applies; what you
could not check; the self-test line last.

## 8. Publish and after launch (gate 10)

`testing-and-publishing` checklist (validation, Epic's rules: odds for paid random items, wording, no AFK XP,
metadata, IP; thumbnails 1440 x 1920 and 1920 x 1080); `monetization` and [[systems/sim-monetization]] for sales;
[[viral-design]] §2-3 for title and thumbnail. `Island Code Display` on. Days 1-3: `F island SNAP <code>` against the
**launch bar per family in [[design-gates]] gate 10** (the one table: PvP / party D1 >= 30 % and D7 >= 15 %;
persistent sims D1 >= 40 % and >= 2.0 sessions, band D1 44 / D7 30; tycoon, social hub and one-verb sims there). D1
under 20 % = fix the first session before adding anything; sessions under the bar = fix the hook stack
([[retention-hooks]] §5) before content.

## 9. Which reference at which step (read the section, not the whole file)

| Step | Read | Only if |
|---|---|---|
| Preflight | the project's STATUS | `mcp-tool-map`, `mcp-editor-workflow` (PC-only) for hangs, port, lock |
| Gates 1-2 | [[fortnite-fit]] §10, §5, §6 | §8 when a gate fails; §1-4 for what devices carry |
| Gate 3 | [[platform-data]] §2, §7, §8; [[formats/README]] -> `formats/<format>.md` §2, §5, §11, §12; `frames/<format>/captions.md`; `GALERIE.md` | [[trends-now]] when a riser is the idea |
| Gate 7 | [[roblox-method]] §2, §3, §5, §6; [[retention-hooks]] §2 (the format's recipe), §4 (the line); [[systems/README]] blueprint per sim / tycoon type; [[concepts/README]] for "mach mir eine Sim" without his idea | [[simulator-design]] for loop numbers; [[roblox-now]], [[trends-now]] for ports; [[roblox-look]] for that look |
| Gate 6 | [[clip-parkour]] §1-3 (parkour / ASMR) or [[clips-pvp-sim]] | [[clip-parkour]] §5 when he expects clip traffic |
| Pitch | [[owner-preferences]] §1-2, §7b, §8 | - |
| Gate 4 | [[hud-native]] §6, §7 (§1 for every switch); [[hud-budget]] (b), (f) | [[hud-native]] §9 when custom UI is right |
| Gate 5 and every feel wish | [[level-metrics-and-speed]] §3, §5; [[game-feel-rules]] §3 (binding caps), §5; [[juice-and-animation]] §0-§9; [[reveal-choreography]] for every opening or pull | §2 sizing when the layout is new |
| Mechanic / event (R4) | [[retention-hooks]] §1, §3, §4; [[systems/sim-live-ops]] | the format's blueprint §5 |
| Object / hatch (R4) | [[reveal-choreography]] (timelines, keys, sounds, HUD, Verse template, QA); [[object-design]] §2-§3, §9; [[systems/pet-egg-hatch]]; [[systems/sim-monetization]] §9 for paid eggs | [[roblox-look]] §1-2 |
| Gate 8 | [[owner-preferences]] §3, §8; the gate-3 frames; [[object-design]] | [[roblox-look]] §1-2 for the Roblox look |
| "Krasser" | the gap to the gate-3 leaders; [[juice-and-animation]] §9; at most one hook from [[retention-hooks]] as an offer | - |
| Live numbers (R5) | [[design-gates]] gate 10; [[retention-hooks]] §5; [[game-feel-rules]] §3 | the format file §11 |
| Build | [[boxfight-abilities-performance]] (round PvP); [[genre-recipes]] as an inventory (not a to-do list); PC-only: `device-cookbook`, `t3d-prefabs`, `library/`, `devices-and-assets`, `verse-gotchas` | - |
| Publish | [[viral-design]] §2, §3, §9; PC-only: `testing-and-publishing`, `monetization` | - |
| Weekly / "was ist gerade angesagt" | [[trends-now]] §d | PC-only: `trend-radar`, `roblox-hits` |

## 10. Scripts (`scripts/`, run Python with `python -I -X utf8`)

| Script | Purpose |
|---|---|
| `fn_platform.py` | whole-platform island data from Epic's API, no key: `pull-list`, `pull-metrics [--prev]`, `top`, `find`, `island`, `genres`, `risers`, `graveyard`, `words`, `summary` |
| `yt_search.py` / `yt_frames.py` | YouTube search; thumbnail + three real frames, plus storyboard sheets for timing (`--sb 0`) where YouTube allows it |

**PC-only (v2, not in this package; names in backticks above):** references `mcp-tool-map`, `mcp-editor-workflow`,
`t3d-prefabs`, `library/`, `trend-radar`, `genre-playbooks`, `device-cookbook`, `roblox-hits`, `monetization`,
`verse-gotchas`, `devices-and-assets`, `testing-and-publishing`; scripts `fn_trend.py`, `t3d_tool.py`,
`scan_devices.py`, `stud_tex.py`, `mcp.py`, `tool_schema.py`, `edlock.py`, `close_fail_dialog.ps1`, `clientshot.ps1`,
`clientrun.py`. If one is missing here, say so and carry on.

## 11. Working style

- Big jobs: split into parts and use subagents (a cheaper model for mechanical work), fewer at once when usage is
  tight; only one agent drives the editor at a time. Give each agent the gate it serves, the format file and the
  frames; brief look and size decisions from the gate-3 genre sheet, not from memory.
- "Nur falls nötig" ideas are not tasks until a still shows the need or he asks.
- A new lesson goes into a reference section; SKILL.md changes only when a route, gate or step changes. Write the
  real D1 after a launch into the format file.
