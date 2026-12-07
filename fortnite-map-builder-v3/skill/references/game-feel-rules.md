# Game feel: the micro-rules for every map

> **Read when:** every map of every format - PvP (box fight, 1v1, zone wars, Pillars, FFA, Red vs Blue, Bed Wars),
> party, parkour, horror / hide, social, every simulator and tycoon - at gate 5 (speed budget), gate 6 (clip and
> first frame), gate 7 (come-back) and gate 9 (after building) of [[design-gates]]: how every second feels.
>
> **Status:** written 2026-12-03 from the owner's brief ("keine zu langen Sachen", "was im Thumbnail ist muss in den
> ersten 5 Sekunden passieren", "jeder Click muss rewarding sein", "vor allem auf alles"), web research on feel and
> the Fortnite evidence in the format files. **No leader publishes its timings**: most seconds are (default) or (guess).
>
> **How to use:** design with sections 1-11; before a map counts as done, run the checklist in section 12 with a
> stopwatch and client stills and write the results into the gate-9 log. Engine defaults, speed per format, sizing
> and the owner-safe feedback table are in [[level-metrics-and-speed]] §1.7, §3, §4, §5 (linked, never repeated).
> Related: [[hud-budget]], [[hud-native]], [[owner-preferences]], [[viral-design]], [[roblox-method]],
> [[collection-sim]], [[clip-parkour]]; formats [[formats/boxpvp]], [[formats/onevone]], [[formats/zonewars]], [[formats/pillars]], [[formats/ffa_og]],
> [[formats/teams]], [[formats/party_arcade]], [[formats/parkour]], [[formats/horror_hide]], [[formats/social_rp]], [[formats/brainrot_sims]], [[formats/tycoons]].

Tags (provenance:The research notes (`_juice_notes/`, `_design_notes/`, `_feel_notes/`) are not shipped with the skill: tags that point to them are provenance only, not something to open.): `[web:key]` web source (keys below), `[ref:file §n]` a file of this skill, `[api]` Epic data API 23-29 Nov 2026,
`[owner]` the owner's brief of 2026-12-03, `(default)` design starting value to tune, `(guess)` inference.
Web keys: **rowatcher** Roblox retention note (secondary); **nng-resp** NN/g response-time limits; **nng-anim** NN/g animation duration; **itu** ITU-R BT.1359-1 (A/V
sync); **epic-rules** Fortnite developer rules 1.13 + moderation FAQ; **epic-disc** "How Discover works"; **epic-mode**
Fortnite mode settings; **rbx-onb** Roblox onboarding techniques ("Plant" sample); **rbx-ux** Roblox UI/UX design;
**rbx-pri** Roblox paid random items; **lewis** Ben Lewis-Evans (Epic), GDC 2017 rewards talk; **clark09** Clark et
al., *Neuron* 2009 (near-miss); **kivetz06** goal-gradient, JMR 2006; **nunes06** endowed progress, JCR 2006; **kao20**
juice dosage, Entertainment Computing 2020; **gutwin16** peak-end in casual games, CHI 2016; **maister** psychology of
waiting; **mcmillen** Super Meat Boy instant restart; **celeste** Thorson, "Celeste and forgiveness"; **exploit**
Game Developer, "Exploitative game design"; **hunt** PC Gamer, Hunt: Showdown rookie wall; **ow-audio** Overwatch
"play by sound" GDC 2016; **hig** Apple / Material touch targets.

---

## 0. The principle in five lines

1. **Promise:** what the thumbnail shows is seen within 5 s of control and done within 10 s [owner].
2. **Answer:** every input answers within 100 ms in at least two channels (sound + sight), sized to how much it matters.
3. **Short:** no wait is longer than its cap (section 3); every wait over 3 s has something to do and a visible end.
4. **Rhythm:** something happens *to me* at least every N s of [[juice-and-animation]] §0 (5-10 s in PvP and sims, 20 s horror), something bigger every few minutes, and a reason to return is
   on screen when I leave.
5. **Crisp, rewarding and honest:** native verbs stay native; everything custom moves, sounds and counts; the
world changes with every upgrade; intensity grows with importance through length, amplitude, pitch and audience,
never brightness or screen coverage; nothing faked. Recipes: [[juice-and-animation]].

---

## 1. The thumbnail promise

- **Show only real play.** Every element in the thumbnail exists in the island, in the look of the island; Epic's
  scan rejects thumbnails without real gameplay, pasted weapons and plain backgrounds [web:epic-rules].
- **Sight in 5 s, touch in 10 s.** From the first frame of control the promised thing (object, enemy, monster, verb)
  is in view within 5 s and the player acts on it within 10 s [owner]. Distance follows: <= 27 m on foot, in view at
  spawn for sims, 2 tiles in box fights [ref:level-metrics-and-speed.md §5 rule 1].
- **The loading screen is the first half of the promise:** logo + at most 3 lines of 3-10 words naming the verb or a
  clock ("Respawn Instantly! Zero Wait", "Rare egg every hour!") [ref:party_arcade.md §12; ref:collection-sim.md §6].
- **A broken promise kills D1, not clicks.** Chest Warmup sold chests and delivered an FFA: D1 6; "GTA 6 in Fortnite"
  cities fell 177K -> 43K with D1 6-11 (verify: figures not found in the references); a meme logo under the Pillars keyword D1 5 [ref:viral-design.md §3; api].
  Measure play-through and D1, never clicks alone.
- **Join-in-progress counts only as sight.** Native spectate of the promised action satisfies the 5 s, but the own
  first action then waits for the next round, so rounds that make late joiners spectate stay <= 3 min.
- **Swap the thumbnail with the event,** and then the event is live in view at spawn [ref:simulator-design.md §6].

