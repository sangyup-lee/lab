# Research Area Generative Graphics

2026-12-08 · 로컬 미리보기

## 구현 결과

Research의 여섯 연구 분야에서 반복 사용하던 사진을 각각 별도의 생성형 그래픽으로 교체했다. ResearchAreaGraphic은 연구 분야 ID를 받아 800 × 340 논리 좌표의 정적 SVG와 동일한 장면의 Canvas 애니메이션을 제공한다. Projects ResearchGraphic과 같은 Brown/Blue/Sage/Navy 팔레트를 사용하지만, 요청한 분야별 개수와 궤도 방정식을 보존하기 위해 별도 컴포넌트로 구현했다. 외부 라이브러리·스톡 이미지·로고·그래픽 내부 텍스트는 추가하지 않았다.

| 분야 | 적용 그래픽 |
| --- | --- |
| Human–AI Interaction | Golden Angle 2.399963, Brown/Blue 각 165개 입자 + 13개 Bezier 연결 |
| AI Agency & Autonomy | 21개 타원, rx=85+j×6 / ry=25+j×2.3 / 회전 j×0.19, 궤도별 이동 노드와 Navy 중심 노드 |
| AI–AI Interaction | Golden Angle 기반 115개 노드, 거리 기반 연결선과 투명도 변화 |
| AI, Society & Co-evolution | 3×22개 파동, sin(πu)² 중앙 수렴, 융합 영역 95개 입자 |
| Computational Communication | 36개 곡선과 곡선별 2개 이동 입자 |
| Computational Social Science | 46×24개 데이터 포인트, 사인·코사인 지형, 원근 투영과 제한적 격자 |

그래픽 배경은 #F2F2ED다. 기존 .media 영역의 1.15 비율과 페이지의 여백·그리드·타이포그래피는 그대로 두고, 내부 800 × 340 그림만 균등 축소해 중앙에 배치한다. 따라서 원래의 세로 비중이 큰 이미지 영역에는 상하 여백이 남는다. 그림을 늘이거나 잘라 채우지 않았다.

## 보존 및 애니메이션

기존 사진 파일은 모두 보존했다. 연구 분야 데이터, 제목·본문·토픽·방법·Related Projects·메뉴 및 기존 링크는 변경하지 않았다. 이전 renderer와 비교해 이미지 wrapper 6곳만 바뀌는지 자동 검증한다. 현재 Research에는 여섯 분야가 있고 추가 분야는 없다. 향후 등록되는 알 수 없는 ID에도 추상 데이터 지형 fallback을 제공한다.

기존 Research Hero와 Home/Projects 및 다른 페이지의 그래픽 코드는 변경하지 않았다. 문서 라우터에는 새 컴포넌트의 시작/정리 호출만 추가했다.

requestAnimationFrame은 시간 기준으로 움직임을 계산하고, Canvas 그리기는 최대 30fps로 제한한다. DPR 상한은 2다. 보이는 그래픽만 연속 렌더링하며 화면 밖 또는 문서 비활성 상태에서는 중단한다. Hover는 움직임 강도를 부드럽게 높이고 해제하면 서서히 복귀한다. prefers-reduced-motion에서는 정적 SVG만 표시한다. Canvas 미지원 시에도 동일 SVG가 남는다. 라우트 변경 시 RAF, observer와 이벤트 리스너를 정리한다.

## 실제 브라우저 검증

- [전체 Research 미리보기](http://127.0.0.1:4173/#/research)
- 1440px: 기존 좌우 연구 분야 배치, 여섯 가지 그래픽, 본문·링크와 그래픽 비율 확인. 가로 넘침 없음.
- 390px: 실제 innerWidth=390 확인, 단일 열, 그래픽 영역 약 331×288px, 왜곡·가로 넘침 없음. Human–AI 및 데이터 지형 모바일 스크린샷 확인.
- RA01~RA06의 개별 화면과 Hero 스크린샷을 작업 대화의 브라우저 결과로 제공했다. 원본 사진 교체 전 화면도 확인했다. 브라우저의 임시 viewport 설정은 복원했다.
- 브라우저 오류 로그 0개. 연결된 링크는 기존 renderer와 문자 단위 비교 및 자동 라우트 검증으로 보존을 확인했다.

스크린샷은 대화에 표시했으며 별도 이미지 파일로 저장하지 않았다. 실제 저사양 휴대전화 성능 및 스크린리더 전체 탐색은 미검증이다. 운영 서버/Sites 업로드·공개 배포는 수행하지 않았다.

## 테스트 결과

- `npm --prefix site run build`: 성공, 방문자 라우트 16개.
- `npm --prefix site test`: 65개 통과, 실패 0개. 신규 4개는 분야별 정확한 도형 개수/색상/정적 재현성, 여러 시점의 경계 검사, 기존 내용·사진 파일 보존, 화면 밖·탭 비활성·모션 감소·수명 정리를 검증한다. 기존 Home/Projects/Research Hero 회귀 테스트 포함.
- 승인 원본 SHA-256 유지: `3bd866e1cd5eb4169176835e72268a936020ec796e4842972d5d98d88451ac1b`.

## 변경 파일

- `site/scripts/research-area-graphic.mjs`: 여섯 장면, 정적 SVG, ResearchAreaGraphic.
- `site/src/ui/research-area-graphics.js`: Canvas 렌더링과 애니메이션 수명.
- `site/scripts/research-page.mjs`: 기존 이미지 wrapper 교체.
- `site/src/styles/research-framework.css`: 기존 영역 안의 SVG/Canvas 표시만 추가.
- `site/scripts/build.mjs`, `site/src/router.js`: 번들 및 라우트 수명 연결.
- `site/tests/research-area-graphic.test.mjs`, `site/tests/fixtures/pre-area-graphics-research-page.mjs`: 새 동작 검증과 교체 전 구조 보존 기준.
- `site/src/content/provenance.json`, `site/README.md`: 변경 근거와 사용 안내.

추가 디자인 결정은 필요하지 않다. 다음 운영 검증은 실기기 성능 확인이며, 사이트 공개 배포는 별도 요청 시 진행한다.
