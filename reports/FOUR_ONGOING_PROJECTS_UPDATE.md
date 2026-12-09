# Four Ongoing Research Topics — local preview

## 반영 결과

기존 8개 중 7개 레코드는 그대로 보존했다. 기만행위 연구는 기존 `project-ai-goal-pursuit-alignment-deception`를 재사용하고 제공된 제목/한국어 제목/소개/질문/방법/연구 분야/키워드/진행 상태/그래픽을 반영했다. 이전 제목은 `previousTitles`에 보존했다. 기존 ID, URL, H–A–S 점수, Featured 및 관련 프로젝트 설정은 유지했다.

다른 세 연구는 새 공개 방문자 레코드로 추가해 총 11개가 되었다. 네 주제 모두 Ongoing이며 실제 연구 결과, 연구자, 연구비, 논문을 만들지 않았다. 신규 3개 점수는 null이며 Featured=false로 유지했다.

| 연구 | 처리 | 로컬 상세 페이지 |
|---|---|---|
| AI Confidence and User Verification Behavior | 신규 | http://127.0.0.1:4173/#/project-ai-confidence-verification |
| Digital Phenotyping, Mental Health, and Social Capital | 신규 | http://127.0.0.1:4173/#/project-digital-phenotyping-mental-health |
| Trust in AI-Generated Investment Information | 신규, Investor Communication과 별개 | http://127.0.0.1:4173/#/project-ai-investment-information-trust |
| Deceptive Behavior in Agentic AI | 기존 연구 보완 | http://127.0.0.1:4173/#/project-ai-goal-pursuit-alignment-deception |

## 그래픽 및 연동

- Signals of Confidence: 24개 곡선과 Brown 입자 85개.
- Digital Behavioral Landscape: 60×23 = 1,380개 포인트.
- Intelligence, Trust, and Market Dynamics: 막대 52개, 곡선 14개, Brown 입자 42개. 수치 축 없음.
- Divergent Behavioral Pathways: 32개 분기 경로, 그중 Brown 점선 7개, 중앙 노드 및 경로 이동 입자.
- 기존 ResearchGraphic의 hover/easing, reduced-motion, 화면 밖 중단, 16:10 비율을 그대로 사용한다.
- Projects 목록/검색/연구 분야/진행 상태 필터, 상세 페이지, Research Related Projects와 동일 데이터를 공유한다.
- Universe에 신규 세 노드 추가; 미입력 관련성은 중립색 미분류로 유지한다. 이번 네 주제의 노드 클릭은 상세 페이지로 이동하며 다른 기존 노드의 선택 인터랙션은 유지한다.
- 관리자 한국어 제목 필드, 서버 유효성 검사, 새 그래픽 선택 및 저장 기능을 추가했다. 기존 다른 편집 필드를 재사용한다.

## 검증

- `node --test site/tests/ongoing-projects.test.mjs site/tests/research-graphic.test.mjs site/tests/research.test.mjs`: 9개 통과.
- `python tools/test_project_admin.py`: 격리된 localhost API 인증/CSRF/저장/충돌/유효성 검사 포함 5개 통과. 실데이터를 테스트로 덮어쓰지 않았다.
- 실제 브라우저: Projects 11개 목록, AI Confidence 검색 1건, 네 상세 페이지의 제목/한국어/그래픽, Research 링크를 확인했다.
- 1440px 데스크톱 및 390px 모바일에서 상세 4개 가로 넘침 없음, 그래픽 비율 약 1.6 확인. Projects 모바일 넘침 없음. 브라우저 JS 오류 없음.
- 전체 기존 테스트 묶음은 이번 단계에서 다시 실행하지 않았다. 이전에 보고한 오래된 8개 프로젝트 수/초기 점수/Home 해시 기준 테스트는 새 데이터와 맞지 않아 별도 정리가 필요하다.
- 관리자 실제 브라우저 로그인/저장 왕복은 수행하지 않았고, 격리 API 테스트로 검증했다. 기존 임시 관리자 세션은 로컬 서버 재시작으로 만료되었다.
- Vercel 관리자 인증/DB 연동은 기존과 동일하게 미구현이다. 기존 Python 로컬 편집 API만 사용한다.
- GitHub push 및 Vercel 배포는 수행하지 않았다. main 푸시는 자동 배포로 이어지므로 다음 승인 이후 진행한다.

## 변경 파일

`site/src/content/projects.json`, `site/scripts/research-graphic.mjs`, `site/scripts/project-content.mjs`, `site/src/motion/research-universe.js`, `site/src/styles/project-content.css`, `site/public/admin/projects.html`, `site/public/admin/projects.js`, `tools/preview_server.py`, 관련 Node/Python 테스트와 보존 fixture.

## 브라우저 미리보기

![Projects desktop](../artifacts/ongoing-projects/projects-desktop.jpg)

![Confidence project](../artifacts/ongoing-projects/confidence-desktop.jpg)

![Digital phenotyping project](../artifacts/ongoing-projects/phenotyping-desktop.jpg)

![Investment trust project](../artifacts/ongoing-projects/investment-desktop.jpg)

![Deception project](../artifacts/ongoing-projects/deception-desktop.jpg)

![Deception mobile](../artifacts/ongoing-projects/deception-mobile.jpg)
