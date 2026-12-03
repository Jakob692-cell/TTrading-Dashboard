# HUD budget: what leading islands really put on the screen

> **Read when:** gate 4 of [[design-gates]] and every time you review a client screenshot (the 10-line checklist).
> The budget table (b), the 12 element types (c) and the 12 rules (f) are the parts to apply; (a) is the evidence.
> How to show a fact natively instead: [[hud-native]].
>
> Research file of the v3 upgrade (2026-11-30), kept close to the original report so that every rule keeps its
> evidence tag. `fn.py` in the tags is `scripts/fn_platform.py` (same data, the commands take a snapshot folder).
> Paths that start with `S/` point into the research workspace of that day and are not part of the skill; the
> frames named as picks are in `references/frames/hud_top/` with a [[frames/hud_top/captions|captions]]. Corrections that the full platform
> snapshot made necessary are marked **[lead]**.
>
> **[lead] Corrections from the format blueprints (`formats/`):** Pillars' next-item countdown is 9-16 % of screen
> height including its icon (and about twice as wide in German); Piece Control 1v1 does show the name + code pill;
> the horror timer runs at 7.5-9 % H; Only Up shows 4 custom elements, and parkour search-number pills run 5-11 % H;
> GROW THE BRAINROT runs 9-10 groups (over the sim budget) and is the best retainer on the platform, so the sim budget
> is a ceiling for new builds, not a law; Monster Collection uses a labelled button bar navigated with the bumpers and
> Steal An Egg drops to 4 groups while carrying, so rule 11 allows a bar when every button has a controller path. HUD
> load did not separate winners from losers in any format: the budget stops overload, it does not rescue a weak loop.

Evidence: 47 videos opened (3 mid-video frames each), 35 Fortnite islands + 3 Roblox games described.
Metrics = Epic API, 7 days 23-29 Nov 2026 [api]. Frame tags `[yt:<id> f1..f3]`. Sizes are read off 1280x720
frames and given as % of screen height (H) / width (W); treat them as +-1 point.
"Custom element" = something the island adds. "Group" = elements that sit together and read as one block
(a hotbar = 1 group, 8 items). "Persistent" = on screen during normal live play.
Native reference: Fortnite's own HUD text (health numbers, timer under the minimap) is 1.5-1.8 % H
[yt:ZfbjNUOckpk f1].

## 0. Verdict on the lead's hunches
1. **PvP leaders add at most 2-3 small elements, centre empty - mostly confirmed.** 14 PvP leaders with
   D1 >= 25: persistent custom elements 1,1,1,1,2,2,2,2,3,3,3,3,4,4 = median 2, max 4. The two with 4 are
   Crazy Red vs Blue and Super Pillars. Centre empty in 14 of 14.
2. **Code pill top-centre is the most common custom element - true for PvP only.** 9 of 14 PvP leaders
   have a code or brand pill top-centre (7 readable codes, 1 brand-only, 1 unreadable). Over all 35 islands
   a currency counter (22) and a custom timer (22) are more common than a code (11). Simulators never
   show the code: 5 of 6 show a logo in that slot.
3. **Simulators carry far more UI, at the edges and in the world - confirmed.** 7-9 groups / 14-38 items,
   0 persistent items in the central 40 % x 40 % box, 5-8 world-space labels in one frame.
4. **Super Pillars: time / round top right, alive count left - confirmed with nuance.** Newer capture:
   "ROUND 39/100" + trophy count top-right, minimap hidden [yt:Cn3s5CNSOz8 f1]. Older capture: native
   minimap with native timer / players / elims under it [yt:kuMY_VBD590 f1]. Alive count = person icon +
   number at the far left middle. It also has a "???" next-item countdown top-centre and a rank badge
   above the health bars.

## (b) HUD budget per genre (leaders only; persistent custom elements in live play)

