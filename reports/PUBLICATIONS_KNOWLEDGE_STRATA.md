# Publications Timeline — Knowledge Strata

2026-12-09. 로컬 미리보기: http://127.0.0.1:4173/#/publications → Timeline

## 변경

- Timeline만 Knowledge Strata로 변경했다. 실제 데이터 50개와 연도 13개를 유지하며, 논문당 노드는 하나다.
- 연도별로 타원의 중심·반지름·미세한 기울기를 달리하고, 부드럽게 변화하는 회전축과 원근 투영을 적용했다. 자동 회전은 옆면만 보이는 구간을 피하도록 제한된 범위에서 왕복하며, 기존 마우스 드래그는 전체 회전을 지원한다.
- 입자는 본인의 연도 곡선 위에서 천천히 이동한다. 포인터 반응도 곡선을 따라 움직이고 이탈 후 천천히 복귀한다.
- Brown / Blue / Sage / Navy를 사용한다. 등록된 H–A–S 태그가 있으면 해당 색을 유지하고, 미분류 노드는 논문 ID에 따른 안정적인 장식 색상을 사용한다. 필터·재방문으로 색이 바뀌지 않는다. 미분류 Hover 정보에 `Color accent only · Research area unclassified`를 표시한다. 데이터를 임의로 분류하지 않았다.
- 곡선 구간과 입자를 깊이순으로 렌더링하고, 깊이별 선명도·입자 크기 및 절제된 구슬 명암을 적용했다. 광원 번짐이나 네온 효과는 없다.
- Hover 시 논문과 해당 연도 레이어를 강조한다. 논문 클릭 시 기존 목록 이동, 연도 선택 시 목록 필터, 검색·유형 필터·인용 기능을 유지한다.
- 연도 라벨은 시간 순서대로 고정하여 회전 중에도 읽을 수 있다. 모바일은 겹침 방지를 위해 일부 라벨을 일정 간격으로 표시한다. 전체 연도와 모든 노드는 데이터·키보드 접근 버튼·필터에 유지된다.
- 드래그 기울기가 커지면 투영을 화면 안에 맞춘다. Canvas 크기·Hero 배치·페이지 폰트·CSS는 변경하지 않았다.

## 파일

- `site/scripts/publication-knowledge.mjs`: Timeline 투영·레이어·안정적인 입자 색상과 궤도.
- `site/src/ui/publications.js`: Timeline 깊이 렌더링·구슬·Hover·라벨.
- `site/tests/publications.test.mjs`, `site/tests/publications-runtime.test.mjs`: 데이터 수·회전 범위·상호작용 검증.

## 검증

- 빌드 성공(35 routes), 생성 app.js 문법 검사 및 whitespace 검사 통과.
- Publications 테스트 16개 통과. 기존 Visual 16개 레이어/640개 입자의 수식·크기·색상과 포인터·드래그·모션 감소·화면 밖 중단·정리가 유지됨을 확인했다.
- 실제 데이터 50개의 ID·색상 안정성, 연도 순서, 필터, 3D 원근감과 궤도를 검증했다. 0–180초, yaw 0–6.3, pitch −0.7/0/0.7의 추가 표본 검사에서 그래픽 Y 범위 48.2–331.7로 논리 Canvas 0–350 안에 유지되었다.
- 실제 브라우저: Timeline 전환, 여러 색과 구슬 표현, Hover 정보/레이어 강조, 마우스 드래그, 논문 클릭 후 해당 항목 포커스 및 2024년 10개 목록 표시 확인.
- 모바일 viewport 390×844에서 가로 넘침 없음, 모든 50개 노드 및 13개 연도의 접근 버튼 유지 확인. 오류 로그 없음. 실기기 성능은 별도로 측정하지 않았다.
- Visual 생성 소스와 작업 시작 시점의 전체 실적 JSON은 변경되지 않았음을 비교로 확인했다. 다른 페이지와 원본 prototype은 수정하지 않았다.

## 캡처

- `artifacts/knowledge-strata/timeline-desktop.jpg`
- `artifacts/knowledge-strata/timeline-mobile.jpg`
- `artifacts/knowledge-strata/hover-desktop.jpg`

GitHub push 및 공개 배포는 수행하지 않았다.

후속 요청으로 하단 문구 `Building knowledge, layer by layer.`는 기존 Navy #435C7A, 굵기 600, 반응형 20–28px로 강조했다. `site/src/styles/publications.css`만 수정했으며 애니메이션은 유지했다. 빌드 및 실제 브라우저 스타일·가로 넘침 검증을 통과했다.
