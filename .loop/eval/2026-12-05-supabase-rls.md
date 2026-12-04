# 평가: Supabase 마이그레이션 RLS·put_item 자동 테스트 (2026-12-05)
커밋 20fa6c0(RESEARCH) ~ 70ac033(VERIFY), 구현 커밋 5개(02ff913, b7397bd, 40d9a3a, 97aa914, e14ba70).

| 항목 | 점수 | 근거 |
|---|---|---|
| 목표 달성 | 1 | 리서치에서 고친 완료 기준은 전부 충족: `pnpm test:db` 19개 통과(적용 2, RLS 9, put_item 8). 남의 행 읽기·고치기·지우기·남의 이름으로 넣기 불가, anon은 아무것도 못 봄, put_item은 낮은 version만 conflict. 하지만 처음 목표("로컬 컨테이너에 적용", `supabase test db`)는 Docker가 안 떠서 못 했고 0003(storage)은 테스트 밖이라 1점 |
| 검증을 직접 했는가 | 2 | VERIFY 5번 모두 test·test:db·lint·typecheck·build 직접. put_item은 처음부터 통과해서 `>`를 `>=`로 바꿔 테스트가 실패하는 것까지 직접 확인 |
| 범위를 지켰는가 | 2 | 작업 목록 5개만. 기존 마이그레이션은 건드리지 않고 0004로 고침. anon 실행 권한 같은 다른 의심은 고치지 않고 "다음에 할 것"으로 남김 |
| 단순한가 | 2 | 도우미 한 파일(`supabase/tests/pglite.mjs`), Node 기본 `node:test`, 설정 파일 없음. 0004는 한 줄 |
| 문서가 코드와 맞는가 | 2 | CLAUDE.md의 `pnpm test:db`가 package.json과 같음. ROADMAP은 진짜 Supabase·0003 미실행이라 체크하지 않고 그대로 적음. CHANGELOG에 my_usage 수정 |
| 커밋 단위로 되돌릴 수 있는가 | 2 | 바탕·RLS·0004·put_item·문서가 각각 커밋, 각 커밋 뒤 test:db 통과(RLS 커밋은 결함을 todo로 둠) |
| 리서치 근거 반영 | 2 | Docker 불가 → PGlite(직접 실행으로 확인), `set local role` + `request.jwt.claims` 방식(Supabase 문서), Splinter 0010 → `security_invoker`, "같은 version 수락"(SyncBackend 계약) 모두 구현·테스트에 반영 |
| **합계** | **13/14** | 0점 없음, 목표 닫음 |

## 요약
Pro 백엔드의 Supabase 마이그레이션을 처음으로 실제 Postgres에서 돌려 봤다. Docker가 이 기기에서 뜨지 않아 PGlite 위에 Supabase의 역할·`auth.uid()`·realtime 발행을 흉내 내고 `pnpm test:db`로 RLS와 `put_item`을 자동 테스트했다. 그 과정에서 `my_usage` 뷰가 소유자 권한으로 돌아 RLS를 건너뛰고, 다른 사용자와 로그인 안 한 사용자에게도 모든 사용자의 항목 수·용량을 보여 주는 결함을 찾았고 `0004_my_usage_invoker.sql`로 고쳤다. 아직 배포 전이라 실제 사용자 영향은 없다. 진짜 Supabase에서의 적용과 0003(storage 정책)은 사람이 Docker로 확인해야 한다.

## 다음에 할 것
1. INBOX: 진짜 Supabase(`supabase start` → `supabase db reset`)에서 0001~0004 적용과 0003 storage 정책 확인은 사람이 한다(Docker 필요)
2. 함수 실행 권한 점검: Supabase는 public 스키마 함수에 anon 실행 권한을 기본으로 줄 수 있어, `put_item`·`delete_my_account`에 `revoke execute … from anon`이 필요한지 공식 문서로 확인하고 테스트로 고정(지금은 auth.uid()가 null이라 실패하지만 권한으로 막는 편이 분명함)
3. 15-4c(OS 키체인)는 INBOX 답을 받은 뒤
