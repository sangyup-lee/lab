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
