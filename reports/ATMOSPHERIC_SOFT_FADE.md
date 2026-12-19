# Organic Research Convergence — Atmospheric · Soft Fade Edition

## Implementation

Projects' existing Canvas component now uses the supplied Atmospheric edition as its rendering reference. The requested `references/` path did not exist, so the supplied Downloads file was copied byte-for-byte to `references/Organic_Research_Convergence.html`. Both files have SHA-256 `5310E97DFEFC19AC0ED61E702D52DFE74B156B05544904272B2376363A5F071D`. The Downloads original and approved prototype were not modified. No iframe, external library, demo heading, demo controls or background panel was added.

The component reuses the reference's quintic `smootherstep`, asymmetric `edgeFade`, surface/twist/width equations, perspective, strand offsets, drifting/floating node profiles, atmospheric sphere and glow gradient stops, 1.72 sphere extent, glow-radius formula, smooth hover enlargement and back-to-front depth sorting. A stable project-ID hash supplies only decorative style variation; it is not an inferred research score. White outlines, hard bead highlights and bead shadows were removed. The previous extra screen-space repulsion and approximate mesh-occlusion treatment were removed in favor of the reference's surface/camera response and explicit depth offsets.

Surface, filament and dust opacity all use the same asymmetric envelope; surface width also tapers to zero. Near-edge filament gradients share the same five `edgeFade` stops across each depth band to avoid creating a separate gradient for every filament. Base and glow radial gradients are generated only once per palette color (six cached sprites for the current three domain colors). A neutral Navy pair is created only if unclassified data requires it.

## Canonical data and scope

- All **20 public projects** come from `site/src/content/projects.json`; one actual ID yields one sphere. No reference project array, reference numeric IDs, illustrative `g` assignments or external link prefix is copied into production data.
- Existing recorded `relevance.humans/ai/society` values choose the strongest carrier ribbon. All other recorded domain connections remain available on focus. Research Areas, tags, summaries and detail routes retain their canonical sources and IDs. Score-less records remain neutral rather than being assigned from prose or tags.
- Research Areas are not treated as identical to the three H–A–S perspectives. No area→domain mapping is currently stored. It is not required for the current scored projects, and none was invented. If area-based defaults are desired later, use a separately reviewed structure such as `{areaId, domainWeights:null, reviewStatus:'unreviewed'}`; do not apply unreviewed defaults to visitor data.
- Existing query/pillar/tag/domain/status/featured filtering, Locate, card highlighting, tooltip metadata and detail navigation remain connected. Click/tap opens the recorded existing slug in the same tab. The reference's `window.open` behavior is not used.
- Public project updates continue through the existing static build / optional local API feed and 15-second refresh. Per-ID state is preserved across updates; deleted/private/draft records are removed. No new database or administrator feature was introduced.
- This edition does not change the existing page title, intro, navigation, Research Atlas icon, lists, filters, footer, stage size or other pages. Pending page/template/style changes in the working tree predate this edition and are part of the earlier Organic Convergence implementation.

## Principal files

- `references/Organic_Research_Convergence.html`: authoritative reference copy, not a visitor page.
- `site/src/motion/organic-convergence-model.js`: exact fade/surface equations; data-driven lane allocation and reference-style floating motion.
- `site/src/motion/organic-convergence-renderer.js`: depth bands, fade-aware filaments/dust, cached atmospheric base/glow drawing and decoration LOD.
- `site/src/motion/research-universe.js`: sprite cache, reference cursor timing, retained filter/Locate/router/lifecycle integration and automatic hover re-evaluation as spheres move.
- `site/scripts/build.mjs`: component bundling and cache version.
- `site/tests/organic-convergence.test.mjs`, `site/tests/fixtures/organic-convergence-surface.js`: reference fidelity, sprite, motion, interaction and lifecycle checks.
- `site/tests/convergence-benchmark.mjs`: isolated test-only expansion and duration/heap measurements in ignored `dist/__bench`.

## Optimization and fidelity differences

The reference shape is preserved rather than replaced by a simple sinusoid. At normal desktop quality, 12/12/11 irregular filaments and 147 decorative particles are retained; curve sampling uses 96 intervals versus the reference's 64 surface cells. Filament gradients are shared within a depth band, and the band's mean depth is used for ordering. These batching differences can produce small differences at very close ribbon intersections.

The current page's existing canvas dimensions and sans-serif labels are preserved instead of importing the standalone demo's shell/Georgia labels. Sphere locations differ from the demo because real relevance values replace illustrative assignments, and decorative profiles use stable IDs rather than array positions. These are intentional integration differences.

Mobile reduces sampling/filaments and decoration; higher project density reduces decoration and sphere size and expands lane space. Spatial hashes handle nearby separation without an unconditional per-frame all-pairs loop. Sustained render/frame pressure lowers only decoration LOD. Every actual project stays present. At 100 projects, soft glows can still overlap and zoom may be needed to distinguish nearby nodes.

One owned RAF is outstanding; motion is delta-time based, with a 50ms cap. DPR caps remain 1.5 desktop / 1.25 mobile. ResizeObserver, IntersectionObserver, document visibility, reduced motion and route disposal are retained. No React frame state is used. Sphere sprites, per-ID state, event handlers, observers, polling and pending requests are cleaned on disposal.

