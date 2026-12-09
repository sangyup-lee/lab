# 기능 요구사항 | 운영용 CCAI Lab Website

현재 원본에 존재하는 기능과 새로 제안하는 운영 기능을 구분한다. 관리자 화면/DB는 아직 구축되지 않았으며 아래는 권장 요구사항이다.

## 1. 공개 사이트 (필수)
- 기존 8개 메뉴와 3개 상세 페이지 유지, 링크/뒤로가기/직접 URL 접근 동작.
- Research에서 연구 분야별 설명 및 관련 프로젝트 이동.
- Projects 분야별 필터(all/ai/css) 및 상세 페이지, 관련 연구 링크.
- Publications 제목·저자 등 텍스트 검색, 연도·분야 필터 조합, 결과 수 및 빈 상태 표시. 기존 원본은 논문 레코드가 없어 데이터 추가 후 테스트 필요.
- People: PI, Doctoral Students, Master's Students, Alumni 구분.
- News 날짜 기준 목록, Contact 기존 소속 및 확인된 연락처만 노출.
- 모든 공개 페이지는 관리자 인증 없이 읽을 수 있게 구성하되 실제 Sites 공개 권한 확인 후 공개한다.

## 2. 관리자 기능 (신규 제안)
- `/admin` 또는 지원 가능한 별도 관리자 경로. 공개 메뉴에는 관리 링크를 강제 추가하지 않는다.
- 관리자/편집자 권한(초기에는 관리자 1인만으로 시작 가능), 권한 부여·회수. 인증 수단은 플랫폼 검증 후 결정.
- Research, Projects, Publications, People, News, Lab Information 등록·수정·보관/삭제, 정렬, 공개/비공개 및 미리보기.
- 이미지 업로드/교체, alt text, 파일 유형·크기 제한, 출처/사용 권한 관리.
- 수정 결과가 영속 저장되고 재접속 후에도 유지. 미공개 콘텐츠는 공개 API/페이지에 나타나지 않음.
- 삭제 확인, 유효성 검사, 중복 경고, 오류 메시지, 변경 기록. CSV/JSON 내보내기 및 백업은 지원 범위 내 구현.

## 3. 권장 데이터 모델 (기술 중립)
| 엔티티 | 주요 필드 |
|---|---|
| ResearchArea | id, slug, title, summary, questions, methods, sortOrder, status |
| Project | id, slug, title, summary, question, approach, imageId, relatedProjectIds, featured, status, sortOrder |
| ProjectArea | projectId, areaId |
| Publication | id, title, authors, year, venue, doi, url, areaIds, featured, status |
| Person | id, nameEn, nameKo, role, affiliation, bio, photoId, profileUrl, sortOrder, status |
| News | id, slug, title, date, summary, body, status |
| LabInfo | name, affiliation, mission, contactEmail, address, links |
| Asset | id, storageKey, alt, mimeType, rights, createdAt |
| Admin/Audit | platformUserId, role, action, entityId, timestamp (지원 가능 시) |

공통: 고유 ID, 생성/수정 시간, draft/published/archived 상태, 참조 무결성. DB 엔진에 맞게 관계형/문서형 구현을 선택한다. 원본 2개 연구 분야, 3개 프로젝트, PI 및 연구실 소개를 초기 데이터로 변환하되 누락값은 null. 실제 논문·뉴스·학생 데이터는 등록 전까지 없음.

## 4. 비기능 및 보안
서버 권한검사, 입력 검증/출력 이스케이프, 안전한 URL, 업로드 검증, CSRF 등 해당 환경의 보호, 비밀값 서버 관리. 관리자/API 직접 접근을 비인가 계정으로 테스트. 테스트 데이터는 운영 데이터와 분리. 개인정보 및 저작권 확인. 키보드 접근, focus, reduced-motion, 모바일 대응, 오류·로딩·빈 상태, 페이지 제목과 메타데이터. 원본의 noindex는 미리보기에서 유지하고 공개 시 검색 노출 정책을 사용자와 확정한다.
