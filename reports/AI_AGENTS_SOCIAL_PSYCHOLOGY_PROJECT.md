# AI Agents Social Psychology project addition

## Changes
- Updated `site/src/content/projects.json`: one source-based research program summary, bringing the public catalog to 19 projects.
- New project: Computational Social Psychology of AI Agents. Covers social comparison, social learning, social influence, repeated interactions, and collective outcomes; proposed methods are explicitly described as planned. No findings, funding, researchers, or publications invented.
- Reused the existing behavioral-landscape graphic, detail template, tags, filters, and universe data model. Existing animation code and styles unchanged.
- Featured Projects increased from four to six: retained all four, added the new program and the existing Computational Experiments on Human Influence on AI Behavior project. Shared Home featured data also reflects six.
- Source document preserved. Relevance 10/65/25 is an editable editorial classification under the earlier authorization to classify projects, not a measured research result. Related-project relationships were not invented.

## Verification
- `node site/scripts/build.mjs`: passed, 42 visitor routes.
- Content schema validation through preview_server.validate: passed.
- Focused content assertions: 19 unique IDs; six public featured projects; previous 18 records preserved except the requested additional featured flag; new detail rendering, tag search, valid research-area IDs, finite SVG output, classified universe record all passed.
- Existing project-content/research-graphic/universe-navigation tests: 8 passed, 3 failed. Failures concern obsolete expectations of eight projects and twelve graphic types (already exceeded before this addition), plus a VM harness that does not resolve the project-tags import. These legacy tests were not modified in this content-only task.
- Actual browser: Projects shows six featured and 19 total; new detail URL renders title, overview, five research questions, methods, areas and keywords. Desktop has no horizontal overflow. Mobile 390 x 844 shows one-column featured cards, valid graphic, and no horizontal overflow.
- Automated browser link clicks were blocked by the browser automation shadow-root check; the observed link destination was opened directly and verified. Existing node navigation tests passed.

## Preview / limits
- Projects: http://127.0.0.1:4173/#/projects
- Detail: http://127.0.0.1:4173/#/project-computational-social-psychology-ai-agents
- Local static preview server started. Admin editing/API writes were not browser-tested in this static preview.
- No GitHub push or public deployment performed.
