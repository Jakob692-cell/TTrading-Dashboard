# System blueprint: sim UI without a mouse cursor

> **Read when:** any sim, tycoon or collection map needs a menu, a shop, an index, a hotbar, a confirm step or world
> text. Read it after gate 4 ([[hud-native]], [[hud-budget]]) and together with [[systems/collection-sim]] (§7 there
> holds the HUD ring; this file holds the **input side**: how a player on a controller, a phone or a keyboard with no
> mouse reaches every menu). The **why** per island is in [[formats/brainrot_sims]] §6; the platform limits are in
> [[fortnite-fit]].
>
> Status: written 2026-12-03 from the references of 2026-11-30, the market snapshot (full days before 2026-11-30),
> Epic's Input Trigger and custom-button pages, Unreal forum bug reports and 3 new Monster Collection frames
> (`v3/frames/sys_sim-ui-no-cursor/`). Numbers tagged **(default)** are start values to tune on a private code.
> Verse names not seen in the references carry **(verify in digest)**.

---

## 0. The one thing to understand first

UI is not a sim type and does not create retention by itself. The question is whether the UI form separates the islands
that come back from the ones that do not. Market snapshot, sim / tycoon / steal titles [api]. Re-run 2026-12-03 with fn_platform island: all 15 rows match. Note: this table's retain test (D1 >= 30, >= 1.8 sessions) is looser than the launch gate of [[systems/collection-sim]] §8 / SKILL (D1 >= 40, >= 2.0): Star Wars Droid Tycoon (1.92) and Steal An Egg would pass here but Droid fails the gate. Use the gate for go / no-go:

| | Retain (D1 >= 30 and sessions/day >= 1.8) | Do not retain |
|---|---|---|
| Islands (D1 / D7, sessions/day) | GROW THE BRAINROT 66/66, 3.80 - MONSTER COLLECTION 63/50, 2.80 - Fight The Brainrot 61/47, 3.64 - GO UP FOR BRAINROTS 59/54, 6.15 - STEAL THE BRAINROT 58/48, 3.98 - Star Wars Droid Tycoon 59/41, 1.92 - Steal An Egg 46/32, 2.32 | THROW FOOD FOR ANIMALS 30/9, 1.70 - SCP EVOLUTION 30/-, 1.31 - MY PRISON CELL 25/4, 1.61 - My Giant Burger 22/15, 1.26 - BUILD A SUPERMARKET 15/3, 1.40 - CUT YOUR GRASS TYCOON 9/2, 1.16 - Drink The Ocean 6/2, 1.14 - Eat the Ice Cream 5/1, 1.14 |
| How menus are reached | hotbar items + Fortnite's key-hint list (STB, GO UP, GROW), key-glyph button stacks (Steal An Egg), a bumper-navigated labelled bar (Monster Collection), step-on stalls and interact prompts on machines; modals only on the player's action, red X | Eat the Ice Cream: tidy HUD, 10 custom items (about 4 groups in the frame), D1 5 [ref:hud-budget.md (e)]; MY PRISON CELL: native health, quickbar and build bar left on, two hotbars, full-screen "BUSTED" |
| Native HUD | health, minimap, quickbar, build bar, resources hidden; interact prompt, hold radial, key hints and XP accolade kept | leftover native combat HUD (MY PRISON CELL, STEAL THE SPRITE! D1 15) |
| Centre of the screen | only Fortnite's interact / hold prompt | full-screen fail states, large banners toward the centre |

Sources: [ref:hud-budget.md (a), (d), (e)], [ref:formats/brainrot_sims.md §6, §11], [yt:of8m4t0Mn8E f1-f3]. Star
Wars Droid Tycoon's UI was not seen (no frames).

**Reading.** HUD load does not separate winners from losers (the tidiest sim HUD in the sample has D1 5)
[ref:hud-budget.md (e)]. What every retainer has is a **no-cursor input grammar**: every menu is one or two presses
from play on a controller, the world carries the numbers, and nothing waits in the screen centre. A clean UI cannot
rescue a one-verb sim; a cursor-dependent UI can sink a good one, because Fortnite has no free cursor in play
[ref:roblox-method.md §4 "Controls"]. Build the grammar below once, reuse it on every sim.

