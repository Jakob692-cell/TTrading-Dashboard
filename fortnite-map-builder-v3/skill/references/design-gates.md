# Design gates: what a concept must pass before anything is built

This file is the core of version 3. The owner's verdict on version 2 (2026-11-29) named five ways a build went
wrong: random or overloaded HUD; a game principle that makes no sense in Fortnite; no idea how a map has to look to
be filmed and go viral; no Roblox design approach (toy, number that goes up, come-back clocks); and no sense of
speed. Each gate below closes one of those holes with a short test that has a pass and a fail. They are cheap: most
take one command or one look at a table. Skipping them is what made the expensive mistakes - a free for all deleted
as "Schwachsinn", a 1v1 map dropped, a box map with six custom HUD lines, a storm text that lived 21 hours.

SKILL.md holds the binding short form of every gate (test, pass, output) and the routes that decide which gates run
(new map, change a map, screen wish, technical). This file holds the reasons, the procedures, the log template and
the pitch. Gates 1, 2, 3, 7 and 6 run at the concept stage, gates 4 and 5 plus the scope trace at the spec stage,
gate 8 before the build is rolled out, gates 9 and 10 after building and after release. The numbers are names, not
the order. Write the results into the gate log (section 11): it goes into the pitch and on top of `SPEC.md`.

**Every design reply carries a gate log, also the short ones.** A change request, a feel wish, an object design, a
single mechanic or a post-launch question gets the short log of section 11b (3-7 lines, only the gates that ran),
at the end of the reply. A reply without it has skipped the gates, however good its content.

"Du entscheidest" skips the owner's questions, never the gates. A change to an existing map ("mach krasser") runs
only the gates it touches - but always these three: the map's current sentence (gate 1), one or two gate-3 leaders
with numbers to compare against, and, when the map is live or he gives numbers, the launch bar of gate 10. "Krasser"
without a target means 1-3 levers from the gap between his map and the gate-3 leaders, shown as small variants - in
his record, new systems, decoration and HUD lines were never what he meant.

A gate that fails does not mean "stop". It means: re-shape the concept (the gate says how), or tell the owner
plainly what the weak point costs and let him decide. What it never means is "build it anyway and hope".

The data commands use `scripts/fn_platform.py` on the newest snapshot folder (see [[platform-data]] section 8);
`F` below stands for `python -I -X utf8 <skill>\scripts\fn_platform.py` and `SNAP` for the snapshot folder.

---

## Gate 1 - One sentence

**Why.** Discovery is a title and a thumbnail; a player decides on two or three words, and the leaders' titles are
the sentence (PILLARS, BOX PVP, STEAL THE BRAINROT). A concept that needs two sentences is a system, and systems
are what failed (FRONTLINE needed "HOW TO WIN" cards after "nobody gets it"). The owner also decides fast once an
idea is this short.

**Test.** Write: *"It's `<a format the player already plays>`, but `<one change he can see in the first 30 s>`."*
For a collection sim the title is the sentence: *"`<Verb>` `<thing>` (to `<get what>`)"*.

**Pass:** one known format word (one of the genre rows in [[platform-data]] section 2), exactly one "but", every
verb native ([[fortnite-fit]] section 1), the change is a thing or a rule visible in the first round - never a
system (ranks, quests, currencies, seasons are never the "but"), at most 15 words, a 14-year-old could say it in
voice chat.

**Fail examples:** "a football game with ranked queues, a hub and special moves" (no format, four systems); "an ASMR
parkour with satisfying sounds" (the "but" cannot be seen); "a free for all with ledges, a vault, music buttons and a
podium" (a feature list is not a change - that was the deleted FFA).

Details and five good / five bad sentences: [[fortnite-fit]] section 10.

## Gate 2 - Fortnite fit

**Why.** 74 % of the players in the top 112 are on islands whose core is native shoot-and-build combat, 18 % on
collection sims whose hand does only native things (walk, interact, carry). No top island has a menu, card,
management or Verse-simulated-sport core. The owner's lowest-fit project (a Verse-moved football) scored 1 of 10 and
cost the most work.

