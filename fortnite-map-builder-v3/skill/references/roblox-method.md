# Roblox method: how hit developers think, translated to Fortnite

> **Read when:** gate 7 of [[design-gates]], and for every simulator, tycoon or collection idea before anything
> else. Section 2 is the worksheet (answer in order), section 5 the ten checks, section 6 the line between good
> feedback and dark patterns. The games themselves: [[roblox-hits]]; loop numbers: [[simulator-design]]; the
> look: [[roblox-look]].
>
> Research file of the v3 upgrade (2026-11-30), kept close to the original report so that every rule keeps its
> evidence tag. `fn.py` in the tags is `scripts/fn_platform.py` (same data, the commands take a snapshot folder).
> Paths that start with `S/` point into the research workspace of that day and are not part of the skill; the
> frames named as picks are in `references/frames/roblox_method/` with a [[frames/roblox_method/captions|captions]]. Corrections that the full platform
> snapshot made necessary are marked **[lead]**.

Adds the missing *approach* to [[roblox-hits]] (games), [[simulator-design]] (loop numbers) and
[[roblox-look]] (look). Tags: `[KEY]` = web source in section 7 (opened unless marked), `[api]` = Epic data
API 23-29 Nov 2026 via `fn.py`, `[list]` = fortnite.gg list file, `[yt:<id> fN]` = frame I looked at,
`[skill:<file>]`, `(guess)` = my inference. Frames: `references/frames/roblox_method/`.

## 0. Verdict on the lead's hunches
| Hunch | Verdict | Evidence |
|---|---|---|
| One toy-like verb, fun in 5 s, wrapped in a visible number | **Mostly confirmed, "5 s" is not.** | Hits start as tiny single-mechanic builds (P2). No source gives 5 s: Roblox says fun within 5 min [R-ENG], measures bounce at <60 s and 61-180 s [R-DISC]; Grow a Garden's first crop takes 7.6 s [GAG-START]. And the toy alone does not retain: Fortnite one-verb sims sit at D1 5-20 [api]. |
| Other players are content | **Confirmed.** | Roblox: "treat social interaction as user-generated content" [R-STRAT]; a third of Voldex's returning players only socialise [VOLD]; steal/gift/trade loops (P9, P10). |
| Roblox UI is heavy, the Fortnite versions that work show less | **Refuted for simulators, true for PvP.** | Roblox's own guide asks for a minimal, context-only HUD [R-UI]. Steal a Brainrot shows 3 menu buttons early, 6 late, one cash number [yt:utC2B9vfKP8 f2, yt:s9LY4XhhmDs f2]; the density is world labels. Fortnite's top sims show *more* HUD: 4 currency pills + 3 timers + leaderboard + code pill [yt:uBgF9I1eL38 f2], 12 buff timers [yt:dvCnAPQICZE f3]. PvP leaders add only 2-4 elements [skill:viral-design.md]. |
| Come-back hook = offline progress or scheduled event, not a login popup | **Confirmed, plus short clocks.** | "Grows Offline" on the icon, update every Saturday 7am PST [GDC]; countdowns on every screen (P12). Also 5-min restocks and daily tasks. |

## 1. (a) How a Roblox hit developer thinks: 16 principles
**P1. The game is one sentence with one verb, and the title says it.** Players have no patience for tutorials and the interface must work for a broad age range [GDC]; they must see what is fun and different in the first minutes [R-STRAT]; "explainable in one sentence" [DF-POST, community opinion]. *Example:* Grow a Garden = buy seed, plant, harvest, sell [GAG-START]. *Fortnite:* the verb must be one Fortnite's controls already do (shoot, build, pickaxe, carry, drive, interact). Title = format noun + one word [skill:viral-design.md].

**P2. Prototype the toy in days, ship rough, let numbers decide.** 99 Nights began as a week-long jam, shipped after ~3 months [99N]; Rivals grew from a five-minute test map with 20 players [POD]; Grow a Garden's first version took a teenager a few days [GB]; The Gang launched Strongman Simulator within a month and took a flop down [GANG]; WonderWorks shipped in 6 weeks with 4 people and aims for the 90th percentile on every discovery metric [DOF]. Roblox recommends a limited public test to read D1 and session length [R-STRAT]. *Fortnite:* grey-box only the verb, test on a private code, publish, read D1 on day 1-3 (<= 21 % = falls [skill:viral-design.md]). Never show the owner the grey-box [skill:owner-preferences.md].

