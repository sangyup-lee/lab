# Circular Particle Navigation

- Added shared `site/scripts/circular-particle-navigation.mjs` component with expand/converge modes and 28 deterministic multicolor SVG particles per icon.
- Added `site/src/styles/circular-particle-navigation.css`: 60px circle, 1px border, 12px label, 350ms individual particle transitions plus up to 24ms stagger; hover/focus/active states and reduced-motion override.
- Updated Research and Projects templates and build integration. Removed the earlier grid-arrow shortcut and its styles. Existing research stylesheet restored to HEAD. No changes to main animation code, content, or existing template markup apart from the navigation slots.
- Positioned consistently at Hero bottom right; on screens at or below 1100px, navigation flows below the Hero content to avoid overlap. This reserves additional vertical space on smaller screens while retaining animation dimensions.

Checks: build passed (43 routes); component checks passed for both routes, 28 particles and initial/hover circles within the border. Template comparison with HEAD passed after removing navigation slots. Browser confirmed 60px circles, labels, expand/converge hover transforms, and keyboard Enter navigation in both directions. Desktop text/icon bounding boxes did not overlap; mobile 390 x 844 showed no horizontal overflow and used normal flow. Reduced-motion CSS verified in source; OS preference and physical touchscreen were not toggled/tested. Full-site regression not rerun.

Preview: http://127.0.0.1:4173/#/research and http://127.0.0.1:4173/#/projects
No GitHub push or public deployment performed.


## First-screen placement update
Moved navigation slots immediately after the Hero headers for narrow-screen flow. Desktop positioning now uses a viewport-height-aware top offset, capped at 420px, so both icons are fully visible on initial entry. Mobile keeps the navigation below the introduction and before the main animation without overlap. Changed Areas to Research Areas and widened the label container; circle remains 60px.

Build passed. Browser verified both complete icons inside the first viewport at default desktop 720px height and mobile 390 x 667, no horizontal overflow, and both keyboard navigation routes. Projects mobile canvas remains 310px tall. Main animation source and sizing styles unchanged. Broader full-site regression was not rerun. No push or public deployment performed for this update.


## Title-side placement update
Moved both particle links into shared flex rows beside their respective H1 titles. Responsive spacing is 24–64px, with the circle and existing label preserved. Removed the previous viewport-positioned slots. Mobile Research Areas wraps within its available title width while the icon remains on the right; font sizes were not changed.

Build and whitespace checks passed. Actual browser: desktop gap approximately 58px, mobile 390 x 667 gap 24px; both icons visible in the initial viewport with no horizontal overflow. Both keyboard navigation directions verified. Main animation code and sizing styles unchanged. No push or deployment performed for this update.


## Tooltip wording update
Changed the two labels to Explore Research Projects / Explore Research Areas, hidden at rest and shown on hover or keyboard focus. Tooltips use nowrap and max-content width. Kept the original label slot height so icon placement and Hero geometry do not shift. Accessible link names match the tooltip wording. Build CSS cache version updated.

Build and whitespace checks passed. Particle SVG output compared against HEAD is identical in both modes. Browser verified hidden/hover-visible/leave-hidden behavior, exact wording, one-line text, automatically differing widths (about 162px / 149px), keyboard focus visibility, both navigation routes, and mobile 390 x 667 without horizontal overflow. Main animations unchanged. Full-site regression and physical touch not rerun. No push/deployment performed for this update.


## Circle/title alignment correction
Removed the invisible tooltip label from normal layout flow and positioned it beneath the relatively positioned link. Flex alignment now centers the 60px circle itself against the H1 rather than the circle-plus-tooltip block, correcting an approximately 12px upward offset. Spacing, particle SVG and animations unchanged. CSS cache version advanced.

Build and whitespace checks passed. Browser measurements: circle and H1 box centers differ by less than 0.01px on both pages, at desktop and mobile 390 x 667. Mobile has no horizontal overflow; navigation verified. Full-site regression not rerun. No push/deployment for this correction.


## Borderless Particle Navigation
Removed the disc border and default fill. Hover now uses exactly rgba(67,92,122,0.035) with a 300ms background transition. Replaced the old 1px border with transparent internal spacing so the 60px outer size and SVG content dimensions stay unchanged. Existing organic multicolor particle layouts, transform transitions, tooltips, link destinations, focus indicator and corrected title alignment preserved. No other page content changed.

Build and whitespace checks passed. Actual browser verified transparent idle background, zero border, exact hover RGBA, 0.3s transition, visible hover tooltip, 60px size, Projects navigation and keyboard focus indicator. Main animation code unchanged; full-site regression and physical touch not rerun. No push/deployment for this update.


## Tooltip navigation arrow
Appended a decorative diagonal arrow (↗) after the existing tooltip text in both modes. Accessible names, tooltip visibility/nowrap/auto-width, icon graphics and destinations unchanged. Build and two-mode output checks passed; browser visual checks were not rerun for this text-only change. No push/deployment.


