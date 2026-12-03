# Trends now: what is rising across Roblox, Shorts and Fortnite (2026-11-30)

> **Read when:** "was ist gerade angesagt", "mach mir was Virales", a Roblox hit to port, and weekly (section d =
> the 20-minute routine). Trends move in days: anything here older than two weeks is history, re-run the routine.
> Research notes of 2026-11-30 (no skeptic pass, usage limit). The D1 of new risers in [[platform-data]] sections 3-4 is
> inflated by a tiny first day; this file reads daily values, and `scripts/fn_platform.py` now weights by players.
> Paths starting with `S/` point into the research workspace; frames: `references/frames/trends_now/`.
>

Research file for `fortnite-map-builder` v3, key `trends_now`. Written 2026-11-30. It is a trend sheet a map maker
can act on this week, plus the routine that rebuilds it every Monday. It extends `trend-radar` (PC-only) (v2) and
[[platform-data]] sections 4 and 7. It does not repeat them.

**Tags.** `[api]` = Epic data API snapshot in `S/epic` (all 286,156 islands, full days 23-29 Nov 2026; the
platform's own Fri-Sun / Mon-Wed trend that week is **1.38**). Commands are `fn_platform.py` plus four small research
scripts in `S/v3/research/_tn_scripts/` (`newwords.py`, `multifind.py`, `daily.py`, `d1check.py`; section 4).
Daily numbers are 23 → 29 Nov. `[web:<key>]` keys are listed in section 7. `[yt:<id>]` = YouTube search row
(views and age as shown on 2026-11-30). `[yt:<id> fN]` = a frame I looked at. `[ref:<file> §n]` = the new v3
references. `[skill:trend-radar]` = v2. `(guess)` = my inference. FFS = the Fortnite-fit score from
[[fortnite-fit]] §6, written as `FFS n (C1 a, C2 b, C3 c, C4 d, C5 e)`.

**Frames:** 9 videos, 17 picks with captions in [[frames/trends_now/captions|captions]]. No TikTok page could be
read (it returns an empty shell), so YouTube Shorts view counts are the stand-in for TikTok here.

---

## 0. The six findings that matter

1. **The time from a Roblox hit to its Fortnite port is now 4-11 days, not about 2 months.** Roblox release dates
   come from [web:newtoplay]. The first Fortnite day with players comes from [api]:
   - Steal with Spider Arms: 25 Nov on Roblox, 29 Nov on Fortnite (4 days).
   - Fish for Secret Animals!: 19 Nov → 27 Nov (8 days).
   - 100 Miles Down the River: 17 Nov → 27 Nov (10 days).
   - Clean The Ballpit!: 15 Nov → 25-26 Nov (10-11 days).

   This contradicts v2 `trend-radar` (PC-only) §4 ("a Fortnite version within ~2 months is the observed lag"). Two creator
   accounts port in series: `dab` made Shoot Arrows For Animals and a FISH FOR SECRET ANIMALS 🎣 (7894-9836-5600), and
   `forsgames` made CLEAN THE BALLPIT and SURVIVE YOUR IDEAS [api, creator codes checked]. Skeptic note: the Fish for
   Secret Animals! numbers below (2,205 → 1,035 → 153) belong to a different creator's island (`biene`, 0425-2380-2913);
   the `dab` copy is small but rising (533 → 822 on 28-29 Nov).
2. **Most fast ports die within 48 hours.** The quick copies of the week:
   - Fish for Secret Animals!: 2,205 → 1,035 → 153 players a day.
   - CLEAN THE BALLPIT (one of the copies): 1,313 → 230 → 65.
   - 100 MILES DOWN RIVER: 7,419 → 1,468.
   - +1 Drill Evolution: 32,681 → 2,427 in five days.

   The ports that stay already had D1 of 25 or more on their second day:
   - THROW FOOD FOR ANIMALS: D1 26-37.
   - Relentless Battlegrounds: D1 41-58.
   - Steal An Egg: D1 37-53.

   A port earns its place by its loop, not by being first [api].
3. **The 7-day mean D1 overstates new islands.** The first tiny day of a new island often reads D1 100 %. Of 38 new
   risers with D1 data, 7 have a mean D1 at least 5 points above their last two days [api, `d1check.py`]. The worst
   cases:

   | Island | Mean D1 | Last two days |
   |---|---:|---:|
   | CHAPTER 2 FFA [OG MOVEMENT] | 53 | 28-31 |
   | Relentless Battlegrounds | 62 (unweighted mean incl. a 100 on a 12-player day; `fn_platform island` prints 46) | **50, 41** (corrected from "41-58"; 58 was day 2, so it falls every day) |
   | Find Anomalies | 29 | **4** |
   | SCP EVOLUTION | 29 | 17-22 |

   [[platform-data]] §3 and §4 print the means. **For any island live under 7 days, quote the D1 of the last two
   full days.**
4. **Native verbs decide which Roblox trends can be built.**
   - Three of this week's Roblox breakouts fit Fortnite better than Roblox: One Block Horrors But Gun (mine with the
     pickaxe, build, shoot at night), the hitman game Silent Killer Simulator, and ability "battlegrounds" brawlers.
   - The rest need Verse simulation or gore: Draw Your Cart (drawing UI), the Hyper Realistic Ragdoll / Crash Engine
     physics sandboxes, and the lane-throw luck sims (an FFS of 5 as usually built).
5. **Most "risers" are click traffic.** Of the 47 islands that were new this week (day 1 under 100 players) and had
   3,000+ players on the last day, the ones with a D1 value split (skeptic re-run: reproduces with the 7-day mean D1, and
   9 of the 47 have no D1; with the D1 of the last two days, which this report itself recommends, the split is 5 and 19):

   | D1 band | Islands |
   |---|---:|
   | 25 % or more | 7 |
   | 12 % or less | 21 |

   The biggest seasonal and meme hits sit at D1 3-7 [ref:platform-data §4] [api]:
   - GRINCH PROP HUNT: 0 → 147,792 a day in three days, D1 7.
   - Pirate Token islands: D1 3-7.
   - New Jupiter-meme islands: D1 3-9.
6. **The Trending row is confirmed but cannot be seen in the data.** Epic's post of 2026-11-11 says:
   - it is a test;
   - it measures CCU growth against the island's own usual pace and against other islands;
   - players who come by search, recently played, creator page, island code or link count most;
   - genre-row traffic counts less;
   - islands rotate out after they peak [web:E-NOV26].

   The API cannot show which island sits in which row. One-day spikes of 5-30x, followed by drops of 30-50 %, match
   that description (guess, section 5).

---

## 1. (a) The trend sheet: 21 items

How to read each item:
- **Window** uses three levels:
  - **early**: the Roblox release or meme is 14 days old or less, and no Fortnite island with this shape has 1,000+
    players a day;
  - **peak**: the Fortnite leader has 10,000+ a day and is growing at least as fast as the platform, with 3-10
    islands above 1,000;
  - **late**: the leader grows slower than the platform for the week, or 10+ islands are above 1,000, or there are
    50+ new titles in a week.
- **Retention** quotes the leader's daily D1 of the last two days.
- **Verdict** is one of: **build** (a new map), **title word** (borrow the word for a map that already works), or
  **skip**.

### A. Roblox-born formats

**1. Lane-throw luck sims: "Throw / shoot / fish ___ for animals"**
- **What it is:** throw or shoot something down one long lane. Distance unlocks rarer zones, and the zones hold
  animals to collect. Luck multipliers and an event clock sit on top.
  - In the Fortnite version I saw one lane with a centre line, zone names, "x57.76 LUCK" at the top and an event
    timer [yt:aPJHzVvpxUc f1].
  - The hub has a code pad, a leaderboard with strength, animals and cash, and a currency stack bottom left
    [yt:aPJHzVvpxUc f2].
- **Roblox:**
  - Throw Food For Animals was **#4 for November**: 224,193 average players, up 1,689 % from 12,532, with a peak of
    2,474,602 [web:rostats-11]. It is falling now: −29 % week over week, 133,145 live on 30 Nov [web:rblx-w48]
    [web:rblx-live].
  - The family keeps multiplying. Live counts on 30 Nov, about 135K combined without the original [web:rblx-live]
    [web:newtoplay]:

    | Game | Live players | Released |
    |---|---:|---|
    | Shoot Arrows For Animals! | 26,606 (record 244,657) | 18 Nov |
    | Fish for Secret Animals! | 22,508 | |
    | Throw a Friend for Monsters | 20,839 | |
    | Fish For Sea Animals | 17,613 | |
    | Snipe For Animals | 17,094 | 28 Nov |
    | Wake Up An Animal | 13,010 | |
    | Throw An Egg Into Space | 12,864 | |

  - Throw a Seed set a record of 279,395 [web:rblx-w48].
