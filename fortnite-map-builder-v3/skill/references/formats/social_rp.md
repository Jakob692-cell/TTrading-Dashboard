# Format blueprint: Roleplay / hangout / party hubs

> **Read when:** gate 3 for this format - sections 11 (winners vs losers) and 12 (blueprint) first.
>
> Format blueprint of the v3 upgrade (research 2026-11-30, Epic API snapshot 23-29 Nov 2026). It was checked by a second agent (section "Verification" at the end). Re-check numbers you
> build on with `F island` (`F` = `python -I -X utf8 <skill>\scripts\fn_platform.py`). D1 of islands live under 7 days
> is inflated in plain 7-day means; the current script weights by players. Paths starting with `S/` point into the
> research workspace; frames: `references/frames/social_rp/` (with [[frames/social_rp/captions|captions]]); island list: [[formats/islands/social_rp]].

Snapshot 23-29 Nov 2026 [api]. 18 videos looked at (14 long or live, 4 Shorts), frames in `S/v3/frames/social_rp/`, picks
with captions in `.../picks/`. Daily curves from `S/epic/metrics.jsonl` via `S/v3/work_social/daily.py`. Sub-group
medians below are computed over the 84 rows printed in `S/v3/work_social/cluster_out.txt`: city_rp (40), party_hub
(9), hangout_mic (3), fashion (8), other (24) [api, calc]. **(Skeptic: the script prints only the 40 largest city_rp rows; there
are 67 city_rp islands >= 1,000 players a day (111 in the whole cluster), so "city_rp 40" is the top 40 (>= 1,857 a day), not all.
Header stats for all 67: D1 20.7 / D7 7, 1.31 sessions, 33.6 min, D1 >= 30 in 17, D1 <= 12 in 18. Rows marked "full" below were
recomputed by the skeptic over all 111 islands, `S/v3/work_skeptic_social/full_out.txt`.)**

**The cluster is three formats under one tag, and they behave oppositely:**

| sub-format | n | median D1 / D7 | sessions/day | min/player/day | D1 >= 30 | D1 <= 12 |
|---|---:|---|---:|---:|---:|---:|
| Party hub ("<name> PARTY", Party Royale remakes) | 9 | 42 / 27 | 2.83 | 63 | 9 of 9 | 0 |
| Proximity-voice hangout (MIC UP, MEET UP, FUN PARTY) | 3 | 38 / 24 | 2.44 | 50 | 3 of 3 | 0 |
| Town / hood with a regular crowd ("Hood", "Town", Arabic-titled towns) | 5 hood/town (set not named: unverified); 4 Arabic (BZM, RESPECT, Grand City, BANK CITY: verified) | 43 / 30 (unverified; Hood, Hood 2, BZM, RESPECT, Grand City give 43 / 27); 41.5 / 23.5 (verified) | 2.61; 2.46 | 65; 57 | 4 of 5; 4 of 4 | 1 (unverified: no named member is <= 12); 0 |
| City RP titled with a trend word (Miami, GTA, Spider, Brookhaven, Palm, Lite, Los) | 10 | 8.5 / 2 | 1.19 | 20 | 0 of 10 | 9 of 10 |
| All city RP (top 40 by players; all 67: 20.7 / 7, 1.31, 33.6 min, D1 >= 30 in 17, <= 12 in 18) | 40 | 21.5 / 7 | 1.34 | 33 | 9 | 13 |
| Fashion show | 8 | 24 / 8 | 1.53 | 33 | 1 | 0 |
| Any island in the cluster with >= 2.0 sessions/day (84 rows; **full 111: 28 islands, 43 / 27, 2.84, 65 min, 28 of 28, 0**) | 24 | 42 / 27 | 2.90 | 65 | 24 of 24 | 0 |
| Any island in the cluster with < 1.3 sessions/day (84 rows; **full 111: 42 islands, 12 / 3, 1.2, 25.5 min, 0 of 42, 22 <= 12**) | 27 | 11 / 2.5 | 1.21 | 23 | 0 of 27 | 17 |

[api, calc over cluster_out.txt]

---

## 0 Answers to the lead's questions (short, each with its evidence tag)

1. **What are the "<name> PARTY" maps?** Party Royale remakes under a creator brand, not streamer channels. The
   official listing of 7112-8777-0902 is "LYADOLL PARTY ROYALE" by lymt3: a no-weapons space to dance, chat and hang
   out, "a version of Party Royale", ~53-56K followers, posts about Christmas / New Year / Valentine live events and
   a "fan favorites return" update [web:fortnite.com/@lymt3/7112-8777-0902]. MELAAD's sister island is "Melaad Party
   Royale 2.0" by vvm [web:fortnite.com/@vvm/9765-5646-4955] (skeptic: the API creator code of MELAAD PARTY is vvn, not vvm; web handle unverified). Streamers do live in them (MegaGamerDude's "LyaDoll's
   Party Royale LIVESTREAM Part 179", 5 h) [yt:7o-d-blLAAQ title], but the retention comes from a **status layer**:
   floating rank titles over heads (ELITE, POPULAR, OFFICIAL, CONFIRMED) with a % bar to the next title, a profile
   card with Score, Streaks, Playtime in minutes and Likes plus a LIKE button, two currencies [yt:7o-d-blLAAQ f1,f2],
   [yt:_pmSg-FXIzo f1-f3], [yt:v_fU1F8cDE4 f1-f3], gadgets ("become big or small", "super powers")
   [yt:Yx795HWg2hE title], [yt:XRThClmYqaU title] and seasonal re-skins (Halloween "SPOOKY 2026") [yt:v_fU1F8cDE4].
   Traffic is flat (LYADOLL 18.6-24.7K every day, MELAAD 11.7-13.6K) with D1 44-52 % every single day [api daily]:
   no spike, a regular crowd. Epic's own Party Royale playlist does the same: 15,296 a day, 3.11 sessions, D1 39 / D7 25 [api].
2. **What do players do in MIC UP?** Walk around a bright park and talk to strangers by proximity voice. Seen:
   dance floor under a "DANCE ZONE" sign, Ferris wheel, porta-potties, a playtime-points counter (3,516 -> 3,525),
   level 190 "44,280 XP TO LVL 191" banner, 14-16 players on the server, own quickbar = one hand/emote slot, no weapon [yt:mgrmpviiqDs
   f1,f3]; (skeptic: "only melee" is not shown: another player in f3 appears to hold a rifle-like item; the clock-icon counter 3,516 -> 3,525 is called "playtime points" by inference (guess), the icon is a clock and the label is not readable); donation stands ("DONATE", "EDIT STAND"), a floor-sized tic-tac-toe board ("Not your turn!") and
   porta-potties as props for bits [yt:HU6KXLW7mJ4 f1-f3]. Short sessions (15.4 min) but **4.36 sessions a day**, 67 min a
   day, D1 42 / D7 25 [api]. The clips are voice-chat moments, not gameplay [yt:4Ic0srF3uSQ thumb, f1].
