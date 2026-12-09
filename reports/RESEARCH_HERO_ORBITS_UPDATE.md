# Research Hero — Multidimensional Research Orbits

2026-12-08 · 로컬 미리보기

## 결과

[Research 미리보기](http://127.0.0.1:4173/#/research)의 Hero를 요청한 순서로 교체했다: CCAI LAB / RESEARCH → Research. → 기존 핵심 문구 → 중앙 궤도 애니메이션 → Humans · AI · Society → 구분선 → OUR RESEARCH FRAMEWORK.

25개 궤도, 각 201개 샘플, 궤도별 3개 입자(75개) 및 Navy 중심 노드를 사용한다. 제공한 r/b/tilt, rx/ry 회전과 원근 투영, 입자 각도·반지름·투명도·깊이 정렬, dt 상한 40ms와 자동 회전 계수 0.00014를 그대로 적용했다. 논리 좌표 900×400, 화면 비율 9:4, DPR 상한 2다. 장식 카드·그라데이션·발광 효과는 추가하지 않았다.

Hero는 제목·핵심 문구를 왼쪽 정렬하고 애니메이션을 가운데 배치한다. 이전 Hero의 긴 추가 소개 단락은 요청된 구성에 맞춰 표시에서 제외했으나 원문 데이터는 보존했다. Framework는 기존 두 열과 모든 분야 링크를 유지하고 각 열 위에 Brown/Navy 1px 구분선을 추가했다. 모바일에서는 단일 열이다. 제목과 여섯 상세 연구 분야·본문·분야별 그래픽·Related Projects 및 데이터·관리자 기능은 변경하지 않았다. Home/Projects 및 다른 페이지는 그대로다.

## 인터랙션 및 접근성

- Pointer Events와 pointer capture로 3차원 드래그 회전, 종료 후 자동 회전 재개.
- Pause/Play, 방향키 회전, Space 일시정지, Home 시점 초기화, 키보드 focus 표시.
- 모바일 touch-action: pan-y로 일반 세로 스크롤을 허용하고 가로 터치 드래그로 회전한다. 상하 회전은 마우스 또는 방향키로 가능하다.
- IntersectionObserver로 화면 밖 중단, visibilitychange로 비활성 탭 중단, 재개 시 시간 점프 방지.
- prefers-reduced-motion에서는 정지 상태로 시작한다. 사용자가 Play로 움직임을 명시적으로 켤 수 있다.
- ResizeObserver, RAF·이벤트·포인터 캡처 정리. Canvas 미지원 시 동일 형태의 정적 SVG fallback.

## 검증

- `npm --prefix site run build`: 성공, 방문자 라우트 16개.
- `npm --prefix site test`: 68개 통과, 실패 0개. 새 테스트는 제공 수식과의 수치 일치, 궤도·입자 수/깊이 정렬, 요청된 배치 순서, 시간 기반 회전·Pause·드래그 축·취소·화면 밖 중단·모션 감소·정리를 확인한다. 기존 여섯 분야 그래픽 및 다른 페이지 회귀도 통과했다.
- 실제 브라우저 1440px: canvas 약1100×489px, Framework 2열, 드래그로 실제 형태 변화 확인, 키보드 회전·Pause/Play·분야 내 이동 링크 확인.
- 실제 브라우저 390px: canvas 약331×147px, Framework 1열, 가로 넘침 없음, touch-action pan-y 확인.
- 데스크톱·모바일 Hero/Framework 스크린샷을 작업 대화의 브라우저 결과로 제공했다. 별도 이미지 파일은 저장하지 않았다. 브라우저 오류 로그 0개. 임시 viewport 설정 복원.
- 승인 원본 SHA-256 유지: `3bd866e1cd5eb4169176835e72268a936020ec796e4842972d5d98d88451ac1b`.

실제 터치 기기 성능·스크린리더 전체 탐색은 미검증이다. 모바일 크기 검증과 실제 터치 기기 검증은 구분한다. Sites 업로드·인터넷 공개 배포는 수행하지 않았다.

## 변경 파일

- `site/scripts/research-orbits.mjs`: 제공 수식, 장면 모델, 정적 fallback.
- `site/src/motion/research-orbits.js`: Canvas, 드래그/키보드/일시정지, 수명 관리.
- `site/src/pages/research.html`: 새 Hero markup.
- `site/src/styles/research-framework.css`: Hero와 Framework 상단 한정 스타일.
- `site/scripts/build.mjs`, `site/src/router.js`: SVG·모듈·라우트 연결.
- `site/tests/research-orbits.test.mjs`, `site/tests/runtime.test.mjs`: 새 수식·동작 및 승인된 Hero 교체에 따른 회귀 검사.
- `site/tests/fixtures/pre-orbits-research.html`: 교체 전 Hero 원본 보존.
- `site/src/content/provenance.json`, `site/README.md`: 변경 근거·안내.

추가 사용자 결정은 필요하지 않다. 다음 운영 확인은 실제 터치 기기의 스크롤·회전 및 성능 검토다.