## Validation

Build: `node site/scripts/build.mjs` — passed, **43 visitor routes**.

Focused regression command:

```
node --test --test-reporter=dot site/tests/organic-convergence.test.mjs site/tests/universe-navigation.test.mjs site/tests/particle-navigation.test.mjs site/tests/research-atlas.test.mjs site/tests/research.test.mjs site/tests/navigation.test.mjs
```

**32 focused tests passed.** Coverage includes exact reference surface/fade coordinates, endpoint collapse/opacity, exact sphere/glow stops, no hard node outlines, cached radial gradients across frames, hover glow/enlargement/fade return, adaptive LOD, 20/40/60/100 records without omission, neutral records, state retention on data/filter changes, frame-rate-aware motion, depth ordering, mobile fitting, click/drag/tap handler semantics and repeated mount/dispose cleanup.

The full existing suite was also run: **153 tests, 137 passed, 16 failed**. Every currently failing test name also failed in an isolated archive of unchanged commit `18689b0`; that baseline had 138 tests, 117 passed, 21 failed. No newly failing test name was found. Most failures assert obsolete 8/12-project or six-area snapshots, historical page hashes, or outdated VM/browser mocks. These unrelated tests were not rewritten to hide the failures. Full-suite success is not claimed.

Actual browser checks:

- Reference HTML and integrated scene rendered and visually compared at desktop size. Same palette, dissolving ends, atmospheric boundaries, glow and organic ribbon structure observed. No hard sphere ring or bead shadow remains.
- 1280×720 desktop and 390×667 responsive viewport: 20 spheres retained, no horizontal overflow, no captured JavaScript errors.
- All **20 existing project detail URLs** were opened and their actual headings verified; 20 unique destinations, no missing page.
- Native pointer hover displayed the real title/areas/tags and pointer cursor; native sphere click opened the correct existing detail route in the same tab. Keyboard selection/Enter also worked.
- The agent-societies tag produced 5 results and 5 matching canvas nodes. Locate selected the corresponding real project and displayed its canonical metadata. Prior search/pillar/status/featured behavior remains under the shared predicate.
- Reference and integration screenshots were emitted in the conversation. The demo's controls and copy were not inserted into the site.

`git -c core.whitespace=cr-at-eol diff --check` passed. Canonical content files are unchanged.

## Performance and remaining limits

Opt-in browser benchmarks use the full Projects shell plus synthetic fixtures only inside ignored `dist/__bench`. Normal builds and canonical records never include synthetic projects. Viewport 1280×720, reported DPR 1.8, 2 seconds warmup, approximately 6.5 seconds short sampling. Agent-created duplicate older preview tabs were closed; the user's existing tab was retained. Frame numbers vary strongly with the preview browser and concurrent load.

| Projects | Average FPS | Avg / P95 frame ms | Avg / P95 sampled RAF callback ms | Rendered spheres |
|---|---:|---|---|---:|
| 20 actual, short run | 64.36 | 15.54 / 21.10 | 1.73 / 3.10 | 20 |
| 40 test-only | 19.13 | 52.28 / 89.90 | 3.47 / 8.20 | 40 |
| 60 test-only | 17.46 | 57.28 / 90.50 | 4.21 / 11.90 | 60 |
| 100 test-only | 25.83 | 38.71 / 76.40 | 3.26 / 7.80 | 100 |

The final 60-second actual-data run retained 20 spheres and had no captured errors: average **26.93 FPS**, average/P95 frame interval **37.14/82.90ms**, sampled callback average/P95 **2.35/5.50ms**. One Long Task (136ms) was observed over the whole run, including startup. Heap samples ranged approximately **43.2–101.2MB**, ending at **45.9MB** after GC. The heap did not show monotonic growth in this window, but this is not proof of leak absence. A separate earlier run with duplicate previews was substantially slower and is not used for the comparison table.

**A short run approached 60 FPS, but stable sustained 60 FPS is not achieved or certified.** Expanded data is functionally complete but slower; further full-page/DOM/GPU profiling and list-rendering work remain. Callback time is not physical CPU utilization, and physical GPU/CPU counters were unavailable. Browser foreground/background and viewport changes affect timings; the user's original visibility and viewport settings were restored. A one-minute run is not an hours-long soak test. Physical-device touch, real OS reduced-motion toggling and multi-hour memory stability were not tested; gesture and reduced-motion behavior were tested in a controlled harness.

No GitHub push or Vercel/public deployment was performed. Local preview remains available at **http://127.0.0.1:4173/#/projects**. Source-data changes require the existing rebuild/feed workflow.

## Subsequent title-only information change

Per the user's follow-up, sphere hover tooltips and the selected-project region now show only the canonical project title. Description, area/tag/pillar/status metadata and the extra detail-link row were removed from those animation information surfaces. Project cards, filters, canonical data and existing sphere click/keyboard detail navigation are unchanged. Unused tooltip metadata caching was removed and the application cache version advanced. Browser verified title-only selection and existing detail navigation; build and the three navigation tests passed.

The user subsequently authorized pushing this edition and the title-only change to GitHub. Publication/deployment status is reported separately in the push response.
