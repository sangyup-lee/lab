# Selected Publications 4개 확장

2026-12-10. `site/src/content/records.json`에서 요청한 기존 Webcomic Episode / Panic Disorder 논문 두 개를 featured로 지정했다. 기존 두 대표 논문을 유지해 총 4개다. 실제 논문 레코드를 새로 만들지 않았으며 저자·학술지·연도·권호·페이지·DOI와 전체 논문 수는 유지했다.

새 두 카드는 기존 생성형 그래픽을 사용하며 각각 네트워크형과 파동형으로 구분했다. 기존 2열 레이아웃과 애니메이션은 변경하지 않았다. 같은 대표 논문 데이터를 사용하는 Home의 Selected Publications도 4개로 반영된다.

검증: 41개 라우트 빌드, app.js 문법, whitespace 검사 통과. 코드로 기존 서지정보 및 전체 레코드 수 보존, 두 화면의 대표 논문 4개 렌더링, DOI 링크 포함을 확인했다. 실제 데스크톱 브라우저에서 Publications의 정확한 4개 제목·2열·Read Article 및 DOI 링크를 확인했으며 콘솔 오류 없음. 외부 논문 사이트 이동, Cite 클릭, 모바일 실기기와 전체 회귀 테스트는 이번 작업에서 수행하지 않았다.

변경 파일: 프로젝트 콘텐츠 파일 `site/src/content/records.json`과 이 보고서. 원본 HTML은 유지했다. GitHub 푸시·공개 배포 없음.

미리보기: http://127.0.0.1:4173/#/publications
