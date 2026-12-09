# Route · 콘텐츠 · 디자인 · 모션 인벤토리

확인일: 2026-12-07 (Asia/Seoul). 기준은 `prototype/design10-hybrid-diverse-motion.html` 하나다. 아래는 코드 분석이며 실제 브라우저 검증과 구분한다.

## 원본 구성

- 1,574,297 bytes. SHA-256 `3bd866e1cd5eb4169176835e72268a936020ec796e4842972d5d98d88451ac1b` (README와 일치).
- 단일 HTML, `<style>` 1개, inline `<script>` 1개, JSON 형태의 `pages` 객체 11개. 외부 script/style/font/image URL 참조 없음. 폰트 파일은 포함하지 않으므로 실제 사용 폰트는 OS 설치 상태에 따른다.
- Header와 Footer는 공유 DOM, `main.innerHTML = page.main`으로 본문 교체. JS 실행 전 초기 Home 본문도 포함한다. 초기 Home 중복 마크업을 제거하거나 자산 수를 셀 때 이 중복을 구분해야 한다.
- 전체 텍스트는 [SOURCE_CONTENT.md](SOURCE_CONTENT.md), route별 링크·자산 전체 해시는 [prototype-inventory.json](prototype-inventory.json)에 저장했다. 추출물은 운영 데이터가 아니다.

## 11개 화면

| hash route | 주요 콘텐츠 / 동작 | 실행 모션 | 활성 메뉴 |
| --- | --- | --- | --- |
| `#/index` | Understanding AI. Understanding Society. → 연구 분야 2개 → Selected Projects 3개 → Selected Publications → Latest News / People & Contact | C Random | Home |
| `#/about` | 연구실 설명, mission 2문단, 이미지, Research 링크 | B | About |
| `#/research` | AI Use & Social Impact, Computational Social Science, 각 질문 4개·방법·관련 프로젝트 | A | Research |
| `#/projects` | 프로젝트 3개, all/ai/css 필터, 결과 수 | D | Projects |
| `#/publications` | 제목·저자·venue 검색, 연도, 분야 필터, 빈 상태 | B | Publications |
| `#/people` | PI Sang Yup Lee(이상엽), 소속, Doctoral / Master’s / Alumni 빈 상태 | C 집단형 | People |
| `#/news` | 안내 문구, 공지 없음 | B | News |
| `#/contact` | Department of Communication, Yonsei University, Seoul, Republic of Korea, Lab email pending. | A | Contact |
| `#/project-ai-assisted-journalism` | LLM Sycophancy in AI-Assisted Journalism, 이미지, 질문·접근법, 나머지 프로젝트 2개 | A | Projects |
| `#/project-investor-communication` | Investor Communication & Stock Price Dynamics, 이미지, 질문·접근법, 관련 2개 | D | Projects |
| `#/project-ai-generated-music` | User Perceptions of AI-Generated Music, 이미지, 질문·접근법, 관련 2개 | B | Projects |

연구 분야 anchor는 `#/research/ai`, `#/research/css`. `renderPage()`는 hash를 `/`로 나누고 알려지지 않은 route는 Home으로 보낸다. 페이지 제목과 메뉴 `aria-current`를 변경하고, 메뉴를 닫고, anchor가 있으면 스크롤한다. `hashchange`로 뒤로/앞으로 이동에 대응하는 코드가 있다. 실제 클릭/직접 접근 테스트는 미실행이다.

Projects 분야 매핑은 journalism=`ai`, investor=`css`, music=`ai css`. 따라서 기대 결과는 all=3, ai=2, css=2다. Publications는 원본 레코드 0개이고 초기 결과 문구는 `No publication records available yet.`이다. 검색은 텍스트 소문자 포함, 연도 및 분야의 AND 조합이다. 데이터가 있는 검색, 연도 옵션, 0건 필터 동작은 Step 09의 격리된 테스트 데이터로 검증해야 한다.

PI 이외의 학생·졸업생·논문·뉴스·이메일을 추정해서 채우지 않는다. SYL은 텍스트 이니셜이며 PI 사진 파일은 없다.

## 자산

