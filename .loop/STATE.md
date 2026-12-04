목표: `--file ~/…`가 PowerShell·cmd에서도 열리고, `scan --home` 출력 경로가 OS와 무관하게 같은 모양(`~/a/b`)이다.
완료 기준: 가짜 HOME 테스트에서 `--file ~/x/.env.age`(그리고 `~\x\.env.age`)가 열리고, scan --home 출력이 `~/shop/.env:1  NAME`으로 나온다. 문서 예시가 실제 동작과 같다. `pnpm -r test`·lint·typecheck·build 통과.
다음 단계: RESEARCH
작업 목록:
- [ ] `resolveEnvFile`이 맨 앞 `~/`·`~\`를 홈으로 펼친다 — 완료 기준: 테스트가 가짜 HOME에서 두 표기 모두 같은 절대 경로를 받는다. `~user`나 중간의 `~`는 건드리지 않는다
- [ ] scan --home 출력 경로를 `/`로 통일 — 완료 기준: 테스트 기대값이 `~/.bash_history:2`, `~/shop/.env:1`(구분자 고정)이고 Windows에서 통과
- [ ] 문서 정리 — 완료 기준: env README·README의 `--file ~/…` 예시와 출력 예시가 실제와 같고, 셸이 `~`를 펼치지 않아도 된다는 한 줄. CHANGELOG keys-kept Unreleased에 한 줄
반복 횟수(마지막 평가 이후): 0
리서치 반복 횟수(이번 목표): 0
연속 실패: 0
같은 목표 재평가 횟수: 0
알아 둘 것: CodeTour(.tours/)는 사람 승인 없이 쓰지 않는다. main 푸시·머지 금지. npm 배포·글 올리기는 사람이 한다(초안·Unreleased까지만).
계획 16(16-1~16-4) 모두 닫음. 문서 오류 수정은 docs/fix-release-status 브랜치에 따로 있다.