| Format | Thumbnail shows | Seen by 5 s | Done by 10 s | Delivered by |
|---|---|---|---|---|
| Box fight | giant title over the real box arena | enemy cells 1-2 tiles away; build in own cell during count | first shot when the cage opens (count 3-5 s) | Barrier, Game Start Countdown, Player Spawner per cell |
| 1v1 / build fight | two players mid build fight | opponent in view | first build / first shot | Player Spawner 40 m apart, items at spawn (Item Granter) |
| Zone wars | storm circle, loadout | storm wall + enemy direction | full kit + mats in quickbar, first move to zone; first shot <= 15 s | Item Granter at spawn, Storm Controller |
| Pillars | coloured pillars on sky | own pillar or live round (spectate) | first random item <= 6 s after round start | Item Granter on Timer (6 s), native quickbar |
| FFA / pit | arena in action | arena below / weapon wall | weapon in hand (spawn armed) | Item Granter on spawn, 1 s respawn |
| Red vs Blue | red / blue split | both colours, the front | gun from the base wall | Item Granter / vending on base wall within 10 s |
| Party / minigame | the round's object | title card + one objective line | first move of round 1 | HUD Message 2 s, Barrier drop by 7-15 s |
| Parkour / only up | the signature obstacle | that obstacle ahead | first jump on it (not a hub walk) | Player Spawner facing stage 1 |
| Horror / hide | one face filling the frame | the monster (behind glass, in a lobby cage, a silhouette passing) | its sound + a role / objective line | Audio Player at the monster, HUD Message 2 s |
| Social hub | crowd + the status object | 10-20 players in view | an emote / like / title seen | spawn in the hub centre |
| Steal / collect sim | one glossy creature + big numbers | own plot, lane with priced creatures, a clock board | first buy (<= 20 s) | world labels, Button / trigger on the lane |
| Tycoon | the built-up base | first buy pad | first buy (<= 10 s) | Conditional Button with world price |
| Hatch / roll sim | the rare reveal | the egg / machine at spawn | first open with a reveal (<= 15 s) | Button + VFX Spawner (burst) + Audio Player |
| One-verb sim (throw, eat) | the payoff shot | throw area, item pre-equipped in slot 1 | first verb with its result (<= 15 s) | Item Granter slot 1, chase camera |

**Test (5-second test):** start a stopwatch on the first frame of control on a fresh account; take a client still at
5 s and at 10 s; put both next to the thumbnail. Pass: every thumbnail element is in the 5 s still or reachable in
the 10 s still, and the player has acted on it by 10 s. Repeat for a late joiner (mid-round).

---

## 2. Every input rewards

**No silent input.** Every button, hotbar item, pad, trigger, interact and hold answers within 100 ms in at least two
channels, even when nothing is gained (a "no" is a sound + a red price, never silence) [owner; web:nng-resp;
web:rbx-ux]. Missing feedback reads as a bug [web:rbx-ux]. The answer's size follows importance (section 9), not
frequency: the most frequent input gets the smallest answer.

**The feedback stack** (layers in time; an action uses the layers it needs). Every custom input moves (dip / pop
/ squash) and sounds within 100 ms; every gain travels to its counter; every number rolls; every purchase changes
the world. Sequence beats, never stack them: one thing moving per screen region; T1 <= 1 s, T2 <= 2 s, T3 <= 3 s
([[juice-and-animation]] §3):

| Layer | When | What | Notes |
|---|---|---|---|
| L0 press | 0-100 ms | the press itself: native animation, native or device sound | feels like direct manipulation only under 100 ms [web:nng-resp] |
| L1 confirm | <= 100 ms (native) / <= 1 ping (Verse) | hit marker, damage number, click / pickup sound | sound within -45 / +125 ms of the visual, aim for +/-40 ms [web:itu] |
| L2 result | 100-600 ms | "+X" pop, counter roll, item in hand, light on | popups <= 300 ms in, nothing that repeats >= 500 ms [web:nng-anim] |
| L3 consequence | 0.6-2 s | feed line, X / Y step, bar fill, score tick | HUD Message <= 2 s, one layer at a time |
| L4 broadcast | rare only | server line, accolade, round screen | section 7; at most once per several minutes per player |

Verse feedback arrives about one ping late (guess); native feedback is client-predicted. So shoot, hit, build, edit and
jump keep their **native** answer, and Verse results (buy, hatch, collect) land within 1 s [web:nng-resp; ref:level-metrics-and-speed.md §4].

| Action | L0-L1 (<= 100 ms) | L2 (100-600 ms) | L3 (0.6-2 s) | Fortnite device | Cap |
|---|---|---|---|---|---|
| Shoot | native weapon sound + recoil | - | - | none | never add |
| Hit | native hit marker + hit sound + damage number | native number stacks | - | HUD Controller: damage numbers **on** | never hide numbers [ref:hud-native.md §4] |
| Eliminate | native alert "Eliminated X" + feed | one own short sound to the killer | siphon / refill number, score tick | Audio Player (instigator only), island siphon, Score Manager | own sting with a pitch step per elim, "+200" siphon pop, stat line pulse, streak pill at 3 / 5 / 10; no centre popup |
| Get eliminated | native elimination effect + camera on the killer | - | respawn <= 1 s setting or spectate | island settings | no second screen, no post process |
| Build / edit | native piece + native build sound | - | - | none | keep native sounds: they are the genre's ASMR [ref:boxpvp.md §8] |
| Jump / land | native | - | - | none | add nothing per jump |
| Checkpoint | short sound + pad lights up | stage number ticks | "Stage 12 / 40" line 2 s | Checkpoint Pad, Audio Player, emissive swap, HUD Message 2 s | no particles, no bloom halo |
| Fail / fall | soft sound | instant return | - | Damage Volume / void, respawn 1 s | no red flash, no shake |
| Pickup / coin | pickup sound, pitch +1 per pickup in a chain, object pops 1.2 | object pops out, 1-8 meshes / icons fly to the counter (<= 700 ms), counter rolls + bounces | - | VFX Spawner sound "Pickup", Audio Player, animation_controller, Verse UI | no particles; sum to one "+X" per second [ref:sim-economy.md §3] |
| Buy / upgrade | dip + 2-note chime + price flips, "-$X" red | the bought thing drops or pops in (squash, Dust Poof) | it starts working, "+X/s" delta, next price pulses | hidden prop + animation_controller, parked VFX Spawner, Audio Player | no dialog; changes the world within 1 s |
| Cannot afford / locked | error sound + price red | - | - | Audio Player, Verse UI | no dialog, no shop popup |
| Collect pad | collect sound | "+$16.2K" roll-up | cash counter lands with a tick | Trigger, Verse UI | one line |
| Hatch / roll / reveal | open sound | wobble + crack, tier light in tier colour (never a beam) [[reveal-choreography]] | tier name + world label; Legendary+ goes to L4 | VFX Spawner (placed, burst), Audio Player, HUD Message | see §3 (Common / Uncommon <= 1 s, Rare-Mythic <= 1.5 s, 2.5-3 s only 1-in-10K+), skip setting [ref:rng-roll.md §3] |
| Item granted (Pillars) | icon flips to the item | auto-equip in quickbar | countdown restarts | Item Granter, Timer, HUD widget | no VFX [ref:pillars.md §8] |
| Round won | native slow motion + victory | accolade (Large) | winner 2 s + score 1.5 s | island settings, Accolades | ~5 s in total; own win sting; placement line for everyone; one placed burst by default, ask only about strong or continuous effects |
| Round lost | native screen | stat or "+score" of the match | next countdown | Score Manager, HUD Message | a consolation number every round (section 5) |
| Rank up / streak | sound + badge change | accolade (Small) | - | Accolades, Verse UI | once per several minutes at most |

