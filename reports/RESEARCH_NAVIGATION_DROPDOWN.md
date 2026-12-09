# Research 상위 메뉴

상단 Research Areas와 Projects를 Research 버튼 하나로 통합하고 하위 Areas (#/research), Projects (#/projects)를 연결했습니다. 각 페이지와 애니메이션은 이번 메뉴 작업에서 변경하지 않았습니다. 직전 요청의 Research Areas 페이지 명칭은 유지합니다. 푸터는 기존 개별 링크를 유지했습니다.

데스크톱 마우스 pointerenter/leave, 클릭, 모바일 터치와 작은 화면 클릭, ArrowDown/ArrowUp으로 첫/마지막 링크 포커스, Escape·외부 클릭·포커스 이탈 시 닫힘을 구현했습니다. 기존 모바일 전체 메뉴와 라우트 전환 시 상태를 초기화하고 AbortController로 중복 이벤트를 방지합니다. Research 계열 두 페이지 및 프로젝트 상세에서 상위 메뉴 활성 표시를 유지합니다.

변경 파일: site/src/components/header.html, site/src/styles/approved.css, site/src/ui/navigation.js, site/src/ui/initialize.js, site/src/router.js, site/scripts/build.mjs, site/tests/navigation.test.mjs. 다른 콘텐츠 수정은 직전 페이지 명칭 변경 작업의 미커밋 내용입니다.

빌드 및 app.js 문법 검사 성공. navigation.test.mjs 3개 통과(hover/모바일 클릭, 키보드/닫기, 중복 이벤트 정리). 실제 브라우저에서 키보드 열기·Escape, Areas와 Projects 이동, 활성 표시, 모바일 390px 메뉴 열기 및 Areas 이동 후 전체 메뉴 닫힘 확인. 콘솔 오류 없음. 자동 브라우저 도구의 drag는 텍스트 선택으로 처리되어 순수 hover 동작을 직접 확인하지 못했으며 해당 동작은 이벤트 테스트로 검증했습니다. 전체 사이트 회귀 테스트는 이번 작업에서 반복하지 않았습니다.

로컬 http://127.0.0.1:4173/ 미리보기 반영. GitHub push 및 배포 없음.