**Test.** Score the concept with the Fortnite-fit score in [[fortnite-fit]] section 6: veto check (section 5),
name the verb the hand does in 8 of 10 seconds, mark every system N / D / V, score C1-C5.

**Pass:** 7-10. **5-6:** only as the collection-sim package or on the owner's explicit order, with the cost named
in the pitch (Verse economy, UI art from him, small servers, frequent updates). **0-4:** never pitch as stated;
re-shape with [[fortnite-fit]] section 8 (split hook from verb, swap to the nearest native verb, turn menus into
places, give the session back to Fortnite) and score again. If the hook does not survive the re-shape, say so.

**Remember:** fit is a gate, not a promise. OG BOX PVP and OG Red vs Blue scored 10 and were still rejected twice
for look, hook and loop engine. Gates 3-8 exist because of that.

## Gate 3 - The format's reality: base rate, leaders, losers, frames

**Why.** Every genre has a base rate. Parkour has 141 islands above 1,000 players a day and a median D1 of 9 %;
24 of its 33 large islands sit in the no-return band. Box PvP and 1v1 maps sit at D1 23-27 % with almost nobody in
that band. A concept in a weak genre needs a named reason to be the exception, and every format has one or two
mechanisms that separate its leaders from its copies - they are in the format file. Designing from the title alone
is how the deleted free for all happened.

**Test, in this order:**
1. `F genres SNAP` (or [[platform-data]] section 2): the genre's median D1 / D7 and its no-return count.
2. Open `formats/<format>.md` (index: `formats/README.md`). Read section 11 "winners vs losers" and section 12
   "blueprint". If no format file fits, `F top SNAP 30 --class <genre> --sort d7` and `F find SNAP "<word>" 20`.
3. Name, with numbers: two leaders, one best retainer, one island with traffic and no return - and the one thing the
   retainers do that the loser does not.
4. Look at frames of the leaders before deciding the look and the HUD: the picks in `frames/<format>/` and
   `frames/<study>/` (each with a `captions.md`), or fresh ones with `scripts/yt_search.py` + `scripts/yt_frames.py` (prefer raw gameplay from the
   last weeks). Describe what is on the screen; never infer it from a title.
5. `F words SNAP <every word planned for the title>`: does the word pull players, and do they stay?

