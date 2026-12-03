# HUD the Fortnite way: native displays first, custom HUD last

> **Read when:** gate 4 of [[design-gates]] (before ANY on-screen element is added), and for the native pass on
> every map (section 6). Section 2 is the decision tree, section 7 the request form, section 1 the switch for every
> native HUD part. How much leaders really show per genre: [[hud-budget]].
>
> Research file of the v3 upgrade (2026-11-30), kept close to the original report so that every rule keeps its
> evidence tag. `fn.py` in the tags is `scripts/fn_platform.py` (same data, the commands take a snapshot folder).
> Paths that start with `S/` point into the research workspace of that day and are not part of the skill; the
> frames named as picks are in `references/frames/hud_native/` with a [[frames/hud_native/captions|captions]]. Corrections that the full platform
> snapshot made necessary are marked **[lead]**.

Study for skill v3, 2026-11-30. Two parts: (1) what Fortnite's own devices and settings can show, read from
Epic's documentation; (2) the owner's record of what he rejected on screen, read from the recovered session.
No new video frames were pulled; I looked at 7 client stills of the owner's own maps and 1 leader frame that the
earlier session had already saved (`references/frames/hud_native/`, with [[frames/hud_native/captions|captions]]).

## Source tags

- **[E:key]** = Epic documentation, fetched 2026-11-30 from `dev.epicgames.com/documentation/en-us/fortnite/<slug>`.
  Keys and slugs are in the table at the end (section 12). These pages rendered as text in WebFetch.
- **[E-snip]** = only a search snippet or a third-party copy was available (the Epic page rendered empty). Named
  each time.
- **[O:file]** = the owner's project notes, code, stills or his own messages (`S/fn_skill/...`). `[O:still NN]`
  = picks file number NN. `[O:#N]` = his message at event N in `user_messages.md`.
- **[skill:file]** = the current v2 skill.
- **(guess)** = my inference, not read anywhere.

## 0. The finding in five lines

1. In a plain UEFN session Fortnite already draws about 16 groups of HUD parts (minimap, four counters under
   it, round line, info list, feed, pickup stream, bars, quickbar, build menu, resources, ammo, reticle,
   prompts; my count on [O:still 01-04]). The HUD Controller device alone has 34 "Show ..." switches for
   them [E:hudc].
2. Of the 14 information needs in the brief, 12 have a native display in Fortnite's own look (devices or
   Island Settings). Rank exists only as numbered levels (Stat Creator), a streak counter has no native
   display, and gold as a currency stops at 999 per price (section 2).
3. Every HUD complaint in the record is one of four things: a custom text that repeats a native part, a
   custom text sitting on a native part, a native part left in a broken default state, or (once) a goal that
   was not readable at all (section 4).
4. The one HUD text the owner ordered removed ("STORM CLOSING") came from a dedicated HUD agent, sits in one
   of two Verse UI files, caused an editor-lock collision and lived under 21 hours (section 8).
5. His named HUD reference is the Pillars family ("Super Pillars") [skill:owner-preferences.md §4]. The one
   saved frame of that family's leader shows two additions on top of Fortnite's HUD, and one of the two is
   most likely an Island Setting [O:still 07] (guess for "is the setting").

---

## 1. (b) Native HUD parts and how to show or hide each

Three layers control the native HUD. Priority, highest first: the player's own game settings, then devices
(HUD Controller, Team Settings and Inventory, Class Designer), then Island Settings [E-snip: uiset page via
search, "User Settings take priority ... Island Settings are lowest"]. Team Settings overrides Island
Settings; Class Designer overrides both [E:team].

**HUD Controller device** [E:hudc]: every option is `Do Not Override` (default) / `Yes` / `No`. Filters:
`Affected Team` + `Invert Affected Team`, `Affected Class` + `Invert Affected Class` (this is the per-class
switch), `Enabled During Phase` (None / All / Pre-Game Only / Gameplay Only), `Priority` (Lowest ... Highest;
with equal priority only the first matching device counts). Functions: Enable, Disable, Update / Reset
Affected Team, Update / Reset Affected Class. No events.

**Verse** [E:hidehud, E:verseui]: interface `fort_hud_controller` with identifier classes such as
`creative_hud_identifier_minimap`, `_round_timer`, `_storm_timer`, `_player_count`, `_elimination_counter`,
`_hud_info`, `_round_info`, `_team_info`, `_pickup_stream`, `_player_inventory`, `_equipped_item`,
`_build_menu`, `_crafting_resources`, `_health`, `_health_numbers`, `_shields`, `_shield_numbers`,
`_interaction_prompts`, `_map_prompts`, `_storm_notifications`, `_experience_ui`, `_experience_level`,
`_all`, plus `hud_identifier_world_resource_wood/stone/metal/gold_currency` and
`hud_identifier_visual_sound_effect_*`. Method names (HideElements / ShowElements per player) are from memory,
not on the fetched page (guess) - read the digest before use.

Screen positions are measured on the owner's 1920x1080 client stills [O:still 01-06]; x from left, y from top.

