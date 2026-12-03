# System blueprint: the dress-up / fashion / style sim in Fortnite

> **Read when:** a "dress to impress", fashion show, skin contest, glow-up, makeover, runway or "style your model" idea
> is pitched - after gates 1-3 (`SKILL.md`), together with gate 7 ([[roblox-method]]). This file is the **build
> architecture** for the forms of this idea that can work on Fortnite, plus how to use the fashion walk only as an event
> mode. It does not repeat [[systems/collection-sim]]: where a system is the same, it links there (§n) and writes only
> what differs. The crowd and status layer is in [[systems/social-hub]] and [[formats/social_rp]]; round shows in
> [[systems/party-arcade]]; the no-cursor menus in [[systems/sim-ui-no-cursor]]; Fortnite limits in [[fortnite-fit]].
>
> Group rows above are a **title-only** regex (tags excluded; 9 / 15 islands); with tags the groups grow to 16 / 26 and add Party Murder 4Fun and PARTY SKYE 2 (hubs, not shows), median D1 21 / 19.
>
> Status: written 2026-12-03 from the Epic API snapshot 23-29 Nov 2026 (`fn_platform.py find` / `island` / `words`, own
> regex split over `metrics.jsonl`), 9 frames of 3 videos (`S/v3/frames/sys_dress-up-style-sim/`) and Roblox guides found
> by web search today. Numbers tagged **(default)** are design starting values to tune on a private code, not measured
> facts. Verse in this file is structure, not compiled code: check every API name against the project's Verse digest
> ([[verse-gotchas]]).

---

## 0. The one thing to understand first

**The dress-up show as Roblox players know it does not retain on Fortnite.** It draws traffic, but players come once a
day at most and half do not come back.

| Group [api, titles matching fashion / dress / glow up / skin contest / outfit / runway / makeup, live all 7 days] | n | median D1 / D7 | sessions/day | min/day | D1 >= 30 and >= 1.8 sessions |
|---|---:|---|---:|---:|---:|
| >= 1,000 players a day | 9 | 24 / 8 | 1.48 | 32 | **1** |
| >= 200 players a day | 15 | 23 / 6 | 1.42 | 31 | **1** |
| Title word "fashion": 836 islands listed, 19 with >= 100 a day, 8 with >= 1,000 [api words] | - | 24 (of those 8) | - | - | - |
| For contrast: persistent collection sims ([[systems/collection-sim]] §0) | - | 46-68 / 31-67 | 2.3-6.2 | - | all |
| For contrast: party hubs with status ([[systems/social-hub]] §0) | - | 37-53 / 22-36 | 2.1-4.4 | - | all |

The named examples [api, 23-29 Nov 2026]:

| Island | players/day | D1 / D7 | sessions/day | min/player/day | shape |
|---|---:|---|---:|---:|---|
| 50 FASHION SHOW 3589-2124-6433 | 16,856 | 24 / 8 | 1.90 | 37.9 | skin contest, 4 rounds; flat to rising (13.4K -> 21.9K), D1 19-28 every day |
| Glow Up [FASHION] 3464-9260-4988 | 11,039 | 19 / 5 | 1.34 | 31.6 | spike 24.9K on day 2, then 6.5K (trend x0.52) |
| ⭐FASHION SHOW 50 PLAYERS🎭 0235-8623-3183 | 5,857 | 20 / 5 | 1.39 | 28.6 | skin contest |
| Fashion Show الكبينه 👑 4641-3854-0083 | 3,757 | 28 / 11 | 1.90 | 32.3 | skin contest, Arabic crowd |
| 🎭 FASHION SHOW - SKIN CONTEST 🎭[AEXO] 5762-4785-9021 | 1,590 | **34 / 17** | **2.29** | 38.4 | the only show that passes; D1 30-37 every day, flat 1.3-2.1K |
| 👑SUPER FASHION SHOW🎭 8973-8072-8448 | 1,316 | 28 / 9 | 1.57 | 39.8 | skin contest |
| Dress Up [Fashion Show] 3991-1046-3772 | 1,398 | 24 / 8 | 1.48 | 31.0 | skin contest |
| **Fortnite Dress To Impress** 3948-6017-2250 | 1,564 | **3 / 0** | 1.15 | 8.2 | the Roblox title borrowed; nothing behind it |
| Makeup Overload / Makeup Studio | 392 / 344 | 6 / 1, 8 / 2 | 1.17 / 1.20 | 9-10 | one-verb novelty |
| PARTY SKYE 2 7026-3611-6638 (tag fashion) | 8,931 | **38 / 24** | **2.96** | 67.9 | a party hub (tags exploration, tycoon, sandbox), not a show |