---

## 3. No long things

**Caps** (the per-format seconds are in [ref:level-metrics-and-speed.md §3]; these are the ceilings that apply to every map):

| Wait | Cap | Format exceptions | Device / setting |
|---|---|---|---|
| Join -> control | <= 10 s | box / RvB / party <= 15 s; zone wars <= 20 s; Pillars / prop hunt: spectate counts | Auto Start 15 s, never Off (= 90 s countdown on public islands) [web:epic-mode] |
| Spawn -> first action | <= 5 s | sims first buy <= 20 s; horror first threat <= 60 s (guess) | spawn placement (5-tile rule) |
| Pre-round countdown | 3-5 s | box: inside the own cell, building allowed | Game Start Countdown |
| Round gap (last elim -> next control) | <= 15 s measured | party / horror / 1v1 <= 10 s; respawn formats have no round change | Round Winner 2 s, Round Score 1.5 s; a round change costs ~11 s |
| Respawn (death -> control) | 1 s setting | 1v1 both ready <= 2 s; FFA / RvB back in the fight <= 5 s; parkour <= 2 s; sims instant | Respawn Time 1 s, Spawn Immunity 1 s |
| Watching after elimination | <= half a round, round <= 3 min | Bed Wars after bed loss = rest of match: keep the match <= 15 min | Storm ends the round [ref:level-metrics-and-speed.md §5 rule 4] |
| Travel to the next activity | <= 5 s on foot (27 m) | sims <= 10 s between stalls; horror hub walk 0 | layout, Teleporter |
| Lobby / vote / draft | 0 between rounds | map vote <= 6 s; pre-round <= 15 s; loadout room only once per session | never a lobby, shop or draft between every round [ref:boxpvp.md §12] |
| Menu | <= 3 presses to buy / equip / teleport | opens only on the player's action, red X | Verse UI, hotbar item [web:rbx-ux] |
| Title card / cutscene | <= 2-3 s, skippable from the second time | none in PvP | HUD Message 2 s; no Cinematic Sequence in the loop |
| HUD message on screen | <= 2 s | event start banner 3 s | HUD Message display time (default 5 s, verify; or `SetDisplayTime` from Verse) |
| Victory presentation | ~5 s total | - | native round end [ref:owner-preferences.md §6] |
| Hatch / roll / catch reveal (**the one reveal rule**; every other file links here) | Common / Uncommon <= 1.0 s; Rare / Epic <= 1.5 s; Legendary / Mythic <= 1.5 s | 2.5-3 s only for 1-in-10,000+ tiers; measured from the press to the **cap point**: the end of the creature's pop (Common-Epic) or the end of its peak hold / showcase (Legendary+), the same definition as [[reveal-choreography]] §0; the walk to its slot comes after, with control back; auto / multi-open once learned | VFX Spawner + Audio Player |
| Grow / craft / cook timer (first 10 min) | <= 8-60 s per item | longer timers only after 10 min and always in parallel | Timer device |
| Purchase gap (sims, first 10 min) | <= 60-90 s | - | price curve [ref:collection-sim.md §5] |
| Forced wait (warm-up, energy, freeze) | 0 in the first 10 min | "BRAIN FREEZE" (Eat the Ice Cream): 12.3 min per session, D1 5, the weakest of its cluster [ref:animals_evolution.md §2; api] | - |

**A reveal is a timeline that adds up.** Write each step with start and end in ms; steps that overlap run inside
another step (the tier-colour climb inside the wobble), never after it; the cap point (end of the pop, or of the
peak hold for Legendary+) is <= the cap. **The frame-exact timelines, keys and cues live in [[reveal-choreography]]**
(the one source); its sums, in server ms, with a press-to-eye delay of 50-120 ms budgeted inside the cap (cap point
+ 120 <= cap): Common / Uncommon 100 lift + 320 wobble + 220 pop (cap point 640) + 160 hop = 800; Rare / Epic 120 +
510 + 100 hold + 220 pop (cap point 950) + 350 look left-right = 1,300; Legendary / Mythic 150 lift + 600 wobble
(climb on its last extremes) + 200 silent hold + 220 pop + 180 hold at 1.3x = 1,350 (cap point); 1-in-10K+ 2,800
(calc). The server line and the accolade come with control back; the creature walks to its slot (400 ms, C / S after
a 200 ms settle) and only then does the egg regrow, so the stand takes the next open at 1,420 / 1,920 / 2,170 / 3,620
(calc).

**Make unavoidable waits feel short** [web:maister; web:nng-resp]:
- **Occupy it:** build in the cage during the countdown, warm-up targets in the lobby, emotes, a jump course beside
  the queue. Every wait over 3 s has a verb (guess).
