# System blueprint: sim monetization (what a sim can sell inside Epic's rules, and what never)

> **Read when:** any offer, pass, VIP, boost, premium shop or "paid egg / crate" is pitched for a sim (collection,
> steal, grow, hatch, climb, tycoon, factory) - and again the day the gate after launch passes
> ([[systems/collection-sim]] §8 step 7), and every time Epic's moderation flags an offer. This file is the **build
> architecture of the money layer**: which offers exist, how entitlements flow, which device and Verse module carries
> each part, the price ladder, the tests and the rule check. Base, economy, steal, clocks and save core are in
> [[systems/collection-sim]] and are not repeated; per-type lines stay in each blueprint's §9 and link here.
>
> Status: written 2026-12-03 from the Epic API snapshot of 23-29 Nov 2026 [api], the v3 references, Epic's monetization
> pages (opened today), Roblox guides and 6 frames of a Fortnite leader's premium shop (January 2026, before rule
> 4.4.15 was enforced). Numbers tagged **(default)** are design starting values, not measured facts. Verse here is
> structure, not compiled code; names marked (verify in digest) were seen only on Epic's web pages, not in the
> references - check them against the project's Verse digest ([[verse-gotchas]]).
> Web keys: [web:iit] dev.epicgames.com/documentation/en-us/fortnite/in-island-transactions-overview-in-fortnite -
> [web:e-mon] .../guidelines-for-in-island-monetization-in-fortnite - [web:e-items] .../creating-items-and-offers-in-fortnite -
> [web:e-wheel] forums.unrealengine.com/t/update-to-fortnite-developer-rules-in-island-transactions-and-prize-wheels/2692650 -
> [web:kotaku] kotaku.com/fortnite-steal-the-brainrot-gambling-vbucks-2000658885 (12 Jan 2026) -
> [web:fw-sab] fandomwire.com/vip-roblox-steal-a-brainrot-all-benefits-explained (15 Dec 2025) -
> [web:bg-sab] buffget.com/news/steal-a-brainrot-game-pass-prices-robux-2026 (search summary; Robux reseller, low trust) -
> [web:gz-gag] gamezebo.com/walkthroughs/is-grow-a-garden-f2p-friendly (search summary, undated).

---

## 0. The one thing to understand first

**Monetization is not a sim type and does not retain.** It earns only on an island that already retains, and it can
only lose retention when it is built wrong. Same genre, same week, split at D1 >= 30 and >= 1.8 sessions a day [api]:

| | Steal / grow sims that retain | Steal / grow sims that do not |
|---|---|---|
| Islands (D1 / D7, sessions per player per day) | GROW THE BRAINROT 66/66, 3.80 - GO UP FOR BRAINROTS 59/54, 6.15 - Fight The Brainrot 61/47, 3.64 - MONSTER COLLECTION 63/50, 2.80 - STEAL THE BRAINROT 58/48, 3.98 - STEAL THE DINO 49/39, 3.06 - STEAL THE OIL TYCOON 49/41, 2.42 - Steal A Verity 46/30, 2.49 - Steal An Egg 46/32, 2.32 | Break The Egg 36/13, 1.76 - STEAL A SPRITE 27/16, 1.73 - Steal a Squishy 28/10, 1.59 - DETECT AND STEAL AN EGG 22/2, 1.58 - STEAL THE SPRITE! 15/5, 1.49 - Steal a Verity (2nd) 12/3, 1.26 - STEAL AN EGG [BRAINROTS] 12/3, 1.38 |
| Money visible in frames | "[VIP]" on the leaderboard, a VIP room sign, "Q OPEN PREMIUM SHOP" in the key hints, a premium stall in the hub [yt:2_WX7etjyyw f2,f3], [yt:D8FKZnvhTJ0 f3]; MONSTER COLLECTION: five permanent passes, no randomness [yt:dWKgZ3UxJos f3 via [[systems/pet-egg-hatch]] §9] | not measured; same genre tags, same stall shapes are cheap to copy |
| What differs | a base that earns, others' bases in reach, clocks at three horizons, 7.5-12 versions a week ([[systems/collection-sim]] §0, [[systems/sim-live-ops]] §0) | the shop and the HUD skeleton without the come-back layer |

