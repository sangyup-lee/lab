# AI Agent Societies project tag

- Added AI Agent Societies & Collective Behavior to the shared project-tag definitions and legacy research-area mapping in `site/scripts/project-tags.mjs`.
- Appended the tag to the same five linked projects in `site/src/content/projects.json`, preserving all existing tags and other fields.
- Updated the server allowlist in `tools/preview_server.py` to support all eight tags. Existing admin checkbox options use the shared definitions automatically.
- No styles, layouts, graphics, or animation algorithms edited.

Verification: build passed (43 routes); targeted data comparison passed; eight-tag validation accepted and duplicate/unknown tags rejected; shared filter predicate returns five projects. Actual browser selection returns 5 results and synchronizes the tag button pressed state. Desktop and mobile 390 x 844 have no horizontal overflow. Admin save via browser and full-site regression were not rerun.

Preview: http://127.0.0.1:4173/#/projects
No GitHub push or public deployment performed.
