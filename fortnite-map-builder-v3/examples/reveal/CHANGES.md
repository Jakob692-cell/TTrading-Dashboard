# Reveal choreography - change log (2026-12-04)

Owner wish: "Die Animationen beim Öffnen oder beim krassen Ziehen sind noch nicht so genau gemacht."
Skill: `v3/skill_new` (paths below relative to it).

## New file
- `references/reveal-choreography.md` - the one source for every opening and pull.
  - §0: the clock (server ms, +~100 ms round trip budgeted inside the caps), the reveal classes A / B / C / S (label
    for eggs / geodes / chests / lanes, 1-in-N for rolls, 1-in-10K+ always S, a better-odds "Secret" label = C), the
    delta notation, placement rules, the server-tick rule.
  - §1: the premium-pull grammar (anticipation, truthful tell, hold, burst, showcase, social, settle), the honesty rules
    (commit first; climbs only go up and stop at the truth; no near-miss reels; no tap-to-upgrade on paid items),
    owner taste, the unchanged caps of game-feel §3, the class constants table with sums.
  - §2: frame-exact tables per class (A, B, C, S) for egg hatch, geode crack (per-hit table, post-final-hit, hold
    fallback, race geodes, delayed wake), chest (+ lucky block and card pack substitutions), roll ("Ziehen" as an
    honest decelerating tier ladder instead of a reel) and lane spawn. Every table shows its sum: `T_free` A 800,
    B 1,250, C 1,400, S 2,800 ms for the egg (+100 ms ping <= 1.0 / 1.5 / 1.5 / 3.0 s).
  - §3: paste-ready key lists with the inverse-key calc, material parameter contract (`M_Egg`, `M_Geode`,
    `M_TierLight`, `M_LuckyFace`, galaxy MIs), sound list with pitch-step devices, VFX (Dust Poof, Electrical), HUD
    devices / texts / intros / display times, per-stand device list.
  - §4: repeat (egg A 300 ms, B 550 ms), skip (from the tell to the burst), multi-open (shared wind-up, two burst
    groups + best at Tb + 140 ms, 25 ms client-side stagger), auto-open (T_free + 220 ms), input lock, others' view.
  - §5: `reveal.verse` template (data-driven cue runner + keyframe builder, economy committed before animating, no
    Stop(), pooled parked props, single editables), 16 `VERIFY` marks on unconfirmed names.
  - §6: QA (Verse log timestamps, 60 fps capture at 0.25x, frame counting, phone stopwatch, second client) + six
    one-minute editor tests + tuning knobs with ranges that keep the caps.
  - §7: sources; states plainly that no leader reveal was measured (storyboards blocked).

## Patched files (pointers + the numbers that must match)
- `SKILL.md`: R4 route row, §2 "Object or hatch design (R4)" answer shape, §9 rows "Gate 5 and every feel wish" and
  "Object / hatch (R4)" now point to reveal-choreography first.
- `START.md`: reveal-choreography added to the "Wissen" list; "Hatch-Animation" removed from the object-design line.
- `references/object-design.md`: §4 replaced by a pointer + key numbers (classes, T_free, egg beats, tier-light name
  unification, headroom); §2.2 "4-6 pre-cut shell pieces" -> 4 pieces with link. Image + caption kept.
- `references/juice-and-animation.md`: header "How it relates" names the new file; recipes 18 and 19 now carry the
  exact key numbers + link; the four §3 hatch rows collapsed into one row pointing to the new file; §2.2 Verse fixes
  (`Ease:cubic_bezier_parameters` instead of `InterpolationTypes`, one `using` per path, animation_mode confirmed);
  §6 anticipation bullet and lane-strip timing; §7 wobble-click and stinger rows; §9 premium check 10 (2.5-3 s, QA
  method).
- `references/game-feel-rules.md`: §2 reveal row ("beam" -> tier light, link); §3 worked sums replaced by the new
  sums + link (caps unchanged); §9 tier-2 row notes Rare / Epic <= 1.5 s.
- `references/systems/pet-egg-hatch.md`: header link; §1 row 4; §3 hatch-moment row (plinth ring, shell pieces, pool);
  §4 `pet_hatch` row; Basic Egg row (class timings instead of "1.5 s reveal" for all tiers); first-session row
  (0.8 s class-A hatch instead of a 1.5 s crack for a guaranteed Uncommon); paid "faster hatch animation" removed
  (repeat / skip are free).
