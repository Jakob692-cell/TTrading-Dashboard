# Format blueprint: Party minigames / arcade / roguelike

> **Read when:** gate 3 for this format - sections 11 (winners vs losers) and 12 (blueprint) first.
>
> Format blueprint of the v3 upgrade (research 2026-11-30, Epic API snapshot 23-29 Nov 2026). It was checked by a second agent (section "Verification" at the end). Re-check numbers you
> build on with `F island` (`F` = `python -I -X utf8 <skill>\scripts\fn_platform.py`). D1 of islands live under 7 days
> is inflated in plain 7-day means; the current script weights by players. Paths starting with `S/` point into the
> research workspace; frames: `references/frames/party_arcade/` (with [[frames/party_arcade/captions|captions]]); island list: [[formats/islands/party_arcade]].

Cluster key `party_arcade`. Snapshot: Epic API, 7 full days 23-29 Nov 2026 [api]. 3,339 islands match the cluster rule, 134
of them above 1,000 players a day; cluster medians 28 min/player/day, 21 min/session, 1.26 sessions/day, D1 16 %, D7 5 %
[S/v3/clusters/party_arcade.md]. Growth = (players Fri-Sun / Mon-Wed) / 1.38 (the platform that week).
Video: 20 videos opened (19 with frames; 1 failed to download), 6 of them Shorts. Frames in `S/v3/frames/party_arcade/`,
2x2 contact sheets in `.../sheets/`, picks with captions in `.../picks/`. (calc) = arithmetic on observed numbers,
(guess) = inference. Rejected frames are listed in section 14.

The cluster is not one format. The lead's list mixes five different things, and the split is the main result:

| Sub-format (what the hand does) | Islands here | D1 / D7 range [api] |
|---|---|---|
| A. **Native PvP with a short round and instant re-queue** (3-team zero build, BR with team-up, sport with weapons) | Rapid 2V2V2, Community Frenzy, FORT LOCK soccer, Guards vs Players Squid Deathmatch | 34-43 / 18-32 |
| B. **Hangout with a native melee weapon** (best guess for VIOLET 2.0) | VIOLET 2.0 | 60 / 47 |
| C. **Party show: a sequence of short elimination games against other players** | GENESIS SQUID GAME, MINIGAME BOX PVP, Minigame Pillars, PARTY GOLF, [OCTO 2] | 13-22 / 3-8 (OCTO 2: 13 / 3) |
| D. **PvE run with finite content** (rooms, heists, a lava course, escape) | The Floor Is LAVA, How To Rob A Bank, MECCHA ESCAPE, SQUID GAME ESCAPE, Zombie Raiders, ESCAPE FROM CREEPER | 4-17 / 1-6 |
| E. **One-verb sim with a big verb in the title** (clean, nuke, merge) | CLEAN THE SNOW, CLEAN THE BALL HOUSE, NUKE YOUR CITY, SUPER MERGE A NUKE | 5-21 (48 new) / 1-2 |

---

## 0 Answers to the lead's questions

**Q1. Which of these non-standard ideas work as a Fortnite game, and why (which native verbs)?** Only the ones whose
8-of-10-second verb is native combat or native movement *against other players*, in a round that ends fast and restarts
without a menu. Retention ranks in exactly that order:
- Native PvP, short round, instant restart: Rapid 2V2V2 43 / 32, Community Frenzy 43 / 25, Guards vs Players Squid
  Deathmatch 34 / 18 [api]. Verbs: shoot, run, use cover, drive; the rest is the native storm, alive count and quickbar
  [yt:ho7iFctZfWM f3; yt:Wj0lRsASV2o f3].
- Party show against other players (push, run, stop): GENESIS SQUID GAME 22 / 8, 2.29 sessions a day [api]. The verbs are
  run, stop and shove (a "Schubsen" (push) counter on R2 sits middle-left) [yt:a-3F_7NpZP4 f2].
- PvE with finite content: How To Rob A Bank 10 / 3, MECCHA ESCAPE 9 / 2, The Floor Is LAVA 10 / 3, Zombie Raiders 6 / 2
  [api]. Verbs are native (shoot guards, carry a bag, jump), but the opponent is a script, and once the rooms or heists
  are seen there is nothing left.
- **The same hook, judged by verb** (the cleanest proof in this study). "Squid Game" [api]: PvP deathmatch 34 / 18 > party
  minigames 22 / 8 = tycoon 22 / 8 > roguelike escape 17 / 6 > glass-bridge parkour 9 / 2 > island escape 6 / 1.
  "Floor is lava": the PvE course 10 / 3 at 51,308 a day; the zone-wars variants 19 / 4 (small) [api].

**Q2. MECCHA ESCAPE [ROGUELIKE] (32K, D1 8)?** A 1-4 player co-op run through "25 ROOMS - constantly patrolled by guards"
(loading screen) [yt:Rg3n36OG5yQ f1]. Between runs it is a sim lobby: an "INFINITE SLIDE" sign, a "SPECIAL WEAPON" kiosk,
an "UPGRADE" stand, a right-hand column of multipliers (6 rows: f2 reads 11.0 / 1.0x / 0.1/s / 0.1/s / 1.0x / 0, f3 reads 8.56K / 2.0x / 0.2/s / 0.2/s / 1.0x / 0; the top row 8.56K looks like money), a "FAVORITE CREATOR"
button, and **three "Playtime Reward 2 / 5 / 10 minutes" panels top-left** [yt:Rg3n36OG5yQ f2, f3]. The creator account
is named `rp-xp-og-map-1v1` [api]: an XP-map seller (guess). Players grew from 5,940 to 52,366 a day within the week
[api], while D1 stayed at 8-9: it is title traffic, and nothing brings players back. **Does not fit as built:** a finite
PvE run plus a playtime-reward HUD.