| genre | typical | max seen in a leader | where they sit | text vs native HUD text | colours |
|---|---|---|---|---|---|
| Pillars | 2-3 | 4 (Super Pillars) | top-centre (pill, next-item); far-left middle (alive); above health (rank); top-right (round) | labels 1.0-1.2x; counters ~2x (3.5-4 % H) | dark pill + white + 1 yellow accent; rank in tier colour |
| 1v1 / build fights | 1-2 | 2 | top-centre pill; score rows top-right (minimap hidden in Rezon) | 1.0-1.2x | dark pill, white, 1 accent |
| Box PvP | 1 | 1 (8 in Meme Box PvP, D7 5) | top-centre pill | 1.0-1.2x | dark pill, yellow + white |
| Piece control | 1-3 | 3 + 1 transient | top-centre pill; Team/Enemy bars in the minimap slot; progress pill right of health; round result bottom-centre | 1.0-1.3x | dark pill; blue = team, red = enemy |
| Zone wars | 2 | 2 | under the minimap (team score diamonds / round); code text top-centre; currency right-middle | 1.0x; score digits ~2x | team colours only |
| FFA / Pit | 1 | 3 (Ch2 FFA, weak sample) | one currency pill top-left or beside health; rest native | 1.5x | one coloured pill |
| Red vs Blue | 3-4 | 4 + 1 transient | pill + score bar top-centre; rank/XP under minimap; buff label or rank above health | score 3 % H (~1.7x); event countdown 14 % H (one case, transient) | red / blue + white |
| Bed Wars (1 island) | 3 | 3 + 1 transient | team diamonds under minimap; gold/diamond right-middle; gem above health; "next spawn" top-centre | counters ~2x | team colours, gold, cyan |
| Steal / collect sim | 7-9 groups, 14-38 items | 9 groups / 38 items | full outer ring (see d) | hero money 5.3 % H (~3x); table text 1.5 % H (0.9x); event names 3 % H | green money, white timers, yellow leaderboard row, themed event titles |
| Tycoon | 7-9 groups, 14-17 items | 9 groups | same ring; quest tracker top-left | money up to 6.5 % H (~3.5x) | white money + green/yellow tags |
| Parkour / only up | 3 | 3 (9-10 groups in the two low-D7 car maps) | one vertical axis: code + timer top-centre, height bottom-centre | timer 3 % H (~1.7x) | white on dark pill, yellow icon |
| Horror | 5-6 groups, 9-14 items | 6 groups | objectives top-left; timer top-centre; hotbar bottom-right or bottom-centre; lives / name card bottom-left; key hints left | timer 6 % H (~3x); rest 1.2-1.7x | white / grey + red, nothing else |
| Hide and seek / prop hunt | 5-7 | 7 | phase + timer top-centre; trackers top-left; team counts right-middle | phase label 4 % H (~2x) | one accent (cyan or green) + white |
| Roleplay / hangout | 2 (hangout) to 5 (RP) | 5 | pill top-centre; player card bottom-left; money right; key hints left; phone menu docked right | 1.0-2x | dark pill, green money |

Native HUD by genre: PvP keeps everything native (health, quickbar, build bar, resources, storm timer,
team list). Piece Control, Rezon, newer Super Pillars and Minigame Pillars hide only the minimap and reuse
its slot. All 6 simulator / tycoon leaders and both horror islands hide health, minimap, native quickbar,
build bar and resources; what stays is the interact prompt and Fortnite's key-hint list.

Position count, PvP leaders (n = 14): top-centre 12, top-right 7, bottom-left (above / beside health) 7,
middle-right 3, top-left 1, middle-left 1, bottom-centre 1 (transient), centre 0, bottom-right 0.
Simulator / tycoon leaders (n = 6): top-centre 6, top-right 6, middle-left 6, bottom-left 6,
bottom-centre 6, middle-right 5, top-left 4-5, bottom-right 4, centre 0.

## (c) Element library - the 12 types leaders use (count = islands out of 35)

