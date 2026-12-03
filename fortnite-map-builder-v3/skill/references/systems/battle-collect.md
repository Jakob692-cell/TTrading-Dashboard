# System blueprint: the collect-and-fight simulator in Fortnite (creatures / cards battle, bosses, raids, team power)

> **Read when:** a pitch says "fight / beat / defend / battle / raid / boss / tower defence / team power / card battle"
> together with collecting creatures or cards - after gates 1-3 (`SKILL.md`), together with gate 7 ([[roblox-method]]).
> This file only adds what differs from [[systems/collection-sim]]; every system that is the same there is linked by
> section (§n) and not repeated. The why (leaders, numbers per island) is in [[formats/brainrot_sims]]; native verbs and
> the fit score in [[fortnite-fit]].
>
> Status: written 2026-12-03 from the platform snapshot of 23-29 Nov 2026 [api], 13 gameplay frames and the references.
> Numbers tagged **(default)** are design starting values to tune on a private code, not measured facts. Verse and
> device API names not seen in the references carry **(verify in digest)**. Structure, not compiled code.

---

## 0. The one thing to understand first

"Fight" retains on Fortnite **only as a verb or a clock inside the persistent collection skeleton** (base that earns
per second, other players in reach, clocks at three horizons, weekly show). As a standalone fight mode it does not.

| | Fight inside the collection skeleton (build this) | Fight as the whole game (do not, or only as an event mode) |
|---|---|---|
| Islands [api] | Fight The Brainrot 61 / 47, 3.64 sessions/day, 46,240 players/day; PETS VS BRAINROTS 66 / 59, 2.68 (465/day, small); FRUITS VS BRAINROTS 46 / 35, 3.27 (7,074/day); BRAINROT TOWER DEFENSE 47 / 33, 2.03 (2,160/day); GROW THE BRAINROT 66 / 66, 3.80 (raid boss on a clock); MONSTER COLLECTION 63 / 50, 2.80 (boss battles in admin events) | 13 "<X> BOSS FIGHT (EVENT)" islands: median D1 13, 1.1-1.5 sessions/day (best CATNAP 33 / 20, 1.48); Aetheria (creature RPG, boss battles) 94,821/day but 20 / 16, 1.21, trend 0.43; Defend the Beach [TD] 14 / 3, 1.20; Gacha PvP Battle 31 / 18, 1.26; BRAINROT RED VS BLUE BOSS FIGHT 12 / 2; ANIME CARDS TYCOON 27 / 10, 1.43; Brainrot Defense 30 / 17, 1.50; BEAT THE BRAINROT (roguelike runs) 38 / 18, 1.77 |
| Session length [api] | 18-55 min per session (FRUITS VS BRAINROTS 18, Fight The Brainrot 21, GROW 55) | 12-49 min per session (boss-event islands 12-33, BEAT THE BRAINROT 49) - **similar**: players like the fight, they just do not come back |
| What differs | the defeated creature **becomes yours and earns on your base**; fights last seconds (lane) or 30 s (battle window); the big fight comes on a **countdown board** (boss event 4 min, raid 11-13 min, admin event 16 h); progress persists | the fight is the session; nothing earns while you are away; no board says "come back in 12 min"; progress is a run or a match |

Sources: `fn_platform.py find/island` on the snapshot [api]; boards in [yt:73jm8hPTwMs f1,f2], [yt:pW2ldHzC0Rg f3],
[yt:HSJhgRmagro f3]. Cards follow the same line: "open packs, place them, they earn" retains (Brainrot Card Tycoon
55 / 39, 2.06; Waifu Card Collection 57 / 41, 1.89 [api]) - that is [[systems/collection-sim]] with a card skin; a card
battle in a UI has no island above ~60 players/day [ref:fortnite-fit.md §0 point 4, §8.3].

**One-sentence shape** (gate 1): *"Beat <own creatures> with your pickaxe, they join your base and earn - grow your team
power for the boss."* Variant B (defence): *"<Own creatures> attack your base - your team beats them and keeps them."*
Never the trend's characters, never anime IP, never a Roblox game's name or layout.

**Three proven forms, pick one primary verb, add the raid as the short clock:**
- **A. Fight-to-claim at the source** (Fight The Brainrot shape): lane creatures carry a fight number ("x170" Rare,
  "x1000" Secret) and a price; hotbar "Slap / Slot Changer / Respawn", player LVL bar, ability key hints, leaderboard
  columns Rebirths / Steals / **Bossdef** / Cash, board "Boss Event 0H 4M 16S" [yt:73jm8hPTwMs f1,f2],
  [yt:UWC_fWz26R0 f1,f3]. Meaning of the "x" number (hits to beat or power) **not verified**.
