# Research 콘텐츠 및 구조 개편

2026-12-08 · 로컬 미리보기 · 공개 배포 없음

## 결과와 미리보기

http://127.0.0.1:4173/#/research

사용자가 첨부한 Research Page Content & Structure Update의 문구를 그대로 데이터로 옮겼다. Hero 제목은 Research.로 변경하고 핵심 문구와 소개 문구를 추가했다. Hero의 기존 figure/SVG/Canvas와 모션 코드는 보존했다.

Hero 바로 아래에 Our Research Framework를 2열로 배치했다. Humans, AI & Society 아래 4개 Area, Computational Communication & Social Science 아래 2개 Area를 배치했다. 여섯 영역 모두 연구 질문, Research Focus, Key Research Topics, Methods를 제공한다. 번호·제목·기존 이미지는 왼쪽, 본문과 관련 프로젝트는 오른쪽이며 모바일에서는 1열이다. 기존 승인 이미지 2개를 각 Pillar에서 재사용했고 외부 이미지나 새 장식을 추가하지 않았다.

Off-white 배경, Muted Navy 제목, 지정된 Humans/AI/Society 강조색과 얇은 구분선을 적용했다. 카드·그림자·아이콘은 추가하지 않았다. 하단에 요청한 Explore Our Projects. CTA와 Projects 링크를 추가했다.

## 탐색과 호환성

프레임워크의 여섯 링크는 해당 영역으로 부드럽게 스크롤하고 키보드 포커스와 URL을 함께 갱신한다. 모션 감소 설정에서는 즉시 이동한다. 이 이동은 Hero 애니메이션을 다시 초기화하지 않는다.

새 ID: `human-ai-interaction`, `ai-agency-autonomy`, `ai-ai-interaction`, `ai-society-coevolution`, `computational-communication`, `computational-social-science`.

기존 `#/research/ai`는 Pillar I로, `#/research/css`는 Computational Social Science로 연결된다. 기존 프로젝트 `areaIds`의 ai/css 값과 필터는 유지한다. 새 세부 연결은 별도의 `researchAreaIds` 배열을 사용한다. 프로젝트 관리자에 여섯 영역의 복수 선택 항목을 추가했고 기존 H–A–S 관련성 점수와 기존 영역 필터 입력은 유지했다. 관리자 저장 후 Research 페이지를 새로고침하면 다시 빌드된 관련 목록이 반영된다.

## 실제 프로젝트 연결

| 실제 프로젝트 | 새 Research Area | 연결 근거 |
| --- | --- | --- |
| LLM Sycophancy in AI-Assisted Journalism | Human–AI Interaction | 기존 연구 질문과 실험 방법이 AI와 기자의 상호작용·판단을 명시 |
| Investor Communication & Stock Price Dynamics | Computational Communication, Computational Social Science | 기존 Human–LLM content analysis 방법과 css 연결을 보존 |
| User Perceptions of AI-Generated Music | Human–AI Interaction, Computational Social Science | 기존 청취자 인식·반응 연구 설명과 css 연결을 보존 |

이 연결은 기존 프로젝트의 문구·방법·분류에 근거한 초기 편집 매핑이며 프로젝트 관리자에서 수정할 수 있다. AI Agency & Autonomy, AI–AI Interaction, AI, Society & Co-evolution은 근거가 확인된 연결이 없어 Related Projects 목록을 생략했다. 새로운 프로젝트·실적·관련성 점수는 만들지 않았다. 기존 사용자가 입력한 점수·상태·프로젝트 간 관계는 변경하지 않았다. 기존 문구·이미지의 공개 권리는 여전히 미확인이다.

## 변경 파일

- `site/src/pages/research.html`: 새 Hero 문구 슬롯과 프레임워크/상세 콘텐츠 슬롯. 기존 Hero figure 보존.
- `site/src/content/research.json`, `copy.json`: 사용자 제공 2 Pillar·6 Area 및 Hero 문구.
- `site/src/content/projects.json`: 별도 `researchAreaIds` 추가. 기존 필드 유지.
- `site/scripts/research-page.mjs`: 데이터 기반 프레임워크·상세·공개 프로젝트 링크 렌더링.
- `site/scripts/build.mjs`: Research 렌더링과 전용 CSS 빌드 연결.
- `site/src/styles/research-framework.css`: Research에만 적용되는 반응형 스타일.
- `site/src/ui/initialize.js`: Research 내부 링크의 스크롤·포커스 처리.
- `site/public/admin/projects.html`, `projects.js`: 별도 연구 영역 복수 선택.
- `site/tests/research.test.mjs`, `runtime.test.mjs`, `tests/fixtures/pre-framework-research.html`: 새 구조/연결 검증 및 이전 Hero 보존 비교.
- `site/src/content/provenance.json`, `site/README.md`, 이 보고서와 `site/dist/` 빌드 산출물.

Home, About, Projects, Publications, People, News, Contact의 페이지 템플릿·디자인·애니메이션은 변경하지 않았다. 추가 CSS는 Research 고유 클래스로 범위를 제한했다.

## 검증

- 빌드 성공.
- `npm --prefix site test`: 53개 모두 통과. 새 구조, 여섯 대상 ID, 기존 링크 별칭, 실제 프로젝트 매핑, 비공개·삭제 프로젝트 제외, HTML 이스케이프 검증 포함. Research Hero figure가 변경 전과 동일하며 나머지 페이지의 기존 계약을 유지하는지 확인했다.
- `python -m unittest tools/test_project_admin.py`: 격리된 임시 데이터로 기존 관리자 API 테스트 3개 통과. 실제 프로젝트에 테스트 데이터를 저장하지 않았다.
- 실제 브라우저 1440×1000: Hero·2열 프레임워크·여섯 영역의 좌우 배치와 이미지 로딩 확인. 여섯 내부 이동의 URL/포커스, 마지막 영역 스크롤 위치 확인.
- 실제 브라우저 390×844: Hero와 상세 배치 확인. 여섯 영역 모두 1열이며 질문/주제가 존재하고 가로 넘침 없음 확인.
- Related Projects의 실제 3개 상세 페이지 이동, 하단 Projects CTA, 기존 css ID 존재 확인. 확인한 브라우저 콘솔 오류 없음.
- 브라우저에서 발견한 Related Projects 제목 위 여백을 전용 CSS에서 수정하고 재빌드했다.
- 승인 원본 SHA256 `3bd866e1cd5eb4169176835e72268a936020ec796e4842972d5d98d88451ac1b` 유지.

## 제약과 다음 작업

실제 모바일 장치·스크린리더 검증과 신규 관리자 체크박스의 브라우저 저장 왕복은 별도 수행하지 않았다. 기존 관리자 API는 로컬 전용이며 Sites 클라우드 인증/DB 연결과 공개 배포는 이번 범위에 포함하지 않는다.

새로운 실제 프로젝트가 등록되면 관리자에서 Research page areas를 복수 선택해 연결한다. 초기 편집 매핑을 연구 책임자가 검토하고 필요한 경우 수정할 수 있다. 현재는 로컬 미리보기만 갱신했으며 공개 배포하지 않았다.
