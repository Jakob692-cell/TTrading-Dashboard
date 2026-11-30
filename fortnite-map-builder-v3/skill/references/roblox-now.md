# Roblox now: top and rising games as played, and their Fortnite status

> **Read when:** gate 7 and Roblox-port ideas, with `roblox-method.md` and `trends-now.md`. Research of 2026-11-30; paths starting with `S/` point into the
> research workspace; frames: `references/frames/roblox_now/`.

Research file for `fortnite-map-builder` v3, key `roblox_now`. It **adds to** `roblox-hits.md` (v2 fragment: Steal a
Brainrot, Grow a Garden, 99 Nights, Dress to Impress, Rivals, Doors, Pet Sim 99, Blox Fruits, Adopt Me, Brookhaven,
Fisch, Dead Rails, Arsenal, TDS, Plants vs Brainrots, Steal An Egg are covered there and skipped here),
`roblox-method.md` (the approach) and `research/trends_now.md` (which already holds Fortnite status numbers for
battlegrounds, one block, hitman, river, crash, tower defense). Here the new part is **how the games look and play
on screen**: HUD counts and positions, world layout, the first minute, the loop. Numbers from trends_now are not
repeated; they are cited as `[ref:trends_now §n]`.

**Tags.** `[rs-live]` = rblxstat.com most-played list, live players 30 Nov (with place creation date);
`[rs-11]` = rostats.io November chart (average, peak, change vs October); `[ntp]` = newtoplay.com new-games list
(release date + one-line description); `[api]` = Epic data API snapshot `S/epic` (23-29 Nov, via
`fn_platform.py find` and `_tn_scripts/daily.py`; platform trend 1.38); `[yt:<id> fN]` = a frame I looked at;
`[yt:<id>]` = search row (views, age); `[web:<site>]` = search snippet; `[ref:<file> §n]` = v3 references;
`(guess)` = my inference. FFS = Fortnite-fit score, `fortnite-fit.md` §6, written `FFS n (C1 a, C2 b, C3 c, C4 d,
C5 e)`. HUD counts are **custom on-screen elements in live play** (Roblox's own top-left menu/chat buttons are not
counted), positions as screen regions.

**Frames:** 16 videos pulled, 15 usable; 12 picks with captions in `references/frames/roblox_now/captions.md`.
Rejected: kROAu0xuY9U (a Steam PC game called Lifeguard Simulator, not the Roblox one); face-cam frames of
7HHjJAT3PUQ; anime-sticker edit frames of FE7XxjbivWc; zoomed edit frames of 9eobtjGyF84; the "PURE CHAOS"
countdown overlay in hscKYsiQKr4 f1. All thumbnails count only as "what the creator sells", never as gameplay.

**Limits (read before using a number).** Frames sit at 25 / 50 / 75 % of each video, so no first minute was
filmed: every "first 60 seconds" below is reconstructed from lobby frames, guides and the game's one-line
description, and marked. Loop lengths are **not measured**; what to stopwatch is named per game.

---

## 0. The five findings that matter

1. **The new Roblox wave is "objective + chaser" co-op and small-squad PvP, not simulators.** Of the 11 games
   here, 7 are a squad doing a short job while something hunts them (Dandy's World, Forsaken, untitled monkey game,
   One Block's night, 100 Miles' storms, MM2, Silent Killer's lockdown). Only one is a menu-gacha (Anime Crusaders
   X), and it is the one with the worst Fortnite fit. [rs-live] [ntp] [frames §1]
2. **The HUD rule is "one clock top centre, one bar or count, a hotbar of 2-9 slots".** In 8 of 11 games the top
   centre holds one phase clock or progress bar ("2m 39s", "Round ends in 0:15", "1:05 HUNT IN PROGRESS",
   "Progress 53/70", "21.6 Miles", "INTERMISSION 01"). Menu buttons sit in a left column of 3-4 (MM2, One Block,
   Crash Engine) and are hidden during the action. The only heavy screens are the meta hubs (ACX: 9 + 5 buttons,
   3 currencies) and Forsaken's 12-portrait team panel. [frames §1]
3. **Every risers' world is a lane or a stack, never an open map.** River = one lane with camps every few miles;
   One Block = one block in the sky growing upward; untitled monkey game and MM2 = a closed building of rooms;
   Lifeguard = a beach strip with buoy-lined swim lanes; Crash Engine = a flat test grid with ramps. [frames §1]
4. **Fortnite status: 4 of 11 shapes are open, 3 are taken, 4 are weak copies.** Open (no island at 1,000+ a day
   with the shape): One Block survival, hitman, lifeguard rescue, asymmetric killer-vs-survivors with generators
   (best Fortnite one 473 a day). Taken: Murder Mystery (103,459, D1 38/27), battlegrounds (Relentless
   Battlegrounds), car crash (CAR CRASH BATTLE, D1 30/11). Weak copies only: Dandy's World (best 1,205, D1 8),
   untitled monkey game (best 372 on its last day, D1 0), 100 Miles (7,419 → 1,468), anime tower defence. [api] **Skeptic: "weak" holds for the exact copies only; the ape-chase shape is NOT weak on Fortnite: GILLA [HORROR] 2081-1655-4296 had 106,029 / 231,297 / 187,580 players on 27 / 28 / 29 Nov (D1 18 / 14), GRILLA [HORROR] 165,300 a day over 7 days, D1 21 [api] (they are not proven copies of the monkey game).**
5. **The best port is the one whose chaser loop uses Fortnite's own hands.** Asymmetric killer vs survivors
   (FFS 8), one-block survival (FFS 8) and the hitman contract (FFS 8-9) keep shoot / pickaxe / sprint / interact
   as the core; Dandy-style extraction (FFS 7) and Lifeguard (FFS 7) need one custom system; the monkey game's
   legless climbing (FFS 4 as stated) and Crash Engine's soft-body cars (FFS 2) do not survive the port.

---

## 1. Per game, as played

Format per game: sentence - players / age - first 60 s - loop - UI count - look - session and come-back hooks -
clip hook - Fortnite status - fit.

### A. Leaders not yet covered in depth

#### 1.1 Murder Mystery 2 (Nikilis; place created 18 Jan 2014)
- **Sentence:** one secret murderer with a knife, one sheriff with a gun, everyone else collects coins and survives
  the round.