**P3. Remix: a loop players already know + one fresh twist.** "Most advanced yet acceptable" [GA-DR]; 99 Nights = "survive N days" trend + Dead Rails + cosy forest [99N]; hits reshape proven free-to-play loops for a 3D avatar [NAV]; clones are avoided, a real difference is needed [TC]; Roblox deprioritises non-unique games [R-DISC]. *Fortnite:* same as "proven format + one new word"; Discover shows near-duplicates less and may remove them [E-DISC].

**P4. Make every system playable, showable and shared: take it out of the menu.** [NAV]. *Example:* Steal a Brainrot's shop is a red carpet with walking creatures, each carrying name / rarity / $ per second / price [yt:utC2B9vfKP8 f2]; "Collect $1B" is floor text [yt:s9LY4XhhmDs f2]. *Fortnite:* shop = pads, vending machines or conditional buttons with 3D price signs [skill:genre-recipes.md]; base = a physical plot; stations open on step-on [skill:owner-preferences.md]. No shop panel in the first minute.

**P5. No tutorial: spawn next to the first action with exactly enough to do it.** Short, visual, contextual teaching; highlight instead of text; timed hints only for stragglers [R-ONBT]; starter items and low first thresholds [R-ONB]; removing the tutorial raised D1 in Speed Run Simulator [TC, 2021]. *Example:* Grow a Garden starts with 20 Sheckles = two 10-Sheckle carrot seeds [GAG-START]. *Fortnite:* spawn pad on the plot or in the arena, loadout by item granter, first objective in view, at most a 5-word HUD line [skill:simulator-design.md].

**P6. The first loop pays back a multiple and makes the next buy affordable.** End onboarding on a "moment of joy" and leave players wanting more [R-ONB]. *Example:* two carrots sell for 62 from 20 spent, the next seed costs 50, a "Your first carrot!" badge fires [GAG-START]. *Fortnite:* first three purchases under ~30 s apart; removing cheap early items doubled first-minute leavers [skill:simulator-design.md].

**P7. One number goes up, with its rate, and every input answers at once.** Always give feedback (hit VFX, floating numbers, counters) [R-ONBT, R-UI]; 99 Nights runs actions client-first so they feel instant [99N]; numbers scale to quintillions [RW-BIG]. *Example:* cash bottom-left with stacked "+$8.19B" toasts [yt:s9LY4XhhmDs f1]. *Fortnite:* PvP = native damage numbers, elim feed, one streak or rank stat; sims = one cash stat. Stat Creator gives a HUD bar, a scoreboard column and built-in persistence [E-STAT].

**P8. Status is visible to strangers in the world.** Players "peacock" [VOLD]; a VIP pack that gave instant social status raised revenue per visit > 25 % [TC]; ultra-rare pets are status symbols and a top hatch plays a server-wide cutscene [RW-BIG, RW-PS99]. *Example:* 99 Nights floats each player's day count over their head and has a wall leaderboard [yt:CLQMfdkAWEY f1]; a rich base is a three-storey building [yt:s9LY4XhhmDs f3]. *Fortnite:* Player Marker (Marker Text <= 24 characters, beacon colour, attach by function) [E-MARK], scoreboard column [E-STAT], name boards with Player Reference devices [skill:genre-recipes.md], the base itself.

**P9. Other players are the content: compact map, plots side by side, small servers.** [R-STRAT, R-DFR]. *Example:* Grow a Garden caps a server at 4 [GAG-SRV]; veterans gift fruit to newcomers [GDC]. *Fortnite:* sims 4-8 players, PvP 12-16 [skill:viral-design.md]; plots in a ring around a shared centre; Discover scores invites, party returns and party playtime [E-DISC].

