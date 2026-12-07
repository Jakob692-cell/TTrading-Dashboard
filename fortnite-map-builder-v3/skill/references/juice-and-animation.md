# Juice and animation - making every second rewarding

> **Read when:** every build after the gate-8 look slice; every "mach krasser", "premium", "fühlt sich langweilig /
> flach / tot an"; gate 5 (the feel numbers next to the speed numbers), gate 6 (what moves and sounds in the first
> 5-10 s of the clip), gate 9 and verify step 2 of `SKILL.md` (the premium pass, §9); and before section 7 of every
> system blueprint in [[systems/README]].
>
> **Status:** draft 2026-12-03 for v3, from the owner's brief of the same day (translated: "the feedback of everything,
> the upgrading, exciting from the very first second ... it must feel rewarding the whole time ... also animations")
> and `_juice_notes/` `uefn-tools.md` (UEFN up to v43.10), `juice-craft.md` (the leaders), `audit.md` (our gaps).
> **No leader publishes timings and frames are silent:** every millisecond is a (default) to tune on a 60 fps capture.
>
>
> **Three limits to say in every feel answer.** (1) **Feel alone does not retain:** on a live map, put his D1 and
> sessions next to the launch bar of [[design-gates]] gate 10 (persistent sims D1 >= 40 % and >= 2.0 sessions; PvP
> D1 >= 30 % / D7 >= 15 %) - under it, name the missing hooks ([[retention-hooks]] §5) next to the feel pass, never
> call the numbers fine. (2) **What Fortnite cannot do** (§1, end): no hit-stop, no controller haptics, no per-player
> time dilation, Verse reacts one round trip late (so Verse juice starts with a motion that hides the ping), no Verse
> control of VFX size. (3) **Scope:** a feel pass works on things that already exist - motion, sound, number roll-ups,
> a material step on the touched object. A new object, sign, light or light change, colour rim, world text or HUD
> transient is scope ([[design-gates]] scope trace): it needs his words or the genre's frames, otherwise it is a
> one-line offer. Native verbs (shoot, hit, build) stay native. **Size:** a first feel answer details at most three
> moments (the ones he named, else the first slice); the other rows of §3 / §5 are one line, their recipes on
> request - this file is a menu, not a template to copy.
>
> **How it relates:** [[game-feel-rules]] = the rules and caps (what must happen, what is never allowed);
> **this file** = the concrete recipes, the animation kit and the build path for each. [[object-design]] = what an
> object looks like (size, material, rarity ladder); [[reveal-choreography]] = every opening and pull (hatch, crack,
> chest, lucky block, roll, lane spawn), frame-exact; this file = how everything else moves and sounds. Verse here is
> structure, not compiled code: names from Epic's docs are written plain, the rest is marked (verify in digest) -
> check every name against the project's Verse digest first ([[verse-gotchas]]).

Tags (provenance:The research notes (`_juice_notes/`, `_design_notes/`, `_feel_notes/`) are not shipped with the skill: tags that point to them are provenance only, not something to open.): `[web:key]` source (key lists in `_juice_notes/uefn-tools.md` and `juice-craft.md`), `[yt:id fN]` frame seen,
`[ref:file §n]` this skill (`[ref:juice-craft §n]` = the note `_juice_notes/juice-craft.md`), `[audit n]` gap n of
`_juice_notes/audit.md`, `[owner]` his brief, `(calc)` arithmetic, `(default)` start value, `(guess)` inference.

---

## 0. The principle

**Verdict: the v3 skill overcorrected.** It turned "no bloom, blur, haze, flash or particle clutter" into "add almost
nothing": native only for every input, one sound + one number for frequent results, at most three custom layers,
idle machines still, confetti only "if asked" [audit 15-21]. It has no motion channel at all. The old maps show the
result: OG BOX PVP passed 22 / 22 wiring checks and has a silent countdown, cages that open with no sound, a loadout
shown as a grey 14 px line and eliminations with no own sound [audit 1-6]. Research says the same: none and extreme
juice both lose, medium and high win on experience, motivation and play time [web:kao20], and juice motivates when it
tracks what the player did and how well [web:kao24]. **So the answer is not less juice: it is crisp juice, more of
it, through motion, sound, numbers and visible world change, scaled by importance.** His look stays untouched
[ref:owner-preferences §3, §8].

**Five rules**
1. **The game answers every action** within 100 ms in >= 2 channels [web:nng-resp]; for every custom input one of
   them is **motion of the thing touched** (dip, pop, squash). Native verbs (shoot, hit, build, jump) stay native.
2. **The world changes with every upgrade** within 1 s, visible from 10 m without the HUD and to other players (§4)
   [ref:juice-craft §4.4; audit 28].
3. **Something rewarding at least every N seconds** while the player is active (table below), and **no dead run
   longer than 3 s** in the first 5 min: a dead second = no sound, no motion, no number reacting to me (guess) [audit 40].
4. **The thumbnail moment within 5 s** of control, done within 10 s [owner; ref:game-feel-rules §1] - with its
   sound and motion, not as a still picture (§5).
5. **Importance scales duration, amplitude, pitch and audience - never brightness or screen coverage** [audit 15].

| Format | N: max gap between rewarding events | Floor beat (always) | Sources |
|---|---|---|---|
| Collection / steal sim, tycoon | 10 s (a gain, buy, reveal or steal beat) | a number moves every 1 s; minute 1: >= 12 rewarded events (guess) | [ref:game-feel-rules §5]; [audit 32]; [ref:juice-craft §7.2] |
| Hatch / roll sim | 10 s | a roll result <= 15 s after spawn, then every 3-10 s with auto | [ref:game-feel-rules §1]; (guess) |
| Pillars, party / minigame | 6 s | the item grant / round beat | [ref:pillars §; ref:level-metrics-and-speed §5 rule 5] |
| Box PvP, 1v1, zone wars, FFA | 5 s while alive (damage number, kill, shield pop, loadout flip, tick) | native combat feedback | [audit 32] (guess) |
| Parkour | 10 s (a checkpoint, stage roll, new object type) | step sound on every step; checkpoint every 10-35 s | [ref:game-feel-rules §5]; [ref:clip-parkour §3 rule 2] |
| Horror / social | 20 s (guess) | ambient motion and sound in every view | (guess) |

**Crisp vs cheap** (the discriminator for every new effect [audit 38]):

| Crisp - use, scaled | Cheap - refuse for this owner |
|---|---|
| short (60-700 ms [ref:juice-craft §0]), eased, on the object or a HUD edge: pop with overshoot, squash, anticipation | long, linear, screen-space: bloom halo, blur, haze, depth of field, vignette, rays |
| counter roll-up + bounce, "+X" / "-X" deltas; element flash <= 150 ms on the object or number [audit 44] | full-screen flash, post grades, big centre popups for small events |
| 1-8 object-shaped meshes or icons flying to their counter, gone on arrival [ref:juice-craft §3.2] | particle spray per pickup, continuous sparkles / confetti / embers |
| pitch-rising chains, tier stingers, silence before a reveal; world change (base grows, pedestal fills) | stacked sound walls, the same cue for every importance, anything that repeats while idle without meaning |

**Importance tiers** (the wording proposed for [[game-feel-rules]] §9 is in §10):

| Tier | Events | Length | Motion amplitude | Sound | Audience |
|---|---|---|---|---|---|
| T0 native verbs | shoot, hit, build, edit, jump | native | native | native | native |
| T1 every custom input, frequent result | press, pickup, collect, buy, place, rep, checkpoint, item grant | <= 1 s | 5-15 % scale, 3-5 cm (default) | 1 short cue, 2-3 variants, pitch chain | me (+ nearby at the source) |
| T2 milestone | upgrade, level / rank up, zone, Rare / Epic reveal, steal delivered, round win | 1-2 s (reveals <= 1.5 s, [[reveal-choreography]]) | 15-30 %, drop-ins 1.5-3 m (default) | 2-3 note cue | me + players in view |
| T3 peak | Legendary+, rebirth, record, #1, victory | 2.5-3 s for rebirth, record, victory; a hatch / roll reveal 2.5-3 s only for 1-in-10K+ tiers, Legendary / Mythic reveals <= 1.5 s [ref:game-feel-rules §3] | 30 %+, pop to 1.3x, held, then settles to its tier size ([[object-design]] §3) (default) | own stinger after a 200-300 ms hold | server line |

Lengths [ref:juice-craft §0]. **Sequence, don't stack:** one thing moving per screen region; the centre box (30-70 %)
stays empty except the core verb, the prompt and a T3 reveal on its object [ref:hud-budget (f) rule 2].

**What the leaders do.** Their *constant* layer is crisp and we copy it fully: label stacks over every creature
[yt:82z_cffBsJY f2], red spend deltas "-$906 B" over the money [yt:RF_HLqNWwPg f2], "+$/s" deltas and coins popping
toward the camera [yt:q0EgfmnsDzM f1], the Pillars icon flipping to a gift with "+XX XP" every 6 s [yt:k1QRo8s8XBA f3] (the item is copied, the XP toast is not:
XP stays an Accolade on eliminations / round wins, [[game-feel-rules]] §5),
every resource flying to its container [web:funovus]. Their *peaks* add the cheap layer (rays, rainbow vignette, cloud
puff [yt:J3FMWcgqyhk f1; yt:KiJ1jkt3T7A f2]): we keep **size and hold** and rebuild the rest crisp [ref:juice-craft §2].

---

## 1. The UEFN toolbox for juice

From `uefn-tools.md` (state v43.10, 12 Nov 2026). Cost = server / network / frame cost; "client" = runs on the client
with no replication.

