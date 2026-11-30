# Viral design - cross-genre rules with numbers (snapshot 2026-11-29)

What the top Fortnite islands have in common across genres: title, thumbnail, first 60 s, retention,
update rhythm, live events, social, discovery. Per-genre tables and the islands behind every number:
`genre-playbooks.md` (same source tags: [fgg] fortnite.gg island/list pages and hourly curves, [api]
Epic data API 7 days to 2026-11-28 via `KZ\fn_data\fn_data.py`, [yt:<id>] YouTube frames,
[epic-doc] Epic's "Designing a successful event" page). Base rates, weekday/hour activity, Discover
signals and the publish package are already in `testing-and-publishing.md` 11-14; loop/onboarding
rules for sims in `simulator-design.md`. (guess) = inference.

## 1. The three strongest viral patterns
1. **Proven format + one new word, then iterate fast.** Every riser of Nov 2026 is a known format with
   one twist in the title (Chapter 2 + FFA, Pillars + Sniper, Box PvP + Meme, Steal + Egg, Only Up +
   Car). Creators relaunch sharper versions instead of patching dead ones: gifu's "OG MOVEMENT FFA
   [GIFU]" peaked at 2.9K, the relaunch "CHAPTER 2 FFA [OG MOVEMENT]" hit 12.4K on day 2; "rvb" replaced
   CRAZY RED VS BLUE (163K ATP, now 5.2K) with MEGA RED VS BLUE (now 13.8K) [fgg].
2. **Scheduled live events (simulators).** Steal the Brainrot jumps from ~27K to 407K CCU (x15) for a
   2-hour Saturday window at 13:00 UTC plus a second wave at 20:30 UTC; Go Up for Brainrots x16, Fight the
   Brainrot x37 with daily events around 11-13 UTC, Monster Collection x18 [fgg 1w curves]. PvP leaders
   show only the normal x2-2.7 day/night swing. Epic's own guidance: in-game countdown (Real Time Clock /
   Timed Objective device, Unix timestamps for local time), Discord/social countdowns, thumbnail swap to
   a countdown before and "LIVE NOW / ADMIN IN-GAME" during the event, Verse-triggered world twists
   (gravity, item rain, bosses), clips afterwards [epic-doc]. Check the wording of "guaranteed" rewards
   against Epic's rules before copying.
3. **Retention decides who stays, not the spike.** Day-1 D1 predicts the week: every Nov riser with
   D1 <= 21 % lost 50-90 % of its peak within 7 days (Throw Food 18.1K -> 3.5K, One Shot Gun Game 15.9K ->
   ~2K, My Prison Cell 7.2K -> 1.6K); islands with D7 >= 40 % kept growing for months (Grow the Brainrot,
   Monster Collection) [fgg, api]. Long-lived PvP leaders sit at D1 29-41 / D7 16-27.

## 2. Titles
- Top 100 islands by players now: median 4 words, 63 % all caps, 31 % with an emoji, 25 % with a
  bracket tag, 12 % non-Latin script; top 30: 50 % caps, 23 % emoji [fgg page 1-4, counted 2026-11-29].
- The leader's title is the format noun itself: PILLARS, BOX PVP, BED WARS, MURDER MYSTERY, THE PIT,
  ZONE WARS. Variants add one modifier: SUPER / MEGA / CRAZY / INFINITE / DUO / 2V2 / SNIPER / MEME.
- Bracket tags name the genre for search and Discover rows: [HORROR], [TYCOON], [ROGUELIKE],
  [OG MOVEMENT], [ENDGAME], [HEIST] [fgg titles].
- Roblox title transfer: the verb of a Roblox hit + a trend noun (Steal the / Go Up for / Grow the /
  Fight the + Brainrot; Steal An Egg; "+1 X Evolution"; "Throw/Shoot X for Animals") [fgg].
- Version or maintenance cues in competitive maps: "[4.6.4]", "Always updated", "V5" [fgg].
- Creator brand as the first word helps returning players (hive, PANDVIL, GO GOATED); a streamer's name
  without the streamer doesn't (new streamer-named 1v1s at 300-450 players) [fgg release=month].

