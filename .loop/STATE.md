목표: STRATEGY 계획 11의 WebDAV 저장소를 core에 `WebDavFs`(FolderFs 구현)로 넣어 기존 FolderBackend로 쓰게 하고, ETag If-Match로 동시 쓰기를 서버에서 막는다. 화면 연결은 하지 않는다.
완료 기준: `packages/core/src/sync/webdav/WebDavFs.ts`가 FolderFs를 구현하고, 가짜 WebDAV 서버 테스트(PROPFIND·GET·PUT·DELETE·MKCOL, 접두사 4가지, 404·409)와 동시 쓰기에서 한쪽이 ConflictError가 되는 테스트가 `pnpm -r test`에서 통과. 요청 본문·경로에 평문 없음. 새 런타임 의존성 없음. 문서(SPEC·ROADMAP 11-2)가 "core만, 화면 연결 전(CORS·CSP)"이라고 적음.
다음 단계: VERIFY
작업 목록:
- [x] 실패하는 테스트: 가짜 WebDAV 서버(fetch 함수, 메모리, ETag) + `WebDavFs.test.ts`(목록·읽기·쓰기·지우기, href 접두사 4가지·퍼센트 인코딩, 404→null, 409→MKCOL 후 PUT, Authorization 헤더) — 완료 기준: 구현 없이 실패, 실패 이유 확인 → it.fails 10개(구현이 not implemented를 던져 실패), core 186 통과, lint·tsc 통과. 가짜 서버는 src/sync/webdav/fakeDav.ts
- [x] `WebDavFs` 구현(fetch 주입, href 정규식, 의존성 없음) — 완료 기준: 위 테스트 통과, `new FolderBackend({ fs: new WebDavFs(...) })`로 FolderBackend 테스트와 같은 시나리오 통과 → it.fails 10개를 it으로, 10 통과(FolderBackend와 함께 put·list·delete 포함), core 196, index.ts에서 내보냄
- [ ] 동시 쓰기를 서버에서 막기: FolderFs 선택 함수 readTagged·writeIfMatch, FolderBackend.put이 있으면 사용 — 완료 기준: 실험(race.test.ts)과 같은 동시 put이 WebDavFs에서는 한쪽 ConflictError, 로컬 폴더 테스트는 그대로 통과
- [ ] 평문이 요청에 안 실리는지 테스트(VaultSession + WebDavFs) — 완료 기준: 가짜 서버가 받은 모든 경로·본문에 평문 제목/본문 없음
- [ ] 문서: SPEC 동기화 백엔드, ROADMAP 11-2("WebDAV core, 화면 연결 전: CORS·CSP"), ARCHITECTURE에 FolderFs가 있으면 그곳 — 완료 기준: 경로·이름이 실제 파일과 같음
반복 횟수(마지막 평가 이후): 5
리서치 반복 횟수(이번 목표): 1
연속 실패: 0
같은 목표 재평가 횟수: 0
알아 둘 것: 리서치 .loop/research/2026-12-05-webdav.md. 새 SyncBackend 아님(FolderFs 구현). href는 접두사 무관 정규식(실험 hrefs.mjs). 지금 FolderBackend는 동시 쓰기에서 한쪽이 조용히 덮임(race.test.ts) — 작업 3이 WebDAV에서 막음. 날짜 틀린 루프 기록은 아직 남음.
CodeTour 승인 필요, main 금지, npm 배포·글은 사람. 15-4c·기기 이름 겹침·진짜 Supabase·Deno 실행은 INBOX 답 기다림. 데이터 형식·암호화는 바꾸지 않는다.
