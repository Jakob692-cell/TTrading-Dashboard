# System blueprint: sim progression and save (profile, migrations, offline, daily, index, leaderboards)

> **Read when:** any sim, tycoon, collection, grow or idle map needs anything to survive leaving - after gates 1-3
> (`SKILL.md`), together with gate 7 ([[roblox-method]]) and before the first Verse line of the economy. This file is
> the **save architecture shared by every sim blueprint**: what goes into the 4 persistent maps, how a published save
> changes shape without losing players, how away-time turns into earnings and daily stamps, how the index and the
> leaderboards read from the save. The game loop is in [[systems/collection-sim]] (its §2 holds the first profile
> sketch; this file replaces that sketch as the canonical one); factory-style offline output in [[systems/idle-factory]];
> calendars, codes and the weekly show in [[systems/sim-live-ops]]; the **why** per island in [[formats/brainrot_sims]].
>
> Status: written 2026-12-03 from the Epic API snapshot (full days before 2026-11-30) [api], Epic's persistence page and
> LEGO template page read today, and Roblox DevForum / docs / wiki searches. No new frames (the save layer is not
> visible in gameplay frames; existing frames are cited). Numbers tagged **(default)** are start values to tune on a
> private code; [calc] values follow from them. Verse names not seen in the references carry **(verify in digest)**.
> Web keys: [web:epic-persist] dev.epicgames.com/documentation/en-us/fortnite/using-persistable-data-in-verse -
> [web:epic-lego] .../lego-santas-toy-factory-in-unreal-editor-for-fortnite - [web:epic-epoch]
> .../verse-api/versedotorg/verse/getsecondssinceepoch - [web:epic-lb] .../make-your-own-ingame-leaderboard-in-verse -
> [web:uef-global] forums.unrealengine.com/t/can-an-independent-uefn-creator-access-verse-webapi-for-a-cross-server-historical-leaderboard/2763552 -
> [web:rbx-ds] create.roblox.com/docs/cloud-services/data-stores/error-codes-and-limits -
> [web:profilestore] devforum.roblox.com/t/profilestore-save-your-player-data-easy-datastore-module/3190543 and
> madstudioroblox.github.io/ProfileService/troubleshooting - [web:gag-offline] bloxinformer.com/wikis/grow-a-garden,
> pcgamesn.com/grow-a-garden/wiki - [web:sab-offline] steal-a-brainrot-6ak.pages.dev/wiki,
> buffget.com/news/steal-a-brainrot-afk-farming-guide-best-passive-rates - [web:ps99-index]
> prodigygamers.com/2024/01/22/pet-simulator-99-how-to-collect-index-coins/

---

## 0. The one thing to understand first

Save is not a sim type; every sim saves something. The question is whether **what the save brings back** separates the
islands that return from the ones that do not. All sim / steal / tycoon islands with >= 1,000 players a day, split at
D1 >= 30 and >= 1.8 sessions per player per day [api, `fn_platform.py top --class steal_collect|clicker_evo|tycoon
--min-up 1000`, 220 islands]:

| | Retain: 26 islands | Do not retain: 194 islands |
|---|---|---|
| Examples (D1 / D7, sessions/day) | GROW THE BRAINROT 66/66, 3.80 - MONSTER COLLECTION 63/50, 2.80 - Fight The Brainrot 61/47, 3.64 - GO UP FOR BRAINROTS 59/54, 6.15 - STEAL THE BRAINROT 58/48, 3.98 - Star Wars Droid Tycoon 59/41, 1.92 - Miner Tycoon 2 58/42, 2.39 - Brainrot Card Tycoon 55/39, 2.06 - Steal An Egg 46/32, 2.32 - BUILD A HOUSE 44/25, 1.95 | THROW FOOD FOR ANIMALS 30/9, 1.70 - Break The Egg 36/13, 1.76 - Infinity Tower Tycoon 32/16, 1.59 - SCP EVOLUTION 30/-, 1.31 - MY PRISON CELL 25/4, 1.61 - BUILD A SUPERMARKET 15/3, 1.40 - CUT YOUR GRASS TYCOON 9/2, 1.16 - Eat the Ice Cream 5/1, 1.14 |
| Median minutes per session | **28.0** | **22.8** |
| Median sessions per player per day | **2.38** | **1.25** |
| Median minutes per player per day | 69.3 | 29.4 |
| Median D1 / D7 | **47.5 / 33** | **14 / 2** |

