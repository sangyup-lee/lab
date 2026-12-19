# Dynamic Research Atlas — Projects navigation

## Scope and data

Only the Explore Research Areas navigation field is now data-driven. Research Areas' Explore Research Projects markup is byte-for-byte identical to HEAD. Hero animations, content, typography, CSS layout and the approved prototype were not changed.

Single source: `site/src/content/research.json`, `areas[].topics`, the explicitly registered Key Research Topics. Descriptions, keywords and project tags are not treated as topics. Current public data:

| Area | Cores | Satellites |
|---|---:|---:|
| Human–AI Interaction | 1 | 8 |
| AI Agency & Autonomy | 1 | 8 |
| AI–AI Interaction | 1 | 7 |
| AI, Society & Co-evolution | 1 | 8 |
| AI Agent Societies & Collective Behavior | 1 | 6 |
| Computational Communication | 1 | 7 |
| Computational Social Science | 1 | 7 |
| Total | 7 | 51 |

There are no existing per-area representative colors. An area-ID hash assigns the existing Brown, Blue, Sage and Navy palette consistently, independent of display order. Explicit future `representativeColor`/`color` values are honored. Cores have equal base radii; satellite radii vary slightly and remain 2.5–3.5 times smaller. Empty topic arrays produce no satellites. Private/draft/archived/deleted records are excluded.

## Implementation

- `site/scripts/research-atlas.mjs`: pure normalization, identity, variable-size packing and SVG metadata adapter, separated from motion. No hardcoded area/topic counts or omissions. Dense data reduces radii and spacing within the existing 60px click area.
- `site/scripts/circular-particle-navigation.mjs`: shared component accepts the canonical research input for converge mode.
- `site/scripts/build.mjs`: feeds the component and emits `research-atlas.json` from the same source; bundles the adapter and updates the app cache version.
- `site/src/motion/particle-navigation.js`: heavier/slower core interpolation, local cursor attraction, delayed satellite following, group separation, bounded movement, independent ambient phases, depth and smoothly changing per-particle light/shadow vectors. Existing expand behavior remains. Existing visibility/reduced-motion/lifecycle behavior is reused.
- Existing SVG nodes and their interpolated state are retained by ID during updates. New nodes fade in; removed records are removed. A visible Projects icon checks the generated JSON on entry and every 30 seconds; polling skips hidden/offscreen icons and is cleaned up with routing. A `ccai:research-updated` event can supply the same research structure for a future content integration.

## Validation

- `node site/scripts/build.mjs`: passed, 43 visitor routes.
- `node --test --test-reporter=dot site/tests/research-atlas.test.mjs site/tests/particle-navigation.test.mjs site/tests/universe-navigation.test.mjs site/tests/research.test.mjs site/tests/navigation.test.mjs`: 17 tests passed.
- Tests verify exact counts/identities, equal cores, size ratios, no fabricated topics, empty areas, add/remove/public-state changes, stable colors/order, source immutability, dense 40-area data without omissions, escaped SVG metadata, bounded motion, separation, shadow direction, incremental DOM reuse, retained animation state, reduced-motion/offscreen/hidden suspension and disposal.
- The pre-existing Research test still expected six areas and at least seven topics per area. Updated it to the already registered seven-area structure; research content itself is unchanged.
- Actual browser: desktop 1280×720 and mobile 390×667 show 7 cores and 51 satellites, with the expected count per area. Original 60px size and title-side alignment retained, no horizontal overflow. Groups remain distinguishable at the actual icon size. Top-left and bottom-right pointer positions change core positions, enlargement and individual shadow directions. Tooltip remains visible on hover. Keyboard Enter navigates Projects → Areas; clicking the opposite icon returns to Projects. Areas retains 28 independent particles. No captured console errors.
- `git -c core.whitespace=cr-at-eol diff --check`: passed.

## Limits / operation

Research content is currently a static build input, not a live research CRUD database. Edit the canonical file and rebuild with `node site/scripts/build.mjs`; generated SVG and JSON update together. An already-open Projects icon then detects the new artifact through polling. Source-file changes alone do not update the built site. Network polling against a mid-session changed artifact was not separately exercised in the real browser; incremental updates were exercised in the runtime harness.

Current topics are strings without stored IDs. IDs derive from the owning area ID and normalized topic text; reordering preserves them, while renaming a string topic creates a new identity. The adapter also accepts explicit topic objects with persistent `id` and `title`, allowing future editing to preserve identity across renaming without a second topic list.

At very large counts all records remain represented, but their dots necessarily become smaller within a 60px icon; it is not a labeled topic explorer. Physical touch, actual OS reduced-motion switching, large-data frame-rate benchmarks and a full-site regression were not performed. No external dependencies, GitHub push or public deployment.

Preview: http://127.0.0.1:4173/#/projects

## Cluster clarity and cursor gathering refinement

Increased equal core radius from 2.25 to 2.75 and reduced satellite base radius from 0.74 to 0.66 (roughly four times smaller than the core), with more compact satellite footprints. Counts, IDs and colors are unchanged. Broader cursor influence and stronger attraction move whole clusters toward the pointer; hover tightens satellites around their moving core and gently reduces inter-cluster separation. Core collision spacing, bounded travel, slower core inertia and smooth return remain. Expand mode and title layout are untouched. Updated the app cache version.

Validation: nine targeted data/motion tests passed, including a new cursor-gathering and gradual-return check. Build passed (43 routes). Browser verified larger cores, visible cluster gathering, tooltip, dynamic lighting and no console errors; mobile 390×667 retained the 60px icon, all 58 particles and no horizontal overflow. Physical touch and OS reduced-motion switching were not repeated. Changed files: research-atlas adapter, particle-navigation runtime, build cache version, their two test files and this report. No push or deployment.

## Stronger gathering and slower release

Broadened cursor influence and increased core attraction from 0.32 to 0.55, with bounded core travel up to 8px. Increased core collision clearance and clustered separation iterations to retain distinct centers. Satellites continue following their own core with bounded travel. On leave, the last cursor target is retained while attraction decays at 1.6/s; core/satellite position interpolation slows to 1.2/s and 1.8/s respectively, producing a gradual return rather than redirecting toward the icon center. Expand mode's response and release remain unchanged. Cache version advanced to 3.

Changed runtime, build cache version and motion tests. Twelve targeted tests passed, including stronger gathering, center separation, small initial release displacement, sustained short-term inertia and eventual return. Build passed (43 routes). Actual desktop browser verified stronger pointer-directed gathering, separated clusters, gradual return, all 58 particles and no captured errors. Mobile/physical touch and OS reduced-motion switching were not repeated in this refinement. No push/deployment.
