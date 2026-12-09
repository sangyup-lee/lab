# 메인 상단 구성 변경

최신 위치 조정: Hero 상단 padding 30→16px, opening 상단 padding 24→8px, 애니메이션·제목 사이 gap 32px(모바일 26px)→12px로 줄였다. 화면 높이가 낮을 때 제목이 밀리지 않도록 motion-stage 최대 높이를 `clamp(160px,calc(100svh - 370px),400px)`로 제한했다. 애니메이션 알고리즘과 제목 색상·서체·두 줄 배치는 유지한다. 변경 파일은 `site/src/styles/home-hero.css`, 재생성된 `site/dist/`다.

빌드 성공. 실제 브라우저 scrollY=0에서 제목 하단이 1366×768 약716px, 1440×900 약717px, 768×1024 약655px, 390×844 약524px, 375×667 약501px로 모두 첫 화면 안에 있음을 확인했다. 가로 넘침 없음, error 로그 0건. 이번 CSS 수정에서 자동 테스트는 재실행하지 않았고 실제 모바일 기기·모든 화면 높이/확대 배율은 미검증이다. 공개 배포 없음. 다음 확인은 로컬 메인 페이지 첫 화면에서 배치 검토다. 아래는 이전 변경 기록이다.

최신 HEX·굵기 지정안: Understanding `#435C7A`/500, 두 번째 줄 700, H `#926B5B`, A `#648CB8`, S `#64766A`, 나머지 글자·문장부호 `#222222`, Hero 배경 `#FAFAF7`로 수정했다. 비이탤릭 산세리프와 두 줄 배치를 유지하며 첫 글자 span과 뒤따르는 텍스트 사이에 공백을 넣지 않는다. 변경 파일은 `site/src/styles/home-hero.css`, `site/src/content/provenance.json`, 재생성된 `site/dist/`이다. 빌드 성공. 실제 브라우저 계산 스타일에서 모든 지정 색상, 500/700 굵기, normal 스타일과 배경을 확인했고 두 번째 줄 textContent가 정확히 `Humans, AI, and Society.`임을 확인했다. 가로 넘침 없음, error 로그 0건. 이번 CSS 수정에서 별도 자동 테스트·화면 크기별 재검증은 미실행이며 원본 HTML과 애니메이션은 변경하지 않았다. 공개 배포 없음. 다음 확인은 로컬 새로고침 후 최종 색감 검토다. 아래는 이전 기록이다.

최신 지정안 적용: 제목을 `Understanding Humans, AI, and Society.`로 수정했다. 1행 Understanding / 2행 Humans, AI, and Society.로 고정하고 기존 산세리프를 이탤릭 없이 사용한다. H `#68546F`, A `#3B536B`, S `#777D4D`에만 색을 적용하고 나머지 글자는 기존 `#171717`이다. 배경은 `#FAFAF7`. 두 줄을 유지하도록 제목 크기를 `clamp(25px,7.5vw,88px)`로 조정했다. 캡션·버튼 제거 상태와 애니메이션은 유지한다.

변경 파일: `site/src/pages/index.html`, `site/src/styles/home-hero.css`, `site/src/content/provenance.json`, 재생성된 `site/dist/`. 빌드 성공. 실제 브라우저에서 320·390·1440px의 제목 높이가 줄 높이의 2배이며 가로 넘침 없음을 확인했다. 문구·정상체·산세리프·지정된 첫 글자 색상·배경을 계산 스타일로 확인하고 error 로그 0건을 확인했다. 이번 문구/CSS 수정에서 자동 테스트는 재실행하지 않았으며 실제 모바일 기기와 확대 배율별 검증은 미실행이다. 원본 HTML 변경 및 공개 배포는 하지 않았다. 다음 작업은 로컬 새로고침 후 최종 색감 검토다. 아래는 이전 변경 이력이다.

최신 후속 수정: Understanding은 기존 Academic Navy `#233B60`에 500 굵기의 이탤릭을 적용하고, Human, AI, and Society.는 기존 차콜 `#171717`과 굵은 서체로 대비를 줬다. 폰트 계열과 제목 크기·배치는 유지한다. 사용자 요청에 따라 애니메이션과 제목 사이의 figcaption 전체(구분선, CCAI / EMERGENT SYSTEMS, Pause 버튼)를 DOM에서 삭제했다. Home 모션은 버튼 없이도 초기화되도록 수정했으며 reduced-motion 설정에 따른 정지는 유지한다. 수동 Pause/Play는 Home 화면에서 제거된다.