(Party Murder 4Fun, 59 / 49, carries the fashion tag but is murder mystery: tag noise, excluded.)

**What differs between the rows:**
- **Why the shows sit at ~24:** on Fortnite the player's look is the **own locker**. Putting an outfit on a player who
  does not own it is not possible (maps that did it used ripped models and were taken down), and selling outfits is
  banned [ref:fortnite-fit.md §5]. So every Fortnite show is a **skin contest**: the island supplies a theme, a timer, a
  Changing Booth ("Select your Combo. Time Till Show Begins! 1:28"), a stage and vote buttons ("Hit the Button to Vote!
  (First to 35!)", "Time till Next Person! Vote. 0:23", "ROUND 01/04") [yt:6CUWNBPTEbs f1, f3], [yt:4uAlfyONNAM f2, f3].
  Nothing is unlocked, nothing is owned on the island: the come-back layer of Dress to Impress (wardrobe, cash, ranks,
  VIP closet, §5) has nowhere to live. [[formats/social_rp]] §0 point 9 reads it the same: "a round-based contest
  without a persistent status layer".
- **The one pass (AEXO 34 / 17, 2.29):** a small, flat crowd with the same D1 every day - a regular audience, not a
  better loop (what its rounds do differently was not seen: no video found, §11).
- **The fashion row that retains is a hub** (PARTY SKYE 2, 38 / 24, 68 min a day): dressing is one thing to do among
  people who stay, the [[systems/social-hub]] pattern.
- **The trend word alone fails hardest:** "Fortnite Dress To Impress" 3 / 0 [api]; title word "dress": 2 islands
  >= 1,000 a day, median D1 13 [api words].

**So:** never build "the show" as the whole island. Two forms can work, one cheap fallback stays an event:
1. **Style-collection sim (build this when the brief is "a sim"):** *"Collect <own pieces>, dress your own model on your
   plot, it earns fame per second; every 12 minutes all models walk one runway on a theme and the server votes."* The
   [[systems/collection-sim]] skeleton (source, base, earn, collect, rebirth, clocks), the **model on a pedestal instead
   of creatures on slots**, and the **runway show as the server clock** instead of steal. The player is the stylist
   and walks next to the model in their own locker skin, so the native skin contest comes free. No Fortnite island of
   this shape was found: expected ceiling unknown; the skeleton it borrows holds 46-68 D1.
2. **Fashion walk as an event mode (cheap add-on):** a 4-5 min theme walk inside a hub or any sim ([[systems/social-hub]]
   §3 "Dance-off / vote", its §10 already names "fashion walk with votes"). Proven host: hubs 37-53 D1.
3. **Stand-alone skin-contest show:** only when the owner wants the traffic and accepts D1 ~24; then add the
   persistent rank layer (§5) from day one - the shows above have none, 50 FASHION SHOW at most a LVL badge
   [yt:6CUWNBPTEbs f3].

**One-sentence shape** (gate 1): *"Style <your own model / doll / creature> from pieces you collect; every 12 minutes
the runway decides whose look fits the theme."* Own model, own pieces, own theme list; never Dress to Impress's name,
rank names, UI or rooms, and never an Item Shop look-alike [ref:fortnite-fit.md §5].

---

## 1. System map (form 1)

```
          ┌──────── SHOW CLOCK (theme board 3 min ahead · runway show every 12 min · daily theme · weekly gala) ───────┐
          v                                                                                                           v
 SOURCE (boutique rack lane, ──buy──> WARDROBE (owned pieces, ──equip──> MODEL ON YOUR PLOT ──fame/s──> COLLECT PAD ──cash──> SHOPS
  fabric drops, event pieces)          cap "38/40")                    (6 slots + pose)       │                                │
                                                                              │               v                                v
                     RUNWAY SHOW: model rebuilt on the stage + you walk beside it ──votes + theme match──> STARS ──> RANK WORD
                                                 │                                                 (persistent)   over your head
                                                 v                                                                      │
                                    PODIUM top 3 (Player Reference) ── LOOKBOOK (saved looks, set bonuses)   REBIRTH (cash reset,
 LEADERBOARD (stars today · fame/s)  CODES keypad   DAILY (login stamp, daily theme)  LIVE OPS (pieces + themes as data rows)   keep stars + pieces)
```

| # | System | Player-facing job | Must exist at launch? |
|---|---|---|---|
| 1-2 | Profile + save, currency + income | as [[systems/collection-sim]] §1; income = **fame/s** of the current look | yes |
| 3 | Source | a moving boutique rack with price-tagged pieces; event pieces only in shows | yes |
| 4 | Piece catalogue + rarity | pieces with slot, rarity, fame/s, **2-3 theme tags** | yes (60+ pieces, 6 tiers) |
| 5 | Wardrobe | owned pieces, visible cap, hung on racks at home | yes |
| 6 | Model + plot | one model on a pedestal: 6 slots (head, top, bottom, shoes, hand, extra) + pose | yes |
| 7 | Collect pad | as [[systems/collection-sim]] §1 row 7 | yes |
| 8 | **Runway show** (replaces steal) | theme, styling window, runway, votes, podium | yes (this is the social friction) |
| 9 | Stars + rank | persistent score from shows; rank word over the head | yes |
| 10 | Upgrades | wardrobe cap, second model, rack speed | yes (2 lines) |
| 11 | Rebirth | reset cash, keep pieces and stars, +fame multiplier | shown from minute one, reachable in session 2 |
| 12 | Lookbook | saved looks (3), set bonuses ("all 6 tagged WINTER: +25 %") | week 1 |
| 13 | Clocks | show every 12 min; daily theme; weekly gala | yes |
| 14-17 | Weekly live show, codes, daily, leaderboard | as [[systems/collection-sim]] §1 rows 14-17; the gala is the live show | yes |
| 18 | Live ops | new pieces and themes as data rows | from day 1 |
| 19 | Monetization | time, room, stage looks - never votes, stars or the character's look | after the gate after launch |

Steal is **off** by default: Dress to Impress has none, and losing a look you built is not the fantasy. The friction
is the public vote.

---

## 2. Data model and save budget

As [[systems/collection-sim]] §2 (4 maps, 256 KB each, ids and counts, write on change, version + migration). What
differs:

```verse
# Structure sketch - verify syntax against the project's Verse digest before use.
style_look<public> := class<final><persistable>:
    Pieces<public>:[]int = array{}   # 6 catalogue ids, -1 = empty slot
    Pose<public>:int = 0

style_profile<public> := class<final><persistable>:       # map 1: progress
    Version<public>:int = 1
    Cash<public>:float = 50.0        # starting cash (default)
    Rebirths<public>:int = 0
    WardrobeCap<public>:int = 40     # (default)
    Owned<public>:[]int = array{}    # piece ids; count per id only if duplicates matter (they do not here)
    Current<public>:style_look = style_look{}
    LastSeenUnix<public>:int = 0

style_social<public> := class<final><persistable>:        # map 2: show stats
    Version<public>:int = 1
    Stars<public>:int = 0            # lifetime, never reset (rank comes from it)
    StarsToday<public>:int = 0
    StarsDay<public>:int = 0
    ShowsWalked<public>:int = 0
    Podiums<public>:int = 0
    ThemeWins<public>:[]logic = array{}   # per theme id, for the lookbook page
    Saved<public>:[]style_look = array{}  # 3 slots (default)
    LoginDay<public>:int = 0
    LoginStreak<public>:int = 0
    RedeemedCodes<public>:[]int = array{}
```

A full profile with 400 owned pieces and 3 saved looks is far under 1 % of one map (guess from the ~24,000 numbers per
map [ref:fortnite-fit.md §2]). Stars are an `int` (DTI's top rank starts at 150,000 [web:rblxguide-dti]).

---

## 3. Which device or module carries each system

Only the rows that differ from [[systems/collection-sim]] §3 (session, collect pad, rebirth, codes, daily, leaderboard,
purchases: same).

| System | Carried by | Verse needed for | Lesson / limit |
|---|---|---|---|
| Session | Island Settings: max players **8** (default; DTI 13 [web:rblxguide-dti], Fortnite sims 4-8 [ref:roblox-method.md P9]), one endless session, proximity voice on | - | a show with < 4 entries is cancelled and says so on the board |
| World | ring of 8 plots around the **runway hall**; the stage visible from every plot | - | other players' models are the shop window ([ref:roblox-method.md P9]) |
| Source | boutique rack: pieces as props on a Prop Mover track, Button per hook to buy | price, roll table, pity | as collection-sim "Source: lane" |
| Wardrobe | racks in your plot's dressing corner: 8 hooks per rack, "next page" Button | which ids hang on which hook | the menu is the room ([ref:roblox-method.md P4]); a list modal only as fallback ([[systems/sim-ui-no-cursor]]) |
| Model | a mannequin base prop + 6 socket points; a piece = its own prop asset placed on equip, removed on unequip (`SpawnProp` / `Dispose`, verify in digest); fallback: per-slot parked variants shown / hidden (`Show` / `Hide` on `creative_prop`, verify in digest) | rig state per plot | spawning cost ~0.3 s server hitch (collection-sim §3 states it for effect devices, not for props: (verify) for props); `SpawnProp` limits conflict, Epic page 100 per script device / 200 per island vs a forum figure far higher [ref:systems/tycoon.md §3, open points]: 8 rigs x 6 + stage = 54 props fits 100 but test; only on change, never per tick; count actors (C4: <= 5,000 placed [ref:fortnite-fit.md §6]) |
| Fame per second | Verse sum of the 6 pieces' fame x set bonus x rebirth multi | `style_economy` | one 1 s loop for all plots |
| Theme board | Billboard / world text on the hall + one HUD Timer | `style_show` | "NEXT THEME: ICE QUEEN · 2:40" |
| Runway show | stage = one central pedestal on a turntable (Prop Mover / rotator, verify) where each entry's model is rebuilt for 15 s; the owner is teleported to the stage start (Teleporter) and walks; Audio Player + pre-placed VFX Spawner | entry order, rebuild, timers | rebuild = 6 spawns per entry, sequential; the owner's own skin walks for free (the native skin contest) |
| Voting | one big **LOVE** Button per viewer row (or `vote_group_device` + `vote_option_device`; whether it draws its own UI: not found [ref:fortnite-fit.md §2]) | one vote per viewer per entry, no self-vote | positive only - no 1-star (§5 "Votes") |
| Podium | 3 **Player Reference** devices on the podium + HUD Message "1st: <name>" | top 3 | names only via Player Reference or UI; owner wants **no holograms** [ref:owner-preferences.md §4] - check if the hologram can be hidden, else names on the HUD message only |
| Rank word | **Player Marker** devices, Marker Text <= 24 chars [ref:hud-native.md §6], beacon hidden + attach per player (verify: option names only from the web page [ref:systems/social-hub.md §3]; one device tracks one player at a time, unofficial, so one device per rank word, 8 ranks x players pool) | rank from Stars | over-head status = [ref:roblox-method.md P8] |
| Lookbook | hotbar item or a stall that opens a small modal (3 saved looks, theme wins) | Saved, ThemeWins | opened only by the player |
| Fashion walk (form 2) | [[systems/social-hub]] §3 "Dance-off / vote" + **Changing Booths** (own locker) [ref:fortnite-fit.md §1.5] | entrants, votes | the whole event; no model needed |

---

## 4. Verse modules

As [[systems/collection-sim]] §4 for `*_profile_store`, `*_economy`, `*_clock`, `*_codes`, `*_hud`, `*_admin`.
New or different:

| Module | Owns | Listens to | Writes |
|---|---|---|---|
| `style_catalogue` | piece rows: id, slot, rarity, fame/s, price, prop asset, theme tags; theme rows: id, name, tags, stage dressing id | - | - (the content of each update) |
| `style_rig` | build / clear the model on a plot or the stage from a `style_look`; socket offsets per slot | equip buttons, show stage | Current |
| `style_wardrobe` | rack pages, equip / unequip, cap upgrades | rack buttons | Owned, WardrobeCap |
| `style_show` | cycle: theme announce, styling window, entries, runway order, vote collection, score, podium, stars | Timer, Real Time Clock, LOVE buttons | Stars, StarsToday, Podiums, ThemeWins |
| `style_rank` | rank thresholds, marker attach on join and on rank-up | Stars change | Player Marker state |
| `style_lookbook` | save / load looks, set bonuses | lookbook stall | Saved |

No per-tick work per model: fame summed per plot per second; rigs rebuilt only on change.

---

> Scope trace (skeptic): the sim parts below (lookbook, upgrades, codes, daily, leaderboard, rank words, gala) are library systems from collection-sim §1, not owner words. Per SKILL.md scope trace they go to the pitch as one-line offers, one named object each; only the model, rack, fame/s, runway show and positive votes are the core. No paid steals, prize wheels, paid random items or pressure timers are used (the 30 s entry window and 12 min clock are clocks, not countdown penalties).

## 5. Numbers and curves (start values to tune)

All **(default)** unless tagged. Economy shape (price = fame/s x payback, tier steps, early gaps) as
[[systems/collection-sim]] §5; first buy with the starting cash inside 20 s.

**Rarity ladder:** the collection-sim tiers and odds (Common 60 % ... Mythic 0.1 %), with event-only pieces from the
gala. Fame multiples flatter than creatures (1x / 2.5x / 7x / 20x / 70x / 300x) because a look stacks 6 pieces.

**Show cycle** (Roblox reference: DTI dressing 360 s, Casual servers 5 min, the 2023 launch loop 30 s intermission +
3 min dressing; runway in join order; 1-5 stars; top 3 on a podium; 13 per server [web:rblxguide-dti]. Fortnite
reference: 50 FASHION SHOW 4 rounds per match, 1:28 left of the combo window in f1, 0:23 per voted person, "first to 35"
votes [yt:6CUWNBPTEbs f1, f3], [yt:4uAlfyONNAM f2, f3]):

| Phase | Length (default) | What happens |
|---|---|---|
| Theme announce | 3 min before the show | board + HUD timer "NEXT: <THEME> 2:59"; players restyle at home (that is the styling window - no lockout) |
| Entry | last 30 s | step on your plot's ENTER pad; the look is frozen for the show |
| Runway | 15 s per entry (8 entries = 2 min) | model rebuilt on the stage, owner walks, viewers press LOVE |
| Podium | 20 s | top 3, stars paid, back to plots |
| Gap | ~9.5 min (12 min minus 2 min runway and 20 s podium; the 3-min announce overlaps it) | buy, restyle, collect |
| **Cycle** | **12 min** | short clock of [[systems/collection-sim]] §5 (10-15 min) |

**Score per entry:** theme match 0-50 (share of the 6 pieces whose tags hit the theme, x set bonus) + votes 0-50
(share of the possible LOVE votes). The computed half means a troll vote cannot sink a good look.

**Votes:** positive only, one per viewer per entry, no self-vote, the show needs >= 4 entries. Reason: DTI's 1-star
rating was abused ("only rating other players one star"; "2 stars if they like the outfit because they themselves want
to win") [web:bcomber-dti], [web:hercampus-dti], and its Summer Showdown update removed voting penalties outside
Master servers with "a new fair-voting system in development" [web:gameleap-dti].

**Stars paid per show:** 1st 30, 2nd 20, 3rd 15, every entrant 5 + score/10 (5-15). Viewers who vote on >= 75 % of
entries get 3 (a real action per entry, not idle time; check against the no-AFK-XP rule [ref:fortnite-fit.md §5] (verify)).

**Rank ladder** (8 own words, thresholds in lifetime stars; DTI uses 14 ranks from 0-50 up to 150,000+ stars
[web:rblxguide-dti] - copy the curve shape, never the names): 0 / 50 / 200 / 600 / 1,500 / 4,000 / 10,000 / 25,000.
At ~15-20 stars per show (mean over 8 entrants with the table below) and 5 shows per session (~90 a session), rank 3 (200) lands in session 3, rank 5 (1,500) after ~17 sessions = about a week at 2 sessions a day. (skeptic: the draft said ~25 per show and session 2; recomputed.)

**Cash in DTI** (for scale): 0-60 per round, pickups 1-3 and 15-25, daily login +15 per consecutive day; cheapest pose
pack 1,800 [web:rblxguide-dti]. Here cash comes from fame/s instead, so the show pays **stars**, not cash - one
currency per job (cash buys pieces, stars buy status).

**Wardrobe:** cap 40, +10 per upgrade to 200; second model plot after the first rebirth. DTI caps a look at 18 items (24
with a pass) [web:rblxguide-dti]; 6 slots here, a 7th "extra" slot as a later content row.

**Rebirth:** as [[systems/collection-sim]] §5, but keeps pieces, stars and rank; resets cash and the rack tier.

**Clocks:** show 12 min (short); daily theme with x2 stars for matching it (day); weekly gala at a fixed slot with
event-only pieces as podium rewards (week; [[systems/collection-sim]] §5 "week").

---

## 6. The first 60 s and the first 10 minutes (target)

| Time | Beat | System |
|---|---|---|
| 0-5 s | loading card: logo + one tip that names the clock ("Runway every 12 min!") | clock |
| 5-10 s | spawn on your plot next to a bare model; in view: the rack lane, 7 dressed models on other plots, the hall board "NEXT: SPACE PROM 8:41" | world, show |
| 10-20 s | first buy from the rack with the starting $50; the piece appears on your model at once | source, rig |
| 20-60 s | fame/s pops; walk over the collect pad; second buy; the board's theme tag glows on a matching piece ("SPACE") | economy, catalogue |
| 1-5 min | 4 more buys, first Uncommon; a neighbour's model shows a set bonus line | source, lookbook |
| 5-8 min | first wardrobe page full; first restyle for the theme | wardrobe |
| 8-9 min | "ENTER" pad lights; you enter | show |
| 9-11 min | first runway: you walk beside your model, LOVE counts rise, first stars, rank word appears over your head | show, rank |
| leaving at ~20 min | visible: next show 5:10, daily theme, rebirth bar, "models earn while you are away (8 h cap)" | come-back |

No tutorial panel. World text teaches: each piece shows name, rarity, fame/s, price and its theme tags; the ENTER pad
and LOVE buttons carry one word each.

---

## 7. Screen and world

HUD as [[systems/collection-sim]] §7 with these changes (budget for sims <= 8 groups [ref:hud-budget.md]; this one uses 4):

| Slot | Element |
|---|---|
| top-centre | **theme + show timer** (CONFLICT, small: collection-sim §7 puts its one timer top-left; top-centre is outside the 30-70 % centre box, so it passes gate 4; native combat HUD hidden as collection-sim §7) (the one clock; DTI puts theme and timer here too [yt:dDnZRoBr8HU f1]) |
| bottom-left | cash + fame/s (hero) and stars |
| over the head | rank word (Player Marker), not on the HUD |
| bottom-centre | hotbar: lookbook, codes, back to plot |
| top-right | leaderboard (stars today, 3 rows) |
| centre | nothing but the interact prompt and, during the runway, "LOVE" on the button |

World first: the runway stage is re-dressed per theme (DTI turns the stage into a subway platform for "Subway Rush"
[yt:dDnZRoBr8HU f1, f3]) - a theme row carries a stage dressing id, a cheap way to make every show look new.
Drop DTI's side-button column and pink panels: no cursor in play [ref:roblox-method.md §4]. Final UI art from the owner.

---

## 8. Build order and tests

1. **Model + rack + wardrobe on a private code** (no art): 20 pieces, one model, collect pad, save / load. Test: first
   piece on the model within 20 s; equip and unequip 30 times without a hitch over 0.3 s (stopwatch with 8 players).
2. **Runway show** with 4-8 test players: theme, entry, rebuild on stage, LOVE votes, podium, stars. Test: one cycle
   runs end to end with no stuck player; a troll who never votes changes no rank by more than one place.
3. **Rank words + leaderboard + clocks** (daily theme, gala board). Test: at minute 20 the next show is under 12 min and
   the own rank word is visible to others.
4. **Upgrades, rebirth, lookbook, codes.** Test: no purchase gap > 90 s in the first 10 minutes.
5. **Look slice** (gate 8): one plot + the hall with a themed stage next to a leader frame.
6. **HUD pass** (gate 4) and screenshot review (gate 9).
7. **Launch** with 60+ pieces and 12+ themes. **Gate after launch (days 1-3): D1 >= 30 and >= 1.8 sessions per player
   per day** (CONFLICT: collection-sim §8 uses D1 >= 40 / 2.0 and social-hub 35 / 2.5; this file takes SKILL.md §7's 30 and the show cluster's best, because the borrowed sim bar is untested for shows; pick one before build) (the bar only AEXO passes in this cluster); else fix the show clock, the rank visibility and the offline
   fame first. If D1 stays <= 24 (the show band), move the show into a hub as form 2 and keep the pieces as hub
   status. Then new pieces and themes as content rows, 5+ versions a week (50 FASHION SHOW went from version 278 to 478
   between the two videos [yt:6CUWNBPTEbs f1], [yt:4uAlfyONNAM f2]).

Form 2 (event mode): build [[systems/social-hub]] first, then add the walk as one event type: Changing Booths, a stage
Trigger for entrants, LOVE buttons, STAR marker for the winner. Test: an event every 15 min fills >= 4 entrants.

---

## 9. Money within Epic's rules

As [[systems/collection-sim]] §9 and the list in [[systems/sim-monetization]] §9. Specific here:
- fine: x2 cash or fame for 30 min (duration stated; flag `ConsequentialToGameplay` [ref:systems/sim-monetization.md, durable passes row]), wardrobe slots, a second model plot, extra saved looks, stage and
  pedestal skins for **your** model's plot, a VIP tag + lounge next to the hall.
- check first: selling pieces for the model. They are island props on a mannequin, not the character's look, but a
  piece with theme tags raises the show score: flag `ConsequentialToGameplay` or, default, sell none at launch.
- never: anything that changes the player character's look (outfits, Item Shop look-alikes) [ref:fortnite-fit.md §5];
  votes, stars, ranks, podium places or a "skip the vote"; the word "Outfit" (or any Item Shop word) in an offer name
  [ref:systems/sim-monetization.md §9]; DTI's VIP closet model (paid exclusive clothes, 799 Robux [web:rblxguide-dti])
  where it would give a show advantage.
Monetize after the gate after launch passes.

---

## 10. Where the one new word goes

Keep the skeleton (rack source, model on plot, fame/s, show clock, positive votes, rank word, content rows). Own the rest:
- **the model** - a doll, a robot, a pet, a statue, a creature; it does not have to be a person, and a non-human model
  keeps clear of Item Shop look-alikes;
- **the pieces and the theme list** (own designs, own names; the owner makes the art or gets it made);
- **the stage** and its per-theme dressing; the gala's identity.
Title shape: `<VERB> <THE|YOUR> <OWN NOUN>` in 2-4 words ("STYLE THE ROBOT"). Avoid "Dress To Impress" (3 / 0 on
Fortnite [api]) and "fashion show" (836 titles listed, median D1 24 [api]): both promise the skin contest.

---

## 11. Open points

- What AEXO (34 / 17) does differently: no video found; look at it on PC with `yt_frames.py` or play it.
- Whether a mannequin can be dressed fast enough: `SpawnProp` / `Dispose` cost per piece and the actor count for 8 rigs
  + the stage are not measured (C4 risk); the parked-variant fallback limits the catalogue.
- Whether the Vote Group device draws its own UI, and whether Player Reference can hide its hologram (owner rule).
- PARTY SKYE 2's fashion content (38 / 24) was not looked at; it may show how a hub uses dressing.
- No Fortnite island of form 1 exists; the ceiling is a guess from the borrowed skeleton.
- Roblox sources are guide sites (rblxguide says it was not play-tested); DTI numbers may have changed.

Sources: [api] Epic data API snapshot 23-29 Nov 2026 via `fn_platform.py find / island / words` and own split over
`S/epic/metrics.jsonl`; [yt:6CUWNBPTEbs f1-f3] 50 FASHION SHOW judging video (version 278); [yt:4uAlfyONNAM f2-f3]
50 FASHION SHOW Short (version 478); [yt:dDnZRoBr8HU f1-f3] Dress to Impress gameplay; [web:rblxguide-dti]
rblxguide.com/games/dress-to-impress/updates/beginners-guide; [web:bcomber-dti] bcomber.org "dress to impress a good
thing gone wrong"; [web:hercampus-dti] hercampus.com DTI article; [web:gameleap-dti] gameleap.com DTI Summer Showdown
update notes; [web:dti-wiki via search] 1,123 clothing items, 176 sets (search summary only); [web:rowatcher-dti]
rowatcher.com: launched 2023-11-11, 9.7 billion visits.

## Verification (skeptic, 2026-12-03)

- **Checked:** 9 island rows re-run with `fn_platform.py island` (all code, up/d, D1/D7, sessions, minutes, trend, tags match), Makeup rows (392/344, 6/1, 8/2), Party Murder 4Fun 59/49; group table recomputed via `fn_platform.snapshot` (title-only regex: 9 / 15 islands, median D1/D7 24/8 and 23/6, sessions 1.48 / 1.42, minutes 32 / 31, pass count 1 each); `words` table (fashion 836/19/8/24, dress 19/3/2/13); daily series (50 FASHION SHOW 13.4K to 21.9K, D1 19-28; Glow Up spike 24.9K then 6.5K; AEXO D1 30-37, 1.3-2.1K); frames f1/f3/f2 (1:28, ROUND 01/04, first to 35, 0:23, versions 278 / 478, LVL badge); DTI numbers fetched from rblxguide (13 per server, 360 s, 14 ranks top 150,000, 18 / 24 items, 799 Robux, 1-5 stars, 0-60 cash, +15 daily, 1,800 pose pack); persistence 4 x 256 KB, ~24,000 numbers; Item Shop word list incl. "Outfit"; collection-sim and social-hub comparison ranges (46-68/31-67, 2.3-6.2; 37-53/22-36, 2.1-4.4); 8 h offline cap; rarity 60 % to 0.1 %; HUD 4 groups vs <= 8, centre free.
- **Corrected:** gap between shows ~7 to ~9.5 min; stars per show ~25 to ~15-20 with rank timing recomputed (session 2 to 3, week 1-2 to about one week); title-only vs tags note for the group table; Vote Group wording kept as "not found".
- **Marked (verify) or noted:** voting-for-stars vs no-AFK rule; 0.3 s hitch applies to effect devices, not proven for props; `SpawnProp` limit conflict (100 / 200 vs forum); Player Marker beacon and one-agent-per-device; `ConsequentialToGameplay` flag added to the x2 offer; gate-numbers conflict (30 / 1.8 vs 40 / 2.0 vs 35 / 2.5) and timer slot (top-centre vs top-left) written next to the lines; library systems flagged as offers. Not re-fetched: bcomber, hercampus, gameleap, rowatcher pages (quotes about rating abuse and the 9.7 bn visits); AEXO's loop unseen; YouTube metadata (HTTP 429).
- **Trust:** high for Epic numbers and frame quotes, medium for Roblox DTI figures (one guide site, may be outdated), low for the form-1 ceiling (no Fortnite island of that shape exists).
