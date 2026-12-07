# System blueprint: the social hub in Fortnite (hangout, party hub, roleplay town)

> **Read when:** a hangout, party hub, "MIC UP"-style proximity map, "<NAME> PARTY", town / hood or any roleplay city
> is pitched or built - after gates 1-3 (`SKILL.md`). This file is the **build architecture**: which systems the hub
> has, how they connect, where the data lives, which device or Verse module carries each part, the start numbers, the
> build order and the tests. The **why** (winners vs losers, frames, numbers per island) is in [[formats/social_rp]];
> the HUD limits in [[hud-budget]] and [[hud-native]]; what Fortnite carries natively in [[fortnite-fit]].
>
> Status: written 2026-12-03 from the research of 2026-11-30 (Epic API snapshot 23-29 Nov 2026) plus a doc check on
> dev.epicgames.com the same day. Numbers tagged **(default)** are design starting values to tune on a private code,
> not measured facts. Verse in this file is structure, not compiled code: check every API name against the Verse
> digest of the project before writing it ([[verse-gotchas]]).

---

## 0. The one thing to understand first

The roleplay / social tag holds two opposite games that share a thumbnail vocabulary:

| | Hub with a regular crowd (build this) | Trend city (do not) |
|---|---|---|
| Examples | LYADOLL PARTY, MELAAD PARTY, MIC UP, MEET UP, The Hood, BZM TOWN, Tuff's Club, Vibe Party | PALM CRIME CITY, MIAMI DRIVE CITY, SPIDER CITY RP, LOS DRIVE, Brookhaven RP |
| D1 / D7 | 37-53 / 22-36 | median D1 8.5; 9 of 10 at D1 <= 12 |
| Sessions per player per day | 2.1-4.4 | 1.1-1.3 |
| Traffic curve | flat (LYADOLL 18.6-24.7K every day, D1 44-52 every day) | spike and decay (Palm 177K -> 43K; Miami 3K -> 159K -> 42K) |
| What exists | a place where >= 10 people are in reach, voice, a status other players can see, a number that grows with social minutes, a server moment every 15-20 min, holiday re-skins | a big empty city, private progress (money, REP) on the own HUD, per-target cooldowns |

Source: [[formats/social_rp]] §0, §2, §11 [api, 23-29 Nov 2026]. Over all 111 roleplay islands >= 1,000 players a day:
**28 of 28** with >= 2.0 sessions a day have D1 >= 30 (median 43 / 27), **0 of 42** under 1.3 sessions do (median
12 / 3) [api, calc in [[formats/social_rp]] §11]. Correlation, not proof - but the product is **many short visits**
(15-25 min, 2.5-4.4 a day), not long play. Every system below exists to make someone drop in again in a few hours.

**One-sentence shape** (gate 1): *"Es ist ein Party-Hub, aber <ein Ding oder eine Regel, die man in 30 s sieht>."*
Own place, own rank words, own events; never a copied hub layout, rank names or logo (rule 1.6 "Be Original"
[ref:fortnite-fit.md §5]).

Three variants, same skeleton:
- **A Proximity hangout** (MIC UP 42,409 / day, 4.36 sessions, D1 42 / D7 25): voice + prop park + a counter. FFS 9.
- **B Party hub with status** (LYADOLL 21,640 / day, 2.93 sessions, D1 48 / D7 36): A + visible rank, likes, profile,
  events. FFS 7-8. **Default recommendation.**
- **C Town / hood** (The Hood 19,041 / day, 2.61 sessions, D1 40 / D7 27): B + combat zones, cash, admin jail, two event
  clocks. FFS 8. Only when the brief asks for crime / cars. [api; FFS from [[formats/social_rp]] §13]

---

## 1. System map

```
             ┌──────── SERVER CLOCK (event every 15 min · daily streak · weekly live show · holiday re-skin) ────────┐
             v                                                                                                      v
 SPAWN ON THE PLAZA ──> PEOPLE IN VOICE RANGE ──talk / emote / play──> ACTIVE SOCIAL MINUTES ──> HANGOUT POINTS ──> RANK
 (>= 10 in view)          (proximity voice,          │                    (moved or near people,      (persistent)    │
                           bubble chat)              │                     capped per day)                            v
                                                     v                                                  RANK WORD OVER HEAD
 OWN STAND (claimed on join) <──LIKE── OTHER PLAYERS ──> PROP GAMES (tic-tac-toe floor, dance floor,   (top tiers only)
   hologram + LIKE + VIEW          │                     photo spot, seats)                               │
        │                          v                                                                      v
        └──> PROFILE CARD     EVENT: dance-off / hide round / spotlight ──winner──> STAR marker + Accolade   GADGETS
             (opened by player)                                                                        (unlocked by rank)
 BOARDS: most liked today · next event · weekly show       MODERATION: no damage, unstuck, mute/report (native), mod jail
```