3. **What do players do in The Hood (D1 40 / D7 27)?** A GTA-style hood where you buy properties, change outfits, form
   a gang and race [web:sportskeeda the-hood]. In play: 18-19 players (session row: 19 in f1, 18 in f2), vending machines with a "500" price (what they sell is not readable: unverified), cash
   counter 171.4K, two **server event clocks** - "HUGE CASH REWARD IN 18m / 20m / 08m" and "NEXT BOUNTY IN 12m02s /
   01m35s" -, a "Playtime (mins) 251-261" counter and level 1/100, native elimination feed ("knocked out ... with a
   shotgun") [yt:89AWmucfTtY f1-f3, 6 months old]. The creator's own Shorts show an admin system: tagged ADMIN
   players jail exploiters for 5 min in a prison, an "admin remote" item [yt:iIu7vkshym8 f1,f2], [yt:Vh2ioD0zohg title].
   So: PvP hood with a community police layer and event clocks every ~20 min (guess on the interval: counters seen
   between 8 and 20 min).
4. **Why do the new city maps not retain?** They are bought traffic for a GTA-6 fantasy, then a solo robbery grind.
   - The traffic is a spike from the thumbnail promise: Palm Crime City 177K on Mon 23 Nov -> 43K Thu -> 80-88K at the
     weekend, D1 6-11 % on every day; Miami Drive City 3K -> 159K (Fri 27) -> 42K (Sun), D1 9-11 % [api daily]. Thumbnails
     sell "¿GTA 6 EN FORTNITE?" and "Robbing a Bank in Fortnite | GTA 6" [yt:u9LfMCYwR4k thumb], [yt:99jqrUnOBqM thumb].
   - The loop: pick Flamingos / Gators / Police, rob ATMs, stores, jewellers and the bank, police catch the wanted;
     more stars = bigger bonus [yt:u9LfMCYwR4k f1 loading screen]. Robbery targets sit on cooldowns (MIAMI RESERVE
     6:21, DIAMONDS 1:56, GRAND BANK done) and an ATM pays $1.2K-2.5K [yt:SDregiSqO7M f1,f2]. Between targets the player
     drives through a big empty city.
   - What they lack versus the retaining towns: no regular crowd and no reason to be seen. 10 trend-titled city maps:
     median D1 8.5 %, 1.19 sessions; hood / town titles: D1 43 %, 2.61 sessions [api, calc]. Same verbs (drive, rob,
     shoot), different social frame (section 11).
5. **What is Aetheria (95K, 67 min, D1 18)?** Not a roleplay map: a full open-world action RPG by CooliSushi, up to 6
   players, quests from NPCs, unlocking regions, goblins / crabs / dragons, melee and musket weapons, XP spent on weapon
   upgrades, hidden chests, fast travel [web:igeeksblog aetheria]. Screen: quest tracker, server boss events with
   59-minute timers ("Defeat the Ice Dragon! 59:32", "Defeat the Slime Knights! 28:08"), tier merging, 100-slot bag,
   4 currencies, levels 53-99 seen [yt:WLGmW47TxXo thumb, f1-f3], [yt:SXWeIoDjxI4 f1,f2], loot shower "+100,000 XP,
   +100,000 SP, +2 Super Dragon Scale, +50 Merge Orb" on a boss kill [yt:ZIN3rXqFRME f1-f3]. Its week is one exposure
   spike: 5.4K / 8.4K a day -> **230K and 314K on 25-26 Nov** -> 26-44K; D1 fell to 5-7 % on the spike cohort, 20-28 %
   otherwise [api daily]. SypherPK and Replays Shorts exploring it appeared in that window [yt:As7Yoc0kqS0 title],
   [yt:6ZKDkekAdTw title] (link to the spike = guess). The 95K weekly average is that spike, not its steady state.
   Belongs in an RPG / PvE study, not in this format.
6. **Server size.** Party hubs 15-20+ players in one plaza view [yt:_pmSg-FXIzo f3]; MIC UP 14-16 on the counter
   [yt:mgrmpviiqDs f1,f3]; The Hood 16-18 [yt:89AWmucfTtY f1]; Palm Crime City 22 on the minimap counter
   [yt:uisoq7gYXQA thumb]; Aetheria 6 [web:igeeksblog]; another crime-city map advertises 48 [web:sportskeeda crime city].
   Published maximum per island: not found.
7. **First minute.** Not measured. Palm Crime City puts its whole rulebook on the loading screen in 3 lines
   [yt:u9LfMCYwR4k f1]; hubs show nothing - you spawn among people.
8. **What the player does every 30 seconds.** Hub / hangout: walk up to someone, talk or emote, check a title or like a
   profile (guess from frames). City: drive to the next robbery target, hold interact, collect cash, flee stars (guess
   from frames).

## 1 One sentence - what the player does, in a player's own words (max 20 words), and the title pattern of the leaders

**Hub / hangout:** "I hang out with people, dance, talk on mic and show off my title." (13 words)
**City:** "I rob ATMs and the bank, cops chase me, I buy cars." (11 words)

Title patterns:
- Retaining hubs: `<BRAND> PARTY` (LYADOLL PARTY, MELAAD PARTY, FLAKEZC PARTY), `PARTY ROYAL(E) <tag>`, or the feature as
  the name: `MIC UP 🎤 PROXIMITY CHAT`, `MEET UP - PROXIMITY CHAT RP 📞` [api]. 14 islands with "party" in the title and
  >= 2 sessions a day: median D1 44.5 / D7 28, all 14 with D1 >= 30 [calc].
- Retaining towns: a place name with an identity: `The Hood`, `BZM TOWN 🌟 بزم تاون`, `RESPECT TOWN⭐ريسبكت تاون`,
  `Grand City⭐قراند سيتي`, `🚓 BANK CITY 🏙️ سيتي بنك 🚨` [api].
- Traffic leaders: `<trend place> <CRIME|DRIVE> CITY` + emoji: PALM CRIME CITY 🌴, MIAMI DRIVE CITY, SPIDER CITY RP,
  LOS DRIVE 🚗, "RP CITY LIFE 🌴 MIAMI DRIVE cars hood" (keyword-stuffed) [api].

## 2 Reference islands