- **Players / age:** 159,115 live [rs-live]; November average 204,798, **-49.4 %** vs October, peak 631,147
  [rs-11]; 12 years old, still #6.
- **First 60 s (reconstructed):** spawn in a lobby with a "WAITING FOR YOUR TURN" banner across the top, a map vote
  board ("Votes: 2" (unverified: not visible in f1 or f3)) and the player list with levels [yt:-Tf4J0w_0jk f1, f3]. Round starts after the vote (guess: tens of
  seconds), role card, teleport into the voted map. **Stopwatch later:** lobby wait, role reveal to first kill.
- **Loop:** round of about 3 min (one guide for a variant says up to 3 min [web:sportskeeda]; on screen "2m 39s"
  left [yt:EaXjgLPoNao f3] and "Survived 1m 42s" on the end card [yt:-Tf4J0w_0jk f3]) → result card with XP
  → lobby → next round. Innocents pick up floor candy/coins during the round [yt:EaXjgLPoNao f3].
- **UI count:** lobby 3 (left column: Inventory / Shop / Spectate [yt:-Tf4J0w_0jk f3, yt:EaXjgLPoNao f3] (not in f1, where only 3 tiny icons sit bottom-left); player list with levels and "Trade Requests"
  top right; banner top centre) [yt:-Tf4J0w_0jk f1]. **In round 3:** clock top centre, one ability slot bottom
  right (f3 shows "X-Ray" with a count of 2; "Decoy (3)" not re-checked), coin count beside it; the left column stays [yt:EaXjgLPoNao f1, f3]. End card
  bottom centre: Murderer vs Sheriff portraits + weapons, XP bar, "+510 XP" [yt:-Tf4J0w_0jk f3].
- **Look:** warm indoor houses (orange wood, pumpkins for the event); corridors about two avatars wide; rooms with
  doors on all sides [yt:-Tf4J0w_0jk f1, yt:EaXjgLPoNao f3]. Layout: **closed building of rooms**.
- **Hooks:** the knife/gun skin economy and trading (trade panel always visible) [yt:-Tf4J0w_0jk f1]; XP level next
  to every name; seasonal event currency (candy) [yt:EaXjgLPoNao f3]. The fall (-49 %) after October suggests the
  Halloween event carried October (guess).
- **Clip hook:** "victory" banner after a clutch sheriff shot [yt:EaXjgLPoNao f2]; "secret spot" hiding
  [yt:-Tf4J0w_0jk thumb]; the "keyboard ASMR + calm rounds" niche (2,215 views in 3 weeks) [yt:EaXjgLPoNao].
- **Fortnite status: taken.** Murder Mystery 5253-8468-3364: 103,459 a day, D1 38 / D7 27, 2.81 sessions per
  player, 18.3 min per play [api]. 89 titles match "murder mystery" (was 90); the next best is 2,526 [api]. "Murderers vs Sheriffs" (team
  duel variant, Roblox 44,817 live [rs-live]) has no Fortnite island above 237 [api] → **open as a mode**.
- **Fit:** FFS 9 (C1 3 knife / pistol, C2 1 role deal, C3 2, C4 2, C5 1). Core verbs native.

#### 1.2 Jujutsu Shenanigans (place created 17 Apr 2022)
- **Sentence:** free-for-all anime brawler: pick a character, chain four moves into combos, last on the street wins
  the kill count.
- **Players / age:** 91,961 live [rs-live]; average 84,816, -35.5 % [rs-11]; 4.5 years old. Creators still publish
  patch videos (19,642 views in 13 h) [yt:AyBlAs_BVss].
- **First 60 s:** no lobby seen: the frames show the player already on the street with a "The next event is
  starting in 2 seconds" line top centre [yt:hscKYsiQKr4 f1]. Character pick is a top-bar button "Characters"
  [yt:hscKYsiQKr4 f2]. (guess: spawn into the live server, pick, fight within seconds.)
- **Loop:** fight → kill → kill count up (19 → 20 on screen) [yt:hscKYsiQKr4 f2, f3] → server events on a
  timer. Combo length not measured.
- **UI count:** bottom centre: name ("King of Curses") + HP bar + 4 numbered move slots = 1 group; kill count
  bottom right; top bar of about 10 small icons left and 4 right (menus, money "$96", ping) - small and
  monochrome [yt:hscKYsiQKr4 f2, f3]. **In-fight custom: 2 groups.**
- **Look:** grey asphalt crossroads with white zebra stripes, purple/green/orange block buildings; impact debris
  and white flash VFX; third-person camera close behind [yt:hscKYsiQKr4 f2, f3]. Layout: **small city block
  arena**.
- **Hooks:** new characters and move buffs per update [yt:AyBlAs_BVss] [yt:aTI81njjUaw]; secret rooms on the map
  (Shorts 612K-798K) [yt:N5yVVw1OAXg] [yt:a_TxfLvK4Vc].
- **Clip hook:** one character countering everything ("Toji Can Deflect ANYTHING", 966K) [yt:pGfj9kzzxDE]; secrets.
- **Fortnite status:** Jujutsu Shenanigans (Fortnite) 1,438 a day, D1 24 / 6; Relentless Battlegrounds is the
  leader [api] [ref:trends_now §1 item 3]. Anime names are IP.
- **Fit:** FFS 7 with own move animations, 9 with native melee + ability items [ref:trends_now §1 item 3].

#### 1.3 Dandy's World (place created 26 Jan 2024; "1.0" update about 21-23 Nov 2026)
- **Sentence:** a squad of 8 (8 unverified: f3 shows about 5) cute toon characters goes down floor by floor, fills ichor machines, and runs from
  twisted versions of the toons until the elevator leaves.
- **Players / age:** 76,222 live [rs-live]; average 98,151, -14 %, peak 796,534 [rs-11]. The 1.0 update video has
  152,826 views in 7 days [yt:q1tY_SCkovM].
- **First 60 s (reconstructed):** lobby with a shop and a collection book; "VERSION: 1.0.0" top right
  [yt:1EYzG5ZWTYg f1]; a shopkeeper greets with a speech bubble "Hiya!" [yt:1EYzG5ZWTYg f2]; then the elevator
  ("INTERMISSION", floor 01) where the squad stands in a ring [yt:1EYzG5ZWTYg f3]. **Stopwatch:** lobby to floor 1.
