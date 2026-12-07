# Platform data: what the whole of Fortnite Creative looks like in numbers (snapshot 2026-11-30)

Every listed island (286,156) with 7 full days of metrics (23-29 Nov 2026) from Epic's public data API, pulled
with `scripts/fn_platform.py`. This replaces "candidates must come from fortnite.gg": the ranking, the risers
and the genre benchmarks below are computed from the API alone, so they work from any machine, in a script,
without a browser. Refresh it before you quote it if it is older than about two weeks (section 8).
>
> **[lead] D1 of new islands:** the tables below use plain 7-day means. For islands live under 7 days that mean
> includes a tiny first-day cohort with D1 near 100 %, so new risers read too high (CHAPTER 2 FFA 53 here, about 30
> on its daily values; Relentless Battlegrounds 62 vs 41-58; Find Anomalies 29 vs a daily 4 after launch). The
> current `scripts/fn_platform.py` weights D1 / D7 by each day's players; for a new island also read its daily
> values ([[trends-now]] does). Established islands barely change - but by 1-5 points (GROW THE BRAINROT 68 / 67
> plain vs 66 / 66 weighted; MONSTER COLLECTION 58 / 48 vs 63 / 50).
>
> **Quote rule (one source of truth):** when you name an island to him, quote `F island SNAP <code>` (players-weighted;
> the same values as the system blueprints and section 6, which were re-run with it). Sections 2-5 stay plain means
> for ranking and medians. Players / day, min / player / day and sessions / day are three different columns: always
> say which one a number is.

Read this when you choose or judge a format (gate 2 and gate 3 in [[design-gates]]). For what a format looks
and plays like, [[genre-playbooks]] is still the place; for Discover mechanics and wave case files,
`trend-radar` (PC-only).

**What the numbers are.** Players/day = unique players per day, mean of the 7 full days. Min/player/day and
sessions/day (plays per unique player) come straight from the API; min/session = minutes played / plays.
D1 / D7 = the API's day-1 and day-7 retention, mean of the 7 days. Genre = a title heuristic with a tag
fallback (`GENRES` in the script); it misfiles some islands, so open the rows before quoting a genre number.
Epic's own modes are left out. The week contains a US holiday weekend: the whole platform had 1.38x more
players on Fri-Sun than on Mon-Wed, so growth is always given relative to that.

## 1. The platform in five lines

- 45,563 of 286,156 listed islands had at least one player a day; 5,405 had 100 or more; **1,468 had 1,000 or
  more; 311 had 10,000 or more.**
- The top 10 islands hold 30 % of all play time, the top 100 hold 65 %, the top 1,000 hold 92 %.
- The typical island above 1,000 players a day: 25 minutes per player per day, 1.33 sessions per day, **D1 19 %,
  D7 6 %**. The top 100: D1 26 %, D7 13 %. A quarter of the top 100 reach D1 33 % / D7 18 % or better.
- **Sessions per day is the cleanest sign of a game that works.** Among the 513 islands above 5,000 players a
  day, the 60 with 2.0 or more sessions per player per day have a median D1 of 40 % and D7 of 25 %; the 189
  with fewer than 1.3 have a median D1 of 11 % and D7 of 2 %.
- 115 of those 513 islands have D1 at or under 12 %: they get traffic (a Discover test, a clip, a trend word)
  and nobody comes back. Section 5 shows what they are.

## 2. Genres: where the play time is and who comes back

Islands with at least 1,000 players a day (n = 1,468). The last column counts, among the islands with at least
5,000 players a day, how many sit in the "nobody returns" band.

