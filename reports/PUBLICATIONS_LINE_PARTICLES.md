# Publications — 레이어 선 위 입자 이동

사용자의 후속 지정에 따라 각 dot이 자신의 레이어 타원 선을 따라 이동하도록 수정했습니다. Visual의 16개 레이어·640개 입자 및 Timeline의 논문별 노드 수는 유지합니다. 각 입자는 고정 seed로 정한 독립 속도·방향과 연속적인 작은 속도 변화를 사용하며 매 프레임 무작위로 튀지 않습니다.

마우스 변위는 타원 궤도의 각도 변위로 변환하여 반응 중에도 선에서 벗어나지 않습니다. 기존 느린 복귀, 레이어 윤곽·크기·회전축 움직임, 드래그 회전, Pause, 모션 감소 및 화면 밖 정지 기능을 유지했습니다. 입자의 반지름·색상·투명도와 실제 논문 데이터·필터링을 변경하지 않았습니다.

변경 파일: site/scripts/publication-knowledge.mjs, site/src/ui/publications.js, site/tests/publications.test.mjs, site/tests/publications-runtime.test.mjs. 로컬 site/dist 재생성.

빌드 및 app.js 문법 검사 성공. Publications 관련 테스트 14개 통과. 마우스 반응 중 640개 입자 모두가 해당 투영 타원 위에 있는지 독립적인 타원 기저 계산으로 검증했습니다. 드래그, 정지, 모션 감소, 터치, 복귀 및 정리 검증 포함.

실제 데스크톱 브라우저에서 Visual과 Timeline 전환 및 선 위 입자 렌더링 확인, 콘솔 오류 없음. 모바일 및 전체 사이트 테스트는 이번 작업에서 반복하지 않았습니다.

http://127.0.0.1:4173/#/publications

GitHub push 및 배포는 하지 않았습니다.