- **Loop:** floor = extract ichor from all machines (red button → green) while twisted monsters patrol; when all
  machines are full the elevator counts down; rush back; every even floor has a shop; more machines deeper
  [web:thenerdstash] [web:itemlevel]. Floor length not measured.
- **UI count (elevator):** bottom-left stack of 4 (currency 502, tapes 39, 3 hearts, stamina 25/150); 3 item slots
  bottom centre; ability button bottom right; floor + phase top centre; a "Boo!" emote callout top left
  [yt:1EYzG5ZWTYg f3] = **6 groups**, inside the horror budget of 5-6 [ref:hud-budget §b].
- **Look:** saturated pastel (purple, teal, pink, yellow), big-headed toon characters with one shape idea each;
  interiors with oversized furniture [yt:1EYzG5ZWTYg f2, f3]. Collection book of 12 "Twisted" cards with red
  count badges [yt:1EYzG5ZWTYg f1]. Layout: **stacked floors joined by one elevator hub**.
- **Hooks:** the collection book (collect each twisted's card); characters bought with ichor; floor record
  (videos titled "FULL GAMEPLAY TO FLOOR 15") [yt:fDHSpLAzDH8].
- **Clip hook:** character drama / lore (Shorts 37K-70K) [yt:K_IB1MCPLC4] [yt:OiYcRxOWlq4].
- **Fortnite status: weak copies.** DANDY ESCAPE [ROGUELIKE] 1,205 a day, D1 8, 3 days; DANDY'S WORLD [HORROR]
  184, D1 5; 145 titles match "dandy|toon" (was 141) [api]; the 1,205 is a 3-day average, daily 80 / 2,941 / 595 (a one-day spike, D1 8). The characters are IP; the **floor-extraction shape is open**.
- **Fit:** FFS 7 (C1 2 sprint + hold interact, C2 1 floor/elevator loop, C3 2, C4 1 own monster models, C5 1
  hide-and-seek chase islands at 1,000+).

#### 1.4 Forsaken (place created 28 Jul 2024)
- **Sentence:** one or two killers hunt a lobby of survivors who fix generators and survive the clock.
- **Players / age:** 39,038 live [rs-live]; average 54,595, **+7.5 %**, peak 278,097 [rs-11]. Sources disagree on
  lobby size (1 vs 4, 1 vs 8, up to 10) [web:bluestacks] [web:techwiser]; the "Double Trouble" mode on screen is
  **2 vs 12** [yt:W2MOUXB0gLQ] (unverified: the mode label is not visible in f1-f3 and the meta has no title; frames only show 12 survivor portraits).
- **First 60 s:** not found. **Stopwatch:** lobby to first chase.
- **Loop:** round with a clock ("Round ends in: 1:03", "0:15") [yt:W2MOUXB0gLQ f2, f3]; objective "Setup
  Generators: complete the puzzles on each generator (3/5) - survive until the timer runs out" [yt:W2MOUXB0gLQ f3];
  fixing generators shortens the clock, deaths add time [web:deltiasgaming]. End card "The Killers won." with a
  per-player line "+30 Candy & $6: Lost as a Survivor, but lived for at least 60 seconds" [yt:W2MOUXB0gLQ f1] (EXP appears in f2: "+$3 & 56.4 EXP").
- **UI count (survivor):** top centre clock; reward feed line under it; objective card top right (only in f3, "Setup Generators 3/5"; f2 shows a "Close" label there); left team panel
  of **12 portraits with HP or "DEAD"**; own HP 100/100 + stamina 110/110 bottom left; 3 ability dials (f2; f3 shows 2) with
  cooldown numbers bottom centre-right; 3 buff timers right ("Undetectable I 00:05", "Invisibility IV",
  "Speed II") [yt:W2MOUXB0gLQ f2, f3] = **7 groups, about 25 items** - over any Fortnite PvP budget.
- **Look:** dark red / black killer side, bright party set dressing (bunting, pizza parlour, pastel booths); classic
  blocky avatars; killer has red glow [yt:W2MOUXB0gLQ f1-f3]. Layout: **compact themed building + yard**.
- **Hooks:** killer and survivor roster with skins (Shorts on skin changes 276K) [yt:XEofGMVHgeM]; per-round money
  and EXP [yt:W2MOUXB0gLQ f2].
- **Clip hook:** odd match-ups ("8 Invisible Killers", 130K) [yt:Yd0y5Y_sT8k].
- **Fortnite status: open.** FORSAKEN(Chapter1) 473 a day, D1 23 / 5, daily D1 14-27, 32.8 min per player
  [api]; Dead by Daylight copies 13-23 a day [api]. The asymmetric chase itself works on Fortnite: GORILLA HIDE AND
  SEEK 59,102 a day (falling, daily D1 7-21) [api].
- **Fit:** FFS 8 (C1 2 survivors sprint + hold-interact, killer 3 melee; C2 1 generator objective; C3 2 with a
  clock + generator count only; C4 2; C5 1).

#### 1.5 Anime Crusaders X (place created 7 May 2025; relaunched in November)
- **Sentence:** anime tower defence: summon units on a gacha banner, place them along an enemy path, reroll traits.
- **Players / age:** 124,339 live, **#8** [rs-live]; rostats lists "Anime Crusaders" at 58,706 average as a new
  entry from rank #4,773 in October [rs-11]; only 164.6M visits, so the November relaunch is the hit (guess).
  "Noob to pro in 50 hours" got 163,514 views in 6 days [yt:FE7XxjbivWc].
- **First 60 s:** not filmed. The hub is the first screen (guess).
- **Loop:** match (place units, waves) → gems/gold → summon / evolve / trait-reroll in the hub ("Crusader 0.1 % Roll
  Chance" full screen; "EVOLVING" cut scene with stone costs) [yt:FE7XxjbivWc f3] [yt:zo0EfwN2M1E f3]. In-match
  placement was not on any frame (gap).
- **UI count (hub):** left 9 buttons (Store, Units, Items, Events, Play, Areas, Summon, Trade, Quests); right 5
  (Battlepass, Thanksgiving Battlepass, Guilds, Profile, Wiki); bottom 3 currencies, 7-unit bar with level and
  cost, a level bar "Level 369 [2,495/2,676]"; top "Login Rewards: 12h 09m", "UPD 12"; player list right
  [yt:zo0EfwN2M1E f1, f2] = **8 groups, about 30 items**.
- **Look:** night-purple hub with neon portals labelled "CURSES", "TRAIT REROLL", "SHOP" [yt:zo0EfwN2M1E f2].
  Layout: **hub with portal stations**.
- **Hooks:** login-reward clock, two battle passes, 0.1 % units, AFK farm modes (Shorts 71K "How To AFK ... Hard
  Mode") [yt:--RmlAF3v1k].
- **Clip hook:** the 0.1 % roll.
- **Fortnite status:** tower defence weak: Defend the Beach 2,978, D1 14; BRAINROT TOWER DEFENSE 2,160, D1 47 / 33
  [api]. Anime and AFK-farming are both blocked (IP; idle rewards break compliance) [ref:fortnite-fit §5].
- **Fit:** FFS 2 as played (C1 0 menu placement, C2 0, C3 0, C4 1, C5 1); 9 reshaped as build-and-defend
  [ref:fortnite-fit §8.4]. **The anti-pattern frame for the HUD complaint.**

### B. Risers of the last 60 days

#### 1.6 One Block Horrors But Gun (place created 17 Nov; listed release 28 Nov)
- **Sentence:** mine your single floating block for loot and guns, build out from it, survive the monsters at night.
- **Players / age:** 85,126 live, #12 [rs-live]; 89K [ntp]; under 2 weeks old.
- **First 60 s (from lobby frame):** a lobby island with leaderboards ("TOP KILLS"), Badges and Journal buttons,
  a gem count 0, a path to a stall ("portals" unverified: none visible); caption "SURVIVE THE NIGHT" (editor's) [yt:HncF6JlF9MI f1]. Then the block.
- **Loop:** mine → the block's progress bar fills ("Progress 53 / 70", later "213 / 249") → new materials and
  traders (a villager-style trader stall) → craft (crafting table, "Diamond Pickaxe") → night clock runs out
  ("Night falls in 1:15", "2:32") → shoot creatures [yt:HncF6JlF9MI f2, f3]. Day length about 2.5-3 min (guess
  from the two clock values; stopwatch it).
- **UI count:** 4: progress bar top centre, Shop button left (key B), 9-slot hotbar bottom centre, night clock
  bottom right [yt:HncF6JlF9MI f2, f3]. The most Fortnite-ready HUD of the 11.
- **Look:** sky-blue void, one dirt-and-grass block that becomes a platform; voxel textures borrowed from a famous
  block game (trade dress risk) [yt:HncF6JlF9MI f2, f3]. Layout: **a stack upward from one point**.
- **Hooks:** the progress bar always shows the next drop; night = a clock with consequences; badges and a journal
  [yt:HncF6JlF9MI f1].
- **Clip hook:** the gun-vs-horror pairing on the thumbnail [yt:HncF6JlF9MI thumb]; "Going to the Nether" Shorts
  [yt:VGoa0ncMEwQ].
- **Fortnite status: open** - best "one block" island 688 a day, D1 8 (ONEBLOCK BLOCK EDITION; but the adjacent LUCKY BLOCK SKYBLOCK [SURVIVAL] has 16,389 a day, D1 11 / D7 1, no retention) [api] [ref:trends_now §1 item 4].
- **Fit:** FFS 8 [ref:trends_now §1 item 4]. Add from the frames: the HUD port is 1:1 with native pieces
  (progress bar = Tracker or HUD Message, night clock = Timer device, hotbar = native).

#### 1.7 100 Miles Down the River (place created 12 Oct; listed release 17 Nov)
- **Sentence:** a squad paddles a raft 100 miles downstream, stops at camps, and survives the storm creature.
- **Players / age:** 45,271 live [rs-live]; videos 420,092 in 8 days and 227,715 in 1 day [yt:qjgEFDL_M90]
  [yt:ZYqSYFoKZXA].
- **First 60 s:** party gate at the dock: "ALL ABOARD!" with 3 player portraits ticked and "Leaving in 1"; hunger
  and health bars left; prompt "Click Paddle" bottom right [yt:PVYQOpI12-o f2]. So the first verb is paddling
  within the first seconds of the run (guess on timing).
- **Loop:** paddle → miles go up → camp ("Add wood to go faster" with a 0:47 timer at the cook fire, day/night bar
  with sun, moon and "2.5x") → next stretch with a new biome (snow camp with igloos) → storm creature at night
  [yt:PVYQOpI12-o f1, f3]. Run ends at mile 100 ("Full Walkthrough + Ending", 1 h 18 min) [yt:PVYQOpI12-o].
- **UI count:** in the camp 4 groups: miles + day bar + party portraits top centre (1 stack), hunger + health left,
  3-slot hotbar + bag bottom centre, fire timer above the fire [yt:PVYQOpI12-o f3].
- **Look:** bright turquoise river between green hills, then snow; dark blue lightning storms with a tall thin
  silhouette creature [yt:PVYQOpI12-o f1, thumb]. Layout: **a lane with stations**.
- **Hooks:** the mile number; reach the ending; tips Shorts [yt:pBD1r50XPco].
- **Clip hook:** the giant in the lightning over a tiny raft [yt:PVYQOpI12-o f1].
- **Fortnite status: weak copies** - 100 MILES DOWN RIVER 31 → 7,419 → 1,468 a day, D1 24; 100 MILES DOWN THE
  RIVER 961 → 1,030, D1 50 [api] [ref:trends_now §1 item 6].
- **Fit:** FFS 8 with a native boat, 6 with a Verse raft [ref:trends_now §1 item 6].

#### 1.8 untitled monkey game (place created 17 Nov; listed release 25 Nov)
- **Sentence:** play a legless ape (legless is from [ntp]; not visible in f1, unverified) that runs, climbs and leaps off walls to escape (or fight) a monster in a maze
  [ntp].
- **Players / age:** 44,255 live [rs-live]; YouTube small (13,851 in 1 day) [yt:8QKco6wslPI].
- **First 60 s:** not filmed. Guide video lists "ALL GAMEMODES" [yt:zSOhQ_F1bFU].
- **Loop:** timed hunt round ("1:05 HUNT IN PROGRESS - 2 Monkeys Remaining", later "0:29 ... 3 Monkeys
  Remaining") → banana coins up (83 → 121 → 172) → losing limbs ("LEFT ARM GONE!") [yt:zSOhQ_F1bFU f1, f3].
  Apes can pick up a gun ("GLOCK 3 / 6", "Use Weapon CLICK", "Drop Weapon G") [yt:zSOhQ_F1bFU f1].
- **UI count:** 5: clock + phase + survivors left top centre (1 stack), banana coins left middle, Emotes button
  right middle, key hints bottom right (2-3 lines), ammo bottom centre [yt:zSOhQ_F1bFU f1]. Same frame as
  Fortnite horror islands.
- **Look:** first person showing the ape's own furry arm; yellow "backrooms" office rooms; a red, watermelon-skinned
  monster with a black-eyed face; teal and green apes [yt:zSOhQ_F1bFU f1-f3]. Layout: **closed maze of rooms**.
- **Hooks:** coins; game modes; limb-loss as a running status (guess: a downed state).
- **Clip hook:** the monster finding you ("I FOUND YOU", 36K) [yt:CO6hgWPjarA].
- **Fortnite status:** untitled monkey Gorilla game 0 → 133 → 372 a day, D1 0 [api]. **Skeptic correction:** the original text called ape-chase horror "late" using GILLA [LETHAL APE] 1,575 (D1 7 / 6 / 4); but GILLA [HORROR] reached 231,297 on 28 Nov and 187,580 on 29 Nov (D1 18 / 14), GRILLA [HORROR] averages 165,300 (D1 21), GORILLA HIDE AND SEEK peaked at 131,819 and fell to 59,795 with D1 19 → 7 [api]. Ape chase is a live, huge Fortnite shape; only this specific monkey island is a flop. Conflicts with the "weak copies" label in §0.4; see ref:trends_now §1 item 15.
- **Fit:** as stated FFS 4 (C1 0 arm-walking custom locomotion, C2 1, C3 2, C4 0 custom movement, C5 1); as
  "survivors vs a monster with scarce guns" FFS 8. The legless climbing is the hook and it does not port.

#### 1.9 Lifeguard Sim (place created 12 Nov; listed release 28 Nov)
- **Sentence:** be a lifeguard on a busy beach: spot swimmers in trouble, take the boat out, bring them back, rank
  up [ntp].
- **Players / age:** 41,545 live [rs-live]; YouTube tiny (Shorts up to 17K) [yt:f8mFFQRu7k8]. Already a seasonal
  update: "Save Santa to Unlock the Festive Buggy" [yt:mG8OaeMN3Vg].
- **First 60 s:** not filmed. Tagline on the creator's intro card: "Spot them. Save them. Be a lifeguard!"
  [yt:_GG-qANCpuM f1] (creator art, not game UI).
- **Loop:** HQ call → card top right ("Paddleboarder stung - requires boat - drive out to the paddleboarder -
  35 m") → drive the red inflatable boat along buoy lines → rescue → back to tower → rank [yt:_GG-qANCpuM f2]
  [ntp]. Set-piece events (a plane crash in the water) [yt:_GG-qANCpuM thumb]. Call length not measured.
- **UI count:** call card top right + 2 item slots bottom centre (binocular / whistle-like icons, labels unreadable; not "vehicle buttons") + key hints bottom right = 3 (one frame) [yt:_GG-qANCpuM f2, f3].
- **Look:** turquoise water, sand, red boat, yellow lifeguard tower "1" with Christmas lights; yellow buoy lines
  split the water into lanes [yt:_GG-qANCpuM f2, f3]. Layout: **strip beach with numbered towers and lanes**.
- **Hooks:** rank; vehicles unlocked by events; police-style "pull over" role-play (Short) [yt:nXFERrxObIo].
- **Clip hook:** the disaster event (plane crash) [yt:_GG-qANCpuM thumb].
- **Fortnite status: open** - 0 titles for "lifeguard|beach rescue"; beach islands are tycoons, RP and escape maps (BEACH CRIME CITY 965, Beach House Escape 1,593 D1 3, Beach Cafe Tycoon 251; the 2,978 / D1 14 is Defend the Beach, a tower defence, not a lifeguard shape) [api].
- **Fit:** FFS 7 (C1 2 drive boat + swim + carry, C2 1 call dispatcher, C3 2 one call card, C4 2 at <= 30 NPC
  swimmers, C5 0).

#### 1.10 Silent Killer Simulator (place created 5 Nov; listed release 24 Nov)
- **Sentence:** take hit contracts from a corkboard, reach the target in a zone, kill quietly, drag the body away,
  get paid [ntp] [yt:Di07Dq_PC9I f3].
- **Players / age:** 30,827 live, #40 [rs-live]; Shorts only (up to 28K) [yt:A4Lfi7AepF8].
- **First 60 s:** not filmed; the hideout with the contract board is the start screen of each job (guess).
- **Loop:** pick contract (5 cards: Town, Mansion, Nightclub, Labs, Tonight [f3 shows Labs, not "Cafe"; Cafe unverified]) → zone ("Lark Court", "Private Road")
  → status pill **UNDETECTED (unverified, not in a frame I saw) → COMPROMISED [f2] → LOCKDOWN [f3, shown in the hideout]** → kill → "E Drag body - sells for $1,900" → money →
  gear (laptop $180 seen in f2; camera $155 unverified) [yt:Di07Dq_PC9I f2, f3] [yt:9eobtjGyF84 f3].
- **UI count:** 3: status pill + zone name top centre, 2-3 slot hotbar (+ bag) with prices/ammo bottom centre, interact
  prompt centre-low [yt:Di07Dq_PC9I f2, f3]. Very lean.
- **Look:** low-poly grey-white town at night, warm street lamps; hideout of wood panels [yt:Di07Dq_PC9I f2, f3].
  Layout: **hub (hideout) + small zones**.
- **Hooks:** contract board; money per body; gadgets (security cameras: "I HAVE CAMERAS ON YOU", 25K)
  [yt:kARHcEQa-z4].
- **Clip hook:** the stealth take-down on a crowd member [yt:9eobtjGyF84 f1].
- **Fortnite status: open** - "hitman|silent killer|assassin": only +1 clickers (5,415, D1 6) [api]
  [ref:trends_now §1 item 5].
- **Fit:** FFS 8 NPC version, 9 PvP version [ref:trends_now §1 item 5]. The three-word status pill is the
  frame-proven HUD for it.

#### 1.11 Crash Engine (place created 17 Nov; listed release 26 Nov)
- **Sentence:** drive and crash soft-body cars that bend and tear, earn coins per crash, unlock cars and objects
  [ntp].
- **Players / age:** 44,766 live [rs-live]; 57,626 views in 1 day [yt:R80c0WBIpGs].
- **First 60 s (best evidence of all 11):** a **task list** is the tutorial: "Crash your car 1/1 ✓", "...your car
  with Grab 1/1 ✓", "Build a Speed 100... 0/1 → 750 coins", each with a refresh timer (4:16, 4:49), plus an arrow
  "Click the next task" [yt:TIaPs69bTnw f1]. The first verb (crash) is task 1.
- **Loop:** drive → crash → coins ("Rolled over +10") → buy cars / objects (0/10 slots) → bigger crashes
  [yt:TIaPs69bTnw f1, f3]. In the highway mode: traffic smash +$50, car smash +$339, wanted stars with a $1,097
  bounty and police units [yt:7HHjJAT3PUQ f2].
- **UI count:** 6: task list top left, 4 buttons left (Cars, Objects, Teleport, Shop), coins bottom left, Controls
  + Repair right, speedometer bottom right, grab-strength bar bottom centre when grabbing [yt:TIaPs69bTnw f1-f3].
- **Look:** flat light-grey test grid, red and concrete ramps and a giant hydraulic press [yt:TIaPs69bTnw f2,
  thumb]; blue node dots show the soft-body mesh. Layout: **test pad with set pieces**.
- **Hooks:** refreshing tasks with timers; car collection.
- **Clip hook:** "car vs hydraulic press / crusher" [yt:R80c0WBIpGs] [yt:7HHjJAT3PUQ thumb].
- **Fortnite status:** CAR CRASH BATTLE 3652-0494-8746: 5,125 → 7,984 a day, daily D1 23-33, 1.47 sessions per
  player [api]; CRASH LAB 287, D1 4 [api].
- **Fit:** FFS 2 as played, 9 as a native-vehicle derby without deformation [ref:trends_now §1 item 7].

---

## 2. Cross-game patterns, as played

### 2.1 First-frame composition
- **The player character is in the lower centre third, the threat or the goal in the upper half.** Raft at the
  bottom, giant in the sky [yt:PVYQOpI12-o f1]; block under you, sky above [yt:HncF6JlF9MI f2]; monster face
  filling the top of the frame in first person [yt:zSOhQ_F1bFU f3].
- **First-person games show the player's own arm in the bottom right** (ape arm with gun) [yt:zSOhQ_F1bFU f1];
  third-person games keep the camera 2-3 m behind and slightly above [yt:hscKYsiQKr4 f2, yt:EaXjgLPoNao f3].
- **The run starts at a gate with faces**: "ALL ABOARD" with ticked portraits [yt:PVYQOpI12-o f2], the elevator
  ring [yt:1EYzG5ZWTYg f3], MM2's "WAITING FOR YOUR TURN" [yt:-Tf4J0w_0jk f1]. A party gate is the start ritual.

### 2.2 UI density (custom elements in live play)
| Game | Groups | Top centre | Notes |
|---|---:|---|---|
| Silent Killer | 3 | status pill + zone | lean |
| MM2 | 3 (+3 lobby buttons) | round clock | |
| Lifeguard | 3 | - (call card top right) | |
| One Block | 4 | progress bar | night clock bottom right |
| 100 Miles | 4 | miles + day bar + faces | |
| JJS | 2 + top icon strip | event line | |
| untitled monkey | 5 | clock + survivors left | |
| Dandy's World | 6 | floor + phase | |
| Crash Engine | 6 | - | task list top left |
| Forsaken | 7 (~25 items) | round clock | 12-portrait team panel |
| ACX hub | 8 (~30 items) | - | menu wall |

Median 4 groups. **Top centre holds something in 8 of 11, but a clock or bar in only 6 (MM2, One Block, 100 Miles, monkey, Dandy, Forsaken); Silent Killer is a status pill and JJS an event line seen only in f1.** The 2 heavy screens are a meta hub and
a 12-player team panel; both are where the HUD complaint lives [owner:user_messages.md].

### 2.3 World layouts
- **Lane with stations:** 100 Miles (river + camps), Lifeguard (buoy lanes + towers).
- **Stack:** One Block (one point, grows upward), Dandy's World (floors joined by an elevator).
- **Closed building of rooms:** MM2, untitled monkey game, Forsaken, Silent Killer zones.
- **Arena block:** JJS (one crossroads), Crash Engine (test pad).
- **Hub with portals:** ACX only.
No open world among the 11. The plot ring of the 2025 steal sims [ref:roblox-method §3] is absent from this wave.

### 2.4 Feedback per action
- A **number appears on every reward**: "+510 XP" [yt:-Tf4J0w_0jk f3], "+$3 & 56.4 EXP" [yt:W2MOUXB0gLQ f2],
  "Rolled over +10" [yt:TIaPs69bTnw f3], "TRAFFIC SMASH +$50" [yt:7HHjJAT3PUQ f2], "sells for $1,900"
  [yt:Di07Dq_PC9I f3].
- A **status word in capitals** for the state you are in: "HUNT IN PROGRESS", "INTERMISSION", "UNDETECTED /
  COMPROMISED / LOCKDOWN", "ALL ABOARD!", "VICTORY!", "The Killers won." [frames above].
- **Visible damage on the body**: "LEFT ARM GONE!" [yt:zSOhQ_F1bFU f3], "DEAD" over portraits
  [yt:W2MOUXB0gLQ f3], crumpled cars [yt:7HHjJAT3PUQ f2].

---

## 3. The 3 best ports to Fortnite

| # | Pitch (one sentence) | Why | FFS | Watch out |
|---|---|---|---:|---|
| 1 | **"One killer, ten survivors, five generators: fix them before the clock runs out or get hunted."** | Forsaken grows (+7.5 %) at 54,595 average; Fortnite's best copy has 473 a day with D1 23 [api] → open; all verbs native (sprint, hold-interact, killer melee or shotgun); HUD fits in 3 elements (clock, generator count 0/5, team alive count) where Forsaken uses 7 groups. | 8 | Server size: Forsaken runs 2 v 12; keep the survivor panel as a single "alive 7/10" count, not portraits. Own killer look (no Roblox characters). |
| 2 | **"One block in the sky: mine it with your pickaxe, build out, hold the night with your guns."** | Roblox #12 within 2 weeks; 0 one-block islands above 688 (skyblock lucky-block survival 16,389, D1 11 / D7 1) [api]; pickaxe harvest + build + shoot are Fortnite's own hands; the HUD is already 4 native-style items. | 8 | Use an own look (meteor rock, crate), not voxel block textures; phases or endless nights so it does not run out. [ref:trends_now §2 #1] |
| 3 | **"Take a contract, find your target in the crowd, take them out quietly - and don't get compromised."** | Silent Killer #40 three weeks after creation; 0 Fortnite hitman islands outside clickers [api]; hidden-killer verbs retain best on Fortnite (Murder Mystery D1 38 / 27) [api]; 3-element HUD with a 3-word status pill is proven on screen. | 8-9 | Age rating (dragging bodies); <= 30 NPCs; PvP version (one hitman among look-alikes) scores 9. |

Close but not chosen: a **"Murderers vs Sheriffs" duel mode** inside the owner's box/1v1 formats (FFS 10, Roblox
44,817 live, Fortnite best 237 [api]) is the cheapest win, but a mode, not a new map. Dandy-style floor
extraction (FFS 7, open) is the best co-op idea if the owner wants a cute horror look.

---

## 4. Ten rules for a Fortnite builder (from this wave)

1. **One clock or one progress bar top centre, nothing else there.** 6 of 11 do exactly this, 8 of 11 have one element there (§2.2). **Conflict: ref:hud-budget §b/§c: top-centre also carries a code/brand pill in 9 of 14 PvP leaders and the timer sits under it; keep the code pill, put the clock under it.**
2. **Median 4 HUD groups; over 6 only for a meta hub, never in live play.** **Conflict: ref:hud-budget §f budgets are PvP / box / FFA <= 2, parkour <= 3, horror / RP <= 5, sim <= 8; the Roblox median 4 is not a Fortnite target. Dandy's 6 groups are above the horror cap of 5.** Forsaken's 12 portraits → one
   "alive n/N" count; ACX's 14-button wall is the anti-pattern (§1.4, §1.5).
3. **(guess for Fortnite) Start every run at a gate with faces**: party portraits that tick to "ready", a 3-2-1 and a capital word
   ("ALL ABOARD") (§2.1). Fortnite: a matchmaking or teleport pad with player name boards.
4. **Name the state in one capital word** (HUNT / INTERMISSION / UNDETECTED / LOCKDOWN) and change it when the
   state changes; it replaces tutorials (§2.4).
5. **Put a number on every reward, at the moment it happens** (note: Epic rules ban "XP" in names/thumbnails [ref:clip-parkour §title words]; fine on the HUD via Accolades [ref:hud-native]) ("+$50", "+510 XP", "sells for $1,900") (§2.4).
6. **Build the world as a lane, a stack or a closed building**, not an open map: 9 of the 11 here are one of the
   three; JJS and Crash Engine are single arena pads (§2.3).
7. **Give the squad a chaser on a clock**: 7 of 11 games are "do a job while something hunts you" (§0.1). A
   night timer or round clock is the tension; generators, machines or miles are the job.
8. **(one frame of evidence; Tracker mapping is a guess) Onboard with a task list of 3 ticks whose first task is the core verb** (Crash Engine: "Crash your car" →
   ✓ → next) (§1.11). Fortnite: Tracker devices, first task done within the first minute.
9. **Keep the core verb a Fortnite hand**: pickaxe, shoot, sprint, hold-interact, drive. The hooks that are custom
   movement or physics (legless arm-walking, soft-body crashes, menu placement) score FFS 2-4 and do not port
   (§1.5, §1.8, §1.11).
10. **Port the shape, never the cast**: Dandy's toons, JJS's anime fighters, ACX's units, the Minecraft-like block
    look are IP or trade dress; the floor-extraction, ability-brawl, tower-defence and one-block shapes are free.

**Legal line:** mechanics and genres are free; a specific game's name, characters, art and layout are not. The
Steal a Brainrot makers sued a Fortnite copy [ref:roblox-method §4].

---

## 5. Sources
- [rs-live] https://rblxstat.com/lists/most-played-roblox-games (opened 30 Nov 2026).
- [rs-11] https://rostats.io/charts/2026-11 (opened 30 Nov 2026; data through 29 Nov).
- [ntp] https://newtoplay.com/new-roblox-games (opened 30 Nov 2026).
- [web:thenerdstash] https://thenerdstash.com/the-ultimate-beginners-guide-to-dandys-world-roblox ;
  [web:itemlevel] https://itemlevel.net/dandys-world-complete-beginners-guide/ (search snippets).
- [web:bluestacks] https://www.bluestacks.com/blog/game-guides/roblox/rl-forsaken-beginners-guide-en.html ;
  [web:techwiser] https://techwiser.com/forsaken-beginners-guide-roblox/ ; [web:deltiasgaming]
  https://deltiasgaming.com/?p=229961 (search snippets; lobby size conflicts).
- [web:sportskeeda] https://www.sportskeeda.com/roblox-news/how-play-chillz-s-murder-mystery-2 (variant, 3-min
  rounds; snippet).
- Videos with frames: -Tf4J0w_0jk, EaXjgLPoNao, hscKYsiQKr4, 1EYzG5ZWTYg, W2MOUXB0gLQ, FE7XxjbivWc, zo0EfwN2M1E,
  HncF6JlF9MI, PVYQOpI12-o, zSOhQ_F1bFU, _GG-qANCpuM, 9eobtjGyF84, Di07Dq_PC9I, 7HHjJAT3PUQ, TIaPs69bTnw
  (kROAu0xuY9U rejected). Frames under `S/v3/frames/roblox_now/<game>/`.

## 6. Gaps
- **No first minute filmed for any game**: lobby → first verb times, loop lengths and round lengths need a
  stopwatch on full videos (MM2 lobby wait; Dandy floor time; Forsaken round; One Block day length; Lifeguard call).
- No in-match tower-defence frame for Anime Crusaders X; no web guide found for One Block Horrors But Gun, untitled
  monkey game or Silent Killer Simulator (only the one-line descriptions and frames).
- Forsaken's standard lobby size is unresolved (sources say 1 v 4 to 1 v 10; 2 v 12 seen in one mode).
- Fish It! (#14, 74,242 live) and Murderers VS Sheriffs (44,817) were not looked at beyond the chart.

---

## Verification (skeptic, 2026-11-30)

**Checked.** All [api] numbers for 13 islands (Murder Mystery, Car Crash Battle, Forsaken, Dandy's World [HORROR], Dandy Escape, JJS, 100 Miles x2, Crash Lab, GILLA x2, Gorilla Hide and Seek, untitled monkey, One Block Powers) via `fn_platform.py island/find` and the daily script, plus title-match counts, Murderers vs Sheriffs, hitman, lifeguard, one block, beach and tower-defence searches. 20 frames opened: mm2 -Tf4J0w_0jk f1, f3; EaXjgLPoNao f3; hscKYsiQKr4 f2; 1EYzG5ZWTYg f1, f3; W2MOUXB0gLQ f1, f2, f3; HncF6JlF9MI f1, f2; PVYQOpI12-o f3; zSOhQ_F1bFU f1; _GG-qANCpuM f2, f3; Di07Dq_PC9I f2, f3; zo0EfwN2M1E f2; TIaPs69bTnw f1, f3.

**Confirmed.** MM2 103,459 / D1 38 / D7 27 / 2.81 / 18.3 min, next best 2,526; Car Crash Battle 5,125 to 7,984, D1 23-33; Forsaken 473, D1 23 / 5, daily D1 14-27; JJS 1,438, D1 24 / 6; 100 Miles 31 / 7,419 / 1,468 and 961 / 1,030 D1 50; Dandy Escape D1 8; Dandy's World [HORROR] 184, D1 5; Murder vs Sheriff best 237; hitman only +1 clickers 5,415 D1 6; lifeguard 0 titles; best one-block 688 D1 8; Defend the Beach 2,978 D1 14; Brainrot Tower Defense 2,160 D1 47 / 33; untitled monkey 133 / 372, D1 0. Frames: MM2 round clock, end card (+510 XP, Survived 1m 42s), candy; JJS HP bar, kill count 19, zebra crossroads; Dandy elevator HUD (502, 39, 3 hearts, 25/150, 3 slots, ability) and 12-card book, version 1.0.0; Forsaken 12 portraits, 100/100 and 110/110, buff timers, clocks 0:15 and 1:03, "Killers won"; One Block 4-item HUD (Progress 53/70, Shop B, 9 slots, night 1:15); River 21.6 Miles, 2.5x, 0:47, igloos; monkey 1:05 HUNT, 83 coins, GLOCK 3/6; Lifeguard call card 35 m, tower "1" with lights; Silent drag body $1,900; ACX 9 + left buttons, Level 369; Crash tasks, Cars/Objects/Teleport/Shop, Rolled over +10, Controls/Repair/speedometer.

**Corrected (what -> what).**
- "ape chase horror is late / monkey shape weak" -> GILLA [HORROR] 231,297 (28 Nov) and 187,580 (29 Nov), GRILLA [HORROR] 165,300 a day, D1 14-21; only the monkey island itself flopped.
- "beach islands are tycoons and RP, best 2,978, D1 14" -> 2,978 is Defend the Beach (tower defence); beach RP / escape best are 965 and 1,593.
- "best one-block 688, 0 above" -> 688 holds for one-block, but LUCKY BLOCK SKYBLOCK [SURVIVAL] is 16,389 (D1 11 / D7 1).
- "Dandy best 1,205" -> 3-day average; daily 80 / 2,941 / 595.
- "141 titles dandy|toon" -> 145; "90 murder mystery titles" -> 89.
- MM2 left column Inventory / Shop / Spectate cited to f1 -> it is in f3 (both videos), not f1.
- Forsaken: objective card only in f3; 3 dials only in f2 (f3 has 2); end-card line is "+30 Candy & $6" (EXP is in f2).
- Silent Killer: contract card "Cafe" -> "Labs"; hotbar 3-4 slots -> 2-3 plus bag; camera $155 unverified.
- Lifeguard: "2 vehicle buttons" -> 2 item slots with unreadable labels.
- "Top centre = clock or bar in 8 of 11" -> something top centre in 8, clock or bar in 6.
- Rule 6 "every riser" -> 9 of 11 (JJS and Crash Engine are arena pads).

**Marked unverified.** MM2 vote board "Votes: 2"; MM2 "Decoy (3)"; Forsaken "2 vs 12" label; Dandy squad of 8; One Block "portals"; legless ape; Silent "UNDETECTED" state and "Cafe" card; all round / loop lengths (never measured, as the report says); lobby-size sources.

**Rules without frame evidence.** Rule 3 (gate with faces) and rule 8 (Tracker onboarding) now carry "(guess)": frames show a lobby, an elevator and one task list, not a Fortnite test.

**Conflicts with references.** Rule 1 vs hud-budget (code pill top-centre in 9 of 14 PvP leaders); rule 2 vs hud-budget caps (PvP <= 2, parkour <= 3, horror <= 5); Dandy 6 groups exceeds the horror cap of 5; "ape chase weak" vs the 131K-231K ape islands in the snapshot (see platform-data genre rows); "XP" is banned in names / thumbnails per clip-parkour, so use it on the HUD only. No conflict found with fortnite-fit FFS values (MM2 FFS 9 and the 8-9 band match fortnite-fit rows).

**Trust: medium.** Numbers and HUD counts are sound; layout and loop claims rest on 3 mid-video frames per game and several were over-read (columns, card names). Re-stopwatch all timings before using them as build numbers.
