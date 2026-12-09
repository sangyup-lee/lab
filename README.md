# CCAI Lab Website

연세대학교 Computational Communication & AI Lab 웹사이트의 개발 소스입니다.

## 로컬 실행

Node.js와 Python 3가 필요하며 별도 npm 패키지 설치는 필요하지 않습니다.

```powershell
node site/scripts/build.mjs --preview-samples
python tools/preview_server.py
```

브라우저에서 http://127.0.0.1:4173/#/index 를 엽니다. `--preview-samples`는 명확히 표시된 임시 논문·구성원 예시를 로컬 미리보기에 포함합니다. 운영 빌드는 해당 옵션 없이 실행합니다.

```powershell
node site/scripts/build.mjs
node --test site/tests/*.test.mjs
```

- `site/src/`: 방문자 페이지, 콘텐츠, 스타일 및 애니메이션
- `site/public/`: 이미지와 로컬 관리자 UI
- `site/scripts/`: 생성형 그래픽, 콘텐츠 렌더러, 빌드 도구
- `site/tests/`, `tools/test_*.py`: 검증 코드
- `tools/preview_server.py`: 루프백 전용 미리보기 서버와 로컬 편집 API
- `prototype/`: 승인된 원본 HTML, 수정하지 않는 기준 파일
- `specifications/`, `prompts/`, `reports/`: 개발 명세와 작업 기록

Home, About, Research, Projects 및 상세 페이지, Publications, People 및 프로필, Contact를 포함합니다. News는 사용자 요청에 따라 메뉴와 방문자 라우트에서 제거했습니다. Home의 연구 분야·대표 프로젝트·논문 소개는 하위 페이지와 같은 콘텐츠 및 그래픽을 재사용합니다.

비밀번호는 서버 실행 시 생성되거나 환경변수로 지정되며 저장소에 포함하지 않습니다. 로컬 편집 기능은 운영용 호스팅 인증·DB를 대체하지 않습니다. 이 저장소 업로드는 사이트 공개 배포를 수행하지 않습니다.

## Vercel 배포

저장소 루트의 `vercel.json`이 빌드와 출력 디렉터리를 지정합니다.

- Root Directory: 저장소 루트 (`./`, 별도 하위 경로를 지정하지 않음)
- Framework Preset: Other
- Build Command: `node site/scripts/build.mjs`
- Output Directory: `site/dist`
- Install Command: 생략 (외부 패키지 의존성 없음)

GitHub `main`의 최신 커밋을 배포하세요. 기존 프로젝트의 Root Directory를 `site` 등으로 바꿨다면 루트로 복원해야 이 설정이 적용됩니다. Vercel 정적 배포는 방문자 웹사이트를 제공하며, Python 로컬 관리자 API는 실행하지 않습니다. 예시 콘텐츠는 운영 빌드에 포함하지 않습니다.

아래는 초기 개발 키트의 기록입니다. 이후 승인된 변경은 `site/`와 `reports/`를 참고하세요.

---

# CCAI Lab Website — Development Kit
2026-12-07 | Step 06-A | 디자인 기준 확정

## 시작 방법 (Windows)
1. ZIP 전체를 원하는 폴더에 압축 해제한다.
2. Codex Desktop에서 `CCAI-Lab-Website` 폴더를 작업 공간으로 연다.
3. `prototype/design10-hybrid-diverse-motion.html`을 Chrome에서 열어 기준 디자인을 확인한다.
4. `prompts/STEP06_INITIALIZATION.md` 전체를 Codex에 입력한다. Sites 기능을 선택하거나 @Sites를 사용한다.
5. 초기 분석 및 비공개 미리보기 계획을 확인하고 Step 07을 진행한다. 초기 단계에서 공개하지 않는다.

## 파일 역할
- AGENTS.md: 작업 전반의 필수 준수 사항
- prototype/: 승인받은 원본 HTML(읽기 전용 기준)
- specifications/DESIGN_SPECIFICATION.md: 디자인 및 모션 기준
- specifications/FUNCTIONAL_REQUIREMENTS.md: 운영 기능의 제안 명세
- specifications/IMPLEMENTATION_GUIDE.md: 단계별 구현 및 검증
- prompts/STEP06_INITIALIZATION.md: 최초 입력 프롬프트

원본 SHA-256: `3bd866e1cd5eb4169176835e72268a936020ec796e4842972d5d98d88451ac1b`

## 현재 상태
원본은 단일 HTML/CSS/JS이며 이미지가 내장되고 hash routing으로 11개 화면을 제공한다. 논문, 학생 및 졸업생, 뉴스, 이메일은 미확정 상태다. 현재 패키지는 개발 명세와 원본을 제공하며 실제 사이트 생성, 데이터베이스 구축, 배포는 수행하지 않았다.

공식 Sites 안내: https://help.openai.com/ko-kr/articles/20001339-creating-and-using-chatgpt-sites