- `references/systems/rng-roll.md`: header link; loop line; §1 row 4; §3 reveal row (1-in-N -> class mapping);
  big-roll row (Orbit camera withdrawn, class S instead); `rng_reveal` module row; cooldown vs reveal rule; first-roll
  row; "no casino look" bullet names the tier ladder as the honest stand-in for a reel.
- `references/systems/mine-dig-break.md`: block-break and creature-in-rock rows point to the geode timelines.
- `references/concepts/steal-collect.md`: crack row 3b, Star Geode fallback hold 1.2 s -> 1.0 s (one value) and "no
  tell during the race", delayed wake, first-10-minutes row, check 22 (was Mythic / Secret 2-3 s, breaking the cap).
- Same cap contradictions fixed with a link: `concepts/trend-port.md` (guaranteed Uncommon <= 1.5 s; check 22
  Legendary+ 2-3 s), `concepts/tycoon-shared.md` check 22, `concepts/grow-hatch.md` (Epic 1.5 s),
  `systems/fishing-catch.md` (reveal 1.5 s for all tiers), `systems/pet-care-trade.md` (1.5 s crack),
  `systems/throw-launch-distance.md` (roll reveal 1-2 s), `retention-hooks.md` #52 (server-wide cutscene -> world
  reveal + server line, no cutscene).

## Not changed (on purpose)
- The caps in game-feel-rules §3 (owner-approved rule).
- Historical verification logs inside juice-and-animation (§10 / skeptic notes).
- `frames/sys_pet-egg-hatch/` and `frames/sys_rng-roll/` stay empty: no storyboard could be fetched; the research
  stills in `reveal/frames/` show staging only and were not copied into the skill.
- Other audit items outside reveal timing (fishing-catch L268 centred HUD message, roblox-method L42 / L72 Roblox
  cutscene description, colour-family differences between concepts) are left for a later pass.

## Open (needs UEFN or working storyboards)
- Compile `reveal.verse`; resolve the 16 `VERIFY` marks (GetSimulationElapsedTime, material class names, colour
  constructor, SetMesh, Y0 > 1 bezier, event() syntax, player names in HUD text, rotation axis frame).
- Run the six one-minute editor tests of reveal-choreography §6.2 (scale chain, 180 rule, axis / sign, live material
  update, back curve, structural grid).
- Measure the leaders (PS99, BGSI, Steal a Brainrot, a Fortnite egg sim, Genshin, CS2, Starr Drop) and move numbers
  from (default) to sourced.

---

# Review round 2 (2026-12-04): 78 reviewer items checked, ~60 unique after merging duplicates

All checked against the files; every unique item was real. **Fixed: 60 unique (78 items incl. duplicates).
Rejected: 0.** Where the fix took a different route than the reviewer proposed, the route is named.

## Fixed in `references/reveal-choreography.md`
- **Class S honesty** (2 items): S climbs now end at the real label. Fixed climb slots per container (egg 1,010-1,340,
  geode 740-1,070, chest 830-1,140, lane -2,000 to -1,600); the truth sits on the last slot, lower steps fill back
  toward Rare, empty slots click. HUD / stinger of the label; Secret look only for Tier 6. Verse: one `Climb()` builder
  from `R.Tier` for C and S.
- **B tell Glow 4**: every truth step glows 4 (egg, geode, chest, lane B), lower climb steps 3, ladder lock 5 -> 4;
  template `if (Cu.Arg = R.Tier) then 4.0 else 3.0`; §3.2 table.
- **Latency headroom for C** (2 items) + **cap definition** (3 items): one cap point (end of pop A / B, end of peak hold /
  showcase C / S), latency budget 120 ms (cap point + 120 <= cap) in §0, §1 table, every header, §6.1 pass rule,
  game-feel §3. C peak hold 230 -> 180 (egg, roll), 300 -> 250 (geode, chest): **C `T_free` 1,400 -> 1,350**, rippled
  to every C row, multi-open, game-feel §3, object-design §4, juice recipe 19 / §3, pet-egg-hatch, rng-roll,
  fishing, trend-port, steal-collect, tycoon-shared, throw-launch.
