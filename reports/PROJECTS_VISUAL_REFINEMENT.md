# Projects 시각 디자인 개선

## All Research Projects 정렬 보정 — 2026-12-08

`site/src/styles/project-content.css`의 Featured 기준선 규칙을 All Research Projects의 목록 그리드에도 공유했다. 같은 행의 이미지·영역·제목·요약·키워드·Explore·Locate를 subgrid로 정렬하며 검색으로 숨겨진 카드는 배치에서 제외한다. 모바일의 자연스러운 단일 열 흐름은 유지한다. 콘텐츠·그래픽·애니메이션·필터 로직은 변경하지 않았다.

검증: 빌드 성공. 1440px 실제 브라우저에서 전체 8개 카드의 4행 모두 7개 요소의 좌우 top 차이 0px 확인. sycophancy 검색 결과 4개에서도 정렬 유지, music 단일 결과는 카드 너비613.30px 유지 확인. 390px에서는 8개 모두 이미지 높이206.87px·1열·가로 넘침 없음 확인. 기본 목록과 검색 후 재배치를 브라우저에서 검증했으며 별도 자동 테스트 추가/전체 테스트 재실행은 하지 않았다. subgrid 미지원 구형 브라우저의 본문별 기준선 공유는 미지원이다. 공개 배포는 수행하지 않았다.

## Featured Projects 정렬 보정 — 2026-12-08

두 번째 카드에 원래 Home 스타일의 margin-top:70px이 상속되어 첫 번째 이미지보다 아래에서 시작하는 것을 실제 브라우저에서 확인했다. `site/src/styles/project-content.css`의 Featured 전용 규칙으로 카드 여백과 행 배치를 초기화하고, 데스크톱에서 CSS subgrid로 이미지·영역·제목·요약·키워드·Explore·Locate의 기준선을 행별로 공유한다. 모바일에서는 기존 단일 열 흐름을 유지한다. 콘텐츠·이미지·애니메이션·다른 페이지는 변경하지 않았다.

검증: 빌드 성공. 1440px 실제 브라우저에서 첫 두 이미지의 top=98.21px, height=383.31px로 일치하며 제목·요약·키워드·링크의 top 값도 각각 일치했다. 두 번째 행 역시 일치했다. 390px에서는 카드 4개 모두 이미지 약331×206.87px, 상단 여백 0px, 1열 및 가로 넘침 없음 확인. 스크린샷은 작업 대화에 제공했다. 이번 CSS 변경에는 별도 자동 테스트를 추가하거나 전체 테스트를 재실행하지 않았다. subgrid 미지원 구형 브라우저는 이미지 시작선 보정과 일반 카드 배치는 적용되며 본문 행별 정렬은 미지원이다. 공개 배포는 수행하지 않았다.

2026-12-08 · 로컬 비공개 미리보기

## 후속 공개 상태 변경 — 2026-12-08

사용자의 명시적 요청으로 나머지 Draft 5개의 visibility만 published로 변경했다. 현재 전체 8개가 로컬 방문자 목록과 상세 페이지에 표시된다. 아래의 Draft 관련 설명은 시각 개선 작업 완료 당시 기록이다. 변경 전 데이터는 `reports/baseline/projects-before-publication-20261208.json`에 보존했다. 내용·이미지·점수·Featured 설정은 그대로다. 새 5개는 관련성 점수가 없으므로 Universe에서는 Unclassified로 유지한다.

변경 파일: `site/src/content/projects.json`과 공개 상태에 의존하던 테스트 4개(`project-content.test.mjs`, `research-graphic.test.mjs`, `runtime.test.mjs`, `tools/test_project_admin.py`). 초안 제외 검증은 격리된 fixture/합성 데이터로 계속 수행한다. 빌드 성공, Node 테스트 61개와 관리자 API 테스트 4개 통과. 실제 브라우저에서 8 results 및 새 프로젝트 상세 페이지 확인. 인터넷 공개 배포는 수행하지 않았다.

## 구현 결과

Projects의 Featured/All Research Projects와 상세 페이지에 재사용 가능한 `ResearchGraphic`을 적용했다. SVG viewBox는 240 × 150이며 16:10 비율로 확대된다. 배경은 #F2F2ED, 프로젝트 제목은 #435C7A다. 데스크톱 목록은 2열, 760px 이하에서는 1열이다. 영역·제목·기존 요약·키워드·Explore Project 순서로 표시하며 외곽 카드 장식은 제거했다.

| 프로젝트 | 그래픽 유형 | 기본 밀도 |
| --- | --- | --- |
| AI Sycophancy in Human–AI Interaction | Brown/Blue Golden Angle 입자 집단 | 160개 |
| Action Sycophancy and AI Autonomy | Blue/Navy 다층 타원 궤도 | 25개 + 중심 노드 |
| AI Goal Pursuit, Alignment, and Deceptive Behavior | H–A–S 교차 Bezier 궤적 | 38개 |
| Multi-Agent Communication and Emergent Social Phenomena | Blue/Sage 근거리 네트워크 | 70개 노드 |
| AI Trust and Health Information | Brown/Blue 유기적 파동 | 30개 |
| AI-Assisted Journalism | Brown/Blue 직물형 정보 흐름 | 48개 |
| AI-Generated Music | H–A–S 사인 패턴 수직 막대 | 45개 |
| Investor Communication | Sage 막대 + Navy 선 | 30개 막대 |

