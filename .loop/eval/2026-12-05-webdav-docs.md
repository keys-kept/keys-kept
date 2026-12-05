# 평가(반복 5회): 문서에 WebDavFs와 한계 적기 (2026-12-05)
커밋 65296df(PLAN) ~ 25360c8(VERIFY). 구현 커밋 2개: e2c8148 SyncBackend.ts 구현체 주석, 0b8bbee SPEC §3.2.1. 남은 작업 2개(ROADMAP 11-2 하위 줄, DATA-MODEL 20줄).

| 항목 | 점수 | 근거 |
|---|---|---|
| 목표 달성 | 1 | 4개 중 2개. names.mjs로 `WebDavFs`·`FolderFs`가 문서 0곳 → SPEC·SyncBackend.ts 2곳. ROADMAP 11-2(`[ ] 11-2. WebDAV, S3`)와 DATA-MODEL 20줄(폴더 파일 배치)은 아직 WebDAV를 말하지 않음 |
| 검증을 직접 했는가 | 2 | VERIFY 2번 모두 test(core 201, web 36, env 36)·test:db 61·lint·typecheck·build를 직접. BUILD마다 names.mjs를 고치기 전·후로 돌림. SPEC에 적은 동작 6가지(MKCOL·Depth 1·기본 인증·ConflictError·If-None-Match·약한 ETag)마다 테스트 이름이 있는지 grep |
| 범위를 지켰는가 | 2 | 주석 3줄과 SPEC 4줄뿐. 코드 동작·STRATEGY 변화 없음 |
| 단순한가 | 2 | SPEC은 짧게 쓰고 세부는 `WebDavFs.ts` 경로로 넘김. 소절 번호를 3.2.1로 붙여 기존 3.3·3.4 번호를 밀지 않음. 새 도구·의존성 없음 |
| 문서가 코드와 맞는가 | 1 | 쓴 곳은 맞음(경로 `packages/core/src/sync/webdav/WebDavFs.ts`·`apps/web/src/app/folderSync.ts`·`apps/web/vite.config.ts` 존재 확인, 동작마다 테스트). 그러나 ROADMAP 11-2는 core가 끝난 것을 모르고, DATA-MODEL 폴더 배치 줄은 WebDAV도 같은 배치라는 것을 빠뜨림 |
| 커밋 단위로 되돌릴 수 있는가 | 2 | 문서 하나당 커밋 하나, 매번 검사 통과 |
| 리서치 근거 반영 | 2 | 리서치 §6대로: SPEC은 짧게 + 파일 경로, TypeDoc 안 씀, STRATEGY 안 건드림, names.mjs를 검사로 씀. CORS 문장은 remotely-save·Nextcloud #3131 근거 |
| **합계** | **12/14** | 0점 없음, 10 이상 → 목표 닫음 |

남은 한계: ROADMAP 11-2와 DATA-MODEL 20줄. names.mjs는 이름이 나오는지만 보고 문장이 맞는지는 보지 못한다.

## 요약
WebDAV 저장소(`WebDavFs`)를 만들고도 문서가 따라오지 않아, 코드를 처음 보는 사람이 WebDAV를 새 백엔드로 착각하거나 화면에 없는 이유를 모를 수 있었다. SyncBackend.ts 주석에 "FolderBackend의 FolderFs로 붙는다"와 조건부 쓰기·화면 연결 전 이유를 적고, SPEC §3에 폴더·WebDAV 소절을 새로 두어 파일 배치, 로컬 폴더는 동시 쓰기를 막지 못한다는 한계, WebDAV 요청과 412 → 충돌 사본, CORS·CSP 조건을 적었다. 적은 동작마다 테스트가 있는지 확인했다. ROADMAP과 DATA-MODEL 두 곳은 반복 5회 안에 못 해 넘긴다.

## 다음에 할 것
1. ROADMAP 11-2 하위 줄("WebDAV core `WebDavFs` 완료, 화면 연결 전: CORS·CSP", S3는 아직)과 DATA-MODEL 20줄에 WebDAV도 같은 배치 — 이번 목표의 남은 2개, 아주 작음
2. 날짜가 틀린 루프 기록 정리(평가 파일 2개 `2026-12-06-too-large-ui*.md`, DECISIONS 163·165줄, LOG 109~118줄)
3. 크기 초과 안내 e2e 테스트(좁은 화면 포함): 테스트에서 백엔드 한도를 낮출 방법부터
