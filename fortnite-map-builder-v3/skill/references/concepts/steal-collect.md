# STEAL THE GEMLINGS - steal / collect sim concept (route R1, pitch + spec level)

Skill: fortnite-map-builder v3, route R1 (new map), gates 1, 2, 3, 7, 6 at concept level, gates 4, 5 + scope trace at
spec level, gate 8 planned (no editor in this step). Built on `references/systems/collection-sim.md`.
Data: Epic API snapshot `scratchpad/epic` (7 full days, 23-29 Nov 2026), `fn_platform.py`. Numbers tagged
**(default)** are start values to tune on a private code, **(sim)** come from the economy simulation in
`concepts/work/econ_sim.py` (200 runs, idealised player: no walking, no cracking time, 35 % share of contested
geodes), **(verify)** is a device or API behaviour not confirmed in the skill's references.
Own theme, own creatures: the gemlings, the quarry and every name below are original. No brainrot, no Roblox game's
name, art or layout.

---

## 1. Pitch (German, design-gates.md §12)

```
**STEAL THE GEMLINGS** - „Es ist ein Steal-Sim, aber jedes Wesen schlüpft erst, wenn du seinen Geoden aufknackst."
- Vorbilder: STEAL THE BRAINROT (450.098/Tag, D1 58 %), GO UP FOR BRAINROTS (215.121/Tag, D1 59 %), mit eigenem Nomen: STEAL THE DINO (2.663/Tag, D1 49 %). Fällt durch: STEAL THE SPRITE! (D1 15 %), weil offenes BR-Gelände, keine Basis, volles Kampf-HUD.
- Passt zu Fortnite: 7/10 - Verse-Ökonomie plus eigener HUD-Block
- Tempo: erste Aktion nach ~3 s (Schiene 8 m vor dem eigenen Tresor), erster Kauf <= 10 s, keine Runden (Endlos-Session), Pause 0 s, Respawn 1 s
- Gefühl: alle <= 10 s eine Belohnung; erste 10 s: Geode auf der Schiene, der erste Hieb knackt sie mit Ton, der Gemling hüpft auf den Sockel; Kauf: Drop-in auf den Sockel, $/s-Schild rollt hoch
- HUD: Fortnite-eigen + 3 eigene Elemente (Cash-Block unten links, nächste Uhr oben links, aktive Boosts unten rechts) + 1 kurze Server-Zeile
- Clip: Spitzhacke knackt den Geoden auf dem Sockel, ein roter Mythic-Gemling bricht raus - der Nachbar klaut ihn, zwei Hiebe, er fliegt zurück nach Hause
- Wiederkommen: Star-Geode alle 5 Min. in der Grube - wer zuerst 5 Treffer landet, muss ihn heimtragen / täglicher Code + Login-Stempel, Mythic für alle alle 2 h, Samstag 20:30 UTC Deep-Quake-Show; fair: Basis-Schutz 10 Min. für Neulinge, Neulinge beim Tragen 15 Min. nicht abschlagbar, Splitter für alle, die mitgemacht haben, nie bezahltes Klauen
  (Das Verb allein hält niemanden - es halten die Basis, die verdient, andere Spieler in Reichweite und die Uhren.)
- Schwachstelle: „Gemlings" zieht null Klicks (kein Gem-/Kristall-Titel über 110 Spieler/Tag) - den Traffic müssen „STEAL THE" und das Thumbnail holen; eigene Steal-Sims halten (D1 49 %), bleiben aber klein (<= 3.100/Tag).
```

Before-pitch check ([[owner-preferences]] §8): steal sims are not on his rejected list. He built one before (Break and
Steal an Egg). This one is different where BSE was weak (formats/brainrot_sims §11): clocks at five horizons, native
carry instead of a guardian rig and per-tick followers, Fortnite-native HUD, a weekly show and content rows. It also
skips a 1:1 port: the theme, creatures and verb twist are new.

---

## 2. Gate log (gates 1-8 + scope trace)

