목표: 문서와 루프 기록이 실제와 어긋나면 알아채게 한다 — 날짜 틀린 루프 기록에 바로잡음 메모를 남기고, export된 저장소 구현 이름이 SPEC에 없으면 core 테스트가 실패하게 한다.
완료 기준: LOG·DECISIONS 끝에 바로잡음 메모(원문 줄 그대로, git diff가 덧붙임뿐). core 테스트 하나가 index.ts의 export 중 `*Backend`·`*Fs`(MemoryBackend·MemoryFolderFs 같은 테스트용 제외 여부를 정해 적음)가 docs/SPEC.md에 없으면 실패하고, 지금은 통과. 이름 하나를 일부러 빼면 실패하는 것을 한 번 확인. CLAUDE.md 명령 줄에 이 검사를 한 마디로 적음. 새 의존성 없음.
다음 단계: VERIFY
작업 목록:
- [x] 날짜 바로잡음 메모: LOG·DECISIONS 끝에 "LOG 56~118줄 시각은 추정(실제 2026-12-05 09:2x~10:15, git log), 109~118줄·DECISIONS 163·165줄·eval `2026-12-06-too-large-ui*.md`의 2026-12-06은 실제 2026-12-05" — 완료 기준: git diff가 덧붙임뿐, misdated.sh 결과의 줄 번호와 같음 → DECISIONS 끝 5줄 + LOG 한 줄 덧붙임, git diff 삭제 0줄, 줄 번호 misdated.sh 재실행과 같음
- [x] 문서 이름 검사 테스트: core 런타임 export 중 /(Backend|Fs)$/ (Memory* 제외)가 docs/SPEC.md에 있는지. 지금 DriveBackend·SupabaseBackend가 없어 실제로 실패 → SPEC 3.2·3.3 첫 줄에 이름 → 통과 → packages/core/src/sync/specNames.test.ts, 처음 [DriveBackend, SupabaseBackend]로 실패 확인, SPEC에 "구현:" 줄 2개 뒤 core 202 통과, tsc·eslint 0 — 완료 기준: core 테스트 통과, 실패 확인 기록, tsc·eslint 0
- [x] CLAUDE.md 명령 줄에 "core 테스트는 저장소 구현 이름이 SPEC에 있는지도 본다" 한 마디 — 완료 기준: 문장 속 파일 이름이 실제 테스트 파일과 같음 → 42줄 `pnpm -r test` 뒤 괄호 한 마디, 경로 ls로 확인
반복 횟수(마지막 평가 이후): 2
리서치 반복 횟수(이번 목표): 1
연속 실패: 0
같은 목표 재평가 횟수: 0
알아 둘 것: 리서치 .loop/research/2026-12-05-spec-names.md(밖 파일은 new URL(..., import.meta.url), 실험 결과 SPEC에 없는 것 DriveBackend·SupabaseBackend). 반복 횟수는 이제 VERIFY가 끝날 때만 센다(DECISIONS 2026-12-05 PLAN 14:5x). 날짜 근거 .loop/research/2026-12-05-loop-dates.md, 이름 검사 원형 .loop/research/experiments/webdav-docs/names.mjs. 같은 방식의 기존 검사: supabase 쪽 migrations.test.mjs(ROADMAP).
CodeTour 승인 필요, main 금지, npm 배포·글은 사람. 15-4c·기기 이름 겹침·진짜 Supabase·Deno 실행은 INBOX 답 기다림. 데이터 형식·암호화는 바꾸지 않는다. LOG 시각은 매번 `date`.