- **Show its end:** a countdown for every wait over 2 s, a bar with remaining time for every wait over 10 s.
- **Show the next thing:** the next item's icon, "NEXT SPAWN IN 12", the next role; never a blank timer.
- **Wait together:** spectate the live fight (native spectate), never a static screen.
  **Run timers in parallel (sims):** one finishes every <= 30-60 s; offline earnings make the longest wait the reason
  to come back [web:lewis].
- **Use the dead moment for the one ask:** the Favorite / Like card while dead (Pillars leaders), never a shop.

---

## 4. Pacing ladder per format family

What must have happened by each moment, counted from the first frame of control. (guess) unless tagged; the per-format
speed numbers are in [ref:level-metrics-and-speed.md §3], the sim beat sheet in [ref:collection-sim.md §6].

| By | PvP rounds (box, 1v1, zone wars, Pillars, FFA, RvB) | Party / minigames | Parkour | Horror / hide | Social / hangout | Sims / tycoons |
|---|---|---|---|---|---|---|
| 5 s | in control, weapon in hand, enemy or the arena action in view | title card done, one objective line read | first jump on the promised object | monster seen or heard; role or goal line | 10-20 players in view | own plot, priced source, clock board in view |
| 30 s | first shot and first damage number; box and 1v1: first fight end; Pillars: 4 items | first round running, first personal beat | 1-3 checkpoints, stage 1 cleared | first objective step ("1 / 5") | first interaction (emote, like, title seen) | first buy done, first "+$" pop, a number moves every second |
| 60 s | first elimination dealt or taken; duel 3-4 fight ends; Piece Control 2-3 round results | first elimination or point in the round | 2-6 stages; first "nice" moment (trick, fast section) | first threat encounter (chase, grab) | first status point (rank bar step) | first collect payout, second buy |
| 5 min | new player has >= 1 kill by minute 2 [web:hunt]; 1-2 LOS rounds, 3-5 zone wars rounds, 15+ duels | 1-2 units of play finished, a win was possible | first zone change (colour + music), first personal best | one full round with stat card + new role roll | first rank-up or title | slot cap + first upgrade, first Uncommon, a steal seen |
| 30 min | a progress number grew every match (score, level), a streak or record; 6-8 Pillars rounds | 2-10 units of play | a big milestone (halfway, zone 3, a record) | 4-6 rounds, currency for an unlock | one server moment seen (every 15-20 min) | first event played, zone 3, rebirth bar >= 40 % |
| Next day | persistent stats / rank, weekly LTM on a fixed day | a rotated mode | best time to beat, new level row | new role or map unlocked | rank kept, scheduled event | offline earnings, daily stamp, guaranteed rare, event schedule |

The 5-minute line is the platform's: a session under 5 min counts as a bounce on Discover [web:epic-disc]. The
next-day line is gate 7: winners in every format are separated by sessions per day, not minutes [ref:level-metrics-and-speed.md §3; api].

---

## 5. Reward rhythm

- **Fixed beat (the floor):** one personal, predictable reward on a short clock - Pillars item every 6 s, income tick
  every 1 s, a checkpoint every 10-35 s, a fight end every 15-20 s in duels [ref:level-metrics-and-speed.md §5 rule 5].
  XP is never the beat: accolades at most once per second, typically every 2-10 min, never for time or idling
  [ref:fortnite-fit.md].
- **Variable layer (the spice):** random item, loot pile, crit, rarity roll on top of the fixed floor. Variable beats
  fixed at the same mean only while its spread stays bounded [web:lewis]; bound it with pity.
- **Reveal moments:** >= 3 visibly different tiers; common normal, rare glowing, rarest galaxy [ref:owner-preferences.md §3];
  the top tier gets its own sound and a server line (section 7); reveal lengths per §3: Common / Uncommon <= 1 s,
Rare / Epic and Legendary / Mythic <= 1.5 s, 2.5-3 s only for 1-in-10K+.
- **Near-miss:** allowed only where it is true and skill-made - the enemy left at 1 HP, a jump missed by a hand's width,
  "2nd place by 0.4 s". **Never** a staged near-miss on a random or paid outcome ("one slot away" that the roll did
  not produce): near-misses fire the reward system like wins but carry no information in chance games [web:clark09].
- **Pity:** every random source has a visible counter that guarantees the tier after N tries; worst case <= 3x the
  expected tries (guess); default 120 rolls for a Legendary [ref:collection-sim.md §5]. Counters never reset silently.
  This is a build rule for a map that has random sources, not a feature to add to an answer: when he asks how an egg
  or a hatch should look or feel, a pity counter the map does not have yet is a one-line offer (scope trace,
  [[design-gates]]), unless he asked for it or the source is paid / long-odds.
- **Surprise gifts:** rare, at most one per 5-10 min (guess); frequent surprises stop being surprises [web:lewis].
- **Big numbers:** <= 4 significant characters + suffix (K, M, B, T, Qa ...); every upgrade lifts the shown rate by
  >= 10-20 % (guess); numbers never stop [ref:tycoons.md §12]. Sum pops to one "+X" per second.
- **Every round pays something,** harder content more [web:lewis]: a number that moves every match for the loser too
  ("+10 SCORE" per game, currency every horror round) [ref:boxpvp.md §11; ref:horror_hide.md §12].
- **Streaks (PvP):** a killstreak or win-streak line on the native feed or one small transient; multi-kills escalate the sound and a small streak pill (3 / 5 / 10, <= 1 s, under the top-centre element), never the screen. **Comebacks:** full refill on elimination (siphon), instant respawn, the next fight within
  seconds, a rematch pad with a live count; no rubber-banding that takes from the winner.
- **First kill guaranteed early:** 40 % of Hunt players never kill a hunter [web:hunt]; a new player kills within
  2 min - warm-up targets, a bot opener or a solo fallback in 1v1 [ref:onevone.md §12].
- **Peak-end:** every round and every session ends on a high (win screen, stat card, payout roll-up, next goal
  teaser), never on a bare loss screen [web:gutwin16].
