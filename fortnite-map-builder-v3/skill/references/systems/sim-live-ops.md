# System blueprint: sim live ops (clocks, events, weekly show, codes, update rhythm, content rows, trend ports)

> **Read when:** a collection / steal / grow sim from [[systems/collection-sim]] is past build step 2 (toy, base and
> steal work on a private code) and the come-back layer is next; again before launch week, and every Monday after
> launch with the radar in [[trends-now]] §4. This file is the **live layer on top of the sim**: the clock calendar
> every server agrees on, the event and show scripts, the codes keypad, how a content row is shipped, and how a trend
> is ported into a running sim instead of into a new island. Base, economy, steal and save core are in
> [[systems/collection-sim]] and are not repeated; the why per island is in [[formats/brainrot_sims]] §9-§11.
>
> Status: written 2026-12-03 from the Epic API snapshot of 23-29 Nov 2026 (daily rows read with `daily.py`) and the
> v3 references. Numbers tagged **(default)** are starting values to tune on a private code. Verse here is structure,
> not compiled code: every API name marked (verify in digest) must be checked against the project's Verse digest.

---

## 0. The one thing to understand first

Live ops is **not a sim type and does not retain on its own**. It multiplies a base loop that already retains.

| | Leaders with a live layer on a base loop | Live words / events without the loop |
|---|---|---|
| Islands | STB 58/48, 3.98 s/d; GO UP 59/54, 6.15; GROW 66/66, 3.80; Fight 61/47, 3.64; MONSTER COLLECTION 63/50, 2.80; Steal An Egg 46/32, 2.32; small: STEAL THE DINO 49/39, 3.06; STEAL THE OIL TYCOON 49/41, 2.42; Steal A Verity (dopify) 46/30, 2.49 [api] | Break The Egg 36/13, 1.76 (clocks + "ADMIN ABUSE 04d 12h" board); +1 BOXING SIMULATOR PIRATE EVENT 14/4, 1.31; Shoot Arrows For Animals (Pirates Event) 24/0, 1.34; Steal a Verity (ripstu) 12/3, 1.26; STEAL THE SPRITE! 15/5, 1.49 [api] |
| Weekend peak CCU / weekday peak CCU | STB 7.6x, GO UP 12.2x, Fight 10.0x, MONSTER COLLECTION 6.4x, Steal An Egg 3.4x, DINO 2.0x, OIL 2.5x [api, daily ccu 23-29 Nov] | Break The Egg 0.3x on Saturday, 0.8x on Sunday vs its Friday peak (the Friday peak is 3.6x Monday, then nothing repeats); Sprite 0.1x, Verity-ripstu 0.1x (one test day, then decay) [api] |
| Daily players on Saturday / Mon-Fri mean | STB 2.16, GO UP 2.01, Fight 2.85, MONSTER COLLECTION 2.86, Steal An Egg 1.30 [api]; platform trend 1.38 = last 3 full days / first 3 (a trend, not a weekend factor) [api summary] | BOXING PIRATE EVENT 41,853 -> 3,662 over the week; Sprite 0.73 [api] |
| Favourites on show day | STB 1,280-2,563 a day -> 7,022 on Saturday [api] | flat or falling [api] |
| Title words | leaders carry no event word in the title [ref:formats/brainrot_sims.md §1] | "event" titles at 1,000+: 13, median D1 12; "admin": 0 at 1,000+; "winter": median D1 16 [api words] |

Retaining = D1 >= 30 and >= 1.8 sessions a day (a classification here; the launch gate in collection-sim §8 is stricter: D1 >= 40, >= 2.0). What differs: (1) a **base loop behind the clock** (Break The Egg
has the clocks and the admin board and still sits at D7 13 [ref:formats/brainrot_sims.md §11]); (2) the event
**repeats on a rhythm players can plan** (every leader shows a weekend peak of 3-12x; the losers' peak is a single
Discover test day that never comes back); (3) **content ships 7.5-11.8 times a week** on the same skeleton (GROW 11.8,
Steal An Egg 10.5, STB 8.9, GO UP 7.5 [ref:viral-design.md §6]).

