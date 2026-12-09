# ChatGPT Sites 지원 범위 확인

확인일: 2026-12-07 (Asia/Seoul). **문서에 설명된 지원**, **현재 계정에서 확인한 상태**, **실제 동작 미검증**을 구분한다.

## 실제 계정 / 로컬 환경

`list_sites` 성공 후 `create_site`를 한 번 호출하고 `get_site`로 결과를 확인했다. 기존 CCAI 시안은 열거나 변경하지 않았다.

| 항목 | 관찰 결과 |
| --- | --- |
| 프로젝트 | `appgprj_6b167152ce2c8191be1e2654f8b0087c` |
| 제목 / slug | CCAI Lab — Design 10 개발 / `ccai-lab-design10-20261207` |
| status / 사용자 역할 | active / owner |
| 접근 | custom, 허용 사용자 1명(owner), 그룹 0개 |
| 선택 가능한 공개 범위 | custom, public (현재 public 아님) |
| 버전 / 배포 / preview | latest_version_number=0, current_live_url=null, current_preview_url=null |
| 인증 / 소스 | auth_client_id 존재, 소스 저장소 credential 제공됨. 비밀값은 파일/출력에 저장하지 않음 |

프로젝트 ID는 `site/.openai/hosting.json`에 즉시 저장했다. 등록만 했으며 소스 push·버전 저장·DB 생성·R2 생성·배포·공유 변경은 하지 않았다. `publish_on_push`도 요청하지 않았다. 공개 가능 옵션의 존재는 비로그인 접근 성공을 뜻하지 않는다.

Windows PowerShell, Node v26.7.0, Python 3.14.6, Git 실행 가능. 로컬 명세와 1.57MB 원본 읽기 성공. 작업 디렉터리는 `site/`, 로컬 Git 초기화 완료. 패키지 설치 없음. 현재 폴더가 Sites에 자동 연결되거나 업로드된 것은 아니다.

## 지원 / 제약 / 확인 수준

| 기능 | 근거로 확인한 지원 | 이번 단계 결과 및 제약 |
| --- | --- | --- |
| 정적 프런트엔드 | 공식 번들 SKILL의 buildless HTML/JS, static 출력(dist 등)+index.html 계약 | 원본에 가장 작은 시작 구성. manifest만 준비, dist/index.html 미생성 |
| 서버 / 프레임워크 | 번들에 Vinext starter 및 Worker ESM starter 제공. Worker `dist/server/index.js` default fetch export 계약 | 서버 구현·설치·빌드 미실행. 모든 Next.js/Node 기능을 지원한다고 가정하지 않음 |
| 서버 실행 환경 | 번들 지침: Cloudflare Workers, isolate 128MB. 공개 개발 문서: HTTP/HTTPS/WebSocket, raw TCP 미지원 | 상시 Node 서버·로컬 디스크 영속성·임의 DB 연결을 전제로 하지 않음 |
| DB | 번들 storage: D1, 논리 binding 보통 DB, Drizzle schema/SQL migration. 공개 문서: Site별 10GB | 이 프로젝트 D1 미생성·CRUD/영속성 미검증. 로컬과 hosted DB 별개 |
| 파일 | 번들 storage: R2, 서버 env binding 보통 BUCKET. 공개 문서: 고정 Site별 저장 용량 한도 없음 | 업로드·파일 크기·MIME·공개/비공개 전달 및 계정별 실효 한도 미검증. 무제한 트래픽/비용 보장 아님 |
| 로그인 | 번들 identity: Sites가 인증, 서버에 Site별 stable user ID와 email 전달, public에서는 익명 허용 | auth_client_id 생성 확인. 실제 로그인·로그아웃·헤더 신뢰 경계·미인증 요청 테스트 미실행 |
| 관리자 권한 | 서버 helper getChatGPTUser / requireChatGPTUser 및 작업별 authorize 필요 | 인증만으로 admin이 되지 않음. 콘텐츠 관리자 역할/초기 관리자 지정은 별도 구현·검증 필요 |
| 공개 설정 | 공식 도움말 및 실제 available_access_modes 확인 | 현재 owner만 허용. public 설정/외부 초대/비로그인 테스트 미실행 |
| URL | 등록 slug 및 Sites 플랫폼 URL 지원 | 배포 전 접근 가능한 사이트 URL 없음. 예상 주소를 배포 링크로 제시하지 않음 |
| 자체 도메인 | 공식 도움말 및 네이티브 add/list/refresh 도구 존재 | 소유 도메인·DNS 변경 권한 필요. 이 프로젝트의 연결 가능 여부/SSL/DNS 미검증, 연결하지 않음 |
| 환경변수/secret | 번들 지침 및 네이티브 도구 제공 | 이 프로젝트 값 설정 없음. 브라우저 bundle/저장소/manifest에 비밀값 금지 |
| 백업/복원 | 도움말: 이전 코드 버전 복원은 DB/업로드 파일 복원과 별개 | DB+파일 통합 백업/복원 내장 기능으로 가정 금지. export/import 및 복구 리허설 설계 필요 |
| 로컬 브라우저 | CUA 실제 호출, file URL 차단 응답 | 캡처/녹화 0개. 보안 정책이 금지한 우회는 하지 않음 |

