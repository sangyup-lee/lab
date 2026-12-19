# AI Agent Societies & Collective Behavior

## Changes
- `site/src/content/research.json`: added the approved area as Research Area 05 in Pillar I; Computational Communication and Computational Social Science now numbered 06 and 07. IDs, URLs and existing descriptions preserved.
- `site/src/content/projects.json`: appended the new researchAreaId to five projects, preserving existing classifications and all other fields: Multi-Agent Communication and Emergent Social Phenomena; Collective Action Sycophancy; Individual–Societal Alignment; Computational Social Psychology of AI Agents; Collective Self-Protection, Social Responsibility, and Governance in AI Agent Societies.
- `site/scripts/research-area-graphic.mjs`: added a conceptual three-community network using the existing palette, graphic wrapper and animation lifecycle. Existing six scene outputs are unchanged. No Hero, stylesheet or existing motion code changed.
- Shared Research data automatically adds the area to the Home Research Areas list and existing admin research-area choices. Project tags remain the separate existing taxonomy.

## Checks
- Build passed: 43 visitor routes.
- Server content schema passed.
- Focused assertions passed: seven areas, five in Pillar I, five bidirectional project links, all earlier project fields preserved except the appended area ID, existing area descriptions preserved, filter matching, finite and bounded new graphic.
- Compared existing six graphic algorithms against HEAD at three time samples: identical outputs.
- Browser verified: new area under Pillar I with five related links; desktop and mobile 390 x 844 show the existing responsive layout without horizontal overflow; new graphic animated state enabled. Mobile graphic and description visually checked.
- Full-site regression, admin writes and all accessibility/motion lifecycle permutations were not rerun. Existing lifecycle reused.
- No GitHub push or public deployment.

Preview: http://127.0.0.1:4173/#/research/ai-agent-societies-collective-behavior