**P10. Add bounded friction between players: a way to take, and a shield.** *Example:* Steal a Brainrot: steal from unlocked bases, "Lock Base" protects for 60 s (200 s seen later) [SAB-G, yt:s9LY4XhhmDs f3]; Grow a Garden lets players pay to take neighbours' crops [NAV]. Warning: a video of children crying over stolen items passed 1M views [FS]. *Fortnite:* Capture Item Spawner = native carry-it-home (Return Dropped Items, On Item Picked Up / Captured) [E-CAP]. Losses recoverable in minutes; never sell the steal or the recovery [skill:simulator-design.md].

**P11. Short, mid and long goals are all visible from minute one.** [R-ONB, R-QUEST, R-RET]. *Example:* Fisch offers collect-all, max stats or compete [FISCH]; Steal a Brainrot's rebirth goes to 10 with up to 10x cash [SAB-G]; Rivals unlocks ranked at level 50 [RW-RIV]. *Fortnite:* Tracker quest box (Title <= 32 characters, Target Value, persistence) [E-TRACK]; rebirth and rank in Verse persistence; show the top tier physically near spawn.

**P12. Build the come-back as clocks at several horizons, shown in the world.** Roblox's biggest 2025 shift is return frequency (90th percentile 4.5 -> 6 sessions/day) [GA]. *Examples:* loading tip "The seed store restocks every 5 minutes!" [yt:GMvfWn9Gd-4 f1]; "Update In: 2 Days, 19 Hours" on the HUD [yt:t3nNRToQ8sU f2]; "Update In 01h 14m" in the 99 Nights lobby [yt:CLQMfdkAWEY f1]; "SEASON 4 COMING SOON 15h 7m" in Rivals [yt:7qN3xwAoAec f1]. The Fortnite port copies it: a board with events in 30 s, 30 min, 2 h, 4 h and "ADMIN ABUSE 17h 19m" [yt:nPc5Q0Fe-v4 f1]. *Fortnite:* Real Time Clock + Verse persistence; Epic's own template computes offline production and a daily gift that way (`factory_manager.verse`, `daily_gift.verse`) [E-LEGO]. Payoff: persistent social sims 2.0-6.2 sessions per player per day, one-verb sims 1.1-1.7 [api].

**P13. Run the weekly update as a show, but never as the only content.** Admin Abuse starts one hour before the Saturday update: developers join, change weather, hand out gifts [ADM]. Epic recommends the same (lobby countdown, "LIVE NOW / ADMIN IN-GAME" thumbnail, admin as performer, Verse-triggered world twists) [E-EVENT]. Cost: players come only for events and normal progress feels pointless [BEE]. *Fortnite:* fixed weekly slot, countdown board, one Verse-triggered twist; the event must feed the normal loop.

**P14. Ship content weekly on existing systems; no new system per update.** Every 2-4 weeks, < 3 weeks of work, variants of existing assets [R-UPD]; 52 consecutive weekly updates [DOF]; weekly at Splitting Point [GB]. PvP is slower: Rivals 19 major updates in 21 months [RW-RIV]. *Fortnite:* sims 5-12 versions a week, PvP 1-5 [skill:viral-design.md]; design content as data rows (creature, weapon set, zone).

**P15. Players and data co-design.** Watch players who do not know they are watched; act when feedback repeats; drop ideas [99N]; "let the players speak the truth" [GANG]; features voted by the community [RT3]. *Fortnite:* Epic analytics + `fn.py`; one target metric per update.

**P16. Sell status and time, never pressure.** Pressure and whale tuning failed, broad appeal won [TC]; Rivals sells only cosmetics, its pass returns ~5x its cost, 94.4 % approval [RW-RIV]; "right item, right time", no stacked modals, no starter pack on the first load [R-CTX]; Roblox caps counted playtime at 60 min/day so creators do not chase time-hungry loops [R-DISC, DOF]. *Fortnite:* section 6.