## 3. Thumbnails (what the top tiles show)
- **PvP formats**: the title in giant 3D/outlined letters (yellow, white or red) over the actual arena,
  often one skin render with a weapon; Pillars uses no character at all - big word + four coloured
  pillars on sky [fgg tiles].
- **Team modes**: frame split red | blue, one skin each side; zone wars: team-colour diamond badge over
  coloured spawn blocks [fgg tiles].
- **Simulators**: one huge glossy creature, giant numbers (cash/s, level, "212,869"), before/after split
  ("??? -> Lv99"), ribbon banners for the current event ("RANDOM LIVE EVENTS", "BOSS ADMIN ABUSE") -
  the thumbnail changes with every event [fgg tiles, epic-doc].
- **Horror**: one uncanny face or monster filling the frame, dark background, small title [fgg tiles].
- **Meme/troll variants**: rows of streamer/meme faces - pulls clicks, retains badly (D1 15 vs 29) [api].
- Thumbnail shows what the first minute shows (`simulator-design.md` 6); swap it for events.

## 4. The first 60 seconds
- PvP leaders: in action in seconds - join-in-progress drops you into the running round as a
  spectator with prev/next buttons, next round on the spawn pads; box fights first shot <= 5 s after
  spawn [yt:k1QRo8s8XBA, boxfight-abilities-performance.md].
- Sandbox PvP: spawn in the arena with a weapon, instant respawn, no menu before the first fight [fgg
  descriptions: "instant respawn", "saved loadouts", "choose your loadout and jump into the arena"].
- Simulators: spawn at your own base; within view: the money lane with price-tagged creatures, the shop
  sign, a spin wheel, other players' bases; cash counter starts at $100 [yt:me4KS9lLWZA].
- Nothing among the leaders opens with a hub walk, a long tutorial or a menu choice. The 100-minigame
  vote map fell from 62.7K to 1.0K [fgg:8532-9413-6963].

## 5. Session and retention benchmarks (7 days to 2026-11-28 [api])
| Genre | mpp (min/player/day) | Session min | Plays/player/day | D1 / D7 |
|---|---|---|---|---|
| Steal/collection simulators | 57-211 | 19-55 | 2.3-6.4 | 46-68 / 31-67 |
| Party (Pillars) | 26-37 | 19-25 | 1.3-1.6 | 18-35 / 5-21 |
| Social classics (Murder Mystery, Bed Wars) | 44-52 | 18-22 | 2.0-2.9 | 33-38 / 16-27 |
| 1v1 duel (2-player servers) | 24-25 | 11 | 2.2 | 39-41 / 24-27 |
| FFA sandbox / RvB / Pit | 30-37 | 20-23 | 1.4-1.6 | 26-34 / 10-19 |
| Box fights / piece control | 20-24 | 9-16 | 1.2-2.4 | 15-33 / 5-19 |
| Zone wars | 22-33 | 13-22 | 1.4-2.1 | 25-40 / 12-26 |
| Hangout (Mic Up) | 67 | 15 | 4.3 | 42 / 25 |
| Obby / deathrun (new) | 20-23 | 16-19 | 1.1-1.4 | 7-27 / 1-13 (level lists 9-11 / 1-3; continuous climb, tag, co-op 26-33: `clip-parkour.md` §6) |
| Horror / prop hunt | 14-41 | 12-26 | 1.2-1.6 | 12-29 / 2-16 |
- Short-session formats win on repeat plays (duels 2.2 plays/day, Murder Mystery 2.9, Mic Up 4.3):
  design for "one more round" plus coming back later, not for one long session.
- Early warning: D1 under ~20 % on day 1-3 = expect the spike to fall (section 1.3).

## 6. Update rhythm
- Simulators: 5-12 versions per week (Grow 11.8, Steal An Egg 10.5, Steal the Brainrot 8.9, Go Up 7.5);
  all leaders published within 24 h of the snapshot [fgg version counters].
