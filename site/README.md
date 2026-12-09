# CCAI Lab — Design 10 방문자 사이트

승인된 `../prototype/design10-hybrid-diverse-motion.html`에서 출발한 HTML/CSS/JS 구현이다. 사용자 승인에 따른 후속 변경은 별도 모듈에 적용한다. Projects는 Interactive Research Universe와 로컬 프로젝트 편집기를 제공한다. 외부 런타임 패키지, 폰트 다운로드, DB, localStorage 데이터 저장은 없다. 원본을 수정하지 않는다.

## 실행 및 빌드

Node 26에서 확인했다. 패키지 설치가 필요 없다.

```text
npm run build
npm test
```

빌드 결과는 `dist/`이며 `.openai/hosting.json`의 static 출력 경로와 같다. 배포 전에는 반드시 빌드를 실행한다. 로컬 QA는 작업 공간 루트에서 `python tools/preview_server.py` 후 `http://127.0.0.1:4173`을 연다. `/reference.html`은 읽기 전용 원본을 비교용으로 제공하며 Sites 배포에는 포함되지 않는다. QA 서버는 루프백에만 바인딩하며 `.git`·명세·보고서를 제공하지 않는다.

## 구조와 편집 경계

| 경로 | 역할 |
| --- | --- |
| `src/components/` | head, header, footer 및 공통 프로젝트 카드 |
| `src/pages/` | 기존 slug 11개 HTML template; hash route 유지 |
| `src/content/copy.json` | 페이지의 원본 문구; plain text 또는 프로젝트 필드 참조 |
| `src/content/projects.json` | 3개 프로젝트의 단일 title/summary/question/approach 데이터 |
| `src/content/routes.json` | 페이지 제목·활성 메뉴·template 매핑 |
| `src/content/records.json` | 미확정 논문·뉴스·학생·졸업생은 빈 배열, 이메일 null |
| `src/content/assets.json` | 원본 추출 이미지의 전체 해시·크기·권리 상태 |
| `src/styles/approved.css` | 원본 전체 CSS 그대로, cascade 순서 유지 |
| `src/motion/` | Home 군집 교대, Research 동적 네트워크, Projects 사람–에이전트 공생 모션, Publications 기존 Hybrid D; 나머지 페이지는 원본 유지 |
| `src/ui/` | 메뉴·필터·reveal 초기화, 논문 검색 |
| `src/router.js` | hash routing 및 페이지별 mount/dispose |
| `public/assets/` | 원본과 바이트가 같은 WebP 5개와 PNG favicon |
| `scripts/build.mjs` | template 결합·text escape·정적 결과 생성 |
| `tests/` | 원본 계약과 비교, 모션 수명 주기, 격리된 검색 fixture 테스트 |

CSS 안의 장식 SVG 2개와 hero inline SVG는 그대로 유지한다. 프로젝트 데이터의 `publicationStatus: requires-rights-review`는 권리 확인용 출처 메타데이터이며 구현된 CMS 공개 상태가 아니다. 현재 모든 파일은 소유자 전용 미리보기에서만 제공한다.

텍스트 슬롯은 `{{text:key}}`, 공통 카드는 `{{card:slug}}` 형식이다. build는 plain text를 escape하고 미해결 슬롯에서 실패한다. 프로젝트 필드 변경은 동일 문구가 쓰이는 카드·상세·관련 목록에 함께 반영된다. route/asset/area 속성 등은 아직 승인된 고정 template이며 자동 CMS 생성기가 아니다.

원본 추출 도구 `../tools/migrate_prototype.py`는 초기 이관용이다. 원본을 다시 추출하면 편집한 콘텐츠가 덮어써지므로 일반적인 빌드/배포에서는 실행하지 않는다. `tests/source-contract.json`은 원본에서 직접 산출한 화면 markup/CSS/모션 해시 기준이다. 디자인·콘텐츠 변경 시 테스트 기대값을 무작정 갱신하지 말고 승인 사유와 비교 증거를 남긴다.

## Step 08 연동 계획

현재 build-time content 계층을 향후 서버의 published-only 데이터 공급 계층으로 교체한다. Projects와 향후 Publication/Person/News/ResearchArea/LabInfo 모델은 기능 명세를 따른다. 페이지 template와 Canvas 모듈은 별도로 유지한다. 관리자 입력 HTML을 직접 삽입하지 않고 필드별 escape/검증을 적용한다.

로컬 Python 서버에는 관리자 세션 검사와 프로젝트 쓰기 API가 구현되어 있다. Sites identity, 호스팅용 DB/쓰기 API, 파일 업로드 및 데이터 migration은 아직 구현하지 않았다. private/draft/deleted 프로젝트는 공개 데이터와 새 정적 bundle에서 제외한다. 운영용 인증/데이터를 localStorage로 구현하지 않는다.

## Interactive Research Universe 및 로컬 편집

`src/motion/research-universe-model.js`는 실제 프로젝트의 관련성 점수 정규화와 관계 계산을, `research-universe.js`는 Canvas 2D의 3차원 원근 투영 및 목록 연동을 담당한다. `src/content/projects.json`이 목록·노드·상세 페이지의 공통 데이터 소스다. 점수나 키워드가 없으면 추측하지 않고 미분류로 표시한다.

