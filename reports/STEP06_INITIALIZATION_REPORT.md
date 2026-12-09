# Step 06-B — 프로젝트 초기화 및 프로토타입 분석

2026-12-07 (Asia/Seoul). **분석 및 초기화 완료. Step 07 구현은 미착수. 브라우저 기준 캡처는 차단으로 미완료.**

## 수행 범위

AGENTS.md, README.md, specifications 3개, 현재 단계 prompts/STEP06_INITIALIZATION.md 및 승인 HTML을 읽었다. 원본 11개 화면, 모든 텍스트, 링크/연구 분야 anchor, 자산, CSS cascade, Canvas 알고리즘·수명 주기를 분석했다. 원본 SHA-256은 기준값과 일치한다.

실제 Sites 계정에서 새 프로젝트를 비공개·미배포로 등록하고 owner만 허용된 상태를 재조회했다. ID는 `appgprj_6b167152ce2c8191be1e2654f8b0087c`. 저장 버전 0개, live/preview URL 없음. 기존 Sites 시안은 변경하지 않았다.

브라우저 inventory 확인 및 원본 file URL 열기를 시도했으나 보안 정책이 차단했다. 화면 렌더링·스크린샷·모션 녹화는 0개이며 통과로 표시하지 않는다. [캡처 상태와 재개 기준](baseline/README.md)을 남겼다.

## 생성 파일 및 초기 구조

| 파일 / 경로 | 역할 |
| --- | --- |
| `reports/STEP06_INITIALIZATION_REPORT.md` | 현재 결과, 계획, 검증/미검증 |
| `reports/ROUTE_ASSET_INVENTORY.md` | 11개 route, 디자인/모션/자산 분석 |
| `reports/SITES_CAPABILITY_CHECK.md` | 문서상 지원과 계정 실제 확인 구분 |
| `reports/prototype-inventory.json` | 모든 route·링크·자산 사용처·해시·구문 검사 결과 |
| `reports/SOURCE_CONTENT.md` | 원본 텍스트 전수 추출 |
| `reports/baseline/README.md` | 캡처 차단 사유와 다음 수집 계획 |
| `tools/analyze_prototype.py` | 읽기 전용 원본 분석, 해시/route/링크/JS 구문 검사 재실행 도구 |
| `site/README.md`, `site/package.json`, `site/.gitignore` | 의존성 없는 개발 작업 경로 및 검증 명령 |
| `site/.openai/hosting.json` | 비공개 Sites ID, 향후 dist 출력 선언 |
| `site/src/`, `site/public/assets/` | 비어 있는 구현 예정 경로 |
| `site/.git/` | 로컬 Git 초기화; commit/remote/push 없음 |

루트 지침·명세·README·프롬프트·프로토타입은 수정하지 않았다. root는 기존 Git 저장소가 아니었으며 작업 경로 `site/`만 Git 초기화했다. 보고서는 그 저장소 밖 `reports/`에 있다. `dist`/index.html/서버/admin/DB는 생성하지 않았다. Sites manifest는 작업 경로 `site/.openai/hosting.json`에만 둔다.

## 원본 대비 차이 및 발견 사항

디자인·콘텐츠·모션 원본 변경은 0건이다. 구현 사이트가 아직 없으므로 시각 동일성은 미검증이다.

실제 코드는 Home C Random과 People C를 다르게 구현한다. `data-art` 및 과거 Motion D 주석 대신 `assignments`를 보존해야 한다. 입자 수 분기는 viewport가 아닌 Canvas 너비다. CSS의 마지막 밝은 테마가 앞의 검정 테마/비대칭 배치를 덮어쓴다. 단순 스타일 추출·새 템플릿 도입은 기준을 훼손할 수 있다.

정적 내부 route/anchor 참조는 모두 유효했다. 원본 reveal observer의 경로 전환 시 정리, 작은 글자/alt 접근성, investor 페이지 제목의 literal `&amp;`는 다음 단계 관찰 대상이다. 이번 단계에서 수정하지 않았다. 문구·이미지의 공개 권리 증빙은 파일 안에 없어 확인되지 않았다.

## 실행한 검사와 결과

| 검사 / 명령 | 결과 | 확인 한계 |
| --- | --- | --- |
| 원본 bytes SHA-256 비교 | 통과, `3bd866e…51ac1b` | 시각 검증 아님 |
| `python tools/analyze_prototype.py` | 통과: route 11, data URI 자산 8 및 inline SVG 별도 기록 | 원본을 읽고 reports만 씀 |
| 위 도구 내부 `node --check` | inline script 1개 구문 통과 | DOM/Canvas 실행 테스트 아님 |
| `site/`에서 `npm run verify:prototype` | 통과, 동일 분석 결과 | package script 연결 확인 |
| route/anchor 정적 참조 전수 검사 | 깨진 내부 링크 0건 | 클릭/네트워크 테스트 아님 |
| `git -C site init`, `git -C site status --short` | 초기화 성공, 신규 파일 확인 | 원격 동기화/commit 없음 |
| Sites list/create/get | 성공, owner/custom, 버전 0, URL null | DB·인증·업로드 런타임 미검증 |
| 실제 브라우저 원본 열기 | 차단, file URL 불허 | desktop/mobile 화면·녹화 미수집 |