| Tool | Animates | How | Cost | Limits / bugs |
|---|---|---|---|---|
| Material WPO, Panner, Rotator, Time | bob, sway, spin of a mesh; UV flow (belts, water, screens); emissive breathe | material graph, per-instance phase; no Verse [web:movingtex] | client, per vertex, zero replication [web:wpo-search] | no collision change; many Epic props have "Evaluate World Position Offset" off; WPO breaks after SetMaterial on a runtime-spawned prop [web:wpo-search] |
| Material parameters from Verse | emissive step, fill, rarity colour, lit / unlit | material instance as Verse class, `set Mat.Param = x`, `creative_prop.SetMaterial(Mat)` [web:matparam; web:setmat] | one server call per change | needs a parameter in the material; fails on a teleported prop far from origin; part of a freeze case [web:setmat-search; web:spawnps-freeze]. Prefer swapping 2-3 pre-made MIs over loops |
| `animation_controller` on `creative_prop` | move, rotate **and scale** with easing; one-shot, loop, ping-pong | `GetAnimationController[]` -> `SetAnimation(keyframes, ?Mode)` -> `Play()`; `keyframe_delta` (DeltaLocation, DeltaRotation, DeltaScale, Time, Interpolation) [web:anim2; web:anim5; web:anim6]; API also has `Pause`, `Stop`, `GetState`, `AwaitNextKeyframe`, `KeyframeReachedEvent`, `MovementCompleteEvent` (OneShot only) [web:ac-api] | one replicated animation; smoother than MoveTo [web:anim2] | `Stop()` resets the prop transform [web:ac-api]; one animation per controller at a time; starts one round trip after the click; freezes visually beyond ~200 m [web:ac-dist]; moving collisions unreliable for non-hosts [web:coll] |
| `MoveTo` / `TeleportTo` | linear move; snap | `MoveTo(Pos, Rot, Seconds)<suspends>`; every Verse device has them [web:vfx-api] | per-call server; per tick = uneven + lag [web:anim2] | no easing parameter (Epic recommends animations instead [web:anim2]); stops replicating beyond a camera distance [web:moveto-dist]. Use to park VFX / audio at the event spot, not for motion |
| Scene Graph `keyframed_movement_component` | same as above for entities, cubic-bezier easing | `SetKeyframes(deltas, mode)`, `Play`, `Pause` [web:kfm-api] | "without server-client delays" [web:kfm-doc] | Beta since v36.00; "looked worse at distance" in one report; prefab add / remove slow after v38 [web:ac-dist; web:anim-perf-search] |
| Prop Mover | constant translate **or** rotate, ping-pong / repeat | device settings, no Verse [web:propmover] | cheap | no easing; one per prop; not both axes |
| Animated Mesh | imported skeletal animation (chest, cheering creature, pump) | Play / Pause / Reverse, Play Rate, Looping [web:animmesh] | medium | plays only in a client playtest, not in the editor |
| Cinematic Sequence | props, light colour, materials, cameras, shake, time dilation | Level Sequence; Verse `Play(Agent)`, `SetPlayRate`, `StoppedEvent` [web:cine-api] | ping 30 -> 120-300 ms with sequence-animated props until "Can Ever Affect Navigation" off [web:seq-ping] | Instigator Only = the only per-player world animation, buggy: one player per device, leaks to others, breaks after round 1 [web:cine-bugs1-3] |
| Camera shake; time dilation | gameplay camera; slow motion | CameraShakeBase + Shake Source Actor + sequence [web:camshake]; sequence track | sequence cost; dilation is global [web:timedil-ue] | shake amplitude 2-75, seizure warning, off by taste (guess); dilation not per player [web:timedil-req], reported broken Feb 2026 [web:timedil-bug]; no per-hit hit-stop |
| `play_animation_controller` | custom animation on player / NPC characters | `GetFortCharacter[].GetPlayAnimationController[]`, `Play()`, `PlayAndAwait()` (v41.10) [web:charanim] | medium | replication to others (verify); `PutInStasis` stops input interrupting it |
| VFX Spawner | preset bursts (Dust Poof, Small Splash, Explosion S/M/L ...) and continuous | park, `TeleportTo` the spot, `Restart()` [web:vfx-api] | placed = no hitch [ref:level-metrics-and-speed §4] | no size, no one-player visibility (team / class only) [web:vfxspawner] |
| VFX Creator | own sprite bursts with Sprite Size, Size Over Time, amount, Stick to Player | editor settings [web:vfxcreator] | medium | size not from Verse; a custom Niagara emitter overrides settings |
| `SpawnParticleSystem`, custom Niagara | anything | Verse spawn; own systems [web:spawnps; web:niagara-doc] | hitch for all (FORT-903695 open); 120 -> 2 FPS case [web:spawnps-freeze; web:niagara-search] | **do not use in the loop** |
| Audio Player | one-shot cues, per instigator or all, at device or player | Volume, **Playback Speed = pitch**, fade, Can be Heard By, attenuation 4 m / 32 m [web:audio] | cheap | pitch per play not settable from Verse -> one device per pitch step (guess) |
| `sound_component` + MetaSound presets | random pitch / random file per play | `PitchBase`, `PitchRandomSpread`, `MSS_PlayRandom_Oneshot` [web:metasound] | cheap | presets are read-only; Scene Graph |
| Patchwork | adaptive music layers, notes firing devices | Music Manager, Note Sequencer, Value Setter, Note Trigger [web:patchwork] | cheap | subtle and optional for this owner [ref:owner-preferences §6] |
| Verse UI | text, images, material blocks (radial / bar fill, dissolve) | `SetText`, `SetVisibility`, `material_block` [web:matblock] | server-driven | **no tween, no opacity / scale setters, canvas slots fixed** [web:canvas] |
| UMG widget animations | opacity, transform, material params of a widget | Sequencer animation started by a View Binding condition (int / float field changed) [web:animui] | client | bindings sometimes not updating; Verse cannot call PlayAnimation directly -> drive an int field (verify end to end) [web:umg-search] |
| HUD Message; Accolades | text with Zoom, Fade and Zoom, Bounce, Slow Fade, Slide intros; XP splash Very Small ... Very Large | device settings, `SetDisplayTime` [web:hudmsg]; `Award(Agent)` [web:accolade-api] | cheap | message sometimes never clears; accolade XP calibrated after publish, popup sometimes missing [web:accolade-bug] |
| Post Process | per-player grade with blend in / out | `...ForInstigator` / `...ForAll` [web:pp] | cheap | mostly banned by taste; blend-out hand-off bug |
| Lights | on, off, dim; colour only via sequence | `TurnOn`, `DimLight` [web:light-api] | cost grows with radius [web:light-sg] | prefer emissive MIs |

**What Fortnite cannot do (corrected):** controller haptics [web:haptics]; client-side Verse - every Verse reaction is
one round trip late, so Verse juice starts with a motion that hides the ping [web:v4310]; per-hit hit-stop and
per-player time dilation [web:timedil-req]; Verse control of VFX size or Niagara parameters [web:psc-api;
web:niagara-param]; one-player VFX on the Spawner [web:vfxspawner]; per-player prop visibility or animation outside
Instigator-Only sequences [web:cine-bugs-limit]; per-play pitch from Verse; tweens in Verse UI [web:canvas]; restyled
native damage numbers (verify). **Possible, though the skill said no:** own animation on the real character (v41.10)
[web:charanim]; prop scale with easing [web:anim5]; camera shake on the gameplay camera through a sequence
[web:camshake] (off by taste, (guess) - not an owner rule [audit 50]); global slow motion through a sequence (fragile).

---

## 2. The animation kit

### 2.0 Rules for every recipe
- **Cheapest tool that works:** idle, permanent motion = material (client, free); a reaction to an event =
  `animation_controller` one-shot; a multi-object choreography or a camera = Cinematic Sequence (rare, T3 only); a
  constant spin without Verse = Prop Mover [web:wpo-search; web:anim2; web:seq-ping].
- **Scale keys are multiplicative** to the current scale: 1.0 -> 1.15 -> 1.0 is `1.15` then `1 / 1.15 = 0.8696`
  (0.870 would grow a pooled prop by 0.05 % per pop)
  [web:anim5] (calc); every "back" key inverts the keys before it. **Pivot at the bottom** for squash, wobble and
  drop-ins, or the object sinks into the floor (guess).
- **Pre-placed and pooled:** everything that appears is placed hidden and shown; coin meshes, shell pieces and VFX
  Spawners are pooled per plot or stand; nothing spawned at runtime [ref:level-metrics-and-speed §4].
- **Juice never blocks the economy:** commit the state change first, then `spawn{}` the animation; a lost animation
  costs nothing (guess).
- **Hide the ping:** Verse starts ~1 round trip late: make the first frame the fastest part (ease-out, pop), sound on
  the device itself where it has one (verify) [ref:game-feel-rules §13].
- **Never `Stop()` a juice animation:** it resets the prop to its first keyframe transform; let a OneShot end on its own
  or `Pause()` it [web:ac-api].
- **Easing:** EaseOut for what the player caused, two keys for overshoot, EaseIn for things leaving, never Linear
  [web:df-eggshake; ref:juice-craft §3.1].

### 2.1 Recipes

