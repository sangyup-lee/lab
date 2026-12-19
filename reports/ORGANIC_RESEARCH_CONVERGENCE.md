# Organic Research Convergence — implementation and reference refinement

Historical implementation record. The current Atmospheric · Soft Fade edition is documented in [ATMOSPHERIC_SOFT_FADE.md](ATMOSPHERIC_SOFT_FADE.md); the appearance and performance figures below describe earlier iterations.

## Result and scope

Projects' main Interactive Research Universe has been replaced with a Canvas 2D rendering of three actual 3D ribbon surfaces. Reference: the user's `Downloads/Organic_Research_Convergence.html`. Its original file and the approved Design 10 prototype remain untouched. Other pages, the small Research Atlas navigation icon, research content and project data were not changed. No libraries were added, no GitHub push or public deployment performed.

Preview: http://127.0.0.1:4173/#/projects

The supplied `surface()` profile is reproduced at unit density scale, including variable amplitude, width, taper, twist, multi-frequency motion and cursor influence. A numerical regression fixture compares XYZ coordinates for three times, three domains, five positions, four strand offsets and two cursor positions (tolerance 1e-12). Irregular strand profiles and the reference perspective factor `5.9 / (5.9 - depth)` are reused. Adaptive fitting and existing drag/zoom adjust the camera envelope. Surface strips and filament segments are depth sorted with the actual nodes and dust. Cached sphere sprites include the reference-style restrained highlight and soft shadow.

The reference's example `g` assignments, project array, example tag list, extra headings, controls and detail copy are not copied into production. The current site's palette, title/intro typography and navigation remain. The stage is 340–440px tall on desktop and 330px on mobile, with a slightly wider maximum; the intro margin was adjusted to prevent the canvas legend from touching the paragraph. A selected-project information region appears only after Locate or keyboard selection.

## Canonical data and interaction

There are **20 public projects** in `site/src/content/projects.json`. One node is generated per public record. IDs, names, summaries, keywords, statuses, detail URLs, Research Areas, pillars and tags come from this source and `research.json`/`project-tags.mjs`. Normalized recorded relevance scores select the strongest ribbon as a node's carrier flow; other related ribbons influence its position smoothly where the surfaces approach one another. These are upper-level perspectives, not the seven Research Areas. Missing relevance remains neutral Navy; no new scores or classifications are inferred. Featured flags do not change base node size.

All current projects have positive scores for all three domains. Therefore the existing positive-score Domain predicate legitimately returns all 20 for Humans, AI and Society; Unclassified returns zero. No forced exclusivity or data edits were made.

Existing click/tap → detail-page behavior is preserved, including drag-versus-click discrimination. Hover shows the real title, Research Areas and recorded project tags; only actual shared-keyword/explicit relations are drawn, plus connections to the recorded domain ribbons. Busy relation sets are capped at 8 or 16 drawn links, without omitting project nodes. Other nodes fade. Locate selects/highlights the actual project, outlines its card and displays its real summary, areas, tags, pillars, status and detail link. Cards and canvas share the same predicate for query, pillar, tag, domain, status and featured filters. Filtered-out nodes remain dimmed in the scene and are not clickable; selection clears if excluded. No time/renderer restart occurs when filters change.

Keyboard: arrows rotate; `+`/`-` zoom; Space pauses; Home resets; `[`/`]` select a matching project; Enter opens its page; Escape clears selection. `T` toggles touch rotation. Native touch scrolling remains the default, and a tap opens a hit node. Mouse drag rotation, Alt-wheel zoom and the existing touch pinch handler are reused.

Data still follows the existing static build / optional local project API workflow: rebuilding emits the public feed; the existing 15-second refresh updates records and retains per-ID motion state. This work does not add a new database or Research Areas editor.

## Files

- `site/src/motion/organic-convergence-model.js`: reference surface, adaptive quality, slots, weighted targets, spatial hashing and projection.
- `site/src/motion/organic-convergence-renderer.js`: reusable sample/point pools, depth bands, cached-node rendering, fade states and bounded decluttering.
- `site/src/motion/research-universe.js`: reused filters, data refresh, pointer gestures and lifecycle; integrates renderer, tooltip and selection metadata.
- `site/src/pages/projects.html`, `site/src/styles/project-content.css`: accessible scene description, on-demand selection information and scoped stage sizing.
- `site/scripts/build.mjs`: module order and cache versions.
- `site/tests/organic-convergence.test.mjs`, `site/tests/fixtures/organic-convergence-surface.js`: data/geometry/renderer/lifecycle/reference tests.
- `site/tests/convergence-benchmark.mjs`: opt-in isolated browser test pages in ignored `dist/__bench`; synthetic records never enter canonical content or a normal build.

## Optimization

The old draw function projected a 576-point sphere envelope, drew 375 sprite particles, and drew all available project/domain straight connections every frame. It also rendered directly during pointer events. The new renderer batches filaments into depth bands, caches sphere/shadow gradients, reduces DPR to 1.5 desktop / 1.25 mobile, uses spatial grids for world/screen separation, and reduces dust/sampling before touching project nodes. Metadata and filter matches are cached, and retained IDs keep their interpolated motion state on updates. Unchanged tooltip visibility and canvas data attributes are no longer written every frame.

Only one RAF is outstanding. Delta time is capped at 50ms; camera/pointer/position transitions are time based. Visibility and reduced-motion suspend continuous rendering. Routes dispose RAF, listeners, observers, polling, requests and sprite/state maps. The renderer is Canvas 2.5D, with no external 3D engine or GPU resources to leak.

## Automated and browser validation

Passed:

```
node site/scripts/build.mjs
node --test --test-reporter=dot site/tests/organic-convergence.test.mjs site/tests/universe-navigation.test.mjs site/tests/particle-navigation.test.mjs site/tests/research-atlas.test.mjs site/tests/research.test.mjs site/tests/navigation.test.mjs
git -c core.whitespace=cr-at-eol diff --check
```

43 visitor routes built; **28 targeted tests passed**. Tests cover reference coordinates, continuous 3D geometry, public/neutral records, equal base node sizes, 20/40/60/100 records with no duplicated or missing IDs, finite bounded projections, decoration LOD, filter fading without state restart, incremental record retention/removal, mobile framing, known relationships, click/drag/touch handler semantics, and five mount/dispose cycles with hidden/offscreen/reduced-motion suspension and complete cleanup.

Actual browser at 1280×720 and 390×667: three distinguishable reference ribbons, all 20 nodes, no horizontal overflow, current tooltip, native node click → real detail page, keyboard select/Enter, zoom/reset/pause, Locate metadata and filter coordination. Recorded results: companion query 1, featured 7, Pillar II 10, Unclassified 0, ongoing 7, agent-societies tag 5. On-screen canvas counts match filtered results after rendering; offscreen redraw is deferred. The initially found tooltip tag-definition error was corrected and clean-page browser logs were checked afterward. Final reference-refinement desktop/mobile captures were emitted in the conversation.

Existing legacy suites were also attempted: `universe.test.mjs` has one pre-existing hardcoded `±0.55` anchor expectation, while the unchanged canonical domain coordinates are `±0.605`. `project-content.test.mjs` has two existing failures: an obsolete eight-project/editorial snapshot expectation and CRLF-incompatible import stripping in its VM harness. Those older tests were not modified or reported as passed. A full-repository all-tests pass is not claimed.

## Browser performance measurements

Reproduction: build, then run `node site/tests/convergence-benchmark.mjs`; visit `/__bench/{baseline|organic}-{20|40|60|100}.html#/projects`. Baseline runtime comes from commit `18689b0`. Both variants use the same current shell, viewport, project fixtures and CSS. Synthetic extensions clone public records with test-only IDs solely inside ignored benchmark bundles. Two seconds warmup, approximately 6.5 seconds sampling, viewport 1280×720, reported device DPR 1.8 (canvas DPR internally capped as above). Additional agent-created measurement tabs were closed. The user's existing tab was retained.

Latest captured samples, not statistical averages across devices:

| Projects | Old FPS | Final FPS | Old avg / P95 frame ms | Final avg / P95 frame ms | Old / final avg RAF callback ms |
|---|---:|---:|---|---|---|
| 20 actual | 20.22 | 36.15 | 49.47 / 76.70 | 27.66 / 34.70 | 2.12 / 2.05 |
| 40 synthetic | 21.94 | 17.83 | 45.58 / 62.60 | 56.09 / 82.10 | 2.12 / 4.45 |
| 60 synthetic | 19.02 | 19.82 | 52.56 / 83.70 | 50.45 / 76.80 | 2.75 / 4.06 |
| 100 synthetic | 16.35 | 20.33 | 61.15 / 83.30 | 49.19 / 89.90 | 3.77 / 4.60 |

| Projects | Old / final Long Task count | Old / final max Long Task ms | Old / final JS heap MB |
|---|---|---|---|
| 20 | 5 / 2 | 352 / 143 | 64.34 / 53.61 |
| 40 | 6 / 3 | 478 / 307 | 52.49 / 80.19 |
| 60 | 6 / 5 | 672 / 477 | 76.23 / 82.45 |
| 100 | 6 / 5 | 912 / 654 | 80.91 / 96.03 |

Frame intervals exclude warmup. Long Task counts include page startup over the whole 8.5-second observation. Heap readings are browser-reported used JS heap with uncontrolled GC; they are not retained-memory/leak measurements. Callback time includes sampled site RAF callbacks, not isolated renderer CPU utilization. Physical CPU/GPU utilization, GPU draw timings and exact pointer-to-paint latency were not available through the browser interface.

Results vary strongly between runs (earlier samples differed substantially) and do not prove consistent speed improvement across all counts. **The 60 FPS / 16.7ms goal is not met in this environment. Stutter is reduced structurally but not declared resolved.** Actual-device profiling, longer controlled runs, separate GPU/CPU tracing, additional image/card startup work and tuning decorative LOD remain follow-up work. Physical touch, real OS reduced-motion changes, long-duration memory profiling and real-browser mobile 100-project performance were not completed. The controlled lifecycle tests do verify owned-resource cleanup.


## Ribbon-attached node motion and occlusion refinement

The original weighted average of three separated surfaces placed beads in an unrelated center plane. Nodes now travel along their strongest recorded relevance ribbon, with subtle longitudinal and lateral drift. Other recorded domains influence position only when their actual surfaces approach the carrier; scores, colors, IDs and relationships are unchanged. The stronger carrier constraint and reduced positional lag keep beads attached to the changing fabric.

Depth bands now span three samples rather than six. Coverage against the actual projected ribbon mesh uses barycentric depth interpolation and a soft edge/depth threshold. Nodes behind a foreground ribbon smoothly lose visibility and regain it after emerging, while hover/selection preserve discoverability. All nodes and ribbon bands remain depth sorted; the reference surface equation itself is unchanged.

Validation: added continuous carrier proximity, full foreground/background depth range, triangle coverage/edge fade and interleaved depth-order tests. Desktop/mobile browser verified beads following the ribbons, partial rear visibility, 20 nodes, no horizontal overflow, keyboard selection/detail navigation and clean console logs. Build and the 28-test targeted suite passed. The performance table above predates this refinement; FPS was not remeasured and a 60 FPS claim is still not made. This change adds mesh-coverage calculations and finer depth bands, whose cost needs future actual-device profiling. No changes to other pages or canonical data, no push/deployment.
