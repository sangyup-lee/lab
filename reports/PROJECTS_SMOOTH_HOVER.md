# Projects animation: rendering optimization and stable hover

## Changes

- `site/src/motion/organic-convergence-model.js`: share ribbon frame calculations across filament vertices; reuse numeric spatial-hash buckets. Collision resolution preserves a hovered sphere's position.
- `site/src/motion/organic-convergence-renderer.js`: reuse geometry buffers and cache static strand, fade, color and dust parameters. Original surface equations, fade envelopes, sprite gradient stops and depth sorting remain intact. Hover captures the sphere's screen position, scale and depth while other objects keep animating. Release blends back into the moving stream over approximately two seconds.
- `site/src/motion/research-universe.js`: connect pointer hover to the hold state, prioritize the held hit target, release on drag/leave/filter/resize and avoid repeated tooltip layout measurements. Existing routing, title-only tooltip, filters and keyboard/touch interactions remain.
- `site/scripts/build.mjs`: update asset cache version.
- Tests: add hold/release and collision-pool checks to `organic-convergence.test.mjs`; update `convergence-benchmark.mjs` to compare against the actual Atmospheric baseline `49e9947`; add repeatable `convergence-cpu-profile.mjs`.

## Verification

- Focused organic renderer and navigation suite: **19/19 passed**. Includes authoritative reference geometry, fade, sprites, depth ordering, 20/40/60/100 records without omission, stable hover, smooth release, touch tap vs scroll, drag vs click, reduced motion and lifecycle cleanup.
- Expanded suite including historical universe tests: **31/32 passed**. The existing barycentric-placement test expects x = -0.330 for its fixture; the unchanged baseline model already returns -0.363. This change does not alter that model or historical assertion.
- Build: **43 visitor routes**, successful. `git -c core.whitespace=cr-at-eol diff --check`: passed, preserving existing Windows line endings.
- Mock Canvas command comparison against commit `49e9947`: **28,683 commands**, identical command/color sequence; maximum coordinate difference **1.14e-13** (floating-point rounding). This is command-level fidelity, not a pixel screenshot comparison.
- CPU-only profile, 90 frames per configuration at full quality: 20 nodes mean **18.86 → 6.30 ms**, P95 **23.40 → 9.00 ms**; 100 nodes mean **30.44 → 9.10 ms**, P95 **43.84 → 13.87 ms**. These exclude native Canvas rasterization/GPU work and are not browser FPS promises.
- Actual local browser: hovered project and tooltip stayed at the same coordinates while ribbons moved; click opened the matching existing detail route in the same tab. Desktop 1280×800 and mobile 390×844 rendered without horizontal overflow or console errors. Mobile viewport checking is not physical-device touch testing.
- Short shared-browser benchmark at 1280×720: baseline 19.91 FPS, optimized 14.38 FPS; callback means 2.21/2.30 ms, all 20 nodes retained. These runs did **not** demonstrate an FPS gain; shared environment, other page animation loops, adaptive decoration quality and rasterization make this metric inconclusive. No sustained 60 FPS claim. Long-duration stability and independent physical-device GPU/memory profiling were not repeated for this change.

## Preview and scope

Local preview: http://127.0.0.1:4173/#/projects . Server serves the rebuilt `site/dist`.
No content, page layout, other page animations, reference HTML or original prototype changed. No GitHub push or public deployment performed.
