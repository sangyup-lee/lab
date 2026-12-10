# People Repel / Attract 전환

2026-12-11. People 애니메이션 아래 오른쪽에 Home과 동일한 Repel / Attract 메뉴를 추가했다. 기존 Visual / Community 표시 모드와 독립적으로 작동한다. 기본값은 Repel이며 두 표시 모드 모두 적용된다.

변경 파일: `site/src/pages/people.html`, `site/src/styles/people.css`, `site/src/ui/people.js`, `site/tests/people-runtime.test.mjs`, `site/scripts/build.mjs` 및 이 보고서.

큰 노드, 작은 주변 입자와 연결선 제어점에 같은 필드를 적용했다. 기존 Repel 수식과 반응·복귀 시간 상수는 유지했다. Attract는 커서까지 거리의 최대 70%로 변위를 제한해 한 점에 겹치는 것을 줄인다. 반응 방향은 500ms 시간 상수로 보간한다. 화면 경계 제한, 노드 선택, 프로필 연결, 위성의 독립적인 움직임, 협업 링크 규칙과 모션 감소 접근성은 유지한다. 이벤트는 기존 AbortController로 정리한다.

브라우저의 이전 people.css 캐시 때문에 새 메뉴 스타일이 처음 적용되지 않았다. 빌드의 CSS URL에 버전을 붙여 최신 스타일을 로드하도록 했다. 수정 후 오른쪽 정렬·14px·선택 밑줄이 반영됨을 확인했다.

검증: 41개 라우트 빌드, app.js 문법 및 whitespace 검사 통과. People 런타임 테스트 10개 통과(표시 모드 전환, 선택, 화면 밖·탭 비활성·모션 감소 정지, 실데이터 갱신, 포인터 반응/복귀, 입자 드리프트, 군집과 연결선 추종, 프레임 경계, 링크 페이드, 새 인력 제한과 마운트 정리). 실제 브라우저의 약 477px 너비에서 두 메뉴 선택과 Community 전환, Enter로 Repel 복귀, 메뉴 스타일과 가로 넘침 없음을 확인했다. 모바일 실기기, 넓은 데스크톱 화면의 별도 시각 검증 및 전체 회귀 테스트는 수행하지 않았다.

Home의 이전 미커밋 변경은 유지했다. 다른 페이지의 디자인이나 애니메이션은 변경하지 않았다. GitHub 푸시와 공개 배포는 수행하지 않았다.

미리보기: http://127.0.0.1:4173/#/people