- **B. Defend-to-collect** (Plants-vs-Brainrots shape): enemies walk a path into your plot, your placed units deal damage,
  "destroying one gives you that unit, which you place on a podium that earns" [web:pvb-roonby]; a spawn board counts
  kills to a guaranteed legendary / mythic [web:pvb-roonby]; Roblox invasion waves every 15 min [web:pvb-sk, search
  summary]. Fortnite port: FvB hotbar Pickaxe / Backpack / Base / Weapons "140 DMG" / Brainrots / Fruits / Seeds,
  "TOTAL CASH PER SECOND $286.5B", unit card LVL 31 with Level Up x1 / x5 / x10, Pick up, Sell [yt:KT2GP_nqsos f2,f3].
- **C. Raid boss + team power** (GROW / Anime Fighters shape): units on pedestals level to "Lv:MAX" with HP and ATK,
  "TO BATTLE" sign, 30 s battle window, "next raid boss in 11:27 / 12:50", fever in 2:19, leaderboard columns rebirths /
  **defeats (299,246)** / trades [yt:pW2ldHzC0Rg f3], [yt:HSJhgRmagro f3]. Roblox original: tap damage = total power of
  equipped fighters, 3 equip slots growing to 5, raids = high-HP bosses that drop shards [web:afs-search, summaries].

---

## 1. System map (only the additions to [[systems/collection-sim]] §1)

```
                ┌──── CLOCKS: boss event ~5-15 min · raid board · guaranteed-spawn boards · weekly show ────┐
                v                                                                                         v
 SOURCE ──fight (pickaxe hits)──> DEFEATED = CLAIMED ──place──> BASE (slots) ──earn/s──> COLLECT ──> UPGRADES / REBIRTH
 (lane / waves into plot)            ^                            │   │
                                     │                            │   └── TEAM POWER = sum of top-N placed units
                         PLAYER HIT = base dmg x (1 + team power) <┘          │
                                                                              v
                       RAID BOSS (server co-op, scaled to players) ──contribution──> drops: shards / rare unit / boost
                       BATTLE WINDOW (30 s auto-battle vs. a stage) ──win──> stage +1, reward
                 LEADERBOARD + Bossdef / Defeats column       PITY BOARD "defeat N for a guaranteed Legendary"
```

| # | System | Player-facing job | Must exist at launch? |
|---|---|---|---|
| 1-7, 9-10, 12-19 | profile, currency, catalogue, carry, base, collect, upgrades, rebirth, index, clocks, show, codes, daily, leaderboard, live ops, money | as [[systems/collection-sim]] §1 | as there |
| 3' | Source with a fight | lane creatures (A) or waves into the plot (B) need hits to claim | yes (this is the verb) |
| 8' | Social friction | **one** of: steal (A, Fight The Brainrot has a Steals column), shared raid + gifting (C; PvB has gifting, no trading [web:pvb-roonby] (verify)) | yes, one |
| 20 | Unit level | each placed unit levels (x1 / x5 / x10); level raises $/s and power | yes (cheap, a strong sink) |
| 21 | Team power | one number: what my base adds to every hit | yes, shown on the base sign |
| 22 | Raid boss | server co-op fight on a countdown, scaled to players present | yes (it is the short clock) |
| 23 | Battle window / stages | 30 s auto-battle of the top 5 units vs. a stage enemy; stage counter | week 1 (form C only) |
| 24 | Pity / spawn board | "defeat 250 for a guaranteed Legendary" counter in the world | yes |
| 25 | Abilities | 1-3 player abilities on the hotbar (Fight The Brainrot shows Next / Prev / Use Ability) | week 2+, optional |

---

## 2. Data model and save budget

Same 4-map / 256 KB budget and the same rules (ids and counts, write on change, version + migration) as
[[systems/collection-sim]] §2. Additions only; still far below 1 KB per player:

```verse
# Structure sketch - verify syntax against the project's Verse digest before use.
base_slot<public> := class<final><persistable>:   # replaces collection-sim's base_slot (add fields, never rename)
    Id<public>:int = -1
    Mutation<public>:int = 0
    Level<public>:int = 1          # unit level, raises $/s and power

battle_progress<public> := class<final><persistable>:   # map 3: fight progress (own map, own version)
    Version<public>:int = 1
    BestStage<public>:int = 0       # battle-window stage reached (form C)
    BestWave<public>:int = 0        # wave record (form B)
    Defeats<public>:int = 0         # leaderboard column "Defeats"
    BossDefeats<public>:int = 0     # leaderboard column "Bossdef"
    PityCount<public>:int = 0       # defeats since the last guaranteed Legendary - never reset silently
    Shards<public>:int = 0          # raid currency (second currency: introduced at the first raid, never at minute one)
    AbilityIds<public>:[]int = array{}
BattleMap<public>:weak_map(player, battle_progress) = map{}
```

Team power is **derived** (sum over slots), never saved: recompute on load and on every slot change.

---

## 3. Which device or module carries each system

Everything in [[systems/collection-sim]] §3 stays. Changes and additions:

| System | Carried by | Verse needed for | Lesson / limit |
|---|---|---|---|
| Player hit (the verb) | the **native pickaxe** (or one native weapon in form B); HUD Controller keeps damage numbers on | damage x team power | no custom held "slap" item: the custom-item path is Beta / Experimental and needed an owner click in BSE [ref:fortnite-fit.md §4] |
| Fightable lane creature (A) | parked re-skinned prop on the lane + **Prop Manipulator** with prop health and its damaged / destroyed events (verify in digest) | HP = tier HP x level; claim on 0 | park, never spawn per tick; HP bar as a world label like the price label |
| Waves into the plot (B) | **Creature Spawner / Guard Spawner** per plot entrance; at most 30 alive island-wide, in waves [ref:fortnite-fit.md §3 row 25, §4] | wave table, claim the defeated one | 6 plots x 5 alive = 30: the server cap sets the wave size |
| Defender units (B) | placed unit props on defender pads; damage dealt by one Verse loop (0.5 s) to the nearest enemy in range (`fort_character.Damage` (verify in digest)); VFX Spawner beam per hit (pre-placed) | range check, damage = unit power | no per-unit movement; turrets / traps may replace the loop: Sentry / Automated Turret [ref:fortnite-fit.md §8.4] |
| Raid boss | one Guard / Creature with high health **or** a big prop with Prop Manipulator health (verify in digest); arena reached by Teleporter; Mutator Zone stops steals there | HP scale to players present, contribution per player, drop roll | Health and Damage Pipeline is Experimental (43.00): do not use [ref:fortnite-fit.md §5] |
| Battle window (C) | an arena of 5 own-unit props facing a stage-enemy prop; HP bars as progress widgets (verify in digest) | number fight: power vs. stage HP over 30 s | nothing moves: Verse only lowers two numbers; win/lose with VFX + Audio Player |
| Unit level | step-on the unit's pedestal -> small modal "Level Up x1 / x5 / x10 · Pick up · Sell · Close" (FvB shape [yt:KT2GP_nqsos f3]) | cost curve | opens only on the player's step / interact |
| Team power sign | world sign over the base ("TEAM POWER 1.2K") | sum on change | status visible 20 m away ([[roblox-method]] P8) |
| Pity / spawn board | hub board only; **no HUD line unless the owner asks** (no unasked extras, SKILL gate 4) - Stat Creator only on request | PityCount | the counter is honest and visible |
| Abilities | Item Granter with up to 3 native items (shockwave, grappler ...) - not custom abilities | unlock by level | hotbar stays <= 5 real items [ref:fortnite-fit.md §4] |
| Boss / raid clock | Real Time Clock + Timer devices + hub boards | schedule, server boosts | as [[systems/collection-sim]] §3 "Clocks" |

---

## 4. Verse modules (additions)

Keep `sim_catalogue`, `sim_profile_store`, `sim_economy`, `sim_base`, `sim_rebirth`, `sim_clock`, `sim_codes`,
`sim_hud`, `sim_admin` from [[systems/collection-sim]] §4. `sim_steal` only in form A.

| Module | Owns | Listens to | Writes |
|---|---|---|---|
| `battle_power` | team power = sum of the top N slot powers (N = 5 (default)); hit damage | slot changes, level-ups | cached power per player, base sign |
| `battle_source` | lane HP per creature, claim on defeat, pity counter | prop damaged / destroyed events (verify in digest) | grants the carryable, Defeats, PityCount |
| `battle_wave` (B) | wave table, spawn per plot, defender damage loop (0.5 s, the only fast loop) | wave timer, creature eliminated events | BestWave, claims |
| `battle_raid` | raid schedule, boss HP = players present x target time x their DPS, contribution, drops | `sim_clock`, boss damaged events, join / leave | Shards, BossDefeats, drops |
| `battle_arena` (C) | stage table, 30 s number fight | "TO BATTLE" pad | BestStage, rewards |
| `battle_units` | unit level costs, sell, pick up | pedestal modal | Slots[i].Level |

