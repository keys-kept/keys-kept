목표: `backup-mail` Edge Function이 로그인한 사용자 본인 메일로만 보내고, 파일 이름을 검사한 뒤에만 메일 HTML·제목·Storage 경로에 넣게 한다.
완료 기준: 검사 함수가 테스트로 고정됨(다른 주소 거부, 위험한 파일 이름 거부, HTML 이스케이프). index.ts가 그 함수를 쓰고 폼의 `to`를 믿지 않음. `pnpm test:db`(또는 새 테스트 명령)에서 통과. 문서(SPEC·CHANGELOG)가 실제와 같음.
다음 단계: BUILD
작업 목록:
- [ ] 순수 검사 모듈 `supabase/functions/backup-mail/check.ts`와 테스트 `supabase/tests/backup-mail.test.mjs` — 완료 기준: 받는 주소(본인 메일만), 파일 이름(`^[A-Za-z0-9._-]{1,100}.age목표: `backup-mail` Edge Function이 로그인한 사용자 본인 메일로만 보내고, 파일 이름을 검사한 뒤에만 메일 HTML·제목·Storage 경로에 넣게 한다.
완료 기준: 검사 함수가 테스트로 고정됨(다른 주소 거부, 위험한 파일 이름 거부, HTML 이스케이프). index.ts가 그 함수를 쓰고 폼의 `to`를 믿지 않음. `pnpm test:db`(또는 새 테스트 명령)에서 통과. 문서(SPEC·CHANGELOG)가 실제와 같음.
다음 단계: RESEARCH
작업 목록:
), HTML 이스케이프, 첨부 한도(Base64 뒤 40MB = 원본 30MB) 테스트가 먼저 실패하고 구현 뒤 통과
- [ ] index.ts가 검사 모듈을 쓰게 — 완료 기준: `to`는 사용자 메일로 고정(다르면 400), 파일 이름은 검사 통과한 것만 쓰임, typecheck/lint 영향 없음
- [ ] 테스트 명령에 연결 — 완료 기준: `pnpm test:db`로 같이 돈다(파일을 supabase/tests/에 두면 glob으로 잡힘, 확인만)
- [ ] 문서: CHANGELOG, SPEC §5 "받을 메일" = 로그인한 계정 메일, §4 한도(Base64 기준) — 완료 기준: 실제와 같다
반복 횟수(마지막 평가 이후): 0
리서치 반복 횟수(이번 목표): 1
연속 실패: 0
같은 목표 재평가 횟수: 0
알아 둘 것: 앱은 아직 backup-mail을 부르지 않는다(grep 결과 없음). Deno 없음, Node 24는 .ts 타입 제거 실행 가능. 배포·비밀값 설정은 사람이 한다.
CodeTour 승인 필요, main 금지, npm 배포·글은 사람. 15-4c·기기 이름 겹침은 INBOX 답 기다림.