## 2. (b) Design worksheet (answer in order; stop when an answer is weak)
1. **Toy:** what does the player do in the first 5 seconds that is fun with no goal? Name the Fortnite verb.
2. **Loop:** verb -> reward -> spend -> stronger verb, in one sentence; one lap under 60 s at the start.
3. **Number:** the one number, its unit, where it shows, how often it moves.
4. **Visible status:** what a stranger 20 m away sees that says "this player is ahead".
5. **Friction and drama:** what one player can do to another, and the shield.
6. **Session-end hook:** what is unfinished and visible when I leave at minute 20.
7. **Come-back hook:** which clocks (<= 1 h, daily, weekly), what changed while I was away.
8. **Live operations:** what a weekly content drop is, without a new system.

| Step | Example A, Fortnite-native PvP: "streak FFA" (illustration, not a spec) | Example B, collection: "loot vault" (illustration) |
|---|---|---|
| Toy | Shotgun fight in a pit, instant respawn; first shot <= 5 s after spawn [skill:viral-design.md]. Nothing new to learn. | Opening a chest: glow, hum, loot burst in Fortnite's own rarity colours. The Roblox egg hatch already exists natively. |
| Loop | Eliminate -> streak +1 -> loadout rarity rises with the streak -> die -> streak banks into rank. | Open chests in a shared zone -> carry the drop home -> mount it on a pedestal -> vault earns coins/s -> buy better keys. |
| Number | Current streak, shown natively (Accolade or feed line at 3 / 5 / 10); a Stat Creator rank bar only if the owner asks for rank (gate 4). Nothing else on the HUD; more meta retained worse than the plain format [skill:viral-design.md]. | Coins and coins/s. One currency at minute one. |
| Visible status | Leader carries a marker "ON FIRE x10" (tiers, because Marker Text is fixed per device) [E-MARK]; rank in a scoreboard column [E-STAT]. | The vault: glass front, pedestals glowing by rarity, value over the door, name board. |
| Friction | Killing the leader pays their streak as bounty; a 20 s revenge marker on your killer. | Mounted items can be grabbed while the door is unlocked and must be carried home [E-CAP]; door lock 60 s; newcomer shield. Never sell the steal. |
| Session end | "2 elims to Gold II" under the rank bar, best streak saved. | "Vault earns while you are away (cap 8 h)", next rare drop on a board. |
| Come back | 3 daily trackers [E-TRACK], weekly leaderboard reset on a fixed day, Saturday "double bounty hour" with a wall countdown (Real Time Clock) [E-EVENT]. | Offline earnings on join [E-LEGO pattern], restock every 5 min, hourly rare-chest event, weekly show. |
| Live ops | Weapon pool follows Fortnite's season; one weekly modifier. | Each Fortnite season's weapons = a new collection set; event chests. |
| Check | Sessions per player/day target >= 2.0 (1v1 Build Fights 2.24, Murder Mystery 2.81 [api]). | Launch bar: D1 >= 40 % and >= 2.0 sessions/day ([[design-gates]] gate 10); the retaining sim band sits at D1 44, D7 30 [api]. |
Unverified build detail: showing a real weapon on a pedestal (item spawner or prop) and per-player streak ladders need the device cookbook; an Item Granter's cycle index is per device [skill: report 15].

## 3. (c) The first 60 seconds of a Roblox hit (beat sheet)
Second positions are (guess): videos cannot be timed here. Only the Grow a Garden quantities are sourced.
| Window | Beat | Source |
|---|---|---|
| 0-3 s | Loading card: logo, ONE tip that names the come-back clock, "click anywhere to play". | [yt:GMvfWn9Gd-4 f1] |
| 3-5 s | Spawn on your own empty plot facing the shared centre. The end state is in view: neighbours with 473K and 3.1M next to your 20. | [yt:GMvfWn9Gd-4 f1], [SAB-G] |
| 5-10 s | One banner or arrow, no text wall. HUD = the loop as three buttons (SEEDS / GARDEN / SELL), one cash number, a hotbar. | [GAG-START], [yt:t3nNRToQ8sU f2] |
| 10-20 s | First buy with starter money: 20 = two carrot seeds at 10. The shop is a stall or a conveyor in the world. | [GAG-START], [yt:utC2B9vfKP8 f2] |
| 20-30 s | Do the verb. A countdown shows in the world: 7.6 s. | [GAG-START] |
| 30-40 s | Harvest: first reward + badge "Your first carrot!". | [GAG-START], [R-ONB] |
| 40-60 s | Sell: 0 -> 62, about 3x the spend; the next item (50) is affordable; loop closed. | [GAG-START] |
| 60-180 s | Second lap; first contact with another player (neighbour, thief, gift); first lock (60 s) or restock timer. | [SAB-G], [GDC] |
Platform clocks behind it: Roblox counts a first-play bounce under 60 s and at 61-180 s [R-DISC]; Epic counts a session under a row threshold, often 5 minutes, as a bounce [E-DISC]. Fortnite's steal sim starts the cash counter at $100 at the player's own base [skill:viral-design.md]. Not found: Steal a Brainrot's Roblox starting cash and first price; timed openings of Rivals, 99 Nights, Dress to Impress.

