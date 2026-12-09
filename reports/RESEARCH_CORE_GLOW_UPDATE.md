# Research central dot glow

중앙 Navy 점의 논리 반지름을 5px에서 8px로 키웠다. Soft Steel Blue 계열의 부드러운 shadow glow를 중앙 점에만 적용하고, 그리기 직후 shadow 상태를 초기화해 다른 점과 궤도에 번지지 않도록 했다. 정적 SVG 대체 화면에도 같은 중앙 크기와 glow를 적용했다.

기존 궤도, 입자 수·위치·속도, 전체 Canvas 크기, 드래그/마우스 반응과 텍스트·배치는 변경하지 않았다. 모션 감소 설정에도 깜박임이나 별도 pulse 효과를 추가하지 않았다.

변경 파일: `site/src/motion/research-orbits.js`, `site/scripts/research-orbits.mjs`.

`node --test site/tests/research-orbits.test.mjs`: 3개 통과. 실제 Research 브라우저 화면에서 확인, JS 오류 없음. 모바일 화면과 전체 테스트 묶음은 이번 수정에서 별도로 반복 실행하지 않았다.

GitHub push 및 Vercel 배포는 수행하지 않았다.

![Research glow preview](../artifacts/research-glow/preview.jpg)

후속 요청: 중앙 점의 크기(8px)를 유지하고, 넓은 외곽 glow와 선명한 내부 glow를 겹쳐 강도를 높였다. Canvas와 SVG 대체 화면 모두 반영. 관련 테스트 3개 재통과 및 실제 브라우저 확인. 로컬 반영만 수행.