| code | title | creator | players/day | min/player/day | min/session | sessions/day | D1 | D7 | growth vs platform |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| 7112-8777-0902 | **LYADOLL PARTY** ★ | lymt3 | 21,640 | 63.4 | 21.7 | 2.93 | 48 | 36 | x0.9 |
| 9862-4661-6699 | MELAAD PARTY | vvn | 13,042 | 83.9 | 20.7 | 4.06 | 47 | 27 | x0.8 |
| 1544-8878-6118 | FLAKEZC PARTY | flakezc | 4,350 | 74.3 | 25.6 | 2.92 | 51 | 32 | x1.0 |
| playlist_papaya | Party Royale (Epic) | epic | 15,296 | 44.8 | 14.4 | 3.11 | 39 | 25 | x0.9 |
| 6462-6469-4435 | **MIC UP 🎤 PROXIMITY CHAT** ★ | hasmatix | 42,409 | 66.8 | 15.4 | 4.36 | 42 | 25 | x0.9 |
| 3527-4959-6539 | MEET UP - PROXIMITY CHAT RP 📞 | redupper | 10,903 | 49.7 | 20.3 | 2.44 | 37 | 22 | x0.9 |
| 7314-4269-5911 | **The Hood** ★ | funteam | 19,041 | 66.2 | 25.4 | 2.61 | 40 | 27 | x0.8 |
| 6274-5849-1460 | The Hood 2 | funteam | 2,566 | 65.4 | 27.6 | 2.38 | 46 | 33 | x0.9 |
| 5791-2777-2631 | BZM TOWN 🌟 بزم تاون | bzm | 4,078 | 88.8 | 21.9 | 4.07 | 53 | 36 | x0.8 |
| 0324-6525-3171 | RESPECT TOWN⭐ريسبكت تاون | k66 | 5,545 | 65.1 | 21.5 | 3.03 | 43 | 25 | x0.8 |
| 8352-7392-6528 | 🚓 BANK CITY 🏙️ سيتي بنك 🚨 | bdd | 21,566 | 40.9 | 25.3 | 1.62 | 31 | 15 | x1.0 |
| 6246-3089-1172 | DRIVE CITY RP | cr1pzzy | 14,689 | 40.3 | 26.9 | 1.51 | 30 | 17 | x1.1 |
| 9909-6421-7669 | CASH CITY | johnnyblueprint | 63,080 | 45.0 | 29.9 | 1.50 | 27 | 11 | x0.8 |
| 6681-4393-8409 | Party Murder 4Fun (murder mystery, mis-sorted) | 2aga | 3,242 | 88.1 | 20.9 | 4.22 | 59 | 49 | x0.8 |
| 6032-4340-0635 | 🎧 Tuff's Club 🎧 | tuff-y | 3,785 | 65.2 | 31.0 | 2.10 | 43 | 31 | x0.9 |
| 3589-2124-6433 | 50 FASHION SHOW | post | 16,856 | 37.9 | 20.1 | 1.90 | 24 | 8 | x1.0 |
| 3464-9260-4988 | Glow Up [FASHION] | ripsti | 11,039 | 31.6 | 22.7 | 1.34 | 19 | 5 | x0.4 |
| 3718-3079-9939 | PALM CRIME CITY 🌴 | cre8tfun | 80,702 | 19.9 | 14.8 | 1.32 | 9 | 1 | x0.5 |
| 3269-7734-9649 | MIAMI DRIVE CITY | cortexmap | 68,902 | 25.2 | 20.7 | 1.22 | 11 | - | x3.5 |
| 3290-5970-5104 | Bus Driver RP 2.0🌲 | shaggypotato | 28,379 | 26.8 | 23.0 | 1.21 | 12 | 2 | x28.1 |
| 2845-9972-7063 | SPIDER CITY RP | vraze | 9,150 | 21.2 | 20.4 | 1.14 | 5 | 2 | x330 |
| 6767-2509-0998 | LITE CITY RP | 1musd | 7,112 | 20.6 | 17.3 | 1.14 | 0 | - | new (2 days) |
| 6119-4459-9074 | RP CITY LIFE 🌴 MIAMI DRIVE cars hood | kingtsk | 3,848 | 10.4 | 8.9 | 1.11 | 2 | - | new (4 days) |
| 2326-7423-2849 | city spider world 2 | sucio77 | 8,501 | 14.5 | 12.0 | 1.20 | 7 | 1 | x0.5 |
| 9711-2456-0459 | LOS DRIVE 🚗 | dialgia | 7,796 | 22.9 | 19.6 | 1.17 | 10 | 2 | x0.9 |
| 0960-0671-7810 | MIMIC PARTY (music minigame, not a hub) | yupyt | 7,269 | 12.6 | 11.3 | 1.11 | 7 | 1 | x1.1 |
| 2921-3975-6904 | Brookhaven 🏡RP in Fortnite | mvulo | 5,609 | 19.9 | 16.9 | 1.18 | 8 | 2 | x1.2 |
| 1314-6986-8879 | Aetheria (RPG, not this format) | coolisushi | 94,821 | 66.6 | 28.2 | 1.21 | 20 | 16 | x0.3 |

[api]; creators from `S/epic/islands.jsonl`. Note: Miami City Life VI (0159-5650-6135) shows D7 50 with D1 9 and 12 min a
day: a tiny-cohort artefact, not a retainer - ignore it.

**Study first (★):**
1. **LYADOLL PARTY** - the cleanest proof that a status layer (titles, likes, playtime, profile card) on a weaponless hub
   gives D1 48 / D7 36 at 21K a day with flat traffic. It is the template the skill can build natively.
2. **MIC UP** - the minimum: one native setting (proximity voice) + a bright prop park + a playtime counter = 4.36
   sessions a day and the second-largest audience in the cluster. Shows how little HUD a hub needs (2 groups).
3. **The Hood** - how a city keeps people where Palm / Miami do not: a hood-sized map, event clocks every ~20 min, a
   playtime number, admins and tags; same crime verbs, D1 40 / D7 27.

## 3 First 60 seconds

Timings not measured; beats from frames only.

- **Lobby / loading:** Palm Crime City shows creator, title and 3 rule lines (pick a side, rob, police) over sunset key art
  with 5 stars while "CONNECTING..." runs [yt:u9LfMCYwR4k f1], [yt:uisoq7gYXQA f1,f3]. Hub loading screens: not seen.
- **First screen in a hub:** you spawn in a plaza with 10-20 other players already dancing and talking; the island's
  pill/logo at the top-centre and your own player card are the only custom UI [yt:7o-d-blLAAQ f2], [yt:_pmSg-FXIzo f2],
  [yt:mgrmpviiqDs f3]. First real action = walking to a person or hearing a voice: (guess) <= 5 s.
- **First screen in a city:** native team list (6 names) top-left, mission panel "Armate - get a weapon at the ranger shop
  (pistol free)" / "Take Down the Gators" [yt:u9LfMCYwR4k f3], [yt:uisoq7gYXQA thumb]. The first mission sends you to a
  shop, then to a target. First robbery or shot: (guess) 30-90 s, after a drive.
- **Aetheria:** the first quests read "Speak to the mining instructor" / "Defeat 10 Punks in Grasslands" [yt:SXWeIoDjxI4 f2].

## 4 Core loop and rules

| | Party hub | Proximity hangout | Town / hood (retaining) | Trend city (no return) |
|---|---|---|---|---|
| Verbs | walk, emote, dance, voice / text chat (double-tap chat prompt seen), like a profile, use a gadget (size change, powers) [yt:_pmSg-FXIzo f2], [yt:7o-d-blLAAQ f1] | walk, talk by proximity voice, emote, play prop bits (tic-tac-toe floor, donate stand, porta-potty) [yt:HU6KXLW7mJ4] | drive, shoot, buy at vending machines, gang up, get jailed by admins [yt:89AWmucfTtY], [yt:iIu7vkshym8] | drive, hold interact to rob ATM / store / bank, shoot police or gang, buy cars via phone [yt:SDregiSqO7M], [yt:XqnkINTREgo f1] |
| Loop length | none; status ticks with playtime (OFFICIAL 80 %, CONFIRMED 34 % bars) | none; points tick with playtime | event clocks: cash reward and bounty every ~8-20 min (guess from counters) | target cooldowns 2-6 min (seen 6:21, 3:19, 1:56) [yt:SDregiSqO7M f1,f2] |
| Win condition | none - rank title, likes, popularity | none | none; cash, bounty, gang | none; money, level ("MADE PLAYER" lvl 17, REP 85/300) |
| Respawn | n/a | n/a | yes, PvP (time not measured) | yes; wanted stars decay over time ("Escapa") [yt:u9LfMCYwR4k f2] |
| What keeps weak players in | nothing to lose; status grows with minutes played | nothing to lose | jail / admins remove griefers; event clocks reset the field | nothing - a new player meets armed veterans and cops |
| How rules are learned | not needed | not needed | by watching others (guess) | loading screen + mission panel |