## 4. (d) What does NOT transfer to Fortnite, and why
What actually worked on Fortnite, 23-29 Nov 2026 [api]:
| Group | Islands (D1 / D7, sessions per player per day) |
|---|---|
| Persistent social collection sims (plots, steal or trade, event boards) | GROW THE BRAINROT 66/66, 3.80 - MONSTER COLLECTION 63/50, 2.80 - GO UP FOR BRAINROTS 59/54, 6.15 - Fight The Brainrot 61/47, 3.64 - STEAL THE BRAINROT 58/48, 3.98 (players-weighted, re-run 2026-12-03) - Brainrot Card Tycoon 55/39 - STEAL THE OIL TYCOON 49/41 - Steal An Egg 46/32, 2.32 |
| One-verb novelty sims and plot tycoons | Eat the Ice Cream 5/1, 1.14 - Drink The Ocean 6/2, 1.14 - +1 MECH EVOLUTION 6/-, 1.10 - MY SNOW CABIN 7/1 - BREAK THE MOUNTAIN 12/2, 1.13 - BUILD A SUPERMARKET 15/3 - NUKE YOUR CITY 16/2 - Ski Jump / Shoot Arrows For Animals 19/3, 19/0 - THROW FOOD FOR ANIMALS 31/9, 1.70 (120K players/day, trend 0.59) |
| PvP and social classics | 1v1 Build Fights 41/27, 2.24 - Murder Mystery 38/27, 2.81 - MIC UP 42/25, 4.36 - PILLARS 33/18, 1.51 - Bed Wars 33/16 - BOX PVP 29/16 |
| Roblox genres ported thinly | 50 FASHION SHOW 24/8 - ZOMBIE TRAIN [DEAD RAILS] 20/- (3 days) - Aetheria (RPG) 18/17, trend 0.43; "doors", tower defence and devil-fruit titles in the snapshot: under 120 players/day (snapshot covers 6,046 of 286K islands) |
Reading: both sim groups open with a toy; only the group with a persistent base, other players' bases and clocks returns 2-6 times a day. The verb is the entry ticket; the come-back architecture is the product.

