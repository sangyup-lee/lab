# CCAI Lab — Option 06 Refined Intelligence

상단 wordmark와 모든 페이지의 footer-brand에 공통 CCAIBrand 마크업을 사용했습니다. 첫 C #315579, 두 번째 C #926B5B, AI 전체 #508DC4, Lab #222222. CCAI 700, Lab 500, 비이탤릭체를 적용했습니다. 공통 CSS 변수로 색상을 관리하고 기존 폰트, 글자 크기, 자간, 정렬, CCAI와 Lab 사이의 공백 1개를 유지합니다.

Home에는 현재 별도 CCAI Lab 브랜드 제목이 없어 새 제목을 추가하지 않았습니다. Home에서도 기존 상단 및 푸터 로고에 동일하게 반영됩니다. 본문의 CCAI Lab, 페이지 상단 레이블, Contact 서명, 탭 제목은 일반 텍스트로 유지합니다. 기존 모토, Research Pillar I/II, Home 연구 분야 제목, 애니메이션 및 메뉴 구조를 변경하지 않았습니다.

## 가독성을 위한 푸터 배경 조정

Contact, People, Publications는 이전 템플릿의 어두운 푸터가 남아 있어 지정된 #222222 Lab 및 짙은 C 색상의 가독성이 부족했습니다. 작업 중 이 영향과 조정 방향을 알리고, 해당 세 페이지의 푸터 배경·보조 텍스트·구분선을 이미 적용 중인 Home의 Off-white 푸터 색상에 맞췄습니다. 해당 푸터의 기존 글자 크기 및 배치는 변경하지 않았습니다. 다른 페이지의 푸터 배경은 그대로입니다.

## 변경 파일

- site/scripts/ccai-brand.mjs: 공통 로고 생성 함수
- site/src/styles/brand.css: 색상 변수, 굵기, 푸터 가독성
- site/src/components/header.html, footer.html: 공통 로고 토큰
- site/scripts/build.mjs: 로고 및 CSS 빌드 연결
- site/dist/: 로컬 미리보기 생성

## 검증

- 미리보기 빌드 및 app.js 문법 검사 성공
- Navigation 및 Research Orbits 테스트 7개 통과
- 빌드에 공통 로고 2개 존재, 원래 CCAI Lab 문자열 및 공백 유지, 본문에 브랜드 마크업 없음 확인
- 실제 브라우저의 상단 및 푸터 computed style: rgb(49,85,121), rgb(146,107,91), rgb(80,141,196), rgb(34,34,34) 및 굵기 700/700/700/500, font-style normal 확인
- 데스크톱 상단 로고 23px / 자간 -1.38px, Home 푸터 76.8px / 자간 -6.528px 확인(현재 기본 화면 기준). CSS에서 크기·자간을 재지정하지 않음
- 모바일 390px에서 상단 로고 23px / 자간 -1.38px 유지, 가로 넘침 없음, 화면에서 상단 및 푸터 가독성 확인
- Contact 푸터 배경 rgb(250,250,247) 확인, 기존 크기 유지. 브라우저 콘솔 오류 없음
- 모바일 추가 캡처 저장 중 브라우저 캡처 시간초과가 발생했으나 DOM 스타일 검증과 화면 확인은 완료했습니다. 임시 viewport는 복원했습니다.
- 전체 사이트 회귀 테스트 및 실물 모바일 장치 검증은 이번 작업에서 반복하지 않았습니다.

미리보기: http://127.0.0.1:4173/#/index
캡처: artifacts/refined-intelligence/header-desktop.jpg, footer-desktop.jpg
GitHub push 및 공개 배포 없음.