- PvP leaders: 1-5 per week (Go Goated 4.7, Piece Control 3.5, 1v1 every gun 3.2, Pillars 1.1, hive Box
  PvP 1.4); some duel maps barely update (raider464 0.8/wk, the Last STORM 0.6/wk) and keep D7 26-27
  [fgg, api]. In PvP the update content is the weapon pool ("always updated weapons", "new weekly
  loadout every Thursday") - keep pace with Fortnite's live loot.
- Content-finished formats can idle: Only Up (0.4/wk, last update 2026-10-17) still leads its tag.
- A fixed weekly reset is an event rhythm for PvP: Piece Control's new loadout every Thursday,
  seasonal + lifetime leaderboards (PANDVIL, Piece Control) [fgg descriptions].

## 7. Social and server design
- Max players by format [fgg]: sims 4-8, duel 2, piece control/2v2 box 4, Pillars/Pit/Bed Wars/Murder
  Mystery 12, box/1v1 sandbox/zone wars 16, RvB 16-18, roleplay 20-24, cup zone wars 32.
- Small servers fill fast and always look busy; big RP maps launched at 24 slots show D1 9 % (guess: thin
  servers) [api:3718-3079-9939].
- Proximity chat is the hook in social horror and hangouts (GILLA, HIDE OR DIE, MIC UP: "proximity chat",
  "scare your friends") [fgg descriptions].
- Team pick inside the map ("Select your team", "Select your duo", "Team with your friend") in zone wars
  and Pillars Duo [fgg descriptions].
- "Saves" is in almost every PvP pitch (wins, elims, rank, loadout) - persistent stats are table stakes.

## 8. Discovery and outside-the-game signals
- **Island code in the HUD**: hive's Pillars and Box PvP and MEGA RED VS BLUE show a code pill at top
  centre all the time [yt:k1QRo8s8XBA, smfynj35rl8, dP5lLRg5Ko4] - every clip and stream advertises the code.
  Use the Island Setting `Island Code Display` (Show and Include Watermark; visible on the published island only),
  not a custom widget (`hud-native.md` row 30).
- **YouTube formats that carry maps**: "I spent 24 hours / 7 days in X", "x2 ADMIN ABUSE + GUARANTEED ...",
  "first time playing" (simulators); kill-count gameplay and "secret locations" (RvB); hour-long
  handcam/keyboard-ASMR zone wars sessions (one Go Goated playlist has 743 videos) [yt search
  2026-11-29]. Give video makers topics: events, secret rooms, rare drops, kill streaks.
- Favourites per 1K players are inflated for new maps (40-139) and low for long-time leaders (3-9);
  they don't predict D1 (GILLA 44 fav/1K, D1 16 %) [api]. Use D1/D7 and minutes per player instead.
- Discover tests then scales: rises of 5-50x between day 0 and day 5 are typical; Infinite Pillars Sniper
  waited 18 days, The Fun Eighth Rooms 8 days before their jump [fgg 1m curves] - a slow first week is not
  a verdict; D1 is.
- Release timing and weekday effects: `testing-and-publishing.md` 12 (peaks 16-20 UTC; events of the
  leaders sit on Saturday 13-15 and 20-22 UTC [fgg 1w curves]).

## 9. What dead copies lack (checklist before publishing)
- [ ] One readable promise in the title; the twist is a word, not a menu (100-mode vote map, ability
      packs and meme powers all retained worse than the plain format).
- [ ] Action or the core interaction within ~10 s of joining, no hub detour.
- [ ] Saved stats/rank and a reason to come back tomorrow (event, weekly reset, collection, streak).
- [ ] An update cadence the genre expects (sims: several per week; PvP: weapon pool in sync with
      Fortnite's season).
- [ ] Server size that keeps every server busy at your expected player count.
- [ ] Code pill / recognisable look so clips advertise the island.
- [ ] Measure D1 on day 1-3 [api]; under ~20 % fix the first session before buying more attention.
- [ ] Theme-only variants (seasonal skin, IP skin, "OG" label on an ordinary map) don't carry: Grinch/Home
      Alone prop hunts and COLD RvB OG fell back fast (D1 7-13 %) [api, fgg].
