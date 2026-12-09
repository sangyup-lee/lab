# Projects 상단 배치 정돈

## 소개 첫 문장 첫 화면 노출

사용자 요청에 따라 소개 첫 문장을 추가로 위로 이동했다. `project-content.css`에서 데스크톱 Canvas 빈 영역의 최대 높이만500→460px로 줄이고 문단 여백을8→-16px로 조정했다. 기존 referenceHeight를 사용하므로 그룹·구슬 투영 배율과 인터랙션은 유지한다. 모바일 Canvas 높이310px는 그대로다. 변경한 영역에 맞춰 `universe.test.mjs`의 경계 검사 크기도 갱신했다.

빌드 성공, Universe 테스트13개 통과. 실제1366×768에서 첫 문장 하단823.28→759.29px로 약64px 올라가 스크롤0에서 전체 문장이 보인다. 모바일390×740에서도 하단586.87px로 전체 노출, 가로 넘침 없음, 브라우저 오류0개 확인. viewport 복원. 전체 테스트·모든 수동 확대/포인터 조합은 재검증하지 않았다. 데이터·다른 페이지·공개 배포는 변경하지 않았다.

## 프로젝트 제목 버튼·선택 패널 제거 및 소개 타이포그래피

사용자 요청에 따라 `.universe-project-choices`와 `.universe-selection`을 template에서 제거했다. Controller는 해당 DOM 없이도 카드 선택·hover 상태와 노드 강조를 동기화한다. 시각적 선택 패널 대신 기존 카드 강조와 화면 낭독용 live 안내를 유지한다. Canvas의 실제 노드를 클릭하거나 카드의 Locate in universe로 선택할 수 있고 Escape로 해제한다. 공전·드래그·Zoom·깊이 움직임은 변경하지 않았다.

소개 원문은 `copy.json` 한 곳을 그대로 사용하고 빌드 시 첫 문장과 나머지를 구분한다. 첫 문장은 Navy, weight500, 20~27px로, 후속 문단은 회색16px로 정돈했다. 상단 여백을24→8px로 줄였다. 새 장식·아이콘·카드는 추가하지 않았다.

변경 파일: `site/src/pages/projects.html`, `site/src/motion/research-universe.js`, `site/scripts/build.mjs`, `site/src/styles/project-content.css`, 이 보고서. 변경 전 template는 `site/tests/fixtures/pre-projects-selection-removal.html`에 보존했다. 빌드 및 JS syntax 검사 성공, Universe 테스트13개 통과. 실제 브라우저에서 제거 대상0개 확인, Canvas 노드 직접 클릭으로 `project-ai-sycophancy-human-ai-interaction` 카드의 data-selected=true 및 선택 알림 확인, Escape 해제/Space 재생 유지. 모바일390px에서 문단 위 간격7.995px·lead20px·가로 넘침 없음·브라우저 오류0개 확인. 전체 테스트/실기기 성능은 재검증하지 않았다. 데이터·다른 페이지·공개 배포는 변경하지 않았다.

## 애니메이션 하단 문구·조작 UI 제거

요청된 하단 domain 버튼(All domains/Humans/AI/Society/Unclassified), Pause/Zoom/Reset/Touch rotation 버튼, 조작 안내, 중복 motto와 관련성 점수 안내를 `site/src/pages/projects.html`에서 제거했다. 상단 제목 아래의 동일 motto는 삭제 대상이 아닌 상단 문구로 유지했다. 긴 소개 문단, 프로젝트 선택 목록/패널 및 Featured/All 목록은 보존했다. 변경 전 template는 `site/tests/fixtures/pre-projects-controls-removal.html`에 보존했다.

`site/src/motion/research-universe.js`는 제거된 버튼을 요구하지 않도록 sync를 보완하고, 삭제한 점수 안내를 다시 생성하던 코드를 제거했다. 공전·입자 배율·노드 이동·마우스 반응·마우스 드래그·선택과 하단 필터는 그대로다. Canvas 키보드 Space(일시정지)/방향키/+/−/Home 기능도 유지한다. Touch rotation 토글 자체는 요청대로 제거되어, 모바일에서는 기본 스크롤 동작을 유지한다.