## Right-side tooltip placement
Moved the shared tooltip to 10px right of the 60px disc, vertically centered. Narrow screens (600px or less) retain below-icon placement to avoid clipping while keeping a single line and the existing icon position. Wording, arrow, graphics and link targets unchanged. Build passed; browser measurements confirm 10px gap and center difference under 0.01px. Mobile 390 x 667 has no horizontal overflow. No push/deployment.


## Option 04 Particle Shadows
Removed the Hover disc background entirely. Each SVG circle now has size-dependent CSS drop-shadow parameters: Navy alpha 0.12–0.18, blur 3–4.2px, X offset 1–1.6px, Y offset 2–2.8px. Transparent shadows at rest transition with particle movement over 350ms (existing stagger preserved). Disc and SVG overflow allow shadows to render without clipping; no whole-icon box-shadow or glow. Existing reduced-motion, focus, tooltip and routing behavior retained.

Build/whitespace checks passed. Compared both component modes against HEAD: 28 particles, coordinates, radii, fill, opacity and movement variables identical. Browser verified transparent background at rest and Hover, independent per-circle shadows and movement, visible overflow, tooltip text, focus indicator and navigation in both directions. The stale Hover background rule found during inspection was removed and rechecked. Physical touch and full-site regression not rerun. No push/deployment.


## Interactive Depth & Dynamic Lighting
Added `site/src/motion/particle-navigation.js`, mounted and disposed through the existing router. Shared SVG component retains its 28 original particles, base radii, palette and positions. A single requestAnimationFrame loop adds independent ambient phases, local cursor repulsion/attraction, depth-scaled parallax and up to 22% foreground enlargement. Frame-rate-independent interpolation smooths cursor, particle and shadow changes; local separation and radial/movement limits constrain crowding and displacement. Every particle casts its own shadow away from the cursor, with 1–4px offsets, 2–6px blur and 0.15–0.25 target alpha during interaction. Background stays transparent.

IntersectionObserver suspends offscreen work; document visibility and reduced-motion changes cancel RAF. Routing disposes observers and event handlers. Touch pointer movement does not intercept native link navigation; keyboard focus retains the visual interaction and existing focus indicator. No external dependencies. Existing Hero animation files, page content, CSS sizing and title-side layout untouched. Build integration includes new runtime and cache version.

Validation:
- Build: 43 routes, passed. Whitespace check passed.
- `node --test site/tests/particle-navigation.test.mjs site/tests/universe-navigation.test.mjs`: model/lifecycle tests and existing node-navigation tests passed (6 total).
- Automated tests cover both modes, finite center/edge calculations, bounded geometry and enlargement, differing ambient positions, shadow direction, spacing, pointer response, return to zero shadow, offscreen/document-hidden/reduced-motion suspension, touch ignoring, listener cleanup and restoration on disposal.
- Actual browser: both modes initialized; top-left and bottom-right cursor positions produce opposite smoothly changing shadow vectors; depth changes particle radius; background remains transparent; leaving clears shadow alpha. Original 60px disc and title center alignment verified. Scrolling icon offscreen leaves particle markup unchanged. Both navigation directions work; mobile 390 x 667 has no horizontal overflow. No captured browser errors.
- Physical touch, actual OS reduced-motion switching and full-site performance benchmarks not performed; lifecycle settings tested with a controlled runtime harness.
- No GitHub push or public deployment for this update.


## Core & Satellite Particle Cluster (Projects page only)
Changed the Explore Research Areas destination icon to three asymmetrically placed cores with nine satellites each (30 particles total). Cores use Brown #926B5B, Blue #648CB8 and Green #64766A, with subtle satellite tints/opacity and core/satellite radius ratios 2.5–3.5. No connecting lines. The 60px disc, layout, transparent background, tooltip and destination are unchanged.

The clustered mode has slow core drift and higher positional inertia; satellites follow their actual core position with independent non-orbital ambient offsets. Hover converges each satellite toward its own core with localized cursor response. Shared collision/boundary handling prevents core collision. Core virtual depth and shadows are larger/softer than satellite shadows. Existing offscreen/reduced-motion/router cleanup reused. Explore Research Projects on Research Areas remains the original independent field: full component markup and motion targets were compared against HEAD and are unchanged.

Build and whitespace checks passed. Four particle model/runtime tests plus three navigation tests passed (7 total), covering 3 cores/27 satellites, size ratios, spacing, core separation, satellite group radius, larger core shadows and clustered runtime initialization/disposal. Browser verified both structures, dynamic shadow/radius updates, original tooltip and navigation, mobile 390 x 667 at 60px with no overflow, and no captured console errors. Physical touch and OS reduced-motion switching were not rerun. No GitHub push/deployment.
