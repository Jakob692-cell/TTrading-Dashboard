# Reveal choreography - exact opening and big-pull timelines

> **Read when:** anything is opened or pulled: egg hatch, geode crack, chest, lucky block, card pack, roll / "Ziehen",
> a rare unit walking out on a steal-sim lane, a delayed secret-egg wake. Read it for every R4 hatch / reveal answer,
> for every "die Animationen beim Öffnen / Ziehen sind nicht genau" and before an agent builds a stand. **This file is
> the one source for reveal timing, keys, sounds, VFX and HUD lines.** [[game-feel-rules]] §3 owns the caps (the
> owner-approved rule, repeated in §1 below); [[object-design]] §3 owns the look of each tier (colour, size, material);
> [[juice-and-animation]] owns every other moment. Other files carry a pointer and the key numbers only.
>
> **Status:** 2026-12-04, built from `reveal/research_refs.md` (leader timing study), `reveal/research_api.md` (the
> UEFN API, every item CONFIRMED or UNCONFIRMED against Epic's docs) and `reveal/audit.md` (26 contradictions in v3).
> **No leader reveal was measured from a video** (YouTube storyboards were blocked, see §7). So every millisecond here
> is an exact **(default)**: one value, summed and inside the caps, to be checked with §6 on a 60 fps capture and
> tuned with the knobs of §6.3. Revised the same day after a review round (`reveal/CHANGES.md`): class C unlocks at
> 1,350 ms (120 ms latency budget), S climbs end at the real label, truth steps glow 4 in every class. Revised again
after a rendered preview (`reveal/render_notes.md`, CHANGES "Render round"): shell and half tilt signs written out
(outward), the egg regrows only after the creature has left (next open `T_free` + 620 / C, S + 820), the slot pop has
its numbers, shell pieces and geode halves keep the truth colour, B looks left-right instead of a 300 ms whip (B
`T_free` 1,300), one emissive curve with a white-hot lock flash, S clearance + viewing distance for every container. Sourced pieces are tagged: [CODE] = published Roblox hatch code, [STATED] = written in
> a source, [API] = Epic's Verse reference, [owner] = his taste or rule, (calc) = arithmetic.

---

## 0. Conventions (read once)

**Clock.** `t` = server milliseconds after the trigger: the press (egg, chest, lucky block, roll), the final pickaxe
hit (geode), the timer end (delayed wake) or the unit's appearance (lane; the tell runs at negative t). Verse starts
about one round trip after the player's press, so the eye sees everything at **t + 50-120 ms** (UNCONFIRMED inference,
[API] §6). **Latency budget = 120 ms: every timeline puts its cap point at least 120 ms before its cap** (cap point
+ 120 <= cap), so a stopwatch from the real press stays inside the caps of [[game-feel-rules]] §3 up to ~120 ms of
press-to-eye delay. **Cap point** (one definition, also in [[game-feel-rules]] §3): the end of the creature's pop
(A, B) or the end of its peak hold / showcase (C, S); the hop, the B look and the walk come after and are not
counted. Lanes have no press: there the clock starts at the tell (§2.5).

**Reveal class** (one class decides the whole timeline; this replaces "tier by label or by odds"):