**Roblox original vs Fortnite.** The Roblox steal sim reaches its menus through a left stack of tap / click buttons
(Shop, Rebirth, Index, Codes) [web:sab-guides], [ref:hud-budget.md (d)], and its machines through ProximityPrompts that
already show the right key for keyboard, pad and touch [web:roblox-prompts]. Fortnite keeps the second half for free
(interact and hold prompts) and has to replace the first: 5 of 6 Fortnite sim leaders use hotbar slots, key hints and
world pads instead of side buttons [ref:hud-budget.md (d)]. Port the method (one press to every menu, world-first
numbers), not the button column.

**One-sentence rule:** *"Walk to it, press interact, or flick the bumpers - never point."*

---

## 1. System map

```
              ┌──────────────── UI STATE per player (Play · Carry · Menu · Event) ────────────────┐
              v                         v                        v                         v
 WORLD LAYER ──────────> PROMPT LAYER ────────> BAR LAYER ──────────> MODAL LAYER ──────> HUD RING
 labels on objects,      interact / hold on      hotbar or labelled      one centred panel,     persistent edges,
 boards, floor text,     machines; step-on       bar: bumpers select,    opened by the player,  InputMode None,
 stall titles            stalls open a menu      fire confirms           closes on X / B / step-off  ([[systems/collection-sim]] §7)
              │                         │                        │                         │
              └──────── KEY-HINT LIST (Input Trigger "Show on HUD", <= 6 lines) ───────────┘
                                  TRANSIENTS (toasts, RUN!!, admin line: HUD Message device)
                                  MOBILE: the same actions as touch buttons (Input Trigger mobile icons)
```

