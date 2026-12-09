# 애니메이션 이동

- Home: 기존 5:2 영역 크기의 빈 자리만 남겼다. Canvas와 SVG fallback을 제거하여 이 페이지에서는 애니메이션 RAF가 시작되지 않는다.
- Research: 기존 Home의 타원 군집 애니메이션을 원래 Research 애니메이션 위치로 옮겼다. 기존 Research의 좌우/모바일 배치는 유지하고, 대상 영역 폭에 맞춰 같은 5:2 타원을 표시한다. 색상·크기·랜덤 군집, 1–5개 군집 수, 마우스 반발·시차, 점 수 규칙·속도는 동일하다.
- News: 이전 Research의 동적 네트워크를 그대로 연결했다. 선의 생성/소멸·노드 교체·군집 이동·색상 영향·포인터·Pause/Play를 유지한다. News의 이전 Generative Wave 배정은 제거했다. 다른 페이지에서 사용하는 물결 알고리즘 코드는 유지한다.

## 변경 파일

`site/src/pages/index.html`, `site/src/pages/research.html`, `site/src/pages/news.html`, `site/src/motion/home.js`(내부 모션 식별자만 추가), `site/src/motion/subpages.js`(페이지별 배정), `site/src/styles/relocated-motion.css`, `site/scripts/build.mjs`, `site/tests/runtime.test.mjs`, `site/tests/fixtures/pre-relocation-research-figure.html`, `site/tests/fixtures/pre-relocation-subpages.js`, `site/src/content/provenance.json`, 재생성된 `site/dist/`.

기존 모션 구현을 재사용했으며 `home.js` 파일명은 이력과 모듈 참조 호환을 위해 유지했다. `research-network.js`의 알고리즘은 수정하지 않았다. 승인 원본 HTML·approved.css·페이지별 본문은 변경하지 않았다.

## 검증 및 남은 확인

빌드 성공, 테스트 29개 통과. Home 빈 자리/Canvas·SVG 없음 및 RAF 0개, Research 단일 signature 루프와 선 없는 점 렌더링, 이전 Research와 새 News의 데스크톱·모바일 크기별 그리기 명령·마우스 입력 결과 완전 일치를 검사했다. News의 색상 영향·수명 주기·다른 페이지 회귀도 통과했다.

실제 로컬 브라우저에서 Home 빈 자리, Research 타원과 포인터 입력, News 네트워크와 Pause/Play를 확인했다. Research의 1440px 두 열 및 390px 모바일 표시, News의 390px 표시에서 가로 넘침 없음을 확인했다. error 로그 0건. 실제 모바일 기기·장시간 전환 성능 측정·전체 주기 녹화는 미실행이다. 공개/Sites 배포는 하지 않았다.

다음 확인: [Home](http://127.0.0.1:4173/#/index), [Research](http://127.0.0.1:4173/#/research), [News](http://127.0.0.1:4173/#/news)를 새로고침하고 이동 결과를 검토한다.