루트에서 `python tools/preview_server.py`를 실행하고 `/admin/projects.html`로 접속한다. 서버 콘솔에 표시되는 프로세스 수명 한정 임시 비밀번호를 사용하거나 실행 전에 `CCAI_ADMIN_PASSWORD`를 설정한다. 비밀번호를 소스나 정적 파일에 저장하지 않는다. 로그인 후 세 관련성 점수(각 0–100), 키워드, 관련 프로젝트, 공개 상태 등을 편집할 수 있다. 저장은 원본 JSON을 검증·갱신하고 정적 파일을 다시 빌드한다. 열려 있는 Projects 화면은 표시 중일 때 최대 15초 안에 데이터를 다시 읽는다. 새 프로젝트는 기본적으로 draft이며, published 상태만 방문자에게 전달한다. published는 이 로컬 미리보기의 콘텐츠 상태이며 사이트 공개 배포나 이미지 권리 승인을 뜻하지 않는다.

로컬 서버 인증은 루프백 개발 용도다. Python 서버는 Sites 정적 호스팅에서 실행되지 않으므로 클라우드 관리자 기능에는 별도 서버 인증·DB 연결이 필요하다. 이번 작업에서는 Sites 배포·공개 범위를 변경하지 않았다. 상세 검증과 제약은 `../reports/PROJECTS_RESEARCH_UNIVERSE_UPDATE.md`를 참조한다.

## Research Framework

`src/content/research.json`의 2개 Pillar·6개 Area를 `scripts/research-page.mjs`에서 렌더링한다. 프로젝트의 `researchAreaIds`는 기존 `areaIds`(ai/css) 및 H–A–S 점수와 분리되어 있으며 로컬 편집기의 Research page areas에서 복수 선택한다. 저장 후 Research 페이지를 새로고침하면 관련 프로젝트 목록에 반영된다. 기존 `/research/ai`, `/research/css` hash 링크는 유지한다. [구현 보고서](../reports/RESEARCH_FRAMEWORK_UPDATE.md)에 매핑 근거와 검증 내용을 정리했다.

## Projects 콘텐츠 및 운영

`scripts/project-content.mjs`와 `src/ui/project-catalog.js`가 공개 프로젝트의 검색·복합 필터·상세·Home/Research/논문 연결을 공유한다. 기존 3개 프로젝트를 보완하고 새 후보 5개를 비공개 Draft로 보관한다. 관리자에서 개요·질문 목록·방법·미확정 선택 항목·연구 영역·논문 ID·도구 링크를 편집할 수 있다. 실제 논문이 없으면 논문 연결과 빈 선택 항목은 숨긴다. 운영 범위와 검증은 [Projects 개편 보고서](../reports/PROJECTS_CONTENT_STRUCTURE_UPDATE.md)에 정리했다.

## Projects 연구 그래픽

`scripts/research-graphic.mjs`의 seeded SVG를 Projects 목록·상세에서 공유한다. `src/ui/research-graphics.js`는 hover/focus 및 상세의 느린 움직임을 관리하며 화면 밖·탭 비활성·모션 감소 설정을 지원한다. 로컬 편집기에서 그래픽 유형/색/seed/밀도/모션/속도와 기존 이미지 사용 여부를 선택한다. 로그인 후 `/admin/graphics.html`에서 비공개 후보를 포함한 8종을 확인할 수 있다. 변경 범위·테스트·모바일 검증 제약은 [시각 개선 보고서](../reports/PROJECTS_VISUAL_REFINEMENT.md)에 정리했다.

## Research 분야 그래픽

`scripts/research-area-graphic.mjs`의 ResearchAreaGraphic이 분야 ID에 따라 여섯 SVG/Canvas 장면을 선택한다. `src/ui/research-area-graphics.js`는 보이는 영역만 최대 30fps로 그리고 Hover·모션 감소·탭 비활성·라우트 정리를 지원한다. 원래 사진 파일과 영역 비율은 유지한다. [구현·브라우저 검증 보고서](../reports/RESEARCH_AREA_GRAPHICS_UPDATE.md)를 참조한다.

Research Hero는 `scripts/research-orbits.mjs`의 사용자 제공 900×400 투영 수식을 사용한다. `src/motion/research-orbits.js`는 25개 궤도·75개 입자, 자동/드래그/키보드 회전, Pause/Play와 화면 밖·모션 감소 수명을 관리한다. Framework 및 검증 내용은 [Hero 개편 보고서](../reports/RESEARCH_HERO_ORBITS_UPDATE.md)를 참조한다.

## Sites hosting configuration

기존 프로젝트 ID `appgprj_6b167152ce2c8191be1e2654f8b0087c`를 유지한다. 소유자 전용 미리보기만 사용하며 공개 범위를 변경하지 않는다. 실제 저장 버전·배포 URL과 검증 결과는 `../reports/STEP07_IMPLEMENTATION_REPORT.md` 참조. Git 저장소에 비밀번호나 토큰을 추가하지 않는다.