- **YouTube:**
  - Roblox gameplay: "Spending $8,592,693 In Throw Food For Animals" 453,733 views in 2 days [yt:rJ88ZmXSryU]; a
    Short at 1.2M [yt:Wc7xQMB9fWk]; Shoot Arrows 358,692 views in 4 days [yt:6woet8nCC-8].
  - The Fortnite version's coverage is code videos: 11,913 views in 6 days [yt:gTeLUykj5sI], Shorts 10-11K.
- **Fortnite status** [api]:
  - The word: 82 titles; 10 islands at 1,000+ a day.

  | Island | Players a day | Daily D1 | Trend vs platform |
  |---|---|---|---|
  | THROW FOOD FOR ANIMALS 3347-8458-3151 | 175,538 → 87,893 (−50 % while the platform rose) | 26 → 37 | 0.59 vs 1.38 |
  | Shoot Arrows For Animals (Pirates Event) 8809-5211-4922 | 778 → 10,017 → **96,176** | 24-25 | rising |
  | SKI JUMP FOR ANIMALS | 2,829 → 37,532 → 30,536 | 21-22 | |
  | Score Goals To Animals | 36,223 → 10,547 | 18 | collapsing |
  | Fortnite copies of "Throw a Seed" | best about 170 a day as a 7-day mean (one day 650) | | 18 titles matching the loose regex /seed/ (not only exact copies), none at 1,000+ |

- **Window:** late for "throw food". Peak for the new verbs ("shoot arrows", "ski jump").
- **Title word:** a new verb in front of "for animals", for example "SNIPE ... FOR ANIMALS" (no Fortnite title yet).
  The second half of the title is already crowded.
- **FFS:**
  - As usually built: **5** (C1 1 press and watch the flight, C2 1, C3 1, C4 1 one Verse-moved throw per player, C5
    1).
  - Reshaped with the native bow, or with native movement for the jump: **7** (C1 2, C4 2).
- **Retention:** the leader reaches D1 31-37 only now that the crowd has left. The new copies sit at D1 18-25. The
  genre median (clicker_evo) is 14 / 2 [ref:platform-data §2].
- **Verdict:** skip as a new build. "Throw a Seed" shows that a Roblox hit's name does not pull on Fortnite once
  the slot is taken.

**2. Steal sims, second wave (egg, spider arms, packs)**
- **What it is:** steal from other players' bases and defend your own, with a gimmick on top (a mutation egg, spider
  arms to climb, card packs).
- **Roblox:**
  - Steal An Egg and Collect Rare Pets is **#1**: 799,741 average in November, peak 7,622,107, −40.4 % against
    October [web:rostats-11]; 1,106,568 live on 29 Nov [web:rblx-w48].
  - Steal with Spider Arms: released 25 Nov, 26,968 live [web:newtoplay] [web:rblx-live].
  - Steal an Anime Pack: 26,652 live [web:rblx-live].
  - Steal a Brainrot is cooling: −56.1 % in November [web:rostats-11].
- **YouTube:** Roblox Steal An Egg 1,017,158 views in 3 days [yt:aT6bA9bKI28]. On the Fortnite side, Shorts with
  SypherPK and Maddynf play Steal an Egg (1.1K-12K) [yt:MBIAWgFwJIA] [yt:ElOt6j2jfNs].
- **Fortnite status** [api]:

  | Island or group | Players a day | D1 |
  |---|---|---|
  | Steal An Egg 6898-9449-5160 | 140,245 (trend 1.16, below the platform) | daily 37-53 |
  | STEAL THE BRAINROT EGG (2 days live) | 33,353 on 29 Nov | |
  | "egg" titles | 542 listed, 29 at 1,000+, 20 new in the window | median 12 |
  | STEAL WITH SPIDER ARMS | 506 on its first day | |
  | +1 Spider Arms (a different shape) | 7,723 → 943 | |
  | Pack a Soccer Card | 1,929 | **42 / 24** |
  | Pack a Anime Card | 626 | 25 / 13 |

- **Window:** late for egg; early for the next gimmick word.
- **Title word:** the gimmick ("SPIDER ARMS", "PACK"), never "brainrot" again.
- **FFS:** **7** (C1 2, C2 1, C3 1, C4 2, C5 1). Spider-arms climbing as custom movement drops C4 to 0-1 → **5-6** (7 minus 1 or 2; "6" was the upper end).
- **Retention:** good when it is a real steal-and-defend sim (D1 40-56) [ref:platform-data §6]. The gimmick-only
  copies sit at D1 8-12.
- **Verdict:** build only with the full sim package and daily updates [ref:roblox-method]. The gimmick alone is a
  title word.

**3. "Battlegrounds" ability brawlers**
- **What it is:** a free-for-all melee and ability fighter in the style of The Strongest Battlegrounds or Jujutsu
  Shenanigans. Characters with element moves, combos and knockback.
  - The Fortnite short shows the island name in the top bar, a blocky character casting ice spikes, a small health bar
    at the bottom centre and one item slot [yt:KPWcPsU-Ofw f1, f3] (checked). A pet dog is visible only in f3. The one
    item slot holds a gun with infinite ammo (shotgun in f1, rifle in f3), so the island is not gun-free: the picks
    caption "ability fight, not gunplay" is too strong.
- **Roblox (established genre):** Jujutsu Shenanigans 84,816 average (−35.5 %); The Strongest Battlegrounds 51,063;
  Kit PVP FFA +5,686 % in a week [web:rostats-11] [web:rblx-w47].
- **Fortnite status** [api]:
  - **Relentless Battlegrounds 9481-9173-5194:** 2,283 → 135,189 → **139,574** a day; 45 min per player; 1.67
    sessions per player per day; peak CCU 8,554; daily D1 58 / 50 / 41.
  - Jujutsu Shenanigans (Fortnite): climbing steadily, 547 → 2,294, D1 15-27 (corrected from 20-27).
  - "battlegrounds": 105 titles, only **1** island at 1,000+. Five new in the window.
- **YouTube:** almost none for the Fortnite island: 2.1K on its Shorts [yt:KPWcPsU-Ofw]. The growth came from inside
  Discover (guess).
- **Window:** early on Fortnite (the leader is 5 days old). Peak on Roblox.
- **Title word:** "BATTLEGROUNDS".
- **FFS:**
  - With a Verse ability system and own animations: **7** (C1 3, C2 1, C3 1, C4 1, C5 1).
  - With native melee, mythic-style ability items and granters only: **9**.
- **Retention:** strong but falling. Daily D1 58 → 50 → 41. "The best of all new risers" is (unverified): not ranked against the other new islands.
- **Risks:** anime names and characters are IP. The 45-minute session hides a D1 that drops every day (58 → 41):
  re-measure next week.

**4. One Block Horrors But Gun (one-block survival + night monsters + guns)**
- **What it is:** each player stands on one block in the void and mines it. The block keeps dropping new materials by
  phase: "Progress 37 / 70" with an "Advancement" toast. At "Night falls in 0:03", horror creatures attack and you
  shoot them. Skeptic note: the frames show the progress bar, the toast, a crafting table, saplings, a night timer and a
  gun hotbar; no mining, no dropping and no creature is visible in f2/f3. The creature plus golden pistol comes from the
  thumbnail only. In f3 the island is already wider than one block (trees, grass). "240 steps" as a total is
  (unverified): f3 shows 146 / 240 once and the bar max may change by stage.
  - The HUD is Minecraft-style: hearts, hunger, hotbar and a Shop button [yt:5KX4pSIn6MI f2, f3].
  - Thumbnail: a player with a golden pistol against a tall black horror creature [yt:5KX4pSIn6MI thumb].
- **Roblox:** listed as released **28 Nov**, but the same tracker shows 6,516 players three days earlier → 36,492
  [web:newtoplay], so the release date is approximate (a soft launch, guess). 73,843 live on 30 Nov,
  **#11 on all of Roblox** [web:rblx-live]. Marked "new" at #46 on 28 Nov [web:trendoday-1128].
- **YouTube:** 14,019 views in 21 h [yt:5KX4pSIn6MI]; 63,735 in 5 h for an Indonesian video [yt:dd0wN4zmr0k]; a Short
  "Rise or Flop? ... Roblox's #1 Rising Game" [yt:iQwSLPt7Wss].
- **Fortnite status:** **open.** "one block horror" has 0 titles; "one block" has 52 titles, the best at 688 a day
  (ONEBLOCK BLOCK EDITION, D1 8) [api].
