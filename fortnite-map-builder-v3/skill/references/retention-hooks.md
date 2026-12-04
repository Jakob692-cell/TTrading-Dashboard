# Retention hooks - the mechanics that keep players in the game

> **Read when:** every concept at gate 7 ([[design-gates]], come-back), every single-mechanic request ("bau so ein
> secret Ei", an event, a steal), and when a launched map misses its D1 / sessions bar ([[design-gates]] gate 10). On
> "mach krasser" offer at most one hook, as a one-line offer (SKILL.md R2: 1-3 levers, no new system unless asked).
> Pick hooks for the format, **never all of them**: 3-5 per sim, at most 2 for PvP / party (one "next round", one
> "tomorrow"), at different horizons (§0, §2).
> The build of each hook lives in the system blueprints; this file says **which** hook, **why**, **how often**, and
> **where the line is**. Sims first ([[systems/collection-sim]], [[systems/sim-live-ops]]), then PvP, party, parkour,
> horror and social.
>
> Status: written 2026-12-03 from web research (Roblox, mobile, Duolingo; fan wikis and guide sites, odds are mostly
> community estimates) and the skill's verified Fortnite references (Epic API snapshot 23-29 Nov 2026, 36 islands
> re-checked 2026-12-03). Tags: `[web:id]` source list in §6, `[ref:file §]` skill reference, `[api]` Epic API
> snapshot, **(default)** design start value to tune, **(guess)** inference or memory only. Device names marked
> (verify) were not checked in the device docs; Verse is structure, not compiled code ([[verse-gotchas]]).
>
> **How to use:** (1) name the format and its recipe in §2; (2) take the 3-5 hooks of that recipe, check each against
> §4; (3) build each from the linked blueprint section; (4) run §5 on a private code with 3-6 test players.

---

## 0. Why hooks work

**Two different jobs.** A hook either makes the session longer ("I'll stay for the next one") or brings the player
back ("it's ready again at 20:00"). The strong maps do both, and the two are built differently: countdown spawns,
contested scarcity and events lengthen the session; offline earnings, daily stamps, shields and energy set a return
interval and often *shorten* the session [web:energy-caveat]. Session levers are what the owner asked for; return
levers are the second layer.

**The owner's secret egg, explained.** "Every 5 minutes a secret egg spawns with a timer - it is not about the egg,
it is that I do not want someone else to get it." Four levers stack in that one sentence:

| Lever | What the player thinks | Evidence |
|---|---|---|
| Visible clock | "It's 2:40 away - not worth leaving now." The next tick is always closer than the cost of leaving | Grow a Garden seeds every 5 min, eggs every 30 min [web:gag-stock]; Steal a Brainrot Legendary ~5 min, Mythic ~15 min, guides tell players to "camp" the belt [web:sab-steal] |
| Scarcity on a shared server | "There is one. Six of us." | Steal a Brainrot rare spawns only in public servers, none in private [web:sab-steal] |
| Rivalry | "If I go, *the girl next to me* gets it." Loss to a named player hurts more than a missed reward | Droid Tycoon (one belt, rare spawns announced, grab first) 59 / 41 vs solo-plot tycoons 15 / 3 and 15 / 6 [api], [ref:formats/tycoons §11] (confounded: never seen alone) |
| Broadcast | "Everyone saw her get it - next one is mine." Status for the winner, envy for the rest | Pet Simulator global hatch lines [web:psx-global]; Droid server feed [ref:formats/tycoons §6] |

So players wait **in the game** for the next egg, and come back because the clock keeps running while they are away.
The data in Fortnite agrees: the best sims run 3-5 clocks at once; islands with >= 2 sessions a day in the
steal / collect cluster have median D1 49 / D7 35, those under 1.5 sessions 13 / 3 [ref:formats/brainrot_sims §11].
And the counter-proof: Break The Egg copies all the clocks (TOXIC EVENT 40m, ADMIN ABUSE 04d 22h, NIGHT IN 5:05) on a
weak loop and sits at 36 / 13 [api] - **a clock alone does nothing**; it must point at a gain the player can lose to
someone else or miss by being away [ref:formats/brainrot_sims §11].

**The three rules for using hooks:**

1. **Stack 3-5 at different horizons** - one under 60 s (the round, the next buy), one at ~5 min, one at 15-60 min,
   one daily, one weekly - and offset them so two announcements never land in the same minute (§2). The leaders do
   exactly this: GO UP shows 10 m / 40 m events, "GUARANTEED ASCENDED 1h 49m", "FOR EVERYONE 3d 23h" at once (6.15
   sessions a day) [ref:systems/climb-height-sim §0], [api].
2. **Every hook is visible in the world** - a board, a beacon, a sky change, a number over a head; at most one HUD
   timer (top-left, the soonest clock) [ref:systems/sim-live-ops §7], [ref:hud-budget]. A hook in a menu or a login
   popup does not count at gate 7 [ref:design-gates gate 7]. **Announcements** (warnings, grabs, hatches, event
   starts) are one top-centre line of <= 3 s ([[game-feel-rules]] §3, §7), **never text in the centre box** (x / y
   30-70 %) and never a dialog; all of them share one cap of about one line per 30 s per server, so offset them; the
   clock itself lives on the world board.
3. **Never cross the dark-pattern line** (§4): real clocks only, won by speed or skill and never by a draw, nothing
   paid touches the contest, the loss is small and recoverable, no reward for time alone. Group B of
   [[roblox-method]] §6 gets islands rejected and targets children.

---

## 1. The catalogue

Columns: **Hook** - **Player experiences** - **Numbers (source)** - **Who uses it** - **Fortnite build** (device /
Verse module, blueprint section) - **Holds**: S = session length, R = return visits - **Line** (risk, what not to do).
Module names are from [[systems/collection-sim]] §4 and [[systems/sim-live-ops]] §4.

### 1.1 Timed and contested spawns

