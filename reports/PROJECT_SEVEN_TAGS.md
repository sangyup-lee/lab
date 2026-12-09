# Projects 전용 태그 7개

2026-12-10. Projects의 필터 버튼과 선택 메뉴를 Human–AI Interaction / AI Agents / AI–AI Interaction / AI, Society, & Emergent Phenomenon / Computational Social Science / Deep Learning / Unstructured Big Data로 변경했다.

Research 페이지의 6개 연구 분야, 프로젝트의 기존 researchAreaIds 및 관련 링크는 유지했다. Projects 전용 projectTagIds를 분리해 연구 분야 페이지를 변경하지 않고 태그를 편집할 수 있다. 기존 분야는 의미상 대응하는 새 태그로 연결했다. Computational Communication 소속 프로젝트는 Computational Social Science 태그로 연결하되 기존 연구 분야 관계는 보존했다. 온라인 텍스트·담론 분석이 명시된 Journalism / Investor Communication / AI-Generated Music에 Unstructured Big Data를 추가했다. Deep Learning은 독립적인 연구 수행·방법이 현재 설명에 명시되지 않아 임의 배정하지 않았다(현재 0개).

태그별 현재 수: Human–AI Interaction 14, AI Agents 8, AI–AI Interaction 4, AI, Society, & Emergent Phenomenon 6, Computational Social Science 9, Deep Learning 0, Unstructured Big Data 3. 복수 태그이므로 합계는 프로젝트 수와 다르다.

변경 파일:

- site/scripts/project-tags.mjs: 태그 정의 및 이전 데이터의 기본 매핑.
- site/src/content/projects.json: 18개 프로젝트의 projectTagIds. 기존 필드는 모두 보존.
- site/scripts/project-content.mjs: 태그 필터 판정.
- site/scripts/build.mjs: 동일 정의로 태그 버튼·메뉴 생성, 방문자 번들과 관리자 모듈에 포함.
- site/src/pages/projects.html: Project Tags 메뉴 및 All tags 버튼.
- site/src/motion/research-universe.js: 태그 필터 동기화. 시각화 알고리즘 변경 없음.
- site/public/admin/projects.html 및 projects.js: 별도의 Project tags 체크박스로 지정·해제. Research page areas와 분리.
- tools/preview_server.py: 허용 태그·타입·중복을 서버에서 검증.

검증: 41개 라우트 빌드, 방문자 app.js와 관리자 projects.js 문법, whitespace 검사 통과. 기존 콘텐츠 보존, 7개 태그 필터 결과, 검색 결합, 빈 태그, 명시적 태그 해제, 이전 데이터 기본 매핑을 코드로 확인했다. 서버 스키마 통과 및 잘못된 태그·중복·잘못된 타입 거부 확인. 실제 데스크톱 브라우저에서 7개 이름 표시, AI Agents 선택 8개 및 메뉴 동기화, Unstructured Big Data 3개, Deep Learning 0개, Clear filters 후 18개 복원을 확인했다. 콘솔 오류 없음.

미검증: 관리자 실제 로그인·저장 왕복, 모바일 실기기, 전체 사이트 회귀 테스트. 새 서버 검증 코드는 서버 재시작 시 적용된다. 공개 배포·GitHub 푸시는 수행하지 않았다. 원본 프로토타입·페이지 레이아웃·Hero 애니메이션·프로젝트 본문은 유지했다.

미리보기: http://127.0.0.1:4173/#/projects