**Second shape that works:** GROW has no weekend spike (0.4x) but peaks every other day (CCU 44.6K, 9.6K, 52.1K,
9.9K, 54.5K, 23.9K, 8.2K) and the best D1 / D7 among islands with >= 10,000 players a day [api top --sort d1 / d7]. A 48-hour rhythm (guess: an every-other-day
event or update) retains as well as a weekly show. Pick one rhythm and keep it; the rhythm is the product.

**If no base loop exists:** do not build live ops. An event as a whole island is a one-evening click (event titles
D1 12, seasonal "christmas" D1 9 [ref:trends-now.md §3]). Use events only as **modes inside** the sim.

**Fortnite difference from Roblox (design around it):** Roblox admin abuse runs on all servers at once while the dev
is "in game" ([web:eldorado-sab]: 30-45 min, all servers incl. private). In Fortnite the creator can sit in **one**
server; no cross-server messaging or web request was found in the references (verify in digest), and the island can
only change through a new publish (verify: no source in the references; treat as a working assumption). So the Fortnite show is **a scripted event every server runs from the same UTC
clock**, the creator performs in one server and on stream, and every live change is **shipped dark in a build and
switched on by the clock**.

---

## 1. System map

```
         UTC CALENDAR (one table, same on every server)
   slot grid 15 min ─ guaranteed rare 2 h ─ daily reset ─ weekly show ─ dated rows (from/to)
        │                  │                   │              │                 │
        v                  v                   v              v                 v
   EVENT RUNNER ──effects──> sim_economy / sim_source (luck x, spawn pools, skins)   CONTENT ROWS (catalogue,
        │                                                                           mutations, events, codes)
        ├──> WORLD: clock wall, show board, update board, keypad      <── NEWS (welcome-back diff: what is new)
        └──> HUD: 1 timer TL, transient admin line / start banner TC        CODES KEYPAD ──> one-time grants
   PUBLISH PIPELINE: daily build (rows + code) ─ Friday build (show rows, dark) ─ Monday radar -> trend row
```

| # | System | Player-facing job | Must exist at launch? |
|---|---|---|---|
| 1 | UTC calendar + time source | every server shows the same countdowns; videos can say "Saturday 20:30" | yes |
| 2 | Short events (slot grid) | something starts within 15 min, always | yes (2-3 themes) |
| 3 | Guaranteed rare (mid clock) | a reason to stay or come back within 2 h | yes |
| 4 | Daily reset | login stamp, daily gift, daily code ([[systems/collection-sim]] §3 Daily) | yes |
| 5 | Weekly show (scripted, all servers) | the week's peak: luck, reveal, admin lines | first show in week 1, board from day 1 |
| 6 | Admin room (creator-only) | creator triggers extras in the server he is in | week 1 |
| 7 | Codes keypad | luck / skip / spawn codes, expiry, one per player | yes |
| 8 | Content rows + dated availability | new creature / mutation / event skin without a new system | yes (rows from day 1) |
| 9 | News: update board + welcome-back diff | returning player sees what changed | yes (board); diff in week 1 |
| 10 | Publish pipeline | 5+ versions a week, show build shipped dark | from launch day |
| 11 | Trend port | a trend becomes an event theme or a row within 1-2 days | after the gate after launch |
| 12 | Live metrics loop | daily read of D1, sessions, show lift | from day 1 |

---

## 2. Data model and save budget

The calendar, events, codes and rows are **build data** (Verse tables), not save data. The save only stores what a
player has done. Additions to `sim_social` of [[systems/collection-sim]] §2 (same map, version bump, defaults only):

```verse
# Structure sketch - verify syntax against the project's Verse digest before use.
sim_social<public> := class<final><persistable>:   # additions only; keep all fields of collection-sim §2
    Version<public>:int = 2
    RedeemedCodes<public>:[]int = array{}        # existing; prune ids below the oldest live code id
    SeenContentVersion<public>:int = 0           # for the welcome-back diff
    LastShowWeek<public>:int = 0                 # ISO week number of the last show attended
    ShowsAttended<public>:int = 0                # leaderboard / badge, never a paid unlock
    ClaimedGuaranteedSlot<public>:int = 0        # unix slot id of the last guaranteed rare claimed (one per slot)
    # no DailyGiftDay: reuse LoginDay / LoginStreak of collection-sim §2 (a second day counter would drift)
```