- **Controls.** Roblox is mobile-first with a free cursor and tap buttons [R-DFR, R-UI]. Fortnite has no free cursor in play, so its sims move menus into hotbar slots ("FREE", "RESPAWN"), Fortnite's key-prompt list and interact prompts on machines [yt:dvCnAPQICZE f3, yt:uBgF9I1eL38 f2]. Rule: no clickable side buttons; menus as hotbar items or step-on stations.
- **UI density.** Not a platform trait but a genre one (section 0). A HUD element earns its place only as: the number, its rate, the next goal, or a real countdown. Everything else becomes a world sign or goes. This is the fix for "random HUD stuff" [owner:user_messages.md].
- **Audience.** Roblox age-checked daily users: 35 % under 13, 38 % 13-17, 27 % 18+ [R-AGE]; younger players prefer exploring and socialising over competition and tolerate low fidelity [R-DFR]. Fortnite: no current official split found (only a 2018 survey). Fortnite's evergreens are competitive PvP [skill:owner-preferences.md], and the owner's bar is "Millionen-Map", so "rough is fine" does not transfer.
- **Session patterns.** Roblox median session 6.6 min, ~2 sessions/day, 16.8 min/day; hits start at 19+ min [GA]. Fortnite: PvP sessions 11-25 min, sims 19-55 min [api]; Discover caps a session at 120 min and counts < 5 min as a bounce [E-DISC]. A 3-minute novelty that suits Roblox is a bounce on Fortnite.
- **Retention numbers are not comparable.** Roblox D1 is a new-user cohort: median 4-11 %, 90th percentile 9-19 % [GA]; dashboard example 12.11-18.73 % for the 50th-90th percentile [R-DASH]. Epic's API calls D1 "day-over-day retention" without naming the population [E-API]. Never set a Roblox D1 beside a Fortnite one.
- **Platform rules.** Robux prompts may sit almost anywhere if odds are shown [R-PRI]. Epic forbids selling outfits, emotes and vehicles, anything touching prize wheels, the words "XP" and "Battle Pass", and wants odds and gameplay-advantage flags [E-MON, E-WHEEL]. Roblox's main earner in social games, avatar items [VOLD], does not exist for Fortnite creators; dress-up ports stay weak (24/8).
- **IP.** The makers of Steal a Brainrot sued a Fortnite copy [skill:roblox-look.md]; both platforms demote duplicates [E-DISC, R-DISC]. Port the method, not the game.
- **Server size transfers:** 4 per server on Roblox [GAG-SRV], 4-8 in Fortnite sims.

## 5. (e) Ten "Roblox thinking" checks before anything is built
| # | Question | Pass | Fail |
|---|---|---|---|
| 1 | Can a 10-year-old say the game in <= 8 words with one verb, and is the verb in the title? | Yes. | Needs "and", a mode list or a menu to explain. |
| 2 | Is the verb something Fortnite's controls already do, and is the map playable with all custom HUD hidden? | Yes. | New key combos, cursor menus, a Verse-simulated activity with no Fortnite action in it. |
| 3 | Grey-box with only the verb: do testers repeat it unprompted for 60 s? | 3 of 5 do (guess threshold). | They ask "what do I do?". |
| 4 | First minute: interaction <= 10 s after spawn, first earned reward <= 60 s, first upgrade <= 90 s? | All three. | Hub walk, tutorial, vote or locked first step. |
| 5 | Is there exactly one primary number, always visible, moving at least every ~10 s early on? | Yes, and every HUD element is number, rate, next goal or real countdown. | Two currencies at minute one; any element outside those four. |
| 6 | Can a stranger 20 m away tell who is ahead without opening anything? | Marker, base, board or scoreboard column shows it. | Status lives in a panel. |
| 7 | Does another player change my outcome within 5 minutes, and does server size keep every server looking full? | Yes; sims 4-8, PvP 12-16. | Parallel solo play; half-empty 24-slot servers. |
| 8 | Is every loss bounded and shielded? | Lost value re-earned in < 10 min (guess), newcomer shield, nothing paid harms others. | A minute-3 player can lose an hour; paid steal or paid recovery. |
| 9 | Leaving at minute 20: is one goal visibly unfinished, and do at least two clocks (<= 1 h and >= 1 day) run in the world? | Yes; offline progress or a scheduled event exists. | The only return reason is a login popup or streak panel. |
| 10 | Can one person ship a content drop every week without a new system, using only group A of section 6? | Yes, content is data rows. | Updates need new mechanics, or the plan leans on group B. |
Gate after launch: sims under D1 40 or 2 sessions/day, PvP under D1 30, mean the come-back layer failed; fix that before adding features [api thresholds from section 4].

