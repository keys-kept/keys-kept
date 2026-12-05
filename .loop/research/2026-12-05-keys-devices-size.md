# 리서치: Pro 서버 `items_keys`·`devices` 칸 상한 (2026-12-05)
오늘 날짜: 2026-12-05 10:19 (시스템 `date`). LOG의 앞 줄들이 12-06으로 적혀 있지만 시스템 시계를 따른다.

## 1. 질문
1. 앱(core)이 실제로 만드는 `items_keys` 값(wrapped_key·wrapped_key_recovery·kdf·kdf_recovery)은 몇 바이트이고, 사용자당 몇 행인가?
2. `devices`는 앱이 쓰는가? 쓴다면 name·platform은 얼마나 긴가?
3. Postgres에서 칸 크기와 사용자당 행 수를 어떻게 막는가(공식 문서)? check 제약으로 되는가?
4. 사용자당 행 수 제한을 트리거로 걸면 앱의 upsert(같은 id 다시 쓰기)와 충돌하지 않는가?
5. 다른 비밀번호 관리자는 키 칸에 상한을 두는가?

## 2. 질문별 답
1. 실험(§5): wrapped_key·wrapped_key_recovery는 각각 **72바이트**(nonce 24 + 키 32 + 태그 16), kdf JSON 텍스트는 **81자**(실제 매개변수 opslimit 3·memlimit 268435456이면 약 88자). 행은 **1개**: `VaultSession`이 `putKeys([record])`를 같은 id로 upsert(설정·비밀번호 바꾸기·복구 코드 다시 만들기). — 높음(직접 실행)
2. **쓰지 않는다.** 앱 코드에 `devices` 쓰기가 없고 테스트(rls·functions)에만 나온다. `deviceName`은 core 안에서만 쓴다. 그래도 표는 RLS `for all`로 열려 있어 로그인한 사용자가 아무 길이의 name을 넣을 수 있다. — 높음(코드 검색)
3. Postgres 공식 문서: check는 그 행만 보고 **다른 행을 참조하지 못한다**(행 수 제한은 트리거 등으로). 칸 크기는 check(`octet_length`)로 충분하고 모든 쓰기 경로에 걸린다(0006과 같은 방식, PGlite에서 확인). — 높음
4. **충돌한다.** BEFORE INSERT 트리거는 `insert … on conflict do update`에서도 먼저 실행된다(Postgres 메일링 리스트·공식 문서 trigger-definition). 실험에서 한도(16행)에 닿은 뒤 **이미 있는 id의 upsert도 거절**됐다. 제대로 하려면 트리거가 "이미 있는 id면 통과"를 따로 봐야 하고, 행을 지웠다 다시 넣으면 수가 줄어드는 약점도 있다(커뮤니티). 또 `items` 표에도 행 수 제한이 없어 `items_keys`만 막아도 남용 경로가 닫히지 않는다. → 행 수는 이번 목표에서 뺀다. — 높음(직접 실행 + 문서)
5. Bitwarden 서버는 요청 모델의 Key 칸에 `[EncryptedStringLength(1000)]`(커밋 "[SM-240] Add encrypted length limits to request models (#3095)", gitea 미러에서 봄). GitLab은 JSONB 칸에 64KB 상한을 제안(이슈 548472). 키 칸은 1KB 안팎이 업계 관례. — 중간(미러·이슈, 원 저장소 메타는 API 한도로 확인 못 함)

