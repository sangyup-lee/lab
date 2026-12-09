# Projects 그래픽 다양화 · 연구 분야 필터 · 노드 분류

2026-12-10. 사용자 요청에 따라 Projects 페이지와 해당 프로젝트 데이터만 조정했다. 원본 프로토타입과 기존 Hero의 크기·회전·포인터 반응은 변경하지 않았다.

## 변경 파일

- `site/src/content/projects.json`: Goal Pressure & Instrumental Harm의 그래픽을 궤도형(21개), Representative Fidelity의 그래픽을 두 입자 집단형(180개)으로 변경했다. 기본 2열에서 바로 옆 카드와 구조가 구별되도록 기존 생성형 그래픽을 재사용했다. 나머지 그래픽과 프로젝트 순서·내용·대표 여부는 유지했다.
- `site/src/pages/projects.html`: 예전 all/ai/css 버튼을 현재 6개 Research Areas 및 All areas로 교체했다.
- `site/scripts/build.mjs`: Research 데이터에서 분야 버튼을 생성한다. 드롭다운과 동일한 출처를 사용한다.
- `site/src/motion/research-universe.js`: 분야 버튼과 Research Area 드롭다운이 같은 필터 상태를 사용하도록 연결했다. 기존 검색·Pillar·H–A–S·상태·Featured 필터와 함께 적용되며 Clear filters로 초기화된다. 도형·회전·선택·마우스 알고리즘은 유지했다.

## 새로 분류한 노드

다음 점수는 사용자가 위임한 연구 내용 기반의 편집용 관련성 판단이다. 연구 결과나 측정치가 아니며 관리자에서 수정할 수 있다. 기존 12개의 점수는 유지했다. 신규 6개에는 `relevanceSource`를 기록했다.

| 프로젝트 | Humans | AI | Society |
|---|---:|---:|---:|
| Human Influence on AI Behavior | 45 | 50 | 5 |
| Goal Pressure & Instrumental Harm | 20 | 55 | 25 |
| Tool-Level Sycophancy | 20 | 65 | 15 |
| Representative Fidelity | 55 | 35 | 10 |
| Collective Action Sycophancy | 15 | 60 | 25 |
| Individual–Societal Alignment | 10 | 35 | 55 |

현재 18개 노드는 모두 분류되며 관련성에 따른 위치·색·연결 강조는 기존 Universe 구현을 따른다. 이후 점수가 없는 프로젝트 등록을 위해 Unclassified 필터의 기능은 유지했다.

## 검증

- 41개 라우트 빌드, app.js 문법, 기존 관리자 스키마 및 whitespace 검사 통과.
- 기존 콘텐츠 필드 보존, 18개 노드 분류, 6개 분야별 데이터 필터, 생성형 SVG 유효 출력 검증 통과.
- 기본 전체 목록과 Featured 목록의 각 2열에서 그래픽 구조 계열이 겹치지 않음을 검사했다. 필터 조합으로 임의의 프로젝트가 나란히 놓일 때까지 서로 다른 그래픽을 강제하지 않는다. 프로젝트별 고정 그래픽과 상세 페이지 일관성을 유지한다.
- 실제 데스크톱 브라우저에서 AI–AI Interaction 버튼 클릭 후 4개 결과 및 드롭다운 동기화, 드롭다운 선택 후 버튼 활성화, Clear filters 초기화, Unclassified 결과 0개를 확인했다.
- Planned 목록에서 변경한 두 쌍의 이미지가 경로형/궤도형, 흐름형/입자형으로 구분되는 화면을 확인했다. 콘솔 오류 없음.
- 모바일 실기기 및 전체 사이트 회귀 테스트는 수행하지 않았다. GitHub 푸시·공개 배포는 수행하지 않았다.

미리보기: http://127.0.0.1:4173/#/projects
