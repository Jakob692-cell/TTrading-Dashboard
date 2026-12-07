# System blueprint: party rounds, arcade shows and their event modes in Fortnite

> **Read when:** a party game, minigame show, "Squid-style" games, arcade mode, floor-is-lava, heist, roguelike escape
> or a one-verb novelty is pitched or built - after gates 1-3 (`SKILL.md`). This file is the **build architecture**:
> which systems the island has, how they connect, where the data lives, which device or Verse module carries each part,
> the start numbers, the build order and the tests. The **why** (winners vs losers, frames, numbers per island) is in
> [[formats/party_arcade]]; one-verb sims in [[formats/animals_evolution]]; native limits in [[fortnite-fit]]; HUD
> limits in [[hud-budget]] and [[hud-native]]; timing rules in [[level-metrics-and-speed]].
>
> Status: written 2026-12-03 from the research of 2026-11-30 (Epic API snapshot 23-29 Nov 2026, numbers re-run with
> `fn_platform.py island` today) plus a doc check on dev.epicgames.com the same day. Numbers tagged **(default)** are
> design starting values to tune on a private code, not measured facts. No leader's round timings were stopwatched.
> Verse in this file is structure, not compiled code: check every API name against the project's Verse digest
> ([[verse-gotchas]]).

---

## 0. The one thing to understand first

Who the opponent is decides retention in this cluster; the theme and the fit score do not:

| | Humans in short rounds (build this) | Script or finite content (event mode only) |
|---|---|---|
| Examples | Rapid 2V2V2 Zero Build, Community Frenzy, FORT LOCK soccer, Guards vs Players Squid Deathmatch; weaker: GENESIS SQUID GAME | How To Rob A Bank, MECCHA ESCAPE, The Floor Is LAVA, Zombie Raiders, CLEAN THE SNOW, NUKE YOUR CITY |
| D1 / D7 | 34-43 / 18-32 (show: 22 / 8) | 4-17 / 1-6 (clean / nuke sims 5-21 / 1-2) |
| Sessions per player per day | 1.42-10.13 (Guards vs Players Squid Deathmatch is 1.42; the other four 2.20-10.13) | 1.09-1.29 |
| Unit of play | round / life / show of 7-23 min sessions, next one without a menu | one run of 20 heists, 25 rooms, one course |
| Traffic | flat (x0.8-x1.0) | bought or borrowed spikes (film tie-in, x10-x37 then -80 to -92 %) |

Source: [[formats/party_arcade]] §0, §2, §11 [api, 23-29 Nov 2026; re-checked 2026-12-03]. The same hook proves it:
"Squid Game" as PvP deathmatch 34 / 18 > show of minigames 22 / 8 > roguelike escape 17 / 6 > glass bridge 9 / 2 [api].
Fit does not predict it: The Floor Is LAVA scores FFS 10 and has D1 10 [ref:formats/party_arcade.md §13].

**Extra gate for this format** (from [[formats/party_arcade]] §13): *"In 8 of 10 seconds, is the player beating
another player?"* No = event mode, never the core.

**One-sentence shape** (gate 1): *"Es ist <2v2v2 / last one standing / show>, aber <one rule seen in 30 s>."*
Own show name, own arenas, own twist; never a film, show or brand name unless the IP is licensed for Fortnite.

Two cores, three event modes, one skeleton:
- **Core A - Round arena** (default): native PvP, short rounds, rotating locations, one twist (Rapid 43 / 32, FFS 10).
- **Core B - Show**: 5-6 known-rule games against the other players, points carried game to game (GENESIS SQUID 22 / 8
  with 2.29 sessions, FFS 7). Pick B only when the wish is "Party / Minigames", and plan for D1 around 20.
- **Event modes** on the same island, never the core: E1 heist as **robbers vs guards (players)**, E2 escape run
  (roguelike rooms), E3 one-verb weekend (everyone gets the same verb item for 48 h). All three are a weekend LTM
  or a one-evening title, sold as such (rule 14 in [[formats/party_arcade]] §12).

---

## 1. System map

