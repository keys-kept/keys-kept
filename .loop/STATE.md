목표: `0003_backups_bucket.sql`의 "own backups" 정책을 PGlite 위 storage 흉내로 적용해, 사용자가 자기 폴더(`<user_id>/…`)의 백업만 다룰 수 있는지 자동 테스트한다.
완료 기준: `pnpm test:db`에 0003이 포함되고, A는 backups 버킷의 `A/…`만 넣기·읽기·지우기, `B/…`와 다른 버킷과 A가 첫 폴더가 아닌 경로는 못 함, anon은 아무것도 못 함. 결함이 나오면 새 마이그레이션으로 고침.
다음 단계: VERIFY
작업 목록:
- [x] storage 흉내: `storage.buckets`·`storage.objects`(RLS 켬)·`storage.foldername`을 Supabase 정의대로 `pglite.mjs`에 — 완료 기준: 0003이 오류 없이 적용, migrations 테스트 목록에 0003
- [x] 정책 테스트 `supabase/tests/storage.test.mjs` — 완료 기준: A·B·anon × 넣기·읽기·지우기, 다른 버킷, 첫 폴더가 아닌 경로, 이름 장난(`A/../B/x`, 빈 폴더) 기대대로
- [x] 결함이면 `0006_*.sql`로 고침 — 해당 없음: storage 테스트 11개가 0003 그대로 통과(36fe964), 정책에서 폴더 조건을 빼면 9개 실패
- [x] 문서: CLAUDE.md test:db 줄(0003 포함), ROADMAP 6단계 줄 — 완료 기준: 실제와 같다 (CHANGELOG·INBOX도 맞춤)
반복 횟수(마지막 평가 이후): 4
리서치 반복 횟수(이번 목표): 1
연속 실패: 0
같은 목표 재평가 횟수: 0
알아 둘 것: 로컬 테스트만(`pnpm test:db`, PGlite). storage 흉내는 Supabase 정의와 다를 수 있어 출처를 남긴다. 진짜 Supabase 확인은 INBOX.
CodeTour 승인 필요, main 금지, npm 배포·글은 사람. 15-4c는 INBOX로 넘김.
