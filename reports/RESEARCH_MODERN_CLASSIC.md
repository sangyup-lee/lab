# Research Pillar II — Option 06 Modern Classic

Research Framework의 Pillar II 제목(h3)과 상세 Pillar II 제목(h2), 두 위치에만 적용했습니다.

- Computational 첫 C: #315579
- Communication 첫 C: #508DC4
- Social 첫 S: #B27558
- Science 첫 S: #58856E
- 나머지 글자와 &: #222222
- font-weight: 600, font-style: normal

기존 제목의 폰트, 글자 크기, 자간, 줄 간격, 배경색 및 콘텐츠 구조를 유지했습니다. Humans, AI & Society의 기존 마크업·색상과 연구 분야별 제목, 본문, 그래픽, 애니메이션은 변경하지 않았습니다. 각 첫 글자 span은 단어의 나머지 글자와 붙여 추가 공백 없이 렌더링합니다.

변경 파일: site/scripts/research-page.mjs, site/src/styles/research-framework.css. site/dist는 미리보기용 재생성.

빌드 및 app.js 문법 검사 성공. Research Orbits 테스트 4개 통과. 빌드 HTML에서 두 위치의 마크업 및 기존 Pillar I 마크업을 확인했습니다. 실제 브라우저의 computed style에서 두 제목 모두 600/normal, 나머지 글자 rgb(34,34,34), 첫 글자 rgb(49,85,121), rgb(80,141,196), rgb(178,117,88), rgb(88,133,110)을 확인했습니다. 기존 상속 크기는 h3 33.28px, h2 64px(현재 화면 기준)이며 별도 크기/간격 규칙을 추가하지 않았습니다. 콘솔 오류 없음. 모바일 및 전체 사이트 테스트는 이번 작업에서 반복하지 않았습니다.

미리보기: http://127.0.0.1:4173/#/research
캡처: artifacts/research-modern-classic/overview.jpg, pillar-title.jpg
GitHub push 및 배포 없음.