- **Window:** very early (2-5 days old on Roblox).
- **Title word:** "ONE BLOCK".
- **FFS:** **8** (C1 3 pickaxe harvest + build + shoot are all native, C2 1 the phase drops of the block, C3 2 a
  progress bar and a night timer, C4 2 creatures capped at 30, C5 0 because no island at 1,000+ has this shape).
- **Retention:** unknown. The closest native shape is zombie co-op survival at 7.3-7.6K a day with D1 14-20
  [ref:fortnite-fit §7.2].
- **Risk:** the blocky Minecraft look is someone else's trade dress (guess). Use an own look, for example a crate or
  meteor rock that spawns things.

**5. Hitman / silent killer (and the party-murder retainers)**
- **What it is:** sneak into a party or a house full of NPCs, eliminate the target, carry the body away and do not
  get caught. I saw a player carrying a "BODY" at night [yt:O7j6QYsUJiU f1] (checked) and, in f2, a pool at night with three
  characters in the background and one in the foreground: an "NPC guest crowd" is (unverified), they could be players,
  and no target or kill is shown.
- **Roblox:**
  - Silent Killer Simulator: released **24 Nov**, +4,038 % in a week [web:rblx-w48], 17,870 live [web:rblx-live]. A
    Short claims it passed Arsenal [yt:3my2UpkE0SE].
  - Murder Mystery 2 is falling: −49.4 % [web:rostats-11].
- **YouTube:** small so far (4-14K long-form, Shorts up to 28K) [yt:O7j6QYsUJiU] [yt:v6QbJBOCJ1w] [yt:A4Lfi7AepF8].
- **Fortnite status:** **open** for the hitman shape. "silent killer|killer sim" has 2 titles, neither with players
  (corrected from "0 titles"); "hitman|assassin|silent killer" has 55 titles, 17 with players, 1 at 1,000+, and the top 3 are
  clickers (+1 Assassin Leveling 5,415 a day, D1 6). That no non-clicker hitman island exists below the top 3 is (unverified). The hidden-killer verbs retain best on the platform [api]:

  | Island | Players a day | D1 / D7 or daily D1 |
  |---|---:|---|
  | Murder Mystery | 103,459 | 38 / 27 |
  | Party Murder 4Fun | 3,236 | **daily 57-62** |
  | EMP Party Murder | 1,728 | daily 51-56 |

- **Window:** early.
- **Title word:** "HITMAN" or "SILENT KILLER".
- **FFS:**
  - NPC hitman: **8** (C1 3 native knife / silenced pistol, C2 1 target and suspicion system, C3 2 target card + heat
    stars, C4 2 at 30 NPCs or fewer, C5 0).
  - PvP version, one hitman among look-alike NPCs: **9** with Murder Mystery as the proof.
- **Risk:** carrying bodies and killing party guests may clash with the island's age rating and Epic's content rules
  (guess; check before pitching).

**6. River / raft journey co-op survival**
- **What it is:** a squad travels a long river on a raft. Mile counter, "Reach camp before dark", hunger and health
  bars, a party gate ("ALL ABOARD! Leaving in 1") [yt:eeGPWTFe9eM f2, f3] (checked; both frames also carry a meme
  face-cam overlay). "Adding wood to go faster" and "night creatures" are not visible in these frames: (unverified). Same
  family as Dead Rails and A Dusty Trip (guess).
- **Roblox:**
  - 100 Miles Down the River: released **17 Nov**, record 91,413 [web:rblx-w47], 28,592 live [web:rblx-live].
  - Relatives: 100 Days at Sea 15,560 and River Hunter 17,089 (released 23 Nov) [web:rblx-live] [web:newtoplay].
- **YouTube:** 513,992 views in 2 days [yt:eeGPWTFe9eM]; 179,848 in 22 h [yt:ZYqSYFoKZXA]; 116,082 in 5 days
  [yt:bPNUEWsuKog].
- **Fortnite status** [api]:
  - 100 MILES DOWN RIVER (3blokes): 7,419 → 1,468 a day, D1 24.
  - 100 MILES DOWN THE RIVER (parallaxstudios): 961 → 1,030, D1 50 on a small base.
  - Older relatives: ZOMBIE TRAIN [DEAD RAILS] 12,391 → 4,134, D1 20; 99 NIGHTS WITH VERITY 16,284, D1 11.
- **Window:** early on Fortnite. The copies are weak, which leaves a quality gap. Peak on Roblox.
- **Title word:** "DOWN THE RIVER" or "100 MILES".
- **FFS:**
  - With a native boat or vehicle: **8** (C1 3 drive + shoot creatures, C2 1 the journey and night clock, C3 1 hunger
    and distance panel, C4 2, C5 1).
  - With a Verse-moved raft carrying four players: **6** (C4 0-1).
- **Retention:** a finished run is the no-return trap [ref:platform-data §5]. It needs a reason to sail again
  (unlocks, a longer river, a daily route).

**7. Ragdoll / crash-physics sandboxes**
- **What it is:** hurt ragdoll dummies with tools (gore, damage logs), or crash soft-body cars.
  - In Hyper Realistic Ragdoll I saw a sniper hitting a dummy with gore particles and a "Head burst ... brain damage,
    98% blood" log, and a weapon unlock menu (45 / 72) [yt:pOXZ_6RQLdg f1, f2].
- **Roblox:**
  - Hyper Realistic Ragdoll: released 9 Nov, #13 for November (75,134 average), 73K now [web:rostats-11]
    [web:newtoplay].
  - Crash Engine: released 26 Nov, 34,038 live [web:rblx-live].
  - BloxNG [CRASH PHYSICS] 21,815; Dummy Lab 14,200; Superhero Ragdoll 12,132; Realistic Ragdoll MMA 9.3K
    [web:rblx-live] [web:newtoplay].
- **YouTube:** 587,772 views in 3 days [yt:pOXZ_6RQLdg]; "How Did This Game Get UNBANNED.." 385,417 [yt:VHj4G5lTx0E].
  Crash Engine 39,276 [yt:0BOeMeDdtuU].
- **Fortnite status** [api]:

  | Island | Players a day | D1 |
  |---|---:|---|
  | +1 RAGDOLL EVOLUTION | 20,329 | 9 |
  | Ragdoll Physics Lab | 8,504 | 9 |
  | Hyper Realistic Ragdoll | 2,925 | daily 19-28, 32.6 min |
  | Ragdoll Crash | 2,757 | 6-12 |
  | **CAR CRASH BATTLE** | 6,130 (trend 1.34) | **30 / 11** |

- **Window:** peak on Roblox. Late or crowded on Fortnite (32 "ragdoll" titles).
- **Title word:** "CRASH".
- **FFS:**
  - As on Roblox: **2** (C1 0 simulated bodies, C4 0 physics bodies / General Physics beta).
  - Reshaped as a native vehicle crash derby: **9**.

  Fortnite vehicles do not deform, so the soft-body hook does not survive the reshape. Gore is not an option.
- **Verdict:** skip the sandbox. A car crash derby is a separate, mid-sized idea.

**8. "Clean the ___" satisfying co-op chores**
- **What it is:** clean a ball pit, power-wash or vacuum with friends, upgrade the tool, with ASMR-type satisfaction.
- **Roblox:** Clean The Ballpit!: released 15 Nov, 22,074 live, #29 by daily rank on 28 Nov [web:rblx-live]
  [web:trendoday-1128].
- **Fortnite status** [api]:
  - CLEAN THE BALLPIT (forsgames): 6,600 → 4,128 a day, D1 13.
  - Six more copies in two weeks, the second best 1,313 → 65.
  - 21 "ball pit" titles.
- **Window:** late on Fortnite after 2 weeks.
- **Title word:** "CLEAN THE".
- **FFS:** **6** (C1 2, C2 1, C3 1, C4 1 many collectible balls, C5 1).
- **Retention:** D1 13. **Verdict:** skip.

**9. Job / shop tycoons (bakery, barber, burger, supermarket, internet cafe)**
- **What it is:** run one shop on a plot, serve customers, expand the building.
- **Roblox** [web:rblx-live] [web:newtoplay] [web:rostats-11]: Build a Bakery 20,541 live; Barber Empire 16,726
  (released 24 Nov); Warnetopia: Internet Cafe 13,725 (19 Nov); Cook Pizzas 9.7K; LINE UP! Metro Tycoon +1,260 %.
