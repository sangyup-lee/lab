# Research Areas — original three-domain Research Universe restoration

This replaces the earlier seven-independent-cluster implementation described in `RESEARCH_AREAS_UNIVERSE.md`.

## Local previews

- Research Areas: http://127.0.0.1:4173/#/research
- Original/current side-by-side: http://127.0.0.1:4173/__research-comparison/index.html
- 390px responsive viewport: http://127.0.0.1:4173/__research-comparison/mobile.html

The comparison uses two temporary preview frames. The actual website animation is an independent Canvas component, not an iframe. The local server is running on port 4173. No GitHub push or public deployment was performed.

## Exact historical source

`18689b0` is immediately before the first Organic replacement `49e9947`. Its `site/src/motion/research-universe.js` and `research-universe-model.js` are the original implementation matching the supplied image's three-domain world. The original model's three-domain constants and geometry/camera/motion functions were copied into **`site/scripts/research-universe-legacy.mjs`**, changing only exported declarations and identifier names to isolate them from Projects. A test compares this entire recovered geometry section against `git show 18689b0:site/src/motion/research-universe-model.js`.

The renderer again starts from the old three-domain model, not from seven area-centered clusters. It retains:

- Humans / AI / Society anchors `(-.605,.275,.198)`, `(.605,.275,-.198)`, `(0,-.473,.11)` and their pivot.
- Three inclined orbits, changing rotation axes, bounded pair contraction, original camera/perspective and vertical framing.
- 125 golden-angle shell particles per domain, original radius variation, depth opacity and brown/blue/sage colors.
- Original 64×64 bead sprite, radial-gradient stops, depth sorting, Navy weighted connection strokes, and in-canvas domain label font/position formula.
- Slow pointer repulsion/recovery, drag axes, elapsed-time speed, Pause/Play and zoom.

The random rotation-axis ranges are preserved with fixed reproducible phase/speed values. A short mobile Research hero needs a uniform fit to prevent clipping; the desktop camera has no new envelope shrink. The existing page layout and the labels below the animation remain unchanged.

## Real data and approved mapping

The canonical names/topics remain in **`site/src/content/research.json`**, unchanged. The user explicitly approved the initial memberships stored in **`site/src/content/research-universe-mapping.json`**:

| Research area | Concepts |
| --- | --- |
| Human–AI Interaction | Humans, AI |
| AI Agency & Autonomy | AI |
| AI–AI Interaction | AI |
| AI, Society & Co-evolution | Humans, AI, Society |
| AI Agent Societies & Collective Behavior | AI, Society |
| Computational Communication | Humans, Society |
| Computational Social Science | Humans, Society |

Concept memberships use equal normalized layout weights; these are not empirical relevance scores. Change a mapping's concept IDs to update placement. New unmapped areas remain neutral/unclassified and are not silently assigned concepts.

There are exactly **3 domain clusters, 7 large area nodes and 51 interactive topic nodes**. Topics occupy 51 of the original 375 small-particle positions; the other 324 remain decorative. Real topics retain their actual area membership edges and names; decorative particles have no title or data click behavior. There are 13 approved area-to-domain links and 51 actual topic membership links. No extra inter-area relationships are inferred.

The adapter creates the bundled graph and generated `research-area-universe.json` from the same content source. Rebuild after changing content/mapping; visible pages poll that graph every 30 seconds, preserving motion state by retained ID. Reload to refresh statically generated body sections. String topic IDs use the existing Atlas title/area hash; use explicit topic objects with stable IDs when preserving identity through a rename matters. Shared explicit topic IDs remain one node with multiple parent links.

## Interaction and performance

Area hover highlights its actual topics/concept links and shows its title. Topic hover shows its title and parent area name. Clicking scrolls to the existing section and briefly highlights the area/topic. Keyboard brackets traverse real nodes, Enter opens their content, arrows rotate, Home resets, Space pauses, and +/- zoom. Touch taps navigate; touch scroll gestures do not activate nodes.

Sprites/gradients are cached. Existing state and render-job arrays are reused; relationships are traversed directly rather than inferred with all-node-pair comparisons. Decorative quality fades down under sustained pressure, with DPR capped; real data nodes are retained. RAF uses delta time. IntersectionObserver, hidden-tab handling, ResizeObserver, reduced-motion handling and route teardown remain tested.

One instrumented **60-second** desktop browser run at 1280×720 measured **98.79 scene frames/s**, mean render **0.98ms**, p95 **1.70ms**. Heap samples ranged **18.99–25.08MB**, fluctuating without sustained growth within that window. These are environment-specific results, not a guaranteed frame rate or proof of hour-long stability. Raw measurements: `screenshots/research-has-restoration/performance.json`.

## Validation and limits

- Build: 43 routes, successful; generated JS syntax and whitespace checks passed.
- Focused suite: **32/32 passed**. New tests cover exact recovered source, three-domain invariance, approved weights, 7/51 data completeness, sprite caching, depth sorting, membership focus, data changes, 7/12/24-area fixtures with up to 240 topics, pointer/touch/keyboard lifecycle and cleanup.
- Full suite: **164 tests, 148 passed, 15 failed, 1 skipped**. All 15 failure names already occur in the earlier `TEST_V4_FULL.txt` baseline. These concern previous editorial counts/snapshots and legacy mocks; the whole suite is not green. Logs: `TEST_RESEARCH_HAS_FOCUSED.txt`, `TEST_RESEARCH_HAS_FULL.txt`.
- Browser: old/current side-by-side; matching three-domain structure, shells, bead appearance, labels and movement. Area mouse hover/click, smooth section navigation/highlight, drag, keyboard selection and responsive rendering were checked. Main website captured no console errors during this check.
- Mobile layout was checked in a real 390px-wide browser iframe because the browser's viewport override did not change the active viewport. Touch gestures were event-tested; physical mobile hardware was not tested. The small existing hero constrains topic hit-target separation. The comparison harness itself recorded one transient observer error during frame loading; the main website did not.
- All other generated route HTML compared byte-for-byte with a clean HEAD build: unchanged. Projects' `organic-convergence-model.js`, `organic-convergence-renderer.js` and `research-universe.js`, as well as canonical `research.json`, remain byte-identical to HEAD. Projects Organic V4 also rendered during browser navigation.
- Sustained profiling beyond the measured minute and hardware-specific touch performance remain unverified. Project-to-area data replacement necessarily changes large-node count, colors and links versus the old project dataset. No source can reproduce a particular screenshot's transient orientation indefinitely while retaining the original motion.

## Changed files

New: `site/scripts/research-universe-legacy.mjs`, `site/src/content/research-universe-mapping.json`.

Replaced/corrected from the preceding attempt: `site/scripts/research-area-universe.mjs`, `site/src/motion/research-areas-universe.js`, `site/tests/research-areas-universe.test.mjs`, plus the fallback expectation in `site/tests/research-orbits.test.mjs` and build integration in `site/scripts/build.mjs`.

Earlier Research-only page/router/CSS integration remains in place. No original prototype or historical snapshot was edited. Screenshots are in `reports/screenshots/research-has-restoration/`.