Title words: "vip" in 98 titles, **none** with >= 1,000 players a day (best 118/day, D1 10); "steal" 19 titles at
>= 1,000, median D1 23; "grow" 1 (GROW, D1 66) [api words]. VIP is a perk inside a retaining sim, never a pitch.

STEAL THE BRAINROT sold a 4,900 V-Bucks "Lucky Rot" loot box and a 100 V-Bucks wheel spin at its 1.09M CCU peak in
January 2026 [web:kotaku]; Epic's rule 4.4.15 (enforced from 2026-01-20) has banned the wheel half since
[web:e-wheel]. The island kept D1 58 because of the loop, not the box. **Do not read the leaders' January shop as a
template**: frames of that time show a "???? SPIN / SPIN AVAILABLE" wheel next to the SHOP [yt:D8FKZnvhTJ0 f3].

**Economics that set the timing:** creators get 100 % of the V-Bucks value from 2026-01-09 through 2027-01-31, then the standard 50 % (the page does not
state the post-January rate itself; the "about 74 % / 37 % after store fees" conversion is **not on the page (verify)**);
paid monthly, starting 30 days after the period closes [web:iit]. A sim launched in December 2026 lives almost all its life in the 50 % era, so the
offer set is built for the long run, not for a January rush. Every sale is final; developers can request bulk returns
for up to 20 days [web:iit].

**One-sentence shape:** *"Sell time, room, looks and a door; the steal, the protection, the roll and the win stay free."*

---

## 1. System map

```
 HUB STALL "PREMIUM" ──step-on / key hint──> STOREFRONT (Epic default UI) ──BuyOffer──> EPIC (owns the entitlement)
                                                                                         │
 JOIN ──GetPurchasedEntitlements──> ENTITLEMENT STATE <──GetEntitlementChangedEvent───────┘
                                        │
            ┌───────────────┬───────────┼──────────────┬─────────────────┬──────────────────┐
            v               v           v              v                 v                  v
      PASSES (durable)  BOOSTS (consumable)  ROOM (slots, storage)  LOOKS (cosmetics)  VIP (tag, lounge door)
      x2 cash, auto-collect  ConsumeEntitlement -> timer   ->sim_base    -> own base/pedestals  -> leaderboard, teleporter
            └───────────────┴──────> sim_economy multipliers (capped) <──── FREE PATH (codes, events, daily)
 RESTRICTION CHECK (RestrictPaidRandomItems, RestrictDirectPromptsToPurchase) gates every offer before it is shown
```

| # | System | Player-facing job | Must exist at launch? |
|---|---|---|---|
| 1 | Save fields for money state | boost time left, chosen looks | yes, reserved in the profile (empty) |
| 2 | Entitlement catalogue | what can be bought | no - after the gate after launch |
| 3 | Storefront + premium stall | one place to look, never pushed | no - after the gate |
| 4 | Durable passes | x2 cash, auto-collect, longer offline cap | after the gate |
| 5 | Room | + base slots, + storage (more hours, never instant fill) | after the gate |
| 6 | Timed boosts (consumable) | x2 cash for 30 min of play | after the gate |
| 7 | Looks | pedestal skins, base themes, nameplate frame, supporter badge | after the gate (first cosmetic row) |
| 8 | VIP | tag + lounge door + small cash bonus | after the gate |
| 9 | Free path parity | every paid effect also exists free for a while (codes, events, daily) | yes - it already exists in [[systems/collection-sim]] §1 rows 13-16 |
| 10 | Restriction gate | restricted players never see paid random items or direct prompts | with the first offer |
| 11 | Paid random items | crates / mystery packs | **default: never**; if ever, only with section 9's disclosure |

---

## 2. Data model and save budget

**Epic owns the truth.** Purchases live in Epic's entitlement store; the island reads them on join
(`GetPurchasedEntitlements`) and reacts to `GetEntitlementChangedEvent`, not to the success of the buy call
[web:e-items] (verify in digest). Never mirror "owns x2 pass" into a weak_map as the source of truth: a rollback of the
island may reset saves and an entitlement does not (verify: not stated in fortnite-fit.md; test it, section 8 step 4).

What the island stores is only **runtime state** the entitlement cannot hold - in the third of the four persistent maps
(256 KB per player per map), so a money bug cannot corrupt progress ([[systems/collection-sim]] §2):

