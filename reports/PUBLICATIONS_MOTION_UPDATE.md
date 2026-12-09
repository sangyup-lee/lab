# Publications 애니메이션 변경

사용자 요청에 따라 Publications의 모션 배정을 B에서 Projects와 동일한 D(Hybrid Motion)로 변경했다. 두 페이지가 같은 그리기 코드를 사용하므로 알고리즘·팔레트·속도·포인터 반응·Pause/Play가 동일하다. 페이지 콘텐츠와 레이아웃, 원본 prototype은 수정하지 않았다.

변경 파일: `site/src/motion/subpages.js`, `site/tests/runtime.test.mjs`, `site/src/content/provenance.json`, 재생성된 `site/dist/`.

검증: 빌드 통과, 테스트 17개 통과. 작은/큰 Canvas에서 두 페이지의 실제 그리기 명령과 포인터 입력 결과 일치를 확인했다. 로컬 브라우저에서 Publications의 data-motion=D, Hybrid Motion 캡션 및 Pause/Play를 확인했고 error 로그는 0건이었다.

로컬 확인: `http://127.0.0.1:4173/#/publications`. 이번 변경은 Sites에 재배포하지 않았다. 실제 모바일 기기 검증은 미실행이다. 다음 작업은 로컬에서 시각 확인 후 필요한 경우 후속 조정하는 것이다.