**Reading.** A session is only 1.23x longer in the retaining group; players come back **1.9x as often** and are still
there on day 7 **16x as often** [calc from the medians]. The product of the save layer is the second and third visit,
not a longer first one. Every retainer carries visible state back: a base with "BASE SLOTS 30/32", cash in Sp / Oc,
rebirths 20-100, luck tiers 13+, an index, a "LoginStamp" board (GROW) [ref:formats/brainrot_sims.md §9, §11 point 7],
[yt:pW2ldHzC0Rg f3] (verify: that frame is not in the frames folder, so the LoginStamp board is not re-checked). Whether the losers save at all was not measured (guess: most +1 clickers save one stat). A save
that only keeps a number is not a reason to return; a save that **pays out on return** (offline earnings, a due stamp,
a half-filled index row, a rank to defend) is.

**Day-1-but-not-day-7 group** (a warning for this layer): Be an Egg 38/8, FISH FOR BRAINROTS 45/13, Ride A Pet 32/12,
Score Goals For Brainrots 30/16 [api] pass D1 but lose day 7. (Skeptic: the 26 above are split on D1 and sessions only, so these four sit *inside* the 26 and pull its D7 median down; the table is not a D7 split.) (guess) They have the short clocks but not the long ones:
no index to complete, no rebirth ladder deep enough. The long-horizon parts of this file (index, rebirth record,
personal bests) exist for day 7, the short ones (offline, daily stamp) for day 2.

**Roblox original vs Fortnite.** Roblox gives one DataStore key per player up to **4 MB**, writes capped at 4 MB per
minute per key [web:rbx-ds], and creators add **session locking** (ProfileStore) so a second server cannot load a player
before the first has saved [web:profilestore]. Global leaderboards come from ordered data stores. Fortnite inverts all
three: **4 maps x 256 KB** per player, the platform loads at matchmaking and **refuses the join if a load fails**
(no lock code needed), and **no cross-server leaderboard exists** [web:epic-persist], [web:uef-global]. Grow a Garden
sells "Grow Offline" on its page [web:gag-offline]; for Steal a Brainrot fan sources disagree (one wiki: offline income
is lost; guides: 50 % of the active rate) [web:sab-offline]. Port the method (state that pays on return), not a
DataStore schema.

**One-sentence rule:** *"Save ids and counts, pay the away-time on join, never ship a field you cannot keep forever."*

---

## 1. System map

```
 JOIN ──load (platform, at matchmaking)──> MIGRATE (Version n -> current) ──> REBUILD PLOT from slot array
   │                                                                              │
   v                                                                              v
 AWAY-TIME = now - LastSeenUnix ──> OFFLINE EARNINGS (capped) ─┐         DAILY STAMP (day number changed?)
                                                               └──> ONE welcome-back toast <──┘
 PLAY: economy / steal / rebirth events ──> dirty flags ──> SAVE BATCH (every 30 s + on key events) ──> 4 maps
                                                   │
                       INDEX (owned-ever bits) <───┤───> PERSONAL BESTS ──> SERVER LEADERBOARD (online players only)
```

| # | System | Player-facing job | Must exist at launch? |
|---|---|---|---|
| 1 | Profile store | nothing is lost on leave, crash or new version | yes |
| 2 | Version + migration | old saves load into new versions | yes (Version field from build 1) |
| 3 | Plot rebuild | your base looks as you left it on any free plot | yes |
| 4 | Offline earnings | "your base earned $X while away" | yes (the day-2 reason) |
| 5 | Daily stamp + streak | a gift that is due today, a streak to keep | yes (collection-sim row 16; the freeze is an extra: offer only) |
| 6 | Playtime gifts | 1-60 min gifts per session | optional; week 1 (OFFER only: unasked extra, owner-preferences "build them when he asks") |
| 7 | Index (collection book) | owned-ever list, tier / set rewards | week 1 (bits saved from day 1) |
| 8 | Personal bests / career stats | best cash/s, rebirths, steals | OFFER only (skeptic: owner-preferences §1 saved stats "when he asks"; the board can read live values) |
| 9 | Server leaderboard | who is ahead in this server | yes |
| 10 | Season block | event currency and event progress that may reset | first event; OFFER only, not in the recommendation |

