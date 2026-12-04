# Render notes - reveal_preview, re-render after the spec fixes (2026-12-04)

Spec: `v3/skill_new/references/reveal-choreography.md`, including the render round fixes 1-7 and the recompute round
(K-look InOut x3, halves reset in their Hide tick).

## What was rendered
three.js 0.160.0 page (`reveal/preview/index.html` + `reveal.js`) on a virtual clock (frame i = segment start +
i x 33.33 ms x speed). Playwright took the screenshots at 1280x720 @1x and ffmpeg encoded them.
Order: Egg B Rare (1.0x, then 0.5x replay), Geode C Legendary after the final hit, H = 3 (1.0x, 0.5x), Roll S Secret
1 in 250,000 (1.0x, 0.5x). Every key, delta, easing and event time comes from the §2.1 Egg B, §2.2 post-final-hit C and §2.4 Roll S tables
and from the §3.1 key lists. The easings are the CSS beziers (In .42,0,1,1 / Out 0,0,.58,1 / InOut .42,0,.58,1), with Back and Quick as in §0. Keys chain
like `keyframe_delta`: L adds world cm, R is premultiplied, S multiplies.

Changes since the last render (every one checked in stills and in frames around each burst):
- **Egg B showcase = K-look**: K-pop AB, then R(+30,0,0) 100 / R(-60,0,0) 150 / R(+30,0,0) 100, all InOut. `T_free` 1,300.
  The yaw sign was checked: +yaw turns the face toward +Y, which is the viewer's left.
- **No egg/creature collision**: K-walk runs 1,300-1,700 and Hides at 1,700. In the same tick K-regrow starts (TeleportTo home x0.05, Show,
  S×23 Out 120, S×0.8696 InOut 100) and the next open comes at 1,920. TierLight goes off at 1,800.
- **Slot pop (K-slot)**: the slot prop is hidden at 0.05 of its display scale (K0). It Shows at 1,700 and plays S×23 Out 120 and S×0.8696
  InOut 100. The slot sits 2.3 m to the right of the egg on the Exit side, so it is visible from the stand.
- **Truth colour on the pieces**: each of Shell1-4 has its own crack material instance on the egg's UVs (the lines match
  across the cut). They take Crack 1.0 / Rare / Glow 4 at 515 together with the egg, and reset at 1,300 while hidden. They
  TeleportTo home at 1,300. HalfL/R each have their own M_Geode instance on the geode's UVs and take Legendary Glow 4 at 510. They reset at 1,500,
  in their Hide tick. The geode's own M_Geode resets at 1,350, when it is hidden.
- **Halves roll outward**: HalfL L(0,+10,0) R(0,0,+40), HalfR L(0,-10,0) R(0,0,-40), Back, exactly as written in the spec. The old FLIP
  hack is gone.
- **Lock vs hold**: every glow uses the §3.2 curve `Color_lin x Glow x 0.5 + white x saturate(Glow-4) x 1.5`. This covers the ring,
  the ladder and the crack lines. The additive halo sprites were removed, because they washed Glow 3/4 to white (they were a bloom stand-in and
  not part of the spec). Seg6 at 1,300 (Glow 5) now reads white. At 1,450 (Glow 4) it shows the cyan/galaxy hue (sheet panels 5/6
  with a 2x inset).
- **German edge caption**, small and at the top-left, for each clip: "RARE EI · 1,0x" / "· 0,5x Zeitlupe", "LEGENDARY GEODE · ...",
  "SECRET ZIEHEN (1 zu 250.000) · ...". The English dev box moved below it.

Unchanged, and still not from the spec: the Geode pre-roll hits at -1,300 / -650 (player pace) and the pickaxe swing (decoration). The HUD
"Zoom" and "Bounce" intros are approximations (180 ms scale-in; 0 -> 1.18 -> 1.0 in 350 ms). The Galaxy shader is a procedural stand-in.
The sound is a synthesized placeholder with one cue per sound event; the GIF is silent. three.js is loaded from the cdn.jsdelivr.net URL, and
Playwright serves that URL from `preview/cdn_cache/three.module.js`, a copy fetched once with curl.

