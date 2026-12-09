# Projects 콘텐츠·구조 및 데이터 연동 개편

2026-12-08 · 로컬 미리보기 · 신규 공개/사이트 배포 없음

## 미리보기와 구성

- 방문자: http://127.0.0.1:4173/#/projects
- 로컬 관리자: http://127.0.0.1:4173/admin/projects.html

Hero의 Projects. 제목, 핵심 문구와 소개를 요청한 내용으로 적용했다. 이어서 기존 Interactive Research Universe, Featured Projects, All Research Projects, From Questions to Discoveries. CTA 순으로 배치했다. CTA는 Research와 Publications로 연결한다.

Universe의 기존 구슬 표현, 색상, 그룹 배치와 랜덤 수렴·회전, 프로젝트 관성 이동, 마우스 반응·느린 복귀, 드래그·확대·Pause/Play·모션 감소·화면 밖 정지 알고리즘을 유지했다. 이번 변경은 콘텐츠/필터/목록과의 연동에 한정한다. 기존 Home 및 다른 페이지의 디자인과 애니메이션은 변경하지 않았다.

Featured는 실제 공개 상태와 관리자 featured 설정을 우선한다. 현재 기존 공개 프로젝트 3개가 모두 featured이므로 이 3개를 표시한다. 새 대표 연구 후보를 임의로 승격하지 않았다. 대표 목록은 기존 이미지와 최소한의 2열 그리드이며 모바일은 1열이다.

## 데이터 처리와 신규 후보

기존 3개의 ID·slug·상세 URL·이미지·원래 제목과 요약·기존 question/approach·사용자가 입력한 H–A–S 점수·진행 상태·Featured·기존 관계를 유지했다. 제공된 P06–P08의 개요, 질문 목록, 방법, 키워드와 연구 영역을 보완했다. 기존에 연결된 연구 영역은 삭제하지 않고 추가 요청을 합쳤다. P07/P08의 새 후보 제목은 `candidateTitle`로 보관하여 기존 공개 이름을 자동으로 바꾸지 않았다.

| 후보 | 처리 |
| --- | --- |
| P01 AI Sycophancy in Human–AI Interaction | 신규 Draft |
| P02 Action Sycophancy and AI Autonomy | 신규 Draft |
| P03 AI Goal Pursuit, Alignment, and Deceptive Behavior | 신규 Draft |
| P04 Multi-Agent Communication and Emergent Social Phenomena | 신규 Draft |
| P05 AI Trust and Health Information | 신규 Draft |
| P06 LLM Sycophancy in AI-Assisted Journalism | 기존 project-ai-assisted-journalism 보완 |
| P07 Social Perceptions of AI-Generated Music | 기존 project-ai-generated-music 보완 |
| P08 Investor Communication and Financial Market Dynamics | 기존 project-investor-communication 보완 |

신규 5개는 `visibility: draft`, `featured: false`, `status: null`, H–A–S 점수 모두 null이다. 수행 여부·실적·연구자·연구비·연구 결과는 생성하지 않았다. P01은 기존 기자 대상 연구보다 범위가 넓으므로 별도 후보로 보관했다. 기존 실적·관계·권리 메타데이터는 삭제하지 않았다.

`visibility`가 실제 방문자 공개 상태다. 기존 `publicationStatus: requires-rights-review`는 권리 확인 메타데이터이므로 덮어쓰지 않았다. 관리자 화면에는 Visibility / Publication status로 실제 공개 상태를 표시한다. 여기서 published는 로컬 방문자 데이터에 포함한다는 뜻이며 사이트 공개 배포 또는 저작권 승인을 의미하지 않는다.

## 검색, 필터, 상세

제목/키워드 검색, 2 Pillar, 6 Research Area, H–A–S Domain, 상태, Featured 필터를 조합한다. 기존 ai/css 필터도 보존했다. 하나의 공통 판정 함수를 Universe 노드, 선택 버튼, Featured 및 전체 목록에 사용한다. 검색과 필터 결과가 없으면 빈 상태를 제공하고 Clear filters로 복원한다. 점수가 없는 프로젝트의 Domain은 계속 Unclassified다.

상세 페이지는 제목·요약·개요·질문·방법·기여·결과·연구 영역·키워드·상태·연구자·연구비·논문·도구·관련 프로젝트의 공통 구조를 사용한다. 실제 값이 없는 선택 항목은 숨긴다. 기존 세 상세 페이지의 이미지와 Hero figure/애니메이션은 유지했다. 공개되지 않은 프로젝트 상세 URL은 Project unavailable로 처리한다.

## 관리자와 자동 반영

관리자는 개요, 복수 질문, 방법, 기여/결과, 연구자, 연구비, 등록된 논문 ID, HTTPS 도구 링크를 편집할 수 있다. 기존 연구 영역·관련 프로젝트·점수·상태·공개 여부·Featured 입력을 유지했다. 서버에서 권한·CSRF·동일 출처·revision 충돌과 신규 필드 유형·연구 영역/논문 ID·도구 URL을 검증한다.