Performance: one slow earnings loop (1 s) + one defender loop (0.5 s) in the whole island; no per-tick transforms; at
most 30 NPCs alive; boss and arena units are props or one NPC each.

---

## 5. Numbers and curves (start values to tune)

Rarity ladder, prices, payback, rebirth, base slots, clocks and server size: [[systems/collection-sim]] §5. Additions,
all **(default)** unless tagged:

**Fight length (the feel of the verb):** time to defeat a lane creature solo at an even power level:

| Tier | Time to defeat | Hits at ~2 hits/s (guess for pickaxe swing rate) |
|---|---|---|
| Common | 1-2 s | 3-4 |
| Uncommon | 2-4 s | 5-8 |
| Rare | 5-8 s | 10-16 |
| Epic | 10-15 s | 20-30 |
| Legendary | 20-30 s | 40-60 |
| Mythic | 45-60 s (two players faster) | 90-120 |
| Secret / event | only in boss events and the raid | - |

Bosses: about 1 min solo with the best tool; party targets scale with the players present and rescale on join / leave
[ref:simulator-design.md §1]. **Boss HP = 60 s x sum of the DPS of the players in the arena** at start, +DPS x remaining
time for each joiner.

**Team power:** power of a unit = its $/s x 1 (one stat for both, so the catalogue stays one row per unit);
hit damage = 1 x (1 + team power / 10) (default). Equip count N = 3 at start, 5 after upgrades (Roblox original: 3,
two "Extra Equip" upgrades to 5 [web:afs-search], search summary - (verify)); N slots are the strongest placed units, chosen automatically
(auto-equip, never an equip step [ref:simulator-design.md §2]).

**Unit level:** level cost = 0.5 x unit price x 1.15^(level-1); +10 % $/s and power per level; cap 50 (default; FvB
shows LVL 31 [yt:KT2GP_nqsos f3]). Offer x1 / x5 / x10, never "MAX" with a hidden total.

**Pity:** guaranteed Legendary after 250 defeats, Mythic after 2,000 (default; PvB uses a kill-count board, numbers not
found [web:pvb-roonby]).

**Clocks specific to fighting:**

| Horizon | Default | Seen on Fortnite |
|---|---|---|
| short | boss event every 10-15 min, 3 min long; raid in the same slot for form C | Boss Event 0H 4M 16S [yt:73jm8hPTwMs f1]; raid 11:27 / 12:50, battle 0:30, fever 2:19 [yt:pW2ldHzC0Rg f3], [yt:HSJhgRmagro f3] |
| mid | guaranteed Mythic for everyone every 30 min, guaranteed top tier every 1-2 h | Secret 0H 24M, Brainrot God 14:15, Mythic 28:33 [yt:73jm8hPTwMs f1] |
| day / week | admin event board, weekly show | ADMIN EVENT 16H 4M [yt:73jm8hPTwMs f1]; ADMIN ABUSE IN 48:49:24 [yt:WoRyZesFTXU f2] |

**Waves (form B):** wave every 60-90 s while the player is on the plot, boss every 5th wave (BTD shows WAVE 23/60 and
NEXT BOSS at wave 25 [yt:dADdzJdNHw8 f2]); invasion event every 15 min (Roblox original [web:pvb-sk], search summary - (verify)); never a
penalty for not being there - waves only run while the owner stands on the plot (no AFK farming, no punishment).

**Server:** 6 (default); raid needs >= 2 to feel social, solo-able by HP scaling.

---

## 6. The first 10 minutes, beat by beat (target)

Same frame as [[systems/collection-sim]] §6; the differences:

