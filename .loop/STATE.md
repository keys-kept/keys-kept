목표: DATA-MODEL과 CHANGELOG에 0007(items_keys·devices 칸 상한)을 적어 문서 네 곳을 맞추고, 날짜가 틀린 루프 기록을 바로잡는다.
완료 기준: DATA-MODEL 크기 상한 줄과 CHANGELOG App Unreleased가 0007과 SQL의 실제 값(키·kdf 1024바이트, 이름 200자, platform 50자)을 적는다. `.loop/eval`에 2026-12-06 파일이 없다. 앱·SQL 코드는 그대로, `pnpm test:db` 통과.
다음 단계: VERIFY
작업 목록:
- [x] DATA-MODEL 크기 상한 줄에 0007 — 완료 기준: 숫자가 `0007_keys_devices_size.sql`과 같음, `grep -c 0007 docs/DATA-MODEL.md` ≥ 1 → numbers.mjs에서 0007·1024·200·50 모두 true, 앱 값은 SQL 머리말(72바이트, 81~88자)과 같은 말
- [x] CHANGELOG App Unreleased, 0006 문장 뒤에 한 문장 — 완료 기준: 사용자 관점(앱 값보다 넉넉해 평소엔 영향 없음), 숫자가 SQL과 같음 → "Pro backend" 문단의 0006 끝 문장 뒤 한 문장, numbers.mjs에서 0007·1024·200·50 true
- [ ] 날짜 틀린 루프 기록 바로잡기 — 완료 기준: `2026-12-06-too-large-ui*.md` → `2026-12-05-…`(git mv), 옛 이름을 가리키는 곳 grep 0건, DECISIONS 163·165줄에 "(날짜 오기, 실제 2026-12-05)", LOG에 정정 줄 하나(109~118줄은 고쳐 쓰지 않음)
반복 횟수(마지막 평가 이후): 5
리서치 반복 횟수(이번 목표): 1
연속 실패: 0
같은 목표 재평가 횟수: 0
알아 둘 것: 리서치 .loop/research/2026-12-05-docs-0007.md. DATA-MODEL은 104줄(0006) 바로 아래 같은 모양 한 줄. CHANGELOG는 "Pro backend" 문단의 0006 문장 뒤 한 문장, 숫자 포함, 평소 영향 없음을 말함.
CodeTour 승인 필요, main 금지, npm 배포·글은 사람. 15-4c·기기 이름 겹침·진짜 Supabase·Deno 실행은 INBOX 답 기다림.
데이터 형식·암호화는 바꾸지 않는다. 운영 DB 적용은 사람이 한다.
