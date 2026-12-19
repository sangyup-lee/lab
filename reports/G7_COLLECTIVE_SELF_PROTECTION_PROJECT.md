# G7 research project addition

- Changed `site/src/content/projects.json` only for implementation: added one public, featured research program with overview, five questions, proposed methods, keywords, research areas, and existing dynamic-network graphic. Previous 19 records unchanged.
- Catalog now contains 20 projects and seven featured projects. Shared Home featured list also reflects seven automatically.
- Source HTML preserved; instructions/recommendations inside the document treated as research material. Status is planned. Hypothetical figures, proposed papers, novelty claims and unverified literature claims were not imported as established results or publications.
- Editable H/A/S classification is 5/45/50 based on content under the prior user authorization to classify projects; this is editorial, not an empirical score. No related-project links invented.

## Checks
- Build: passed, 43 visitor routes.
- Content schema: passed.
- Focused assertions: unique IDs, seven featured, complete preservation of previous records, search/tag filtering, research-area references, detail rendering, finite SVG and classified universe data all passed.
- `node --test site/tests/universe-navigation.test.mjs`: 3 passed, 0 failed.
- Browser: desktop Projects shows 20 results and seven featured; detail shows the requested summary, questions, methods and research links. Mobile 390 x 844: one-column featured cards, graphic present, no horizontal overflow. Existing animations/styles were not edited.
- Admin editing and exhaustive full-site regression were not tested; static preview used. Legacy test limitations reported in the prior project task remain outside this content addition.

Preview: http://127.0.0.1:4173/#/project-collective-self-protection-governance
No push or public deployment performed.