## 6. (f) Stimulation: use group A, refuse group B
| | Technique | Why |
|---|---|---|
| A use | Instant answer to every input (sound, flash, number), roll-up counters, "+X" toasts | Roblox's own onboarding rule; missing feedback reads as broken [R-ONBT, R-UI] |
| A use | Rarity colours and world labels (name, rarity, rate, price) | Information, not pressure; Fortnite has a native rarity ladder [yt:nPc5Q0Fe-v4 f1] |
| A use | Celebration at milestones, visible progress bars, honest pity counters | "Moments of joy" [R-ONB]; counters must never reset silently [skill:simulator-design.md] |
| A use | Countdowns to real, announced events and free restocks | Epic recommends lobby countdowns [E-EVENT] |
| A, capped | Limited-time items, streaks, admin events, stealing, server-wide rare-drop spectacle | Legal, but event-only play hollows the loop [BEE]; give catch-up paths, streak freeze, shields |
| B refuse | Pressure timers on purchases, fake or restarting countdowns, fake scarcity or discounts | "False urgency" and fake "worth" prices found in 14 of 15 Roblox games studied [SYD]; Epic wants no misleading or pressuring transaction language [KOT] and a stated duration on timed perks [E-MON] |
| B refuse | Paid random items without numeric odds, or shown to restricted players | Odds for every item before purchase, `PaidRandomItem` flag, restriction API [E-MON]; same on Roblox [R-PRI] |
| B refuse | Anything paid that touches a prize wheel (spin, luck) | Rule 4.4.15, enforced from 2026-01-20 [E-WHEEL] |
| B refuse | Purchase prompt at a loss or shortfall, stacked modals, near-miss visuals, direct prompts to minors | [SYD]; no direct prompting of minors [KOT]; side-effect prompts sold nothing [skill:simulator-design.md] |
| B refuse | Paid harm to others, paid loss recovery, rewards for continuous watching or staying AFK | Aimed at children's loss aversion [FS]; Roblox removed reward-driven feeds from Kids and Select on 2026-08-25 [R-FEED] |
| B refuse | Item Shop look-alikes, "XP" / "Battle Pass" wording, selling outfits, emotes, vehicles | [E-MON] |
Reason in one line: group B gets an island rejected or removed, targets an audience that includes children (Epic itself paid $245M over dark patterns: search summary, FTC page not opened), and the long-lived hits do without it (Rivals, P16).