Build-side tables (no save cost, change every version):

| Table | Row fields | Rule |
|---|---|---|
| `event_rows` | id, theme, effects (luck x, cash x, spawn pool id, sky id), duration s, slot rule | ids never reused |
| `show_rows` | week id, start unix, duration, reveal row ids, admin line ids, waves | shipped by Friday, dark until start |
| `code_rows` | id, keypad sequence, reward, from unix, to unix | 48 h expiry (default) [ref:formats/brainrot_sims.md §9] |
| `content_rows` | catalogue row of collection-sim §4 + `AvailableFrom`, `AvailableTo`, `ContentVersion` | never delete an id; a retired row stays ownable |

Rules that differ from collection-sim: (1) **one time source** for everything; Epic's LEGO template already computes
daily gifts from real time (`daily_gift.verse`) [ref:roblox-method.md P12]; the Verse call is probably
`GetSecondsSinceEpoch` (verify in digest). (2) **Slots are computed, not stored:** `slot = floor(now / 900)`; every
server derives the same event, so no sync is needed. (3) **A debug time offset** exists only in private builds and
is stripped before publish. (4) **Prune lists:** `RedeemedCodes` keeps only ids of codes still live, so it stays
under ~50 ints. Budget: the additions cost < 1 KB per player of 256 KB [ref:fortnite-fit.md §2].

---

## 3. Which device or module carries each system

