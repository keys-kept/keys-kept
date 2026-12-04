# 리서치: Supabase 함수 실행 권한(anon) (2026-12-05)

## 1. 질문
1. Supabase는 public 스키마 함수에 anon 실행 권한을 기본으로 주는가? 0001·0002의 `revoke all … from public`만으로 막히는가?
2. 막는 공식 권장 방법은?
3. 지금 anon이 `put_item`·`delete_my_account`를 부르면 실제로 무슨 일이 일어나는가?
4. 이 작업이 필요 없다는 근거(이미 막혀 있음, 더 단순한 방법)가 있는가?

## 2. 질문별 답
1. **준다. `from public`만으로는 안 막힌다.** 함수 안내서: 아무 역할이나 함수를 부를 수 있고 anon도 포함. 지식 문서(마지막 수정 2026-11-04): 막으려면 두 단계(PUBLIC에서 회수, anon에서 따로 회수)가 필요하다. 직접 실행에서도 0001·0002 적용 뒤 anon의 EXECUTE가 `true`였다. — 확신 높음(공식 문서 2곳 + 직접 실행)
2. 함수마다 `revoke execute on function … from public;` + `… from anon;`, 필요한 역할에만 `grant execute … to authenticated;`. 스키마 전체를 막는 방법(`alter default privileges`)도 있지만 앞으로 만들 함수까지 바꾸므로 이번 범위 밖. — 높음(공식 문서)
3. `delete_my_account`(security definer)는 anon이 부르면 **실행된다**. `auth.uid()`가 null이라 `where id = null`이 아무것도 지우지 않을 뿐이다. `put_item`은 user_id가 null이라 not null 오류로 끝난다. 둘 다 지금 데이터가 지워지거나 새지는 않지만, 막는 것이 권한이 아니라 우연(null 비교)이다. — 높음(직접 실행)
4. 반례는 찾지 못함: 지금 피해가 없다는 점은 사실이나(3번), 함수 본문이 바뀌면 바로 열리는 구조라 권한으로 막는 편이 공식 권장과 같다. — 중간

## 3. 출처
| 종류 | 제목 | 주소 | 날짜 | 확인한 것 |
|---|---|---|---|---|
| 공식 문서 | How can I revoke execution of a Postgres function? | https://supabase.com/kb/troubleshooting/how-can-i-revoke-execution-of-a-postgresql-function-2GYb0A | 마지막 수정 2026-11-04 | 함수는 기본으로 PUBLIC 실행. 두 단계 회수(public, anon). anon으로 `permission denied` 확인 예제 |
| 공식 문서 | Database functions (Security, function privileges) | https://supabase.com/docs/guides/database/functions | 날짜 표시 없음(2026-12-05 읽음) | anon 포함 누구나 실행 가능, 함수별·스키마별 회수 SQL, 다시 authenticated에만 grant |
| 공식 문서 | Can't change the default privileges of supabase_admin in the public schema | https://supabase.com/docs/guides/troubleshooting/cant-change-the-default-privileges-of-supabase_admin-in-the-public-schema | 검색 결과 요약만 | supabase_admin 기본 권한이 anon·authenticated·service_role에 준다는 말 — **본문 읽지 않음**, 근거로 쓰지 않음 |
| 저장소 안 | `supabase/migrations/0001_init.sql`, `0002_put_item.sql` | — | — | 두 함수 모두 `revoke all … from public` + `grant execute … to authenticated`만 있음. anon 회수 없음 |
| 저장소 안 | `supabase/tests/pglite.mjs` | — | 2026-12-05 | 바탕이 이미 `alter default privileges … grant all on functions to anon, authenticated`로 Supabase를 흉내 냄 |

- 깃허브(비슷한 저장소 3개): **확인 못 함** — GitHub API 무인증 한도가 이번 세션에서 소진됨. 검색 결과에 supabase/discussions 45329(PostgreSQL 17.6에서 기본 권한 회수가 새 함수에 안 먹었다는 재현)가 보였으나 읽지 않아 근거로 쓰지 않음.
- 논문: 해당 없음(제품 기본 권한 설정 문제).
- 커뮤니티: 검색 결과에 dev.to 글("security definer 함수가 anon에게 열려 사고 3건")과 GuardLayer 글(PUBLIC 회수만으로는 anon 직접 권한이 남음)이 보였으나 **읽지 않음**. 공식 문서와 같은 방향이라는 점만 적고 근거로 쓰지 않음.

## 4. 반례 검사
- 이미 막혀 있는가: 아님(직접 실행에서 anon EXECUTE `true`).
- 더 단순한 방법: 스키마 전체 `alter default privileges`가 한 번에 막지만, 앞으로 만들 모든 함수의 기본을 바꾸는 더 큰 변경이고 공식 문서도 "전역 기본은 스키마 한정 회수로 안 바뀐다"는 함정을 적어 둠 → 함수별 회수 2줄이 더 작고 분명함.
- 안 막아도 되는 사례: 지금 두 함수는 null 비교 덕에 피해가 없다(질문 3). 찾지 못함 (검색어: "supabase anon execute function harmless", "supabase rpc anon security definer auth.uid null", "supabase revoke anon execute unnecessary").

## 5. 직접 확인 (`.loop/research/experiments/grants/grants.mjs`)
| 확인 | 결과 |
|---|---|
| 0001·0002 적용 뒤 anon EXECUTE (put_item, delete_my_account) | true, true |
| authenticated EXECUTE | true, true |
| anon이 `delete_my_account()` 호출 | 실행됨(지운 것은 없음) |
| 함수별 `revoke execute … from anon` 뒤 anon | false, false / 호출 시 `permission denied for function delete_my_account` |
| 같은 뒤 authenticated | true, true(그대로) |

## 6. 계획에서 바뀌는 것
- 작업 1("테스트 바탕을 Supabase 기본 권한과 맞추기")은 바탕이 이미 맞다(anon·authenticated 기본 함수 권한). service_role 한 줄과 출처 주석만 더하면 되므로 작업 2와 합친다.
- 0005는 함수별로 `from anon`만 회수한다(`from public`은 0001·0002에 이미 있음).

## 7. 확인 못 한 것
- 진짜 Supabase에서의 기본 권한(Docker 없음). GitHub 저장소 비교, 커뮤니티 글 본문.