- **Anticipation, world change, idle life, pitch chains, reward interval:** every random or timed reward has a 0.3-1.5 s
  honest build-up; every purchase changes something visible from 10 m within 1 s; >= 3 slow material motions in every
  still (sims, tycoons, hubs, parkour - not added to PvP arenas); repeated gains step up in pitch and reset when the chain breaks; something rewarding every N s per format and
  no dead run > 3 s in the first 5 min ([[juice-and-animation]] §0, §4, §6).

---

## 6. Always visible progress and the next goal

- **One next goal on screen at every moment,** close: <= 1-3 min away in the first 10 min, no milestone gap > 2-5 min
  early [web:kivetz06; web:lewis]. Effort speeds up as a goal nears (about 20 % in the stamp-card study).
- **Start bars partly filled** (2 / 12, not 0 / 10): head starts raise completion [web:nunes06].
- **Three horizons, each visible or one press away:** short (this round / next buy), mid (zone, rank, rebirth bar),
  long (collection, season, top rank) [web:rbx-onb].
- **Native first** [ref:hud-native.md §2]: score to win in the native score HUD ("first to 7"); objectives in the
  Tracker device (upper left, `Max Trackers on HUD` 1-6) or Fortnite's quest UI via the Progression API ("X / Y",
  shippable since 43.00; not saved between sessions) [ref:hud-native.md §11]; storm and players left stay native.
- **World before HUD:** prices, rates, stage numbers, clocks and schedules on world signs; a sign fills <= 15 % of the
  screen at interaction distance [ref:hud-budget.md (f) rule 9].
- **Budget:** persistent custom elements 1v1 / box / zone wars / FFA <= 2; Pillars / parkour <= 3; RvB / Bed Wars <= 4;
  hub <= 3; horror / RP <= 5 groups; sim <= 8 groups, <= 20 items [ref:hud-budget.md (f) rule 1]. Each fact once.
- **Per format, the one progress line:** PvP score / round count; parkour "Stage x / y" or height + best time; horror
  "generators 2 / 5" + phase timer; social rank bar; sim cash + cash/s + rebirth bar.
- **Never** a "Play for N minutes" tracker as a permanent panel (4 of 10 low-retention islands vs 1 of 25 others)
  [ref:hud-budget.md (f) rule 12].

---

## 7. Social proof and status

- **Kill feed and elimination alerts on** in every PvP map (`Show Elimination Feed`); they are the cheapest social
  proof Fortnite has [ref:hud-native.md §1].
- **Broadcast the rare, not the common:** Legendary+ hatches, record times, first-to-rebirth, a 5-streak - one line
  to all via HUD Message (Message Feed device: (verify) not in the references) ("{Player Name} hatched a MYTHIC!"), <= 3 s, top-centre (never the centre box), at most one per
  ~30 s per server (default) - event warnings (T-60 lines), event banners and admin lines count against the same cap [ref:pet-egg-hatch.md; ref:sim-live-ops.md §5; web:lewis].
- **Make others' rares visible in the world:** bases, pedestals and creatures of other players in view from the own
  plot; galaxy material on the rarest; a rare on the belt is announced server-wide [ref:idle-factory.md; ref:collection-sim.md §6].
- **Leaderboard moments:** a world board or a 2-3 row top-right list (cash/s, rebirths, steals, best time); the change
  of #1 is a broadcast moment; show the personal best next to it so comparison with oneself always works [web:lewis].
- **Status on the body (social, sims):** title or rank word over the player, coloured by tier; status others can see
  is the reward in hubs [ref:social_rp.md §8].
- **Server moments on a clock:** one shared event every 15-20 min in hubs, every 10-30 min in sims, a weekly live show
  at a fixed slot; announced with a countdown, short (5-30 min) [ref:social_rp.md §12; ref:collection-sim.md §5].
