# Step 07 — 방문자 웹사이트 구현 결과

2026-12-07 (Asia/Seoul). **방문자 사이트 구현·로컬 검증·소유자 전용 Sites 미리보기 배포 및 실제 호스팅 화면 검증 완료.** 공개 배포/공유 변경, 관리자 UI, DB/API 구현은 하지 않았다.

## 미리보기 접근

[CCAI Lab 비공개 미리보기](https://ccai-lab-design10-20261207.sangyuplee841839.chatgpt.site)

Sites 소유자 ChatGPT 계정으로 로그인해야 열린다. 초기 브라우저 접근에서는 로그인 게이트와 계정 로그인 화면을 확인했다. 이후 재접속에서 본문이 열렸고 실제 Sites 도메인에서 11개 페이지·이미지·모션 배정을 검증했다. 비밀번호·인증 토큰을 입력하거나 공개 범위를 변경하지 않았다.

| 항목 | 실제 결과 |
| --- | --- |
| 프로젝트 ID | `appgprj_6b167152ce2c8191be1e2654f8b0087c` (기존 ID 유지) |
| 저장 버전 | 1 |
| 소스 commit | `343f86b8309a88b0dd80d133f47c1484d56fc8a5` |
| 저장 버전 ID | `appgprj_6b167152ce2c8191be1e2654f8b0087c~appgver_a610e67a58888191a91a16a203b27ff5` |
| 배포 ID / 상태 | `appgdep_6b167671771c8191b045c1f36dd1e093` / succeeded |
| 최종 접근 정책 재조회 | custom, 허용 사용자 owner 1명, 그룹 0개 |

플랫폼 API의 작업 유형 이름은 publish지만 `save_version_and_deploy_private`를 사용한 소유자 전용 배포다. public 설정 변경·초대·도메인 연결은 수행하지 않았다. `current_live_url`은 위 비공개 URL이고 `current_preview_url`은 null이다.

## 구현 및 변경 파일

Home / About / Research / Projects / Publications / People / News / Contact 및 프로젝트 상세 3개, 총 11개 hash route를 구현했다. 원본 메뉴·footer·활성 표시·breadcrumb·연구 분야 anchor·페이지별 모션·필터·검색·빈 상태를 유지했다.

| 경로 | 변경 내용 |
| --- | --- |
| `site/src/components/` | 공유 head/header/footer, 공통 프로젝트 카드 3종 |
| `site/src/pages/` | 11개 페이지 template |
| `site/src/content/` | 문구, route, 프로젝트 구조화 데이터, 미확정 빈 레코드, 자산/원본 출처 메타데이터 |
| `site/src/styles/approved.css` | 전체 원본 CSS 그대로 추출 |
| `site/src/motion/home.js`, `subpages.js` | 원본 Canvas 함수 그대로 추출 |
| `site/src/ui/`, `site/src/router.js` | 메뉴/필터/논문 검색/경로 전환·초기화·정리 |
| `site/public/assets/` | 원본과 바이트가 같은 WebP 5개와 PNG favicon, SHA 파일명 |
| `site/scripts/build.mjs` | 의존성 없는 정적 빌드, template 결합·plain text escape·미해결 슬롯 검사 |
| `site/tests/runtime.test.mjs`, `source-contract.json` | 원본 보존 및 모션/검색 회귀 검증 |
| `site/package.json`, `site/README.md` | 빌드·테스트·편집 구조·Step 08 연동 지침 |
| `tools/migrate_prototype.py` | 초기 이관용 추출 도구 (운영 build에서는 실행하지 않음) |
| `tools/preview_server.py` | 루프백 비교 서버: 구현본 및 읽기 전용 원본만 제공 |
| `reports/step07/` | 로컬/호스팅 브라우저 측정·기능 결과 JSON, 캡처 및 배포 패키지 |

`site/.openai/hosting.json`의 프로젝트 ID와 static dist 경로를 유지했다. `site/` 소스를 공식 Sites source helper로 commit/push/패키징했다. 보고서와 원본은 Sites 정적 출력에 포함하지 않았다. Git 작업 트리는 패키징 후 깨끗하다. 외부 패키지 설치는 없다.

## 원본 대비 차이

- 승인 HTML 원본 SHA-256은 여전히 `3bd866e1cd5eb4169176835e72268a936020ec796e4842972d5d98d88451ac1b`다. 지침/명세/원본은 수정하지 않았다.
- 디자인 변경 0건. 모든 route의 본문 markup은 자산 URL을 해시 파일 경로로 바꾼 것을 제외하면 원본과 정확히 일치한다. 자산 bytes, 전체 CSS 및 Home/하위 모션 함수 해시도 일치한다. CSS 내부 장식 SVG 2개와 hero fallback SVG는 그대로다.
- 원본 inline 코드를 운영 파일로 분리하고, 공통 카드 및 프로젝트 필드/문구를 데이터 계층에서 조립한다. runtime bundle에는 서버 비밀값이나 테스트용 논문을 넣지 않았다.
- 유일한 동작 보완은 콘텐츠 reveal IntersectionObserver의 route 전환 시 `disconnect()`다. 화면을 떠난 카드의 관찰이 남지 않도록 정리하며, 등장 효과·관찰 임계값·모션 수치·그리기 함수는 변경하지 않았다.
- 기존 noindex/nofollow와 footer의 `Unpublished preview`, 미확정 빈 상태를 유지했다. 학생·논문·뉴스·이메일·성과를 만들지 않았다.

## 실제 브라우저 비교

Windows의 ChatGPT in-app Chromium 브라우저에서 로컬 HTTP로 원본과 구현본을 비교했다. Step 06의 file URL 차단은 우회하지 않았다. 이번 단계의 공식 local preview 절차에 따라 루프백 HTTP 서버를 사용했고, 초기 sandbox 소켓 연결 실패 후 허용된 네트워크 실행 환경에서 HTTP 200을 확인했다.

같은 탭에서 같은 CSS viewport로 원본→구현본을 차례로 열고, 실제 `innerWidth`가 요구한 폭과 일치하는지 확인했다. 탭 크기가 달랐던 초기 측정은 최종 비교 결과에서 교체했다.

| viewport | 화면 수 | 본문/제목/모션 배정/주요 요소 위치·치수·폰트·색상 비교 | 가로 넘침 |
| --- | --- | --- | --- |
| 1440×1000 | 11 | 모두 일치 | 0건 |
| 1024×768 | 11 | 모두 일치 | 0건 |
| 768×1024 | 11 | 모두 일치 | 0건 |
| 390×844 | 11 | 모두 일치 | 0건 |

측정 대상은 Header, 제목들, Hero, 이미지 media, Canvas, Footer다. 비교 JSON 44건이 모두 equal=true다. 전체 픽셀 동일성 검사 결과는 아니다. 랜덤 궤적과 시간에 따른 Canvas 프레임은 캡처 시점이 달라질 수 있으며 원본 알고리즘 해시 일치와 격리된 모션 동작 테스트로 별도 확인했다. 모션 녹화는 수집하지 않았다.

로컬 캡처: 1440/768/390px 원본·구현본 66개, 1024px 구현본 11개, 최종 Home desktop/mobile 2개, 총 79개. 추가로 실제 호스팅 캡처 5개와 표시용 crop 2개를 저장했다. [비교 측정 JSON](step07/browser-comparison.json), [기능 실행 결과 JSON](step07/browser-functional.json), [화면 폴더](step07/screenshots/).

대표 화면: [데스크톱 Home](step07/screenshots/final-1440-home.jpg), [모바일 Home](step07/screenshots/final-390-home.jpg).

### 실제 Sites 호스팅본 대조

실제 `https://ccai-lab-design10-20261207.sangyuplee841839.chatgpt.site` origin에서 같은 4개 viewport × 11개 route를 원본과 다시 대조했다. **44건 모두 동일, 가로 넘침 0건**이었다. 이 비교는 같은 탭에서 일반 렌더링 상태를 먼저 측정해 전체 페이지 캡처에 따른 스크롤바/레이아웃 변경과 섞지 않았다. [호스팅 비교 JSON](step07/hosted-comparison.json)에 실제 너비와 원본/호스팅 측정값을 함께 저장했다.

호스팅본에서도 프로젝트 ai 필터 2건, 논문 검색/분야 필터 빈 상태, Pause/Play, 모바일 메뉴 이동 후 닫힘을 확인했다. Home 프로젝트 이미지 3개는 실제 Sites asset URL에서 로딩 완료 및 naturalWidth>0을 확인했다. 호스팅 error 로그는 0건이었다. [호스팅 경로 결과](step07/hosted-verification.json), [호스팅 기능 결과](step07/hosted-functional.json), [호스팅 데스크톱](step07/screenshots/hosted-1440-home.jpg), [호스팅 모바일](step07/screenshots/hosted-390-home.jpg).

## 테스트 결과

| 실행 항목 | 결과 / 검증 수준 |
| --- | --- |
| `npm run build` | 통과, 11개 route 정적 출력 생성 |
| `npm test` | 9개 통과, 실패 0 |
| 원본 보존 계약 | 11개 route markup/CSS/모션/추출 자산 bytes 해시 일치 |
| 전체 구현본 hash 링크/anchor 정적 검사 | 깨진 내부 참조 0건 |
| 8개 Header 메뉴 클릭, 상세 진입, 뒤로/앞으로 | 브라우저 통과 |
| Projects all/ai/css | 브라우저에서 3/2/2개 및 결과 수 확인 |
| Publications 검색+분야+기본 연도 | 브라우저에서 레코드 0개 및 정확한 빈 상태 확인 |
| Publications 텍스트·연도·분야 AND 조합 | 격리된 Node VM synthetic fixture에서 3→2→1→0건 확인; 실제 논문을 생성/배포하지 않음 |
| 11개 화면 Pause→Play | 브라우저에서 버튼 상태 전환 확인 |
| 모바일 Menu 열기·탐색 후 닫힘·Escape | 브라우저 통과 |
| Research css 직접 anchor | 브라우저에서 위치 약 72px, 고정 header 아래 확인 |
| 브라우저 error 로그 | 수집 시 0건 |
| 모션 pointer/시간/정지·재개 | Node VM 가짜 Canvas/RAF 환경에서 검증. 같은 seed·시간의 포인터 없는 쌍과 비교해 포인터 반응 확인 |
| 탭 숨김/화면 밖/reduced-motion/DPR | 격리된 환경에서 정지/재개, 초기 paused draw, DPR 최대 2 확인 |
| 모션 반복 mount/dispose | Home과 A/B/C/D 각각 20회 반복, RAF 최대 1개·활성 observer 2개, 최종 dispose 후 0개 확인 |
| Sites 비공개 배포 | 네이티브 succeeded 및 버전 1 확인 |
| 미로그인 Sites 접근 | 초기 로그인 게이트 확인 |
| 실제 Sites 본문 | 재접속 후 11개 route 및 이미지 로딩 확인, 원본과 반응형 44건 대조 모두 일치 |
| Sites 기능 | 프로젝트 ai=2, 논문 검색/필터 빈 상태, 모션 제어, 모바일 메뉴 닫힘 확인; error 로그 0건 |

브라우저에서 실제 OS reduced-motion 전환, 탭 비활성 시 프레임 계측, 모바일 터치 기기, 메모리 프로파일링은 하지 않았다. mock 검증을 실제 브라우저 통과로 표시하지 않는다. 320px, 다른 브라우저/OS, 완전한 접근성 감사 및 성능 측정은 Step 09에 남는다.

## 콘텐츠 계층과 다음 단계

`src/content/projects.json`은 title/summary/question/approach의 단일 데이터 원본이며 같은 문구가 쓰이는 페이지/카드에서 참조한다. 기타 문구는 copy.json, 구조는 template에 있다. 향후 데이터 공급 계층을 서버 published-only 조회로 교체할 수 있도록 UI·콘텐츠·모션을 분리했다. 단, 현재 정적 build-time 구조이며 운영 CMS/DB 연동이나 빈 레코드를 자동 렌더링하는 CMS 기능을 이미 구현한 것은 아니다.

Step 08에서는 Sites 인증의 서버 identity→콘텐츠 관리자 역할 검증, D1/R2와 migration, published 조회/관리자 쓰기 경계, CRUD·업로드·미리보기·감사/내보내기를 실증 후 구현한다. 기존 template의 route/area/asset 고정 속성을 콘텐츠 데이터와 연결하는 작업도 포함한다. 이번 단계에 관리자 링크나 인증 모형을 임의 추가하지 않았다.

남아 있는 사항:

1. Step 09의 확장 기기·접근성·성능 검증. 실제 OS 설정 전환과 물리 모바일 터치 기기는 이번 단계에서 검증하지 않았다.
2. 원본 문구 및 모든 자산의 공개 권리 증빙, 실제 논문/학생/뉴스/이메일. 현재 권리는 unverified로 유지했다.
3. 원본 investor 페이지 `document.title`의 literal `&amp;`, 작은 보조 글자/빈 alt 등은 기존 상태를 보존했다. 후속 접근성/메타데이터 변경 시 사유와 영향을 보고한다.
4. 공개 전 별도 사용자 승인, 검색 노출 정책·도메인 결정. 승인 없이 public으로 전환하지 않는다.

로컬 QA 서버는 작업 종료 시 중지하며 다시 확인하려면 위 README 명령으로 시작한다. 비공개 Sites URL은 로컬 서버와 무관하게 유지된다.