## 이 프로젝트의 기술 결정

Step 07 첫 재현은 정적 HTML/CSS/JS로 원본과 동일하게 만들고 hash routing을 유지하는 안을 채택한다. 원본을 복제·구현하는 작업은 아직 시작하지 않았다. 원본 CSS cascade와 Canvas 함수를 유지할 수 있으며 불필요한 UI 템플릿·reset을 피할 수 있다.

관리 기능이 필요한 Step 08에는 서버가 필수다. 별도 승인된 단계에서 Worker ESM으로 기존 정적 프런트엔드+서버 API를 유지할 수 있는지 먼저 검증하고, 통합 서버 렌더링이 필요하면 Vinext starter를 대안으로 검토한다. **현재 서버 프레임워크를 확정하거나 초기 템플릿을 적용하지 않았다.** D1/R2 및 platform identity는 문서상 지원이지만 실제 프로젝트 통합 성공은 아직 주장할 수 없다.

공개 조회 API는 published만 반환하고, draft/archived/원본 파일을 공개 정적 bundle에 포함하지 않는다. 쓰기는 로그인+서버 관리자 역할을 확인한다. 플랫폼 Site editor 권한과 콘텐츠 관리자 권한은 별개다. 초기 관리자 계정은 사용자가 지정한 뒤 서버 역할로 등록하고 클라이언트에 비밀번호/토큰을 넣지 않는다. 외부 인증·DB 서비스를 임의 도입하지 않는다.

## 근거

공개 웹 문서(확인일 동일):

- [Creating and using ChatGPT Sites](https://help.openai.com/en/articles/20001339-creating-and-using-chatgpt-sites): 비공개 기본값, 공개 범위, DB/파일 한도, 도메인, 버전과 데이터 복구의 차이.
- [공식 Sites 개발 안내](https://developers.openai.com/codex/sites) (현재 ChatGPT Learn 안내로 이동): 지원 프로토콜과 D1/R2 한도.

현 세션에서 읽은 공식 설치 번들(로컬 경로, 해당 버전에 한정):

- `C:/Users/yyup7/.codex/plugins/cache/openai-curated-remote/sites/1.1.7/skills/sites/SKILL.md`
- 같은 디렉터리의 `references/storage.md`, `references/identity-and-secrets.md`, `references/preview/local.md`
- 네이티브 Sites `create_site`, `get_site`, `list_sites`의 실제 응답 및 도구 스키마.

지원 문서 확인을 프로젝트의 런타임 실증과 혼동하지 않는다. 권한/한도/지원 방식은 Step 08·10 시작 때 다시 확인한다.