| Time | Beat | System |
|---|---|---|
| 0-5 s | loading tip names the boss clock ("Boss every 15 minutes - beat it, keep it!") | clock |
| 5-10 s | spawn beside the lane; in view: a Common with a 3-hit HP bar, a board "BOSS IN 9:41", other bases with power signs | world, source |
| 10-15 s | first swing, number pops, Common falls on hit 3 -> "CLAIMED!" -> carry home (native carry) | fight, carry |
| 15-60 s | it earns; team power 0 -> 1; second Common goes down visibly faster (the power loop taught without text) | power, economy |
| 1-3 min | first Uncommon (6 hits); first collect; first level-up x1 on the pedestal | units |
| 3-5 min | a neighbour fights a Rare in view; join in (two players beat it faster; claim goes to the most damage (default)) | social |
| 5-8 min | first slot cap; zone 2 / tougher lane tier; pity board shows "defeat 250 -> Legendary: 31/250" | base, pity |
| 8-12 min | **first boss event**: everyone teleports in, ~60 s fight, every participant gets a drop, top damage gets the rare | raid |
| leaving at ~20 min | visible: next boss 11:20, guaranteed Mythic 0H 22M, rebirth bar 40 %, pity 140/250, "base earns while you are away" | come-back |

---

## 7. Screen and world

HUD layout as [[systems/collection-sim]] §7. Changes (budget <= 8 groups, [[hud-budget]] rule 1):
- **Team power** is not a second hero number: it sits on the base sign; a small line under cash/s only if it stays inside the cash group (HUD <= 8 groups, centre free; SKILL gate 4); a leaderboard
  column "Defeats" or "Bossdef" replaces "Steals" in form B / C.
- **Boss / raid state:** during a boss the boss HP bar takes top-centre under the logo and the shop / collect groups
  hide (action states drop to <= 4 groups [ref:formats/brainrot_sims.md §12]); the raid timer lives top-left like any
  event timer.
- **HP bars and fight numbers live in the world** over each creature (name, rarity, HP bar, $/s, price - <= 4 lines);
  native damage numbers stay on.
- Player level bar (Fight The Brainrot LVL 29, BTD Lvl 30 bar) only if the level unlocks something; otherwise none.
- Hotbar <= 5 native items: pickaxe, base teleport / respawn, index book, 1-2 ability items.

---

## 8. Build order and tests

1. **The verb first, on a private code (no art):** one lane, 10 catalogue rows with HP, pickaxe hits, claim, carry,
   place, team power. Test: 3 of 5 testers keep fighting unprompted for 60 s; the second Common dies visibly faster
   than the first.
2. **Base, collect, save** as [[systems/collection-sim]] §8 step 1. Test: rejoin keeps units, levels, Defeats, pity.
3. **Boss event** (form A / B) or **raid + battle window** (form C) with 1, 3 and 6 players. Test: solo kill in 50-70 s,
   6-player kill in 50-70 s (scaling works); every participant gets something; nobody can grief the arena.
4. **Clocks + pity board + codes.** Test: at minute 20 two clocks are visible, one under 15 min; pity never resets
   without a reward.
5. **Social friction** (steal in A, gifting / shared raid in B / C). Test as collection-sim §8 step 2.
6. **Look slice, HUD pass, screenshot review** (gates 8, 4, 9).
7. **Launch** with 30+ rows and the first boss schedule live. **Gate after launch (days 1-3):** D1 >= 40 % and
   >= 2.0 sessions per player per day. If D1 holds but sessions stay < 1.8, the fight is a standalone mode: move the
   big fight onto the clock (boss board) and make the defeated creature earn on the base before adding content.

---

## 9. Money within Epic's rules

All of [[systems/collection-sim]] §9 applies. Fight-specific:
- fine: x2 damage or x2 cash for 30 min with the duration stated and flagged "Consequential to Gameplay"; extra equip
  slots; level-bar cosmetics; boss-arena emotes are **not** fine (no emotes for sale);
- never: paid revives in a raid, paid extra raid attempts that others cannot earn, paid damage against other players'
  creatures (form A steal), a paid or luck-boosted spin near a prize wheel (BRAINROT TOWER DEFENSE shows a free
  "SPIN ADMIN WHEEL?" every 9:58 seen on a Roblox-style frame [yt:dADdzJdNHw8 f1]; rule 4.4.15 bans anything *paid* that touches a prize wheel [ref:roblox-method.md §6]. **Conflict with the SKILL gate (no prize wheels): build no wheel at all; whether a free one passes review is (verify)**);
- never AFK farming: Roblox sells an "Auto Farm" pass and AFK modes (Pet Simulator 99, Anime Crusaders X
  [web:ps99-search], [ref:roblox-now.md §1.5]); on Fortnite the sourced rule is only "no XP for being AFK / for time alone" [ref:fortnite-fit.md §5]; that offline cash is allowed is (verify) - keep it capped and small.
  Defender loops and waves run only while the player is present; offline earnings follow the capped rule of the base.

