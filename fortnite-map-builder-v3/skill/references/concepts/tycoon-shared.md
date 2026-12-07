# BUILD AN AQUARIUM [TYCOON] - tycoon with one shared rare source (route R1, pitch + spec level)

Skill: fortnite-map-builder v3, route R1 (new map): gates 1, 2, 3, 7, 6 at concept level, gates 4, 5 and the scope
trace at spec level, gate 8 planned (no editor, nothing built). Blueprint: `references/systems/tycoon.md` (plot tycoon
with a shared tiered source, public value sign, clocks, offline storage). The reserve-tank rule is taken from
`systems/idle-factory.md` §2 / §5. Date: 2026-12-03.
Data: Epic API snapshot `scratchpad/epic` (full days 23-29 Nov 2026) via `fn_platform.py` [api]. Numbers tagged
**(default)** are start values to tune on a private code. Numbers tagged **(sim)** come from
`concepts/_work/tycoon_shared_econ.py` (300 runs, idealised player: 3 s per pad, 8 s per creature buy, gets ~35 % of the
bubbles he wants, wins 20 % of Moon Eggs). **(verify)** marks a device or API behaviour the skill's references do not
confirm.
Own theme, own creatures: the aquarium ring, the Current, the Moon Egg and every creature name below are original.
None of them appears as a title word in the snapshot (`words`: puffbulb, starwhale, lantern eel, prism jelly,
tidelight, moon egg = 0 islands). No brainrot, no Star Wars, no Roblox game's name, art or layout.

Before-pitch check ([[owner-preferences]] §8): tycoons are not on his rejected list, and he has never built one. His only
sim, Break and Steal an Egg, failed on a 1:1 port, guardian rigs, per-tick followers and custom UI art. This concept
avoids all four: own theme, nothing moved per tick by Verse, creatures stand still in tanks, and no custom menu at
launch. The plot cannot be robbed. The only thing another player can take is the Moon Egg, on the way home.

---

## 1. Pitch (German, design-gates.md §12)

```
**BUILD AN AQUARIUM [TYCOON]** - „Es ist ein Tycoon, aber alle acht Aquarien greifen in dieselbe Strömung."
- Vorbilder: Star Wars Droid Tycoon (97.382 Spieler/Tag, D1 59 %), BUILD A HOUSE (15.153/Tag, D1 44 %), klein und stark: Miner Tycoon 2 (1.557/Tag, D1 58 %, 2,39 Sessions/Tag). Fällt durch: BUILD A SUPERMARKET (D1 15 %), weil Solo-Laden ohne geteilte Quelle, ohne öffentlichen Wert und ohne Uhren, die weiterlaufen.
- Passt zu Fortnite: 7/10 - Verse-Ökonomie plus eigener Cash-Block
- Tempo: erste Aktion nach ~5 s (Pad 1 liegt 4 m vor dem Spawn), Runde = keine (Endlos-Session, Kauf alle 3-35 s), Pause 0 s
- Gefühl: Kauf alle 3-35 s, jeder lässt ein Teil sichtbar ins Aquarium fallen; erste 10 s: Pad 1, der erste Tank fällt mit Platsch ein, Fische schwimmen los; Kauf: Tank-Schild rollt hoch
- HUD: Fortnite-eigen + 2 eigene Elemente (Cash-Block unten links, nächste Uhr oben links) + 1 kurze Server-Zeile
- Clip: Mond-Ei-Countdown läuft ab, das Ei steigt auf dem Gezeitenfelsen aus dem Wasser, drei Spieler rennen über die Stege, einer schnappt es und trägt es leuchtend heim - Schnitt - es schlüpft ein Starwhale in Galaxie-Optik, sein Tank-Schild springt auf $4.8K/s
- Wiederkommen: Mond-Ei alle 6 Min. in der Lagune - wer zuerst dran ist, trägt es heim / Reservetank füllt sich offline (3-8 h), Tauchglocke 30 Min., Glow Tide alle 2,5 h, Samstag 20:30 UTC Deep-Night-Show; fair: Neulinge 15 Min. nicht abschlagbar beim Tragen, Gewinner-Pause, Splitter für die anderen, nichts Bezahltes am Mond-Ei
  (Das Verb allein hält niemanden - es halten die Basis, die verdient, andere Spieler in Reichweite und die Uhren.)
- Schwachstelle: „Aquarium" zieht null (keine Insel über 100 Spieler/Tag, ein AQUARIUM TYCOON mit 48/Tag und D1 10 % gibt es schon), und ohne IP liegt der größte Tycoon dieser Bauart bei 15.153/Tag - Wiederkommen ist belegt, Traffic nicht.
```

---

## 2. Gate log (gates 1-8 + scope trace)