| # | System | Player-facing job | Must exist at launch? |
|---|---|---|---|
| 1 | Plaza + spawn | you land among people and hear a voice within seconds | yes |
| 2 | Voice + text | proximity voice, text chat with bubbles over heads | yes (it is the game) |
| 3 | Safety | no weapons, no damage, unstuck, mute / report | yes |
| 4 | Profile + save | points, likes, streak, rank survive leaving | yes |
| 5 | Hangout points | a number that grows with **active** social minutes | yes |
| 6 | Rank tiers + overhead word | status other players can read | yes (5 tiers, word for the top 3) |
| 7 | Own stand + likes | give and get something from strangers every visit | yes |
| 8 | Profile card | see someone's tier, playtime, likes, streak | yes (opened only by the player) |
| 9 | Prop games | things that need two people (3-6 on the plaza edge) | yes (3 at launch) |
| 10 | Server event clock | a reason to be here at :15 | yes (one event type at launch, two in week 1) |
| 11 | Daily streak | a reason to come back tomorrow | yes |
| 12 | Gadgets | rank rewards: size, low gravity, emote stage, trail | launch: 2; more per update |
| 13 | Boards | most liked today, next event, weekly show countdown | yes |
| 14 | Moderation layer | mod class, jail, kick-to-spawn | week 1 (variant C: at launch) |
| 15 | Weekly live show | creator in the hub, special event | first in week 1 |
| 16 | Holiday re-skin | the hub changes with the calendar | next holiday after launch |
| 17 | Combat zone + cash (variant C only) | crime verbs in a fenced part of town | only for C |
| 18 | Monetization | looks and access | after the gate after launch |

---

## 2. Data model and save budget

Fortnite gives **4 persistent maps per island, 256 KB per player per map** (`weak_map(player, t)` with a
`<persistable>` class; check with `FitsInPlayerMap`) [ref:fortnite-fit.md §2]. A hub profile is a few dozen numbers;
one map is plenty. Never store names or strings; never store other players (a `player` cannot be persisted - likes are
counts, not lists).

```verse
# Structure sketch - verify syntax against the project's Verse digest before use.
hub_profile<public> := class<final><persistable>:
    Version<public>:int = 1
    Points<public>:int = 0             # hangout points (rank source)
    ActiveMinutes<public>:int = 0      # lifetime, shown on the card as "Playtime"
    MinutesToday<public>:int = 0       # counted minutes today (cap)
    LikesReceived<public>:int = 0
    LikesReceivedToday<public>:int = 0
    LikesGivenToday<public>:int = 0
    EventsJoined<public>:int = 0
    EventWins<public>:int = 0
    Tier<public>:int = 0               # 0..4, cached for fast join
    LastDay<public>:int = 0            # day number from the real-time source
    Streak<public>:int = 0
    BestStreak<public>:int = 0
    GadgetBits<public>:[]logic = array{}   # unlocked gadgets by id
    StandSkin<public>:int = 0          # cosmetic id
    SeasonBadges<public>:[]int = array{}   # holiday badge ids collected
    ModFlag<public>:int = 0            # 0 none, 1 mod (set only by `hub_mod`, section 4)

ProfileMap<public>:weak_map(player, hub_profile) = map{}
```

Rules (same as [[systems/collection-sim]] §2):
- **Write on change, not per tick**; batch the minute counter (write every 60 s, on leave, on a like).
- **Always write a whole new object** (persistable classes are immutable); **Version field + migration**, only add
  fields with defaults after launch.
- **Real time** for the day counter, streak and holiday dress: take the time source from Epic's LEGO template
  (`daily_gift.verse`) [ref:roblox-method.md P12]; do not invent one.
- Session-only state (who liked which stand this session, current event entrants, jail timers) lives in plain Verse
  maps, never in the save.
- A rollback of the island resets saves: test migrations on a private code with real saves first.

---

## 3. Which device or module carries each system (device ladder)

Island setting -> device -> widget carried by a device -> Verse. The hub's game is native (walking, emotes, voice, chat,
seats, music); Verse only counts, stores, decides tiers and moves markers ([[fortnite-fit]] §4).

