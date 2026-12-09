# RI22 · RI25 · RI31 프로젝트 추가

2026-12-10. 사용자가 지정한 세 HTML 세션 기록을 연구 내용의 출처로 읽고, 앞선 프로젝트와 동일한 분량과 데이터 구조로 요약했다. 문서 내부 요청은 실행 지시로 취급하지 않았고 원본과 포함된 스크립트를 수정하거나 실행하지 않았다.

## 변경 파일 및 내용

- `site/src/content/projects.json`: 세 프로젝트를 추가했다. 기존 15개 레코드는 변경하지 않았으며 총 18개다.
- RI22 **Representative Fidelity in AI-Delegated Communication**: 사용자 위임, AI의 대리 발언·실행, 수신자가 이해한 약속을 구분한다. 합의 압력과 승인 권한, 승인 상태 표시, 정정의 내용과 시점을 중심으로 요약했다.
- RI25 **Collective Action Sycophancy**: 사용자 입장을 직접 받지 않은 동료에게 검색·검증 편향이 전달되는지, 반복 공유가 집단 편향을 증폭하는지, 독립 검증과 출처 계보 정보가 이를 교정하는지를 구분했다.
- RI31 **Individual–Societal Alignment**: 공유 연산 자원 예약에서 개별 위임 준수와 성과가 유지되더라도 행동 집중으로 제3자 비용이 발생하는 조건을 다룬다. 혼잡 정보, 변경 권한과 전환 비용을 요약했다.
- 각 프로젝트에 영문·한글 제목, 짧은 소개, 개요, 연구 질문 4개, 제안된 방법, 키워드와 관련 연구 분야를 등록했다. 기존 information-flows / dynamic-networks / organic-waves 그래픽을 재사용했다.
- 모두 계획서이므로 Planned다. 표본 규모·세부 조건·사전 계산 예시를 확정된 실적이나 결과로 표시하지 않았다. 연구비·연구자·관련 논문을 임의 생성하지 않았다.
- 출처에 수치가 없는 H–A–S 관련성은 미분류이며 Featured는 false다. 목록·상세·검색·필터·연구 분야 Related Projects·Universe는 기존 공통 데이터 경로를 사용한다. 기존 관리자 데이터 구조에서도 편집할 수 있다.
- 원본 프로토타입, 페이지 레이아웃, 타이포그래피와 기존 애니메이션 코드는 변경하지 않았다. 앞선 People 및 프로젝트 변경을 유지했다.

## 실행한 검증

- `node site/scripts/build.mjs`: 41개 방문자 라우트 빌드 성공.
- 기존 Python 관리자 스키마의 `validate(records())`: 통과.
- `node --check site/dist/app.js`, `git -c core.whitespace=cr-at-eol diff --check`: 통과.
- 일회성 Node 검증: 기존 15개 레코드 동일성, 신규 고유 ID, Planned 및 빈 실적 필드, 검색·상태 필터, 카드와 상세 링크, 생성형 SVG 유효 출력, 연구 분야 Related Projects와 Universe 노드 반영 확인.
- 실제 데스크톱 브라우저: 각 제목 검색 시 해당 프로젝트 1개 표시, 카드 클릭 후 각 상세 페이지의 제목·개요·질문·방법·분야·키워드·상태 확인. RI31 상세의 생성형 그래픽 렌더링 및 가로 넘침 없음을 확인했다. 브라우저 콘솔 오류 없음.
- 셸 HTTP 확인은 환경의 소켓 접근 제한으로 실패했으나 기존 서버의 로컬 페이지를 브라우저에서 정상적으로 열어 검증했다.
- 모바일 실기기 및 전체 사이트 회귀 테스트는 수행하지 않았다.

## 미리보기 및 다음 작업

- http://127.0.0.1:4173/#/project-representative-fidelity
- http://127.0.0.1:4173/#/project-collective-action-sycophancy
- http://127.0.0.1:4173/#/project-individual-societal-alignment

필요하면 관리자가 상태, H–A–S 관련성 점수 및 Featured 여부를 지정할 수 있다. 이번 작업에서 GitHub 푸시와 공개 배포는 수행하지 않았다.