빌드 성공, Universe 테스트13개 통과. 실제 브라우저에서 삭제 대상5개 UI 그룹/문구 element가0개, 프로젝트 카드8개 및 소개 문단 보존, Canvas 초기화·Space/방향키 작동 확인. 오류 로그0개. 전체 테스트 재실행·실제 터치 기기 검증은 하지 않았다. 다른 페이지·데이터·공개 배포는 변경하지 않았다.

## 상단 세 문구 간격 통일

`site/src/styles/project-content.css`에서 Projects 제목의 위/아래 margin을 Research와 같은22px로 맞추고 낮은 화면에서 간격과 소개 글 줄높이를 축소하던 예외를 제거했다. 빌드 성공. 실제 브라우저에서 Projects와 Research 모두 레이블→제목, 제목→핵심 문구 간격 약21.997px로 일치함을 측정했다. 제목·본문 문구 및 애니메이션/인터랙션 코드는 변경하지 않았다. 이번 CSS 수정은 별도 자동 테스트나 전체 테스트를 실행하지 않았으며 공개 배포도 하지 않았다.

## 제목 일치 및 필터 간격 추가 축소

사용자 요청으로 Projects 제목을 Research와 동일한 `clamp(44px,6.4vw,98px)`, weight700, line-height .99, 자간 -.075em로 맞췄다. 낮은 화면에서만 글씨를44px로 줄이던 예외를 제거했다. 실제1366px 브라우저에서 두 제목의 font-family·font-size87.4311px·weight700·자간-6.55733px·line-height86.5568px가 모두 일치했다.

Canvas 빈 영역을 데스크톱 최대500px/모바일310px로 추가 축소하고 필터 위 외부 여백은0으로 줄였다. Hero의 애니메이션 영역은16px 위로 당겼다. 기존 referenceHeight로 투영해 그룹·구슬 배율을 유지하며, 공전 중 경계에 가까워질 때 전체 장면의 세로 위치만 보정한다. 궤적·속도·원근 배율·마우스 반발·드래그·Zoom은 그대로다. 본문과 카드도 변경하지 않았다.

변경 파일: `site/src/styles/project-content.css`, `site/src/motion/research-universe-model.js`, `site/src/motion/research-universe.js`, `site/tests/universe.test.mjs`, 이 보고서. Universe 테스트12개 통과, 빌드 성공. 여러 공전 위상·120초 경계와 기존 배율 보존 검사 통과. 실제1366×768에서 범례 하단717.08px, 모바일390×740에서552.32px로 첫 화면에 노출 확인. Pause/Play 작동, 가로 넘침 없음, 브라우저 오류 로그0개. 전체 테스트 재실행과 모든 수동 Zoom/포인터 조합 전수 검사는 하지 않았다. viewport 복원 및 로컬 미리보기 유지. 공개 배포는 수행하지 않았다.

## 낮은 화면 대응과 빈 공간 축소

후속 요청으로 Canvas의 빈 영역을 데스크톱 최대620→540px, 모바일390→350px로 줄였다. 그래픽을 축소한 것이 아니라 기존 높이를 기준으로 원근 투영 배율을 유지하고 y 위치만 새 영역 중앙으로 이동시켰다. 동일한 좌표·카메라에서 x, depth, scale 및 구슬 반지름이 이전과 같음을 테스트했다. 공전·드래그·마우스 반응 계수는 변경하지 않았다. Canvas와 범례 간격은4px이며 높이850px 이하 데스크톱은 제목44px과 작은 여백으로 상단을 압축한다.

변경 파일: `site/src/motion/research-universe-model.js`(원래 높이 기준 투영 helper), `site/src/motion/research-universe.js`(투영 helper와 라벨 기준), `site/src/styles/project-content.css`(빈 영역·제목·간격), `site/tests/universe.test.mjs`(경계와 크기 보존), 이 보고서.