| System | Carried by | Verse needed for | Lesson / limit |
|---|---|---|---|
| Session | Island Settings: Max Players **20** (default; seen 14-22 on hub / city servers [ref:formats/social_rp.md §0.6]), one endless round (no time limit), Join In Progress = Spawn Immediately, respawn 1 s, building off, fall damage off; Matchmaking backfill on | - | no rounds: `EndRound` would restart Verse and wipe the UI [ref:fortnite-fit.md §2] |
| Voice | Island Settings Voice Chat = All, **Attenuate Voice** on: full volume to 5 m, falloff to 35 m [ref:fortnite-fit.md §1.5]; affects only the Game Channel (verify: only the web page says so, no reference file); a mandatory speaker HUD element appears [ref:fortnite-fit.md §1.5]; report / mute / block keep working [web:dev.epicgames.com/documentation/fortnite/proximity-chat] | - | forum reports (2025-26) of attenuation going global or silent on published islands [web:forums.unrealengine.com "proximity chat not working on published islands"]: test on the published private code, not only in the editor |
| Text | Island Settings Text Chat = All; **Bubble Chat** on (styles Rounded / Pop / Neon / Comic, view distance, display time, fade behind objects; since 35.20 - (verify) option names and version are in no reference file) [web:dev.epicgames.com 35.20 release notes] | - | a report says text chat stops after a round transfer [web:forums] - one more reason for no rounds |
| Safety | Mutator Zone over the hub (no damage, no fire); no Item Granters for weapons; Team = Cooperative or FFA with damage off (verify setting name); "UNSTUCK" Button + Teleporter to the plaza | - | trapping / blocking is the hub's griefing; give an exit, not a punishment |
| Nameplates | HUD Controller `Always Show Nameplates` = to All, max distance 10 m (default) -> 15 m (default here) [ref:hud-native.md §1 row 28] | - | names are native; never draw names as world text [ref:fortnite-fit.md §4 "Text in the world"] |
| Plaza / world | one compact square, spawn pads in a ring at its edge facing the centre; 3-6 activity spots around it; landmarks in view | - | owner: compact and dense; a 60 m empty plaza was rejected [ref:owner-preferences.md §5] |
| Hangout points | Verse sampler every 10 s; Accolades only for real actions (event join / win, first like) | active-minute rule, daily cap, tier thresholds | **no XP and no points for time alone** [ref:fortnite-fit.md §5] (conflict: [ref:formats/social_rp.md] §12 rule 4 / 5 wants idle social minutes to earn; the active-minute rule is the compromise and needs a check against Epic's AFK rule): a minute counts only if the player moved > 3 m or stood within 10 m of another player and emoted, jumped or used something in that minute (default) |
| Rank word over heads | **Player Marker** devices: fixed Marker Text <= 24 chars set in the editor; (verify, option names and defaults below come only from the web page, not from a reference file: Visible For Team / Class; Line Of Sight = Hide Behind Obstacle; Hide Distant Marker 50 m default -> 20 m; **Beacon Style = Hidden**; Attach / Detach per player by event) [web:dev.epicgames.com using-player-marker-devices]; Verse `player_marker_device`: `Attach`, `Detach`, `DetachFromAll`, `Enable`, `Disable` [web:dev.epicgames.com verse-api player_marker_device] | pool manager: which device on which player | text cannot be set from Verse (forum feature request 2026-06-08 [web:forums]); one device tracks **one** player at a time (unofficial [web:uefncentral.com], verify) -> one pool per tier, words only for the top 3 tiers (section 5). Owner rejected beacon beams and ticking markers [ref:owner-preferences.md §8] |
| Own stand | a claimable booth per player slot (20, default): **Player Reference** device shows the owner's hologram and details [ref:hud-native.md §2 "Names on a board"]; Button "LIKE"; Button "VIEW" (conflict: owner wants plain names, **no holograms** [ref:owner-preferences.md §4] - check whether Player Reference can hide the hologram, else show the name through the card only) | claim on join, free on leave, like rules | MIC UP's donate / EDIT STAND booths prove the prop [ref:formats/social_rp.md §0.2]; `player_reference_device` register call (verify in digest) |
| Profile card | Verse UI canvas opened by the VIEW button (or a hotbar item for the own card), centred modal with red X | the card content | opened only by the player (owner: no big centre popups for minor things) [ref:owner-preferences.md §4]; LYADOLL's card ~55 % H [ref:formats/social_rp.md §6] - keep ours <= 45 % H |
| Player card (HUD) | **native first (SKILL.md gate 4, R3): a Stat Creator** with `Use Persistence` and a User Widget if it can carry the tier word [ref:hud-native.md §2 "Rank"]; fallback Verse UI bottom-left (tier word, bar to next tier, points) | values | Stat Creator levels are numbers; tier names need the widget or Verse (guess that none exists natively). Rank / points / streak displays only when the owner asked, quoted in the spec (gate 4) |
| Prop games | tic-tac-toe floor: 9 Triggers + Color Changing Tiles or 18 prop variants shown / hidden (verify); dance floor: Radio device + Dance Mannequin + light props; photo spot: a lit set + seats; Chair / Campfire / Changing Booth [ref:fortnite-fit.md §2 "Hang-out features"] | board state, "Not your turn!" | the toy must start a conversation between strangers; giant props read in clips [ref:clips-pvp-sim.md S9] |
| Event clock | **Timer** device (name <= 24 chars, Count Down, Applies To Everyone, Show on HUD only in the last 2 min) + a world board copy; **Real Time Clock** for the weekly show and holidays (GMT only; a forum report says two of its events do not fire - test on the published code) [ref:hud-native.md §2 "Live event time"] | scheduler, event state | one clock, not two (The Hood draws two at ~17 % H; hangout budget is 3 groups) |
| Dance-off / vote | a stage with a Trigger for entrants, Buttons in the crowd (one vote each), Audio Player, VFX Spawner (pre-placed) | entrants, votes, winner | winner by votes, never by random draw: **no raffles, free or paid** [ref:fortnite-fit.md §5] |
| Spotlight | one extra Player Marker "STAR" (beacon hidden) for 15 min on the event winner or the most-liked of the last 15 min | pick by count | status earned in front of others |
| Daily streak | no Pop-Up: a HUD Message (bottom-centre, 3 s) on join "Day 4 streak" + the card | date check, freeze 1 day per week (default) | no "must stay" wording |
| Gadgets | Item Granter of mobility items (no damage), Mutator Zone for a low-gravity corner, Launch Pad, emote stage; size change only if a Verse / device call exists (verify in digest) | unlock by tier, grant on join | LYADOLL's "big or small" and "super powers" are rank rewards, not the loop [ref:formats/social_rp.md §12 rule 13] |
| Boards | Player Reference devices on a wall: "MOST LIKED TODAY" 3 slots, `Update Registered Player` if stat is higher (conflict: the tracked stat is only Eliminations / Score / Eliminated [ref:hud-native.md §2 "Names on a board"] - likes must be mirrored into Score through Verse, (verify); the daily reset is Verse too); Billboard only after one client test (reported hidden / misplaced) [ref:hud-native.md §2] | today's counts | names through Player Reference only |
| Moderation | native report / mute / block; mod class via Class Designer; jail = a closed room + Teleporter + Barrier, 5 min (The Hood jails exploiters 5 min [ref:formats/social_rp.md §0.3]) | who is a mod, jail timer | how Verse identifies the creator or a trusted mod: not established (open point) |
| Variant C extras | a fenced town block with Vending Machines (price <= 999), native weapons and elim feed; cash and bounty clock | cash, bounty | keep weapons out of the plaza; new players spawn in the safe zone [ref:formats/social_rp.md §12 (b) 3] |
| Feedback | Accolades (XP on real actions), Audio Player, VFX Spawner, HUD Message | which effect per action | park effect devices, never spawn them at runtime (0.3 s server hitch) [ref:systems/collection-sim.md §3] |
| Purchases | In-Island Transactions device + Verse entitlements | entitlement checks | section 9 |

---

## 4. Verse modules (counting, saving, markers)

Small and event-driven; one slow loop (10 s) for the whole island.

| Module | Owns | Listens to | Writes |
|---|---|---|---|
| `hub_profile_store` | load on join, migrate, day roll-over, save on change | player added / removed (playspace events, verify names) | ProfileMap |
| `hub_activity` | the 10 s sampler: position delta, nearest player distance, last interaction time; marks a minute "active" | 10 s loop, button / trigger / emote-stage events | MinutesToday, ActiveMinutes, Points |
| `hub_rank` | tier thresholds, tier changes, marker pools (attach on join and on tier-up, detach on leave) | Points changes | Tier; `player_marker_device.Attach / Detach` |
| `hub_stands` | stand claim / free, like rules (1 per stand per giver per session, daily caps), VIEW opens the card | stand Buttons | LikesReceived(+Today), LikesGivenToday, Points |
| `hub_card` | the profile card and the bottom-left player card (one widget each, built on join) | rank / like changes, VIEW | UI only |
| `hub_events` | schedule (every 15 min), event types, entrants, votes, winners, spotlight | Timer, stage Trigger, vote Buttons | EventsJoined, EventWins, STAR marker |
| `hub_games` | tic-tac-toe and other prop-game state | Triggers / Buttons | tiles / props, Accolades |
| `hub_daily` | streak with freeze, holiday dress switch by date | join, real-time source | Streak, SeasonBadges; shows / hides prop groups |
| `hub_mod` | mod flag, jail, unstuck | mod buttons, UNSTUCK | jail timers, ModFlag |
| `hub_admin` | creator-only commands for the live show (start event now, double points for 30 min) | creator button | server-wide flags |

Performance: 20 players x one 10 s sample = 2 checks a second; no per-tick work. The cost of a hub is **props**: a dense
plaza near 20 characters; keep animated props few, test on Low quality and on Switch-class hardware; at most ~30
animated actors near a player (guess limit, as in [[systems/collection-sim]] §4); island memory under 300 MiB
[ref:fortnite-fit.md §5].

---

## 5. Numbers and curves (start values to tune)

All **(default)** unless tagged; tune on a private code with a stopwatch and 6+ real testers.

**Space** ([[level-metrics-and-speed]]: tile 5.12 m, run 5.48 m/s):

| Measure | Default | Why |
|---|---|---|
| Main square | 7-9 tiles across (36-46 m) | LYADOLL shows 15-20 players in one view (plaza 40-60 m, guess) [ref:formats/social_rp.md §5]; owner rejected 60 m as empty and liked Rivals' 25-30 m plazas [ref:owner-preferences.md §5] - conflict: 36-46 m sits between; start at 7 tiles, widen only if 20 players do not fit one view |
| Spawn to the nearest group | <= 3 tiles (15 m, ~3 s) | voice is full volume to 5 m, audible to 35 m [ref:fortnite-fit.md §1.5] |
| Activity spots | 4-6 around the square, 20-30 m apart | far enough that two conversations do not merge, close enough to hear the next one |
| Whole hub | <= 16 x 16 tiles (82 m) for A / B; variant C <= 30 x 30 tiles [ref:formats/social_rp.md §12 rule 11, guess] | every landmark within ~15 s walk |

**Hangout points:**

| Source | Points | Cap |
|---|---|---|
| active social minute | 1 | 60 counted minutes a day (Roblox counts at most 60 min a day for Discover [ref:roblox-method.md P16]) |
| like received | 5 | 20 likes a day count (more are shown, not counted) |
| like given | 1 | 10 a day |
| event joined / won | 3 / 15 | - |
| daily streak day | 5 x streak, max 35 | 1 a day |

**Tiers** (5, own words; LYADOLL shows ELITE, POPULAR, OFFICIAL, CONFIRMED, order unknown [ref:formats/social_rp.md §12
rule 5] - do not reuse its words):

| Tier | Points | Reached by an active player (~60 pts / day) | Word over head | Marker pool (devices) |
|---|---|---|---|---|
| 0 | 0 | first visit | none (native nameplate) | 0 |
| 1 | 150 | day 2-3 | none, card only | 0 |
| 2 | 900 | day 15 (week 3; 900 / 60 pts) | yes | 8 |
| 3 | 3,000 | month 2 | yes, own colour | 5 |
| 4 | 9,000 | month 5 | yes + small VFX on the stand | 3 |

LYADOLL's top cards show ~5,851 playtime minutes (~98 h) [ref:formats/social_rp.md Verification], so a 5-month top
tier is in range. Pools are sized for one server of 20; if a pool is full the extra player shows the next lower word
(never nothing). Total marker devices: 16 tiers + 1 STAR = **17** (default).

**Clocks:**

| Horizon | Default | Shown where |
|---|---|---|
| short | server event every 15 min, 3 min long (dance-off, hide round, spotlight) | world board always; HUD line only in the last 2 min |
| day | streak + "most liked today" board reset at 00:00 UTC | card + board |
| week | live show at a fixed slot (platform peaks 16-20 UTC, weekends [ref:systems/collection-sim.md §5]) | board with countdown from Monday |
| season | holiday re-skin + a badge (Halloween, Christmas, New Year, Valentine as LYADOLL [ref:formats/social_rp.md §0.1]) | logo, plaza dress |

**Server:** 20 players (default; 16-24 range). **Targets:** session 15-25 min, >= 2.5 sessions a day [ref:formats/social_rp.md §12 rule 1].

---

## 6. The first 60 s and the first 10 minutes (target)

| Time | Beat | System |
|---|---|---|
| 0-5 s | loading card: logo + ONE line naming the clock ("Dance-off every 15 minutes") | clock |
| 5-8 s | spawn at the plaza edge facing the centre; 10+ players in view, someone talking within 5 m, music from the dance floor | plaza, voice |
| 8-20 s | own stand lights up with your hologram ("YOUR STAND" sign over it); first player card bottom-left at tier 0 | stands, card |
| 20-60 s | someone emotes or talks to you; bubble chat over heads; the tic-tac-toe floor says "Not your turn!" to someone | voice, games |
| 1-3 min | first like given (LIKE on a stranger's stand, +1); see an overhead rank word on a veteran | likes, rank |
| 3-6 min | first prop game with a stranger; first like received -> Accolade | games, likes |
| 6-10 min | event clock shows "DANCE-OFF IN 2:00" on the HUD; join or watch; votes; winner gets STAR | events |
| leaving at ~20 min | visible: next event countdown, tier bar at x %, "Day 1 streak - come back tomorrow for Day 2", weekly show board | come-back |

No tutorial panel and no Pop-Up on join. World signs teach: stands say LIKE / VIEW, the stage says "STAND HERE TO
DANCE", the board says the time. Stopwatch later: join -> first voice in range; join -> first like given.

---

## 7. Screen and world

HUD budget for hangouts: **<= 3 persistent custom groups** [ref:hud-budget.md (f) rule 1]; leaders run 2 (MIC UP) to 2 +
world titles (LYADOLL) [ref:formats/social_rp.md §6]. Non-combat: hide health, shields, minimap, build bar, resources,
elim feed [ref:hud-budget.md (f) rule 8]; keep the native quickbar only if gadgets are granted (<= 3 items).

| Slot | Element | Size |
|---|---|---|
| top-centre | name + code pill (Island Code Display setting first) | <= 3 % H, <= 20 % W [ref:hud-budget.md (f) rule 4]; leaders show 4-10 % H - observed exceptions, the default stays 3 % |
| bottom-left | player card: tier word, bar to next tier, points | default 10 % H; up to 18 % H allowed for hubs [ref:formats/social_rp.md §6 correction 3] |
| below the pill (transient) | "DANCE-OFF IN 1:43" (last 2 min) / event title while it runs | one line, <= 4 % H |
| left edge | native speaker list (mandatory with proximity voice), native text chat | native |
| bottom-right | native quickbar with gadgets (if any) | native |
| over heads | native nameplate; bubble chat; rank word (top 3 tiers) | world, outside the budget, one word per player [ref:formats/social_rp.md §6 correction 2] |
| centre | nothing but Fortnite's interact prompt | - |

Count: 2 persistent custom groups + 1 transient = inside the budget. Scope trace (SKILL.md): the rank card, streak, gadgets, boards, weekly show and hub_admin are offers with one named object each unless the owner asked; launch-must-have column above is the format's pattern [genre sheet], not his request. Gate 5 numbers (join -> first action, loop / round length, respawn, longest dead time, beats per minute) are not yet written for the hub; fill them from section 6 before the spec. Not on the HUD: a "Play for N minutes" tracker
(4 of 10 low-retention islands show one) [ref:hud-budget.md (f) rule 12], currency columns, a second clock, a
leaderboard (it lives on a board). World first: the event countdown, most-liked board and weekly show board stand on
the plaza; the rank lives over heads; the stand shows its owner. Menus (own card, VIEW card, gadget picker) open only
on the player's action, red X top-right. Final UI art from the owner (spec pack); text-only until then.

---

## 8. Build order and tests

1. **Plaza + session on a private code** (look slice per gate 8, no systems): Island Settings, voice, bubble chat,
   nameplates, Mutator Zone, spawn ring. Test with 6+ people on the **published** private code: voice fades at
   5 / 35 m; a new joiner hears someone within 10 s; nobody can damage or trap anyone (UNSTUCK works).
2. **Profile + active minutes + card.** Test: an idle player (no input 5 min) earns 0; a talking, moving player earns
   1 a minute; rejoin keeps everything; the daily cap stops at 60.
3. **Stands + likes + VIEW card.** Test: a stand is claimed within 5 s of joining and freed on leave; one like per
   stand per giver per session; caps hold; the card opens and closes with the controller.
4. **Rank + marker pools.** Test with 20 players (bots or forced tiers): words appear on the right heads, follow
   them, detach on leave; no beacon; hidden behind walls; readable at 10 m on a 1080p still.
5. **Event clock + one event + prop games.** Test: at minute 20 the board shows a countdown under 15 min; the
   dance-off picks a winner by votes; tic-tac-toe resets.
6. **Daily streak, boards, gadgets, mod jail.** Test: day roll-over on a clock change; jail releases after 5 min.
7. **HUD pass** (gate 4: the 10-line checklist of [[hud-budget]] (f)) and the screenshot review (gate 9).
8. **Launch** with the first live show scheduled. **Gate after launch (days 1-3):** D1 >= 35 % (stricter than SKILL.md §7's D1 >= 30 / D7 >= 15 keep-rule; a target from winners at 37-53, not Epic data) and >= 2.5 sessions per
   player per day (winners 2.1-4.4 sessions, D1 37-53 [api]). Under 2.0 sessions: fix the come-back layer (event clock,
   streak, stand likes) before adding places. D1 under 20: fix the first minute (spawn density, voice on publish).
   Then 1-3 versions a week (guess; hubs update by holiday and feature, The Hood is at "V7" [ref:formats/social_rp.md §9]).

---

## 9. Money within Epic's rules

Sell **looks and access** that others can see, never status itself ([[monetization]]):
- fine (check each against "no visual cosmetics that overlap the Item Shop" [ref:fortnite-fit.md §5]; a skin, trail or aura that looks like an Epic cosmetic fails): stand skins, a trail or aura while in the hub, an extra gadget, a VIP lounge **next to** the plaza (glass wall,
  in view - never one that pulls people out of the crowd), a coloured name frame on the card;
- never: tiers, points, likes or votes for money; paid random items without odds; anything near a raffle or prize
  wheel (raffles are banned even for free [ref:fortnite-fit.md §5]); outfits, emotes or Item-Shop look-alikes;
  "XP" / "Battle Pass" wording (verify, not in the reference files); gifting purchases between players (not possible [ref:fortnite-fit.md §5]);
  purchase prompts on join or at a countdown.
Monetize after the gate after launch; a hub without a regular crowd sells nothing.

---

## 10. Where the theme goes (the "one new word")

Keep the skeleton: plaza with a crowd, voice + bubbles, no weapons in the hub, active-minute points, a visible rank
word, stands with likes, one server event every 15 min, a 2-group HUD. Own the rest:
- **the place** (rooftop club, winter cabin, beach boardwalk, school yard, space station) and its holiday dress,
- **the rank words** (3 words a 14-year-old wants over his head; never LYADOLL's),
- **the event identity** (dance-off, snowball tic-tac-toe, hide round, fashion walk with votes),
- **the gadget set**.
Title shape: `<BRAND> PARTY`, `<PLACE> TOWN` or the feature as the name (`MIC UP 🎤 PROXIMITY CHAT`); "party" hubs with
>= 2 sessions all sit at D1 >= 30 [ref:formats/social_rp.md §12 rule 12; the same file says >= 35 in its summary, and the 14 include murder-mystery islands, only about 8 are creator-brand hubs]; never a trend word (GTA 6, Miami, Spider) as
the hook - 9 of 10 sit at D1 <= 12 [api]; never "PARTY" on a minigame (MIMIC PARTY 7 / 1 [api]).

---

## 11. Open points

- **One Player Marker per player**: that a device tracks one agent at a time comes from an unofficial page
  (uefncentral.com); Epic's page lists `Attach` / `Detach` / `DetachFromAll` only. If one device can mark many players,
  the pools shrink to 3 devices. Test once in a client.
- **Proximity voice on published islands**: several 2025-26 forum reports of global or silent voice after publishing;
  status of a fix unknown. Gate 1 of the build order tests it.
- How LYADOLL draws its rank words (Player Marker, Verse UI or something else) is still not established.
- Size-change gadget: no verified device or Verse call; leave it out until the digest shows one.
- How Verse recognises the creator or a trusted mod for admin tools: not established; a keypad-granted mod class
  could leak (guess).
- Real-time source for streak and holidays: take it from Epic's LEGO template; not verified here.
- Not measured: rank-bar fill rates of the leaders, their event intervals (The Hood clocks read 8-20 min), first-minute
  timings, players within 10 m of spawn - stopwatch on PC (`yt_frames.py --sb 0`).
- Stat Creator as the player card (native bar with persistence) vs Verse UI: decide after checking whether its User
  Widget can show a tier word.

Sources checked 2026-12-03: [Player Marker device](https://dev.epicgames.com/documentation/en-us/fortnite/using-player-marker-devices-in-fortnite-creative),
[player_marker_device Verse API](https://dev.epicgames.com/documentation/en-us/fortnite/verse-api/fortnitedotcom/devices/player_marker_device),
[Proximity chat](https://dev.epicgames.com/documentation/fortnite/proximity-chat),
[35.20 release notes (Bubble Chat)](https://dev.epicgames.com/documentation/en-us/uefn/35-20-fortnite-ecosystem-updates-and-release-notes),
[forum: dynamic player marker text](https://forums.unrealengine.com/t/feature-request-add-verse-support-for-dynamic-player-head-text-player-marker/2727279),
[forum: voice attenuation on published islands](https://forums.unrealengine.com/t/voice-attenuation-proximity-chat-works-in-creative-mode-but-fails-on-published-islands/2685241),
[uefncentral: Attach](https://uefncentral.com/fr/verse/player-marker-device/attach) (unofficial).

---

## Verification (skeptic, 2026-12-03)

**Island numbers.** Re-ran `fn_platform.py island` on the six codes the draft's figures rest on (LYADOLL 7112-8777-0902, MELAAD 9862-4661-6699, MIC UP 6462-6469-4435, The Hood 7314-4269-5911, The Hood 2 6274-5849-1460, MIMIC PARTY 0960-0671-7810). Players a day, sessions, D1 / D7 all match (21,640 / 2.93 / 48 / 36; 42,409 / 4.36 / 42 / 25; 19,041 / 2.61 / 40 / 27; MIMIC 7 / 1). Group figures (28 of 28, 0 of 42, median D1 8.5, 9 of 10 at D1 <= 12, Palm 177K -> 43K, Miami 3K -> 159K -> 42K, LYADOLL 18.6-24.7K) match [[formats/social_rp]] §0, §11. Daily curves are quoted from that file, not re-pulled (the snapshot has 7-day means only). No island number needed changing.

**Checked against reference files and found backed:** 4 persistent maps x 256 KB and `FitsInPlayerMap` (fortnite-fit §2, §5); proximity voice 5 m / 35 m and mandatory speaker HUD (§1.5); EndRound restarts Verse (§2); raffles banned, no gifting, 300 MiB, no AFK XP, Item Shop overlap (§5); nameplate default 10 m, Player Marker text <= 24 chars, Timer name <= 24 chars, Stat Creator levels are numbers, Real Time Clock GMT only (hud-native); Vending prices stop at 999; The Hood jail 5 min and two clocks ~17 % H; LYADOLL playtime 5,851; hub card ~55 % H; tile 5.12 m, run 5.48 m/s and the arithmetic (7-9 tiles = 36-46 m, 16 tiles = 82 m, 15 m = ~3 s, 20 players / 10 s = 2 checks a second); HUD <= 3 groups, pill <= 3 % H (hud-budget (f)); 0.3 s hitch, ~30 animated actors, peaks 16-20 UTC (collection-sim §3-5).

**Corrected:** `sim_mod` pointer -> `hub_mod` (section 4); tier 2 "week 2" -> day 15 / week 3 (900 / 60 pts a day); "party hubs D1 >= 35" -> >= 30 (source rule 12; the 14 include murder mysteries); Player Card HUD now native first (Stat Creator), Verse UI as fallback, per SKILL.md gate 4 / R3.

**Marked (verify) because no reference file backs them:** Bubble Chat styles and "since 35.20"; "Attenuate affects only Game Channel"; Player Marker option names and defaults (Line Of Sight, Hide Distant Marker 50 m, Beacon Style); `player_marker_device` method names; one device per player (already marked); "XP / Battle Pass" wording ban; likes as a Player Reference stat (the device tracks only Eliminations / Score / Eliminated, so Verse must mirror likes into Score).

**Conflicts noted next to the lines:** owner "no holograms" vs the stand's Player Reference hologram; owner Rivals plaza 25-30 m vs 36-46 m; social_rp "idle minutes must earn" vs Epic's no-AFK-XP (draft's active-minute rule is a compromise); rank / streak / points / gadgets / boards are unasked extras under the scope trace; Real Time Clock forum report; launch gate D1 >= 35 vs SKILL.md D1 >= 30; Gate 5 numbers for the hub still unwritten. HUD count (2 persistent + 1 transient, hangout budget 3) is inside hud-budget; SKILL.md gate 4 allows 5 for roleplay, so the draft is stricter, not in conflict. Likes giving points: owner wants likes boards "without reward promises" (mild, flagged only here).

**Not checkable:** [[monetization]] and [[verse-gotchas]] are not in this reference folder, so section 9 was checked against fortnite-fit §5 only; web pages and forum links were not re-opened (no fetch here); all Verse is a structure sketch, nothing compiled.

**Trust: medium.** Numbers and Epic limits are solid; the device-option details for Player Marker, Bubble Chat and Player Reference are web-only and must be tested in a client before the spec relies on them.
