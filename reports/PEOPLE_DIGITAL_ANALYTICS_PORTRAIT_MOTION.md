# People — Digital Analytics 링크 및 프로필 모션

Digital Analytics 그룹 제목에 https://digitalanalytics.yonsei.ac.kr/ 링크를 새 탭으로 연결했습니다(rel=noopener noreferrer). 대상 사이트가 연세대학교 디지털애널리틱스융합협동과정 홈페이지로 연결됨을 확인했습니다. 제목을 기존 23px에서 clamp(28px,3vw,38px)로 확대했습니다.

People의 모든 프로필 이미지 영역에 절제된 모션을 적용했습니다. 현재 생성형 프로필의 작은 입자는 각기 다른 10~17.8초 주기로 수 px씩 부드럽게 움직입니다. 인물 실루엣과 이니셜은 고정합니다. 실제 사진 등록 시에는 아주 작은 상하 이동을 적용합니다. 기존 50% 프로필 크기와 카드 정렬, 상단 Community 애니메이션 및 콘텐츠를 유지합니다. Home의 정적 프로필 대체 이미지에는 모션을 적용하지 않습니다.

IntersectionObserver로 화면 밖 모션을 중단하고 탭 비활성화 및 모션 감소 설정에서 정지합니다. 콘텐츠 갱신 시 observer를 다시 연결하고 페이지 이동 시 정리합니다.

변경 파일: site/scripts/people-content.mjs, site/src/styles/people.css, site/src/ui/people.js. 로컬 site/dist 재생성.

검증: 빌드 및 app.js 문법 검사 성공, People 관련 테스트 13개 통과. 실제 브라우저에서 제목 38px 및 정확한 링크, 가로 넘침 없음, 화면 안 프로필 6개 실행 / 화면 밖 10개 정지 확인. 입자별 animation-duration과 transform 변화, animation-play-state running 확인, 콘솔 오류 없음. 실제 사진은 아직 등록되어 있지 않아 실사진 모션은 브라우저에서 검증하지 않았습니다. 모바일 및 전체 사이트 검사는 이번에 반복하지 않았습니다.

미리보기 http://127.0.0.1:4173/#/people
GitHub push 및 공개 배포 없음.