- **Fortnite status** [api]:

  | Island | Players a day | D1 / D7 or daily D1 |
  |---|---|---|
  | BUILD A SUPERMARKET | 64,475 | 15 / 3 |
  | My Giant Burger | 36,321 | daily 12-14 |
  | MANSION TYCOON | 4,153 → 20,829 in 2 days | |
  | Barber Tycoon | 222 (best "barber") | |
  | "bakery" | 8 a day as a tycoon | |
  | "internet cafe" | 8 a day | |

  "barber", "bakery" and "internet cafe" are open words.
- **Window:** peak.
- **Title word:** the job noun ("BARBER", "BAKERY").
- **FFS:** **7** (C1 2, C2 1, C3 1, C4 2, C5 1).
- **Retention:** tycoon median D1 15 / D7 2 [ref:platform-data §2].
- **Verdict:** a title word on a sim only with the full persistence package. Otherwise skip.

**10. Anomaly-shift horror ("find the anomaly", "sell X [anomaly]")**
- **What it is:** work a shift (pizza, fries, ramen, baby care). Spot what changed, report it, survive the night.
- **Roblox:** Find The Anomaly released 26 Nov, 15K [web:newtoplay].
- **Fortnite status** [api]:
  - "anomal": 115 titles, 11 at 1,000+, median D1 14.
  - Find Anomalies 0117-5302-6732: 24,862 → 28,356 a day, but **daily D1 4**.
  - Sell Pizza [Anomaly]: 4,376, D1 16 / 2, 28 min.
  - ANIMAL HOSPITAL: ANOMALY: 8,285, D1 14.
- **Window:** late for the word; but Sell Pizza [Anomaly] rose 649 → 15,588 a day in 7 days with D1 16-18 (checked), so
  the shift-job variant is still climbing.
- **Title word:** "ANOMALY".
- **FFS:** **8** (C1 2, C2 1, C3 2, C4 2, C5 1).
- **Retention:** story content that is finished after one run. **Verdict:** skip.

**11. "Survive your ideas" / "would you rather but it happens"**
- **What it is:** players' prompts or choices turn into hazards that everyone must survive.
- **Roblox:** Survive Your Ideas: released 3 Nov, 35,210 average, 11,846 live (falling) [web:rostats-11]
  [web:rblx-live]. Would You Rather: Super Hero Tower +1,796 % [web:rblx-w48].
- **Fortnite status** [api]:
  - SURVIVE YOUR IDEAS (forsgames): 10,167 → 4,095, D1 15.
  - WOULD YOU RATHER BUT IT HAPPENS: 1,539, D1 6.
  - "would you rather": 40 titles.
- **Window:** late.
- **Title word:** "BUT IT HAPPENS".
- **FFS:** **6**. C3 falls to 0 if players type their ideas; vote pads keep it at 2.
- **Verdict:** skip.

**12. Tower defense, reshaped as build-and-defend**
- **What it is:** hold a point against creature waves and get stronger between waves.
- **Roblox:**
  - Toilet Tower Defense: +468.7 % in November (22,332 average), 54,749 live [web:rostats-11] [web:rblx-live].
  - Cameraman Tower Defense: +98.8 %, record 151,614 [web:rostats-11] [web:rblx-w47].
  - Tower Defense Simulator: 16,203 live.
- **YouTube:** "I MADE A NEW TOWER DEFENSE GAME ON ROBLOX" 70,754 views in 3 days [yt:_GXEyBUTFRw].
- **Fortnite status** [api]:
  - Only **2** tower-defence islands at 1,000+ a day:
    - Defend the Beach: 2,978, D1 15.
    - BRAINROT TOWER DEFENSE 5488-9032-1549: 2,160, **daily D1 38-52, 68 min per player, 2.03 sessions per day**,
      growing 1,616 → 2,987. Skeptic note: the snapshot classifies it as steal_collect with tags simulator / tycoon /
      casual, not as a defence shooter; what it plays like is not found, so using it as proof for build-and-defend is weak
      (guess: its D1 may come from a steal / collect loop).
  - Related native shape: Bed Wars 132,866, D1 33 [ref:platform-data §3].
- **Window:** early on Fortnite. Evergreen on Roblox, driven by updates.
- **Title word:** "TOWER DEFENSE".
- **FFS:** naive top-down **2**; reshaped (native building + turrets at fixed spots + 30 creatures or fewer) **9**
  [ref:fortnite-fit §8.4]. Conflict: fortnite-fit §7.2 says the best tower-defence island found has 8 players a day
  (partial snapshot); the full snapshot shows Defend the Beach 2,978 and the island above, so that ref line is outdated,
  but its proof for the 9 is the zombie co-op / Bed Wars relatives, not these two.

**13. Physics sports parties (ragdoll soccer, volleyball, basketball)**
- **Roblox** [web:rostats-11] [web:newtoplay]: Ragdoll Soccer 30,491 average (new); Volleyball Legends 43,294;
  Practical Basketball +556 %; Slap Volleyball 8.2K (released 18 Nov).
- **Fortnite status** [api]:

  | Island | Players a day | D1 / D7 or daily D1 |
  |---|---|---|
  | Soccer / Football | 53,751 | 19 / 16 [ref:platform-data §7] |
  | Bean League Football (Fall Guys) | 7,108 | daily 15-20 |
  | [NEW] Basketball Genesis | 2,831 | 20 / 7 |
  | Ragdoll Soccer | 79 → 4,201 → 2,806 | 5-17 |

- **Window:** peak on Roblox. Mid on Fortnite.
- **Title word:** "RAGDOLL SOCCER" is taken. Use the sport and one twist.
- **FFS:** "shoot the ball" **10**; Verse-moved ball **1** [ref:fortnite-fit §8.2].
- **Retention:** median D1 18-20. **Verdict:** only as a mode on top of a native format.

### B. Memes, platform events, Fortnite-native risers

**14. "Jupiter 2011 Incident" (TikTok meme)**
- **What it is:** a made-up story about a disastrous trip to Jupiter by streamers. It is told through fake black-box
  audio and "keys" monsters, and started on TikTok on **21 Nov 2026** [web:kym-jupiter].
- **YouTube / TikTok:** "The Jupiter 2011 Incident" 3,611,670 views in 5 days [yt:opHe7ElRcI8]; Shorts at 4M
  [yt:BF_pHpUqjuo] and 3.8M [yt:8V-FvfBiIJE]; 1,394,111 in 2 days [yt:guX6qKlJYqo].
  - Fortnite-themed Shorts: 475K [yt:6NtjJtIjOQo], 76K [yt:ubJI7M4D7Xg].
  - One shows an item-shop-style mock "Jupiter 2011 Set" (not gameplay; rejected) [yt:6NtjJtIjOQo f3].
- **Fortnite status** [api]:
  - 17 titles, 12 of them new within the week.
  - **SCREAM AND RUN [HORROR] [JUPITER] 2522-4269-4932:** 34,558 → **71,371** (Sat) → 66,960; trend 1.85 vs 1.38;
    daily D1 20 → 31 → 26.
  - New meme-only islands: JUPITER 2011 [HORROR] 7,112, D1 3; 2011 JUPITER INCIDENT 5,928, D1 4; Jupiter Incident
    2011 2,527, D1 8.
- **Window:** peak for the word now. Memes like this fade within weeks (guess).
- **Title word:** "[JUPITER]" as a bracket tag.
- **FFS:** not applicable (it is a word); the host format decides.
- **Rule:** put the tag on a map that already works. Never use the real streamers' names or faces: Epic forbids real
  photos of people in thumbnails, and it would be impersonation [ref:fortnite-fit §5].
- **Verdict:** title word only.

**15. Ape / gorilla chase horror (GILLA, GRILLA, Lethal Ape)**
- **What it is:** one player or monster is a huge ape that hunts the rest through a building. It comes from VR
  (Gorilla Tag-style horror) and Roblox.
- **Roblox:** Lethal Ape Experience 19,285 live [web:rblx-live].
- **YouTube:** Gilla VR and Lethal Ape Shorts at 25-34K [yt:lgwS4_uLw1M] [yt:oDZC4tB82xo].
- **Fortnite status** [api]:

  | Island | Players a day | Daily D1 |
  |---|---|---|
  | GRILLA [HORROR] | 236,710 → 96,960 (trend 0.53) | 16-19 |
  | GILLA [HORROR] | 106,029 → 231,297 → 187,580 | 14-18 |
  | GORILLA HIDE AND SEEK | 131,819 → 59,795 | 7-12 |

  The word: 82 titles, 6 at 1,000+, 9 new in the window.
- **Window:** late (the first leader has halved).
- **Title word:** "GILLA" is taken.
- **FFS:** **8** (C1 3 run and hide, C2 1, C3 2, C4 1 own monster model, C5 1).
- **Retention:** daily D1 14-19. Conflict with the old wording "the horror median": platform-data §2 gives the horror median as 11 / 2, so GRILLA / GILLA sit above it. **Verdict:** skip.