- **Lane caps**: measured tell -> cap point; lane C hold 220-350, settle 350-550, walk 550; lane S hold to 800, settle
  800-1,000. Lane C VfxSpark at 220. Lane S pre-line ("SOMETHING SECRET...") dropped (named the truth before the climb).
- **Global speed knob**: S max 1.02 (2,856 + 120 = 2,976; reviewer's 1.03 assumed +100).
- **Bonus roll**: pulse comes down L(0,0,-20). **Repeat roll**: K-orb-pulse-R (no location key); repeat B orb motion
  stated (3 x 120 deg, 60 ms each, no lift).
- **Repeat A squash** (2 items): K-regrow by absolute re-base, fallback key S×(0.0463, 0.0463, 0.0543); lucky block
  reset S×(18.52, 18.52, 21.74). Repeat forms burst without shells (shell flight outlived `T_free` in A and B).
- **Multi-open** (stagger, layout, budget, sound; 3 items): every egg bursts whole (K-block-out); x3 plinths 300 / 450 cm;
  x8 = 80 cm eggs on a 2 x 4 grid at 120 cm, only the best creature pops on the stand (9 one-shots); in-group stagger
  15 x j (max 45 < 70); all Hides in one tick at Tb + 260; one crack (<= 120 ms) for groups 1+2, crack + stinger for
  the best.
- **Delayed resets inside the next open**: rule in §2 intro and §4; `OpenId` guard + `LightOff` in Verse; chest input
  lock at lid closed (T_free + 650 / + 850).
- **Climb tones overlap**: chimes <= 120 ms (SndClimb, SndArch); overlap sentence rewritten.
- **Pitch map** (2 items): one tier map for every container (route: unify, not "intended"): Common -5, Uncommon -3,
  Rare 0, Epic +2, Legendary +4, Mythic +7, Secret +12 (major pentatonic, no +5 / +9); roll ladder updated; juice §7.
- **Mythic galaxy channel** + **galaxy swap breaks EggM** (2 items): route: no MI swap at all; `Galaxy` float parameter on
  M_Egg / M_Geode / M_TierLight / M_LuckyFace (1 = Mythic gold scroll, 2 = Secret hue cycle), reset with the egg.
- **Verse template** (§5 rewritten): helpers in conditions `<transacts>` (SkipFrom / BurstAt as owner-style if-chains,
  Cues, Climb, V, U, Scaled, GalaxyOf); `CueList`, `SkipT`, `BurstT` locals; clock re-read after the skip race (2
  items); pop + showcase in ONE list per class (`ShowKeys`, §3.1 K-show; peak hold = 0-delta key); `AwaitDone` before
  the walk list; absolute re-base with `TeleportTo[transform]` (VERIFY) + ratio fallback; C Crack cue at 250 (2 items);
  `ShellHide` cues at burst + 270 (S 2,010); no Sleep before the regrow (regrow spawned beside the walk); TierLight off
  at T_free + 500; Crack amount as a float field (`Val`) - removes the int * float question instead of re-labelling it;
  `using /Fortnite.com/Playspaces`; VERIFY dropped on Colors, MakeColorFromSRGBValues, GetSimulationElapsedTime (owner
  code, 2 items); VERIFY added on transform{}, InteractedWithEvent, material constructors, GetState; brace `case` and
  `_ => {}` removed.
- **§0**: three UNCONFIRMED behaviours named (chained OneShots, keys on hidden props, TeleportTo keeps scale) + §6.2
  tests 7-9; collision off + movable props (owner static-prop gotcha) + tests 10-11; 180-deg rule and pivot re-tagged
  UNCONFIRMED.
- Egg S HUD / shell Hide 10 ms apart -> shell Hide 2,010. Chest S knocks 210 / 440 / 645, burst 160 ms, lid close +
  Lock Glow 0 at 3,400. Roll A orb 3 x 120 deg. Card pack placed face-down, 2 x 90 deg flip, B 150 + 150 / S 300 + 300.
  Geode pre-final hit colour (Common grey, Uncommon green, B+ blue) + Glow 2 in §3.2. Roll A HUD "1 IN 16".
- Clearance for lanes (unit parked 150 cm in front of the arch, or arch >= 450 cm) and chests (C / S formula, S 5 m or
  no rise key) (2 items).
- Delayed wake: object list per vault (whole-shell burst, no plinth ring) and the all-classes server line as a stated
  exception counted against the 30 s cap.
- §3.6 counts (7 props, 8 with the auto-open Reveal; 16 Audio Players with SndCrack1/2) (2 items); one HUD / sound set
  per stand, sharing only where stands never run together + VERIFY (2 items); HudServer held while the player's own
  tier line shows (hud-budget rule 10).
- Button click: (verify) + no "hears nothing" contradiction. VfxSpark preset VERIFY. HUD "default 5 s" dropped,
  `SetDisplayTime` named. Prop Manipulator owner failure noted. §3.1 states the §5 KD signature and easing codes.
  SetMesh caveat + parked per-species props as default. Honesty rule 4 = no paid eggs by default. §1 "shorter than every
  Roblox tutorial" now about burst times. References: game-feel §7, steal-collect §10 step 0, juice recipe 17 (2 items).
- New substitution table **Fish catch / grow reveal** in §2.3 (fishing and grow cited class times without keys).

## Fixed in other files
- `game-feel-rules.md`: §3 row + paragraph (cap point, 120 ms, 1,350); §9 tier-3 row (no camera / slow motion on
  reveals); HUD display time row (verify, SetDisplayTime).
- `juice-and-animation.md`: T2 row; 0.870 -> 0.8696 (§2.0, recipe 4, §2.2 PopIn); recipe 19 and §3 row (1,350, 120 ms);
  §7 tier map; §8 reveal-stand pool 7-8; §10 tier table and column line marked superseded; §11 camera push withdrawn.
- `object-design.md` §4; `systems/pet-egg-hatch.md` (1.35 s twice, first-session row without "green crack lines");
  `systems/rng-roll.md` (1.35 s x3, "RARE - 1 in 150"); `concepts/grow-hatch.md` row 22; `systems/fishing-catch.md`
  (1.35 s + substitution link, centred HUD -> top-centre tier line); `concepts/trend-port.md`, `concepts/steal-collect.md`,
  `concepts/tycoon-shared.md`, `systems/throw-launch-distance.md` (1.35 s); `SKILL.md` paid-egg wording.

## Open VERIFY points after round 2
- Template (13 marks): `transform{}` defaults (x2), material class names (x2) and constructors (x2), payload-less
  `event()`, `button_device.InteractedWithEvent`, Back curve Y0 > 1, `GetState` / `animation_controller_state` names,
  `TeleportTo[transform]` setting scale (x3 call sites), `set` on a bound material instance's field, player names in a
  `message`; shell / half tilt signs (test 3).
- Editor tests §6.2: 1 scale chain, 2 180-deg rule, 3 axis / sign, 4 live material update, 5 Back curve, 6 structural
  grid, 7 chained OneShots, 8 keys on a hidden prop, 9 TeleportTo and scale (position vs transform), 10 collision after
  Show, 11 movable prop type.
- Devices: Button own click (client-side?), VfxSpark preset / tint, Audio Player following TeleportTo, HUD per-agent
  custom-message overload, Prop Manipulator damaged event (owner: failed once), SetMesh on override-material props.
- Still unmeasured: every (default) ms; leaders not measured (storyboards blocked).

---

# Render round (2026-12-04): spec problems 1-7 of `reveal/render_notes.md` fixed, 8 kept as a knob

Source: the three.js preview (`reveal/reveal_preview.mp4`, Egg B / Geode C / Roll S at 1.0x and 0.5x). Caps of
game-feel-rules §3 unchanged; owner taste kept (no screen flash, nothing big in the screen centre: the new lock look
is a white-hot core **on the segment**, not on the screen).

## Fixed in `references/reveal-choreography.md`
1. **Tilt signs.** §0 now states the expected signs (calc from UE's FRotator matrix): +roll tips the top toward +Y,
   +pitch toward -X, +yaw turns +X toward +Y. K-half: HalfL R(0,0,-40) -> **R(0,0,+40)**, HalfR R(0,0,+40) ->
   **R(0,0,-40)** (outward, roll = +40 x sign(Y)). K-shell 1 written per piece (rule pitch = -30 x sign(X), roll = +30
   x sign(Y)); the §5 `ShellOut` had the same inward roll and is fixed (Shell1 -30 -> +30, Shell2 +30 -> -30, Shell3
   -30 -> +30, Shell4 +30 -> -30; pitches were right). §6.2 test 3 keeps the VERIFY and now names the expected result.
2. **Egg regrow vs creature.** Route: **regrow after the walk Hide** (not a reveal-spot offset: footprints up to 400 x
   400 cm at 1.3x would need metres of offset and the creature would no longer come out of its egg). Regrow starts at
   `T_free` + 400 (C / S + 600, after the settle), next open `T_free` + 620 / + 820 (fallback + 670 / + 870). Rows
   added to Egg A / B / C / S (next open 1,420 / 1,920 / 2,170 / 3,620), §1 beat 7 and the class table (new column),
   lucky block, repeat (A 920, B 1,170), auto (egg cycles 920 / 1,170, fallback 970 / 1,220; roll unchanged 440 / 680),
   input lock, multi-open (x3 regrow at the last walker's Hide `T_free` + 600-800, next press + 820-1,020; x8 + 400 /
   + 600, next + 620 / + 820). The Reveal pool of 2 is gone (it can no longer save time): 7 props per stand. Verse
   `Finish`: walk -> K-slot + `Regrow()` in the Hide tick -> `AwaitDone(Egg)` -> unlock.
3. **Slot pop.** New key list K-slot (= juice recipe 4): Show in the walk Hide tick, S×(23) 120 ms Out, S×(0.8696)
   100 ms InOut (A / B `T_free` + 400-620, C / S + 600-820), no sound of its own. The slot must be visible from the
   stand: <= 10 m, inside +/-45 deg of the opener's line of sight, nothing between (default).
4. **Truth colour through the burst.** `Shell1-4` get one `M_Egg` instance each, `HalfL/R` one `M_Geode` each; they
   take the egg's / geode's values in the tick of its last pre-burst set (egg A 370, B 515, C / S the truth step;
   geode A 0, B 80, C / S the truth step) - more parameter sets in the same tick, no extra server event. §3.2 rows,
   §3.6 count (6 material instances), Verse `ShellMs`, `SetShells`, Crack cue, `ResetEgg`.
5. **B showcase.** 360 deg in 3 x 100 ms (40 deg per 30 fps frame, back shown) -> **K-look** yaw +30 (100 Out), -60
   (150 InOut), +30 (100 In) = 350 ms: 10-13 deg per frame, face never more than 30 deg off the player. B `T_free`:
   egg 1,250 -> 1,300, geode 1,000 -> 1,050, chest 1,050 -> 1,100, roll 1,040 -> 1,090 (still under C 1,350; after
   the cap point, so caps unchanged). Ripple: egg TierLight off 1,750 -> 1,800, geode halves 1,000-1,150 -> 1,050-1,200,
   chest lid close 1,450 -> 1,500 (next open 1,700 -> 1,750), roll ladder off 1,540 -> 1,590, card pack B flip 150 +
   150 -> 175 + 175, Verse B Free cue 1250 -> 1300, `LookKeys()`; K-turn is S-only now.
6. **S clearance.** One note for Egg S, Geode S, Roll S: 4.5 m headroom; viewing distance (h - 1.8 m) x 2.14 (calc,
   camera values UNCONFIRMED) = 6.2 m for Ts 2.5, 4.3 m for Ts 2.0, so the press spot >= 6 m away; else the Ts 2.0
   fallback (settle S×(0.9615) to 2.5). Geode S: the hitter stands at ~2 m, so Ts 2.0 is its default.
7. **Lock vs hold.** One emissive curve for every glow parameter: `Color_linear x Glow x k + white x saturate(Glow - 4)
   x W`, k 0.5, W 1.5 (default): Glow 4 = brightest coloured value (peak channel 2.0), Glow 5 = white-hot core. New
   §6.2 test 12 (glow ladder; Glow 4 must not clip); knobs k / W.
8. **Kept:** Roll S's 420 ms unlit spin (100-520) stays; new §6.3 knob "Roll S lead-in" (0-420 ms, lock = 880 +
   lead-in) and a note under the Roll S table.

Also new §6.3 knob "B look angle" (20-40 deg, 280-400 ms, B `T_free` 1,230-1,350).

## Numbers updated in other files
- `game-feel-rules.md` §3: "+ 300 turn = 1,250" -> "+ 350 look left-right = 1,300"; next open 1,420 / 1,920 / 2,170 / 3,620 added.
- `juice-and-animation.md`: recipe 19 (look +30 / -60 / +30 deg in 100 + 150 + 100 ms); §3 hatch row (B 1,300, next open + 620 / + 820, regrow after the walk); §8 reveal stand 7-8 -> 7.
- `object-design.md` §4: B 1,250 -> 1,300; "B turns once" -> "B looks left and right"; regrow after the walk.
- `systems/pet-egg-hatch.md`: 1.25 -> 1.3 s (2x), next hatch 1.42 / 1.92 / 2.17 s.
- `systems/rng-roll.md`: 1.04 -> 1.09 s (2x).
- `systems/mine-dig-break.md`, `concepts/steal-collect.md`: geode B 1.0 -> 1.05 s; stale C 1.4 -> 1.35 s.
- `concepts/grow-hatch.md` (2x), `systems/fishing-catch.md`, `concepts/tycoon-shared.md`: 1.25 -> 1.3 s.
- `retention-hooks.md` #52: stale C 1.4 -> 1.35 s.
- `SKILL.md`, `START.md`: no reveal numbers quoted, unchanged.

## Open after the render round
- §6.2 test 3 decides the signs for good (the render used UE's matrix; not run in UEFN).
- Test 12 sets `k` / `W` per map; the camera numbers behind the 6 m viewing distance are unmeasured.
- Re-render Egg B (look, regrow after walk, slot pop, shells keeping the colour) and Geode C (halves outward and lit).

## Recompute round fixes (5 items, reveal-choreography.md only)
1. **Verse `AwaitDone` timeout.** `AwaitDone(Prop, MaxS:float)` now takes the timeout. `Finish` calls
   `AwaitDone(Reveal, 0.2)` (K-show ends at `T_free`) and `AwaitDone(Egg, 0.3)` for the 220 ms K-regrow. The old fixed
   0.2 s always won the race, so `Busy` cleared at + 600 (C / S + 800), not + 620 / + 820, and a press in that 20 ms
   replaced the running regrow list (§0 rule broken, egg chained from ~0.98).
2. **Geode half instances reset on their Hide tick, not at `T_free`.** A 610, B 1,200, C 1,500, S 2,950 (`T_free` +
   150); the geode's own `M_Geode` still resets at `T_free` (hidden since the burst). The S row is split: Reveal settle
   2,800-3,000, halves shrink 2,800-2,950 (K-half 150 ms; the old row put both in 2,800-3,000). Updated: §2.2 intro,
   the four post-final-hit rows, K-half (§3.1), the `M_Geode` instances row (§3.2). Same rule as the egg shells now:
   reset only while hidden.
3. **K-show S holds per container (§3.1).** Egg 100 + 140 (burst 1,700), geode / chest 160 + 300 (burst 1,480), roll
   140 + 200 (burst 1,600); each list ends at 2,800 (calc). The Verse egg template keeps 100 / 140 and adds a comment with
   the other containers.
4. **K-look easing InOut x3** (was Out, InOut, In). Every key reverses the turn of the one before, so the face rests at
   each join: no jump from the pop settle, at the two reversals or into K-walk at `T_free`. Changed in the egg B rows
   (look 1 / 3), the geode, chest and roll B rows, K-look (§3.1), `LookKeys()` (interp 3 on all keys) and the §1 note
   (average 10-13 deg per frame; mid-key about 1.5-2x). The card-pack B flip (175 In + 175 Out, one direction) is left
   as it is.
5. **Multi-open x8 slot pops end before the regrow (§4).** All seven `Show` in one tick at `T_free`; slot j leads with
   KD(30 x j) hold, so the last pop ends at `T_free` + 400 (the best walker's Hide). Concurrent one-shots per press:
   <= 8 (`T_free` ... + 400), 9 (+ 400 ... + 620; C / S + 600 ... + 820). Before: 12 (8 regrows + best K-slot + 3
   cascade pops). Next press timing is unchanged (+ 620 / + 820).

Other files: checked game-feel-rules, juice-and-animation (recipe 19 quotes angles and ms, not easing), object-design,
pet-egg-hatch and the systems/concepts files. None quotes the changed values, so none changed.

## Final touch (main session, after re-render)
- Emissive default k 0.5 -> 0.25 (render: k 0.5 washed Glow 3-4 to pastel; 0.25 keeps tier hues, Glow 5 still white).
- K-half offset L(0,±10,0) -> L(0,±25,0) so the lit geode halves stay visible beside a 1.5x creature.
- Preview re-rendered with both values.