| # | Hook | Player experiences | Numbers | Who uses it | Fortnite build | Holds | Line |
|---|---|---|---|---|---|---|---|
| 1 | **Secret spawn** (the owner's egg) | "Rare thing in 2:40 at the garden - I'm going" | every 5-15 min, 60 s warning, ~20-30 s despawn (default) [ref:systems/collection-sim §5] | GO UP floor spawns, 20 s label, first grab wins, 59 / 54 [api]; Droid crate <= 8 min [ref:formats/tycoons §6] | `sim_clock` slot + `sim_source` forced row; Capture Item Spawner; Billboard + 1 HUD timer - full build §3 | S | won by speed, never a random draw among players; no paid head start |
| 2 | Guaranteed rare "for everyone" | "In 1 h 49 m everyone here gets an Ascended" | every 1-2 h; default every 2 h at even UTC hours, 3-min window [ref:systems/sim-live-ops §5] | GO UP "GUARANTEED ASCENDED 1h 49m" [ref:formats/brainrot_sims §0] | `sim_clock` + forced row per present player; VFX Spawner + Audio Player at the spawn [ref:systems/sim-live-ops §3] | S+R | present players only; no paid catch-up; the newcomer's answer to #1 |
| 3 | Pity tick on the source | "Legendary is due on the belt in 1:10" | SAB: Legendary ~5 min, Mythic ~15 min [web:sab-steal] | Steal a Brainrot | `sim_source` deterministic row every N min; price label over the walking creature | S | the tick must be real; never "soon" without a time |
| 4 | Ultra-rare tail | "Someone got a Secret in this server yesterday" | SAB Secret < 0.001 % per cycle, God 1/3,000-1/1M (conflict) [web:sab-secret] | Steal a Brainrot; Pet Sim Titanic 0.05 % [web:ps99-odds] | `sim_source` roll table; shown odds in world text | S+R | odds shown and true; never advertise "camp 15 h" |
| 5 | World drop with despawn | "A fruit is somewhere on the map - 20 min before it's gone" | Blox Fruits ~60 min (45 at weekends), despawn 20 min [web:bf-fruit] | Blox Fruits | Item Spawner at 1 of 6-8 points + Map Indicator (verify) + Timer | S | Blox sells a 2,700 R fruit notifier: **refused** here (paid advantage in a contest) |
| 6 | Vault / airdrop on a public clock | "VAULT OPENS IN 31:13" - the whole lobby goes there | 30+ min [ref:formats/teams §6] | CRAZY RED VS BLUE [api]; Jailbreak airdrops (guess) | Timer device -> Supply Drop Spawner or Vault prop + Barrier (verify) | S | the vault prize is free; the owner's RvB priced it in gold, not V-Bucks |
| 7 | Night / cycle-start boss roll | "Night starts - Vicious Bee might come" | Bee Swarm: likely at night start, 1/3 repeat, 2.5-3.3 % gifted [web:bss-vicious]; Fisch Megalodon ~2.5 % per day / night start (conflict) [web:fisch-meg] | Bee Swarm, Fisch | Day Sequence device for night (verify) + Creature / Guard Spawner; `sim_events` roll on cycle start | S | Fisch sells totems that force the boss: **refused** ("skip to the event") [ref:systems/sim-live-ops §9] |

### 1.2 Server-wide moments

| # | Hook | Player experiences | Numbers | Who uses it | Fortnite build | Holds | Line |
|---|---|---|---|---|---|---|---|
| 8 | Broadcast of a rare grab | "{NAME} GOT THE SECRET EGG" top-centre | <= 3 s, transient, <= 1 per ~30 s per server [ref:game-feel-rules §7] | Pet Sim global line [web:psx-global]; Droid feed [ref:formats/tycoons §6] | HUD Message device or Verse UI (verify); names only via Player Reference / UI [ref:systems/collection-sim §3] | S | celebrate the winner, never mock the loser |
| 9 | Announced-ahead raid | "Raid in 15 min" - players delay logging off | Blox Fruits: Pirate Raid 15-30 min after Full Moon; Factory 90 min after the last [web:bf-raid] | Blox Fruits | `sim_events` row with a 15-min lead on the board | S | the raid must actually come |
| 10 | World changes when the event starts | red sky, flooded hub - everyone sees it begin | ~30 event types [web:sab-events] | Steal a Brainrot; STB themed events [ref:formats/brainrot_sims §7] | Day Sequence sky + parked props toggled [ref:systems/sim-live-ops §3] | S | park props; never spawn at runtime (hitch) |
| 11 | Hourly "biggest pull" board | "Top hatch this hour: Leo - 52 min left" | 60-min window [web:ps99-hourly] | Pet Simulator 99 (every server) | Verse per-server board via Player Reference (no cross-server messaging found) [ref:systems/sim-live-ops §0] | S | no prize by random draw; the board resets on the clock |
| 12 | Plaza bounty / cash clock | "HUGE CASH REWARD IN 18m" | ~8-20 min (guess from counters) | The Hood 40 / 27, 2.61 sessions vs private-cooldown cities D1 8.5 [api], [ref:formats/social_rp §11] | Timer + Billboard in the plaza; Verse picks the bounty | S | bounty is a skill target, not a raffle |
| 13 | Weekly scripted show ("admin abuse") | "Saturday 20:30 UTC - server luck x10" | STB weekend peak CCU 7.6x weekday; GAG x SAB "Admin War" ~22.4M CCU [web:admin-war], [ref:systems/sim-live-ops §0] | STB, GO UP, Fight, Monster Collection | `sim_show` on the UTC clock in every server; creator plays in one; built dark on Friday [ref:systems/sim-live-ops §5] | R (+S on the day) | never sell show access or server luck |
| 14 | Player-triggered ritual | "Need 3 of us with Saturnita in a triangle" | 4x event [web:sab-events] | Steal a Brainrot | 3 Trigger zones + Verse check of carried item | S | reward the act, not invites sent |
| 15 | Like-goal unlock | "500 likes = God spawn" | single source [web:sab-steal] | Steal a Brainrot | - | - | **refused**: rewards for likes / favourites [ref:systems/sim-monetization §9] |

### 1.3 Restocks and rotations

| # | Hook | Player experiences | Numbers | Who uses it | Fortnite build | Holds | Line |
|---|---|---|---|---|---|---|---|
| 16 | Short shop restock | "Seeds restock in 3:12 - maybe a Mythic" | 5 min seeds / gear, 30 min eggs (3 per restock), 4 h cosmetics [web:gag-stock], [web:gag-eggs] | Grow a Garden (Discord stock pings, ~500k members) | `sim_clock` + Verse shop; restock board [ref:systems/grow-farm §5] | S | same stock on every server (pure function of UTC); Blox Fruits rotates its dealer every 4 h, Mirage 2 h [web:bf-stock]; GAG sells a 79-90 R restock skip: **refused** here |
| 17 | Rare-in-stock roll | "Legendary Egg is in stock!" | Common Egg ~99 % of restocks, Legendary 9-12 % (conflict) [web:gag-eggs] | Grow a Garden | stock roll in `sim_source`, stock odds on the shop sign | S | show stock odds |
| 18 | Private crate timer | "PROTOCOL CRATE READY!" | <= 8 min seen [ref:formats/tycoons §6] | Droid Tycoon | per-player Timer / Verse; world crate on the plot | S | never restarts to push a purchase [ref:simulator-design §5] |
| 19 | Pool / banner change | "Pool changes in 0:30:19" | 30 min [ref:formats/brainrot_sims §7] | Monster Collection 63 / 50 [api] | `sim_content` pool id on the clock [ref:systems/rng-roll §5] | S | no paid roll near the change (4.4.15 if it is a spin) |
| 20 | Daily rotating shop + free reroll | "Today: Archer class - one free reroll" | daily [web:99n-classes] | 99 Nights in the Forest | daily slot at 00:00 UTC, 3 s toast on join (HUD Message) | R | the reroll stays free |

### 1.4 Events and weather

| # | Hook | Player experiences | Numbers | Who uses it | Fortnite build | Holds | Line |
|---|---|---|---|---|---|---|---|
| 21 | Weather mutation | "Thunderstorm - my plants can go x100" | Wet x2, Shocked x100, Disco x125; ~98.9 % of crops no mutation [web:gag-weather] | Grow a Garden; SAB Lava 6x for 15 min [web:sab-events] | `sim_events` mutation roll on placed items; sky swap [ref:systems/grow-farm §5] | S | being away never destroys anything; mutation never sold |
| 22 | Short themed event slot | "Void event in 6:10" | STB ~20 min; default 15-min grid, 5-min boost / 10-min theme [ref:systems/sim-live-ops §5]; odd periods keep people checking (SAB candy every 2 h 44 m, 15 min) [web:sab-events] | STB, Break The Egg, SAB | `sim_events` on the slot grid | S | one event at a time |
| 23 | Boss / fever every 12-15 min | "BOSS TIME 1:15" | GROW raid ~12-15 min, fever 2 min, 30 s battles [ref:formats/brainrot_sims §7] | GROW THE BRAINROT 66 / 66 [api] | `sim_events` + Creature Spawner; [[systems/battle-collect]] §5 | S | rewards by contribution, not by draw |
| 24 | Weekly ritual slot | "Taco Tuesday - 3x spawns" | Tue 2 PM PT [web:sab-events]; Pokémon GO raid hour Wed 6-7 PM [web:pogo-events] | SAB, Pokémon GO | `sim_show`-light row, board from Monday | R | free for all present |
| 25 | Weather-matched spawns | "Rain: +35 % for rain fish" | +35 % weather, +25 % season, stacking [web:fisch-weather] | Fisch | spawn-table modifier in `sim_events`; [[systems/fishing-catch]] §5 | S | modifiers shown |

### 1.5 Collections and sets

| # | Hook | Player experiences | Numbers | Who uses it | Fortnite build | Holds | Line |
|---|---|---|---|---|---|---|---|
| 26 | Index with set bonus | "Gold index 11 / 12 - one more for +0.5x" | +0.5x income per completed mutation index [web:sab-steal] | Steal a Brainrot; PS99 index -> clan points [web:ps99-clan] | `IndexBits` in `sim_social`; Stat Creator "n / N" [ref:systems/collection-sim §2, §3] | S+R | last piece obtainable without paying |
| 27 | Long rarity ladder | "Next tier: Eternal - 1/6.2Ud" | 6+ named tiers; PS99 Huge 1.25 %, Titanic 0.05 % [web:ps99-odds], [ref:formats/brainrot_sims §11] | STB, GO UP, Pet Sim | `sim_catalogue` rows; rarity colours [ref:systems/collection-sim §5] | R | finite lists empty (CLEAN THE SNOW 53,415 -> 4,334 in 6 days) [ref:formats/party_arcade §11] |
| 28 | Long-tail achievements | "Reach day 99 without rescuing anyone" | Doors +18 achievements; 99 Nights badges [web:doors-update], [web:99n] | Doors, 99 Nights | Accolades on actions; badge wall | R | Accolades never for time [ref:fortnite-fit §5] |

### 1.6 Almost-done progress

| # | Hook | Player experiences | Numbers | Who uses it | Fortnite build | Holds | Line |
|---|---|---|---|---|---|---|---|
| 29 | Endowed progress | bar starts at 2 / 10, not 0 / 8 | 8-stamp vs 10-stamp card with 2 pre-filled: pre-filled finished more and faster [web:endowed] (34 % vs 19 %: guess) | car-wash study; battle-pass tier 1 | bars start at ~20 % (default) | S | the head start is real |
| 30 | Rebirth bar visible at leave | "Rebirth 40 % - x1.5 cash after" | first rebirth at ~35-50 min, +50 % per rebirth (default) [ref:systems/collection-sim §5, §6] | STB "CASH MULTI x7" [ref:formats/brainrot_sims §4] | stall + world sign; `sim_rebirth` | S+R | - |
| 31 | Hatch / grow timer | "Egg hatches in 1:14" | GAG common egg 10 min [web:gag-eggs]; Steal An Egg 1m14s-1h15m [api] | GAG, Steal An Egg | per-slot timer in `sim_base`; [[systems/pet-egg-hatch]] §5 | S (short) R (long) | no paid skip on a random hatch without odds |

### 1.7 Storage and capacity timers (return levers)

| # | Hook | Player experiences | Numbers | Who uses it | Fortnite build | Holds | Line |
|---|---|---|---|---|---|---|---|
| 32 | Offline earnings with cap | "+$2.4M while away (8 h cap)" | 8 h cap (default) [ref:systems/collection-sim §2]; idle games 8-12 h (guess) | Droid, THROW FOOD, GROW [ref:formats/tycoons §9] | `LastSeenUnix` + 3 s toast on join (HUD Message) [ref:systems/sim-progression-save §3] | R | THROW FOOD has it and no clocks: 30 / 9 [api] - never the only hook |
| 33 | Slot full | "8 / 8 - upgrade base" | slots 8 -> 32 (default) [ref:systems/collection-sim §5]; Clash Royale 4 chest slots, wins wasted when full (removed 2025) [web:cr-chests] | STB 26-32 / 32 | world sign on the base | R | a full base never destroys a reward (queue it) |
| 34 | Welcome-back diff | "NEW: Frost event, 2 creatures, code on the board" | one toast, never a dialog [ref:systems/sim-live-ops §3] | leaders' update boards | `sim_news`, 3 s toast + the update board in the hub [ref:systems/sim-ui-no-cursor] | R | no dialog, no centre popup [ref:owner-preferences §4] |
| 35 | Energy / lives | "Out of lives - 30 min" | 5 lives, +1 per 30 min [web:candy-lives] | Candy Crush, Coin Master | - | R only | **usually skip**: cuts sessions [web:energy-caveat]; never sell refills to minors |

### 1.8 Loss aversion done fairly

| # | Hook | Player experiences | Numbers | Who uses it | Fortnite build | Holds | Line |
|---|---|---|---|---|---|---|---|
| 36 | Stealable base with lock | "Lock runs out in 0:12 - I stay" | SAB lock 30 s on join, 60 s re-lock, +10 s per rebirth [web:sab-steal]; default 60 s [ref:systems/collection-sim §5] | STB "Steals" 197-200 [ref:formats/brainrot_sims §0]; base / steal titles 32.5 / 16 vs one-run 10 / 2 [ref:formats/brainrot_sims §11] | Barrier as lock, Capture Item on slots, `sim_steal` [ref:systems/collection-sim §3] | S | minute-3 player never loses > ~10 min of earnings; newcomer shield; never sell steal or protection |
| 37 | Carry-home chase | "RUN!!" with the egg on your back | hold 0.8 s to steal [ref:formats/brainrot_sims §4] | Steal An Egg 46 / 32 [api] | Capture Item Spawner (native carry, drops on death) [ref:fortnite-fit §4] | S | item returns home on death |
| 38 | Session-bound boost | "x2 luck here for 15 min" | Roblox paid server luck lost on reboot [web:rbx-reboot] | Roblox fishing / pet sims | free event / code boosts in `sim_events` | S | paid server luck **refused** [ref:systems/sim-live-ops §9] |

### 1.9 Rivalry, revenge, leaderboard neighbours

| # | Hook | Player experiences | Numbers | Who uses it | Fortnite build | Holds | Line |
|---|---|---|---|---|---|---|---|
| 39 | Revenge marker | "Leo stole from you - 20 s marker on him" | 20 s (default) [ref:roblox-method §2]; Clash of Clans revenge 12 h [web:coc-shield]; Coin Master revenge list [web:coinmaster] | Coin Master, CoC | Verse marker + Beacon over the thief (verify) | S | marker expires; no paid revenge |
| 40 | Leaderboard neighbour | "+$2K/s to pass {name}" | (guess) | design from ranked ladders | top-right board 2-3 rows + "next above you" line, Player Reference | S | - |
| 41 | Status others can see | titles over heads, glass base, lot sign | LYADOLL 48 / 36, BUILD A HOUSE 44 / 25 [api], [ref:formats/social_rp §11] | social hubs, STB | world sign + Player Reference; [[systems/social-hub]] §5 | R | status from play, not purchase only |

### 1.10 Streaks and daily ladders

| # | Hook | Player experiences | Numbers | Who uses it | Fortnite build | Holds | Line |
|---|---|---|---|---|---|---|---|
| 42 | Login stamp with freeze | "Day 4 - day 7 is x3" | 7-day streak 2.4x likelier to return; 2 freezes instead of 1 = ~+200k daily returners [web:duo-streak], [web:mobbin-streaks]; rewards 1x / 1.2x / 1.5x / 2x / 3x (default) [ref:simulator-design §4] | Duolingo; GROW LoginStamp (verify) | `LoginDay` / `LoginStreak` in `sim_social`; board [ref:systems/collection-sim §2] | R | freeze, never a silent reset; paid recovery: check Epic first |
| 43 | Daily fixed-seed run | "Today's run - one try, same for everyone" | one attempt, reset daily [web:doors-daily] | Doors | seed = day number; board of today's best | R | - |
| 44 | Daily quests feed the rarest tier | "3 dailies = Super Seed" | 3 dailies + login -> only source of Secret seeds [web:gag-stock] | Grow a Garden | Tracker device (verify) + `sim_social` | R | quests on actions, not "play 30 min" |
| 45 | Daily first win / kill | "First boss kill today: +5" | Bee Swarm +5 Stingers [web:bss-vicious] | Bee Swarm | Verse flag per day | R | - |
| 46 | Codes keypad | "New code in the video - 48 h" | 2-4 live, 48 h life, 1 new per publish (default) [ref:systems/sim-live-ops §5] | STB, GO UP, MEGA RvB 34 / 20 vs MONSTER RvB D1 9 [ref:formats/teams §11] | 6-9 Buttons keypad, `sim_codes` [ref:systems/sim-live-ops §3] | R | never for likes, never sold |
| 47 | Daily ranked shield | "Shield ready: one loss won't cost rank" | 1 per day, used win or lose [web:rivals-ranked] | Rivals | `sim_social` flag; rank display | R | - |

### 1.11 Comeback and catch-up

| # | Hook | Player experiences | Numbers | Who uses it | Fortnite build | Holds | Line |
|---|---|---|---|---|---|---|---|
| 48 | Newcomer shield | "Protected 9:12" over your base | base shield first 10 min, or base < 10 % of server median (default) [ref:systems/collection-sim §4]; carry shield for contested spawns first 15 min (§3) | STB-style sims | `sim_steal` | S | shows its timer; cannot be bought |
| 49 | Show creature returns | "Missed Saturday? It's in the machine next week" | [ref:systems/sim-live-ops §5] | Roblox SAB event creatures leave the pool [ref:systems/sim-live-ops §5] | `sim_content` row back on a date | R | event-only play hollows the loop [ref:roblox-method §6] |
| 50 | Weekly catch-up quests | "Missed week 1? Still open" | weekly batches stay open [web:dof-pass] | battle passes | Tracker rows that never expire inside the season | R | no "XP" / "Battle Pass" wording [ref:systems/sim-monetization §9] |
| 51 | Bounty on the leader | "Kill the leader = their streak as bounty" | (default) [ref:roblox-method §2] | Mario Kart rubber-band (guess); The Hood bounty clock [api] | Elimination Manager + Verse bounty | S | - |

### 1.12 Variable rewards, reveal and pity

| # | Hook | Player experiences | Numbers | Who uses it | Fortnite build | Holds | Line |
|---|---|---|---|---|---|---|---|
| 52 | Reveal moment | a top pull everyone notices - in Fortnite as the world reveal + one server line, **no cutscene** (owner taste) | [ref:roblox-method P8] | Pet Sim, PS99 | class C / S timeline of [[reveal-choreography]] (1.35 / 2.8 s) + HUD server line 3 s | S | repeat / skip per its §4 |
| 53 | Visible pity counter | "Legendary guaranteed in 34 rolls" | Genshin hard pity 90, soft ~74 [web:genshin-pity]; default 120 [ref:systems/collection-sim §5] | Genshin, sims | `sim_source` pity counter on the machine | S | never resets silently; nothing paid near a spin (4.4.15) |
| 54 | Earned lucky block | "Lucky block - 0.3-0.5 % for the best" | SAB 0.3-0.5 % (conflict) [web:sab-lucky] | Steal a Brainrot | earned only; odds on the block | S | paid version: odds + `PaidRandomItem`, blocked for restricted players [ref:roblox-method §6] |

### 1.13 Live creator moments and social

| # | Hook | Player experiences | Numbers | Who uses it | Fortnite build | Holds | Line |
|---|---|---|---|---|---|---|---|
| 55 | Admin lines + live reveal | "Admin: new rarity - ASCENDED" in the HUD | 3-5 min apart, max 12 per wave (default) [ref:systems/sim-live-ops §5] | STB, GROW (bilingual) [ref:formats/brainrot_sims §6] | `sim_show` timeline on every server | R | never a power that harms players |
| 56 | Collective record moment | "World record attempt Saturday" | GAG event: 8.9M CCU vs 1.5-2.5M baseline [web:gdco-gag] | Grow a Garden | timed shared bar with reset (design only on Fortnite) | R | a bar that reaches 100 % and ends the game is a loser (Eat the Ice Cream 5 / 1) [ref:formats/animals_evolution §11] |
| 57 | Update-day gift | "Online at the update = gift" | GAG Saturday update gift [web:gdco-gag] | Grow a Garden | `sim_show` row; items, never XP | R | no XP for presence [ref:fortnite-fit §5] |
| 58 | Friends present boost | "+10 % - Leo is here" | +5-10 % per friend, cap +25-50 % [ref:simulator-design §1]; Break The Egg +20 % per invite [ref:formats/animals_evolution §9] | Roblox sims | Verse party check (verify API) | S+R | boost for friends **present**, not for invites sent (guess at the rule: verify) |
| 59 | Clan / team week | "Our team is 41st - top 50 gets a Titanic" | PS99 ~1-week battles, top 50 / 250 rewarded [web:ps99-clan] | Pet Simulator 99 | per-server only (no cross-server found) -> team score within the server | R | (guess) needs cross-server data Fortnite lacks |
| 60 | Vote round | theme, dress, runway, vote | Dress to Impress [web:dti] | Dress to Impress | Verse vote via Buttons | S | votes never buy anything |

### 1.14 PvP: next round in seconds, rematch, streak, ranked

| # | Hook | Player experiences | Numbers | Who uses it | Fortnite build | Holds | Line |
|---|---|---|---|---|---|---|---|
| 61 | Instant rematch pad | first to 10, step on pad, go again | 9.4 min sessions, 2.38 a day [api] | Piece Control 2v2 33 / 19 | Trigger pad + Round Settings; [[formats/boxpvp]] | S | no lobby menu between rounds |
| 62 | Item clock | "NEXT ITEM IN: 3s" (the on-screen countdown, not the interval) | item every 6 s (5-6 s) [ref:formats/pillars §4] | PILLARS 33 / 18 [api] | Timer + Item Granter, Verse random pool | S | - |
| 63 | Streak + MVP | current / best streak, MVP of the round; a streak shown over the head makes you the target | Martoz 39 / 26 [api]; Rivals overhead streak [web:rivals-streak] | Martoz Turtle Fights FFA, Rivals | Elimination Manager + Stat Creator | S | stacked meta in PvP fails (SNIPER 21 / 8) [ref:formats/pillars §11] |
| 64 | Timed rule window | "ONLY FINISHERS FOR 0:29" | 30 s [ref:formats/ffa_og §4] | Fortnite Finishers FFA 37 / 25 [api] | Verse rule toggle + HUD line | S | one at a time |
| 65 | Persistent skill level / season board | "SKILL LEVEL 41", season boards | MECHANICS TRAINING V5 48 / 33 [api], [ref:formats/onevone §6] | 1v1 training, Piece Control | persistence map + native stats where possible | R | XP only on real actions |
| 66 | Weekly LTM | "New loadout every Thursday" | weekly [ref:formats/boxpvp §9] | Piece Control | content row on the UTC clock | R | - |

### 1.15 Parkour, horror, party

| # | Hook | Player experiences | Numbers | Who uses it | Fortnite build | Holds | Line |
|---|---|---|---|---|---|---|---|
| 67 | One number you can lose | height, no checkpoints, best time | Only Up 28 / 13; finishable lists 6-11 / 1-2 [ref:formats/parkour §11] | Only Up | height stat + ghost of best; tag variant 27.5 / 13.5 median (players as the chase) [ref:formats/parkour §11] | S | timers bolted on a list do nothing (CAR OBBY D1 8) [api] |
| 68 | Role draw per round | "You are the killer" (15 %) | Murder Mystery 2.81 sessions, HIDE OR DIE killer 15 % [api], [ref:formats/horror_hide §11] | Murder Mystery 38 / 27, TEDDY 1 vs 6 | Class Selector / Team Settings via Verse | S | earned-gold odds items only, never paid |
| 69 | Become-the-beast timer | "Become the beast 4:54" | ~5 min [ref:formats/horror_hide §4] | SCREAM AND RUN | Timer + Class swap | S | - |
| 70 | Event map every 1-2 weeks | "Jupiter map this weekend" | D1 31 on the event day, D7 8 -> 14 [ref:formats/horror_hide §11] | SCREAM AND RUN | new map behind a UTC date | R | - |

Not in the catalogue on purpose: **playtime reward panels** ("gift at 10 min"). They sit on losers in every format
(MECCHA 9 / 2, GRINCH 7, TRICK SHOT 100+ 11 / 2, RAINBOW 22 / 6) and on some retainers, so they neither make nor save an
island [api], [ref:hud-budget]. Optional extra only: items, never XP, on a lobby board, wording "gift at 10:00".

---

## 2. Recipes: ready stacks per game type

Rule for every stack: one clock per row, **offset** so no two announcements fall in the same 60 s. Use a UTC slot grid
(`sim_clock`, pure function of UTC [ref:systems/sim-live-ops §4]); the short clock pauses while a bigger one runs.
Times below are **(default)** start values.

**2.1 Steal sim** (STB / Steal An Egg type, [[systems/collection-sim]])

| Horizon | Hook (#) | Interval and offset |
|---|---|---|
| 0-60 s | base lock (#36) + carry chase (#37) | lock 60 s; next buy always < 60-90 s away |
| 5 min | **secret egg** (#1) | every 5 min at mm:00, mm:05 ... (UTC); pauses during #2 and the show |
| 15 min | themed event (#22) | 15-min grid offset +2:30 (starts mm:02:30, mm:17:30 ...), 5 min long |
| 1-2 h | guaranteed rare for everyone (#2) | even UTC hours at hh:30, 3-min window |
| day / week | codes (#46) daily + Saturday show (#13) | code at 00:00 UTC; show Sat 20:30 UTC, board from Monday |

**2.2 Grow sim** ([[systems/grow-farm]])

| Horizon | Hook | Interval and offset |
|---|---|---|
| 0-60 s | harvest pop + next plant | crop 30-60 s at start |
| 5 min | seed restock (#16) with stock roll (#17) | mm:00, mm:05 ... |
| 15-60 min | weather mutation (#21) | every 45 min at mm:22:30, 5-8 min long; never with a restock in the same minute |
| day | login stamp (#42) + daily quests -> rare seed (#44) | 00:00 UTC |
| week | Saturday weather show (#13) + update gift (#57) | Sat 20:30 UTC |

**2.3 Pet / hatch sim** ([[systems/pet-egg-hatch]])

| Horizon | Hook | Interval and offset |
|---|---|---|
| 0-60 s | hatch reveal (#52) + pity counter (#53) | pity Legendary after 120 |
| 5 min | **secret egg** in the hub (#1) | mm:00 grid |
| 30 min | egg-shop restock (#16) / pool change (#19) | hh:15, hh:45 |
| 1 h | hourly "biggest hatch" board (#11) | resets hh:00, top 3 shown |
| day / week | index set bonus (#26) + weekly show (#13) | show Sat |

**2.4 Tycoon** ([[systems/tycoon]])

| Horizon | Hook | Interval and offset |
|---|---|---|
| 0-60 s | next build button always affordable within 60 s | - |
| 5-8 min | shared belt rare spawn, announced (#1, #8) | every 6 min (Droid <= 8 min) |
| 30 min | private crate / mission (#18) | per player, from join |
| 2-3 h | mega-crate mini event (#9 lead 15 min) | every 2.5 h at hh:40 |
| day | offline earnings (#32) + welcome-back (#34) | 8 h cap |

**2.5 Pillars / box PvP** ([[formats/pillars]], [[formats/boxpvp]]). PvP takes **at most two** of these (one "next
round", one "tomorrow"); bounty, ranked shield and rule windows are one-line offers - "more meta" did not beat the
simple loop for him [ref:owner-preferences §2]. The same limit holds for 2.6-2.8.

| Horizon | Hook | Interval and offset |
|---|---|---|
| 0-60 s | item clock (#62) / rematch pad (#61) | item every 6 s (5-6 s) [ref:formats/pillars §4]; round reset < 10 s |
| 5 min | streak + bounty on leader (#63, #51) | per kill |
| 15 min | timed rule window (#64) | 30 s every 15 min at mm:07:30 |
| day | daily first win (#45) + ranked shield (#47) | 00:00 UTC |
| week | weekly LTM (#66) | Thursday 18:00 UTC (guess: his audience peak) |

**2.6 Parkour climb** ([[formats/parkour]], [[systems/climb-height-sim]])

| Horizon | Hook | Interval and offset |
|---|---|---|
| 0-60 s | height you can lose (#67) | only in a declared Only-Up climb; otherwise a checkpoint every stage ([[level-metrics-and-speed]] rule 9, [[game-feel-rules]] §8) |
| 5-10 min | floor spawn on a high floor (#1, GO UP form, 20 s despawn) | every 10 min at mm:05 |
| 1-2 h | guaranteed spawn for everyone at the top (#2) | odd UTC hours |
| day | daily fixed-seed route (#43) | 00:00 UTC |
| week | best-height board reset + new section (#70 form) | Monday |

**2.7 Horror rounds** ([[formats/horror_hide]]). The owner dropped horror once ([[owner-preferences]] §8): offer this
only when he asks for horror.

| Horizon | Hook | Interval and offset |
|---|---|---|
| 0-60 s | role draw (#68) | each round; killer chance shown |
| 5 min | become-the-beast timer (#69) | round length ~5 min |
| 15 min | night counter as run goal ("night 7 of 10", 99 Nights form [web:99n]) | per run |
| day | daily first escape (#45) + codes on doors (#46) | 00:00 UTC |
| week | event map (#70) | every 1-2 weeks, Friday |

**2.8 Social hub** ([[systems/social-hub]], [[formats/social_rp]])

| Horizon | Hook | Interval and offset |
|---|---|---|
| 0-60 s | status over heads (#41) | always |
| 10-20 min | plaza cash / bounty clock (#12) | every 15 min at mm:10 |
| 1 h | vote round / stage moment (#60) | hh:30 |
| day | login streak with freeze (#42) | 00:00 UTC |
| week | live event with the creator (#13, #55) | Friday 19:00 UTC (guess: pick his audience peak) |

---

## 3. Worked example: the owner's secret egg

A 6-player steal or pet sim. All numbers **(default)**, tune on a private code. Builds on [[systems/collection-sim]]
§3-§5 and the clock of [[systems/sim-live-ops]] §4.

**In an answer, pick from this section; do not copy it whole.** Core: interval, world-board clock, T-60 line, spawn
place, contest rules 1-5, one catch-up (shards), one winner cooldown (the rule, without a ring), the carry shield.
Further options - the doubled newcomer shard, the "WON" ring (a new visible thing), the guaranteed rare window
beside it, a pity counter - are at most one line of offers. The egg's look is one line unless he asks for it
([[object-design]] brief). Devices marked (verify) go in one "zu prüfen" line after the build list, not as hedges
in every row.

**Interval.** Every 5 min on the UTC grid (mm:00, mm:05 ...), so every server shows the same time and a returning player
can predict it [ref:systems/sim-live-ops §3]. Paused during the 3-min guaranteed window (#2) and the weekly show; the show
replaces it with its own waves. If playtests show the hub crowded and the base empty, move to 7-10 min.

**Warning countdown.**
- Always: hub Billboard "SECRET EGG IN 3:12" (the world board is the clock). No new HUD timer for it: if the map
  already has its one next-clock line top-left ([[concepts/README]] HUD rule), that line may show the soonest clock;
  otherwise the board alone [ref:systems/collection-sim §7].
- T-60 s: HUD line top-centre "SECRET EGG IN 60 s - SKY GARDEN" (names the spawn point), <= 3 s, outside the centre
  box; it counts against the server's one-line-per-30 s cap (rule 2 of §0).
- T-10 s: soft light pillar (white / rarity colour, never golden) on the spawn point + audio cue; floor ring glows. The owner rejected golden beacon beams and ticking markers [ref:owner-preferences §8].

**Spawn place.** One of 4-6 fixed points in the shared zone, never inside a base; within ~15 m of the hub path
[ref:formats/brainrot_sims §11]; chosen by Verse from the slot id (same point in all servers, fair to replay); never the
same point twice in a row. Each point is equally far from the 6 base plots (+-10 %).

**Contest rules.**
1. **First to touch:** hold interact 0.8 s (Steal An Egg value [ref:formats/brainrot_sims §4]) on a Button with
   interact time; a hold can be interrupted by a hit, so a rival can contest the grab.
2. **Carry home:** the egg becomes a carried Capture Item; carrier slowed ~15 % and marked with a beacon; "RUN!!" banner.
3. **Steal back:** a carrier who is hit / eliminated drops it on the spot (native capture-item drop); the dropper cannot
   re-grab for 3 s. No weapon damage in the sim? then a tag (touch) by another player drops it - Verse check (verify).
4. **Delivered:** placed in the base on a hatch pedestal, hatches after 2:00 with a server-wide reveal (#52) - a second
   waiting moment. While hatching it follows the normal base lock (#36).
5. **Unclaimed:** despawns after 30 s with a "GONE" puff; the next spawn is not moved earlier.
6. **Winner cooldown:** the last winner shows a "WON" ring and cannot grab the next egg (one spawn) - stops one strong
   player from farming every egg. The rule needs no ring: the "WON" ring is a new visible thing and an offer.

**Server announcement** (top-centre, <= 3 s each, never the centre box). On grab: "{NAME} GOT THE SECRET EGG - steal
it before they're home!" On delivery: "{Name}'s Secret Egg hatches in 2:00." On hatch: reveal + "{NAME} HATCHED A
SECRET <creature>". Names only via Player Reference / UI
[ref:systems/collection-sim §3]; never a loser line.

**What late or losing players get (catch-up).**
- **Shards:** every player inside the spawn zone who **took part** (touched the egg or was within reach of the carrier) when an egg is claimed gets 1 Secret shard (presence alone would be a reward for standing around, AFK rule: verify); 5 shards = a Secret egg of
  their own (~25 min of honest trying). Saved in `sim_social`.
- The 2-h guaranteed rare for everyone (#2) on the board beside it.
- A player who joins mid-countdown sees the full timer at once; nothing is lost by joining late.

**Fairness for newcomers.** Two shields, two numbers (used the same way in every concept): the **base shield**
(#48) protects a newcomer's base for 10 min; the **carry shield** protects a newcomer carrying a contested spawn for
the first 15 min of play - he cannot be tagged or stolen from on the way home (option, offer only: a newcomer's first shard counts double). The egg's content is rolled on grab, not
before, so nobody can "see" a better egg.

**Devices and Verse**

| Part | Device (native first) | Verse (`hook_secret_egg`, inside `sim_clock` / `sim_source`) |
|---|---|---|
| Clock | Real Time Clock (GMT only, test that events fire) or Verse time call (verify) [ref:systems/sim-live-ops §3] | slot = floor(UnixNow / 300); next = (slot + 1) x 300 |
| Countdown | Billboard / Timer device as display only | text update once per second from the economy loop |
| Warning | HUD Message device (verify) + Audio Player + Beacon (verify) | T-60, T-10 triggers |
| Spawn | 6 parked egg props + Button (interact time 0.8 s) per point; VFX Spawner pre-placed | point = hash(slot) mod 6, skip last point |
| Carry | Capture Item Spawner per point; Movement Modulator for slow (verify) | carrier id, drop / re-grab lock 3 s |
| Deliver | Capture Area per base -> hatch pedestal | roll on grab: Epic 70 %, Legendary 25 %, Mythic 4.5 %, Secret 0.5 % (shown on the board) |
| Shards | - | zone presence at claim -> +1 shard; 5 -> grant egg |
| Lines | HUD Message / Verse UI | grab, deliver, hatch lines; EN + DE |

```verse
# Structure sketch - verify every API name in the project's Verse digest.
OnSecond(Now:int):void =
    Slot := Floor(Now / EggPeriod)            # EggPeriod = 300 (default)
    Left := (Slot + 1) * EggPeriod - Now
    if (PausedBy(GuaranteedWindow, Show)?): return
    if (Left = 60): Announce("SECRET EGG IN 60 s - {PointName(Slot + 1)}")
    if (Left = 10): Beacon(PointFor(Slot + 1)).Enable()
    if (Left = EggPeriod): SpawnEgg(PointFor(Slot)); StartDespawn(30)
```

**Numbers to tune (private code, 3-6 players, stopwatch)**

| Number | Start | Watch for |
|---|---|---|
| Interval | 5 min | hub crowded and bases idle -> 7-10 min; nobody walks to it -> rarer egg or bigger reveal |
| Warning | 60 s + 10 s | players arrive too early and idle -> 45 s |
| Despawn | 30 s | eggs often unclaimed -> spawn closer to the hub |
| Hold to grab | 0.8 s | grabs never contested -> 1.2 s |
| Carrier slow | 15 % | never caught -> 25 %; always caught -> 10 % |
| Shards to egg | 5 | late players still quit -> 4 |
| Winner cooldown | 1 spawn | one player wins > 40 % in 30 min -> 2 spawns |

---

## 4. The line: allowed vs refused

| Hook | Allowed | Refused | Rule / source |
|---|---|---|---|
| FOMO timer | real countdown to a real, announced event or free restock | fake, restarting or "soon" countdowns; countdowns on offers | group A / B [ref:roblox-method §6]; Epic recommends lobby countdowns [ref:roblox-method §6] |
| Scarcity | one egg per spawn, honest stock, odds shown | fake "only 2 left", stock that refills when you pay | [ref:roblox-method §6] (false urgency in 14 of 15 Roblox games studied) |
| Contest | first to touch, best distance, most damage | a random draw among players, free or paid (raffle) | no raffles [ref:fortnite-fit §5] (rules text not read, search summaries) |
| Paid advantage in the contest | cosmetic egg trail, x2 cash for 30 min with duration stated | paid notifier / radar, paid head start, paid restock skip, paid event forcing | never sell the win or "skip to the event" [ref:systems/sim-live-ops §9] |
| Prize wheel / luck spin | a free wheel | paid spins, extra spins, paid wheel luck | rule 4.4.15, enforced from 2026-01-20 [ref:roblox-method §6] |
| Playtime | gift items at 10:00 on a lobby board; status for time in a hub | XP for time or AFK; "must stay" wording; rewards for continuous watching | no XP for AFK [ref:fortnite-fit §5]; group B [ref:roblox-method §6] |
| Pity | counter shown on the machine, never resets silently | hidden pity, counter that resets on logout | [ref:roblox-method §6] |
| Paid random items | item list with percentages before purchase, `PaidRandomItem`, blocked for restricted players | random items without odds; paid random items in event pools | [ref:roblox-method §6], [ref:systems/sim-live-ops §9] |
| Server boosts | free event boosts, code boosts | paid server luck, paid show access | [ref:systems/sim-live-ops §9] |
| Steal / revenge | loss <= ~10 min of earnings, lock, newcomer shield, carry returns on death | paid steals, paid protection, paid recovery; loss of hours | [ref:systems/collection-sim §9]; children crying over stolen items video > 1M views [ref:roblox-method P10] |
| Streak | freeze, day-7 reward shown on day 1 | silent reset; paid streak recovery before checking Epic's rules | [ref:simulator-design §4] |
| Likes / favourites | "SUPPORT! FAVORITE" sign as a plain ask | codes, spawns or boosts for likes | [ref:systems/sim-monetization §9] |
| Invites | boost for friends present on the server (verify) | rewards per invite sent; gifting purchases | gifting impossible [ref:fortnite-fit §5]; invite rule: (guess) |
| Energy / lives | none in Fortnite sims by default | selling refills, purchase prompt at "out of lives" | prompts at a shortfall: group B [ref:roblox-method §6] |
| Purchase timing | shop opens only when the player steps on a stall | prompts during a countdown, wave or loss | [ref:systems/sim-live-ops §9] |
| Words | "Season", "Pass" free of Epic's names | "XP", "Battle Pass", Item Shop look-alikes in offers | [ref:systems/sim-monetization §9] |

---

## 5. Checklist (pick and verify on a private code)

1. Format named, recipe from §2 taken; 3-5 hooks, no more.
2. Each hook has one horizon; together they cover 0-60 s, ~5 min, 15-60 min, day, week.
3. Clock table written in UTC; no two announcements within the same 60 s; short clock pauses for the big one.
4. Every clock points at a gain the player can lose to someone else or miss - no clock that only ends a phase.
5. Every hook visible in the world; at most one HUD timer (top-left) [ref:hud-budget].
6. At minute 20, at least two clocks are visible and one is under 15 min [ref:systems/collection-sim §8].
7. A contested spawn happens in the first 5 min with 3+ players, and someone else grabs one [ref:systems/job-shop-sim §8].
8. Contests are won by speed or skill; no draw among players.
9. A loser has a catch-up path (shards, guaranteed for everyone, show creature returns).
10. A minute-3 player cannot lose more than ~10 min of earnings; newcomer shield shows its timer.
11. Nothing paid touches the contest, the wheel, the event, the steal or its recovery (§4).
12. No XP for time; no "must stay" wording; playtime gifts (if any) on a board.
13. Every odds number shown equals the real one and sums to 100 %.
14. Leave at minute 20 and rejoin: countdowns continue on UTC, offline earnings and welcome-back appear once.
15. After launch (days 1-3): the launch bar of [[design-gates]] gate 10 (persistent sims D1 >= 40 % and >= 2.0
    sessions per player per day), else fix the hooks before content [ref:systems/collection-sim §8].

---

## 6. Open points

- The contested spawn is never seen alone on a Fortnite leader; its own effect cannot be separated from base, rarity,
  rebirth and offline income (all comparisons are one-week correlations, 23-29 Nov 2026).
- Spawn intervals of STB's lane and GO UP's floors are not stopwatched; the 5-15 min range is a design value.
- Epic's Developer Rules text is behind a login: only 4.4.15 was read verbatim; raffles, AFK XP and invite rewards come
  from search summaries and the owner's notes. The friends-present boost (#58) needs a rule check.
- Device names marked (verify): HUD Message, Beacon, Map Indicator, Movement Modulator, Day Sequence, Cinematic
  Sequence, Tracker; Verse time call; capture-item drop on a tag without damage.
- Real Time Clock "GMT only" and "two events do not fire" are (verify): the skill's device list has no option text for it ([ref:fortnite-fit §2]); test before relying on it.
- No cross-server messaging found: hourly boards (#11) and team weeks (#59) are per server only.
- Roblox odds are community estimates (conflicts marked); memory-only items tagged (guess): idle offline caps, Jailbreak
  airdrops, Mario Kart rubber-band, car-wash 34 % vs 19 %.

**Web sources (2026-12-03):**
- [web:gag-stock] gamezebo.com/walkthroughs/grow-a-garden-stock ; pcgamesn.com/grow-a-garden/stock-tracker ; nerdschalk.com/grow-a-garden-2-shop-restock-times
- [web:gag-eggs] gamezebo.com/walkthroughs/grow-a-garden-pet-eggs
- [web:gag-weather] beebom.com/grow-a-garden-weather-events ; sportskeeda.com/roblox-news/all-mutations-grow-garden
- [web:gdco-gag] newsletter.gamediscover.co/p/what-grow-a-gardens-89-million-ccu
- [web:sab-steal] allthings.how/steal-a-brainrot-roblox-efficient-stealing-events-and-rebirths
- [web:sab-secret] destructoid.com/how-to-get-secret-and-brainrot-god-brainrots-in-steal-a-brainrot ; sportskeeda.com/roblox-news/how-get-rarest-secrets-steal-brainrot
- [web:sab-events] beebom.com/steal-a-brainrot-admin-events-guide
- [web:sab-lucky] beebom.com/steal-a-brainrot-lucky-blocks-guide ; allthings.how/steal-a-brainrot-lucky-blocks-explained-costs-odds-and-best-drops
- [web:admin-war] tubefilter.com/2025/08/25/roblox-grow-garden-steal-brainrot-admin-war-record ; notebookcheck.net (Roblox 47.4M CCU)
- [web:bf-fruit] blox-fruits.fandom.com/wiki/Fruit_Spawn_Locations ; pocketgamer.com/roblox/blox-fruits-how-often-fruits-spawn
- [web:bf-stock] beebom.com/blox-fruits-stock ; [web:bf-raid] blox-fruits.fandom.com/wiki/Pirate_Raid ; robloxden.com (factory raid)
- [web:bss-vicious] bee-swarm-simulator.fandom.com/wiki/Rogue_Vicious_Bee ; sportskeeda.com (stingers)
- [web:fisch-meg] sportskeeda.com/roblox-news/roblox-fisch-megalodon-event-guide ; [web:fisch-weather] pockettactics.com/fisch-seasons ; gamezebo.com (Fisch weather)
- [web:psx-global] pet-simulator.fandom.com/wiki/Titanic_Pets_(Pet_Simulator_X) ; [web:ps99-hourly] biggames.io/post/pet-simulator-99-announcement
- [web:ps99-odds] progameguides.com (Titanic Banana Cat; Huge Party) ; [web:ps99-clan] pet-simulator.fandom.com/wiki/Clan_Battles_(Pet_Simulator_99)
- [web:pogo-events] pokemongo.fandom.com/wiki/Events ; [web:99n] gamezebo.com (99 Nights alone) ; [web:99n-classes] gamesradar.com (99 Nights classes)
- [web:doors-daily] rblxguide.com (Doors daily runs) ; [web:doors-update] sportskeeda.com (Doors content update)
- [web:endowed] coglode.com/nuggets/endowed-progress-effect ; gamedeveloper.com (endowed progress and quests)
- [web:cr-chests] gamedeveloper.com (Clash Royale deconstruction) ; royaleapi.com/blog/rip-chests-2025-q1-update
- [web:coc-shield] pocketgamer.com/clash-of-clans/revenge-button-makes-a-return ; [web:coinmaster] medium.com (Coin Master analysis) ; twinfinite.net
- [web:rivals-streak] itemlevel.net (Rivals win streaks) ; [web:rivals-ranked] allthings.how/roblox-rivals-ranked-mode-and-ranks-explained
- [web:duo-streak] blog.duolingo.com/improving-the-streak ; blog.duolingo.com/how-duolingo-streak-builds-habit ; [web:mobbin-streaks] mobbin.com/blog/streaks-are-about-losing-a-study-of-859-streak-designs
- [web:dof-pass] deconstructoroffun.com/blog/2022/6/4/battle-passes-analysis ; [web:genshin-pity] videogamer.com/guides/genshin-impact-pity-system
- [web:candy-lives] candycrush.fandom.com/wiki/Lives ; [web:energy-caveat] pocketgamer.biz (energy systems) ; gamedeveloper.com (energy systems, Clash Royale)
- [web:rbx-reboot] devforum.roblox.com/t/automatic-server-reboots-disrupt-afk-systems-product-purchases/3875337 ; [web:dti] sportskeeda.com/roblox-news/dress-to-impress-a-definitive-guide


## Verification (skeptic, 2026-12-03)

**Verdict: usable after the fixes below; no blocker.** Fixed in place: cluster medians (49 / 35 and 13 / 3, the tool re-run in [ref:formats/brainrot_sims §11] supersedes the 48 / 35, 14 / 3 report), "2-h guaranteed window" (the window is 3 min), beacon wording, shard rule, Real Time Clock claim.

- **Island numbers:** 33 islands re-run with fn_platform.py (snapshot 23-29 Nov): GO UP 59 / 54, 6.15; Droid 59 / 41; Break The Egg 36 / 13; Steal An Egg 46 / 32; THROW FOOD 30 / 9; GROW 66 / 66; MONSTER COLLECTION 63 / 50; The Hood 40 / 27, 2.61; LYADOLL 48 / 36; BUILD A HOUSE 44 / 25; Piece Control 2v2 33 / 19, 9.4 min, 2.38; PILLARS 33 / 18; Martoz 39 / 26; Finishers 37 / 25; MECHANICS V5 48 / 33; Only Up 28 / 13; CAR OBBY D1 8; Murder Mystery 38 / 27, 2.81; SNIPER 21 / 8; MECCHA 9 / 2; GRINCH 7; TRICK SHOT 11 / 2; RAINBOW 22 / 6; Eat the Ice Cream 5 / 1; MEGA RvB 34 / 20; MONSTER RvB D1 9 - all match. CLEAN THE SNOW 53,415 -> 4,334 matches [ref:formats/party_arcade]. SCREAM AND RUN now 24 / 11 (draft's 31 / 8 -> 14 is the event-day figure from [ref:formats/horror_hide], correct as labelled).
- **Web claims:** 4 URLs opened. Gamezebo (5 min seeds / gear, 30 min eggs, 4 h cosmetics, Super Seeds from dailies: ok, page does not say "only source"; soften #44 if quoted); allthings.how (Legendary ~5 min, Mythic ~15, lock 30 s / 60 s / +10 s, none in private, +0.5x index: ok); PocketGamer (hourly, 45 min weekends, notifier 2,700 R: ok, but the page gives **no 20-min despawn** - that comes from the fandom wiki, keep that cite); Duolingo (2.4x ok; the 2-freeze +200k figure is **not** on that page, only on the Mobbin cite - (verify)). Other web.md claims match their rows.
- **Fortnite devices / references:** GO UP "20 s" despawn is a design default taken from a label ([ref:systems/climb-height-sim §5]), not a measured timer. Droid crate "<= 8 min" is (guess) in its source. Real Time Clock details (verify). Beacon, HUD Message, Map Indicator, Movement Modulator, Day Sequence, Tracker stay (verify).
- **Epic rules:** 4.4.15 (from 2026-01-20), no paid steals, paid random item odds, no raffles are consistently applied. **Risk:** #2 "guaranteed rare for everyone present" and #57 / #13 update-day gift reward presence; Epic's AFK rule is stated for XP only and read from the owner's notes. Keep them items-only and require an action (walk to the spawn point, touch it) - (verify). Playtime wording is clean (no "must stay"; "gift at 10:00" board only).
- **Owner limits:** beacon beams and ticking markers rejected [ref:owner-preferences §8] - draft now uses a soft pillar; welcome-back is a 3 s toast, never a dialog (no big centre popups); announcements <= 3 s top-centre, one per ~30 s per server, no custom text over native counters; reveals per [[game-feel-rules]] §3 (<= 1 / 1.5 s, 2.5-3 s only 1-in-10K+) and skippable (fixed 2026-12-03 round 3). Horror recipe 2.7 exists although the owner dropped horror earlier - offer only if he asks.
- **Consistency:** matches collection-sim / sim-live-ops on lock 60 s, shield 10 min, 8 h offline cap, codes 48 h, admin lines 3-5 min / 12 per wave, show Sat 20:30 UTC. Divergences to reconcile: (1) themed event 5 min on a +2:30 offset grid here vs sim-live-ops 15-min grid with 10-min theme slots (itself marked CONFLICT there); (2) guaranteed rare "even UTC hours at hh:30" here vs "even hours, 3-min window" there, and recipe 2.6 uses odd hours; (3) egg ticks at mm:00 / :30 collide with grid starts and the guaranteed window - handled by the pause rule, test with the stopwatch.
- **Still unbacked (guess / verify):** #12 bounty interval, #40 neighbour board, #58 friends-present boost rule, #59 team week on Fortnite, car-wash 34 % vs 19 %, Jailbreak airdrops, Mario Kart rubber-band, idle 8-12 h caps.
