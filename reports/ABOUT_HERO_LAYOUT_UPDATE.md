# About 상단 배치 변경

후속 강조색 통일: 제목의 Humans 첫 H `#926B5B`, AI 첫 A `#648CB8`, society 첫 s `#64766A`에 Home과 동일한 색상을 적용했다. 이전 승인 문구의 소문자 society는 유지한다. 각 첫 글자는 개별 span으로 처리하고 단어 내부에 공백을 넣지 않았다. 변경 파일: `site/src/pages/about.html`, `site/src/content/copy.json`, `site/src/styles/about-hero.css`, 재생성된 `site/dist/`. 빌드 성공 및 실제 브라우저에서 세 색상의 계산값과 정확한 제목 textContent 확인 완료. 이번 소규모 색상 수정의 자동 테스트·화면 크기별 재검증은 미실행이다. 원본 변경과 공개 배포는 하지 않았다. 다음 확인은 로컬 About 새로고침 후 강조색 검토다.

Home과 같이 애니메이션을 상단 중앙에, 제목과 소개 문단을 그 아래 중앙 정렬로 배치했다. About the lab 라벨은 상단에 유지한다. 제목은 정확히 `A lab at the intersection of Humans, AI, and society.`로 수정했다. 소개 문단·Our mission·이미지·링크와 기존 서체/제목 색상은 유지했다. 물결과 구슬 알고리즘 및 Pause/Play도 유지한다.

애니메이션 영역은 Home과 같은 최대 너비 460px 및 화면 높이에 따른 최대 높이를 적용했다. Home은 점 캔버스이고 About은 물결 캔버스이므로 서로 다른 모션을 유지하며 위아래 구성만 통일했다. About의 기존 캡션·Pause 버튼은 계속 제공한다.

변경 파일: `site/src/pages/about.html`, `site/src/content/copy.json`, `site/src/styles/about-hero.css`, `site/scripts/build.mjs`, `site/tests/fixtures/previous-about-mast.html`, `site/tests/runtime.test.mjs`, `site/src/content/provenance.json`, 재생성된 `site/dist/`. 승인 원본 HTML과 `approved.css`는 수정하지 않았다. 이전 mast fixture를 사용해 변경된 상단 외에는 원본과 일치하는지 계속 비교한다.

검증: 빌드 성공, 자동 테스트 24개 통과. 실제 1440×1000 / 390×844 브라우저에서 애니메이션이 글 위에 있고 중앙 정렬이며 가로 넘침 없음을 확인했다. 제목 텍스트와 물결·구슬 렌더링, Pause/Play 전환 확인. error 로그 0건. 실제 모바일 기기·화면 낭독기·전체 크기별 스크린샷 비교는 미실행이다. 공개/Sites 배포는 수행하지 않았다.

다음 확인: [로컬 About](http://127.0.0.1:4173/#/about)를 새로고침해 제목 줄바꿈과 중앙 배치를 검토한다.
