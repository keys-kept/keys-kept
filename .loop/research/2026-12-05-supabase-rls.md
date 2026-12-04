# 리서치: Supabase 마이그레이션 로컬 적용과 RLS·put_item 테스트 (2026-12-05)

## 질문
1. 이 기기에서 `supabase start`(Docker)를 쓸 수 있는가? 못 쓰면 무엇으로 마이그레이션을 실제 Postgres에 돌리는가?
2. RLS를 테스트하는 표준 방법은? (역할·JWT 흉내)
3. 0001~0003에 실제 결함이 있는가?

## 답
1. Docker Desktop 엔진이 떠 있지 않았고(`npipe dockerDesktopLinuxEngine` 없음), 켜도 이번 실행 안에 올라오지 않았다. 대신 **PGlite**(WASM으로 돈 진짜 Postgres, 설치만으로 동작)에서 Supabase 쪽 바탕(역할 anon·authenticated·service_role, `auth.users`, `auth.uid()`, `supabase_realtime` 발행)을 흉내 내고 0001·0002를 그대로 적용했다. 오류 없이 적용됨.
2. Supabase 문서의 방식: 트랜잭션 안에서 `set local role authenticated` + `set local request.jwt.claims = '{"sub": ...}'`로 사용자를 흉내 내고 되돌린다. `supabase test db`는 pgTAP. 실험도 같은 방식(`auth.uid()`는 Supabase 정의처럼 `request.jwt.claim.sub` 또는 `request.jwt.claims->>'sub'`를 읽게 흉내).
3. **결함 1개 확인: `public.my_usage` 뷰가 모든 사용자의 항목 수를 보여 준다.** 뷰는 기본으로 만든 사람(소유자) 권한으로 돌아 RLS를 건너뛴다. 사용자 B와 로그인 안 한 사용자(anon) 모두 A의 `{user_id, item_count}`를 봤다. 내용(암호문)은 아니지만 "누가 몇 개를 가졌는지"와 사용자 id가 새는 것이다. `alter view public.my_usage set (security_invoker = on)` 뒤에는 B·anon은 `[]`, A는 자기 줄만 본다.

## 실험 결과 (`.loop/research/experiments/pglite/rls.mjs`, PostgreSQL 19.0 / PGlite 0.6.1)
| 확인 | 결과 |
|---|---|
| A가 items 조회 | 1개 |
| B가 items 조회 | 0개 |
| anon이 items 조회 | `[]` |
| B·anon이 my_usage 조회 (고치기 전) | A의 줄이 보임 → **결함** |
| 같은 조회 (security_invoker 켠 뒤) | B·anon `[]`, A 자기 줄만 |
| B가 A의 항목 id로 put_item | 오류 "new row violates row-level security policy" → 쓰지 못함(시끄럽게 실패, 결함 아님) |
| A가 같은 version으로 put_item | `{ok:true}` (계약대로: 더 **높은** version이 있을 때만 충돌) |
| A가 낮은 version(3 < 5)으로 put_item | `{conflict: …}` |

## 출처
| 출처 | 날짜·버전 | 쓴 내용 |
|---|---|---|
| Supabase 문서 "Testing Row Level Security" / "Testing your database" | 확인 2026-12-05 | `set local role`·`request.jwt.claims` 흉내, pgTAP `supabase test db` |
| Supabase Splinter 린트 0010 `security_definer_view` | 확인 2026-12-05 | 뷰가 소유자 권한으로 RLS를 건너뜀, 고침은 `security_invoker = on`(PG15+) |
| PostgreSQL 문서 CREATE VIEW `security_invoker` | PG15+ | 같은 내용 |
| `@electric-sql/pglite` npm | 0.6.1, Apache-2.0, 주간 약 4,290만 내려받기 | 테스트용 진짜 Postgres(개발 의존성으로만) |
| `supabase` CLI npm | 3.5.0 (2026-12-01) | `npx supabase` 가능하나 Docker 필요 |
| basejump supabase-test-helpers | 마지막 푸시 2024-05-15 | 관리 안 됨 → 쓰지 않음 |

## 반대 확인
- PGlite는 Supabase가 아니다: `auth` 스키마·역할을 흉내 낸 것이라, Supabase가 기본으로 주는 권한(GRANT)과 다를 수 있다. 그래도 뷰가 RLS를 건너뛰는 것은 Postgres 자체 동작이라 Supabase에서도 같다(Splinter 0010이 바로 이 경고).
- `0003_backups_bucket.sql`은 `storage` 스키마가 필요해 이번 실험에 넣지 않았다.

## 계획 바꿈
- Docker가 없으니 완료 기준을 "`supabase test db` 통과" → "PGlite에서 Supabase 바탕을 흉내 낸 자동 테스트 통과"로 바꾼다. 진짜 Supabase 컨테이너 실행은 사람 작업으로 남긴다.
- 작업 추가: `0004_my_usage_invoker.sql` (security_invoker 켜기).
- `put_item` 기대 고침: 같은 version은 **수락**(SyncBackend 계약), 낮은 version 거절, 남의 항목은 오류.

## 확인 못 한 것
- 진짜 Supabase(Docker)에서의 적용·`supabase test db`. 0003(storage 정책).
