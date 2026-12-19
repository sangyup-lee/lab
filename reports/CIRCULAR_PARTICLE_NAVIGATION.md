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