---

## 10. Where the one new word goes

Keep the skeleton (base, earn per second, clocks, show, content rows) and the proven fight engine (lane HP or waves,
boss on a board). Own the rest:
- **the enemy cast that turns into your collection** (own designs; the kill-to-claim moment is the clip),
- **the verb at the source**, always a native one: pickaxe hits, a shotgun in a wave defence, shockwave knock-off,
- **the boss identity** (one boss per week as a content row, revealed in the weekly show).
Title shape: `<FIGHT|BEAT|DEFEND|SLAP> THE <OWN NOUN>` or `<OWN NOUN> VS <OWN NOUN>`, 2-4 words. "VS" titles work only
with the base behind them: FRUITS VS BRAINROTS 46 / 35 against RED VS BLUE VS BRAINROTS 13 / 2 [api].

---

## 11. Open points

- What Fight The Brainrot's red "x N" number means (hits, HP or power) and how a claim is shared between two fighters:
  not verified; one creator video of 2:58 and one of version 168 only [yt:73jm8hPTwMs], [yt:UWC_fWz26R0].
- Whether FRUITS VS BRAINROTS and PETS VS BRAINROTS have steal at all, and their wave timing: not seen on frames
  (both videos were Shorts). BRAINROT TOWER DEFENSE frames are 10 months old and show a 1-player server.
- Prop Manipulator health / damaged events, `fort_character.Damage` on guards and creatures, progress-bar widgets for
  HP: verify in the project's Verse digest before building forms A-C.
- Roblox originals' numbers (Plants vs Brainrots invasion every 15 min, Anime Fighters 3 -> 5 equip slots) come from
  search summaries; the guide pages returned 403 except roonby.com. Sources: [web:pvb-roonby]
  roonby.com/2025/09/18/plants-vs-brainrots-beginner-guide-how-to-go-from-noob-to-pro/ (opened); [web:pvb-sk]
  sportskeeda.com/roblox-news/plants-vs-brainrots-brainrot-invasion-guide (search summary); [web:afs-search]
  gamerempire.net/anime-fighters-simulator-roblox-characters-guide/, destructoid.com (search summary);
  [web:ps99-search] progameguides.com/roblox/how-to-equip-more-pets-in-pet-simulator-99-roblox/ (search summary).
- Swing rate of the pickaxe on a prop (hits per second) and whether native damage numbers show on props: measure.

---

## Verification (skeptic, 2026-12-03)

- **checked:** 15 island rows re-run against the 23-29 Nov snapshot (`fn_platform.py find`, by title because `island` takes codes): all
  D1 / D7 / sessions / players-per-day numbers match, including the 13 "BOSS FIGHT (EVENT)" islands (about 12 titles found,
  median D1 about 12-13, 1.07-1.48 sessions; "13" count and "median 13" kept but approximate). Plus 10 claims against the references:
  4 maps x 256 KB (fortnite-fit §2, line 169), 30 NPCs alive (§4), Health and Damage Pipeline Experimental (§5), custom held item
  Beta / owner click (§4), Rule 4.4.15 (roblox-method §6), no emote sales, "Consequential to Gameplay" (§5), Sentry / Automated
  Turret (§8.4), action states <= 4 groups (brainrot_sims §12), card UI best ~61 players/day (fortnite-fit §0).
- **corrected:** session-length row (was 18-40 / 18-33; snapshot gives 18-55 / 12-49); free-wheel line (conflicts with the SKILL
  gate "no prize wheels": now "build none"); AFK/idle claim narrowed to what fortnite-fit §5 actually says (no XP for AFK); pity
  board no longer implies a HUD line (no unasked extras); team-power line under cash/s must stay inside the cash group.
- **marked (verify):** free wheel passing review, offline-cash compliance, PvB gifting/no trading, Roblox invasion 15 min and
  3 -> 5 equip (search summaries only), plus the Verse items already marked (Prop Manipulator health events, `fort_character.Damage`,
  progress widgets).
- **consistency:** HUD budget (<= 8 groups, centre free: boss bar is top-centre, y < 30 %), native pickaxe first, no paid steal /
  prize wheel / pressure timer: now consistent. Boss and raid countdown boards are come-back clocks, not pressure timers; keep them
  without penalty for missing them.
- **trust:** medium-high (numbers high; Roblox-original facts and Verse API names low until verified).