| # | System | Player-facing job | Must exist at launch? |
|---|---|---|---|
| 1 | UI state machine | the HUD and the active inputs change with what the player is doing | yes |
| 2 | World labels and boards | name, rarity, rate, price, level, clocks readable without opening anything | yes |
| 3 | Interact / hold prompts | buy, steal, collect, fuse at the object | yes (native) |
| 4 | Step-on stalls | shop / upgrade / rebirth / index open by walking onto a pad | yes |
| 5 | Key-hint list | shows the 3-6 custom actions and their keys | yes |
| 6 | Bar (hotbar or labelled bar) | menus and tools reachable from anywhere, by bumpers + fire / number keys | yes (3-5 slots), more slots unlock with play |
| 7 | Modals | grids that do not fit a sign: inventory, index, shop with > 3 offers | inventory or shop at launch; index in week 1 |
| 8 | Confirm dialogs | rebirth, code reward, 2-6 choice menus; "welcome back" only as a toast (a dialog that opens on join breaks "menus open only on the player's action", hud-budget (f) 10) | yes (native Pop-Up Dialog) |
| 9 | Transients | "+$X" toasts, "RUN!!", admin line, event start | yes (toasts); admin line with the first weekly show |
| 10 | Mobile layer | every bar and modal action has a touch path | yes (Fortnite has a large mobile share; split not measured) |
| 11 | Settings | auto-roll / auto-collect toggles, camera zoom | only if the owner asks (SKILL: no unasked extras; auto-roll shows as the "ON" toggle on Monster Collection's bar, so it is a collection-sim question, not a UI default) |

---

## 2. Data model and save budget

UI needs **no persistent map of its own**. Session state lives in Verse maps per player; the few things worth keeping
ride as extra fields on `sim_social` from [[systems/collection-sim]] §2 (add fields with defaults, never rename):

```verse
# Structure sketch - verify syntax against the project's Verse digest before use.
ui_state := enum:            # session only, never saved
    Play
    Carry                    # holding a stolen / bought creature: HUD drops to <= 4 groups
    Menu                     # a modal or dialog is open: bar and hints frozen
    Event                    # transient banner allowed

# Added to sim_social (map 2 of collection-sim):
#   SeenTips<public>:int = 0          # bit per first-time hint (max 31 tips)
#   IndexSeenBits<public>:[]logic = array{}   # drives the "NEW" badge on the index slot
#   UiFlags<public>:int = 0           # bit 0 auto-roll, bit 1 auto-collect, bit 2 compact HUD
#   BarSlotsUnlocked<public>:int = 3  # (default) bar grows with play
```

Rules:
- **Never save layout, focus or open menus.** Rejoin always starts in `Play` with no modal open.
- Badges ("NEW", "!") come from comparing saved bits with the catalogue, not from stored strings.
- A round change wipes Verse UI [ref:hud-native.md §9]; sims have no rounds ([[systems/collection-sim]] §3), but the
  HUD module must still rebuild everything from state on join and on respawn.

---

## 3. Which device or module carries each system (device ladder)

Native part -> device -> UMG widget carried by a device -> Verse widget last [ref:hud-native.md §2, §9].

| System | Carried by | Verse needed for | Lesson / limit |
|---|---|---|---|
| Hide combat HUD | **HUD Controller**: Show Health / Minimap / Player Inventory / Build Menu / Crafting Resources = No; Interaction Prompts stays on | - | each `No` with a written reason [ref:hud-native.md §5 #5]; leaders keep interact prompt + key hints [ref:hud-budget.md (b)] |
| World labels on objects | props with text / digit atlases; **Billboard** device for static titles (150 or 512 chars - doc conflict) | updating price / rate text on change | owner notes say billboard text was hidden or misplaced in game: test once on a client [ref:hud-native.md §10]; sign fills <= 15 % of the screen at interaction distance [ref:hud-budget.md (f) 9] |
| Clocks in the world | **Real Time Clock** (Countdown display) and **Timer** devices next to boards | schedule | GMT only [ref:hud-native.md §2] |
| Interact on machines | **Button** / **Conditional Button** (`Interact Text`, `Missing Items Text`, 150 chars) | price check, grant | can't afford = red price + sound, never a purchase prompt [ref:simulator-design.md §3] |
| Hold to steal / grab | **Skilled Interaction** or the native hold radial on a Button (hold time) (verify in digest) | outcome | Steal An Egg shows "0.8 EGG STEAL" as a native hold radial [ref:formats/brainrot_sims.md §6] |
| Step-on stall | **Trigger** or **Volume** device on the pad + floor text; Epic's own custom-button example opens its menu from a Volume (`ShowVolume`) [web:epic-custom-buttons] | open the stall's modal / dialog, close on leave | owner rule: stations open on step-on, never on ESC [ref:fortnite-fit.md §7.1 COMET CREW] |
| Key-hint list | **Input Trigger** devices: `Show on HUD` On, `HUD Description` 24 chars (`{input}` shows the key), Creative Input Custom 1-12 (Fire, Target, Crouch, Jump, Sprint, Interact, Forward/Back, Left/Right, Previous Item, Next Item, Swap Quickbar, Harvesting Tool), `Consume Input` [web:epic-input-trigger] | enable / disable per UI state | forum report: with a controller the hint can still show the keyboard key [web:forum-input-trigger]; (guess) that the leaders' middle-left list is this device |
| Bar: select | Input Trigger on **Previous Item / Next Item** (bumpers on a pad, wheel on PC), `Consume Input` On | slot index, highlight | Monster Collection's bar shows exactly this pairing: select = RB / R1 + mouse wheel [yt:of8m4t0Mn8E f1] |
| Bar: confirm | Input Trigger on **Fire** (RT / R2 / left mouse); in the tool slot Fire swings the tool instead | open the slot's menu or equip the tool | Monster Collection: confirm = RT / R2 / mouse button [yt:of8m4t0Mn8E f1]; STB key hints "USE / NEXT ITEM / PREVIOUS ITEM" [ref:formats/brainrot_sims.md §6] |
| Bar: drawing | UMG widget added per player, `ui_input_mode` **None** (verify in digest: Epic's page shows only `All`) so movement and camera stay with the player | slot art, selection frame, "NEW" badge | native quickbar holds 5 real items and custom items are Experimental [ref:fortnite-fit.md §5]; so the sim bar is drawn, not a real inventory |
| Small menus (2-6 choices) | **Pop-Up Dialog** device: title 32, text 350, button text 24, 1-12 buttons (doc says 6 and lists 12), timeout, can carry a Modal Dialog Variant widget [ref:hud-native.md §2, §9]. NOTE: `Auto Display` and a welcome-back / code dialog opened on join are menus that open by themselves: SKILL gate 4 / hud-budget (f) 10 allow menus only on the player's action, so use it for stalls only | which button | native controller and touch support; forum devs fall back to it when Verse buttons lose focus [web:forum-focus-1] |
| Grids (inventory, index, shop > 3 offers) | UMG widget added with `ui_input_mode.All` (cursor on PC) [web:epic-widgets-interactable]; buttons = UEFN Buttons or Custom Buttons (`OnHighlight`, `OnUnhighlight`, `OnClicked`; checked 2026-12-03) [web:epic-custom-buttons] | contents, paging, purchase | see the focus rules in §4; GO UP's inventory = centred modal, red X, 3x8 cards + EQUIPPED row [ref:hud-budget.md (d)] |
| Toasts, RUN!!, admin line | **HUD Message** device (placement, display time, queue with priority, `HUD Widget` for a styled line) [ref:hud-native.md §2] | text per event | one transient at a time, outside the centre box [ref:hud-budget.md (f) 10] |
| Reward notice | **Accolades** (`Splash Size` Small) | - | STB shows "+1,363 XP BRAINROT PURCHASED" natively [ref:formats/brainrot_sims.md §6] |
| Rank / progress bar | **Stat Creator** with a User Widget | feeding points | levels are numbers only [ref:hud-native.md §2] |
| Names on boards | **Player Reference** devices | - | player names cannot be drawn as own world text [ref:hud-native.md §2] |
| Mobile | Input Trigger `Mobile Icon` (Hand or picked icon), `Mobile Has Text`, `Mobile Scale` 1-10, `Mobile Use Direct Placement` [web:epic-input-trigger]; HUD Controller touch layout widget (41.00), touch overrides per button (43.00); tappable custom HUD widgets (41.00); Safe Zone widget (43.00) [ref:hud-native.md §11] | - | touch targets 44-64 px, keep out of the move / jump zones [ref:simulator-design.md §3] |
| Purchases (V-Bucks) | In-Island Transactions + **Epic's default storefront UI** first [ref:hud-native.md §9] | entitlements | section 9 |

---

## 4. Verse modules (the UI glue)

| Module | Owns | Listens to | Writes |
|---|---|---|---|
| `ui_state` | per-player `ui_state`, one modal at a time, open / close requests | carry start / end, stall enter / leave, bar confirm, event start | state change event |
| `ui_hud_ring` | the persistent edge widgets of [[systems/collection-sim]] §7, `ui_input_mode.None` (verify in digest) | economy / clock events, `ui_state` | `SetText` on change only (~50 us each) [ref:hud-native.md §9] |
| `ui_bar` | slot list, selected index, unlocked slots, badges | Input Triggers (Previous / Next Item, Fire) (event names: verify in digest) | highlight, open request, tool equip |
| `ui_modal` | building and removing grids per player, focus entry, paging, close paths | `ui_state`, button `OnClick` (UI buttons; `widget_message` with `Player`, `Source`; checked 2026-12-03) [web:epic-widgets-interactable] | purchases via `sim_economy`, `ui_state` back to Play |
| `ui_dialogs` | Pop-Up Dialog texts and responses (rebirth, code reward; welcome back = toast, see §1 #8) | dialog response event (verify in digest) | calls into the owning sim module |
| `ui_hints` | which Input Triggers are enabled per state; first-time tips (`SeenTips`) | `ui_state` | `Enable` / `Disable` on Input Trigger devices |
| `ui_world` | text on labels and boards (price, rate, level, countdowns) | catalogue, economy, clock | prop text / material parameters |
| `ui_toasts` | gain toasts (sum per 1 s; 0.5 s only for the +1 rep counter), RUN!!, admin line | economy, steal, `sim_admin` | HUD Message device calls |

**Focus rules for Verse modals** (from the forum record; Epic does not document controller focus):
1. Set **Is Focusable** on the widget blueprint's root; without it, D-pad navigation starts only after a first press
   (FORT-1036603 closed "working as intended", Jan 2026) [web:forum-focus-2]. There is no Verse call for it.
2. `SetFocus` after `AddWidget` did not focus buttons on controller in one report [web:forum-spectate]; do not rely on it.
3. Opening Fortnite's own menu, friends list or text chat steals focus, sometimes until the menu key is pressed
   again [web:forum-focus-1]. Every modal therefore has **three close paths**: red X (first focus target in the
   header row), the cancel / B button (verify in digest), and stepping off the stall or a 30 s idle timeout (default).
4. Disabling or hiding a button while it is highlighted can break navigation [web:forum-console]; grey it out and
   keep it focusable instead.
5. Custom UEFN Buttons expose no Navigation section [web:forum-button-loud]: lay cards out in a plain grid so
   automatic directional navigation works; no overlapping images over buttons (same lesson on Roblox
   [web:devforum-gamepad]).

Performance: the bar and ring widgets are built once per player and updated by text; the modal is created on open and
removed on close. Never rebuild a widget tree per tick.

---

## 5. Numbers and curves (start values to tune)

| Item | Value | Source |
|---|---|---|
| Presses from play to any menu | <= 2 (bumper + fire, or walk + interact) | (default) |
| Bar slots | 3 at spawn, 5-8 at full; never more than 10 | STB 7-8, GO UP 10, Monster Collection 7 [ref:formats/brainrot_sims.md §6]; rule 8 [ref:hud-budget.md (f)] |
| Bar size | slot ~6-8 % H; bar <= 40 % W on PC (Monster Collection's 57 % W is the upper bound) | [ref:hud-budget.md (c) 5], [ref:formats/brainrot_sims.md §6] |
| Bar labels | one word under each slot, selected slot enlarged + framed | Monster Collection [yt:of8m4t0Mn8E f1, f2] |
| Key hints | <= 6 lines, 24 chars each | [ref:hud-budget.md (f) 11], [web:epic-input-trigger] |
| Hold to steal / grab | 0.8 s | Steal An Egg [ref:formats/brainrot_sims.md §6] |
| Step-on open delay | 0.3 s (default); close on leave at once | (guess) |
| Modal size | <= 85 % H x 65 % W, centred, red X top-right | GO UP 85-95 % H x 65-68 % W [ref:hud-budget.md (d), formats/brainrot_sims.md §6] |
| Cards per modal page | 3 x 4 = 12 (default); shop offers 6-8 per view | Epic: players scan ~3 s, cut below 6-8 offers [ref:hud-native.md §9] |
| Toasts | <= 3 stacked, 2 s each, summed per 0.5 s | STB stacks 3 [ref:formats/brainrot_sims.md §6]; timing (default) |
| Text | labels 1.8-2.1 % H; hero number 5-6.5 % H; nothing under 1.5 % H; phone text >= 14 px | [ref:hud-budget.md (f) 5], [ref:simulator-design.md §3] |
| Touch targets | 44-64 px, ~5 % inside the screen edge | [ref:simulator-design.md §3] |
| World label | <= 4 lines; readable at 8-10 m | 4 lines [ref:formats/brainrot_sims.md §12 rule 3]; distance (guess) |
| HUD per state | Play <= 8 groups; Carry <= 4; Menu = modal + money; Event = Play + 1 transient | [ref:formats/brainrot_sims.md §6 correction 2] |
| Modal idle timeout | 30 s | (default) |

---

## 6. The first 60 seconds and the first 10 minutes (UI beats)

The HUD builds up with the loop; nothing appears before it can be used [ref:simulator-design.md §2].

| Time | What the player sees or presses | Surface |
|---|---|---|
| 0-5 s | logo top-centre, money bottom-left, one clock; bar with 3 slots (tool, index, teleport home) | ring, bar |
| 5-20 s | world labels over lane creatures (name, rarity, $/s, price); native "E BUY" prompt on the first one | world, prompt |
| 20-60 s | "+$" toasts; floor text "COLLECT" on the pad; first key hint appears only when its action is live | toasts, hints |
| 1-3 min | first step onto a stall: small shop opens (Pop-Up Dialog or 1-row modal), leaving the pad closes it | stall, dialog |
| 3-5 min | bar slot 4 unlocks with a "NEW" badge (upgrades); one-time tip "RB / LB to switch" via HUD Message, 5 s | bar, hints |
| 5-10 min | first steal: HUD drops to Carry state (money, RUN!!, Drop); back home it returns | state |
| 10 min | first event banner (one transient); index modal opened by the player, "NEW" badges | event, modal |

No tutorial panel, no menu that opens by itself, no purchase prompt as a side effect [ref:hud-budget.md (f) 10].

---

## 7. Screen and world

Ring layout: [[systems/collection-sim]] §7 (unchanged). What this file adds is the input view per platform:

| Action | PC (keyboard, no mouse needed) | Controller | Mobile |
|---|---|---|---|
| Buy / collect / fuse | interact key at the object | interact button | Fortnite's interact button |
| Steal / grab | hold interact 0.8 s | hold | hold the interact button |
| Open shop / upgrades / rebirth | walk onto the stall | same | same |
| Switch bar slot | wheel or Next / Previous Item keys | RB / LB | tap the slot (tappable HUD widget, 41.00) |
| Use bar slot | Fire (left mouse) or the slot's number key (verify in digest) | RT | tap again |
| Navigate a modal | mouse (cursor appears with `ui_input_mode.All`) or keys | D-pad / stick, A to buy | tap |
| Close | red X, cancel key, step off | B (verify), step off | red X, step off |

**Platform rules:**
- On mobile, keep the bar between the joystick (bottom-left) and the action buttons (bottom-right); if it does not fit,
  move the bar to a 2x3 grid at the right edge above the jump button (guess, test on a phone).
- Every on-screen glyph names its key: Monster Collection draws "confirm" with RT / R2 / mouse and "select" with
  RB / R1 / wheel beside the bar [yt:of8m4t0Mn8E f1]; Steal An Egg draws a key glyph over each side stack
  [ref:hud-budget.md (d)]. A button with no glyph is a cursor button and is not allowed.
- No clickable side-button column without a key glyph that focuses it [ref:formats/brainrot_sims.md §12 rule 11].
- The interact prompt is the only thing in the centre box. Monster Collection's "T 合成" sits there and nothing else
  [yt:of8m4t0Mn8E f3].
- Stream overlays in videos (live chat, "USE CODE" banners) are not island UI; do not count or copy them.

**World first** (what never goes into a menu): prices, rarity, rate, level, odds of the current pool (Monster
Collection's odds board "monster change in 0:30:19" stands in the world [yt:of8m4t0Mn8E f1]), event deadlines, the
rebirth multiplier, the leaderboard of the week (Player Reference board).

Final widget art comes from the owner (spec pack); text-only until then [ref:hud-native.md §9 point 6].

---

## 8. Build order and tests

1. **Native pass**: HUD Controller hides the combat HUD with a reason per `No`; one 1080p still [ref:hud-native.md §6].
2. **World labels + prompts + one step-on stall with a Pop-Up Dialog.** Test: a new player buys, collects and
   upgrades without any HUD except money.
3. **Input Triggers + bar (3 slots) + key hints.** Test with the mouse unplugged and on a pad: every slot reachable
   in <= 2 presses; hints show the pad glyph (if they show the keyboard key, see §11).
4. **First modal** (inventory or shop grid) with the five focus rules. Test on controller: opens with focus on X or
   the first card, D-pad moves at once, B / X / step-off all close, opening Fortnite's menu and coming back does not
   soft-lock.
5. **Carry and Event states.** Test: carrying shows <= 4 groups; one transient at a time.
6. **Mobile pass** on a phone: no UI under the thumbs, every bar action tappable, text >= 14 px, Safe Zone on.
7. **Screenshot review** (gate 9) with the 10-line checklist [ref:hud-budget.md (f)].
8. **Gate after launch (days 1-3):** the sim gate of [[systems/collection-sim]] §8 (D1 >= 40, >= 2.0 sessions a day).
   UI-specific check: watch 3 creator videos or own recordings on pad and phone; if a player opens a menu and leaves
   it by alt-tab or quits, or asks in chat how to close it, fix the close paths before adding content.

---

## 9. Money within Epic's rules

Same rules as [[systems/collection-sim]] §9. UI-specific:
- V-Bucks offers through Epic's **default storefront UI** first; a custom shop only for a hero slot [ref:hud-native.md §9].
- A purchase prompt opens only from a deliberate price button inside a menu the player opened; prompts opened as a
  side effect were closed in a median 1.7 s with zero sales [ref:simulator-design.md §3]. Direct prompts fall under
  rule 4.4.10.1 (2026-04-29) [ref:hud-native.md §9 point 7].
- No paid button on a luck spin or wheel (rule 4.4.15) and no paid tile in the steal flow [ref:roblox-method.md §6].
- No countdown on an offer (fake or restarting countdowns, pressure timers on purchases: group B, [ref:roblox-method.md §6 (f)]); earned currency never styled as real money [ref:simulator-design.md §5]; no red "!" badge on a paid slot (verify: not found in the references, kept as a house rule). The "NEW" badge of §2 is for index / upgrade slots only, never for a paid one.

---

## 10. Where the one new word goes

Not in the UI grammar. Players arrive knowing the sim layout from the leaders (bar bottom-centre, money bottom-left,
hints middle-left, stalls with one-word titles); a new control scheme costs the first minute. The theme goes into:
- the **art of the bar icons, stall props and world labels** (owner's art; never a leader's icons or fonts),
- the **one word on each stall** in the theme's voice ("HATCHERY" instead of "SHOP"),
- the **carry-state banner** (RUN!! is generic; an own word for the own verb).
Never copy a specific game's HUD art, layout proportions or menu frames 1:1 [ref:formats/brainrot_sims.md §12 (b) 5].

---

## 11. Open points

- Whether the leaders' key-hint lists are Input Trigger devices or a native widget fed another way: (guess) Input
  Trigger; confirm in a test island.
- The Input Trigger HUD hint showing the keyboard key on a controller [web:forum-input-trigger]: status in the
  current UEFN version not found.
- Which `ui_input_mode` values exist besides `All` and `None`, and whether `All` freezes movement or the camera on a
  pad: not documented [web:epic-widgets-interactable]; check the digest and test.
- Whether the B / cancel button closes a Verse modal by itself, and whether number keys select custom bar slots: not
  found.
- Fortnite's share of controller, mobile and PC players for sims: not found; plan for all three until measured.

**Web sources (opened 2026-12-03 unless marked snippet):**
- [web:epic-input-trigger] dev.epicgames.com/documentation/en-us/fortnite/using-input-trigger-devices-in-fortnite-creative
- [web:epic-custom-buttons] dev.epicgames.com/documentation/fortnite/custom-buttons-in-fortnite
- [web:epic-widgets-interactable] dev.epicgames.com/documentation/en-us/uefn/making-widgets-interactable-in-unreal-editor-for-fortnite
- [web:forum-focus-2] forums.unrealengine.com/t/verse-ui-controller-navigation-requires-an-initial-button-press-when-using-only-button-widgets/2689669
- [web:forum-focus-1] forums.unrealengine.com/t/verse-uis-huge-un-focus-problems-with-controllers/1686707 and .../toggling-visibility-of-verse-ui-buttons-soft-locks-controller/1994303 (snippets)
- [web:forum-spectate] forums.unrealengine.com/t/spectating-ui-buttons/2684560 (snippet)
- [web:forum-console] forums.unrealengine.com/t/issues-with-verse-ui-on-consoles/1957643 (snippet)
- [web:forum-button-loud] forums.unrealengine.com/t/bug-uefn-button-loud-controller-gamepad-buttons-completely-unresponsive-in-umg-widget-latest-uefn-version/2718056 (snippet)
- [web:forum-input-trigger] forums.unrealengine.com/t/input-trigger-device-controller-buttons-not-showing-on-hud/1798757 (snippet)
- [web:devforum-gamepad] Roblox DevForum: devforum.roblox.com/t/new-gamepad-ui-selection-apis/1791278 and .../ui-selection-between-screensurfacebillboardguis/2490753 (snippets: SelectionGroup + Stop keeps focus inside a modal; overlays block selection)
- [web:roblox-prompts] create.roblox.com/docs/ui/proximity-prompts (snippet: one prompt shows the right key for keyboard, gamepad and touch; HoldDuration) - the Roblox original of Fortnite's interact / hold prompt
- [web:sab-guides] allthings.how/how-the-money-loop-works-in-steal-a-brainrot-belt-base-and-tool-shop/ (snippet: the Roblox original's left button stack Shop / Rebirth / Index / Codes; cash tools sold at a physical stall by the belt)

---

## Verification (skeptic, 2026-12-03)

- **checked:** 15 island rows (players, D1, D7, sessions per day) re-run with `fn_platform.py island` on the epic snapshot: all match, no number changed. 11 strong claims checked: Input Trigger options (24-char HUD Description, Custom 1-12 list, Mobile Scale 1-10, Direct Placement) and Custom Buttons events and the `ShowVolume` example against Epic's pages; the focus bug FORT-1036603 (closed, working as intended, 2026-01-08) and the Is Focusable fix against the forum thread; 4 maps x 256 KB ([[fortnite-fit]] §2); Pop-Up Dialog 32 / 350 / 24; Billboard 150 / 512 conflict; rule 4.4.15 and 4.4.10.1; 1.7 s / zero-sales prompts; 6-8 offers and 3 s scan; hud-budget rules 2, 8, 9, 10, 11 (centre free, <= 10 slots, signs <= 15 %, one transient, <= 6 hints); Monster Collection frame f3 ("T 合成" in the centre) and f1 glyphs; STEAL THE SPRITE native HUD; "1 of 6 Fortnite sim leaders uses side buttons".
- **corrected:** (1) Eat the Ice Cream "6 groups / 10 items, touch HUD" -> 10 items, about 4 groups (the 6 groups belong to My Prison Cell). (2) Custom Buttons events are `OnHighlight` / `OnUnhighlight` / `OnClicked` (UI buttons use `OnClick`); both now named correctly. (3) Cite for "no countdown on an offer" moved to roblox-method §6 (f) group B; simulator-design §5 only backs the dark-pattern and real-money lines.
- **marked (verify):** `ui_input_mode.None` (Epic's page shows only `All`; not in the references); red "!" badge on a paid slot (no source, kept as house rule); B / cancel closing a Verse modal; number keys on custom bar slots; Input Trigger event names (already marked).
- **conflicts with gates, noted at the line:** settings toggles (#11) are an unasked extra -> only on request; "welcome back" dialog on join opens by itself -> now a toast; Pop-Up `Auto Display` flagged; retain threshold (30 / 1.8) differs from the launch gate (40 / 2.0). Sim HUD <= 8 groups, centre free (only interact prompt, modals only on player action), native first (HUD Controller, Pop-Up, HUD Message, Accolades before Verse), no paid steals / prize wheels / pressure timers: consistent with SKILL gates 4 and 7 and collection-sim §9.
- **not opened:** Epic's rule text (4.4.15, 4.4.10.1) beyond the references' own notes; forum snippets other than FORT-1036603; Roblox DevForum and Roblox prompt pages (snippets only, as the draft says).
- **trust:** high for numbers and device options; medium for Verse UI focus behaviour (forum reports, no Epic doc).
