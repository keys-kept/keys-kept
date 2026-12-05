목표: 0007(items_keys·devices 칸 상한)을 문서에 반영하고, 새 마이그레이션이 문서에서 빠지면 `pnpm test:db`가 실패하게 한다.
완료 기준: DATA-MODEL·ROADMAP 6단계·CHANGELOG App Unreleased·CLAUDE.md test:db 줄이 0007과 실제 상한 값을 적는다. 마이그레이션 파일 이름이 ROADMAP에 없으면 실패하는 테스트가 있고 통과한다. 앱·SQL 코드는 그대로.
다음 단계: VERIFY
작업 목록:
- [x] 실패하는 테스트: `supabase/tests/migrations.test.mjs`에 "모든 마이그레이션 파일 이름이 ROADMAP에 나온다" — 완료 기준: 지금 0007이 없어 실패(todo로 기록) → TAP에서 not ok, 빠진 것은 0007 하나
- [x] ROADMAP 6단계 줄과 CLAUDE.md test:db 줄에 0007 — 완료 기준: 위 테스트 통과, 숫자가 0007 SQL과 같음 → test:db 61 통과·todo 0
- [ ] DATA-MODEL 크기 상한 줄에 items_keys·devices — 완료 기준: 0007 SQL의 값과 같음
- [ ] CHANGELOG App Unreleased에 한 문장 — 완료 기준: 사용자 관점, 기존 0006 문장 뒤
반복 횟수(마지막 평가 이후): 4
리서치 반복 횟수(이번 목표): 1
연속 실패: 0
같은 목표 재평가 횟수: 0
알아 둘 것: 문서 목표라 리서치는 짧게: 문서-코드 일치를 테스트로 지키는 관례(예: 문서 링크 검사)와 반례(테스트가 문서 수정을 귀찮게 만듦)만 본다.
CodeTour 승인 필요, main 금지, npm 배포·글은 사람. 15-4c·기기 이름 겹침·진짜 Supabase·Deno 실행은 INBOX 답 기다림.
데이터 형식·암호화는 바꾸지 않는다. 운영 DB 적용은 사람이 한다.
