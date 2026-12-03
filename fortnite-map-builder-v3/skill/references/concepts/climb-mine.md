# JUMP FOR SPARKITS - climb / height sim concept (route R1, pitch + spec level)

Skill: fortnite-map-builder v3, route R1 (new map), gates 1, 2, 3, 7, 6 at concept level, gates 4, 5 + scope trace at
spec level, gate 8 planned (no editor in this step). Built on `references/systems/climb-height-sim.md` (the climb verb)
with the skeleton of `references/systems/collection-sim.md`. Verb choice: **climb / jump floors**, not the pickaxe -
reasons in the box below.
Data: Epic API snapshot `scratchpad/epic` (full days 23-29 Nov 2026), `fn_platform.py`. Tags: **(default)** = start value
to tune on a private code; **(sim)** = from `concepts/work_climb/climb_econ.py` (300 runs, idealised free player: perfect
jumps, 30 % chance to lose a spawn race, hazard loss 0 / 12 / 20 / 30 % by floor band; real players are assumed ~1.3x
slower (guess)); **(verify)** = device or API behaviour not confirmed in the skill's references.
Own theme, own creatures: the Sparkits, the Storm Spire, the Eye, the Roosts and every name below are original. No
brainrot, no GO UP name, castle facade, floor colours or layout; no Roblox game's name or art.

**Why climb and not mine** (one decision, written down): the climb has one proof at scale (GO UP FOR BRAINROTS 215,121
players a day, D1 59 / D7 54, 6.15 sessions) while both mining retainers are small (Miner Tycoon 2 1,557 a day, MINE FOR
BRAINROTS 1,587) and the mining traffic sits with non-retainers (BREAK THE MOUNTAIN 35,907, D1 13). The climb's 8-of-10
verb is native movement (C1 = 3) where the pickaxe-on-props verb scores 2, and the sibling concept
`concepts/steal-collect.md` already uses the pickaxe and a quarry theme - a second pickaxe concept would compete with it.

---

## 1. Pitch (German, design-gates.md §12)

```
**JUMP FOR SPARKITS** - „Es ist Only Up als Sim, aber jeder Blitz setzt oben ein seltenes Wesen frei."
- Vorbilder: GO UP FOR BRAINROTS (215.121/Tag, D1 59 %), Only Up Fortnite! (78.813/Tag, D1 28 %). Fällt durch: Jump For Eggs (D1 25 %), weil der Sprungwert vom Trainings-Pad kommt statt vom Klettern und keine Uhr unter einer Stunde läuft; Climb Scary Worm Tower (D1 11 %) ist nur ein Lauf ohne Basis.
- Passt zu Fortnite: 8/10 - eigene Verse-Ökonomie plus Stats-Block
- Tempo: erste Aktion nach ~3 s (Etage 1 ist ein Sprung vom Spawn), erstes Wesen daheim <= 30 s, keine Runden (Endlos-Session), Pause 0 s, Sturz zurück ins Spiel <= 10 s
- Gefühl: alle <= 10 s eine Belohnung (Etage, Fund, Kauf); erste 10 s: Sprung auf Etage 1 mit Lande-Ton, die Höhenzahl rollt; Kauf: das Nest wächst sichtbar
- HUD: Fortnite-eigen + 3 eigene Elemente (Stats-Block unten links, nächste Uhr oben links, aktive Boosts unten rechts nur während eines Boosts) + 1 kurze Server-Zeile
- Clip: Ring glüht auf Etage 6, Blitz schlägt ein, ein Mythic-Sparkit springt raus, zwei Spieler hechten hin - der Gewinner springt ins Sturmauge und fällt 45 m bis vor sein eigenes Nest
- Wiederkommen: Donnerschlag alle 5 Min. auf einer Blitzstange - wer zuerst dran ist, kriegt das Charged-Sparkit / Aurora-Legendary für alle alle 2 h, Nest verdient offline (8 h), Tagescode, Samstag 21:30 MEZ „THE BIG ONE"; fair: Neulinge 15 Min. nicht vom Turm zu stoßen beim Tragen, Gewinner setzt den nächsten Schlag aus, kein PvP, nichts Bezahltes am Blitz
  (Das Verb allein hält niemanden - es halten die Basis, die verdient, andere Spieler in Reichweite und die Uhren.)
- Schwachstelle: GO UP ist der einzige Kletter-Sim, der hält - alle anderen (auch Jump For Eggs mit Basis, Index und Codes) liegen bei D1 <= 27 %; „Sparkits" zieht null Klicks, und ob der Sprung pro Spieler per Gerät stufbar ist, zeigt erst der Test am Tag 1.
```

Sim sentence (gate 1, title form): *"Jump for Sparkits (to fill your Roost)."*

Before-pitch check ([[owner-preferences]] §8): the rejected list has **10 FLOORS** (a tower where floors vanish,
PvP, "echt arsch") and dislikes instant-death boundaries. This is a different game: no PvP, no vanishing floors - the
floors are the progress ladder and never disappear; no instant death in the air - a fall lands you in the sea around
the hub (you swim back, only the carried Sparkit is lost); every hazard is telegraphed 1 s ahead. It is also not a 1:1
port: GO UP's verb and skeleton are the method, the storm, the bolt spawns, the Eye and the creatures are new.

---

## 2. Gate log (gates 1-8 + scope trace)