| System | Carried by | Verse needed for | Lesson / limit |
|---|---|---|---|
| Time | Verse time call (verify in digest); Real Time Clock device as backup (CONFLICT: collection-sim §3 names the Real Time Clock first for scheduled events and native first applies; its options were not read, so the Verse source stays a fallback to test, not a given) for fixed daily moments (doc page empty) [ref:fortnite-fit.md §2] | UTC slot maths | never trust a per-server Timer for schedules: servers start at different times |
| Short events | Verse event runner; **Timer device** only as the visible mm:ss on a board; Day Sequence device for the event sky (verify) [ref:formats/brainrot_sims.md §13] | effects on / off | park event props and VFX, toggle visibility; no spawn at runtime |
| Guaranteed rare | the source pool of collection-sim with a forced row at the slot; VFX Spawner + Audio Player at the spawn point | claim once per slot | "for everyone" = every player present gets one; absent players miss it (no paid catch-up) |
| Daily | 3 s toast on join (HUD Message) + world board | day number | collection-sim §3 |
| Weekly show | the same event runner reading `show_rows`; HUD Message device or Verse UI for the admin line (verify) | timeline (waves, reveals, lines) | runs in every server; the creator is a guest in one |
| Admin room (EXTRA: not in collection-sim; per SKILL "no unasked extras" offer it in one line, do not build it by default) | sealed room reached through a teleporter behind a secret keypad sequence that changes every show (guess: no creator-identity API was seen; verify in digest) | extra spawns, extra lines in that server only | never a power that harms players; log every use |
| Codes keypad | 6-9 Buttons in a frame + floor text, Lock / Conditional Button pattern [ref:fortnite-fit.md §3 #44] | sequence buffer, validity, one redemption | no text input exists [ref:fortnite-fit.md §5] |
| Content rows | props per creature (parked pool, re-skinned) | catalogue lookup | publishing budget 300 MiB [ref:fortnite-fit.md §5] - count megabytes per row |
| Update board | billboard / textured sign: "v253 - NEW: 2 creatures, Frost event" | text from the row table | world text only; no patch-notes popup |
| Welcome-back | 3 s toast on join (HUD Message, bottom-centre) | diff `SeenContentVersion` -> now | one toast with offline earnings + news; the rest on the update board; never a dialog [ref:owner-preferences §4] |
| Show countdown | world board from Monday; island thumbnail swapped by the owner | days-hh-mm from `show_rows` | Epic: in-game countdown, socials, "LIVE NOW / ADMIN IN-GAME" thumbnail [ref:viral-design.md §1] |

---

## 4. Verse modules

Same names as [[systems/collection-sim]] §4 where the job is the same; `sim_clock`, `sim_codes`, `sim_admin` grow:

| Module | Owns | Listens to | Writes |
|---|---|---|---|
| `sim_clock` | `NowUnix()`, slot id, calendar lookup, debug offset (private only) | one 1 s loop (the economy's loop) | current / next event per horizon |
| `sim_events` | event rows, apply / remove effects, sky and prop toggles | `sim_clock` slot change | multipliers in `sim_economy`, pool id in `sim_source` |
| `sim_show` | show timeline: pre-show board, waves, reveals, admin lines | `sim_clock` | server flags, HUD line, reveal rows switched on |
| `sim_admin` | admin room actions in the creator's server | admin room buttons | extra spawns, extra lines |
| `sim_codes` | code table, keypad buffer, attempt limit, redemption | keypad buttons | `RedeemedCodes`, grants |
| `sim_content` | dated availability of rows, `ContentVersion` | `sim_clock` (row goes live), join | catalogue view for `sim_source` |
| `sim_news` | welcome-back diff, update board text | join | `SeenContentVersion` |

Determinism rule: everything a player sees as "the schedule" is a pure function of `NowUnix()` and build tables. No
module keeps its own wall clock.

---

## 5. Numbers and curves

Clock horizons are in [[systems/collection-sim]] §5; this section sets the calendar that fills them.

**Calendar (all UTC, all (default) unless tagged):**

| Horizon | Rule | Observed on the leaders |
|---|---|---|
| Slot grid (CONFLICT: collection-sim §5 sets events every 10-15 min with 5 min duration; the 10-min themed slot is a (default) to reconcile, keep 5 min until tested) | 15-min slots; even slots = 5-min boost (luck x2 or cash x2), odd slots = themed event 10 min; 6 themes rotate | STB themed events ~20 min, next 11-40 min away; GROW raid every ~12-15 min, fever 2 min; MONSTER COLLECTION pool change 0:30:19 [ref:formats/brainrot_sims.md §7] |
| Guaranteed rare | every 2 h at even UTC hours, 3-min window | GO UP "GUARANTEED ASCENDED 1h 49m" [ref:formats/brainrot_sims.md §0] |
| Daily | reset 00:00 UTC; daily code; login stamp with freeze | Roblox: streak rewards 1x-3x, freeze [ref:simulator-design.md §4] |
| Mid-week | "for everyone" spawn Wednesday 18:00 UTC (guess) | "ASCENDED SPAWN FOR EVERYONE in 1d 16h / 3d 23h" [ref:formats/brainrot_sims.md §0] |
| Weekly show (collection-sim §5: pick the owner's audience peak, platform peaks 16-20 UTC; the 13:00 slot below is the unverified STB value) | Saturday 13:00 UTC, 45 min; second wave 20:30 UTC, 45 min; Sunday repeat optional | STB Sat 13:00 + 20:30 UTC (unverified) [ref:viral-design.md §1]; leaders' Sunday peak CCU 0.8-0.9x Saturday for STB 330K vs 405K, GO UP 223K vs 249K, Fight 0.77, MONSTER 0.89; not for Steal An Egg 0.25 and GROW 0.34 [api]; Roblox SAB Sat 15:00 ET + "Taco Tuesday", 30-45 min [web:eldorado-sab]; Grow a Garden admin abuse ~13:00 UTC, one hour before the 14:00 UTC Saturday update, not every week [web:gag-search] |
| Alternative rhythm | 48 h: a big event every other day, no weekly show | GROW peaks every other day, D1 66 [api] |

**Show lift targets (gate, see §8):** show-day daily players >= 1.5x the Mon-Fri mean (default; leaders 2.0-2.9x,
Steal An Egg 1.3x [api]); peak CCU on show day >= 3x weekday peak (leaders 3.4-12.2x [api]).

**Show effects (default):** server luck x10 during waves (Roblox SAB names x15 at Christmas [web:eldorado-sab]);
guaranteed new-tier spawn every 5 min; one reveal (the week's big row) at minute 5; admin lines every 3-5 min, at most
12 per wave, EN + DE (GROW shows bilingual lines [ref:formats/brainrot_sims.md §6]). A show-only creature returns in a
later show or via a machine (catch-up path; event-only play hollows the loop [ref:roblox-method.md P13]).

**Codes (default):** sequence 5 presses from 6 symbols (7,776 combinations); 1 attempt per 2 s, 10 wrong in a minute =
60 s keypad cooldown; 2-4 codes live at a time; 48 h life; one new code per publish; rewards: luck x2 15 min, one
cooldown skip, one spawn of a tier <= Epic. Never a code tied to like / favourite goals (unverifiable rewards for likes
are on the dark-pattern list [ref:simulator-design.md §5]; check the Developer Rules).

**Update rhythm:** launch month >= 5 versions a week ([[systems/collection-sim]] §1 #18), aim 7-10 (leaders 7.5-11.8
[ref:viral-design.md §6]; GROW 251 -> 253 within 3 days [ref:formats/brainrot_sims.md §9]). Roblox's own guide says
content cadence runs weekly to monthly [web:rbx-liveops, re-opened 2026-12-03]; "every 2-4 weeks, < 3 weeks of work" is
[ref:roblox-method.md P14] (R-UPD), not on the liveops page; Fortnite sims run faster.

**Weekly content budget (default):** Mon-Fri one daily build each = 1 creature or mutation row + 1 code + fixes;
Friday build = the show rows (dark) + 1 event theme; Saturday after the show = hotfix only. Per week: 4-6 creature rows,
1 mutation, 1 event theme, 5-7 codes, 1 big row (tier / zone / machine).

**Trend port window:** Roblox hit -> Fortnite copy now 4-11 days [ref:trends-now.md §0]; a running sim ships a trend
as an event theme or row in 1-2 days (default). The second-day D1 decides: ports that stayed had D1 >= 25 on day 2
[ref:trends-now.md §0].

---

## 6. First 60 s / first 10 min - and the returning player

The new player's first 10 minutes are in [[systems/collection-sim]] §6. Live-ops beats inside it:

| Time | Beat | System |
|---|---|---|
| 0-5 s | loading tip names the next clock ("Rare spawn every 2 hours!") | calendar |
| 5-10 s | clock wall in view: "FROST EVENT in 6:12 / GUARANTEED MYTHIC 1h 41m / SHOW SAT 20:30 UTC: 2d 4h" | world boards |
| 5-8 min | keypad on the spawn-to-zone path with "NEW CODE" floor text; the day's code is on the update board itself | codes, news |
| 8-15 min | first event starts: start banner top-centre 3 s, sky change, timer top-left | events |
| leave | two clocks under 2 h visible plus the show board | come-back |

**Returning player (the live-ops first 60 s):**

| Time | Beat |
|---|---|
| 0-3 s | one 3 s toast: "Welcome back: +$X while away (8 h cap) - NEW: Frost event, 2 creatures, code on the board" |
| 3-15 s | the new creature walks the lane in view (the row is the advert) |
| 15-60 s | the next event < 15 min on the TL timer; the update board names the version |

**Show day (45-min wave):** T-24 h board turns red, thumbnail swap by the owner; T-10 min admin line "Show in 10
minutes"; T0 sky swap + banner + luck x10; T+5 reveal; every 5 min guaranteed spawn; T+40 "last 5 minutes";
T+45 back to the normal grid, board shows the next show.

---

## 7. Screen and world

Budget of [[systems/collection-sim]] §7 holds (<= 8 groups). Live ops adds **no permanent HUD group**:

| Element | Where | Rule |
|---|---|---|
| current event + mm:ss | HUD top-left (already in the budget) | only the soonest relevant clock |
| event start banner | top-centre, <= 8 % H, 3 s, transient (CONFLICT: collection-sim §7 gives top-centre to the logo <= 7 % H; place the banner directly under the logo and count it as the one transient group) | never in the centre box (the loser's 12.5 % H banner near centre [ref:formats/brainrot_sims.md §6]) |
| admin line | top-centre, 1-2 lines, <= 3 s (event-banner cap, [[game-feel-rules]] §3); counts against the one-line-per-30 s server cap, so admin waves space their lines | 13th element type, transient [ref:formats/brainrot_sims.md §6] |
| schedule (3 rows) | **world** clock wall in the hub; on HUD only if a test shows players miss events | STB shows it MR on HUD; collection-sim keeps the rest on boards |
| show countdown | world board from Monday | days-hh-mm |
| update board | world sign beside the keypad: version + 1-3 lines of news | no patch-notes panel |
| keypad | physical buttons in the hub on the path to the source | menu-free; floor text "CODES" |

Event identity lives in the world: sky, light, floor tint, themed props switched on (STB re-skins to purple Void
[ref:formats/brainrot_sims.md §5]). Final art comes from the owner.

---

## 8. Build order and tests

Starts after [[systems/collection-sim]] §8 step 2.

1. **Clock core:** `NowUnix`, slot maths, debug offset. Test: two private servers started 7 min apart show the same
   countdown to the second; offset +1 day rolls the daily reset once.
2. **Short events + guaranteed rare** with 2 themes. Test: at any minute a clock < 15 min is on screen; effects end
   exactly at the slot boundary; a player who joins mid-event gets it.
3. **Codes keypad.** Test: valid, expired, already used, wrong x10 (cooldown); rejoin keeps the redemption.
4. **News:** update board + welcome-back diff. Test: bump `ContentVersion`, rejoin, one dialog lists the new rows.
5. **Show script** on a private code with 3-6 testers and the debug offset at T-15 min. Test: the whole timeline runs
   with nobody in the admin room; the admin room adds only in its own server.
6. **Dark-ship drill:** publish a build whose show starts in 48 h; check the board, then let it fire on the live
   island. Rollback resets saves [ref:systems/collection-sim.md §2; not found in fortnite-fit.md, verify on a private code]: never roll back to fix a show, ship a hotfix.
7. **Launch** with the calendar running and the first show date on the board.

**Gate after launch:** the sim gate of [[systems/collection-sim]] §8 first (D1 >= 40 %, >= 2.0 sessions). Then the
live gate on the first show weekend with `daily.py` [ref:trends-now.md §4]: show-day players >= 1.5x Mon-Fri mean and
**next-day D1 not below the weekday D1**. Spike with falling D1 = the show is hollowing the loop [ref:roblox-method.md
P13]: cut show-only rewards, feed the normal loop. No spike = move the show slot or switch to the 48 h rhythm.

---

## 9. Money within Epic's rules

All of [[systems/collection-sim]] §9 applies. Live-ops specific:
- never sell show access, server luck, event luck or a "skip to the event"; paid server-wide boosts are on the check
  list [ref:simulator-design.md §5];
- no purchase prompt, offer or discount timer during a countdown or a wave; no restarting countdowns [ref:roblox-method.md §6];
- event and show creatures stay free; a paid random item never appears in an event pool (rule 4.4.15 for anything near
  a wheel or luck spin) [ref:roblox-method.md §6];
- codes are never sold, never traded for likes; "guaranteed" wording must match what is granted [ref:viral-design.md §1];
- a timed paid perk states its duration [ref:roblox-method.md §6].

---

## 10. Where the one new word goes

Keep the machine (UTC calendar, slot grid, show timeline, keypad, rows). Own:
- **the event identities** (names, skies, the one twist per event): own themes, never another game's event names
  (no "Taco Tuesday", no "admin abuse" logo art copied);
- **the show's signature moment** (one Verse-triggered world twist: gravity, item rain, a boss) [ref:viral-design.md §1];
- **the trend port:** a trend becomes an event theme or a row, never a new title word. Seasonal and meme words click
  but do not stay ("christmas" D1 9, Pirate Token D1 3-7, gimmick-only steal copies D1 8-12 [ref:trends-now.md §1,
  §3]); the base keeps them. Use generic season words, never protected IP (Grinch) [ref:trends-now.md §1].

---

## 11. Open points

- Show hours of the Fortnite leaders: only daily peaks are in the API; the 13:00 / 20:30 UTC slots are unverified, the
  Sunday peak (0.8-0.9x Saturday) may be a second show or a long tail (guess). Read hourly curves on fortnite.gg (PC).
- GROW's every-other-day peak: cause not seen (event, update or Discover rotation); watch two weeks of its board.
- Creator identity in Verse for the admin room: no API seen; the secret-keypad approach is a guess.
- Verse time call, HUD line device and Day Sequence sky swap: names (verify in digest).
- Moderation time for a published update: not measured; plan the show build for Friday.

**Web sources (2026-12-03):**
- [web:eldorado-sab] eldorado.gg/blog/steal-a-brainrot-en/steal-a-brainrot-admin-abuse-schedule-explained/ (opened; a
  marketplace page with inconsistent dates: Sat 15:00 ET + Taco Tuesday 18:00 ET, 30-45 min, all servers, x15 luck at
  Christmas, event-only creatures leave the pool)
- [web:gag-search] search summaries of sportskeeda.com/roblox-news/when-admin-abuse-start-grow-garden and
  bo3.gg/articles/grow-a-garden-when-does-admin-abuse-start (pages 403 / empty; Saturday update ~14:00 UTC, admin abuse
  ~1 h before, weather + rare restocks, not every week)
- [web:rbx-liveops] create.roblox.com/docs/production/game-design/liveops-essentials (opened; cadence weekly to
  monthly, cadence content on existing systems, seasonal events as cadence)

---

## Verification (skeptic, 2026-12-03)

- **Checked:** 14 islands re-run with `fn_platform.py island` / `find` (all rows in the §0 table), daily CCU / players / favourites recomputed from `metrics.jsonl` for 14 islands (Saturday vs Mon-Fri ratios, Sunday vs Saturday, GROW's alternating CCU), title words (`words event admin winter`), and 12 strong claims against the references (4 maps x 256 KB, 300 MiB, text-input absence, Lock / Conditional Button keypad, Day Sequence sky, Real Time Clock, LEGO daily gift, rule 4.4.15, streak 1x-3x with freeze, dark-pattern list, 4-11 day port lag, 48 h code expiry) plus the Roblox liveops page (re-opened).
- **Corrected:** Break The Egg weekend ratio (0.8x was Sunday; Saturday is 0.3x); "platform weekend factor 1.38" (it is a last-3 / first-3-day trend); Sunday-peak range (Steal An Egg 0.25 and GROW 0.34 do not follow it); GROW "best of platform" (now: among islands >= 10,000 players a day); `DailyGiftDay` removed (duplicates `LoginDay` of collection-sim §2); rollback citation (source is collection-sim §2, not fortnite-fit); "< 3 weeks of work" moved from the Roblox liveops page to roblox-method P14 (the page only says weekly to monthly).
- **Marked (verify / conflict):** Pop-Up Dialog device (not in references); "island can only change through a new publish"; Verse time call vs Real Time Clock first (collection-sim §3); slot grid 10-min event vs collection-sim 5-min; banner top-centre vs logo slot; admin room is an extra (offer in one line only); show slot 13:00 UTC vs "owner's audience peak"; D1 >= 30 classification vs D1 >= 40 gate. Not re-checked: eldorado and Grow a Garden web pages (already flagged as inconsistent / 403 in the draft); 13:00 / 20:30 UTC show hours stay unverified.
- **Gates:** HUD <= 8 groups kept (no permanent group added), centre free, no paid steal / wheel / pressure timer (section 9 is clean); no violations beyond the notes above.
- **Trust:** medium-high. Island and daily numbers are exact; Fortnite device names and all Verse API names remain unverified until the project digest is read.