## Remaining spec doubts
1. **k = 0.5 is too hot under ACES tone mapping in this preview.** The lower ladder segments at Glow 3 come out pastel. Seg6 at Glow 4 keeps
   its hue only because of the galaxy layer, and its median pixel is about (241,241,224), close to white. The lock still reads apart
   (white vs hue). `reveal/glow_k_compare.png` compares k 0.5 / 0.25 / 0.15, with and without halo, at the lock and at the hold. At k 0.25 the
   tier colours are clearly richer and the Glow 5 core still reads white. Test 12 is the right gate, but 0.5 looks like a high default. Pure-hue
   segments (Secret cyan without galaxy) would clip first.
2. **Glow 5 on a Galaxy-2 segment** whitens the hue-cycle. That fits "white-hot", but the spec does not say whether the galaxy layer
   should stay visible during the 150 ms flash.
3. **Geode C halves hide behind the creature.** The halves move only 10 cm out, and the gemling pops to 1.43 x 1.5 = 2.6 m within 140 ms. The lit halves
   can be seen for only about 40 ms, at 880-920, before the creature covers them. Either the 1.5x Ts is too large for this pedestal, or the halves should
   move out further (L ±25-30 cm). The truth colour reaches the burst on the halves, but it barely shows.
4. **K-walk on Egg B** still reads as two hops and a shrink. With the slot pop starting at the walk Hide and the slot 2.3 m away, the
   connection works when the slot is inside the view. Beyond ~5 m it would read as "vanish here, appear there".
5. **The HUD trigger time for class B** is ambiguous. The table puts HudRare in the 850-950 row and §3.5 says "full size". It was rendered
   at 950, the cap point.
6. **Shell reset time** is not consistent between rows. §3.1 K-shell 2 says "reset while hidden at `T_free`", and the §2.1 rows say "reset M_Egg + shell
   instances" at `T_free`. Both were rendered at 1,300, which is consistent. The Verse `ResetEgg` was not re-checked against this.
7. Not checked in UEFN, as before: the sign test (§6.2 test 3), TeleportTo scale (test 9), the Back curve (test 5), and the camera numbers behind the 6 m
   viewing distance (Roll S still needs the ~11 m preview camera to keep the 1.43x peak in frame).

## Files
- `reveal/reveal_preview.mp4`: 1280x720, H.264 yuv420p, 30 fps, 753 frames (25.1 s), AAC placeholder sound.
- `reveal/reveal_preview.gif`: 15 fps, 640x360, palette, silent (377 frames).
- `reveal/reveal_keyframes.jpg`: 6 stills rendered at the exact spec ms, not snapped to the frame grid. They are Egg B at 800 (shells out, lit) /
  1,050 (look 1) / 1,800 (slot pop + regrow), Geode C at 915 (halves outward, lit), and Roll S at 1,300 (lock, Glow 5) / 1,450 (hold, Glow 4),
  with ladder insets.
- `reveal/glow_k_compare.png`: the emissive k comparison (doubt 1).
- Sources: `reveal/preview/index.html` and `reveal.js` (all timelines; `?k=`, `?w=` and `?halo=` override the glow curve for tests),
  plus `shot.js`, `stills.js`, `probe.js`, `synth.py` and `sheet.py`. The previous version is in `reveal.prev.js` / `index.prev.html`.
  Burst contact strips are in `preview/test/chk_*.jpg`.
- Re-render: `cd reveal/preview && python3 -m http.server 8771 --bind 127.0.0.1 &`, then `node shot.js frames_all all`, then
  `node stills.js stills '[["k1",0,800],["k2",0,1050],["k3",0,1800],["k4",2,915],["k5",4,1300],["k6",4,1450]]'`, then
  `python3 sheet.py stills ../reveal_keyframes.jpg`, then `python3 synth.py frames_all/audio.json 25.1 track.wav`, then ffmpeg as before.
- Checked: no blank frames (mean luma 150-159), every burst at 1.0x and 0.5x, the look and walk frames, and the captions in all 6 segments.