**Pass:** the gate sheet names those islands with numbers, states the mechanism the concept copies from the
retainers, and, if the genre median D1 is under 15 % (parkour, horror, hide / prop hunt, one-verb sims, tycoons),
states why this concept is the exception - or names a different goal honestly ("a traffic spike for a week", "a clip
tool for your channel").

**Fail:** a concept pitched with no island named; a format file not opened; a look described without frames.

## Gate 4 - HUD budget, native first

**Why.** Every HUD complaint on record was one of four things: a custom text that repeats a native part, a custom
text sitting on a native part, a native part left in a broken default ("ZIEL -1"), or - once - a goal that was not
readable. Eight of twelve rejected on-screen items were added without being asked for. Leaders in PvP show a median
of 2 custom elements (max 4) and nothing in the screen centre.

**Test.**
1. Native pass first ([[hud-native]] section 6): Island Settings UI block, round and game end, team names, Map
   Controller over the play area, one HUD Controller only if a native part must go (reason written next to each `No`).
2. For every fact the loop needs, walk the decision tree in [[hud-native]] section 2. Stop at the first native means
   that works.
3. Every custom element left gets the seven-line request form ([[hud-native]] section 7) in the spec: fact, who and
   when, already shown natively?, native means, slot, leaves when, who asked.
4. Count against the genre budget ([[hud-budget]] rule 1): 1v1 / box / zone wars / FFA <= 2 persistent custom
   elements; Pillars / piece control / parkour <= 3; Red vs Blue / Bed Wars <= 4; horror / hide / roleplay <= 5
   groups; sim / tycoon <= 8 groups, <= 20 items.

**Pass:** the spec lists the native settings and 0 to the budget of custom elements, each with its form; nothing
custom in the centre box (x 30-70 %, y 30-70 %) - a transient there too needs `[owner]`, a genre frame is not
enough; every element on screen listed as native or custom; exactly one identity element top-centre (code pill = the Island
Setting `Island Code Display`; the logo stays on the loading screen and the lobby [owner]); no element repeats a native
part (round time, players left, eliminations, kit names) - except a line he chose to keep
([[owner-preferences]] §2: OG BOX PVP overall stats bottom-left, this game top-right): name the overlap once, remove
it only on his word.

**Fail:** a "UI list" with elements nobody asked for; anything offered "only if needed" that then gets built; any
element whose form names a native part in line 3.

**Rule for later features:** a new feature gets a HUD element only if its form passes. Otherwise it reads through the
world (signs, colours, markers) or a native part. OG BOX PVP went from one custom line to six in 22 hours, one per
feature: that is the pattern this rule stops.

## Gate 5 - Speed budget

**Why.** The owner names speed explicitly ("Schnelligkeit"), and Fortnite's own defaults are the slow part: respawn
5 s, round score screen 15 s, a round change about 11 s, Auto Start Off = a 90 s countdown on public islands. The islands players return to most
often have the least dead time per loop: GO UP FOR BRAINROTS 6.15 sessions a day, Murder Mystery 2.81, Piece
Control 2.38. Among the 513 islands above 5,000 players a day, those with >= 2.0 sessions per player per day have a
median D1 / D7 of 40 / 25 %; those under 1.3 have 11 / 2 %.

**Test.** Fill the speed line from [[level-metrics-and-speed]] section 3 for the format and write the target numbers
into the spec: join -> first real action; round or loop length; time between rounds; respawn; reward / item cadence;
maximum dead time. Then apply the defaults that must always be overridden (section 5 rule 2 there): respawn 1 s,
immunity 1 s, round score <= 2 s, HUD message 2 s, auto start 15 s.

**Pass (unless the format file says otherwise; the binding values are [[game-feel-rules]] §3):** first real action
<= 5 s after spawn (first enemy or interactable within 5 tiles = 27 m; sims: first buy <= 20 s; horror: first sign
<= 60 s); first reward <= 10 s; sims >= 12 rewarded events in minute 1 ([[juice-and-animation]] §0); round gap <= 15 s measured;
last-one-standing rounds <= 3 min, ended by a storm; party formats a beat every ~6 s; respawn formats one endless
round. **Fail:** a hub walk, a tutorial, a vote or a locked first step before the first action; a speed number
nobody wrote down.

## Gate 6 - The clip and the first frame

**Why.** "For an ASMR parkour you have no idea how it has to look to go viral." The filmed look is specific and
measurable: one object type, one colour pair and one sound per section, light walls, saturated platforms, no HUD
in the shot. And clips do not fill islands by themselves: a 30K-view Short sat on an island with 41 players a day.
So the map needs a clip that sells it AND a game that keeps the players the clip brings.

**Test.** Write two lines: *the 10-second clip* (what happens in it, from which camera) and *the first frame /
thumbnail* (one object, one colour identity, the title word). Then check them against the format's clip rules:
[[clip-parkour]] sections 1 and 3 for parkour / obby / ASMR / satisfying maps; for PvP, sims, horror and social
maps section 10 of the format file and [[viral-design]] sections 3 and 8.

**Pass:** the clip shows the "but" of gate 1; the look has one colour identity a 160 px thumbnail can read; the island
code is visible in play (Island Setting); there is a film mode or the HUD is small enough to film; the map keeps
players without the clip (gate 7). **Fail:** a clip idea that needs the creator's editing to be interesting; a look
of many small detailed props (looks like noise at clip size); "ASMR" / "satisfying" used as the in-game promise
(they belong in captions - see the note in [[clip-parkour]]).

## Gate 7 - Come-back (the Roblox questions)

**Why.** "Das ganze Roblox Game Design fehlt dir komplett." What the Roblox method adds is not more UI; it is the
order of questions: the toy, the loop, the number that goes up, status others can see, friction between players, the
session-end hook, the come-back clocks, the weekly show. The data says the same: persistent social collection sims
hold D1 46-68 and 2.3-6.2 sessions a day; one-verb sims with the same toy hold D1 5-31 and 1.1-1.7.

**Test.**
- Collection sims, tycoons, anything with a number that goes up: answer the worksheet in [[roblox-method]] section 2
  in order and run the ten checks in section 5. Take the hook stack for the format from [[retention-hooks]] §2 (3-5
  hooks at different horizons, UTC offsets) and say once that **the verb alone does not retain**: one-verb sims with
  the same toy hold D1 5-31 (base rate above); what holds is the base that earns, other players in reach and the
  clocks. Every contested reward gets its fair rule in the same line: newcomer shield, winner sits out one spawn or
  shards for the others, nothing paid touches it ([[retention-hooks]] §3, §4). Use only group A of section 6 (feedback, rarity colours, real
  countdowns) and refuse group B (pressure timers, paid random items without odds, paid harm to others, anything
  paid near a prize wheel).
- PvP formats: name the reason to play another round now (instant reset, random loadout, streak) and the reason to
  come back tomorrow (saved stats and rank shown natively, a weekly weapon pool in step with Fortnite's season, a fixed
  weekly event or reset), and the update rhythm the format expects (sims 5-12 versions a week, PvP 1-5). Party,
  parkour, social: the same two lines from [[retention-hooks]] §2.6-2.8. PvP and party take at most two hooks (one
  "next round", one "tomorrow"); bounty, ranked shield and rule windows are one-line offers.

**Pass:** at least one hook for "one more round" and one for "tomorrow", each visible in the world or in a native
display, and a target of >= 2.0 sessions per player per day for short-loop formats. **Fail:** the only reason to
return is a login popup or a streak panel; a sim whose minute-3 player can lose an hour of progress.

## Gate 8 - Look slice, never a blockout

**Why.** He judges the first picture as the result, from his own client, often on Low settings, harshly ("sieht
Arsch aus" = reject). One flat-colour arena render was enough for "nimm doch meine Map, deins ist scheiße" the same
day; the OG BOX PVP spec decided 14 x 14 tiles and 8 storeys while the genre plays 7 x 7 x 2, and he had to send a
sketch. Six of the fifteen documented disappointments started with a look decided before the genre's reference was
seen. v2 even said "blockout first, art later".

**Test.** Build one representative slice from real Fortnite pieces or his own asset family. Take a client still at
eye height and put it next to the gate-3 reference frame. List the element types in both (floor, walls, props,
light, sky, signs, HUD). Read [[owner-preferences]] sections 3 and 8 against it: premium and calm (no blur, bloom,
particle clutter), real pieces over primitive stand-ins, the genre's standard look before own themes, nothing from
"rejected things".

**Pass:** no grey or flat-colour surfaces; nothing in ours that the genre's frames do not show (themes, decoration,
extra systems) unless he asked for it; lighting values he approved untouched; when he asks for "more", two to four
variants side by side for him to pick. This pair is the first thing he sees; only then is the rest built.
**Fail:** rebuild the slice; never roll a failed slice out. Internal blockouts for measuring sizes are fine and are
never shown to him.

## Scope trace (every spec)

**Why.** A crosshair wall and a podium came in as "extras" to "finish" a free for all, and twenty minutes later the
whole map was deleted. A storm text offered "only if Fortnite's own display is not enough" was handed to an agent as
a task and was ordered removed the next day.

**Test.** Every feature line in `SPEC.md` ends with its source: `[owner: <his words>]`, `[genre sheet line n]` or
`[aber]`. **Pass:** no line without a source. Library systems and extras appear in the pitch only as a one-line offer,
one named object each, never inside a "recommended" option; at most two offers per reply. A conditional idea ("nur
falls nötig") becomes a task only when a still shows the need or he asks.

**The feel layer** ([[juice-and-animation]]) on things that already exist - motion, sound, number roll-ups, a
material or emissive step on the touched object - is quality, not scope: it needs no source tag and is never an
offer. **Any new visible thing is scope:** a new object, sign, light or light change, colour rim, world text, text
line or HUD transient needs `[owner]`, `[genre sheet n]` or `[aber]` like every other feature. Systems he did not ask
for in this request (a pity counter, a shop, a currency, trading) are offers, also when a reference file lists them
as a default. **Centre box** (x / y 30-70 %): only the prompt, the verb and a T3 object; a custom text or banner there
needs `[owner]` - a genre frame proves the genre uses it, not that he wants it in his centre. **Cost:** a feel item
that needs Verse UI or a UMG widget animation (scale pulse, zoom intro) says so in its scope line ("UMG, verify"),
so the build cost is visible before he says yes. **Offers** stay on the request's topic: a feel or mechanic answer
offers feel or hook items, never decoration (rim, light, sign, prop).

---

## Gate 9 - After building: what "done" means

A green self-test says the wiring works; none of his rejections were about wiring (15 / 15, 20 / 20, 22 / 22 were all
reported as results). Before anything is reported as done, take 1080p client stills of the first screen after spawn,
mid-play with the HUD, the round end and, for clip-led maps, three shots per section in film mode. Report in this
order:
1. the look pair again (our still next to the gate-3 reference frame) and the look on Low quality (textures in the
   UI texture group stay sharp);
2. the feel: the premium pass of [[juice-and-animation]] §9 on a 60 fps capture with sound (every custom input moves
   and sounds, gains travel to their counter, every purchase changes the world, dead runs > 3 s in the first 5 min:
   0) and the playtest checklist of [[game-feel-rules]] §12;
3. the 10-line HUD checklist ([[hud-budget]] section f): count, centre box, native parts uncovered and showing real
   values (no "ZIEL -1", no "TEAM 1"), each fact once;
4. the measured speed numbers next to the gate-5 targets (AutoTest log: join -> control, death -> control, round
   end -> next control; or a stopwatch);
5. the clip test of the format ([[clip-parkour]] section 3; for other formats the clip line of gate 6);
6. what could not be checked; the self-test line last.

SKILL.md section 7 is the short form of this list; this order is the master.

## Gate 10 - After publishing: D1 decides

Discover tests, then scales: rises of 5-50x between day 0 and day 5 are normal. A slow first week is not the verdict;
D1 is. Runs on every live map he asks about ("keiner kommt wieder", "D1 ist schlecht", numbers in his message) and on
every change or feel request where he gives D1 / sessions.

**The launch bar - the one table for retention after launch.** Every other file links here instead of restating it.

| Family | Pass on days 1-3 | Name as the leaders' level |
|---|---|---|
| Any format | D1 under 20 % = fix the first session before anything else | - |
| PvP, 1v1, box, zone wars, Pillars, red vs blue, party | D1 >= 30 % and D7 >= 15 % (party-arcade adds >= 2.0 sessions as its target, [[systems/party-arcade]] §8) | Piece Control 33 / 19, 2.4 sessions (section 11 example) |
| Persistent sims (collection, steal, hatch, grow, roll, climb, fighter; merge / zoo inside that skeleton) | D1 >= 40 % and >= 2.0 sessions per player per day | the retaining band D1 44 / D7 30 ([[roblox-method]] §2, check row); steal / collect cluster with >= 2 sessions: [[formats/brainrot_sims]] §11 |
| Tycoon | D1 >= 30 % and >= 1.5 sessions (target 40 / 1.8) | [[systems/tycoon]] §8 |
| Social hub | D1 >= 35 % and >= 2.5 sessions | [[systems/social-hub]] §8 |
| One-verb / show sims (+1 training, throw, dress-up, job shop) | D1 >= 30 % and >= 1.8 sessions | a blueprint's own stricter line (slap, idle, merge: 35) stays its target |

D1 30 % / 1.8 sessions is also the **sorting line** of the market tables ([[systems/README]], [[systems/sim-economy]]);
it is not a launch pass for persistent sims. D1 >= the bar and D7 >= 15 % = keep the loop and ship the update rhythm
(PvP 1-5 versions a week, sims 5-12).

**Procedure (the post-launch answer):**
1. **Numbers against the bar.** His D1, D7, sessions per player per day, min per player and players per day, each
   with its unit, next to the family's bar and to two leaders of the format (`F island SNAP <codes>`, the format file
   §11). Say what one week can and cannot show: a 5-day curve is noisy, D7 is not there yet, the title noun limits
   reach (`F words SNAP <noun>`), traffic is not the problem when players / day hold.
2. **First session** (D1 under the bar, always first): stopwatch numbers against [[game-feel-rules]] §3 and
   [[juice-and-animation]] §0, §5 - spawn -> first action <= 5 s, first buy in sims <= 20 s, first world change by
   ~8-10 s, a gain every N s, no dead run > 3 s, purchase gap <= 60-90 s in the first 10 min. Name the one number
   that is furthest off.
3. **Come-back audit** (sessions under the bar): walk [[retention-hooks]] §5 and the format's recipe in §2 - clocks at
   three horizons (<= 1 h, ~daily, weekly), offline earnings with a cap, daily stamp or code, the contested timed
   reward with its fair rule, the weekly show. Mark each **present / missing / unknown** from his files, STATUS or
   message; for "unknown" state the assumption and carry on - do not end the reply with a question about it.
4. **3-5 fixes in order**, first-session fixes before hooks, hooks before content; each with the number it should
   move and how to read it on days 1-3 after the update. No new system, rebuild or ad spend before the first-session
   number passes. Never a pressure timer, paywall or FOMO line ([[retention-hooks]] §4).
5. **Short gate log** (section 11b) with lines 1 (the map's sentence), 3 (bar and leaders), 5 (first-session
   numbers), 7 (hooks present / missing) and 10 (the verdict).

---

## 11. The gate sheet (copy into the pitch and into SPEC.md)

```
GATE SHEET - <working title> - <date>
1 Sentence:   It's <format>, but <change>.                              PASS / FAIL
2 Fit:        FFS n/10 (C1 a, C2 b, C3 c, C4 d, C5 e) - lowest: ...         PASS / RESHAPED / NAMED COST
3 Reality:    genre median D1 x % / D7 y % (z of n large islands no-return)
              leaders: <title> <code> <players/d>, D1/D7 ; <title> ...
              retainer: <title> ... ; loser: <title> ... (D1 ...)
              what the retainers do: ...            frames looked at: <ids or pick files>
              title words: <word> -> <islands, best, median D1>
4 HUD:        native settings: ... ; custom: <n> of budget <m>: <element @ slot - fact - leaves when>
5 Speed:      first action <s> s ; round <..> ; gap <s> s ; respawn <s> s ; beat every <s> s ; dead time <..>
6 Clip:       10-s clip: ... ; first frame: ... ; film mode: yes/no ; code visible: Island Setting
7 Come-back:  one more round: ... ; tomorrow: ... ; update rhythm: ... ; target sessions/day: ...
Scope:        every spec line has [owner] / [genre sheet n] / [aber]; offers: <one object each>
8 Look:       slice still <file> next to reference <frame> ; differences: none / ...
Weak spot:    <the honest risk, one line>
```

A filled example (OG BOX PVP as it should have been specified):

```
Satz:      Es ist Box PvP, aber die ganze Lobby kämpft in einem Riesen-Karton.
Fit:       FFS 10/10 (C1 3, C2 2, C3 2, C4 2, C5 1) - nur Bauen, Schießen, Sturm.
Markt:     BOX PVP 571K/Tag, D1 29 / D7 16; Piece Control 2v2 723K, 33 / 19, 2,4 Sessions/Tag;
           bleibt nicht: MEME BOX PVP 324K, D1 15 / D7 5. Genre-Median D1 23.
Genre-Bild: 7x7x2 Tiles, leerer Boden, 1 eigenes HUD-Element (Code-Pill) [Frames: formats/boxpvp picks].
Tempo:     Käfig 5 s -> erster Schuss <= 5 s; Runde <= 3 min (Sturm); Pause <= 15 s; kein Respawn.
HUD:       Fortnite nativ + Inselcode (Setting). Eigene Elemente: 0 von 2.
Clip:      erstes Bild = 16 Spieler im Karton, Builds wachsen.
Comeback:  gespeicherte Wins, Sieger startet Legendary.
Look:      Ausschnitt-Still neben Frame des Marktführers: keine Klebestreifen, kein Logo-Schild.
Schwachstelle: der Karton ist Look, kein Spielprinzip - D1 hängt am Sturm-Tempo.
```

## 11b. The short gate log (every reply that is not a full pitch)

Only the gates that ran, one line each, at the end of the reply, German. Gates that did not run are left out, not
marked. Typical sets: feel wish 1, 2, 3, 5, 4, 9; object or hatch design 1, 3, 4, 8, scope; single mechanic 1, 2, 3,
4, 7, scope; post-launch 1, 3, 5, 7, 10. On an existing map line 1 is its current sentence with the "aber" and how
this change sharpens it - never only a verb pair. Before sending, read the log against the body and the offers line:
what the log calls built is not offered, what is offered is not in the log.

```
Gate-Log
1 Satz:    Es ist <Format>, aber <Änderung>.  (die Map, wie sie heute ist) -> schärft das aber: <wie>
2 Fit:     <Verb der neuen Mechanik> native? / keine neuen Verben -> FFS bleibt <n>/10
3 Markt:   <Insel> <Spieler/Tag>, D1 <x> / D7 <y>, <s> Sessions; <Insel> ... [Frame: <file>]
4 HUD:     nativ: <Liste> ; eigen: <Liste, von ihm behaltene markiert> ; <n> von <Budget> (+<neu> / -<weg>); Mitte frei
5 Tempo:   <Zahl, die zählt, vorher -> Ziel>
7 Wiederkommen: <Haken da / fehlt>; Fair-Regel: <...>
10 Launch: D1 <x> % / <s> Sessions gegen die Latte <bar> -> <Urteil>
Scope:     neu sichtbar: <Liste mit Quelle> ; UMG / Verse UI: <Liste oder keine> ; Angebote: <max. 2, je ein Objekt, zum Thema>
```

## 12. The pitch the owner sees (German, one screen per idea)

Pitch two or three ideas this way, recommend one, ask at most one question. If he says "du entscheidest", pick one
and start. Keep the numbers; they are why he trusts the pitch.

```
**<TITEL>** - „<Satz aus Gate 1>"
- Vorbilder: <Insel> (<Spieler/Tag>, D1 <x> %), <Insel> (...). Fällt durch: <Insel> (D1 <y> %), weil <...>.
- Passt zu Fortnite: <n>/10 - <schwächster Punkt in 5 Wörtern>
- Tempo: erste Aktion nach <s> s, Runde <..>, Pause <s> s
- HUD: Fortnite-eigen + <n> eigene Elemente (<Liste>)
- Clip: <was der 10-s-Clip zeigt>
- Gefühl: Belohnung alle <N> s; erste 10 s: <was sich bewegt und klingt>; Kauf / Upgrade: <was sich in der Welt ändert>
- Wiederkommen: <Haken für noch eine Runde> / <Haken für morgen>; fair: <Neulingsschutz, Gewinner setzt aus, nichts Bezahltes>
- Schwachstelle: <ehrlich, ein Satz>
```

Sims add to "Wiederkommen" the sentence that the verb alone does not hold (gate 7). One screen per idea; offers
(at most two, one object each) go in one line under the pitch, never as a list.

## 13. What changed against version 2, in one table

| v2 did | v3 does | Gate |
|---|---|---|
| "proven format + one new word" as advice | one sentence with a pass / fail test | 1 |
| no platform check | Fortnite-fit score with veto and re-shape rules | 2 |
| "check the leaders this week" as advice, fortnite.gg only | genre base rate + leaders + loser + frames, from the full platform snapshot | 3 |
| "UI list" in the spec, "use Verse for UI" | native pass, request form per element, genre budget, screenshot checklist | 4, 9 |
| speed implied | numbers per format, defaults overridden, stopwatch in the test | 5, 9 |
| viral design as titles and thumbnails | the clip and the first frame as a test, with the filmed look per format | 6, 9 |
| simulator loop notes | the Roblox worksheet and ten checks; come-back clocks for every format | 7 |
| "Blockout first, art later" | a look slice in real pieces next to a reference frame is the first thing he sees | 8 |
| "pick one and start building" on "du entscheidest" | skip the questions, never the gates | routes |
| extras bundled into a "recommended" option | scope trace: every spec line names its source | scope |
| self-test pass count as the result | look pair, HUD count, measured times, clip test; self-test last | 9 |
| D1 watch mentioned | D1 on days 1-3 decides what to fix next | 10 |
