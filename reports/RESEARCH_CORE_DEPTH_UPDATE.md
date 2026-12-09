# Research 중심 점 깊이 조정

중심 점을 모든 입자 위에 마지막으로 그리던 순서를 변경했습니다. 기존 3차원 투영의 d=0을 기준으로 뒤쪽 궤도·입자 → 중심 점과 glow → 앞쪽 궤도·입자 순서로 그립니다. 궤도가 중심 깊이를 통과하는 위치는 보간하여 선의 형태와 연결을 보존합니다. SVG 대체 화면에도 같은 순서를 적용했습니다.

중심 점의 위치(450, 200), 반지름 8, 기존 glow, 25개 궤도, 75개 입자, 속도, 드래그 및 마우스 반응을 유지했습니다. 다른 페이지와 원본 프로토타입은 수정하지 않았습니다.

변경 파일: site/src/motion/research-orbits.js, site/scripts/research-orbits.mjs, site/tests/research-orbits.test.mjs. site/dist는 로컬 미리보기용으로 재생성했습니다.

검증: 빌드 및 app.js 문법 검사 성공. node --test site/tests/research-orbits.test.mjs 4개 통과(투영식, 깊이 분할·순서, 기존 인터랙션 및 정지/정리). 실제 데스크톱 브라우저에서 렌더링 확인, 콘솔 오류 없음. 모바일 및 전체 사이트 회귀 검사는 이번에 반복하지 않았습니다.

로컬 미리보기: http://127.0.0.1:4173/#/research
GitHub push 및 공개 배포는 하지 않았습니다.

![Research preview](../artifacts/research-depth/preview.jpg)