**16. Pirate Token (Battle Royale event)**
- **What it is:** a rare Battle Royale chest item (about 1 in 700,000) that unlocks Pirate Shop access. It can be
  found until **5 Dec 2026**, when Treasure Hunters ends, and activated until 15 Dec [web:pirate-token].
- **YouTube:** "NEW *BEST* Method To Get the PIRATE SHOP TOKEN" 586,390 views in 6 days [yt:DjkqnZmxKeU]. A 10-day
  marathon livestream [yt:owr43Im35ZM]. A Short "This CREATIVE MAP got me the PIRATE SHOP ACCESS" [yt:lN3WtfsUsZE].
- **Fortnite status** [api]:
  - 73 "token" titles, 17 new in the window.
  - CHEST FREE FOR ALL STAR WARS FFA TOKEN: 3,947 → 24,434 → 18,162, D1 10-12.
  - TOKEN RELOAD: 11,027 → 4,617, D1 5-7.
  - Pirate Token Simulator: 5,828, D1 3.
  - Pirate Token: 5,676, no D1 yet.
- **Window:** dies on 5-15 Dec.
- **FFS:** not applicable.
- **Verdict:** **skip.** A Creative island cannot give the token; the titles promise something they cannot deliver
  (guess: this is the kind of misleading metadata moderation removes). It is still useful as proof that search
  traffic follows a word (section 5).

**17. Chapter 2 / OG movement nostalgia**
- **What it is:** free-for-all, 1v1 or box fights with the old Chapter 2 movement and loot. Clips are sold as
  "keyboard ASMR + 144 Hz" [yt:Dkrd28qU6C8 f2].
- **Fortnite context:** the OG Pass ends 5 Dec 2026 and the next OG era comes in late 2027 [web:og-pass]. Chapter 8
  is expected on 5 Dec; the name and date are not official [web:th-end].
- **Fortnite status** [api]:
  - **CHAPTER 2 FFA [OG MOVEMENT] 6384-0743-5068:** 1,115 → 4,228 → 307,350 → **568,666** a day in 3 days; daily D1
    28-31, not 53.
  - OG Movement [FFA] 56,793 (7-day mean), D1 24 / 16 (corrected from 21 / 13), but it falls 114,542 → 18,190 over the
    week (trend 0.31): the older OG-movement islands lose players to the new one (guess). The OOGGHI FFA 22,335, D1 36 / 15 (checked), rising.
  - The words: "og movement" 114 titles, 15 at 1,000+; "chapter 2" 452 titles, 8 at 1,000+.
- **YouTube:** little. The Fortnite clips are 1-5K. The jump came from Discover, not from video (guess).
- **Window:** peak.
- **Title word:** "CHAPTER 2".
- **FFS:** **10** (native).
- **Retention:** D1 28-31, solid for FFA (genre median 18) [ref:platform-data §2].
- **Verdict:** buildable inside the owner's own formats (box PvP, Red vs Blue) as a "CHAPTER 2" mode. Expect a
  crowd: 8 new OG-movement titles a week.

**18. Christmas / Grinch / Winterfest skins**
- **Fortnite status** [api]:
  - GRINCH PROP HUNT 9774-9427-4668: 0 → 2,930 → 77,529 → **147,792** in 3 days, D1 7.
  - Home Alone Escape Room Christmas IQ: 51,728, D1 6 / 1.
  - Christmas, Grinch, Santa, winter or snow words: 4,310 titles, 88 new in the window. "christmas" has 13 islands at
    1,000+, median D1 9. Winterfest or snow-globe words: 0 at 1,000+.
- **Window:** early to peak until about 1 Jan.
- **Title word:** "CHRISTMAS" or "GRINCH" (protected IP; generic Christmas words only).
- **FFS:** host format.
- **Retention:** a click trend everywhere [skill:trend-radar §3 seasonal].
- **Verdict:** use it as an event skin or update of a working map, never as the map.

**19. Pillars + minigames**
- **Fortnite status** [api]:
  - Minigame Pillars 8583-3368-8506: 4,374 → 3,666 → 7,569 → 36,411 → **118,316** → 117,718 → 74,975; D1 14 / 4 as the tool prints it (platform-data §3 prints 13 / 4; daily 13-14).
  - Party Minigames [Pillars] (Katoo): 20,992, D1 21-23, steady.
  - PILLARS itself: D1 33 / 18 [ref:platform-data §3].
- **YouTube:** "1vs1 MINIGAMES BATTLE" with Katoo, 25,957 views in 6 days (German) [yt:-a7GnHVwIE0].
- **Window:** peak (spike).
- **Title word:** "MINIGAME".
- **FFS:** **9** (C2 1 for the custom rotation of rounds).
- **Retention:** the minigame twist halves the D1 of plain Pillars (13-14 vs 33).
- **Verdict:** keep the Pillars core clean. Use minigames as a weekend mode at most.

**20. ASMR / "Fall Guys" obby escapes**
- **Fortnite status** [api]:
  - ASMR FALL GUYS OBBY WAX PARKOUR 0970-4275-5735: 133 → **43,877**, daily D1 10-11.
  - ESCAPE BARRY 2 FALL GUYS: 33,547, D1 7.
  - "fall guys": 926 titles, 47 new in the window. "asmr": 85 titles, 2 at 1,000+.
- **Roblox:** BARRY'S PRISON RUN! (OBBY) 11,996; Climb Keyboard Dumpling Tower Cute Squishy ASMR 9.5K (released
  10 Nov) [web:rblx-live] [web:newtoplay].
- **Window:** peak.
- **Title word:** "ASMR".
- **FFS:** **10**.
- **Retention:** no-return band (D1 7-11). The look and clip rules are in [ref:clip-parkour].
- **Verdict:** a clip tool, not a retention map.

**21. "World PvP" open-world free-for-all (FORT WORLD)**
- **Fortnite status:** FORT WORLD [WORLD PVP] 8861-0619-7858: 27 → 49,069 → 87,550 → 85,721 a day; 25 min per
  player; **1.80 sessions per day**; daily D1 15-18. Tags: strategy, base building, board game [api]. 11 titles with
  "world pvp" (12 with "fort world"); 1 at 1,000+.
- **What it plays like:** not found (no video, no web page). One Short exists at 925 views [yt:YM6odI8rtIE].
- **Window:** early.
- **Title word:** "WORLD PVP".
- **FFS:** not scored (the design is unknown).
- **Next step:** watch the island in game before judging it. The 1.80 sessions per day is a loop signal; the D1 of
  15-18 is not.

---

## 2. (b) The 5 best open opportunities, ranked

The ranking weighs four things: the shape is open on Fortnite (no island with this shape at 1,000+, or a leader
under a week old); FFS 8 or more after reshaping; evidence of a real loop somewhere (D1 25+ on a relative, or
Roblox growth over several days); and the owner's strengths (PvP, native systems).

| # | Opportunity (one sentence) | Why now | Main risk | FFS |
|---|---|---|---|---|
| 1 | **"One block survival: mine your block, build up, shoot what comes at night"** | Roblox #11 by live players within about 3 days (web numbers not re-checked by the skeptic) (6,516 three days earlier → 36,492 [web:newtoplay] → 73,843 live on 30 Nov [web:rblx-live]; the tracker's "released 28 Nov" conflicts with the earlier count, so treat 28 Nov as approximate); 0 Fortnite islands with the shape [api]; every core verb is native (pickaxe harvesting, building, shooting); ports now take 4-11 days | speed (ship a working loop within about 7 days or a port factory takes the word); no retention proof for the shape; avoid the Minecraft look; one block runs out (240 progress steps), so it needs phases or an endless night mode | 8 |
| 2 | **"Battlegrounds: an ability free-for-all, every player gets an element kit"** | Relentless Battlegrounds went 2,283 → 139,574 a day in 2 days with **D1 41-58 and 45 min** [api]; only 1 "battlegrounds" island at 1,000+; YouTube coverage close to zero, so a creator push would be alone in the space | the leader is ahead by a week; anime IP (no JJK / One Piece names); custom animations = engine risk; the leader's D1 falls every day (58 → 41): re-check on 7 Dec | 7 (9 with native items) |
| 3 | **"Hitman: blend into the party, take out your target, don't get caught"** (or the PvP version: one hitman among look-alike NPCs) | Roblox Silent Killer Simulator +4,038 % in its first week [web:rblx-w48]; Fortnite has 0 hitman islands outside clickers; hidden-killer verbs are the platform's best retainers (Murder Mystery D1 38 / 27, Party Murder 4Fun D1 57-62) [api] | the age rating (party guests, carrying bodies; guess); 30 NPCs or fewer; the stealth must be readable without a big HUD | 8-9 |
| 4 | **"It's zombie survival, but your squad sails a river and has to reach camp before dark"** | 100 Miles Down the River: 514K views in 2 days, record 91,413 [yt:eeGPWTFe9eM] [web:rblx-w47]; the Fortnite copies spiked and faded (7,419 → 1,468), which leaves a quality gap; the closest native proof is zombie co-op at 7.3-7.6K a day [ref:fortnite-fit §7.2] | a Verse-moved raft (use a native boat); finished-run content (needs unlocks and daily routes); co-op servers are small | 8 |
| 5 | **"Build-and-defend tower defense: build your fort, buy turrets, hold 20 waves"** | Roblox TD rising (Toilet TD +468.7 %, Cameraman TD record 151,614) [web:rostats-11] [web:rblx-w47]; only 2 Fortnite TD islands at 1,000+, and one of them holds **D1 38-52, 68 min** [api] (that island is classed steal_collect, see section 1 item 12: weak proof for the shape); the owner knows building combat | the naive TD (menus, top-down, 100 creeps) scores 2; it must stay native (building, turrets, 30 creatures or fewer) | 9 |