```
GATE SHEET - STEAL THE GEMLINGS - 2026-12-03
1 Sentence:   "Es ist ein Steal-Sim, aber jedes Wesen schlüpft erst, wenn du seinen Geoden aufknackst."   PASS
              14 words, one "aber", no "und"; format word "steal" (genre steal_collect); verbs steal / carry /
              swing at props (native, fortnite-fit §1); the change is a thing seen in the first 30 s (a stone
              geode on your pedestal that cracks open). Title form (sim): STEAL THE GEMLINGS.
2 Fit:        FFS 7/10 (C1 2, C2 1, C3 1, C4 2, C5 1) - lowest: frame + screen (one Verse economy package and a
              small custom HUD block)                                                        PASS, NAMED COST
              Veto check: nothing from §5 - no text input (codes = button keypad), no names as world text
              (Player Reference), no outfits / pickaxes granted (the player's own pickaxe), no raffles.
              8-of-10 verb: walk + press / hold interact + swing the pickaxe at props + carry.
              Systems first 5 min: rail buy (D + V price check), crack (D hit or hold + V roll), carry (D Capture
              Item), vault slots and income (V), collect pad (D trigger + V), steal / lock (D Barrier + V),
              clocks (D Real Time Clock / Timer + V), HUD block (V UI). One economy package = C2 1.
              C4 2: released devices only; rail geodes on Prop Movers / animated track (no per-tick Verse
              moves), parked prop pool, parked VFX; carry is the native Capture Item.
              Cost in one line: one sim economy package + 3 custom HUD elements + daily content rows.
3 Reality:    genre steal_collect: 64 islands >= 1,000/d, median D1 22 % / D7 9 %, 1.41 sessions/d,
              2 of 24 large (>= 5,000/d) in the no-return band (D1 <= 12 %); 16.7 % of platform play time.
              The cluster is split: base / steal titles 32.5 / 16; ">= 2 sessions/d" 48 / 35; "<verb> for eggs"
              10 / 2 (19 islands) -> the concept copies the retaining sub-format (persistent base + others'
              bases + clocks + show), never a one-run "for eggs" shape.
              leaders:  STEAL THE BRAINROT 3225-0366-8885  450,098/d, D1 58 / D7 48, 3.98 sessions, 25.0 min
                        GO UP FOR BRAINROTS 7875-7934-3852  215,121/d, D1 59 / D7 54, 6.15 sessions, 19.3 min
              retainer: GROW THE BRAINROT 0017-2877-1308  55,317/d, D1 66 / D7 66, 3.80 sessions, 55.4 min
              own noun: STEAL THE DINO 1499-6977-1308  2,663/d, D1 49 / D7 39, 3.06 sessions;
                        STEAL THE OIL TYCOON 5580-1238-2267  1,914/d, 49 / 41; Steal a Squishy 3,082/d, 28 / 10
              loser:    STEAL THE SPRITE! 3709-2906-3605  10,842/d, D1 15 / D7 5, 1.49 sessions, trend 0.63
              what the retainers do and the loser does not: a persistent base that stores, shows and pays;
              other players' bases in reach inside one small walled arena; clocks at 3+ horizons (10-40 min
              events, 1-2 h guaranteed spawn, multi-day / weekly show); world labels on every object;
              daily versions as content rows. The loser: open BR terrain, chests to hunt, weapons and the
              full combat HUD, a big event banner reaching the centre, base only by a teleport trick.
              frames looked at (references/frames/brainrot_sims/): 01 + 02 (STB HUD ring, lane + world
              labels), 03 + 04 (GO UP clock facade, creature labels + collect pad), 05 + 06 (Steal An Egg
              hold-to-steal radial 0.8, carry "RUN!!" + Drop), 09 (loser STEAL THE SPRITE!), 10 (genre
              thumbnail: creature + giant rate number).
              title words (F words):
                steal          816 listed, 19 >= 1,000/d, median D1 23 % (best STB 450,098, 58)
                "steal the"    314 listed,  5 >= 1,000/d, median D1 49 % (best STB)
                gemlings / gemling / geode   0 listed - no pull, no conflict
                gem            147 listed, 0 >= 1,000 (best real gem title 104/d; the 133/d hit is the substring in "JUGEMENT") ; crystal 103 listed, 0 >= 1,000 (best 110/d)
                "steal the gem" 1 listed, no players
                egg            542 listed, 29 >= 1,000, median D1 12 % -> caption word only, kept out of the title
              -> the promise is "STEAL THE"; "GEMLINGS" is the own noun and pulls nothing by itself.
              Pass: an island with the same 8-of-10 verb has >= 1,000/d and D1 >= 25 % (STB, GO UP, Steal An
              Egg 140,245/d D1 46). Genre median D1 22 >= 15, sub-format named.                  PASS
   Genre sheet (each line from frames looked at):
     g1 one walled compact arena, bright noon, next thing to press inside ~15 m          [02, 03]
     g2 flat saturated floor, 2-storey perimeter wall, glass-front multi-storey bases     [02]
     g3 source = a lane with walking, price-tagged creatures; steal = hold interact radial ~0.8 s [02, 05]
     g4 dense stalls / machines along the lane, no cover, one word per stall (SHOP, UPGRADE SHOP, VIP) [02, 03]
     g5 world labels over each creature: name / rarity / $ per s / level; floor text "Collect $129.3 Sx" [04]
     g6 clock board on a facade: events in 10 m / 40 m, "GUARANTEED ... 1h 49m", "1d 1h"; event list right-middle [03, 02]
     g7 HUD 7-9 groups at the edges, centre empty except the interact prompt; money bottom-left as the hero
        number; hotbar holds pickaxe + glove; native health / minimap / build bar hidden            [01, 02, 04]
     g8 carry state: HUD drops to RUN!! banner + Drop button, floor ring marks the danger zone     [06]
     g9 timings on screen: event 10:45 left, next events 11 m-1 h 20 m, night in 3 m 4 s           [01, 05]
     g10 thumbnail: one huge glossy creature + giant green / rainbow rate number on a flat sky     [10]
4 HUD:        native: Island Code Display = Show + watermark (the one identity element, top-centre); top-centre
              score HUD off; elimination feed off; resource counters off; nameplates on; scoreboard columns
              Cash/s, Rebirths, Steals (Stat Creator); interact prompt + Fortnite key-hint list kept; native
              quickbar KEPT (the pickaxe is the verb - plan A, day-1 test); HUD Controller hides health /
              shield (no combat numbers in a sim), minimap (one bowl, all in view), build bar (building off).
              custom: 3 of budget 8 groups (persistent) + 1 transient, 9 of 20 items:
                A cash block @ bottom-left - cash + $/s + "x1.5" rebirth multi - never leaves
                B next clock @ top-left - soonest clock name + mm:ss - always (switches clock)
                C active boosts @ bottom-right - <= 3 icons + timers - only while a boost runs
                T server line @ top-centre under the watermark - Legendary+ / Star Geode lines - <= 3 s
              carry state: A + T + "RUN!" (T) + key hint "Drop" only (<= 4 groups).              PASS (forms in §8)
5 Speed:      join -> control <= 10 s ; spawn -> first action ~3 s (rail 8 m from the vault) ; first buy <= 10 s
              (sim median 9 s) ; first collect <= 30 s (sim 15 s) ; loop: income tick 1 s, purchase gap <= 60 s
              in the first 10 min (sim max gap median 45 s, p90 60 s) ; rounds none (one endless session) ;
              gap 0 s ; respawn 1 s ; beat every <= 6 s (+$ pop, crack, buy) ; dead time 0 (no lobby, no
              timer that blocks play). Defaults off: respawn 5 -> 1 s, spawn immunity 5 -> 1 s, HUD message
              5 -> 2 s, Auto Start 15 s (never Off), no EndRound anywhere.                       PASS (targets)
6 Clip:       10-s clip: third-person over the shoulder at the vault - 3 pickaxe hits, the geode splits, a red
              Mythic gemling bursts out with its label; a neighbour grabs it, runs, two bonks, it flies home.
              first frame / thumbnail: one huge Ruby gemling bursting from a split geode, giant green
              "$2.4K/s", the pickaxe mid-swing, quarry rim behind. Colour identity: sandstone + one ruby red.
              film mode: yes (HUD block hides with one hotbar toggle (verify), else HUD is only 3 small edges).
              code visible: Island Code Display watermark + hub wall sign "CODE xxxx-xxxx-xxxx".   PASS (on paper)
7 Come-back:  worksheet and ten checks in section 4 below; one more round: Star Geode every 5 min, vault lock
              ticking, next buy < 60 s ; tomorrow: offline earnings (8 h cap), login stamp + daily code,
              Mythic for everyone every 2 h, Saturday show ; update rhythm 5+ versions / week in launch month
              (content rows) ; launch bar >= 2.0 sessions per player per day, D1 >= 40 % (band 44; [[design-gates]] gate 10).
              10 checks: 9 pass on paper, #3 (grey-box repeat test) pending a private code ; server 6 ;
              newcomer shield 10 min ; nothing from group B.                                     PASS
Scope:        every spec line carries [owner: ...] / [genre g-n] / [aber] / [blueprint §n] (section 3-10);
              offers, one object each: (a) top-right HUD leaderboard, (b) luck machine "Polisher",
              (c) cash x2 offer after D1 passes.
8 Look:       NOT BUILT (concept step, no editor). Planned slice: one vault + 6 tiles of Surface rail + the pit
              corner with the clock board, client still at eye height next to frame 02 (STB lane) and frame 03
              (GO UP facade), plus the same still on Low quality; two grade variants side by side.
              Known difference to the references: Fortnite rock / timber pieces instead of flat plastic.
Weak spot:    the own noun pulls no traffic; retention is plausible, reach is not promised (section 11).
```