위 명칭은 그래픽 매핑 설명이다. 기존 프로젝트의 실제 제목과 본문은 변경하지 않았다. 금융 그래픽은 실제 관측 결과가 아닌 개념적 패턴이다. 그래픽 내부에는 텍스트·아이콘·사진을 넣지 않는다.

## 동작과 데이터

- 동일 type/seed/colors/density는 동일한 기본 그래픽을 생성한다. 목록과 상세는 동일 설정을 공유한다.
- 목록은 포인터 또는 키보드 초점에만 반응하고, 해제하면 서서히 기본 형태로 돌아간다. 상세 그래픽은 느리게 움직인다.
- IntersectionObserver, 문서 visibility, prefers-reduced-motion에 따라 연산을 중지하거나 정적 그래픽을 표시한다. 라우트 변경 시 리스너와 RAF를 정리한다.
- 원본 이미지와 프로젝트 데이터는 보존했다. 관리자가 그래픽 또는 기존 이미지를 선택할 수 있다.
- 기존 공개 3개와 비공개 Draft 5개의 상태를 유지했다. 비공개 후보를 방문자 목록에 추가하지 않았다.
- Interactive Research Universe의 좌표/회전/거리/포인터/드래그 알고리즘을 변경하지 않았다. 카드 렌더링만 공통 그래픽 컴포넌트에 연결했다. Home 등 다른 페이지는 기존 이미지와 모션을 유지한다.

## 관리자와 접근 방법

- 방문자: http://127.0.0.1:4173/#/projects
- 편집기: http://127.0.0.1:4173/admin/projects.html
- 전체 8종 검토: http://127.0.0.1:4173/admin/graphics.html (로그인 필요)

편집기에서 graphicType, graphicColors, graphicSeed, graphicDensity, graphicMotion, graphicAnimationSpeed와 표시 매체를 변경하고 정적 미리보기를 확인할 수 있다. 저장 시 서버가 유형·HEX 색상·숫자 범위·불리언을 검사한다. 저장한 값은 공통 프로젝트 데이터에 기록되고 방문자 화면에 반영된다. 임시 로그인 비밀번호는 서버 프로세스에만 존재하며 소스에 넣지 않았다.

## 검증 결과

- `cd site; npm test`: 61개 통과, 실패 0개. 그래픽 형태별 개수/색/비율, seed 재현, 기본 형태 복귀, reduced motion, 화면 밖 중단, cleanup, 원문 및 이미지 보존, 공개 데이터 제외 정책, 필터·검색·상세·Universe 회귀 포함.
- `python -m unittest tools.test_project_admin`: 4개 통과. 격리된 임시 데이터에서 인증/저장/초안 제외 및 잘못된 그래픽 설정 거부 확인.
- 빌드 성공. 승인 프로토타입 SHA-256 유지: `3bd866e1cd5eb4169176835e72268a936020ec796e4842972d5d98d88451ac1b`.
- 실제 데스크톱 브라우저에서 Projects 목록, 검색 결과, 음악 프로젝트 상세, 관리자 8종 갤러리와 저장 성공을 확인했다. 카드 2열·16:10·제목 색상·가로 넘침 없음 확인. 브라우저 오류 로그 0개.
- 데스크톱 목록·상세·전체 8종 갤러리 스크린샷은 작업 대화의 브라우저 결과에 제공했다. 별도의 스크린샷 파일로 저장하지 않았다.

## 제약 및 남은 확인

모바일 1열 CSS와 반응형 SVG는 구현했다. 그러나 현재 브라우저의 viewport override를 390 × 844로 요청해도 실제 innerWidth가 1440으로 유지되었다. 따라서 실제 모바일 레이아웃 스크린샷 및 터치 기기 검증은 완료로 표시하지 않는다. 실제 휴대전화 또는 크기 변경 가능한 브라우저에서 추가 확인이 필요하다. 실기기 성능과 스크린리더 전체 탐색 역시 미검증이다.

Sites용 정적 빌드를 유지하지만 이번 변경은 로컬 미리보기에서만 검증했다. Sites 업로드·배포·공개 설정 변경은 수행하지 않았다. 로컬 Python 인증/쓰기 API는 Sites 운영 DB/identity 연동을 대신하지 않는다. 이미지 권리는 여전히 별도 확인 사항이다.

## 주요 변경 파일

- `site/scripts/research-graphic.mjs`: seeded SVG 생성 및 ResearchGraphic.
- `site/src/ui/research-graphics.js`: 조건부 애니메이션 수명 관리.
- `site/scripts/project-content.mjs`, `site/scripts/build.mjs`: 목록·상세·번들 연결.
- `site/src/motion/research-universe.js`, `site/src/router.js`: 카드 및 수명 연결.
- `site/src/styles/project-content.css`: Projects/상세 한정 editorial 스타일.
- `site/src/content/projects.json`: 그래픽 설정만 추가.
- `site/public/admin/projects.html`, `projects.js`, `graphics.html`: 편집·미리보기.
- `tools/preview_server.py`: 서버 설정 검증.
- `site/tests/research-graphic.test.mjs`, `fixtures/pre-project-graphics.json`, `project-content.test.mjs`, `runtime.test.mjs`, `tools/test_project_admin.py`: 검증 및 변경 전 데이터 보존 비교.

다음 단계는 실제 모바일 검토 후 필요한 레이아웃 보정, 이후 별도 승인된 Sites 운영 인증·DB 연결이다.