```
GATE SHEET - BUILD AN AQUARIUM [TYCOON] - 2026-12-03
1 Sentence:   "Es ist ein Tycoon, aber alle acht Aquarien greifen in dieselbe Strömung."            PASS
              12 words, one "aber", no "und"; format word "Tycoon" (genre row tycoon, platform-data §2) and
              "BUILD A" in the title; verbs: build (step on a pad), grab (interact), carry - all native
              (fortnite-fit §1: walk + interact + carry). The change is a thing in view at spawn: a water channel
              with priced, glowing creatures drifting past every one of the 8 plots. Not a system.
              EN title sentence (sim form): "Build your aquarium - grab the glowing ones off the shared current."
2 Fit:        FFS 7/10 (C1 2, C2 1, C3 1, C4 2, C5 1) - lowest: C2 / C3 (one Verse economy package and a
              persistent cash block)                                                       PASS, NAMED COST
              Veto check (fortnite-fit §5): nothing needed - no text input, names only via Player Reference,
              no outfits granted, no raffle (the egg is won by speed), no paid random items, no XP for time.
              8-of-10 verb: walk + step on pads / press interact + carry a creature home.
              Systems in the first 5 min: plot claim (D Player Spawner + V), pads (D Trigger + Billboard, V price
              check), income tick (V), the Current (D Prop Mover / animated track + Button, V tier roll), carry
              (D Capture Item Spawner -> Capture Area), tank slots (V), value sign (D Billboard + Player Reference,
              V sum), Moon Egg clock (D Real Time Clock / Timer + V), cash block (V UI).
              C1 2 native interact/carry loop; C2 1 = one sim economy package; C3 1 = one persistent custom
              cluster (cash, $/s, multiplier), nothing must be opened in the first 5 min; C4 2 = released devices
              only, creatures static in tanks, the Current moves on devices not Verse ticks, effects placed;
              C5 1 = Star Wars Droid Tycoon, same verb, 97,382/day.
              Cost in one line: one sim economy package (Verse) + a 3-item cash block + weekly data rows.
3 Reality:    genre tycoon (fn_platform genres, re-run today): 85 islands >= 1,000/d, median D1 14 % / D7 2 %,
              1.26 sessions/d, 12 % reach D1 30; 5 of 22 large (>= 5,000/d) in the no-return band
              (platform-data §2). Median D1 < 15 % -> the concept copies the retaining sub-format: "a collection
              sim in tycoon clothes" (tycoons.md §0, §11): inside the cluster the 7 islands with >= 1.8 sessions/d
              hold median D1 49 / D7 39; D1 >= 30 group 1.93 sessions, D1 <= 12 group 1.17.
              leaders:  Star Wars Droid Tycoon 7865-8305-9184   97,382/d, D1 59 / D7 41, 1.92 sessions, 57 min/session
                        BUILD A HOUSE 8810-6988-0934           15,153/d, D1 44 / D7 25, 1.95 sessions, 44.8 min
              retainer: Miner Tycoon 2 2311-7649-8274           1,557/d, D1 58 / D7 42, 2.39 sessions, 126 min
                        (also STEAL THE OIL TYCOON 1,914/d, 49 / 41, 2.42; Brainrot Card Tycoon 4,347/d, 55 / 39, 2.06)
              loser:    BUILD A SUPERMARKET [TYCOON] 5751-6977-2703  64,475/d, D1 15 / D7 3, 1.40 sessions
                        (also CUT YOUR GRASS TYCOON 23,062/d, 9 / 2, 1.16)
              near miss: Infinity Tower Tycoon 7,901/d, 32 / 16, 1.59 (tycoon skeleton, no shared tiered source)
              theme control: AQUARIUM TYCOON 2602-0919-0957  48/d, D1 10 / D7 5, 1.29 (the noun alone does nothing)
              what the retainers do that the loser does not: one source of tiered units the whole server shares
              (grab first, rare spawns announced), income shown on every unit in the world, >= 3 clocks that keep
              running while away + offline earnings, rebirth that keeps the collection, a public value number,
              weekly versions (tycoons.md §11 points 1-6). The Supermarket is first-person, solo, a day clock that
              only runs while you play, a quest card [yt:9ljEMH6cvIw f2].
              frames looked at (8): tycoons/q0EgfmnsDzM_f1, tycoons/WtMLlAadj6E_f2, tycoons/JXXk9N7QaLk_f2 (Droid);
              tycoons/wIWiZxJQys0_f1 + fresh wIWiZxJQys0_f2, _f3 (BUILD A HOUSE, pulled today with yt_frames.py
              into concepts/_work/frames_house/); brainrot_sims/01_..._-Ry293HcVCU_f1, 02_..._82z_cffBsJY_f2
              (STEAL THE BRAINROT, the shared-lane reference); tycoons/9ljEMH6cvIw_f2 (loser).
              title words (fn_platform words):
                tycoon   4,247 listed, 46 >= 1,000/d, median D1 16, best Droid 97,382 / 59  -> format word, keep
                build a    308 listed,  8 >= 1,000/d, median D1 18, best SUPERMARKET 64,475 / 15 -> format word, keep
                build an    90 listed,  0 >= 1,000/d                                   -> grammar only
                aquarium    36 listed,  0 >= 100/d, best DATE NIGHT [AQUARIUM] 69 / 3  -> theme noun, pulls nothing
                fish       760 listed,  5 >= 1,000/d, median D1 13                     -> caption word, not in title
                egg        542 listed, 29 >= 1,000/d, median D1 12                     -> caption word ("MOON EGG" in captions)
                moon       330 listed,  1 >= 1,000/d, D1 15 (CLEAN THE MOON 2,820)     -> caption word
                reef / deep sea / lagoon / tide / glow: 0-1 islands >= 1,000/d          -> not used in the title
4 HUD:        native pass: HUD Controller hides health/shield, minimap, build bar, resources, native quickbar
              (reason: no combat, no weapon verb); kept: interact prompt, Fortnite key-hint list (Input Trigger
              "Show on HUD"), player count top-right, scoreboard with a Stat Creator column "Value", Island Code
              Display = Show + watermark (the identity element; no logo on the HUD - owner allows a logo on the
              loading screen and lobby only, owner-preferences §4).
              custom: 2 persistent groups + 1 transient of budget 8 groups / 20 items:
                A cash block @ bottom-left - cash, $/s, rebirth multiplier - never leaves
                B soonest public clock @ top-left - "MOON EGG 2:41" / "GLOW TIDE 14:59" - never leaves (one clock)
                C server line @ top-centre under the code pill - Moon Egg grab / hatch, Legendary+ - <= 3 s
              groups incl. native key hints: 4 of 8; items: 6 custom + <= 3 hint lines = 9 of 20; centre box empty.
5 Speed:      first action ~5 s (pad 1 at 4 m) ; loop = endless session, a buy every 3-35 s in the first 10 min
              (sim: max gap median 33 s, p90 37 s) ; round gap 0 s ; respawn 1 s (no damage anyway) ;
              beat: income tick 1 s, buy 3-35 s, Moon Egg every 6 min ; longest dead time <= 37 s (sim p90)
6 Clip:       10-s clip: countdown 0:03 on the lagoon board, the Moon Egg rises on the Tide Rock in a soft white
              light, three players sprint down three jetties, one holds interact 0.8 s and carries it home
              glowing; cut to the hatch tank: a galaxy Starwhale bursts out, the tank label reads "$4.8K/s".
              first frame / thumbnail: one galaxy Starwhale in a dark glass tank, "$4.8K/s" over it, the lit
              aquarium ring behind; film mode: not needed (3 small HUD groups); code visible: Island Setting.
7 Come-back:  worksheet in §4 below; one more round: Moon Egg every 6 min + next pad always < 60 s away;
              tomorrow: reserve tank (offline, 3-8 h cap), Dive Bell 30 min, Glow Tide every 2.5 h, Saturday show;
              update rhythm ~1 version a week (Droid v1.34 in ~7 months); target >= 1.8 sessions/player/day
              (fail line 1.5). Ten checks 9 / 10 at design level (#3 needs the grey-box playtest).
              Server 8 players, 8 plots. Newcomer shield: 15 min untaggable while carrying, first shard counts 2.
              Monetization (group A only, after the launch gate): x2 cash 30 min with duration stated, +1 tank
              slot, bigger reserve tank, cosmetic tank glass / light skins.
Scope:        every launch line in §3 carries [owner: ...] / [genre sheet n] / [aber]; offers (one object each):
              likes on the sign; codes keypad; plot paint; pickaxe "polish" boost; playtime gifts board.
8 Look:       PLANNED - one finished plot (12 tanks, sign, 2 tiles of the Current, one jetty) in real Fortnite coastal
              pieces, client still at eye height next to tycoons/wIWiZxJQys0_f1 (lot + value sign) and
              tycoons/q0EgfmnsDzM_f1 (earners in a row with world labels); dusk and night grade side by side.
Weak spot:    the title noun pulls nothing and no non-IP tycoon of this shape is above 15,153/day; the Moon Egg's
              own effect has never been measured alone.
```

