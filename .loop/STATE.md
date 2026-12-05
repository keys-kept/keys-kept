목표: 문서(SPEC §3·ROADMAP 11-2·SyncBackend.ts 주석)에 WebDAV(WebDavFs)와 조건부 쓰기, 한계(화면 연결 전·CORS·CSP·로컬 폴더는 조건부 쓰기 없음)를 적어 코드와 맞춘다.
완료 기준: 세 곳의 이름·경로(`WebDavFs`, `packages/core/src/sync/webdav/WebDavFs.ts`, `FolderFs.readTagged`·`writeIf`)가 실제 코드와 같고(grep), ROADMAP 11-2는 [ ] 그대로(화면이 없으므로) 하위 줄로 core 상태를 적음. 코드 동작 변화 없음, 전체 검사 통과.
다음 단계: VERIFY
작업 목록:
- [x] SyncBackend.ts 구현체 주석에 WebDavFs(FolderBackend 위, WebDAV 폴더) 추가 — 완료 기준: 주석의 클래스 이름이 index.ts export와 같음, tsc·eslint 통과 → 3줄 추가(FolderFs로 붙는 법·조건부 쓰기·화면 연결 전 CORS/CSP), names.mjs에서 WebDavFs·FolderFs가 SyncBackend.ts에 나옴(전엔 0곳), tsc·eslint 0
- [x] SPEC §3에 폴더·WebDAV 소절: FolderBackend 파일 배치, WebDavFs 요청(PROPFIND·GET·PUT·DELETE·MKCOL), 강한 ETag면 If-Match/If-None-Match:*로 조건부 쓰기 → 412는 충돌 사본, 약한 ETag·로컬 폴더는 조건 없음, 화면 연결 전(CORS·CSP) — 완료 기준: 적은 동작마다 해당 테스트 이름이 WebDavFs.test.ts에 있음 → §3.2.1 4줄(번호 안 밀리게 하위 소절). MKCOL·Depth 1·기본 인증·ConflictError·If-None-Match·약한 ETag 테스트 이름 각 1개, 로컬 폴더 경쟁은 실험 race.test.ts. names.mjs: WebDavFs·FolderFs가 SPEC에 나옴
- [ ] ROADMAP 11-2 아래 하위 줄: "WebDAV core(`WebDavFs`) 완료, 화면 연결 전: 서버 CORS·CSP 허용 목록", S3는 아직 — 완료 기준: 체크박스는 [ ] 유지, 경로 grep 일치
- [ ] DATA-MODEL 20줄(폴더 파일 배치)에 WebDAV(`WebDavFs`)도 같은 배치라고 적기 — 완료 기준: names.mjs에서 WebDavFs가 DATA-MODEL에 나옴
반복 횟수(마지막 평가 이후): 4
리서치 반복 횟수(이번 목표): 1
연속 실패: 0
같은 목표 재평가 횟수: 0
알아 둘 것: 리서치 .loop/research/2026-12-05-webdav-docs.md §6: SPEC은 짧게, 자세한 것은 WebDavFs.ts로. 검사는 experiments/webdav-docs/names.mjs(지금 WebDavFs 문서 0곳). STRATEGY는 안 건드림.
CodeTour 승인 필요, main 금지, npm 배포·글은 사람. 15-4c·기기 이름 겹침·진짜 Supabase·Deno 실행은 INBOX 답 기다림. 데이터 형식·암호화는 바꾸지 않는다.
날짜 틀린 루프 기록(평가 파일 2개·DECISIONS 163·165줄·LOG 109~118줄)은 아직 남음.