- **Friends make it better in session 1:** party play, invites and party returns are Discover signals; a friend in
  the game roughly doubles D7 (Roblox, secondary source rowatcher, (verify)) [web:rowatcher]. Show drama before it happens to me (a neighbour's steal).

---

## 8. Anti-frustration

**Fair deaths**
- Every hazard is telegraphed >= 1 s before it hits (sound + light), with a 2-3 s safe window in sweep cycles
  [ref:climb-height-sim.md §5-6]; every threat has a spatialised sound (Audio Player at the device, attenuation 4 m + 32 m)
  [web:ow-audio].
- No instant-death boundary while the player is in the air: he must still have a chance [ref:owner-preferences.md §2].
- Spawn Immunity >= 1 s; spawns out of every enemy's sightline; the storm and the zone are always native and readable.
- The elimination camera shows who and how (native); a tester must be able to name the cause of every death.

**No dead ends**
- Every room two exits; no geometry that traps; a base / respawn hotbar item in every non-PvP map.
- A stuck player gets a hint after 10-11 s (Roblox Plant: most testers found the key button within 10 s) - arrow,
  light or one world sign, not a panel [web:rbx-onb].
- 1v1 never caps at 2 without a solo fallback; a lone joiner always has something to do [ref:onevone.md §12].

**No lost progress**
- Save on change, never per tick; rejoin keeps everything [ref:collection-sim.md §2].
- Parkour: a checkpoint every stage, <= 30-45 s of play lost per death (guess); a no-checkpoint climb is a declared
  design (Only Up) and then the fall itself is the show [ref:parkour.md §8].
- Sims: a minute-3 player never loses more than ~10 min of earnings to a steal; carried items return home on death; a
  revenge or steal-back path within 60 s (guess) [ref:collection-sim.md §5].
- Easy jumps cost nothing to miss (water below, instant retry) [ref:level-metrics-and-speed.md §2].

**Clear failure**
- Every "no" says why in one glance: red price, lock icon, grey for unusable, X to close [web:rbx-ux].
- A failure costs at most one action to retry; death -> control <= 2 s in skill loops: "the action never stops, even
  when the player is killed" [web:mcmillen].
- Movement forgiveness cannot be tuned in Fortnite (no coyote time / jump buffer API found), so it goes into the level:
  gaps <= 95 % of the measured run-jump, platforms >= 128 x 128 [web:celeste; ref:level-metrics-and-speed.md §2].
- No purchase prompt, offer or shop after a death, a loss or a shortfall [ref:roblox-method.md §6].

---

## 9. Audio and juice within the owner's limits

The owner wants "highly engaging" and "lots happening" [ref:owner-preferences.md §6] **and** a crisp, calm,
premium look where bloom, blur, haze and particle clutter read as cheap [ref:owner-preferences.md §3, §8]. Both hold
when intensity scales with importance; juice dosage follows an inverted U - none and extreme both lower the experience
[web:kao20, secondhand via Lin 2022 (verify)].

| Tier | Events | Required | Allowed | Never |
|---|---|---|---|---|
| 0 native verbs | shoot, hit, build, edit, jump | native answer untouched | own kill sting (tier 1) | anything over native hit / build feedback |
| 1 every custom input, frequent result | press, pickup, collect, buy, place, rep, checkpoint, item grant | motion of the touched thing (60-200 ms) + sound (variants, pitch chain) + a number that rolls or pops; gains fly to their counter (1-8 meshes / icons <= 700 ms) | element flash <= 150 ms | particles per pickup, continuous particles, centre popups, screen effects |
| 2 milestone | upgrade, level / rank up, zone, Rare / Epic reveal (<= 1.5 s, §3), steal delivered, round win, final 2 | 1-2 s sequence: anticipation, impact, number, world change, one top-centre line <= 2 s (HUD Message Zoom / Bounce) | one placed object-shaped burst; object light step; character pose (offer only) | screen flash, shake, blur, bloom, rays |
| 3 peak | Legendary+, rebirth, record, #1, victory | <= 1.5 s for Legendary / Mythic reveals; 2.5-3 s for 1-in-10K+ reveals, rebirth, record, victory: ramped anticipation, 200-300 ms hold, object pop to 1.3x, own stinger, world change others see, accolade, server line | one placed burst; native slow motion and camera push (verify) only for rebirth, record and victory - reveals: none of these, the object in the world is the stage ([[reveal-choreography]] §1 rule 5) | rays, vignette, bloom, flash; shake off by default (taste, guess); no time dilation beyond the native round end |

- **Sound first, it is the cheapest juice:** short (<= 0.5 s), in a band distinct from gunfire, "apparent but not
  distracting"; 2-3 variants for any sound heard every few seconds (guess); a rising pitch for chains (5-8 steps by Audio Player Playback Speed or pre-pitched files; ladder in [[juice-and-animation]] §7); in parkour one step sound per material, changed with object and colour every 8-30 steps
  [ref:clip-parkour.md §3 rules 2, 8].
- **Music subtle and optional;** many players keep Fortnite's music slider low [ref:owner-preferences.md §6].
- **Glow yes, halo no:** emissive materials for rarity and lit checkpoints; no bloom, no blur (Radial, Simple), no
  Heatwave, no Neon Party / Retro / Halftone; Action Lines <= 3 s, off by default [ref:level-metrics-and-speed.md §4].
- **Effects are placed, never spawned:** VFX Spawner devices parked in the level; `SpawnParticleSystem` froze servers
  for 0.3 s+ (bug open since Nov 2025) [ref:level-metrics-and-speed.md §4]. No continuous ambient particles. Idle motion through materials is required, not banned.
- **One message layer at a time,** centre box (30-70 %) empty except Fortnite's prompt [ref:hud-budget.md (f) rule 2].

**What Fortnite cannot do** (corrected 2026-12-03 from Epic docs and release notes up to v43.10; detail and sources in
[[juice-and-animation]] §1): controller haptics; client-side Verse (every Verse reaction is one round trip late, so
Verse juice starts with a motion that hides the ping); per-hit hit-stop and per-player time dilation; Verse control of
VFX size or Niagara parameters; one-player VFX on the Spawner; per-player prop visibility or animation outside
Instigator-Only sequences; tweens in Verse UI (use UMG widget animations); restyled native damage numbers (verify).
**Possible, though this file said no before:** own one-shot animation on the real character (v41.10; a pipeline, an
offer only - [[fortnite-fit]] §4); prop scale with easing
(animation_controller keyframes: squash, pop-in, bounce); camera shake through a Cinematic Sequence (off by taste, not
an owner rule); global slow motion through a sequence (fragile).

---

## 10. Controller and mobile feel

- **No cursor in play:** everything is a native interact prompt, a hotbar item, a key glyph or a step-on pad; custom
  actions go into Fortnite's key-hint list, <= 6 lines [ref:hud-budget.md (f) rule 11; ref:roblox-method.md §4].
- **Holds short:** hold-interacts <= 0.8 s (guess); no input that needs a precise hold while moving; codes only as a
  numeric pinpad [ref:animals_evolution.md §12].
- **Touch:** HUD Controller has touch overrides per button (43.00) - hide unused touch buttons in non-combat modes;
  anything tapped is at least 44 pt / 48 dp [web:hig; ref:hud-native.md §11].
- **Readable at phone size:** labels >= 1.8 % H, nothing under 1.5 % H [ref:hud-budget.md (f) rule 5]; the thumbnail
  reads at 160 px [ref:design-gates.md gate 6]; horror paths readable on a low-brightness phone.
- **Controller:** aim assist and deadzones are Fortnite's; do not design fights that need mouse precision (sightlines
  capped, shotgun range 7-15 m) [ref:level-metrics-and-speed.md §2].
- **No haptics promised;** the rumble has to come from sound and sight.
- **Performance is feel:** stable frame rate on Low; no hitch on a reveal, an elimination or a round change; replacement
  character / VFX kits <= 8 per server in OG maps; animated actors per player area <= 30, of which <= 8 permanently looping (guess); budget in [[juice-and-animation]] §8.

---

## 11. Hyperstimulation done right vs dark patterns