```
GATE SHEET - JUMP FOR SPARKITS - 2026-12-03
1 Sentence:   "Es ist Only Up als Sim, aber jeder Blitz setzt oben ein seltenes Wesen frei."      PASS
              15 words, one "aber", no "und"; format word "only up" (1,072 titles, 12 >= 1,000/d, median D1 20)
              + "Sim"; verbs jump / run / carry (native, fortnite-fit §1.1); the change is a thing seen in the
              first 30 s (bolts hitting the floors above the spawn, each leaving a glowing Sparkit). Not a system.
              Title form (sim): JUMP FOR SPARKITS.
2 Fit:        FFS 8/10 (C1 3, C2 1, C3 1, C4 2, C5 1) - lowest: frame + screen (one Verse sim-economy package
              and a small custom stats block)                                                 PASS, NAMED COST
              Veto check (§5): nothing - no text input (codes = button keypad), no player names as world text
              (scoreboard / Player Reference only), no granted outfits or pickaxes, no raffles (every contest is
              first-to-touch), no XP for time.
              8-of-10 verb: sprint-jump between platforms (native movement is the challenge; falling keeps its
              native consequence) + carry.
              Systems first 5 min: movement switches (N), floors = static props (D), jump tiers (D Player
              Movement Settings, V maps level -> tier), floor landing triggers (D + V), bolt spawns (D VFX
              Spawner + Button, V roll / timer), carry (D Capture Item Spawner), the Eye shaft (geometry), sea
              trigger (D + V clears carry), Roost slots + income (V), collect pad (D Trigger + V), upgrade stall
              (D + V price), clocks (V + D Billboard), stats block (V UI). One economy package -> C2 1.
              C4 2: released devices only; hazards on Prop Mover / Timer device schedules, never moved by Verse
              per tick; effects parked, never spawned; < 1,000 placed actors planned.
              Cost in one line: one sim economy package + 3 custom HUD elements + content rows every week.
3 Reality:    sub-format: climb sim with a base (GO UP form), filed by Epic under steal_collect.
              genre steal_collect: 64 islands >= 1,000/d, median D1 22 % / D7 9 %, 1.41 sessions/d, 2 of 24
              large in the no-return band. The pure climb (parkour): 141 islands, median D1 9 / D7 2, 24 of 33
              large in the no-return band -> the concept copies the retaining sub-format (earning base + 3-horizon
              clocks + weekly show), never the run.
              leaders:  GO UP FOR BRAINROTS 7875-7934-3852   215,121/d, D1 59 / D7 54, 6.15 sessions, 19.3 min
                        Only Up Fortnite! 4366-9611-6988       78,813/d, D1 28 / D7 13, 1.42 sessions, 16.2 min
              retainer: GO UP (above; highest repeat rate of the brainrot cluster); small: Jump For Plants
                        4851-5203-0051  302/d, 40 / 15, 1.99; Infinity Tower Tycoon 6586-8735-3733 7,901/d,
                        32 / 16, 1.59
              near-miss with the skeleton: Jump For Eggs 3501-7237-8602  2,187/d, D1 25 / D7 12, 1.52, 23.4 min
              loser:    Climb Scary Worm Tower 4237-0739-7805  7,353/d, D1 11 / D7 2, 1.45, 6.0 min/session;
                        SKI JUMP FOR ANIMALS 2741-2095-6417  13,741/d, 21 / 3, 1.34, trend x9.18 (riser, no return);
                        CLIMB MOUNTAIN FOR BRAINROTS 2303-5731-9714  212/d, 11 / 2 (the thin "climb for" copy)
              what the retainer does and the others do not: the climb FEEDS a base that earns per second, and
              the base's money buys the next jump - the verb and the economy are one loop; clocks at every
              horizon on screen at once (10 m / 40 m events, guaranteed spawn for everyone in 1-4 h, multi-day);
              whole-tower event re-skins; jump is the status number on the leaderboard. Jump For Eggs has base,
              index, keypad codes and boosts but its jump comes from a TRAIN pad (+284 JUMP/S, 6.97M jump - the
              climb has lost its meaning) and its visible clocks are "NIGHT IN 2:26" and events 2 days out;
              Climb Scary Worm Tower is a 6-minute run with nothing to keep.
              frames looked at:
                GO UP   hud_top/KpRZZYzsZ2k_f3 (lava re-skin, stats panel 77 / 970-50 / $12.4 Oc 40.5x,
                        leaderboard Rebirths / Jump / Cash/s, LAVA EVENT 17:46, GALAXY 52m, ASCENDED FOR
                        EVERYONE 3h 41m, paid revive modal);
                        brainrot_sims/03_go_up_hub_event_board_InmuJopeGV0_f1 (clock facade, stepped colour floors,
                        stalls UPGRADE SHOP / VIP / PREMIUM SHOP);
                        sys_climb-height-sim/TPsfRbw-_U0_f2 (creature label "20 s / name / Rare / $40/s", VIP room,
                        stats 10 / 90 / $2.98B 7x, 8-slot hotbar);
                        sys_climb-height-sim/pHhWOikKaVg_f2 (TOGGLE JUMP key hint, 970 / 50, GALAXY in 2m 49s,
                        ASCENDED FOR EVERYONE 2d 19h)
                Only Up parkour/01_onlyup_hud_fpPv0RETsD0_f2 (code text top-centre, run timer, "-1038m-"
                        bottom-centre, native HUD on, real Fortnite stone stairs + orange panels);
                        parkour/02_onlyup_world_Gabor097oS0_f1 (oversized real props over an island landscape,
                        ground far below is the threat)
                Jump For Eggs (fresh, v3/frames/concept_climb/xuFX3hIO4ck_f1-f3): farm-barn pens, TRAIN pad,
                        SETTING / INDEX / BASE UPGRADE stands, money hero bottom-left, "NIGHT IN 2:26" bottom-right,
                        2x boosts, pin pad "Code reward: Pumpkin Egg", ATLANTIS / ADMIN ABUSE 2d out
              title words (F words):
                jump           650 listed, 6 >= 1,000/d, median D1 20 (best SKI JUMP FOR ANIMALS 13,741, 21)
                "jump for"      25 listed, 2 >= 1,000/d, median D1 23
                sparkit(s)       0 listed - no pull, no conflict; "jump for sparkits" 0
                climb          295 listed, 3 >= 1,000/d, median D1 12 -> caption word only
                "climb for"     10 listed, 0 >= 100/d -> not used
                up          11,459 listed, 68 >= 1,000/d, median 24 ("go up" = GO UP's own name, not used)
                storm          733 listed, 10 >= 1,000/d, median 32 - but zone-wars titles; caption only, it
                               would promise PvP
                for eggs       127 listed, 11 >= 1,000, median 12 -> avoided
              -> the promise is "JUMP FOR"; "SPARKITS" is the own noun and pulls nothing by itself.
              Pass: same 8-of-10 verb with >= 1,000/d and D1 >= 25 (GO UP 59, Only Up 28); sub-format named for
              the weak parkour base rate.                                                          PASS
   Genre sheet (each line from frames looked at):
     g1 one central climb structure rising straight out of the spawn area; the floors are visible from the
        ground and other players are visible high up                                    [InmuJopeGV0 f1, Gabor f1]
     g2 floors read by band colour: stepped saturated colour blocks per floor (GO UP) or real Fortnite pieces
        with one accent colour (Only Up); ground far below is the visible threat           [InmuJopeGV0 f1, fpPv f2, Gabor f1]
     g3 hub at the foot: stalls with one word each (UPGRADE SHOP, VIP, COLLECTION), a clock facade, codes
        keypad near the shop; bases / pens in a ring                         [InmuJopeGV0 f1, xuFX f2, xuFX f3]
     g4 world labels over every creature: countdown / name / rarity word in tier colour / $ per s   [TPsfRbw f2]
     g5 clock board with 2-4 lines visible from spawn: events in 10-50 m, "FOR EVERYONE" in hours / days
                                                                          [InmuJopeGV0 f1, pHhW f2, KpRZ f3]
     g6 HUD: stats block bottom-left (rebirths, jump as two numbers, cash, multiplier) as the hero cluster,
        clock lines top-left / right-middle, leaderboard top-right (Rebirths / Jump / Cash/s), key hints
        middle-left incl. TOGGLE JUMP, hotbar bottom-centre; native health / minimap / build bar hidden in the
        sim; the pure climb keeps native HUD + 3 items (code, timer, height)     [KpRZ f3, TPsfRbw f2, fpPv f2]
     g7 event = the whole structure re-skinned (lava: red sky, red tower, lava cracks)                [KpRZ f3]
     g8 timings on screen: creature despawn "20 s"; events 2m 49s - 52m; for-everyone 1h 49m - 3d 23h
                                                                          [TPsfRbw f2, pHhW f2, InmuJopeGV0 f1]
     g9 server size small: 4 rows on GO UP's leaderboard                                        [TPsfRbw f2]
     g10 death in the climb sim = a centre modal "Revive? Respawn | V 100" (seen; we refuse the paid half)  [KpRZ f3]
4 HUD:        native: Island Code Display = Show (watermark, the one identity element, top-centre); score HUD
              off; elimination feed off; resource counters off; build bar off (building off); HUD Controller
              hides health / shield (no combat in the sim), minimap (one tower, all in view) and the native
              quickbar (no item is needed - toggle jump is a key, index / shop are stalls); interact prompt +
              Fortnite key-hint list kept; nameplates on; scoreboard columns Jump, Rebirths, Cash/s (Stat
              Creator, native).
              custom: 3 of budget 8 groups (persistent) + 1 transient, 13 of 20 items:
                A stats block @ bottom-left - JUMP (hero) + "next floor at 140" + FLOOR n + CARRY 0/1 + cash +
                  $/s + x1.5 rebirth multi + rebirths - never leaves
                B next clock @ top-left - soonest clock name + mm:ss - always (switches clock)
                C active boosts @ bottom-right - <= 3 icons + timers - only while a boost runs
                T server line @ top-centre under the watermark - Thunderstrike / Aurora / Mythic+ lines - <= 3 s
              climbing-with-carry state: A (jump, floor, carry, cash only) + B + key hints = 3 groups.
              PASS (forms in §8)
5 Speed:      join -> control <= 10 s ; spawn -> first action ~3 s (floor 1 is one jump from the spawn pad) ;
              first grab <= 15 s ; first Sparkit in the Roost <= 30 s ; first jump upgrade <= 35 s (sim median
              28 s) ; purchase gap in the first 10 min <= 90 s (sim max gap median 79 s, p90 91 s) ; rounds none
              (one endless session) ; gap 0 s ; respawn 1 s (only after a bolt elimination, fallback) ; a fall to
              the sea -> back on the spawn ring <= 10 s ; hub -> best unlocked floor <= 60 s, hub -> top <= 90 s
              (5 + 9 s per floor (default)) ; beat every <= 6 s (income tick 1 s, landings, bolts) ; longest dead
              time = the swim back, <= 10 s.
              Defaults off: respawn 5 -> 1 s, spawn immunity 5 -> 1 s, HUD message 5 -> 2 s, Auto Start 15 s (never
              Off), no EndRound anywhere.                                                     PASS (targets)
6 Clip:       10-s clip: chase cam behind the player on floor 6 - a ring on the floor glows cyan (1 s), the bolt
              cracks down, a Mythic Sparkit pops out with its label stack; two players lunge, ours grabs it, runs
              to the rim of the Eye and drops ~45 m down the storm shaft past every floor, lands on the hub, walks it
              onto the Roost, "+$925/s".
              first frame / thumbnail: one huge Mythic Sparkit (white-cyan, crackling tail) bursting out of a
              bolt strike on a high platform, a player mid sprint-jump toward it, giant green "$925/s", the slate
              storm cap behind, bright sea and the small hub far below. Colour identity: electric cyan on storm
              slate.
              film mode: yes - stats block hides with the "Q" toggle (Input Trigger, verify); otherwise the custom
              HUD is three small edge elements. code visible: Island Code Display + hub sign "CODE xxxx-xxxx-xxxx".
              Clip calendar: Saturday "THE BIG ONE" + new floor reveals as a numbered series.  PASS (on paper)
7 Come-back:  worksheet and ten checks in §5; one more round: bolt spawns every 25 s per point, Thunderstrike
              every 5 min, next jump upgrade < 90 s ; tomorrow: offline earnings (8 h cap), daily code, Aurora
              Legendary for everyone every 2 h, Saturday show ; update rhythm 5+ versions / week in the launch
              month (rows: floors, Sparkits, storm skins, codes) ; target >= 2.0 sessions per player per day
              (GO UP's rhythm: ~19 min x 6), D1 >= 40 %.
              10 checks: 9 pass on paper, #3 (grey-box repeat test) pending a private code ; server 6 ;
              newcomer shield 15 min ; nothing from group B.                                  PASS
Scope:        every spec line carries [owner: ...] / [genre g-n] / [aber] / [blueprint ...] (sections 3-10);
              offers, one object each: (a) top-right HUD leaderboard (Rebirths / Jump / Cash/s), (b) "Storm
              Chase" weekly pure-climb race as an event mode, (c) cash x2 offer after the D1 gate passes.
8 Look:       NOT BUILT (concept step, no editor). Planned slice: the hub corner with one Roost, the spawn ring,
              the clock board and floors 1-3 of the Spire in the final look; client still at eye height next to
              InmuJopeGV0 f1 (GO UP hub facing the floors) and Gabor097oS0 f1 (Only Up, real props over the
              landscape); the same still on Low quality; two grade variants side by side.
              Known difference to the references: real Fortnite stone / timber / metal pieces instead of GO UP's
              flat colour blocks; storm cap only at the top, noon everywhere else.
Weak spot:    one proof island (GO UP) carries the whole case; the noun pulls nothing; per-player jump tiers are
              unverified (section 11).
```