## 5 Layout and look

- **Party hub:** one compact town square or boardwalk: plaza, beach, shop fronts, waterfall, a "SECRET ROOMS" sign, an
  in-world leaderboard board, many props per metre [yt:7o-d-blLAAQ f1], [yt:_pmSg-FXIzo f3]. Size (guess): 8-12 x 8-12
  tiles (40-60 m across) for the main plaza, because 15-20 players fit in one third-person view. Palette (LYADOLL night
  frame): #403d60 slate, #15193b night blue, #731e2d red titles, pink hearts; day frame: #b5967f / #9e917b warm paving,
  pink blossoms, cyan water [calc from frames]. Seasonal re-dress (pumpkins, purple fog, "SPOOKY 2026") [yt:v_fU1F8cDE4].
- **Hangout (MIC UP):** flat open lawn with landmarks spaced out: Ferris wheel, rainbow, giant 3D letters, "DANCE ZONE"
  floor, porta-potties, pink houses and palms in another zone [yt:mgrmpviiqDs], [yt:HU6KXLW7mJ4]. Palette: grass #3d7e33,
  sky #77aaa6, light #d0d6b6, accents yellow and magenta. Low prop density, flat light, toy look.
- **Town / hood:** a few blocks of brick and apartment interiors, chequered floors, vending machines [yt:89AWmucfTtY];
  palette #80909f / #2c2838 / #4f677f (grey-blue, dusk).
- **Trend city:** a full coastal city: downtown, beach, pier, port, seaplane water, cars on every street
  [yt:SDregiSqO7M f1-f3], [yt:uisoq7gYXQA thumb]. Size (guess): 100+ tiles across (500 m+), driving is the travel.
  Palette Miami: pastel #87aeb5 teal, #b2b1b6 concrete, #2f3155 shadow, pink accents; Palm: warm #cda58a / #735038 sunset.
- **160 px thumbnail identity:** hubs - a rank word in big 3D red letters (ELITE) or a seasonal word (SPOOKY EVENT) over
  a skin [yt:7o-d-blLAAQ thumb], [yt:v_fU1F8cDE4 thumb]; city - magenta-orange sunset, palms, police car, sports car,
  "GTA 6" text (#c80a4c / #ca428b / #efce77) [yt:u9LfMCYwR4k thumb], [yt:99jqrUnOBqM thumb]; hangout - a reaction face
  plus a headset (SpongeBob meme) [yt:4Ic0srF3uSQ thumb].

## 6 HUD

Sizes are estimates from 1280x720 frames (% of screen height).

| island | element | 3x3 | size % H | native / custom | text |
|---|---|---|---:|---|---|
| MIC UP | name + code pill, magnifier | TC | ~4 | custom | "MIC UP \| 6462-6469-4435" |
| MIC UP | playtime points pill | ML | ~5 | custom | clock icon "3,525" |
| MIC UP | level banner (transient) | ML | ~4 | custom | "LVL 190 44,280 XP TO LVL 191" |
| MIC UP | player count | TR | ~2 | native | "14" |
| LYADOLL | logo pill with code (seasonal skin) | TC | ~10 | custom | "LYADOLL PARTY 7112-8777-0902" |
| LYADOLL | player card | BL | ~18 | custom | avatar, rank "OFFICIAL" 80 %, name, coins 138,160, stars 115,327 |
| LYADOLL | rank title over heads | world | ~8-12 | custom (world text) | "ELITE", "POPULAR" |
| LYADOLL | profile card (opened on interact) | C | ~55 | custom | Score, Streaks, Playtime, Likes, LIKE |
| LYADOLL | voice speaker list | MR | ~10 | native | names with speaker icons |
| LYADOLL | hand + phone item | BR | ~5 | native quickbar | - |
| The Hood | island code text | TC | ~3 | custom | "7314-4269-5911" |
| The Hood | event clocks | MR | ~17 | custom | "HUGE CASH REWARD IN 18m", "NEXT BOUNTY IN 12m02s" |
| The Hood | cash | MR | ~5 | custom | "171.4K" |
| The Hood | level + playtime | BL | ~8 | custom | "lvl 1/100", "Playtime (mins) 251" |
| The Hood | minimap + session row, elim feed, health, quickbar | TR / BL / BR | - | native | - |
| PALM CRIME CITY | map code pill | TC | ~3 | custom | "MAP CODE 3718-3079-9939" |
| PALM | money | MR | ~5 | custom | "$6,997" green |
| PALM | wanted stars + mission panel | MR | ~13 | custom | "MISION - Take Down the Gators" |
| PALM | level + team + REP bar | BC | ~7 | custom | "Lv 11 Flamingos 85/300 REP" |
| PALM | phone key hint | ML | ~2 | custom | "(Hold) Phone" |
| PALM | team list, minimap, health, quickbar | TL / TR / BL / BR | - | native | - |
| MIAMI DRIVE CITY | logo | TC | ~9 | custom | "MIAMI DRIVE CITY" |
| MIAMI | wanted stars under minimap | TR | ~4 | custom | "WANTED" |
| MIAMI | money + phone | MR | ~7 | custom | "$239,178", "PHONE" |
| MIAMI | heist cooldown list | MR | ~13 | custom | "MIAMI RESERVE 6:21 / GRAND BANK ✓ / DIAMONDS 1:56" |
| MIAMI | player card | BL | ~30 | custom | "CRIMINAL", "17 MADE PLAYER 3,411/5,000 XP", portrait, shield/health |
| MIAMI | key hints, speedometer | ML / BR | ~15 / ~15 | native | vehicle controls |
| Aetheria | quest tracker, boss event + HP bar, ability hints, 4 currencies, event toasts, XP bar, minimap, hotbar | TL, TC, ML, BL, MR, BC, TR, BR | 4-17 each | ~8 custom groups | "Defeat the Ice Dragon! 59:32" |

[yt:mgrmpviiqDs f1,f3], [yt:7o-d-blLAAQ f1,f2], [yt:89AWmucfTtY f1], [yt:uisoq7gYXQA thumb], [yt:u9LfMCYwR4k f2,f3],
[yt:SDregiSqO7M f1-f3], [yt:WLGmW47TxXo thumb, f1-f3]; Cash City from [ref:hud-budget.md (a)]: 5 groups incl. a phone
docked right (TELEPORT, TEAM, HOME, CAR, SHOP, FIRST PERSON) [yt:XqnkINTREgo f1].

Custom groups per island: MIC UP 2 (+1 transient); LYADOLL 2 persistent + world titles + 1 opened card; The Hood 4;
Palm 4-5; Miami 5; Cash City 5; Aetheria ~8. Native parts hidden: hubs hide health and minimap; cities keep everything
native and add on top.

**Against [ref:hud-budget.md] "Roleplay / hangout: 2 (hangout) to 5 (RP)":** the leaders stay inside it. Corrections:
(1) HUD load does not separate winners from losers here - Palm (4-5) and The Hood (4) are equal; the difference is the
social frame. (2) Add one element type the budget lacks: **world-space status text over players' heads** (rank title,
ADMIN tag) - it is the hub's main feedback and costs no HUD slot; count it outside the budget but cap it at one word per
player. (3) The hub player card is bigger than the budget's "player card" implies (~18 % H, two currencies + rank bar);
allow up to 18 % H bottom-left for hubs because nothing else is on screen. (4) Party hubs use a logo pill up to ~10 % H,
above the 3 % pill rule for hangouts; MIC UP keeps the 4 % pill - keep the 3-4 % rule as the default.

