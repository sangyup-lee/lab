# Publications caption cleanup

Humans · AI · Society와 Building knowledge, layer by layer. 사이 간격을 24px로 넓혔다. Visual 모드의 Generative art / not publication counts 안내와 Pause motion 버튼은 제거했다. Timeline의 임시 예시 데이터 구분 문구는 해당 모드에서만 유지한다.

버튼이 없어도 초기화 오류가 나지 않도록 선택적 이벤트 연결을 처리했다. Canvas에 초점을 둔 상태에서 Space로 일시정지/재생할 수 있어 모션 제어를 유지한다. 드래그 회전·입자 반응·레이어 크기와 검색/필터 기능은 변경하지 않았다.

변경: `site/src/pages/publications.html`, `site/src/styles/publications.css`, `site/src/ui/publications.js`, `site/tests/publications-runtime.test.mjs`.

빌드 성공, 관련 런타임 테스트 6개 통과. 실제 브라우저에서 간격 약 24px, Pause 버튼 0개, 안내 숨김, Visual/Timeline 전환 및 JS 오류 없음을 확인했다. 이번 수정에서 모바일 화면과 전체 테스트를 별도로 반복 실행하지 않았다.

로컬 반영만 수행했으며 GitHub push/Vercel 배포는 하지 않았다.
