# 평가(반복 5회): ROADMAP·DATA-MODEL에 WebDAV + 날짜 틀린 루프 기록 바로잡음 메모 (2026-12-05)
커밋 53453ed(PLAN) ~ 083044d(VERIFY). 구현 커밋 2개: c08c687 ROADMAP 11-2 하위 줄, 18d8c42 DATA-MODEL 한 문장. 남은 작업 1개(날짜 바로잡음 메모).

| 항목 | 점수 | 근거 |
|---|---|---|
| 목표 달성 | 1 | 문서 부분은 완료 기준 충족: names.mjs에서 `WebDavFs`가 SPEC·ROADMAP·DATA-MODEL·SyncBackend.ts 4곳(두 목표 전에는 0곳). ROADMAP 11-2는 `[ ]` 유지 + 하위 줄 3개. 그러나 작업 3(LOG 56~118줄·DECISIONS 163·165줄·eval 2개 날짜 바로잡음 메모)은 못 함 |
| 검증을 직접 했는가 | 2 | VERIFY 2번 모두 test(core 201, web 36, env 36)·test:db 61(ROADMAP 검사 포함)·lint·typecheck·build를 직접. BUILD마다 names.mjs 전·후, 경로 존재와 WebDAV 테스트 수(15) 확인 |
| 범위를 지켰는가 | 2 | 문서 두 곳에 하위 줄 3개와 한 문장. 코드·과거 기록 변화 없음 |
| 단순한가 | 2 | 저장소 관례(`  - [x]`/`  - [ ]` 하위 줄)를 그대로 씀. 새 도구 없음 |
| 문서가 코드와 맞는가 | 2 | 이번 목표로 WebDAV에 관한 문서 네 곳이 모두 코드와 맞음: 경로 `packages/core/src/sync/webdav/` 존재, "테스트 15개"는 vitest 결과와 같음, DATA-MODEL의 "같은 파일 배치"는 WebDavFs.test.ts의 `a.enc`·`vault.json` 목록과 같음 |
| 커밋 단위로 되돌릴 수 있는가 | 2 | 문서 하나당 커밋 하나, 매번 검사 통과 |
| 리서치 근거 반영 | 2 | 리서치(2026-12-05-loop-dates) §2-3 하위 줄 관례와 §2-4 DATA-MODEL 문장을 그대로 반영. §6의 바로잡음 범위 확대(LOG 56~118)는 아직 반영할 BUILD가 오지 않음(목표 달성 1점에 이미 반영) |
| **합계** | **13/14** | 0점 없음, 10 이상 → 목표 닫음 |

남은 한계: 날짜·시각이 틀린 루프 기록에 바로잡음 메모가 아직 없다(LOG 56~118줄, DECISIONS 163·165줄, eval `2026-12-06-too-large-ui*.md`). 실제 시각은 git log에 있다. names.mjs는 실험 파일이라 다음에 누가 WebDAV 이름을 바꾸면 알려 주지 않는다.

## 요약
WebDAV 저장소 코드를 만든 뒤 세 목표에 걸쳐 문서를 따라오게 했고, 이번에 ROADMAP 11-2와 DATA-MODEL까지 마쳐 WebDAV를 말하는 문서 네 곳이 모두 코드와 맞는다. ROADMAP은 "core는 끝, 화면 연결은 CORS·CSP 때문에 아직, S3도 아직"으로 나눠 적어, 11-2가 손대지 않은 항목처럼 보이던 것을 고쳤다. DATA-MODEL은 WebDAV 폴더가 로컬 폴더와 같은 파일을 담는다고 적어 새 형식이 없음을 분명히 했다. 리서치에서 루프 기록 63줄의 시각이 지어 적힌 것을 찾았지만, 바로잡음 메모는 반복 5회 안에 못 해 다음으로 넘긴다.

## 다음에 할 것
1. 날짜 바로잡음 메모: LOG·DECISIONS 끝에 "LOG 56~118줄 시각은 추정(실제 2026-12-05 09:2x~10:15, git log), 109~118줄·DECISIONS 163·165줄·eval 2개의 2026-12-06은 실제 2026-12-05" — 원문 줄은 그대로. 아주 작음
2. names.mjs를 테스트로: export된 `*Backend`·`*Fs`가 SPEC에 없으면 실패(지난 PLAN 후보 E, migrations.test.mjs와 같은 방식)
3. 크기 초과 안내 e2e 테스트(좁은 화면 포함): 테스트에서 백엔드 한도를 낮출 방법부터