**Q3. How To Rob A Bank [HEIST]?** **A movie tie-in.** Amazon MGM Studios published "How To Rob A Bank | Fortnite
Announcement Trailer" 4 weeks ago (851,666 views) with "Developed in Fortnite" and "This is not sponsored, endorsed, or
administered by Epic Games" [yt:BWq8-1RITYI thumb]. Players jumped from 3,509 to 43,970 on 25 Nov and reached 68,950 (the announcement trailer is 4 weeks old, so the cause of the 25 Nov jump is not shown (guess))
[api]. Creator: `hazecoding` [api]. Loading screen: "complete 20 unique heists / secure the loot and escape / upgrade your
damage, weapons and loot you can carry" [yt:8IuCHCwTVnA f1]. In play: a detection meter top-centre, "SECURED CASH $0 /
YOUR BAG $593 / $800" top-left, "CURRENT OBJECTIVE!! Secure cash ... at least $391 in the extraction van (25 % of the
level's maximum loot)" plus "VAN DEPARTURE 03:33" on the right, NPC guards in waves ("WAVE 1 - ENEMIES LEFT"), a custom
player card and a custom 6-slot hotbar [yt:_ofBpAuBxU8 f1-f3]. D1 10, D7 3 [api]: **paid reach, PvE content, no return.**
Works on the hand (shoot, carry, interact), not as a reason to come back.

**Q4. NUKE YOUR CITY?** **Not a party game: a clicker sim.** HUD: "CITY DESTROYED RECORD: 100%" top-centre, "NEXT GOAL
AUTO DROPPER $0 / $100", a "DOOMSDAY 0 / 1.00K TNT, LEVEL 1 / MAX 23" machine, a button bar REBIRTH / AUTO CLICK / PETS /
SHOP / SETTINGS, a pet, a top-right leaderboard, a left currency column (money with "x99.7K" multiplier, gems 132)
[yt:qnwDvGBftCU f1, f3]. The shop sells for V-Bucks inside the island: "VIP Nuke - x2 money forever - 300" and "Starter
Pack - 100" [yt:qnwDvGBftCU f2]. Spike and collapse: 2,580 (23 Nov) > 81,687 (27 Nov) > 16,517 (29 Nov) a day; D1 16, D7 2 [api] (skeptic: the 3,325 first written here is the partial 30 Nov day, not a full day). The verb
"nuke" sells the title; the loop is auto-click and watch (C1 = 1).

**Q5. CLEAN THE BALL HOUSE?** A one-verb clean sim: sweep a house full of coloured plastic balls with a tool, rooms with a
% bar ("Bedroom 33.0 %" (unverified, not in f2/f3), "Upstairs 95.3 %", "Back Yard 68.0 %"), a bag "8 / 15" (unverified; f2/f3 show 49 / 105 and 96 / 138), money top-right, a hotbar of locked tools
priced $200 (unverified; the lowest price in f2/f3 is $1,500) to $150K [yt:FwiSOaB9lok f2, f3]. 499 > 55,378 a day in 7 days (x36.8 the platform), D1 21 but D7 2-5 [api].
Its sister CLEAN THE SNOW shows what comes next: 53,415 > 4,334 a day in the same week, D1 5, D7 1 [api]
[yt:YN7S5_OWPGk f2, f3]. A "CLEAN THE ..." title is a seven-day ride (skeptic: 50 islands carry the words, 8 are above 1,000 a day; the 5 of those with a D7 reading all show D7 <= 2, 3 are too new to have one) [api].

**Q6. The Floor Is LAVA?** 51,308 a day but falling every day (60,449 > 27,134), D1 10, D7 3, tags "pve, deathrun"
[api]. No gameplay video of this island found (14 searches); the format in video is a ranked creator tournament
(267,884 views) and a lava minigame inside a PvP box map [yt:EizDbema75w search row; yt:AeJyOmj9nFo f1-f3]. The title
rides the memory of Epic's own Floor is Lava LTM (a nostalgia Short with 163K views) [yt:igtFVJM1nbA search row]. Format
guess: a deathrun over rising lava, finished after one run.

**Q7. GENESIS SQUID GAME?** The strongest party-show island: 45,875 a day, 11.3 min a session, **2.29 sessions a day**,
D1 22, D7 8, steady (x1.0) [api]. A sequence of show games (Red Light Green Light, Six-Legged Pentathlon, Dalgona,
Skyfall, Hide 'N Seek, Lights Out, Rebellion, Duck N' Weave, Mingle) [web:fortnite.com/@genesisstudios/5581-8600-6431,
via search]. Every player wears a numbered bib, a code pill sits top-centre, a big digital timer "01:20" under it, a push
counter middle-left [yt:a-3F_7NpZP4 f2]; "GAME ONE - RED LIGHT, GREEN LIGHT" appears as a title card with an announcer
subtitle [yt:RpCk9xljqw8 f3]. Meta: redeem-code terminal (6-digit codes give masks, levels, gold), an island shop, a live
event "WONKEE'S HERE" [yt:RpCk9xljqw8 f1-f2; web:communities.epicgames.com genesis-squid-game-the-wonkee-war-live-event].
Short sessions plus several a day = a show you rejoin, not a run you finish.

**Q8. Rapid 2V2V2 Zero Build (D1 43 / D7 32)?** Three duos, zero build, round after round in rotating real Fortnite
locations, "First team to win 10 rounds wins the game", "Choose your team", "Vote for loadout" - all three rules on the
loading screen [yt:ho7iFctZfWM f1]. The island page: "no wait between rounds", "41+ scenarios", an LTM "Mythic Goldfish",
an automated anti-teaming check, nine shotguns to choose from [web:fortnite.com/@pharaohcm/7675-8305-9560, via search].
In play: code text with **"versão 47"** (version 47) top-centre, native minimap + storm 0:45 + alive 5 + "RODADA 01/100",
three team score rows "Team 1/2/3 Round Wins: x/10" right (skeptic: f2 shows Team 3 at 1/10 and f3 at 4/10 while both read "RODADA 01/100", so that counter is not the round number of the game; its meaning is unverified), a rank card "Bronze I 0 / 50" above health [yt:ho7iFctZfWM
f2, f3]. 59.5 min a day, 23.2 min a session, 2.56 sessions [api]. **This is the model island of the cluster.**

**Q9. VIOLET 2.0 (D1 60 / D7 47, 4.34 sessions a day) - what is it?** Partly established. Creator `s2y`, tags "funny,
minigame", 14 players on the server in the clip [api; yt:1QQkAv16Qc0 f2]. Live play shows a park world under
**purple-foliage trees**, giant wooden letters (an "...OP" sign, guess "SHOP"), a plaza with a pink crystal and a waterfall,
a **native melee weapon** (key-hint list: "Attack | (Hold) Whirlwind Attack | (In-Air) Jump Attack; Block | (Hold) Lock
On"), the native round timer at "116:54" (the reading "endless ~2 h round" is a guess), a gold-coin counter right-middle, the code as plain white
text top-centre, and otherwise the native HUD [yt:1QQkAv16Qc0 f2, f3]. Thumbnail: "VIOLET" in white serif over a purple
garden with two crossed swords [yt:1QQkAv16Qc0 thumb]. Best reading (guess): **a community hangout with sword fighting and
small minigames**, the kind of place a friend group or a community returns to every day (96 min a day). No description,
no patch notes and no second video found (5 searches). It is a niche island (5,610 a day, flat), so its retention says
"a home for a small crowd", not "a format that scales".

**Q10. Community Frenzy (10 sessions a day) - what is it?** A creator-run successor of Epic's "Delulu" mode: a
**40-player team BR where you can squad up with strangers by emote**, proximity chat, a community-voted loot pool, ground
vehicles and helicopters, LTM weekends [web:digg.com/gaming/98559kow, via search; yt:Wj0lRsASV2o thumb "DELULU IS
BACK?! *kinda"]. HUD: code in a purple pill top-centre, "EMOTE TO SQUAD UP" with empty slots top-left, native minimap
with storm 0:45 and alive count, native health, quickbar, a licensed vehicle prompt "DRIVE ... FORD BRONCO RAPTOR"
[yt:Wj0lRsASV2o f2, f3]. 6.8 min per session x 10.13 sessions = 69 min a day [api]: one match is one session; eliminated
players re-queue (calc, guess). Its Shorts sell betrayal ("This player betrayed me", 32K views) and ask the audience
("Should we add weapon voting?", 30K) [yt:KFRMzpDVyXc f1; search rows].

**Q11. How does a non-shooter present its rules without a tutorial wall?** Four layers seen, none a text wall:
1. **The loading screen carries three one-line rules** (it is shown anyway while the island loads): Rapid "Choose your
   team / Vote for loadout / First team to win 10 rounds wins the game" [yt:ho7iFctZfWM f1]; Rob A Bank "complete 20 unique
   heists / secure the loot and escape / upgrade ..." [yt:8IuCHCwTVnA f1]; Party Golf "Hit the ball / Master the physics /
   Party with friends" [yt:0sN5_CzV6xo f1]; MECCHA "1-4 players / 25 ROOMS - constantly patrolled by guards"
   [yt:Rg3n36OG5yQ f1]. Skeptic correction: measured lines are 3-10 words (Rapid 3 / 3 / 9, Party Golf 3 / 3 / 3, Rob A Bank 4 / 5 / 10); an emoji per line only on Party Golf and Rob A Bank, none on Rapid [yt:ho7iFctZfWM f1; yt:0sN5_CzV6xo f1; yt:8IuCHCwTVnA f1].
2. **A title card with the game's name at round start** plus one announcer subtitle: "GAME ONE - RED LIGHT, GREEN LIGHT",
   "ANNOUNCER: Welcome to 'Red Light - Green Light.'" [yt:RpCk9xljqw8 f3].
3. **One objective line, replaced as you go**: "CURRENT OBJECTIVE!! ENTER THE SUPERMARKET" > "SECURE CASH ..." > "Escape -
   Escape with the van" [yt:8IuCHCwTVnA f2; yt:_ofBpAuBxU8 f1, f3]; clean sims: "Buy a shovel 0 / 1", "Clean the Upstairs"
   [yt:YN7S5_OWPGk f2; yt:FwiSOaB9lok f3].
4. **Rules that are visible in the world**: numbered bibs, a doll, a finish line, a seeker countdown "SEEKERS RELEASED IN:
   00:06" [yt:a-3F_7NpZP4 f2; yt:FvWxHWVbyvo f1]; a key-hint list for the one custom verb ("R2 Schubsen") [yt:a-3F_7NpZP4 f2].
   And best of all: **a rule the player already knows from a show or a playground** (Squid Game, floor is lava, golf,
   tag) needs no explanation at all.

---

## 1 One sentence

**Player's words (max 20):** "Every round is a quick game against everyone else; mess up and you're out, the next round starts
straight away." (Rapid / Squid / Frenzy family.) For the PvE side: "We rob a shop, grab the cash and run to the van before
it leaves."

**Title pattern of the leaders:** an imperative or a known show / playground name, in capitals, 2-4 words, one emoji or one
bracket tag: "The Floor Is LAVA🔥", "How To Rob A Bank [HEIST]", "MECCHA ESCAPE [ROGUELIKE]", "NUKE YOUR CITY ☢️", "CLEAN THE
BALL HOUSE", "GENESIS SQUID GAME", "MINIGAME BOX PVP 📦 100+ Minigames 👑" [api]. The retainers name a **format and a
number**: "Rapid 2V2V2 Zero Build 💎", "VIOLET 2.0", "[FIXES] FORT LOCK: SOCCER/FOOTBALL" (the "[FIXES]" tag is a patch
announcement in the title) [api]. "roguelike" in a title: 27 of 573 islands above 1,000 a day - a word with a high hit rate
and weak D1 [ref:platform-data.md 7] (skeptic: the median D1 of those 27 islands is 19 %, above this cluster's 16 %; "weak" holds for the leader MECCHA, 9).

---

## 2 Reference islands

| code | title | creator | players/day | min/player/day | min/session | sessions/day | D1 % | D7 % | growth vs platform |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| **7675-8305-9560** | **Rapid 2V2V2 Zero Build 💎** (study 1) | pharaohcm | 11,404 | 59.5 | 23.2 | 2.56 | 43 | 32 | x0.8 |
| **5581-8600-6431** | **GENESIS SQUID GAME** (study 2) | genesisstudios | 45,875 | 25.7 | 11.3 | 2.29 | 22 | 8 | x1.0 |
| **7541-3275-7180** | **Community Frenzy** (study 3) | communityfrenzy | 6,919 | 69.1 | 6.8 | 10.13 | 43 | 25 | x0.9 |
| 9960-1973-3840 | VIOLET 2.0 | s2y | 5,610 | 96.2 | 22.2 | 4.34 | 60 | 47 | x0.8 |
| 1652-7714-7390 | [FIXES] FORT LOCK: SOCCER/FOOTBALL | dansam | 5,153 | 46.6 | 21.3 | 2.20 | 40 | 32 | x1.0 |
| 7752-8466-9171 | 🦑Guards vs Players SquidGame Deathmatch | - | 3,418 | 33.4 | 23.6 | 1.42 | 34 | 18 | x1.2 |
| 8532-9413-6963 | MINIGAME BOX PVP 📦 100+ Minigames 👑 | minigame | 50,826 | 29.9 | 23.9 | 1.25 | 20 | 6 | x1.0 |
| 8583-3368-8506 | Minigame Pillars | hozzy | 51,861 | 22.6 | 19.1 | 1.22 | 14 | 4 | x14.5 |
| 4142-8774-7726 | SUPER SNAKE | mmfr | 50,689 | 23.1 | 19.1 | 1.20 | 18 | 15* | x4.1 |
| 8144-9733-4847 | PARTY GOLF ⛳ | weeplow | 28,129 | 27.8 | 19.5 | 1.21 | 20 | 4 | x2.4 |
| 5463-3586-2550 | The Floor Is LAVA🔥 | yiannis320 | 51,308 | 16.6 | 14.1 | 1.17 | 10 | 3 | x0.4 |
| 2377-4632-6428 | How To Rob A Bank [HEIST] | hazecoding | 43,526 | 22.7 | 18.5 | 1.18 | 10 | 3 | x2.7 |
| 3375-3385-7438 | MECCHA ESCAPE [ROGUELIKE] | rp-xp-og-map-1v1 | 32,065 | 16.3 | 14.1 | 1.16 | 9 | 2 | x2.1 |
| 5410-9748-9230 | SQUID GAME ESCAPE [ROGUELIKE] | - | 16,237 | 29.5 | 22.9 | 1.29 | 17 | 6 | x0.9 |
| 5351-7221-3223 | Zombie Raiders: Loot & Survive | snowfallgames | 29,610 | 24.8 | 20.7 | 1.14 | 6 | 2 | x0.1 |
| 3326-2952-3371 | NUKE YOUR CITY ☢️ | bkz.fn | 21,920 | 33.6 | 26.8 | 1.28 | 16 | 2 | x10.7 |
| 0237-3101-5727 | CLEAN THE BALL HOUSE | snakesfn | 13,037 | 47.5 | 29.8 | 1.25 | 21 | 2 | x36.8 |
| 8931-9705-4336 | CLEAN THE SNOW | shardmaps | 16,136 | 27.7 | 21.7 | 1.16 | 5 | 1 | x0.1 |
| 0273-4922-4171 | SUPER MERGE A NUKE 🚀 | - | 6,312 | 43.1 | 22.2 | 1.84 | 48 | - | x3.9 |
| 5494-2125-5108 | GUESS the MEME SONG | sonoq | 14,918 | 17.8 | 15.0 | 1.19 | 12 | 2 | x1.0 |
| 4255-2253-6171 | 🎯 ESCAPE FROM CREEPER [ SURVIVAL] | fejzzicreative | 12,254 | 16.0 | 14.8 | 1.09 | 4 | 1 | x1.3 |
| 7719-2961-9985 | EASY GLASS BRIDGE SQUID GAME MUSIC | - | 7,237 | 17.1 | 15.2 | 1.13 | 9 | 2 | x1.1 |

All [api]. Creator "-" = not looked up. *SUPER SNAKE launched on 25 Nov (180 and 51 players on 23-24 Nov, then 43,853 to
85,800); its D7 is weighted over tiny early cohorts and is not reliable [api daily series]. SUPER MERGE A NUKE: D1 60-68 on
its first two days, 25-30 by the end of the week, players 11,782 > 4,835 [api daily].

**Study first:**
1. **Rapid 2V2V2 Zero Build** - the only large island in the cluster that pairs D7 31+ with 11K players a day; every rule is
   on the loading screen; native HUD with three small additions; version 47 in the HUD = constant updates.
2. **GENESIS SQUID GAME** - how a non-shooter show presents each game (title card, announcer line, one big timer, numbered
   bibs) and how 11-minute sessions turn into 2.29 sessions a day.
3. **Community Frenzy** - the shortest session on the list (6.8 min) and the most sessions a day (10.13): native BR plus one
   social rule (emote to squad up, proximity chat).

---

## 3 First 60 seconds

Timings were not stopwatched; the order comes from loading screens and mid-video frames.

**Rapid 2V2V2** [yt:ho7iFctZfWM f1-f3]
- Loading screen (the first screen): title, "Choose your team", "Vote for loadout", "First team to win 10 rounds wins the
  game", over key art of two players with a shotgun.
- Spawn: teammate cards top-left, three team score rows right, rank card above health; the round already runs (storm 0:52,
  "RODADA 01/100").
- First real action: a fight in the first round (guess **<= 15 s** after spawn; "no wait between rounds" on the page).

**GENESIS SQUID GAME** [yt:a-3F_7NpZP4 f1-f3; yt:RpCk9xljqw8 f1-f3]
- Lobby (dorm-like) with a "REDEEM CODE" terminal; all players in numbered tracksuits.
- Title card "GAME ONE - RED LIGHT, GREEN LIGHT" + announcer subtitle; a cut-scene close-up of the show's doll-like host.
- Game: wide rainbow-painted track, timer 01:20 top-centre, players run when allowed and shove each other (push counter).
- First real action: running on "green" (guess **20-40 s** after joining, depending on the lobby fill; not measured).

**Community Frenzy** [yt:Wj0lRsASV2o f1-f3; yt:v7Pop4VNrgQ f1-f3]
- Battle-bus style start (trailer shows the Battle Bus driving through the map) (guess: bus drop as in BR).
- Land with a pickaxe; "EMOTE TO SQUAD UP" with two empty slots top-left; storm 0:45; first chest or weapon within seconds
  (guess **<= 20 s** after landing).

**How To Rob A Bank** [yt:8IuCHCwTVnA f1-f3; yt:_ofBpAuBxU8 f1-f3]
- Loading screen with 3 rules; spawn outside a supermarket; objective "ENTER THE SUPERMARKET"; detection meter 0 %.
- Inside: loot the till (bag fills, "+$153" pops), guards attack in waves, then "Escape with the van" before the van timer
  (03:33-03:54 seen) runs out. First real action (pick up cash): guess **15-30 s**.

**MECCHA ESCAPE** [yt:Rg3n36OG5yQ f1-f3]
- Loading screen ("25 ROOMS"), then a neon lobby full of signs and kiosks plus playtime-reward panels; the run itself was not
  in the frames. Time to first room: not measured (guess > 30 s, a lobby walk comes first).

**CLEAN THE SNOW / BALL HOUSE** [yt:YN7S5_OWPGk f1-f3; yt:FwiSOaB9lok f2-f3]: progress screen "HOME YARD 100 % - Unload
your bag at a campfire", then a yard full of snow with the first task "Buy a shovel 0 / 1". First sweep: guess **<= 10 s**.

---

## 4 Core loop and rules

**A. Native PvP short-round (Rapid 2V2V2)**
- Verbs: shoot, run, take cover, heal (zero build, so no building). Loadout by team vote at round start [yt:ho7iFctZfWM f1].
- Loop: round in one of 41+ locations > last duo standing wins the round > next location without waiting; game = first
  team to 10 round wins; a counter "RODADA 01/100" (meaning unverified, see Q8) [yt:ho7iFctZfWM f2, f3; web:fortnite.com/@pharaohcm].
- Round length: storm 0:52 (f2, score total 1) and 0:45 (f3, score total 5) come from two different rounds, so no round length can be derived (unverified; skeptic correction of "round 1" and "under 2 min"). Respawn: none inside a round
  (guess); everyone is back next round.
- Weak players stay because a round is short, a duo partner carries, and there are 3 teams (a third party can steal a fight).
- Learning: loading screen, then the score rows explain themselves.

**A2. 40-player team BR (Community Frenzy)**: land, loot, fight; "emote to squad up" merges you with strangers; last team
standing; a session of 6.8 min [api] = one life (guess). Weak players stay because a death costs one click to re-queue and
a stronger stranger can adopt them by emote; betrayal is the story [yt:KFRMzpDVyXc f1].

**C. Party show (GENESIS SQUID GAME)**
- Verbs: run, stop, shove (R2 push), hide, carry a keycard to a door ("WRONG KEYCARD!") [yt:a-3F_7NpZP4 f2;
  yt:FvWxHWVbyvo f1, f2]; first-person shooting in the "Rebellion" finale (health 200 / shield 0 per the bars, coins 6.13K, task "Eliminate Guards
  to find the Managing Room Pass 2/50") [yt:1ZDSSvT7Oag f1-f3].
- Loop: game 1 > 2 > ... > finale; a game has a big timer (01:20 seen); losers are eliminated; the winner of the show wins.
- Session 11.3 min x 2.29 sessions [api]: about one show per session (guess).
- Weak players: hide and seek and luck games give everyone a chance; between games everyone is together in the lobby.

**D. PvE run (How To Rob A Bank)**: enter > loot until the bag is full ($800 cap seen) > bank at least 25 % of the level's
loot in the van > escape before the van leaves; NPC guard waves; upgrades between heists (damage, weapons, bag size);
20 heists in all [yt:_ofBpAuBxU8 f1-f3; yt:8IuCHCwTVnA f1]. Finite: 20 heists, then done.

**E. One-verb sim (CLEAN ...)**: sweep > bag fills (0/60, 8/15, 49/105, 96/138) > unload at a campfire or bin > money >
bigger bag / better tool ($200 ... $150K) > next room (% per room) [yt:YN7S5_OWPGk f2, f3; yt:FwiSOaB9lok f2, f3]. Ends
when the house is clean.

**How a new player learns the rules (all sub-formats):** the loading screen's three lines, a title card, a single objective
line, and a known rule from TV or the playground. No island in the frames shows a tutorial panel with paragraphs.

---

## 5 Layout and look

| Island | Shape and size | Spawn | Cover / props | Palette (approx. hex from frames) | Recognisable at 160 px |
|---|---|---|---|---|---|
| Rapid 2V2V2 | rotating real-map POIs (a fishing village with blue and red-brick houses, a snowy dock) [yt:ho7iFctZfWM f2, f3]; one POI about 6-10 tiles (30-50 m) across (guess) | teams on separate edges of the POI (guess) | houses, containers, tyres: dense | sand #E6C1A7, roof grey #545069, sea blue, team red #E01A2E / green #1A9E2E / blue #0009FA | pink-chrome "RAPID 2v2v2" title + jumping skin over a crate [thumb] |
| GENESIS SQUID | separate arenas per game: a curved rainbow track bordered by a picket fence; a pink-walled dorm; a red-curtained hall [yt:a-3F_7NpZP4 f1-f3; yt:1ZDSSvT7Oag f2] | lined up at a start line (guess) | low: open floors, players are the obstacles | track red ~#C83A3A, yellow, green, blue ~#4A8BA9; guard pink ~#E0157A; tracksuit teal ~#1F8C7A | teal tracksuit + pink guard + "SQUID GAME" logo [yt:RpCk9xljqw8 f1] |
| Community Frenzy | full BR-size island (a Fortnite-style map with towns, roads, rivers) [yt:Wj0lRsASV2o f2, f3] | bus drop (guess) | Fortnite POI density | pink blossom ~#E26AA0, grass green, sky purple ~#B079BC | "COMMUNITY FRENZY" purple-white logo, Battle Bus [yt:v7Pop4VNrgQ f1] |
| VIOLET 2.0 | park hub with a plaza, waterfall, cliffs; size not measurable | plaza (guess) | trees, letters, benches | violet foliage #7500BE / #56019A, deep plum #240A2F, grass lime, stone cream | white serif "VIOLET" over a purple garden, two crossed swords [thumb] |
| How To Rob A Bank | one shop or bank interior per heist, a street outside [yt:8IuCHCwTVnA f2] | street outside | shelves, counters: dense | neon brand green #6ACD25 on near-black; interiors beige / brown #3D3028 | green "HOW TO ROB A BANK" with a wolf mask [yt:BWq8-1RITYI thumb] |
| MECCHA ESCAPE | neon box lobby with signs, then rooms | lobby | kiosks | magenta ~#E0109A, yellow ~#E8E020, grey floor | rainbow graffiti letters on brick + smiling brick man [thumb] |
| CLEAN THE BALL HOUSE | a house, room by room | the house | thousands of coloured balls (or ball-like props) | saturated red #F34433, green #2FE41B, magenta, cyan, yellow | a room drowning in balls (guess; no thumbnail seen) |
| NUKE YOUR CITY | flat green field with a fenced plot and a giant nuke machine [yt:qnwDvGBftCU f1] | plot | sparse | lime green, sky cyan #4CBDC3, purple #9685BB machine | (no thumbnail seen) |
| Floor is lava (format) | objects sticking out of a lava sea [yt:dsVekyqh2vI thumb] | - | floating objects | lava orange-red #DC2600, sky blue #0C72F0 | skins standing on objects in lava [thumb] |

Materials: Rapid and Frenzy use Fortnite's own POI kits (wood siding, brick, corrugated metal); Squid uses flat painted
surfaces with toy-like props; the clean sims use cartoon-bright plastic. Sky and light: Rapid and Frenzy daytime BR sky;
VIOLET dusk with lamps; Squid indoor with flat light.

---

## 6 HUD

Sizes read off 1280x720 frames, +-1 point.

**Rapid 2V2V2** [yt:ho7iFctZfWM f2, f3]
| element | 3x3 | size (% H) | native / custom | text |
|---|---|---|---|---|
| code text | TC | 2 | custom | "pharaohcm 7675-8305-9560 versão 47" (no pill) |
| teammate cards | TL | 2 x 4 | native | names + health bars |
| minimap slot (map hidden?) + storm, alive, elims, trophy | TR | 1.7 per line | native | "0:45 / 5 / 1", trophy 0 |
| round counter | TR under the native row | 1.7 | custom | "RODADA 01/100" |
| team score rows | MR | 3 x 5.3 (stack 17, 21 % W) | custom | "Team 1 Round Wins: 0/10" red / green / blue |
| rank card | BL above health | 9 (21 % W) | custom | "Bronze I 0 / 50" |
| health / shield | BL | native | native | 85 / 100, 50 |
| quickbar + ammo | BR | native | native | 5 slots |
Custom: 4 (code, round counter, team rows, rank). Native hidden: none visible (the minimap seems hidden; the native line under
it stays). Budget: PvP 1v1/box <= 2, RvB / Bed Wars team modes <= 4 [ref:hud-budget.md f rule 1]. A 3-team mode at 4 is inside the
team-mode budget. The team rows are 17 % H tall together, which is large; one compact bar would do.

**GENESIS SQUID GAME** [yt:a-3F_7NpZP4 f1-f3; yt:1ZDSSvT7Oag f1-f3]
| element | 3x3 | size (% H) | native / custom | text |
|---|---|---|---|---|
| code pill (magnifier) | TC | 3.9 | custom | "🔍 5581-8600-6431" |
| game timer | TC under the pill | ~5 | custom | "01:20" digital |
| push counter with key glyph | ML | 4.7 (12.5 % W) | custom | "R2 Schubsen -1" (the frame shows only "-1") |
| distance markers | world | 1.5 | native markers | "351 m", "232 m" |
| health (empty in shows) | BL | native | native | 0 / 0 |
| quickbar (1 push item) | BC | ~6 per slot | native-style | - |
| coin counter (Rebellion) | ML | 3.5 | custom | "6.13K" |
| task tracker (Rebellion) | TL | 4 | custom / native quest | "Eliminate Guards to find the Managing Room Pass 2/50" |
Custom in a show game: 3 (pill, timer, push). Minimap hidden, build bar hidden. Inside the Pillars / piece control / parkour / hangout budget of <= 3 (hud-budget has no "party show" row; applying it is a guess)
[ref:hud-budget.md f rule 1].

**Community Frenzy** [yt:Wj0lRsASV2o f2, f3]: code pill TC 3 % H (purple); "EMOTE TO SQUAD UP" + 2 slot rows TL ~9 % H; the
rest native (minimap with storm, alive, elims; health; quickbar; key hints "Knockback Slash / Dash Attack" for the Kinetic
Blade). Custom: 2. Within a PvP budget.

**VIOLET 2.0** [yt:1QQkAv16Qc0 f2, f3]: code text TC 2.5 % H (no pill); coin counter MR 2 % H; key hints ML (native
widget, 2 lines); native timer / players / elims TR; native health and quickbar. Custom: 2.

**How To Rob A Bank** [yt:_ofBpAuBxU8 f1-f3; yt:8IuCHCwTVnA f2, f3]
| element | 3x3 | size (% H) | native / custom | text |
|---|---|---|---|---|
| detection meter | TC | 5.5 | custom | eye icon, "DETECTION" bar, "3 %"; later "WAVE 1 - ENEMIES LEFT" |
| cash panel | TL | 19 (21 % W) | custom | "SECURED CASH $0 / YOUR BAG $593 / $800" + bar |
| objective panel | MR | 13 | custom | "CURRENT OBJECTIVE!! SECURE CASH ..." |
| van timer | MR | 7 | custom | "VAN DEPARTURE 03:33 - SECURE CASH. REACH THE VAN." |
| key hint | ML | 1.5 | native widget | "Equip / Drop Bag" |
| player card | BL | 10 | custom | name, health, shield |
| hotbar | BR | 9 | custom | 6 slots |
| pops | world | 3 | custom | "+$153", damage "25" |
Custom: 6 groups. Native combat HUD replaced. Over a PvE / horror budget of 5 groups [ref:hud-budget.md f rule 1].

**MECCHA ESCAPE lobby** [yt:Rg3n36OG5yQ f2, f3]: 3 "Playtime Reward" panels TL (~25 % H together), multiplier column MR
(6 rows, ~30 % H), "FAVORITE CREATOR" button + weapon counter ML, world signs everywhere. Custom: >= 4 groups, one of them
the playtime tracker that hud-budget rule 12 forbids (4 of 10 low-retention islands had it) [ref:hud-budget.md f rule 12].
MECCHA (D1 9) confirms the rule.

**NUKE YOUR CITY** [yt:qnwDvGBftCU f1-f3]: record bar TC, goal text TC, leaderboard TR, currency column ML (4 rows, ~22 %
H), button bar BC (5 buttons + "L2 OPEN" glyph), pet counter BR, shop full-screen on demand with a red X. Custom: 6 groups.
Inside the sim budget (<= 8) [ref:hud-budget.md f rule 1].

**CLEAN THE SNOW / BALL HOUSE** [yt:YN7S5_OWPGk f2, f3; yt:FwiSOaB9lok f2, f3]: room % panel TL, task line TL, logo TC (snow)
or nothing (ball house), currency TR, bag counter BL, custom hotbar BC (2 to 12 slots incl. priced locked tools), timer BR
("01:12:21", a playtime clock (guess), snow). Custom: 5-6 groups.

**Does the cluster stay inside the budget?** The retainers do (Rapid 4 in a 3-team mode, Frenzy 2, VIOLET 2, Squid 3).
The heavy HUDs are on the no-return islands (Rob A Bank 6 groups, MECCHA >= 4 plus playtime panels), but the sims with 6
groups are within the sim budget and still fail. HUD load again does not separate winners from losers; the loop does
[ref:hud-budget.md lead note confirmed].
**Corrections to the budget:** (1) a 3-team mode needs a team row per team; allow **3 rows at <= 3 % H each** (Rapid uses
5.3 % each, 17 % in all - too tall). (2) Party shows add one **game timer of 5 % H** top-centre under the pill - a hero
number like the horror timer; allow it for party shows. (3) A code pill in party maps runs at 3-4 % H (Squid 3.9), above
the PvP pill limit of 3 %; tolerate up to 4 %.

---

## 7 Speed

| Item | Value | Evidence |
|---|---|---|
| Time to first action | not measured; guesses: Rapid <= 15 s, Frenzy <= 20 s after landing, Squid 20-40 s, Rob A Bank 15-30 s, clean sims <= 10 s | section 3 (guess) |
| Round length | Rapid: storm 0:52 and 0:45 seen in two different rounds, round length not derivable (unverified); Squid game timer 01:20; Rob A Bank van timer 03:33-03:54 seen, a heist about 4-5 min (guess) | [yt:ho7iFctZfWM f2, f3; yt:a-3F_7NpZP4 f2; yt:_ofBpAuBxU8 f1, f3] |
| Between rounds | Rapid "no wait between rounds" (page); Squid not measured; Frenzy = re-queue | [web:fortnite.com/@pharaohcm] |
| Respawn | none inside a round (Rapid, Squid, Frenzy) (guess) | - |
| Reward cadence | Rob A Bank: cash pops per loot item ("+$153"); clean sims: bag fill per sweep, unload every 15-138 items | [yt:_ofBpAuBxU8 f1; yt:FwiSOaB9lok f2-f3] |
| Events per minute | not measured | - |
| Minutes per session / sessions per day [api] | Frenzy 6.8 / 10.13; Squid 11.3 / 2.29; Rapid 23.2 / 2.56; VIOLET 22.2 / 4.34; FORT LOCK 21.3 / 2.20; Rob A Bank 18.5 / 1.18; MECCHA 14.1 / 1.16; Lava 14.1 / 1.17; CLEAN BALL HOUSE 29.8 / 1.25; NUKE 26.8 / 1.28 | [api] |

**Reading:** every island with >= 2 sessions a day ends its unit of play in 7-23 min and starts the next with no menu
(re-queue, next round, next show). Every island at 1.1-1.3 sessions a day is one long run of finite content.

**Stopwatch later:** Rapid - join > control; round start > first shot; round length x5; last elim > next round control.
Squid - join > game 1 start; length of each game; elimination > spectate > next show; lobby wait. Frenzy - queue time;
bus > landing; landing > first weapon; median life length; death > next match. Rob A Bank - heist length; detection > wave
time; heists until the first upgrade. Lava - lava rise rate and run length.

---

## 8 Feedback and feel

- **Hit / elimination:** native damage numbers and elimination feed (Rapid, Frenzy, Squid Rebellion "25" damage pops)
  [yt:_ofBpAuBxU8 f1; yt:1ZDSSvT7Oag f1]. Elimination screen "ELIMINATED BY" is the clip moment in Frenzy Shorts
  [yt:KFRMzpDVyXc thumb]. Victory: "VICTORY ... +50 gold" with "Caps x30" in the lava minigame of a PvP map
  [yt:AeJyOmj9nFo f3].
- **Reward:** cash pops in world space (Rob A Bank "+$153"); bag counters; % per room in the clean sims; redeem-code rewards
  (mask, levels, gold) in Squid [yt:RpCk9xljqw8 f3 caption "121212 THIS GIVES YOU A SQUID GAME MASK"].
- **Sound (from UI only):** Squid has an announcer ("ANNOUNCER: Welcome to 'Red Light - Green Light.'") [yt:RpCk9xljqw8 f3];
  Frenzy shows a radio track widget ("THE POWER OF LOVE - Huey Lewis & The News, Stop (Double-Press)") - in-vehicle radio
  [yt:Wj0lRsASV2o f3]. Proximity voice is the main sound of Frenzy [web:digg].
- **Camera:** third person everywhere except Squid's Rebellion finale and the clean sims, which use a first-person view
  with the tool in hand [yt:1ZDSSvT7Oag f1; yt:FwiSOaB9lok f2].
- **Movement:** native BR movement (Rapid, Frenzy); in Squid shows the player runs and stops on command - the native verb
  is the whole skill.
- **Why it feels fast:** Rapid and Frenzy never show a menu between rounds; the next fight is the feedback. **Why the PvE
  side feels slow:** a lobby walk, kiosks and upgrade stands before the run (MECCHA), and a van timer that stretches a heist
  to minutes of NPC fighting (Rob A Bank).

---

## 9 Meta and come-back

| Island | Saves / ranks | Quests / codes | Shop / monetization | Events / updates | Where it lives |
|---|---|---|---|---|---|
| Rapid 2V2V2 | rank "Bronze I 0/50" (persistent, guess) | - | not seen | "versão 47" in the HUD; LTM "Mythic Goldfish"; anti-teaming algorithm; rank system redesign [web:fortnite.com/@pharaohcm] | rank above health; version in the code text TC |
| GENESIS SQUID | levels (code gives "16 levels") | 6-digit redeem codes at a terminal [yt:RpCk9xljqw8 f1-f2]; Shorts "All Secret Codes" 211K views | island item-shop cosmetics [web:fortnite.com island page] | live event "WONKEE'S HERE" (Wonkee Live Event Shorts PT 02 / 06) [search rows] | lobby terminal; world |
| Community Frenzy | not seen | - | not seen | LTM weekends; live event buildup; loot pool voted by the community [web:digg; search rows] | Shorts and Discord, not HUD |
| FORT LOCK | - | - | - | "[FIXES]" tag in the title | title |
| How To Rob A Bank | upgrades (damage, weapons, bag) | 20 heists | movie marketing (Amazon MGM) | launch push 25 Nov | loading screen, HUD |
| MECCHA | multipliers, upgrades | playtime rewards 2 / 5 / 10 min, "FAVORITE CREATOR" button | special weapon kiosk | - | HUD panels TL, world kiosks |
| NUKE YOUR CITY | rebirth, pets, auto click, level max 23 | - | V-Bucks shop: VIP Nuke 300, Starter Pack 100, "Only valid in this island" [yt:qnwDvGBftCU f2] | - | button bar BC, shop menu |
| CLEAN sims | tools $200 to $150K, bag sizes | room tasks, journal | not seen | new "CLEAN THE ..." island every few days (10 live) [api] | hotbar, TL task line |

**Reading:** the retainers' meta is thin and social (rank, LTM weekends, community votes, a version number), not an
economy. The no-return islands carry the heavy meta (upgrades, multipliers, playtime rewards, V-Bucks packs), and it does
not bring players back on day 1.

---

## 10 How it gets clipped

| Island | Clip | Views | Format | Code visible? |
|---|---|---:|---|---|
| How To Rob A Bank | Amazon MGM Studios announcement trailer | 851,666 (4 w) | live-action film trailer + key art | no (brand channel) [yt:BWq8-1RITYI] |
| How To Rob A Bank | creator streams / raw runs | 50-3,158 | 4-34 min, "#ad" in a stream title | in title only |
| GENESIS SQUID | "All Secret Codes ..." Short | 211K | vertical, red title bar + SQUID GAME logo, one code per beat | yes, in title [yt:RpCk9xljqw8] |
| GENESIS SQUID | "Play Genesis Squid Game Now" Short | 177K | creator-call Short (frames failed) | - |
| GENESIS SQUID | "Code for 16 level and 500 gold" Short | 101K | codes | yes |
| GENESIS SQUID | Hide & Seek Short "#EpicPartner Code StrangeFamily" | 20K | gameplay with a seeker countdown | no; a creator support code on top [yt:FvWxHWVbyvo f1] |
| GENESIS SQUID | long gameplay | 0-342 | 13-33 min | - |
| Community Frenzy | "This player betrayed me" Short | 32K (2 d) | story caption ("we were friends", "this time") over play | yes, top-right of the frame [yt:KFRMzpDVyXc f1] |
| Community Frenzy | "Should we add weapon voting?" | 30K | official channel asks the audience | in hashtags |
| Community Frenzy | gameplay / teaser trailers | 15,349 / 6,538 | 30 s cinematic, Battle Bus | no [yt:v7Pop4VNrgQ] |
| Floor is lava (format) | "I Hosted a RANKED Floor is Lava Tournament" (Winter) | 267,884 (8 mo) | creator tournament with facecams, "#AD" | no [yt:dsVekyqh2vI] |
| Floor is lava (Epic LTM) | nostalgia Short | 163K | "Only people who played ... in 2024 can like" | no |
| Rapid 2V2V2 | raw gameplay | 90-116 | 0:30-14 min | code text in the HUD |
| VIOLET 2.0, MECCHA | MBT code walkthroughs | 293 / 60 | 2-4 min, code in the title | yes |
| PARTY GOLF | SypherPK / Maddynf / Replays Shorts | 3-519 each | many small Shorts from one creator group | - |

**Reading:** the clipped islands are the no-return ones (brand trailers, secret-code Shorts, creator tournaments with
"#AD"). The best retainers are barely clipped (Rapid 116 views, VIOLET 293) - they live on players, not on clips. Two
promotion levers visible: secret-code Shorts (Squid, 100-211K) and paid / partnered pushes (Rob A Bank's film, "#ad"
streams, "#EpicPartner" Shorts, the PARTY GOLF jump from 8,844 to 96,776 a day on 28-29 Nov [api]).

Thumbnail patterns: one big title word set in a fat rounded or graffiti font over the key prop (VIOLET over a garden,
MECCHA ESCAPE over brick, RAPID 2v2v2 in pink chrome, HOW TO ROB A BANK in neon green, CLEAN THE SNOW over a red shovel)
[thumbs of 1QQkAv16Qc0, Rg3n36OG5yQ, ho7iFctZfWM, BWq8-1RITYI, YN7S5_OWPGk].

---

## 11 Winners vs losers inside the cluster

1. **Opponents decide retention: humans retain, scripts do not.** D1 / D7 by opponent [api]:
   - Humans in short rounds: Rapid 43 / 32, Community Frenzy 43 / 25, FORT LOCK 40 / 32, Squid Deathmatch 34 / 18.
   - Humans in a show with luck games: GENESIS SQUID 22 / 8, MINIGAME BOX PVP 20 / 6.
   - Scripts (NPC guards, rising lava, creepers): Rob A Bank 10 / 3, MECCHA 9 / 2, Floor Is LAVA 10 / 3, Zombie Raiders
     6 / 2, ESCAPE FROM CREEPER 4 / 1.
   Same IP, different opponent: Squid Game deathmatch 34 / 18 vs Squid Game escape roguelike 17 / 6 vs glass bridge 9 / 2.
2. **The unit of play must end in under ~25 min and restart without a menu.** Sessions a day >= 2.2 only where it does:
   Frenzy 6.8-min sessions x 10.13, Squid 11.3 x 2.29, Rapid 23.2 x 2.56, FORT LOCK 21.3 x 2.20 [api]. The finite runs sit
   at 1.09-1.18 sessions (Lava, Rob A Bank, MECCHA, Creeper) [api].
3. **Finite content empties.** Rob A Bank sells "20 unique heists", MECCHA "25 rooms" [loading screens]; a run you finish
   is a run you do not repeat. CLEAN THE SNOW fell from 53,415 to 4,334 in 6 days, Zombie Raiders from 72,533 to 8,692,
   NUKE YOUR CITY from 81,687 to 16,517 in 2 days [api daily; the 3,325 first written here is the partial 30 Nov day]. Rising ones (CLEAN THE BALL HOUSE x36.8, MECCHA x2.1) carry
   the same D7 of 2 [api] and will follow (guess).
4. **Traffic was bought or borrowed, not earned, on several no-return leaders.** Rob A Bank = Amazon MGM film tie-in
   (851K-view trailer posted about 4 weeks ago, jump on 25 Nov: the timing link is a guess; the film's official trailer has 17.7M views [yt search row]) [yt:BWq8-1RITYI; api]; Zombie Raiders sits in "The Walking Dead Universe" category
   [api]; GENESIS SQUID uses Epic's licensed Squid Game assets [web:dev.epicgames.com working-with-squid-game-islands];
   PARTY GOLF jumped 4x in two days alongside a creator Shorts burst [api; search rows]. Paid reach brings visitors; it
   does not change D1.
5. **What the failed variants added:** an NPC opponent (Rob A Bank, MECCHA, Creeper), a lobby economy with upgrades,
   multipliers and playtime panels (MECCHA), a V-Bucks pack shop and auto-click (NUKE), a one-verb sweep (CLEAN). **What
   they removed:** other players as the challenge, and the instant next round.
6. **The minigame label cuts retention when added to a clean PvP core (D1 -33 to -58 %, D7 -63 to -78 %).** Minigame Pillars 14 / 4 vs PILLARS 33 / 18;
   MINIGAME BOX PVP 20 / 6 vs BOX PVP 30 / 16 [api] (skeptic: 33 / 18 was wrong; Piece Control 2v2 is 33 / 19) [ref:trends-now.md 19, not re-checked]. A variety playlist is a weekend mode, not a
   core. Contradicts [[viral-design]] 4 ("100-minigame vote map fell to 1.0K"): it holds 50,826 a day, rising
   45,758 > 60,669 this week [api] - big, but D1 20.
7. **A version number and "[FIXES]" in public = an island that is maintained.** Rapid shows "versão 47" in the HUD, FORT
   LOCK carries "[FIXES]" in the title, VIOLET "2.0" [yt:ho7iFctZfWM f2; api]. None of the no-return islands shows a
   version in the frames seen (GENESIS SQUID also carries a small "version 10" in its code line, read at low resolution [yt:RpCk9xljqw8 f3]).
8. **HUD weight does not separate them.** Retainers 2-4 custom elements, the clean sims 5-6 groups, Rob A Bank 6; the
   sims with 6 groups fail like Rob A Bank. Only the playtime-reward panel (MECCHA) is a direct loser signal (section 6).
9. **The best retainer is small.** VIOLET 2.0 (60 / 47) and Community Frenzy (43 / 25) have 5,610 and 6,919 players a day
   [api]: community homes with their own Discord / audience. Copying their numbers needs a community, not just a map.

---

## 12 Blueprint for the skill

**(a) Rules**
1. Make the opponent other players. A party / arcade map whose challenge is an NPC, a script or a course: expect D1 <= 12
   (Rob A Bank 10, MECCHA 9, Lava 10, Creeper 4 [api]); exceptions seen: SQUID GAME ESCAPE [ROGUELIKE] 17 / 6 and SQUID GAME TYCOON 22 / 8 (licensed hook, still no human opponent) [api].
2. One unit of play (round, life, show) lasts 2-12 min; a session holds 2-10 of them. Target sessions a day >= 2
   (Rapid 2.56, Squid 2.29, Frenzy 10.13 [api]). The 2-12 min unit length is a guess: no round length was measured, only 6.8-11.3 min sessions [api] and Squid's 01:20 game timer; level-metrics-and-speed.md wants last-one-standing rounds <= 3 min.
3. Next unit starts in <= 10 s (guess; rests on a web snippet "no wait between rounds", not seen in play; CONFLICT: level-metrics-and-speed.md puts the round gap at <= 15 s because a Verse round change alone costs about 11 s) without a menu: re-queue on death, next round on the spot ("no wait between rounds").
4. Put exactly three rules of 3-10 words each (observed range, see Q11) on the loading screen (win condition, team, the one twist) - Rapid's three
   lines carry the whole game.
5. Announce each game with a title card + one announcer line, visible 2-3 s (guess: duration not measured), then play (Squid).
6. Show one objective line at a time, top-left or right-middle, <= 4 % H (guess: observed objective panels are 13 % H on Rob A Bank; the Squid Rebellion task line is about 4 % H), replaced when done.
7. Keep the native combat HUD in PvP variants; add <= 3 custom elements (pill, score, rank). Party shows: pill + one game
   timer at <= 5 % H + <= 1 counter (guess; CONFLICT: hud-budget.md f rule 4 caps the pill at 3 % H and rule 5 allows a larger hero number only for sim money and the horror timer; also this rule says <= 3 custom while section 6 counts Rapid's 4 as inside the team-mode budget).
8. Team score for 3 teams: 3 rows at <= 3 % H each, top-right under the native minimap row (guess; CONFLICT: hud-budget.md f rule 3 allows only <= 4.5 % H under the minimap, 3 rows of 3 % are 9 %; Rapid's own rows measure about 5.6 % H each).
9. Use the native weapons and movement; a twist may change one thing (team-up by emote, zero build, rotating location,
   push item).
10. Rotate the arena: 10+ locations or 6+ show games in one island (Rapid 41+ scenarios; Squid 9 games).
11. Ship a visible version: a version tag in the code line or "2.0" / "[FIXES]" in the title, an LTM every 1-2 weeks
    (Rapid "Mythic Goldfish", Frenzy LTM weekends; the 1-2 week cadence is a guess, only the existence of LTMs is sourced, from web snippets).
12. Use a hook players already know from TV or the playground (squid, lava, tag, golf) - it replaces the tutorial.
13. Give a light, social meta: rank with a 0/50 bar above health, or redeem codes that unlock a cosmetic; no economy (guess that the rank persists; the code reward is seen only as a Short caption).
14. If you use a finite PvE run, sell it as a one-evening event and plan a new title every 7 days (CLEAN THE ... pattern:
    SNOW peaked on day 1 and fell 92 % in 6 days, NUKE fell 80 % in 2 days after its day-5 peak, BALL HOUSE was still rising on day 7 [api daily]).
15. Gate with `fn.py words` before adding "minigame", "roguelike", "clean the", "nuke": they pull visitors (skeptic: median D1 of their islands above 1,000 a day is 20 / 19 / 11 / 16 % [api words], not 8-16 %; the script is fn_platform.py).

**(b) NEVER**
1. Never build a party map whose challenge is only NPCs, a timer or a course and call it retention-first.
2. Never put "Playtime Reward 2 / 5 / 10 min" panels in the HUD (MECCHA D1 9; hud-budget rule 12).
3. Never open with a lobby walk past kiosks before the first game (MECCHA).
4. Never sell a minigame playlist as the core of a clean PvP format (Minigame Pillars 14 vs PILLARS 33).
5. Never explain rules in paragraphs; three lines, a title card, a world sign.
6. Never cover the native combat HUD in a PvP variant with a custom player card and hotbar (Rob A Bank does it; it is a
   PvE map).
7. Never stack the score as three 5 % H boxes (Rapid's 17 % H block): compress it.
8. Never borrow a real film, show or brand name for a title or the look unless the IP is licensed for Fortnite (Squid Game
   assets are; a film tie-in is a paid deal).

**(c) "One new word" slots**
- **Can change:** the location set (POIs, rooms, arenas), the theme / show skin, the one twist rule (team-up emote, three
  teams, push glove, rising floor), the weapon pool (voted, random, one class), the team size (2v2v2, 40 players).
- **Must keep:** other players as the opponent; native movement and weapons; rounds under ~12 min with instant restart;
  three-line rules on the loading screen; native HUD + <= 3 custom elements; a visible version / update rhythm.

**(d) Pitches**
- PASS: "It's 2v2v2 zero build, but every round the floor of the POI turns to lava after 60 seconds." (native PvP, one
  visible twist, short rounds)
- PASS: "It's a Squid-style show, but every game is a playground classic: tag, musical chairs, king of the hill." (known
  rules, other players, title card per game)
- FAIL: "Rob 25 roguelike rooms full of guards, upgrade your bag and multipliers, and claim playtime rewards." (NPC
  opponent, finite content, three systems, a forbidden HUD panel - the MECCHA / Rob A Bank shape with D1 9-10)

---

## 13 Fortnite fit

Native verbs and systems that carry the winners: shoot, run, take cover (Rapid, Frenzy); run-and-stop, shove with an item,
hide (Squid); native storm, alive count, elimination feed, round settings, team settings, proximity voice, vehicles,
Kinetic Blade-type melee (Frenzy, VIOLET) [ref:fortnite-fit.md 1]. Devices / Verse on top: round counter and team score
(Verse or a Tracker / HUD Message), rank card (Verse persistence), team vote for loadout (Vote Group or pads), emote
squad-up (Verse, one custom system), title cards (HUD Message), redeem codes (Button + Lock, or a keypad UI), game timers
(Timer device).

FFS with the rubric [ref:fortnite-fit.md 6]:
| Island | C1 verb | C2 frame | C3 screen | C4 engine | C5 proof | FFS | lowest |
|---|---|---|---|---|---|---|---|
| Rapid 2V2V2 | 3 | 2 | 2 | 2 | 1 | **10** | - |
| Community Frenzy | 3 | 1 (emote team-up system) | 2 | 2 | 1 | **9** | one custom system |
| VIOLET 2.0 (as read) | 3 | 2 | 2 | 2 | 1 | **10** (guess) | content unknown |
| The Floor Is LAVA | 3 (run, jump) | 2 | 2 | 2 (rising floor by device) | 1 | **10** | fit fine, opponent is a script |
| GENESIS SQUID GAME | 3 | 0 (own show sequencing, 9 games) | 2 | 1 (NPC host, cut-scenes) | 1 | **7** | own session flow |
| How To Rob A Bank | 2 | 0 (detection + waves + economy) | 1 | 1 (NPC waves) | 1 | **5** | two+ systems |
| MECCHA ESCAPE | 2 | 0 | 1 | 1 | 1 | **5** | systems + panels |
| CLEAN THE BALL HOUSE | 2 (swing at props) | 1 | 1 | 1 (many props) | 1 | **6** | Verse sim |
| NUKE YOUR CITY | 1 (auto click, watch) | 1 | 1 | 1 (destruction) | 1 | **5** | watched action |

**Surprise:** fit does not predict retention inside this cluster. The Floor Is LAVA scores 10 and has D1 10; GENESIS
SQUID scores 7 and has D1 22. The missing gate is "who is the opponent" (rule 1 above). Recommend adding a C6-style check
to the design gates: **"In 8 of 10 seconds, is the player beating another player?"**

---

## 14 Gaps

- **SUPER SNAKE (50,689 a day, D1 18) not seen:** no video, no web page found (6 searches). What a snake game looks like in
  Fortnite (a vehicle? a custom body? a UI game?) is unknown.
- **The Floor Is LAVA island itself not seen:** no gameplay video of `5463-3586-2550` (creator yiannis320); the format notes
  come from other lava maps and a lava minigame inside a PvP map.
- **VIOLET 2.0 content only partly known:** one 2:42 walkthrough from 5 months ago, no description; the minigames and why
  4.34 sessions a day are not established.
- **No timings measured** (first action, round, between rounds); only mid-video timers. MECCHA's run itself, Rob A Bank's
  upgrade screen, Frenzy's start and the Squid lobby wait not seen.
- Rejected frames: VIOLET f1 (Fortnite menu); Community Frenzy trailer f1-f3 (cinematic); Winter tournament f1-f3
  (facecams, ad); Clean Ball House stream f1 (a Battle Royale match); Rob A Bank trailer f1-f3 (live-action film); Party Golf
  f2-f3 partly covered by a stream overlay (HUD readable); one Short failed to download (-aSbTWgIsw0).
- Island descriptions of Rob A Bank, MECCHA, NUKE and CLEAN not found (fortnite.com / fortnite.gg not reachable; web
  search did not index them).

---

## Verification (skeptic, 2026-11-30)

**Checked.** All 22 islands of the section 2 table re-run with `fn_platform.py island` (batch), plus the daily series of 10 of them (`metrics.jsonl`), the title-word counts (`words`: roguelike, clean the, nuke, minigame), `find` for "clean the", "squid" and "floor is lava", and the PILLARS / BOX PVP comparison islands. 19 frames and thumbnails opened and compared with the claims made about them: ho7iFctZfWM f1-f3, a-3F_7NpZP4 f2, Rg3n36OG5yQ f2-f3, RpCk9xljqw8 f3, _ofBpAuBxU8 f1, 8IuCHCwTVnA f1, qnwDvGBftCU f2, 1QQkAv16Qc0 f2, Wj0lRsASV2o f3, YN7S5_OWPGk f2, FwiSOaB9lok f2-f3, 1ZDSSvT7Oag f1, 0sN5_CzV6xo f1, KFRMzpDVyXc f1, BWq8-1RITYI thumb. View counts re-read with `yt_search.py` (trailer 851,666; secret-code Shorts 211K / 101K; Frenzy Short 32K). The per-video `_meta.json` files are empty (HTTP 429), so ages and view counts rest on search rows only.

**Confirmed.** Every row of the section 2 table (players, ccu, mpp, m/session, sessions, D1, D7, growth = trend / 1.38) matches the API. Confirmed in frames: Rapid loading screen (three lines), the Rapid HUD (code text with "versao 47", three team rows, "Bronze I 0 / 50" above health, "RODADA 01/100"); Squid timer 01:20, bibs, push counter ML, code pill TC, "GAME ONE" title card plus announcer line, the mask-code caption; MECCHA playtime panels, kiosk, "FAVORITE CREATOR", "UPGRADE"; Rob A Bank HUD (cash $0, bag $593 / $800, objective $391 / 25 %, van 03:54, +$153, 6-slot hotbar, player card); NUKE shop (VIP Nuke 300, Starter Pack 100, "Only valid in this island"); VIOLET key hints, 116:54 timer, plain-text code, coin counter; Frenzy "EMOTE TO SQUAD UP", pill, storm 0:45, vehicle prompt, Kinetic Blade hints, radio widget; CLEAN THE SNOW and BALL HOUSE HUDs (room % + task line, bag 0 / 60, 49 / 105, 96 / 138, money, locked tool prices); film trailer card "Developed in Fortnite"; the Frenzy Short caption. The Squid-Game-by-verb ladder (34/18, 22/8, 22/8, 17/6, 9/2, 6/1), the PILLARS 33/18 contrast, the roguelike count (27 of 573) and BOX PVP rising 45,758 > 60,669 all hold.

**Corrected (what -> what).**
- NUKE YOUR CITY "81,687 > 3,325 in 3 days" -> 81,687 (27 Nov) > 16,517 (29 Nov) in 2 days; 3,325 is the partial 30 Nov day (Q4 and section 11.3). The picks/captions.md still carries the old 3,325.
- "10 CLEAN THE ... islands live, 9 with D7 <= 2" -> 50 islands carry the words, 8 above 1,000 a day, 5 of them with a D7 reading all <= 2, 3 too new.
- Loading-screen rule lines "5-7 words, one emoji each" / rule 4 "5-8 words" -> 3-10 words (Rapid 3/3/9, Golf 3/3/3, Rob 4/5/10); emoji only on Golf and Rob.
- Rapid "storm 0:52 then 0:45 in round 1, round < 2 min" -> two different rounds (Team 3 is at 1/10 in f2 and 4/10 in f3), round length not derivable; "RODADA 01/100" is not the round number of the game.
- MECCHA multiplier column "7 rows, 11.0 / 1.0x / 0.1/s / 2.0x" -> 6 rows, two frames with different values (11.0 vs 8.56K top row).
- Squid push counter "0 / -1" -> "-1". Rebellion "shield 200" -> health 200, shield 0.
- "BOX PVP 33 / 18" -> 30 / 16 (33 / 19 is Piece Control 2v2); "minigame label halves retention" -> D1 -33 to -58 %, D7 -63 to -78 %.
- Rule 15 "D1 8-16 %" for minigame / roguelike / clean the / nuke -> median D1 of their islands above 1,000 a day is 20 / 19 / 11 / 16 %.
- Rule 14 "peak in 2-3 days, -90 % in 6 days" -> SNOW peak day 1, -92 % in 6 days; NUKE -80 % in 2 days; BALL HOUSE still rising.
- Rule 1 "D1 <= 12" now lists the exceptions SQUID GAME ESCAPE 17 and SQUID GAME TYCOON 22.
- Sub-format C D7 range 4-8 -> 3-8. Hud-budget names: "team modes <= 4" is RvB / Bed Wars; "pillars / party <= 3" has no party row.
- Section 11.7 "none of the no-return islands shows a version": the frames show none, but GENESIS SQUID also has a small "version 10" in its code line.

**Marked unverified or guess.** Ball House "Bedroom 33.0 %", bag "8 / 15" and the "$200" first tool price (not in f2/f3; the lowest price seen is $1,500); VIOLET "endless 2 h round"; the CLEAN THE SNOW "01:12:21" as a playtime clock; the causal link between the Rob A Bank trailer (4 weeks old) and the 25 Nov jump; blueprint rules 2 (unit length 2-12 min), 3 (<= 10 s), 5 (2-3 s title card), 6 (<= 4 % H line), 8, 11 (LTM cadence), 13 (rank persists). Not re-checked: the Q8 / Q10 web snippets (pharaohcm page, digg), the 40-player Frenzy size, the AeJyOmj9nFo "VICTORY +50 gold" frame, the MECCHA / Rob A Bank / Golf loading-screen frames other than those listed, all `[ref:trends-now.md]` citations (file not in the v3 reference list), FFS sub-scores C5.

**Conflicts with v3 references (now flagged next to the rules).** Rule 3 (<= 10 s) vs level-metrics-and-speed.md (round gap <= 15 s, a Verse round change costs about 11 s). Rule 8 (3 rows at 3 % H under the minimap) vs hud-budget.md f rule 3 (<= 4.5 % H under the minimap). Rule 7 / section 6 corrections (pill up to 4 % H, 5 % H game timer) vs hud-budget.md rules 4 and 5 (pill <= 3 %, hero numbers only for sim money and horror timer); the report says so openly in section 6, but rule 7 also says "<= 3 custom" while Rapid is counted at 4. Rule 2 (rounds 2-12 min) vs level-metrics-and-speed.md (last-one-standing rounds <= 3 min). Section 1 "roguelike: weak D1" follows platform-data.md 7, but the median D1 of those 27 islands (19 %) is above this cluster's 16 %.

**Trust: medium-high.** Numbers and HUD readings are solid after the corrections. The weak part is the blueprint timing rules (2, 3, 5), which rest on no stopwatch measurement, and the retention-by-opponent finding, which is a strong correlation across 20 islands with confounds (paid reach, licensed IP, community size) and not proof of cause.