중복 제거된 data URI 자산은 8개: WebP 5, PNG favicon 1, CSS 장식 SVG 2. 별도로 Home hero fallback inline SVG 1개가 있다. 초기 HTML Home과 `pages.index`의 동일 자산은 중복 집계하지 않았다. 이미지를 실제 구현 경로로 추출하지 않았다.

| 해시 접두사 (전체 SHA는 JSON 참조) | 형식 / bytes | 원본 용도 | 향후 파일 확장자 |
| --- | --- | --- | --- |
| `1ab8c7b6a7d9` | PNG / 237 | 공유 favicon | .png |
| `7f87b7e23894` | SVG / 2,084 | Home 연구 분야 첫 장식 | .svg |
| `b66a461143c1` | SVG / 2,091 | Home 연구 분야 둘째 장식 | .svg |
| `3ef70d960a95` | WebP / 48,640 | About, Research 첫 분야 | .webp |
| `cdcee3a38b97` | WebP / 61,484 | journalism 카드·상세·관련 프로젝트 | .webp |
| `950a56db6504` | WebP / 37,492 | investor 카드·상세·관련 프로젝트 | .webp |
| `4d23d76189cc` | WebP / 48,092 | music 카드·상세·관련 프로젝트 | .webp |
| `7e06ff640220` | WebP / 124,410 | Research 둘째 분야 | .webp |

WebP `<img>` 선언 크기는 모두 768×510이며 `alt=""`, `loading="lazy"`다. 이는 마크업 선언이고 디코딩한 실제 픽셀 크기/시각 품질을 검증한 결과는 아니다. 원본에는 라이선스·생성 경위·사진 동의 등의 증빙이 없다. 모든 자산 및 문구의 공개 권리는 **미확인**이다. 관리자 업로드 시 출처/권리/alt 필드를 계획하되 현재 원본 alt를 임의로 변경하지 않았다.

Home 장식은 CSS `::after`의 data SVG(180×90), hero fallback은 inline SVG(500×480)이다. Canvas 지원 시 fallback을 숨기므로 정적인 SVG 모양을 Home 실행 모션으로 오인하지 않는다.

## 디자인 보존 기준

CSS는 여러 시안의 규칙을 누적하고 끝부분에서 최종 규칙을 적용한다. 앞부분의 검정 footer, `.hy-dark`, `.sub-dark`, 비대칭 카드 규칙을 최신 디자인으로 해석하면 안 된다. 선언 순서·특이성·`:has()`를 포함해 그대로 비교해야 한다.

- 최종 밝은 배경 `#FAFAF7`, 텍스트 `#171717`, Navy `#233B60`, 파랑 `#2457E7`, 본문 `#555`, 보조 `#666`, 주요 구분선 `#DEDED9`.
- 최종 폰트 스택 `Inter,"Helvetica Neue",Arial,Pretendard,sans-serif`. 외부 폰트를 새로 추가하면 치수가 달라질 수 있다.
- `--gutter:clamp(22px,5.5vw,88px)`, wrap 최대 1440px, sticky header, 메뉴 전환 850px. 모바일 메뉴는 2열 링크, Escape 시 닫고 버튼 focus 복귀.
- Home 및 Projects 카드 기본 3열, 761–900px 2열, 760px 이하 1열. 상세 관련 카드는 기본 2열, 모바일 1열. 이미지 비율 1.65, `saturate(.72)`, 카드 상단 선·여백과 제목 clamp 보존.
- Home hero 데스크톱 7/5열(1051px 이상), 모바일 760px 이하 단열. motion-stage 비율 500/480, 모바일 최대 높이 390px. 하위 hero 기본 7fr/5fr, 모바일 단열. 하위 Canvas 높이 `clamp(155px,23vw,335px)`, 모바일 180px.
- 최종 하위 섹션 제목 `clamp(34px,4.4vw,66px)`, 섹션 여백 `clamp(45px,5.8vw,88px)`, 모바일 별도 규칙. 최종 Home·하위 footer 모두 밝은 배경, 동일 링크/브랜드.
- 1100/1050/1051/900/850/760/620px 등 과거 규칙과 최종 규칙의 겹침이 있다. 프레임워크 기본 스타일이나 CSS reset 도입 없이 재현한 뒤 모듈화한다.

## 애니메이션 실제 구현

### Home: `mountSignature()` (원본 258–319행)