---

## 3. System list (from collection-sim.md §1, what exists when)

Sources: `[blueprint §1 #n]` = the table row in collection-sim.md, `[owner]` = his words, `[aber]` = gate 1.

**At launch (day 0)**

| # | System | Our version | Device / module | Source |
|---|---|---|---|---|
| 1 | Profile + save | `sim_profile` (cash, rebirths, slots, crack tier, veins, pedestals) + `sim_social` (index bits, steals, shards, login day / streak, codes) in 2 of 4 persistent maps; write on change, migration field | Verse | [blueprint §1 #1, §2] |
| 2 | Currency + income | one currency ($), income tick every 1 s summed per vault | `sim_economy` | [blueprint §1 #2] |
| 3 | Source | 3 rails ("veins") of geodes on Prop Movers through the quarry: Surface, Crystal, Core; buy = interact on the passing geode, it rolls into your vault (one MoveTo, not per tick) | Prop Mover / animated track, Button per pool slot (verify attach), `sim_source` | [blueprint §1 #3] [genre g3] |
| 3b | Crack | the geode on your pedestal opens after 3 pickaxe hits (Crack Power upgrades: 2, then 1); per-hit stages and the post-hit reveal by class: [[reveal-choreography]] §2.2 (free at 0.46 / 1.05 / 1.35 / 2.8 s after the last hit) | hit event (Prop Manipulator, verify) - fallback: hold interact 1.0 s native radial, then the same reveal with H = 1 | [aber] |
| 4 | Catalogue + rarity | 6 rail tiers + Star / Secret; 22 species x 3 mutations = 66 index entries, 30+ rows at launch | `sim_catalogue` data rows | [blueprint §1 #4, §5] |
| 5 | Carry + place | stolen gemlings and the Star Geode are carried (native Capture Item, drops on elimination, returns home after 5 s) | Capture Item Spawner + Capture Area per vault | [blueprint §1 #5] [genre g8] |
| 6 | Base | vault = 2-storey glass-front display cut into the quarry rim, pedestals glowing by rarity, sign "SLOTS 8/8" | props, Capture Area, `sim_base` | [blueprint §1 #6] [genre g2] |
| 7 | Collect pad | floor pad in the vault: "Collect $16.2K", walk-over | Trigger + floor text | [blueprint §1 #7] [genre g5] |
| 8 | Steal + defend | hold 0.8 s on a foreign pedestal in an unlocked vault, carry home; two pickaxe bonks drop it; vault lock 60 s; the crown pedestal (your best) is never stealable; newcomer shield | Capture Item, Barrier = lock, Mutator Zone (no damage at stalls), `sim_steal` | [blueprint §1 #8] [owner: secret-egg quote, "I do not want someone else to get it"] |
| 9 | Upgrades (3 lines) | Crack Power I-III, vault slots 8 -> 32, vein keys (Crystal, Core) | Conditional Button / step-on stall + Verse prices | [blueprint §1 #9] |
| 10 | Rebirth | $8M, +50 % cash per rebirth, sign "CASH MULTI x1.5" on the stall from minute one | stall + Pop-Up Dialog, `sim_rebirth` | [blueprint §1 #10] |
| 13 | Clocks + events | Star Geode (5 min), Gem Rush (15 min grid), Mythic for everyone (2 h), daily stamp; one clock on the HUD, all on the rim board | Real Time Clock, Timer, Billboards, `sim_clock` | [blueprint §1 #13] [owner: "every 5 minutes a secret egg spawns with a timer"] [genre g6] |
| 15 | Codes keypad | 9-button keypad stall on the path from spawn to the rails; 48 h codes, one per version | Buttons + Lock / Conditional Button, `sim_codes` | [blueprint §1 #15] |
| 16 | Daily + offline | login stamp (7 days, freeze), "Welcome back: +$X while away" (8 h cap) | Pop-Up Dialog on join, `LastSeenUnix` | [blueprint §1 #16] |
| 17 | Leaderboard | native scoreboard columns (Cash/s, Rebirths, Steals) + world board on the rim (Player Reference, all 6 players) | Stat Creator, Player Reference | [blueprint §1 #17] |
| 18 | Live ops | content rows from day 1 (species, mutations, Gem Rush skins), 5+ versions a week in launch month | `sim_catalogue` rows | [blueprint §1 #18] |

**Week 1**: Index book (hotbar Signal Remote item or INDEX stall, set bonus +0.5x per completed vein page) [blueprint
#12]; first Saturday show "DEEP QUAKE" with the creator in game [blueprint #14]; 2-4 new species per version [#18].
**Week 2**: luck machine "Polisher" (feed 3 duplicates, roll a mutation; odds and pity counter on the machine) -
offered as one object, built only on his yes [blueprint #11].
**Week 3-4, only after the D1 gate passed**: monetization group A (section 7) [blueprint #19]; a 4th vein as a content
row (new terrace skin + 6 species), not a new system.
**Never** (genre NEVER list): open terrain, scattered chests, weapons, combat HUD, a guardian rig, per-tick
followers, a custom full-screen shop in the first minute.

---

## 4. Hook stack (retention-hooks.md recipe 2.1, five hooks) and timeline

| # | Hook (catalogue no.) | Horizon | UTC slot (default) | Holds | Line |
|---|---|---|---|---|---|
| H1 | Vault lock + carry chase (#36, #37) | 0-60 s | lock 60 s on demand + after every steal, auto 30 s on join; cooldown 30 s | S | loss <= ~10 min earnings; crown pedestal safe; never sold |
| H2 | **Star Geode** - the owner's secret egg (#1) | 5 min | mm:00, mm:05 ... ; skipped at even hh:40 and during the show | S | won by speed (first to 5 hits), never a draw; no paid head start or notifier |
| H3 | Gem Rush event (#22) | 15 min | mm:02:30, 17:30, 32:30, 47:30, 5 min long: rail spawn x2, rarity luck x2, Shiny 5 -> 15 % | S | one event at a time; free for all present |
| H4 | Mythic geode for everyone (#2) | 2 h | even UTC hours at hh:40, 3-min window: a Mythic geode (player's deepest vein) on each present player's pedestal row | S + R | present players only; no paid catch-up |
| H5 | Daily code + login stamp (#46, #42) and Saturday show (#13) | day / week | code + stamp 00:00 UTC; DEEP QUAKE Sat 20:30-21:30 UTC, board countdown from Monday | R | codes never for likes; show access and server luck never sold |

No two announcements in the same 60 s: Star at :00/:05, Gem Rush at :02:30 + 15 min, Mythic at even :40 (Star :40
skipped, Gem Rush :32:30-:37:30 ends before it). Offline earnings (8 h cap) is a system, not a counted hook.

**Star Geode in detail** (retention-hooks.md §3 adapted to the pickaxe):
- Lands at one of 6 fixed points on the pit floor / lowest terrace, each equidistant from the 6 vaults (+-10 %),
  never the same point twice in a row; point = hash(slot) mod 6, same on every server.
- Warning: rim board "STAR GEODE IN 3:12" always; HUD top-left timer whenever it is the soonest clock; T-60 s server
  line "STAR GEODE IN 60 s - NORTH PIT" (<= 3 s); T-10 s soft white light column + floor ring + audio cue (never
  golden beams or ticking markers [owner-preferences §8]).
- Contest: every player's own hit counter; first to land 5 hits cracks it (Crack Power does not apply here - same 5
  hits for everyone). Fallback if the hit test fails: hold interact 1.0 s (one value for every geode,
  [[reveal-choreography]] §2.2), interrupted by a bonk (verify). No tier tell during the race: the content is rolled
  at the cracking hit.
- Carry home: the cracked Star gemling becomes a Capture Item; carrier slowed 15 % (Movement Modulator, verify) and
  shown by a beacon; two bonks eliminate the carrier (Max Health 40, pickaxe 20 per hit (verify)), it drops on the
  spot; the dropper cannot re-grab for 3 s.
- Delivered: it settles on the vault's star pedestal and wakes after 2:00 with a server reveal (the delayed wake of
  [[reveal-choreography]] §2.2: egg timeline of its class; the 0.5 % Secret is class C with the secret colour last); content rolled at the
  crack: Epic 70 % / Legendary 25 % / Mythic 4.5 % / Secret 0.5 % (board shows the odds). Income scales to the
  winner's deepest vein.
- Unclaimed after 30 s: "GONE" puff; next spawn not moved earlier. Winner cooldown: the last winner sits out one spawn
  (a "WON" ring that shows it is an offer, not part of the rule).
- Catch-up: everyone who hit it or bonked a carrier gets 1 Star Shard; 5 shards = an own Star Geode (~25 min of honest
  trying); a newcomer's first shard counts double; a newcomer carrier (first 15 min) cannot be bonked (verify).
- Lines (EN in game): "MIA CRACKED THE STAR GEODE - stop her before she's home!", "Mia's Star Gemling wakes in 2:00",
  "MIA WOKE A MYTHIC NOVAGRIM". Names only via Player Reference / UI; never a loser line.

**Timeline - what the player sees and feels**

| When | What is happening | Hooks |
|---|---|---|
| 0-60 s | rail geodes pass 8 m ahead, first buy, first crack, first "+$" every second; the neighbour's vault lock is ticking ("LOCKED 0:41"); the rim board shows "STAR GEODE IN 3:12" | H1, H2 visible |
| 5 min | first Star Geode lands in the pit: 4-6 players run, hit race, one carries it home, two bonks, it drops, someone else wins; everyone who swung gets a shard | H2, H1 |
| 15 min | first Gem Rush: rail runs at double rate, sky stays, rail lamps switch to amethyst, Shiny chance x3; Crystal Vein bought, Core Vein key at ~60 % | H3, H2 |
| 1 h | rebirth done (~40-55 min), CASH MULTI x1.5; the board says "MYTHIC FOR EVERYONE IN 0:52"; Core Vein running; 3 shards | H4, H2, H3 |
| day | leave: "your vault earns while away (8 h)"; return: "+$41.2M while away", login stamp day 2 (day 7 = Legendary geode), new code on the keypad board, new species row | H5, offline |
| week | Monday the board starts "DEEP QUAKE IN 5d 3h"; Saturday 20:30 UTC: creator in game, server luck x5, quake raises crystal pillars (parked props), new gemling family revealed; Sunday a thumbnail swap | H5 |

---

## 5. Gate 7 worksheet and the first 10 minutes

**Worksheet** (roblox-method §2, in order, each with its Fortnite verb or device):
1. **Toy:** swinging the pickaxe at a stone geode on your own pedestal - it cracks, light in its rarity colour, a gemling
   pops out. Fun with no goal. Verb: pickaxe swing at a prop (fallback hold interact). [aber]
2. **Loop:** buy a geode from the rail -> it rolls into your vault -> crack it -> it earns $/s -> walk over the collect
   pad -> buy a better one, or steal one from an unlocked vault. First lap ~30 s. [blueprint §1]
3. **Number:** cash ($) with $/s under it, bottom-left, ticks every 1 s; "+$" pops sum to one per second. [genre g7]
4. **Visible status:** your vault's glass front with pedestals glowing by rarity (Mythic red pulse reads across the
   bowl, Secret galaxy), the crown pedestal at the front, the rim leaderboard, nameplates, scoreboard columns.
5. **Friction + shield:** steal from unlocked vaults (hold 0.8 s, carry, two bonks drop it, it flies home after 5 s);
   shield = vault lock 60 s, crown pedestal never stealable, newcomer shield 10 min, no damage at stalls.
6. **Session-end hook (minute 20):** Core Vein key bar at ~60-100 %, rebirth bar ~40 %, Star Geode < 5 min, shards 2/5,
   Mythic for everyone on the board, "vault earns while away (8 h)".
7. **Come-back clocks:** <= 1 h: Star Geode 5 min, Gem Rush 15 min; >= 1 day: login stamp + daily code; week: show.
   While away: offline earnings, new code, new species row.
8. **Weekly drop:** 2-4 new species per version, a mutation, a Gem Rush skin, a code - rows, never a new system.

**Ten checks** (roblox-method §5): 1 "Steal the best gemlings for your vault" (7 words, verb in title) PASS; 2 native
verb, playable with custom HUD hidden (prices and rates are world labels) PASS; 3 grey-box repeat test PENDING (private
code, 5 testers); 4 interaction ~3 s, first reward <= 30 s, first upgrade (Crack Power II, $150) at ~60-90 s PASS;
5 one number moving every 1 s PASS; 6 status readable at 20 m (vault glow, crown, board) PASS; 7 others change my
outcome within 5 min (rail competition, steal, Star Geode) at 6 per server PASS; 8 loss bounded, nothing paid harms
others PASS; 9 at minute 20 one goal unfinished, clocks <= 1 h and >= 1 day running PASS; 10 weekly drop as rows,
group A only PASS. **9 of 10 + 1 pending.** Server: 6 players. Newcomer shield: vault unstealable for the first 10 min
or while the vault earns < 10 % of the server median, sign "PROTECTED 9:12" over the vault.
Monetization (one line, group A only): after D1 passes, sell time and looks (cash x2 for 30 min of play, pedestal
skins), never the steal, the lock, the Star Geode, luck or crack outcomes.

**First 60 seconds** (roblox-method §3 shape):

| Window | Beat |
|---|---|
| 0-3 s | loading card: logo + "A STAR GEODE LANDS EVERY 5 MINUTES!" + "CRACK GEODES - STEAL GEMLINGS" |
| 3-5 s | spawn on the collect pad of your own empty vault, facing the bowl: the Surface rail with price-tagged geodes 8 m ahead, the neighbours' glowing vaults, the rim board "STAR GEODE IN 3:12" |
| 5-10 s | walk 8 m, press interact on a grey geode "PEBBLIT GEODE - COMMON - $3/s - $25"; confirm sound, the price flips, the geode rolls home |
| 10-20 s | back at the pedestal: three pickaxe hits, crack, a grey Pebblit hops out, label "$3/s"; cash starts ticking |
| 20-40 s | two more buys with the rest of the $100 |
| 40-60 s | walk over the pad: "+$96" roll-up; the next geode (Jadepup, $100) is affordable; the neighbour's lock reads 0:12 |

**The first 10 minutes, beat by beat** (times from the sim + walking / cracking estimates):

| Time | Beat | System |
|---|---|---|
| 0-10 s | spawn in own vault; first buy (Pebblit, $25) | source, carry |
| 10-30 s | first crack (3 hits, then the 0.46 s class-A reveal), income $3/s, two more buys | crack, economy |
| 30-60 s | first collect (+$96), first Uncommon Jadepup ($100, $9/s) | collect |
| 60-90 s | first upgrade: Crack Power II ($150, 2 hits) | upgrades |
| 1-3 min | 6-8 gemlings; a neighbour steals from another vault in view and gets bonked on the way home - drama seen before it happens to you; first Rare Sapphling ($500) | steal |
| 3-5 min | "SLOTS 8/8 - UPGRADE VAULT" sign; slot 9 for $400; first swap (better gemling replaces the weakest, the old one sells for 50 %) | base |
| 5 min | first Star Geode lands (if the join was at mm:00 the clock says 5:00 at spawn): race, carry, bonks; shard 1 | Star Geode |
| 5-7 min | Crystal Vein key ($10K; sim median 5.5 min, p10-p90 4.5-6.5): second rail opens one terrace down; first code from the keypad on the path | source, codes |
| 7-10 min | first Gem Rush (<= 15 min after join): luck x2, first Epic Amethorn; second Star Geode; rebirth sign reads 3 % | clock, luck |
| leaving at ~20 min | visible: Core Vein key ~100 % (sim 20.5 min), rebirth bar ~40 %, Star Geode in < 5 min, 2-3 shards, "MYTHIC FOR EVERYONE IN 1:12", "your vault earns while away (8 h)" | come-back |

No tutorial panel; world text teaches (every geode: name, rarity, $/s, price; pads "Collect"; stalls one word).

---

## 6. Feel checklist - the items that matter most here (game-feel-rules §12)

| # | Check | Target for this map |
|---|---|---|
| 3 | Promise done | first buy <= 10 s, first crack <= 20 s from control |
| 6 | Loading screen | logo + 2 lines, one names the Star Geode clock |
| 7, 9 | Silent inputs / "no" feedback | every geode, pad, stall, keypad button answers; too little cash = error sound + price turns red, no dialog; locked vault = barrier hum + "LOCKED 0:41" |
| 8 | Response time | pickaxe hit native (<= 100 ms); crack result and buy result <= 1 s (Verse) |
| 17 | Fixed beat | cash moves every 1 s; one summed "+$" per second |
| 20 | Goal distance | purchase gap <= 60 s in the first 10 min (sim: median max gap 45 s) |
| 22 | Reveal tiers | after the last hit: Common / Uncommon 0.46 s matte, Rare / Epic 1.05 s glow + stinger, Legendary / Mythic (and the Star Secret at 0.5 %) 1.35 s climb + silent hold + server line, only 1-in-10K+ 2.8 s ([[reveal-choreography]] §2.2, caps of [[game-feel-rules]] §3); repeat and skip per its §4 |
| 23 | Odds and pity | rail odds board (sums to 100 %), Star Geode odds board, pity counter on your vault sign ("LEGENDARY IN 88 GEODES"), never resets silently |
| 24 | Broadcasts | Legendary+ cracks and Star Geode only, one line <= 3 s, <= 1 per 30 s |
| 25 | Centre box | empty except the interact prompt and the native hold radial |
| 27 | Fair deaths | bonks only; two bonks = respawn 1 s in your own vault; nothing lost but the carried gemling |
| 28 | Lost progress | one steal <= ~10 min of the victim's earnings (crown pedestal safe); rejoin keeps everything |
| 30 | Effects | no ambient particles, no bloom halo, no screen shake (Deep Quake = moving props, not camera shake); parked VFX only |
| 33 | Ending and come-back | leave screen shows >= 3 reasons (Star Geode, Mythic for everyone, offline earnings) |
| 34 | Dark patterns | none: no countdown on any purchase, no paid notifier, no paid lock, no restarting timers |

---

## 7. Start numbers (all (default) unless tagged)

**Rarity ladder** (rail roll; colour = the gem; owner's rule: common normal, rare glowing, rarest galaxy):

| Tier | Rail odds | Income x Common | Gem / colour | Look |
|---|---|---|---|---|
| Common | 60 % | 1x | stone #9AA0A6 | matte |
| Uncommon | 25 % | 3x | jade #27C46B | matte, polished facets |
| Rare | 10 % | 10x | sapphire #2F7FEA | soft inner glow |
| Epic | 4 % | 35x | amethyst #9B4FE0 | glow |
| Legendary | 0.9 % | 150x | topaz #F5C542 | glow + slow shimmer |
| Mythic | 0.1 % | 800x | ruby #E8344E | glow + pulse |
| Secret | Star Geode 0.5 % / show only | 3,000x | galaxy (#1B1446 + star specks) | galaxy material |

Rail spawns one geode every 3 s per vein; Gem Rush doubles the rate and shifts luck x2 (Rare+ odds doubled, Common
absorbs the difference). Mutations on crack: Shiny 5 % (x2), Frosted (December Gem Rush only, x3), Prism 0.2 % (x10).
Pity: a Legendary geode reserved on your vault after 120 rail geodes bought without one, counter on the vault sign.
Star Geode: Epic 70 / Legendary 25 / Mythic 4.5 / Secret 0.5 %.

**Species at launch** (own names, 22 + rows): Surface vein - Pebblit (C), Jadepup (U), Sapphling (R), Amethorn (E),
Topazaur (L), Rubrax (M); Crystal vein - Shalehop, Peridoodle, Aquamarlin, Violynx, Citrinox, Garnetusk; Core vein -
Basaltbun, Emeraldillo, Tanzowl, Opalope, Sundrake, Cinderwyrm; Star family - Glintwing (E), Lumenox (L), Novagrim (M),
Galaxion (Secret). x 3 mutations = 66 index entries.

**Prices and payback** (price = income x payback; vein step income x12, price x60):

| Tier | Surface $/s - price - payback | Crystal $/s - price - payback | Core $/s - price - payback |
|---|---|---|---|
| Common | 3 - $25 - 8 s | 36 - $1.5K - 42 s | 432 - $90K - 3.5 min |
| Uncommon | 9 - $100 - 11 s | 108 - $6K - 56 s | 1.3K - $360K - 4.6 min |
| Rare | 30 - $500 - 17 s | 360 - $30K - 83 s | 4.3K - $1.8M - 6.9 min |
| Epic | 105 - $2.5K - 24 s | 1.3K - $150K - 2.0 min | 15.1K - $9M - 9.9 min |
| Legendary | 450 - $15K - 33 s | 5.4K - $900K - 2.8 min | 64.8K - $54M - 13.9 min |
| Mythic | 2.4K - $100K - 42 s | 28.8K - $6M - 3.5 min | 345.6K - $360M - 17.4 min |

Matches the blueprint ladder: minute 0-1 payback 5-10 s; minute 1-10 20-60 s; minute 10-30 2-5 min; hour 1+ 10-30 min.

**Gates and upgrades:** starting cash $100; Crack Power II $150 (2 hits), III $2,000 (1 hit); vault slots 8 -> 32,
first +1 for $400, each next x2; Crystal Vein key $10,000 (sim median 5.5 min), Core Vein key $1,000,000 (sim median
20.5 min, p10-p90 18.5-22.5); a full vault swaps: the new gemling replaces the weakest, which sells for 50 %.

**Rebirth:** first at $8M (sim median 39 min, p10-p90 35-42.5; real play with walking, cracking and contests is
slower - expect ~45-55 min (guess), tune to land 35-50 min); cost x2.5 per rebirth; +50 % cash per rebirth (x1.5, x2.0
...). Resets cash, veins and every pedestal except the crown pedestal; keeps slot cap, Crack Power, index, shards,
crown gemling. Shown from minute one on the stall: "CASH MULTI x1.0 -> x1.5 at $8M".

**Steal:** hold 0.8 s; carry home; two bonks drop it; it returns to its owner after 5 s; vault lock 60 s on demand
(30 s cooldown) and automatically after each steal; 30 s lock on join; crown pedestal never stealable; newcomer shield
10 min. Check: a minute-3 player owns ~8 gemlings worth ~$100-500 each = 1-2 min of earnings per steal.

**Offline:** full income rate, 8 h cap. **Server:** 6 players, join in progress, one endless session, respawn 1 s.
Max Health 40 (two pickaxe bonks) (verify the pickaxe damage value); no weapons; building off; harvest resources off.

---

## 8. HUD list (gate 4)

Native pass first (hud-native §6): Island Code Display = Show + watermark (identity, top-centre); Show Top Center Score
HUD off; Max Trackers on HUD 0; elimination feed off (bonks would spam it); resource counters off; nameplates on;
scoreboard columns Cash/s / Rebirths / Steals; Map: whole bowl. HUD Controller: health / shield No (sim, no combat
numbers to read), minimap No (one bowl, everything in view), build bar No (building off), quickbar **Yes** (the pickaxe
is the verb; fallback custom hotbar only if the day-1 test shows the pickaxe works with it hidden), damage numbers on.

| Slot | Element | Items | 7-line form (fact / who-when / native? / means / slot / leaves / who asked) |
|---|---|---|---|
| top-centre | Island Code Display watermark | 1 | native - |
| top-centre, under it | T server line (transient) | 1 | Star Geode + Legendary+ events / all, on event / none (feed is off and shows eliminations only) / HUD Message device 3 s / top-centre under the watermark / after 3 s / [genre g6, owner secret egg: "I do not want someone else to get it"] |
| top-left | B next clock | 2 (name + mm:ss) | soonest clock / all, every second / none - checked rows 1-34 / Timer device display or Verse UI / top-left, nothing native there / never (switches clock) / [genre g7, retention-hooks rule 2: one HUD timer] |
| middle-left | Fortnite key-hint list | 3 lines (LOCK VAULT, STEAL hold, DROP while carrying) | native - |
| bottom-left | A cash block | 3 (cash hero 5 % H, $/s, CASH MULTI) | the one number / each player, every 1 s / none (no native currency HUD) / Stat Creator bar can not show 10^15-range abbreviations (verify) -> Verse UI / bottom-left, native health hidden / never / [genre g7, blueprint §7] |
| bottom-centre | native quickbar | 3 (pickaxe, INDEX remote, HOME remote (verify Signal Remote)) | native - |
| bottom-right | C active boosts | <= 3 icons + timers | boost and minutes left / a player with a boost, while it runs / none / Verse UI / bottom-right, native quickbar is centre / when the last boost ends / [genre g7] |
| centre | interact prompt + native hold radial only | - | native - |

Count: 3 persistent custom groups (A, B, C) + 1 transient (T) = 4 of 8 groups, 9 custom items of 20. Carry state:
A + T ("RUN!" replaces the server line) + key hint DROP. World instead of HUD: prices, rarity, $/s on every geode and
gemling (<= 4 lines), lock timers over each vault door, "SLOTS 9/12" on each vault, the rim clock board, the rim
leaderboard, the odds boards at the rails and in the pit.
Offer (one object, not built): a top-right HUD leaderboard (header + 3 rows) like the leaders show.

---

## 9. The look (gate 8 input) and the first frame

1. Palette: sun-warm sandstone floor #E8C68A, terrace edges #C98F55, quarry rock walls #A9693F, iron rails #3B4048 on
   timber #7A5230, clear sky #9FD4F6; money green #55AE27 (genre convention).
2. Rarity = gem colour: stone #9AA0A6, jade #27C46B, sapphire #2F7FEA, amethyst #9B4FE0, topaz #F5C542, ruby #E8344E,
   galaxy for Secret - the only saturated colours in the bowl, so a vault's value reads at 20 m.
3. Materials: Fortnite's own canyon / quarry / mine pieces (cliffs, timber supports, mine carts, rails), no flat-colour
   blocks; gemlings are glossy faceted crystal bodies on chunky stone feet; geodes are split stone spheres with the
   crystal inside visible (not egg-shaped, to stay clear of Steal An Egg's rocky egg in frame 10).
4. Light: clear noon, short shadows, no bloom halo, no ambient particles; glow from Rare up, pulse on Mythic, galaxy
   only on Secret.
5. World: one walled quarry bowl 18 x 18 tiles (92 m); 6 vaults (3 x 3 tiles, 2 storeys, glass front) cut into the rim
   in a ring; Surface rail loops 1.5 tiles (8 m) in front of every vault; Crystal rail one terrace (1 storey) down;
   Core rail round the 4 x 4-tile pit; stalls (UPGRADES, REBIRTH, CODES keypad, INDEX) in the six gaps between vaults;
   clock board and leaderboard on the tallest rim wall, readable from every vault. Next thing to press <= 15 m.
6. Two grade variants at the slice (calm Fortnite noon vs +15 % saturation) for him to pick.

**First frame:** from your own vault's collect pad: the Surface rail 8 m ahead with labelled geodes rolling by, the
neighbours' vaults glowing, the rim board "STAR GEODE IN 3:12". **Thumbnail** (real in-game render): one huge Ruby
gemling bursting out of a split geode on a pedestal, its label "RUBRAX - MYTHIC", a giant green "$2.4K/s", a player
mid-swing with the pickaxe, the quarry rim behind; the Star Geode thumbnail swap on show weeks ("DEEP QUAKE").

---

## 10. Build order, tests and the gate after launch

| Step | Build | Test (pass) |
|---|---|---|
| 0 | Day-1 hit test: 20 geode props, Prop Manipulator, native pickaxe; quickbar visible with the rest of the HUD hidden; Max Health 40 + bonk -> Capture Item drop | a hit event with the hitting player for 50 of 50 swings; geode not broken by native health; pickaxe usable; carried item drops on elimination. Any fail -> hold-interact crack, decided before step 1 |
| 1 | Toy + vault + collect on a private code: Surface rail, 1 vault, crack, collect pad, 10 rows, save / load, offline earnings | new player buys <= 10 s, cracks <= 20 s, collects <= 60 s; rejoin keeps everything |
| 2 | Steal, lock, crown pedestal, newcomer shield, bonk drop, return home; 3-6 testers | a steal happens in the first 5 min; nobody loses > ~10 min of earnings; dropped gemlings return in 5 s |
| 3 | Clocks: Star Geode, Gem Rush, Mythic for everyone, login stamp, show board (UTC grid) | at minute 20 two clocks visible and one < 15 min; a Star Geode is contested in the first 5 min with 3+ players and someone else wins one; no two announcements in one minute |
| 4 | Crack Power, slots, Crystal / Core veins, rebirth, codes keypad | no purchase gap > 60-90 s in the first 10 min (stopwatch list); Crystal at 5-8 min; first rebirth 35-50 min |
| 5 | Look slice (gate 8): one vault + rail + pit corner, next to frames 02 and 03, on High and Low | he says yes to one variant; only then roll out |
| 6 | HUD pass (gate 4) + 1080p screenshot review + feel checklist (section 6) | 4 custom groups, centre empty, every native part shows a real value |
| 7 | Launch: 22 species / 66 index rows, codes table, first Saturday show scheduled, 5+ versions a week planned | - |

**Gate after launch (days 1-3, `F island SNAP <code>`):** D1 >= 40 % (the retaining band 44 %; [[design-gates]] gate 10) and >= 2.0 sessions per player per
day = keep the loop, ship rows. D1 < 20 % = fix the first five minutes (rail distance, first crack, purchase gaps)
before anything else. D1 20-40 % or sessions < 2.0 = fix the come-back layer (Star Geode interval 5 -> 7 min if the pit
is crowded and vaults idle, offline earnings, steal drama) before adding content. Monetization only after the gate.

---

## 11. Weak spot and what the data cannot promise

- **The noun pulls nothing.** No gem / crystal / geode title is above 110 players a day (CRYSTAL PARTY 110, +1 merge gemstone 104, MINE A CRYSTAL 103); all the genre's traffic rides
  the brainrot word (21 islands >= 1,000 a day). Own-noun steal sims that retain are small: STEAL THE DINO 2,663 a day
  (D1 49), STEAL THE OIL TYCOON 1,914 (49), Steal a Squishy 3,082 (28). The data says the loop can hold players; it
  cannot say the title and thumbnail will bring them. Reach depends on Discover's test, the thumbnail and his clips.
- **Execution is the product, not the idea.** Same skeleton, opposite outcome: Break The Egg copies the clocks and sits
  at D1 36 / D7 13; "Steal a Verity" exists twice at 46 / 30 and 12 / 3. The clock rhythm, the weekly show and 5+
  versions a week decide D7; if that rhythm cannot be kept up, expect the Break The Egg band.
- **Pickaxe crack is unverified.** No reference confirms a device reports every pickaxe hit on a prop with the hitter;
  the quickbar-hidden + pickaxe combination is untested. The fallback (hold to crack) keeps the loop but loses the
  best part of the toy. Day-1 test decides.
- **Bonks in a sim** are melee in a non-combat genre: the leaders carry a glove and a pickaxe (frames 01, 02), but how
  much bonking a 6-player server tolerates is unmeasured; newcomer bonk immunity needs a Verse check (verify).
- **Competition for the same Discover rows** with a licensed island at 450K a day.
- **Unmeasured here:** the leaders' first 60 seconds, steal lock lengths and server sizes on Fortnite, sound, the real
  time to first rebirth (sim is idealised), payer share for monetization; 7 days of data, no release dates.
- **Look risk:** real Fortnite rock pieces read calmer than the genre's flat plastic; at 160 px the bowl may read less
  "sim" - the ruby gemling and the giant green rate number carry the thumbnail.
