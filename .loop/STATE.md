목표: STRATEGY 계획 11의 WebDAV 저장소를 core에 `WebDavBackend`(SyncBackend 구현)로 넣고, 가짜 WebDAV 서버로 테스트한다. 화면 연결은 하지 않는다.
완료 기준: `packages/core/src/sync/webdav/WebDavBackend.ts`가 `SyncBackend`를 구현하고, 가짜 서버 테스트(올리기·내려받기·증분·삭제 tombstone·버전 충돌)가 `pnpm -r test`에서 통과. 서버로 가는 바이트는 암호문뿐(테스트가 평문 제목이 요청 본문에 없음을 확인). 새 런타임 의존성 없음(fetch만). 문서(SPEC 동기화 백엔드 줄, ROADMAP 11-2)가 "core만, 화면 연결 전"이라고 적음.
다음 단계: RESEARCH
작업 목록:
- [ ] 실패하는 테스트: 가짜 WebDAV 서버(메모리, PROPFIND·GET·PUT·DELETE·MKCOL, ETag) + `WebDavBackend.test.ts`(FolderBackend 테스트와 같은 항목) — 완료 기준: 구현 없이 실패, 무엇이 왜 실패하는지 확인
- [ ] `WebDavBackend` 구현(fetch 주입, 기본 인증 헤더, 파일 배치는 FolderBackend와 같게) — 완료 기준: 위 테스트 통과, core 전체 통과
- [ ] 버전 충돌을 서버에서 지키기(If-Match/ETag 또는 FolderBackend와 같은 방식, 리서치로 정함) — 완료 기준: 두 기기가 같은 항목을 동시에 쓰는 테스트에서 진 쪽이 충돌로 처리됨(데이터 조용히 안 버림)
- [ ] 평문이 요청에 안 실리는지 테스트 — 완료 기준: 가짜 서버가 받은 모든 요청 본문·경로에 평문 제목/본문 문자열 없음
- [ ] 문서: SPEC 동기화 백엔드 목록, ROADMAP 11-2("WebDAV core 구현, 화면 연결·CORS 확인 전"), CHANGELOG는 사용자 효과가 없어 건너뜀 — 완료 기준: 문서 경로·클래스 이름이 실제 파일과 같음
반복 횟수(마지막 평가 이후): 1
리서치 반복 횟수(이번 목표): 0
연속 실패: 0
같은 목표 재평가 횟수: 0
알아 둘 것: 리서치 질문 후보: WebDAV 서버(Nextcloud 등)가 브라우저 앱에 CORS를 주는가, ETag/If-Match 지원, FolderBackend의 충돌 처리 방식. 날짜 틀린 루프 기록(평가 파일 2개·DECISIONS 163·165줄·LOG 109~118줄)은 아직 남음, 목표 사이 짧은 정리로.
CodeTour 승인 필요, main 금지, npm 배포·글은 사람. 15-4c·기기 이름 겹침·진짜 Supabase·Deno 실행은 INBOX 답 기다림. 데이터 형식·암호화는 바꾸지 않는다.
