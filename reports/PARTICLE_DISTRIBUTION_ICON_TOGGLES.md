# Particle Distribution 아이콘 토글

2026-12-15. 사용자 확인에 따라 **Home과 People의 기존 컨트롤**만 변경했다. 최초 요청의 Publications는 대상이 아니며 수정하지 않았다. GitHub 푸시·공개 배포 없음.

## 구현

- `site/scripts/particle-mode-control.mjs`: 두 페이지가 재사용하는 SVG 아이콘 토글. 13개 dot을 분산/밀집 배치하고 텍스트·화살표·구분 문자를 제거했다. 기존 data-pointer-mode / data-people-pointer-mode와 aria-pressed를 유지했다. 각 버튼에 요청한 영문 aria-label과 title 툴팁을 적용했다.
- `site/src/styles/particle-mode-control.css`: 기존 브랜드 Classic Navy 토큰(#315579), Off-white(#FAFAF7), 흰색 dot과 얇은 테두리를 사용하는 캡슐형 토글. SVG 24×24px, 버튼 44×28px, 전체 약 94×34px. 기본 HTML 버튼으로 포인터·터치 활성화와 Enter/Space를 지원한다. 선택 상태는 색상과 명확한 배경으로 구별한다.
- hover 가능한 포인터에서 분산 아이콘은 1.16배, 밀집 아이콘은 .78배로 300ms에 걸쳐 변하며, 이탈 시 같은 시간으로 복귀한다. 배경과 글리프 색상도 300ms 전환한다. 반복 애니메이션은 없고 prefers-reduced-motion에서는 전환·아이콘 변형을 중지한다.
- `site/src/pages/index.html`, `site/src/pages/people.html`: 기존 오른쪽 하단 래퍼 안에 공통 컴포넌트를 배치했다.
- `site/src/styles/home-hero.css`, `site/src/styles/people.css`: 이전 텍스트 버튼 스타일을 제거했다. 부모 영역의 정렬은 유지했다.
- `site/scripts/build.mjs`: 공통 컴포넌트 렌더링 및 새 CSS 복사·링크. 변경된 스타일은 버전 URL로 캐시를 갱신한다.

기존 Home/People 애니메이션 스크립트는 커밋 HEAD와 동일함을 비교했다. 입자 수식·반응 방식·색상·드래그·속도·데이터는 변경하지 않았다. 다른 콘텐츠·타이포그래피와 페이지 구조는 유지했으며 컨트롤 자체는 기존보다 약 4px 높다. 원본 prototype은 수정하지 않았다.

## 검증

- `node site/scripts/build.mjs`: 41개 라우트 성공.
- `node --check site/dist/app.js`, whitespace 검사 통과.
- 생성된 두 페이지에 접근 가능한 버튼 2개, 기본 선택, 원래 이벤트 속성, SVG 아이콘과 표시 텍스트 제거 확인. Publications 소스 및 Home/People 동작 스크립트의 HEAD 동일성 확인.
- People 런타임 테스트 10개 통과.
- Home 기존 런타임 테스트 3개는 오래된 테스트 DOM 모형에 querySelectorAll이 없어 실행 실패했다. 통과로 처리하지 않았으며 이 작업을 위해 기존 애니메이션 코드를 바꾸지 않았다.
- 실제 브라우저 1440×900 및 390×844에서 두 페이지의 버튼 활성화, 키보드 Enter/Space, 오른쪽 배치, 선택 표시 및 가로 넘침 없음을 확인했다. 선택 상태가 안정된 뒤 Navy rgb(49,85,121) / White rgb(255,255,255), 비선택 Off-white rgb(250,250,247) / Navy를 확인했다. hover 시 밀집 아이콘의 .78 변형과 0.3s 전환을 확인했다. 초기 Home SVG 크기 상속 문제를 수정하고 두 화면에서 24px로 다시 확인했다.
- 브라우저 viewport override는 검증 후 해제했다. 모바일 실기기 터치, OS의 실제 모션 감소 설정 및 전체 사이트 회귀 검증은 수행하지 않았다.

로컬 미리보기는 127.0.0.1:4173의 정적 서버로 확인했다. 게시된 Vercel 사이트는 변경하지 않았다.
