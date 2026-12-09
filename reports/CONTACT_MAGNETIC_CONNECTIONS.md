# Contact — CON-04 Magnetic Connections

2026-12-09 · 로컬 미리보기 완료 · GitHub push / 공개 배포 없음

## 구현 결과

Contact 상단을 기존 Research·People과 같은 좌측 제목/소개, 하단 가로형 그래픽 구성으로 변경했습니다. 제공된 레이블, 제목, 핵심 문구, 소개, Connect / Collaborate / Create, Let's Connect, 문의 유형 3개, Find Our Lab, 마지막 문구를 반영했습니다. 기존 폰트와 콘텐츠 최대 너비, 공통 내비게이션·푸터를 유지했습니다.

CON-04의 170개 입자, 4색, 900 × 370 좌표, Golden Angle 분포, 독립 운동 수식, 거리 55 미만의 연결선, 인력 계수 .68, 입자 크기/투명도를 그대로 사용했습니다. .045 및 .035 포인터 평활화는 60fps에서 원본과 같고 다른 주사율에서도 같은 속도를 유지하도록 시간에 맞춰 보정했습니다. 새 드래그 동작은 추가하지 않았습니다.

Canvas 2D와 SVG 정적 대체 화면, DPR 최대 2, requestAnimationFrame, IntersectionObserver, ResizeObserver, 탭 비활성 정지, Pause/Play 및 Space 키, 모션 감소 정적 표시, 라우트 전환 정리 기능을 구현했습니다. 터치 입력은 입자 인력을 발생시키지 않으며 pan-y 스크롤을 유지합니다.

## 연락처 및 지도 제약

실제 등록 정보인 sangyuplee@yonsei.ac.kr, Computational Communication & AI, Department of Communication, Yonsei University, Seoul, Republic of Korea를 유지했습니다. 문의 유형 3개는 각각 제목이 지정된 mailto 링크로 연결됩니다. 방문 안내도 같은 실제 이메일로 연결했습니다.

정확한 도로명 주소, 건물·호실, 전화번호, 공식 사이트 필드, 지도 좌표 및 기존 지도 컴포넌트는 등록되어 있지 않습니다. 임의의 지도 핀이나 길찾기 위치를 생성하지 않았으며 해당 항목은 표시하지 않았습니다. Find Our Lab에는 확인된 소속·도시와 Request directions 이메일 링크를 제공합니다. 실제 주소/좌표를 받으면 지도 영역을 추가할 수 있습니다.

기존 로컬 관리자와 콘텐츠 API는 변경하지 않았습니다. Contact 전용 관리자 화면이나 운영 DB는 현재 없으며 이번 범위에서 추가하지 않았습니다. 이메일 링크의 주소/제목은 검증했으나 운영체제 메일 클라이언트를 실행하거나 실제 메일을 발송하지 않았습니다.

## 변경 파일

- site/src/pages/contact.html — Hero, 연락처 2열, 방문 안내, 마무리 영역
- site/src/styles/contact.css — Contact에 한정된 스타일과 반응형 레이아웃
- site/scripts/contact-magnetic.mjs — 제공된 수식과 정적 SVG
- site/src/motion/contact-magnetic.js — Canvas 애니메이션과 수명 관리
- site/scripts/build.mjs — Contact 그래픽·스타일·모션 빌드 연결
- site/src/router.js — Contact 모션 초기화/정리 연결
- site/tests/contact-magnetic.test.mjs — 수식, 데이터, 접근성, 정리, 페이지 보존 검증
- site/tests/fixtures/pre-contact-route-hashes.json — 작업 직전 다른 페이지 비교 기준
- site/dist/ — 생성된 로컬 빌드(버전 관리 제외)

앞선 별도 요청으로 작업한 Research 중심 깊이·프로젝트 노드 커서·Contact 이메일 변경은 유지했습니다. 해당 변경을 이번 작업의 다른 페이지 수정으로 다시 적용하지 않았습니다. 원본 프로토타입도 수정하지 않았습니다.

## 검증 결과

- node site/scripts/build.mjs: 운영용 빌드 성공, 35개 방문자 경로
- node --check site/dist/app.js: 성공
- node site/scripts/build.mjs --preview-samples: 로컬 미리보기 빌드 성공
- node --test site/tests/contact-magnetic.test.mjs: 4개 통과
- Contact + Research Orbits + Universe Navigation 테스트 묶음: 11개 통과
- 현재 빌드에서 Contact 외 34개 페이지 HTML 해시가 작업 직전과 동일함을 확인
- 실제 브라우저 1440 × 1000, 768 × 1024, 390 × 844: 가로 넘침 없음, 원래 캔버스 비율 유지, 데스크톱 2열 / 모바일 1열
- 브라우저에서 포인터 수렴, 연결 밀도 변화, 영역 이탈과 Pause/Play 확인
- Home, Research, Projects, Publications, People 라우트 정상 표시, 콘솔 오류 없음
- 화면 밖/탭 비활성 정지, 모션 감소, 터치 스크롤 비간섭, 프레임·이벤트 정리는 자동 테스트에서 확인
- 전체 사이트 테스트 및 실제 저사양 장치·실물 모바일 성능은 이번에 별도 검증하지 않음

## 미리보기

http://127.0.0.1:4173/#/contact

전체 화면: artifacts/contact-redesign/desktop-full.jpg, artifacts/contact-redesign/mobile-full.jpg
Hero: artifacts/contact-redesign/desktop-hero.jpg, artifacts/contact-redesign/mobile-hero.jpg

다음 작업: 실제 건물/호실 주소 및 지도 좌표를 확정하면 지도와 직접 길찾기 링크를 연결할 수 있습니다. 배포는 사용자 요청 후 수행합니다.

## 첫 화면 크기 후속 조정 및 GitHub 반영 준비

애니메이션의 최대 너비를 1100px에서 820px로 축소했습니다. 상단 여백과 제목 마진을 줄이고 낮은 데스크톱 화면에서는 뷰포트 높이에 맞춰 추가로 축소합니다. 900 × 370 비율과 제공 수식, 입자 수, 포인터 반응은 유지했습니다. 실제 브라우저에서 1366 × 768, 1366 × 650, 390 × 844 모두 Connect / Collaborate / Create의 하단이 첫 화면 안에 위치함을 확인했습니다. 변경은 contact.css에 한정했습니다.

GitHub 반영 전 검증: 미리보기 관련 테스트 11개 통과. 운영용 빌드 및 app.js 문법 검사 성공. 운영용 관련 테스트 10개 통과, 예시 콘텐츠가 포함된 미리보기 전용 HTML 해시 비교 1개는 운영 빌드에서 명시적으로 제외합니다. 운영 빌드에서 예시 논문이 제외되며 달라지는 Home 및 Publications 때문에 비교 모드를 구분했습니다.