| # | type (count) | usual position | look | justified when |
|---|---|---|---|---|
| 1 | Identity: code pill (11) or logo (6) | top-centre, 0.5-1 % from the top edge | PvP: dark rounded pill, magnifier icon, name yellow, code white, 2.5-3 % H, 14-20 % W (7 of 11 codes use the magnifier). Sim: colour logo 5-7 % H, 8-16 % W | always, exactly one; pill for PvP / parkour / hangout, logo for sims |
| 2 | Currency counter (22) | bottom-left (sims) or beside / above health, under minimap (PvP) | icon + number, no label; sims: green, outline, 5-6.5 % H; PvP: pill 3-4 % H | the mode has something to spend; one icon and colour per currency |
| 3 | Custom timer (22) | top-centre under the identity element; sims top-left | next-item (3, all Pillars): icon + "3s"; run stopwatch (4): pill 5 % H; event timer (8): title + mm:ss | the player must act on it; not for the round time the native HUD already shows |
| 4 | Rank / level badge with bar (11) | directly above the health bars, or under the minimap | tier icon + name + "130/150" + thin bar, 4-7 % H, 12-20 % W | persistent ranked progression exists |
| 5 | Custom hotbar (11) | bottom-centre (10), bottom-right (1) | 3-10 square slots, ~6 % H each, selected slot framed | only when the native quickbar is hidden (non-combat modes) |
| 6 | Key-hint list (10) | middle-left | Fortnite's own key-hint widget, 1-6 lines, 1.5 % H | custom actions exist (open inventory, phone, flashlight) |
| 7 | Quest / objective tracker (10) | top-left | dark panel or coloured-bar row, title + x/y, 4-11 % H, up to 29 % W | horror objectives, tutorial in the first minutes, missions |
| 8 | Leaderboard table (6 custom, 4 native rows) | top-right | sims: header + 1-2 yellow rows, 7 % H, 22-34 % W, text 1.5 % H; PvP: native rows under the minimap | social comparison in sims; PvP uses the native widget |
| 9 | Alive / remaining counter (6) | far-left middle or top corners | icon + number, 3-5 % H, no panel | last-one-standing or hide rounds |
| 10 | Team score (5) | top-centre bar or under / in the minimap slot | red box - bar - blue box, or team-coloured diamonds, ~4 % H | team modes |
| 11 | Buff / boost indicator (5) | above health (PvP) or bottom-right grid (sims) | icon + label; sims: icon + mm:ss, 3.5-4 % H | a temporary modifier is active |
| 12 | Round counter (4) | top-right, small | "ROUND 39/100", 1.8 % H white | long sessions made of many rounds |

Rarer: progress readout (height / % / level, 4), side buttons (3-4, see d), custom player card with own
health bar (4: Miner Tycoon 2, Cash City, Scream and Run name card, Hide or Die hearts).
Transients seen in leaders, never more than one at a time: round result pill bottom-centre (Piece Control),
event countdown top-centre (Crazy RvB), "next spawn" text (Bed Wars), revive prompt on death (Go Up).

## (d) How simulators arrange their heavier UI

Counted on the cleanest capture, Steal the Brainrot [yt:82z_cffBsJY f1-f3]: 8 groups, ~38 items, laid out
as a ring:
- top-centre: logo, 7 % H, 11 % W
- top-left: event title + mm:ss, 3.5 % H each
- top-right: leaderboard table, 7 % H, 33 % W, with "Luck Tier" and "BASE SLOTS 31/32" under it
- middle-right: event schedule, 3 entries of 2 lines
- bottom-right: boost grid, 15 icons with timers, 4 % H each
- bottom-left: luck pill, tier label, money 5.3 % H / 17 % W (the largest text on screen)
- bottom-centre: 8-slot hotbar, 8 % H, 39 % W
- middle-left: 5 key hints
- centre: only Fortnite's interact prompt ("ETERNAL MACHINE")
- world, same frames: YOUR BASE, ADMIN MACHINE, PREMIUM SHOP, SHOP, LUCKY BLOCK, ETERNAL MACHINE titles
  and 2 boards = at least 6 world labels in one frame.

The same skeleton appears on Go Up For Brainrots (7 groups / ~30 items, 10-slot hotbar 62 % W)
[yt:KpRZZYzsZ2k], Brainrot Card Tycoon (7 groups / ~14) [yt:WoRyZesFTXU], Miner Tycoon 2 (9 groups / ~17)
[yt:WUncPuGJJbM] and Grow The Brainrot (9 groups / ~20) [yt:pW2ldHzC0Rg f3].

What goes into the world instead of the HUD:
- prices and rarity on signs above the stand ("ARTISAN $300 K GALAXY") [yt:WoRyZesFTXU f2]
- per-object stats above each pedestal (Lv / HP / ATK; name, rarity, $/s) [yt:pW2ldHzC0Rg f3, suIfHH_U9ig f1]
- progress of the thing being worked on: bar + "44s" + "PICKAXE TO SPEED UP!" above the pack; "Ready!"
  above the egg [yt:WoRyZesFTXU f2, skoK2TPKnp0 f3]
