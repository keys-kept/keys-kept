목표: Supabase 함수(`put_item`, `delete_my_account`)를 로그인한 사용자만 부를 수 있게 하고 `delete_my_account`가 자기 데이터만 지우는지 테스트한다.
완료 기준: `pnpm test:db`에서 anon에게 두 함수의 EXECUTE 권한이 없고(`has_function_privilege`), authenticated는 있으며, A의 계정 삭제 뒤 A의 items·items_keys·devices는 0개, B의 것은 그대로. 기존 마이그레이션 파일은 그대로.
다음 단계: RESEARCH
작업 목록:
- [ ] 테스트 바탕을 Supabase 기본 권한과 맞추기 — 완료 기준: 리서치에서 확인한 Supabase의 기본 GRANT(anon·authenticated·service_role)를 `pglite.mjs`에 출처와 함께 반영
- [ ] 실패하는 권한 테스트 `supabase/tests/functions.test.mjs` — 완료 기준: anon EXECUTE 없음 테스트가 지금 실패(todo로 기록)
- [ ] `0005_*.sql`로 anon 실행 권한 회수 — 완료 기준: 권한 테스트 통과, authenticated는 그대로 부를 수 있음
- [ ] `delete_my_account` 테스트 — 완료 기준: A 삭제 뒤 A의 행 0개, B의 행 그대로, anon 호출은 아무것도 지우지 못함
- [ ] 문서: CHANGELOG App Unreleased, ROADMAP 6단계 줄 — 완료 기준: 실제 파일 이름·명령과 같다
반복 횟수(마지막 평가 이후): 0
리서치 반복 횟수(이번 목표): 0
연속 실패: 0
같은 목표 재평가 횟수: 0
알아 둘 것: 로컬 테스트만(`pnpm test:db`, PGlite). 운영 Supabase에 0005 적용은 사람이 한다.
CodeTour 승인 필요, main 금지, npm 배포·글은 사람. 15-4c는 INBOX로 넘김.