### 2.1 Genre sheet (gate 3, max 10 lines, every line tagged with a frame I looked at)

| # | Line | Frame |
|---|---|---|
| 1 | One tiered source for the whole server in a space every base sees: Droid's feed "Beskar Droid (Common) spawned at the Sandcrawler"; Steal the Brainrot's red lane runs through the middle of the base ring with priced creatures walking on it | q0EgfmnsDzM_f1; 82z_cffBsJY_f2 |
| 2 | Earners stand in a row on pads / bays, each with a floating "$/s" label (9.88M/s, +25.80M/s) and a value (387.82T); the rate lives in the world, the HUD shows only the total | q0EgfmnsDzM_f1 |
| 3 | A public value sign per lot: owner name + "Home Value $1,445,757,725" + 132 likes, lots side by side, neighbours' houses in view from your own | wIWiZxJQys0_f1, _f3 |
| 4 | Clocks: Droid shows 3-4 at once (MEGA CRATE 01:27:41, NEXT CRATE 07:41, NEXT MISSION 27:41, PLAYTIME 14:02 0/3); House runs one event clock (3:46:45 -> 3:44:59 across f1-f3) | WtMLlAadj6E_f2; JXXk9N7QaLk_f2; wIWiZxJQys0_f1-f3 |
| 5 | HUD from 4 groups (House: bottom-left stack of clock / tickets / money with "24,991/s +35 %", key hints, 2-slot quickbar, native player count "8") to ~9 groups (Droid) | wIWiZxJQys0_f1-f3; WtMLlAadj6E_f2 |
| 6 | Requirements are printed on the machine in the world ("PLACE DROID", "DROIDS REQUIRED 2/3"); actions are world stations with Fortnite's interact prompt | JXXk9N7QaLk_f2 |
| 7 | The plot is built from real Fortnite pieces and real props (doors, vending machine, popcorn cart, plants), dark interior walls, wood floor; Droid's tier is the material (gold glow on the droid) | wIWiZxJQys0_f2, _f3; q0EgfmnsDzM_f1 |
| 8 | Centre of the screen: only Fortnite's interact prompt ("ETERNAL MACHINE"); timers and boards at the edges and in the world (event schedule as world text) | -Ry293HcVCU_f1; 82z_cffBsJY_f2 |
| 9 | Server size 8 (native player count "8" in every House frame); third person everywhere except the loser | wIWiZxJQys0_f1-f3 |
| 10 | Loser shape: first person, one store, quest card "Stock the Soda on a shelf", day-state pills, no other player in view | 9ljEMH6cvIw_f2 |

Not measured in any frame: plot size in tiles (Droid bay spacing ~1 tile, guess), join -> first buy, belt interval.

---

## 3. System list (from `systems/tycoon.md` §1, plus the reserve tank from `systems/idle-factory.md` §2)

Scope sources: `[owner: ...]` his recorded words; `[genre sheet n]` the table above; `[aber]` the gate-1 change.
Owner words used: secret egg = "Every 5 minutes a secret egg spawns with a timer - it is not about the egg, it is that
I do not want someone else to get it" (retention-hooks §0); "es geht um max playtime" (owner-preferences §2);
Roblox design approach and "Hyperstimulation" (owner-preferences §2, 2026-11-29); rarity "common normal, rare
glowing, rarest galaxy" (§3); "zones/pads auto-open on step-on" (§4); this run's request "Mach weiter sim Games".

### 3.1 At launch (the retention core - tycoon.md rows 1-8, 10-12, 14)

| # | System | What the player sees | Carried by | Source |
|---|---|---|---|---|
| 1 | Profile + save | plot, creatures, cash, levels survive leaving; rejoin rebuilds in <= 3 s | Verse persistence, 2 of 4 maps (`tycoon_profile`, `tycoon_social`), write on change + every 30 s | [owner: "max playtime"] |
| 2 | Plot ownership | 8 plots in a ring, one per player, claimed on join | 8 Player Spawners (disabled until claimed), `tyc_plot` | [genre sheet 3, 9] |
| 3 | Build list (40 step-on pads) | step on a lit pad: the next piece of the aquarium rises (coral beds, kelp lamps, glass walls, tank frames) | Trigger + Billboard "KELP LAMP $212", pre-placed hidden props, `creative_prop.Show` | [owner: step-on pads] |
| 4 | Currency + income | one number, its rate, ticks every second | `tyc_economy` 1 s loop (the only loop) | [genre sheet 2] |
| 5 | 12 tank slots | every 3rd pad opens a glass tank; a creature in it shows "Lantern Eel - Rare - $60/s" above the glass | tank prop + Capture Area + Billboard | [genre sheet 2] |
| 6 | **The Current** (shared tiered source) | a 4 m water channel rings the lagoon in front of every plot; a creature in a bubble drifts past every 4 s with name, tier colour and price; press to buy, carry it home | Prop Mover / animated track with a parked pool of bubble props re-skinned per spawn (verify Prop Mover options), Button per bubble, Capture Item Spawner, `tyc_source` (roll, pity, feed) | **[aber]**, [genre sheet 1] |
| 7 | Moon Egg (contested timed spawn) | every 6 min an egg rises on the Tide Rock in the lagoon; first to hold interact 0.8 s carries it home; it hatches an Epic or better | §4 hook 1 | [owner: secret egg "I do not want someone else to get it"] |
| 8 | Collect + reserve tank | online: income goes straight to cash; offline: the reserve tank on the plot fills (4 fill stages + "FULL" light), walk over its pad to collect | Trigger pad, mesh stages, `fac_offline` pattern | [genre sheet 4] |
| 9 | Upgrades (2 lines) | "LV 4 -> 5  $1.2K" button on every tank; reserve tank size +1 h | Conditional Button (verify method names), price rows | [genre sheet 6] |
| 10 | Public value sign | at each plot gate, facing the Current: "<NAME>'S AQUARIUM - $12.4K/s - VALUE $3.1M", readable at 20 m | Player Reference + Billboard, `tyc_sign` (update throttled to 1 per 2 s) | [genre sheet 3] |
| 11 | Leaderboard | native scoreboard column "Value"; lagoon board top 3 by value | Stat Creator; Player Reference x3 | [genre sheet 3] |
| 12 | Rebirth | stall on the plot prints "REBIRTH: 31/40 pads - 1/3 Rare"; cash and pads reset, creatures kept, +50 % | stall + Pop-Up Dialog confirm, `tyc_rebirth` | [owner: Roblox approach] |
| 13 | Clocks | Moon Egg 6 min, Dive Bell 30 min, Glow Tide 2.5 h, offline reserve, Saturday show (week 1) | Real Time Clock (GMT only) + Timers, `tyc_clock` | [owner: secret egg], [genre sheet 4] |
| 14 | Dive Bell (mission) | send one creature down for 30 min; it returns with a shell crate (cash + small Rare chance); runs offline | bell prop + Button "SEND", world timer on the bell | [genre sheet 4] |
| 15 | Offline earnings + welcome-back | one small dialog on join: "+$184K while away - reserve tank 100 %"; one button COLLECT | Pop-Up Dialog (verify join timing), `GetSecondsSinceEpoch` (verify) | [genre sheet 4] |
| 16 | Feedback | buy sound + price flip, "+$" roll-up, tier reveal on hatch, server line for egg and Legendary+ | Audio Player, placed VFX Spawners, HUD Message | [owner: Hyperstimulation] |
| 17 | Session frame | max players 8, no rounds, join in progress spawns on own plot, Mutator Zone: no damage, no build | Island Settings, Mutator Zone | [genre sheet 9] |