| Technique | Use / refuse | Reason |
|---|---|---|
| Instant answer to every input (sound, light, number) | use | missing feedback reads as broken [web:rbx-ux] |
| Roll-up counters, summed "+X" pops | use | progress felt every second without clutter |
| Rarity tiers with true, shown odds | use | information, not pressure; odds for paid randoms are mandatory [web:rbx-pri; ref:roblox-method.md §6] |
| Honest pity counter | use | removes the worst streaks; must never reset silently |
| Countdowns to real, announced events and restocks | use | a reason to stay and return that keeps its word |
| Server broadcast of rares, kill feed, streak lines | use, capped | social proof; cap to keep it special |
| Limited-time events, admin shows, stealing | use, capped | real stakes; give catch-up, shields, revenge paths |
| Skill near-miss shown honestly (1 HP, 0.4 s) | use | true information, drives the retry |
| Offline earnings, daily stamp | use | turns the wait into the return reason |
| Staged near-miss on random or paid outcomes | refuse | exploits reward circuitry without information [web:clark09] |
| Fake, restarting or pressure countdowns; fake scarcity | refuse | false urgency; Epic wants no pressuring transaction language [ref:roblox-method.md §6] |
| Offer or prompt after a loss, death or shortfall | refuse | targets the moment of weakness [web:exploit] |
| Anything paid touching a prize wheel, spin or luck | refuse | Epic rule 4.4.15 (from 2026-01-20) |
| Rewards or XP for staying AFK or for time played | refuse | Epic AFK-XP rule; playtime trackers sit on no-return islands [ref:hud-budget.md (f) rule 12] |
| Threats of loss ("your garden dies unless...") | refuse | loss aversion as a lever [web:exploit] |
| Paid harm, paid protection, paid recovery | refuse | aimed at children's loss aversion [ref:roblox-method.md §6] |
| Screen flash, shake, blur, bloom as "excitement" | refuse | inverted U [web:kao20]; owner's look [ref:owner-preferences.md §8] |
| Centre popups for small events (coins, "EQUIPPED") | refuse | owner complaint log [ref:hud-native.md §4] |
| A thumbnail promising what the island does not do | refuse | moderation + D1 5-11 on promise breaks [web:epic-rules] |
| Forced waits sold as a skip | refuse | weakest of its cluster (12.3 min, D1 5) [ref:animals_evolution.md §2] |

---

## 12. The playtest checklist

Run on a private code with a fresh account and one late joiner; capture the screen at 60 fps; stopwatch from the first
frame of control. "Still" = a client screenshot at 1280 x 720. Pass values differ by format only where stated.

| # | Check | Pass | How to measure |
|---|---|---|---|
| 1 | Thumbnail authentic | every element exists in the island, same look | thumbnail next to a client still of the same spot |
| 2 | Promise seen | <= 5 s from control | stopwatch; still at 5 s |
| 3 | Promise done | <= 10 s; box first shot when the cell opens; Pillars item <= 6 s after round start; sim first buy <= 20 s; horror encounter <= 60 s | stopwatch from control to the first act |
| 4 | Join -> control | <= 10 s; box / RvB / party <= 15 s; zone wars <= 20 s | stopwatch from "Play" to movement |
| 5 | Auto Start | set to a value, never Off (= 90 s on public islands) | island settings |
| 6 | Loading screen | logo + <= 3 lines naming the verb or a clock | still of the loading screen |
| 7 | Silent inputs | 0: every button, pad, hotbar item, trigger answers | press each once; list the silent ones |
| 8 | Response time | <= 100 ms native, <= 1 s Verse results (<= 6 / <= 60 frames) | frame-step the capture from press to first change |
| 9 | "No" feedback | error sound + red price / lock, no dialog | try to buy with too little money; open a locked door |
| 10 | Native combat feedback | damage numbers, hit sound, feed on | HUD Controller settings + a still after a hit |
| 11 | Elimination answer | native alert + 1 own sound to the killer, nothing in the centre | still 0.5 s after an elimination |
| 12 | Round gap | <= 15 s; party / horror / 1v1 <= 10 s | stopwatch last elim -> next control, 5 rounds |
| 13 | Respawn | 1 s setting; 1v1 both ready <= 2 s; FFA / RvB back in fight <= 5 s; parkour <= 2 s | stopwatch death -> control, 5 deaths |
| 14 | Countdown and winner | countdown 3-5 s; winner + score <= 3.5 s; victory ~5 s | stopwatch; island settings |
| 15 | HUD messages | <= 2 s each, one at a time | stopwatch; stills during a busy minute |
| 16 | Waits occupied | every wait > 3 s has a verb; > 2 s a countdown; > 10 s a bar | list every wait in the first 15 min |
| 17 | Fixed beat | Pillars <= 6 s; sim number moves every 1 s; checkpoint every 10-35 s; duel fight end every 15-20 s | count beats in minute 1, 5 and 20 |
| 18 | First reward / kill | first reward <= 10 s; sim first upgrade <= 60 s; PvP new player kills by min 2 | stopwatch with a new tester |
| 19 | Next goal visible | 10 of 10 random stills show a next goal | 10 stills at random times |
| 20 | Goal distance | next goal <= 1-3 min away in the first 10 min; sim purchase gap <= 60-90 s | list of goal / purchase times, first 15 min |
| 21 | Accolades | <= 1 per s, typically 2-10 min apart, none for time or idle | count accolades in a 10-min log; idle 5 min |
| 22 | Reveal tiers | >= 3 distinct; low <= 1 s, Legendary / Mythic <= 1.5 s, 2.5-3 s only 1-in-10K+ (§3); skip or auto once learned | stopwatch 10 reveals; still of each tier |
| 23 | Odds and pity | shown odds = real, sum 100 %; pity counter visible | read the data rows; still of the counter |
| 24 | Broadcasts | Legendary+ / records only, one line <= 3 s, <= 1 per ~30 s | 20-min log of server lines |
| 25 | Centre and layers | centre box empty except prompt and transients; one message layer | 10 stills incl. a fight and a reveal |
| 26 | HUD budget | custom elements within [ref:hud-budget.md (f) rule 1] for the format | count on a mid-play still |
| 27 | Fair deaths | 0 deaths whose cause the tester cannot name; hazards telegraphed >= 1 s | ask after each death in 10 deaths |
| 28 | Lost progress | parkour <= 30-45 s per death (unless declared); sim steal loss <= 10 min earnings; rejoin keeps all | stopwatch; leave and rejoin |
| 29 | Stuck time | no tester stuck > 10-15 s without a hint; no dead end | watch 3 new testers, note pauses |
| 30 | Effects | no continuous particles, blur, bloom halo, screen flash; camera shake off by default; sequence not stack; no runtime spawning | device list; grep Verse for `SpawnParticleSystem` |
| 31 | Sound | effects <= 0.5 s; A/V offset within +/-45 ms; music subtle and optional | frame-step a hit in the capture; listen with music off |
| 32 | Mobile / performance | readable on a phone; thumbnail reads at 160 px; no hitch on reveal or elimination | phone session; frame-time capture on Low |
| 33 | Ending and come-back | every round ends on a win screen or stat card + next goal; leave screen shows >= 1 come-back reason (sims >= 3) | still of the round end and of the last minute |
| 34 | Dark patterns | none of the refuse rows of section 11 | walk the table row by row |
| 35 | Silent motion | every custom interactable moves when touched (dip / pop / squash) | capture, touch each one |
| 36 | Gains travel | 10 / 10 gains fly to their counter and the counter rolls | capture 10 pickups / collects |
| 37 | World change | every purchase is visible at 10 m without the HUD | before / after stills per purchase |
| 38 | Idle alive | sims, tycoons, hubs, parkour: 10 s capture without input shows motion in every third of the screen; PvP: players, native storm and existing lit elements only, never props added for it | 10 s idle capture |
| 39 | Dead seconds | 0 runs > 3 s without a reward or motion in the first 5 min | 5 min capture with sound, [[juice-and-animation]] §9 |