| # | Recipe | Parameters | Build with (why) |
|---|---|---|---|
| 1 | Idle bob | creatures 2-4 cm, period 1.5-2.5 s, sine, random phase per instance; pickups 10 cm / 1.5 s [ref:juice-craft §6; ref:object-design §2.10] | material WPO on Z with PerInstanceRandom phase (client, free); fallback controller PingPong, 2 keys EaseInOut |
| 2 | Idle spin | coins 90 deg/s, eggs 15 deg/s, display turntable 10-20 deg/s [ref:object-design §2.2, §2.10] (default) | WPO RotateAboutAxis for small pickups; Prop Mover rotate + Repeat for hero objects (no Verse) |
| 3 | Breathe ("ready / affordable") | scale 1.00 -> 1.03, 2.5 s; emissive `0.6 + 0.4 sin(Time x 2)`; rim pulse 0.5 Hz when affordable [ref:object-design §2.2 (guess); audit 22] | material emissive (client); scale only via WPO along normals, 1-2 cm (default) |
| 4-5 | Pop-in (4) / pop-out (5) | in: hidden at 1.0 -> key 0.05 (10 ms) -> Show -> x23 to 1.15 in 120 ms EaseOut -> x0.8696 to 1.0 in 100 ms EaseInOut [ref:juice-craft §3.1] (calc); out: 1.1 in 60 ms EaseOut -> 0.05 in 140 ms EaseIn -> Hide (default) | controller one-shot; nothing appears instantly [web:slime-road] |
| 6 | Squash on land | x(1.15, 1.15, 0.85) in 80 ms EaseOut -> x(0.826, 0.826, 1.247) = (0.95, 0.95, 1.06) in 90 ms -> x(1.053, 1.053, 0.943) = 1.0 in 60 ms (default) (calc) | controller, bottom pivot; overdoing it is the classic error [web:sns] |
| 7 | Button press dip | down 3-5 cm or scale 0.92 in 60 ms EaseOut; release to 1.04 then 1.0 in 120 ms; emissive +1 for 150 ms [ref:juice-craft §4.1] | controller + MI swap lit / unlit; separate press and release beats [web:df-hover-thread] |
| 8 | Pad light-up | pad sinks 4 cm in 80 ms; emissive 0 -> 3 -> hold 2 [ref:juice-craft §4.12; ref:object-design §2.9] | controller + one MI swap (no loop) |
| 9 | Coin / cash fly (world) | 3-8 pooled coin meshes hop out 50-80 cm in a 300 ms arc EaseOut, then fly to the player or pad 250-400 ms EaseIn shrinking to 0.2, stagger 40-60 ms, hide on arrival [ref:juice-craft §3.2, §4.2; ref:object-design §2.10] (default) | controller one-shot per coin (2 keys); meshes, never particles [audit 43]; pool 8 per plot (default) |
| 10 | Cash fly (HUD) | 3-8 icons, 400-700 ms ease-in-out, slight arc, stagger 40-60 ms; counter bounce on each arrival [ref:juice-craft §3.2] | UMG animation started by an int Verse field ("PayoutCount") (verify); fallback: 3 fixed icon slots by the counter that pop in sequence, no flight [ref:juice-craft §9] |
| 11 | Number roll-up | 500 ms Quad Out; bounce 1.08, 120 ms up + 140 ms back [web:numspin]; big payouts 800-1500 ms (default); suffix change K -> M = one extra bounce (guess) | Verse UI `SetText` at ~20 steps/s (guess); UMG binding animation for the bounce; world floor text = glyph-atlas material [ref:object-design §6] |
| 12 | Delta pop "+X" / "-X" | pop-in 120 ms Back out, hold 500 ms, fade 200 ms; green + / red -; sums within 1 s into one line [ref:juice-craft §4.2; ref:sim-economy §3] | Verse UI text in a fixed slot by the counter; HUD Message Bounce for T2 lines |
| 13 | Price flip | scale Y 1 -> 0 in 60 ms EaseIn, swap MI / text, 0 -> 1 in 80 ms EaseOut; world sign: rotate 180 deg about X in 160 ms EaseInOut (default) | controller on the sign plate (two-faced mesh) |
| 14 | Deny shake | ±6 px x 3 cycles in 300 ms, red, back to white in 300 ms [ref:juice-craft §4.5]; world sign ±3 cm, 6 keys of 50 ms (default) | world sign: controller; HUD: re-layout steps are not smooth (no tween) -> colour swap + "Need $X" line only |
| 15 | Door / gate open | rattle ±2 deg x 2 in 100 ms (anticipation), lock drops 30 cm + pops out 150 ms, bars slide into the floor 400 ms EaseIn; or doors swing 90 deg in 350 ms EaseOut + 5 deg back 120 ms [audit 27] (default) | controller; Barrier `Disable()` at the end of the motion (collision) |
| 16 | Machine working loop | on use: rotor 360 deg/s, LED strip panner 1 tile/s, door closes 250 ms, "2/3" sign rolls; idle: rotor 20 deg/s (default) | idle = material; working = controller Loop, stopped by Verse at done |
| 17 | Conveyor | stripe panner speed = walker speed, 1 m/s (default) [ref:object-design §2.5] | material panner (client); walkers = controller one-shot per lane segment, never per-tick MoveTo [web:anim2] |
| 18 | Egg wobble and crack | **exact keys in [[reveal-choreography]] §2.1, §3.1** (the one source). Key numbers: roll about the base, angle grows, half-period shrinks to ~0.45x (A 110 -> 50 ms to 6 deg, 320 ms; B 120 -> 50 ms to 14 deg, 510 ms; C 100 -> 45 ms to 15 deg, 600 ms; S 140 -> 60 ms, 1,200 ms) [CODE in that file]; 4 shell pieces out 150 ms EaseOut, then to 0.1 in 120 ms EaseIn, hide | controller: the egg's lift + wobble = one key list (a ramp, never constant sine); shell pieces each own controller |
| 19 | Reveal pop and turntable | **exact in [[reveal-choreography]] §3.1**: pop 0.05 -> 1.15 -> 1.0 x tier size in 120 + 100 ms; Rare / Epic look left-right (yaw +30, -60, +30 deg in 100 + 150 + 100 ms; a 360 in 300 ms was a whip); Legendary / Mythic 0.05 -> 1.43 -> 1.3 in 140 + 80 ms, held to 1,350 ms, settled x0.7692 in 200 ms after the cap; 1-in-10K+ turn 3 x 200 ms, unlock 2,800 ms | controller; the plinth ring (`M_TierLight`) = the stand's one tier light |
| 20 | Base piece drop-in | footprint outline 150 ms; falls 150-300 cm in 300 ms EaseIn; squash (recipe 6); Dust Poof at landing; big modules 3 parts staggered 120 ms [ref:juice-craft §4.4] (default) | controller; one parked VFX Spawner per build spot; players out of the footprint first (moving collision [web:coll]) |
| 21 | Leaderboard row move | row plate slides 400 ms EaseOut per place, rows swap, rank numeral bounces 1.08 [ref:juice-craft §4.15] | world: plate props with controller, names on Player Reference devices (verify they can move with the plate); HUD: text swap + bounce |
| 22 | Trophy / pedestal rise | rises 120 cm in 600 ms EaseOut with 1.05 overshoot, settles 150 ms, then idle spin 20 deg/s [audit 27] (default) | controller rise; material spin after |
| 23 | Hit reaction (creature, boss) | idle paused 60-80 ms (our hit-stop), squash 10 % away from the hit, emissive white 50 ms, knockback 30-60 cm in 170 ms EaseOut; defeat: hold 150 ms, pop 1.2 -> 0 in 200 ms [ref:juice-craft §4.11; web:ssb-hitlag] | controller `Pause` [web:ac-api] + one-shot; MI swap for the white frame |
| 24 | Character celebration | 1-2 s pose on rebirth, Legendary+, round win (default) | `play_animation_controller` (v41.10) [web:charanim]; replication to others (verify) |
| 25 | UI panel / toast | modal opens 95 -> 100 % + fade in 150 ms; toast slides in 120 ms, out 200 ms [audit 36] (default) | UMG Sequencer; HUD Message Slide from Top / Bounce intro [web:hudmsg] |
| 26 | Ambient world | fans 60-180 deg/s; flags / tape sway 5-10 cm at 1.5-3 s; water panner 0.05-0.2 UV/s; lamps breathe ±15 % at 0.2-0.5 Hz [audit 10, 29] (default) | material only |

### 2.2 Verse structure (not compiled)

```verse
# STRUCTURE, NOT COMPILED. Names from Epic's prop-animation pages [web:anim2; web:anim5; web:anim6].
using { /Fortnite.com/Devices }                                # one using per path (owner style)
using { /Fortnite.com/Devices/CreativeAnimation }              # path as on [web:anim2]
using { /UnrealEngine.com/Temporary/SpatialMath }
using { /Verse.org/Simulation }
juice_kit := module:
    # One key. Scale is multiplicative to the current scale [web:anim5].
    Key<public>(Up:float, Scale:vector3, Seconds:float, Ease:cubic_bezier_parameters):keyframe_delta =   # InterpolationTypes is a module, not a type [reveal-choreography §5]
        keyframe_delta:
            DeltaLocation := vector3{X := 0.0, Y := 0.0, Z := Up}
            DeltaRotation := IdentityRotation()                    # (verify in digest)
            DeltaScale := Scale
            Time := Seconds
            Interpolation := Ease                                  # InterpolationTypes.EaseOut ... [web:anim2]
    Uni<public>(S:float):vector3 = vector3{X := S, Y := S, Z := S}
    Play<public>(Prop:creative_prop, Keys:[]keyframe_delta)<suspends>:void =
        if (Anim := Prop.GetAnimationController[]):
            Anim.SetAnimation(Keys, ?Mode := animation_mode.OneShot)   # OneShot / PingPong / Loop confirmed; always pass the mode
            Anim.Play()
            Anim.MovementCompleteEvent.Await()                         # API spelling; fires for OneShot only [web:ac-api]
    # Recipe 4: pop-in. Prop placed at full scale, hidden.
    PopIn<public>(Prop:creative_prop)<suspends>:void =
        Play(Prop, array{Key(0.0, Uni(0.05), 0.01, InterpolationTypes.Linear)})
        Prop.Show()                                                    # also re-enables collision [web:prop-api]
        Play(Prop, array{
            Key(0.0, Uni(23.0), 0.12, InterpolationTypes.EaseOut),     # 0.05 -> 1.15
            Key(0.0, Uni(0.8696), 0.10, InterpolationTypes.EaseInOut)}) # 1.15 -> 1.0
    # Recipe 20: drop-in. Prop placed at its final spot, hidden; lifted first.
    DropIn<public>(Prop:creative_prop, Poof:vfx_spawner_device, Thud:audio_player_device)<suspends>:void =
        Play(Prop, array{Key(250.0, Uni(1.0), 0.01, InterpolationTypes.Linear)})
        Prop.Show()
        Play(Prop, array{Key(-250.0, Uni(1.0), 0.30, InterpolationTypes.EaseIn)})
        Poof.Restart()                                                 # parked spawner [web:vfx-api]
        Thud.Play()
        Play(Prop, array{
            Key(0.0, vector3{X := 1.15, Y := 1.15, Z := 0.85}, 0.08, InterpolationTypes.EaseOut),
            Key(0.0, vector3{X := 0.826, Y := 0.826, Z := 1.247}, 0.09, InterpolationTypes.EaseOut),
            Key(0.0, vector3{X := 1.053, Y := 1.053, Z := 0.943}, 0.06, InterpolationTypes.EaseInOut)})
    # Recipe 11: roll-up on Verse UI. Quad Out, ~20 steps/s (guess).
    RollUp<public>(Label:text_block, From:float, To:float, Seconds:float)<suspends>:void =
        Steps := Max(2, Round[Seconds * 20.0] or 10)                   # failable Round (verify in digest)
        for (I := 1..Steps):
            T := I * 1.0 / (Steps * 1.0)
            E := 1.0 - (1.0 - T) * (1.0 - T)
            Label.SetText(ShortNumber(From + (To - From) * E))         # own formatter -> message (<= 4 chars + suffix)
            Sleep(Seconds / (Steps * 1.0))
```