관리자 저장은 동일한 JSON 원본을 갱신하고 정적 결과를 재빌드한다. 열려 있는 방문자 페이지는 최대 15초 주기로 공개 데이터만 다시 읽는다. Home Selected Projects, Research Related Projects, Projects Universe/Featured/전체 목록, 프로젝트 상세와 관련 논문 정보가 같은 데이터를 사용한다. 비공개로 바뀐 상세 페이지가 열려 있으면 다음 갱신에서 unavailable로 전환한다. 신규 공개 상세 페이지도 런타임에 생성한다.

현재 실제 논문 레코드는 0개다. 등록된 공개 논문이 존재할 경우에만 상세에서 해당 논문 위치로 이동하는 링크와 Publications 목록의 역방향 프로젝트 링크를 렌더링한다. 논문이 없으므로 현재 Publications의 시각적 빈 상태는 바꾸지 않았다. 논문 CRUD와 Sites 클라우드 DB·인증은 이번에 구축하지 않았다.

## 변경 파일

- `site/src/content/projects.json`, `copy.json`: 신규 비공개 후보와 기존 상세 보완, Hero 문구.
- `site/src/pages/projects.html`: 요청한 섹션 순서와 필터·CTA.
- `site/scripts/project-content.mjs`: 공개 데이터 필터, 복합 필터 판정, 카드/상세/실제 논문 연결 렌더링.
- `site/scripts/build.mjs`: Featured/상세/논문 연결 빌드와 새 공통 모듈·CSS 연결.
- `site/src/ui/project-catalog.js`, `router.js`: 데이터 자동 갱신과 비공개 상세 접근 처리.
- `site/src/motion/research-universe.js`, `research-universe-model.js`: 승인 모션은 유지하고 공통 필터·Featured·상세 데이터 연동 추가.
- `site/src/styles/project-content.css`: Projects와 상세에만 적용되는 최소 스타일.
- `site/public/admin/projects.html`, `projects.js`, `tools/preview_server.py`: 확장 편집 필드와 서버 검증.
- `site/tests/project-content.test.mjs`, `universe.test.mjs`, `runtime.test.mjs`, `tests/fixtures/pre-project-content.json`, `tools/test_project_admin.py`: 데이터/접근/필터/연동 검증.
- `site/README.md`, `site/src/content/provenance.json`, 이 보고서와 `site/dist/` 산출물.

## 검증 결과

- 빌드 성공.
- `npm --prefix site test`: 최종 전체 57개 모두 통과. 별도 프로젝트 콘텐츠 테스트 4개, Universe/Research 포함 관련 테스트 16개도 통과했다. 공개 원본 3개 유지, Draft 5개 접근 제외, 필터 조합, 선택 항목 숨김, HTML 출력 이스케이프, 데이터 변경 후 Home/Research/상세 갱신을 검증했다.
- 관리자 API 테스트 4개 통과. 임시 데이터에서 확장 필드 저장·새 영역/안전하지 않은 도구 URL 거부·Draft 공개 전환·비인가/CSRF/충돌을 확인했다. 테스트를 위해 실제 신규 후보를 공개하지 않았다.
- 실제 브라우저 1440×1000 및 390×844: Hero와 Universe, 대표 2열/모바일 1열, 필터, 상세 화면 확인. 모바일에서 가로 넘침 없음.
- 제목/키워드 검색과 Pillar·Area·상태·Featured 조합, H–A–S 미분류 빈 결과, 필터 초기화, Universe 선택 버튼 수와 Featured 결과 동기화 확인.
- 대표 카드에서 Locate in universe 선택 시 Universe와 두 목록의 해당 카드 강조 확인. 상세의 개요·질문·방법·영역·키워드·상태 표시와 미확정 항목 숨김 확인.
- Draft 직접 URL 차단과 Research/Publications CTA 이동 확인. 브라우저 콘솔 오류 없음.
- 관리자 실제 로그인, 8개 프로젝트 목록 및 신규 Draft의 비공개·미확정 상태 확인. 기존 공개 프로젝트의 값을 변경하지 않고 저장 성공 확인.
- 브라우저에서 발견한 Featured 그리드의 기존 12열 span 간섭을 Projects 전용 CSS에서 수정했다.
- 승인 원본 SHA256 `3bd866e1cd5eb4169176835e72268a936020ec796e4842972d5d98d88451ac1b` 유지.
- 실제 빌드의 방문자 bundle/snapshot에도 Draft 5개의 제목과 ID가 없고 공개 프로젝트 3개만 포함됨을 추가 확인했다.

## 제약과 다음 작업

실제 논문이 없어 Publications 상호 연결은 격리된 fixture로 검증했다. 실제 터치 장치·스크린리더·저사양 성능, 관리자 변경 후 모든 페이지에서 15초 갱신하는 브라우저 왕복은 별도 검증하지 않았다(갱신은 단위/통합 테스트로 확인). 서버를 재시작해 관리자 세션이 초기화되었으며 새 임시 비밀번호는 로컬 서버 콘솔에 표시된다. 관리자 미리보기 탭은 다시 로그인해 준비했다.

현재 관리자 API는 루프백 개발 서버 전용이다. Sites 정적 호스팅에는 Python 서버가 실행되지 않으므로 클라우드 운영에는 별도 인증/DB/쓰기 API 연결이 필요하다. 신규 후보의 수행 여부·상태·점수·Featured와 공개 권리는 관리자가 확인한 뒤 결정해야 한다. 사용자 승인 없이 새 후보를 공개하거나 사이트를 배포하지 않았다.
