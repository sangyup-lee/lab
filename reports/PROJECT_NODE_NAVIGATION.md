# Project node navigation

모든 공개 프로젝트 노드의 짧은 클릭은 기존 detailUrl로 이동한다. 이전 detailOnSelect 값은 더 이상 이동 조건이 아니다. 기존 화면, 모델, 애니메이션 크기와 마우스 반응은 변경하지 않았다.

- 포인터를 5px 이상 움직인 드래그는 회전만 하고 상세 페이지를 열지 않는다.
- 터치 회전이 꺼져 있어도 8px 이내의 짧은 탭은 프로젝트를 열 수 있다. 스크롤·취소된 제스처는 이동하지 않는다.
- 선택한 프로젝트는 Canvas에서 Enter로도 열 수 있다.
- 이동 전 캡처를 해제하며 기존 안전 URL 처리와 프로젝트 slug fallback을 사용한다.

## 검증

`node --test site/tests/universe-navigation.test.mjs site/tests/content-classification.test.mjs site/tests/companion-project.test.mjs`: 8개 통과.

실제 브라우저에서 기존 User Perceptions of AI-Generated Music 노드 클릭 후 올바른 상세 URL과 제목을 확인했다. 노드에서 드래그한 후에는 Projects URL이 유지되는 것을 확인했다. 브라우저 JS 오류 없음. 실제 터치 장치의 탭/스크롤은 별도 검증하지 않았고 제스처 단위 테스트로 검증했다.

변경: `site/src/motion/research-universe.js`, Canvas 키보드 안내를 위한 `site/src/pages/projects.html`, `site/tests/universe-navigation.test.mjs`.

로컬 반영만 수행했으며 GitHub push/Vercel 배포는 하지 않았다.