```verse
# Structure sketch - entitlement names from Epic's "Creating Items and Offers" page (verify in digest).
sim_entitlement := class<abstract><castable>(entitlement){}        # base for ALL island entitlements

cash_x2_pass := class<concrete>(sim_entitlement):                  # durable: Consumable false, MaxCount 1
    ConsequentialToGameplay := true                                 # doubles income -> must be flagged
cash_x2_30min := class<concrete>(sim_entitlement):                 # consumable, used on demand
    Consumable := true
    MaxCount := 99                                                  # (default); Epic max 10,000,000
    ConsequentialToGameplay := true
pedestal_gold := class<concrete>(sim_entitlement){}                 # cosmetic only: no flag
# Name, Description, ShortDescription, Icon are required on every entitlement and offer;
# offers: class(entitlement_offer) with EntitlementType + Price; bundles: class(bundle_offer).

sim_money<public> := class<final><persistable>:                    # map 3: money runtime state
    Version<public>:int = 1
    BoostSecondsLeft<public>:int = 0     # play-time seconds of x2 cash left (paused offline)
    BoostsUsed<public>:int = 0           # audit counter next to Epic's ConsumeEntitlement record
    PedestalSkin<public>:int = 0         # chosen look id; ownership is checked against Epic on join
    BaseTheme<public>:int = 0
    ShowVipTag<public>:logic = true      # VIP can hide the tag
```

Rules:
- Reserve map 3 and its `Version` **at launch**, empty, so the monetization update needs no migration of maps 1-2.
- `ConsumeEntitlement` is called the moment a boost is activated, so Epic keeps the support record [web:e-mon]
  (verify in digest); the island then writes `BoostSecondsLeft`.
- Durable entitlements: `MaxCount` must be 1; a second tier of the same perk is a **second entitlement**
  (`slots_plus4_a`, `slots_plus4_b`) [web:e-items].
- A chosen look whose entitlement is missing on join falls back to the default look silently - never a prompt.
- Budget: < 1 KB per player.

---

## 3. Which device or module carries each system

