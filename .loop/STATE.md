목표: Supabase 마이그레이션(0001~0003)을 로컬 컨테이너에 적용하고 RLS와 `put_item`을 자동 테스트로 확인한다(ROADMAP 6단계 "적용·검증은 미실행"을 닫는다).
완료 기준: 0001·0002(+0004)를 PGlite에서 Supabase 바탕(역할·auth.uid()·realtime 발행)을 흉내 내 적용하고 자동 테스트 통과: 남의 항목을 읽기·쓰기·지우기 못함, 로그인 안 한 사용자는 아무것도 못 봄(my_usage 포함), put_item이 낮은 version 거절·같거나 높은 version 수락·남의 항목 오류. 운영 프로젝트에는 아무것도 적용하지 않는다. (Docker가 없어 진짜 Supabase 실행은 사람 작업, 근거 .loop/research/2026-12-05-supabase-rls.md)
다음 단계: VERIFY
작업 목록:
- [x] DB 테스트 바탕: 루트 개발 의존성 `@electric-sql/pglite`, `supabase/tests/rls.test.mjs`(node --test), Supabase 흉내 SQL, 루트 스크립트 `test:db` — 완료 기준: 0001·0002가 오류 없이 적용, `pnpm test:db` 실행됨
- [ ] RLS 테스트 — 완료 기준: A·B·anon으로 items/items_keys/devices select·insert·update·delete 기대대로, my_usage는 지금 실패(결함 확인)
- [ ] `0004_my_usage_invoker.sql` — 완료 기준: `alter view public.my_usage set (security_invoker = on)`, my_usage 테스트 통과, 기존 마이그레이션 파일은 그대로
- [ ] `put_item` 테스트 — 완료 기준: 낮은 version 거절, 같거나 높은 version 수락, 남의 항목 id는 오류
- [ ] 문서: ROADMAP 6단계 줄, `pnpm test:db` 한 줄, 진짜 Supabase 확인은 사람 작업으로 — 완료 기준: 명령이 실제와 같다
반복 횟수(마지막 평가 이후): 1
리서치 반복 횟수(이번 목표): 1
연속 실패: 0
같은 목표 재평가 횟수: 0
알아 둘 것: 로컬 컨테이너만. `supabase link`·`db push`·원격 프로젝트 명령 금지(운영 DB). Docker는 이 기기에서 안 떠서 PGlite로 대신한다. 0003(storage)은 흉내 범위 밖.
CodeTour 승인 필요, main 금지, npm 배포·글은 사람. 15-4c는 INBOX로 넘김.
