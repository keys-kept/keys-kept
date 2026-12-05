# 평가(반복 5회): 0007을 문서에 반영하고 마이그레이션이 문서에서 빠지면 test:db가 실패하게 하기 (2026-12-05)
커밋 ad74034(PLAN) ~ b7f746b(VERIFY). 구현 커밋 2개: 6ea5307 ROADMAP 검사 테스트(todo), 326b0c0 ROADMAP·CLAUDE.md에 0007. 남은 작업 2개(DATA-MODEL, CHANGELOG).

| 항목 | 점수 | 근거 |
|---|---|---|
| 목표 달성 | 1 | 검사는 됨: `migrations.test.mjs`의 "모든 마이그레이션 파일 이름이 ROADMAP에 나온다"가 0007 없이 not ok(TAP # TODO)였고, ROADMAP에 넣은 뒤 통과(test:db 61, todo 0). ROADMAP 6단계·CLAUDE.md test:db 줄은 0007과 실제 상한(1024바이트, 200자·50자)을 적음. 그러나 완료 기준 4곳 중 DATA-MODEL(104줄은 0006만)·CHANGELOG(0006 문장까지만) 2곳이 아직 |
| 검증을 직접 했는가 | 2 | VERIFY 2번 모두 test·test:db·lint·typecheck·build를 직접. 검사가 실제로 잡는지도 직접 확인(0007 없을 때 not ok, 빠진 것이 0007 하나) |
| 범위를 지켰는가 | 2 | 앱·SQL 코드 변화 없음. 테스트 하나와 문서 두 줄 |
| 단순한가 | 2 | 검사는 `readFileSync` + `includes` 두 줄, 이미 있는 `MIGRATIONS` 목록을 다시 씀. 새 의존성 없음 |
| 문서가 코드와 맞는가 | 1 | ROADMAP·CLAUDE.md는 맞음. DATA-MODEL의 크기 상한 줄은 0006만 적어 `items_keys`·`devices` 상한이 빠졌고, CHANGELOG도 0007을 말하지 않음(틀린 말은 없지만 빠짐) |
| 커밋 단위로 되돌릴 수 있는가 | 2 | 테스트(todo) → 문서가 각각 커밋, 매번 검사 통과 |
| 리서치 근거 반영 | 2 | 리서치(2026-12-05-migration-docs)의 실험(mentions.mjs: ROADMAP만 0001~0006을 빠짐없이 적음)에 따라 검사 대상을 ROADMAP 한 곳으로. 반례(문서 검사가 수정을 귀찮게 함)는 파일 이름만 보는 가장 약한 검사로 대응 |
| **합계** | **12/14** | 0점 없음, 10 이상 → 목표 닫음 |

남은 한계: DATA-MODEL·CHANGELOG에 0007이 없다. 검사는 파일 이름만 보므로 ROADMAP 문장 속 숫자(1024·200·50)가 SQL과 어긋나도 잡지 못한다.

## 요약
0007 마이그레이션(items_keys·devices 칸 상한)을 만든 뒤 문서가 따라오지 않은 문제를 계기로, 마이그레이션 파일 이름이 ROADMAP 6단계 줄에 없으면 `pnpm test:db`가 실패하는 검사를 넣었다. 검사가 0007 하나만 잡는 것을 todo로 먼저 확인하고, ROADMAP과 CLAUDE.md에 0007과 실제 상한을 적어 통과시켰다. 다음 마이그레이션부터는 문서를 빠뜨리면 테스트가 알려 준다. DATA-MODEL과 CHANGELOG 두 곳은 반복 5회 안에 못 해 다음으로 넘긴다.

## 다음에 할 것
1. DATA-MODEL 크기 상한 줄과 CHANGELOG App Unreleased에 0007 한 문장씩(이번 목표의 남은 2개, 작음)
2. 크기 초과 안내 e2e 테스트(좁은 화면 포함): 테스트에서 백엔드 한도를 낮출 방법부터 정한다
3. INBOX: 진짜 Supabase(`supabase start`)에서 0001~0007 적용과 `backup-mail` Deno 실행(사람)