- loadout menus as walls of cards with lock toggles (1v1 With Every Gun, The Pit, Super RvB, Go Goated)
  [yt:CWx-EjuieYA, ljR-Y29QYUE f3, TZUZZMTxcr0, qmrZIt6JonM f1]
- event deadlines as billboards ("LEAVING IN: 3d 9h") [yt:dvCnAPQICZE f3]; secrets progress as a
  billboard ("SECRETS 71/73") [yt:TZUZZMTxcr0 f1].

Menus seen: Go Up's inventory is a centred modal, 95 % H x 68 % W, blue header, red X top-right, 3x8
cards + an EQUIPPED row [yt:KpRZZYzsZ2k f1]. Cash City's phone docks at the right edge, 55 % H x 23 % W,
2x2 app buttons + red X bar, world stays visible [yt:r8IiqXLSnys f3]. Both open on the player's action.

Roblox originals compared:

| game | HUD elements | layout |
|---|---|---|
| Roblox Steal a Brainrot [yt:utC2B9vfKP8] | 7 | 3 labelled icon buttons left-middle (Index, Rebirth, Shop, 7 % H), money + "Friend Boost" bottom-left, tiny hotbar, Roblox player list top-right |
| Fortnite Steal the Brainrot | 8 groups / ~38 items | ring above |
| Roblox Steal an Egg [yt:Up8X0VOXFjc] | 11-12 | Shop / Index buttons + toggle left-middle, speed + money bottom-left, 4 icon buttons right-middle, night timer bottom-right |
| Fortnite Steal An Egg [yt:skoK2TPKnp0] | 9 groups / ~14 items | same edges; adds logo, event pill, playtime line, and a key-glyph caption over each button stack |
| Roblox tower obby [yt:VhBhaGSHLYw] | 6-7 | 4 icon buttons left-middle, timer top-centre, skip arrow right |
| Fortnite Only Up | 3 | code, timer, height |

Findings: the Fortnite steal leader is about five times heavier than the Roblox original. Roblox-style
clickable side buttons appear in 1 of 6 Fortnite sim leaders (Steal An Egg, with a key glyph per stack);
the other five use key hints, hotbar slots and world pads. Likely reason: no free cursor during play
(guess). Fortnite sims add three things Roblox does not show: a logo, a custom leaderboard table (4 of 6),
and event timers / schedules (the "admin abuse" sims).

## (f) 12 hard rules

1. **Budget.** Persistent custom elements in live play: 1v1 / box / zone wars / FFA <= 2; Pillars / piece
   control / parkour <= 3; RvB / Bed Wars <= 4; hangout <= 3; horror, hide and seek, RP <= 5 groups;
   sim / tycoon <= 8 groups and <= 20 items (38 only for an event-driven sim). Over budget = cut.
2. **Centre box.** Nothing persistent and custom inside x 30-70 %, y 30-70 % (0 of 29 leaders). Only the
   crosshair and Fortnite's interact prompt live there.
3. **Native slots are off limits in PvP.** Do not cover bottom-right (quickbar, build bar, ammo),
   the health bars, or the minimap. Attach instead: directly above the health bars (<= 7 % H), under the
   minimap (<= 4.5 % H), or top-centre.
4. **One identity element, top-centre.** PvP / parkour / hangout: dark pill, magnifier icon, name + code,
   <= 3 % H, <= 20 % W. Sim / tycoon: the leaders show a logo <= 7 % H, <= 16 % W; for this owner the identity
   element in play is the native `Island Code Display`, the logo goes on the loading screen and, small, in the lobby
   HUD ([[owner-preferences]] §4). Never both.
5. **Text size.** Labels 1.8-2.1 % H (1.0-1.2x native). Counters <= 4 % H. One hero number per screen may
   be larger: sim money 5-6.5 % H, horror timer 6 % H. Nothing under 1.5 % H.
6. **Colour.** PvP: dark translucent pill, white, one accent; team modes use the two team colours only.
   Sim: green money, white timers, yellow highlight row. Horror: white / grey + red. Every text has a
   pill or an outline.
7. **Each fact once.** Do not repeat what the native HUD shows (round time, players left, elims under
   the minimap) and never show one value twice (Cars Only Up shows progress as %, bar and metres;
   My Prison Cell shows two hotbars). Exception: a line he chose to keep (OG BOX PVP overall / this game stats,
   [[owner-preferences]] §2) stays until he says otherwise; name the overlap once.
