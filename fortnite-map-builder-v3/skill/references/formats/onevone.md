# Format blueprint: 1v1 / build fights / mechanics

> **Read when:** gate 3 for this format - sections 11 (winners vs losers) and 12 (blueprint) first.
>
> Format blueprint of the v3 upgrade (research 2026-11-30, Epic API snapshot 23-29 Nov 2026). It was checked by a second agent (section "Verification" at the end). Re-check numbers you
> build on with `F island` (`F` = `python -I -X utf8 <skill>\scripts\fn_platform.py`). D1 of islands live under 7 days
> is inflated in plain 7-day means; the current script weights by players. Paths starting with `S/` point into the
> research workspace; frames: `references/frames/onevone/` (with [[frames/onevone/captions|captions]]); island list: [[formats/islands/onevone]].

Snapshot 23-29 Nov 2026 (Epic API, 286,156 islands) [api]. Cluster: 315 islands with >= 1,000 players a day, together
4.38 M players a day; medians 24 min/player/day, 15.3 min/session, 1.52 sessions/day, D1 27 / D7 11 [api]. 308 of the 315
are UEFN islands (median D1 27), 7 are Creative 1.0 (median D1 19); 27 of the 28 islands with D1 >= 40 are UEFN [api].
Videos: 18 opened (16 long / Shorts with frames + 2 added), frames listed per claim; rejected: f1/f2 of _QROs5_naA0
(face cam), f3 of bl_K7UCUdus (sponsor cut), f1 of 3HBHOb0nm7s and EM6aH7UDNeY (loading screens, used only for "first
screen"), TId8euU2M4w (XP-farm Short, island not identifiable), K7s7ApsGRj0 (Short of the lobby screen).
Growth = (players Fri-Sun / Mon-Wed) / 1.38 (platform that week).

Sub-formats inside the cluster (title regex, islands >= 1,000/day) [api, own grouping in S/v3/work_onevone/groups.py]:

| sub-format | n | players/day (sum) | min/session | sessions/day | median D1 / D7 | D1 >= 40 | D1 <= 12 |
|---|---:|---:|---:|---:|---|---:|---:|
| pure duel build fight ("1v1", "build fight", "200 pumps") | 130 | 1.60 M | 13.7 | 1.69 | 30 / 13 | 17 | 6 |
| - of those with a streamer / creator name in the title | 29 | 0.82 M | 12.9 | 1.89 | 33 / 17 | 9 | 0 |
| - of those without a name | 104 | 0.82 M | 13.8 | 1.61 | 29 / 13 | 9 | 6 |
| FFA-type ("FFA", "1v1v1", "reload", "every gun", "rides") | 68 | 1.25 M | 19.1 | 1.43 | 23 / 8 | 0 | 10 |
| - "every gun / all guns" | 28 | 0.82 M | 20.2 | 1.42 | 22 / 8 | 0 | 3 |
| training (aim / edit / mechanics / free build / warmup) | 66 | 0.66 M | 15.8 | 1.46 | 28 / 11 | 4 | 4 |
| realistics / scrims / zone 1v1-4v4 | 16 | 0.33 M | 14.5 | 1.74 | 31 / 16 | 4 | 0 |

Title words (whole platform, `fn_platform.py words`) [api]: "build fight" 66 islands >= 1,000/day, median D1 32;
"200 pump" 31, median D1 30; "realistic" 25, median D1 23; "every gun" 7, median D1 17; **"0 ping" 23 listed, 1 above
1,000 (the 2,485/day island the owner copied); "0 delay" 1,165 listed, 0 above 1,000.**

## 0 Answers to the lead's questions

1. **How do players get into a fight?** Four entry shapes, all with zero menus before the first fight:
   (a) *Paired duel island* (Rezon, [4.6.4], K1NG, Peterbot, Setty): load screen -> spawn on the floor next to a weapon
   line / RESET sign -> paired with one opponent, score rows show only that pair [yt:3HBHOb0nm7s f1, thumb, f2, f3].
   The [4.6.4] server held 2-7 players while each score row showed one pair (counter "7 players / 19 elims" with a 3-1
   pair score) [yt:3HBHOb0nm7s f3], so pairing happens inside the island (in-island queue, guess on mechanism). Rezon's
   page: matchmaking against randoms or friends, plus a free-build bot for solo practice [web:fortnite.gg/island/7835-3901-1999].
   (b) *Start gate*: the new riser Bisou shows "TOUCH THE WALL TO START 0/2" - both players touch a wall to begin
   [yt:_QROs5_naA0 f3]. (c) *FFA arena with a weapon vault* (Every Gun, BHE, 1v1v1 Reload): you spawn in a lobby / vault,
   pick guns from a wall, walk out, everyone fights everyone (16 max on Every Gun [web:tracker.gg]; 11-12 on BHE
   [yt:EQWauz3kxiA f2,f3]; Sportskeeda: BHE puts players "in a weapon vault with almost every weapon"
   [web:sportskeeda/bhe-1v1]). (d) *Training hub with pads* (Mechanics V5): EDIT / AIM / COMP / FREEBUILD floor pads
   [yt:ho9MfRzgKvE thumb]; menu by emote [yt:ypVL91r0V_c f1-f3].
   **Reset speed:** measured from score rows of uncut-looking raw videos: Rezon 18 fights in ~5:07 and 23 in ~5:07 =
   **13-17 s per fight including the reset** [yt:z4DdScSZ25w f1-f3, calc]; [4.6.4] 22 fights (17-5) against one opponent
   by ~7:25 into a video = about 20 s per fight (445 s / 22 = 20.2) [yt:isY9WrdXvhg f2, calc]. All these rates assume the videos are uncut,
   that the top-2 score rows sum to the fights played and that no elimination is a self-kill (unverified; video lengths 20:26 and 14:51 from yt search). A commentary video ran 43-86 s per fight
   [yt:JKYnl8VH1cQ f1-f3, calc; talking + likely cuts]. The reset itself (elim -> both ready) was not measurable from
   stills: "not measured".
2. **What separates the 40 %+ D1 maps?** (i) They are *paired duels* (17 of 28 D1>=40 islands are pure build-fight duels;
   **0 of the 68 FFA-type islands reach D1 40**) [api]. (ii) A *person* in the title: name-titled duels median D1 33 / D7 17
   vs 29 / 13 unnamed, 0 of 29 in the no-return band [api] (confirmed with groups.py; but the "name" regex also matches brands such as rezon, commu, raider, and the named group is 3.7x bigger by median players, 9,328 vs 2,518 a day, so this is a correlation: causality is a guess) (Peterbot 48/33, Blackoutz 1v1 47/32, Setty 43/28, Sideflipz
   41/28, K1NG 49/38). (iii) *Short sessions, many of them*: the D1>=40 duels run 9-15 min/session and 2.0-2.6
   sessions/day (Peterbot 11.9 / 2.56, Setty 9.0 / 2.48, K1NG 11.5 / 2.55) vs Every Gun 23.4 / 1.57 [api].
   (iv) A *version or weapon-update promise* in the title or page ("[4.6.4]", "[NEW WEAPONS!]", "always-updated
   weapons" [web:fortnite.gg/7835-3901-1999]). (v) *Near-zero custom HUD in live play* ([4.6.4]: 0 custom elements
   [yt:3HBHOb0nm7s f3]). The training exception (Mechanics V5 48/33, Blackoutz Training 51/33) adds a persistent skill
   level and a hub, see section 11.
3. **What the jargon means in play.** "**200 pumps**": a build-fight duel with pump shotguns as the deciding gun and
   a 200-point start (full health + full shield, guess; the API cannot say). Pages list "HP modes 180/200", "175 & 200 HP"
   and "changeable health" [web:fortnite.gg 200-pump listings, fortnite.com/8402-3642-6726]; the [4.6.4] fight shows a 195
   damage number [yt:isY9WrdXvhg f1], which means high-HP or 10,000-HP practice modes exist. "**Every gun**": a sandbox
   FFA with every weapon incl. OG, mythic, exotic and vaulted ones, infinite respawn [web:fortnite.com/@hive/6155-1398-4059];
   seen as a wall of weapon cards with a toggle each plus a keypad where secret codes unlock hidden guns
   [yt:A-Pdoblz6-M f1-f3, of23DpZleuY f1-f3], [web:igeeksblog secret codes, thespike Neon LMG]. "**Realistics**": 1v1-4v4
   fights that recreate real ranked late-game situations with real-game loadouts [web:fortnite.gg realistics listings];
   used for wager / token matches between named pros (YouTube: "PETERBOT vs BUGHA (1v1 REALISTICS) [FORTNITE
   TOKEN/WAGER]", 2.8K views) [yt search, no frames]. "**0 ping / 0 delay / 0 BHE**": a promise of instant building
   with no edit / build latency; a map cannot change ping, creators claim it themselves [web:fortnite.gg 0-delay listings];
   "BHE" is the creator code [api: creator bhe], so "1v1 0 BHE" = the BHE map with the 0-delay claim (guess). As title
   words "0 ping" and "0 delay" do not pull: 1 and 0 islands above 1,000 a day [api].
4. **Lobby / hub, weapon walls, HUD.** Duel leaders have no lobby: a spawn floor with a weapon line on the ground and a
   RESET world sign [yt:3HBHOb0nm7s thumb], or a weapon pile in the grass [yt:bl_K7UCUdus f2]. The FFA leader *is* its
   lobby: weapon-card wall + keypad + creator board [yt:A-Pdoblz6-M f2]. Training leader: pad hub [yt:ho9MfRzgKvE thumb].
   HUD: duel leaders 0-1 custom element (brand pill or nothing) + native score rows; the minimap is hidden in Rezon and
   [4.6.4] [yt:JKYnl8VH1cQ f1, 3HBHOb0nm7s f3]; training leader shows 5 [yt:ypVL91r0V_c f1]. Details in section 6.

## 1 One sentence - what the player does, in a player's own words (max 20 words), and the title pattern of the leaders

"I hop on, get matched with one guy, box up and pump him, it resets instantly, again and again."

Title pattern: `<Name> 1v1 Build Fight(s) [<tag>]` or `<Name> Build Fights (200 Pumps)`. The tag is a version
("[4.6.4]"), a promise ("[NEW WEAPONS!]") or the brand ("[Rezon]", "[SETTY]"). FFA leaders: `1V1 WITH EVERY GUN`,
`1v1v1 Reload`. Training: `MECHANICS TRAINING V5 🎯`, `<NAME> TRAINING 🎯`. The 🎯 emoji marks practice maps (MECHANICS TRAINING V5,
BLACKOUTZ TRAINING, Ranked Aim Edit Piece 1v1 Practice, Piece Control 1v1 all carry it) [api].

## 2 Reference islands

| code | title | creator | players/day | min/player/day | min/session | sessions/day | D1 | D7 | growth vs platform | study |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---|
| 6155-1398-4059 | 1V1 WITH EVERY GUN | hive | 627,498 | 36.4 | 23.4 | 1.57 | 32 | 17 | x0.97 | FFA lobby model |
| 7835-3901-1999 | 1v1 Build Fight [Rezon] | heavyblue | 413,202 | 23.6 | 10.9 | 2.19 | 40 | 24 | x0.90 | **1st** |
| 8298-6891-9930 | Piece Control 1v1 🎯 | bullseye | 368,428 | 17.8 | 7.6 | 2.35 | 32 | 19 | x0.92 | (box_pvp teardown) |
| 1832-0431-4852 | 1v1 Build Fights! [4.6.4] | raider464 | 235,843 | 24.6 | 11.0 | 2.24 | 41 | 27 | x0.86 | **1st** |
| 8765-4125-9209 | 1v1v1 Reload | chhetz | 232,127 | 26.4 | 18.2 | 1.46 | 32 | 18 | x0.94 | |
| 8064-7152-2934 | 1v1 0 BHE | bhe | 177,377 | 27.2 | 18.0 | 1.51 | 29 | 14 | x0.93 | |
| 2198-3887-7937 | Free Building Practice | sukomaps | 124,040 | 23.1 | 14.4 | 1.61 | 33 | 18 | x0.98 | |
| 2424-4344-7824 | MECHANICS TRAINING V5 🎯 | raider464 | 101,483 | 28.6 | 16.5 | 1.74 | 48 | 33 | x0.86 | **1st (training)** |
| 8402-3642-6726 | Sideflipz Build Fights (200 Pumps) | sdfz | 63,556 | 29.0 | 14.8 | 1.96 | 41 | 28 | x0.88 | |
| 9520-0654-8075 | PRO REALISTICS (1v1 to 4v4) | chap | 53,785 | 35.8 | 17.6 | 2.05 | 40 | 30 | x0.90 | |
| 1602-6355-3892 | Peterbot 1v1 | peterbot.gg | 30,890 | 30.4 | 11.9 | 2.56 | 48 | 33 | x0.88 | |
| 2930-7963-4380 | BLACKOUTZ TRAINING 🎯 | blackoutz | 26,561 | 31.4 | 18.8 | 1.68 | 51 | 33 | x0.98 | |
| 1541-6710-6518 | 1V1 BUILD FIGHT [SETTY] | setty | 22,653 | 22.2 | 9.0 | 2.48 | 43 | 28 | x1.10 | |
| 7564-0121-1651 | K1NG 1V1 BUILD FIGHT [NEW WEAPONS!] | tecnefn | 8,663 | 29.3 | 11.5 | 2.55 | 49 | 38 | x0.75 | best D7 |
| 8641-6982-3116 | Velor 1v1-4v4 Realistics | vyxonclan | 2,649 | 44.3 | 9.2 | 5.06 | 50 | 36 | x1.38 | |
| 7402-5602-2916 | KLAUS 1v1 BUILD FIGHT | klausfnt | 6,955 | 20.6 | 11.3 | 1.82 | 32 | 16 | x0.91 | |
| 8841-7172-4726 | 1v1 0 ping (owner's reference) | 27zesty | 2,485 | 19.7 | 10.9 | 1.81 | 31 | 17 | x1.13 | |
| 7347-7678-0092 | 1V1 BUILD FIGHT BISOU - UNC (new) | unc | 9,328 (= average of its 2 live days: 28 Nov 2,738, 29 Nov 15,917 [api metrics.jsonl]) | 11.2 | 9.1 | 1.29 | - | - | - (2 days) | |
| 8133-4922-6538 | CRAVE 1V1 EVERY GUN [FFA] [RELOAD] [OG] | novauefn | 35,938 | 28.4 | 21.6 | 1.29 | 16 | 2 | x1.86 | loser |
| 8880-2011-6281 | BEST 1V1 | nrsx | 8,967 | 19.0 | 12.9 | 1.49 | 23 | 6 | x1.11 | loser |
| 1047-8224-9165 | CHEST WARMUP PRACTICE 1V1 | callmeak | 24,181 | 15.5 | 11.5 | 1.24 | 6 | 1 | x0.14 | no-return |
| 0742-2770-5524 | CHEST 1V1 | alfe | 1,259 | 9.6 | 7.6 | 1.14 | 3 | - | x6.3 | no-return |
| 0566-9794-5578 | GLITCH 1V1 | genlone | 5,282 | 6.5 | 4.6 | 1.39 | 6 | 1 | x0.97 | no-return |
| 9543-4980-8804 | Star Wars: Duels | 3dlab | 4,001 | 26.2 | 21.5 | 1.23 | 12 | 3 | x1.17 | no-return |
| 6718-2788-9269 | BUILD 1V1 FFA - ALL GUNS & RIDES | playmaps | 1,637 | 24.1 | 20.3 | 1.37 | 11 | 3 | x34.5 | spike |

All [api]; creators from islands.jsonl. **Study first:** (1) **[4.6.4]** - the purest form of the winning duel: no custom
HUD, weapon line on the floor, version in the title, 41/27 at 236K a day. (2) **Rezon** - the same loop at 413K a day with
the best-documented feature list (always-updated weapons, health options, environment options, free-build bot, matchmaking
[web:fortnite.gg/7835-3901-1999]) and the clearest frames. (3) **MECHANICS TRAINING V5** - only if the brief is a practice
map: hub with pads, persistent skill level, 48/33. Every Gun is the traffic king but no FFA island reaches D1 40: study it
for its weapon wall and secrets, not as the retention model.

## 3 First 60 seconds

Evidence: stills only, so beats are ordered, not timed.
- **Loading screen** (first screen): title with version, "CREATOR - raider464", key art of a builder with blueprint and
  pencil, "CONNECTING.." [yt:3HBHOb0nm7s f1]. The no-return Chest Warmup shows a field of treasure chests here
  [yt:EM6aH7UDNeY f1].
- **Spawn** (duel): flat light floor, sea on the horizon, a line of 6-8 weapons lying on the floor to one side, a "RESET"
  world sign with a green counter "0", two long ramps forming a V [yt:3HBHOb0nm7s thumb]; Rezon: same V ramps + RESET
  sign, here under a pink sunset sky (one of the environment options) [yt:z4DdScSZ25w thumb]. Pickaxe in hand, 4 of 6
  quickbar slots filled (pickaxe + 3 weapons), building on, resources infinite (∞ under the slots) [yt:3HBHOb0nm7s thumb]; Rezon f1 shows 5 slots
  [yt:JKYnl8VH1cQ f1]. Note: the Bisou duel shows x500 material counters, not ∞ [yt:_QROs5_naA0 f3]. The 3HBH "thumb" is the creator's edited thumbnail (emoji, keyboard, mouse overlays) laid over a real lobby shot.
- **Pairing / start**: either automatic (score rows appear with one opponent name) [yt:3HBHOb0nm7s f2] or a ready gate
  ("TOUCH THE WALL TO START 0/2") [yt:_QROs5_naA0 f3].
- **First real action**: first build / first shot. Guess: <= 10 s after control on a paired duel; FFA lobbies add a
  walk to the weapon wall and out (guess 15-30 s). Not measured.
- **FFA leader**: spawn in front of the weapon wall; first action = walk to a card, toggle it on, interact prompt
  "E TAR SHOTGUN" [yt:A-Pdoblz6-M f2] / "E PICK UP HAMMER REVOLVER" [yt:Zhg6-eQ5fnk f1, CRAVE copy].
- **Training hub**: spawn in a hall facing a row of 5 pads, 4 readable (EDIT / AIM / COMP / FREEBU..) and one green pad hidden behind the player, weapon rack on the left
  [yt:ho9MfRzgKvE thumb; the thumb carries creator overlays, the hall itself is real]; "EMOTE OR [pickaxe] FOR MENU!" hint from the start [yt:ypVL91r0V_c f1].

## 4 Core loop and rules

- **Verbs**: build (ramps, walls, cones, floors), edit, shoot (pump shotgun + AR/SMG), heal rarely; pickaxe only in lobby.
  Every frame of duel play shows wood builds and a pump or AR in hand [yt:JKYnl8VH1cQ f1, isY9WrdXvhg f1-f3,
  z4DdScSZ25w f1-f3].
- **Loop**: spawn -> build fight -> one eliminated -> builds cleared, both back to full -> next fight. One fight 13-20 s
  in raw videos (section 0). Endless; no rounds, no match end seen. Score rows count per pair and reset when the opponent
  changes (13-4 against one, then 3-1 against the next) [yt:3HBHOb0nm7s f2, f3].
- **Conflict with references**: level-metrics-and-speed.md (speed table) assumes 2 players per server and one fight of 20-60 s (guess); this report measured 13-20 s per fight in raw videos (with the cut / score-row caveats in section 0) and saw 2-7 players. Peterbot's frame also shows a green match clock "22:37" next to the score rows [yt:bl_K7UCUdus f2], so "no rounds, no match end" holds only for the leaders actually checked (unverified for Peterbot).
- **Win condition**: none at the island level; the score row is the only goal. Wager / token players set their own
  first-to-X (Realistics wager videos) [yt search titles]. Easyking's page mentions first-to-X scoring (web snippet).
- **Respawn**: instant or near instant (owner's own target 1 s [owner:V1 SPEC]); not measured.
- **Between fights**: no screen seen; builds vanish, positions reset. Settings live on world signs (RESET, SETTINGS)
  [yt:3HBHOb0nm7s thumb, isY9WrdXvhg f1].
- **What keeps weak players in**: (1) short fights - a loss costs ~15 s; (2) a new opponent every few minutes on servers
  with more than 2 players (2-7 seen) [yt:3HBHOb0nm7s f3, isY9WrdXvhg f1-f3]; (3) high-HP / 10,000-HP options and solo
  free-build / bot modes [yt:ypVL91r0V_c f1, web:fortnite.gg/7835-3901-1999]; (4) in FFA maps, the whole arsenal and
  secrets (a weak player still unlocks guns) [web:igeeksblog].
- **How a new player learns**: they do not - the audience already knows build fighting; no tutorial or rule text seen
  in any duel frame. Training maps teach by station name (EDIT, AIM) [yt:ho9MfRzgKvE thumb].

## 5 Layout and look

- **Arena shape**: a flat open floor with no walls and nothing on it; the builds *are* the level. Duel floors seen:
  light grey tile floor (#e8e0dd) [yt:3HBHOb0nm7s thumb], a floor floating on open ocean (#13718a) [yt:JKYnl8VH1cQ f3],
  a flat grass field (#7fb941) [yt:bl_K7UCUdus f2]. Size not measurable; the minimap of Peterbot shows the build
  cluster filling about half of the minimap square (guess: 8-12 x 8-12 tiles of 512 cm = 41-61 m, matching the owner's
  12 x 12 plan) [yt:bl_K7UCUdus f2].
- **Spawn layout**: spawn next to weapon line + RESET sign; the V of two long white ramps marks the centre (purpose not
  established) [yt:3HBHOb0nm7s thumb, z4DdScSZ25w thumb].
- **Cover and props**: zero. All cover is player-built wood (Rezon, [4.6.4], Peterbot, BHE) [yt frames above].
- **Palette**: wood builds (~#c9a46e, read by eye), sky blue (#5aa8da), sea teal (#13718a), light grey floor (#e8e0dd);
  options swap the sky: pink sunset (#fec4b7) [yt:z4DdScSZ25w thumb], purple galaxy (#2c1b40) [yt:EQWauz3kxiA f3],
  rain / snow / vibrant presets [yt:pX0Lcf2AaQk f3].
- **Materials / light**: midday sun, no fog, no post-process; the wood builds read clearly against blue.
- **160 px thumbnail**: a creator's thumbnail is not the island: it is two faces + "VS" [yt:bl_K7UCUdus thumb,
  _QROs5_naA0 thumb], or a keyboard + mouse + sleeping emoji over a wood box ("ASMR") [yt:z4DdScSZ25w thumb,
  3HBHOb0nm7s thumb, isY9WrdXvhg thumb]. What is recognisable is *blue sky + wood ramps + skin*. The island's own key art
  ([4.6.4] loading screen) is a builder with blueprint and pencil [yt:3HBHOb0nm7s f1].

## 6 HUD

Positions on a 3x3 grid (TL TC TR / ML MC MR / BL BC BR); sizes read from 1280x720 frames, +-1 point.

| element | grid | size (% H) | native / custom | text |
|---|---|---|---|---|
| Brand pill (Rezon) | TC | 3.5 of the 720 px frame (25 px; the frame is letterboxed, so 4.7 % of the picture; the report first said 2.5, hud-budget.md also says 2.5) | custom | "REZON" with logo, no code [yt:JKYnl8VH1cQ f1, z4DdScSZ25w f1] |
| Code + creator pill (Every Gun) | TC | 3 (20 % W) | custom | "HIVE 6155-1398-4059" with magnifier [yt:A-Pdoblz6-M f1-f3] |
| Code as plain text (Peterbot, BHE, Mechanics V5) | TC | 3-3.5 | custom | "1602-6355-3892" / "8064-7152-2934" / "2424-4344-7824" [yt:bl_K7UCUdus f1, EQWauz3kxiA f2, ypVL91r0V_c f1] |
| Fortnite session watermark ([4.6.4]) | TC | 1.5 | native | "raider464 1832-0431-4852 session ..." [yt:3HBHOb0nm7s f3] |
| Score rows (pair or top 4) | TR | 2 x 2.5 | native round-score widget | "1st <name> 7 / 2nd <name> 3" [yt:JKYnl8VH1cQ f1, 3HBHOb0nm7s f3, EQWauz3kxiA f3] |
| Timer / players / elims row | TR | 1.8 | native | "0:00 · 7 · 19" [yt:3HBHOb0nm7s f3] |
| Minimap | TR | - | native, **hidden** in Rezon, [4.6.4], Mechanics V5; kept in Every Gun, Peterbot | [yt frames above] |
| Two small round icons (XP / quest) | MR | 3 | native-looking | [yt:JKYnl8VH1cQ f1] |
| Health / shield, quickbar, build bar, ammo | BL / BR | native sizes | native | 100/100; 10,000/10,000 in training [yt:ypVL91r0V_c f1] |
| "XP REWARD EVERY 10 MINUTES!" | TL | 7.5 (12.5 % W) | custom | [yt:ypVL91r0V_c f1-f3] |
| "SKILL LEVEL 618" | TR | 7.5 (12.5 % W) | custom | goes 618 -> 619 inside one video [yt:ypVL91r0V_c f1, f3] |
| Loop counter (icon + "47") | ML | 7.5 (10 % W) | custom | 47 / 29 / 55 across frames: per-drill rep count (guess) [yt:ypVL91r0V_c f1-f3] |
| "EMOTE OR [pickaxe] FOR MENU!" | BC | 4.5 (17 % W) | custom | [yt:ypVL91r0V_c f1] |
| Sponsor panel (Red Bull can) | ML | ~10 (13 % W) | custom or video overlay (unclear) | [yt:bl_K7UCUdus f1, f2] |
| "TOUCH THE WALL TO START 0/2" | not a HUD element: a 3D world sign seen in perspective, left-centre of the frame, ~23 % H x ~50 % W | world sign (Verse / billboard), counter 0/2 | [yt:_QROs5_naA0 f3; the face-cam covers the top-left of this frame] |
| Quest panels "PC Parts Found 0/3", "Level 1/100" + XP bar "8 XP TO LVL 2" (CRAVE copy) | TL + BC | 4-5 each | custom | [yt:Zhg6-eQ5fnk f1-f3] |

Custom elements persistent in live play: [4.6.4] **0** (but every duel frame also carries a tiny dark text panel at the top-left, unidentified, probably native feed / session info: unverified) [yt:3HBHOb0nm7s f3, isY9WrdXvhg f1-f3]; Rezon **1** (brand pill; conflict: hud-budget.md section 5 counts 2, pill + 2 round icons at MR, which are native-looking XP / quest icons, unverified which) 
[yt:JKYnl8VH1cQ f1-f3, z4DdScSZ25w f1-f3]; Every Gun **1** (pill); Peterbot **1-2** (code text, sponsor panel if it is the
island's); BHE **1** (code text) + world score sign; Mechanics V5 **5**; CRAVE Every Gun copy **4-5** (D1 16 / D7 2).
Native parts hidden: minimap only (Rezon, [4.6.4], Mechanics V5). Centre box empty in every duel frame.
**Budget check** (hud-budget.md: 1v1 <= 2): duel leaders stay inside, at 0-1. **Corrections:** (1) the 1v1 budget
should read "0-1, target 0" for duels - the best-retained large duel shows no custom element at all. (2) Add a
*training / mechanics* row: <= 5 persistent, all at the edges (Mechanics V5 carries 5 at D1 48 / D7 33), with the
skill level as the one hero number. (3) Rule 12 ("no play-for-N-minutes tracker") has a counter-example: Mechanics V5's
"XP REWARD EVERY 10 MINUTES" sits on a top retainer; keep the rule for new builds but note it does not decide retention.

## 7 Speed

| measure | value | evidence |
|---|---|---|
| time to first action | not measured; guess <= 10 s on duels, 15-30 s in FFA lobbies | - |
| fight length incl. reset | 13-17 s (Rezon), <= 20 s ([4.6.4]); 43-86 s in a commentary video | [yt:z4DdScSZ25w f1-f3, isY9WrdXvhg f2, JKYnl8VH1cQ f1-f3; calc] |
| fights per minute | 3.5-4.5 (Rezon raw), >= 3 ([4.6.4]) | same, calc |
| FFA elim rate (top player) | 32 elims in ~5.5 min = 5.8 / min on BHE | [yt:EQWauz3kxiA f2, f3; calc] |
| between fights | not measured (no transition screen seen) | - |
| respawn | not measured; owner's plan 1 s | [owner:V1 SPEC] |
| reward / item cadence | XP every 10 minutes (Mechanics V5); skill level +1 within ~4 min of video | [yt:ypVL91r0V_c f1, f3] |
| min/session; sessions/day | duel leaders 9-15 min, 2.0-2.6 / day; FFA 18-23 min, 1.3-1.6 / day | [api] |

Stopwatch later: load -> control; control -> paired; elimination -> both players controllable; build-clear duration;
fights per 5 min with an equal opponent; opponent swap time on a > 2-player server; ready-gate wait; FFA spawn -> first
damage.

## 8 Feedback and feel

- Hit: native damage numbers (cyan "195", "59") [yt:isY9WrdXvhg f1, ypVL91r0V_c f1]; native hit marker.
- Elimination: native "ELIMINATED <name>" text bottom-centre [yt:ypVL91r0V_c f3]; the score row ticks; nothing custom.
- Reward: none per fight; XP on a timer in training [yt:ypVL91r0V_c f1]; secrets / unlocks in Every Gun.
- Sound: not observable (stills). Video titles sell sound: "ASMR", "Handcam ASMR", "Razer Huntsman Mini" - keyboard
  clicking and the native build / shotgun sounds are the product [yt search titles z4DdScSZ25w, isY9WrdXvhg, N6TqTASE8uY].
- Camera / movement: native third person, default movement; creators show FPS counters (120-360 Hz) [yt:3HBHOb0nm7s thumb
  "360HZ", isY9WrdXvhg title "120FPS"]. The feel comes from build latency: hence the "0 delay / instant build" claims
  [yt:YG7k8eFZy8Q f1 "Pov: Instant build"].
- Why it feels fast: no lobby, no round end, fights of 15 s, a loss erased at once.

## 9 Meta and come-back

- **Saves / ranks**: "SKILL LEVEL" persistent counter in training (618 -> 619) [yt:ypVL91r0V_c f1, f3]; "Ranked Aim Edit
  Piece 1v1 Practice" carries "Ranked" in the title (102K/day, D1 28) [api]. No rank badge in duel frames.
- **Quests**: only on the CRAVE copy (quest panels, level 1/100) - D7 2, among the worst in the list (Chest Warmup and GLITCH 1V1 are 1) [yt:Zhg6-eQ5fnk f1, api]. Confounded: it is also an FFA copy and a new-spike island, so the quests are not shown to be the cause (guess).
- **Secrets / codes**: Every Gun's keypad terminal + locked cards; new hidden guns per season (Snow Globe SMG, Neon LMG)
  [yt:A-Pdoblz6-M f2, MdDKSYQ2BGQ f3, web:thespike, igeeksblog]; 1v1v1 Reload: secret codes for x2 damage / unlimited
  ammo (Shorts 145K, 51K) [yt search]. Lives in the lobby (world), never on the HUD.
- **Events**: seasonal reskins (Christmas lobbies: Shorts "Christmas Skins 1v1 map" 39K, "BEST Christmas 1v1 Map" 21K)
  [yt search]; Every Gun: Chapter 7 Season 3 items and a Star Wars live event [web:fortnite.com/@hive].
- **Update rhythm**: version in title ([4.6.4]); Rezon at version 238 since Oct 2023, last update Jun 2026
  [web:fortnite.gg/7835-3901-1999]; titles promising "[NEW WEAPONS!]", "V5".
- **Cosmetic / settings lobby**: NRSX "BEST 1V1" has a music-pick wall [yt:pX0Lcf2AaQk f1], an environment wall (rain / snow / vibrant), crosshair and spectate buttons [pX0Lcf2AaQk f3]; skins, pickaxes and back blings were not seen in f1/f3 (unverified, f2 not opened) - but D1 23 / D7 6 [api]: settings walls do not
  retain by themselves.
- **Monetization seen**: creator plugs only ("@HIVECR8 on YouTube" board [yt:A-Pdoblz6-M f2], "use code" overlays by
  video creators); a Red Bull panel on Peterbot (owner of panel unclear) [yt:bl_K7UCUdus f1]. No in-island shop seen.

## 10 How it gets clipped

| format | examples (views) | thumbnail / title pattern | code visible? |
|---|---|---|---|
| Celebrity vs creator 1v1 (long) | Bisou x Unchained 636,763 in 1 day [yt:_QROs5_naA0]; "I 1v1d Fake IShowSpeed" 245,941 [yt:F-28Mk6RnMU]; Peterbot "VS SKQTTLES" (views not available) [yt:bl_K7UCUdus thumb] | two faces + big "VS", map shown as a small wood structure | Peterbot: code on screen all video [f1, f2] |
| Secret / unlock Shorts (FFA) | Every Gun: 136K, 50K, 42K, 31K, 26K; 1v1v1 Reload: 351K, 145K, 144K, 105K, 64K [yt search] | weapon name big ("SNOW GLOBE SMG"), coin / lock, subtitles | yes: HUD pill "HIVE 6155-1398-4059" in frame [yt:MdDKSYQ2BGQ f3] |
| "Best 1v1 map" Shorts | Klaus "0 delay map" 24K [yt:YG7k8eFZy8Q], "Best 1v1 Map frfr" 21K, "Christmas Skins 1v1 map" 39K | caption "Pov: Instant build", sunset sky; settings walls | yes, code typed over the frame ("0 delay 1v1 7402-5602-2916") [yt:YG7k8eFZy8Q f3] |
| ASMR / handcam raw (long) | 197-1,435 views [yt:z4DdScSZ25w, isY9WrdXvhg, JKYnl8VH1cQ] | keyboard + mouse + sleeping emoji, "360HZ", kill-count skull "32" | island pill / watermark in HUD |
| Wager / realistics | 2.8-3.9K [yt search "Fortnite Tokens"] | "<PRO> vs <PRO> (1v1 REALISTICS) [TOKEN/WAGER]" | not checked |
| Routine / training long-form | "I Tested Blackoutz's routine" 3,337 in 1 day; "How to Train ... 1-8 Hours" 13,208 [yt search] | pro name + "routine" | not checked |

Reading: duel maps are filmed as *people* (who vs who), FFA maps as *loot* (which gun / which code), training maps as
*routine*. The raw-gameplay ASMR genre draws almost nothing.

## 11 Winners vs losers inside the cluster

1. **Pairs beat crowds for return.** Pure duels: median D1 30 / D7 13, 17 islands at D1 >= 40. FFA-type: 23 / 8, **0 at
   D1 >= 40**, 10 in the no-return band [api]. The FFA leader holds traffic (627K) with 1.57 sessions a day and D1 32;
   its copies fall to 16 / 2 (CRAVE, 35,938/day) [api]. A "1v1" title on an FFA (BHE plays with 12 players
   [yt:EQWauz3kxiA f3]; Chest Warmup with 8+ [yt:EM6aH7UDNeY f2]) sits lower (29 / 14, 6 / 1).
2. **Short sessions, more of them.** D1 >= 40 duels: 9-15 min per session, 2.0-2.6 sessions a day (Setty 9.0 / 2.48,
   K1NG 11.5 / 2.55, Peterbot 11.9 / 2.56, Velor 9.2 / 5.06). FFA and copies: 18-23 min, 1.3-1.5 [api]. Players come back
   for a quick warm-up several times a day; nothing should make a session longer.
3. **A name to play against or with.** Name-titled duels: median D1 33 / D7 17, none in the no-return band; unnamed 29 / 13,
   6 in it [api]. The newest riser is a celebrity-named duel launched with a 636K-view video (2,738 players on its first day and 15,917 on its second; 9,328 is only the two-day average [api]; but
   ~11 min/day and 1.29 sessions - the video spike, D1 not yet known) [api, yt:_QROs5_naA0].
4. **Nothing on screen.** [4.6.4] (41 / 27) shows 0 custom elements; Rezon (40 / 24) 1. The heavy copy (CRAVE, quests +
   level bar) is 16 / 2; NRSX BEST 1V1 with walls of cosmetics and environment presets is 23 / 6 [yt + api].
5. **The title promise is the play.** Chest Warmup sold chests on its loading screen during the Pirate-Shop-token chest
   hunt (guess on the reason; frames: chest field [yt:EM6aH7UDNeY f1], token Short for "CHEST 1V1" [yt:K7s7ApsGRj0 f1])
   and delivered an FFA: 24,181/day, D1 6, trend x0.14 [api]. "GLITCH 1V1" (6.5 min a day) and "Star Wars: Duels"
   (roguelike boss duels, 12 / 3) promise something the 1v1 audience does not come for [api].
6. **Version / weapon freshness.** [4.6.4], "V5", "[NEW WEAPONS!]" (K1NG, best D7 38), Rezon version 238
   [web:fortnite.gg]. Failed variants carry no version.
7. **Training wins with a hub and a number.** Mechanics V5 (48 / 33) and Blackoutz Training (51 / 33) have a pad hub and a
   persistent skill level; "Free Building Practice" (no hub seen, not filmed) is 33 / 18; Chest Warmup "practice" 6 / 1 [api].
8. **The owner's "1V1 0 PING" vs the leaders** [owner:V1 SPEC]:
   - Title: "0 ping" pulls 1 island above 1,000 a day of 23; "0 delay" 0 of 1,165. Leaders use "build fight(s)" (66 above
     1,000, median D1 32) + a name or version [api].
   - Players per server: his max 2; the [4.6.4] server held 2-7 and paired them inside [yt:3HBHOb0nm7s f3]; Rezon offers a
     free-build bot when nobody is there [web]. With max 2 a lone joiner has nothing to do (guess).
   - Weapons: his fixed 3-gun kit; every leader offers choice - weapon line on the floor ([4.6.4]), weapon pile (Peterbot),
     "always-updated weapons" (Rezon), "[NEW WEAPONS!]" (K1NG).
   - Health: his 100 / 100; leaders sell health modes (200, 175, 10,000) [web, yt:ypVL91r0V_c f1].
   - Look: his "dark neutral floor tile" vs light floor + bright sky + sea in every leader frame; environment presets.
   - Same as leaders (keep): endless loop, no lobby, build reset on elimination, native HUD, flat open floor.
   - Missing: a RESET world sign / settings signs, a score per opponent, a version tag, any solo fallback.

## 12 Blueprint for the skill

**(a) Rules**
1. Title = `<Name or brand> 1v1 Build Fight(s) [<version or promise>]`; never lead with "0 ping" / "0 delay" (1 and 0
   islands above 1,000 a day) [api].
2. Make it a paired duel: score shows only "you vs your current opponent"; FFA only as a separate mode (0 of 68 FFA-type
   islands reach D1 40) [api].
3. Allow 4-8 players per server and pair them inside the island, so a joiner meets an opponent at once and gets a new one
   every few minutes (seen 2-7 per server on [4.6.4]) (guess on exact count and on the pairing mechanism; the only evidence is one "7" player counter in f3 and a pair score of 3-1; conflicts with level-metrics-and-speed.md, which plans 2 per server).
4. Provide a solo fallback (free build or bot) when no opponent is free [web:Rezon page].
5. Fight length incl. reset 15-20 s: elimination -> builds cleared -> both at full health in <= 2 s (target; leaders run
   13-20 s per fight) [yt calc].
6. Weapons: a line of 6-8 current-season weapons on the spawn floor, pump shotgun first; swap the set every season and put
   the version in the title.
7. Health modes on a world sign: 100 / 200 / high-HP practice; default to full health + shield.
8. Arena: flat, open, no walls or props, 8-12 x 8-12 tiles (41-61 m) (guess; level-metrics-and-speed.md uses 12 x 12 from the owner's plan), light floor, blue sky, sea horizon; one or
   two sky presets (sunset, night) as world switches.
9. HUD: 0-1 custom element (brand or code pill top-centre <= 3 % H) + Fortnite's round-score rows; hide only the minimap.
10. Settings (RESET builds, health, sky) live as world signs at spawn, never a HUD menu.
11. No ready gate longer than one action; if used, "touch / press to start 0/2", gone on start.
12. Session target 10-15 min, 2+ sessions a day; do not add anything that lengthens a session (quests, level grinds).
13. Training variant: a pad hub (EDIT / AIM / FREEBUILD / 1V1), one persistent skill number, <= 5 edge elements.
14. FFA variant: weapon-card wall with toggles + secret code keypad in the lobby; refresh secrets each season; expect
    traffic, not D1 above ~32.

**(b) NEVER**
1. Never title-bait with chests, tokens, glitches or XP when the play is a build fight (Chest Warmup 6 / 1, GLITCH 1V1 6 / 1).
2. Never cap the server at 2 without a solo fallback.
3. Never put quests, level bars or "play N minutes" panels on a duel screen (CRAVE copy 16 / 2; confounded, it is an FFA copy: (guess) on the cause). Note Mechanics V5 has an "XP every 10 minutes" panel at D1 48, so this is not a proven rule.
4. Never use a dark, prop-filled or walled arena for a build-fight duel (guess: no leader with a dark arena was filmed; BHE plays under a galaxy sky at D1 29 [yt:EQWauz3kxiA f3, api]; the rule rests on the absence of examples).
5. Never hand out a fixed kit with no choice and no seasonal swap.
6. Never put a menu or text panel between an elimination and the next fight.
7. Never make "0 ping" the only promise: the map cannot change ping.

**(c) One new word** - may change: the name in the title (a person or a crew), the sky / theme of the floor, the health
mode, the weapon set (a season, "OG", one weapon class), a side mode (realistics 2v2, FFA). Must keep: paired duel score,
build + edit + pump verbs, ~15 s fights with instant reset, flat open floor, native HUD, weapon choice at spawn.

**(d) Pitches**
- Pass: "Setty-style 1v1 build fights with a Chapter-OG weapon line and 200 HP, paired with a new opponent every 3 minutes."
- Pass: "Mechanics hub with EDIT / AIM / PIECE / 1V1 pads and a skill level that grows each session."
- Fail: "1V1 0 PING - two players, fixed kit, dark arena, no lobby." Reason: the title word pulls nobody, a 2-cap
  island strands the lone joiner, and nothing invites a second session.

## 13 Fortnite fit

Native carriers: building, editing, pump / AR combat, eliminations, Island Settings (infinite materials, respawn,
health / shield start), round-score leaderboard widget, item granters / weapon pickups, team settings for pairs,
conditional buttons for the weapon wall, HUD message device for a start gate. Verse on top: pairing players into arenas
on a > 2-player server, build clearing per arena, health-mode switch, secret-code keypad, persistent skill level.
Score (fortnite-fit.md):
- Duel on a 2-player server (owner's plan): C1 3, C2 2, C3 2, C4 2, C5 1 = **10/10** (lowest: none; risk is market, not fit).
- Duel with in-island pairing of 4-8 players: C1 3, C2 1 (one custom system: arena pairing), C3 2, C4 2, C5 1 = **9/10**.
- Every-gun FFA lobby: C1 3, C2 2 (granters + buttons; keypad is a small store), C3 2, C4 2, C5 1 = **10/10**.
- Training hub with skill level: C1 3, C2 1 (skill / drill system), C3 2, C4 2, C5 1 = **9/10**.

## 14 Gaps

- No timings from video starts: load -> control, reset duration, respawn, opponent swap and ready-gate waits are not
  measured (YouTube first seconds and storyboards unavailable).
- Server size and the pairing mechanism of Rezon / [4.6.4] are inferred from score-row counts (2-7 players seen), not
  documented; K1NG, Velor, Setty, Sideflipz, Blackoutz Training and Free Building Practice were not filmed (no video found).
- "200 pumps" = full 200 health (guess); "0 BHE" = BHE + 0-delay claim (guess); the island in the Bisou video is assumed
  to be 7347-7678-0092; the Chest Warmup video ran on a sibling code (7708-0487-3757, now titled SIMPLE LIL 1V1).
- View counts of several videos could not be read (metadata blocked, HTTP 429); sound and hit feedback are not observable.

## Verification (skeptic, 2026-11-30)

**Checked [api]:** all 24 island rows of section 2 re-run with `island` (players, CCU, min/player, min/session, sessions, D1, D7, trend; every growth value = trend / 1.38 recomputed); the 6 title-word rows (`words`); the cluster table (n 315, 4.38 M, medians, sub-format rows, D1 >= 40 counts) re-run with work_onevone/groups.py; 308 UEFN / 7 Creative 1.0, medians 27 / 19, and 27 of 28 D1 >= 40 being UEFN, recomputed from islands.jsonl.
**Confirmed:** every island number except the Bisou one (rounding of D1/D7 by +-1 differs between `island` and the clusters file, e.g. Rezon 40 vs 39: the report uses `island`); all growth factors; word counts; sub-format table; "0 of 68 FFA-type at D1 >= 40", "17 of 28 pure duels"; 11 of 12 frame claims below.
**Frames opened (14):** 3HBHOb0nm7s f2, f3, thumb; JKYnl8VH1cQ f1, f2, f3; ypVL91r0V_c f1, f3; z4DdScSZ25w f1, f2, f3; isY9WrdXvhg f2; EQWauz3kxiA f2, f3; bl_K7UCUdus f2; A-Pdoblz6-M f2; _QROs5_naA0 f3; ho9MfRzgKvE thumb; Zhg6-eQ5fnk f1; EM6aH7UDNeY f2; pX0Lcf2AaQk f1, f3. Confirmed: [4.6.4] watermark and "0:00 / 7 / 19" row; score rows 13-4 then 3-1; Rezon pill and score rows; Rezon fight counts (10 / 28 / 51 at 25 / 50 / 75 % of 20:26 = 18 and 23 fights per 5:07); JKYn 8 / 10 / 14 fights = 86 s and 43 s per fight; EQWauz 12 players 34 elims -> 11 players 66 elims over 5.5 min (32 elims); Mechanics V5 hub HUD (XP reward, skill level 618 -> 619, counter, emote hint, 10,000 HP, ELIMINATED text); Every Gun wall, keypad, creator board, pill; Peterbot code text and weapon spread on grass; CRAVE quest panels and XP bar; NRSX environment wall.
**Corrected (what -> what):**
- Bisou "9,328 players on day 2" -> 2,738 on day 1 and 15,917 on day 2; 9,328 is the two-day average [api metrics.jsonl].
- "TOUCH THE WALL TO START 0/2" listed as a HUD element -> a 3D world sign (~23 % H x ~50 % W); the same duel shows x500 material counters, not infinite.
- Rezon pill "2.5 % H" -> 3.5 % of the 720 px frame (letterboxed video; 4.7 % of the picture).
- [4.6.4] "4-5 weapon slots filled" -> 4 of 6 quickbar slots (pickaxe + 3 weapons).
- Interact prompt "PICK UP HAMMER REVOLVER" cited to Every Gun f2 -> f2 shows "E TAR SHOTGUN"; the hammer revolver prompt is in the CRAVE frame.
- Training hub pads "EDIT / AIM / COMP / FREEBUILD" -> five pads, four readable, one hidden behind the player.
- [4.6.4] "<= 20 s per fight" -> about 20 s (445 s / 22 fights = 20.2).
- CRAVE "worst D7 in the list (2)" -> among the worst (Chest Warmup and GLITCH 1V1 are 1).
- NRSX "walls of skins, pickaxes, back blings" -> only the music and environment walls plus crosshair / spectate buttons were seen.
**Marked unverified / (guess):** fight-rate calculations assume uncut videos and score-row sum = fights; pairing inside one server (single "7" counter plus a 3-1 pair score); Peterbot has a match clock (22:37), so "no rounds" is unverified for it; the unidentified top-left text panel in all duel frames (report says 0 custom elements); "person in the title" is a correlation (name regex includes brands, named group is 3.7x larger); the CRAVE quests-as-cause claim (confounded with FFA copy); never-use-dark-arena (rests on absence of examples); the 8-12 tile arena size.
**Removed:** nothing.
**Conflicts with references (now noted in place):** (1) hud-budget.md counts Rezon as 2 custom elements, pill 2.5 % H; this report counts 1 and measures 3.5 %; (2) hud-budget.md allows 1-2 for 1v1, report says target 0-1 (it states this itself); (3) level-metrics-and-speed.md speed table assumes 2 players per server and fights of 20-60 s (guess), report measures 13-20 s and saw 2-7 players; (4) level-metrics uses a 12 x 12 tile duel arena, report guesses 8-12; (5) platform-data.md lists Bisou at 15,917 and the FFA spike at 6,577 (last-day values) while this report uses `island` averages (9,328 / 1,637): same data, different statistic; D1/D7 are rounded +-1 differently (Rezon 39 vs 40, Setty 42 vs 43, Peterbot 47 vs 48).
**Trust: medium-high.** All numbers re-derived; the frame claims hold except the small ones corrected above. What stays weak: timings from three stills per video, the in-island pairing mechanism, and causal readings of retention differences.