---

## 2. Data model and save budget

Platform facts [web:epic-persist]: at most **4** module-scoped `weak_map(player, t)` variables; **256 KB per player per
map** (about 24,000 `int`/`float` values or 200,000 characters); a save over the limit **fails with a runtime error**;
`FitsInPlayerMap` checks a copy before writing. Persistable: `int`, `float`, `logic`, arrays / maps / options / tuples
of persistable types, `class<final><persistable>` (no superclass, no variable members - (verify), not on the page summary read today), `persistable` structs and enums.
Data is reachable **only while the player is in the session**; a rollback of the island **resets every save**.

**Map plan** (replaces the two-map sketch of [[systems/collection-sim]] §2; field lists there stay valid):

| Map | Class | Holds | Reset rule |
|---|---|---|---|
| 1 `ProfileMap` | `sim_profile` | cash, rebirths, luck tier, slot cap, slot array, inventory stacks, `LastSeenUnix`, pending offline | never |
| 2 `MetaMap` | `sim_meta` | index bits, tier / set rewards claimed, career stats and bests, daily stamp + streak, redeemed codes, `SeenContentVersion` | never |
| 3 `SeasonMap` | `sim_season` | `SeasonId`, event currency, event progress, event index | rewritten with defaults when `SeasonId` changes |
| 4 (kept free) | - | reserve for a need nobody sees today | - |

Map 3 is the only place a reset is allowed: Epic's reset method is "assign default values on join", tracked by a
version value [web:epic-persist]. Keeping it in its own map means an event reset cannot touch progress.

```verse
# Structure sketch - verify syntax against the project's Verse digest before use.
sim_meta<public> := class<final><persistable>:
    Version<public>:int = 1
    IndexBits<public>:[]logic = array{}        # owned-ever per catalogue id; never cleared by steal or rebirth
    IndexClaims<public>:[]int = array{}        # tier / set reward ids already paid
    BestCashPerSec<public>:float = 0.0
    TotalSteals<public>:int = 0
    TotalRebirths<public>:int = 0              # mirror of profile for the board, written together
    StampDay<public>:int = 0                   # floor(unix / 86400), UTC; one field for stamp AND daily gift
    Streak<public>:int = 0
    FreezesLeft<public>:int = 1
    RedeemedCodes<public>:[]int = array{}
    SeenContentVersion<public>:int = 0
```

Note: [[systems/sim-live-ops]] §2 adds `DailyGiftDay`; merge it into `StampDay` before launch (one day field, one
truth), its other fields go into `sim_meta` as written there.

**Budget** [calc, ~10.9 bytes per number from 256 KB / 24,000]:

| Part | Numbers | Share of one map |
|---|---|---|
| 32 slots x 3 ints | 96 | < 1 % |
| inventory 300 stacks x 3 ints (default cap) | 900 | ~4 % |
| index 1,000 catalogue ids (logic) | 1,000 | ~4 % |
| codes, stats, stamps | < 100 | < 1 % |
| **Whole profile across maps 1-2** | **~2,100** | **~9 % of one map** |

The budget never binds if the save holds **ids and counts, never names, strings or transforms**. The one growing list
is the inventory: cap it in design (default 300 stacks, shown as "INVENTORY 212/300") and call `FitsInPlayerMap` before
each write that grows it.

**Migration rules** (these are platform rules, not style) [web:epic-persist]:
- UEFN runs a **backwards-compatibility check** on Launch Session, Push Changes, first publish and each new public
  version; incompatible persistable code **does not compile**.
- A field's **type can never change** (cash is `float` from build 1; `int` overflows long before Sp / Oc).
- **Structs are frozen** after publish - use `class<final><persistable>` for everything that may grow.
- Classes take **new fields with defaults only**; removing a field is not described - treat it as impossible. A
  "renamed" field is a new field plus a migration that copies the old value.