Verse modules (plumbing only, tycoon.md §4): `tyc_catalogue`, `tyc_profile_store`, `tyc_plot`, `tyc_pads`,
`tyc_economy`, `tyc_source` (the Current), `tyc_slots`, `tyc_sign`, `tyc_rebirth`, `tyc_clock`, `hook_moon_egg`,
`tyc_dive`, `tyc_offline`. Data budget: ids and counts only, cash as float, version field.

### 3.2 Week 1-4 (content and offers - each needs his yes, scope trace)

| Week | Adds | Source |
|---|---|---|
| 1 | **Saturday show "DEEP NIGHT"** 20:30 UTC (first one on the first Saturday after launch); **Tide Book** index with a set bonus per completed tier (+0.25x); 5 new creature rows | hook 5 (§4); [genre sheet 4] |
| 2 | mutations as data rows: Gold (x2 $/s, x5 price), Moonlit (x4, x20, only during Glow Tide and the show); 5 creature rows | tycoon.md row 13 |
| 3 | stage 2 build list (second floor, +4 tanks) for rebirth 3+; offer: likes on the value sign (one like per visitor per plot per day) | tycoon.md rows 9, 10 |
| 4 | first themed Glow Tide variant ("Aurora Tide": a new tier colour on the Current for 10 min); offer: codes keypad (48 h codes for videos) | tycoon.md rows 17, 18 |
| after the launch gate | money, group A only: x2 cash 30 min (duration stated), +1 tank slot, bigger reserve tank, tank glass / light skins (flag "Consequential to Gameplay" where it changes income) | tycoon.md §9 |

Never: paid Moon Eggs or a paid head start / notifier for the egg, paid Current luck, a purchase prompt when the
reserve tank is FULL or on the welcome-back dialog, paid random creatures (no odds-flag product at all), "XP" /
"Battle Pass" wording, rewards for likes (tycoon.md §9, retention-hooks §4).

Not built (library extras, offer only, one object each): free placement grid (month 2 if D1 holds), saved layouts,
plot paint, pickaxe "polish" boost on a tank, playtime gift board.

---

## 4. Hook stack (retention-hooks.md recipe 2.4 "Tycoon", 5 hooks) and Roblox worksheet (gate 7)

### 4.1 The five hooks