상태를 보유한 125개 입자를 만들고 각 입자의 초기 위치·크기·색·alpha는 `randomUnit()`으로 결정한다. 방향·속도·변경 시간은 `Math.random()`을 사용한다. 0.5–2.9초마다 방향 변화와 pace를 갱신하고, 지수 보간 `1-exp(-dt*2.8)`으로 속도를 부드럽게 바꾼다. 경계 근처 복귀 힘 및 경계 clamp/반전, 포인터 반경 .23 내 반발을 사용한다. 연결선·선택·drag 처리는 없다.

그리는 입자 수는 **Canvas CSS 너비** `w<380 ? 90 : 125`다. 125개 상태 자체는 계속 갱신된다. 크기 `1.2 + 4.7*randomUnit^2.2`에 Canvas 최소 변에 따른 .75–1.15 배율을 곱한다. alpha는 .62–.98. 팔레트는 명세의 7색. 시간 배율 .75, dt 최대 .05초. Home Random은 People C와 별개 알고리즘이다.

### 하위: `mountSub()` (323–347행)

실제 `assignments`가 위 표의 기준이다. 기존 `data-art`의 orbit/matrix/lines와 캡션은 mount 시 실행 모션으로 바뀐다. 주석의 과거 Motion D 표기도 실행 기준이 아니다.

| 유형 | 알고리즘과 포인터 반응 |
| --- | --- |
| A Dynamic Network | 황금각 `i*2.399963`, `sqrt((i+.5)/n)` 분포에 시간 기반 sin/cos 이동. 거리 `<m*.18`인 입자 간 선, 거리별 alpha |
| B Generative Wave | 25개 곡선, x를 3px 간격으로 샘플링. sin/cos 합성과 포인터 주변 Gaussian 변형. Navy/blue 선만 사용하며 7색 입자 렌더링 없음 |
| C Emergent Agents | `i%3` 집단 중심 회전과 주기적인 spread/radius 변화. 포인터에 따라 입자별 sin/cos 위치 오프셋. 연결선 없음 |
| D Hybrid Motion | C와 같은 집단 위치 계산에 거리 `<m*.13` 연결선 추가 |

A/C/D 입자 수는 **Canvas CSS 너비** `w<480 ? 78 : 125`. 입자 크기 `1.2+3.8*sin(i*1.7)^4`, alpha `.62+.33*sin(i)^2`. 시간 .75배. 재작성할 때 이름만 같은 다른 모션으로 대체하지 않는다.

### 공통 수명 주기와 접근성

Canvas 2D, DPR 최대 2, ResizeObserver, IntersectionObserver, `visibilitychange`, RAF cancel, reduced-motion change, Pause/Play, pointermove/leave가 구현되어 있다. reduced-motion이면 자동 재생을 멈추고 정적인 프레임을 그린다. 페이지 교체 전에 두 dispose를 실행한다. 제거되는 Canvas/button의 listener는 제거되는 DOM에 남고, media/document listener와 observer/RAF는 dispose에서 정리한다. 모션 사용성·루프 수는 브라우저에서 별도 검증해야 한다.

콘텐츠 reveal용 별도의 IntersectionObserver는 `initializePage()`의 지역 변수이며 route dispose에 연결되어 있지 않다. 화면 전환 직전에 아직 관찰 중인 카드가 있으면 정리 누락 가능성이 있으므로 Step 07에서 관찰한다. 현재 버그로 확정하거나 원본을 고치지 않았다.

skip link, 키보드 focus outline, 메뉴 aria-expanded/current, 필터 aria-pressed/live, Canvas aria-hidden이 존재한다. 작은 9–13px 보조 글자, 빈 alt의 적절성, 대비/탭 순서는 미검증이다. 접근성 수정을 하게 되면 사유와 시각 영향부터 보고한다.

## 운영 전환 시 주의

`innerHTML`은 현재 고정 원본 문자열을 삽입한다. Step 08에서 관리자 입력을 이 경로에 연결하면 출력 escape/sanitize가 필요하다. `page.title` 중 investor 제목에 literal `&amp;`가 남아 있어 document.title에 어떻게 표시되는지도 검증 대상이다. 이 단계에서 원본 문구·코드를 수정하지 않았다. hash route의 SEO 한계와 정적 noindex는 공개 전 별도 결정하며 slug 호환은 유지한다.