- Every class carries `Version`. On join: `while (Version < Current) { step(Version) }`, each step one small pure
  function, then one write. Steps are never edited after they ship.
- Meaning changes (a catalogue id reused, a currency rescaled) are migrations too: never reuse an id; rescale by a
  step that multiplies once and bumps `Version`.

**Write rules** (differences to collection-sim §2): persistable classes are immutable, so each write builds a new object
(about 25 microseconds per struct build [ref:fortnite-fit.md §4]) - one batch every **30 s (default)** plus immediately
on purchase, steal, rebirth, index gain and stamp claim. `LastSeenUnix` is written **in every batch**, not on leave:
after leaving, the player's data is no longer reachable [web:epic-persist]. Worst case lost on a server crash: 30 s of
earnings [calc].

---

## 3. Which device or module carries each system (device ladder)

| System | Carried by | Verse needed for | Lesson / limit |
|---|---|---|---|
| Load / save | platform (loads at matchmaking; failed load blocks the join) + Verse `weak_map` | migration, batching, size check | no session-lock code: the platform protects existing data [web:epic-persist] |
| Simple saved stats (no economy) | **Stat Creator** `Use Persistence` + Auto Save / Auto Load; **Tracker** `Use Persistence` [ref:hud-native.md §2 rows Rank, Progress] | - | whether device persistence counts toward the 4 maps: not found (open point); for a sim, Verse is the one truth and devices only display |
| Time | Verse `GetSecondsSinceEpoch` (`using { /Verse.org/Verse }`, returns **float** Unix seconds, same value within one transaction; floor it into the `int` fields) [web:epic-epoch] (checked 2026-12-03); Real Time Clock device (UTC) as the LEGO template's source, `RealTime.GetDateAndTime()` [web:epic-lego] (named on the page; module path verify in digest) | day number, away-time | one time source for the whole island; GMT only [ref:hud-native.md §2 Live event time] |
| Plot rebuild | parked pedestal props per plot, re-skinned from the slot array; Capture Area per slot as in collection-sim §3 | slot array -> props | plots are per server: the save must not hold a plot id or world positions |
| Welcome-back + stamp | **HUD Message device toast** (bottom centre, one line, auto-hide 5 s) [ref:hud-native.md §2 Tutorial hint]; SKETCH-CONFLICT fixed by skeptic: a Pop-Up Dialog (title 32, text 350) that opens on join is a centre menu that opens by itself, against hud-budget (f) rules 2 and 10 and owner-preferences (no big centre popups) - use a Pop-Up only on a stall the player steps on | text from the diff | one toast after spawn, never two; none for a new player |
| Daily board | world board in the hub: 7 stamp tiles, today's biggest | streak state | board, not HUD [ref:hud-budget.md (f) rules 9, 12] |
| Playtime gifts | world board + walk-over gift pad; Timer device per player | minutes this session | no XP for time (Accolades only on actions) [ref:fortnite-fit.md §2 XP] |
| Index | a stall or hotbar book opening a centred modal, red X [[systems/sim-ui-no-cursor]]; Stat Creator "collected n / N" | bits, rewards | menu only on the player's action |
| Server leaderboard | **native first (skeptic): scoreboard columns through Stat Creator**; a custom HUD table top-right (Verse UI on change) only if the columns are not enough, counted in the 8 groups, + hub board of **Player Reference** devices (`Update Registered Player` "If Stat Is Higher") [ref:hud-native.md §2 Names on a board]; scoreboard columns through Stat Creator [ref:fortnite-fit.md §3 #28-29] | sort online players | names only through Player Reference or UI |
| Global / all-time board | **does not exist natively**; Epic's own leaderboard tutorial is in-island [web:epic-lb]; cross-server needs an external backend, Verse WebAPI access for independent creators unclear (one community reply says no public path; not an Epic statement) [web:uef-global] | - | never promise "TOP 100 WORLD"; show "SERVER BEST" and "YOUR BEST" |
| Season reset | Verse on join (SeasonId compare) | defaults into map 3 | only map 3 |

---

## 4. Verse modules

Replaces `sim_profile_store` of [[systems/collection-sim]] §4 with four small modules; the rest of that table stays.

| Module | Owns | Listens to | Writes |
|---|---|---|---|
| `save_store` | the 4 maps, load, dirty flags, 30 s batch, `FitsInPlayerMap` guard, `LastSeenUnix` | join, batch loop (shares the economy's 1 s loop, every 30th tick), key events | all maps |
| `save_migrate` | `Version` steps per class, season reset | `save_store` on join | returns migrated copies |
| `save_time` | the one time call, day number, debug offset (private builds only, stripped at publish) | - | - |
| `away_payout` | offline earnings, stamp / streak, welcome-back text | join (after migrate, after spawn) | Cash, StampDay, Streak |
| `index_book` | bits, tier / set rewards, "NEW" markers | economy "creature gained" | IndexBits, IndexClaims, a cash multiplier |
| `board` | server ranking, personal bests | stat changes (throttled to 1 per 5 s per player, default) | HUD table, Player Reference registrations, Bests |

A failed write (oversize) must not drop the player's progress silently: `save_store` keeps the last good object,
refuses the growing action ("INVENTORY FULL"), and logs once.

---

## 5. Numbers and curves (start values to tune)

**Offline earnings** (all (default) unless tagged):

| Parameter | Value | Why |
|---|---|---|
| Cap | 8 h at start, +1 h per 5 rebirths up to 12 h | one night covered; collection-sim §2 uses 8 h; Droid Tycoon has offline earnings as a rebirth perk [ref:formats/tycoons.md §0 Rebirth] |
| Efficiency | 50 % of the permanent rate | the figure Roblox guides quote for Steal a Brainrot [web:sab-offline] (unverified there) |
| Counts | permanent multipliers only; timed boosts never count offline | idle-factory rule [[systems/idle-factory]] §2 |
| Floor | elapsed < 120 s pays nothing (no rejoin farming) | (guess) |
| Clock skew | negative elapsed = 0 | [[systems/idle-factory]] §2 formula |

Formula: `pay = PermanentRate * clamp(now - LastSeenUnix, 0, Cap) * Efficiency`; shown as one number, paid to `Cash`
directly (stealing is impossible while away: the plot does not exist then).

**Daily stamp** [ref:simulator-design.md §4]: day = `floor(unix / 86400)`, reset 00:00 UTC; streak days 1-7 pay
1x, 1.2x, 1.5x, 2x, 2x, 2.5x, 3x of a base gift = **10 minutes of the player's current permanent income (default)**,
so the gift scales with progress and never becomes noise; day 7 reward shown from day 1; **1 freeze** per week
forgives a missed day; after day 7 the ladder repeats at day 7 value. A streak never resets silently: the board says
"STREAK LOST - restart at day 1" once.

**Playtime gifts** (optional): 1, 5, 10, 15, 30, 60 min per session, front-loaded, reset per session; wording "gift at
10:00", never "must stay" [ref:simulator-design.md §4].

**Index rewards** (default): each new id +1 index point; each completed rarity tier of a zone +5 % permanent cash; each
completed set (all ids of one content row batch) a cosmetic pedestal skin. Roblox shape: Pet Simulator 99 pays one
index coin per new pet, spent on rewards (cheapest reward 400 coins per the page read 2026-12-03; the draft said 1,700, unbacked) [web:ps99-index]. Index entries survive steal and rebirth -
the collection is the identity [[systems/collection-sim]] §5 Rebirth.

**Leaderboard columns** (pick 3, default): Cash/s, Rebirths, Steals - the columns STB and GO UP show
[ref:formats/brainrot_sims.md §6]. Personal bests: best cash/s, most rebirths; shown in the index modal header.

---

## 6. First 60 s / first 10 min beat sheet

**New player** - the save is invisible:

| Time | Beat | System |
|---|---|---|
| 0-5 s | loading tip names the come-back: "Your base earns while you're away" | offline (as a promise) |
| 5-60 s | profile created silently with defaults; no dialog, no stamp popup | `save_store` |
| 60 s+ | first collect done; **then** the daily board in view shows day 1 claimed by walking over the gift pad | stamp |
| 5-10 min | first index "NEW" marker on the book; board row shows your rank in this server | index, board |
| leaving | world board: "Day 2 gift in 7h 12m", "Offline earnings: 8 h cap" | stamp, offline |

**Returning player** (the beat that matters for 2.38 vs 1.26 sessions):

| Time | Beat | System |
|---|---|---|
| 0-3 s | spawn on a free plot already rebuilt from the slot array - creatures on their pedestals | plot rebuild |
| 3-10 s | one HUD Message toast (not a Pop-Up: skeptic, hud-budget (f) 10 and collection-sim §7 centre free): "Welcome back - +$1.2 B while away (6h 40m)"; the Day 3 gift is claimed on the hub pad, not in the toast | `away_payout` |
| 10-30 s | cash counter rolls up; streak tile 3 lights on the hub board | stamp |
| 30-60 s | something new is in view (content row since `SeenContentVersion`): one board line "NEW: 2 creatures" | live ops |

---

## 7. Screen and world

Nothing about saving belongs on the HUD - no "saved" icon, no streak counter, no index bar
[ref:owner-preferences.md "build them when he asks"], [ref:hud-budget.md]. Where each part shows:

| Part | Where |
|---|---|
| Offline earnings | the one welcome-back toast on return; nothing for a new player (conflict fixed: was a Pop-Up in the centre) |
| Streak, next gift countdown | hub world board (7 tiles, today biggest) [ref:simulator-design.md §3] |
| Index | book on the hotbar or an INDEX stall; modal with "collected 87 / 140" and tier rows |
| Server leaderboard | HUD top-right, header + 1-2 rows (sims show 1-4 rows) [ref:hud-budget.md (b)]; full table on a hub board |
| Personal bests | index modal header; never a HUD line |
| Inventory cap | inside the inventory / base view ("212/300"), red only when full |

---

## 8. Build order and tests

1. **Save skeleton first** (before any art, inside collection-sim §8 step 1): 3 classes with `Version = 1`, `float`
   cash, load / batch / guard. Test: rejoin keeps everything; kill the session mid-play and rejoin - loss <= 30 s.
2. **Migration rehearsal** on a private code: publish v1, make 3 real saves, push v2 that adds one field per class and
   one migration step. Test with **"Import From Live"** and **"Simulate New User"**, in edit and playtest sessions
   [web:epic-persist]. Pass: all three saves load, new fields hold defaults, the compatibility check passes.
3. **Oversize test**: fill the inventory to cap + 1 with a test build. Pass: the action is refused, nothing is lost.
4. **Offline + stamp** with the debug time offset: +30 min, +8 h, +30 h, -1 h (skew). Pass: cap and floor hold, day 2
   pays once, a missed day uses the freeze, the toast appears once. Note the LEGO template warns that pushing changes
   to the session resets its factory progress [web:epic-lego] - test offline on a published private version too.
5. **Index + board**: 4-6 test players. Pass: board updates within 5 s of a change, names via Player Reference only.
6. **Before every later publish:** never roll back a published version that has saves (it wipes them)
   [web:epic-persist]; fix forward.
7. **Gate after launch** (days 1-8): the collection-sim gate (D1 >= 40, >= 2.0 sessions/day) plus a **day-7 check:
   D7 >= 25 (default)**. D1 fine but D7 low (the Be an Egg 38/8 pattern [api]) = the long layer is missing: index
   rewards, rebirth depth, personal bests - fix those before new content.

---

## 9. Money within Epic's rules

The save is the player's property; nothing paid may threaten it [ref:roblox-method.md §6], [ref:simulator-design.md §5]:
- fine: a longer offline cap or higher offline efficiency as a durable perk (it is time; flag "Consequential to
  Gameplay" [ref:fortnite-fit.md §5]); extra inventory / base slots; cosmetic index pedestal skins.
- check before use: paid skips (a rule-check item [ref:simulator-design.md §5]). **Paid streak recovery moves to never** (skeptic): it is paid loss recovery, group B in [[roblox-method]] §6 and SKILL gate 7; the draft listed it as a check item.
- never: paid save protection or progress recovery, "leaving resets progress" wording, a purchase prompt in the
  welcome-back toast, a countdown on the daily board that ends in a purchase.
- Purchases are entitlements held by Epic through the In-Island Transactions device; read them at join and do not
  treat a save field as the proof of purchase (verify in digest how entitlements are read).

---

## 10. Where the one new word goes

The save layer has no theme of its own; the owner's world gives it its words:
- the **index's name** (a bestiary, a field guide, a sticker album) - never a leader's term for it;
- the **stamp object** (a feeding bowl, a mailbox, a seed packet) on the hub board;
- the **welcome-back line** in the voice of the world ("Your hatchery laid 3 eggs while you slept").
Keep ids, versions and the map plan identical across all the owner's sims; only the words change.

---

## 11. Open points

- Whether Stat Creator / Tracker `Use Persistence` counts toward the 4 Verse maps or the 256 KB, and whether a device
  value can be set from Verse: not found.
- The exact Verse time call and its module path (`GetSecondsSinceEpoch` vs the Real Time Clock route): check in the
  project's Verse digest; Epic's page says the epoch value is fixed within one transaction [web:epic-epoch].
- Removing a field from a published persistable class: Epic's page does not say; treated as impossible here.
- Offline earnings of the Fortnite leaders: only GROW has a title claim [ref:formats/brainrot_sims.md §14]; the 50 %
  efficiency comes from Roblox fan guides that contradict a fan wiki [web:sab-offline].
- Cross-server leaderboards: only through an external backend; whether independent creators can get Verse WebAPI
  access is unclear [web:uef-global].
- Whether the non-retaining sims save at all was not measured; the §0 split shows outcomes, not their save code.

---

## Verification (skeptic, 2026-12-03)

- **checked:** 30 items. §0 split re-run on the snapshot (`fn_platform.py top --class steal_collect|clicker_evo|tycoon --min-up 1000`, 220 islands) and all 22 example rows (D1 / D7 / sessions) against it; 8 platform claims against Epic and Roblox pages fetched today (4 maps, 256 KB, ~24,000 numbers, `FitsInPlayerMap`, oversize = runtime error, compatibility check triggers, fields with defaults only, struct frozen, simple type frozen, Import From Live, Simulate New User, rollback reset, session-only access, failed load blocks join, `GetSecondsSinceEpoch` signature, LEGO date rollover and push-reset warning, Roblox 4 MB key and 4 MB/min write); PS99 index page; forum thread; Pop-Up 32 / 350 / 24 and Stat Creator / Tracker / Player Reference rows against `hud-native.md`; refs to `fortnite-fit.md`, `hud-budget.md`, `simulator-design.md`, `roblox-method.md`, `tycoons.md`, `brainrot_sims.md`; map budget arithmetic (2,100 numbers = 8.8 % of a map); consistency with `collection-sim.md` and SKILL gates 3, 4, 7.
- **corrected:** non-retaining count 182 -> 194; non-retainer median minutes per session 22.6 -> 22.8 and sessions 1.26 -> 1.25; session-length ratio 1.24x -> 1.23x; Be an Egg / FISH / Ride A Pet / Score Goals sit inside the 26 (split is not on D7), noted; PS99 cheapest index reward 1,700 -> 400; `GetSecondsSinceEpoch` returns float (floor into the int fields), now checked; hud-budget cite rule 12 -> rules 9, 12; welcome-back Pop-Up on join -> HUD Message toast (centre-free, menus only on player action); paid streak recovery moved from "check" to "never"; server leaderboard now native-first (Stat Creator columns).
- **marked:** (verify) frame pW2ldHzC0Rg f3 (LoginStamp, never re-checked); `class<final><persistable>` "no superclass / no variable members" (not on the page summary); LEGO `RealTime` module path; Grow a Garden / Steal a Brainrot offline claims (fan sources, not re-fetched); forum WebAPI answer is one community reply. Playtime gifts, freeze, personal bests, season map flagged as offers (unasked extras).
- **still open:** whether Stat Creator / Tracker persistence counts toward the 4 maps (draft's own open point, unchanged); `GetSecondsSinceEpoch` returning float means `LastSeenUnix:int` needs a floor, to confirm at compile.
- **trust:** medium-high. Numbers and Epic / Roblox platform limits are backed; the design defaults (30 s batch, 50 %, 10 min gift, 8-12 h cap) are tagged defaults and not tested.
