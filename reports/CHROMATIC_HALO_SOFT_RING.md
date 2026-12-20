# Research Areas — Chromatic Halo, Soft Ring Edition

Follow-up: at the user's request, the narrow colored ring ridge is now up to 22% darker. Its alpha envelope, diffuse Halo pixels outside the ridge, core, size and rotation remain unchanged. The original-reference comparison runs with ring ink set to zero; a separate pixel test verifies that the stronger default ring preserves every alpha value and all diffuse Halo pixels. Build and 17 targeted tests passed, and the updated Research page was checked in the browser. Public deployment is outside this change.

## Preview

- Website: http://127.0.0.1:4173/#/research
- Local reference/sprite comparison: http://127.0.0.1:4173/__halo/index.html
- Local 390px responsive preview: http://127.0.0.1:4173/__halo/mobile.html
- Recreate the temporary comparison after a clean build with `node site/tests/chromatic-halo-preview.mjs`.
- Public deployment is outside this change; GitHub synchronization is performed only on explicit request.

## Reference and design

The supplied Downloads file was copied unchanged to `references/Chromatic_Halo_Soft_Ring.html`. SHA-256: `406D3B7B0FE9BFCD24174C766ECFBDE70BBF585F2F3A016E11051C98FD8331E4`.

Only the seven real area nodes use the new render path. Their centers, perspective, depth, outer radius, trajectories and membership links remain unchanged. The old bead and outline are replaced by the reference's neutral core and three-color soft ring. All 375 small shell particles (including 51 real topic nodes) keep their old bead rendering, sizes, colors and motion. No content, layout or demo UI was added to the website.

The implementation preserves the reference's 480px ring-pixel calculation: three approximately 120-degree sectors, cubic smooth transitions, the Gaussian envelope centered at radius .81 with widths .055/.12, opacity cap .67 and the final .94–1 fade. The seven neutral-core gradient stops and focal coordinates are identical to the reference. Core radius is .61 of the existing node's outer radius, preserving its gap to the Halo. The outer footprint was not enlarged.

The Halo follows the reference's .12 radians/second, with deterministic per-area phase and a ±2% speed variation. The existing simulation advances at 1.22× elapsed time, so the Halo conversion compensates for that factor. Only the ring texture rotates; core lighting stays oriented. All three Halo colors are retained at equal sector widths to match the reference; existing H–A–S data weights still determine node positions and domain links and were not edited.

Hover retains the existing 30% target enlargement and position/depth lock. Core and Halo scale together, with smooth enlargement/recovery; ring opacity changes from .94 to 1 as in the reference. Tooltip, selection highlights, drag and content-scroll behavior remain on the original area node. No separate Halo hit target is created.

## Rendering and resources

- Canvas 2D; no new library or animation loop.
- All area nodes share one neutral-core sprite and one Halo sprite per renderer instance.
- Exact 480px source textures are generated once, then high-quality 128px copies are cached for the small on-page nodes. The temporary large canvases are released immediately. The large comparison preview uses the full reference-resolution sprites.
- Frame work is limited to cached image draws and ring rotation/opacity transforms; no gradients, pixel buffers, blur filters or textures are rebuilt per frame.
- Depth sorting, visibility/hidden-tab suspension, reduced motion, DPR limits, resize handling, and route cleanup remain in the existing engine. Disposal releases the two added canvases.
- The static Canvas-unavailable fallback uses a build-generated PNG from the exact same ring kernel and an SVG radial gradient with the same neutral core stops. PNG generation uses built-in Node zlib and no dependency.

## Verification

- Build: **44 routes**, successful; generated JS syntax and whitespace checks passed.
- New reference tests compare all **480×480 RGBA pixels** against the actual supplied HTML algorithm and compare the complete core gradient values. Cached draw proportions, rotation limits, reduced-motion angle and the PNG fallback pixels also passed.
- A renderer comparison against `e951d7f` passed for all area/topic coordinates, outer radii, depth/scale, small-particle colors/opacity and membership endpoint geometry over multiple frames.
- Halo/Research-specific tests: **16 passed** (Halo 3, Research Universe 9, legacy Research integration 4). Broader focused run: **31 passed, 6 failed**. All six failures are unchanged Projects tests that hardcode the old 20-project count; the approved catalog now contains 21 projects.
- Full suite: **169 tests; 147 passed, 21 failed, 1 skipped**. Every failing test name also failed in a clean HEAD baseline; there are no newly introduced failure names. The temporary baseline had one additional source-history test failure because it lacked a Git repository. The whole suite is not green. Logs: `TEST_CHROMATIC_HALO_FOCUSED.txt`, `TEST_CHROMATIC_HALO_FULL.txt`, `TEST_CHROMATIC_HALO_HEAD_BASELINE.txt`.
- Browser: reference/current sprite side-by-side; actual Research hero; smooth Halo/hover appearance, stable tooltip position during world rotation, and mouse click scrolling/highlighting the correct research section. No captured main-site console errors.
- Mobile: real 390px-wide iframe viewport; original 331×147 canvas, 7 areas and 51 topics retained. Physical touch hardware and additional screen sizes were not retested for this rendering-only change; existing event/lifecycle tests passed.
- Other **43 generated route HTML strings remain byte-identical** to a clean HEAD build. Projects' Organic model, renderer and integration source, and canonical research/mapping data remain unchanged. The Projects page also rendered its Organic region and all 21 project cards during browser verification.

## Performance observations

| Measurement | Before | Optimized Halo |
| --- | ---: | ---: |
| Sampling duration | 60 seconds | 15 seconds |
| Scene render mean | 2.32ms | 2.41ms |
| Scene render p95 | 4.20ms | 4.30ms |
| Observed scene frame rate | 61.56FPS | 64.20FPS |

The mean render-cost difference was about **0.08ms**. The final optimized run was taken without the concurrent test load. These are environment-specific samples with different durations and background conditions, not a controlled statistical benchmark or a guaranteed frame rate. An earlier full-size-texture run overlapped browser interactions and is retained as `after-initial.json`; its FPS is not used for the final comparison. Long-duration memory stability and low-end physical mobile performance remain unverified.

Screenshots and raw measurements are in `reports/screenshots/chromatic-halo/` (`desktop.jpg`, `mobile.jpg`, `comparison.jpg`, `baseline.json`, `after-optimized.json`).

## Files

New: `references/Chromatic_Halo_Soft_Ring.html`, `site/scripts/chromatic-halo.mjs`, `site/scripts/chromatic-halo-png.mjs`, `site/tests/chromatic-halo.test.mjs`, `site/tests/chromatic-halo-preview.mjs`.

Updated: `site/src/motion/research-areas-universe.js`, `site/scripts/research-area-universe.mjs`, `site/scripts/build.mjs`, `site/tests/research-areas-universe.test.mjs`, `site/tests/research-area-universe-benchmark.mjs`. The preceding mixed-color data helper remains available, but area appearance now follows the supplied neutral-core/Halo reference.