## 7. Sources (opened 2026-11-30 unless marked)
Roblox Creator Hub (all under `create.roblox.com/docs/`): [R-ONB] `production/game-design/onboarding` - [R-ONBT] `.../onboarding-techniques` - [R-UI] `.../ui-ux-design` - [R-DFR] `.../design-for-roblox` - [R-QUEST] `.../introduction-to-quest-design` - [R-UPD] `.../content-updates` - [R-CTX] `.../contextual-purchases` - [R-RET] `production/analytics/retention` - [R-ENG] `production/analytics/engagement` - [R-DASH] `production/analytics/analytics-dashboard` - [R-STRAT] `en-us/get-started/strategies` - [R-DISC] `discovery` - [R-PRI] `production/monetization/paid-random-items`. Also read, little used: core-loops, prototyping, liveops-essentials, season-pass-design, monetization-foundations, balance-virtual-economies.
- [R-FEED] https://devforum.roblox.com/t/roblox-kids-and-select-new-restrictions-on-reward-driven-media-feeds/4829188
- [R-AGE] https://about.roblox.com/newsroom/2026/02/moving-beyond-self-reported-age
- [GA] https://www.gameanalytics.com/reports/2025-roblox-report - [GA-DR] https://gameanalytics.com/blog/dead-rails-and-the-hit-makers-formula
- [99N] https://devforum.roblox.com/t/creator-spotlight-the-story-behind-99-nights-in-the-forest/4036940
- [FISCH] https://devforum.roblox.com/t/creator-spotlight-woozynate-makes-a-splash-with-fisch/3269481
- [GANG] https://devforum.roblox.com/t/creator-spotlight-hdfrisk-on-producing-fun-simulators-with-the-gang/3419750
- [RT3] https://devforum.roblox.com/t/creator-spotlight-how-ultraw%E2%80%99s-love-for-food-became-a-trending-tycoon/3840933
- [DF-POST] community opinion: https://devforum.roblox.com/t/why-your-technically-superior-game-isn%E2%80%99t-succeeding-on-roblox-and-why-the-algorithm-ignores-it/4461606
- [GB] https://gamesbeat.com/janzen-madsen-interview/ - [GDC] https://newsletter.gamediscover.co/p/what-grow-a-gardens-89-million-ccu
- [NAV] https://naavik.co/digest/predicting-the-next-big-hits-on-roblox/
- [DOF] https://www.deconstructoroffun.com/blog/how-to-build-a-real-business-on-roblox-in-2026
- [TC] Gamefam CEO, 2021: https://techcrunch.com/?p=2129906
- [VOLD] https://www.gamedeveloper.com/design/roblox-devs-say-socialization-is-what-makes-the-creator-led-sandbox-tick
- [POD] episode descriptions only: https://about.roblox.com/podcast
- [RW-RIV] https://rowatcher.com/news/rivals-how-roblox-s-top-shooter-built-a-nearly-million-player-empire
- [RW-BIG] https://rowatcher.com/news/inside-big-games-how-pet-simulator-became-a-100m-roblox-empire
- [RW-PS99] https://rowatcher.com/news/pet-simulator-99-inside-roblox-s-most-aggressive-monetization-machine
- [GAG-START] https://allthings.how/?p=330478 - [GAG-SRV] https://allthings.how/grow-a-garden-player-count-server-limit-and-record-highs/
- [SAB-G] https://games.gg/roblox/guides/steal-a-brainrot-ultimate-beginners-guide/
- [ADM] https://www.gamepressure.com/newsroom/what-is-admin-abuse-in-grow-a-garden-gag-we-explain-what-to-expec/z58490
- [BEE] https://beebom.com/admin-abuse-might-save-dying-roblox-games-but-hurts-them-in-the-long-run/
- [FS] https://freesystems.substack.com/p/the-algorithm-behind-steal-a-brainrot
- [SYD] https://www.sydney.edu.au/news-opinion/news/2026/05/17/inside-the-pay-to-play-world-of-roblox-targeting-children-.html
- [KOT] https://kotaku.com/fortnite-loot-boxes-gambling-roblox-2000642980
- Epic docs (all under `dev.epicgames.com/documentation/en-us/fortnite/`): [E-MON] `guidelines-for-in-island-monetization-in-fortnite` - [E-DISC] `how-discover-works-in-fortnite` - [E-EVENT] `designing-a-successful-event-in-fortnite` - [E-LEGO] `lego-santas-toy-factory-in-unreal-editor-for-fortnite` - [E-API] `using-fortnite-data-api-in-fortnite` - [E-CAP] `using-capture-item-spawner-devices-in-fortnite-creative` - [E-MARK] `using-player-marker-devices-in-fortnite-creative` - [E-STAT] `using-stat-creator-devices-in-fortnite-creative` - [E-TRACK] `using-tracker-devices-in-fortnite-creative`
- [E-WHEEL] https://forums.unrealengine.com/t/update-to-fortnite-developer-rules-in-island-transactions-and-prize-wheels/2692650

**Could not be opened (not cited as read):** Epic's Fortnite Developer Rules text (login redirect; help and news pages 403), so rules 1.9 / 1.13 / 4.4.x other than 4.4.15 are known only from search summaries; PC Gamer's Steal a Brainrot piece (truncated); progameguides, exitlag, wikiwand (403); Roblox Tech Talks ep. 29 with Jandel and the RDC 2025 "Retention Playbook" (no transcript); FTC order and EU CPC principles (search summaries only). No principle above rests only on an unopened source.

## 8. Gaps
- No first-hand design interview from the Steal a Brainrot, Dress to Impress, Blox Fruits or Pet Simulator makers was found; those principles lean on guides, frames and secondary analyses.
- No timed first minute for any game (frames here are mid-video).
- Whether Epic's public D1 counts all players or new players is not stated.
- Device details beyond the five Epic pages read (pedestal display, per-player ladders, party detection for a friend boost) are unverified.
- Videos looked at: 13 (Roblox: utC2B9vfKP8, s9LY4XhhmDs, GMvfWn9Gd-4, t3nNRToQ8sU, 7qN3xwAoAec, CLQMfdkAWEY; Fortnite: dvCnAPQICZE, hX-nsI5DBHU, JEUX4RQmnXI, nPc5Q0Fe-v4, uBgF9I1eL38, kwWEU2gGims, yiS9GSfgjhM).
