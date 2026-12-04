목표: 계획 16-4. `keys-kept scan --home`이 홈 폴더의 `.env*` 파일과 셸 기록에서 금고의 실제 값을 찾아 `파일:줄 이름`만 알린다(값은 찍지도 내보내지도 않음).
완료 기준: packages/env 테스트에서 가짜 홈(임시 폴더)에 심은 값이 `파일:줄 이름`으로 나오고 값은 출력에 없다. 기존 scan 테스트 통과. README·CHANGELOG·ROADMAP 16-4 갱신. `pnpm -r test`·lint·typecheck 통과.
다음 단계: VERIFY
작업 목록:
- [x] SPEC에 16-4 한 줄(범위·한계·출력 형식) — 완료 기준: docs/SPEC.md에 `scan --home` 줄이 있고 "적은 곳만 본다"는 범위가 적혀 있다
- [x] 찾을 파일 목록 함수 `homeScanTargets(home, { platform, appData, maxDepth=3 })` (flow.mjs) — 완료 기준: 가짜 홈에서 셸 기록(bash·zsh·fish·PowerShell 두 위치)·시작 파일(.bashrc·.zshrc·.profile·.bash_profile)·깊이 3 안의 `.env*`를 찾고, `.age`·node_modules·.git·AppData·심볼릭 링크·1MiB 넘는 .env는 뺀다
- [x] `scan --home` 연결 (vault-scan.mjs) — 완료 기준: 가짜 HOME으로 돌린 테스트가 `파일:줄 이름`을 찍고 1로 끝나며 값은 stdout·stderr 어디에도 없다. 깨끗하면 0. 못 읽은 파일은 건너뛴 수만 알린다
- [x] 출력에 찾은 범위를 밝힘(머리 대신 결과 앞, 찾은 줄 다음에 요약) — 완료 기준: 테스트가 "checked N files"와 범위 문구를 확인한다
- [x] 문서: packages/env/README, README(영·한) 한 줄, CHANGELOG(keys-kept Unreleased), ROADMAP 16-4 체크 — 완료 기준: `scan --home` 예시가 있고 "모든 키" 같은 문구가 없다
반복 횟수(마지막 평가 이후): 5
리서치 반복 횟수(이번 목표): 1
연속 실패: 0
같은 목표 재평가 횟수: 0
알아 둘 것: CodeTour(.tours/)는 사람 승인 없이 쓰지 않는다. main 푸시·머지 금지. npm 배포는 사람이 한다(CHANGELOG는 Unreleased까지만).
16-3까지 닫음. 문서 오류 수정은 docs/fix-release-status 브랜치에 따로 있다.