| # | Hook (catalogue no.) | Horizon | Holds | Rule / line it keeps |
|---|---|---|---|---|
| 1 | **Moon Egg** - contested timed spawn (#1) with broadcast (#8) | 6 min | session | won by speed, never a draw; nothing paid near it; loser catch-up = Moon shards |
| 2 | **Dive Bell** - private mission timer (#18) | 30 min | session + return | real time, never restarts to push a purchase |
| 3 | **Glow Tide** - announced-ahead server event (#9 with #22 form) | 2.5 h, 10 min long, 15-min lead | session | free for all present; odds board switches to event odds (sum 100 %) |
| 4 | **Reserve tank** - offline earnings with cap (#32) + welcome-back (#34) | 3-8 h | return | the cap is the only limit; never the only hook (THROW FOOD 30 / 9 had only this) |
| 5 | **DEEP NIGHT** - weekly show (#13) | week | return | free; never sells show access or server luck |

Moon Egg build (retention-hooks §3, adapted to a tycoon with 8 plots):
- **Clock:** UTC grid every 6 min (hh:00, :06 ... :54), same on every server; paused inside a Glow Tide and the show.
- **Warning:** lagoon board + HUD clock B always ("MOON EGG 2:41"); T-60 s server line "MOON EGG IN 60 s"; T-10 s a
  soft white light column on the Tide Rock + a low chime (never a golden beam - owner-preferences §8).
- **Place:** always the Tide Rock in the lagoon centre; 8 radial jetties, one per plot, all 24 m long (< 5 tiles), so
  every plot is the same distance away by construction.
- **Grab:** Button with interact time 0.8 s; the hold is interrupted if another player starts a hold (verify), so a
  rival can contest it.
- **Carry home:** the egg becomes a Capture Item; the carrier is slowed ~15 % (Movement Modulator, verify) and glows;
  server line "MIA HAS THE MOON EGG". A rival who stays within 2 m of the carrier for 1 s knocks it loose (Verse distance
  check at 2 Hz only while an egg is carried, verify); the dropper cannot re-grab for 3 s. Fallback if the playtest
  finds this messy: no knock-loose, the contest is the race and the hold only.
- **Deliver:** into the hatch tank on the own plot (Capture Area); hatches after 2:00 with a reveal per [[game-feel-rules]] §3 (<= 1.5 s; 2.5-3 s only 1-in-10K+) and a
  server line "MIA HATCHED A MOONRAY". The roll happens on grab: Epic 70 %, Legendary 25 %, Mythic 4.5 %, Secret
  (Moonray) 0.5 %, shown on the lagoon board.
- **Unclaimed:** gone after 30 s with a puff; the next egg is not moved earlier.
- **Winner cooldown:** the last winner cannot grab the next egg (one spawn); a "WON" ring showing it is an offer.
- **Catch-up:** every player who touched the egg or held / knocked during that spawn gets 1 Moon shard (presence alone
  does not count, AFK rule); 5 shards = an own Moon Egg in the hatch tank. Newcomers (first 15 min) cannot be knocked
  loose, and their first shard counts 2.
- **Fairness maths:** 8 players, 10 eggs an hour -> about 1.25 eggs per player per hour if equal; with the cooldown
  and shards a player who never wins still gets one egg about every 30-40 min of real trying (default, tune).

Clock table, UTC (no two scheduled announcements in the same minute):

| Clock | Start | Announcements | Check |
|---|---|---|---|
| Moon Egg | minutes = 0 mod 6 | T-60 at minutes = 5 mod 6 | - |
| Glow Tide | 00:40, 03:10, 05:40 ... (every 150 min = 25 egg slots, so the minute stays 40 / 10) | T-15 at :25 / :55 | 40 and 10 mod 6 = 4, 25 and 55 mod 6 = 1: never on an egg minute |
| DEEP NIGHT | Sat 20:30 UTC, 30 min | board from Monday; T-15 line Sat 20:15 | replaces eggs 20:30-21:00 and absorbs the 20:40 Glow Tide |
| Dive Bell | per player, from SEND | on the bell only; HUD only in welcome-back | private, no server line |
| Event-driven lines (grab, deliver, hatch, Legendary on the Current) | - | one queue, >= 30 s apart, each <= 3 s | game-feel §12 #24 |

### 4.2 Timeline

| Horizon | What pulls the player | Visible where |
|---|---|---|
| 0-60 s | the next pad is always lit and affordable within 3-35 s; income ticks every second; the Current drifts priced creatures past the plot | pads and world labels; cash block A |
| 5 min | the Moon Egg (every 6 min, average wait 3 min from join); a Legendary on the Current is announced to everyone | HUD clock B, lagoon board, server line C |
| 15 min | the first hatch reveal; tank upgrades; the rebirth stall passes 50 % ("REBIRTH 26/40 pads - 1/3 Rare") | the plot |
| 1 h | the Dive Bell comes back every 30 min with a shell crate; the next Glow Tide is announced 15 min ahead on the board and in clock B | bell timer on the plot; lagoon board; clock B |
| day | the reserve tank fills while away (3 h at start, up to 8 h with upgrades) and greets the player once; the Glow Tide runs ~10 times a day at fixed UTC times | reserve tank stages on the plot; welcome-back dialog |
| week | DEEP NIGHT, Saturday 20:30 UTC: three Moon Eggs in waves, Moonlit mutations on the Current, a new creature row revealed live; a version a week with new rows | lagoon board from Monday; thumbnail swap on Saturday |

### 4.3 Roblox worksheet (roblox-method §2, in order)

1. **Toy:** step on a glowing pad and a glass tank or coral piece rises out of the sand with a "+$2.5/s" pop; then pull a
   glowing creature out of the drifting Current and carry it home. Verbs: walk, step on a Trigger, interact, carry.
2. **Loop:** pads -> $/s -> buy creatures off the Current into tanks -> more $/s -> more pads -> rebirth (keep the
   creatures, +50 %). One lap 3-35 s at the start.
3. **Number:** cash in $, with $/s and the rebirth multiplier, bottom-left; moves every second.
4. **Visible status:** the aquarium itself (tanks glow in tier colour, a galaxy Starwhale reads across the lagoon), the
   value sign facing the Current, the native scoreboard column "Value", the lagoon top-3 board.
5. **Friction + shield:** one Current and one Moon Egg for 8 players - grab first, knock an egg carrier loose. Shield:
   nothing on a plot can be taken; newcomers untaggable 15 min; winner cooldown; shards; no paid anything near it.
6. **Session-end hook (minute 20):** rebirth stall ~70 %, Dive Bell "back in 12:40", reserve tank "full in 3:00",
   Moon Egg in 2:41, Glow Tide in 1:24:00.
7. **Come-back clocks:** <= 1 h: Moon Egg 6 min, Dive Bell 30 min; day: reserve tank 3-8 h, Glow Tide at fixed UTC
   times; week: DEEP NIGHT.
8. **Weekly show / live ops:** DEEP NIGHT every Saturday; every version = data rows (creatures, a tier colour, a
   mutation, a Glow Tide variant), no new system.

**Ten checks (roblox-method §5):** 1 "Build your aquarium, grab rare fish first" (7 words, verb in the title) PASS;
2 native verbs, playable with all custom HUD hidden (prices and rates are in the world) PASS; 3 grey-box: do testers
repeat it unprompted for 60 s? OPEN (playtest); 4 interaction ~5 s, first earned reward ~7 s, first upgrade < 30 s
PASS; 5 one number moving every 1 s PASS; 6 stranger at 20 m reads the sign and the glow PASS; 7 another player changes
my outcome within 5 min (a bubble taken, the first Moon Egg) with 8 per server PASS; 8 losses bounded: only an egg in
transit, < 10 min of earnings PASS; 9 at minute 20 a goal is unfinished and clocks <= 1 h and >= 1 day run PASS;
10 weekly drop = data rows PASS. **9 / 10, #3 open.**

**Players per server:** 8 (tycoon.md §3, House runs 8 [genre sheet 9]; collection-sim's 6 is the conflict noted
there - with 8 plots the Moon Egg has the rivalry the owner described; pacing is solo-friendly and tested with 2-3).
**Newcomer shield:** first 15 min untaggable while carrying the egg; first shard counts 2; nothing on the plot can be
lost at any time.

---

## 5. The first 10 minutes, beat by beat (target; sim numbers for a median player)

| Time | Beat | System |
|---|---|---|
| 0-5 s | loading card: logo + one tip naming a clock: "A Moon Egg rises in the lagoon every 6 minutes!" | clock |
| 5 s | spawn on the own plot (sand, one empty tank frame), pad 1 lit 4 m ahead; in view: the Current drifting a Puffbulb ($150) and a blue Lantern Eel past the gate, two neighbour aquariums glowing with their value signs, the lagoon board "MOON EGG 4:12" | plot, pads, Current, sign |
| 7 s | pad 1 ($20 of $50): a kelp lamp rises, "+$2.5/s" | pads, economy |
| 17-60 s | pads 2-7; pad 3 opens tank 1 (glass rises with a water fill); cash rolls up every second (sim: 19 $/s at 1:00) | pads |
| 1:00-2:00 | first walk to the Current (8 m): buy a Common Puffbulb ($150, pays back in 25 s), carry it home, drop it in tank 1: "Puffbulb - Common - $6/s" appears over the glass | Current, carry, tanks |
| 2:00-3:00 | a server line "LEGENDARY TIDE NAUTILUS ON THE CURRENT" - someone else buys it; first tank upgrade "LV 1 -> 2 $90" | broadcast, upgrades |
| ~3:00 (or up to 6:00) | T-60 line, the light column on the Tide Rock, the first Moon Egg: 8 players run the jetties; a newcomer who loses gets 1 shard (counts 2) | Moon Egg |
| 3-5 min | pads 14-20 (sim: pad 20 at ~4:41, 233 $/s at 5:00); first Uncommon Coral Hopper; the Dive Bell unlocks with pad 13: send the Puffbulb down, "BACK IN 30:00" on the bell | pads, Current, Dive Bell |
| 5-8 min | the egg winner's hatch reveal plays across the lagoon (2:00 after delivery); tank 5 opens; the reserve tank shows its first fill stage "full in 3:00:00" | reveal, reserve |
| 8-10 min | ~27 pads, 9 tanks, first Rare; rebirth stall "27/40 pads - 1/3 Rare" (sim: 750 $/s at 10:00); the next Moon Egg; no purchase gap so far over 37 s (sim p90) | rebirth, clock |
| leaving ~25 min | rebirth 1 at 24-30 min (sim p10-p90, median 27.7; real players slower: plan 25-35); visible: Dive Bell 12:40, reserve "full in 3:00", Moon Egg 2:41, Glow Tide 1:24:00 | come-back |

No tutorial panel. World text teaches: each pad names its piece and price, each tank its creature / tier / $/s, the
rebirth stall its requirement, the lagoon board the egg odds and the Current's odds + pity counter.

---

## 6. Feel checklist items that matter most here (game-feel-rules.md §12, §2, §5)

| # | Item | Pass for this map | How it is met |
|---|---|---|---|
| 3 | Promise done | first buy <= 10 s (tycoon row) | pad 1 at 4 m, $20 of $50 start cash |
| 7 / 9 | No silent input, clear "no" | every pad, bubble, tank button, bell answers within 100 ms; too little money = error sound + red price, no dialog | Audio Player per device type, price label turns red |
| 16 | Waits occupied | the 2:00 hatch, the 30 min bell and the egg countdown all run in parallel with pads | design; never a forced wait in the first 10 min |
| 17 | Fixed beat | the number moves every 1 s; summed "+$" pop once per second | `tyc_economy` 1 s tick, one pop |
| 18 / 20 | First upgrade and purchase gaps | first upgrade < 60 s; no gap > 60-90 s in the first 10 min | sim: max gap median 33 s, p90 37 s |
| 22 | Reveal tiers | by class per [[reveal-choreography]]: Common / Uncommon 0.8 s plain; Rare / Epic glow 1.3 s; Legendary / Mythic 1.35 s with own sound + server line; only 1-in-10K+ 2.8 s | placed VFX Spawner bursts, never runtime-spawned |
| 23 | Odds and pity | Current odds 60 / 25 / 10 / 4 / 0.9 / 0.1 = 100 %; egg odds 70 / 25 / 4.5 / 0.5 = 100 %; pity counter visible, never resets silently | lagoon board text from the same data rows |
| 24 | Broadcasts | only egg events and Legendary+; <= 3 s; >= 30 s apart | one queue (§4.1) |
| 25 | Centre box | only Fortnite's interact prompt | HUD forms below |
| 28 | Lost progress | the only loss is an egg in transit; rejoin keeps everything; crash loses <= 30 s | 30 s batch save |
| 30 | Effects | no ambient particles, no bloom halo, sequence, not stack ([[game-feel-rules]] §9); camera shake off; no screen flash; glow by emissive material | owner-preferences §3, §8 |
| 33 | Leave screen | >= 3 come-back reasons visible at minute 20 (sim rule) | bell timer, reserve tank, clock B, rebirth stall |
| 34 | Dark patterns | none: no prompt at FULL, no paid egg / luck / skip, no "must stay" wording, no XP for time | §3.2 "Never" |

---

## 7. Start numbers (all (default) unless tagged; tune on a private code with a stopwatch)

**Build list, stage 1 (40 pads; tycoon.md §5 curve):** start cash $50; pad 1 $20; each pad x1.30; every 3rd pad is a
tank pad (opens a tank, no income); every other pad is an earner whose payback is 8 s at pad 1 and x1.13 longer per pad.

| Pad | Cost | Its own $/s | Reached (sim, median player) |
|---:|---:|---:|---|
| 1 | $20 | 2.5 | 0:07 |
| 10 | $212 | 8.8 | ~1:30 |
| 20 | $2.9K | 35.8 | ~4:40 |
| 30 (tank 10) | $40.3K | 0 | ~12 min |
| 35 | $150K | 293 | ~19 min |
| 40 | $556K | 591 | ~24-27 min |

Total income (sim median): 19 $/s at 1 min, 233 at 5 min, 750 at 10 min, 2.7K at 20 min.

**Creatures on the Current** (one bubble every 4 s for the whole server; Fortnite rarity colours; owner: "common
normal, rare glowing, rarest galaxy"):

| Tier | Launch creatures (5 rows per tier = 30 rows) | Chance | $/s | Price | Payback | Material |
|---|---|---:|---:|---:|---:|---|
| Common | Puffbulb, Pebble Ray, Kelp Snail, Sandhop, Bubble Crab | 60 % | 6 | $150 | 25 s | matte |
| Uncommon | Coral Hopper, Fan Shrimp, Reed Seahorse, Dotfin, Shell Turtle | 25 % | 18 | $600 | 33 s | matte, green trim |
| Rare | Lantern Eel, Blink Squid, Glass Angler, Ripple Ray, Lamp Crab | 10 % | 60 | $2,250 | 38 s | blue emissive stripes |
| Epic | Prism Jelly, Tidecat, Aurora Puffer, Mirror Shark, Bell Octo | 4 % | 210 | $9,000 | 43 s | purple glow |
| Legendary | Tide Nautilus, Sun Manta, Crystal Orca, Ember Eel, Halo Jelly | 0.9 % | 900 | $45,000 | 50 s | strong gold glow, no halo |
| Mythic | Starwhale, Nebula Ray, Comet Koi, Void Angler, Night Leviathan | 0.1 % | 4,800 | $300,000 | 63 s | galaxy |
| Secret | Moonray (Moon Egg only, 0.5 % of eggs; later show rows) | - | 24,000 | not for sale | - | galaxy + moon-white |

Shown odds = real odds, sum 100 %. **Pity:** the Current guarantees a Legendary or better at the latest after 150
spawns (= 10 min), counter on the lagoon board ("LEGENDARY DUE IN 37"); it never resets silently.
**Moon Egg roll:** Epic 70 / Legendary 25 / Mythic 4.5 / Secret 0.5 (free, won by speed; still shown).

**Tanks:** 12 in stage 1 (pads 3, 6 ... 36); +2 per rebirth up to 30 (pre-placed hidden). Tank level: +10 % $/s per
level, cost x1.15 per level from $90, a x2 milestone every 25 levels. A better creature replaces the weakest; the old one
goes to the bench (never lost).
**Reserve tank (offline):** 3 h of the permanent rate at start, +1 h per size level (5 levels: $5K, $25K, $125K, $600K,
$3M), max 8 h; 100 % efficiency; timed boosts never count offline. One cap, one bar. (Conflict, named: tycoon.md §5 says
8 h from the start; idle-factory §5 wants the storage full again in 3-5 h so players return twice a day - this concept
takes the shorter start because the target is >= 1.8 sessions a day.)
**Dive Bell:** 30 min; returns a shell crate worth 10 min of current income + 15 % Rare, 3 % Epic creature.
**Glow Tide:** 10 min, every 2.5 h: the Current rolls Uncommon+ only and Rare+ chances x2 (event odds board, sum 100 %).
**Rebirth:** requirement all 40 pads + 3 creatures of Rare or better in tanks (tycoon.md: stage pads + 3 named-tier units;
Droid: 10K + 3 Basic); +50 % cash multiplier per rebirth; resets cash, pads, tank levels; keeps creatures, index,
reserve size; every 3rd rebirth unlocks the next stage (week 3). Rebirth 1: sim median 27.7 min (p10 24.4, p90 30.2);
plan 25-35 min for real players. Numbers never stop: K, M, B, T, Qa suffixes.
**Server:** 8 players, 8 plots.

---

## 8. HUD list (gate 4; budget sim / tycoon 8 groups / 20 items)

| Slot | Element | Type | Items |
|---|---|---|---|
| top-centre | Island Code Display (Island Setting, with watermark) | native | 1 |
| top-centre, below | **C** server line (transient, <= 3 s) | custom | 1 |
| top-left | **B** soonest public clock | custom | 2 |
| top-right | native player count | native | 1 |
| middle-left | Fortnite key-hint list via Input Trigger "Show on HUD": Home, Tide Book (week 1) | native list | <= 3 |
| bottom-left | **A** cash block: cash (hero number 5-6.5 % H), $/s, rebirth multiplier | custom | 3 |
| centre | Fortnite's interact prompt only | native | - |
| hidden | health / shield, minimap, build bar, resources, native quickbar (HUD Controller; reason: no combat, no weapon or pickaxe verb at launch) | native off | - |
| Tab | scoreboard column "Value" (Stat Creator) | native | - |

Count: custom 2 persistent groups + 1 transient; with the key hints 4 groups of 8; 9 items of 20. Everything else lives
in the world: pad prices, tank labels, the value sign, the reserve tank fill, the bell timer, the rebirth requirement,
the lagoon board (egg odds, Current odds + pity, Glow Tide schedule, top 3). No logo on the HUD, no hotbar, no menu at
launch (the Tide Book in week 1 opens only on the player's key, centred, red X).

HUD request forms (hud-native §7):

| | A cash block | B soonest public clock | C server line |
|---|---|---|---|
| 1 Fact | how much money I have and how fast it grows | when the next shared moment starts (Moon Egg, Glow Tide, show) | someone got the egg / a Legendary+ |
| 2 Who, when | every player, always; changes every 1 s | every player, always; changes every 1 s | every player, a few times an hour |
| 3 Already shown? | none - no native currency display for a Verse float; scoreboard shows value, not cash | none - Fortnite has no native event clock for this | none - the feed shows eliminations only |
| 4 Native means | Stat Creator bar cannot show floats with suffixes and a rate (verify); so Verse UI carried by the economy device | Timer device shows one timer per device; B switches between three clocks, so one Verse UI line; the Timer stays a fallback | HUD Message device (verify) |
| 5 Slot | bottom-left, where native health would be (hidden) | top-left, empty in Fortnite's HUD | top-centre under the code pill |
| 6 Leaves when | never - [genre sheet 5]: every tycoon leader shows money + rate (House bottom-left) | never - [genre sheet 4]: House keeps one event clock; at most one HUD timer (retention-hooks §0 rule 2) | after 3 s |
| 7 Who asked | genre sheet 5 (still wIWiZxJQys0_f1) | [owner: secret egg - the clock is the point]; genre sheet 4 | [owner: "I do not want someone else to get it"] - the broadcast is the rivalry |

---

## 9. The look in 6 lines, and the first frame

1. **Palette:** lagoon night-blue #0B2340, tank water teal #1C8FA6, pale sand #E8D9B5, weathered pier wood #8A6A4A,
   coral accent #FF6F59; rarity glow cyan #4FF0E0 and galaxy violet #7B5CFF; HUD money green #3BE58C on a dark pill #101820.
2. **Materials:** real Fortnite coastal pieces (wooden piers and jetties, rope posts, stone sea walls, glass panels, real
   rock and coral props); tanks = glass box props with a water material; creatures matte -> emissive stripes -> galaxy
   by tier; no bloom halos, no ambient particles, no flat-colour or grey surfaces.
3. **World layout:** 8 plots (4 x 3 tiles = ~20 x 15 m each) on a ring at r ~28-43 m around a lagoon of r ~18 m; the
   Current is a 4 m water channel ring at r 22-26 m (panner material, bubbles on a track); 8 radial jetties, 24 m each,
   cross the Current to the Tide Rock (8 m wide) in the centre.
4. **Plot:** gate + value sign facing the Current -> pad path -> 12 tanks in a U (3 rows of 4) -> reserve tank with its
   collect pad -> Dive Bell at the water edge -> rebirth stall by the gate; the whole plot <= 15 m deep, every neighbour
   in view across the water ([genre sheet 3]).
5. **Light:** blue hour with a low moon so the glow reads and the plots stay readable; dusk vs night grade shown side by
   side for him to pick; any lighting values he approved elsewhere are not touched.
6. **Lagoon board** (one 3D light-box sign with a frame and edge light, not a flat texture): egg countdown + odds,
   Current odds + pity, Glow Tide schedule, top 3 by value. No shop panel anywhere.

**First frame after spawn:** the own plot at blue hour, pad 1 lit 4 m ahead, the Current drifting a priced Puffbulb and a
blue-glowing Lantern Eel past the gate, two neighbour aquariums glowing across the water with their value signs, the
lagoon board "MOON EGG 4:12" behind.
**Thumbnail (1920 x 1080 and 1440 x 1920, real gameplay capture only):** one galaxy Starwhale filling a dark glass tank,
"$4.8K/s" label above it, the lit ring of aquariums soft behind, title BUILD AN AQUARIUM; reads at 160 px as one violet
glow on deep blue. Alternative A/B: before / after plot split "$2.5/S" vs "$12.4K/S" (tycoons.md §10).

---

## 10. Build order with tests, and the gate after launch

1. **Toy on a private code** (no art): one plot, 40 pads, 12 tanks, save / load, plot claim / release.
   Test: pad 1 within 10 s; stopwatch list of purchase gaps, none > 60 s in the first 10 min; rejoin rebuilds the plot
   from the save in <= 3 s.
2. **The Current + tiers + carry + 8 plots** with 4-8 testers. Test: first creature in a tank by 2:00; a tester sees
   someone else buy a Rare+ within 5 min; nobody waits > 30 s for an affordable bubble; 8 joins at once rebuild 8 plots
   without a hitch; odds board equals the data rows.
3. **Moon Egg** (clock, warnings, hold, carry, knock-loose, hatch, shards, cooldown). Test (retention-hooks §5 items
   3, 7-10): a contested egg in the first 6 min with 3+ players and someone else wins one; no two scheduled
   announcements in one minute; an unclaimed egg vanishes at 30 s; a newcomer cannot be knocked loose; a player who
   loses 5 eggs in a row holds 5 shards and hatches his own.
4. **Dive Bell, Glow Tide, reserve tank, welcome-back.** Test: at minute 20 two clocks are visible and one is under
   15 min; end the game, wait 2 min, rejoin on a **published private code**: reserve grows by exactly rate x 120 s
   (edit-session pushes reset saves - idle-factory §2); the dialog appears once, after the player can move.
5. **Value sign, scoreboard column, lagoon board, rebirth.** Test: rebirth 1 within 20-35 min for a stopwatch player;
   a neighbour's sign is readable at 20 m on Low.
6. **Look slice (gate 8):** one finished plot + 2 tiles of the Current + one jetty, client still at eye height next to
   wIWiZxJQys0_f1 and q0EgfmnsDzM_f1; then roll out the ring.
7. **HUD pass (gate 4) and the screenshot review (gate 9, game-feel §12):** 1080p stills of spawn, mid-play, an egg
   race, a hatch, the leave moment; HUD count on the still.
8. **Launch** with 30 creature rows, 6 tiers + Secret, stage 1 build list, the first DEEP NIGHT scheduled.
   **Gate after launch (days 1-3, `F island SNAP <code>`):** D1 >= 30 % and >= 1.5 sessions per player per day is the
   fail line (tycoon.md §8; target D1 40 % / 1.8 sessions, the leaders' 1.92-1.95). D1 < 20 % = fix the first five
   minutes (pad spacing, Current price, first egg) before anything else. D1 holds but sessions < 1.5 = the come-back
   layer is wrong (reserve cap too long or short, welcome-back not seen, Moon Egg too rare to matter): fix that before
   content. Pass = one version a week, each a creature set, a tier colour or a Glow Tide variant.
   (Conflict named: retention-hooks §5 and collection-sim set D1 40 % / 2.0 sessions for sims; this is a tycoon, so
   30 / 1.5 is the fail line and 40 / 1.8 the target.)

---

## 11. Honest weak spot, and what the data cannot promise

- **The title pulls nothing on its own.** "aquarium" has no island above 100 players a day; an island called AQUARIUM
  TYCOON already exists at 48 a day with D1 10 %; "fish" titles are a pile of thin "Fish for X" sims (Fish Deep For
  Eggs D1 12, Fish for Secret Animals D1 11). Discover traffic has to come from the thumbnail and from the tycoon
  format words ("BUILD A" median D1 18, "tycoon" 16 - both carried by the system, not the word).
- **Scale is not in the data.** The only tycoon of this shape at scale, Droid (97K), has Star Wars and an Epic launch;
  the same IP by another creator sits at 3,093 a day. Without IP the best of this shape is BUILD A HOUSE at 15,153; the
  smaller retainers are 1.5K-4.3K a day. Honest expectation if it works: retention like the retainers, traffic in the
  low thousands unless clips or a featured slot lift it.
- **The Moon Egg is unproven on its own.** The contested spawn has never been seen alone on a Fortnite leader; its
  effect cannot be separated from base, tiers, rebirth and offline income (one-week correlations, retention-hooks §6).
  With 8 players an egg every 6 min may feel like "never mine" - shards and the cooldown are the guess that fixes it.
- **Engine and device risk:** 8 plots x 12-30 glass tanks with water, ~100 billboards and a moving channel on Low
  settings are not measured; the knock-loose check, the hold interruption, the Movement Modulator slow, the Pop-Up on
  join and the Conditional Button methods are all (verify). The Current's motion on Prop Movers is the one piece that
  most likely needs a fallback (a fixed row of stalls that restock, like a lane without movement).
- **All economy numbers are defaults.** The sim player is idealised (no walking, a fixed share of bubbles); real
  rebirth 1 will be later than 27.7 min, and the reserve-tank hours are a design guess to tune against sessions a day.
- **The data cannot promise D1** of an unlaunched island, that 8 is better than 6 per server here, or that the theme
  reads as "aquarium tycoon" and not as one more "fish for" sim in a 160 px tile. Days 1-3 decide (§10 gate).
