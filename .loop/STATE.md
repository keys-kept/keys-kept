목표: ROADMAP 11-2와 DATA-MODEL 폴더 배치 줄에 WebDAV(WebDavFs)를 적어 문서 네 곳을 다 맞추고, 날짜가 틀린 루프 기록에 바로잡음 메모를 남긴다.
완료 기준: names.mjs에서 WebDavFs가 SPEC·ROADMAP·DATA-MODEL·SyncBackend.ts 4곳에 나옴. ROADMAP 11-2는 [ ] 유지(화면·S3 없음). 루프 기록은 원문을 고치지 않고 LOG·DECISIONS 끝에 "날짜 틀림" 메모 + 틀린 범위. 코드 변화 없음, 전체 검사 통과.
다음 단계: VERIFY
작업 목록:
- [x] ROADMAP 11-2 아래 하위 줄: WebDAV core(`WebDavFs`, `packages/core/src/sync/webdav/`) 완료, 화면 연결 전(서버 CORS·CSP connect-src), S3는 아직 — 완료 기준: [ ] 유지, 경로 존재, names.mjs에 ROADMAP → 하위 줄 3개([x] WebDAV core, [ ] 화면 연결, [ ] S3), 11-2는 [ ] 유지, 경로 있음, 테스트 15개 확인, names.mjs: SPEC·ROADMAP·SyncBackend.ts
- [x] DATA-MODEL 20줄: WebDAV(`WebDavFs`)도 같은 파일 배치(`<id>.enc`·`vault.json`) — 완료 기준: names.mjs에 DATA-MODEL → 한 문장 덧붙임, names.mjs: WebDavFs가 SPEC·ROADMAP·DATA-MODEL·SyncBackend.ts 4곳(목표 완료 기준 충족)
- [ ] 날짜 틀린 루프 기록 바로잡음 메모: eval `2026-12-06-too-large-ui*.md` 2개, DECISIONS의 2026-12-06 머리글, LOG 56~118줄(시각이 실제보다 뒤, 그중 109~118은 날짜도 틀림)이 실제로는 2026-12-05 09:2x~10:15였음을 LOG·DECISIONS 끝에 적음 — 완료 기준: 원문 줄 수 변화 없음(git diff가 덧붙임뿐), 틀린 범위가 실제 줄과 맞음
반복 횟수(마지막 평가 이후): 4
리서치 반복 횟수(이번 목표): 1
연속 실패: 0
같은 목표 재평가 횟수: 0
알아 둘 것: 리서치 .loop/research/2026-12-05-loop-dates.md: 미래 시각 LOG 56~118(63줄), 실제는 git log. ROADMAP은 `  - [x]`/`  - [ ]` 하위 줄. 검사는 .loop/research/experiments/webdav-docs/names.mjs(지금 WebDavFs는 SPEC·SyncBackend.ts 2곳). 지난 리서치 2026-12-05-webdav-docs.md가 대부분 답함.
CodeTour 승인 필요, main 금지, npm 배포·글은 사람. 15-4c·기기 이름 겹침·진짜 Supabase·Deno 실행은 INBOX 답 기다림. 데이터 형식·암호화는 바꾸지 않는다.