| Genre | Islands >= 1,000/d | >= 5,000/d | Share of play time | Median min/player/day | Median min/session | Median sessions/day | Median D1 / D7 | D1 >= 30 % | D1 <= 12 % among >= 5,000/d | Leaders |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| steal_collect | 64 | 24 | 16.7% | 34 | 23 | 1.41 | 22 / 9 | 31% | 2 of 24 | STEAL THE BRAINROT; GO UP FOR BRAINROTS; Steal An Egg |
| 1v1_build | 284 | 86 | 15.4% | 24 | 15 | 1.51 | 27 / 11 | 40% | 2 of 86 | 1V1 WITH EVERY GUN; 1v1 Build Fight [Rezon]; 1v1 Build Fights! [4.6.4] |
| zone_wars | 110 | 59 | 11.0% | 28 | 18 | 1.51 | 26 / 13 | 37% | 2 of 59 | 🐐 GO GOATED! Zone Wars 🌀; TILTED ZONE WARS ⭐ (AM); the Last STORM 🌀 - 2v2 سكر |
| box_pvp | 63 | 34 | 10.1% | 22 | 15 | 1.43 | 23 / 9 | 19% | 1 of 34 | Piece Control 2v2 🎯; BOX PVP; Piece Control 1v1 🎯 |
| pillars | 69 | 34 | 9.9% | 29 | 21 | 1.33 | 23 / 10 | 12% | 3 of 34 | PILLARS; INFINITE PILLARS SNIPER; PILLARS (DUO) |
| team_modes | 56 | 21 | 5.0% | 25 | 20 | 1.25 | 16 / 4 | 11% | 6 of 21 | MEGA RED VS BLUE; CRAZY RED VS BLUE 🔴🔵; SUPER RED VS BLUE 🔴🔵 |
| ffa_gungame | 84 | 29 | 4.8% | 24 | 18 | 1.31 | 18 / 5 | 17% | 5 of 29 | The Pit - Free For All; CHAPTER 2 FFA [OG MOVEMENT; INFINITE ONE SHOT GUN GAME |
| roleplay | 102 | 28 | 4.4% | 35 | 23 | 1.45 | 25 / 11 | 35% | 9 of 28 | PALM CRIME CITY 🌴; MIAMI DRIVE CITY; CASH CITY |
| tycoon | 85 | 22 | 4.4% | 33 | 25 | 1.26 | 15 / 2 | 11% | 5 of 22 | Star Wars Droid Tycoon; BUILD A SUPERMARKET [TYCOO; My Giant Burger |
| clicker_evo | 71 | 28 | 3.3% | 27 | 21 | 1.25 | 14 / 2 | 7% | 11 of 28 | THROW FOOD FOR ANIMALS; SCP EVOLUTION; Eat the Ice Cream 🍦 |
| parkour | 141 | 33 | 3.3% | 19 | 16 | 1.14 | 9 / 2 | 3% | 24 of 33 | CARS RAMP PARKOUR; Only Up Fortnite! 🌄; CAR OBBY PARKOUR |
| horror | 117 | 30 | 2.8% | 21 | 17 | 1.25 | 11 / 2 | 1% | 17 of 30 | GRILLA [HORROR]; GILLA [HORROR]; SCREAM AND RUN [HORROR] [J |
| pve | 53 | 20 | 1.7% | 28 | 24 | 1.27 | 17 / 5 | 6% | 5 of 20 | How To Rob A Bank [HEIST]; MECCHA ESCAPE [ROGUELIKE]; Zombie Raiders: Loot & Sur |
| party_mini | 43 | 18 | 1.4% | 23 | 16 | 1.31 | 16 / 5 | 16% | 6 of 18 | The Floor Is LAVA🔥; SUPER SNAKE; GENESIS SQUID GAME |
| other | 34 | 14 | 1.3% | 19 | 14 | 1.31 | 14 / 5 | 12% | 6 of 14 | Aetheria; The Game Awards Vote in Fo; Soccer / Football |
| bedwars | 8 | 3 | 1.2% | 41 | 22 | 1.76 | 29 / 14 | 38% | 0 of 3 | Bed Wars; Lucky Block Bedwars; TROLL BED WARS 🤣 |
| hide_prop | 26 | 10 | 1.1% | 25 | 22 | 1.16 | 10 / 2 | 0% | 6 of 10 | GRINCH PROP HUNT; GORILLA HIDE AND SEEK [HOR; HIDE OR DIE [HORROR] |
| deduction | 6 | 2 | 0.9% | 23 | 15 | 1.40 | 16 / 4 | 17% | 0 of 2 | Murder Mystery; IMPOSTOR; MURDER MYSTERY |
| racing | 32 | 11 | 0.7% | 23 | 18 | 1.27 | 16 / 4 | 9% | 2 of 11 | SUPER RAMP; Moto X Freestyle🏍️ EXTREME; 🚗TERMINAL DRIVE🚗 |
| br_like | 20 | 7 | 0.5% | 24 | 16 | 1.25 | 13 / 4 | 15% | 3 of 7 | The Fun Eigth Rooms Map wi; Gacha PvP Battle -ガチャ乱闘場-; BRIX BATTLE ROYALE DUOS 2 |

How to read it:

1. **Native combat is the safe ground.** 1v1 / build fights, zone wars, box PvP, Pillars and Bed Wars: 8 of the
   216 islands above 5,000 players a day are in the no-return band (4 %). Median D1 23-29 %.
2. **Collection sims are two different things under one label.** The leaders (persistent base, other players'
   bases, event clocks) are the best-retained islands on the platform; the genre median is only 22 / 9 because
   most entries are thin copies. See [[roblox-method]] section 4.
3. **Parkour, horror, hide and seek / prop hunt are traffic without return.** Parkour: 24 of 33 large islands
   in the no-return band, median D1 9 %, 3 % reach D1 30. Horror: 17 of 30, 1 % reach D1 30. Hide / prop:
   6 of 10, none reach D1 30. A map in these genres needs a stated reason to be the exception (section 6
   lists the exceptions) or a different goal than retention (a clip tool, a one-evening event).
4. **One-verb novelty sims and plot tycoons spike and empty.** clicker_evo: median 14 / 2, 11 of 28 in the
   no-return band. Tycoon: median 15 / 2.
5. **Team modes and FFA are native but mid.** Median D1 16-18 %: the format alone does not carry; the leaders
   (MEGA RED VS BLUE 34 / 19, The Pit 26 / 10) do it with rank, loadout walls and constant updates.
6. **Roleplay is split**: hangouts and party hubs retain (median D1 25 %, 35 % reach D1 30), new "city" maps
   do not (9 of 28 large ones in the no-return band).

## 3. The top 60 by players per day

| # | Code | Title | Genre | Players/day | Peak CCU | Min/player/day | Sessions/day | D1 / D7 |
|---:|---|---|---|---:|---:|---:|---:|---:|
| 1 | 7786-0958-2481 | PILLARS | pillars | 861,312 | 55,392 | 37 | 1.51 | 33 / 18 |
| 2 | 0148-0322-5437 | Piece Control 2v2 🎯 | box_pvp | 722,596 | 24,927 | 22 | 2.38 | 33 / 19 |
| 3 | 6155-1398-4059 | 1V1 WITH EVERY GUN | 1v1_build | 627,498 | 34,746 | 36 | 1.57 | 32 / 17 |
| 4 | 2515-6266-7600 | BOX PVP | box_pvp | 571,693 | 22,075 | 23 | 1.54 | 29 / 16 |
| 5 | 3225-0366-8885 | STEAL THE BRAINROT | steal_collect | 450,098 | 404,811 | 100 | 3.98 | 56 / 47 |
| 6 | 8234-1352-6956 | MEGA RED VS BLUE | team_modes | 444,252 | 23,322 | 36 | 1.60 | 34 / 19 |
| 7 | 7835-3901-1999 | 1v1 Build Fight [Rezon] | 1v1_build | 413,202 | 23,093 | 24 | 2.19 | 39 / 24 |
| 8 | 8298-6891-9930 | Piece Control 1v1 🎯 | box_pvp | 368,428 | 9,344 | 18 | 2.35 | 32 / 18 |
| 9 | 3340-3042-2195 | MEME BOX PVP - BOX FIGHTS (SOLO) | box_pvp | 324,491 | 19,549 | 20 | 1.23 | 15 / 5 |
| 10 | 3305-1551-7747 | 🐐 GO GOATED! Zone Wars 🌀 | zone_wars | 319,111 | 15,086 | 33 | 1.73 | 31 / 17 |
| 11 | 3729-0643-9775 | TILTED ZONE WARS ⭐ (AM) | zone_wars | 284,213 | 14,947 | 30 | 1.37 | 25 / 12 |
| 12 | 1832-0431-4852 | 1v1 Build Fights! [4.6.4] | 1v1_build | 235,843 | 7,653 | 25 | 2.24 | 41 / 27 |
| 13 | 8765-4125-9209 | 1v1v1 Reload | 1v1_build | 232,127 | 10,510 | 26 | 1.46 | 32 / 17 |
| 14 | 4590-4493-7113 | The Pit - Free For All | ffa_gungame | 226,120 | 14,077 | 31 | 1.42 | 26 / 10 |
| 15 | 6384-0743-5068 | CHAPTER 2 FFA [OG MOVEMENT] | ffa_gungame | 220,340 | 14,509 | 19 | 1.43 | 53 / - |
| 16 | 7875-7934-3852 | GO UP FOR BRAINROTS | steal_collect | 215,121 | 248,761 | 121 | 6.15 | 57 / 53 |
| 17 | 2898-7886-8847 | CRAZY RED VS BLUE 🔴🔵 | team_modes | 203,546 | 9,526 | 30 | 1.48 | 28 / 14 |
| 18 | 6120-2440-8065 | INFINITE PILLARS SNIPER | pillars | 197,336 | 16,378 | 33 | 1.28 | 21 / 8 |
| 19 | 7441-9489-4182 | the Last STORM 🌀 - 2v2 سكرمز العاصفه | zone_wars | 189,202 | 8,364 | 31 | 2.05 | 40 / 26 |
| 20 | 8064-7152-2934 | 1v1 0 BHE | 1v1_build | 177,377 | 8,084 | 27 | 1.51 | 28 / 14 |
| 21 | 7741-7841-9490 | GRILLA [HORROR] | horror | 165,300 | 7,568 | 19 | 1.42 | 20 / - |
| 22 | 6366-6217-9042 | Piece Control 3v3 🎯 | box_pvp | 161,610 | 5,520 | 22 | 2.10 | 24 / 13 |
| 23 | 3909-3021-1392 | CARS RAMP PARKOUR | parkour | 142,955 | 8,485 | 19 | 1.20 | 11 / 2 |
| 24 | 6898-9449-5160 | Steal An Egg | steal_collect | 140,245 | 32,880 | 56 | 2.32 | 46 / 31 |
| 25 | 6570-5231-1418 | SPEED 2V2 REALISTICS - FINEST REALISTIC | zone_wars | 139,881 | 6,908 | 26 | 1.63 | 26 / 14 |
| 26 | 4578-9693-3418 | PILLARS (DUO) | pillars | 134,971 | 9,385 | 26 | 1.35 | 18 / 5 |
| 27 | 7048-8422-2298 | Bed Wars | bedwars | 132,866 | 8,891 | 44 | 2.01 | 33 / 16 |
| 28 | 2081-1655-4296 | GILLA [HORROR] | horror | 131,254 | 7,089 | 15 | 1.22 | 16 / - |
| 29 | 2198-3887-7937 | Free Building Practice | 1v1_build | 124,040 | 4,757 | 23 | 1.61 | 33 / 18 |
| 30 | 3347-8458-3151 | THROW FOOD FOR ANIMALS | clicker_evo | 120,019 | 13,209 | 49 | 1.70 | 31 / 9 |
| 31 | 2713-8007-6156 | PILLARS DUO 2V2 | pillars | 113,274 | 6,034 | 35 | 1.62 | 31 / 16 |
| 32 | 0245-2385-9880 | INFINITE ONE SHOT GUN GAME FFA 🎯 | ffa_gungame | 112,442 | 8,571 | 26 | 1.22 | 16 / 4 |
| 33 | 6562-8953-6567 | PANDVIL Box Fights (2v2) 📦 | box_pvp | 110,989 | 3,342 | 24 | 2.18 | 26 / 13 |
| 34 | 5253-8468-3364 | Murder Mystery | deduction | 103,459 | 6,729 | 52 | 2.81 | 38 / 27 |
| 35 | 4859-7673-2109 | Ranked Aim Edit Piece 1v1 Practice 🎯 | 1v1_build | 102,050 | 3,453 | 24 | 1.45 | 28 / 12 |
| 36 | 2424-4344-7824 | MECHANICS TRAINING V5 🎯 | 1v1_build | 101,483 | 4,948 | 29 | 1.74 | 48 / 33 |
| 37 | 7865-8305-9184 | Star Wars Droid Tycoon | tycoon | 97,382 | 18,357 | 108 | 1.92 | 59 / 41 |
| 38 | 1314-6986-8879 | Aetheria | other | 94,821 | 10,546 | 67 | 1.21 | 18 / 17 |
| 39 | 4540-2792-0054 | SUPER PILLARS | pillars | 93,094 | 5,479 | 37 | 1.57 | 35 / 21 |
| 40 | 6938-4288-2460 | The Game Awards Vote in Fortnite | other | 91,151 | 3,946 | 5 | 1.11 | 1 / 10 |
| 41 | 3718-3079-9939 | PALM CRIME CITY 🌴 | roleplay | 80,702 | 6,535 | 20 | 1.32 | 9 / 1 |
| 42 | 4366-9611-6988 | Only Up Fortnite! 🌄 | parkour | 78,813 | 3,160 | 23 | 1.42 | 27 / 13 |
| 43 | 5075-1953-0397 | SOLO CUP ZONE WARS [ENDGAME] | zone_wars | 76,190 | 2,858 | 22 | 1.78 | 31 / 19 |
| 44 | 9774-9427-4668 | GRINCH PROP HUNT | hide_prop | 76,084 | 8,176 | 19 | 1.16 | 7 / - |
| 45 | 6555-7038-8339 | The Fun Eigth Rooms Map with Cars an og | br_like | 74,690 | 9,393 | 16 | 1.12 | 6 / 2 |
| 46 | 7950-6306-4857 | 1V1 SPEED REALISTICS - FINEST REALISTIC | zone_wars | 74,274 | 2,295 | 21 | 1.59 | 28 / 16 |
| 47 | 5322-1175-3688 | DUO BOX PVP - BOX FIGHTS | box_pvp | 71,245 | 4,533 | 21 | 1.54 | 23 / 10 |
| 48 | 3537-4087-0888 | PRO ZONE WARS (1V1 TO 4V4) | zone_wars | 68,911 | 2,548 | 24 | 1.65 | 28 / 16 |
| 49 | 3269-7734-9649 | MIAMI DRIVE CITY | roleplay | 68,902 | 10,672 | 25 | 1.22 | 10 / - |
| 50 | 6568-3461-2958 | DUO CUP ZONE WARS [ENDGAME] | zone_wars | 67,763 | 3,741 | 25 | 1.71 | 28 / 16 |
| 51 | 3181-8882-6695 | the Last STORM 🌀 - 3v3 سكرمز العاصفه | zone_wars | 66,550 | 3,070 | 32 | 1.71 | 32 / 20 |
| 52 | 8176-5117-0074 | CAR OBBY PARKOUR | parkour | 65,553 | 9,944 | 20 | 1.13 | 7 / - |
| 53 | 5751-6977-2703 | BUILD A SUPERMARKET [TYCOON] | tycoon | 64,475 | 5,519 | 26 | 1.40 | 15 / 3 |
| 54 | 7514-9726-3396 | HARD PARKOUR ⭐ 2767 DEATHRUN باركور | parkour | 64,196 | 6,020 | 22 | 1.12 | 10 / 1 |
| 55 | 8402-3642-6726 | Sideflipz Build Fights (200 Pumps) | 1v1_build | 63,556 | 2,611 | 29 | 1.96 | 41 / 28 |
| 56 | 9909-6421-7669 | CASH CITY | roleplay | 63,080 | 3,681 | 45 | 1.50 | 27 / 11 |
| 57 | 1126-8975-4118 | SCP EVOLUTION | clicker_evo | 62,653 | 7,301 | 34 | 1.31 | 29 / - |
| 58 | 8000-9173-4391 | GORILLA HIDE AND SEEK [HORROR] | hide_prop | 59,102 | 7,613 | 16 | 1.26 | 15 / - |
| 59 | 8189-6786-4181 | 🏆 سكرمز المعرقين SOLO SCRIMS RELOAD 🏆 | zone_wars | 58,742 | 3,089 | 32 | 1.60 | 35 / 21 |
| 60 | 1491-0855-8283 | OG Movement [FFA] | ffa_gungame | 56,793 | 4,772 | 16 | 1.46 | 21 / 13 |

## 4. Risers

**New in the window** (under 100 players on 23 Nov, at least 3,000 on 29 Nov). 47 islands qualify; of the 38
with a D1 value, 7 have D1 >= 25 % and 21 have D1 <= 12 %. Most new traffic does not stay.

| Code | Title | Genre | Players on 29 Nov | Days live | Min/player/day | Sessions/day | D1 |
|---|---|---|---:|---:|---:|---:|---:|
| 6384-0743-5068 | CHAPTER 2 FFA [OG MOVEMENT] | ffa_gungame | 568,666 | 4 | 19 | 1.43 | 53 |
| 2081-1655-4296 | GILLA [HORROR] | horror | 187,580 | 4 | 15 | 1.22 | 16 |
| 9774-9427-4668 | GRINCH PROP HUNT | hide_prop | 147,792 | 3 | 19 | 1.16 | 7 |
| 9481-9173-5194 | Relentless Battlegrounds | ffa_gungame | 139,574 | 5 | 45 | 1.67 | 62 |
| 8861-0619-7858 | FORT WORLD [WORLD PVP] | ffa_gungame | 85,721 | 7 | 25 | 1.80 | 20 |
| 8176-5117-0074 | CAR OBBY PARKOUR | parkour | 76,534 | 5 | 20 | 1.13 | 7 |
| 8000-9173-4391 | GORILLA HIDE AND SEEK [HORROR] | hide_prop | 59,795 | 6 | 16 | 1.26 | 15 |
| 8348-1270-5517 | My Giant Burger | tycoon | 49,907 | 7 | 26 | 1.26 | 20 |
| 2845-9972-7063 | SPIDER CITY RP | roleplay | 47,469 | 7 | 21 | 1.14 | 6 |
| 6320-1972-9659 | MEME BOXFIGHTS (SOLO) | box_pvp | 38,303 | 3 | 13 | 1.17 | 0 |
| 1126-8975-4118 | SCP EVOLUTION | clicker_evo | 36,117 | 5 | 34 | 1.31 | 29 |
| 5032-4212-6706 | STEAL THE BRAINROT EGG | steal_collect | 33,353 | 2 | 35 | 1.47 | - |
| 0117-5302-6732 | Find Anomalies [HORROR] [COOP] | horror | 28,356 | 5 | 11 | 1.17 | 29 |
| 2070-5740-4889 | HARD PARKOUR 🎅🏻⭐ 3167 DEATHRUN باركور | parkour | 23,344 | 3 | 24 | 1.09 | 8 |
| 9400-7358-6968 | MANSION TYCOON | tycoon | 20,829 | 2 | 31 | 1.26 | - |
| 2707-4821-1957 | Bug Evolution | clicker_evo | 16,059 | 2 | 29 | 1.20 | 0 |
| 8634-8718-1637 | Duo Brainrot Box PvP - Box Fights | steal_collect | 16,007 | 4 | 21 | 1.22 | 14 |
| 7347-7678-0092 | 1V1 BUILD FIGHT BISOU - UNC | 1v1_build | 15,917 | 2 | 11 | 1.29 | - |
| 1810-4078-2709 | SCRIMS 1V1 سكرمز | zone_wars | 13,385 | 3 | 19 | 1.40 | 23 |
| 8178-7077-3523 | MURDER MYSTERY | deduction | 10,049 | 4 | 12 | 1.42 | 2 |
| 1394-0848-5702 | Mega Supermarket Prop Hunt | hide_prop | 8,014 | 2 | 25 | 1.12 | - |
| 1258-6929-0079 | JUPITER 2011 [HORROR] | horror | 7,112 | 3 | 5 | 1.24 | 3 |
| 7531-9676-3156 | +1 Baddie Evolution | clicker_evo | 7,011 | 6 | 23 | 1.19 | 9 |
| 6718-2788-9269 | BUILD 1V1 FFA - ALL GUNS & RIDES | 1v1_build | 6,577 | 7 | 24 | 1.37 | 10 |
| 7512-2902-8408 | SNOWMAN TITAN BOSS FIGHT | pve | 6,529 | 1 | 28 | 1.13 | - |
| 9778-5305-9450 | GON OG MOVEMENT FFA | ffa_gungame | 6,461 | 5 | 25 | 1.64 | 33 |
| 0527-3240-8183 | 2011 JUPITER INCIDENT | horror | 5,928 | 5 | 15 | 1.22 | 9 |
| 3660-9914-4724 | Pirate Token | ffa_gungame | 5,878 | 2 | 6 | 1.26 | - |
| 7310-1632-5341 | CHEST GUESS BRIDGE⭐DEATHRUN OBBY | parkour | 5,432 | 2 | 11 | 1.04 | - |
| 3839-6909-9802 | Throw Keys For Cars | clicker_evo | 5,419 | 2 | 39 | 1.43 | - |

**Established and growing** (at least 500 players on 23 Nov, at least 3,000 a day, growth at least 1.4x the
platform's). 71 of 670 established islands qualify; only 10 of them have D1 >= 25 %, 34 have D1 <= 12 %. A
riser list is a list of what Discover is testing, not of what works: always read D1 next to it.

| Code | Title | Genre | Players/day | Growth vs platform | Min/player/day | D1 / D7 |
|---|---|---|---:|---:|---:|---:|
| 1851-7339-4722 | Eat the Ice Cream 🍦 | clicker_evo | 42,489 | x44.4 | 15 | 5 / 1 |
| 8809-5211-4922 | Shoot Arrows For Animals (Pirates Event) | clicker_evo | 15,788 | x43.7 | 38 | 19 / 0 |
| 0174-5878-3294 | HARD PARKOUR 20 LEVELS ⭐ 9091 باركور صعب | parkour | 18,991 | x42.2 | 25 | 11 / 2 |
| 3290-5970-5104 | Bus Driver RP 2.0🌲 | roleplay | 28,379 | x28.2 | 27 | 11 / 2 |
| 2614-5583-6181 | BREAK THE MOUNTAIN | clicker_evo | 35,907 | x22.2 | 25 | 12 / 2 |
| 7187-9853-0108 | +1 MECH EVOLUTION | clicker_evo | 14,209 | x15.4 | 17 | 6 / - |
| 8583-3368-8506 | Minigame Pillars | pillars | 51,861 | x14.5 | 23 | 13 / 4 |
| 9796-4475-4616 | DO NOT STOP [HORROR] | horror | 17,580 | x14.3 | 11 | 9 / 3 |
| 7297-8703-1390 | 1V1 BUILD FIGHT [RSR] 1X1 1C1 1V1 | 1v1_build | 9,373 | x13.4 | 17 | 15 / 3 |
| 3545-1919-2747 | [Horror] Cheese Escape🧀 | horror | 12,019 | x10.9 | 16 | 9 / 1 |
| 3416-9474-6952 | HARD 25 LEVEL (6788) | parkour | 10,720 | x10.8 | 27 | 17 / 3 |
| 3326-2952-3371 | NUKE YOUR CITY ☢️ | roleplay | 21,920 | x10.7 | 34 | 16 / 2 |
| 1961-0471-7062 | Drink The Ocean | clicker_evo | 26,766 | x9.8 | 19 | 6 / 2 |
| 9139-2158-7208 | Sell Pizza [Anomaly] | horror | 4,376 | x7.5 | 28 | 16 / 2 |
| 3902-3392-4913 | Clone Baby Care (Anomaly) | horror | 6,732 | x7.2 | 17 | 13 / 2 |
| 2741-2095-6417 | SKI JUMP FOR ANIMALS | clicker_evo | 13,741 | x6.7 | 39 | 19 / 3 |
| 7791-5858-1180 | Japanese Horror Boundary Shrine [HORROR] | horror | 16,998 | x6.3 | 26 | 5 / 1 |
| 1633-3038-2198 | +1 SANDWORM EVOLUTION | clicker_evo | 4,743 | x5.8 | 16 | 8 / 2 |
| 3091-7155-7191 | STOP THE EGG 🥚 | steal_collect | 5,043 | x5.3 | 16 | 5 / 1 |
| 5359-1094-9607 | INFINITE LATE GAME | zone_wars | 41,413 | x4.8 | 20 | 21 / 5 |
| 6230-1035-5413 | NYR باركور الجليد❄️ | parkour | 3,238 | x4.3 | 18 | 8 / 1 |
| 1479-1012-6169 | 🥇🏆🇵🇸سكرمز فلسطين رانك دو🇵🇸🏆🥇 | zone_wars | 10,181 | x4.0 | 24 | 25 / 9 |
| 1683-6205-8518 | ESCAPE MR PICKLE [OBBY] FALL GUYS | parkour | 3,348 | x3.9 | 19 | 7 / 2 |
| 1134-8225-6657 | KJDE 1V1 BUILD FIGHT | 1v1_build | 4,250 | x3.8 | 22 | 27 / 11 |
| 2888-5155-4061 | +1 SCP Evolution | clicker_evo | 9,717 | x3.6 | 22 | 9 / 0 |
| 3269-7734-9649 | MIAMI DRIVE CITY | roleplay | 68,902 | x3.5 | 25 | 10 / - |
| 0557-8825-3195 | GODZILLA VS GORILLA | team_modes | 4,098 | x3.4 | 19 | 6 / 1 |
| 6059-2849-7409 | +1 Kick Power For Egg 9091 3167 | steal_collect | 8,160 | x3.2 | 18 | 7 / - |
| 4237-0739-7805 | Climb Scary Worm Tower | horror | 7,353 | x3.1 | 9 | 11 / 2 |
| 3566-5978-1549 | SNAP OR DIE [HORROR] | horror | 4,348 | x3.0 | 19 | 15 / 2 |

## 5. The no-return band: much traffic, D1 at or under 12 %

115 of the 513 islands above 5,000 players a day. The 30 largest:

| Code | Title | Genre | Players/day | Min/player/day | Sessions/day | D1 / D7 |
|---|---|---|---:|---:|---:|---:|
| 3909-3021-1392 | CARS RAMP PARKOUR | parkour | 142,955 | 19 | 1.20 | 11 / 2 |
| 6938-4288-2460 | The Game Awards Vote in Fortnite | other | 91,151 | 5 | 1.11 | 1 / 10 |
| 3718-3079-9939 | PALM CRIME CITY 🌴 | roleplay | 80,702 | 20 | 1.32 | 9 / 1 |
| 9774-9427-4668 | GRINCH PROP HUNT | hide_prop | 76,084 | 19 | 1.16 | 7 / - |
| 6555-7038-8339 | The Fun Eigth Rooms Map with Cars an og | br_like | 74,690 | 16 | 1.12 | 6 / 2 |
| 3269-7734-9649 | MIAMI DRIVE CITY | roleplay | 68,902 | 25 | 1.22 | 10 / - |
| 8176-5117-0074 | CAR OBBY PARKOUR | parkour | 65,553 | 20 | 1.13 | 7 / - |
| 7514-9726-3396 | HARD PARKOUR ⭐ 2767 DEATHRUN باركور | parkour | 64,196 | 22 | 1.12 | 10 / 1 |
| 7400-4613-5636 | Home Alone Escape Room Christmas IQ | parkour | 51,728 | 27 | 1.13 | 6 / 1 |
| 5463-3586-2550 | The Floor Is LAVA🔥 | party_mini | 51,308 | 17 | 1.17 | 10 / 3 |
| 2377-4632-6428 | How To Rob A Bank [HEIST] | pve | 43,526 | 23 | 1.18 | 10 / 2 |
| 1851-7339-4722 | Eat the Ice Cream 🍦 | clicker_evo | 42,489 | 15 | 1.14 | 5 / 1 |
| 5452-8755-8383 | TRICK SHOT PARKOUR 100+ 🎯 | parkour | 41,378 | 17 | 1.13 | 11 / 2 |
| 1873-9427-6933 | BOBBY'S DAYCARE [HORROR] | horror | 39,392 | 15 | 1.24 | 11 / 2 |
| 2614-5583-6181 | BREAK THE MOUNTAIN | clicker_evo | 35,907 | 25 | 1.13 | 12 / 2 |
| 3375-3385-7438 | MECCHA ESCAPE [ROGUELIKE] | pve | 32,065 | 16 | 1.16 | 8 / 2 |
| 2678-5257-1845 | SUPER RAMP | racing | 30,422 | 18 | 1.20 | 10 / 2 |
| 5351-7221-3223 | Zombie Raiders: Loot & Survive | pve | 29,610 | 25 | 1.14 | 7 / 1 |
| 3290-5970-5104 | Bus Driver RP 2.0🌲 | roleplay | 28,379 | 27 | 1.21 | 11 / 2 |
| 4105-3952-9096 | ESCAPE THE T-REX [HORROR] | horror | 27,623 | 20 | 1.20 | 10 / 4 |
| 1245-9511-3686 | Supermarket Prop Hunt 🛒 Mall | hide_prop | 27,551 | 28 | 1.17 | 12 / 2 |
| 1961-0471-7062 | Drink The Ocean | clicker_evo | 26,766 | 19 | 1.14 | 6 / 2 |
| 3981-9815-8837 | Bullseye Sweat Deathrun 2 | parkour | 25,330 | 23 | 1.09 | 6 / 1 |
| 1798-2026-9632 | ESCAPE BARRY 2 FALL GUYS [Obby] | parkour | 25,122 | 16 | 1.12 | 6 / 2 |
| 1047-8224-9165 | CHEST WARMUP PRACTICE 1V1 | 1v1_build | 24,181 | 16 | 1.24 | 7 / 1 |
| 3993-8270-5837 | PARKOUR ESCAPE PRISON | parkour | 24,043 | 12 | 1.12 | 5 / 2 |
| 1115-3909-3530 | CUT YOUR GRASS TYCOON | tycoon | 23,062 | 33 | 1.16 | 10 / 2 |
| 3674-9317-9409 | KUBO BEAT | other | 21,910 | 7 | 1.15 | 8 / 1 |
| 0466-4463-4358 | TRICK SHOT 100+ FUN 🎯(DEATHRUN PARKOUR) | parkour | 20,969 | 20 | 1.20 | 11 / 2 |
| 6563-6623-3767 | +1 RAGDOLL EVOLUTION | clicker_evo | 20,329 | 19 | 1.18 | 9 / 1 |

What they are, by count: parkour / deathrun / obby 24, horror 17, one-verb sims 11, roleplay cities 9, team
modes 6, party minigames 6, hide / prop 6, tycoon 5, PvE / heist 5, FFA 5. Shared traits visible in titles and
numbers: a course or story that is finished after one run (level parkour, escape rooms, anomaly horror), a
single verb with nothing persistent around it ("eat the", "drink the", "+1 ... evolution"), a seasonal or IP
skin on a standard format (Grinch, Home Alone, K-pop), a big empty city. Sessions per day 1.1-1.3 almost
everywhere: one visit, no reason for a second.

## 6. The best retainers above 5,000 players a day (D1 >= 40 %, live all 7 days)

36 islands: 13 are 1v1 / build-fight / mechanics maps, 8 collection sims, 5 hangouts and party hubs, 3 zone
wars / scrims, 2 box PvP, 2 tycoons.

D1 / D7 in this table: players-weighted, re-run with `fn_platform.py island` on 2026-12-03 (round 3) so that they
match the system blueprints; the selection (D1 >= 40 %) was made on plain means, and no row fell below 40.

| Code | Title | Genre | Players/day | Min/player/day | Sessions/day | D1 / D7 (weighted) |
|---|---|---|---:|---:|---:|---:|
| 0017-2877-1308 | GROW THE BRAINROT | steal_collect | 55,317 | 216 | 3.80 | 66 / 66 |
| 7875-7934-3852 | GO UP FOR BRAINROTS | steal_collect | 215,121 | 121 | 6.15 | 59 / 54 |
| 9597-0931-6909 | MONSTER COLLECTION 🎲 | steal_collect | 29,690 | 135 | 2.80 | 63 / 50 |
| 3225-0366-8885 | STEAL THE BRAINROT | steal_collect | 450,098 | 100 | 3.98 | 58 / 48 |
| 9960-1973-3840 | VIOLET 2.0 | party_mini | 5,610 | 96 | 4.34 | 60 / 47 |
| 6980-2761-9936 | Fight The Brainrot | steal_collect | 46,240 | 73 | 3.64 | 61 / 47 |
| 7865-8305-9184 | Star Wars Droid Tycoon | tycoon | 97,382 | 108 | 1.92 | 59 / 41 |
| 7564-0121-1651 | K1NG 1V1 BUILD FIGHT [NEW WEAPONS!] | 1v1_build | 8,663 | 29 | 2.55 | 49 / 38 |
| 2276-7799-6979 | Ballistic R | other | 7,837 | 70 | 4.37 | 45 / 37 |
| 4554-4413-1515 | FRUITS VS BRAINROTS | steal_collect | 7,074 | 58 | 3.27 | 46 / 35 |
| 7112-8777-0902 | LYADOLL PARTY | roleplay | 21,640 | 63 | 2.93 | 48 / 36 |
| 1602-6355-3892 | Peterbot 1v1 | 1v1_build | 30,890 | 30 | 2.56 | 48 / 33 |
| 2930-7963-4380 | BLACKOUTZ TRAINING 🎯 | 1v1_build | 26,561 | 31 | 1.68 | 51 / 33 |
| 2424-4344-7824 | MECHANICS TRAINING V5 🎯 | 1v1_build | 101,483 | 29 | 1.74 | 48 / 33 |
| 4174-4446-0308 | BLACKOUTZ 1V1 | 1v1_build | 13,393 | 28 | 2.51 | 47 / 32 |
| 7675-8305-9560 | Rapid 2V2V2 Zero Build 💎 | 1v1_build | 11,404 | 59 | 2.56 | 43 / 32 |
| 6898-9449-5160 | Steal An Egg | steal_collect | 140,245 | 56 | 2.32 | 46 / 32 |
| 8879-3031-2747 | SQUAD BOX PVP | box_pvp | 15,512 | 31 | 2.14 | 41 / 30 |
| 9520-0654-8075 | PRO REALISTICS (1v1 to 4v4) | zone_wars | 53,785 | 36 | 2.05 | 40 / 30 |
| 7411-3894-4219 | Steal A Verity | steal_collect | 7,246 | 69 | 2.49 | 46 / 30 |
| 2202-9105-4524 | the Last STORM 🌀 - 5v5 سكرمز العاصفه | zone_wars | 32,914 | 40 | 2.02 | 44 / 29 |
| 8402-3642-6726 | Sideflipz Build Fights (200 Pumps) | 1v1_build | 63,556 | 29 | 1.96 | 41 / 28 |
| 1832-0431-4852 | 1v1 Build Fights! [4.6.4] | 1v1_build | 235,843 | 25 | 2.24 | 41 / 27 |
| 1541-6710-6518 | 1V1 BUILD FIGHT [SETTY] | 1v1_build | 22,653 | 22 | 2.48 | 43 / 28 |
| 7314-4269-5911 | The Hood | roleplay | 19,041 | 66 | 2.61 | 40 / 27 |
| 9862-4661-6699 | MELAAD PARTY | roleplay | 13,042 | 84 | 4.06 | 47 / 27 |
| 2733-4577-9175 | 2v2v2 Piece Control Box Fights Arenas | box_pvp | 11,939 | 33 | 2.03 | 42 / 27 |
| 7441-9489-4182 | the Last STORM 🌀 - 2v2 سكرمز العاصفه | zone_wars | 189,202 | 31 | 2.05 | 41 / 26 |
| 7541-3275-7180 | Community Frenzy | br_like | 6,919 | 69 | 10.13 | 43 / 25 |
| 4432-4107-7174 | COMMU 1V1 BUILD FIGHT (200 PUMP) | 1v1_build | 23,765 | 30 | 2.05 | 42 / 25 |

## 7. Does a title word pull players? (check before a word goes into a title)

Counted over all 286,156 listed titles.

| Title word (regex) | Islands listed | >= 100 players/day | >= 1,000/day | Median D1 of those >= 1,000 | Best island (players/day, D1) |
|---|---:|---:|---:|---:|---|
| asmr | 85 | 13 | 2 | 11 | ASMR FALL GUYS OBBY WAX PARKOUR 🌈 (15,485, 11) |
| satisfying | 6 | 1 | 0 | - | ASMR OBBY 🌈 SATISFYING PARKOUR (193, 9) |
| obby | 1,551 | 55 | 25 | 8 | CAR OBBY PARKOUR (65,553, 7) |
| parkour | 7,258 | 262 | 56 | 10 | CARS RAMP PARKOUR (142,955, 11) |
| only up | 1,072 | 33 | 12 | 20 | Only Up Fortnite! 🌄 (78,813, 27) |
| deathrun | 5,033 | 130 | 30 | 10 | HARD PARKOUR ⭐ 2767 DEATHRUN باركور (64,196, 10) |
| pillars | 3,789 | 171 | 68 | 23 | PILLARS (861,312, 33) |
| box pvp | 7,006 | 71 | 27 | 21 | BOX PVP (571,693, 29) |
| 1v1 | 49,761 | 783 | 231 | 27 | 1V1 WITH EVERY GUN (627,498, 32) |
| zone wars | 14,446 | 129 | 48 | 25 | 🐐 GO GOATED! Zone Wars 🌀 (319,111, 31) |
| red vs blue | 12,502 | 129 | 38 | 15 | MEGA RED VS BLUE (444,252, 34) |
| ffa | 12,839 | 229 | 63 | 19 | CHAPTER 2 FFA [OG MOVEMENT] (220,340, 53) |
| gun game | 9,751 | 99 | 19 | 16 | INFINITE ONE SHOT GUN GAME FFA 🎯 (112,442, 16) |
| brainrot | 3,752 | 102 | 21 | 36 | STEAL THE BRAINROT (450,098, 56) |
| steal | 771 | 66 | 19 | 24 | STEAL THE BRAINROT (450,098, 56) |
| \+1 | 741 | 171 | 45 | 13 | +1 ANIMAL MOG[ADVENTURE] (23,452, 15) |
| evolution | 266 | 76 | 29 | 13 | SCP EVOLUTION (62,653, 29) |
| for animals | 41 | 21 | 7 | 22 | THROW FOOD FOR ANIMALS (120,019, 31) |
| tycoon | 4,247 | 203 | 46 | 17 | Star Wars Droid Tycoon (97,382, 59) |
| simulator | 685 | 35 | 4 | 17 | +1 BOXING SIMULATOR 🥊 PIRATE EVENT (19,450, 16) |
| horror | 2,754 | 280 | 81 | 9 | GRILLA [HORROR] (165,300, 20) |
| hide and seek | 614 | 40 | 8 | 12 | GORILLA HIDE AND SEEK [HORROR] (59,102, 15) |
| prop hunt | 2,797 | 76 | 16 | 8 | GRINCH PROP HUNT (76,084, 7) |
| roguelike | 573 | 86 | 27 | 19 | MECCHA ESCAPE [ROGUELIKE] (32,065, 8) |
| roleplay | 241 | 10 | 3 | 27 | Airport security roleplay (4,576, 15) |
| city | 3,420 | 133 | 33 | 15 | PALM CRIME CITY 🌴 (80,702, 9) |
| bed wars | 637 | 18 | 8 | 29 | Bed Wars (132,866, 33) |
| murder | 201 | 16 | 6 | 30 | Murder Mystery (103,459, 38) |
| og | 4,798 | 94 | 28 | 15 | CHAPTER 2 FFA [OG MOVEMENT] (220,340, 53) |
| chapter [12] | 770 | 25 | 9 | 19 | CHAPTER 2 FFA [OG MOVEMENT] (220,340, 53) |
| meme | 1,396 | 51 | 19 | 10 | MEME BOX PVP - BOX FIGHTS (SOLO) (324,491, 15) |
| troll | 342 | 7 | 3 | 22 | TROLL BOX PVP - BOX FIGHTS (BOX) (56,438, 22) |
| 100 | 1,736 | 36 | 10 | 21 | MINIGAME BOX PVP 📦 100+ Minigames 👑 (50,826, 19) |
| squid | 801 | 32 | 13 | 14 | GENESIS SQUID GAME (45,875, 21) |
| tower defen | 79 | 4 | 2 | 30 | Defend the Beach [TOWER DEFENSE] (2,978, 14) |
| football | 537 | 23 | 8 | 18 | Soccer / Football (53,751, 19) |
| soccer | 268 | 10 | 5 | 19 | Soccer / Football (53,751, 19) |
| racing | 420 | 11 | 1 | 5 | ROCKET RACING DESERT (4,525, 5) |
| fishing | 147 | 3 | 0 | - | Reel Mad! Brainrot Fishing (291, -) |
| card | 147 | 15 | 3 | 42 | Brainrot Card Tycoon (4,347, 55) |

Reading: a word that thousands of islands carry is no hook by itself ("1v1": 49,761 listed, 231 above 1,000 a
day). The words with the best hit rate right now are narrow and new ("for animals": 7 of 41 above 1,000;
"evolution": 29 of 266; "roguelike": 27 of 573), and they are exactly the ones with weak D1. "ASMR" is no
longer empty: two islands above 1,000 a day, the leader a Fall Guys-type obby at 15,485 players a day and
growing 5x faster than the platform, with D1 11 % / D7 3 % - a word that brings visitors, not regulars.

## 8. Refreshing the snapshot and using it in the gates

```
python -I -X utf8 scripts/fn_platform.py pull-list    <new dir>                       # ~5 min
python -I -X utf8 scripts/fn_platform.py pull-metrics <new dir> --prev <old dir>     # weekly refresh, 15-30 min
python -I -X utf8 scripts/fn_platform.py pull-metrics <new dir>                      # full run, ~1.5-2 h, resumable
python -I -X utf8 scripts/fn_platform.py summary|genres|risers|graveyard <dir>
python -I -X utf8 scripts/fn_platform.py top <dir> 40 --class parkour --sort d7
python -I -X utf8 scripts/fn_platform.py find <dir> "pillars" 20
python -I -X utf8 scripts/fn_platform.py words <dir> asmr obby "only up"
python -I -X utf8 scripts/fn_platform.py island <dir> 7786-0958-2481              # live call if not in the snapshot
```

The full run made 286,156 requests in 89 minutes with 10 workers and was rate-limited 105 times (the script
waits and continues). Keep the snapshots in one folder per date, for example
`Konzepte\fn_data\snap_2026-11-30`; `scripts/fn_trend.py` compares the two island lists for rising title words.

For a concept, the lookups are: `find` with the format word (who leads, with which numbers), `top --class
<genre> --sort d7` (who retains in that genre), `words` with every word planned for the title, and the genre
row in section 2 for the base rate.

## 9. Limits

- 7 days only, no release date, no version count, no server size, no thumbnail: those are on fortnite.gg island
  pages (built-in browser on the PC, see `trend-radar` (PC-only)).
- D1 / D7 are Epic's "day-over-day retention" without a stated population; do not compare them with Roblox
  numbers ([[roblox-method]] section 4).
- An island live for fewer than 7 days has no D7 yet ("-"), and its D1 rests on few days.
- 14,015 listed islands returned no metrics at all (the API answers 404 for them).
