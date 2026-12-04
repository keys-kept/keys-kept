목표: Supabase 마이그레이션(0001~0003)을 로컬 컨테이너에 적용하고 RLS와 `put_item`을 자동 테스트로 확인한다(ROADMAP 6단계 "적용·검증은 미실행"을 닫는다).
완료 기준: `supabase start` 후 `supabase db reset`이 오류 없이 끝나고, `supabase test db`(pgTAP)가 통과: 남의 항목을 읽기·쓰기·지우기 못함, 로그인 안 한 사용자는 아무것도 못 봄, `put_item`이 낡은 version을 거절. 운영 프로젝트에는 아무것도 적용하지 않는다.
다음 단계: RESEARCH
작업 목록:
- [ ] 로컬 Supabase 띄우기(Docker, CLI는 npx) — 완료 기준: `supabase start`·`supabase db reset` 성공, 로그에 마이그레이션 3개 적용. 실패하면 원인 기록
- [ ] RLS 테스트 `supabase/tests/rls.test.sql` — 완료 기준: 사용자 A·B·익명으로 select/insert/update/delete 기대대로, `supabase test db` 통과
- [ ] `put_item` 테스트 — 완료 기준: 같은·낮은 version 거절, 높은 version 수락, 남의 항목 거절
- [ ] 결함이 나오면 `0004_*.sql`로 고침(기존 파일은 그대로) — 완료 기준: 테스트 통과. 결함이 없으면 이 작업은 "해당 없음"으로 닫음
- [ ] 문서: ROADMAP 6단계 줄, supabase 테스트 돌리는 법 한 줄 — 완료 기준: 명령이 실제와 같다
반복 횟수(마지막 평가 이후): 0
리서치 반복 횟수(이번 목표): 0
연속 실패: 0
같은 목표 재평가 횟수: 0
알아 둘 것: 로컬 컨테이너만. `supabase link`·`db push`·원격 프로젝트 명령 금지(운영 DB). 끝나면 `supabase stop`.
CodeTour 승인 필요, main 금지, npm 배포·글은 사람. 15-4c는 INBOX로 넘김.