이번 변경 파일: `site/src/pages/index.html`, `site/src/styles/home-hero.css`, `site/src/motion/home.js`, `site/tests/runtime.test.mjs`, `site/src/content/provenance.json`, 재생성된 `site/dist/`. 빌드 성공 및 테스트 21개 통과(버튼 없는 초기화·애니메이션·reduced-motion·정리 검증 추가). 실제 로컬 브라우저에서 캡션/버튼 0개, 계산된 제목 색상·이탤릭, 가로 넘침 없음, error 로그 0건을 확인했다. 이번 수정의 별도 모바일/태블릿 크기 검증은 미실행이다. 원본 HTML은 보존하고 공개 배포는 하지 않았다. 다음 단계는 로컬에서 제목 대비와 서체 느낌을 검토하는 것이다. 아래 내용은 이전 구현 이력이다.

후속 색상 수정: 사용자 요청으로 Understanding·H·A·S의 개별 강조색을 제거하고 제목 전체를 기존 페이지 제목 색상인 Academic Navy `#233B60`로 통일했다. `site/src/styles/home-hero.css`, `site/src/content/provenance.json` 및 빌드 결과를 갱신했다. 서체·배치·애니메이션은 유지한다. 이번 색상 수정은 빌드와 생성 CSS 확인으로 검증했으며 브라우저 재검증은 미실행이다. 다음 확인은 로컬 페이지 새로고침 후 색감 검토다. 아래 색상별 설명은 이전 구현 기록이다.

사용자 요청에 따라 Home의 애니메이션을 상단 중앙에 두고 그 아래에 `Understanding Human, AI, and Society.`를 중앙 정렬했다. 기존 두 줄 제목과 소개 문단은 화면에서 제거했다. 상단 연구실 명칭·소속과 Explore our research 링크, 이후 섹션은 유지한다.

기존 h1의 폰트 스택(Inter, Helvetica Neue, Arial, Pretendard, sans-serif), 굵기·자간·반응형 글자 크기 규칙을 그대로 사용한다. Understanding은 #2457E7, H는 #278C91, A는 #7565A8, S는 #B87949, 나머지는 #233B60이며 모두 기존 팔레트다. Understanding 다음에 줄을 바꾸고 이후 문구는 화면 폭에 맞춰 흐른다. 애니메이션은 최대 너비 460px로 가운데 배치하며 군집·마우스·Pause 알고리즘은 변경하지 않았다.

## 변경 파일

- `site/src/pages/index.html`: figure를 제목 앞에 배치하고 기존 제목/소개 문단 교체.
- `site/src/content/copy.json`: 새 제목의 Understanding 텍스트 추가.
- `site/src/styles/home-hero.css`: Home에만 적용하는 배치·색상 규칙. `approved.css` 원문은 보존.
- `site/scripts/build.mjs`: 추가 스타일 복사 및 로드.
- `site/src/content/provenance.json`: 승인된 변경 기록.
- `site/tests/fixtures/previous-home-hero.html`, `site/tests/runtime.test.mjs`: 이전 hero를 보존하고 변경 영역 외의 원본 회귀 비교 유지. 기존 원본 계약 해시는 변경하지 않음.
- 재생성된 `site/dist/` 및 본 보고서.

## 검증 및 제약

`npm --prefix site run build` 성공, `npm --prefix site test` 20개 통과. 실제 로컬 브라우저의 1440px·768px·390px에서 애니메이션이 제목보다 위에 있고 가로 넘침이 없음을 확인했다. 데스크톱·모바일 화면을 시각적으로 확인했으며 새 제목 텍스트, 네 가지 강조색, 소개 문단 제거, Pause/Play를 확인했다. 브라우저 error 로그 0건. 원본 HTML과 애니메이션 코드는 수정하지 않았다.

실제 모바일 기기와 다른 브라우저, 화면 낭독기는 미검증이다. 공개 배포와 Sites 재배포는 하지 않았다. 다음 확인은 로컬 http://127.0.0.1:4173/#/index 에서 제목 줄바꿈과 애니메이션의 상대적 크기를 검토하는 것이다.
