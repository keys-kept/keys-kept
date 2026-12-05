# 평가: Supabase 함수 실행 권한(anon)과 delete_my_account 테스트 (2026-12-05)
커밋 eac9a8c(PLAN) ~ 31d91a9(VERIFY), 구현 커밋 4개(72d9205, 5e25071, 6e38ae6, 24a01a1).

| 항목 | 점수 | 근거 |
|---|---|---|
| 목표 달성 | 2 | 완료 기준 전부: `pnpm test:db`에서 anon의 두 함수 EXECUTE가 false이고 호출하면 `permission denied`, authenticated는 true. A의 계정 삭제 뒤 A의 users·items_keys·items·devices 0, B는 1·1·1·1. 기존 마이그레이션 파일은 그대로(0005 추가). test:db 19→25 |
| 검증을 직접 했는가 | 2 | VERIFY 4번 모두 test·test:db·lint·typecheck·build 직접. 처음부터 통과한 delete_my_account 테스트는 함수에서 `where id = auth.uid()`를 빼 실패하는 것까지 확인하고 되돌림 |
| 범위를 지켰는가 | 2 | 두 함수만 함수별로 회수. 스키마 전체 `alter default privileges`(앞으로 만들 함수까지 바꿈)는 리서치 결론대로 하지 않음 |
| 단순한가 | 2 | 0005는 두 줄. 테스트는 기존 도우미(`freshDb`, `as`)를 그대로 씀 |
| 문서가 코드와 맞는가 | 2 | CHANGELOG·ROADMAP·CLAUDE.md의 파일 이름과 명령이 `supabase/migrations/`, package.json과 같음. INBOX의 진짜 Supabase 확인 범위도 0005까지로 고침 |
| 커밋 단위로 되돌릴 수 있는가 | 2 | 테스트(todo로 결함 기록) → 0005 → delete 테스트 → 문서가 각각 커밋, 각 커밋 뒤 test:db 통과 |
| 리서치 근거 반영 | 2 | 공식 문서 2곳(KB 2026-11-04 수정, 함수 안내서)의 "PUBLIC과 anon을 따로 회수" 방식 그대로. 테스트 바탕에 Supabase 기본 권한(service_role 포함)을 출처와 함께 반영 |
| **합계** | **14/14** | 목표 닫음 |

남은 한계(점수에는 넣지 않음): 리서치에서 GitHub 저장소 비교와 커뮤니티 글 본문은 읽지 못했다(API 한도). 진짜 Supabase에서의 기본 권한과 0005 적용은 Docker가 없어 확인 못 함(INBOX).

## 요약
Supabase는 public 스키마의 새 함수에 anon 실행 권한을 따로 주기 때문에, 0001·0002의 `revoke all … from public`만으로는 로그인 안 한 호출을 막지 못했다. `put_item`과 `delete_my_account`가 anon에게 열려 있었고, 피해가 없던 것은 `auth.uid()`가 null이어서였을 뿐이다. 마이그레이션 `0005_functions_no_anon.sql`로 두 함수의 anon 실행 권한을 회수했고, 권한 자체와 계정 삭제가 부른 사람의 데이터만 지우는지를 `pnpm test:db`로 고정했다.

## 다음에 할 것
1. INBOX: 진짜 Supabase(Docker)에서 0001~0005 적용과 0003 storage 정책 확인, 운영 적용은 사람이 한다
2. 0003 backups 버킷 정책 테스트: PGlite에 storage 스키마를 최소로 흉내 낼 수 있는지 리서치(안 되면 INBOX 항목으로만 둠)
3. 15-4c(OS 키체인)·기기 이름 겹침은 INBOX 답을 받은 뒤