8. **Non-combat mode: hide the native combat HUD** (health, minimap, quickbar, build bar, resources) and
   use one custom hotbar bottom-centre, <= 10 slots, ~6 % H. PvP mode: keep all of it. Hiding only the
   minimap is fine when its slot is reused for the score.
9. **World first.** Prices, per-object stats, work-in-progress bars, loadout pickers and event deadlines
   go on world signs. Size a sign so that at interaction distance it fills <= 15 % of the screen
   (Palm Crime City's ATM timers fill ~40 % [yt:_bmctgGTKZ4 f1]).
10. **Transients.** At most one at a time, top-centre below the identity element or bottom-centre, gone
    when no longer relevant. Menus open only on the player's action, with a red X top-right; a centre
    popup is allowed only on death (revive). No meme / ad popups over a fight.
11. **Custom actions use Fortnite's key-hint list** at middle-left, <= 6 lines. No drawn key legends.
    Clickable side buttons only with a key glyph that focuses the stack.
12. **Every element must be one of the 12 library types and name the decision it supports.** No
    "Play for N minutes" tracker as a permanent HUD panel (4 of 10 low-retention islands, 1 of 25 others);
    playtime rewards belong on a lobby board.

### 10-line checklist for a client screenshot (1280x720)

On a 1080p still multiply every pixel value by 1.5 (pill <= 33 px, labels 20-23 px, counters <= 45 px, hero number
<= 70 px, logo <= 75 px, centre box x 576-1344, y 324-756).
1. Count persistent custom elements and groups; compare with rule 1 for the genre.
2. Box x 384-896, y 216-504: anything custom inside? Fail.
3. PvP: quickbar (x > 55 %, y > 80 %), health bars (x < 22 %, y 85-95 %), minimap (x > 80 %, y < 30 %)
   uncovered?
4. Top-centre: exactly one identity element, pill <= 22 px high or logo <= 50 px high?
5. Text heights: labels 13-15 px, counters <= 30 px, at most one hero number <= 47 px, nothing < 11 px.
6. Hues in the HUD besides team / rarity colours: <= 3; every text on a pill or outlined?
7. Any value shown twice, or duplicating the native timer / players / elims?
8. Non-combat map: health bar, build bar, minimap or a second hotbar still visible? Fail.
9. Transients on screen: <= 1, outside the centre box; no panel that opened by itself.
10. Does each element map to a library type (c)? Can 3 of them move onto a world sign? Then move them.

## (a) Per-island table
Cnt = persistent custom elements (groups / items for heavy HUDs). Native: ALL = all native parts on;
-MM = minimap hidden; HID = health, minimap, quickbar hidden. Centre = what the screen centre shows.

| island, code, D1/D7 | video | cnt | custom elements: position, size, colour | native | centre |
|---|---|---|---|---|---|
| PILLARS 7786-0958-2481, 33/18 | 7r18kOuPj4I (f1 rejected: zoom edit) | 2 | code pill TC 3 % H 18 % W dark, yellow + white; "NEXT ITEM IN: 3s" panel TC 10 % H 12 % W grey | ALL | crosshair |
| SUPER PILLARS 4540-2792-0054, 35/21 | kuMY_VBD590, Cn3s5CNSOz8 | 3-4 | "???" + digit TC 8 % + 5 % H; alive icon + number ML 4 % H white; rank badge BL above health 6.5 % H 18 % W bronze; "ROUND 39/100" + trophy TR 1.8 % H (newer capture) | ALL (older) / -MM (newer) | crosshair |
| 1V1 WITH EVERY GUN 6155-1398-4059, 32/17 | CWx-EjuieYA (weapon wall only) | 1 | "HIVE + code" pill TC 3 % H 20 % W | ALL + native scoreboard rows | interact prompt |
| 1v1 Build Fight [Rezon] 7835-3901-1999, 39/24 | JKYnl8VH1cQ | 2 | "REZON" brand pill TC 2.5 % H 8 % W (no code); 2 tiny round icons MR 3 % H | -MM, scoreboard rows TR | empty |
| BOX PVP 2515-6266-7600, 29/16 | Vc4_JrrU4-I (controller cam + 3 text lines = creator) | 1 | "HIVE + code" pill TC 3 % H 20 % W | ALL | native edit prompt |
| MEME BOX PVP 3340-3042-2195, 15/5 | kn7Y3wWQ3og | 8 | code pill TC 2.5 % H 10 % W blue; coins, elims, wins TL; ROUND + LEFT pills and rank bar TR; ability card with cooldown above health BL | ALL | f2: phone popup 80 % H x 22 % W |
| Piece Control 2v2 0148-0322-5437, 33/19 | -jxdRdEJgi4 (keyboard cam, "USE CODE" = creator) | 3 +1 | "Bullseye + code" pill TC 3 % H 20 % W; Team / Enemy bars TR 2 x 2.5 % H blue / red; gem pill "5,981 / 6,000" BL 3.5 % H; "Team 1 Wins!" BC transient | -MM | empty |
| Piece Control 1v1 8298-6891-9930, 32/18 | pFlI3PGtASM (rematch lobby only) | 1 +1 | coin pill "105 / 250" right of health 3.9 % H 8 % W; "Vote for Loadout 15" TC transient; no pill visible | -MM | empty |
| GO GOATED Zone Wars 3305-1551-7747, 31/17 | qmrZIt6JonM ("2 LIKES?" = creator) | 2 | 4 team-score diamonds under minimap 4 % H; 2 currency icons MR 4 % H | ALL + team list | empty |
| TILTED ZONE WARS 3729-0643-9775, 25/12 | JOiiX9MM23M | 2 | code as outlined white text TC 2.5 % H 15 % W, no pill; "RUNDE x/100" under minimap 1.5 % H | ALL | empty |
| The Pit 4590-4493-7113, 26/10 | ljR-Y29QYUE (f1 rejected: loading screen) | 1 | gem pill "15" TL 4 % H 9 % W orange | ALL + scoreboard rows | interact prompt |
| CHAPTER 2 FFA 6384-0743-5068, 53/- (4 days) | Dkrd28qU6C8 (4:3 crop, blurred, overlays) | ~3 | dark pill TC (unreadable); "NEXT LOCATION" + countdown TC; purple points pill by health | ALL | empty |
| CRAZY RED VS BLUE 2898-7886-8847, 28/14 | ZfbjNUOckpk | 4 +1 | "RVB + code" pill TC 2.6 % H 14 % W; score bar TC 4.4 % H 21 % W red / blue; rank + XP under minimap 4.4 % H; "2X HEALTH" above health 4 % H; vault countdown TC 14 % H transient | ALL + team list | empty |
| SUPER RED VS BLUE 2786-2114-8349, 28/13 | TZUZZMTxcr0 (weapon lobby only) | 3 | code on red / blue pill TC 2.5 % H 11 % W; score "0 0" under it; rank "GOLD II 730/1,000" above health 4 % H | ALL | interact prompt |
| Bed Wars 7048-8422-2298, 33/16 | ORLeHhmVaB0 | 3 +1 | 4 team diamonds under minimap 9 % H; gold + diamond counters MR 4 % H; gem total above health 6 % H; "GOLD NEXT SPAWN IN 36 SECONDS" TC transient | ALL + team list | empty |
| STEAL THE BRAINROT 3225-0366-8885, 58/48 | 82z_cffBsJY; dvCnAPQICZE (webcam covers a third) | 8 / ~38 | see (d) | HID | interact prompt |
| GO UP FOR BRAINROTS 7875-7934-3852, 59/54 | KpRZZYzsZ2k; suIfHH_U9ig (webcam) | 7 / ~30 | logo TC; event timer TL; leaderboard TR 34 % W; schedule MR; 6 key hints ML; stats panel BL 8 % H 20 % W; 10-slot hotbar BC | HID | f3: revive prompt 17 % H x 31 % W |
| Steal An Egg 6898-9449-5160, 46/31 | skoK2TPKnp0 | 9 / ~14 | logo TC 5 % H; Shop / Index / gear ML 4 % H 9 % W green / blue; speed + money BL 4.5 % H; egg / paw buttons MR 5 % H; event pill + night timer BR; compact hotbar BC | HID | empty |
| GROW THE BRAINROT 0017-2877-1308, 66/66 | pW2ldHzC0Rg (f2 rejected, f1 half covered) | 9 / ~20 | 4 stat pills ML 3 % H; battle + fever timers ML; raid countdown TC; leaderboard TR 22 % W; 2 event timers MR; inventory count BL; 6-slot hotbar BC | HID | interact prompt |
| Brainrot Card Tycoon 7672-1003-7237, 55/39 | WoRyZesFTXU | 7 / ~14 | logo TC; "ADMIN ABUSE IN" pill TL 4 % H 23 % W (+ tutorial tracker early); leaderboard TR; money BL 6.5 % H white; 6-slot hotbar BC; weather panel BR | HID | world progress bar over the pack |
| Miner Tycoon 2 2311-7649-8274, 58/42 | WUncPuGJJbM | 9 / ~17 | logo TC 4 % H; target bar TC; quest tracker TL 11 % H 25 % W; player card with own health BL; 3 round tool slots BC; 4 resource rows right; 2 notification buttons TR | HID | crosshair |
| MY PRISON CELL 9300-2105-4340, 25/4 | RsJU6eAB3n0 | 6 | day / night bar TC 5 % H 28 % W; hint pill TC; "TOTAL CPS" pill ML; 4 key hints; money floating at x 10 % y 70 %; 5-slot hotbar BC | native health, quickbar and build bar still on | f1: full-screen "BUSTED" |
| Only Up Fortnite! 4366-9611-6988, 27/13 | vguu4AD9AGA | 3 | code text TC 2.5 % H; timer pill TC 5 % H 13 % W; height BC 2.5 % H | ALL | empty |
| Cars Only Up 2819-1063-6822, 21/4 | xkDzF3a2uIo (f1 rejected: loading screen) | 9-10 | rank panel, cash, playtime panel, wins TL; % progress ML; progress bar + timer TC; leaderboard TR 14 % H; height BC | native vehicle HUD | empty |
| HIDE OR DIE 6386-2237-2556, 29/16 | v42nOo9l0-M (f1 = end-of-round stats) | 5 / ~9 | 2 objective counters TL 3 % H; timer TC 6 % H distressed font; 2 hearts BL; 2-3 slot dashed hotbar BR 7 % H; 4 key hints ML | HID | empty |
| SCREAM AND RUN 2522-4269-4932, 23/10 | BqbQE1ltXgY (f3 = jumpscare) | 6 / ~14 | 3 objectives TL 14 % H 17 % W; mode line TC 1.3 % H; coins TR; name + level card BL; 4-5 slot hotbar BC; 3 key hints | HID | XP toast |
| RAINBOW HIDE AND SEEK 5991-1334-7948, 22/6 | Q09XXZOqiNU | 7 / ~9 | code text TC 4 % H 22 % W cyan; phase label + timer TC; 2 tracker panels TL 6 % H 26 % W; round + trophy TR; 2 team hearts + coins MR | -MM | empty |
| CASH CITY 9909-6421-7669, 27/11 | r8IiqXLSnys | 5 | boss pill TC 6 % H 17 % W; round radar TR 22 % H; player card with own health BL 10 % H; 2 key hints; cash MR | quickbar on | interact prompt |
| MIC UP 6462-6469-4435, 42/25 | mgrmpviiqDs (4Ic0srF3uSQ rejected) | 2 +1 | "MIC UP + code" pill TC 4 % H 20 % W; white time-points pill ML 5 % H 14 % W; level banner transient | health, minimap hidden | empty |
| GRINCH PROP HUNT 9774-9427-4668, 7/- | ZZ-Knlt93WM | 5 +1 | 2 quest rows TL 5 % H 29 % W; time remaining TC; props remaining TR; team logo MR 9 % H | quickbar only | pre-round: "You are a PROP" |
| Minigame Pillars 8583-3368-8506, 13/4 | Mth-AYYDhnc | 5 | minigame name, players left, sudden-death timer TL (purple, 5-6 % H); next-item digit TC 7 % H; rank panel above health 8 % H 20 % W | -MM | empty |
| Eat the Ice Cream 1851-7339-4722, 5/1 | ilnan2vHt68 (iPad) | 6 / ~10 | progress pill TC 4 % H 20 % W; day / night pill TR; 3 stat pills BL; 3 tool buttons BC; clock BR | touch HUD | empty |
| PALM CRIME CITY 3718-3079-9939, 9/1 | _bmctgGTKZ4 | 4 | money MR 5 % H green; mission panel MR 9 % H 15 % W; level + REP bar BC 5 % H 30 % W; 1 key hint | ALL + team list | f1: world timers fill ~40 % |
| TRICK SHOT PARKOUR 5452-8755-8383, 11/2 | OOK3N4hUjfE (f1 rejected: intro card) | 3 | "Play for 30 Minutes!" tracker TL 4 % H 29 % W; timer TC 2 % H; "LEVEL 60" badge above health 6 % H | ALL | empty |
| CAR OBBY PARKOUR 8176-5117-0074, 7/- | Pp-Ashs6gdM | 9 / ~35 | see pick 12 | native vehicle HUD | car, ringed by UI |

Rejected completely: xMgPWWzZmyg (iPad home screen twice, island not verifiable), ZBMrLEdlalw (lobby +
island not verifiable), ef1u59rl79k (a clone, code 1487-3213-6612, no API data), W9_q7MROfDc (face cam,
zoom), 8VkPDnWpOV4 (face cam), 4Ic0srF3uSQ (edited). Downloaded but never looked at: 0b32QWCpb0M.
In several videos Fortnite's own grey watermark (creator, code, version) sits top-centre (The Pit, Bed
Wars, Grow, My Prison Cell, Palm Crime, Trick Shot); islands with a pill use that same slot.

