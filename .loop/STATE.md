목표: WebDAV에서 두 기기가 같은 항목을 동시에 쓸 때 한쪽이 조용히 덮이지 않게 ETag If-Match로 막고, 요청에 평문이 없음을 테스트하고, 문서에 WebDavFs를 적는다.
완료 기준: FolderFs에 선택 함수(readTagged·writeIfMatch)가 있고, WebDavFs가 ETag·If-Match·If-None-Match로 구현하며, FolderBackend.put이 그것이 있으면 조건부로 써서 실패 시 ConflictError. 실험(race.test.ts)과 같은 동시 put이 WebDavFs에서는 한쪽 ConflictError(테스트), 로컬 폴더(MemoryFolderFs) 테스트는 그대로 통과. VaultSession + WebDavFs 동기화 뒤 가짜 서버가 받은 모든 경로·본문에 평문 없음(테스트). SPEC·ROADMAP 11-2·SyncBackend 주석이 WebDavFs와 "화면 연결 전(CORS·CSP)"을 적음. 새 의존성 없음.
다음 단계: VERIFY
작업 목록:
- [x] 동시 쓰기 막기: 실패하는 테스트(WebDavFs 위 동시 put 두 개 → 한쪽 ConflictError) → FolderFs 선택 함수 + WebDavFs(ETag/If-Match/If-None-Match:*) + FolderBackend.put(412면 다시 읽어 ConflictError) → 통과 — 완료 기준: 새 테스트 통과, 기존 FolderBackend·WebDavFs 테스트 그대로 통과 → 새 테스트 3개 중 2개가 구현 전 실패(동시 put·조건 헤더) 확인 후 구현, core 199 통과, tsc·eslint 통과
- [x] 평문 검사: VaultSession(제목·본문에 표식 문자열) + FolderBackend(WebDavFs) 동기화 뒤 fakeDav.requests 전체에 표식 없음 — 완료 기준: 테스트 통과, 표식을 일부러 평문으로 보내면 실패하는 것도 한 번 확인 → WebDavFs.test.ts에 2개: 두 기기 동기화 뒤 모든 요청(경로·헤더·본문, URL 인코딩 포함)에 표식 5개 없음, 평문을 그대로 PUT하면 검사가 2개를 찾음. core 201 통과
- [ ] 문서: SPEC 동기화 백엔드 목록, ROADMAP 11-2, SyncBackend.ts 구현체 주석에 WebDavFs와 한계(화면 연결 전, CORS·CSP, 로컬 폴더는 조건부 쓰기 없음) — 완료 기준: 경로·이름이 실제 파일과 같음
반복 횟수(마지막 평가 이후): 5
리서치 반복 횟수(이번 목표): 1
연속 실패: 0
같은 목표 재평가 횟수: 0
알아 둘 것: 리서치 .loop/research/2026-12-05-webdav-ifmatch.md §6: 강한 ETag일 때만 If-Match, 없던 파일은 If-None-Match:*, W/·ETag 없음은 조건 없이(지금과 같음). 412면 다시 읽어 ConflictError → SyncEngine.resolve가 충돌 사본. fakeDav에 weakEtags 선택 추가.
CodeTour 승인 필요, main 금지, npm 배포·글은 사람. 15-4c·기기 이름 겹침·진짜 Supabase·Deno 실행은 INBOX 답 기다림. 데이터 형식·암호화는 바꾸지 않는다.
날짜 틀린 루프 기록(평가 파일 2개·DECISIONS 163·165줄·LOG 109~118줄)은 아직 남음.