Close but not chosen:
- A "CHAPTER 2" mode for the owner's own box PvP or Red vs Blue (FFS 10, D1 28-31). It is the cheapest win, but a
  title word on an existing map, not an open new trend.
- Car crash derby (FFS 9; CAR CRASH BATTLE D1 30 / 11). The soft-body hook cannot be built.

---

## 3. (c) Dead or saturated: avoid as a build

| Trend | Numbers [api] unless tagged | Why it is dead |
|---|---|---|
| "+1 ___ Evolution" | 269 titles, 29 at 1,000+, median D1 13; +1 Drill Evolution 32,681 → 2,427 in 5 days; +1 Spider Arms 7,723 → 943; +1 Shrink Worm 35,079 → 5,773; SCP EVOLUTION 102,051 → 36,117, D1 17-22 | one verb, spike and empty [ref:platform-data §5] |
| "Eat / Drink the ___" | Eat the Ice Cream 10,328 → 127,780 → 64,486, daily D1 4-7; Drink The Ocean 6 / 2 | spike and empty |
| "Guess the meme song / logo" bridge obbies | 925 titles, 22 at 1,000+, median D1 7; Guess The Logo By Music 13,811 → 9,432, D1 6-8 | finished after one run |
| Pirate Token farms | TOKEN RELOAD 11,027 → 4,617, D1 5-7; Pirate Token Simulator D1 3; the event ends 5 Dec, activation 15 Dec [web:pirate-token] | false promise, then gone |
| Grinch / Christmas prop hunt | GRINCH PROP HUNT 147,792, D1 7; "prop hunt" median D1 8; "christmas" median D1 9 | seasonal click |
| Fast Roblox clones that only copy the name | Fish for Secret Animals! 2,205 → 153; CLEAN THE BALLPIT copy 1,313 → 65; Throw a Seed best 172 a day while the Roblox original set a record of 279,395 [web:rblx-w48] | the name does not carry, the loop does |
| K-pop Demon Hunters | 640 titles, 7 at 1,000+, median D1 20; Afterlight 152 → 29,450, but D1 8 | a 2025 film skin, now late |
| Italian brainrot characters ("Tung Tung Sahur") | 334 titles, 1 above 100 a day | dead word (brainrot steal sims still work) |
| Hello Neighbor | 119 titles, 1 at 1,000+, D1 3-8 | dead |
| City / bus / drive RP | Bus Driver RP 2.0: 724 → 87,736 a day, D1 10-13; MIAMI DRIVE CITY 68,902, D1 10; "city" median D1 15 | big empty city [ref:platform-data §5] |
| "Skins" in the title | 442 titles, best 7,603, D1 8 | click hook [skill:trend-radar §3] |
| AFK / XP maps | they lead YouTube searches for "fortnite map" (Whoods 25,473 in 3 days [yt:WFAvlBF4O48]; a Short at 118K [yt:AVHsuF0-IeI]); in the snapshot "xp / afk" titles reach at most 176 a day | XP for idling breaks the owner's compliance rule [ref:fortnite-fit §5] |
| Throw-food lane sim (the original wave) | THROW FOOD FOR ANIMALS 175,538 → 87,893, trend 0.59; Roblox −29 % in a week [web:rblx-w48] | late; only new verbs still rise |
| Ape chase horror | GRILLA 236,710 → 96,960; the word has 82 titles | late |

---

## 4. (d) The weekly 20-minute radar

Do this every Monday. Twenty minutes of work plus one background job on Sunday night.

**Setup.** Run with Python `-I -X utf8`, stdlib only.
```
F="python -I -X utf8 scripts/fn_platform.py"
T="python -I -X utf8 scripts"     # newwords.py, multifind.py, daily.py, d1check.py (copy them from S/v3/research/_tn_scripts/)
Y="python -I scripts/yt_search.py"
SNAP=<folder>/snap_<this Monday>   OLD=<folder>/snap_<last Monday>
```

**Background (Sunday night, not counted):** `$F pull-list $SNAP` then `$F pull-metrics $SNAP --prev $OLD`
(15-30 min). The API keeps only 7 days, so the weekly folders are the history.

**Minute 0-3: Fortnite risers**
- `$F summary $SNAP` gives the platform trend P (1.38 in the week of 29 Nov). Every island's growth is read against P.
- `$F risers $SNAP 60 --min-up 1000`. In the "new" block:
  - mark islands with 20K+ on the last day;
  - read the D1 column only for islands with 6-7 days of data.
- In the "established" block, trend / platform of 5 or more means Discover or Trending is testing the island. Check
  its D1 before you believe the riser.

**Minute 3-5: rising title words**
- Run `$T/newwords.py $SNAP 12 60`. It counts the title words of islands with no players on day 1 and 20+ on a later
  day, and compares them with the whole list.
- Flag a word when its lift is 10 or more and at least 12 new titles carry it. The right-hand column shows the best
  new island for the word.
- This week it flagged: jupiter (lift 65), token (22), chest (21), miami (20), kpop demon (17), evolution (15),
  "+1" (11), fall guys (7).
- Skip generic words (map, 1v1, christmas) unless the summed players jump.
- Keep at most 6 words.

**Minute 5-9: Roblox (WebFetch, three pages)**
1. `https://rostats.io/charts/<YYYY-MM>`: monthly table with the change against last month plus "Biggest risers".
   Ask for: rank, average, peak, change, the risers list, and new entries.
2. `https://rblxstat.com/blog/roblox-weekly-report-<Sunday's date>`: weekly risers in %, new all-time records,
   fallers.
3. `https://newtoplay.com/new-roblox-games`: release dates and players now, last 30 days, plus "Up-and-Coming (48 h)".

Shortlist a game when it was released within 21 days and has 10,000+ players now, or set a new record this week.
Then add live counts from `https://rblxstat.com/lists/most-played-roblox-games` if needed. Roblox's own `/charts` page
and rolimons render with JavaScript and are not readable here.

**Minute 9-14: Fortnite status for at most 8 names or words**
- `$T/multifind.py $SNAP 5 "one block=one block" "hitman=hitman|assassin|silent killer" ...` prints, per word:
  listed titles, islands at 100+ and 1,000+ a day, titles new in the window, summed players, and the top 5 rows.
- Read the status:
  - **open**: none at 1,000+;
  - **early**: 1-2 at 1,000+ and the leader has fewer than 7 days;
  - **crowded**: 10 or more new titles in the week.
- `$T/daily.py $SNAP <leader codes>` gives the daily players and daily D1:
  - **spike**: one day 5x or more, then −30 % = a Discover or Trending test (guess);
  - **climb**: rises 3 days or more in a row = real pull.
- `$T/d1check.py $SNAP` lists new risers whose mean D1 is inflated. Quote the D1 of the last two days.
- `$F words $SNAP "<word>"` gives the hit rate of a word you plan to put in a title [ref:platform-data §7].

**Minute 14-18: demand off the platform**
- `$Y "<roblox game name>" --n 12 --date week`: the top long-form views and their age.
  - 100K+ within 3 days = creator heat.
  - 500K+ = a mass trend.
  - Only Shorts under 30K = niche.
- `$Y "fortnite <word>" --n 12 --date week`: whether any Fortnite creator covers it (codes, "secret codes", a pro
  playing it).