```
 LOADING SCREEN (3 rules) ──> SPAWN IN ROUND (no lobby walk) ──> ROUND / GAME ──winner 2 s + score 1.5 s──> NEXT ROUND
       ^                            │  ^                              │      (native round change ~11 s)        │
       │                            │  └── GAME CARD (arena, loadout, │                                          v
       │                            │      rule, win check, timer)    v                                  MATCH END (10 wins /
       │                            v                          PLACEMENT POINTS ──> CARRY RECORD           show total)
 VERSION TAG + LTM SLOT        TITLE CARD 2 s + 1 announcer line  (per player, survives EndRound)               │
 (code line "v47", weekend)                                                                                     v
       │                                                       RANK (persistent, bar 0/50 above health) <── MATCH RESULT
       └── EVENT MODES: E1 robbers vs guards · E2 escape run · E3 one-verb weekend   CODES (cosmetic) · VOTES (loadout / map)
```

| # | System | Player-facing job | Must exist at launch? |
|---|---|---|---|
| 1 | Session + matchmaking | full server, join, fill, no lobby walk | yes |
| 2 | Round machine | round ends, next starts in <= 15 s without a menu | yes |
| 3 | Game cards (arena + rule + loadout + win check) | a different place / game each round | yes (A: 10+ locations; B: 6+ games) |
| 4 | Loadout | everybody armed the same, or by vote | yes |
| 5 | Teams | 3 teams (A) or free for all (B) | yes |
| 6 | Win check + placement | who won the round, points per place | yes |
| 7 | Carry record | match score survives the native round change | yes |
| 8 | Title card + objective line | the rule of this round in one line | yes |
| 9 | Spectate / dead time | eliminated players watch <= 2 min | yes |
| 10 | Rank | visible status, persistent | yes (one bar) |
| 11 | Version tag | "v47" in the code line, "[FIXES]" in patch titles | yes |
| 12 | Votes | loadout or next map by vote | week 1 (A) (extra, not asked: SKILL.md no unasked extras - offer, do not default) |
| 13 | Codes keypad | cosmetic or rank-XP codes for Shorts | week 1-2 (extra, not asked: same note; no time-based XP codes) |
| 14 | LTM slot / event modes | a weekend reason to return | first one in week 2 |
| 15 | Monetization | island-only cosmetics, never power | after the gate after launch |

Not in this format: currency, shop economy, upgrades, multipliers, playtime rewards, pets. The retainers' meta is thin
and social; the heavy meta sits on the no-return islands [ref:formats/party_arcade.md §9].

---

## 2. Data model and save budget

Budget: **4 persistent maps per island, 256 KB per player per map** [ref:fortnite-fit.md §2]. This format needs a few
dozen bytes. The hard part is not size but the round change: **`EndRound` restarts the Verse program and a session
`weak_map` resets every round**; only a persistable **player** map survives [ref:fortnite-fit.md §2;
web:dev.epicgames.com/documentation/en-us/fortnite/custom-round-logic-using-verse]. So the match score lives in a
player record ("carry"), stamped with a match id so a stale carry from yesterday is ignored.

```verse
# Structure sketch - verify syntax against the project's Verse digest before use.
pa_profile<public> := class<final><persistable>:          # map 1: permanent
    Version<public>:int = 1
    RankPoints<public>:int = 0        # 50 per tier (default)
    Wins<public>:int = 0
    MatchesPlayed<public>:int = 0
    BestStreak<public>:int = 0
    Cosmetics<public>:[]int = array{} # ids from codes / sales, never strings
    RedeemedCodes<public>:[]int = array{}

pa_carry<public> := class<final><persistable>:            # map 2: this match only
    Version<public>:int = 1
    MatchId<public>:int = 0           # session start time or a random id; mismatch = start fresh
    LastCompletedRound<public>:int = 0
    MatchPoints<public>:int = 0       # Core B show total / Core A own team's round wins
    TeamIndex<public>:int = -1        # keep the team over rounds if Team Settings do not

ProfileMap<public>:weak_map(player, pa_profile) = map{}
CarryMap<public>:weak_map(player, pa_carry) = map{}
```

Rules:
- **Round index:** Epic's guide says (verify: web cite only, not in the references) there is no API for the current round and computes it as the highest
  `LastCompletedRound` of active players + 1; the API page lists a `RoundNumber` member on `round_settings_device`
  (verify in digest which one works) [web:dev.epicgames.com custom-round-logic-using-verse; web:dev.epicgames.com
  verse-api round_settings_device].