---

## 13. Open points

- **The 5 s promise is the owner's rule;** no source gives the number. Evidence only supports it indirectly (Epic's
  authenticity rules, promise-break D1 data, the 5-min bounce). Horror leaders show the threat later (guess 20-60 s):
  the 5 s rule asks for a sight (sound, silhouette, monster in a lobby cage), not the chase.
- **Leader timings are unmeasured:** join -> control, round gaps, respawn seconds, beats per minute in minute 1 / 5 / 20
  of a sim; [ref:level-metrics-and-speed.md §3] lists what to stopwatch.
- **Conflicts to settle by test:** party round gap <= 10 s ([[formats/party_arcade]]) vs <= 15 s ([[level-metrics-and-speed]]);
  the 1 s respawn setting still gives ~3.9 s real for a human because of the elimination camera.
- **Unverified Fortnite details:** whether the Button / Trigger device can carry its own press sound (else the L0 sound
  arrives one ping late via Verse); sound randomisation or pitch control in the Audio Player; input-based pools for
  islands; whether a VFX can follow one player; quest progress persistence beyond the Progression API.
- **Sound and (guess) thresholds:** no leader's sounds were measured (frames are silent); hold length, pity worst
  case, surprise frequency, broadcast cap and upgrade step are starting values for the first private-code test.
- **Web URLs** live in the research note `_feel_notes/web.md`; copy the keys used here into the skill's source list.

---

## Verification (skeptic, 2026-12-03)

Checked: numbers vs tags, web claims vs `_feel_notes/web.md`, Fortnite claims vs references, consistency with SKILL.md gates and owner-preferences.

**Opened and confirmed (4 URLs):** NN/g response times (0.1 / 1 / 10 s, percent-done over 10 s); NN/g animation duration (100 ms feedback, 100-500 ms range, 200-300 ms modals); Epic mode settings (Respawn 5 s, Spawn Immunity 5 s, Game Start Countdown 3 s, Winner Display 3 s, Auto Start Off = 90 s countdown on public games); Roblox onboarding techniques (most players press within 10 s, highlight at 11 s).
**Confirmed against references:** 1 s / 1 s fast settings, ~11 s round change, ~3.9 s human respawn, Round Winner 2 s / Score 1.5 s, 5-tile / 27 m rule, 4 m + 32 m audio attenuation, SpawnParticleSystem 0.3 s hitch, Action Lines <= 3 s and blur / Heatwave / Neon bans, HUD budgets (hud-budget (f) rules 1, 2, 5, 9, 11, 12 incl. 4 of 10 vs 1 of 25), rule 4.4.15, no XP for time (AFK), Tracker / Progression API (43.00), pity default 120.
**Consistent with owner-preferences and SKILL.md:** no bloom / blur / continuous particles, no centre popups, no unasked HUD (native first, budgets), no dark patterns, no XP for time, music subtle. Gates 5 / 6 / 7 / 9 are the ones the file names.

**Fixed in place:**
1. Friend doubles D7 was tagged `epic-disc`; the source is the secondary rowatcher note. Retagged, marked (verify).
2. "Auto Start 0 = 90 s" corrected to "Off = 90 s" (Epic lists Off / Immediate / Pick a time). Note: `level-metrics-and-speed.md` §1.7 and `design-gates.md` still say "0"; fix there too.
3. "BRAIN FREEZE gave the shortest sessions of all leaders" overstated: it is Eat the Ice Cream, 12.3 min, D1 5, weakest of its cluster. Reworded, section pointer fixed (§2, not §11.4).
4. Marked (verify): GTA 6 city 177K -> 43K figures, ffa_og "<= 8 replacement kits / ~30 actors" pointer (not in the file), Message Feed device (not in references), kao20 (secondhand).

**Still open (kept as guess):** 5 s promise (owner rule, no source), hold <= 0.8 s, pity 3x, surprise 5-10 min, broadcast 1 per 30 s, 2-3 sound variants, +/-45 ms A/V target (ITU gives detection thresholds -45 / +125 ms, the file is stricter by design), Verse "one ping late".

**Verdict:** pass with fixes. Numbers are tagged or marked; owner limits respected. Remaining risk is the (verify) items above and the party gap 10 s vs 15 s conflict, already listed in section 13.
