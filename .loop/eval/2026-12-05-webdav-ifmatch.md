# 평가(반복 5회): WebDAV 동시 쓰기 막기(If-Match) + 평문 검사 + 문서 (2026-12-05)
커밋 c16ce1f(PLAN) ~ 2a79b45(VERIFY). 구현 커밋 2개: 7b910dc If-Match 조건부 쓰기, 7fcfa8d 평문 검사 테스트. 남은 작업 1개(문서).

| 항목 | 점수 | 근거 |
|---|---|---|
| 목표 달성 | 1 | 3개 중 2개 완료. 동시 put 두 개 → 한쪽 ConflictError(테스트), 첫 PUT `If-None-Match: *`, 다음 `If-Match: "e1"`, 약한 ETag는 조건 없음. 두 기기 동기화 뒤 모든 요청(경로·헤더·본문, URL 인코딩 포함)에 표식 5개 없음. 문서(SPEC·ROADMAP 11-2·SyncBackend 주석)는 반복 5회 안에 못 함 |
| 검증을 직접 했는가 | 2 | VERIFY 2번 모두 test(core 199→201, web 36, env 36)·test:db 61·lint·typecheck·build를 직접. 새 테스트 3개 중 2개가 구현 전 실패하는 것을 먼저 확인했고, 평문 검사도 일부러 평문을 PUT하면 잡는 테스트를 함께 둠 |
| 범위를 지켰는가 | 2 | core의 FolderBackend·WebDavFs·fakeDav와 테스트만. 화면·암호화·데이터 형식 변화 없음, 새 의존성 없음 |
| 단순한가 | 2 | FolderFs에 선택 함수 2개(readTagged·writeIf), 있으면 조건부 쓰기. 로컬 폴더 구현은 손대지 않음. 412면 다시 읽어 기존 ConflictError 길로 보내 SyncEngine의 충돌 사본을 그대로 씀 |
| 문서가 코드와 맞는가 | 1 | 코드 주석(FolderFs·WebDavFs)은 맞음. 그러나 SPEC 동기화 백엔드 목록·ROADMAP 11-2(아직 `[ ] 11-2. WebDAV, S3`)·SyncBackend.ts 주석에 WebDavFs와 한계가 없음. 틀린 말은 없지만 빠짐 |
| 커밋 단위로 되돌릴 수 있는가 | 2 | 기능·테스트가 각각 한 커밋, 매번 전체 검사 통과 |
| 리서치 근거 반영 | 2 | 리서치(2026-12-05-webdav-ifmatch §6)대로: 강한 ETag일 때만 If-Match(RFC 9110 강한 비교), 없던 파일은 If-None-Match:*, W/·ETag 없음은 예전처럼. 실험 ifmatch.test.ts의 204/412 결과가 테스트로 옮겨짐 |
| **합계** | **12/14** | 0점 없음, 10 이상 → 목표 닫음 |

남은 한계: 문서 3곳에 WebDavFs가 없다. 화면 연결은 CORS(Nextcloud 기본 불허)·CSP 허용 목록 때문에 아직이다. 로컬 폴더(File System Access)는 조건부 쓰기가 없어 같은 경쟁이 남는다(동기화 도구가 옮기는 폴더라 서버 ETag가 없음).

## 요약
WebDAV로 두 기기가 같은 항목을 거의 동시에 쓰면 나중 쓰기가 앞의 것을 조용히 덮던 문제(절대 규칙 6 위반)를, 서버가 주는 강한 ETag로 조건부 PUT을 해서 막았다. 진 쪽은 412를 받고 다시 읽어 ConflictError가 되어, SyncEngine이 이미 하던 대로 충돌 사본을 남긴다. FolderFs에 선택 함수만 더해 로컬 폴더 구현은 그대로 두었다. 또 두 기기가 WebDAV로 키를 주고받는 동안 서버가 받은 모든 요청에 제목·폴더명·메모·비밀값이 없음을 테스트로 고정했다(절대 규칙 2). 문서 반영은 반복 5회 안에 못 해 다음으로 넘긴다.

## 다음에 할 것
1. 문서: SPEC 동기화 백엔드 목록, ROADMAP 11-2, SyncBackend.ts 구현체 주석에 WebDavFs와 한계(화면 연결 전, CORS·CSP, 로컬 폴더는 조건부 쓰기 없음) — 이번 목표의 남은 1개, 작음
2. 날짜가 틀린 루프 기록 정리(평가 파일 2개 `2026-12-06-too-large-ui*.md`, DECISIONS 163·165줄, LOG 109~118줄)
3. INBOX: 진짜 Supabase(`supabase start`)에서 0001~0007 적용과 `backup-mail` Deno 실행(사람)
