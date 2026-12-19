# Circular Particle Navigation

- Added shared `site/scripts/circular-particle-navigation.mjs` component with expand/converge modes and 28 deterministic multicolor SVG particles per icon.
- Added `site/src/styles/circular-particle-navigation.css`: 60px circle, 1px border, 12px label, 350ms individual particle transitions plus up to 24ms stagger; hover/focus/active states and reduced-motion override.
- Updated Research and Projects templates and build integration. Removed the earlier grid-arrow shortcut and its styles. Existing research stylesheet restored to HEAD. No changes to main animation code, content, or existing template markup apart from the navigation slots.
- Positioned consistently at Hero bottom right; on screens at or below 1100px, navigation flows below the Hero content to avoid overlap. This reserves additional vertical space on smaller screens while retaining animation dimensions.

Checks: build passed (43 routes); component checks passed for both routes, 28 particles and initial/hover circles within the border. Template comparison with HEAD passed after removing navigation slots. Browser confirmed 60px circles, labels, expand/converge hover transforms, and keyboard Enter navigation in both directions. Desktop text/icon bounding boxes did not overlap; mobile 390 x 844 showed no horizontal overflow and used normal flow. Reduced-motion CSS verified in source; OS preference and physical touchscreen were not toggled/tested. Full-site regression not rerun.

Preview: http://127.0.0.1:4173/#/research and http://127.0.0.1:4173/#/projects
No GitHub push or public deployment performed.