검증: Universe 테스트12개 통과, 빌드 성공. 기본 확대에서 3개 공전 위상 조합·120초 구간의 구슬 경계 확인. 실제1366×768에서 스크롤0, canvas높이540px, 범례 하단738.07px로 첫 화면에 노출된다. 모바일390×740에서도 canvas높이350px, 범례 하단632.30px로 모두 노출되며 가로 넘침이 없다. 브라우저 Pause/Play 확인, 오류 로그0개. 스크린샷을 작업 대화에 제공하고 viewport는 복원했다. 전체 테스트 모음은 재실행하지 않았다. 수동 확대·마우스 반발의 모든 조합과 극단적으로 낮은 화면 높이는 전수 검증하지 않았다. 다른 페이지·프로젝트 데이터·본문 및 공개 배포는 변경하지 않았다.

## 첫 화면 노출 후속 조정

사용자 요청에 따라 긴 소개 문단은 그래픽·범례·조작/안내 아래로 이동했다. 원문 슬롯은 한 번만 유지한다. 상단 padding12px, 제목 margin8px 및 최대72px, 그래픽 위/아래 간격8px로 압축했다. 변경 파일: `site/src/pages/projects.html`, `site/src/styles/project-content.css`; 변경 전 markup은 `site/tests/fixtures/pre-projects-first-fold.html`에 보존했다.

빌드 성공. 실제 브라우저 1440×900에서 canvas1100×620px, 범례 하단891.93px로 스크롤0에서 모두 보이는 것을 확인했다. 390×844에서는 canvas높이390px 유지, 범례 하단676.30px로 모두 노출, 가로 넘침 없음 확인. 소개 문단은 애니메이션 아래에 표시된다. 두 검증 화면의 스크린샷을 대화에 제공했다. 애니메이션 소스·투영·구슬 크기·인터랙션은 변경하지 않았다. 소개 슬롯1개·조작버튼5개 보존과 Featured 이후 markup 동일성을 Node assert로 검증했다. 전체 테스트는 다시 실행하지 않았다. 데스크톱 높이900px보다 훨씬 낮은 화면에서는 크기를 유지하므로 전체 canvas와 범례의 동시 노출을 보장하지 않는다. 공개 배포는 하지 않았다.

2026-12-08

Research Hero와 같은 상단 여백·제목 크기·왼쪽 정렬의 핵심 문구를 적용했다. 기존 긴 소개 문단도 보존했다. 애니메이션을 같은 Off-white Hero 안에서 중앙 정렬하고 최대 너비1100px로 배치했다. 그래픽 아래에 Humans/AI/Society 필터와 기존 조작 버튼을 배치하며, 필터에는 기존 연구 영역 색상을 적용했다. Interactive Research Universe 제목은 접근성 이름으로 유지하고 시각적으로 숨겨 Research와 유사하게 그래픽 중심으로 정돈했다.

공전·구슬 크기·마우스 반응·드래그·프로젝트 데이터·선택 기능은 변경하지 않았다. 애니메이션 높이도 기존 데스크톱620px/모바일390px를 유지해 이전 크기 조정을 보존했다. Featured 이후 markup은 변경 전과 완전히 동일하다.

변경 파일: `site/src/pages/projects.html`, `site/src/styles/project-content.css`. 변경 전 markup은 `site/tests/fixtures/pre-projects-hero-layout.html`에 보존했다.

검증: 빌드 성공. 기존 소개 슬롯·조작 버튼5개 보존, 조작 영역의 그래픽 하단 이동, Featured 이후 전체 markup 동일성을 Node assert로 확인했다. 실제 1440px 브라우저에서 제목92.16px·그래픽너비1100px·중앙 배치 및 Pause/Play 확인. 390px에서는 그래픽너비331px·높이390px·5개 조작 버튼·Reset view 동작·가로 넘침 없음 확인. 브라우저 오류 로그0개. 임시 viewport 복원. 전체 테스트는 다시 실행하지 않았다. 실제 터치 기기/스크린리더 전체 탐색은 미검증이다.

다른 페이지와 원본 프로토타입은 수정하지 않았으며 공개 배포도 수행하지 않았다. [로컬 미리보기](http://127.0.0.1:4173/#/projects).
