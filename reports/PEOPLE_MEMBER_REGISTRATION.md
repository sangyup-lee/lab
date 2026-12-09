# People 구성원 등록 결과

2026-12-09 · 로컬 미리보기 반영 · 공개 배포 및 GitHub push 없음

## 등록 내용

기존 PI를 유지하고 실제 구성원 15명을 추가했습니다. 이름은 영문 (한글)로 표시합니다. 실제 구성원이 등록되어 기존 5개의 디자인 예시 구성원은 숨깁니다.

| 그룹 | 이름 | 관심 분야 |
| --- | --- | --- |
| 박사과정 | Sohee Yoon (윤소희) | AI, Mental Health, Psychological Well-being |
| 박사과정 | Hou MingYi (허우 밍이) | Computational Social Science, Big Data |
| 석사과정 | Hyunju Lee (이현주) | Human-AI Interaction, Sycophancy |
| 석사과정 | Haein Kim (김해인) | Human-AI Interaction, Personalization, Memory |
| 석사과정 | Ryeonju Kim (김련주) | Computational Social Science |
| 석사과정 | Sukyung Tae (태수경) | Human-AI Interaction, Webtoon |
| 석사과정 | Gaeun Woo (우가은) | 미제공 |
| 석사과정 | Mingi Shim (심민기) | Media Contents |
| Digital Analytics | Jiyeon Choi (최지연) | Natural Language Processing, Recommender system |
| Digital Analytics | Geonwoo Kang (강건우) | Time series forecasting |
| Digital Analytics | Geonmo Kang (강건모) | Time series forecasting |
| Digital Analytics | Hoin Lee (이호인) | AI agent system |
| Digital Analytics | Junyoung Bae (배준영) | Finance, Time series forecasting |
| Digital Analytics | Hyunjun So (소현준) | Finance and AI |
| Digital Analytics | Giwon Nam (남기원) | Time series forecasting |

## 표기 및 미확정 정보

- Hou MingYi는 제공된 영어 이름을 그대로 사용했습니다. 나머지 영문 이름은 제안 표기이며 관리자에서 수정할 수 있습니다.
- Perosnalization → Personalization, Nutral Language Processing → Natural Language Processing으로 오타를 수정했습니다.
- Digital Analytics는 학위 과정이 명시되지 않아 독립 그룹으로 등록했습니다.
- 우가은의 관심 분야는 비워 두었습니다. 사진, 학력, 연락처, 개인 소개, 프로젝트·논문 참여 관계는 임의로 생성하지 않았습니다.
- 사진은 기존 생성형 프로필 placeholder를 사용합니다.

## 변경 파일

- site/src/content/people.json: 실제 구성원 15명
- site/scripts/people-content.mjs: 영문·한글 이름 공통 표시, Digital Analytics 그룹
- site/scripts/build.mjs, site/src/ui/people.js: 실제 구성원 등록 시 예시 구성원 제외
- tools/people_admin.py, site/public/admin/people.html: Digital Analytics 관리자 분류 지원
- site/tests/people-registration.test.mjs: 등록 데이터 및 렌더링 검증
- site/tests/people.test.mjs, site/tests/people-runtime.test.mjs: 실제 구성원 데이터에 맞춘 기대값
- tools/test_people_admin.py: 새 분류 및 영문·한글 저장 검증
- site/dist/: 로컬 미리보기 재생성

## 테스트 결과

- node site/scripts/build.mjs --preview-samples: 성공, 방문자 경로 35개 생성
- node --check site/dist/app.js: 성공
- node --test site/tests/people-registration.test.mjs site/tests/people-runtime.test.mjs: 12개 통과
- python -m unittest discover -s tools -p test_people_admin.py: 13개 통과. 테스트는 임시 데이터로 수행했습니다. HTTPError 정리 관련 ResourceWarning이 발생했지만 테스트 실패는 없었습니다.
- 기존 people.test.mjs 포함 실행: 기능 13개 통과, 과거 비 People 페이지 해시 비교 1개 실패. About의 이전 승인 변경이 반영된 현재 HTML과 오래된 기준 해시가 다릅니다. 해당 기준은 이번 작업에서 덮어쓰지 않았습니다.
- 실제 브라우저: 그룹별 2/6/7명, 영문·한글 이름, 관심 분야, Community 버튼 16개(PI 포함), 개인 프로필 이동 및 복귀 확인
- 기본 데스크톱과 390 × 844 모바일: 가로 넘침 없음, 모바일 카드 1열, 콘솔 오류 없음
- 전체 사이트 회귀 테스트 및 공개 운영 관리자 환경은 이번 작업에서 검증하지 않았습니다.

## 미리보기 및 다음 작업

- People: http://127.0.0.1:4173/#/people
- 관리자: http://127.0.0.1:4173/admin/people.html (기존 로그인 필요)
- 캡처: artifacts/people-registration/doctoral-desktop.jpg, digital-analytics-mobile.jpg
- 향후 실제 사진과 미제공 관심 분야, 선호 영문 표기를 전달받으면 기존 레코드에서 수정할 수 있습니다.