Call `spawn{ juice_kit.PopIn(Pet) }` after the purchase is saved; `race` loops with the leave event (verify in digest).

---

## 3. Moment recipes

Times from the input (t = 0). Columns name motion / sound / number / world change in each layer
([[game-feel-rules]] §2: L0 press 0-100 ms, L2 result 100-600 ms, L3 consequence 0.6-2 s, L4 broadcast). All
values (default) from [ref:juice-craft §4] unless tagged.

| Event (tier) | L0 0-100 ms | L2 100-600 ms | L3 0.6-2 s / L4 | World change | UEFN |
|---|---|---|---|---|---|
| Press any button / pad (T1) | thing dips 3-5 cm / 0.92; click <= 120 ms, 2-3 variants | release overshoot 1.04; emissive +1 150 ms; result starts | - | - | recipe 7; Button / Trigger + Audio Player |
| Collect pickup (T1) | pickup sound <= 150 ms, +1 note per pickup within 0.8 s, 5-8 steps, reset after 0.8 s [web:peggle]; object 1.0 -> 1.2 in 80 ms | object pops out toward me; icon flies 400-600 ms; counter rolls 500 ms + bounce 1.08 per arrival, "tink" <= 80 ms per arrival so no more than 2 cues overlap (calc from the 40-60 ms stagger) | "+X" green, summed per 1 s | pile depleted, respawns with a pop | recipes 5, 9-12 |
| Collect pad (T1+) | pad sinks 4 cm; cash-register run starts | pad text rolls to $0 in 400 ms while 5-8 icons fly and the counter rolls up | "+X" at 1.2x size | pad empty, starts counting again | recipes 8-11 [yt:l7r4SFjhb1M f2] |
| Income tick (passive) | - | money rolls each 1 s over 500 ms, **no bounce** (bounce only on active gains) | rate "$2.3K/s" by the money | world "$/s" labels tick | recipe 11 [web:numspin] |
| Buy upgrade / piece (T2) | dip; 2-note rising chime; price flips green; "-$X" red, money rolls down 300 ms [yt:RF_HLqNWwPg f2] | 100-250 footprint outline, old piece squashes 10 % and pops out; 250-700 drop-in + squash + Dust Poof + thud | 700-1100 it starts working, "$/s" label pops, "+X/s" delta 2 s; 1100-2000 next price pulses once 1.05 | **always** (§4) | recipes 4, 5, 13, 20 |
| Cannot afford / locked (T1) | dip still happens; soft "nope", 2 descending notes <= 200 ms | price shakes ±6 px x 3 / 300 ms, red; money text red once | 300-1300 "Need $1.2K more" or mini bar; nearest earn source pulses | - | recipe 14; never a dialog or offer [ref:game-feel-rules §8] |
| Stat up / "+1" rep (T1) | rep sound, pitch climbs with the streak, reset after 1 s idle | "+1" at the body, summed per 0.5 s [ref:training-plus1 §3]; stat rolls | stat pops 1.2 in 150 ms with the delta | the proxy object changes (treadmill stripe, backpack size) | recipes 4, 11, 12 |
| Level up (T2) | 3-note rising stinger | level number 1.0 -> 1.35 Back out, colour step; XP bar swipes empty in 200 ms and refills the overflow | 600-2000 "LEVEL 12 - +10 % SPEED" HUD Message Zoom 2 s; Small accolade at most every few min | the unlock appears (door opens, pad lights) | recipes 15, 25; [web:hudmsg] |
| Rebirth (T3) | -10 s: bar pulses every 2 s, machine light on; t 0 whoosh rising 600 ms | 0-600 base objects sink in a wave, 40 ms per item, 200 ms EaseIn each; 600-900 silence and stillness | 900-1300 deep chord, "x2.5 CASH" world text 0 -> 1.3 -> 1.0, HUD multiplier rolls; 1300-3000 first slot drops back in with the new trim; celebration pose (offer only, [[fortnite-fit]] §4); server line for notable counts | base trim material = rebirth tier | recipes 4, 20, 24; first buys of the new run land in 2-3 s |
| Hatch / crack / open / roll / lane spawn (T1-T3) | press click + lift 8-15 cm | accelerating wobble; B shows the true tier colour at 515 ms, C / S climb upward through the colours and stop at the truth, then a silent hold | burst, creature pop, tier stinger; HUD tier line (B+), server line + accolade (C / S) | creature walks to its slot (its slot prop pops), then the egg regrows on the empty plinth | **all frame-exact in [[reveal-choreography]]**: `T_free` A 800 / B 1,300 / C 1,350 / S 2,800 ms, next open + 620 (C / S + 820) (cap point + up to 120 ms press-to-eye <= the caps of [ref:game-feel-rules §3]); repeat, skip, multi and auto in its §4; never show a higher tier and retract [web:clark09] |
| Place item (T1) | ghost snaps to the nearest slot, green / red outline, tick per slot change | drop 0.5 m in 150 ms EaseIn, squash 80 ms, settle 120 ms, soft thud | label stack pops, slot strip lights, "+X/s" delta; index ticks if new | slot filled | recipes 6, 8 |
| Steal (T2) | hold-interact ~0.8 s with a rising tone [yt:dqBYjl6yUKk f3] | creature lifts overhead 200 ms EaseOut; HUD drops to carry state, "RUN!!" 1.5 s top-centre, never the centre box [yt:dqBYjl6yUKk f2] | delivered: drop-in on my pedestal + bigger sting, "STOLEN!" green 2 s; steal count ticks on the board | my base gains it | recipes 6, 20 |
| Stolen from (T2) | the moment the hold starts: 2-note alarm to me, base warning light pulses (the fair warning) | - | loss: red pedestal outline + "STOLEN by {name}" world text 10 s, low sting, at once the revenge marker and a 60 s steal-back timer [ref:game-feel-rules §8] | empty pedestal | no full-screen red, no shake [ref:game-feel-rules §2, §11] |
| Hit / defeat creature (T0-T2) | native hit sound + damage number [ref:hud-native §4]; defeat: deeper sound, hold 150 ms (boss 500 ms) [web:ssb-hitlag] | idle pause 60-80 ms, squash 10 %, white 50 ms, knockback 30-60 cm; defeat: pop 1.2 -> 0 in 200 ms, 3-5 coins hop out (300 ms arc) and fly to me | HP lag bar trails 300 ms; "+X" green; boss: server line | drop pile, then respawn pop | recipes 9, 23; 2-3 defeat variants [web:nijman-gd] |
| Elimination, PvP (T1) | native alert + feed | own kill sting to the killer, +1 semitone per elim this round [audit 5] | "+200" siphon number pops over the health bar; stat line pulses 115 -> 100 % with accent colour 300 ms [audit 5, 6] | - | Audio Player instigator only; Score Manager |
| Round start / cage open, PvP (T2) | tick per second, pitch up for 3-2-1, digit pops 120 -> 100 % in 150 ms [audit 1] | at 0: "GO" sting to all; barrier dissolves 200 ms or drops | "FIGHT" 1 s top-centre, HUD Message Zoom [audit 2] | cages open | §5b |
| Round win, PvP (T3) | own win sting + native slow motion [audit 7] | "#1 of 16 - 4 ELIMS"; everyone else "#5 of 16" | Medium accolade | - (a gold rim on the winner's cage is decoration: not offered in a feel answer, only if he asks for status in the world) [audit 4] | ~5 s total [ref:owner-preferences §6] |
| Checkpoint (T1) | bright 2-note chime, a step higher on each consecutive stage; pad sinks 4 cm and lights in the zone colour | stage number rolls 11 -> 12 with bounce | "STAGE 12 / 40" 2 s [ref:game-feel-rules §2] | pad stays lit | recipe 8 |
| New zone (T2) | music layer crossfades over 1.5 s; sky switches exactly at the border [ref:owner-preferences §3] | title card "ZONE 2 - CANDY CLIFFS" slides in, 2 s | Small accolade; first entry only a 1.5 s camera reveal (verify cost) | zone's best item in view from the entry | Patchwork layer; HUD Message Slide |
| Daily / offline (T2) | join: bottom-centre toast 3 s "Welcome back - +$4.2M" (event-banner cap [ref:game-feel-rules §3]) | money rolls old -> new over 1.5 s with icons from the base | stamp board: gift box shakes 400 ms, lid pops, reward flies; today's stamp punches in | tomorrow's stamp shows the next reward [yt:pW2ldHzC0Rg f3] | recipes 10, 11, 15 |
| Quest complete (T1-T2) | tick sound | tracker line strikes through left to right in 250 ms; reward icon flies to its counter | the next quest slides in [web:funovus] | - | native Quest UI / Tracker [ref:hud-native §11] |
| Leaderboard climb (T2) | short rising cue | my row slides up 400 ms per place, rank bounces | "#4 -> #3"; "$1.2T to #2"; reaching #1 or passing a friend = server line | world board row moves for everyone | recipe 21 |

---

## 4. Upgrade feel - "dieses Aufwerten"

**The rule:** every purchase, upgrade, level, rebirth and tier step changes the world **within 1 s**, stays visible,
and reads from 10 m without the HUD and to other players [ref:juice-craft §4.4; audit 28]. A purchase that only
changes a HUD number is a missed reward. Bigger purchases drop bigger things. Before / after is the tycoon thumbnail
itself ("$1/S shack" vs "$6,357,104/S mansion") [yt:Z4aGV-bA7O8 thumb].

| Upgraded thing | What changes in the world (pick >= 2) | Moment |
|---|---|---|
| Base / plot | next module (floor, wing, slot row) drops in; trim material steps a tier; slot count sign rolls "8/8" -> "8/12" | recipe 20, then new empty slots breathe |
| Machine / earner | tier mesh swap or a stacked module; MI one tier up (Basic / Gold / Diamond / Rainbow [yt:StAW64k0HIY f1]); one more moving part; its "$/s" sign rolls up | pop-out old 0.9, pop-in new 1.1 -> 1.0 [audit 28]; rising two-note sound |
| Pet / creature | size step per [[object-design]] §3 (x1.15 Rare ... x2.5 Exotic), material swap, idle gains a turn or hover [ref:object-design §3] | reveal turntable (recipe 19) |
| Stat (speed, luck, capacity) | a proxy object: treadmill stripe colour, backpack grows, pickaxe tier material, luck dial segment lights | stat pops 1.2 in 150 ms; the effect felt in the next 5 s (faster run, bigger haul) |
| Collect pad / storage | pad grows one size step or gains a rim colour; floor text cap rises | pad drop-in |
| Rebirth | base trim and pedestal rims in the rebirth colour; multiplier sign on the machine | §3 rebirth row |
| PvP rank / winner kit | rank badge tier colour (only where he asked for ranks); the winner's Legendary pops into the quickbar with its sound; no cage rim unless he asks for status in the world [audit 3-4] | round-start reveal |

**Shown level, always** (sims, tycoons, hubs; in PvP only what he asked for): level in the world (sign, pip row of 3-5 lights, material tier) (default); the next price on
the object, breathing when affordable (recipe 3). **Before / after:** two stills at 10 m; a tester names the change
without the HUD; every shown rate rises >= 10-20 % (guess) [ref:game-feel-rules §5].

---

## 5. The opening script

From the first frame of control; (guess) unless tagged; pass = no second without a change in the first 15 s [audit 31].

### 5a. Collection / steal sim (brainrot skeleton [ref:systems/collection-sim §6])

| s | Sees (motion) | Hears | Gets |
|---|---|---|---|
| loading | logo + one line naming a clock: "RARE SPAWN EVERY 10 MIN" [ref:game-feel-rules §1] | - | the promise |
| 0 | own plot; lane with a creature walking toward me, label "$10/s - $100" bobbing; giant clock "NEXT RARE 4:12" ticking; money "$100" | lane bustle, soft music | control |
| 1 | nearest creature's price pulses green once (affordable); my first empty pedestal breathes | soft ping | - |
| 2-4 | I walk 10-15 m to it | footsteps | - |
| 4 | press: prompt dips | click + 2-note buy chime | "-$100" red, money rolls down |
| 4-5 | creature lifts 200 ms, hops after me | happy chirp | - |
| 6-8 | drop on the pedestal: drop-in, squash, "$10/s" label pops, strip lights | thud + ding | "+$10/s" delta |
| 8-10 | first income tick rolls $0 -> $10; collect pad starts counting in the world; next creature priced "$250" | soft tick | the number moves |

**First 60 s:** 10-20 ticks, pad grows, a red-priced creature passes with "Need $90 more"; 20 first collect (flight,
cash run, "+$120"); 22-30 second buy drops in ("+$25/s"); 30-40 cheap speed upgrade, treadmill stripe changes, I run
faster at once; 40 a neighbour's Rare walks the lane, I hear his stinger; 45-55 third buy or a 3-pad chain; 55-60
"UNLOCK SLOT 4 - $1K" on the wall. Beats: number 1 s, gain 5-10 s, purchase 15-25 s, world change 20-30 s, a "bigger
than me" event by 40 s [ref:juice-craft §7.2] (guess).

**First 5 min:** 1-2 slots 4-5 (each a drop-in), first Uncommon on the lane, first steal seen on someone else (alarm,
RUN!!); 2 first quest done (strike-through, reward flies, next quest slides in); 2-3 the rare clock hits 0, the lane
announces, everyone runs; 3 my first steal or first time stolen from (revenge marker); 3-4 slot cap -> base floor 2
drops in, the biggest world change so far; 4-5 first machine roll with a reveal, rebirth bar at ~10 %; 5 three
horizons on screen: next buy <= 1 min, floor 3 / zone 2 <= 5 min, rebirth 15-25 min [ref:juice-craft §7.3].

### 5b. PvP: Box PvP (and Pillars)

| s | Sees (motion) | Hears | Gets |
|---|---|---|---|
| 0 | spawn in my cell, enemy cells 1-2 tiles away [ref:game-feel-rules §1]; cage rim breathing | spawn whoosh + low cage hum | control, building allowed |
| 1.0 / 1.3 / 1.6 | loadout reveal **in the quickbar itself**: the weapons appear one by one, 0.3 s apart, each with its rarity sound; no weapon-name text line - the quickbar already names them and he had kit names next to it removed [ref:owner-preferences §8] [audit 3] | one tick per weapon, rising | the round's random kit |
| 2 / 3 / 4 | "3", "2", "1" top-centre, each pops 120 -> 100 % in 150 ms, last 3 s larger | tick per second, pitch up | - |
| 5 | "GO": barrier dissolves 200 ms or drops; "FIGHT" 1 s, Zoom intro [audit 2] | GO sting to all | the fight |
| 5-8 | first shots; first native damage number by 8 s [audit 31] | native weapon + hit sounds | damage numbers |
| 8-10 | first trade (no rim on the last winner's cell unless he asked for status in the world [audit 4]) | - | - |

**First 60 s:** a feedback event every <= 5 s alive [audit 32] (guess); first elimination by 60 s
[ref:game-feel-rules §4]: native alert + own sting + "+200" siphon pop + stat pulse; eliminated = "#n of 16 · +1 game"
+ "NEXT ROUND IN ~1:40" as one line, then spectate [audit 8]; phase start = rising cue; "FINAL 2" transient + music
sting; a light change (ceiling lights warm -> red over the last phase [audit 9]) is decoration: only if he asks about the arena's look.
**Transient budget box / 1v1:** one transient at a time [ref:hud-budget (f)] - the countdown digits, "FIGHT", one
round-end line; a streak = sound + Accolade at 3 / 5 / 10, a pill only if he asked; nothing persistent beyond his
budget of 2. **First 5 min:** 1-2 rounds of <= 3 min
ended by the storm [ref:level-metrics-and-speed §5 rule 4], gap <= 15 s [ref:game-feel-rules §3], each ending with win
sting + native slow motion + placement for all [audit 7]; streak pills at 3 / 5 / 10, <= 1 s [audit 23]; a new player
kills by minute 2 [web:hunt].
**Pillars variant:** spawn on my pillar; the next-item icon counts 3-2-1 with ticks and flips to a gift at 0 with a
pop; the item pops into the quickbar with its rarity sound and auto-equips; repeat every 6 s. XP stays an Accolade on
eliminations / round wins (every 2-10 min) - the leaders' 6 s XP toast is not copied [ref:formats/pillars §4;
ref:game-feel-rules §5; yt:k1QRo8s8XBA f3].
Rarity of the granted item = sound step (common tick, epic chime, legendary sting) (default).

### 5c. Parkour

| s | Sees (motion) | Hears | Gets |
|---|---|---|---|
| 0 | spawn facing stage 1, the signature obstacle ahead [ref:game-feel-rules §1]; its parts move (swing, spin, bob) | ambient + one music layer | control |
| 1-3 | first run-up; first objects of one type and colour pair [ref:clip-parkour §3 rule 2] | one distinct step sound per material, every step | - |
| 3-5 | first jump on the promised object, its idle motion keeps going | landing thud per material | - |
| 8-15 | checkpoint 1: pad sinks 4 cm and lights in the zone colour; stage 2 shows a new object type | 2-note chime; step sound changes | "STAGE 2 / 40" roll + 2 s line |

**First 60 s:** 2-6 stages [ref:game-feel-rules §4]; chime one step higher per checkpoint; section timer with my
best beside it; a fall = soft sound, control <= 2 s, no red flash [ref:game-feel-rules §2, §8]. **First 5 min:** first zone change (colour + music, title card slide-in), first personal
best ("-0.4 s" green), a visible later section from a high point (next goal), a "nice" trick spot with its own sound.

---

## 6. World idle life and anticipation

**Idle life** - the world moves when nobody acts (the "alive" he means, at no particle cost):
- Sims, tycoons, hubs, parkour: in any still the player sees >= 3 slow motions: creatures bob / walk, belts run, rotors turn, lamps breathe, labels
  and pads tick every 1 s, other players act [audit 29; ref:juice-craft §6]. Slow (>= 1.5 s cycles), small (<= 5 % of
  the object or <= 10 cm / 15 deg), out of sync, out of the centre band, paused during carry and reveals;
  material-driven, never a Verse loop per object (§8).
- PvP (box, 1v1, zone wars, FFA - the genre look is an empty arena [ref:owner-preferences §3]): players, the native
  storm and lit elements that already exist count as motion; never add props, lights or boards to reach a count.
  Where a logo, screen or spectator board already exists: never on the fight floor; the logo flashes once on
  every round win (element flash) [audit 10, 29].

**Anticipation** - the half of juice we forgot [audit 39]:
- Every random or timed reward has a build-up scaled by tier (wobble ramp, rising pitch, light steps, a 200 / 300 ms
  silent hold for Legendary+ / 1-in-10K+), honest, never staged - exact per class in [[reveal-choreography]] §1
  [ref:juice-craft §5; web:clark09]; visible charge (pads count up,
  crops grow in stages, a machine's ring fills).
- Next goal always visible: the next price breathing, "Need $1.2K more", the next zone door, the pity bar ("Mythical
  Pity 174/11K" [yt:EFMYJnNBSHE f2]), the next leaderboard row.
- Clocks: a countdown under 15 min always in view (event, restock, rare spawn) [ref:juice-craft §5]; the spawn arch's
  light strip turns tier colour 1,000 ms before a Rare+ walks out (2,000 ms for 1-in-10K+) [[reveal-choreography]] §2.5.

**Others' moments visible:** their drop-ins land in their bases, their hatch stinger is heard nearby (Audio Player at
the stand, attenuation 4 m + 32 m [web:audio]), their rare is broadcast, their row climbs the board, their giant
creature crosses the map ("half the fun" [web:teknobird]).

---

## 7. Sound kit

Lengths <= 0.5 s except stingers [ref:game-feel-rules §9] (default). **Pitch steps** by Audio Player Playback Speed
[web:audio]: semitone ratio 2^(n/12) (calc) -> major-pentatonic ladder 0, 2, 4, 7, 9, 12 semitones = speeds 1.000,
1.122, 1.260, 1.498, 1.682, 2.000 (calc); note that Playback Speed also shortens the sound (guess). One device per
step, or a MetaSound preset with `PitchRandomSpread` for non-chain variety [web:metasound]. **Reveal climbs** use one
tier map in every container, on the same pentatonic scale shifted down: Common -5, Uncommon -3, Rare 0, Epic +2,
Legendary +4, Mythic +7, Secret +12 = speeds 0.749, 0.841, 1.000, 1.122, 1.260, 1.498, 2.000 (calc), chimes <= 120 ms
([[reveal-choreography]] §0, §3.3). The race-geode hit ladder (0 ... +12 in 8 steps, incl. +5 and +11) is a hit-count
chain, not a tier map.

| Cue | Length | Variants / pitch | Chain | Space / audience |
|---|---|---|---|---|
| UI / button click; hover tick | <= 120 ms; <= 60 ms | 3 variants ±1 semitone; 1 | - | 2D, me |
| Deny "nope" | <= 200 ms | 2 descending notes, soft | - | 2D, me |
| Pickup / coin "tink" | <= 150 ms | 6 pitch steps | +1 step per pickup within 0.8 s, reset after 0.8 s [web:peggle] | 2D, me |
| Cash-register run (collect) | 400-600 ms | 3 variants | rises with amount bracket | 2D me + spatial at the pad |
| Buy confirm | 250 ms | 2-note rising | - | 2D me + spatial at the build spot (others hear) |
| Drop-in thud | 200 ms | 2 sizes (small / module) | - | spatial |
| Upgrade | 350 ms | 2-note rise, one step higher per level (5 files) | per level | 2D + spatial |
| Level up | 600 ms | 3-note rise | - | 2D |
| Rep / training | <= 120 ms | 6 steps | climbs with the streak, reset after 1 s idle | 2D |
| Coin arrival "tink" (HUD) | <= 80 ms | 3 variants | rides the pickup chain | 2D, me |
| Hatch wobble click; crack | <= 80 ms; 200 ms | 2 alternating; 2 | one click per wobble extreme; the climb tones replace clicks on climb steps ([[reveal-choreography]] §3.3) | spatial at the stand |
| Tier stingers | 0.5 / 0.8 / 1.2 / 1.8 / 1.8 s | Rare, Epic, Legendary, Mythic, Secret own signature; start at the burst, may ring past the stand unlock | - | spatial; top tier heard by all in range |
| Rebirth whoosh + chord | 600 ms + 1 s | 1 | - | 2D me, spatial for others |
| Steal hold tone; stolen alarm | 0.8 s rising; 2 notes 400 ms | 1; 1 | - | spatial; alarm to the victim only |
| Kill sting; streak 3 / 5 / 10 | 300 ms; 0.6-1 s | 5 steps; 3 | +1 per elim this round | me only [audit 5] |
| Countdown tick + GO; final 2 / phase cue | 100 ms + 500 ms; 800 ms | 3 rising ticks; 1 | - | 2D all |
| Win / loss | 1.5 s / 0.8 s | 1 each (loss soft, never harsh) | - | me |
| Checkpoint chime | 300 ms | 8 steps | +1 per stage, reset per zone | me |
| Step sounds (parkour) | footstep | 1 per material | changes with object type | spatial [ref:clip-parkour §3] |
| Ambience; music states | loops | lane bustle, hum, water; lobby / play / final / victory, subtle, player toggle [audit 30] | - | spatial low; Patchwork or Audio Player |

**Sourcing:** Creative audio library first (Audio Player list; VFX Spawner "Pickup", "Impact", "Woosh"
[ref:level-metrics-and-speed §4]); MetaSound presets for random pitch; own WAVs via the owner's route [audit 30]. **Mix:** <= 2 overlapping cues per player [audit 47]; a sequence may carry a rhythm of short cues;
sound within ±40 ms of its visual [web:itu]; feedback cues in a band distinct from gunfire [ref:game-feel-rules §9].

---

## 8. Performance budget for juice

Evidence: ~150 movable props per plot x 4 players = ~600 replicated actors -> missed frames [web:repl]; a
sequence-animated prop spiked ping to 120-300 ms [web:seq-ping]; a custom Niagara system 120 -> 2 FPS
[web:niagara-search]; `SpawnParticleSystem` hitch open [web:spawnps-freeze]. No Epic number exists for animated props.

| Item | Budget | Tag |
|---|---|---|
| Animated actors near one player (~40 m view) | <= 30 | [ref:object-design §7] (guess) |
| of these, permanently looping controller / sequence animations | <= 8; everything permanent goes to materials | (guess) |
| One-shot animations per player event; mesh pools | <= 10 (8 coins + 2 labels); pool 8 per plot, 6 per shop stand; a reveal stand 7 ([[reveal-choreography]] §3.6) | (guess); (default) |
| VFX bursts at once in view | <= 2; one parked spawner per stand / build spot | (guess) |
| Verse loops | one 1 s economy ticker per server; roll-ups <= 20 SetText/s and <= 1.5 s per player; never per-tick MoveTo | [web:anim2] (guess) |
| Cinematic sequences | <= 1 per player, T3 only; "Can Ever Affect Navigation" off; Instigator Only only from a pool of one device per player | [web:seq-ping; web:cine-bugs1] |
| Audio | <= 2 overlapping cues per player | [audit 47] |
| WPO | only on meshes <= 4,000 polys; check on Low | (guess) [ref:object-design §7] |

**Server-safety rules:** park, never spawn; pool; commit economy state first, juice in `spawn{}`; `race` every loop
with the player's leave event; sum bursts (gains in 1 s = one "+X", one flight of <= 8 icons) [ref:sim-economy §3];
animated props within ~200 m of their watchers [web:ac-dist]; SetMaterial targets near origin [web:setmat-search];
no collision-relevant move through standing players [web:coll]. **Low:** Min LOD Low 2 = the 25 % LOD
[ref:object-design §7]: check every animated object and WPO on Low (verify); no hitch on reveals or round changes.

---

## 9. The premium pass

Every build before showing it: private code, fresh account, 60 fps capture **with sound**, stopwatch from control [audit 40].

| # | Check | Pass |
|---|---|---|
| 1 | Every custom input answers in <= 100 ms (native) / <= 1 round trip (Verse) in >= 2 channels | 0 failures; frame-step 10 presses [web:nng-resp] |
| 2 | Silent-motion count: every custom interactable moves when touched | 0 that do not move [ref:juice-craft §8] |
| 3 | Every "no" answers (dip + nope + red + gap shown) | try 3 locked / unaffordable things |
| 4 | Every gain travels to its counter (icon flight or fixed-slot pop) | 10 of 10 gains |
| 5 | Every number rolls, never jumps; active gains bounce, passive ticks do not; "+X" sums within 1 s | watch money, rate, stats; spam-collect 5 s |
| 6 | Pitch chains rise and reset (pickup, rep, checkpoint, kill) | listen with music off |
| 7 | Every purchase changes the world within 1 s, visible from 10 m without HUD | still pair per purchase type |
| 8 | Every upgradable object shows its level in the world; every level / rank up unlocks something visible | walk the base; list levels 1-5 |
| 9 | Nothing appears or disappears instantly | watch 10 appearances |
| 10 | Reveals: >= 3 tiers distinct in length, sound and size; low <= 1 s, Legendary / Mythic <= 1.5 s, 2.5-3 s only for 1-in-10K+ tiers; honest anticipation (climb only up, stops at the truth) | 0.25x replay of a 60 fps capture, frame-count per [[reveal-choreography]] §6 [ref:game-feel-rules §3] |
| 11 | Idle (sims, tycoons, hubs, parkour; PvP: §6 PvP line): a 10 s no-input capture shows motion in every third of the screen; slow (>= 1.5 s), small, not in sync | capture [ref:juice-craft §8] |
| 11b | Scope: nothing new visible (object, sign, light change, rim, world text, HUD transient) without his words or the genre's frames | list new visible things against the spec's sources |
| 12 | Next goal visible in 10 of 10 random stills | [ref:game-feel-rules §12 #19] |
| 13 | Dead seconds: no run > 3 s without sound, motion or number reacting to me in the first 5 min | count on the capture (guess) [audit 40] |
| 14 | Reward interval N of §0 holds in minutes 1, 5 and 20; sims >= 12 rewarded events in minute 1 | count per minute (guess) [audit 32] |
| 15 | Thumbnail moment seen <= 5 s, done <= 10 s, with its sound | stills at 5 s and 10 s [ref:game-feel-rules §1] |
| 16 | Opening: no second without a change in the first 15 s | capture against the §5 table [audit 31] |
| 17 | PvP: countdown ticks, cage opens with a sound, loadout revealed, kill sting, placement line for all | one round [audit 1-8] |
| 18 | Others' moments visible / audible from my plot (drop-ins, stingers, board) | 2-player session |
| 19 | Sequence, not stack: one thing moving per screen region; centre box clear except verb / prompt / T3 object | 10 stills incl. a reveal [ref:hud-budget (f) rule 2] |
| 20 | No bloom halo, blur, haze, screen flash, vignette, rays, continuous particles, particle per pickup; camera shake off by default; element flash <= 150 ms | client still per effect; device list [ref:owner-preferences §3, §8] |
| 21 | Sound: <= 0.5 s cues, <= 2 overlaps, A/V within ±40 ms, works with music off | listen with music off [web:itu] |
| 22 | No runtime `SpawnParticleSystem`, no per-tick MoveTo; §8 budget held | grep Verse; count in the busiest view |
| 23 | No hitch on reveal, elimination, rebirth, round change, on Low | frame-time capture on Low [ref:game-feel-rules §10] |
| 24 | Two players see each other's drop-ins and pops (no freeze at distance) | 2-client test [web:ac-dist] |
| 25 | Juice never blocks: leave mid-animation, economy state correct after rejoin | leave during a reveal, rejoin |
| 26 | Peak-end: session and round end on a high + next goal | still of the end [ref:game-feel-rules §5] |

**Playtest script, first 5 minutes** (one new tester, no hints; the lead counts on the capture afterwards; pass values (guess) unless tagged above):

| Window | Tester does | Count / pass |
|---|---|---|
| 0-10 s | whatever he wants | thumbnail moment seen by 5 s and acted on by 10 s; >= 1 own action answered with motion + sound by 5 s |
| 10-60 s | plays | sims >= 12 rewarded events, PvP a feedback event every <= 5 s alive, parkour >= 2 checkpoints; 0 dead runs > 3 s |
| 1-2 min | first upgrade / round / zone | the world changed visibly at least twice; tester can point at what he bought |
| 2-3 min | free play | a "bigger than me" moment seen (someone's rare, steal, record, final 2) |
| 3-5 min | free play | a T2 moment of his own; three horizons visible; dead runs > 3 s: 0 |
| 5 min | asked: "what did you get, what's next?" | names >= 2 rewards and the next goal unprompted; would keep playing (yes / no) |

Write the counts into the gate-9 log next to the speed numbers. A fail on 1-9, 11b, 13, 17 or 20 blocks showing the
build; the others (their pass values are partly (guess)) are reported with the measured value.

---

## 10. What changes in the other files

Old text quoted from the files as of 2026-12-03; where it wraps over two lines in the file it is quoted joined.

### [[game-feel-rules]]

- **§0 item 5.** Old: `5. **Calm and honest:** native first, at most three layers, crisp; intensity grows with rarity; nothing faked.`
  New: `5. **Crisp, rewarding and honest:** native verbs stay native; everything custom moves, sounds and counts; the
  world changes with every upgrade; intensity grows with importance through length, amplitude, pitch and audience,
  never brightness or screen coverage; nothing faked. Recipes: [[juice-and-animation]].`
- **§2 stack header.** Old: `**The feedback stack** (layers in time; an action uses the layers it needs, never more than three custom ones) [ref:level-metrics-and-speed.md §5 rule 10]:`
  New: `**The feedback stack** (layers in time; an action uses the layers it needs). Every custom input moves (dip / pop
  / squash) and sounds within 100 ms; every gain travels to its counter; every number rolls; every purchase changes
  the world. Sequence beats, never stack them: one thing moving per screen region; T1 <= 1 s, T2 <= 2 s, T3 <= 3 s
  ([[juice-and-animation]] §3).`
- **§2 rows.** Pickup row, old L0-L2 `pickup sound | counter roll + "+X" near the counter`; new: `pickup sound, pitch +1
  per pickup in a chain, object pops 1.2 | object pops out, 1-8 meshes / icons fly to the counter (<= 700 ms), counter
  rolls + bounces`, cap `no particles; sum to one "+X" per second`. Buy row, old: `| Buy | confirm sound + price flips | item appears / placed | income rate ticks up | Conditional Button, Audio Player, Verse UI | no dialog |`;
  new: `| Buy / upgrade | dip + 2-note chime + price flips, "-$X" red | the bought thing drops or pops in (squash, Dust
  Poof) | it starts working, "+X/s" delta, next price pulses | hidden prop + animation_controller, parked VFX Spawner,
  Audio Player | no dialog; changes the world within 1 s |`. Eliminate cap, old: `1 sound; no centre popup; optional Dust Poof at the victim`;
  new: `own sting with a pitch step per elim, "+200" siphon pop, stat line pulse, streak pill at 3 / 5 / 10; no centre
  popup`. Round won cap, old: `~5 s in total; confetti one burst only if asked`; new: `~5 s in total; own win sting;
  placement line for everyone; one placed burst by default, ask only about strong or continuous effects`.
- **§5.** Old: `multi-kills escalate the sound, not the screen.` New: `multi-kills escalate the sound and a small streak pill
  (3 / 5 / 10, <= 1 s, under the top-centre element), never the screen.` Add after "Peak-end": `- **Anticipation,
  world change, idle life, pitch chains, reward interval:** every random or timed reward has a 0.3-1.5 s honest
  build-up; every purchase changes something visible from 10 m within 1 s; >= 3 slow material motions in every still;
  repeated gains step up in pitch and reset when the chain breaks; something rewarding every N s per format and no
  dead run > 3 s in the first 5 min ([[juice-and-animation]] §0, §4, §6).`
- **§9 tier table.** (Superseded for reveals: the applied game-feel-rules §9 row 3 caps Legendary / Mythic reveals at
  1.5 s and allows no camera on reveals, [[reveal-choreography]]; this proposal is kept as history.) Old rows: `native only` / `one sound <= 0.5 s + one number or light` / `sound + one placed burst
  or emissive change + a 2 s line` / `burst + accolade + server line, <= 3 s; confetti once if asked`. New:

| Tier | Events | Required | Allowed | Never |
|---|---|---|---|---|
| 0 native verbs | shoot, hit, build, edit, jump | native answer untouched | own kill sting (tier 1) | anything over native hit / build feedback |
| 1 every custom input, frequent result | press, pickup, collect, buy, place, rep, checkpoint, item grant | motion of the touched thing (60-200 ms) + sound (variants, pitch chain) + a number that rolls or pops; gains fly to their counter (1-8 meshes / icons <= 700 ms) | element flash <= 150 ms | particles per pickup, continuous particles, centre popups, screen effects |
| 2 milestone | upgrade, level / rank up, zone, Rare / Epic reveal, steal delivered, round win, final 2 | 1-2 s sequence: anticipation, impact, number, world change, one top-centre line <= 2 s (HUD Message Zoom / Bounce) | one placed object-shaped burst; object light step; character pose | screen flash, shake, blur, bloom, rays |
| 3 peak | Legendary+, rebirth, record, #1, victory | 2.5-3 s: ramped anticipation, 200-300 ms hold, object pop to 1.3x, own stinger, world change others see, accolade, server line | one placed burst; native slow motion; camera push (verify) | rays, vignette, bloom, flash; shake off by default (taste, guess); no time dilation beyond the native round end |

- **§9 bullets.** Old: `a rising pitch for chains (3 pitched files, guess)`; new: `a rising pitch for chains (5-8 steps by Audio Player
  Playback Speed or pre-pitched files; ladder in [[juice-and-animation]] §7)`. Keep `No continuous ambient
  particles.` and add `Idle motion through materials is required, not banned.` Replace the "What Fortnite cannot do"
  paragraph with the corrected list of §1 here and delete `refused for this owner anyway` [audit 50].
- **§10.** Old: `animated actors per player area ~30 (guess) (verify: ffa_og.md has no such figure; ...)`; new: `animated actors
  per player area <= 30, of which <= 8 permanently looping (guess); budget in [[juice-and-animation]] §8`.
- **§12.** Row 30, old: ``| 30 | Effects | no continuous particles, blur, bloom halo, shake; <= 3 layers per action; no runtime spawning | device list; grep Verse for `SpawnParticleSystem` |``;
  new: `| 30 | Effects | no continuous particles, blur, bloom halo, screen flash; camera shake off by default; sequence
  not stack; no runtime spawning | device list; grep Verse for `SpawnParticleSystem` |`. Add rows 35 silent motion (every custom interactable moves), 36 gains travel
  (10 / 10), 37 world change (every purchase visible at 10 m without HUD), 38 idle alive (10 s no-input capture,
  motion in every third), 39 dead seconds (0 runs > 3 s in the first 5 min), each pointing to [[juice-and-animation]] §9.

### [[owner-preferences]]

- **§6, new first line:** `- **Rewarding every second (2026-12-03):** "der Feedback von allem ... dieses Aufwerten
  ... dass es wirklich von der ersten Sekunde an spannend wird ... Es muss sich ja die ganze Zeit rewarding anfühlen
  ... Auch Animationen." He looked at our old projects and found a lot missing for "ein absolutes Premium-Ding".
  Read: every action answers with motion, sound and a number; every upgrade changes the world; the first seconds are
  scripted. His look limits stay (no bloom, blur, haze, screen flash, particle clutter): juice goes through motion,
  sound, numbers and world change ([[juice-and-animation]]).`
- **§3.** Old: `When asked for "more", raise moderately and check client shots for blur/clutter.` New: `When asked for
  "more", raise motion, sound, numbers and world change first, light last and moderately; check client shots for
  blur/clutter.`

### `SKILL.md`

- **R2 row.** Old: `never new HUD, decoration or a new system by default`. New: `... by default; a feel pass
  ([[juice-and-animation]] §9) is always one of the levers`.
- **Scope trace,** after `No line without a source.` add: `The feel layer (motion, sound, numbers, world change per
  [[juice-and-animation]]) is quality, not scope: it needs no source tag and is never an offer. HUD elements, systems
  and decoration still need one.` [audit 26]
- **Gate 5 output.** Old: `... longest dead time, beats per minute - plus the defaults`. New: `... longest dead time,
  beats per minute, the feel plan (reward interval N, the 0-10 s opening script, the upgrade visuals, the sound cue list:
  [[juice-and-animation]] §0, §4, §5, §7) - plus the defaults`.
- **Verify step 2.** Old: `2. the feel: the playtest checklist of [[game-feel-rules]] (thumbnail promise in 5 s, no silent input, wait limits);`
  New: `2. the feel: the premium pass of [[juice-and-animation]] §9 on a 60 fps capture with sound (silent motion 0,
  gains travel, purchases change the world, dead runs > 3 s: 0) and the playtest checklist of [[game-feel-rules]];`
- **Reference table,** row `| Gate 5, 6, 9 (feel) | [[game-feel-rules]] - every input rewards, ...`: add `;
  [[juice-and-animation]] (recipes, animation kit, opening script, premium pass) - every build after the look slice
  and every "krasser"`.

### [[systems/collection-sim]] §6

- Old: `| 10-20 s | first buy with the $100 starting cash; creature walks / is carried to your base | source, carry |`.
  New: `| 5-10 s | first buy with the $100 starting cash (cap 20 s): price pulses, press dips, chime, "-$100";
  creature lifts and follows; drop-in on pedestal 1 with "$10/s" pop | source, carry, juice |`.
- Old: `| 20-60 s | it earns; "+$" pops; first walk over the collect pad; second buy | economy |`. New: `| 10-60 s |
  money rolls every 1 s; pad counts in the world; first collect flies icons to the counter; second buy drops in;
  first cheap stat upgrade felt at once; a gain every 5-10 s | economy, juice |`.
- After the table add: `Second by second, with sound and motion per beat: [[juice-and-animation]] §5a; the premium
  pass (§9 there) runs before the build is shown.`

### Also (same contradictions)
[[level-metrics-and-speed]] §4 `Feedback per action (max 3 layers; ...)` -> `(sequence, not stack; ...)` and §5 rule
10 `Three layers, pre-placed, short` -> `Pre-placed, short, sequenced: <= 2 overlapping sounds, bursts placed never
spawned` [audit 15, 47]; same §4, the rows that still contradict the new tiers: Round win `confetti as one burst only if
asked` -> `one placed burst by default`, Purchase `no dialog, no VFX` -> `no dialog; one parked Dust Poof at the build
spot`, Pickup `sound + number; coin bursts only in the simulator look and capped` -> `sound + counter roll + 1-8 coin
meshes / icons to the counter; never particles`, and the "Cannot, or not safe" bullet `Hit-stop / time dilation in
play, ... own elimination animation on the real character: not found` -> the corrected list of §1 here (global
dilation via sequence exists, per-hit hit-stop does not; character animation since v41.10); [[object-design]] §2.7 `idle is still` -> `idle = slow material motion, working = controller
loop`, §4 `never more light` -> `an object-level light step (emissive 2 -> 4 for 0.5 s), never screen light` [audit
19, 21]; [[design-gates]] gate 9: premium pass as a new step after step 3 (the speed numbers), not replacing step 2 (the HUD
checklist) [audit 46]; [[systems/pet-egg-hatch]] §3 `rarity beam colour`
-> `a short emissive column mesh on the stand (<= 1 s)` [audit 42] (superseded: the stand's one tier light is now the plinth ring `M_TierLight`, lit from the tell to `T_free` + 500, [[reveal-choreography]] §2.1) and §6 `green beam` -> `green crack light`, pedestal pets idle-bob and hop 20 cm / 250 ms on
every collect [audit 35].

---

## 11. Open points

- **UI motion over the network:** UMG animations driven by an int Verse field are the only smooth client path; test
  end to end; fallback fixed pop slots [ref:juice-craft §9; web:umg-search].
- **Verse names and scale keys:** `animation_mode` value names, `IdentityRotation`, failable `Round` (digest;
  `MovementCompleteEvent`, `InterpolationTypes`, `Pause`, `Show` confirmed on Epic's pages); whether a 0.05 scale key leaves collision artefacts on `creative_prop`.
- **Ping:** how late a Verse dip feels at 60-100 ms (guess); whether Button / Trigger plays its own click [ref:game-feel-rules §13].
- **Budgets** of §8 are guesses: profile a full 4-player base with all idle and event animations on Low.
- ~~Per-player camera push on a T3 reveal~~ withdrawn (owner taste: no camera device on reveals, [[reveal-choreography]] §1 rule 5); **character celebration** replication (v41.10) [web:charanim].
- **Shake** is off by taste, not by an owner rule: if a T3 peak feels flat, show two variants [audit 50].
- **Leaders' juice is unmeasured** (silent frames): one pass with sound on 3 leaders per family should replace these
  defaults [audit 41]; Playback Speed 2.0x may sound too thin -> cap the ladder at 9 semitones (1.682) (guess).
- **Pilot:** OG BOX PVP gaps 1-10 [audit A] are the first feel pass under these rules.

---

## Verification (skeptic, 2026-12-03)

**Checked.**
- *Epic docs opened (9):* anim2 (GetAnimationController[], `SetAnimation(Keyframes, ?Mode)`, `Play()`, five
  keyframe_delta fields, InterpolationTypes Linear / Ease / EaseIn / EaseOut / EaseInOut, path
  `/Fortnite.com/Devices/CreativeAnimation`, "avoid the network latency of calling these every tick", "more consistent
  collisions"); anim5 (scale multiplies the current scale; example 2x on one axis and back - the page shows it through
  the tutorial's ScaleTargets, not a raw DeltaScale); animation_controller API (Pause, Stop, GetState,
  AwaitNextKeyframe, KeyframeReachedEvent, MovementCompleteEvent fires only for OneShot, Stop resets the transform);
  creative_prop API (Show / Hide also switch collision, SetMaterial with optional index, MoveTo / TeleportTo inherited);
  vfx_spawner_device API (Enable, Disable, Restart "triggers the VFX if it's Burst", Enabled / Disabled events, MoveTo /
  TeleportTo); Audio Player page (Playback Speed "raises or lowers the pitch", Can Be Heard By 4 values, Play Location,
  attenuation defaults 4.0 / 32.0 - units not stated on the page); HUD Message page (Zoom, Fade and Zoom, Bounce, Slow
  Fade, Slide From Top / Bottom / Left / Right among 13 intros; display time 5 s; Reset / Replay / Ignore);
  cinematic_sequence_device API (Play / Pause / Stop / PlayReverse with Agent overloads, Get / SetPlayRate,
  StoppedEvent); Animating UI page (View Binding on int / float, Queue Play Animation, opacity / translation / scale /
  material params, Play Mode Forward / Reverse / Ping Pong; no Verse PlayAnimation); Prop Mover (rotate or translate,
  not both; Path Complete None / Ping Pong / Repeat / Reset; no easing); canvas API (no opacity, scale, tween or slot
  update).
- *Against `uefn-tools.md`:* every row of §1 and the "cannot do" list match the note (WPO bug, SetMaterial bugs,
  ~200 m freeze, seq-ping, shake 2-75, dilation global and broken, v41.10 character animation, SpawnParticleSystem
  FORT-903695, VFX Creator size editor-only, MetaSound PitchRandomSpread). Forum-only claims (charanim, ac-dist,
  timedil-req) were not reopened.
- *Owner look:* no recipe uses bloom, blur, haze, screen flash, vignette, rays or continuous particles; light is
  emissive on objects, flashes are element flashes <= 150 ms; bursts are parked, one per event. Nothing reads dead:
  every T1 has motion + sound + number. Clutter risk only in the collect beat (see corrected 4).
- *Patch list §10:* every quoted old text exists verbatim (joined across wraps) in game-feel-rules (§0 item 5, §2 header,
  pickup / buy / eliminate / round-won cells, §5 multi-kills, §9 tier rows and bullets, §10, §12 row 30; rows 35-39 are
  free), level-metrics-and-speed (§4 header, §5 rule 10), owner-preferences §3, SKILL.md (R2, "No line without a
  source.", gate 5, verify step 2, reference row), collection-sim §6 (both rows), object-design §2.7 and §4,
  pet-egg-hatch §3. hud-budget (f) rules 2, 3, 10 and level-metrics §4 / §5 rules 4-5 are cited correctly.
- *Arithmetic:* 1 / 1.15 = 0.870; 0.05 x 23 = 1.15; squash chain 1.15 x 0.826 = 0.95, 0.85 x 1.247 = 1.06,
  0.95 x 1.053 = 1.00; pentatonic speeds 2^(n/12) correct.

**Corrected in place.**
1. Legendary / Mythic hatch was 2-2.5 s and the T3 row / premium check said 2.5-3 s: game-feel-rules §3 caps a reveal at
   1.5 s and allows 2-3 s only for 1-in-10K+ tiers. Now <= 1.5 s (600 ms ramp, 200 ms hold, 0.5 s hold at 1.3x); T3 and
   check 10 aligned.
2. Verse names: `Pause`, `MovementCompleteEvent` (OneShot only), `Show()` (re-enables collision) and the
   CreativeAnimation path confirmed - (verify) tags removed; new rule "never Stop() a juice animation" (it resets the
   transform). New keys `web:ac-api`, `web:prop-api` added to `uefn-tools.md`. MoveTo "no easing (verify)" -> no easing
   parameter, Epic recommends animations.
3. Daily toast 5 s broke the HUD-message cap (<= 2 s, event banner 3 s): now 3 s.
4. Collect beat: a 150 ms "tink" per icon at a 40-60 ms stagger meant 3+ overlapping cues against the <= 2 rule: tink
   now <= 80 ms (calc), own row in the sound kit.
5. Camera shake: the new §12 row 30 had dropped "shake" from the effects check; kept as "off by default" there and in
   premium check 20 (owner-preferences names no shake rule, so it stays taste, not owner, as [audit 50] says).
6. Loadout reveal (PvP) had no position: top-centre under the pill, one transient, outside the centre box.
7. Wrong section tags: "no shake / no red flash" pointed to game-feel §8, now §2 / §11.
8. Patch list: gate-5 new text had dropped "longest dead time" (restored); design-gates "premium pass as step 2" would
   displace the HUD checklist (now a new step after step 3); added the level-metrics §4 rows that still contradict the
   new tiers (round-win confetti, purchase "no VFX", pickup "coin bursts", the outdated "cannot" bullet) and
   pet-egg-hatch §6 "green beam".
9. Untagged numbers tagged: rule 2 (1 s / 10 m), crisp lengths 60-700 ms, 1-8 meshes, ping 60-100 ms (guess), playtest
   script pass values (guess).

**Unverified (kept, marked).** `animation_mode` value names (the API page names only OneShot / PingPong in prose),
`IdentityRotation()`, failable `Round[]` with `or`; whether Audio Player attenuation 4 / 32 is in metres; Accolade sizes
"Medium"; `play_animation_controller` replication to others (forum source only); UMG int-field trigger driven from
Verse end to end; camera push on a T3 without a hitch; all §8 budgets and every (default) timing (no leader publishes
timings, frames are silent). level-metrics §4 still says Cinematic Sequence "uses a lot of memory" from Epic's page
while `uefn-tools.md` calls it unsourced - one of them needs a re-read.

**Verdict:** pass with fixes. Tool claims hold against Epic's pages; the owner's look is respected while every input
gets motion, sound and a number. The one real rule conflict (Legendary reveal length vs game-feel §3) is fixed.
