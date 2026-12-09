# Publications — Google Scholar 실적 반영

확인일: 2026-12-09 (KST)

후속 사용자 요청 반영: 2012년 책의 장 1편을 삭제하여 현재 총 50개(저널 45, 단행본 3, 책의 장 2)다. Selected Publications 두 번째 항목은 `Exploring the relationship between YouTube video characteristics and a viewer's mental health traits among young adults`로 교체했다. 아래 수집 건수는 최초 가져오기 시점의 기록이다.

## 반영 결과

인증 후 실제 브라우저에서 지정된 [Sang Yup Lee Google Scholar 프로필](https://scholar.google.com/citations?hl=en&user=OPggJiwAAAAJ&view_op=list_works&sortby=pubdate)의 Show more를 펼쳐 전체 57개 항목을 확인했다. 학술대회 발표 및 proceedings 6개를 제외하고 51개 항목의 상세 페이지에서 서지 정보를 수집했다.

| 유형 | 등록 수 |
|---|---:|
| Journal Article | 45 |
| Book (단행본) | 3 |
| Book Chapter (책의 장) | 3 |
| 합계 | 51 |

단행본은 《AI를 이용한 사회과학 연구 방법》, 《파이썬 텍스트 마이닝 바이블 1》, 《파이썬 텍스트 마이닝 바이블 2》다. 출판사·출간 연도·ISBN 및 도서 링크를 출판사/도서 판매처에서 보완했다. 책의 장은 단행본과 구분하여 Book Chapter로 등록했다. Google Scholar가 책 제목을 Journal 필드에 넣은 경우도 책의 장으로 분류했다.

기존 등록 논문은 0개였다. 제목, 상세 페이지의 저자 목록, 연도, 학술지/책 이름, 제공된 권·호·페이지 및 링크를 등록했다. 확인된 링크에서 DOI 35개를 추출했으며, 나머지는 DOI를 비워 두고 확인된 실적/서지 페이지로 연결했다. 일부 항목에 남아 있는 저자 이니셜과 온라인 선게재 연도는 Scholar의 표기를 유지했다. 원문·유료 PDF·책 표지·초록 전문은 복제하지 않았다.

Selected Publications에는 최신순 저널 논문 2편을 대표 항목으로 설정했다. 기존 두 생성형 그래픽과 카드 구조를 재사용하여 임시 예시 내용을 실제 서지로 교체했다. 이 설정은 관리자가 수정할 수 있다.

## 유지한 사항

- Publications HTML, CSS, UI 및 애니메이션 소스는 수정하지 않았다.
- 기존 Visual 모드의 16개 레이어·640개 입자, 마우스 반응, 드래그, 크기와 레이아웃을 유지했다.
- Timeline은 기존 공통 데이터 연동을 통해 14개 연도 레이어와 51개 실제 실적 노드를 표시한다. 예시 Timeline 데이터는 더 이상 활성화되지 않는다.
- 검색, 연도·유형·연구 분야·H–A–S 필터, Cite 및 관리자 기능 구조는 유지했다.
- 연구 분야·H–A–S 분류, 키워드, 프로젝트 관계는 원본에서 제공하지 않았으므로 임의로 입력하지 않았다. Timeline 노드는 기존 미분류 Navy 색상을 사용한다.
- 공통 실적 데이터의 대표 항목 변경에 따라 Home의 Selected Publications 내용도 실제 논문으로 갱신되었다. Home 디자인과 애니메이션은 수정하지 않았다.
- 35개 라우트의 전후 출력 해시 비교에서 index와 publications만 내용이 변경되었다. 나머지 33개 라우트는 동일하다.
- 승인 prototype SHA-256은 `3bd866e1cd5eb4169176835e72268a936020ec796e4842972d5d98d88451ac1b`로 유지된다.

## 변경 파일

- `site/src/content/records.json`: 실제 실적 51개 등록.
- `reports/sources/scholar-publications-2026-12-09.json`: 상세 항목별 출처·관측 서지·유형 및 제외한 학술대회 6개 목록.
- 이 보고서. `site/dist`는 로컬 미리보기용으로 재생성했다.

직전 작업에서 유지 중이던 People/Digital Analytics 변경은 이번 작업에서 수정하지 않았다.

## 검증 결과

- `node site/scripts/build.mjs --preview-samples`: 성공, 35개 라우트.
- `node --test site/tests/publications.test.mjs site/tests/publications-runtime.test.mjs`: 14개 통과. 레이어·입자 수, Timeline 데이터, 검색·복합 필터, 예시 제외, 인용·링크, 마우스/드래그, 접근성·수명주기 검증을 포함한다.
- 기존 Python `validate_publications`로 51개 데이터의 관리자 스키마 통과. ID/제목 중복 없음, 45/3/3 유형 수, 날짜·저자·HTTPS 링크, 학술대회와 sample 제외 검증 통과.
- 생성 app.js 문법 및 whitespace 검사 통과.
- 실제 데스크톱 브라우저: 51개 항목, 실제 대표 논문 2개, Book 필터 3권, Journal Article + webcomic 검색 2편, 2024년 필터 10개와 Timeline 10개 노드 연동, Cite 대화상자의 저자·연도·DOI 확인. 오류 로그 없음.
- 실제 브라우저 모바일 viewport 390×844: 책 목록 3권, 가로 넘침 없음. viewport를 검증 후 복원했다.

## 미리보기

- http://127.0.0.1:4173/#/publications
- `artifacts/scholar-import/visual-desktop.jpg`
- `artifacts/scholar-import/timeline-desktop.jpg`
- `artifacts/scholar-import/selected-desktop.jpg`
- `artifacts/scholar-import/selected-bibliography-desktop.jpg`
- `artifacts/scholar-import/visual-mobile.jpg`
- `artifacts/scholar-import/books-mobile.jpg`

## 제약과 후속 작업

이번 반영은 확인 시점의 일회성 가져오기이며 Scholar 자동 동기화는 추가하지 않았다. 모든 DOI의 HTTP 응답이나 유료 원문의 접근 가능성을 일괄 검증하지는 않았다. 온라인 선게재와 정식 권호 발행 사이의 연도·페이지 차이, Scholar 원본의 오기 가능성은 남아 있다. 특히 `How to make money by giving away content you get for free`의 2017년 표기는 Scholar 기준이며 해당 책의 판본별 출간 연도 추가 확인이 필요하다.

다음에는 필요에 따라 출판사 최종 권호 기준으로 서지를 정리하고, 연구 분야 태그와 대표 논문을 관리자에서 조정할 수 있다. GitHub push, Vercel 또는 Sites 공개 배포는 수행하지 않았다.