## 3. 출처
| 종류 | 제목 | 주소 | 날짜 | 확인한 것 |
|---|---|---|---|---|
| 저장소 안 | `supabase/migrations/0001`, `SupabaseBackend.ts` `putKeys`(upsert), `VaultSession.ts`(putKeys 3곳, deviceName), `keys.test` | — | HEAD e8d2b0e | 칸 종류, 행 1개, devices 미사용 |
| 공식 문서 | PostgreSQL 18 Constraints | https://www.postgresql.org/docs/current/ddl-constraints.html | 18 | check는 다른 행 참조 불가 |
| 공식 문서 | PostgreSQL 18 Overview of Trigger Behavior | https://postgresql.org/docs/18/trigger-definition.html | 18 | upsert에서 BEFORE INSERT·BEFORE UPDATE 둘 다 실행 |
| 공식 문서 | Supabase Database size | https://supabase.com/docs/guides/platform/database-size | 날짜 없음 | 사용자당 한도 기능 없음(프로젝트 단위만) |
| 커뮤니티 | pgsql-general "before insert for each row trigger on upsert" | https://www.postgresql.org/message-id/CAFPpqQHvynSRr4HX_a5tkqOBDat4zEk0a_fS%2BWPiJBLk8Uc_3A%40mail.gmail.com | 검색 요약 | upsert에도 BEFORE INSERT가 돈다 |
| 커뮤니티 | answeroverflow(Supabase 행 수 제한) / vibe-eval | https://www.answeroverflow.com/m/1429761369267372135 , https://vibe-eval.com/fix/supabase-rate-limit-api/ | 검색 요약 | restrictive RLS count 정책, 지웠다 넣으면 우회 |
| 커뮤니티 | Elixir Forum: limit JSONB size | https://forum.elixirforum.com/t/any-way-to-limit-an-ecto-map-postgresql-jsonb-size/43405 | 검색 요약 | check 제약이 트리거보다 깔끔 |
| 깃허브 | bitwarden/server (gitea 미러) | — | 커밋 #3095 | Key 칸 1000자 상한. 스타·라이선스·마지막 커밋 **확인 못 함**(GitHub API 한도, `gh` 없음) |
| 깃허브 | dani-garcia/vaultwarden PR #3168 | https://github.com/dani-garcia/vaultwarden/pull/3168 | 검색 요약 | notes 길이 한도 논의. 메타 **확인 못 함**(같은 이유) |
| 깃허브 | gitlab-org/gitlab 이슈 548472 | https://gitlab.com/gitlab-org/gitlab/-/issues/548472 | 검색 요약 | JSONB 64KB 상한 제안 |

- 깃허브 3개 이상: **부분** — 3곳을 봤지만 스타·라이선스·마지막 커밋은 확인 못 함(API 한도). 코드는 가져오지 않는다.
- 논문: 해당 없음(DB 제약 설정 문제).

## 4. 반례 검사
- "필요 없다": `devices`는 앱이 안 쓰고 `items_keys`는 1행이라 정상 사용에는 효과가 없다. 그러나 표가 RLS로 열려 있어 로그인한 사용자 누구나 칸 하나에 큰 값을 넣을 수 있고, 0006으로 `items`를 막은 지금 남은 구멍이다. 비용은 check 몇 개.
- 더 단순한 방법: `devices` 표를 없애기 → 0001 변경·데이터 형식 변경이라 범위 밖(INBOX 거리). check만 거는 것이 가장 작다.
- 행 수 제한: §2-4대로 upsert와 부딪히고 `items`에도 없어서 뺀다.
- 찾지 못함 — "작은 표의 칸 상한은 불필요/해롭다"는 글 (검색어: "postgres before insert trigger fires on on conflict do update upsert count limit", "supabase per user storage abuse rows limit not needed small table", "postgres check constraint octet_length jsonb text size limit performance downside"). 성능 측정 글도 없다(칸이 1KB 이하라 무시할 수준).

## 5. 직접 확인 (`.loop/research/experiments/keys-devices/`)
| 확인 | 결과 |
|---|---|
| `sizes.test.ts`(packages/core/src에 잠시 두고 실행): MemoryBackend로 `setup()` 후 `getKeys()` | 1행, wrappedKey 72B, wrappedKeyRecovery 72B, kdf 81자(`sizes.json`) |
| `pglite-limits.test.mjs`: 0001에 check(바이트 ≤ 1024, kdf 텍스트 ≤ 1024, device name ≤ 100·platform ≤ 50)와 16행 트리거 | 앱 값·같은 id upsert 통과, 1025B·2KB kdf·10000자 name 거절, 행은 16에서 멈춤 |
| 같은 실험, 16행에서 이미 있는 id upsert | **거절**("too many items_keys") — 단순 행 수 트리거는 비밀번호 바꾸기를 깨뜨릴 수 있다 |

## 6. 계획에서 바뀌는 것
- 상한 값: `wrapped_key`·`wrapped_key_recovery` ≤ **1024바이트**(앱 72B, 14배 여유), `kdf`·`kdf_recovery` 텍스트 ≤ **1024바이트**(앱 약 88), `devices.name` ≤ **200자**, `devices.platform` ≤ **50자**(앱은 안 쓰지만 기기 이름에 이모지·긴 모델명 여유). 모두 check 제약.
- 사용자당 행 수는 **뺀다**(upsert 충돌, `items`도 같은 문제라 따로 다룰 일). 완료 기준에서 "필요하면 사용자당 행 수"를 지운다.
- 테스트에 "같은 id upsert는 통과"를 넣는다(실험이 보여 준 함정).

## 7. 확인 못 한 것
- 호스팅 Supabase에서 0007 적용(INBOX 진짜 Supabase 항목). GitHub 저장소 메타(API 한도). 실제 매개변수 kdf 텍스트 길이는 계산값(약 88자), 직접 재지 않음.