| # | Native part | Where (1080p) | Shows | Device switch [E:hudc] | Island Setting [E:uiset, E:island] / UEFN property [O:ed_bx.py] |
|---|---|---|---|---|---|
| 1 | Whole HUD | - | everything | `Show HUD` | - |
| 2 | Minimap | x 1600-1900, y 20-320 | map, storm circle, markers | `Show Minimap`; UEFN `Modify Minimap Layout` | framing by the Map Controller device (below) |
| 3 | Storm timer | row at y 335 under the minimap | time to next storm step | `Show Storm Timer` | - |
| 4 | Player count | same row | players alive | `Show Player Count` | - |
| 5 | Elimination counter | same row | own eliminations (round) | `Show Elimination Counter` | `Show Cumulative Stat Value on HUD` Yes/No |
| 6 | Round timer | same row (green clock) | round time | `Show Round Timer` | `Time Limit` (default 5 min), `Timer Direction` Count Down/Up; `RoundTimeLimit`, `TimerDirection` |
| 7 | Round details | y 368: "RUNDE 01/100" + trophy number | round n of N | `Show Round Details` | `Total Rounds` 1-100 |
| 8 | HUD info box | x 1600-1900, y 402-498, one row per player or team | ranking / objectives / score | `Show HUD Info Box` | `Hud Info Type`: Tracker (Ranked), Tracker (Unranked), Round Status (only 2 teams), Objectives, Score, AI Eliminations |
| 9 | Top-centre score | x 560-1370, y 30-75 | team A / goal / team B | `Show Team Info` (guess that this is the same part) | `Show Top Center Score HUD` Off/On; `ShowTopCenterScoreHUD` |
| 10 | Storm notifications | top centre | "storm shrinks in ..." | `Show Storm Notifications` | - |
| 11 | Elimination feed / message feed | x 25-470, y 707-755 | who eliminated whom, joins | - | `Show Elimination Feed` Yes/No; `bShouldDisplayKillFeed`; custom lines via Message Feed device |
| 12 | Pickup stream | x 1480-1610, y 555-750 | "x 30", "x 500" per granted item | `Show Pickup Stream` | `Show Resource Feed on Eliminations` |
| 13 | Health / shield + numbers | x 40-450, y 940-998 | bars 100 / 100 | `Show Health`, `Show Health Numbers`, `Show Shields`, `Show Shield Numbers`; UEFN `Modify Health Layout`, `Player Info Widget Override` | Team Settings: `Display Health for All Players` |
| 14 | Resources | x 1615-1895, y 712-790 | wood, stone, metal, gold | `Show Crafting Resources`, `Show Wood / Stone / Metal / Gold Resource` | `Show Wood / Stone / Metal / Gold Resource Count`; `bWoodResourceWidgetVisible` ..., `bGoldCurrencyResourceWidgetVisible`, `bHideBuildResourceHUD` |
| 15 | Build menu | x 1630-1895, y 815-900 | build pieces + keys | `Show Build Menu` | `Allow Building` |
| 16 | Quickbar (player inventory) | x 1412-1900, y 910-1035 | 5 slots + pickaxe, rarity colour, ammo | `Show Player Inventory`; UEFN `Modify Player Inventory`, `Custom Quickbar Slot Widget Override`, layout, orientation, padding | Team Settings: `Maximum Equipment Slots`, `Display Empty Ammo Slots` |
| 17 | Equipped item info | x 1275-1390, y 930-995 | "5 / inf" + weapon name | `Show Equipped Item Info`; UEFN `Equipped Item Info Widget Override` | - |
| 18 | Backpack key | "Tab" at x 1615, y 772 | inventory key hint | `Show Backpack Key` | - |
| 19 | Reticle | 960, 540 | crosshair, hit state | `Display Reticle` (Always / Only Pickaxe / Only Weapon / Never), `Show Reticle Status` | - |
| 20 | Damage numbers | at the target | damage dealt | `Show Damage Numbers` | - (was hidden by `ShowDamageNumbers = HideElement` in FRONTLINE [O:frontline-arsenal-v3.md]) |
| 21 | Interaction prompts | near centre right | "G EDIT", "E Open" | `Show Interaction Prompts`, `Show Contextual Controls`, `Show Player Action Alert` | - |
| 22 | Map / scoreboard screen | full screen on the map key | overview map + scoreboard tab | `Show Map Scoreboard Prompt` | `Display Overview Map`, `Display Scoreboard`, `Display Career Scoreboard`, `Show Cumulative Scoreboard`, `Include Players Who Left Game in Scoreboard`, `First ... Fifth Scoreboard Column`; `bDisplayScoreboard` |
| 23 | XP / Battle Pass | toast near the reticle, bar | "+86 XP" [O:still 07] | `Show Battle Pass UI` (Show All / Level Only / Experience Bar Only / Don't Display) | fed by Accolades devices |
| 24 | HUD messages | set per message | device text | `Show HUD Messages` | - |
| 25 | Sprint bar, vehicle HUD, vehicle health | context | - | `Show Sprint Bar`, `Show Vehicle HUD`, `Show Vehicle Health` | - |
| 26 | Sound visualisation | around the reticle | footsteps etc. | `Show Visual Sound Effect Indicators` | - |
| 27 | Voice / text chat layout | left edge | speakers, chat | `Modify Active Speakers Layout`, `Modify Text Chat Layout` + anchor + X/Y offset | `Show Voice Indicator` |
| 28 | Nameplates | over players | name, health | - | `Always Show Nameplates` (to Team / to All / Always Hide / No), max distance (default 10 m), line of sight, focus angle 15 degrees, focus time; Team Settings `Show Player Health Indicator` |
| 29 | Ping / comm markers | world | pings | - | `Comm Marker Visibility` Off/On |
| 30 | Island code | top centre [O:still 07] (guess that the leader's pill is this setting) | creator + code | - | `Island Code Display`: Show and Include Watermark / Show / Do Not Show; `PublishedIslandCodeDisplay` Off / ShowWithWatermark / ShowWithoutWatermark; **published island only** [O:BX_NOTES.md] |
| 31 | Game / round start countdown | position not verified | countdown before play | - | `Game Start Countdown` 3 s default / Off / custom; applies to game AND round starts [E:island]; `GameStartCountdown` |
| 32 | Round end | full screen | winner, then score | - | `Round Winner Display Time` (3 s), `Round Score Display Time` (15 s default), `Victory Animation` Default (confetti) / None, `Slow Motion On End of Round`; `RoundWinnerDisplayTime`, `RoundScoreDisplayTime`, `bSlowMotionOnEndOfRoundV2`, `VictoryAnimation` |
| 33 | Game end | full screen | win / lose, placement | End Game device [E:endgame] | `Game Winner Display Time` 3 s, `Game End Callout` You Win/Lose / Placement / Cooperative, `Post Game Type` Classic / Battle Royale / Custom, custom victory / defeat text (callout 80 or 150 chars depending on the page, animation text 15, sub text 84), animation style + colour set, `Post Game Custom Show Scoreboard` |
| 34 | Touch controls (mobile) | lower corners | buttons | UEFN Touch Control Layout Override widget on the HUD Controller, `Override Touch Control Pickup Button` [E:rn41, rn43, rn4310] | `Pacifist Icons for touch` |

Not map HUD although visible in every test still: net and frame-time text at the top, the controller tile top
left (editor connectivity HUD, made compact in 43.00 [E:rn43]) and the grey "Input Overrides" box at the left
(a PC overlay; two agents looked for it in island and HUD options in vain [O:og-rvb-build.md, SYSTEMS_NOTES]).

**Map Controller device** (minimap framing) [E:mapctl; the device reference page itself rendered empty]:
captures what is under its square volume; `Capture Box Size`, `Map Capture Box Height` (change only if entering
the volume should activate it), `Minimap Shape` Default / Square / Circular, `Minimap Lock Player Rotation`,
`Minimap Zoom Factor`, `Full Frame Minimap` (whole volume, no longer follows the player), `Priority` (default
0, higher wins, equal = last activated), `Custom Map Texture` (image for minimap and map screen). Values that
worked in OG BOX PVP: size 8, height 1, full frame on, priority 1, at the arena centre; the editor tool call
raises an error but applies [O:ed_bx.py, BX_NOTES.md].

**Per island, per team, per class.** Island-wide: Island Settings or one HUD Controller with team and class
on Any. Per team: Team Settings and Inventory has its own interface block (`Always Show Name Plates`,
`Show Player Health Indicator`, `Display Health for All Players`, `Wood / Stone / Metal / Gold Resource Widget
Is Visible`, `Team Name` 24 chars, `Team Color`, `Team Icon`) [E:team], or a HUD Controller with
`Affected Team`. Per class: one HUD Controller per class with `Affected Class` set and a higher `Priority`
than the island-wide one [E:hudc].

**Devices from the brief that draw nothing on the HUD** (plumbing only): Round Settings (no display; gives
`On Round Start` to start Timers and round-start messages every round, and `End Round`, where the activating
player's team wins and Fortnite's round-end screen follows) [E:round]; Elimination Manager (item drops and the
events `On Elimination` = eliminator, `On Eliminated` = victim) [E:elim, O:report 15]; Player Counter (an info
panel on the device in the world plus compare events; it is not the "players alive" counter) [E:pcount];
Stat Powerup (changes a stat, no display of its own) [E:statpu].

---

## 2. (a) Decision tree: the player needs to know X -> native means Y -> only then one custom line at Z

Read it top down for each fact the loop needs. Stop at the first line that works. "Custom" always means the
form in section 7 first.

| The player needs to know | 1st: already on screen (do nothing) | 2nd: native device or setting, key options | Limits | Last resort: one custom line |
|---|---|---|---|---|
| **Time left** in the round | round timer under the minimap [O:still 02-06] | Island `Time Limit` + `Timer Direction` [E:island]. Storm: storm timer + storm notifications (both native, both on by default) [O:BX_NOTES.md] | - | never (three displays already exist) |
| **Time to the start** | `Game Start Countdown` (3 s default, also at each round start) [E:island] | Timer device as a display: `Timer Name` "GAME STARTS IN", `Show on HUD` Yes, Count Down, `Applies To` Everyone - the Map Academy template does exactly this, with a 5 s timer [O:report 11] | names 24 chars [E:timer]; HUD position not documented; forum reports of the Timer HUD moving or missing after publishing [E-snip: forums] | top centre, y 132-200, small label + number (owner kept this one) [O:still 03, #1268] |
| **Time to the next event** (next item, builds reset, zone) | - | Timer device (`Duration`, `Timer Running Text`, urgency mode with its own text, `Timer Color`, per player or everyone, `On Success` event) [E:timer]; Timed Objective (`Timer Label Text`, `Countdown Visible on HUD`, `Show Time On Maps` minimap / overview / both, urgency at 5 s) [E:tobj]; Item Granter has `Grant on Timer` + `Grant Time` and `Cycle To Random Item`, so periodic grants need no Verse [E:grant] | label 80 chars [E:tobj]; one granter's cycle index is shared, so a personal random draw needs Verse `GrantItemIndex` [O:report 15] | top centre under the code pill, one line "NEXT ITEM IN 5s" (leader layout [O:still 07]) |
| **Score** | elimination counter; HUD info box; top-centre score for 2 teams | `Hud Info Type` = Score; `Show Top Center Score HUD`; scoreboard columns 1-5 from 15 stats (Score, Eliminations, Assists, Eliminated, Damage Dealt, Damage Taken, Time Alive, Lap Time ...) [E:uiset]; Score Manager `Display Score Update on HUD` + `HUD Message` ("Score!" default) with two colours [E:score] | score text 150 chars; top-centre score shows "-1" when no goal is set [O:still 01, og-rvb-build.md] | none needed |
| **Players alive** | player count under the minimap | `Show Player Count` [E:hudc]; scoreboard column `Spawns Left` [E:uiset] | - | never |
| **Objective** ("what do I do") | - | Tracker device: `Tracker Title` 32 chars, `Description Text` 64 chars, `Show on HUD` No / Detailed / List / Both, `HUD Widget` Default / Slim / Tiny, `Show Progress` Total / Remaining / Off, 22 stats incl. Events, shows upper left [E:tracker]; Island `Max Trackers on HUD` default 1, range 0-6 [E:uiset]. World: Objective device (HUD marker, `Custom Objective Text` 12 chars, beacon, badge within 25 m default) [E:obj], Map Indicator (text 80 chars, 8 colours, objective pulse pointing to it) [E:mapind], Player Marker (text 24 chars, distance, health bars, minimap) [E:pmark]. New: quests in Fortnite's own quest UI through the Progression API, publishable since 43.00 (2026-11-01) [E:rn43, E:quest] | quest API: no failed state, not saved between sessions, needs Verse [E:quest] | top centre, one line, first 10-20 s of a round only (guess for the duration) |
| **Next item / what I just got** | quickbar + pickup stream show every grant [O:still 03] | Item Granter `Equip Granted Item` Yes [E:grant] | page does not describe the HUD feedback [E:grant] | never a list of weapon names (it repeats the quickbar [O:still 06]) |
| **Rank** | - | Stat Creator: `Stat Name`, `Max Level`, `Max Value`, `Per Level Points Multiplier`, `Can Lose Level from Point Loss`, `Stat Bar Show on HUD` Yes / Non-Zero / No / For Duration (5 s), `User Widget` Default / Compact / Tiny, `Hud Priority`, `Stat Icon`, `Stat Color`, `Use Persistence` + Auto Save / Auto Load, and it can be a scoreboard column [E:stat]; points through Stat Powerup (`Stat To Apply`, `Magnitude`, `Pickup When Receiving From`) [E:statpu]; UEFN: a User Widget on the Stat Creator [E:uidev] | levels are numbers; no option for tier names such as BRONZE on the page (guess that none exists) | bottom left above the shield bar: "BRONZE 0 / 25" + thin bar (owner's reference layout, built in his FFA) [O:og-rvb-build.md] |
| **Currency** | gold counter in the resource block | Gold as the currency: `Show Gold Resource` [E:hudc]; `Gold Granted On Elimination`, `Infinite Gold`, `Eliminated Player's ... Resources` Keep [E:team]; `Keep Resources Between Rounds` %, `Gold Given Per Round` [E:round]; Save Point `Save Gold` Yes (default) across sessions [E:save]; spend at Vending Machines (3 items, cost up to 999 gold each) [E:vend] | 999 per price [E:vend, O:frontline-arsenal-v3.md]; the owner's FFA used a saved Verse counter instead, reason given "bars would be lost on death and round change" [O:og-rvb-build.md] - the three settings above are the untested native answer (guess that they are enough) | bottom right above the resources, icon + number, no panel |
| **Tutorial hint** | interaction prompts on devices | HUD Message device: `Show on Round Start` + `Time From Round Start` (10 s default), `Display Time` (5 s listed first), `Placement` Bottom Center / Top Center / Center Right / Custom (anchor + pixel offsets), `Message Recipient` incl. Triggering Player, queue with priority, 13 intro / outro animations, `Background Opacity` 0 % default, `Queue Message for Join In Progress Players` [E:hudm]. Pop-Up Dialog only where a stop is fine (lobby, station): title 32, text 350, button text 24, `Auto Display` Pregame Lobby / Game Start, timeout with countdown [E:popup] | Pop-Up takes a button press; owner: no big centre popups for minor things [skill:owner-preferences.md §4]; Billboard text is documented [E:billboard] but his project notes call it hidden / misplaced in game [O:MEMORY.md, skill:roblox-look.md] | bottom centre, one line, auto-hide after 5 s (that is the HUD Message default spot, so use the device) |
| **Island code** | - | Island Setting `Island Code Display` [E:uiset]; he asked for exactly this: "in den einstellungen der inselcode soll angezeigt werden" [O:#1268] | visible on the published island only [O:BX_NOTES.md]; forum reports of it not showing / showing the account name [E-snip: forums] | none (the old way was a HUD Message with a widget, "CodeHud", in the template [O:report 11]) |
| **Reward notice** | pickup stream, XP toast, elimination feed | Accolades: `XP Award` Very Small ... Very Large, `Splash Size` Automatic / Small (reticle notice only) / Large (icon + title + description), name and description 150 chars [E:acc]; Message Feed device: 150 chars, `{Player Name}` and `{Icon}` tags, colour by team, visibility All / Friendlies / Enemies / Triggering Players [E:feed]; Tracker `Tracker Completion Ceremony` [E:tracker]; Score Manager HUD update [E:score] | XP weights are calibrated after publishing; test award only works unpublished [E:acc] | never a centre popup (rejected for coins and "EQUIPPED" [skill:owner-preferences.md §4]) |
| **Shop** | vending machine shows its items | Vending Machine (up to 3 items, wood / stone / metal / gold cost, pickaxe hit = next item) [E:vend]; Conditional Button (1-3 key item slots, `Interact Text`, `Missing Items Text`, 150 chars, `Not Enough Items` event) [E:cbtn]; Class Selector UI as a loadout menu (label Classes / Loadouts / custom 24 chars, popup at spawn, auto-select timer 30 s, one per island) [E:classui]; V-Bucks offers: the default storefront UI [E:shopui] | V2 machine class only; legacy one fails validation [O:frontline-arsenal-v3.md] | section 5 |
| **Team** | team colours, nameplates | Team Settings: `Team Name` 24 chars, `Team Color`, `Team Icon` [E:team]; nameplate settings [E:uiset]; top-centre score for 2 teams | default names read "TEAM 1 / TEAM 2" [O:still 01] | never |
| **Streak** | - | none dedicated. Device-only candidate: Tracker on Eliminations, `HUD Widget` Tiny, target 0 (never completes), `Reset Progress` wired to the Elimination Manager's `On Eliminated` (victim) [E:tracker, E:elim] (guess, untested). Notice instead of a counter: Accolade or Message Feed line at 3 / 5 / 10 | - | one short line that appears from streak 2 and hides at 0 (guess) |
| **Progress** (stage, collection) | - | Tracker with `Show Progress`, `Use Persistence` + Auto Save / Auto Load [E:tracker]; Stat Creator bar [E:stat]; Player Checkpoint `On First Activation Per Player` -> Tracker `Increment Progress` (both ends documented, the wiring is my inference) [E:check, E:tracker]; Save Point saves checkpoint, location, collected items, score, eliminations [E:save] | title 32 / description 64 chars | top centre "STAGE 12 / 50", one line (guess) |
| **Names on a board** | - | Player Reference device: hologram + `Show Player Details`, `Stat to Track` Eliminations / Score / Eliminated, `Update Registered Player` "If Stat Is Higher" [E:pref] | his FFA note: player names cannot be drawn as own world text [O:og-rvb-build.md] | small HUD list in the lobby only [O:og-rvb-build.md] |
| **Live event time** | - | Real Time Clock: date and time, `Display Mode` Countdown / Date, clock face Default / Flat, repeats, `On Time Reached` [E:rtc] | GMT only [E:rtc]; forum report that two of its events do not fire [E-snip: forums] | - |

**Where a custom line may sit (1080p units, from the owner's code and stills):**

| Slot | Anchor and offset | Use | Evidence |
|---|---|---|---|
| A bottom left | left 68, bottom edge 172 above the screen bottom; white 18, ink shadow 1.5 px at 0.85 | saved stats, rank | kept by the owner ("lass wins und elims drin aber als overall unten links") [O:bx_hud.verse, #1268] |
| B top right | right edge 345 from the right, top 26; white 16 | this-game stats | y 330 under the minimap sat on Fortnite's counters and had to move [O:still 05, 06, BX_NOTES.md] |
| C top centre | y 132 label (18), y 156 number (40; last 3 s 54 gold) | start countdown, one event timer | kept by the owner [O:bx_roundhud.verse, still 03] |
| D bottom centre | HUD Message default | hints, 5 s | [E:hudm] |

**Never place anything in:** the reticle zone (centre), x 1600-1900 / y 320-500 (counters + info box),
x 1410-1900 / y 710-1040 (resources, build menu, quickbar), x 25-470 / y 700-760 (feed),
x 1480-1610 / y 555-750 (pickup stream), x 40-450 / y 935-1000 (bars), and the top-centre first row on a
published island (code pill) [O:still 01-07].

---

## 3. What the owner's reference and a sold template actually use

- **PILLARS (hive), one mid-game frame** [O:still 07 = yt:k1QRo8s8XBA f2]: additions on top of Fortnite's HUD
  = 2 (code pill top centre; "NEXT ITEM IN: 5s" with one round icon). Minimap zoomed full-frame on the arena.
  No stats line, no panel, no kit text.
- **Map Academy BoxPvPTemplate** (he called it "eine sehr erfolgreiche Map" [O:#1000]) [O:report 11,
  skill:library/boxpvp_template_analysis.md]: all information through devices - a Timer device as the
  "Game Starts In" display, one shared HUD Message "On Cooldown" (triggering player, 2 s, bottom centre,
  size 18), HUD Message devices carrying a UMG widget for the class card and the code, scoreboard columns
  Elims + Damage, feed on, nameplates off, round score 5 s / winner 0 s. Zero Verse-drawn HUD. Its one core
  loop is the 1 s spectator-HUD refresh.
- **OG BOX PVP as we built it** [O:still 06, bx_hud.verse, bx_roundhud.verse]: 4 custom text lines at once
  (THIS GAME, LEGENDARY LOADOUT, kit names, OVERALL) plus 2 at round start (STARTING IN + number), all drawn
  in Verse.
- v2 already measured "long-lived PvP leaders add only 2-4 small HUD elements" [skill:subagent report 16]. The
  number was in the skill; no step enforced it.

---

## 4. (c) The complaint log (dated, on-screen things)

Times UTC. "Asked for?" = whether he had requested the element before it appeared.

| Date | Map | What was on screen | Asked for? | What he said (German, short) | What replaced it |
|---|---|---|---|---|---|
| Oct-Nov 2026, date not recovered | Insane Football / BSE | big centre popups for small events (coins, "EQUIPPED"), several panels | no | wants UI "smaller and out of the screen centre"; reference "Super Pillars" [skill:owner-preferences.md §4] | small white text clusters with icons, fewer panels |
| Oct 2026, date not recovered | BSE | UI images drawn by script / canvas | no | "flach", "Arsch" [skill:owner-preferences.md §4] | he makes the art; we deliver spec packs |
| Nov 2026, date not recovered | 10 FLOORS | big custom "RUN COMPLETE" result panel | no | rejected; wants Fortnite's round-end screen [skill:owner-preferences.md §4, §8] | native round end |
| about 2026-11-20 | FRONTLINE | golden beacon beams, ticking markers in the world | no | "arsch" [skill:owner-preferences.md §8] | removed; player-marker spotting kept [O:MEMORY.md] |
| 2026-11-24 | FRONTLINE | a custom weapon strip instead of the quickbar; damage numbers hidden by a HUD Controller option | no | German original not recovered; note says: players must see their damage, loadout bottom right must match hotbar slots 1-5 [O:frontline-arsenal-v3.md] | native quickbar through the HUD Controller, damage numbers back on, own block reduced to one heal slot |
| 2026-11-24 | FRONTLINE | too little: goal not readable | - | "nobody gets it" (note's wording) [O:MEMORY.md] | top-centre objective strip + HOW TO WIN cards. The one case where information was missing |
| 2026-11-28 morning | Winter FFA | native top-centre score read "-1 . ZEIT . -1" in free for all; native player list grew by one row per player | defaults | found by the agent, not by him [O:og-rvb-build.md] | both switched off; rank bottom left, gold bottom right, TOP PLAYERS list in the lobby only |
| 2026-11-28 13:54 | Winter FFA | the state above plus a crosshair wall and podium being added | partly | "So ein Schwachsinn lösche alles" [O:#389] (reason not given) | whole map deleted, 1v1 ordered |
| 2026-11-28 14:35-14:54 | 1V1 0 PING | native HUD only; top centre "TEAM 1 1 / ZIEL -1 / 0 TEAM 2"; the agent reported "Nur diese Anzeige ließ sich nicht abschalten" [O:still 01, assistant #511] | defaults | "Nimm eine 1v1 map ... lösche das aktuelle" [O:#512] (reason not given) | map dropped. The switch `Show Top Center Score HUD` exists [E:uiset] and had been used that same morning |
| 2026-11-28 17:17 | OG BOX PVP | packing-tape stripes on the box ceiling and floor (world, not HUD) | no | "mach noch diesen streidfen oben und unten raus" [O:#783] | removed |
| 2026-11-28 19:27 | OG BOX PVP | custom purple "STORM CLOSING IN 0:07" top centre; native storm timer 0:06 one row away; native storm notice on top; minimap showing the whole island, the box a small square [O:still 03, 04] | no - offered as "nur falls Fortnites eigene Anzeige nicht reicht", then built anyway [O:assistant #859, #873] | (next day) | - |
| 2026-11-29 12:16 | OG BOX PVP | own freeze + barrier strips + own countdown system | no | "also ist echt arsch bis jetzt ... nehme von barriere und rundensytemen alles daraus" [O:#908] | template's barrier cages and timing |
| 2026-11-29 13:13 | skill | - | - | "nicht immer so einen halben Schwanzscheiß ... du hast viel zu viel mit Würst [Verse] gemacht" [O:#1036] | device-first rule in v2 |
| 2026-11-29 15:06 | OG BOX PVP | the 19:27 state | - | "voll diese hud texte mit storm closing soll weg"; "lass wins und elims drin aber als overall unten links und rechts oben dann ja nur die in diesem spiel"; "bei der mnikarte muss noch auf das spielfed gezoomt werden das man sieht wo die zone hingeht"; "in den einstellungen der inselcode soll angezeigt werden" [O:#1268] | storm line off (`BXShowStormText` false); Map Controller (native); Island Code Display (native); OVERALL line bottom left; THIS GAME line top right |
| 2026-11-29 15:21 | OG BOX PVP | new THIS GAME line printed on top of Fortnite's counters under the minimap [O:still 05] | position was ours | caught by the lead before he saw it | moved left of the minimap [O:still 06] |
| 2026-11-29 15:29 | OG BOX PVP | 4 custom lines; "LEGENDARY LOADOUT" and "PUMP SHOTGUN / SCAR / TACTICAL SMG" repeat the orange quickbar slots [O:still 06] | the two repeats: no | no comment yet; 3.5 h later the v3 critique | still in the map |
| 2026-11-29 19:00 | skill | - | - | "dass er einfach irgendwelche HUD-Sachen reinbringt oder es viel zu überladen macht" [O:#1540] | this study |

Other rejections on record that are not HUD (for completeness, [skill:owner-preferences.md §8],
[O:og-rvb-build.md], [O:bse-roblox-references.md]): 2026-10-20 BSE build "ist richtig scheiße" (wanted more
references); 2026-11-28 10 FLOORS "echt arsch die Map"; first arena render "deins ist scheiße"; winter dress
"so sieht keine FFA-Map aus, so sieht sie aus" (Christmas tree, checkerboard, coloured caps removed); zone wars
"gibt es tausendfach"; primitive placeholder shapes, flat signs, purple / crown / candy decoration, strong
particles and bloom, procedural UI art, monospace world text, Ballistic weapon set.

**Pattern in the log.** Counting distinct on-screen items (12): 8 were added without a request (centre
popups and panels, script-drawn UI art, RUN COMPLETE panel, beacons and markers, weapon strip with hidden
damage numbers, tape stripes, storm text, kit and legendary lines), 3 were native defaults left broken (FFA
score and player list, 1v1 "ZIEL -1", unzoomed minimap), 1 was missing information (FRONTLINE goal). In the
recovered record nothing he asked for himself was later rejected. All three things he ordered for the screen
on 2026-11-29 were native: one setting (island code), one device (minimap) and the removal of a duplicate.

---

## 5. (d) Anti-patterns and their fixes

| # | Anti-pattern | Seen | Fix |
|---|---|---|---|
| 1 | **Echo**: a custom text for a fact Fortnite already shows | storm text next to the storm timer and storm notice [O:still 04]; kit names and "LEGENDARY LOADOUT" next to the quickbar [O:still 06]; FRONTLINE weapon strip [O:frontline-arsenal-v3.md] | before any element, name the native part that shows the fact (table in section 1). If one exists, the answer is no |
| 2 | **"Only if needed" that gets built anyway** | storm line was offered conditionally and assigned to an agent 45 minutes later [O:assistant #859, #873] | a conditional HUD idea is not a task. It becomes one only after a client still shows the native part failing, or the owner asks |
| 3 | **Overprint**: custom text placed on a native part | THIS GAME at y 330 on the counters [O:still 05] | use slots A-D only; one 1080p client still with every element visible before reporting |
| 4 | **Broken native default** | "ZIEL -1", "-1 . ZEIT . -1", "TEAM 1 / TEAM 2", info list growing per player, minimap showing the ocean [O:still 01, 03, og-rvb-build.md] | native pass first (section 6): set the goal or switch the part off (`Show Top Center Score HUD`), name teams, pick `Hud Info Type`, place a Map Controller |
| 5 | **Hiding the wrong native part** | damage numbers off through a HUD Controller [O:frontline-arsenal-v3.md] | every `No` on a HUD Controller needs a written reason; default stays `Do Not Override` |
| 6 | **Verse UI for what a device shows** | "STARTING IN" in Verse while the template uses a Timer device and the island has `Game Start Countdown` [O:report 11, ed_bx.py] | device first: Timer, Tracker, HUD Message, Accolades, Message Feed, Stat Creator. Verse UI is wiped by every round change and must rebuild itself [O:MEMORY.md, bx_roundhud.verse] |
| 7 | **One element per feature** | OG BOX PVP went from 1 custom line (v1) to 6 in 22 hours, one per added feature [O:still 02, 06] | a new feature gets a HUD element only if the form (section 7) passes; otherwise the feature has to read through the world or a native part |
| 8 | **Stacking lines in one corner** | three lines bottom left in three colours [O:still 06] | one line per slot, one colour (white), gold only for a state that lasts under 5 s |
| 9 | **Centre popups and result panels** | coins, EQUIPPED, RUN COMPLETE [skill:owner-preferences.md §4, §8] | reward = pickup stream, XP toast, feed line, sound; result = native round end and game end screens |
| 10 | **Too little**: the goal is unreadable | FRONTLINE "nobody gets it" [O:MEMORY.md] | one objective line for the first seconds of a round, by Tracker or HUD Message at round start; world markers (Objective, Map Indicator) |
| 11 | **Script-drawn UI art** | "flach / Arsch" [skill:owner-preferences.md §4] | text-only lines need no art; anything with a frame or icon waits for his art (spec pack) |
| 12 | **Chasing a non-map element** | "Input Overrides" box searched in island and HUD options [O:og-rvb-build.md] | list the known non-map overlays in the test notes (section 1) |
| 13 | **Counters that disagree** | native trophy number 0 beside our "WINS 1" [O:still 06] (what the trophy counts was not established) | feed the native counter where one exists; otherwise label ours so the difference is clear ("OVERALL") |
| 14 | **The skill itself asks for HUD** | v2 lines listed in section 10 | change them |

---

## 6. (f) Order of work

**First, on every map, before any custom element (the native pass):**
1. Island Settings, User Interface block: `Hud Info Type`, `Show Top Center Score HUD` (off in free for all or
   set a goal), `Max Trackers on HUD`, `Show Elimination Feed`, resource counters (hide what the mode does not
   use), nameplates, scoreboard columns 1-5, `Island Code Display` = Show and Include Watermark [E:uiset].
2. Round and game end: winner time, score time, slow motion, victory animation, `Post Game Type`, callout
   texts [E:island, E:endgame]. Round gap under about 10 s is already a skill rule
   [skill:boxfight-abilities-performance.md §5].
3. Team names and colours if teams exist [E:team].
4. Map Controller over the play area when the arena is smaller than the island [E:mapctl, O:BX_NOTES.md].
5. One HUD Controller only if a native part must go; reason written next to each `No` [E:hudc].
6. A 1080p client still. Fix every native part that shows a placeholder value.

**Second, devices for the facts the loop needs every few seconds** (0 to 3 on a PvP map): Timer, Tracker,
HUD Message at round start, Accolades, Message Feed, Stat Creator. One form per element.

**Third, show the owner. Then stop.**

**Only when the owner asks** (each of these was either requested by him or rejected when it came unasked):
saved-stats line, this-game line, rank badge or progress bar, currency counter beyond gold, leaderboards as
HUD lists, any panel or menu, shop UI, custom result screen, kill banners or medals, streak counter, tutorial
cards, storm or zone texts, weapon or kit name lines, logo on the HUD (he allows a small one in the lobby HUD
and on the loading screen only [skill:owner-preferences.md §4]), crosshair pickers, music panels.

**Never before the owner asks and never as a side effect of a feature:** anything in the screen centre,
anything with a background panel, anything with script-drawn art.

---

## 7. (g) The HUD request form

An agent fills this in before adding any on-screen element, native or custom, and keeps it in the spec. Seven
answers, one line each. If answer 3 names a native part, the request ends there.

1. **Fact**: which single fact does the player need? (one fact per element)
2. **Who and when**: which players, in which phase, and how often does the fact change?
3. **Already shown?** Name the native part from section 1 that shows it, or write "none - checked rows 1-34".
4. **Native means**: which device or setting from section 2 can show it? If none, why not (the limit, with
   the documented number)?
5. **Place**: which slot (A, B, C, D), and which native parts are its neighbours in the 1080p still?
6. **Leaves when**: after how many seconds or on which event does it disappear? "Never" needs the owner's
   request quoted.
7. **Who asked**: the owner's words, or the still that shows the native part failing.

Budget that the form enforces on round-based PvP (from section 3; the exact numbers are my proposal):
at most 2 lasting custom lines and 1 short-lived one on screen at a time, text only, no panel.

---

## 8. What the hand-made HUD cost in OG BOX PVP

- **Code**: `bx_hud.verse` 84 lines + `bx_roundhud.verse` 167 lines = 251 of 1,371 Verse lines (18 %) for
  eight text blocks (six lines on screen; the countdown number exists twice, white and gold); the game file
  calls the HUD at 8 places and runs one loop for it (`StormHudLoop`) [O:verse files].
- **People**: a dedicated HUD agent (2026-11-28 18:18-18:39). It took over the lead's editor lock after 18
  minutes while the lead's test session was still running; the lead had to re-acquire the lock and repeat his
  build and test [O:assistant #883, report 09].
- **Lifetime**: the storm line was finished 18:40, shown to the owner 19:27, ordered removed 15:06 the next
  day = under 21 hours [O:assistant #883, #899, #1268].
- **Bugs**: one overprint on native counters [O:still 05]; the widgets have to rebuild themselves after each
  round because the round change wipes Verse UI [O:bx_roundhud.verse, MEMORY.md].
- **Hard to verify**: the HUD agent handed over "compile-only, not yet seen on a client" [O:BX_NOTES.md]. A
  device option can be read back in the editor; a Verse canvas needs a running client and a still.
- **What the same information costs natively**: start countdown = 1 Timer device or the island setting;
  storm time = 0 (three native displays); kit = 0 (quickbar); legendary state = 0 (slot colour); round
  eliminations = 0 (native counter) [E:timer, E:island, O:still 06].

---

## 9. (e) When custom UI is right, and how to keep it Fortnite-like

Custom UI is right when the fact is the core of the loop AND no row of section 2 can carry it:

| Case | Why native is not enough | Smallest custom form |
|---|---|---|
| Simulator / tycoon economy | numbers above 999 or several currencies; vending prices stop at 999 [E:vend] | one currency line with icon; menus open on stepping on a pad or zone, no interact button; in his own simulator (BSE) he wanted the menus reachable directly from a bottom bar [skill:owner-preferences.md §4] |
| Shop with more than 3 items per stand, upgrades, V-Bucks offers | vending machine holds 3 [E:vend] | Epic's default storefront first; a custom shop only for a hero slot. Epic's own numbers: players scan about 3 s, cut below 6-8 offers, price visible without scrolling, name says the function [E:shopui] |
| Saved stats, named rank tiers | Stat Creator levels are numbers (guess); career scoreboard is a separate screen [E:uiset] | slot A line; for a bar, a User Widget on the Stat Creator so Fortnite feeds it [E:uidev] |
| Class or ability card | - | HUD Message device carrying a widget (the template's way) [O:report 11, E:uipop] |

How to keep it Fortnite-like:
1. **Device carries the widget.** UEFN lets a User Widget ride on the HUD Message (`HUD Widget`), Stat
   Creator, Timer, Skilled Interaction and HUD Controller (player info, equipped item, quickbar slot
   overrides); Pop-Up Dialog and Conversation take a Modal Dialog Variant [E:uidev, E:uipop, E:hudc]. The
   device then handles showing, hiding, queueing and round changes. A free Verse canvas is the last choice.
2. **Text-only look that he kept**: uppercase white, 14-18 px at 1080p, dark 1.5 px shadow, no background,
   gold only for a short special state [O:bx_hud.verse, still 06].
3. **No input capture** for HUD (`InputMode None`) [O:bx_hud.verse]; menus open on step-on, never on ESC,
   controller focus visible, whole tiles clickable [skill:owner-preferences.md §4].
4. **Per player and wiped per round**: custom UI belongs to one player [E:ingameui]; a round change restarts
   Verse and clears it [O:MEMORY.md]. Set text only on change (about 50 microseconds per SetText) [O:MEMORY.md].
5. **Safe area and touch**: Safe Zone widget for console and mobile since 43.00 [E:rn43]; a custom HUD widget
   can be a touch button since 41.00 [E:rn41]; touch targets 44-64 px [skill:simulator-design.md §3].
6. **Art comes from him.** Deliver the spec pack; until then text only or his approved kit
   [skill:owner-preferences.md §4].
7. **Purchases**: no direct buy prompt as a side effect; rule 4.4.10.1 (2026-04-29) covers direct prompts
   [E-snip: legal change log]; details belong to the monetization reference.

---

## 10. Lines in the v2 skill that produce the complaint

| File | Line (short) | Problem | Change |
|---|---|---|---|
| `SKILL.md` §3 | "use Verse for anything with state, loops, UI or persistence" | sends all UI to Verse | "UI: native part, then device, then widget on a device; Verse canvas only with a passed form" |
| `SKILL.md` §1 | spec must contain a "UI list" | invites inventing UI | replace with "native pass settings + 0-3 HUD forms" |
| [[genre-recipes]] | "Every map ... has HUD messages"; zone wars "HUD messages ~12", "kill-streak HUD"; gun game "kill-streak UI"; RvB "kill counter + team score display" | counts from library maps read as targets; team score repeats the native top-centre score | mark as inventory, not as a to-do; drop the Verse score display |
| [[boxfight-abilities-performance]] §1b | "show the three names in a small HUD line" | repeats the quickbar [O:still 06] | delete |
| [[boxfight-abilities-performance]] §5 | feedback list ends with "small HUD" | vague licence | "killfeed, sound, slow-mo, XP toast" |
| [[viral-design]] §8 | "Island code in the HUD ... code pill" | reads like a custom element | name the Island Setting |
| [[owner-preferences]] §2 | "ranked tiers with visible rank (HUD badge ...)" | reads as a default | "when he asks for rank" |
| [[roblox-look]] §3 | "billboard text does not render in game" | contradicts Epic's page [E:billboard] and the template's use of billboards as editor labels only [O:report 11] | test once in a client, then state the result |

---

## 11. New in 2026 that shows information natively (release notes)

| Version, date | Item | Use |
|---|---|---|
| 40.00, 2026-03-19 | Verse events in UMG widgets, Custom UEFN Button, shortcut keybinds for Verse buttons, Action Widget display type, text_block AutoWrap, MVVM auto conversion binding; scoreboard and team-score display fixes [E:rn40] | widget work with less Verse |
| 41.00, 2026-06-05 | touch layout as a UMG widget on the HUD Controller; tappable custom HUD widgets; Platform Controls Query; inventory / pickup / ping UI show item descriptions, rarity, icons correctly [E:rn41] | mobile |
| 41.10 | Quest API experimental: quests in Fortnite's native quest UI [E-snip: 41.10 notes via search] | objectives without own UI |
| 42.00, 2026-08-20 | tap and drag gestures out of Experimental; User Interfaces feature example regrouped (Verse UI, Scene Graph UI, device UI, UI art, full examples) [E:rn42] | reference project |
| 43.00, 2026-11-01 | Progression API out of Experimental ("you can now publish islands built with it"), quests appear in the Fortnite quest UI; Safe Zone widget; HUD Controller touch overrides per button [E:rn43] | native quest display is now shippable |
| 43.10, 2026-11-12 | HUD Controller `Override Touch Control Pickup Button`; off-screen widgets skip processing [E:rn4310] | - |

Quest UI facts [E:quest]: progress shows as "X / Y" by default, a notice fires on every progress or state
change unless switched off, completed quests can still toast until abandoned, no failed state, nothing is
saved between sessions.

---

## 12. Gaps and the source list

**Gaps (not found):**
- Screen position of the Timer, Timed Objective, Stat Creator and HUD Message "Basic / Critical" displays: not
  in Epic's pages. Needs one client still each.
- What the native trophy number next to "RUNDE n/N" counts (it read 0 after a won round [O:still 06]).
- Whether the leader's code pill is the Island Setting or a custom widget; the setting only shows on a
  published island, so no test still exists.
- Whether gold survives death and round change with the three documented settings (untested here; the
  owner's FFA avoided gold).
- Pages that rendered empty in WebFetch (JavaScript only): Map Controller device reference, Elimination Feed
  device, Collectible Object, Conversation device, the UEFN "User Interfaces" overview, 43.20 notes. A Verse
  class `elimination_feed_device` exists per search snippet; its options were not read.
- German originals of the FRONTLINE feedback (only the notes' English wording survived), and the exact dates
  of the Oct 2026 UI feedback.
- How long the HUD info box gets with 16 players in OG BOX PVP (stills have 2 players).

**Epic pages read** (prefix `dev.epicgames.com/documentation/en-us/fortnite/`):

| Key | Slug |
|---|---|
| hudc | using-hud-controller-devices-in-fortnite-creative |
| hudm | using-hud-message-devices-in-fortnite-creative |
| timer | using-timer-devices-in-fortnite-creative |
| tobj | using-timed-objective-devices-in-fortnite-creative |
| round | using-round-settings-devices-in-fortnite-creative |
| score | using-score-manager-devices-in-fortnite-creative |
| tracker | using-tracker-devices-in-fortnite-creative |
| mapind | using-map-indicator-devices-in-fortnite-creative |
| mapctl | making-a-custom-mini-map-in-unreal-editor-for-fortnite |
| billboard | using-billboard-devices-in-fortnite-creative |
| popup | using-popup-dialog-devices-in-fortnite-creative |
| pcount | using-player-counter-devices-in-fortnite-creative (in-world info panel + events; no HUD part) |
| elim | using-elimination-manager-devices-in-fortnite-creative (item drops + events; no HUD part) |
| pref | using-player-reference-devices-in-fortnite-creative |
| rtc | using-real-time-clock-devices-in-fornite-creative (slug is spelled this way) |
| acc | using-accolades-devices-in-fortnite-creative |
| stat | using-stat-creator-devices-in-fortnite-creative |
| statpu | using-stat-powerup-devices-in-fortnite-creative |
| pmark | using-player-marker-devices-in-fortnite-creative |
| obj | using-objective-devices-in-fortnite-creative |
| cbtn | using-conditional-button-devices-in-fortnite-creative |
| grant | using-item-granter-devices-in-fortnite-creative |
| team | using-team-settings-and-inventory-devices-in-fortnite-creative |
| uiset | user-interface-settings-in-fortnite-creative |
| island | island-settings-in-unreal-editor-for-fortnite |
| feed | using-message-feed-devices-in-fortnite-creative |
| endgame | using-end-game-devices-in-fortnite-creative |
| save | using-save-point-devices-in-fortnite-creative |
| vend | using-vending-machine-devices-in-fortnite-creative |
| classui | using-class-selector-ui-devices-in-fortnite-creative |
| check | using-player-checkpoint-devices-in-fortnite-creative |
| quest | questing-system-overview-in-fortnite |
| uipop | ui-popups-in-unreal-editor-for-fortnite |
| uidev | user-interface-devices-in-unreal-editor-for-fortnite |
| ingameui | ingame-user-interfaces-in-unreal-editor-for-fortnite |
| hidehud | removing-and-controlling-the-fortnite-default-hud-in-unreal-editor-for-fortnite |
| verseui | verse-api/fortnitedotcom/ui |
| shopui | building-custom-ui-for-in-island-transactions-in-fortnite |
| rn40 / rn41 / rn42 / rn43 / rn4310 | 40-00- / 41-00- / 42-00- / 43-00- / 43-10-fortnite-ecosystem-updates-and-release-notes |

Doc conflicts noticed: Pop-Up Dialog says "up to 6 buttons" but lists 1-12 [E:popup]; Billboard says 150
characters in the intro and 512 in the option [E:billboard]; custom victory callout is 80 characters on the
island settings page and 150 on the End Game device page [E:island, E:endgame].

**Owner files read**: `user_messages.md`, `assistant_messages.md`, `timeline.md`, both compaction summaries,
all 11 files in `data/memory/`, [[owner-preferences]], [[boxfight-abilities-performance]],
[[genre-recipes]], `device-cookbook.md.KNOWN_LINES.md` (one line only), `library/boxpvp_template_analysis.md`,
sub-agent reports 09, 11, 15, 16, and in `other_files/`: `BOX_Source/BX_NOTES.md`, `SPEC.md`, `ed_bx.py`,
`verse/bx_hud.verse`, `verse/bx_roundhud.verse`, `verse/bx_game.verse`, `verse/bx_config.verse`,
`OG_Source/OGRVB_SPEC.md`, `SYSTEMS_NOTES.md.PARTIAL`, `V1_Source/SPEC.md`.