## 7 Speed

| measure | value | evidence |
|---|---|---|
| Time to first action | hub: you spawn among people (guess <= 5 s); city: weapon shop first, then a drive (guess 30-90 s) | frames only; not measured |
| Round length | none in hubs, hangouts, towns, cities | [yt] all |
| Between rounds | n/a | - |
| Respawn | city / hood PvP: not measured | - |
| Reward / item cadence | hub: rank bar fills with playtime (rate not measured); hangout: playtime points +9 between two frames (interval unknown); hood: server cash event and bounty every ~8-20 min (guess from clocks); city: robbery cooldowns 2-6 min, ATM pays $1.2K-2.5K; Aetheria boss events 28-60 min | [yt:mgrmpviiqDs f1,f3], [yt:89AWmucfTtY f1-f3], [yt:SDregiSqO7M f1,f2], [yt:WLGmW47TxXo] |
| Events per minute | not measured | - |
| Minutes per session / sessions per day | party hubs 20.7-25.6 / 2.9-4.1; MIC UP 15.4 / 4.36; The Hood 25.4 / 2.61; Palm 14.8 / 1.32; Miami 20.7 / 1.22; Cash City 29.9 / 1.50; Aetheria 28.2 / 1.21 | [api] |

The speed signature of the winners is not fast action but **many short visits**: 15-25 min a session, 2.6-4.4 sessions a
day. The losers have equal or shorter sessions and one visit.

Stopwatch later: join -> first other player within talking range (hub); spawn -> first robbery payout (city); rank-bar
fill rate per minute of playtime (LYADOLL); playtime-points tick (MIC UP); interval of The Hood's cash reward and bounty;
robbery cooldowns per target; time from first wanted star to arrest; how many players stand within 10 m of the spawn.

## 8 Feedback and feel

- **Hub:** the feedback is other people: a LIKE on your profile, a title over your head, voices in your ear. The rank-up
  is a big 3D word over the player (ELITE in red, POPULAR in gold with sparkles) [yt:7o-d-blLAAQ f2,f3],
  [yt:_pmSg-FXIzo f1,f3]; hearts and petal particles around high-rank players [yt:7o-d-blLAAQ f2].
- **Hangout:** voice is the whole feel; clips show captions of what strangers said ("you ugly.") [yt:4Ic0srF3uSQ f1].
- **City:** big wanted stars across the centre on a crime (4 stars, ~12 % H) [yt:u9LfMCYwR4k f2], money counter, police
  chase, a radio track name while driving ("...HING ME (URBAN RENEW...) ROCKWELL", "Stop (Double-Press)")
  [yt:XqnkINTREgo f1,f3]. Hit and elimination feedback: native.
- **Aetheria:** loot stack text "+100,000 XP / SP / coins / +2 Super Dragon Scale / +50 Merge Orb", "BOSS DEFEATED"
  [yt:ZIN3rXqFRME].
- Camera: third person everywhere; Cash City's phone offers a FIRST PERSON switch [yt:XqnkINTREgo f1]. Movement: native
  (sprint, emotes); vehicles native (speedometer, boost, handbrake hints) [yt:SDregiSqO7M f2,f3].