## (e) Contrast set - does HUD load separate leaders from losers?
Strict set (D1 <= 13): Grinch Prop Hunt 7, Car Obby Parkour 7, Eat the Ice Cream 5, Palm Crime City 9,
Trick Shot Parkour 11, Minigame Pillars 13. Also weak on D7: Meme Box PvP (15 / 5), Cars Only Up (21 / 4),
My Prison Cell (25 / 4), Rainbow Hide and Seek (22 / 6).

| genre | retained leader(s): custom count | low-retention island: custom count |
|---|---|---|
| Pillars | PILLARS 2, Super Pillars 3-4 | Minigame Pillars 5 |
| Box PvP | BOX PVP 1 | Meme Box PvP 8 + centre popup |
| Sim | Steal the Brainrot 38 items, Grow 20 | Eat the Ice Cream 10 items |
| Tycoon | Card Tycoon 14, Miner Tycoon 2 17 | My Prison Cell 6 groups + leftover native |
| Parkour | Only Up 3 | Trick Shot 3; Cars Only Up 9-10; Car Obby ~35 items |
| Prop hunt / hide | Rainbow 7 (itself weak on D7) | Grinch 5 |
| Roleplay | Cash City 5, MIC UP 2 | Palm Crime City 4 |

Honest reading: **element count alone does not separate them.** In PvP and parkour the islands far above
the genre norm are the weak ones (Meme Box 8 vs 1, Car Obby 35 items vs 3), but a minimal HUD does not
help either (Trick Shot 3, D1 11). In simulators the heaviest HUDs belong to the best-retained islands and
the tidiest sim HUD in the sample has D1 5. Three of the six strict losers have clean, consistent HUDs
(Grinch, Eat the Ice Cream, Trick Shot). Samples are small (1-3 islands per cell), no causal claim.