- **Write on change only:** at round end (points), at match end (rank, wins), on a code. Always write a whole new
  object; version field + add-only fields (the owner's `bx_carry` record works this way) [ref:systems/collection-sim.md §2].
- Clear the carry at match end and when `MatchId` does not match; a player joining mid-match starts at 0 points
  (Core B) or takes the team's round wins from the Score Manager (Core A).
- No currency, no inventory, no timers in the save. A rollback of the island resets saves: test on a private code.

---

## 3. Which device or module carries each system (device ladder)

Island setting -> device -> widget carried by a device -> Verse. Rounds, teams, storm, respawn, spectating and the
elimination feed are native; Verse only carries the score across rounds and picks the game ([[fortnite-fit]] §3-4).

| System | Carried by | Verse needed for | Lesson / limit |
|---|---|---|---|
| Session | Island Settings: max players A 6-12 (3 teams x 2-4), B 12-16 (all four sizes (default), not in the references); Total Rounds up to 100; Join In Progress = Spawn During New Round; Auto Start 15 s, force at max + 5 s; queue 5 s (verify: no source in the references) | - | Auto Start 0 = 90 s pre-game [ref:level-metrics-and-speed.md §1.7] |
| Round machine | native rounds + one **Round Settings device** per round (Round option All or 1-100; On Round Start transmits a channel) (verify: option names from the web page only) | the round index (§2) | round change ~11 s and restarts Verse; set Round Winner 2 s, Round Score 1.5 s [ref:level-metrics-and-speed.md §1.7; web:dev.epicgames.com using-round-settings-devices] |
| Game cards | per card: Player Spawn Pads + Barrier hollow box per pad (start hold), props, a Storm Controller; all **Enabled at Game Start = off, Enable When Receiving From channel n** | picking the card when the order is random | Core A: one card per POI (10+); fixed order per version needs no Verse at all |
| Start hold | Barrier, Zone Shape Hollow Box 1 x 1 x 3 tiles, opened with one `Disable()` | - | the OG BOX PVP fix [ref:fortnite-fit.md §3 row 1] |
| Loadout | Item Granter (first one Clear Inventory, Grant = All); random kit = granter per slot + `GrantItemIndex` | one shared random index per round | 0.3 s gap between clear and grant [ref:fortnite-fit.md §2] |
| Loadout / map vote | **Vote Group + Vote Option devices** (time limit, tie event) | read the result, enable the card | whether it draws its own UI: (verify in digest) [ref:fortnite-fit.md §2] |
| Teams | Island Settings Teams 3 (A) / FFA (B); Team Settings & Inventory per team | keep team over rounds only if native does not | never a second team concept in Verse [ref:fortnite-fit.md §2] |
| Round end (PvP) | Spawn Limit 1 + storm; last team standing ends the round natively | - | storm ends camping; last beacon radius >= 5 m [ref:fortnite-fit.md §3 row 2] |
| Round end (show game) | **Timer device** per game (its own countdown) + Capture Area / Trigger / Damage Volume for the win or fail | placement order, `EndRound(Agent)` with the winner | `EndRound` needs an instigating agent (verify: web cite only) [web:dev.epicgames.com verse-api round_settings_device/endround] |
| Score | Score Manager + Elimination Manager; scoreboard columns via Stat Creator; Tracker for "first to 10" | sync carry -> Stat Creator on round begin | Max Trackers on HUD 0-6 [ref:fortnite-fit.md §2] |
| Title card | **HUD Message device**, display time 2 s, `SetText` + `Show` | the text per card | text max 150 characters (verify: not in the references) [web:dev.epicgames.com verse-api hud_message_device] |
| Announcer line | Audio Player (one cue per game) or Conversation device line | - | no licensed voice or songs [ref:fortnite-fit.md §5] |
| Spectate | native, automatic when the spawn limit is used up | - | dead time = round length / 2 on average [ref:level-metrics-and-speed.md §3] |
| Rank | Stat Creator bar or scoreboard column; Accolades on wins | points, tiers, save | award XP on actions only, never time [ref:fortnite-fit.md §2] |
| Version tag | Island Code Display setting + version text in the code line (description / title "[FIXES]") | - | Rapid "versão 47" [ref:formats/party_arcade.md §6] |
| Codes | keypad of Buttons + Lock / Conditional Button | code table (ids), one redemption per player | no text input exists [ref:fortnite-fit.md §4] |
| LTM slot | Real Time Clock (weekend window) + a channel that swaps in the event cards | date check | options not read: (verify in digest) [ref:fortnite-fit.md §3 row 47] |
| E1 heist | Capture Item Spawner (cash bag) + Capture Area (van); Skilled Interaction (vault, 50 % good zone); guards = the other team with native weapons | bag value, team cash total | NPC Guard Spawner only to fill an empty team; the 30-alive cap in fortnite-fit is for Creature Spawner waves (verify for guards) [ref:fortnite-fit.md §4]; E1 as robbers vs guards (players) is this file's own design, the seen Rob A Bank uses NPC guards |
| E2 escape run | rooms as cards in a row; Teleporter to the next room; Player Checkpoint; Creature / Guard Spawner waves | random room order, run timer | finite by nature: one evening, or race two squads |
| E3 one-verb weekend | the verb as one item for everyone (push / knockback item, pickaxe on physics props, fishing rod) | - | a twist on A / B rounds, not a sim with a bar to 100 % [ref:formats/animals_evolution.md §12 b1] |
| Feedback | native damage numbers, elimination feed, Accolades, VFX Spawner + Audio Player parked | - | park effect devices; never spawn at runtime [ref:level-metrics-and-speed.md §5 rule 10] |

**Show games from native parts** (Core B card list, (default); every rule known from a playground or TV):
last one standing on shrinking floor (Prop Mover + Damage Volume), king of the hill (Capture Area), hot potato (Capture
Item + Timer: holder eliminated at 0), musical chairs (Chair devices + Audio Player + Timer), floor is lava (Damage
Volume steps raised by Timer channels), tag / hide and seek (Prop-O-Matic or one-hit melee team), push-off on a
platform (knockback item, guess which items are allowed). Red light, green light needs motion detection in Verse
(read character velocity during "red" only, every 0.2 s) - API name (verify in digest).

---

## 4. Verse modules (score across rounds and the glue)

Keep each module small and event-driven; no per-tick loop outside the one red-light window.

| Module | Owns | Listens to | Writes |
|---|---|---|---|
| `pa_cards` | game card rows: id, channel, title text, rule line, loadout index, timer s, win type (last alive / capture / time) | - | - (read-only data; a new card = a new row) |
| `pa_round` | round index (guide method or `RoundNumber`), match id, which card plays now (fixed list or seeded random without repeats) | `RoundBeginEvent` | transmits the card's channel; title card text |
| `pa_carry_store` | load / migrate / clear carry; profile load and save | round begin, player join / leave | CarryMap, ProfileMap |
| `pa_score` | placement points per card, team round wins, match end check (first to 10 / last game) | Elimination Manager, Capture Area, Timer events | carry, Stat Creator, `EndRound(Agent)` |
| `pa_rank` | rank points per match result, tier word, Accolade | match end | ProfileMap |
| `pa_loadout` | shared random kit index, vote result | Vote Group events, round begin | Item Granter calls |
| `pa_codes` | code table, one redemption per player | keypad | RedeemedCodes, Cosmetics |
| `pa_events` | LTM window (date / time), which event cards replace normal cards | Real Time Clock | the event flag |
| `pa_rlgl` | only if red light is in the card set: one 0.2 s check during "red" | the light Timer | eliminations |

Performance: everything else is devices. Verse never moves players, props or the storm; it never builds UI a device
can show (Verse UI is wiped at every round change anyway) [ref:fortnite-fit.md §4; SKILL.md §5].

---

## 5. Numbers and curves (start values to tune)

All **(default)** unless tagged: starting points from the leaders' visible numbers and [[level-metrics-and-speed]],
to be tuned with a stopwatch on a private code.

**Timing** (gate 5):

| Item | Core A (round arena) | Core B (show) | Source |
|---|---|---|---|
| Join -> first real action | <= 15 s | <= 20 s (title card included) | Rapid guess <= 15 s, Squid guess 20-40 s [ref:formats/party_arcade.md §3] |
| Round / game length | 90-180 s, storm-ended; hard cap 3 min | 60-120 s per game (Squid timer 01:20 seen) | [ref:level-metrics-and-speed.md §5 rule 4]; [yt:a-3F_7NpZP4 f2 via formats/party_arcade] |
| Gap between rounds | <= 15 s = 2 + 1.5 + ~11 s | same | [ref:level-metrics-and-speed.md §5 rule 3]; CONFLICT: format rule 3 says <= 10 s (guess) |
| Match | first team to 10 round wins (Rapid rule), ~20-25 min | 5 games + finale ~10-12 min | Rapid loading screen; session 11.3 min Squid [api] |
| Respawn in round | none (spawn limit 1) | none; eliminated watch the rest of one game only | [ref:formats/party_arcade.md §7] |
| Beat | a fight every ~30 s | a beat every ~6 s (push, light change, chair) | [ref:level-metrics-and-speed.md §5 rule 5] |
| Title card | 2 s, then control | 2 s, then control | (guess) [ref:formats/party_arcade.md §12 rule 5] |

**Arena size:** first contact <= 27 m from every spawn (5 tiles, 5 s); one Core A location 6-10 tiles across (guess
from Rapid frames); sightlines <= 50 m for AR, fights at 7-15 m for shotguns [ref:level-metrics-and-speed.md §2, §5].

**Points (Core B):** 1st 10, 2nd 7, 3rd 5, 4th-8th 3, rest 1; finale double. **Everyone plays every game** - no
elimination from the show before the finale, because a player knocked out in game 1 of 6 would watch ~10 minutes
(the "loser watches half" rule) [calc from ref:level-metrics-and-speed.md §3]. Squid eliminates; we do not copy that.

**Rank:** 50 points per tier (Rapid shows "Bronze I 0 / 50"); win +12, top-3 +6, played +2, a round won +1; 4 metals x 3
steps = 12 tiers; no loss of points in the first 6 tiers (default; newcomer shield of this format).

**Rotation:** Core A 10+ locations at launch, 3 new per version (Rapid 41+); Core B 6+ games at launch, 1 new per
week; never the same card twice in a row; a voted map wins only if >= 50 % voted (default).

**Update rhythm:** 1-5 versions a week for PvP [SKILL.md §7]; an LTM weekend every 1-2 weeks (guess cadence,
[ref:formats/party_arcade.md §12 rule 11]).

**Event modes:** E1 heist round 3-4 min (van timer 03:33-03:54 seen on Rob A Bank), robbers win at 25 % of the map's
loot banked (Rob A Bank's threshold), guards win by time or by eliminating all; E2 escape run 8-12 rooms of 30-60 s;
E3 one verb, 48 h. None counts for rank more than a normal match.

---

## 6. First 60 s and first 10 minutes (target)

| Time | Beat | System |
|---|---|---|
| loading | three lines of 3-10 words: win condition, team, the twist ("3 duos / first to 10 wins / the floor turns to lava at 0:60") | loading screen |
| 0-5 s | spawn inside a Barrier box on the round's location (or spectate the running round if the server is mid-round) | session, start hold |
| 5-7 s | title card "ROUND 1 - FISH HARBOUR" or "GAME ONE - HOT POTATO" 2 s + one announcer line | title card |
| 7-15 s | loadout granted (or the vote ends), barrier drops, first move | loadout, vote |
| 15-60 s | first fight / first light change / first push; native damage numbers, elim feed | core verb |
| 1-3 min | round ends by storm or last team; winner 2 s, score 1.5 s, next location in <= 15 s | round machine |
| 3-10 min | rounds 2-4 in three different places; team score moves; the twist shows on screen in every round | rotation, score |
| match end ~20 min (A) / ~11 min (B) | rank bar fills (+12 / +6 / +2), "NEXT MATCH" starts at once; the LTM board says "LAVA WEEKEND SAT-SUN" | rank, LTM |

No lobby walk, no kiosks, no tutorial panel, no playtime-reward panel (MECCHA D1 9 has all four)
[ref:formats/party_arcade.md §12 b2-b3]. Stopwatch later: join -> control; round start -> first damage; last elim ->
next control; time spent spectating per match.

---

## 7. Screen and world

HUD budget: Core A = team mode, **<= 4** persistent custom elements, native combat HUD kept (health, quickbar, minimap
row, storm, alive count, elim feed) [ref:hud-budget.md (f) rules 1, 3, 8]. Core B: **<= 3** (the Pillars / party
line; hud-budget has no "party show" row - applying it is a guess) [ref:formats/party_arcade.md §6].

| Slot | Core A element | Core B element |
|---|---|---|
| top-centre | name + code + version as text or pill, <= 3 % H (Island Code Display first) | same pill, then the game timer below it, one hero number |
| under the minimap row | 3 team rows compact, one line each | - |
| above health | rank bar "SILVER II 32 / 50" <= 7 % H | rank bar (optional, counts as 1) |
| middle-left | Fortnite's key-hint list for the one custom verb | key hint "Push" (native list) |
| top-centre, transient | title card 2 s; objective line (heist / escape) one at a time | title card 2 s |
| centre | crosshair and interact prompt only | same |

Count: A = pill + team rows + rank = 3 (room for 1; but rank, version tag and objective line each need a gate-4 form with "who asked", and the owner asked for none - propose, do not default); hud-budget rule 6 says team modes use the two team colours only, Core A has three (as Rapid) - CONFLICT, flag; B = pill + timer + rank = 3.
**Conflicts, flagged, decide per build:** the show timer at 5 % H vs hud-budget rule 5 (hero number only for sim money
and horror timer); 3 team rows at 3 % H each = 9 % H vs rule 3 (<= 4.5 % H under the minimap) - compress to **one
row of three scores** "R 4 · G 7 · B 3" at <= 4.5 % H; the pill at 3-4 % H on party leaders vs rule 4 (<= 3 %)
[ref:formats/party_arcade.md §6, §12 rules 7-8; ref:hud-budget.md (f) rules 3-5]. Default: stay inside hud-budget.
Never: "Playtime Reward" panels, a custom player card or hotbar over the native one in PvP, a "FAVORITE CREATOR" banner
[ref:hud-budget.md (f) rule 12; ref:formats/party_arcade.md §12 b2, b6].

World first: the rule of a show game lives in the arena (finish line, a giant light, chairs, a lava stripe, numbered
bibs as colours); LTM and version on a board in view of the spawn; loadout choices as vote pads, not a menu.

---

## 8. Build order and tests

1. **Round machine on a private code** (two cards, no art): Island Settings, Round Settings x2, spawn pads + barrier
   per card, Item Granter, storm, carry record. Test: round 1 -> 2 gap <= 15 s measured; the carry survives `EndRound`;
   the round index is right for a late joiner; Verse restart costs nothing visible.
2. **Score + match end + rank.** Test: first to 10 (A) or show total (B) ends the match and starts the next without a
   menu; rank writes once per match; rejoin keeps rank, a stale carry is ignored.
3. **Card roll-out** to 10 locations (A) / 6 games (B) with title cards. Test: no card twice in a row; each card has
   first contact <= 5 s; each game ends by itself by its timer.
4. **Look slice** (gate 8): one location or one show arena in the final look next to two gate-3 frames; then roll out.
5. **Votes, codes, version tag.** Test: a vote resolves in <= 10 s; a code redeems once.
6. **HUD pass** (gate 4, the 10-line checklist of [[hud-budget]] (f)) and the speed table filled with measured values
   (gate 5) on 12 real players.
7. **Launch.** **Gate after launch (days 1-3):** Core A D1 >= 30 % and >= 2.0 sessions per player per day (Rapid 43 /
   2.56, FORT LOCK 40 / 2.20 [api]; CONFLICT: Guards vs Players 34 / 18 has only 1.42 sessions, so >= 2.0 is a target, not a floor every human-PvP island clears); Core B D1 >= 20 % and >= 2.0 sessions (Squid 22 / 2.29). Under target: shorten
   rounds and the gap, cut dead time, fix the first minute - do not add a shop or an economy [SKILL.md §7]. Then the
   version rhythm and the first LTM weekend; measure the LTM by sessions per day that weekend, not by players.

---

## 9. Money within Epic's rules

Sell looks and access, never the win and never the round [ref:fortnite-fit.md §5]:
- fine (later): island-only cosmetics that do not overlap the Item Shop (win celebration effect, bib colour, a title
  over the head), a supporter tag;
- flag "Consequential to Gameplay": anything that changes a round (a loadout pick, an extra vote) - better not sold at all;
- never: paid weapons or kits, paid revives, paid random items without odds, V-Bucks packs (NUKE shape), XP for time.
The retainers in this cluster show no shop at all [ref:formats/party_arcade.md §9]; monetize only after the gate after
launch passes. Details in [[monetization]].

---

## 10. Where the one new word goes

Keep the skeleton: other players as the opponent, native verbs and weapons, rounds under ~3 min with instant
restart, three rules on the loading screen, native HUD + <= 3-4 custom elements, a visible version.
Own one of these, and only one per pitch [ref:formats/party_arcade.md §12 c]:
- **the twist rule** seen in 30 s (floor turns to lava at 0:60, team-up by emote, three teams, a push item),
- **the location set** (own POIs, a theme per version) or **the show skin** (own host, own game names),
- **the weapon pool** (voted, random, one class) or **the team size** (2v2v2, 4 x 4).
Title shape: a known format or playground rule + a number or tag in 2-4 words ("2V2V2", "10 ROUNDS", "[FIXES]");
gate every word with `F words` ("minigame" D1 median 20, "roguelike" 19, "clean the" 11 [api words via
[[formats/party_arcade]] §12 rule 15]). A known rule from TV or the playground replaces the tutorial; a real show or
film name needs a Fortnite licence (Squid Game assets are licensed through Epic; a film tie-in is a paid deal).
The "minigame" label on a clean PvP core cut D1 by 33-58 % (Minigame Pillars 14 vs PILLARS 33) - a variety playlist is
a weekend mode, not the core.

---

## 11. Open points

- No round, gap or first-action timing of any leader was stopwatched (Rapid, Squid, Frenzy); every timing above is a
  target from [[level-metrics-and-speed]], not a measured leader value.
- Current round in Verse: Epic's guide says "no API" while the API page lists `RoundNumber` on `round_settings_device`;
  test both in the digest before building `pa_round`.
- Vote Group: whether it draws its own UI is unknown; Real Time Clock options not read.
- Red light motion check and the allowed push / knockback items: API names and item list not verified.
- HUD conflicts (show timer 5 % H, team rows, pill height) are open between [[formats/party_arcade]] §6 and
  [[hud-budget]] (f); the defaults here follow hud-budget.
- Event modes E1-E3 have no retention data on an island whose core is human rounds; measure the LTM weekend before
  making it permanent. SUPER SNAKE (50,689 a day, D1 18) and The Floor Is LAVA itself were never seen in video.

---

## Verification (skeptic, 2026-12-03)

**Checked.** 22 island rows re-run with `fn_platform.py island` (snapshot `scratchpad/epic`) in two batches: Rapid, GENESIS SQUID, Frenzy, FORT LOCK, Guards vs Players, Minigame Pillars, SUPER SNAKE, Floor Is LAVA, Rob A Bank, MECCHA, SQUID ESCAPE, NUKE, CLEAN BALL HOUSE, CLEAN SNOW, Glass Bridge, plus Creeper, Zombie Raiders, Party Golf, Minigame Box PVP, VIOLET, Guess the Meme Song. `words` for minigame (D1 20), roguelike (19), clean the (11), pillars (best PILLARS 33). Ten factual claims traced to references: 4 maps x 256 KB, EndRound restarts Verse + persistable carry, 11 s round gap and 2 s / 1.5 s screens, Auto Start 15 s, Barrier Hollow Box 1x1x3, Item Granter 0.3 s gap, Vote Group + Vote Option, Skilled Interaction 50 % zone, Max Trackers 0-6, Squid Game licensed assets, loading-screen rules, 25 % heist bank, HUD rules 1, 3-6.

**Corrected.**
- Sessions range "2.20-10.13" for human rounds excluded Guards vs Players (1.42); now 1.42-10.13, and the >= 2.0 launch bar carries a CONFLICT note (§0, §8).
- NPC Guard Spawner "<= 30 alive" was borrowed from Creature Spawner waves in fortnite-fit; reworded and marked (verify).
- E1 "robbers vs guards (players)" flagged as own design: the seen Rob A Bank uses NPC guards.

**Marked (verify), not backed by the references:** session size ranges (marked default), queue 5 s, Round Settings option names, HUD Message 150 characters, EndRound instigating-agent rule, "no API for current round" / `RoundNumber` (web citations only; already an open point in §11).

**Conflicts noted next to the line:** HUD rule 6 (two team colours) vs three teams; rank, version tag, objective line, votes and codes are extras the owner did not ask (SKILL.md no-unasked-extras, gate 4 forms) - offer, do not default. Island numbers (players, D1, D7, sessions, minutes, trend) all matched the snapshot; no wrong island number found. Monetization section matches fortnite-fit §5 and SKILL.md (no power, no paid random without odds, after the post-launch gate). Save design matches collection-sim §2 (4 x 256 KB, whole-object writes, `bx_carry` pattern).

**Trust: medium-high.** Numbers and device names are solid; Verse API names and web-only Epic doc claims are unverified, and all timings are targets, not measured leader values.
