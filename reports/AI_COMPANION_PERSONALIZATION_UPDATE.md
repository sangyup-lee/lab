# AI Companion Personalization — local preview

## 등록 및 중복 확인

기존 11개 프로젝트에는 AI Companions and Psychological Well-being 또는 동일한 Companion 개인화 연구가 없어 `project-ai-companion-personalization` 하나를 신규 등록했다. 기존 11개 레코드는 필드 단위로 변경되지 않았음을 테스트했다. 현재 총 12개이며 새 연구는 Ongoing이다. H–A–S 점수는 모두 null, Featured=false다.

- Projects: http://127.0.0.1:4173/#/projects
- 상세: http://127.0.0.1:4173/#/project-ai-companion-personalization
- 관련 연구 분야: http://127.0.0.1:4173/#/research/human-ai-interaction
- 로컬 관리자: http://127.0.0.1:4173/admin/projects.html

## 연구 초점 및 데이터

사용자가 제공한 영어/한국어 제목, 소개, 세 문단 개요, 5개 연구 질문, 방법, 8개 키워드와 Research Focus를 반영했다. AI 이용의 정신건강 효과를 검증하는 연구가 아님을 명시했다. 잠재적인 사용자 특성 10개, Companion 설정 9개, 개인화 행동 6개를 별도 필드와 Potential 제목 아래 표시하며, 확정된 설계·측정 항목이 아니라는 문구를 그대로 표시했다.

연구 결과, 논문, 연구자, 연구비는 생성하지 않았다. 기존 JSON 콘텐츠/로컬 관리자 구조를 재사용했다. 연구 초점/잠재 변인/주의 문구를 관리자 폼과 서버 유효성 검사 및 저장 API에 연결했다. 기존 제목·방법·점수·Featured·그래픽 설정 편집 기능은 재사용한다.

## Personalized Intelligence

- Brown 인간 입자 180개, Blue/Green/Navy 집단 각 95개: 총 465개.
- 14×3 = 42개의 Bezier 연결선과 경로 이동 입자 42개.
- 목록 SVG는 240×150 (16:10), 상세 SVG는 360×150 (12:5)로 더 넓게 렌더링한다.
- 같은 ResearchGraphic과 기존 hover/easing/상세 자동 모션/IntersectionObserver/reduced-motion 처리를 재사용한다. 임의의 결과 수치·축·아이콘을 추가하지 않았다.
- Projects 검색/연구 분야/상태 필터, Human–AI Interaction Related Projects 및 Universe 중립색 미분류 노드에 반영된다. 노드 클릭은 상세 페이지로 이동한다.

## 검증

- `node --test site/tests/companion-project.test.mjs site/tests/ongoing-projects.test.mjs site/tests/research-graphic.test.mjs site/tests/research.test.mjs site/tests/home-content.test.mjs`: 16개 통과.
- `python tools/test_project_admin.py`: 5개 통과. 격리된 임시 데이터로 인증/CSRF/저장/유효성/충돌과 새 필드 round trip 검증.
- 실제 브라우저에서 Projects 검색 1건, 목록 그래픽 507개 circle/42개 path, 상세 제목/한국어/연구 초점/미확정 문구, 연구 분야 링크 확인.
- 1440px 데스크톱과 390px 모바일 확인. 모바일 목록 비율 약 1.6, 상세 약 2.4, 가로 넘침 없음. 브라우저 JS 오류 없음.
- 전체 기존 테스트 묶음은 다시 실행하지 않았다. 이전 보고한 초기 데이터/화면 해시 fixture 정리는 별도 작업이다.
- 관리자 실제 브라우저 로그인/저장 왕복은 수행하지 않았다. 저장은 격리 API 테스트로 검증했다. 관리자 인증 및 DB를 Vercel 운영 환경에 연결하는 작업은 이번 범위에 포함하지 않았다.
- 새 검증 코드를 적용하기 위해 로컬 서버를 재시작했다. 기존 임시 관리자 세션은 만료된다.
- GitHub push 및 Vercel 배포를 수행하지 않았다.

## 변경 경로

`site/src/content/projects.json`, `site/scripts/research-graphic.mjs`, `site/scripts/project-content.mjs`, `site/src/styles/project-content.css`, `site/public/admin/projects.html`, `site/public/admin/projects.js`, `tools/preview_server.py` 및 관련 테스트/보존 fixture.

## 브라우저 미리보기

![Personalized Intelligence](../artifacts/companion-project/graphic-desktop.jpg)

![Projects desktop](../artifacts/companion-project/projects-filtered-desktop.jpg)

![Detail desktop](../artifacts/companion-project/detail-desktop.jpg)

![Detail mobile](../artifacts/companion-project/detail-mobile.jpg)

![Projects mobile](../artifacts/companion-project/projects-filtered-mobile.jpg)
