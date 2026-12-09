# 디자인 명세 | Design 10 — Unified Editorial & Diverse Motion

## 1. 기준과 변경 제한
원본 HTML의 실제 CSS cascade, DOM 구조, canvas 알고리즘 및 자산이 기준이다. 아래 설명은 원본을 대체하지 않는다. 스크린샷을 1440px 및 390px에서 생성하여 비교한다. 동적 그래픽은 동일 시점 또는 일시정지/고정 seed를 이용해 별도 비교한다.

## 2. 시각 시스템
- 전체 밝은 Off-white #FAFAF7; 기본 텍스트 #171717; Academic Navy #233B60; 보조 #555555/#666666; 구분선 #DEDED9.
- 강조 Blue #2457E7. 입자 팔레트: #233B60, #2457E7, #557EA8, #278C91, #7565A8, #B87949, #9CAEC4.
- 원본 폰트 스택 및 실제 clamp 기반 타이포그래피 유지. 큰 제목, 조밀한 자간, 충분한 여백, 직각 중심, 그림자 최소화.
- 메인/하위 페이지 모두 밝은 배경과 동일한 footer; 검정 배경 섹션으로 회귀하지 않는다.
- Home/Projects 카드 기본 3열, 761–900px 2열, 760px 이하 1열. 관련 프로젝트 상세는 2열 기본. 이미지 aspect-ratio 1.65, saturate(.72) 등 실제 CSS 보존.
- 하위 페이지 제목 Navy, 본문 #555, 섹션 제목 clamp(34px,4.4vw,66px), 섹션 여백 clamp(45px,5.8vw,88px). 모바일 CSS도 그대로 유지.
- 메뉴 8개와 활성 표시, 모바일 메뉴, footer 링크, 상세 페이지 breadcrumb 유지.

## 3. 페이지/모션 매핑 (원본 JS 확인)
| 페이지 | 원본 hash route | 모션 |
|---|---|---|
| Home | index | C Random |
| About | about | B |
| Research | research | A |
| Projects | projects | D |
| Publications | publications | B |
| People | people | C (집단형, Home과 다름) |
| News | news | B |
| Contact | contact | A |
| LLM Sycophancy in AI-Assisted Journalism | project-ai-assisted-journalism | A |
| Investor Communication & Stock Price Dynamics | project-investor-communication | D |
| User Perceptions of AI-Generated Music | project-ai-generated-music | B |

Home: `mountSignature()`의 상태 기반 독립 입자 이동, 부드러운 속도/방향 변화, 경계 복귀, 포인터 주변 반발을 보존. 연결선/노드 선택/드래그 없음. 화면 폭 380px 미만 90개, 그 외 125개 입자. 다양한 크기 및 투명도 유지.
하위 페이지: `mountSub()`의 `assignments`와 draw 알고리즘 유지. A=Dynamic Network, B=Generative Wave(25개 곡선), C=Emergent Agents(3개 집단, 연결선 없음), D=Hybrid Motion(집단과 연결선). A/D 연결선은 거리 기반. 폭 480px 미만 78개, 그 외 125개 입자. B는 선 중심이며 입자 팔레트 전체를 쓰지 않는다.
공통: Canvas 2D, 0.75배, Pause/Play, pointermove/leave, DPR 최대 2, ResizeObserver, IntersectionObserver, visibilitychange, prefers-reduced-motion, 화면 전환 시 RAF/observer 정리. 원본의 시각적 크기 및 Hero 영역 비율을 그대로 보존한다.

## 4. 콘텐츠 유지
Home 문구: Understanding AI. Understanding Society. / 연구 분야 2개 / Selected Projects 3개 / Selected Publications / Latest News / People & Contact.
Research: AI Use & Social Impact, Computational Social Science. 두 연구 분야의 설명, 질문, 방법, 관련 프로젝트를 보존한다. About의 mission, People의 Sang Yup Lee(이상엽) 및 소속, Contact의 기존 소속 정보를 보존한다. 원본 프로젝트의 연구 질문/방법/이미지를 그대로 사용한다. 미확정 정보는 비어 있는 상태로 유지한다.

## 5. 승인 기준
11개 화면의 텍스트, 순서, 배경, 이미지, 주요 레이아웃, 모션 배정 비교. 화면 차이가 있으면 전후 캡처 및 설명을 제공한다. 디자인 변경은 사용자 승인 후 진행한다.