- Why hubs feel "fast": something is happening on screen all the time because 15-20 players stand in one view (guess);
  why cities feel slow: the drive between targets through an empty grid (guess, from the frames' empty streets).

## 9 Meta and come-back

| island | saves / ranks | quests | shop | events / schedule | where it lives |
|---|---|---|---|---|---|
| LYADOLL PARTY | rank titles with % bar, Score, Streaks, Playtime minutes, Likes, 2 currencies | not seen | not seen | Halloween, Christmas, New Year, Valentine live events; "fan favorites return"; "THE RETURN + NEW LYADOLL UPDATE" | player card BL, world titles, profile card on interact, logo re-skinned per season [web:fortnite.com/@lymt3], [yt:7o-d-blLAAQ title], [yt:v_fU1F8cDE4] |
| MIC UP | level (190 seen), playtime points | not seen | donate stands | not found | pill TC, points ML, banner [yt:mgrmpviiqDs], [yt:HU6KXLW7mJ4] |
| The Hood | level 1/100, playtime minutes, cash, properties | not seen | vending machines (500) | cash reward and bounty clocks; versions ("The Hood V7 update") | MR clocks, BL panel, world machines [yt:89AWmucfTtY], [web:communities.epicgames.com the-hood-v7-update] |
| Palm Crime City | level + REP per faction, money | mission panel | gun shop, phone | stars decay | MR, BC [yt:u9LfMCYwR4k] |
| Miami Drive City | level + XP rank names ("MADE PLAYER"), money | heist list | phone | heist cooldowns | MR, BL [yt:SDregiSqO7M] |
| Cash City | role (REBEL seen; CRIMINAL is the Miami label, not seen at Cash City), power | not seen | phone SHOP, CAR, HOME, TELEPORT | not found | phone right [yt:XqnkINTREgo f1] |
| Aetheria | levels, tiers, merge, 100-slot bag, 4 currencies | quest log + markers | upgrade / merge menus | server boss events 28-60 min | full ring [yt:WLGmW47TxXo] |

Monetization seen: The Hood's official rating lists in-game purchases [web:sportskeeda the-hood]; nothing else seen.
Update rhythm: version numbers in titles (Bus Driver RP **2.0**, The Hood **2**, Miami City Life **VI**, PARTY SKYE **2**)
[api]; LYADOLL posts per holiday [web].

## 10 How it gets clipped

| format | example | views | notes |
|---|---|---:|---|
| Hangout voice-chat Shorts | "Your duo never mutes" (20K), "Bro had no mic and tried to warn me💀" (18K), "did you know this about Mic Up!?" (6.1K) | 6-20K | word-by-word captions, island pill with code visible at top [yt:HU6KXLW7mJ4 f2,f3]; long videos "THESE MIC UP MOMENTS ARE CRAZY" (371) with SpongeBob + headset thumbnails [yt:4Ic0srF3uSQ] |
| Creator's own Shorts about features | "He Got The Admin Remote in The Hood…" 14K, "We Added a NEW Admin System to The Hood" 12K | 12-14K | vertical crop of live play, code text visible top-right of the crop (iIu7 f1,f2) / top-centre (HU6K f2), subtitles [yt:Vh2ioD0zohg], [yt:iIu7vkshym8] |
| Hub livestreams | MegaGamerDude "LyaDoll's Party Royale LIVESTREAM Part 179", 5 h | 371 | serial streams (part 154 two months earlier) [yt:7o-d-blLAAQ], [yt:I_ijx5Ti0Hk] |
| Hub feature Shorts | "How To Become Big or Small In LyaDoll's Party Royale" | 369 | letterboxed landscape in a 9:16 frame [yt:Yx795HWg2hE] |
| City "GTA 6 in Fortnite" | "All your friends are playing GTA 6..." 7.2K, "5 things to do in the GTA 6 map" 3.2K, long videos 25-210 | 0.03-7K | thumbnails promise GTA 6; small channels; code visible as a "MAP CODE" pill in Palm's HUD [yt:sw1jtyGmqx8], [yt:Q6LKBfztKO8], [yt:u9LfMCYwR4k] |
| Aetheria | big creator Shorts ("SypherPK Can't Believe This Is Fortnite", 2.9K; "*NEW* Fortnite 2 Map is CRAZY!", 18K); boss-loot Shorts 4.4K | 3-18K | [yt:6ZKDkekAdTw], [yt:jlSEub5qDd0], [yt:ZIN3rXqFRME] |

Pattern: hubs are clipped as **people moments** (what someone said or did), not as gameplay; the code is visible because
the pill sits top-centre. City maps are clipped as a **trend promise** (GTA 6) by small channels - which fits their spike
-then-drop curves.

## 11 Winners vs losers inside the cluster

1. **Sessions per day decides everything.** All 24 islands in the cluster with >= 2.0 sessions a day have D1 >= 30
   (median 42 / 27); none of the 27 under 1.3 sessions does (median 11 / 2.5) [calc] (skeptic: over all 111 islands >= 1,000 players it is 28 of 28 and 0 of 42, medians 43 / 27 and 12 / 3 [api full_out]; this is a correlation: sessions per day is also a retention outcome, not only a design lever (guess on direction)). Hubs, hangouts and towns live at
   2.4-4.4; trend cities at 1.1-1.3. A hub is a place you drop into several times a day for 15-25 minutes.
2. **A regular crowd beats a trend word.** Ten city maps with a trend word in the title (Miami, GTA, Spider, Brookhaven,
   Palm, Lite, Los): median D1 8.5, 9 of 10 in the no-return band. Five hood / town titles: median D1 43 / D7 30
   [calc] (skeptic: set not named; Hood, Hood 2, BZM, RESPECT, Grand City give D7 27, and a further hood-titled island, CRIMINAL HOOD RP, sits at D1 46 with >= 2 sessions [api full_out]). The four Arabic-titled towns (BZM TOWN 53/36, RESPECT TOWN 43/25, Grand City 40/22, BANK CITY 31/15)
   [api] are community servers with the same crime-and-car verbs as Palm Crime City - (guess) the crowd knows each other.
3. **Status visible to others is the retaining meta (skeptic: only partly supported; LYADOLL shows others' status, but MIC UP's level banner and points pill and The Hood's level / playtime panel are own-HUD only [yt:mgrmpviiqDs f1,f3], [yt:89AWmucfTtY f1,f2], so two of the three "retainers" have private counters like the losers; only ADMIN tags (Hood) and LYADOLL titles / cards are visible to others; causality is a guess).** LYADOLL: titles over heads, likes, playtime minutes, streaks
   [yt:7o-d-blLAAQ f1]; The Hood: ADMIN tags, jail, playtime minutes [yt:iIu7vkshym8], [yt:89AWmucfTtY]; MIC UP: level 190
   banner and playtime points [yt:mgrmpviiqDs]. The losers' progress (REP, XP rank "MADE PLAYER", money) is private:
   seen only on your own HUD [yt:uisoq7gYXQA], [yt:SDregiSqO7M].
4. **Playtime itself is the currency in the winners.** Points, minutes and rank bars that grow just by being there (MIC
   UP clock pill, LYADOLL playtime 5,851 min, The Hood "Playtime (mins)") [yt]. The losers pay for actions (rob, drive),
   so an idle or social minute earns nothing.
5. **Event clocks bring people back at the same time.** The Hood's "HUGE CASH REWARD IN" / "NEXT BOUNTY IN" every
   ~8-20 min [yt:89AWmucfTtY]; LYADOLL's holiday live events [web]. Palm and Miami have per-target cooldowns (private
   timers) instead of server moments.
6. **Compact beats big.** Hub plazas show 15-20 players in one view [yt:_pmSg-FXIzo f3]; trend cities spread ~22 players
   over a whole coastal city [yt:uisoq7gYXQA], [yt:SDregiSqO7M f3] - (guess) a new player sees nobody to talk to.
7. **Moderation keeps weak players in.** The Hood added admins who jail exploiters for 5 min [yt:iIu7vkshym8]; the
   weaponless hubs remove the problem (no weapons [web:@lymt3]). Trend cities drop new players among armed veterans and
   cops (guess from the free-for-all faction setup [yt:u9LfMCYwR4k f1]).
8. **Traffic curve tells you which you built.** Retainers: flat daily players (LYADOLL 18.6-24.7K, MIC UP 36-49K, The Hood
   16-21K). No-return: a spike and decay (Palm 177K -> 43K; Miami 3K -> 159K -> 42K; Spider City 70 -> 47K in two days;
   Bus Driver RP 724 -> 88K in seven days, D1 7-13 all week) [api daily].
9. **Fashion is the middle.** 50 FASHION SHOW 24 / 8, Glow Up 19 / 5 (fading x0.4) [api]: a round-based contest without
   a persistent status layer - between hubs and cities. (Inference: fashion show = party minigame, judge it with
   `party_arcade`.)
10. **What the failed variants added or removed:** they added a big map, cars, a phone, factions, a mission panel and an
   economy (5 custom HUD groups at Miami) and removed the crowd, the visible status and the playtime reward. MIMIC PARTY
   (7 / 1) took the word "PARTY" but is a music minigame, not a hub - the word alone does nothing [api].

## 12 Blueprint for the skill

### (a) Rules
1. Build this format as a **hub with a status layer**, not as a city: target >= 2.5 sessions a day and 15-25 min
   sessions (winners 2.4-4.4 / 15-26 min [api]).
2. One plaza where **>= 10 players are in view** from the spawn: main square 40-60 m across (guess), every landmark
   within 30 s walk (guess). (Skeptic: evidence is LYADOLL f3 only (15-20 in view); the MIC UP frames, the 42K-a-day hangout, show 3-6 players in view at 14-16 on the server on a large open lawn [yt:mgrmpviiqDs f1,f3], so "compact" is not required for hangouts. 5.12 m tile: 8-12 tiles = 41-61 m [ref:level-metrics-and-speed.md 1.1].)
3. Turn on proximity voice (Island Settings, Attenuate Voice, full volume to 5 m [ref:fortnite-fit.md 1.5]) and text chat;
   no weapons in the hub.
4. **Playtime is the first currency**: a points / minutes counter that grows every minute online (MIC UP, LYADOLL,
   The Hood all show one [yt]). (Skeptic: the existence of a counter is seen (MIC UP 3,516 -> 3,525, Hood "Playtime (mins)" 249 -> 251 across two frames); that it pays out or drives return is a guess, and the MIC UP counter being playtime is an inference from a clock icon.)
5. **Status must be visible to others**: one rank word over each player's head (3-5 tiers, % bar on the own card), plus a
   profile card with playtime, likes and a LIKE button opened by interact. (Skeptic conflicts: [ref:hud-native.md] says Stat Creator levels are numbers and tier names are probably not native (Verse / User Widget needed); the ~55 % H centre card clashes with the owner's "no big centre popups" [ref:hud-native.md, owner-preferences §4], tolerable only because the player opens it; [ref:fortnite-fit.md 6.2] C3 = 0 for "player names / live text in the world", so a per-player overhead word needs a score check. Observed tiers: ELITE, POPULAR, OFFICIAL, CONFIRMED; their order and thresholds are not seen.)
6. Players give each other something every minute: like, emote, gift or vote (LYADOLL likes [yt:7o-d-blLAAQ f1]). (guess: "every minute" is not measured; only the like button and card are seen)
7. HUD (**conflict: [ref:hud-budget.md] pill <= 3 % H and <= 20 % W, hangout <= 3 persistent groups, logo only for sims; the report's 4 % / 10 % values are observed exceptions (MIC UP pill ~5 % H in f3, LYADOLL logo ~10 % H), the reference default stays 3 %**): name + code pill top-centre <= 4 % H; own player card bottom-left <= 18 % H; nothing else persistent; hide health
   and minimap (MIC UP 2 groups [yt]).
8. Add 3-6 prop activities on the plaza edge that need 2 people (floor tic-tac-toe, dance floor, donate stand, photo spot)
   [yt:HU6KXLW7mJ4].
9. One **server moment** on a clock every 15-20 min (cash drop, title raffle, dance-off), shown as one countdown
   (The Hood ~8-20 min [yt:89AWmucfTtY]). (guess: the interval; the clocks read 20m/18m and 14m08s/12m02s two minutes apart (session clock 143:04 -> 145:10), so they tick in real time, but the reset interval is not seen. [ref:hud-native.md] puts one event timer top-centre via the Timer device; The Hood draws two at the right edge, ~17 % H.)
10. Re-skin the hub for every holiday and say so in the title or logo (LYADOLL: Halloween, Christmas, New Year, Valentine
    [web]).
11. If the brief insists on a city: keep it to a few blocks (guess <= 30 x 30 tiles), add playtime currency, a visible
    rank tag, an event clock and moderation (admin / jail) - The Hood pattern, D1 40.
12. Title = brand + format word ("<NAME> PARTY", "<NAME> TOWN", "MIC UP 🎤 PROXIMITY CHAT"); 14 "party" hubs with >= 2
    sessions: D1 >= 30 in all [calc]. (Skeptic: the 14 are titles containing "party" with >= 2 sessions and include Epic's Party Royale, two murder-mystery islands (Party Murder 4Fun, EMP Party Murder) and PARTY SKYE 2 (tags fashion / tycoon); the creator-brand hubs are about 8 (LYADOLL, MELAAD, FLAKEZC x2, Vibe, CAS, MQ7, TeVo), all D1 >= 35. The title word is not shown to cause retention (guess).)
13. Gadgets (size change, small powers, emotes) are rewards for rank, not the loop [yt:Yx795HWg2hE title].

### (b) NEVER
1. Never sell a city map with a trend word as its hook (GTA 6, Miami, Spider, Brookhaven): 9 of 10 such titles sit at
   D1 <= 12 [calc].
2. Never build a big empty city where players cannot see each other from the spawn.
3. Never give a hub weapons or a free-for-all; never let new players spawn among armed veterans.
4. Never make progress private (money, REP, XP only on the own HUD) - show it over heads or on profile cards.
5. Never pay only for actions; idle social minutes must earn.
6. Never put more than 5 custom HUD groups in a city or more than 2 persistent ones in a hub.
7. Never fill this format with a mission chain or quest log (Palm's mission panel, Aetheria's tracker belong to other formats).
8. Never call a minigame a "PARTY" (MIMIC PARTY 7 / 1 [api]).

### (c) "One new word" slots
- **Can change:** the place and theme (beach club, school, space station, winter cabin), the gadget set, the prop
  activities, the rank names, the holiday dress, the brand name in the title.
- **Must keep:** compact plaza, voice + chat, no weapons in the hub, playtime currency, visible rank word, profile with
  likes, 1 server moment every 15-20 min, 2-group HUD.

### (d) Pitches
- Pass: "A rooftop night club where every minute online raises your title, players like each other's outfits and a
  dance-off starts every 15 minutes." (status + playtime + clock)
- Pass: "A winter cabin hangout with proximity chat, a skating rink and snowball tic-tac-toe; your playtime badge
  floats over your head." (hangout + visible status)
- Fail: "GTA 6 in Fortnite: a huge Miami city with banks to rob, cops and cars." - the Palm / Miami pattern: trend word,
  big map, private progress; 1.2 sessions, D1 9-11 [api].

## 13 Fortnite fit

- **Native verbs and systems that carry the loop:** walking, emotes, proximity voice (Island Settings Voice Chat,
  Attenuate Voice [ref:fortnite-fit.md 1.5]), text chat, native vehicles for cities, native weapons and elim feed for hoods,
  matchmaking / backfill for a drop-in server, per-player persistence.
- **Devices / Verse on top:** playtime counter and rank tiers (Verse + persistence, or Tracker / Accolades per
  [ref:hud-native.md]); world text over heads (Verse; [ref:roblox-method.md P8] names Player Marker (Marker Text <= 24 chars) and name boards as candidates, [ref:hud-native.md] notes Billboard text as hidden / misplaced in the owner's tests; what LYADOLL uses is still not established);
  profile card + likes (Verse UI); event clock (Timer device or Verse); prop games (Trigger, Button, Conditional Button);
  admin jail (Verse + Teleporter + Barrier).
- **Fit scores [ref:fortnite-fit.md 6.2]:**
  - Proximity hangout (MIC UP type): C1 2 (talk by proximity voice), C2 2, C3 2, C4 2, C5 1 = **FFS 9/10**.
  - Party hub with status layer (LYADOLL type): C1 2, C2 1 (one custom system: rank + likes), C3 2, C4 2, C5 1 =
    **FFS 8/10** - cost: one Verse status system and a profile card. (Skeptic: C2 = 1 is generous: rank + likes + two currencies + gadgets + event is 2+ systems per the C2 text, which gives 0 and FFS 7; and C3 = 2 conflicts with the C3 = 0 clause on live text over players; treat 8 as an upper bound.)
  - Hood with clocks (The Hood type): C1 3 (native combat), C2 1 (cash + clocks package), C3 1 (persistent clocks / cash
    panel), C4 2, C5 1 = **FFS 8/10**.
  - Trend city RP (Palm / Miami type): C1 2 (drive + interact), C2 0 (economy, wanted system, phone, factions = 2+
    systems), C3 1, C4 1 (whole city > 5,000 actors, guess), C5 1 = **FFS 5/10** - fits poorly and retains poorly.
  - Aetheria-type RPG: C1 2 (custom abilities on native weapons), C2 0, C3 0-1, C4 1, C5 1 = **FFS 4-5/10**.

## 14 Gaps

- No first-minute timings, no rank-bar or points rates, no event intervals measured (only clock readings).
- No video of MELAAD PARTY, BZM / RESPECT TOWN, SPIDER CITY RP or Bus Driver RP 2.0 found; Hood footage is 6 months old.
- Island descriptions for Palm Crime City, Miami Drive City, Cash City and MIC UP not reachable (search returned only
  creator pages); server maximums not published.
- Cause of Aetheria's 25-26 Nov spike and of Spider City RP's jump (Spider-Man skin release? creator video?) not established.
- How hubs draw a rank word over each player's head (device or Verse) not established.

## Verification (skeptic, 2026-11-30)

**Checked.**
- All 27 islands of the section 2 table plus the daily curves of 9 of them via `F island` and `metrics.jsonl`: players, min/player, min/session, sessions, D1, D7, growth factor (trend / 1.38), creator codes.
- The cluster statistics against `cluster_out.txt` and a full rerun of `cluster.py` without its 40-row cap (`S/v3/work_skeptic_social/full_out.txt`).
- 16 frames opened: 7o-d-blLAAQ f1, f2; v_fU1F8cDE4 f2; _pmSg-FXIzo f3; mgrmpviiqDs f1, f3; HU6KXLW7mJ4 f2; 89AWmucfTtY f1, f2; iIu7vkshym8 f1, f2; SDregiSqO7M f1, f2; u9LfMCYwR4k f1, f2; uisoq7gYXQA thumb; XqnkINTREgo f1; WLGmW47TxXo thumb; 4Ic0srF3uSQ f1.
- The blueprint rules against hud-budget, hud-native, fortnite-fit (1.5, 6.2), roblox-method, level-metrics-and-speed.

**Confirmed.**
- Every [api] row in section 2 (no number differs from `F island`; Miami D1 11 and Spider D1 5 are the tool's values, `cluster_out` rounds to 10 and 6; platform-data.md says 10).
- Daily curves: LYADOLL 18.6-24.7K, D1 44-52; MELAAD 11.7-13.6K; MIC UP 36-49K; Hood 16-21K; Palm 177K -> 43K -> 88K, D1 6-11; Miami 3K -> 159K -> 42K; Spider 70 -> 47K; Bus Driver 724 -> 88K; Aetheria 5.4K / 8.4K -> 230K / 314K on 25-26 Nov -> 26-44K.
- Sub-group medians for party hub (42 / 27), hangout (38 / 24), 10 trend-titled cities (8.5 median D1, 1.19 sessions, 9 of 10 at D1 <= 12), the four Arabic towns (41.5 / 23.5, 2.46), 14 "party" titles with >= 2 sessions (44.5 / 28, all D1 >= 35).
- Frames: LYADOLL profile card (Score 5,851, Streaks 3, Playtime 5,851 min, Likes 23, POPULAR, LIKE; note Score equals Playtime), logo pill ~10 % H, player card ~18 % H (OFFICIAL 80 %, 138,160 / 115,327), ELITE and POPULAR 3D words, CONFIRMED 34 % in the Halloween skin, 15-20 players in the plaza; MIC UP pill, 3,525 / 3,516, LVL 190 banner, DANCE ZONE, Ferris wheel, count 14 / 16, tic-tac-toe "Not your turn!"; Hood clocks, cash 171.4-171.5K, lvl 1/100, Playtime 249 -> 251, elim feed; Hood admin jail "You jailed MeMarcc for 5m 0s", ADMIN tag; Miami money, PHONE, heist list 6:21 / 3:19 / 1:56, ATM $1.2K-2.5K, 17 MADE PLAYER, ~30 % H card; Palm loading screen (3 rules, 5 stars, creator cre8tfun), 4 stars ~11 % H, mission "Escapa", MAP CODE pill, 22 on the minimap, $6,997, Lv 11 Flamingos 85/300; Cash City phone menu; Aetheria quest, 59:32 boss timer, 4 currencies, Lv 99; "you ugly." caption.

**Corrected (what -> what).**
- "Sub-group medians over the 84 islands >= 1,000 players" -> only the 40 largest of 67 city_rp islands were printed; city stats are top-40 (all 67: D1 20.7 / D7 7, 1.31 sessions, D1 >= 30 in 17, <= 12 in 18).
- Winners / losers split "24 of 24 (>= 2.0 sessions) vs 0 of 27 (< 1.3)" -> over all 111: 28 of 28 with D1 >= 30 (median 43 / 27) and 0 of 42 (median 12 / 3, 22 at D1 <= 12). The conclusion holds and is stronger; it is still a correlation.
- "Five hood / town titles: D7 30" -> set never named; the obvious five give D7 27; "D1 <= 12: 1" for that set is unverifiable (marked).
- "players holding only melee" (MIC UP) -> own quickbar shows one hand slot; weapons are not shown, and another player in f3 appears to hold a rifle-like item.
- "Hood 16-18 players" -> 19 (f1) and 18 (f2).
- Hood vending machine "weapons from vending machines" -> price "500" is visible, what it sells is not.
- Cash City "role (CRIMINAL / REBEL)" -> REBEL is seen, CRIMINAL is the Miami label.
- Hood Shorts "code visible top-centre" -> top-right of the vertical crop in iIu7 f1/f2 (top-centre in HU6K f2).
- "14 party hubs" (rule 12) -> includes Epic's Party Royale, two murder-mystery islands and PARTY SKYE 2; about 8 are creator-brand hubs.
- MELAAD creator "vvm" in a web link vs API "vvn": the table's vvn is right; the web handle is unverified.
- Rule 2 (">= 10 players in view") -> supported by LYADOLL only; MIC UP frames show 3-6 players in view at 14-16 on the server.
- Section 11.3 "status visible to others is the retaining meta" -> MIC UP and The Hood counters are own-HUD only; only LYADOLL cards / titles and Hood ADMIN tags are visible to others.

**Removed or marked unverified / (guess).**
- Video titles, view counts and ages (section 10, "6 months old" Hood footage): every `_meta.json` is empty or HTTP 429; not re-verifiable here.
- All [web] claims (followers, Party Royale description, Aetheria features, Sportskeeda text): not re-fetched.
- Palette hex values and "% H" sizes: read by eye only for the HUD sizes, hex not re-computed.
- "Playtime points" label for MIC UP's clock pill, the reward interval / 15-20 min server moment, "every minute" mutual giving, hub plaza size: tagged (guess).
- First-minute timings, event intervals, rank-bar rates: still not measured (the report already says so).

**Conflicts with references (noted beside the rules).**
- [ref:hud-budget.md]: pill <= 3 % H, hangout <= 3 groups, logo only for sims; the report's 4 % pill and ~10 % logo are observed exceptions, default stays 3 %.
- [ref:hud-native.md]: named rank tiers are not native; no big centre popups (the ~55 % H profile card); event timer top-centre via Timer device (Hood draws two at the right edge).
- [ref:fortnite-fit.md 6.2]: C3 = 0 clause "player names / live text in the world" (rank word over heads); C2 for the hub with rank + likes + two currencies + gadgets is 0-1, so FFS 8 is an upper bound (7 possible).
- [ref:roblox-method.md P8]: names Player Marker / name boards for overhead text, which resolves part of the report's gap 5; Epic's rule against the word "XP" applies to the copied MIC UP banner wording.

**Trust: medium-high.** Numbers and HUD facts are solid; the retention causes (status layer, playtime currency, compactness) are correlations from 3-5 islands and remain guesses, and the video-metadata and web claims are unchecked.