| System | Carried by | Verse needed for | Lesson / limit |
|---|---|---|---|
| Catalogue | **In-Island Transactions device**; its "Entitlement Catalog" appears in the editor once the Verse items exist [web:iit] | entitlement and offer classes (`sim_offers`) | names <= 50 chars, description <= 500, short <= 100; 50-5,000 V in steps of 50; <= 100 entitlements per offer; nesting <= 5 [web:e-items]; changing an offer needs a republish [web:iit] |
| Storefront | Epic's default storefront (`ShowOffersDialog`, verify in digest) opened from a stall | which offers to list for this player | default UI first; custom shop only for a hero slot; players scan ~3 s, cut below 6-8 offers [ref:hud-native.md §9] |
| Premium stall | a hub stall: Trigger on step-on + key hint "OPEN PREMIUM SHOP" (Fortnite's key-hint list; one of the <= 6 custom actions of the sim HUD, [[systems/collection-sim]] §7) | open the storefront | STB's shape: stall + "Q OPEN PREMIUM SHOP" [yt:2_WX7etjyyw f2]; never a HUD button, never auto-open |
| Durable passes | entitlement state -> `sim_economy` multiplier table | multiplier cap (section 5) | flag `ConsequentialToGameplay` [web:e-mon] |
| Boosts | hotbar item "Cash x2" (only when owned) + boost grid timer bottom-right | consume, count down in play time | the boost grid already exists in the sim HUD [ref:hud-budget.md row 11] |
| Room | `sim_base` slot cap / storage cap | apply on join and on change | storage = more hours, never "fill now" |
| Looks | prop swap on own pedestals; VFX Spawner (pre-placed) for a base glow | which prop / material per id | no names from Epic's Item Shop list (section 9) |
| VIP lounge | a room off the hub, glass wall, in view; **Teleporter** pad that only sends entitled players (verify in digest), Barrier as the visual door | entitlement check on the pad | nothing inside that free players need: no rarer spawn, no better table ([[systems/climb-height-sim]] §9) |
| VIP tag | leaderboard widget prefix "[VIP]" (custom leaderboard) | `ShowVipTag` | STB shows "(VIP)" in its leaderboard row [yt:2_WX7etjyyw f2] |
| Restriction gate | - | `RestrictPaidRandomItems[Player]`, `RestrictDirectPromptsToPurchase[Player]` (verify in digest) [web:e-items] | checked before any listing or prompt |
| Purchase feedback | HUD Message toast "Cash x2 active - 30:00"; Audio Player | on entitlement change | Fortnite already shows "Purchase Cancelled" natively [yt:2_WX7etjyyw f2]; no second dialog |

---

## 4. Verse modules (additions to [[systems/collection-sim]] §4)

| Module | Owns | Listens to | Writes |
|---|---|---|---|
| `sim_offers` | entitlement + offer + bundle classes (data only) | - | - (each money update = rows here + republish) |
| `sim_store` | which offers a player sees, opening the storefront, restriction checks | premium stall trigger, hotbar | - |
| `sim_entitlements` | join validation (spawned per player), owned set per player | player join, `GetEntitlementChangedEvent` | effect flags to economy / base / looks / vip |
| `sim_boosts` | activation, `ConsumeEntitlement`, play-time countdown, stacking cap | hotbar "Cash x2", the 1 s economy loop | MoneyMap.BoostSecondsLeft |
| `sim_looks` | look ids -> props / materials on the own base | entitlement set, look picker at the base | MoneyMap.PedestalSkin, BaseTheme |
| `sim_vip` | lounge door, tag, VIP cash bonus | entitlement set, teleporter pad | MoneyMap.ShowVipTag |

`sim_economy` gets one input: a **paid multiplier** term, summed and capped (section 5). No module may open a purchase
dialog except `sim_store`, and `sim_store` only on a player action.

---

## 5. Numbers and curves (start values to tune)

**Reference points (seen, not ours):**

| Game | Offer | Price | Source |
|---|---|---|---|
| MONSTER COLLECTION (Fortnite, retains 63/50) | coins x2 / auto-collect / fixed item pack / drop rate x2 / welcome-back x2 | 250 / 100 / 150 / 400 / 200 V | [yt:dWKgZ3UxJos f3] via [[systems/pet-egg-hatch]] §9 |
| STEAL THE BRAINROT (Jan 2026) | "Lucky Rot" loot box; wheel spin | 4,900 V; 100 V | [web:kotaku] - both now off-limits for us |
| STEAL THE BRAINROT (Jan 2026) | vault: "Store up to 10 ... before rebirth" | price not seen | [yt:D8FKZnvhTJ0 f1] |
| GO UP FOR BRAINROTS | "Respawn \| V 100" on death | 100 V | [yt:KpRZZYzsZ2k f3] via [[systems/climb-height-sim]] §9 - never |
| Steal a Brainrot (Roblox) | VIP: +0.5x cash, [VIP] chat tag, +10 s base lock; 2x Money | 499 R$; 119 R$ (Dec 2025) - 375 / 299 R$ (Nov 2026 catalogue snapshot) | [web:fw-sab], [web:bg-sab] |
| Grow a Garden (Roblox) | seed packs, pet / egg slots, instant restock, seed gifting for Robux | not given | [web:gz-gag] |

**Our offer set (all (default)):**

| Offer | Type | Price | Flag | Why this and not more |
|---|---|---|---|---|
| Cash x2 forever | durable | 400 V | Consequential | time, the Roblox staple; MONSTER COLLECTION sells it at 250 |
| Cash x2, 30 min of play | consumable | 100 V; 3-pack bundle 250 V | Consequential | duration in the name and description (Epic asks for the gameplay value in the description [web:e-mon]; a "state the duration" rule is (verify)) |
| Auto-collect | durable | 150 V | Consequential | removes a walk, not a decision |
| Offline cap 8 h -> 16 h | durable | 200 V | Consequential | more hours, not instant fill |
| Base slots +4 (tier a, tier b) | durable x2 | 250 V each | Consequential | room; free slot upgrades still reach 32 ([[systems/collection-sim]] §5) |
| VIP | durable | 500 V | Consequential | tag + lounge + +0.5x cash; **without** extra lock time |
| Pedestal skins / base themes | durable | 100-300 V | none (cosmetic) | looks others see on your base |
| Supporter badge | durable | 100 V | none | Epic names it as an allowed cosmetic [web:e-mon] |

- **Paid multiplier cap:** paid terms add, not multiply: 1 + 1 (x2 pass) + 1 (x2 boost) + 0.5 (VIP) = **3.5x max**
  (default). Rebirth gives +50 % each ([[systems/collection-sim]] §5), so a free player passes the paid cap after ~5
  rebirths - money buys a head start, never the top of the board.
- **Boost stacking:** a second boost extends the timer; at most 4 h stored (default); it counts **play time only** and
  says so ("30 min of play").
- **Own price ceiling:** no single offer above 1,000 V (default) even though Epic allows 5,000; no 4,900 V boxes.
- **Free parity:** codes and events give "Cash x2 for 15 min" weekly ([[systems/sim-live-ops]]); the daily gift can
  be a 10-min boost. A paid effect is always something a free player also sees and uses sometimes.
- **Revenue model:** daily revenue = daily players x payer share x spend per payer x 0.37 (after 2027-01-31; 0.37 is our own after-fee estimate, (verify) in the Creator Portal). Payer
  share on Fortnite sims is not known (guess 1-3 %); measure it in the Creator Portal, do not plan on it.

---

> Skeptic note: the lounge, looks, badge and VIP are **extras** - SKILL.md says no unasked extras: build only rows the owner asked for; "one line on monetization (group A)" is the default deliverable.

## 6. First 60 s / first 10 min / first sessions (what money does - mostly nothing)

| Time | Money's beat | Must not happen |
|---|---|---|
| 0-60 s | nothing; the VIP lounge is visible across the hub as a lit glass room, closed | any dialog, offer, starter pack on first load [ref:roblox-method.md P16] |
| 1-10 min | the PREMIUM stall is one stall among SHOP / UPGRADES / REBIRTH, one word on its awning; key hint only near it | stall opening on walk-by; red "!" badge; offer when a price turns red [ref:simulator-design.md §3] |
| 10-30 min | a player who steps on PREMIUM sees <= 8 offers with prices, names that say the function | countdown, "x15 value", fake "was 800 V" |
| first rebirth (~35-50 min) | rebirth stall shows the multiplier only | "keep your creatures for 199 V" at the rebirth confirm (prompt at a loss) |
| session 2+ | welcome-back dialog shows offline earnings only | an offer inside the welcome-back or a "double your offline cash" button there |
| after a steal against you | the lock and shield work, free | any paid lock, paid shield, paid recovery, paid revenge |
| event / weekly show | everyone gets the server boost | paid entry, paid show luck, offers during the countdown ([[systems/sim-live-ops]] §9) |

---

## 7. Screen and world

HUD: no new group. Owned boosts appear in the existing boost grid bottom-right (icon + mm:ss); "[VIP]" appears inside
the leaderboard row; the hotbar gets a "Cash x2" slot (inside the <= 10 slots, bottom-centre; centre stays free) only when the player owns unused boosts [ref:hud-budget.md].
No shop button on the HUD, no V-Bucks counter, no offer banner - ever.

World: one PREMIUM stall in the hub (Epic default storefront behind it); the VIP lounge with glass wall next to the
plaza, never pulling people out of the crowd ([[systems/social-hub]] §9); looks show on the owner's base where
others walk past. If a paid random item ever exists, its odds board stands at the stall and repeats the description
(section 9). Earned cash is never styled like V-Bucks (no V icon, no V-Bucks blue) [ref:simulator-design.md §5].

---

## 8. Build order and tests

1. **At launch:** nothing sold. Map 3 reserved with `Version`; HUD already has the boost grid; free boosts from codes
   work through the same `sim_boosts` path (so the paid path is tested by free players first).
2. **Gate after launch passes** (days 1-3: D1 >= 40 and >= 2.0 sessions a day, [[systems/collection-sim]] §8). Not passed:
   no shop; fix the come-back layer.
3. **Build on a private version:** `sim_offers`, `sim_store`, `sim_entitlements`, starting from Epic's In-Island
   Transactions device template's Marketplace module [web:e-items]. Set the IARC questionnaire to "Digital Purchases"
   [web:iit]; creator 18+ and enrolled in the Developer Program [web:iit].
4. **Tests (each a pass / fail line):**
   - rejoin, rollback of the island version: owned passes still apply (read from Epic, not from the save);
   - a boost is consumed exactly once per activation; `BoostSecondsLeft` pauses on leave and resumes on join;
   - paid multiplier never exceeds the cap with every offer owned;
   - a restricted player sees no paid random item and gets no direct prompt;
   - no code path opens a dialog except the stall / hotbar action (grep for the storefront call);
   - VIP lounge: nothing inside is needed to progress; a non-VIP gets the same spawn tables;
   - nothing bought can be stolen, dropped, traded or lost on death or rebirth;
   - every offer text passes the word check in section 9.
5. **Publish with offers; second gate one week later:** D1 and sessions a day within 2 points / 0.1 of the week before
   the shop. Worse: remove the newest offer first.
6. **Ongoing:** one money row per update at most; stop transactions **20 days before** any permanent unpublish, or the
   last 20 days are refunded [web:iit].

---

## 9. Money within Epic's rules (the check list)

| Verdict | Offer | Rule / reason |
|---|---|---|
| fine | time (x2 cash for a stated duration, permanent x2), room (slots, storage hours), auto-collect | flag `ConsequentialToGameplay`; timed perks state the duration [web:e-mon] |
| fine | cosmetics in categories the Item Shop does not sell: pedestal skins, base themes, hats-on-creatures, a supporter badge | [web:e-mon] |
| fine | VIP as tag + lounge + small cash bonus; a paid area flagged `PaidArea` | [web:e-mon]; lounge holds nothing others need |
| fine, island-only | an island pass / progression that clearly applies only to this island | [web:e-mon]; never call it "Battle Pass" |
| check first | a "vault" that keeps N creatures through rebirth (STB sells one [yt:D8FKZnvhTJ0 f1]) | buys out the rebirth cost = close to the win; default: no ([[systems/throw-launch-distance]] §9) |
| check first | paid skips of a single wait, paid server-wide boosts, paid streak recovery | [ref:simulator-design.md §5] |
| disclosure only (**conflict**: [[systems/collection-sim]] §1 row 19 says "sell ... luck" and §9 / brainrot_sims.md warn paid luck near a wheel touches 4.4.15; a luck boost is allowed only with odds and never next to a wheel, default here: do not sell) | paid random items: crates, mystery packs, **luck boosts** | odds per item, numeric, visible before purchase; `PaidRandomItem` flag, `RestrictPaidRandomItems` for keys / boxes; restriction API keeps them from ineligible players [web:e-mon]; "blocked in some regions / parents can switch off" is **not on the page read (verify)**. Default: do not sell; sell fixed bundles |
| never | anything that touches a prize wheel: spins, extra spins, wheel luck, items that buy spins | rule 4.4.15, from 2026-01-20 [web:e-wheel]; a free wheel is the limit |
| never | the steal, steal speed, lock time, shields, recovery of stolen creatures, a paid respawn that keeps the carry | paid harm / protection [ref:roblox-method.md §6]; this is where Roblox's VIP (+10 s lock [web:fw-sab]) and GO UP's "Respawn V 100" go wrong |
| never | outfits or anything that changes the character's look, emotes, cars / trucks / buses, a tip with no reward | [web:e-mon] |
| never | Item Shop words in offer names: Aura, Backbling, Contrail, Drift Trail, Emoticon, Glider, Harvesting Tool, Pickaxe, Jam Track, Kicks, Sidekick, Spray, Wrap, Outfit, Emote; "XP", "Experience", "Battle Pass" | [web:e-mon]; "trail" for a creature effect is risky - call it "Sparkle Path" |
| never | prompts at a shortfall, loss, death or full storage; prompts as a side effect (closed in 1.7 s, zero sales); direct prompts to minors where restricted | [ref:simulator-design.md §3, §5], rule 4.4.10.1 [ref:hud-native.md §9 point 7] |
| never | offer countdowns, restarting timers, fake discounts, invented "value" | [ref:roblox-method.md §6] |
| never | gifting purchases between players; rewards for likes or favourites; XP for AFK time | gifting not allowed [web:iit]; [ref:simulator-design.md §5]; [ref:fortnite-fit.md §5] |

When Epic flags an offer, **change the item, not only its label** (the owner's "pass while keeping revenue"
[ref:owner-preferences.md]): turn a luck boost into a cash boost, a crate into a fixed bundle, a paid lock into a
cosmetic. A renamed but unchanged item fails the next review and risks the island.

---

## 10. Where the one new word goes

The money layer has no verb of its own; it borrows the island's word. Offers are named in the island's own nouns
and show the island's own creatures and base ("Golden Pedestal", "Keeper Lounge", "Cash x2 - 30 min of play"), never
a leader's names ("Lucky Rot", "Admin Abuse") or art. VIP's lounge is themed like the island's rarest tier
(owner's rule: common normal, rare glowing, rarest galaxy, [[systems/collection-sim]] §5). Same shape as the leaders,
own content - never a 1:1 copy of any shop.

---

## 11. Open points

- Verse names `entitlement`, `entitlement_offer`, `bundle_offer`, `GetPurchasedEntitlements` (tuple layout not
  documented; skeptic: names seen on Epic's page 2026-12-03), `ConsumeEntitlement`, `GrantEntitlement`, `GetEntitlementChangedEvent`, `BuyOffer`, `ShowOffersDialog`,
  `RestrictPaidRandomItems`, `RestrictDirectPromptsToPurchase` come from Epic's web page only - verify in digest.
- How purchases are tested before publish (sandbox or private-version purchases) was not found on the pages read.
- The Fortnite Developer Rules text is behind a login: only 4.4.15 was read verbatim; 4.4.10.1 is from a change-log snippet.
- Whether a play-time boost or a wall-clock boost reviews better: both meet "state the duration"; play time chosen as default.
- Per-player gating of a Teleporter / Barrier for the VIP lounge: not verified.
- What the leaders sell **after** 4.4.15 (frames here are January 2026); payer share on Fortnite sims: unknown.
- Second tier as a second entitlement and the exact `ConsequentialToGameplay` omission rule (Epic: may be omitted when a free unconditional alternative gives the same advantage) were not weighed here; we flag anyway.
- Whether a rebirth "vault" passes review: open; default is not to sell it.

---

## Verification (skeptic, 2026-12-03)

- **checked:** 19 island rows re-run through fn_platform.py (all matched the snapshot: D1, D7, sessions per player per day for all 16 named islands incl. the 2nd Verity and the two STEAL AN EGG [BRAINROTS] / STEAL A SPRITE variants resolved to the emoji-titled codes 9212-3125-2859 and 2558-8943-1061); title-word table (vip 98 / 0 at >= 1,000; steal 19, median D1 23; grow 1, D1 66) via `words`; 12 strong claims: persistence 4 maps x 256 KB (fortnite-fit.md, collection-sim.md), Epic limits (50/500/100 chars, 50-5,000 V in steps of 50, 100 per offer, nesting 5, MaxCount 10,000,000, MaxCount 1 when not consumable), 11 Verse/device names (all present on Epic's items page), Item Shop word list, supporter badge, outfits/emotes/vehicles never, Battle Pass / XP wording, PaidRandomItem odds incl. luck boosts, ConsumeEntitlement support record, 20-day unpublish / bulk-return window, IARC "Digital Purchases", 18+, no gifting, rule 4.4.15 and 4.4.10.1 (references); consistency with collection-sim.md (HUD <= 8 groups, centre free, hotbar <= 10, gate D1 >= 40 / 2.0, rebirth +50 %, slots to 32, 8 h offline cap) and SKILL.md gates.
- **corrected:** revenue share text (page: 100 % 2026-01-09 to 2027-01-31, standard 50 %; the 74 % / 37 % conversion is not on the page); rollback claim no longer attributed to fortnite-fit.md; "blocked in some regions / parents switch off" removed as sourced; "state the duration" softened; conflict noted at the luck-boost row against collection-sim row 19; key-hint and hotbar budgets noted; unasked-extras note added. No island number was wrong.
- **marked (verify):** 74 % / 37 % and the 0.37 factor; rollback resets saves; regional / parental blocking; "state the duration" as a rule; second tier as second entitlement; Teleporter / Barrier per-player gating; Roblox prices (reseller summaries, low trust), Grow a Garden facts; 4.4.10.1 (only a change-log snippet); Fortnite Developer Rules text itself (login wall).
- **trust:** medium-high - platform numbers and Epic API/limits confirmed; money figures and Roblox facts are design defaults or low-trust sources.