---

## 3. System list (from climb-height-sim.md §1 + collection-sim.md §1, what exists when)

Sources: `[climb §n]` = climb-height-sim.md, `[coll §n]` = collection-sim.md, `[owner]` = his words, `[aber]` = gate 1,
`[g-n]` = genre sheet line.

**At launch (day 0)**

| # | System | Our version | Device / module | Source |
|---|---|---|---|---|
| 1 | Profile + save | `sim_profile` (cash, JumpLevel, CarryCap, BestFloor, FloorBits, rebirths, roost slots, LastSeen) + `sim_social` (index bits, Static charges, login day, codes) in 2 of 4 persistent maps; write on change, never per tick | Verse | [climb §2] [coll §2] |
| 2 | Currency + income | one currency ($), income tick 1 s summed per Roost | `sim_economy` | [coll §1] |
| 3 | Source = 8 stacked floors | floors 1-8 on the Spire around the Eye, each with 5 spawn points and its own table; sign per floor "FLOOR 4 - JUMP 140 - best: EPIC" | static props, `climb_floors` | [climb §1 #3] [g1] |
| 3b | Bolt spawns | every spawn arrives by a bolt: ring glows 1 s, bolt flash, Sparkit sits on the ring with a 20 s label; first grab wins; respawn 25 s after a grab | parked VFX Spawner + Audio Player per point, Button (interact 0.5 s) on a parked creature prop, `climb_spawns` | [aber] [climb §3 "Floor spawns"] [g4] |
| 4 | Catalogue + rarity | 6 tiers + Secret, banded by floor; 32 species x 3 variants (Normal / Charged / Aurora) = 96 index entries, 32 rows at launch | `sim_catalogue` data rows | [climb §1 #4] [coll §5] |
| 5 | Carry down | cap 1 at start: native Capture Item carry; cap 2-5: Verse list + "CARRY 2/3" in the stats block; carried Sparkits are never saved | Capture Item Spawner + Capture Area per Roost, `climb_carry` | [climb §1 #5, §2] |
| 6 | Base = Roost | a two-tier perch platform on the hub shore, 8 perches glowing by rarity, sign "PERCHES 8/8", owner's name via Player Reference | props, Capture Area, `sim_base` | [coll §1] [g3] |
| 7 | Collect pad | floor pad in each Roost "Collect $16.2K", walk-over | Trigger + floor text | [coll §1] [g4] |
| 8 | Friction | the spawn race (first grab wins) + the fall: hazard hit or a miss -> sea -> carry lost. No base steal at launch (GO UP shows no Steals column, [climb §11]) | `climb_spawns`, sea Trigger + `climb_carry` | [climb §1 #8] [owner: secret-egg quote] |
| 9 | Upgrades (3 lines) | Jump (+10 per level, the hero stat), Carry cap 1 -> 5, Perches 8 -> 24 | Conditional Button / step-on stall "UPGRADES" at the foot of the Spire + Verse prices | [climb §1 #9] [g3] |
| 10 | Rebirth | $600K, +50 % cash per rebirth, resets jump level + cash, keeps Roost, index, BestFloor, carry cap | stall "REBIRTH" + Pop-Up Dialog, `sim_rebirth` | [coll §5] [climb §5] |
| 11 | Index | hub stall "INDEX" opens on step-on; per-species set bonus +5 % cash when all 3 variants are found | stall + Verse UI | [coll §1] |
| 12 | Clocks | Thunderstrike 5 min, Storm Surge 15 min grid, Aurora for everyone 2 h, daily code; one clock board on the Spire's base + nearest clock in the HUD | `sim_clock` (pure function of UTC), Billboard | [coll §5] [g5] [owner: secret-egg quote] |
| 13 | Codes | 9-button keypad beside the UPGRADES stall; 2-4 live codes, 48 h life, one new per publish | Buttons + `sim_codes` | [coll §1] [g3] |
| 14 | Offline earnings | 8 h cap, one welcome-back Pop-Up on join | `LastSeenUnix`, Pop-Up Dialog | [coll §2] |
| 15 | Jump tiers | 12 Player Movement Settings devices with rising jump (tier = floor band); "TOGGLE JUMP" key swaps to the base tier for small platforms | Player Movement Settings (field: verify), Input Trigger (verify), `climb_jump` | [climb §3] [g6] |
| 16 | Hazards (2 types) | bolt rings on floors 3+ (strike on a 8 s cycle, 1 s telegraph, a hit knocks you off the floor); wind vanes on floors 5+ (sweeping arm, 6-10 s cycle, 2-3 s safe window) | Timer device + parked VFX / Audio + Directional Launcher pulse (verify) - fallback Damage Volume; Prop Mover for vanes | [climb §1 #21, §5] |
| 17 | The Eye (drop shaft) | an open centre shaft from every floor to the hub, no hazards, fall damage off; the safe way down | geometry | [climb §1 #22] |
| 18 | The sea (soft void) | sea around the hub instead of a kill floor: touching it while carrying clears the carry ("The storm took your Epic Galeclaw"); you swim 3-4 s to the shore | Trigger volume at sea level + `climb_carry` | [climb §3 "Void"] [owner: instant-death boundaries feel unfair] |
| 19 | Newcomer shield | first 15 min: bolt rings and vanes do not knock a carrying newcomer off floors 1-4 | `climb_carry` check (per-player hazard immunity: verify; fallback: newcomer route on floors 1-2 without hazards) | [coll §5] |
| 20 | Weekly show board | board from Monday: "THE BIG ONE - SAT 20:30 UTC"; the first show is built dark on Friday | Billboard, `sim_show` | [coll §5] |

**Week 1-4 (content rows, no new system)**

| Week | Adds | Source |
|---|---|---|
| 1 | floor 9 "THE ANVIL" (jump 500) + 4 species; first storm skin HAIL (ice-blue Spire, hail hazard on floors 6-8); 2 codes; first Saturday show | [climb §8 step 7] |
| 2 | Storm Surge variants (Double Bolts, Charged Floors); Perches up to 28; 4 species; skin SANDSTORM | [climb §10] |
| 3 | floor 10 (jump 620); Secret "ZENITH" variant row; skin AURORA NIGHT (galaxy materials on Mythic perches) | [climb §5] |
| 4 | show creature returns ("missed Saturday? back next week"); 4 species; Static charge bonus week | [retention-hooks #49] |

Offers (only on his yes, one object each): top-right HUD leaderboard; "Storm Chase" pure-climb race as a weekly event
mode [climb §0]; cash x2 offer after D1 passes [sim-monetization §5]. Not in the plan: base steal, VIP room, auto-
collect, any paid item.

---

## 4. Hook stack (retention-hooks.md, recipes 2.1 + 2.6, five hooks) and timeline

| # | Hook (catalogue #) | Horizon | Rule | Line held |
|---|---|---|---|---|
| H1 | **Bolt spawns + the carry at stake** (#1 GO UP form, #67) | 0-60 s | 5 points per floor, respawn 25 s, despawn 20 s unclaimed; carry lost only in the sea | won by speed and jumping; loss = one trip, <= ~1 min |
| H2 | **THUNDERSTRIKE** - the owner's secret egg (#1, #8) | 5 min | UTC grid mm:00, mm:05 ...; T-60 s line + board names the rod ("THUNDERSTRIKE IN 60 s - FLOOR 4 ROD"); T-10 s soft cyan pillar on the rod (no golden beam); the bolt leaves a **Charged** Sparkit (x3 value): Epic 70 % / Legendary 25 % / Mythic 4.5 % / Secret 0.5 % (odds on the board); first grab wins; 30 s despawn; winner skips the next strike; rods on floors 2, 3, 4, 5, 6 rotate by slot, never the same twice | real clock, first-to-touch, odds shown, nothing paid touches it |
| H3 | **STORM SURGE** (#22, #10) | 15 min | 15-min grid at mm:02:30, 5 min long: the Spire re-skins (darker sky, cyan rim light) and one modifier runs (Double Bolts: respawn 12 s / Charged Floors: floors 1-3 roll one tier up) | one event at a time; free for all present |
| H4 | **AURORA FOR EVERYONE** (#2) | 1-2 h | even UTC hours at hh:40, 3-min window: a guaranteed **Aurora** Legendary (x5, galaxy material) lands in the Roost of every player who climbed in the last 10 min; Thunderstrike at hh:40 pauses | present players only (anti-AFK); the newcomer's answer to H2 |
| H5 | **Daily code + THE BIG ONE** (#46, #13) | day / week | new code at 00:00 UTC on the keypad; Saturday 20:30 UTC (21:30 MEZ): 20-min supercell - Thunderstrikes every 60 s, the new floor or species row revealed; board counts down from Monday | never sold, never for likes |

Skeleton levers that are not counted as hooks: offline earnings 8 h, welcome-back diff, rebirth bar, perches-full sign.
Catch-up for the losers of H2: every player who **entered the strike floor during the 60 s warning** and was within
10 m of the rod at the strike gets 1 **Static** charge; 5 Static = a Charged Sparkit (same odds) in your Roost
(~25-30 min of honest trying). Newcomers' first Static counts double.

**Timeline**

| When | What the player sees / does | Hook |
|---|---|---|
| 0-60 s | bolts land on floors 1-3 above the spawn; one jump to floor 1, grab, drop down the Eye, Sparkit on a perch, "+$2/s"; first jump upgrade | H1 |
| 5 min | first Thunderstrike line ("FLOOR 2 ROD" - in reach); 4-5 players race; someone else usually wins - one Static charge; floor 3 sign "JUMP 100 - 1 more" | H2, H1 |
| 15 min | first Storm Surge: the Spire darkens, Double Bolts for 5 min; floor 5 in reach; carry cap 2-3 | H3 |
| 1 h | Aurora countdown on the board (e.g. "AURORA FOR EVERYONE in 38m"); rebirth bar near full; first rebirth (~45-55 min) | H4 |
| day | offline earnings on join ("+$1.9M while you were away, 8 h cap"); new code; Aurora at the next even hour | H5, skeleton |
| week | Saturday THE BIG ONE; new floor / species row; the show Sparkit returns the week after | H5 |

Offsets: Thunderstrike warns at mm:04:00 / strikes mm:05:00; Surge starts mm:02:30 / mm:17:30 - never in the same
60 s; Aurora hh:40 (Surge of hh:32:30 ends hh:37:30) - no overlap; the show replaces everything else on Saturday.

---

## 5. Gate 7 worksheet and the first 10 minutes

**The eight answers (roblox-method §2)**

| Step | Answer | Fortnite verb / device |
|---|---|---|
| 1 Toy | sprint-jump from the spawn ring onto a floating platform where a glowing Sparkit sits - fun with no goal | native jump / sprint, Player Movement Settings |
| 2 Loop | climb -> grab a Sparkit -> drop down the Eye -> perch it, it earns -> buy jump -> reach a higher floor with rarer Sparkits; first lap ~30 s | movement, Button, Capture Item, Trigger, stall |
| 3 Number | **JUMP** (50 -> 400+ per cycle), bottom-left hero; moves on every upgrade (every 30-90 s early); cash ticks every second beside it | Verse UI, scoreboard column |
| 4 Visible status | your height on the Spire (a stranger sees you on floor 7), your Roost's glowing perches (galaxy material on Aurora / Mythic), scoreboard columns Jump / Rebirths | world, Stat Creator |
| 5 Friction + shield | first grab wins at every spawn and every Thunderstrike; bolt rings knock carriers off; shield: no PvP damage, the loss is one trip, newcomer shield 15 min, winner skips the next strike | Button, launcher pulse (verify), Verse |
| 6 Session-end hook | floor sign "JUMP 190 - 3 more", rebirth bar %, Static 3/5, next Thunderstrike mm:ss, "Roost earns while you're away (8 h)" | world, stats block, board |
| 7 Come-back | Aurora every 2 h, offline 8 h, daily code, Saturday show (clocks <= 1 h and >= 1 day) | `sim_clock`, Billboard |
| 8 Live ops | a new floor every 1-2 weeks, 4 Sparkit rows a week, a storm skin a week, a code per publish - data rows only | content rows |

**First 60 seconds (roblox-method §3 shape)**

| Window | Beat |
|---|---|
| 0-3 s | loading card: logo + ONE line "Thunderstrike every 5 minutes - grab it first!" |
| 3-5 s | spawn ring on the hub, facing the Spire; floor 1 one jump away with a Sparkit on it; your empty Roost behind you; others visible on floor 5 |
| 5-15 s | jump, grab (0.5 s interact), the Sparkit rides on your back |
| 15-30 s | step into the Eye, fall 6 m, walk to your Roost, perch it - "+$2/s", collect pad lights |
| 30-60 s | first jump upgrade at the UPGRADES stall (50 -> 60, $25); floor 2 sign "JUMP 70 - 1 more"; a bolt lands on floor 2 |

**First 10 minutes (sim timings idealised, real ~1.3x)**

| Time | Beat | System |
|---|---|---|
| 1-2 min | floor 2 (jump 70, sim 1.8 min); first Uncommon; another player grabs the spawn you wanted | H1 |
| 2-4 min | carry cap 2 ($400); floor 3 (jump 100, sim 3.1 min); first Rare | upgrades |
| 4-5 min | first Thunderstrike in reach - the race; Static 1/5 if you lose | H2 |
| 5-7 min | first carry lost to a bolt ring on floor 3 - toast, splash, swim back, re-climb < 40 s; floor 4 (sim 6.4 min) | hazards, sea |
| 7-9 min | first code on the keypad; perches 8/8 -> upgrade; first Epic | codes, Roost |
| 9-10 min | Storm Surge starts (Spire darkens, Double Bolts); floor 5 sign in view "JUMP 190" | H3 |
| leaving at ~20 min | visible: next Thunderstrike mm:ss, Aurora in < 2 h, floor 6 "JUMP 250 - n more", rebirth bar ~35 %, Static 3/5, offline 8 h | come-back |

No tutorial. The floor signs teach the gate, the toast teaches the fall cost, the board teaches the clocks.

**Ten checks (roblox-method §5)**

| # | Check | Result |
|---|---|---|
| 1 | <= 8 words, verb in the title | "Jump for Sparkits" - pass |
| 2 | native verb, playable with custom HUD hidden | sprint-jump + interact; floor signs carry the gate - pass |
| 3 | grey-box repeat test 3 of 5 | pending (private code, build step 2) |
| 4 | action <= 10 s, reward <= 60 s, upgrade <= 90 s | ~3 s / <= 30 s / sim 28 s - pass |
| 5 | one primary number, moves every ~10 s early | JUMP moves per upgrade, cash every 1 s beside it - pass |
| 6 | stranger 20 m away sees who is ahead | height on the Spire, glowing Roost, scoreboard - pass |
| 7 | another player changes my outcome in 5 min; 4-8 per server | spawn race from minute 1, Thunderstrike at minute 5; server 6 - pass |
| 8 | every loss bounded and shielded | one trip (<= ~1 min), no PvP, newcomer shield 15 min - pass |
| 9 | goal unfinished at minute 20, clocks <= 1 h and >= 1 day | floor sign + rebirth bar; Thunderstrike / Aurora / daily / Saturday - pass |
| 10 | weekly drop without a new system, group A only | floors, species, skins, codes are rows - pass |

Monetization (one line, group A only, after D1 passes): cash x2 for 30 min of play (100 V, duration in the name), a
permanent +1 carry slot (access, stated), Roost skins; never a paid revive that keeps the carry, never jump levels or
floors, nothing paid near Thunderstrike, Aurora or a spawn.

---

## 6. Feel checklist - the items that matter most here (game-feel-rules §12)

| # | Check | What it means for this map |
|---|---|---|
| 2 / 3 | promise seen <= 5 s, done <= 10 s | the thumbnail's bolt + Sparkit is floor 1 one jump from the spawn; first grab inside 10-15 s |
| 7 | 0 silent inputs | grab (pickup sound + carry pose), stall buy (confirm + price flip), "can't afford" (error sound + red price), toggle jump (click + icon), collect pad (roll-up) |
| 16 | waits occupied | Thunderstrike warning is 60 s of climbing toward the rod, never standing; the swim back is <= 10 s with the Spire in view |
| 17 | fixed beat | income +$ every 1 s, a bolt somewhere in view every few seconds, a landing every 2-4 s while climbing |
| 19 / 20 | next goal visible, <= 1-3 min away | "next floor at 140" in the stats block + the floor sign; purchase gap <= 90 s (sim p90 91 s - tune the jump curve if the stopwatch says more) |
| 22 | >= 3 reveal tiers | bolt colour by tier: white (Common-Rare), purple-white (Epic), gold-white (Legendary), red-cyan double strike + <= 1.5 s reveal (Mythic+; 2.5-3 s only 1-in-10K+, [[game-feel-rules]] §3) |
| 24 | broadcasts Legendary+ only | "LEO GRABBED A CHARGED MYTHIC" <= 3 s, <= 1 per ~30 s per server |
| 27 | fair deaths | every bolt ring glows 1 s + crackle sound before it strikes; vanes have a 2-3 s safe window; no instant death while in the air - the fall ends in the sea |
| 28 | lost progress | a fall costs the carried Sparkits and <= ~1 min; Roost, jump and cash never; rejoin keeps all but the carry |
| 29 | stuck time | every floor gap sized <= 95 % of the measured sprint-jump of its tier; platforms >= 128 x 128 cm; TOGGLE JUMP for small ledges |
| 30 | effects | bolts are parked VFX bursts < 0.3 s, no bloom halo, no lingering particles, no screen flash or shake |
| 33 | ending + come-back | leaving at minute 20 shows >= 3 reasons (Thunderstrike mm:ss, Aurora, offline 8 h) |
| 34 | dark patterns | no paid revive modal (GO UP's "V 100" is the counter-example), no prompt after a fall |

---

## 7. Start numbers (all (default) unless tagged)

**Rarity and value** - tier multiples flatter than the lane sim (creatures are free here, the climb is the price);
value per species = tier base x 1.15^(floor - 1).

| Tier | Colour (Fortnite ladder) | Base $/s (floor 1) | Floor 8 | Where |
|---|---|---:|---:|---|
| Common | grey #B4B4B4 | 2 | 5.3 | floors 1-2 |
| Uncommon | green #5BD04E | 5 | 13.3 | floors 1-3 |
| Rare | blue #3D8BFF | 14 | 37.2 | floors 2-5 |
| Epic | purple #B04DFF | 40 | 106.4 | floors 3-7, Thunderstrike |
| Legendary | gold #FFB13B | 120 | 319.2 | floors 4-8, Thunderstrike, Aurora |
| Mythic | red #FF4B4B, animated | 400 | 1,064 | floors 6-8, Thunderstrike |
| Secret "ZENITH" | storm galaxy (cyan-white) | 2,000 | - | Thunderstrike 0.5 %, the show |
| Variants | Charged x3 (cyan rim), Aurora x5 (galaxy) | | | Thunderstrike, Static, Aurora |

**Spawn table per floor (shown on each floor sign; sums to 100 %)**

| Floor | Jump needed | Common | Unc | Rare | Epic | Leg | Myth | Free player reaches (sim, idealised) |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| 1 | 50 | 85 | 15 | | | | | second 10 |
| 2 | 70 | 55 | 40 | 5 | | | | 1.8 min |
| 3 | 100 | | 50 | 45 | 5 | | | 3.1 min |
| 4 | 140 | | | 60 | 38 | 2 | | 6.4 min |
| 5 | 190 | | | 25 | 65 | 10 | | 11.0 min |
| 6 | 250 | | | | 60 | 38 | 2 | 18.6 min (session 2 for most) |
| 7 | 320 | | | | 30 | 62 | 8 | 37 min (end of the first cycle) |
| 8 | 400 | | | | | 80 | 20 | after rebirth 1-2 (0 of 300 runs in cycle 1) |

Species at launch: 4 per floor = 32 rows, e.g. floor 1 Puffbolt (C), Static Pup (C), Drizzlekit (U); floor 3 Fogfang (U),
Glowtail (R), Thunderpaw (E); floor 6 Galeclaw (E), Tempest Kit (L); floor 8 Supercell (M).

**Prices and curves (sim-checked)**

| Item | Start | Curve | Checkpoints |
|---|---|---|---|
| Jump +10 | $25 (50 -> 60) | x1.65 per level up to level 10, then x1.36 | floor 3 (L5) total $432; floor 4 (L9) $3.4K; floor 5 (L14) $31K; floor 6 (L20) $220K; floor 7 (L27) $1.93M; floor 8 (L35) $22.6M |
| Carry cap | cap 2 $400 | cap 3 $6K, cap 4 $90K, cap 5 $1.4M | cap 2 at ~2-3 min |
| Perches | 8 | +1 each, $500 doubling, to 24 (28 in week 2) | first slot buy ~minute 7-9 |
| Rebirth | $600K | x2.5 per rebirth, +50 % cash each | sim median 44.6 min (idealised), all 300 runs inside 60 min |
| Income (sim) | - | - | $277/s at 10 min, $1,233/s at 20 min, $5,437/s at 45 min |
| Payback / purchase gap | - | - | first upgrade 28 s (sim median); max gap in the first 10 min 79 s median, 91 s p90 (target <= 90) |

**Climb and hazards:** hub -> floor N = 5 + 9 s per floor (default) -> floor 8 in 77 s (<= 90 target); bolt rings from
floor 3 on an 8 s cycle with 1 s telegraph, wind vanes from floor 5 on a 6-10 s cycle with a 2-3 s safe window; target
carry loss < 1 trip in 5 below floor 5, ~1 in 3 on floors 7-8 (sim inputs 12 / 20 / 30 %).

**Clocks:** spawns 25 s respawn / 20 s despawn; Thunderstrike 5 min (UTC grid), 60 s + 10 s warning, 30 s despawn;
Surge 15-min grid, 5 min long; Aurora every 2 h at hh:40 (even hours), 3-min window; daily code 00:00 UTC; show Sat
20:30 UTC. Static: 5 = one Charged Sparkit.

**Server: 6 players** (leaders 4-8; GO UP's board shows 4 rows [g9]). Newcomer carry shield 15 min ([[retention-hooks]] §3; no base can be stolen from here, so no base shield). Offline cap 8 h.

---

## 8. HUD list (gate 4)

Native first (hud-native §6): Island Code Display = Show (the only top-centre identity element); score HUD, elimination
feed, resource counters, build bar off; HUD Controller hides health / shield, minimap and native quickbar (reason
written: no combat in the sim, one tower in view, no item needed); kept: interact prompt, Fortnite key-hint list
(TOGGLE JUMP, FILM MODE), nameplates, scoreboard with Jump / Rebirths / Cash/s (Stat Creator).

| Element | Slot | Items | Form: fact - who / when - native? - native means - leaves when - who asked |
|---|---|---|---|
| A stats block | bottom-left, hero JUMP 5 % H, rest <= 2.1 % H | JUMP, next floor at n, FLOOR n, CARRY x/y, cash, $/s, xN multi, rebirths (8) | the climb stat and the money - every player, always - no native counter for a Verse stat - scoreboard column only on Tab (kept as well) - never (shrinks to jump / floor / carry / cash while carrying) - [genre g6] + [blueprint climb §7] |
| B next clock | top-left | clock name + mm:ss (2) | the soonest real clock - every player, always - no - the board in the world (kept), Billboard not visible while climbing - switches to the next clock - [genre g5, g8] + [owner: secret-egg quote] |
| C active boosts | bottom-right | <= 3 icons + timers (3) | a code / event boost's remaining time - the boosted player - no - none - when no boost runs - [blueprint coll §7] |
| T server line | top-centre under the watermark, <= 3 s | 1 line | Thunderstrike / Surge / Aurora start, Legendary+ grab - all players - HUD Message (native device) - it IS the native means - after <= 3 s - [genre g8] + [owner: secret-egg quote] |

Count: **3 persistent custom groups of 8**, 13 of 20 items, 1 transient; nothing custom in x 30-70 % / y 30-70 %;
no element repeats a native fact (no round time, no players left, no height in metres next to the floor number, no
second copy of the jump value). Climbing-with-carry state: A (4 items) + B + key hints. World instead of HUD: floor
signs, creature label stacks (countdown / name / rarity / $/s), Roost sign, clock board, codes keypad, odds boards.

---

## 9. The look (gate 8 input) and the first frame

1. **Palette:** storm slate #2B3445 (cloud cap, top floors), electric cyan #3FE0FF (bolts, Sparkit glow, the one
   identity colour), sandstone #E8C68A (Spire stone), sea teal #1FA3A8, noon sky #9FD4FF, cash green #4CD964;
   rarity colours only on Sparkits and perches.
2. **Materials:** real Fortnite pieces - stone / brick for the Spire core, timber docks on floors 1-2, stone balconies
   3-4, metal grates with lightning rods 5-6, dark slate rock with cyan conductor coils 7-8; each floor band's rim
   tinted one saturated band colour so the floors read like GO UP's steps [g2] without its flat blocks.
3. **World layout:** round hub island ~8 tiles across (40 m) in open sea; 6 Roosts in a ring on the shore; spawn ring
   facing the Spire; the Spire in the centre, 8 floors spiralling around the open Eye shaft, ~60 m to the top; the
   UPGRADES / REBIRTH / INDEX stalls and the clock board at its foot (all within 10 s on foot).
4. **Light:** bright noon over the hub and the sea; the storm exists only as a physical cloud cap around floors 7-8
   (visible on every camera, not a sky wall); Surge darkens the sky for 5 min, never the hub floor.
5. **Effects:** bolts = parked VFX bursts < 0.3 s + one crack sound; rarity glow by emissive (common plain, rare
   glowing, Aurora / Mythic galaxy); no bloom halo, no ambient particles, no golden beams.
6. **Signs:** 3D light-box signs with depth (frame, edge light), one per floor ("FLOOR 4 - JUMP 140 - best: EPIC"),
   English only.

**First frame / thumbnail:** one huge Mythic Sparkit, white-cyan with a crackling tail, bursting out of a bolt strike on
a floor-7 platform; a player mid sprint-jump toward it; giant green "$925/s" and "JUMP 320"; slate storm cap behind,
bright sea and the tiny hub far below. Real play only (Epic's thumbnail rule); a 160 px version must read as "cyan
creature on dark storm". **First frame after spawn:** the Spire filling the upper half, floor 1 one jump away with a
Sparkit and its label, a bolt landing on floor 2, the clock board "THUNDERSTRIKE IN 3:12", your empty Roost behind.

---

## 10. Build order, tests and the gate after launch

| Step | Build | Test (pass) |
|---|---|---|
| 1 Day 1: jump-tier proof | 3 Player Movement Settings tiers, 3 platforms; mantle, wall scramble, wall kick, glider redeploy, building off; fall damage off | tier 1 cannot reach platform 2 even with sprint-jump; tier 2 can in <= 3 tries; tier swap < 0.5 s; **per-player** assignment works (verify). Fail -> launcher-pad fallback per floor now, not after art [climb §8.1] |
| 1b Day 1: bolt + sea | one ring with Timer + VFX + Directional Launcher pulse; sea Trigger | a player on the ring is knocked off within 0.2 s of the flash, never before the 1 s telegraph; sea contact clears the carry 20 of 20 times. Launcher fail -> Damage Volume (respawn 1 s) fallback |
| 2 | floors 1-5, bolt spawns, carry 1, Roost, collect, save (no art) | grab <= 15 s, first perch <= 30 s, first upgrade <= 35 s; rejoin keeps Roost, jump, BestFloor; a carried Sparkit is gone after rejoin; grey-box repeat test 3 of 5 testers (check #3) |
| 3 | hazards, the Eye, newcomer shield | with 3-6 players: hub -> best floor <= 60 s; careful player loses < 1 carry in 5 below floor 5; nobody loses > ~1 min to one fall |
| 4 | clocks (Thunderstrike, Surge, Aurora, codes), upgrades, rebirth, index, offline | purchase gap <= 90 s in the first 10 min (stopwatch list); at minute 20 two clocks visible, one < 15 min; a Thunderstrike contest with 3+ players in the first 5 min that someone else wins; leave at 20 / rejoin: clocks continue on UTC, welcome-back once |
| 5 | look slice (gate 8) | hub corner + Roost + floors 1-3 next to InmuJopeGV0 f1 and Gabor097oS0 f1, also on Low; 2 grade variants - his yes before roll-out |
| 6 | HUD pass (gate 4) + screenshot review (gate 9) | hud-budget (f) 10-line checklist on a 1080p still: 3 groups, centre empty, each fact once |
| 7 | launch: 8 floors, 32 species rows, one storm skin, codes, first Saturday show scheduled | feel checklist rows of §6, clip test (sim) on 3 stills |

**Gate after launch (days 1-3, `F island SNAP <code>`):** D1 >= 40 % and >= 2.0 sessions per player per day. D1
passes but sessions fail -> the clocks are too slow for a 20-minute rhythm: shorten Thunderstrike / Surge before
adding floors. D1 under 20 % -> test floors 1-3 and the fall cost first (the first five minutes), nothing new. Then 5+
versions a week as rows: floor, hazard, storm skin, species, code.

---

## 11. Honest weak spot and what the data cannot promise

- **One proof island.** Only GO UP retains among climb sims (59 / 54, 6.15 sessions). Every other climb or jump island
  sits at D1 <= 27 (Jump For SCP Monsters 27 / 10, Jump For Eggs 25 / 12, DOUBLE JUMP FOR BRAINROTS 25 / 5) - and Jump
  For Eggs already has a base, index, codes and boosts. The skeleton is necessary, not sufficient; whether our bolt
  spawns and 5-min Thunderstrike recreate GO UP's 20-minute-visit rhythm is a bet the snapshot cannot settle (one week,
  correlations only; the contested spawn has never been measured alone).
- **Head-on with a giant.** GO UP holds 215K a day at version ~300 with daily updates; players who want "go up for X"
  already have it. Our difference (bolts as the spawn and the hazard, the Eye, the sea) is visible, but the data cannot
  say it is enough to switch anyone.
- **Reach.** "Sparkits" has 0 listed titles; "jump for" has 2 islands above 1,000 a day. Traffic must come from the
  thumbnail and the clip calendar; no number here promises players.
- **Tech.** Per-player jump tiers via Player Movement Settings and the launcher knock are (verify); the launcher-pad
  fallback changes the feel from "I can jump higher" to "pads throw me" - a worse toy. Day 1 decides.
- **Economy.** All curves are from an idealised simulation (perfect jumps, no learning); the 1.3x real-player factor is a
  guess. The p90 purchase gap (91 s) is on the edge of the 90 s target.
- **His history.** A tower-and-floors map (10 FLOORS) was dropped as "echt arsch" for its loop and look; this concept
  shares the silhouette, so the look slice (gate 8) is the first thing he must see and approve.

Files: frames used `v3/frames/concept_climb/xuFX3hIO4ck_f1-f3.jpg` (Jump For Eggs, fetched for gate 3),
`v3/frames/hud_top/KpRZZYzsZ2k_f3.jpg`, `v3/frames/sys_climb-height-sim/TPsfRbw-_U0_f2.jpg`, `pHhWOikKaVg_f2.jpg`,
`skill_new/references/frames/brainrot_sims/03_*`, `skill_new/references/frames/parkour/01_*`, `02_*`; economy sim
`v3/concepts/work_climb/climb_econ.py` (args used: `25 1.36 6e5 2,5,14,40,120,400 1.65`).