| Class | Who | Cap (press -> cap point) [owner] | `T_free` here (server) |
|---|---|---|---|
| **A** | Common, Uncommon | <= 1.0 s | 800 ms or less |
| **B** | Rare, Epic | <= 1.5 s | 1,300 ms or less |
| **C** | Legendary, Mythic, and a "Secret" / "Exotic" label whose odds are better than 1 in 10,000 (e.g. the Star Geode's 0.5 % Secret = class C with the secret colour as its last climb step) | <= 1.5 s | 1,350 ms |
| **S** | every result whose odds at roll time are 1 in 10,000 or rarer, whatever its label; the climb ends at the **real label** (a Mythic at 1 in 12,500 climbs to Mythic, never to Secret) | 2.5-3.0 s | 2,800 ms |

Mapping rules: eggs, geodes, chests, lucky blocks and lanes use the **label**, and odds of 1 in 10,000 or rarer
promote to S. Roll sims use **1 in N** at the player's luck: N < 100 = A (segments Common < 10, Uncommon 10-99),
100-999 = B (Rare 100-499, Epic 500-999), 1,000-9,999 = C (Legendary 1,000-4,999, Mythic 5,000-9,999), N >= 10,000 =
S (Secret). On the 14-step ladder of [[systems/rng-roll]] §5: steps 1-5 (2 ... 50) = A, 6-7 (150, 500) = B, 8-9
(2,000, 8,000) = C, 10-14 (30K ... 5M) = S. Pity grants keep the class of what they grant.

**Tier index** (used in tables, materials and code): 0 Common #B4B9C2, 1 Uncommon #5DD43B, 2 Rare #2E9BFF, 3 Epic
#B14CF0, 4 Legendary #F7931E, 5 Mythic #FFD23A + gold galaxy layer (`Galaxy` 1), 6 Secret #6FF0FF + cyan hue-cycle
galaxy (`Galaxy` 2) ([[object-design]] §3 family (a): Mythic gold and Legendary orange merge on phones, so Mythic
always gets the galaxy channel; a map on family (b) swaps the hex only).

**Tier pitch map** (one map for every container, major pentatonic): Common -5, Uncommon -3, Rare 0, Epic +2,
Legendary +4, Mythic +7, Secret +12 semitones = Playback Speed 0.749, 0.841, 1.000, 1.122, 1.260, 1.498, 2.000 (calc,
2^(n/12)). Egg, geode, chest and lane climbs start at Rare, so they use 0 ... +12; the roll ladder uses all seven.

**Delta notation** (the exact values to pass to `keyframe_delta`, [API] §2):
- `L(x,y,z)` = `DeltaLocation` in cm, **world** axes, added to the end of the previous key.
- `R(yaw,pitch,roll)` = `DeltaRotation := MakeRotationFromYawPitchRollDegrees(yaw, pitch, roll)`; `R0` = `IdentityRotation()`.
  Keys chain, so wobble deltas are the step from the last angle, not the angle. **Every key < 180 deg**; a 360 deg
  turn = 3 keys of 120 deg (UNCONFIRMED inference + forum report, research_api §2; §6.2 test 2).
- `S×(k)` / `S×(x,y,z)` = `DeltaScale`, **multiplicative** on the previous key's end: next = target / previous
  (calc); never 0, the smallest scale used is 0.05 [API]. `S×1` = `vector3{X:=1.0,Y:=1.0,Z:=1.0}`.
- Interp: `Lin`, `In`, `Out`, `InOut` = `InterpolationTypes.Linear / EaseIn / EaseOut / EaseInOut` [API];
  `Back` = `cubic_bezier_parameters{X0:=0.34, Y0:=1.56, X1:=0.64, Y1:=1.0}` (about 10 % overshoot inside the key;
  if the build rejects Y0 > 1, use `Out`); `Quick` = `cubic_bezier_parameters{X0:=0.0, Y0:=0.0, X1:=0.2, Y1:=1.0}`.

**Placement rules that make the deltas valid.** Every animated reveal prop: animatable, **movable** `creative_prop`
(owner gotcha: static props hang `MoveTo`; check once that the animation runs on the chosen prop type), "Register with
Structural Grid" **off** (else the controller is `InvalidObject` [API]), **collision off** in its settings for
`Reveal`, `Shell1-4`, `HalfL/R`, `Unit` and multi-open eggs (they grow or fly where the opener stands; `Show()` "enables
its collisions" [API], so VERIFY with §6.2 test 10 that the editor setting survives `Show()`), pivot at the bottom
centre (lid: at the hinge; geode half: at its bottom outer edge; UNCONFIRMED, standard UE), placed at **yaw 0** with
its front facing world **+X** and the player approaching from +X. Then side wobble = roll, a lid opens with +pitch, a turn = yaw.
**Expected signs** (calc from UE's FRotator rotation matrix: at yaw 0 / pitch 0 the rotated top axis is (0, sin R,
cos R), at roll 0 / yaw 0 it is (-sin P, 0, cos P); VERIFY once with §6.2 test 3): **+roll tips the top toward +Y**
(the player's left as he faces the prop from +X), **+pitch tips the top toward -X** (away from the player), **+yaw
turns the front from +X toward +Y**. So a piece on the +Y side tips outward with +roll, a piece on the +X side with
-pitch (K-shell 1, K-half). If a stand must face another way,
rotate the whole stand layout but keep the animated props at yaw 0, or run test 3 of §6.2 first (rotation deltas may
be applied in the prop's own frame; not confirmed either way).

**Server events vs keys.** Show / Hide, `SetMaterial` / parameter sets, `Play()`, `Restart()`, HUD `Show` are server
events on a tick of about 33 ms (30 / s measured 2023, ~60 / s reported 2025, UNCONFIRMED). Rows below keep server
events either in the same tick or **>= 50 ms apart**; everything finer lives inside keyframes, which the client
interpolates [API] §6. Times of a server event mean "fire at this ms"; jitter is up to one tick.

**Three behaviours the whole design rests on (UNCONFIRMED, research_api §1-2; test before building, §6.2 tests 7-9):**
(1) a finished OneShot leaves the prop at its end transform and the next `SetAnimation` chains from there; (2) a key
list plays on a hidden prop (the pre-arm to 0.05 and the regrow pre-arm run while hidden); (3) `TeleportTo[Position,
Rotation]` keeps the prop's scale and aborts nothing that has already finished. The template avoids replacing a
running list: one key list per prop per beat (pop + showcase in one list), and it waits for `MovementCompleteEvent`
before the next list on the same prop (§5).

---

## 1. The grammar of a premium pull

Every opening and pull runs the same seven beats. Rarity buys **extra beats and longer beats, never faster ones**;
the low tiers get a crisp, short version so the loop can repeat hundreds of times.

| Beat | What happens (in the world, never in the screen centre) | A | B | C | S |
|---|---|---|---|---|---|
| 1 Anticipation | lift, then an accelerating wobble / rattle / spin; one click per extreme; half-period shrinks to ~0.45x [CODE: 110 -> 47 ms and 225 -> 100 ms in two Roblox hatch codes] | 0-420 | 0-630 | 0-750 | 0-1,400 |
| 2 Truthful tell | the object's tier light shows the real tier: B shows it at once, C and S **climb upward** through the tiers on the last wobble extremes and stop at the truth (Glow 4 on every truth step, Glow 3 on lower steps), one pitch step per colour | none | 515 | climb, truth at 650 | climb, truth at 1,340 |
| 3 Hold | the object stops; for C and S nothing new sounds (the silence before the burst) | - | 630-730 | 750-950 silent | 1,400-1,700 silent |
| 4 Burst | shell / lid / halves / block open, one placed burst, crack sound, tier stinger | 420 | 730 | 950 | 1,700 |
| 5 Showcase | the creature pops (0.05 -> overshoot -> size), A hops, B looks left and right (face always toward the player), C holds at 1.3x, S holds + turns | 420-800 | 730-1,300 | 950-1,350 | 1,700-2,800 |
| 6 Social | B: my top-centre line; C / S: + server line to everyone else, accolade | - | own line | + server line | + server line, Large accolade |
| 7 Settle | showcase over (`T_free`), C / S settle from 1.3x to size, the creature walks to its slot (its slot prop pops), **then** the egg regrows on the empty plinth and the stand takes the next open | 800 (next open 1,420) | 1,300 (1,920) | 1,350 (2,170) | 2,800 (3,620) |

Times = egg hatch (§2.1); the other containers keep the beats and change the object.

**Honesty rules (binding).**
1. **The roll happens first and is saved first.** The tell may only show what the roll already decided. Nothing is
   animated before the result is committed ([[juice-and-animation]] §2.0 "juice never blocks the economy").
2. **Climbs only go up and stop at the truth.** Never show a tier above the result, never show a tier and take it
   back [web:clark09 in [[juice-and-animation]]], never let a lower tier "linger" as if it might still upgrade
   (no extra pulse, no extra wait on the last step; the hold length depends on the class, which is already shown).
3. **No near-miss decoration.** No reel or strip that shows better results passing or stopping next to the marker,
   no dice face of a better tier flashing during a tumble. Near-misses raise the urge to play on more than wins do
   [STATED: Larche, Musielak, Dixon, secondary source]; rarer loot raises arousal and the urge to open more [STATED:
   Larche et al. 2021]. Fortnite's rules ban casino-style play ([[systems/rng-roll]] §7). §2.4 is the honest
   replacement for a reel.
4. **No tap-to-upgrade on anything bought.** The pickaxe hits of §2.2 are honest because they only reveal (each hit
   shows at most the tier already rolled); a paid "tap to raise the tier" mini-game reads as skill to kids. **No paid
   eggs by default** ([[systems/pet-egg-hatch]] §9, [[systems/sim-monetization]] §9); if one is ever sold: odds per item
   before purchase, the PaidRandomItem flag, and the same reveal as a free egg (no faster or longer paid reveal).
5. **Owner taste** [owner, [[owner-preferences]] §3, §8]: no screen flash, no full-screen cutscene, no camera
   device, no rays or beams across the screen, nothing big in the screen centre except the object itself in the
   world; HUD lines small and top-centre; every beat rewarding, the whole thing short.

**The caps** ([[game-feel-rules]] §3, unchanged): Common / Uncommon <= 1.0 s; Rare / Epic <= 1.5 s; Legendary / Mythic
<= 1.5 s; 2.5-3 s only for 1-in-10,000+; measured from the press to the cap point (§0: end of the pop for A / B, end
of the peak hold / showcase for C / S); the walk to the slot comes after, with control back. Our burst times (pet
visible at 420 / 730 / 950 ms) are shorter than every Roblox tutorial (pet visible at 1,175-2,460 ms [CODE]); what
makes it feel big inside 1.5 s is the grammar above, not length.

**Class constants (egg hatch; the sums every table below must match):**

| Class | Lift | Wobble | Hold | Pop | Peak hold / showcase | Sum to `T_free` | Cap point + 120 ms (eye) | Cap | After `T_free`: settle + walk + regrow = next open |
|---|---|---|---|---|---|---|---|---|---|
| A | 100 | 320 (4 keys) | 0 | 220 (120 + 100) | 160 hop | 800 | 640 + 120 = 760 | 1,000 | 0 + 400 + 220 = 620 -> 1,420 |
| B | 120 | 510 (6 keys) | 100 | 220 | 350 look (100 + 150 + 100) | 1,300 | 950 + 120 = 1,070 | 1,500 | 0 + 400 + 220 = 620 -> 1,920 |
| C | 150 | 600 (8 keys) | 200 silent | 220 (140 + 80) | 180 at 1.3x | 1,350 | 1,350 + 120 = 1,470 | 1,500 | 200 + 400 + 220 = 820 -> 2,170 |
| S | 200 | 1,200 (12 keys) | 300 silent | 260 (160 + 100) | 840 (hold 100, turn 600, hold 140) | 2,800 | 2,800 + 120 = 2,920 | 3,000 | 200 + 400 + 220 = 820 -> 3,620 |

**Why B looks instead of turning** (render round): a 360 deg turn in 3 x 100 ms is 40 deg per 30 fps frame and shows
the back for a third of it - a whip, not a showcase. K-look turns the face 30 deg to one side, 60 deg across, 30 deg
back (100 / 150 / 100 ms, InOut on each key, so it rests at each reversal): 10-13 deg per frame on average (calc: 30 /
3, 60 / 4.5; about 1.5-2x that at the middle of a key), the face never more than 30 deg
off the player, and 50 ms longer than the whip, so B `T_free` 1,250 -> 1,300 (still under C's 1,350: rarity buys
longer beats). It runs after the cap point, so no cap changes.

**Why the egg waits for the walk** (render round): K-walk moves the creature only 60 cm from the egg home and shrinks it
there (400 ms in all), and creature footprints reach 240 x 240 cm (tiers 1-4) and 400 x 400 cm (top two) at size 1.0
([[object-design]] §2.1), so an egg regrowing at `T_free` grows inside the creature, and no fixed reveal-spot offset
clears a Mythic at 1.3x without the creature popping metres away from its egg. The regrow therefore starts in the
tick of the walk's Hide, like the chest lid that closes only after the walk-out.

---

## 2. Timelines (frame-exact, one table per container and class)

Columns: `t0 | t1 | object | action | delta (L cm / R deg / S×) | interp | material | sound | VFX | HUD`. A row
whose t1 is empty is an instant server event. `Ts` = the result's size factor from [[object-design]] §3 (1.0 / 1.0 /
1.15 / 1.3 / 1.5 / 2.0 / 2.5); the reveal prop rests at scale 1.0 = Common size and is **pre-armed to 0.05 while
hidden** at t = 0 (§3.1 K0). `Exit` = the stand's unit vector toward the slot, set per stand. "SetMesh to the
species": `SetMesh` can lose the material on props with an override material (research_api §3, "Known
limitations"); the default is one parked, hidden prop per species teleported to the stand's reveal spot, and SetMesh
only after an editor test on the real creature props. Every delayed reset after `T_free` (TierLight / Lock Glow 0,
ladder off, lid close) is **skipped when a new open starts on that stand first**: the new open sets those objects
itself (§4).

**The container resets only after the creature has left.** The egg (lucky block on a station) regrows in the tick of
the K-walk Hide (`T_free` + 400; C / S + 600, after the 200 ms settle), in the same tick as the slot pop (K-slot), and
the stand takes the next open when the regrow ends (`T_free` + 620; C / S + 820; K-regrow fallback + 50). **The slot
must be visible from the stand:** within 10 m of the reveal spot and inside +/-45 deg of the opener's line of sight
from the Button to the egg, nothing in between (default); a slot behind the player or round a corner makes the walk
read as "two hops and vanish" (render round). `Exit` points at that slot.

### 2.1 EGG HATCH

Objects per stand: `Egg` (whole egg), `Shell1-4` (four pre-cut quarters, hidden, placed assembled at the egg's home,
**each with its own `M_Egg` instance**: in the tick of the egg's last pre-burst material set - A 370, B the tell 515,
C / S the truth step - the same values go onto the four shell instances too, so the truth colour flies out with the
pieces instead of vanishing at the burst; §3.2), `Reveal` (the creature prop, hidden, pre-armed), `Slot` (the slot's
display prop of the result, hidden at 0.05, K-slot), `TierLight` (the plinth ring: the one tier light of the stand; the
names crack light / stand strip / ring / column / beam all mean this object), parked `VfxPoof`, `VfxSpark`, Audio
Players and HUD devices of §3.6.

**Egg A - Common / Uncommon (T_free 800; cap point 640 + 120 = 760 <= 1,000)**

| t0 | t1 | object | action | delta | interp | material | sound | VFX | HUD |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 10 | Reveal | pre-arm (hidden), SetMesh to the species (§5) | S×(0.05 / current) | Lin | - | press click (Button device) | - | - |
| 0 | 100 | Egg | lift | L(0,0,+8) | Quick | - | - | - | - |
| 100 | 210 | Egg | wobble key 1 | R(0,0,+6) | Out | - | click A at 210 | - | - |
| 210 | 300 | Egg | wobble key 2 | R(0,0,-12) | InOut | M_Egg CrackAmount 0 -> 0.5 at 300 | click B at 300 | - | - |
| 300 | 370 | Egg | wobble key 3 | R(0,0,+12) | InOut | CrackAmount 0.5 -> 1.0 at 370 (Egg + Shell1-4 instances, one tick) | click A at 370 | - | - |
| 370 | 420 | Egg | wobble key 4, back to home | R(0,0,-6) + L(0,0,-8) | In | - | - | - | - |
| 420 | - | Egg | **burst**: Hide | - | - | - | crack (200 ms) + pop Common / pop+tick Uncommon | VfxPoof Restart | - |
| 420 | 570 | Shell1-4 | Show, fly out | §3.1 K-shell 1 | Out | - | - | - | - |
| 570 | 690 | Shell1-4 | shrink, fall, Hide at 690 | §3.1 K-shell 2 | In | - | - | - | - |
| 420 | 540 | Reveal | Show, pop | S×(23 x Ts) | Out | - | - | - | - |
| 540 | 640 | Reveal | settle to size = **cap point** | S×(0.8696) | InOut | - | - | - | NEW line if new species (HudNew, Zoom, 1.5 s) |
| 640 | 720 | Reveal | hop up | L(0,0,+10) | Out | - | - | - | - |
| 720 | 800 | Reveal | hop down | L(0,0,-10) | In | - | - | - | - |
| 800 | 1,200 | Reveal | **T_free**: walk to slot (§3.1 K-walk, 400 ms), Hide at 1,200 | K-walk | as listed | reset M_Egg + shell instances (all hidden) | - | - | index "+1" ticks (existing counter) |
| 1,200 | 1,420 | Egg, Slot | egg regrows on the empty plinth (§3.1 K-regrow) and the slot prop pops (§3.1 K-slot), both in the Hide tick; **next open at 1,420** | K-regrow, K-slot | Out, InOut | - | - | - | - |

Sum to cap point: 100 + 320 + 220 = 640 (calc). Sum to `T_free`: 640 + 160 = 800 (calc). Next open: 800 + 400 + 220
= 1,420 (calc).

**Egg B - Rare / Epic (T_free 1,300; cap point 950 + 120 = 1,070 <= 1,500)**

| t0 | t1 | object | action | delta | interp | material | sound | VFX | HUD |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 10 | Reveal | pre-arm, SetMesh | S×(0.05 / current) | Lin | - | press click | - | - |
| 0 | 120 | Egg | lift | L(0,0,+10) | Quick | - | - | - | - |
| 120 | 240 | Egg | wobble 1 (to +8) | R(0,0,+8) | Out | - | click A at 240 | - | - |
| 240 | 345 | Egg | wobble 2 (to -8) | R(0,0,-16) | InOut | CrackAmount 0 -> 0.4 at 345 | click B at 345 | - | - |
| 345 | 435 | Egg | wobble 3 (to +11) | R(0,0,+19) | InOut | CrackAmount 0.4 -> 0.7 at 435 | click A at 435 | - | - |
| 435 | 515 | Egg | wobble 4 (to -11) | R(0,0,-22) | InOut | **tell at 515**: CrackAmount 1.0, CrackColor = tier, CrackGlow 0 -> 4; TierLight TierColor = tier, Glow 0 -> 4 (truth = Glow 4 in every class, so the B tell never looks like the first step of a climb); Shell1-4 instances: CrackAmount 1.0, CrackColor, CrackGlow 4 in the same tick | climb tone at the tier's step (Rare 0, Epic +2 semitones) | - | - |
| 515 | 580 | Egg | wobble 5 (to +14) | R(0,0,+25) | InOut | - | click B at 580 | - | - |
| 580 | 630 | Egg | wobble 6, home | R(0,0,-14) + L(0,0,-10) | In | - | - | - | - |
| 630 | 730 | Egg | hold (no key; egg rests at home, glowing) | - | - | - | - | - | - |
| 730 | - | Egg | **burst**: Hide | - | - | - | crack + stinger Rare (0.5 s) / Epic (0.8 s) | VfxPoof | - |
| 730 | 880 / 1,000 | Shell1-4 | out 150, shrink 120, Hide at 1,000 | K-shell 1, 2 | Out, In | - | - | - | - |
| 730 | 850 | Reveal | Show, pop | S×(23 x Ts) | Out | - | - | - | - |
| 850 | 950 | Reveal | settle = **cap point** | S×(0.8696) | InOut | - | - | - | HudRare / HudEpic "RARE - SAPPHLING", Zoom, 1.5 s |
| 950 | 1,050 | Reveal | look 1: face 30 deg toward +Y | R(+30,0,0) | InOut | - | - | - | - |
| 1,050 | 1,200 | Reveal | look 2: across to 30 deg toward -Y | R(-60,0,0) | InOut | - | - | - | - |
| 1,200 | 1,300 | Reveal | look 3: back to the player | R(+30,0,0) | InOut | - | - | - | - |
| 1,300 | 1,700 | Reveal | **T_free**: walk to slot (K-walk), Hide at 1,700; TierLight Glow 4 -> 0 at 1,800 | K-walk | as listed | reset M_Egg + shell instances | - | - | - |
| 1,700 | 1,920 | Egg, Slot | K-regrow + K-slot in the Hide tick; **next open at 1,920** | K-regrow, K-slot | Out, InOut | - | - | - | - |

Sum: 120 + 510 + 100 + 220 + 350 = 1,300 (calc). Next open: 1,300 + 400 + 220 = 1,920 (calc).

**Egg C - Legendary / Mythic (T_free 1,350; cap point 1,350 + 120 = 1,470 <= 1,500)**

Climb (one row per step below; each step sets M_Egg CrackColor and TierLight TierColor to the step's tier, Glow 3 -
the truth step Glow 4, so the stop is unmistakable - and plays one climb tone): Legendary = Rare 505, Epic 580, **Legendary 650**; Mythic = Rare 425, Epic 505, Legendary
580, **Mythic 650**; a class-C "Secret" label (e.g. Star Geode 0.5 %) = Rare 340, Epic 425, Legendary 505, Mythic
580, **Secret 650**. A Mythic step also sets `Galaxy` 1, a Secret step `Galaxy` 2 (§3.2). Key ends without a climb
step get a click.

| t0 | t1 | object | action | delta | interp | material | sound | VFX | HUD |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 10 | Reveal | pre-arm, SetMesh | S×(0.05 / current) | Lin | - | press click | - | - |
| 0 | 150 | Egg | lift | L(0,0,+12) | Quick | - | - | - | - |
| 150 | 250 | Egg | wobble 1 (to +8) | R(0,0,+8) | Out | CrackAmount 0 -> 0.3 at 250 | click A at 250 | - | - |
| 250 | 340 | Egg | wobble 2 (to -8) | R(0,0,-16) | InOut | (Secret label: Rare at 340) | click B at 340 / climb tone 0 | - | - |
| 340 | 425 | Egg | wobble 3 (to +11) | R(0,0,+19) | InOut | Mythic: Rare at 425 (CrackAmount 1.0); Secret: Epic | Legendary: click A; else climb tone | - | - |
| 425 | 505 | Egg | wobble 4 (to -11) | R(0,0,-22) | InOut | Legendary: Rare (CrackAmount 1.0); Mythic: Epic; Secret: Legendary | climb tone | - | - |
| 505 | 580 | Egg | wobble 5 (to +13) | R(0,0,+24) | InOut | Legendary: Epic; Mythic: Legendary; Secret: Mythic | climb tone | - | - |
| 580 | 650 | Egg | wobble 6 (to -13) | R(0,0,-26) | InOut | **truth at 650**: Legendary / Mythic / Secret, CrackGlow and TierLight Glow 4; Shell1-4 instances take the truth (CrackAmount 1.0, CrackColor, CrackGlow 4, `Galaxy`) in the same tick | climb tone (top step) | - | - |
| 650 | 705 | Egg | wobble 7 (to +15) | R(0,0,+28) | InOut | - | click B at 705 | - | - |
| 705 | 750 | Egg | wobble 8, home | R(0,0,-15) + L(0,0,-12) | In | - | - | - | - |
| 750 | 950 | Egg | **silent hold** (egg at home, truth glowing at 4) | - | - | - | nothing new | - | - |
| 950 | - | Egg | **burst**: Hide | - | - | - | crack + stinger Legendary (1.2 s) / Mythic (1.8 s) | VfxPoof | - |
| 950 | 1,100 / 1,220 | Shell1-4 | out, shrink, Hide at 1,220 | K-shell 1, 2 | Out, In | - | - | - | - |
| 950 | 1,090 | Reveal | Show, pop to 1.43 x Ts | S×(28.6 x Ts) | Out | - | - | - | - |
| 1,090 | 1,170 | Reveal | to 1.3 x Ts | S×(0.9091) | InOut | - | - | VfxSpark at 1,170 | HudLegendary / HudMythic "LEGENDARY - RUBRAX", Bounce, 2.0 s |
| 1,170 | 1,350 | Reveal | peak hold at 1.3x (end = **cap point**) | - | - | - | - | - | - |
| 1,350 | 1,550 | Reveal | **T_free**, settle to Ts | S×(0.7692) | InOut | - | - | - | HudServer to all others (3.0 s); Small accolade |
| 1,550 | 1,950 | Reveal | walk to slot (K-walk), Hide at 1,950 | - | - | TierLight Glow 4 -> 0 at 1,850 | - | - | - |
| 1,950 | 2,170 | Egg, Slot | K-regrow + K-slot in the Hide tick; **next open at 2,170** | K-regrow, K-slot | Out, InOut | - | - | - | - |

Sum: 150 + 600 + 200 + 220 + 180 = 1,350 (calc). Next open: 1,350 + 200 + 400 + 220 = 2,170 (calc).

**Egg S - 1 in 10,000+ (T_free 2,800; cap point 2,800 + 120 = 2,920 <= 3,000)**

Climb slots (wobble extremes) 1,010, 1,100, 1,185, 1,265, **1,340**. The truth always sits on 1,340 and the lower
steps fill back toward Rare, so the climb ends at the **real label** (honesty rule 2): Secret = Rare 1,010, Epic
1,100, Legendary 1,185, Mythic 1,265 (`Galaxy` 1), **Secret 1,340** (`Galaxy` 2); Mythic label = Rare 1,100, Epic
1,185, Legendary 1,265, **Mythic 1,340** (`Galaxy` 1); Legendary label = Rare 1,185, Epic 1,265, **Legendary 1,340**.
Each step sets CrackColor + TierColor in one tick (Glow 3, the truth 4; CrackAmount 1.0 on the first step) and plays
one climb tone at the tier's pitch (§0); a slot without a step gets a click (A / B alternating).

| t0 | t1 | object | action | delta | interp | material | sound | VFX | HUD |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 10 | Reveal | pre-arm, SetMesh | S×(0.05 / current) | Lin | - | press click | - | - |
| 0 | 200 | Egg | lift | L(0,0,+15) | Quick | - | - | - | - |
| 200 | 1,010 | Egg | wobble 1-7: R(0,0,+6) 140, (-12) 130, (+14) 120, (-16) 115, (+18) 110, (-20) 100, (+22) 95 (angles 6, -6, 8, -8, 10, -10, 12) | as listed | 1 Out, 2-7 InOut | CrackAmount 0.3 at 470, 0.6 at 705 | clicks A / B alternating at 340, 470, 590, 705, 815, 915 | - | - |
| 1,010 | - | Egg / TierLight | climb slot 1 (wobble 8 starts) | - | - | step per the climb above (Secret: Rare) | tone or click | - | - |
| 1,010 | 1,100 | Egg | wobble 8 (to -12) | R(0,0,-24) | InOut | slot 2 at 1,100 | tone or click | - | - |
| 1,100 | 1,185 | Egg | wobble 9 (to +14) | R(0,0,+26) | InOut | slot 3 at 1,185 | tone or click | - | - |
| 1,185 | 1,265 | Egg | wobble 10 (to -14) | R(0,0,-28) | InOut | slot 4 at 1,265 | tone | - | - |
| 1,265 | 1,340 | Egg | wobble 11 (to +15) | R(0,0,+29) | InOut | **truth at 1,340** (slot 5): the real label, Glow 4 (Secret: TierLight cyan, `Galaxy` 2); Shell1-4 instances take the truth in the same tick | tone of the label (Secret +12, Mythic +7, Legendary +4) | - | - |
| 1,340 | 1,400 | Egg | wobble 12, home | R(0,0,-15) + L(0,0,-15) | In | - | - | - | - |
| 1,400 | 1,700 | Egg | **silent hold** | - | - | - | nothing new | - | - |
| 1,700 | - | Egg | **burst**: Hide | - | - | - | crack + stinger of the label (Secret jingle 1.8 s / Mythic / Legendary) | VfxPoof + VfxSpark | - |
| 1,700 | 1,850 / 1,970 | Shell1-4 | out, shrink, Hide at 2,010 (>= 50 ms after the HUD event at 1,960) | K-shell 1, 2 | Out, In | - | - | - | - |
| 1,700 | 1,860 | Reveal | Show, pop to 1.43 x Ts | S×(28.6 x Ts) | Out | - | - | - | - |
| 1,860 | 1,960 | Reveal | to 1.3 x Ts | S×(0.9091) | InOut | - | - | - | HUD line of the label: HudSecret "SECRET - <NAME> - 1 IN 25,000" (a Mythic label: HudMythic "MYTHIC - <NAME> - 1 IN 12,500"), Bounce, 2.0 s |
| 1,960 | 2,060 | Reveal | hold | - | - | - | - | - | - |
| 2,060 | 2,660 | Reveal | turn 3 x R(+120,0,0), 200 ms each | R(+120,0,0) x 3 | In, Lin, Out | - | - | - | - |
| 2,660 | 2,800 | Reveal | hold (end = **cap point**) | - | - | - | - | - | - |
| 2,800 | 3,000 | Reveal | **T_free**, settle | S×(0.7692) | InOut | - | - | - | HudServer to all others; Large accolade |
| 3,000 | 3,400 | Reveal | walk to slot, Hide at 3,400 | K-walk | - | TierLight Glow 0 at 3,300 | - | - | - |
| 3,400 | 3,620 | Egg, Slot | K-regrow + K-slot in the Hide tick; **next open at 3,620** | K-regrow, K-slot | Out, InOut | - | - | - | - |

Sum: 200 + 1,200 + 300 + 260 + 840 = 2,800 (calc). Next open: 2,800 + 200 + 400 + 220 = 3,620 (calc).

**S clearance and viewing distance (Egg S, Geode S, Roll S; Chest S adds its 50 cm rise, §2.3; lanes: §2.5).** Peak = 1.43 x Ts x 120 cm: Ts 2.5 =
429 cm, Ts 2.0 = 343 cm (calc). (1) Headroom: 4.5 m free above the plinth / pedestal (chest: 5 m, §2.3). (2) Viewing distance: the top of the peak must stay in the opener's view, or he sees its belly. With a
level third-person camera about 1.8 m high and ~50 deg vertical view (UNCONFIRMED: Fortnite's camera values were not
measured; the render needed ~11 m with its own camera) the top at height h (pedestal + peak) is in view from
`(h - 1.8 m) x 2.14` (calc, 1 / tan 25 deg): Ts 2.5 on a 40 cm pedestal 6.2 m, Ts 2.0 4.3 m. So the Button / roll
button / hit spot sits **>= 6 m** from the reveal spot for an S container (default; check on a phone in the first
capture of §6.1). (3) If the stand cannot give 4.5 m and 6 m: **Ts 2.0 fallback** - pop with S×(28.6 x 2.0) to 2.86,
S×(0.9091) to 2.6, then settle with S×(0.7692 x 1.25 = 0.9615) to 2.5 (calc: 2.6 x 0.9615 = 2.50), the same keys
and ms; the peak is 343 cm and the creature still ends at its real size.

### 2.2 GEODE CRACK (pickaxe hits, hold fallback, race, delayed wake)

Objects per pedestal: `Geode` (whole), `HalfL`, `HalfR` (hidden, placed closed at the geode, **each with its own
`M_Geode` instance** that copies the geode's crack state - CrackAmount, CrackColor, CrackGlow, `Galaxy` - in the tick
of the geode's last pre-burst parameter set: A t = 0, B the tell 80, C / S the truth step; so the halves fall open
still glowing the truth, and keep it while they shrink: their instances reset only in the halves' Hide tick, `T_free`
+ 150, never while a half is visible, §3.2), `Reveal` (gemling), the geode's own crack material `M_Geode`
(CrackAmount, CrackGlow, CrackColor) **is** the tier light (no extra light object), parked `VfxPoof`, `VfxSpark`, Audio Players. The gemling stays on the pedestal (the pedestal is its slot):
no walk. Hit detection: the Prop Manipulator damaged event with the hitting agent (verify on day 1,
[[concepts/steal-collect]] §10 step 0). Owner: the Prop Manipulator already failed him once (10 FLOORS: floor hide
went to tags + `creative_prop.Hide`, MEMORY.md); test it first and keep the hold-to-crack fallback below ready.

**Per hit (every hit except the final one; t = that hit)** - H = hits needed (Crack Power I / II / III = 3 / 2 / 1):

| t0 | t1 | object | action | delta | interp | material | sound | VFX | HUD |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 60 | Geode | squash | S×(1.06,1.06,0.94) | Out | CrackAmount = n / H (0.33 / 0.67); hit H-1 (the pre-final hit): CrackColor = min(truth, Rare) = Common grey, Uncommon green, B and up Rare blue; Glow 2; earlier hits white, Glow 1 | stone hit at pitch step n-1 (0, +2 semitones) | - | - |
| 60 | 150 | Geode | back | S×(0.9434,0.9434,1.0638) | Back | - | - | - | - |

No decay: a cracked stage stays until the final hit. A hit with a too-weak pickaxe on a rock (mine sims): no stage,
deny shake ([[juice-and-animation]] recipe 14) + "NEED PICKAXE n" floor text.

**Post-final hit, class A (T_free 460; cap point 300 + 120 = 420 <= 1,000)**

| t0 | t1 | object | action | delta | interp | material | sound | VFX | HUD |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 10 | Reveal | pre-arm, SetMesh | S×(0.05 / current) | Lin | CrackAmount 1.0 (Geode + HalfL/R instances, one tick, with the colour of hit H-1) | final hit crack | - | - |
| 0 | 80 | Geode | squash | S×(1.10,1.10,0.90) | Out | - | - | - | - |
| 80 | - | Geode | **burst**: Hide | - | - | - | pop Common / Uncommon | VfxPoof | - |
| 80 | 230 | HalfL / HalfR | Show, fall open | §3.1 K-half | Back | - | - | - | - |
| 80 | 200 | Reveal | Show, pop | S×(23 x Ts) | Out | - | - | - | - |
| 200 | 300 | Reveal | settle = **cap point** | S×(0.8696) | InOut | - | - | - | NEW line if new |
| 300 | 380 | Reveal | hop up | L(0,0,+10) | Out | - | - | - | - |
| 380 | 460 | Reveal | hop down | L(0,0,-10) | In | - | - | - | - |
| 460 | 610 | HalfL / HalfR | **T_free**; shrink, Hide at 610 | S×(0.1) | In | geode's own M_Geode reset at 460 (the geode is hidden since 80); the halves' instances keep the truth while they shrink and reset at 610, in their Hide tick | - | - | - |

Sum: 80 + 220 + 160 = 460 (calc).

**Post-final hit, class B (T_free 1,050; cap point 700 + 120 = 820 <= 1,500)**

| t0 | t1 | object | action | delta | interp | material | sound | VFX | HUD |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 10 | Reveal | pre-arm, SetMesh | S×(0.05 / current) | Lin | CrackAmount 1.0 | final hit crack | - | - |
| 0 | 80 | Geode | squash | S×(1.10,1.10,0.90) | Out | - | - | - | - |
| 80 | 170 | Geode | rattle 1 (to +6), unsquash | R(0,0,+6) S×(0.9091,0.9091,1.1111) | Out | **tell at 80**: CrackColor = truth (Rare stays blue, Epic purple), Glow 4; HalfL/R instances the same, same tick | climb tone at the tier's step | - | - |
| 170 | 250 | Geode | rattle 2 (to -6) | R(0,0,-12) | InOut | - | stone tick at 170 | - | - |
| 250 | 320 | Geode | rattle 3 (to +6) | R(0,0,+12) | InOut | - | stone tick at 250 | - | - |
| 320 | 380 | Geode | rattle 4, home | R(0,0,-6) | In | - | stone tick at 320 | - | - |
| 380 | 480 | Geode | hold | - | - | - | - | - | - |
| 480 | - | Geode | **burst**: Hide | - | - | - | crack + stinger Rare / Epic | VfxPoof | - |
| 480 | 630 | HalfL / HalfR | Show, fall open | K-half | Back | - | - | - | - |
| 480 | 600 | Reveal | Show, pop | S×(23 x Ts) | Out | - | - | - | - |
| 600 | 700 | Reveal | settle = **cap point** | S×(0.8696) | InOut | - | - | - | HudRare / HudEpic, Zoom, 1.5 s |
| 700 | 1,050 | Reveal | look R(+30,0,0) 100, R(-60,0,0) 150, R(+30,0,0) 100 (K-look) | as listed | InOut, InOut, InOut | - | - | - | - |
| 1,050 | 1,200 | HalfL / HalfR | **T_free**; shrink, Hide at 1,200 | S×(0.1) | In | geode M_Geode reset at 1,050 (hidden); halves' instances reset at 1,200 (Hide tick) | - | - | - |

Sum: 80 + 300 + 100 + 220 + 350 = 1,050 (calc).

**Post-final hit, class C (T_free 1,350; cap point 1,350 + 120 = 1,470 <= 1,500)**

Climb from the blue already shown at hit H-1 (with H = 1 add Rare at 355): Legendary = Epic 435, **Legendary 510**;
Mythic = Epic 435, Legendary 510, **Mythic 580**; Secret label = Epic 435, Legendary 510, Mythic 580, **Secret 635**.
Truth step Glow 4, lower steps Glow 3. Stone ticks on the other key ends: 180, 270, 355 when free, and after the
truth (Legendary 580, 635; Mythic 635); none in the silent hold.

| t0 | t1 | object | action | delta | interp | material | sound | VFX | HUD |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 10 | Reveal | pre-arm, SetMesh | S×(0.05 / current) | Lin | CrackAmount 1.0 | final hit crack | - | - |
| 0 | 80 | Geode | squash | S×(1.10,1.10,0.90) | Out | - | - | - | - |
| 80 | 180 | Geode | rattle 1 (to +4), unsquash | R(0,0,+4) S×(0.9091,0.9091,1.1111) | Out | - | tick | - | - |
| 180 | 270 | Geode | rattle 2 (to -4) | R(0,0,-8) | InOut | - | tick | - | - |
| 270 | 355 | Geode | rattle 3 (to +6) | R(0,0,+10) | InOut | (H = 1: Rare at 355) | tick / tone | - | - |
| 355 | 435 | Geode | rattle 4 (to -6) | R(0,0,-12) | InOut | climb: Epic at 435 | climb tone +2 | - | - |
| 435 | 510 | Geode | rattle 5 (to +8) | R(0,0,+14) | InOut | Legendary at 510 (the truth step of a Legendary; on the truth step, whichever it is, HalfL/R instances take the truth in the same tick) | tone +4 | - | - |
| 510 | 580 | Geode | rattle 6 (to -8) | R(0,0,-16) | InOut | Mythic at 580 (Mythic, Secret; `Galaxy` 1) | tone +7 / tick | - | - |
| 580 | 635 | Geode | rattle 7 (to +10) | R(0,0,+18) | InOut | Secret at 635 (Secret label, `Galaxy` 2) | tone +12 / tick | - | - |
| 635 | 680 | Geode | rattle 8, home | R(0,0,-10) | In | - | - | - | - |
| 680 | 880 | Geode | **silent hold** (truth already at Glow 4) | - | - | - | nothing new | - | - |
| 880 | - | Geode | **burst**: Hide | - | - | - | crack + stinger Legendary / Mythic | VfxPoof | - |
| 880 | 1,030 | HalfL / HalfR | Show, fall open | K-half | Back | - | - | - | - |
| 880 | 1,020 | Reveal | Show, pop to 1.43 x Ts | S×(28.6 x Ts) | Out | - | - | - | - |
| 1,020 | 1,100 | Reveal | to 1.3 x Ts | S×(0.9091) | InOut | - | - | VfxSpark at 1,100 | HudLegendary / HudMythic, Bounce, 2.0 s |
| 1,100 | 1,350 | Reveal | peak hold (end = **cap point**) | - | - | - | - | - | - |
| 1,350 | 1,550 | Reveal | **T_free**, settle | S×(0.7692) | InOut | - | - | - | HudServer to others; Small accolade |
| 1,350 | 1,500 | HalfL / HalfR | shrink, Hide at 1,500 | S×(0.1) | In | geode M_Geode reset at 1,350 (hidden); halves' instances reset at 1,500 (Hide tick) | - | - | - |

Sum: 80 + 600 + 200 + 220 + 250 = 1,350 (calc).

**Post-final hit, class S (T_free 2,800; cap point 2,800 + 120 = 2,920 <= 3,000)**

| t0 | t1 | object | action | delta | interp | material | sound | VFX | HUD |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 10 | Reveal | pre-arm, SetMesh | S×(0.05 / current) | Lin | CrackAmount 1.0 | final hit crack | - | - |
| 0 | 80 | Geode | squash | S×(1.10,1.10,0.90) | Out | - | - | - | - |
| 80 | 1,180 | Geode | rattle 12 keys: +4 (130 ms, with unsquash S×(0.9091,0.9091,1.1111)), -8 (120), +10 (110), -12 (105), +14 (100), -16 (95), +18 (90), -20 (85), +22 (80), -24 (75), +26 (70), -14 (40) - all R(0,0,x); key ends 210, 330, 440, 545, 645, 740, 830, 915, 995, 1,070, 1,140, 1,180 | as listed | 1 Out, 2-11 InOut, 12 In | climb slots 740, 830, 915, 995, **1,070**, truth on 1,070 (HalfL/R instances take it in the same tick), lower steps fill back toward Rare (the blue of hit H-1 counts as Rare): Secret = Rare 740, Epic 830, Legendary 915, Mythic 995 (`Galaxy` 1), **Secret 1,070** (`Galaxy` 2); Mythic label = Rare 830, Epic 915, Legendary 995, **Mythic 1,070**; Legendary label = Rare 915, Epic 995, **Legendary 1,070** | ticks at 210, 330, 440, 545, 645, 1,140 and on slots without a step; tones on the climb by tier (§0) | - | - |
| 1,180 | 1,480 | Geode | **silent hold** (the truth at Glow 4 since 1,070) | - | - | - | nothing new | - | - |
| 1,480 | - | Geode | **burst**: Hide | - | - | - | crack + stinger of the label (Secret jingle) | VfxPoof + VfxSpark | - |
| 1,480 | 1,630 | HalfL / HalfR | Show, fall open | K-half | Back | - | - | - | - |
| 1,480 | 1,640 | Reveal | pop to 1.43 x Ts | S×(28.6 x Ts) | Out | - | - | - | - |
| 1,640 | 1,740 | Reveal | to 1.3 x Ts | S×(0.9091) | InOut | - | - | - | HUD line of the label (HudSecret / HudMythic / HudLegendary with "1 IN N"), Bounce, 2.0 s |
| 1,740 | 1,900 | Reveal | hold | - | - | - | - | - | - |
| 1,900 | 2,500 | Reveal | turn 3 x R(+120,0,0), 200 ms each | as listed | In, Lin, Out | - | - | - | - |
| 2,500 | 2,800 | Reveal | hold (end = **cap point**) | - | - | - | - | - | - |
| 2,800 | 3,000 | Reveal | **T_free**, settle | S×(0.7692) | InOut | geode M_Geode reset at 2,800 (hidden) | - | - | HudServer; Large accolade |
| 2,800 | 2,950 | HalfL / HalfR | shrink (K-half, 150 ms), Hide at 2,950 | S×(0.1) | In | halves' instances reset at 2,950 (Hide tick) | - | - | - |

Sum: 80 + 1,100 + 300 + 260 + 1,060 = 2,800 (calc). Clearance and viewing distance: the S note of §2.1 (4.5 m above
the pedestal). The hitter stands at pickaxe range (~2 m), so the 6 m viewing distance cannot hold: an S geode uses the
**Ts 2.0 fallback by default** (peak 343 cm, settle key S×(0.9615) to 2.5), and the first capture of §6.1 decides
whether the head still leaves the screen at the peak (then lower the pedestal, or move the gemling's pop point to the
pedestal's far edge). The gemling stays on the pedestal at Ts afterwards (Ts 2.5 = 300 cm, calc).

**Hold-to-crack fallback** (when the hit test fails): native hold interact **1.0 s** on every geode, Star Geode
included (replaces the 1.0 / 1.2 s pair in [[concepts/steal-collect]]). The native radial is the anticipation;
t = 0 = the interact event, then the post-final-hit table of the class **with H = 1** (C adds Rare at 355, S Rare at
740). Pickaxe tiers then only change the hold length, never the reveal.

**Race geodes** (Star Geode: first to 5 own hits; Falling Star: 8 hits from anyone): content is rolled at the
cracking hit, so **no tier tell before it** (honest: there is nothing to tell). Every hit: the per-hit squash on the
geode (all see it), CrackAmount = hits / needed (shared; for "first to 5" the leader's count), the hitter hears the
hit sound at his own count's pitch step (0, +2, +4, +5, +7, +9, +11, +12 semitones), nothing on the HUD except the
existing race line. The cracking hit: geode burst (VfxPoof + crack + a short 0.5 s "cracked" sting, server line
"<NAME> CRACKED THE STAR GEODE", 3 s) and the sealed Star gemling becomes the Capture Item at once (0 ms reveal; the
reveal is the wake below).

**Delayed wake reveal** (Star / Moon / secret egg, 2:00 after delivery): T-10 s to T-1 s the sealed shell's
CrackGlow pulses 0 -> 2 -> 0 once per second (one parameter set per 500 ms, white, no tier), and the existing world
clock reads it down; t = 0 at the timer end plays the **egg timeline of its class** (§2.1; the shell is the egg) on
the vault's pedestal, with the lucky-block burst (K-block-out: the sealed shell bursts whole, no shell pieces) and the
shell's own `M_Egg` crack lines as the tier light (no plinth ring). Objects per vault pedestal: `Shell` (the sealed
egg, `M_Egg`), `Reveal` (the gemling prop, hidden, pre-armed), parked `VfxPoof` and `VfxSpark`, `SndClickA/B` and
`SndCrack`; climb tones and stingers come from the base's one set (two vaults of one base never wake in the same 3 s:
the second waits). The server line fires at `T_free` **for every class** (an exception to §3.5: the whole server
waited for it); it takes the 30 s broadcast slot and queues like an S line (waits up to 10 s, then drops). Players
far away see nothing of the world motion (props and materials stop replicating at ~150 m, UNCONFIRMED) - the server
line is their part.

### 2.3 CHEST / LUCKY BLOCK (and card pack)

Objects (chest): `Body` (static), `Lid` (pivot at the back hinge, +pitch opens), `Lock` (front lock plate with
`M_TierLight`: the chest's tier light, visible with the lid closed), `Reveal` (content prop, hidden inside the chest,
pre-armed), `VfxPoof` parked inside the chest, Audio Players. After the walk-out the lid closes:
`R(0,-105,0)` in 250 ms `In` (A / B at `T_free` + 400, C / S at `T_free` + 600); the chest accepts the next open only
when the lid is closed (`T_free` + 650 / + 850). Clearance: the content rises 50 cm, then pops to 1.43 x Ts; a C / S
chest needs `50 + 1.43 x Ts x 120` cm free above the chest floor (Mythic 393 cm, Ts 2.5: 479 cm, calc), so an S chest
needs 5 m of headroom, or drop its rise key and park `Reveal` on the chest's rim.

**Chest A (T_free 540; cap point 380 + 120 = 500 <= 1,000)**

| t0 | t1 | object | action | delta | interp | material | sound | VFX | HUD |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 10 | Reveal | pre-arm, SetMesh | S×(0.05 / current) | Lin | - | press click | - | - |
| 0 | 80 | Lid | pops up | R(0,+6,0) | Out | - | lid knock | - | - |
| 80 | 160 | Lid | drops back | R(0,-6,0) | In | - | - | - | - |
| 160 | 320 | Lid | **burst**: swings open to 105 deg | R(0,+105,0) | Back | - | lid open (250 ms) + pop | VfxPoof at 160 | - |
| 160 | 280 | Reveal | Show, rise + pop | L(0,0,+50) S×(23 x Ts) | Out | - | - | - | - |
| 280 | 380 | Reveal | settle = **cap point** | S×(0.8696) | InOut | - | - | - | NEW line if new |
| 380 | 460 | Reveal | hop up | L(0,0,+10) | Out | - | - | - | - |
| 460 | 540 | Reveal | hop down | L(0,0,-10) | In | - | - | - | - |
| 540 | - | stand | **T_free**: walk-out; lid closes at 940 | - | - | - | lid close at 940 | - | - |

Sum: 80 + 80 + 220 + 160 = 540 (calc).

**Chest B (T_free 1,100; cap point 750 + 120 = 870 <= 1,500)**

| t0 | t1 | object | action | delta | interp | material | sound | VFX | HUD |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 10 | Reveal | pre-arm, SetMesh | S×(0.05 / current) | Lin | - | press click | - | - |
| 0 | 80 | Lid | pops up (to 6) | R(0,+6,0) | Out | - | - | - | - |
| 80 | 170 | Lid | knock 1 (to 0) | R(0,-6,0) | In | - | lid knock at 170 | - | - |
| 170 | 250 | Lid | knock 2 (to 8) | R(0,+8,0) | Out | **tell at 250**: Lock TierColor = truth, Glow 0 -> 4 | climb tone at the tier's step | - | - |
| 250 | 320 | Lid | knock 3 (to 0) | R(0,-8,0) | In | - | lid knock at 320 | - | - |
| 320 | 380 | Lid | knock 4 (to 10) | R(0,+10,0) | Out | - | - | - | - |
| 380 | 430 | Lid | knock 5 (to 0) | R(0,-10,0) | In | - | lid knock at 430 | - | - |
| 430 | 530 | Lid | hold (closed, lock glowing) | - | - | - | - | - | - |
| 530 | 690 | Lid | **burst**: open | R(0,+105,0) | Back | - | lid open + stinger Rare / Epic | VfxPoof at 530 | - |
| 530 | 650 | Reveal | rise + pop | L(0,0,+50) S×(23 x Ts) | Out | - | - | - | - |
| 650 | 750 | Reveal | settle = **cap point** | S×(0.8696) | InOut | - | - | - | HudRare / HudEpic, Zoom, 1.5 s |
| 750 | 1,100 | Reveal | look R(+30,0,0) 100, R(-60,0,0) 150, R(+30,0,0) 100 (K-look) | as listed | InOut, InOut, InOut | - | - | - | - |
| 1,100 | - | stand | **T_free**: walk-out; Lock Glow 0 and lid close at 1,500; next open at 1,750 (lid closed) | - | - | - | - | - | - |

Sum: 80 + 350 + 100 + 220 + 350 = 1,100 (calc).

**Chest C (T_free 1,350; cap point 1,350 + 120 = 1,470 <= 1,500)**

Climb on the lock plate: Legendary = Rare 435, Epic 510, **Legendary 580**; Mythic = Rare 355, Epic 435, Legendary
510, **Mythic 580**; Secret label = Rare 270, Epic 355, Legendary 435, Mythic 510, **Secret 580** (Mythic `Galaxy` 1,
Secret `Galaxy` 2 on the Lock). Lid knocks on the closing key ends that carry no climb step.

| t0 | t1 | object | action | delta | interp | material | sound | VFX | HUD |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 10 | Reveal | pre-arm, SetMesh | S×(0.05 / current) | Lin | - | press click | - | - |
| 0 | 80 | Lid | pops up (to 6) | R(0,+6,0) | Out | - | - | - | - |
| 80 | 680 | Lid | 8 knocks: (-6) 100, (+8) 90, (-8) 85, (+10) 80, (-10) 75, (+12) 70, (-12) 55, (+3) 45 - all R(0,x,0); lid angle 0, 8, 0, 10, 0, 12, 0, 3; key ends 180, 270, 355, 435, 510, 580, 635, 680 | as listed | opening keys Out, closing keys In | climb as above; truth at 580 | knocks at 180 and 635 (+ the free closing ends); tones on the climb | - | - |
| 680 | 880 | Lid | **silent hold**, lid ajar at 3 deg (lock at the truth, Glow 4) | - | - | - | nothing new | - | - |
| 880 | 1,040 | Lid | **burst**: open 3 -> 105 | R(0,+102,0) | Back | - | lid open + stinger Legendary / Mythic | VfxPoof at 880 | - |
| 880 | 1,020 | Reveal | rise + pop to 1.43 x Ts | L(0,0,+50) S×(28.6 x Ts) | Out | - | - | - | - |
| 1,020 | 1,100 | Reveal | to 1.3 x Ts | S×(0.9091) | InOut | - | - | VfxSpark at 1,100 | HudLegendary / HudMythic, Bounce, 2.0 s |
| 1,100 | 1,350 | Reveal | peak hold (end = **cap point**) | - | - | - | - | - | - |
| 1,350 | 1,550 | Reveal | **T_free**, settle, then walk-out | S×(0.7692) | InOut | Lock Glow 0 at 1,950 | lid close at 1,950 | - | HudServer; Small accolade |

Sum: 80 + 600 + 200 + 220 + 250 = 1,350 (calc).

**Chest S (T_free 2,800; cap point 2,800 + 120 = 2,920 <= 3,000)**

| t0 | t1 | object | action | delta | interp | material | sound | VFX | HUD |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 10 | Reveal | pre-arm, SetMesh | S×(0.05 / current) | Lin | - | press click | - | - |
| 0 | 80 | Lid | pops up (to 6) | R(0,+6,0) | Out | - | - | - | - |
| 80 | 1,180 | Lid | 12 knocks: (-6) 130, (+6) 120, (-6) 110, (+8) 105, (-8) 100, (+10) 95, (-10) 90, (+12) 85, (-12) 80, (+14) 75, (-14) 70, (+3) 40; lid angle 0, 6, 0, 8, 0, 10, 0, 12, 0, 14, 0, 3; key ends as geode S | as listed | open Out, close In | climb slots 830, 915, 995, 1,070, **1,140**, truth on 1,140, lower steps fill back toward Rare: Secret = Rare 830, Epic 915, Legendary 995, Mythic 1,070 (`Galaxy` 1), **Secret 1,140** (`Galaxy` 2 on the Lock); Mythic label = Rare 915 ... **Mythic 1,140**; Legendary label = Rare 995, Epic 1,070, **Legendary 1,140** | knocks on the free closing ends 210, 440, 645 (and 830 / 995 when they carry no step); tones on the climb by tier (§0) | - | - |
| 1,180 | 1,480 | Lid | **silent hold**, ajar (lock at the truth, Glow 4) | - | - | - | nothing new | - | - |
| 1,480 | 1,640 | Lid | **burst**: open (160 ms as K-lid-B) | R(0,+102,0) | Back | - | lid open + stinger of the label | VfxPoof + VfxSpark | - |
| 1,480 | 1,640 | Reveal | rise + pop | L(0,0,+50) S×(28.6 x Ts) | Out | - | - | - | - |
| 1,640 | 1,740 | Reveal | to 1.3 x Ts | S×(0.9091) | InOut | - | - | - | HUD line of the label, Bounce, 2.0 s |
| 1,740 | 1,900 | Reveal | hold | - | - | - | - | - | - |
| 1,900 | 2,500 | Reveal | turn 3 x R(+120,0,0), 200 ms each | as listed | In, Lin, Out | - | - | - | - |
| 2,500 | 2,800 | Reveal | hold (end = **cap point**) | - | - | - | - | - | - |
| 2,800 | 3,000 | Reveal | **T_free**, settle, then walk-out | S×(0.7692) | InOut | Lock Glow 0 and `Galaxy` 0 at 3,400 | lid close at 3,400 (`T_free` + 600) | - | HudServer; Large accolade |

Sum: 80 + 1,100 + 300 + 260 + 1,060 = 2,800 (calc).

**Lucky block [LB]** = the **egg** tables of §2.1 with these exact substitutions (same t, same sums):

| Egg row | Lucky block instead |
|---|---|
| `Egg` lift + wobble | `Block` (cube, pivot bottom centre) plays the same keys; the jiggle reads as "something inside" |
| M_Egg CrackAmount / CrackColor / CrackGlow, TierLight | `M_LuckyFace` on the block: `FaceColor` (the "?" faces; Common start = white) and `FaceGlow` take every tell and climb value; no plinth light |
| burst: Egg Hide + Shell1-4 | `Block` pops out: S×(1.1) 40 ms `Out`, then S×(0.04545) 80 ms `In`, Hide at burst + 120 (no shards) |
| Reveal pop | `Reveal` Show at burst, the pop keys plus L(0,0,+40) on the first key (rises out of the block) |
| egg regrows (at the walk's Hide) | the block regrows only on a station, at the same Hide tick (K-regrow on the block); an earned block is consumed (reset its scale with S×(20) while hidden) |

**Card pack [Pack]** = the **chest** tables with `Lid` = the foil flap (hinge at the top back edge, same pitch keys),
`Lock` = the pack's foil stripe material, `Reveal` = the card prop, **placed face-down** (its face toward -X, back to
the player); the card's showcase turn is a 180 deg flip that ends face to the player: 2 x R(+90,0,0) in place of the
B look / S turn, the class's showcase time split 50 / 50 (B 175 + 175 ms `In`, `Out` = the 350 ms of K-look; S 300 +
300 ms); a flip is meant to be quick and ends face-on, so it keeps the 2-key form; the walk-out is
"shrinks into the collection wall": K-walk with `Exit` toward the wall.

**Fish catch / grow reveal [Catch]** ([[systems/fishing-catch]], [[concepts/grow-hatch]]) = the **egg** tables of
§2.1 with these substitutions (same t, same sums, same caps):

| Egg row | Fish catch instead | Grow reveal instead |
|---|---|---|
| `Egg` lift + wobble | the bobber plays the same keys (it bobs and rocks on the water) | the ripe pod / bud on the plot plays the same keys |
| M_Egg crack lines, TierLight | the bobber's float ring carries `M_TierLight` (tell and climb) | the plot's soil ring carries `M_TierLight` |
| burst: Egg Hide + Shell1-4 | bobber Hide, VfxPoof = Small Splash at the water, no shells | pod: K-block-out, VfxPoof = Dust Poof, no shells |
| Reveal pop | the fish rises out of the water: L(0,0,+60) on the first pop key | the crop / creature rises: L(0,0,+40) on the first pop key |
| walk to the slot | into the player's cooler / bestiary (K-walk with `Exit` toward it) | stays on the plot (no walk) |
| HUD | the top-centre tier lines of §3.5 (never the centre box) | same |

### 2.4 ROLL / "ZIEHEN" (the honest decelerating pull)

**Why not a reel.** A slot reel or CS-style strip shows results that were not rolled passing or stopping next to the
marker (a near-miss by design) and is the casino look Fortnite's rules ban ([[systems/rng-roll]] §7). The honest
version keeps what a reel does to the body - **a fast run that slows down, one tick per step, and a hard stop** - but
only ever shows tiers **at or below** the result:

- **Tier ladder:** 7 segment props in a column on the altar (bottom Common ... top Secret), each with its own
  `M_TierLight` instance in its fixed tier colour, Glow 0 when unlit. All seven are always visible (the goal), unlit.
- **Orb:** the roll object on the altar (a sphere, a crystal, or a die without tier faces) spins and slows down.
- **The climb:** segment k lights after a fixed gap `d_k` = 80, 100, 120, 140, 160, 180 ms (k = 1 ... 6; the run
  decelerates). It lights segment 0 ... the result's segment and **locks** there: the locked segment flashes Glow 5
  for 150 ms (element flash on the object, [[juice-and-animation]] §0) with a lock "clunk", then holds Glow 4 (lower
  lit segments Glow 3). Glow 5 is the only value with a **white-hot core** (the emissive curve of §3.2 adds white
  above Glow 4), so the lock reads apart from the hold even where the tier colour is already bright. The gap schedule never
  depends on what lies above the result, there is no extra wait on the last step, and the stop is unmistakable.
- **The lock time is fixed per class** (A 200, B 420, C 750, S 1,300), so the run starts at
  `lock - (d_1 + ... + d_i)` for result segment i (calc). A Common lights its one segment at the lock time: no
  suspense where there is nothing to wait for.
- Each lit segment plays one climb tone at its tier's pitch (the one tier map of §0): Seg0-6 = -5, -3, 0, +2, +4, +7,
  +12 semitones = Playback Speed 0.749, 0.841, 1.000, 1.122, 1.260, 1.498, 2.000 (calc), so a Rare sounds the same on
  the roll as on an egg.
- The result appears on the reveal pedestal in front of the ring ([[systems/rng-roll]] §3), never as a centre card.

Objects: `Orb`, `Seg0-6`, `Reveal` (result prop on the pedestal, pre-armed), parked `VfxPoof` (at the pedestal),
`VfxSpark`, Audio Players. Ladder reset: every lit segment Glow 0 (and `Galaxy` 0) at `T_free + 500` (one tick),
skipped when a new roll starts first (the new roll clears the ladder at its t = 0).

**Roll A (T_free 680; cap point 520 + 120 = 640 <= 1,000)**

| t0 | t1 | object | action | delta | interp | material | sound | VFX | HUD |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 10 | Reveal | pre-arm, SetMesh | S×(0.05 / current) | Lin | - | Roll button click | - | - |
| 0 | 100 | Orb | lift | L(0,0,+10) | Quick | - | - | - | - |
| 100 | 200 | Orb | spin 3 x R(+120,0,0) in 33 / 33 / 34 ms (one full turn, so a die or crystal orb ends square) | as listed | In, Lin, Out | Uncommon: Seg0 Glow 3 at 120 | tone -5 at 120 | - | - |
| 200 | - | Seg | **lock**: Common = Seg0 lights here; Uncommon = Seg1 | - | - | Glow 5, back to 4 at 350 | Common tone -5 / Uncommon tone -3, + lock clunk | - | - |
| 200 | 300 | Orb | hold | - | - | - | - | - | - |
| 300 | 360 | Orb | **burst** pulse | S×(1.15) | Out | - | pop Common / Uncommon | VfxPoof at 300 | - |
| 360 | 460 | Orb | back down | S×(0.8696) L(0,0,-10) | InOut | - | - | - | - |
| 300 | 420 | Reveal | Show, pop | S×(23 x Ts) | Out | - | - | - | - |
| 420 | 520 | Reveal | settle = **cap point** | S×(0.8696) | InOut | - | - | - | HudNew if new (else "UNCOMMON - 1 IN 16" only on a new best) |
| 520 | 600 | Reveal | hop up | L(0,0,+10) | Out | - | - | - | - |
| 600 | 680 | Reveal | hop down | L(0,0,-10) | In | - | - | - | - |
| 680 | - | stand | **T_free**: keep / auto-delete / to storage; ladder off at 1,180 (skipped if a new roll starts first) | - | - | - | - | - | - |

Sum: 100 + 100 + 100 + 220 + 160 = 680 (calc).

**Roll B (T_free 1,090; cap point 740 + 120 = 860 <= 1,500)**

| t0 | t1 | object | action | delta | interp | material | sound | VFX | HUD |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 10 | Reveal | pre-arm, SetMesh | S×(0.05 / current) | Lin | - | click | - | - |
| 0 | 100 | Orb | lift | L(0,0,+10) | Quick | - | - | - | - |
| 100 | 200 | Orb | spin 1 | R(+120,0,0) | In | Epic: Seg0 at 120, Seg1 at 200 | tones -5, -3 | - | - |
| 200 | 300 | Orb | spin 2 | R(+120,0,0) | Lin | Rare: Seg0 at 240; Epic: Seg2 at 300 | tone -5 / 0 | - | - |
| 300 | 420 | Orb | spin 3 (slows to a stop) | R(+120,0,0) | Out | Rare: Seg1 at 320 | tone -3 | - | - |
| 420 | - | Seg | **lock**: Rare = Seg2, Epic = Seg3 | - | - | Glow 5, back to 4 at 570 | tone 0 / +2, clunk | - | - |
| 420 | 520 | Orb | hold | - | - | - | - | - | - |
| 520 | 680 | Orb | **burst** pulse (K-orb-pulse) | S×(1.15) 60 Out, S×(0.8696) L(0,0,-10) 100 InOut | - | - | stinger Rare / Epic | VfxPoof at 520 | - |
| 520 | 640 | Reveal | Show, pop | S×(23 x Ts) | Out | - | - | - | - |
| 640 | 740 | Reveal | settle = **cap point** | S×(0.8696) | InOut | - | - | - | HudRare / HudEpic "RARE - <NAME> - 1 IN 150", Zoom, 1.5 s |
| 740 | 1,090 | Reveal | look R(+30,0,0) 100, R(-60,0,0) 150, R(+30,0,0) 100 (K-look) | as listed | InOut, InOut, InOut | - | - | - | - |
| 1,090 | - | stand | **T_free**; ladder off at 1,590 | - | - | - | - | - | - |

Ladder steps (exact): Rare 240, 320, 420; Epic 120, 200, 300, 420. Sum: 100 + 320 + 100 + 220 + 350 = 1,090 (calc).

**Roll C (T_free 1,350; cap point 1,350 + 120 = 1,470 <= 1,500)**

| t0 | t1 | object | action | delta | interp | material | sound | VFX | HUD |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 10 | Reveal | pre-arm, SetMesh | S×(0.05 / current) | Lin | - | click | - | - |
| 0 | 100 | Orb | lift | L(0,0,+10) | Quick | - | - | - | - |
| 100 | 750 | Orb | spin 6 x R(+120,0,0): 90, 95, 105, 110, 120, 130 ms (2 turns, slowing) | as listed | 1 In, 2-5 Lin, 6 Out | ladder: Legendary 310, 390, 490, 610, **750**; Mythic 150, 230, 330, 450, 590, **750** (Seg5 `Galaxy` 1) | one tone per lit segment by tier (-5, -3, 0, +2, +4, +7) | - | - |
| 750 | - | Seg | **lock**: Legendary = Seg4, Mythic = Seg5 | - | - | Glow 5, back to 4 at 900 | clunk | - | - |
| 750 | 950 | Orb | **silent hold** | - | - | - | nothing new | - | - |
| 950 | 1,110 | Orb | **burst** pulse | K-orb-pulse | - | - | stinger Legendary / Mythic | VfxPoof at 950 | - |
| 950 | 1,090 | Reveal | Show, pop to 1.43 x Ts | S×(28.6 x Ts) | Out | - | - | - | - |
| 1,090 | 1,170 | Reveal | to 1.3 x Ts | S×(0.9091) | InOut | - | - | VfxSpark at 1,170 | HudLegendary / HudMythic "LEGENDARY - <NAME> - 1 IN 2,000", Bounce, 2.0 s |
| 1,170 | 1,350 | Reveal | peak hold (end = **cap point**) | - | - | - | - | - | - |
| 1,350 | 1,550 | Reveal | **T_free**, settle | S×(0.7692) | InOut | ladder off at 1,850 | - | - | HudServer "<NAME> ROLLED <RESULT> - 1 IN 2,000"; Small accolade |

Sum: 100 + 650 + 200 + 220 + 180 = 1,350 (calc).

**Roll S (T_free 2,800; cap point 2,800 + 120 = 2,920 <= 3,000)**

| t0 | t1 | object | action | delta | interp | material | sound | VFX | HUD |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 10 | Reveal | pre-arm, SetMesh | S×(0.05 / current) | Lin | - | click | - | - |
| 0 | 100 | Orb | lift | L(0,0,+10) | Quick | - | - | - | - |
| 100 | 1,300 | Orb | spin 9 x R(+120,0,0): 100, 110, 120, 125, 130, 135, 140, 150, 190 ms (3 turns, slowing) | as listed | 1 In, 2-8 Lin, 9 Out | ladder Seg0-6 at 520, 600, 700, 820, 960, 1,120, **1,300**; Seg5 `Galaxy` 1, Seg6 `Galaxy` 2 | tones -5, -3, 0, +2, +4, +7, +12 | - | - |
| 1,300 | - | Seg6 | **lock** | - | - | Glow 5, back to 4 at 1,450 | clunk | - | - |
| 1,300 | 1,600 | Orb | **silent hold** | - | - | - | nothing new | - | - |
| 1,600 | 1,760 | Orb | **burst** pulse | K-orb-pulse | - | - | Secret jingle | VfxPoof + VfxSpark | - |
| 1,600 | 1,760 | Reveal | pop to 1.43 x Ts | S×(28.6 x Ts) | Out | - | - | - | - |
| 1,760 | 1,860 | Reveal | to 1.3 x Ts | S×(0.9091) | InOut | - | - | - | HudSecret "<NAME> - 1 IN 250,000", Bounce, 2.0 s |
| 1,860 | 2,000 | Reveal | hold | - | - | - | - | - | - |
| 2,000 | 2,600 | Reveal | turn 3 x R(+120,0,0), 200 ms each | as listed | In, Lin, Out | - | - | - | - |
| 2,600 | 2,800 | Reveal | hold (end = **cap point**) | - | - | - | - | - | - |
| 2,800 | 3,000 | Reveal | **T_free**, settle | S×(0.7692) | InOut | ladder off at 3,300 | - | - | HudServer; Large accolade |

Sum: 100 + 1,200 + 300 + 260 + 940 = 2,800 (calc). Clearance and viewing distance: the S note of §2.1 - 4.5 m free
above the pedestal and the roll button **>= 6 m** from the reveal pedestal (the render needed ~11 m with its camera to
keep the head of a 1.43 x 2.5 peak in frame; at the usual 3-4 m the player sees its belly), else the Ts 2.0 fallback
(peak 343 cm, settle S×(0.9615) to 2.5). The first 420 ms of the spin (100-520) light no segment: kept as
anticipation, a tuning knob of §6.3 if the owner finds it slow. No camera device on big rolls (the old "Orbit camera 2 s" in
rng-roll is withdrawn: owner taste, no cutscene).

**Bonus roll (every 10th, x2 luck):** the Roll button's counter already says "x2 Luck Ready"; on that roll the orb's
lift key is L(0,0,+20), so its burst pulse comes down by the same 20 cm (K-orb-pulse with L(0,0,-20) on its second
key), and the ladder's unlit segments breathe Glow 0 -> 0.5 at t = 0 (one set) - nothing else changes, the class
decides the rest.

### 2.5 LANE SPAWN (steal sims: the walk is the showcase)

No press: t = 0 is the unit's appearance at the spawn arch; the tell runs **before** it. So the lane spawner must roll
each unit **2,000 ms before its slot** (a one-unit look-ahead queue; the lane spawns every 3 s, so it fits). Control is
never taken; the cap applies from the start of the tell (t = -1,000 / -2,000; at t = 0 for A) to the **cap point**
of §0 (end of the pop for A / B, end of the hold at 1.3x for C / S); tell and pop are both server events, so no ping
is added, and C / S keep the same 120 ms of headroom as the opens. Objects: `ArchStrip` (the arch's existing light
strip with `M_TierLight`), `Unit` (pooled lane prop, pre-armed at 0.05, parked **150 cm in front of the arch mouth**,
outside the arch), parked `VfxPoof` and `VfxSpark` at that spot, the arch Audio Players (spatial, heard from the
plots). Walk: K-lane-step pairs at 1 m/s ([[juice-and-animation]] §2.1 recipe 17) in one OneShot per 10 m lane
segment. Clearance: a C / S unit peaks at 1.43 x Ts x 120 cm (Legendary 257, Mythic 343, Ts 2.5: 429 cm, calc), taller
than a 290-380 cm spawn arch ([[object-design]] §2.5), so it pops in the open in front of the arch; or size the
arch to >= 450 cm.

**Lane A (appearance -> cap point 220 <= 1,000)**

| t0 | t1 | object | action | delta | interp | material | sound | VFX | HUD |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 120 | Unit | Show, pop | S×(23 x Ts) | Out | - | soft pop (spatial, -6 dB) | - | - |
| 120 | 220 | Unit | settle (full size) | S×(0.8696) | InOut | - | - | - | - |
| 220 | end | Unit | walk: [L(+20 lane,0,+4) 200 Out, L(+20 lane,0,-4) 200 In] repeated | as listed | Out / In | - | - | - | - |

**Lane B (tell -> cap point 1,000 + 220 = 1,220 <= 1,500)**

| t0 | t1 | object | action | delta | interp | material | sound | VFX | HUD |
|---|---|---|---|---|---|---|---|---|---|
| -1,000 | - | ArchStrip | **tell** | - | - | TierColor = truth, Glow 0 -> 4 | arch tone at the tier's step (spatial, 32 m) | - | - |
| 0 | 120 | Unit | Show, pop | S×(23 x Ts) | Out | - | stinger Rare / Epic (spatial at the arch) | VfxPoof | - |
| 120 | 220 | Unit | settle | S×(0.8696) | InOut | - | - | - | - |
| 220 | end | Unit | walk | K-lane-step | - | ArchStrip Glow 0 at 1,000 | - | - | - |

**Lane C (tell -> cap point 1,000 + 350 = 1,350; + 120 headroom = 1,470 <= 1,500)**

| t0 | t1 | object | action | delta | interp | material | sound | VFX | HUD |
|---|---|---|---|---|---|---|---|---|---|
| -1,000 | -775 | ArchStrip | climb: Mythic Rare -1,000, Epic -920, Legendary -845, **Mythic -775** (`Galaxy` 1); Legendary Rare -920, Epic -845, **Legendary -775** | - | - | TierColor per step, Glow 3 | arch tone per step (0, +2, +4, +7) | - | - |
| -775 | 0 | ArchStrip | hold, glowing | - | - | Glow 4 at -775 | - | - | - |
| 0 | 140 | Unit | Show, pop to 1.43 x Ts | S×(28.6 x Ts) | Out | - | stinger Legendary / Mythic (spatial) | VfxPoof | HudServer to **all**: "LEGENDARY <NAME> ON THE LANE!", 3.0 s |
| 140 | 220 | Unit | to 1.3 x Ts (full) | S×(0.9091) | InOut | - | - | VfxSpark at 220 (full size, as every class C) | - |
| 220 | 350 | Unit | hold at 1.3x (end = **cap point**) | - | - | - | - | - | - |
| 350 | 550 | Unit | settle to Ts | S×(0.7692) | InOut | ArchStrip Glow 0 at 1,000 | - | - | - |
| 550 | end | Unit | walk | K-lane-step | - | - | - | - | - |

**Lane S (tell -> cap point 2,000 + 800 = 2,800; + 120 headroom = 2,920 <= 3,000)**

Climb slots -2,000, -1,900, -1,800, -1,700, **-1,600**: the truth (the unit's real label) sits on -1,600 and the
lower steps fill back toward Rare, as Egg S (a Mythic label: Rare -1,900 ... **Mythic -1,600**; the free slot plays
nothing).

| t0 | t1 | object | action | delta | interp | material | sound | VFX | HUD |
|---|---|---|---|---|---|---|---|---|---|
| -2,000 | -1,600 | ArchStrip | climb Rare -2,000, Epic -1,900, Legendary -1,800, Mythic -1,700 (`Galaxy` 1), **Secret -1,600** (`Galaxy` 2) | - | - | per step, Glow 3 -> 4 at -1,600 | arch tones by tier (0, +2, +4, +7, +12) | - | - |
| 0 | 160 | Unit | Show, pop to 1.43 x Ts | S×(28.6 x Ts) | Out | - | stinger of the label (Secret jingle, spatial, 64 m) | VfxPoof + VfxSpark | HudServer to all: "SECRET <NAME> ON THE LANE!", 3.0 s |
| 160 | 260 | Unit | to 1.3 x Ts (full) | S×(0.9091) | InOut | - | - | - | - |
| 260 | 800 | Unit | hold (end = **cap point**) | - | - | - | - | - | - |
| 800 | 1,000 | Unit | settle | S×(0.7692) | InOut | ArchStrip Glow 0 at 2,000 | - | - | - |
| 1,000 | end | Unit | walk | K-lane-step | - | - | - | - | - |

One server line per lane unit (at t = 0, not before: a line before the climb would name the truth while the arch is
still on its first step). The buyer gets the accolade when it lands on his pedestal (C Small, S Large), not at the
spawn.

---

## 3. Build sheets

### 3.1 Keyframe lists (shorthand of the §5 builder)

The §5 builder is `KD(Ms, L:vector3, Yaw, Pitch, Roll, S:vector3, E:int)` with the easing codes 0 Lin, 1 In, 2 Out,
3 InOut, 4 Back, 5 Quick. The rows below are shorthand: `KD(ms, L, R, S, interp)` with any missing part = `L0`, `R0`
or `S×1`; `R(y,p,r)` = the three angle arguments; `Out` = code 2 and so on. Calc for every inverse: the next key =
target / previous target (keys chain, scale multiplies [API]).

| ID | Object | Keys in order | Calc / net |
|---|---|---|---|
| K0 pre-arm | Reveal / Unit (hidden) | KD(10, L0, R0, S×(0.05 / Cur), Lin) | Cur = the tracked current uniform scale (1.0 first time; 0.05 after a walk-out, so the key is S×1 = no-op) |
| K-egg-A | Egg | KD(100, L(0,0,8), R0, S×1, Quick), KD(110, L0, R(0,0,6), S×1, Out), KD(90, L0, R(0,0,-12), S×1, InOut), KD(70, L0, R(0,0,12), S×1, InOut), KD(50, L(0,0,-8), R(0,0,-6), S×1, In) | angles 6, -6, 6, 0; Z +8 -8 = 0; sum 420 |
| K-egg-B | Egg | KD(120, L(0,0,10), Quick), then R(0,0,x) for x = +8 (120 Out), -16 (105), +19 (90), -22 (80), +25 (65) (InOut), -14 with L(0,0,-10) (50 In) | angles 8, -8, 11, -11, 14, 0; sum 630 |
| K-egg-C | Egg | KD(150, L(0,0,12), Quick), then x = +8 (100 Out), -16 (90), +19 (85), -22 (80), +24 (75), -26 (70), +28 (55) (InOut), -15 with L(0,0,-12) (45 In) | angles 8, -8, 11, -11, 13, -13, 15, 0; sum 750; half-period 100 -> 45 = 0.45x [CODE ratio 0.43-0.44] |
| K-egg-S | Egg | KD(200, L(0,0,15), Quick), then x = +6 (140 Out), -12 (130), +14 (120), -16 (115), +18 (110), -20 (100), +22 (95), -24 (90), +26 (85), -28 (80), +29 (75) (InOut), -15 with L(0,0,-15) (60 In) | angles 6, -6, 8, -8, 10, -10, 12, -12, 14, -14, 15, 0; sum 1,400 |
| K-shell 1 | Shell1-4: Shell1 front-left (+X, +Y), Shell2 front-right (+X, -Y), Shell3 back-left (-X, +Y), Shell4 back-right (-X, -Y); left = +Y = the player's left as he faces the egg from +X | Shell1 KD(150, L(+35,+35,+20), R(0,-30,+30), Out); Shell2 KD(150, L(+35,-35,+20), R(0,-30,-30), Out); Shell3 KD(150, L(-35,+35,+20), R(0,+30,+30), Out); Shell4 KD(150, L(-35,-35,+20), R(0,+30,-30), Out). Rule: pitch = -30 x sign(X), roll = +30 x sign(Y) (§0 expected signs: -pitch tips the top toward +X, +roll toward +Y) | every piece tips its top outward; VERIFY with §6.2 test 3 - expected: Shell1 tips toward the player and his left; if the test shows the opposite, flip the sign of every roll (and pitch) here and in K-half together |
| K-shell 2 | Shell1-4 | KD(120, L(±10, ±10, -40), R0, S×(0.1), In) in the **same list** as K-shell 1; Hide at burst + 270 (S: + 310, §2.1); reset while hidden at `T_free`: TeleportTo the home **transform** (absolute, scale included; VERIFY §6.2 test 9); fallback TeleportTo home + KD(10, S×(10.0)) | 0.1 x 10 = 1.0 |
| K-pop AB | Reveal | KD(120, S×(23 x Ts), Out), KD(100, S×(0.8696), InOut) | 0.05 x 23 Ts = 1.15 Ts; x 1/1.15 = Ts |
| K-pop C | Reveal | KD(140, S×(28.6 x Ts), Out), KD(80, S×(0.9091), InOut) | 0.05 x 28.6 Ts = 1.43 Ts = 1.1 x 1.3 Ts; x 1/1.1 = 1.3 Ts |
| K-pop S | Reveal | KD(160, S×(28.6 x Ts), Out), KD(100, S×(0.9091), InOut) | as C, slower |
| K-show (one list per class, started at the burst) | Reveal | A: K-pop AB + K-hop; B: K-pop AB + K-look; C: K-pop C + KD(180, L0, R0, S×1, Lin) (peak hold as a 0-delta key; geode / chest C 250); S: K-pop S + hold + K-turn(200) + hold, holds per container so the list ends at `T_free` 2,800: egg KD(100) + KD(140) (burst 1,700: 260 + 100 + 600 + 140 = 1,100), geode / chest KD(160) + KD(300) (burst 1,480: 260 + 160 + 600 + 300 = 1,320), roll KD(140) + KD(200) (burst 1,600: 260 + 140 + 600 + 200 = 1,200) (calc) | ends exactly at `T_free`; no second `SetAnimation` on `Reveal` before the list is done (§0) |
| K-settle | Reveal (C, S) | KD(200, S×(0.7692), InOut) | 1.3 Ts x 1/1.3 = Ts |
| K-hop | Reveal (A) | KD(80, L(0,0,10), Out), KD(80, L(0,0,-10), In) | net 0 |
| K-look | Reveal (B) | KD(100, R(+30,0,0), InOut), KD(150, R(-60,0,0), InOut), KD(100, R(+30,0,0), InOut) | net 0 deg; 350 ms; the face stays within 30 deg of the player; every key reverses the turn of the one before, so each starts and ends at rest: no velocity jump at the pop settle, at the two reversals or into K-walk at `T_free` (the old Out / InOut / In left the rest at peak speed and hit `T_free` at peak speed, about 2x the average); 10-13 deg per 30 fps frame on average, about 15-27 at the middle of a key (calc: an ease-in-out peaks at roughly 1.5-2x its average; VERIFY the curve in the editor) |
| K-turn | Reveal (S: 200 each) | KD(200, R(120,0,0), In), KD(200, R(120,0,0), Lin), KD(200, R(120,0,0), Out) | 360 deg, each key < 180; 600 ms = 20 deg per 30 fps frame (B no longer turns: §1) |
| K-walk | Reveal | (C / S: K-settle first, same list) KD(100, L(30 Exit.X, 30 Exit.Y, 15), Out), KD(100, L(30 Exit.X, 30 Exit.Y, -15), In), KD(60, S×(1.1), Out), KD(140, S×(0.04545 / Ts), In); Hide; TeleportTo the home transform at scale 0.05 (absolute re-base, VERIFY test 9; fallback TeleportTo home and keep the ratio) | Ts x 1.1 x 0.04545 / Ts = 0.05 = pre-armed for next time; 400 ms (C / S 600 with the settle); in the Hide tick: K-slot and K-regrow start |
| K-slot | Slot (the result's display prop in its slot: index shelf, plot pedestal, cooler; hidden, pre-armed at 0.05 of its display scale by K0) | Show in the K-walk Hide tick; KD(120, S×(23), Out), KD(100, S×(0.8696), InOut) (= [[juice-and-animation]] recipe 4) | 0.05 x 23 x 0.8696 = 1.0 x display scale; 220 ms (A / B `T_free` + 400-620, C / S + 600-820); no sound of its own (two-cue rule; the B+ stinger tail is still ringing); the slot must be visible from the stand (§2 intro: <= 10 m, +/-45 deg of the opener's view, nothing between) |
| K-regrow | Egg / Block (hidden) | starts in the K-walk Hide tick (`T_free` + 400; C / S + 600), never earlier (the creature stands on the egg home until then); TeleportTo the home transform scaled to 0.05 (absolute re-base, VERIFY test 9); Show; KD(120, S×(23), Out), KD(100, S×(0.8696), InOut). Fallback: TeleportTo home; KD(10, S×(0.05 / Cur)); wait for its MovementCompleteEvent (about one tick); Show; the same two keys | 0.05 x 23 x 0.8696 = 1.0; 220 ms, next open accepted at `T_free` + 620, C / S + 820 (fallback about + 670 / + 870). Repeat-A egg bursts squashed (1.08, 1.08, 0.92): the fallback first key is S×(0.0463, 0.0463, 0.0543) (calc: 0.05 / 1.08, 0.05 / 0.92); the absolute re-base needs nothing |
| K-squash-hit | Geode | KD(60, S×(1.06,1.06,0.94), Out), KD(90, S×(0.9434,0.9434,1.0638), Back) | 1.06 x 0.9434 = 1.0; 0.94 x 1.0638 = 1.0 |
| K-geode-final | Geode | KD(80, S×(1.10,1.10,0.90), Out), then the class rattle; first rattle key carries S×(0.9091,0.9091,1.1111) | A bursts squashed: reset with that ratio while hidden |
| K-geode-C | Geode | rattle R(0,0,x): +4 (100 Out), -8 (90), +10 (85), -12 (80), +14 (75), -16 (70), +18 (55) (InOut), -10 (45 In) | angles 4, -4, 6, -6, 8, -8, 10, 0 |
| K-half | HalfL (+Y side) / HalfR (-Y side) | HalfL KD(150, L(0,+25,0), R(0,0,+40), Back); HalfR KD(150, L(0,-25,0), R(0,0,-40), Back) (25 cm out so the lit halves stay visible beside a 1.5x creature); later KD(150, S×(0.1), In), Hide, then (same tick) the halves' `M_Geode` instances back to idle and reset TeleportTo + S×(10) | roll = +40 x sign(Y): both halves tip their tops outward, the same rule as K-shell 1 (§0 expected signs); VERIFY with §6.2 test 3 - expected: +roll tips HalfL's top toward +Y (away from HalfR); if the test shows the opposite, flip K-half and K-shell 1 together |
| K-lid-B | Lid | R(0,x,0): +6 (80 Out), -6 (90 In), +8 (80 Out), -8 (70 In), +10 (60 Out), -10 (50 In); burst +105 (160 Back); close -105 (250 In) | lid angles 6, 0, 8, 0, 10, 0, 105, 0 |
| K-orb-pulse | Orb | KD(60, S×(1.15), Out), KD(100, L(0,0,-10), S×(0.8696), InOut); bonus roll (lift +20): L(0,0,-20) | net scale 1.0, back down to the altar by the lift of that roll |
| K-orb-pulse-R | Orb (repeat forms: no lift) | KD(60, S×(1.15), Out), KD(100, S×(0.8696), InOut) | net 0: the orb never sinks on repeats |
| K-block-out | Block [LB] | KD(40, S×(1.1), Out), KD(80, S×(0.04545), In), Hide; reset S×(20) | 1.1 x 0.04545 = 0.05; x 20 = 1.0 |
| K-lane-step | Unit | KD(200, L(20 Lane.X, 20 Lane.Y, 4), Out), KD(200, L(20 Lane.X, 20 Lane.Y, -4), In) | 40 cm / 400 ms = 1 m/s; 25 pairs per 10 m segment |

### 3.2 Materials (parameter names are the contract between the mesh artist and the Verse)

| Material (asset -> Verse class `<Name>_material` in Assets.digest.verse [API]) | Parameters (type) | Values |
|---|---|---|
| `M_Egg` on every egg (and sealed Star shells) | `CrackAmount` (float: 0 = smooth, 1 = all crack lines; a mask threshold), `CrackGlow` (float, emissive of the lines), `CrackColor` (color), `Galaxy` (float: 0 off, 1 = galaxy scroll tinted by the colour = Mythic, 2 = + cyan hue cycle = Secret; mask `saturate(Galaxy)`, hue cycle `saturate(Galaxy - 1)`) | idle 0 / 0 / white / 0; steps per table; Mythic step `Galaxy` 1, Secret step 2; all back to idle at the egg reset |
| `M_Egg` instances on `Shell1-4` (one per piece; the pieces carry the egg's crack-line mask on the same UVs, so the lines match across the cut) | same four names | idle 0 / 0 / white / 0; in the tick of the egg's last pre-burst set (A 370: CrackAmount 1.0; B 515; C / S the truth step) they take the egg's values - CrackAmount 1.0, CrackColor = truth, CrackGlow 4, `Galaxy` of the truth; back to idle with the egg reset at `T_free` (the pieces are hidden by then) |
| `M_Geode` | same four names | same; per-hit glow 1 (earlier hits), **2 on the pre-final hit H-1** |
| `M_Geode` instances on `HalfL` / `HalfR` | same four names | copy the geode in the tick of its last pre-burst set (A t = 0, B 80, C / S the truth step); back to idle in the halves' Hide tick (`T_free` + 150: A 610, B 1,200, C 1,500, S 2,950), not with the geode at `T_free` - the halves are still visible while they shrink, and a reset then would snap the glow off on screen (the egg-shell rule: reset only while hidden) |
| `M_TierLight` on the plinth ring, chest lock, ladder segments (one instance each), lane arch strip | `TierColor` (color), `Glow` (float), `Galaxy` (as above) | off 0; every lower climb step 3; **every truth step 4** (B tell, the top step of C / S, lane tells; held through the silent hold); ladder lock 5 for 150 ms, then 4 |
| `M_LuckyFace` on lucky blocks | `FaceColor` (color), `FaceGlow` (float), `Galaxy` | idle white / 1.0 / 0; tell and climb as `M_TierLight` |

**One emissive curve for every glow parameter** (`Glow`, `CrackGlow`, `FaceGlow`; render round: with an unstated curve
Glow 4 already clipped and the Glow 5 lock looked like the hold):

`Emissive (linear) = Color_linear x Glow x k  +  (1, 1, 1) x saturate(Glow - 4) x W`, default **k = 0.25, W = 1.5** (k 0.5 washed Glow 3-4 to pastel in the preview render; at 0.25 tier hues stay rich and Glow 5 still reads white)
(default; the colour is converted from sRGB to linear in the material).

| Glow | Use | Brightest channel (calc, a fully saturated channel = 1.0 linear) | Look |
|---|---|---|---|
| 1 | earlier pickaxe hits, idle lucky face | 0.5 | faint lines |
| 2 | pre-final hit H-1, wake pulse | 1.0 | lit |
| 3 | lower climb steps, lower lit ladder segments | 1.5 | bright, tier colour |
| 4 | every truth step, the hold | 2.0 | brightest **coloured** value: must not clip (§6.2 test 12) |
| 5 | roll lock flash, 150 ms | 2.5 + 1.5 white on every channel | white-hot core: the tier colour washes toward white, unmistakably not the hold |

Only Glow 5 gets the white term, so 3 -> 4 is a brightness step in the tier colour and 4 -> 5 a change of colour
temperature, which survives tone mapping. Tune `k` per map with test 12 (Glow 4 must stay below clipping in the game's
lighting, day and night); never raise a truth step above 4 to make it read - lower `k` instead.

The galaxy look is a **parameter, not an MI swap**: no `SetMaterial` during a reveal, so the Verse instance bound at
OnBegin stays the one on the prop and every later parameter set lands (a swap would leave `EggM` pointing at a
material the egg no longer uses).

Rules: create each material instance **inside a method** (OnBegin), not as a class-field default (FORT-830305, forum,
UNCONFIRMED fix); set the instance on the prop first, then change parameters - changes after `SetMaterial` update
live [API asset reflection]. One parameter set = one server event: a climb step sets `CrackColor` + `TierColor` +
`Glow` in the **same tick**, and the truth step also sets the four shell (two half) instances in that tick - more
parameter sets, no extra server event. SetMaterial does nothing when the player is more than ~150 m from the prop origin
(FORT-978389, UNCONFIRMED) - stands within 150 m of where players stand. Tier colours: tier index table of §0.

### 3.3 Sound list (Audio Player devices; spatial at the stand unless noted)

Exact Creative library asset names were not checked: pick by ear with the search words, keep one family per map,
library audio only ([[object-design]] §3). Attenuation 4 m inner / 32 m outer (units unverified [[juice-and-animation]] §7);
"Can be heard by" = all (others hear stand sounds), 2D only where noted.

| Cue (device) | Length | Library search words | When | Pitch / variants |
|---|---|---|---|---|
| `SndClickA`, `SndClickB` | <= 80 ms | "wood knock", "tick", "ceramic tap" | every wobble / rattle extreme without a climb step | 2 devices alternating (Playback Speed 1.0 / 1.06) |
| `SndKnock` (chest) / `SndTick` (geode) | <= 80 ms | "box knock", "stone click" | lid closes / rattle ends | 2 alternating |
| `SndClimbM5, M3, 0, 2, 4, 7, 12` | **<= 120 ms** (steps are 70-100 ms apart, so only the tail of the previous chime overlaps) | one bright "chime" / "bell ping" file | each tell / climb step; ladder segments | the tier map of §0: Playback Speed 0.749, 0.841, 1.000, 1.122, 1.260, 1.498, 2.000 (one device per step: pitch is not settable per play from Verse); egg / geode / chest / lane stands need only 0 ... 12 (5 devices), the roll ladder all 7; if 2.0x sounds thin, use a pre-pitched file for Secret |
| `SndCrack1`, `SndCrack2` | 200 ms (multi-open groups: <= 120 ms) | "eggshell crack", "ice crack", "rock break" (geode) | every burst | 2 devices, alternating |
| `SndPopCommon`, `SndPopUncommon` | <= 200 ms | "soft pop"; pop + "tick" | class A burst | - |
| `SndStingRare / Epic / Legendary / Mythic / Secret` | 0.5 / 0.8 / 1.2 / 1.8 / 1.8 s | "chime", "two-note rise", "brass sting", "fanfare short", own jingle | class B / C / S burst; may ring past `T_free` | Secret heard to 64 m |
| `SndLock` (roll) | 150 ms | "clunk", "latch" | ladder lock | - |
| `SndLidOpen`, `SndLidClose` | 250 ms | "chest open", "wood creak" | chest burst / close | - |
| `SndHit0 ... SndHit12` (geode) | <= 150 ms | "pickaxe stone hit" | per hit at the hitter's count | 0, +2, +4, +5, +7, +9, +11, +12 = 1.000 ... 2.000 (8 devices; race geodes only need them all) |
| `SndArch` (lane) | <= 120 ms | the climb chime, lower octave | lane tell / climb | its own 0, +2, +4, +7, +12 set at the arch |

Overlap check: at most two cues at once (crack + stinger at the burst; a climb chime + the tail of the one before);
the silent hold plays nothing new; the press click is the Button device's own sound where it has one (verify: whether
the device plays one, and whether it plays client-side and so hides the ping; [[juice-and-animation]] §2.0).

### 3.4 VFX (parked VFX Spawners, `Restart()` [API]; never spawned at runtime)

| Spawner (per stand / pedestal / chest / arch) | Preset | Fires |
|---|---|---|
| `VfxPoof` | Dust Poof (burst) | every burst (A, B, C, S), at the shell / halves / lid / block / arch; on the roll at the result pedestal |
| `VfxSpark` | a short sparkle burst (VERIFY the preset name and whether the VFX Spawner offers a colour tint; else pick from the sourced list of [[juice-and-animation]] §1: Dust Poof, Small Splash, Explosion S) | C at full size (1.3x), S at the burst |

Budget: at most 2 bursts per reveal and per view ([[juice-and-animation]] §8); multi-open fires one `VfxPoof` for the
batch (on the best egg) plus `VfxSpark` if the best is C / S; nothing on lane A spawns (every 3 s).

### 3.5 HUD and accolades

| Device | Text (`SetText`, <= 150 chars, `<localizes>`) | Intro | Display time | To | When |
|---|---|---|---|---|---|
| `HudNew` | "NEW! PEBBLIT" | Zoom | 1.5 s | opener | class A full size, only for a new index entry |
| `HudRare`, `HudEpic` (text colour = tier) | "RARE - SAPPHLING" (roll: "- 1 IN 150") | Zoom | 1.5 s | opener | class B full size |
| `HudLegendary`, `HudMythic` | "LEGENDARY - RUBRAX" | Bounce | 2.0 s | opener | class C full size (1.3x) |
| `HudSecret` | "SECRET - <NAME> - 1 IN 25,000" | Bounce | 2.0 s | opener | class S with the Secret label (an S result with another label uses its label's device + the "1 IN N" line) |
| `HudServer` | "<PLAYER> HATCHED A LEGENDARY RUBRAX!" / ROLLED / CRACKED / OPENED; lane: "LEGENDARY <NAME> ON THE LANE!" | Slide | 3.0 s | everyone except the opener (lane: everyone) | C / S at `T_free`; lane at 0; delayed wake: every class (§2.2) |
| `AccSmall`, `AccLarge` (Accolades) | - | - | - | opener | C / S at `T_free`; never in auto mode (AFK XP rule) |

All lines top-centre under the watermark, never the centre box ([[hud-budget]] (f) rule 2). Set each device's
display time in the editor or call `SetDisplayTime(1.5 / 2.0 / 3.0)` in OnBegin [API]. One transient at a time
([[hud-budget]] (f) rule 10): the server broadcaster holds a `HudServer` line for a player whose own tier line is
still showing (<= 2 s) and drops it after that. Broadcast cap: one `HudServer` line per 30 s per server
([[game-feel-rules]] §7): a C line inside the 30 s is dropped; an S line waits up to 10 s, then drops. Player names: Verse has no confirmed way to put a
player's display name into a `message` (UNCONFIRMED) - test it; the fallback text is "A LEGENDARY RUBRAX WAS
HATCHED!" plus the "BEST TODAY" world board via Player Reference ([[systems/rng-roll]] §3).

### 3.6 Per-stand device list (egg stand; others substitute their objects)

Props: Egg, Shell1-4, Reveal, TierLight = 7 (all animatable, movable, structural grid off, collision off except the
Egg); one Reveal is enough even for auto-open, because the egg only regrows after the walk (§2 intro), so no second
Reveal can be needed while the first walks. Material instances: 1 `M_TierLight` + 5 `M_Egg` (egg + four shells). The
slot props (K-slot) belong to the slots, not the stand. Devices: Button (or the stand's Trigger + interact),
VfxPoof, VfxSpark, SndClickA/B, SndCrack1/2, SndPopCommon, SndPopUncommon, SndClimb0/2/4/7/12,
SndStingRare/Epic/Legendary/Mythic/Secret (16 Audio Players, one set per stand), HudNew, HudRare, HudEpic,
HudLegendary, HudMythic, HudSecret (one set per stand: `SetText` changes the device's text for everyone, so a shared
device could change a line another opener is still reading), HudServer (one per server, behind one broadcaster),
AccSmall, AccLarge (shared; an accolade has no text). Sharing sound or HUD sets between stands only where the stands
can never run at the same time (VERIFY first: whether a playing Audio Player follows `TeleportTo`, and the
per-agent custom-message overload of the HUD device, research_api §5). Wire each as a **single** `@editable` field,
not an array (array references fail through the MCP device tools - owner memory).

---

## 4. Repeat, skip, multi-open, auto, others' reveals

**Repeat (from the 2nd open of the same egg / vein / station / chest type in a session, per player):**

| Container | Class A | Class B | C / S |
|---|---|---|---|
| Egg / lucky block | squash KD(80, S×(1.08,1.08,0.92), Out); burst at 80; K-pop AB 80-300; `T_free` **300** (no hop); K-walk 300-700, K-regrow + K-slot 700-920, **next open 920**; the egg bursts squashed, so its reset while hidden undoes the squash: K-regrow by absolute re-base, or the fallback key S×(0.0463, 0.0463, 0.0543); lucky block: K-block-out after the squash, reset S×(18.52, 18.52, 21.74) instead of S×(20) (calc: 20 / 1.08, 20 / 0.92) | tell at 0 (truth colour at once, Glow 4); squash 0-80; wobble R(0,0,x): +10 (80, with S×(0.9259,0.9259,1.0870)), -20 (70), +20 (55), -10 (45); burst 330; pop 330-550; `T_free` **550** (no look); K-walk 550-950, K-regrow + K-slot 950-1,170, **next open 1,170** | never shortened |
| Geode | burst on the final hit: pop 0-220, `T_free` **220** | unchanged (the hits are the anticipation) | never |
| Roll | ladder lights + locks at 0; orb pulse 0-160 (K-orb-pulse-R: no lift, so no sink); pop 0-220; `T_free` **220** | orb spins 3 x R(+120,0,0), 60 ms each, 0-180 (In, Lin, Out), no lift; ladder steps 60 ms apart, lock at 180 (Rare: 60, 120, 180; Epic: 0, 60, 120, 180); burst 240 with K-orb-pulse-R; pop 240-460; `T_free` **460** | never |
| Chest | no repeat form (chests are rare) | - | - |

Repeat forms burst **without shell pieces** (Egg Hide + VfxPoof + crack): the 270 ms shell flight would still run at
`T_free` (A 80 + 270 = 350 > 300; B 330 + 270 = 600 > 550), where the shells are reset.

**Skip (a second press by the opener on the same stand during a reveal):** allowed only once the truth is shown, it
jumps the timeline to the burst. State cues before the burst (materials, Show / Hide) fire at once; clicks and climb
tones before the burst are dropped; the burst, stinger, pop and HUD play normally. Presses before the allowed ms are
ignored.

| Container | A: from -> to | B | C | S |
|---|---|---|---|---|
| Egg / lucky block | 0 -> 420 | 515 -> 730 | 650 -> 950 | 1,340 -> 1,700 |
| Geode (post-hit) | - (80 ms anyway) | 80 -> 480 | truth step -> 880 | 1,070 -> 1,480 |
| Chest | 0 -> 160 | 250 -> 530 | 580 -> 880 | 1,140 -> 1,480 |
| Roll | 200 -> 300 | 420 -> 520 | 750 -> 950 | 1,300 -> 1,600 |
| Lane | no skip (nobody waits) | | | |

A paid "faster hatch" pass sells nothing next to free repeat / skip: do not sell it ([[systems/pet-egg-hatch]] §9).

**Multi-open (one press opens 3 or 8 eggs; lucky blocks the same):** every egg bursts **whole** (K-block-out, no
shell pieces), so one press stays inside [[juice-and-animation]] §8 (<= 10 one-shot animations per player event).
- **x3:** three plinths in a row facing the player, **300 cm** apart along Y (**450 cm** when the egg can give Mythic
  or rarer: the creature's footprint at its 1.43x peak, [[object-design]] §2.1, §2.3); one Reveal per plinth;
  3 eggs + 3 Reveals = 6 one-shots.
- **x8:** eight small eggs (80 cm, the carried size of [[object-design]] §2.2) on a 2 x 4 grid at 120 cm pitch; only
  the best egg's creature pops on the stand (its Reveal is teleported to the best egg's spot while hidden; every other
  egg is gone by then); the other seven pop in their slots (K-slot): all seven `Show` in one tick at `T_free`, slot
  j (j = 0 ... 6) starting its list with a lead key KD(30 x j, L0, R0, S×1, Lin) (the burst stagger's trick, 30 ms
  apart, a ripple), so the last ends at `T_free` + 180 + 220 = + 400, the best walker's Hide, before the regrow
  starts; 8 eggs + 1 Reveal = 9 one-shots at the burst. Concurrent one-shots per press, counted over the whole press
  and not only the burst (calc): `T_free` ... + 400: 7 slot lists + the best Reveal's K-walk = 8; + 400 ... + 620
  (C / S + 600 ... + 820): 8 K-regrow + the best's K-slot = 9 (the old 100 ms cascade, ending at + 820, overlapped
  the regrow with 3 more pops: 12, over the cap). Spread the slot pops wider only by also delaying the regrow.

One shared wind-up: **all eggs play the timeline of the batch's best class**; the shared TierLight climbs with the
best egg; each other egg's crack lines take its own true colour at the shared tell moment (B 515, C / S the first
climb step). Bursts:

| | Group 1 (lower half of the others) | Group 2 (the rest of the others) | Best egg | Within a group (x8) |
|---|---|---|---|---|
| burst at | `Tb` (class burst ms) | `Tb + 70` | `Tb + 140` | egg j (j = 0 ... 3) starts its K-block-out after a lead key KD(15 x j, L0, R0, S×1, Lin): at most 45 ms, under the 70 ms group gap, so the best egg stays last; every egg's Hide fires in **one tick at `Tb + 260`** (the end of the best egg's K-block-out; the others sit at 0.05 until then), so the stagger costs no server events |

Reveal `Show` + pop fire at the group ticks (`Tb`, `Tb + 70`, `Tb + 140`: >= 50 ms apart). To stay in the caps, multi
drops the A hop and B look and shortens the C peak hold; `T_free` = the end of the last pop (the best egg's): A best
pops 560-780, `T_free` 780; B 870-1,090, `T_free` 1,090; C 1,090-1,310, hold to 1,350; S 1,840-2,100, showcase to
2,800 (calc). Sound: one crack (<= 120 ms) at `Tb` for groups 1 and 2 together, one crack + the stinger for the best
egg at `Tb + 140` (never more than two cues at once); one `VfxPoof` for the batch. Creatures walk to their slots one
after another, 100 ms apart, from `T_free` (the best first; each walker's K-slot fires at its own Hide). **Regrow:**
all eggs regrow together in one tick at the **last** walker's Hide, never while a creature still stands on a plinth:
x3 = `T_free` + max over k = 0, 1, 2 of (100 k + 400, or 100 k + 600 for a C / S creature with its settle) = + 600
(all A / B, or only the best is C / S) up to + 800 (the third is C / S), next press 220 ms later (+ 820 ... + 1,020);
x8 (one walker) `T_free` + 400 / C / S best + 600, next press + 620 / + 820 (calc). K-regrow fallback: + 50.

**Auto-open (auto-hatch / auto-roll while inside the stand or ring):** cycle = the moment the stand takes the next
open: egg / lucky block `T_free` + 620 (walk 400 + regrow 220; + 670 with the K-regrow fallback), roll `T_free` +
220; never shorter than the station's cooldown ([[systems/rng-roll]] §5: 1.0 s base, 0.4 s with gear - the effective
cycle is the larger of the two). Auto plays the **repeat** forms for A and B (egg 920 / 1,170 ms cycles, fallback
970 / 1,220; roll 440 / 680 ms); with the 1.0 s base cooldown the egg A cycle is the cooldown, the walk costs only
geared players time. A C or S result plays in full and the next auto open waits `T_free + 1,000` (>= the + 820 of
its walk and regrow). Auto awards no accolades; C / S server lines still fire
inside the broadcast cap. Auto stops on leaving the zone.

**Input lock:** the stand ignores open presses from `t = 0` until it is ready again, except the skip press: an egg /
lucky block stand until its regrow has ended (`T_free + 620`, C / S `T_free + 820`; K-regrow fallback + 50; one
Reveal prop per stand, §3.6); a chest until its lid has closed (`T_free + 650`, C / S `T_free + 850`); a roll
`T_free + 220`. A new open cancels every delayed reset still pending on that
stand (TierLight / Lock Glow 0, ladder off) and sets those objects itself at its t = 0. Another player pressing the
busy stand gets no deny sound (it is not his fault); the Button stays enabled for the opener's skip, so it may play
its own click if it has one (verify, §3.3).

**Others' reveals:** the world motion, the tier light and the spatial sounds reach everyone in range (that is the
social part); HUD tier lines go only to the opener; only C / S reach other screens, as one top-centre line. Another
player's reveal never blocks or covers my screen.

---

## 5. Verse module template (`reveal.verse`, egg stand)

**Not compiled.** Written against the signatures marked CONFIRMED in `research_api.md` and the owner's compiled
BOX_Source Verse; every line marked `# VERIFY:` uses an UNCONFIRMED name or behaviour - check it against the project's
Verse digest before the first build. The owner's compiled Verse has no animation code, so the first build is the real
test. Principles kept: the economy commits before any animation, juice is never `Stop()`ped (Stop resets the prop
transform [API]), pooled parked props only, `MoveTo` never touches an animating prop (it cancels the animation
[API]), one `using` per path (owner style), **one key list per prop per beat** (pop + showcase together, §3.1 K-show)
and `AwaitDone` before the next list on the same prop, an **absolute re-base** of every pooled prop while hidden
(`TeleportTo` with a transform, VERIFY §6.2 test 9) so a cut key never compounds, and every helper called inside an
`if` / `for` clause is `<transacts>` or computed into a local first (owner style: `Wired`, `CellUsed`, `AliveList`).

```verse
# reveal.verse - one egg stand playing the class timelines of reveal-choreography.md §2.1 from data rows.
using { /Fortnite.com/Devices }
using { /Fortnite.com/Devices/CreativeAnimation }
using { /Fortnite.com/Playspaces }                           # GetPlayspace (owner bx_game.verse:15)
using { /UnrealEngine.com/Temporary/SpatialMath }
using { /Verse.org/Simulation }                              # GetSimulationElapsedTime (owner bx_game.verse:17, 148)
using { /Verse.org/Colors }                                  # MakeColorFromSRGBValues (owner bx_config.verse:4, 13)

reveal_class := enum{A, B, C, S}
cue_kind := enum{Click, Crack, Light, Burst, Full, ShellHide, Free}

# One server event of a timeline. At = ms after t = 0 (server). Arg = tier index (Light) or click variant (Click);
# Val = CrackAmount (Crack), a float so no int -> float conversion is needed.
cue := struct:
    At:float
    Kind:cue_kind
    Arg:int = 0
    Val:float = 0.0

reveal_result := struct:
    Tier:int                 # 0 Common ... 6 Secret: the REAL label (an S result may be Legendary / Mythic)
    Class:reveal_class
    Size:float               # Ts from object-design §3
    IsNew:logic

reveal_stand_device := class(creative_device):
    @editable Press:button_device = button_device{}
    @editable Egg:creative_prop = creative_prop{}
    @editable Shell1:creative_prop = creative_prop{}
    @editable Shell2:creative_prop = creative_prop{}
    @editable Shell3:creative_prop = creative_prop{}
    @editable Shell4:creative_prop = creative_prop{}
    @editable Reveal:creative_prop = creative_prop{}                     # one is enough: the egg regrows after the walk, §3.6
    @editable TierLight:creative_prop = creative_prop{}
    @editable VfxPoof:vfx_spawner_device = vfx_spawner_device{}
    @editable VfxSpark:vfx_spawner_device = vfx_spawner_device{}
    @editable SndClickA:audio_player_device = audio_player_device{}
    @editable SndClickB:audio_player_device = audio_player_device{}
    @editable SndCrack:audio_player_device = audio_player_device{}      # SndCrack1/2 alternating in the full build
    @editable SndPop:audio_player_device = audio_player_device{}
    @editable SndClimb0:audio_player_device = audio_player_device{}
    @editable SndClimb2:audio_player_device = audio_player_device{}
    @editable SndClimb4:audio_player_device = audio_player_device{}
    @editable SndClimb7:audio_player_device = audio_player_device{}
    @editable SndClimb12:audio_player_device = audio_player_device{}
    @editable SndStingB:audio_player_device = audio_player_device{}     # per tier in the full build
    @editable SndStingC:audio_player_device = audio_player_device{}
    @editable SndStingS:audio_player_device = audio_player_device{}
    @editable HudTier:hud_message_device = hud_message_device{}         # per tier in the full build (text colour)
    @editable HudServer:hud_message_device = hud_message_device{}
    @editable AccSmall:accolades_device = accolades_device{}
    @editable AccLarge:accolades_device = accolades_device{}
    @editable ExitX:float = 1.0                                          # unit vector stand -> slot
    @editable ExitY:float = 0.0

    var Busy:logic = false
    var Opener:?agent = false
    var OpenId:int = 0                           # a delayed reset of an older open checks this and does nothing
    var RevealScale:float = 1.0
    var EggHome:transform = transform{}          # VERIFY: transform{} with every field defaulted
    var ShellHome:[]transform = array{}
    var RevealHome:transform = transform{}       # VERIFY: same
    var LightM:?M_TierLight_material = false     # VERIFY: class name = <your material asset>_material
    var EggM:?M_Egg_material = false             # VERIFY: same
    var ShellMs:[]M_Egg_material = array{}       # one instance per shell piece: the truth colour flies out with them
    SkipEvt:event() = event(){}                  # VERIFY: payload-less event syntax

    OnBegin<override>()<suspends>:void =
        set EggHome = Egg.GetTransform()
        set RevealHome = Reveal.GetTransform()
        set ShellHome = array{Shell1.GetTransform(), Shell2.GetTransform(), Shell3.GetTransform(), Shell4.GetTransform()}
        # Material instances are created here, not as field defaults (FORT-830305). Galaxy is a parameter, never an
        # MI swap, so these instances stay the ones on the props.
        LM := M_TierLight_material{}             # VERIFY: material constructor syntax (forum 2164167)
        TierLight.SetMaterial(LM)
        set LightM = option{LM}
        EM := M_Egg_material{}                   # VERIFY: same
        Egg.SetMaterial(EM)
        set EggM = option{EM}
        for (P : array{Shell1, Shell2, Shell3, Shell4}):
            SM := M_Egg_material{}               # VERIFY: same
            P.SetMaterial(SM)
            set ShellMs += array{SM}
            P.Hide()
        Reveal.Hide()
        Press.InteractedWithEvent.Subscribe(OnPress)   # VERIFY: button_device event name

    OnPress(Agent:agent):void =
        if (Busy?):
            if (O := Opener?, O = Agent):
                SkipEvt.Signal()
        else:
            # 1. ECONOMY FIRST: price check, deduct, roll, write the profile, save. Only then animate.
            if (R := CommitOpen[Agent]):
                set Busy = true
                set Opener = option{Agent}
                set OpenId += 1
                spawn{ Play(R, Agent) }

    # Your sim modules go here (pet_index, sim_profile). Fails = no money / storage full: no animation at all.
    CommitOpen(Agent:agent)<transacts><decides>:reveal_result =
        reveal_result{Tier := 0, Class := reveal_class.A, Size := 1.0, IsNew := false}   # placeholder

    # ---------- keyframe builder (all values from §3.1) ----------
    V(X:float, Y:float, Z:float)<transacts>:vector3 = vector3{X := X, Y := Y, Z := Z}
    U(S:float)<transacts>:vector3 = vector3{X := S, Y := S, Z := S}
    Scaled(T:transform, K:float)<transacts>:transform =
        transform{Translation := T.Translation, Rotation := T.Rotation, Scale := V(T.Scale.X * K, T.Scale.Y * K, T.Scale.Z * K)}

    Ease(I:int):cubic_bezier_parameters =
        case (I):
            1 => InterpolationTypes.EaseIn
            2 => InterpolationTypes.EaseOut
            3 => InterpolationTypes.EaseInOut
            4 => cubic_bezier_parameters{X0 := 0.34, Y0 := 1.56, X1 := 0.64, Y1 := 1.0}   # Back. VERIFY: Y0 > 1 accepted
            5 => cubic_bezier_parameters{X0 := 0.0, Y0 := 0.0, X1 := 0.2, Y1 := 1.0}      # Quick
            _ => InterpolationTypes.Linear

    KD(Ms:float, L:vector3, Yaw:float, Pitch:float, Roll:float, S:vector3, E:int):keyframe_delta =
        keyframe_delta{
            DeltaLocation := L,
            DeltaRotation := MakeRotationFromYawPitchRollDegrees(Yaw, Pitch, Roll),
            DeltaScale := S,
            Time := Ms * 0.001,
            Interpolation := Ease(E)}

    W(Ms:float, Roll:float, E:int):keyframe_delta = KD(Ms, V(0.0, 0.0, 0.0), 0.0, 0.0, Roll, U(1.0), E)
    Hold(Ms:float):keyframe_delta = KD(Ms, V(0.0, 0.0, 0.0), 0.0, 0.0, 0.0, U(1.0), 0)   # 0-delta key = hold
    Sc(Ms:float, K:float, E:int):keyframe_delta = KD(Ms, V(0.0, 0.0, 0.0), 0.0, 0.0, 0.0, U(K), E)

    EggKeys(C:reveal_class):[]keyframe_delta =
        case (C):
            reveal_class.A => array{KD(100.0, V(0.0,0.0,8.0), 0.0,0.0,0.0, U(1.0), 5),
                W(110.0, 6.0, 2), W(90.0, -12.0, 3), W(70.0, 12.0, 3),
                KD(50.0, V(0.0,0.0,-8.0), 0.0,0.0,-6.0, U(1.0), 1)}
            reveal_class.B => array{KD(120.0, V(0.0,0.0,10.0), 0.0,0.0,0.0, U(1.0), 5),
                W(120.0, 8.0, 2), W(105.0, -16.0, 3), W(90.0, 19.0, 3), W(80.0, -22.0, 3), W(65.0, 25.0, 3),
                KD(50.0, V(0.0,0.0,-10.0), 0.0,0.0,-14.0, U(1.0), 1)}
            reveal_class.C => array{KD(150.0, V(0.0,0.0,12.0), 0.0,0.0,0.0, U(1.0), 5),
                W(100.0, 8.0, 2), W(90.0, -16.0, 3), W(85.0, 19.0, 3), W(80.0, -22.0, 3), W(75.0, 24.0, 3),
                W(70.0, -26.0, 3), W(55.0, 28.0, 3), KD(45.0, V(0.0,0.0,-12.0), 0.0,0.0,-15.0, U(1.0), 1)}
            reveal_class.S => array{KD(200.0, V(0.0,0.0,15.0), 0.0,0.0,0.0, U(1.0), 5),
                W(140.0, 6.0, 2), W(130.0, -12.0, 3), W(120.0, 14.0, 3), W(115.0, -16.0, 3), W(110.0, 18.0, 3),
                W(100.0, -20.0, 3), W(95.0, 22.0, 3), W(90.0, -24.0, 3), W(85.0, 26.0, 3), W(80.0, -28.0, 3),
                W(75.0, 29.0, 3), KD(60.0, V(0.0,0.0,-15.0), 0.0,0.0,-15.0, U(1.0), 1)}

    # K-look (B): the face stays within 30 deg of the player (a 360 in 300 ms was a whip, render round).
    LookKeys():[]keyframe_delta =
        array{KD(100.0, V(0.0,0.0,0.0), 30.0, 0.0, 0.0, U(1.0), 3), KD(150.0, V(0.0,0.0,0.0), -60.0, 0.0, 0.0, U(1.0), 3),
              KD(100.0, V(0.0,0.0,0.0), 30.0, 0.0, 0.0, U(1.0), 3)}   # InOut x3: rest at every reversal and at T_free

    TurnKeys(Ms:float):[]keyframe_delta =
        array{KD(Ms, V(0.0,0.0,0.0), 120.0, 0.0, 0.0, U(1.0), 1), KD(Ms, V(0.0,0.0,0.0), 120.0, 0.0, 0.0, U(1.0), 0),
              KD(Ms, V(0.0,0.0,0.0), 120.0, 0.0, 0.0, U(1.0), 2)}

    # K-show: pop + showcase in ONE list, started at the burst, ending exactly at T_free (no SetAnimation in between).
    ShowKeys(C:reveal_class, Ts:float):[]keyframe_delta =
        case (C):
            reveal_class.A => array{Sc(120.0, 23.0 * Ts, 2), Sc(100.0, 0.8696, 3),
                KD(80.0, V(0.0,0.0,10.0), 0.0,0.0,0.0, U(1.0), 2), KD(80.0, V(0.0,0.0,-10.0), 0.0,0.0,0.0, U(1.0), 1)}
            reveal_class.B => array{Sc(120.0, 23.0 * Ts, 2), Sc(100.0, 0.8696, 3)} + LookKeys()
            reveal_class.C => array{Sc(140.0, 28.6 * Ts, 2), Sc(80.0, 0.9091, 3), Hold(180.0)}
            reveal_class.S => array{Sc(160.0, 28.6 * Ts, 2), Sc(100.0, 0.9091, 3), Hold(100.0)} + TurnKeys(200.0) +
                array{Hold(140.0)}                       # egg S holds; geode / chest S 160 + 300, roll S 140 + 200 (§3.1 K-show)

    # ---------- cue tables (exact copies of §2.1; climbs built from the real tier) ----------
    Cues(R:reveal_result)<transacts>:[]cue =
        case (R.Class):
            reveal_class.A => array{
                cue{At := 210.0, Kind := cue_kind.Click, Arg := 0}, cue{At := 300.0, Kind := cue_kind.Click, Arg := 1},
                cue{At := 300.0, Kind := cue_kind.Crack, Val := 0.5}, cue{At := 370.0, Kind := cue_kind.Click, Arg := 0},
                cue{At := 370.0, Kind := cue_kind.Crack, Val := 1.0}, cue{At := 420.0, Kind := cue_kind.Burst},
                cue{At := 640.0, Kind := cue_kind.Full}, cue{At := 690.0, Kind := cue_kind.ShellHide},
                cue{At := 800.0, Kind := cue_kind.Free}}
            reveal_class.B => array{
                cue{At := 240.0, Kind := cue_kind.Click, Arg := 0}, cue{At := 345.0, Kind := cue_kind.Click, Arg := 1},
                cue{At := 345.0, Kind := cue_kind.Crack, Val := 0.4}, cue{At := 435.0, Kind := cue_kind.Click, Arg := 0},
                cue{At := 435.0, Kind := cue_kind.Crack, Val := 0.7}, cue{At := 515.0, Kind := cue_kind.Light, Arg := R.Tier},
                cue{At := 580.0, Kind := cue_kind.Click, Arg := 1}, cue{At := 730.0, Kind := cue_kind.Burst},
                cue{At := 950.0, Kind := cue_kind.Full}, cue{At := 1000.0, Kind := cue_kind.ShellHide},
                cue{At := 1300.0, Kind := cue_kind.Free}}
            reveal_class.C => array{
                cue{At := 250.0, Kind := cue_kind.Click, Arg := 0}, cue{At := 250.0, Kind := cue_kind.Crack, Val := 0.3}} +
                Climb(array{340.0, 425.0, 505.0, 580.0, 650.0}, R.Tier, 1) + array{
                cue{At := 705.0, Kind := cue_kind.Click, Arg := 1},
                cue{At := 950.0, Kind := cue_kind.Burst}, cue{At := 1170.0, Kind := cue_kind.Full},
                cue{At := 1220.0, Kind := cue_kind.ShellHide}, cue{At := 1350.0, Kind := cue_kind.Free}}
            reveal_class.S => array{
                cue{At := 340.0, Kind := cue_kind.Click, Arg := 0}, cue{At := 470.0, Kind := cue_kind.Click, Arg := 1},
                cue{At := 470.0, Kind := cue_kind.Crack, Val := 0.3}, cue{At := 590.0, Kind := cue_kind.Click, Arg := 0},
                cue{At := 705.0, Kind := cue_kind.Click, Arg := 1}, cue{At := 705.0, Kind := cue_kind.Crack, Val := 0.6},
                cue{At := 815.0, Kind := cue_kind.Click, Arg := 0}, cue{At := 915.0, Kind := cue_kind.Click, Arg := 1}} +
                Climb(array{1010.0, 1100.0, 1185.0, 1265.0, 1340.0}, R.Tier, 0) + array{
                cue{At := 1700.0, Kind := cue_kind.Burst}, cue{At := 1960.0, Kind := cue_kind.Full},
                cue{At := 2010.0, Kind := cue_kind.ShellHide}, cue{At := 2800.0, Kind := cue_kind.Free}}

    # Climb on fixed slots: the truth sits on the LAST slot and the lower steps fill back toward Rare (tier 2), so the
    # climb always ends at the real label (honesty rule 2). A slot below Rare plays a click (variants alternate).
    Climb(Slots:[]float, Tier:int, V0:int)<transacts>:[]cue =
        var Res:[]cue = array{}
        var K:int = 0
        for (Ms : Slots):
            T := Tier - (Slots.Length - 1) + K
            if (T >= 2):
                set Res += array{cue{At := Ms, Kind := cue_kind.Light, Arg := T}}
            else:
                set Res += array{cue{At := Ms, Kind := cue_kind.Click, Arg := (if (K = 1 or K = 3) then 1 - V0 else V0)}}
            set K += 1
        Res

    SkipFrom(C:reveal_class)<transacts>:float =
        if (C = reveal_class.A) then 0.0 else if (C = reveal_class.B) then 515.0 else if (C = reveal_class.C) then 650.0 else 1340.0
    BurstAt(C:reveal_class)<transacts>:float =
        if (C = reveal_class.A) then 420.0 else if (C = reveal_class.B) then 730.0 else if (C = reveal_class.C) then 950.0 else 1700.0

    # ---------- the player ----------
    Anim(Prop:creative_prop, Keys:[]keyframe_delta):void =
        if (A := Prop.GetAnimationController[]):
            A.SetAnimation(Keys, ?Mode := animation_mode.OneShot)
            A.Play()

    # Wait until a running list on this prop has ended (at most MaxS seconds) before giving it the next list.
    # MaxS must exceed the list's remaining time, or the timeout wins and the next list replaces a running one (§0).
    AwaitDone(Prop:creative_prop, MaxS:float)<suspends>:void =
        if (A := Prop.GetAnimationController[], A.GetState() = animation_controller_state.Playing):   # VERIFY: GetState / enum names
            race:
                A.MovementCompleteEvent.Await()
                Sleep(MaxS)

    Play(R:reveal_result, Agent:agent)<suspends>:void =
        # t = 0: this open owns the stand: the tier light goes dark now (a pending light-off of the last open is void).
        SetLight(0, 0.0)
        # K0: pre-arm the hidden reveal prop. After an absolute re-base (Finish) RevealScale is 0.05 and this is a no-op.
        # Species: teleport a parked per-species prop in; Reveal.SetMesh(...) only after an editor test (§2 intro).
        Anim(Reveal, array{Sc(10.0, 0.05 / RevealScale, 0)})
        set RevealScale = 0.05
        Anim(Egg, EggKeys(R.Class))
        T0 := GetSimulationElapsedTime()
        CueList := Cues(R)
        SkipT := SkipFrom(R.Class)
        BurstT := BurstAt(R.Class)
        var Offset:float = 0.0
        var SkippedAt:float = -1.0
        for (Cu : CueList):
            loop:
                Now := (GetSimulationElapsedTime() - T0) * 1000.0 + Offset
                if (Now >= Cu.At):
                    break
                Skip := race:
                    block:
                        Sleep((Cu.At - Now) * 0.001)
                        false
                    block:
                        SkipEvt.Await()
                        true
                # Read the clock again: the race may have waited until the skip press arrived.
                P := (GetSimulationElapsedTime() - T0) * 1000.0 + Offset
                if (Skip?, P >= SkipT, BurstT > P):
                    set SkippedAt = P
                    set Offset += BurstT - P
            Late := if (SkippedAt >= 0.0, Cu.At < BurstT, Cu.At > SkippedAt) then true else false
            Fire(Cu, R, Agent, Late)

    Fire(Cu:cue, R:reveal_result, Agent:agent, Late:logic):void =
        case (Cu.Kind):
            cue_kind.Click =>
                if (not Late?):
                    if (Cu.Arg = 0) then SndClickA.Play() else SndClickB.Play()
            cue_kind.Crack =>
                if (M := EggM?):
                    set M.CrackAmount = Cu.Val
                for (SM : ShellMs):                           # same tick: the pieces show what the egg shows
                    set SM.CrackAmount = Cu.Val
            cue_kind.Light =>
                # Every truth step glows 4 (the B tell too); lower climb steps glow 3.
                Glow := if (Cu.Arg = R.Tier) then 4.0 else 3.0
                SetTier(Cu.Arg, Glow)
                if (Cu.Arg = R.Tier) then SetShells(Cu.Arg)   # truth step: the shells keep it through the burst
                if (not Late?) then ClimbTone(Cu.Arg).Play()
            cue_kind.Burst =>
                Egg.Hide()
                for (P : array{Shell1, Shell2, Shell3, Shell4}):
                    P.Show()
                ShellOut()
                Reveal.Show()
                Anim(Reveal, ShowKeys(R.Class, R.Size))               # pop + showcase, one list (K-show)
                set RevealScale = if (R.Class = reveal_class.C or R.Class = reveal_class.S) then 1.3 * R.Size else R.Size
                VfxPoof.Restart()
                SndCrack.Play()
                case (R.Class):
                    reveal_class.A => SndPop.Play()
                    reveal_class.B => SndStingB.Play()
                    reveal_class.C => SndStingC.Play()
                    reveal_class.S => block:
                        SndStingS.Play()                              # the label's stinger in the full build
                        VfxSpark.Restart()
            cue_kind.Full =>
                # No animation here (the K-show list is running); HUD line and the class-C spark only.
                if (R.Class = reveal_class.C) then VfxSpark.Restart()
                if (R.Class <> reveal_class.A or R.IsNew?):
                    HudTier.SetText(TierLine("RESULT"))           # build "RARE - NAME" / "MYTHIC - NAME - 1 IN N" from your catalogue
                    HudTier.Show(Agent)
            cue_kind.ShellHide =>
                for (P : array{Shell1, Shell2, Shell3, Shell4}):
                    P.Hide()
            cue_kind.Free =>
                spawn{ Finish(R, Agent) }

    ShellOut():void =
        # K-shell 1 + 2 per piece in one list. Outward: pitch = -30 x sign(X), roll = +30 x sign(Y) (§0 expected signs;
        # VERIFY with §6.2 test 3 - if a piece tips inward, flip every roll / pitch here and in K-half together).
        Anim(Shell1, array{KD(150.0, V(35.0, 35.0, 20.0), 0.0, -30.0, 30.0, U(1.0), 2), KD(120.0, V(10.0, 10.0, -40.0), 0.0,0.0,0.0, U(0.1), 1)})
        Anim(Shell2, array{KD(150.0, V(35.0, -35.0, 20.0), 0.0, -30.0, -30.0, U(1.0), 2), KD(120.0, V(10.0, -10.0, -40.0), 0.0,0.0,0.0, U(0.1), 1)})
        Anim(Shell3, array{KD(150.0, V(-35.0, 35.0, 20.0), 0.0, 30.0, 30.0, U(1.0), 2), KD(120.0, V(-10.0, 10.0, -40.0), 0.0,0.0,0.0, U(0.1), 1)})
        Anim(Shell4, array{KD(150.0, V(-35.0, -35.0, 20.0), 0.0, 30.0, -30.0, U(1.0), 2), KD(120.0, V(-10.0, -10.0, -40.0), 0.0,0.0,0.0, U(0.1), 1)})

    Finish(R:reveal_result, Agent:agent)<suspends>:void =
        MyId := OpenId
        if (R.Class = reveal_class.C or R.Class = reveal_class.S):
            ServerLine(Agent)                                     # route through ONE broadcaster per server (30 s cap)
            if (R.Class = reveal_class.S) then AccLarge.Award(Agent) else AccSmall.Award(Agent)
        # Shells: already hidden by the ShellHide cue; absolute re-base home (scale included). Never Stop().
        for (I -> P : array{Shell1, Shell2, Shell3, Shell4}, H := ShellHome[I]):
            if (P.TeleportTo[H]) {}                               # VERIFY: transform overload sets scale (§6.2 test 9);
                                                                  # fallback: TeleportTo[H.Translation, H.Rotation] + Anim(P, array{Sc(10.0, 10.0, 0)})
        ResetEgg()                                                # egg + shell instances back to idle (all hidden now)
        spawn{ LightOff(MyId) }                                   # TierLight off at T_free + 500 unless a new open started
        # Creature: wait until the K-show list has really ended, then C / S settle + K-walk in one list.
        AwaitDone(Reveal, 0.2)                                    # K-show ends at T_free: only a late tick to absorb
        var Keys:[]keyframe_delta = array{}
        if (R.Class = reveal_class.C or R.Class = reveal_class.S):
            set Keys += array{Sc(200.0, 0.7692, 3)}
        set Keys += array{
            KD(100.0, V(30.0 * ExitX, 30.0 * ExitY, 15.0), 0.0,0.0,0.0, U(1.0), 2),
            KD(100.0, V(30.0 * ExitX, 30.0 * ExitY, -15.0), 0.0,0.0,0.0, U(1.0), 1),
            Sc(60.0, 1.1, 2), Sc(140.0, 0.04545 / R.Size, 1)}
        if (A := Reveal.GetAnimationController[]):
            A.SetAnimation(Keys, ?Mode := animation_mode.OneShot)
            A.Play()
            race:
                A.MovementCompleteEvent.Await()
                Sleep(1.0)
        Reveal.Hide()
        # Absolute re-base at 0.05 x home (VERIFY test 9); fallback: position only, the walk's ratio keys ended at 0.05.
        if (Reveal.TeleportTo[Scaled(RevealHome, 0.05)]) {} else if (Reveal.TeleportTo[RevealHome.Translation, RevealHome.Rotation]) {}
        set RevealScale = 0.05
        # Walk Hide tick (T_free + 400; C / S + 600): the slot prop pops (K-slot) and only NOW the egg regrows - the
        # plinth is empty (render round: a regrow at T_free grew inside the creature).
        PlaceInSlot(R, Agent)
        Regrow()
        AwaitDone(Egg, 0.3)                                       # K-regrow is 220 ms: the 0.3 s timeout must not win
                                                                  # (a 0.2 s one cleared Busy at + 600, mid-regrow);
                                                                  # next open at T_free + 620 (C / S + 820)
        set Busy = false
        set Opener = false

    Regrow()<suspends>:void =
        # K-regrow: absolute re-base while hidden (also undoes a repeat-A squash), then pop back in 220 ms.
        if (Egg.TeleportTo[Scaled(EggHome, 0.05)]) {}             # VERIFY: sets scale (§6.2 test 9); fallback §3.1 K-regrow
        Egg.Show()
        Anim(Egg, array{Sc(120.0, 23.0, 2), Sc(100.0, 0.8696, 3)})

    LightOff(Id:int)<suspends>:void =
        Sleep(0.5)
        if (OpenId = Id):                                         # a newer open owns the light: leave it alone
            SetLight(0, 0.0)

    # K-slot: teleport the result's hidden slot prop (parked at 0.05 of its display scale) into its slot, Show, then
    # Sc(120.0, 23.0, 2), Sc(100.0, 0.8696, 3). The slot must be visible from the stand (§2 intro).
    PlaceInSlot(R:reveal_result, Agent:agent):void = {}

    GalaxyOf(T:int)<transacts>:float = if (T = 6) then 2.0 else if (T = 5) then 1.0 else 0.0

    SetLight(T:int, Glow:float):void =
        if (M := LightM?):
            set M.TierColor = TierColor(T)                        # VERIFY: set on a field of a bound instance
            set M.Glow = Glow
            set M.Galaxy = GalaxyOf(T)

    SetShells(T:int):void =                                     # the truth on the four shell instances, same tick
        for (SM : ShellMs):
            set SM.CrackColor = TierColor(T)
            set SM.CrackGlow = 4.0
            set SM.CrackAmount = 1.0
            set SM.Galaxy = GalaxyOf(T)

    SetTier(T:int, Glow:float):void =
        SetLight(T, Glow)
        if (E := EggM?):
            set E.CrackColor = TierColor(T)
            set E.CrackGlow = Glow
            set E.CrackAmount = 1.0
            set E.Galaxy = GalaxyOf(T)

    ResetEgg():void =
        if (E := EggM?):
            set E.CrackAmount = 0.0
            set E.CrackGlow = 0.0
            set E.Galaxy = 0.0
            set E.CrackColor = MakeColorFromSRGBValues(255, 255, 255)
        for (SM : ShellMs):
            set SM.CrackAmount = 0.0
            set SM.CrackGlow = 0.0
            set SM.Galaxy = 0.0
            set SM.CrackColor = MakeColorFromSRGBValues(255, 255, 255)

    ClimbTone(T:int):audio_player_device =                         # the tier pitch map of §0
        case (T):
            2 => SndClimb0
            3 => SndClimb2
            4 => SndClimb4
            5 => SndClimb7
            _ => SndClimb12

    TierColor(T:int):color =
        case (T):
            0 => MakeColorFromSRGBValues(180, 185, 194)
            1 => MakeColorFromSRGBValues(93, 212, 59)
            2 => MakeColorFromSRGBValues(46, 155, 255)
            3 => MakeColorFromSRGBValues(177, 76, 240)
            4 => MakeColorFromSRGBValues(247, 147, 30)
            5 => MakeColorFromSRGBValues(255, 210, 58)
            _ => MakeColorFromSRGBValues(111, 240, 255)

    TierLine<localizes>(S:string):message = "{S}"

    ServerLine(Agent:agent):void =
        # The one broadcaster also holds this line for a player whose own tier line still shows (§3.5).
        HudServer.SetText(TierLine("A LEGENDARY WAS HATCHED!"))   # VERIFY: no confirmed way to print a player name
        for (P : GetPlayspace().GetPlayers(), P <> Agent):
            HudServer.Show(P)
```

Build notes: if the compiler rejects a construct, keep the data and change the form (block form of `keyframe_delta`,
the owner's one-line `if ... then ... else if` chain instead of a `case`, an `if` block instead of `if ... then`); the
numbers are the contract, not the syntax. Every helper used inside an `if`, `for` or filter clause gets `<transacts>`
(owner style), or its result goes into a local first (`CueList`, `SkipT`, `BurstT`). The template plays the egg; the
geode, chest, lucky block, roll and lane use the same runner with their own `Keys` and `Cues` functions copied from
§2. Drift: absolute-clock cues land within one tick of their ms; to sync a burst to the egg's last key exactly,
replace the Burst cue's wait with `AwaitNextKeyframe()` on the egg's controller until the last key [API].
Open VERIFY marks in this template: transform{} default, material class names and constructors, payload-less
`event()`, `InteractedWithEvent`, Back curve Y0 > 1, `GetState` / `animation_controller_state` names, the transform
overload of `TeleportTo` setting scale, setting a field of a bound material instance, player names in a `message`.

---

## 6. QA - checking the timing in UEFN

### 6.1 Measuring
1. **Verse log first.** Add `Print("RV {Kind} t={Now}")` in `Fire` for one session: every cue must log within
   +33 ms of its table value (+66 ms on a busy server). A cue more than one tick late = the server is overloaded or a
   cue sits under 50 ms from another.
2. **Capture at 60 fps with sound** (client, not the editor viewport; Medium and Low quality once each). Play the
   recording at **0.25x** in any video player and step frames: 1 frame = 16.7 ms at 60 fps (33.3 ms at 30 fps).
   t = 0 on the video is the press click sound's first waveform peak (or the frame the Button prompt dips); read the
   burst, cap-point and `T_free` frames and compare with the table **+ 50-120 ms**. Pass: the **cap point** of §0 (end
   of the pop for A / B, end of the peak hold / showcase for C / S) <= the cap at the eye (A 1,000, B 1,500, C 1,500,
   S 3,000) on 10 of 10 reveals per class; a fail on a normal connection means more than 120 ms press-to-eye delay:
   trim the C peak hold first (§6.3).
3. **Phone stopwatch** only as a sanity check (+/- 100 ms human error): 10 presses per class, the mean inside the cap.
4. **Frame counting on the climb:** on the 0.25x video the colour steps of C must be in order, never above the truth,
   and the last step must sit on a key end (the egg at an extreme); a step that lands in the silent hold = jitter or
   a wrong cue.
5. **Others:** a second client 10 m away sees the same motion and hears the stinger; at 40 m the stinger is gone
   (attenuation); the HUD tier line never appears on the second client, the server line does (C / S).

### 6.2 One-minute editor tests (run once per project, before building stands)
1. **Scale chain:** a prop plays `S×(2)` then `S×(0.5)`; it must end at its original size (settles the 2026 forum
   claim that deltas add instead of multiply).
2. **180 rule:** one key R(180,0,0) and one key of 3 x R(120,0,0): the second must turn a full, smooth 360.
3. **Axis and sign:** a prop at yaw 0 plays R(0,0,+20), then R(0,+20,0); note which way it tips from the player's
   view at +X. **Expected** (§0): +roll tips the top toward +Y (the player's left), +pitch tips it toward -X (away
   from the player); so Shell1 (+X, +Y) with R(0,-30,+30) tips toward the player and his left, and HalfL (+Y) with
   R(0,0,+40) tips away from HalfR. If the test shows the opposite, flip the roll (pitch) sign of K-shell 1, K-half and
   `ShellOut` together. Then the same prop at yaw 90 - if the tip direction rotates with the prop, rotation deltas are
   local; write the result into §0.
4. **Material live update:** set `Glow` 0 -> 3 after `SetMaterial`; it must change without a second SetMaterial.
5. **Back curve:** a key with Y0 = 1.56; if SetAnimation errors, switch `Back` to `Out` everywhere.
6. **Structural grid:** toggle "Register with Structural Grid" on one egg - the controller must fail (state
   `InvalidObject`); every reveal prop off.
7. **Chained lists:** two separate OneShot `SetAnimation` + `Play` calls on one prop, S×(2) then (after
   `MovementCompleteEvent`) S×(0.5): the prop must end at size 1 (a finished list keeps its end transform and the next
   chains from it).
8. **Hidden prop:** play S×(0.05) on a hidden prop, then `Show()`: it must appear at 0.05 (keys run while hidden).
9. **TeleportTo and scale:** a prop at scale 0.1: (a) `TeleportTo[Position, Rotation]`, then S×(10): it must end at
   1.0 (position teleport keeps scale); (b) `TeleportTo[transform]` with Scale 1.0: it must be at 1.0 at once (the
   absolute re-base of §3.1 / §5; if not, use the ratio fallbacks everywhere).
10. **Collision after Show:** a reveal prop with collision off in its settings, hidden, then `Show()`: walk into it -
    the player must pass through (else turn collision off another way or move the reveal spot off the opener's path).
11. **Prop type:** the chosen creature, shell and egg props are movable and play a 2-key list (owner gotcha: static
    props hang `MoveTo`).
12. **Glow ladder:** five `M_TierLight` segments in one tier colour at Glow 1, 2, 3, 4, 5 side by side, in the map's
    lighting (day and night, Medium and Low quality), screenshot: every step must look brighter than the one before,
    Glow 4 must still show its hue (no channel at 255 of 255 on the lit face), Glow 5 must look whiter than 4. If 4
    clips, lower `k` (§3.2) until it does not; if 5 does not stand out, raise `W`. Run it for the brightest tier colour
    (Secret cyan) and the darkest (Epic purple).

### 6.3 Tuning knobs (change these, re-sum, never break a cap)

| Knob | Default | Allowed range (stays inside the caps) | What it changes |
|---|---|---|---|
| Wobble angle peak A / B / C / S | 6 / 14 / 15 / 15 deg | 4-10 / 10-18 / 12-20 / 12-20 | urgency; above 20 reads cartoonish |
| Half-period end / start | 0.45x | 0.40-0.55x [CODE 0.43-0.44] | how much the shake accelerates |
| C silent hold | 200 ms | 150-250 (shift the burst, keep the sum 1,350 by trimming the peak hold) | the "gasp" |
| C peak hold (egg / roll; geode / chest) | 180; 250 ms | down to 100 (never longer: the 120 ms latency budget) | how long the 1.3x moment stays |
| Pop overshoot A / B | 1.15 | 1.10-1.20 (ratio 22-24 x Ts, back key 1 / overshoot) | snap |
| Peak scale C / S | 1.3 x Ts | 1.2-1.3 (clearance §2.1) | how big the moment feels |
| Climb step spacing | key ends (80 / 75 / 70 ms) | >= 50 ms per step (server tick) | readability of the colours |
| Repeat A `T_free` | 300 ms | 250-400 | auto speed |
| B look angle | +/-30 deg, 100 / 150 / 100 ms | 20-40 deg; keys 80-120 / 120-180 / 80-120 ms, total 280-400 (B `T_free` 1,230-1,350, calc: never above C's 1,350; the look runs after the cap point, so no cap changes) | how much of the creature's side the player sees |
| Emissive `k`, `W` (§3.2) | 0.5, 1.5 | `k` as high as test 12 allows with Glow 4 unclipped; `W` 1.0-2.0 | how bright the tier light reads; how white the lock flash is |
| Roll S lead-in (spin before Seg0 lights) | 420 ms (100-520) | 0-420: lock = 880 + lead-in (the gaps d_k stay); every later S ms moves by the same amount, or keep T_free 2,800 by adding the difference to the final hold (render round: reads as a "dead spin"; leave as is unless the owner finds it slow) | anticipation vs dead time |
| Global speed | 1.0 | 0.9-1.0 (multiply every ms; never above 1.0 for A / B / C, S at most 1.02: 2,800 x 1.02 = 2,856 + 120 = 2,976, calc) | everything |

After any change: re-add the class row of §1 (lift + wobble + hold + pop + showcase = `T_free`; settle + walk +
regrow = the next open) and keep `cap point + 120 <= cap`; then re-run §6.1 step 2.

---

## 7. Sources and what is not measured

- **Measured from leaders: nothing.** YouTube storyboards returned HTTP 429 for every request in the research
  container; only thumbnails and three preview stills per video were saved (staging only, `reveal/frames/`:
  PS99 Huge 1N34Pk0tfbs, PS99 Gargantuan QddU1Y7ALjw, BGSI secret nvsBUjvJK7Q, Steal a Brainrot secret spawn
  UF-GborTdj8, Fortnite brainrot hatch YxhlLRtBdbg). `frames/sys_pet-egg-hatch/` and `frames/sys_rng-roll/` stay
  empty until storyboards work. To measure next (+/- 250-500 ms per Shorts tile): PS99 normal and Huge press -> pet,
  BGSI multi-hatch, Steal a Brainrot secret spawn -> crowd, a Fortnite egg sim hatch, Genshin meteor-colour time,
  CS2 reel length, Starr Drop per-tap time. A measured leader moves its number from (default) to sourced.
- **[CODE]** Roblox hatch implementations: devforum.roblox.com/t/1480291 (lift 650 ms, 10 cycles 110 -> 47 ms
  half-swings at +/-15 deg, pet visible 2,460 ms), rocode.app egg-hatching guide (6 shakes 225 -> 100 ms at +/-12 deg,
  pet visible 1,175 ms), devforum t/625278 (5 x 200 ms at +/-25 deg, ~2,500 ms).
- **[STATED]** Hearthstone hover glow by rarity before the flip (wiki.gg); HSR door colour = the batch's best tier
  (ginx); Genshin meteor colour as the tell; Starr Drop final odds 50 / 28 / 15 / 5 / 2 % with upgrade taps
  (Supercell support); Clash Royale lucky chest tier steps (fan simulator); BGSI Update 29 setting to turn secret
  hatch animations off; PS99 rare hatches lit up in global chat (BIG Games); Fortnite STW X-Ray llamas show contents
  before paying (2019); Larche et al., J Gambl Stud 37(1) 2021; Candy Crush near-miss study (secondary).
- **[API]** `reveal/research_api.md`: animation_controller, keyframe_delta, InterpolationTypes, cubic_bezier_parameters,
  MakeRotationFromYawPitchRollDegrees, creative_prop Show / Hide / TeleportTo / MoveTo / SetMaterial, vfx_spawner_device,
  audio_player_device, hud_message_device, Sleep, asset reflection - URLs there.
- **[owner]** the caps of [[game-feel-rules]] §3; taste in [[owner-preferences]] §3, §8 (no flash, cutscene, rays,
  golden beams, big centre popups); his memory: root + visual-child keyframed animations in the BSE port and
  "SetKeyframes rebases" for Scene Graph (if a stand is built with Scene Graph entities instead of creative props, the
  same tables apply to `keyframed_movement_component`; re-run §6.2), array editables fail through MCP.
- Every other number: (default), chosen to sum inside the caps; colours and sizes from [[object-design]] §3.
