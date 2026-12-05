# 리서치: backups 버킷 정책(0003)을 PGlite에서 테스트하기 (2026-12-05)

## 1. 질문
1. Supabase Storage의 `storage.objects`·`storage.buckets`·`storage.foldername`은 어떻게 정의돼 있고, 테스트에서 최소로 흉내 낼 수 있는가?
2. `storage.objects`에는 RLS가 기본으로 켜져 있는가?
3. 0003 "own backups" 정책은 A·B·anon, 다른 버킷, 경로 장난에 기대대로 도는가?
4. 이 작업이 필요 없다는 근거(이미 검증된 정책 예시 그대로 등)가 있는가?

## 2. 질문별 답
1. 원본 마이그레이션(supabase/storage `migrations/tenant/0002-storage-schema.sql`, Apache-2.0)에서 `foldername`은 `string_to_array(name,'/')`의 마지막 조각을 뺀 배열이다. 표 열(objects: id·bucket_id·name·owner·시각들·metadata, buckets: id·name·owner·시각들)도 확인. 그대로 PGlite에 올라감. 단 그 파일은 첫 마이그레이션이라 지금 운영 스키마(뒤 마이그레이션 0066·0072·0073 등)와 다를 수 있다. — 확신 높음(원본 코드 + 직접 실행), 최신 스키마와의 차이는 낮음
2. 원본 마이그레이션에 `alter table storage.objects enable row level security`가 있다. 문서는 "정책 없이는 업로드를 허용하지 않는다"고 적는다. — 높음
3. 직접 실행 결과 모두 기대대로(아래 5). 단 `A/../B/y.age` 같은 이름은 첫 폴더가 A라 A에게 허용된다. 객체 이름은 경로가 아니라 문자열 키라서 B의 폴더로 들어가지 않고 B에게도 보이지 않는다(B의 정책은 첫 폴더가 B여야 함). 결함 아님. — 높음(직접 실행)
4. 문서의 폴더 정책 예시는 `auth.jwt()->>'sub'`를 쓰고 우리는 `auth.uid()::text`를 쓴다. 둘은 같은 값(JWT sub)이라 동작이 같다. 0003이 맞다는 근거는 되지만, 테스트로 고정할 가치(나중 변경 방지)는 남는다. — 중간

## 3. 출처
| 종류 | 제목 | 주소 | 날짜 | 확인한 것 |
|---|---|---|---|---|
| 공식 문서 | Storage helper functions | https://supabase.com/docs/guides/storage/schema/helper-functions | 날짜 표시 없음(2026-12-05 읽음) | `foldername('public/subfolder/avatar.png')` → `['public','subfolder']` |
| 공식 문서 | Storage access control | https://supabase.com/docs/guides/storage/security/access-control | 날짜 표시 없음(2026-12-05 읽음) | 정책 없으면 업로드 불가, 폴더 정책 예시(`auth.jwt()->>'sub'`) |
| GitHub(공식 저장소) | supabase/storage `migrations/tenant/0002-storage-schema.sql` | https://raw.githubusercontent.com/supabase/storage/master/migrations/tenant/0002-storage-schema.sql | master, 2026-12-05 읽음 | `foldername` 본문, 표 열, RLS 켬. 라이선스 Apache-2.0 → 정의를 흉내 내는 것은 문제 없음(코드 몇 줄, 출처 표기) |
| 저장소 안 | `supabase/migrations/0003_backups_bucket.sql`, `supabase/tests/pglite.mjs` | — | — | 정책 한 개(`for all`), 바탕에 storage 없음 |

- 깃허브 비슷한 저장소 3개: **확인 못 함** — GitHub API 무인증 한도 소진. 공식 storage 저장소 파일만 raw 주소로 읽음.
- 논문: 해당 없음.
- 커뮤니티: **확인 못 함**(이번 질문은 공식 코드·직접 실행으로 답이 나와 검색하지 않음).

## 4. 반례 검사
- 이미 검증됨: 문서 예시와 같은 모양이라 맞을 가능성이 높다(2-4). 하지만 테스트가 없으면 정책을 바꿀 때 깨져도 모른다 → 테스트는 유지, 0006은 아마 "해당 없음".
- 더 단순한 방법: 진짜 Supabase(Docker)에서 `supabase test db` — 이 기기에서 불가(INBOX).
- 실패 사례: 찾지 못함 (검색어 대신 직접 실행으로 경로 장난 6가지를 확인).

## 5. 직접 확인 (`.loop/research/experiments/storage/storage.mjs`)
| 시도 | 결과 |
|---|---|
| A가 backups의 `A/vault-…age` 넣기 | 됨 |
| A가 backups의 `B/x.age` 넣기 | RLS 오류 |
| A가 다른 버킷의 `A/x.age` 넣기 | RLS 오류 |
| A가 폴더 없는 `A` 넣기 | RLS 오류(foldername이 빈 배열) |
| A가 `x/A/y.age`(A가 두 번째 폴더) 넣기 | RLS 오류 |
| A가 `A/../B/y.age` 넣기 | 됨(첫 폴더 A, B에게는 안 보임) |
| anon이 넣기 | RLS 오류 |
| A가 읽기 | 자기 것만 |
| B가 A의 것 지우기 | 0행 |
| anon이 읽기 | `[]` |

## 6. 계획에서 바뀌는 것
- 작업 3(결함이면 0006)은 결함이 없을 가능성이 높다. BUILD에서 테스트가 그대로 통과하면 "해당 없음"으로 닫는다.
- storage 흉내는 테스트 바탕에 넣되 출처(원본 마이그레이션 경로)를 주석으로 남긴다.

## 7. 확인 못 한 것
- 현재 운영 storage 스키마(뒤 마이그레이션)와의 차이, Storage API가 `..` 같은 키를 거르는지(서버 코드). 진짜 Supabase 확인은 INBOX.