What does differ in the weak set:
- value shown more than once or leftover native HUD (Cars Only Up, My Prison Cell)
- something large in the centre during play (Meme Box popup, Palm Crime world timers, My Prison Cell
  full-screen fail state)
- a permanent "play for N minutes" tracker: Grinch, Trick Shot, Cars Only Up, Rainbow = 4 of 10 weak
  islands, against 1 of 25 others (Steal An Egg, one small line).
So a HUD gate can stop "overloaded", but it cannot rescue a weak game loop.

## (g) What three mid-video frames could not show
- The first seconds: onboarding, tutorial popups, team select, how the HUD builds up.
- Round end and victory screens (seen twice only: Super Pillars, Hide or Die) and death / spectator HUD.
- Shop and menu panels (seen 3: Go Up inventory, Cash City phone, Fortnite's own side menu).
- Animation and feedback (coin fly, pulses, count-ups), sound, and how long transients stay.
- Whether a pill or counter is on screen in every phase; Piece Control 1v1, Super RvB and 1v1 With Every
  Gun were seen in their lobby / weapon wall only.
- Mobile layout (two touch captures, one unverifiable); exact fonts; anything under ~10 px at 720p.
- Player-side settings (HUD scale, net-debug text, hidden minimap) cannot always be told from island choices.
- Not covered at all: The Hood, Build A House, My Snow Cabin, a second Bed Wars island; Chapter 2 FFA only
  from one blurred 4:3 clip.
