목표: Pro 서버의 `items_keys`·`devices` 표도 칸 크기에 상한을 둬, 로그인한 사용자가 이 표들로 저장 공간을 남용하지 못하게 한다.
완료 기준: 0007 마이그레이션의 제약이 앱이 실제로 쓰는 값은 통과시키고 상한을 넘는 값은 거절하는 것이 `pnpm test:db`로 고정. 0001~0006은 그대로, 기존 테스트 통과. 앱 코드(core)가 만드는 값의 실제 크기를 근거로 상한을 정함. 문서(DATA-MODEL·ROADMAP·CHANGELOG·CLAUDE.md test:db 줄)가 같음.
다음 단계: VERIFY
작업 목록:
- [x] 상한 값 정하기: 키 바이트·kdf 텍스트 ≤ 1024, device name ≤ 200자, platform ≤ 50자 (.loop/research/2026-12-05-keys-devices-size.md). 행 수는 뺌(upsert 충돌)
- [x] 실패하는 테스트 `supabase/tests/keys_devices_size.test.mjs` (앱 값·같은 id upsert 통과, 넘으면 거절) — 완료 기준: 0007 없이 실패(todo로 기록) → 통과 4·todo 4(거절 4개가 지금 실패, tap으로 확인)
- [x] `0007_keys_devices_size.sql` — 완료 기준: 위 테스트 통과, migrations 목록 갱신, 기존 테스트 통과 → test:db 60 통과·todo 0
- [ ] 문서: DATA-MODEL·ROADMAP·CHANGELOG·CLAUDE.md test:db 줄 — 완료 기준: 실제와 같다
반복 횟수(마지막 평가 이후): 5
리서치 반복 횟수(이번 목표): 1
연속 실패: 0
같은 목표 재평가 횟수: 0
알아 둘 것: 0001: items_keys(wrapped_key·wrapped_key_recovery bytea, kdf·kdf_recovery jsonb), devices(name·platform text). 0006이 같은 방식(check 제약). 리서치에서 필요 없다고 나오면 목표를 버리고 PLAN(다음 후보 WebDAV).
CodeTour 승인 필요, main 금지, npm 배포·글은 사람. 15-4c·기기 이름 겹침·진짜 Supabase·Deno 실행은 INBOX 답 기다림.
데이터 형식·암호화는 바꾸지 않는다. 운영 DB 적용은 사람이 한다.