- For a word without a game (a meme), run WebSearch "<word> meme" (Know Your Meme, news) to get the start date. A
  meme 10 days old or less is early.
- Leave 2 s between searches. On "no ytInitialData", wait 60 s and retry once.

**Minute 18-20: verdict and log**
- Write one row per candidate: trend | Roblox evidence | Fortnite status | window | leader D1 (last two days) | FFS |
  verdict (build / title word / skip). Then add one recommendation.
- Rules for the verdict (the thresholds 7 / 25 / 1.6 / 12 / 30 % are the author's own choices, no cited evidence: (guess)):
  - **build** only if all four hold: FFS 7 or more after reshaping; open or early; a loop signal (a D1 25+ relative,
    or 1.6+ sessions a day); the owner can ship within about 7 days.
  - **title word** when the leader's D1 is 12 or less, or the trend is a meme, event or season.
  - **skip** when it is late or FFS is 4 or less.
- Re-check last week's "build" rows with `daily.py`. Drop a trend whose leader lost more than 30 % while P stayed
  above 1.

Words this routine should never use as a reason: the Roblox name alone, Shorts views alone (TikTok converted poorly
[skill:trend-radar §6]), and peak CCU alone.

---

## 5. (e) The Trending row: what is confirmed and what it means

**Confirmed** (Epic forum post "Discover Update and New Trending Row - Nov 2026", 11 Nov 2026 [web:E-NOV26]):
- Tested "starting today" (11 Nov 2026) as a row of portrait tiles near the top of the redesigned Discover.
- It compares an island's CCU growth against its own usual pace and against the CCU growth of other islands.
- Growth from players who come by **search, recently played, creator pages, island codes and links** counts most.
  Traffic from algorithmic rows such as genre rows counts "to a lesser extent".
- Islands rotate out after they peak; islands that start to surge rotate in.
- Epic calls the creator's own channels "the most powerful way" to reach it.
- No numbers, no eligibility rules, still "experimenting".
- In the replies, a creator says the top Trending map belonged to a spam network that published 21 maps in 10 days.
  Epic runs ban waves.
- Epic's "How Discover works" page does not mention a Trending row yet. Search sorts by semantic similarity, exact
  keyword match, current CCU and confirmed recent searches [web:E-DISC].

**Not confirmed:**
- v2 says Trending compares growth "for that time of day" [skill:trend-radar §1]. The fetched post only says
  "against its own usual pace"; the time-of-day part is not in the text I got. Treat it as open.
- Which islands sat in the row this week: the API cannot show rows, and fortnite.gg is blocked.

**What the snapshot shows that fits the description** [api] (guess: which row did it cannot be proven):

| Island | Players a day | Afterwards |
|---|---|---|
| Minigame Pillars | 7,569 → 36,411 → 118,316 | → 74,975 |
| HARD PARKOUR 20 LEVELS | 8,752 → 118,464 in one day | |
| BREAK THE MOUNTAIN | 2,874 → 51,699 → 101,338 | → 87,561 |
| Eat the Ice Cream | 10,328 → 127,780 | → 90,207 → 64,486 |
| NUKE YOUR CITY | 12,438 → 81,687 | → 33,823 → 16,517 |

Surge, peak, then rotate out. Most have D1 of 12 or less, so the row hands out visits, not regulars.

**What it means for titles:**
1. **The exact word people type must be in the title.** Search traffic counts fully for Trending, and search matches
   exact keywords first.
   - Proof that typed words move players: the "Pirate Token" islands drew 5,000-24,000 a day purely because players
     searched the event word (D1 3-12) [api].
   - SCREAM AND RUN carrying [JUPITER] rose 34,558 → 71,371 a day while the platform rose about 1.4x. Whether the
     tag was added that week is unknown: there is no title history (guess).
2. **The trend word goes in a bracket tag on a map that works.** On a new, empty map it goes nowhere: the new
   meme-only islands held D1 3-9.
3. **Use the format phrase, not the Roblox game's exact name.** Epic's title ownership protects titles on Fortnite
   (an island with 100 users in 96 h). The Roblox name has no protection there but brings name traffic from Roblox
   players. The owner's line is an original take, so the format phrase plus one twist word is the safe middle
   (guess).
4. **Short and searchable.** Every leader in this sheet is 2-4 words plus at most one bracket tag.

**What it means for launch timing:**
1. **Bring one burst of direct joins** to an island with a low baseline: a new island or a quiet update. Growth is
   measured against the island's own pace, so the same 2,000 joins count more for a quiet island than for a busy one
   (guess from the definition).
   - Concentrate them: publish the clip with the island code, and say "search <TITLE WORD>". Do it on a Fri-Sun
     evening in the 16-20 UTC peak (about 1.65x the daily average [skill:trend-radar §4]); the platform itself is
     1.38x higher Fri-Sun than Mon-Wed [api].
   - Codes and secret codes are what Fortnite creators post this week. "Secret codes" videos exist for THROW FOOD FOR
     ANIMALS (Fortnite) [yt:gTeLUykj5sI], and 30-49K-view Shorts promote a "Snow Globe SMG secret code" in 1V1 WITH
     EVERY GUN [yt:L92tcXEq3uk] [yt:TQofyyrWrMI]. A code is a link and counts fully (guess).
2. **Expect to rotate out after the peak.** Plan the next burst (an update plus a clip) for 5-7 days later instead
   of hoping the first one holds. The spikes above lost 37-80 % within 2 days of the peak (Minigame Pillars −37 %,
   Eat the Ice Cream −50 %, NUKE YOUR CITY −80 %).
3. **Launch before the Battle Royale season turns.** Treasure Hunters and the OG Pass end on 5 Dec 2026 and Chapter
   8 is expected the same day [web:th-end] [web:og-pass]. Players who lapsed and come back in that week search
   again, and Trending rewards search (guess). Seasonal words (Pirate, token) die on that day.
4. **Do not bring traffic you cannot hold.** Trending visits from search and links still need D1 25+ from day 2 to
   stay; the ports that did not have it died in 48 h (section 0, point 2).
5. **Never publish near-identical copies to farm the row.** The spam network trick is visible to Epic and leads to
   ban waves [web:E-NOV26]. The similarity penalty and title or thumbnail ownership apply [web:E-DISC].

---

## 6. Gaps (named, not filled)

- **TikTok:** pages return an empty shell. No hashtag counts or view data; YouTube Shorts were used as a stand-in.
  The articles found on "TikTok gaming trends November 2026" were undated SEO lists and were not used.
- **Roblox first-party charts** (roblox.com/charts, rolimons) render with JavaScript; a direct API call was not
  permitted here. All Roblox numbers come from third-party trackers (rostats.io, rblxstat.com, trendoday.com,
  newtoplay.com). They agree on the order of the top 10 but differ on lower ranks.
- **Row membership** (Trending, New, Rising) cannot be seen in the API. The spike reading in section 5 is a guess.
- **What FORT WORLD [WORLD PVP] and Relentless Battlegrounds play like** beyond one Short each: not found. Look at
  them in game.
- **Title history:** the API has no old titles, so whether "[JUPITER]" or "(Pirates Event)" were added that week is
  not established.
- **Content rules** for the hitman shape (carrying bodies, party NPCs): not checked against Epic's rating rules.
- Timings (time to first fight, run length) were not measured. Stopwatch them on the Roblox originals before
  building opportunities 1, 3 and 4.

## 7. Sources (fetched or searched 2026-11-30)

- [api] Epic ecosystem API snapshot, `S/epic` (islands.jsonl + metrics.jsonl), full days 2026-11-23..29. Commands:
  `fn_platform.py summary | risers 90 --min-up 1000 | find | words`; `S/v3/research/_tn_scripts/newwords.py`,
  `multifind.py`, `daily.py`, `d1check.py`; outputs in `S/v3/research/_tn_out/`.
- [web:rostats-11] RoStats, Top Roblox Games November 2026 (data through 29 Nov): https://rostats.io/charts/2026-11
- [web:rblx-w47] RBLXSTAT weekly report 16-22 Nov 2026: https://rblxstat.com/blog/roblox-weekly-report-2026-11-22
- [web:rblx-w48] RBLXSTAT weekly report 23-29 Nov 2026: https://rblxstat.com/blog/roblox-weekly-report-2026-11-29
- [web:rblx-live] RBLXSTAT most played, updated 30 Nov 2026: https://rblxstat.com/lists/most-played-roblox-games
- [web:trendoday-1128] Trendoday Roblox daily 28 Nov 2026: https://trendoday.com/roblox/playing-now/2026/11/28
- [web:newtoplay] New Roblox games of the last 30 days with release dates, updated 30 Nov 2026:
  https://newtoplay.com/new-roblox-games
- [web:E-NOV26] Epic forum, "Discover Update and New Trending Row - Nov 2026" (11 Nov 2026) and replies:
  https://forums.unrealengine.com/t/discover-update-and-new-trending-row-nov-2026/2854196
- [web:E-DISC] Epic, How Discover works (no date shown):
  https://dev.epicgames.com/documentation/en-us/fortnite/how-discover-works-in-fortnite
- [web:kym-jupiter] Know Your Meme "Jupiter Incident 2011" and Yahoo News explainer (search snippets; earliest post
  21 Nov 2026): https://knowyourmeme.com/memes/jupiter-incident-2011 ,
  https://sg.news.yahoo.com/jupiter-incident-2011-meme-viral-194500860.html
- [web:pirate-token] Pirate Shop Token guides (search snippets: chest find about 1 in 700,000, find until 5 Dec,
  activate by 15 Dec 2026): https://esports.gg/guides/fortnite/fortnite-pirate-shop/ ,
  https://beebom.com/how-much-longer-is-the-pirate-token-in-fortnite/ ,
  https://www.shacknews.com/article/151240/fortnite-pirate-shop-token
- [web:th-end] Treasure Hunters end date 5 Dec 2026, Chapter 8 not officially named (search snippets):
  https://beebom.com/when-does-fortnite-treasure-hunters-mini-season-end/
- [web:og-pass] OG Pass ends 5 Dec 2026, next era late 2027 (search snippet):
  https://beebom.com/fortnite-og-pass-ends-this-december-next-era-planned-for-2027/amp/
- YouTube rows and frames as tagged; frames and captions in `S/v3/frames/trends_now/` and `.../picks/captions.md`.

## Verification (skeptic, 2026-11-30)

**Checked.**
- [api] numbers: every island code in the report (12 codes) through `fn_platform island`, plus the daily series (`daily.py`)
  and about 45 more named islands by title through a one-pass title query (7-day means, daily series, daily D1). The word
  counts (titles, 100+, 1,000+, new) were re-run with `multifind.py` for one block, one block horror, hitman, battlegrounds,
  asmr, world pvp, og movement, chapter 2, tower defen and read back from the saved outputs for the rest. `d1check.py`
  re-run (38 islands, 7 inflated: confirmed). Creator codes for dab, forsgames, biene checked in `islands.jsonl`.
- Frames opened (14): KPWcPsU-Ofw f1, f3; aPJHzVvpxUc f1, f2, f3; pOXZ_6RQLdg f1, f2; eeGPWTFe9eM f2, f3; 5KX4pSIn6MI f2, f3
  and thumb; O7j6QYsUJiU f1, f2; Dkrd28qU6C8 f2; 6woet8nCC-8 f1.
- References read for conflicts: fortnite-fit §5-§8, platform-data §2-§3, v2 trend-radar lines 36, 84, 136, 140.

**Confirmed.**
- All daily series quoted for: THROW FOOD, Shoot Arrows (dab), Steal An Egg, Relentless, SCREAM AND RUN, CHAPTER 2 FFA, GRINCH,
  Minigame Pillars, ASMR FALL GUYS, FORT WORLD, Find Anomalies (daily D1 4), BRAINROT TD, SKI JUMP, Score Goals, CLEAN THE BALLPIT
  (both), 100 MILES (both), +1 Drill, +1 Spider Arms, Pack a Soccer Card, Party Murder 4Fun / EMP, Murder Mystery, GRILLA, GILLA,
  GORILLA HIDE, CAR CRASH BATTLE, SUPERMARKET, My Giant Burger, STEAL THE BRAINROT EGG, ragdoll set, Bean League, Basketball
  Genesis, OOGGHI, Eat the Ice Cream, HARD PARKOUR, BREAK THE MOUNTAIN, NUKE YOUR CITY, Home Alone, Party Minigames, token
  islands, ANIMAL HOSPITAL, SURVIVE YOUR IDEAS, WOULD YOU RATHER, Defend the Beach, ZOMBIE TRAIN, 99 NIGHTS, SCP EVOLUTION,
  Bus Driver RP, MANSION TYCOON, ESCAPE BARRY 2, Afterlight, MIAMI DRIVE CITY, Shrink Worm, Ragdoll Soccer. The Roblox-to-Fortnite
  lag (4 / 8 / 10 / 10-11 days) is right on the Fortnite side (first day with players); the Roblox dates are web data, not re-checked.
- Frame claims confirmed: aPJ f1 / f2 / f3 (x57.76 LUCK, Nuclear Wasteland, centre line, event timer, code pad, leaderboard, currency
  stack, Forest x1.64); pOXZ f1 / f2 (gore log, 45 / 72 menu); eeGP f2 / f3 (miles counter, "Reach camp before dark", hunger /
  health, "ALL ABOARD! Leaving in 1"); 5KX f2 / f3 (Progress 37 / 70, Advancement toast, hearts + hunger, Shop, Night timer);
  O7j f1 (BODY); Dkrd f2 (native HUD: minimap, health, quickbar); 6woet f1 (AREA 1 FOREST, Shop / Gift); KPW f1 / f3 (island name,
  ice spikes, small health bar, one slot).

**Corrected (what -> what).**
- Relentless last-two-days D1 "41-58" -> 50, 41 (58 was day 2); the "mean D1 62" is an unweighted mean with a 100 on a 12-player
  day, the tool prints 46; "the best of all new risers" -> (unverified).
- "silent killer: 0 titles" -> 2 titles, none with players; hitman word: 55 titles, 1 at 1,000+; "no non-clicker hitman island" -> (unverified).
- OG Movement [FFA] D1 "21 / 13" -> 24 / 16, and it is falling 114,542 -> 18,190 (not mentioned before).
- Minigame Pillars D1 "13 / 4" -> 14 / 4 (tool), full daily series added. Jujutsu D1 "20-27" -> 15-27.
- "Retention D1 14-19, the horror median" -> the horror median is 11 / 2 [ref:platform-data §2].
- "47 new risers: 7 with D1 25+, 21 with D1 12 or less" -> reproducible only with the inflated 7-day mean; by last two days 5 and 19.
- Fish for Secret Animals! numbers belong to creator `biene`, not `dab` (dab's copy: 533 -> 822, rising).
- "Throw a Seed best 172 a day / 18 titles" -> about 170 as a 7-day mean (one day 650); the 18 titles come from a loose /seed/ regex.
- "world pvp 12 titles" -> 11 (12 with "fort world"). Spider-arms FFS "6" -> 5-6.
- Battlegrounds frame: "pet companion" only in f3; the item slot holds an infinite-ammo gun, so "ability fight, not gunplay" is too strong.

**Removed or marked (unverified).**
- One block: creatures, mining and dropping are not in the frames (only thumbnail shows the monster); "240 steps" as the total.
- Hitman: "NPC guest crowd" in O7j f2. River: "adding wood to go faster", "night creatures", "same family as Dead Rails / A Dusty Trip" (guess).
- BRAINROT TOWER DEFENSE as proof for build-and-defend (classified steal_collect, gameplay not seen).
- Section 4 verdict thresholds now tagged (guess). Sell Pizza [Anomaly] added against "late" (still climbing).
- Not re-checked: all [web:...] numbers (Roblox trackers, Epic forum post) and all [yt:...] view counts (they drift daily; KPW
  Short already 2.4K vs 2.1K); the "keyboard ASMR + 144 Hz" thumbnail text; the picks captions for 6NtjJtIjOQo f3 (not opened).

**Conflicts with references.**
- trend-radar (v2) §4 "Fortnite version within ~2 months" vs 4-11 days: the report states the conflict itself, and the Fortnite-side dates hold.
- fortnite-fit §7.2: "best tower-defence island 8 players a day" is outdated (full snapshot: 2,978 and 2,160); noted next to the rule.
- platform-data §2 horror median 11 / 2 vs the report's "14-19 the horror median": fixed.
- platform-data §3 prints CHAPTER 2 FFA D1 53 and Minigame Pillars 13 / 4; the report's last-two-day D1 (28-31) is the better number.
- FFS arithmetic re-added for every scored item (1-13, 17, 19, 20): consistent with fortnite-fit §6.2, no conflict.
- No conflict found with hud-budget, hud-native, roblox-method, clip-parkour, level-metrics (the report makes no HUD or speed rules; the
  fortnite-fit §5 thumbnail rule is quoted correctly).

**Trust level: medium-high.** Island numbers are accurate to the snapshot; the weak spots are the frame-based descriptions of
Roblox games (three of them overstated) and everything resting on web trackers, which I did not re-check.
