# Project H–A–S classification — 2026-12-09

사용자의 요청에 따라 미분류 프로젝트 4개에 제목·개요·연구 질문·연구 초점을 바탕으로 시각화용 분류 가중치를 입력했다. 이 수치는 실제 연구 측정값이나 객관적 정확도 점수가 아니라 편집 가능한 운영상 판단이다. 각 신규 가중치 합계는 100이다.

| 프로젝트 | Humans | AI | Society | 판단 근거 |
|---|---:|---:|---:|---|
| AI Confidence and User Verification Behavior | 55 | 40 | 5 | 사용자 인식·신뢰·검증 행동을 주 대상으로 하고, AI 언어적 확신성이 주요 자극이므로 Humans와 AI에 집중했다. |
| Digital Phenotyping, Mental Health, and Social Capital | 50 | 10 | 40 | 개인의 심리·정신건강 특성과 사회자본·사회적 연결이 핵심이다. AI는 기계학습 분석 도구로서 보조 비중을 두었다. |
| Trust in AI-Generated Investment Information | 50 | 25 | 25 | 투자자의 판단과 신뢰가 중심이며, AI 정보 특성과 금융정보·사회적 의사결정 맥락을 함께 반영했다. |
| The Psychology of AI Companion Personalization | 65 | 30 | 5 | 사용자 심리 특성과 선택·개인화 행동이 중심이고 AI Companion 특성 구성을 반영했다. 사회구조 변화나 정신건강 효과 연구로 해석하지 않았다. |

기존에 이미 분류된 8개의 점수·Featured·상태·내용·연구 분야·관계는 변경하지 않았다. 새 프로젝트 생성, 연구 내용/결과 추가, 애니메이션 재설계는 수행하지 않았다.

## 수정 방법

로컬 관리자 http://127.0.0.1:4173/admin/projects.html 에서 프로젝트를 선택하고 Humans / AI / Society relevance 값을 수정 후 저장한다. 별도의 자동 추론 로직은 추가하지 않았다. 이후 관리자가 저장한 점수는 기존 동작처럼 그대로 사용된다.

## 검증 및 범위

- `node site/scripts/build.mjs --preview-samples`: 성공.
- `node --test site/tests/content-classification.test.mjs site/tests/companion-project.test.mjs site/tests/ongoing-projects.test.mjs`: 7개 통과.
- 변경 전 fixture와 비교해 네 relevance 필드만 바뀐 것을 확인했다. 12개 공개 노드가 모두 classified이고 기존 정규화 가중치 계산과 일치한다.
- 실제 브라우저 Projects의 H–A–S Domain=Unclassified에서 0 results 확인 후 All domains로 복원했다. 브라우저 JS 오류 없음.
- 전체 테스트 묶음과 관리자 브라우저 저장 왕복은 이번 변경에서 다시 실행하지 않았다. 기존 관리자 입력 구조를 변경하지 않았다.
- 변경 파일: `site/src/content/projects.json`, 관련 회귀 테스트와 변경 전 fixture, 이 보고서.
- GitHub 푸시 및 Vercel 배포를 수행하지 않았다.

![Classified Projects universe](../artifacts/project-classification/projects-classified.jpg)