Node v26.7.0 / Python 3.14.6 확인. 검증 재실행은 루트에서 `python tools/analyze_prototype.py` 또는 `site/`에서 `npm run verify:prototype`. 의존성 설치 없이 실행된다.

## 프로젝트 구조와 단계별 계획

### Step 07 — 승인 디자인 그대로 비공개 재현

1. 허용된 브라우저 미리보기 경로부터 확보한다. 11개 화면의 1440×1000, 390×844 기준 캡처 및 모션 기록을 먼저 확보한다. 현재 캡처 공백은 해소해야 할 선행 검증이다.
2. `site/`에서 원본을 바이트 보존한 작업 복제본으로 먼저 재현한다. 원본 파일은 계속 수정하지 않는다. CSS cascade·8개 메뉴·11개 route·footer·문구·이미지·모션을 그대로 유지한다. noindex 유지, 비공개 미리보기만 사용한다.
3. 동일성을 확인한 뒤 Header/Footer, Hero, ProjectCard 등과 styles/motion/pages/content를 분리한다. Home mountSignature 및 mountSub 알고리즘과 수치, 할당·cleanup을 원형대로 유지한다.
4. 자산을 추출한다면 전체 해시 파일명과 사용처 대응을 JSON에 대조한다. 외부 폰트/라이브러리·색/레이아웃 변경 없이 진행한다.
5. 승인 기준: 11개 화면 내용/순서/주요 레이아웃과 모션 배정 동일, 실제 차이와 캡처 보고. 정식 공개 배포 없음.

### Step 08 — 서버와 운영 기능

1. 정적 프런트엔드를 유지하는 Worker ESM API 연결 또는 필요 시 Vinext를 실증해 선택한다. 서버/DB/인증을 앞서 가정하지 않는다.
2. 개발 환경에서 Sites identity→관리자 역할 확인, 익명/일반 로그인/관리자 3종 권한 검증부터 한다. 공개 GET은 published만, 쓰기는 서버 권한검사. localStorage 인증/DB 금지.
3. D1, R2 binding, schema-only migration 및 별도 반복 실행 안전한 seed 설계를 검증한다. ResearchArea/Project/ProjectArea/Publication/Person/News/LabInfo/Asset/Admin-Audit 모델을 명세에 맞춘다. 확인된 2개 분야·3개 프로젝트·PI만 초기화하며 누락 정보는 null/빈 목록으로 유지한다.
4. CRUD·상태·순서·미리보기·업로드 validation/alt/권리·감사/내보내기를 단계적으로 구현한다. 비공개 레코드/파일을 정적 bundle·공개 API에서 노출하지 않는다. 관리자 지정 및 파일 공개 경계는 사용자 확인 후 확정한다.
5. 승인 기준: 비인가 쓰기 차단, draft 미노출, 새로고침 후 영속성, 업로드 검증, export/restore 실제 검증. 미지원이면 제약/대안을 보고하고 임의 외부 서비스를 붙이지 않는다.

### Step 09 — 통합 검증 및 실제 콘텐츠

1440/1024/768/390px 11화면, 320px 추가 확인. 가로 넘침, 실제 폰트, 이미지, 콘솔, 제목/링크, 키보드/포커스, 메뉴, hash 직접 접근·뒤로가기, all/ai/css 및 논문 검색 조합·빈 상태를 검증한다. Home 랜덤 이동/포인터 반발, A/B/C/D, pause/reduced-motion, 화면 밖/탭 숨김, 반복 경로 전환 루프/observer 누수를 확인한다. 관리자/API 권한·업로드·공개 상태·백업 복구를 테스트한다. 사용자에게 실제 논문·학생·뉴스·이메일 및 문구/자산 공개 권리 증빙을 받아 등록한다. 테스트 데이터는 운영과 분리한다.

### Step 10 — 사용자 승인 후 공개

권한·공개 옵션과 저장 한도를 재조회하고 noindex/검색 노출 정책, URL/도메인, 공개 콘텐츠를 확정한다. 사용자 승인 전 공개하지 않는다. 배포 시 비로그인 공개 조회와 관리자 비인가 차단을 함께 검증한다. 코드 rollback과 DB/R2 복구 계획은 분리하며 배포 전 데이터를 백업한다.

## 진행 판단 / 미확정 사항

**Step 07의 기준 재현 작업을 시작할 초기 준비는 완료했다.** 다만 디자인 동일성 승인 전에 브라우저 기준 화면을 확보해야 한다. Sites 등록 성공을 운영 기능 구현 가능성 전체의 실증으로 취급해서는 안 된다.

이 단계에서 사용자 추가 입력 없이 할 수 있는 분석·초기화는 완료했다. 이후 단계에서 필요한 결정은 초기 콘텐츠 관리자 계정/역할, 실제 연구실 레코드, 문구와 모든 이미지의 공개 권리, 최종 도메인 및 검색 노출 정책이다. 현재 Sites 계정에 보이는 이메일을 연구실 이메일이나 관리자로 임의 채택하지 않았다. Step 07 및 그 이후 구현·공개 배포는 별도 단계 요청을 받은 뒤 진행한다.
