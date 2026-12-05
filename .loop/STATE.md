목표: Pro 서버(Supabase)가 받는 항목 하나의 크기에 상한을 둬, 로그인한 사용자가 아주 큰 행으로 저장 공간을 남용하지 못하게 한다.
완료 기준: 0006으로 `items.ciphertext` ≤ 2MiB, `nonce` = 24B, `aad` ≤ 1KiB. 상한 안은 그대로 들어가고 넘으면 거절이 `pnpm test:db`로 고정. 앱은 상한을 넘는 항목을 올리기 전에 알아보고, 거절된 항목 하나가 다른 항목 업로드를 막지 않으며 조용히 버리지 않음(core 테스트). 문서가 실제와 같음.
다음 단계: VERIFY
작업 목록:
- [x] 상한 값 정하기 — 암호문 2MiB(평문 약 1.8MiB), nonce 24B, aad 1KiB. 근거 `.loop/research/2026-12-05-item-size.md`
- [x] 실패하는 테스트 `supabase/tests/item_size.test.mjs`: 상한 넘는 `put_item`·직접 insert 거절, 상한 안 통과 — 완료 기준: 0006 없이 실패 (4개 todo로 실패 기록, 2MiB 정확히는 통과)
- [x] `0006_item_size.sql`로 check 추가 — 완료 기준: 위 테스트 통과, 0001~0005 그대로, migrations 테스트 목록 갱신 · todo 지우기 · 기존 테스트의 1바이트 nonce 고정값(put_item·rls·functions·storage 등)을 24바이트로 (완료: test:db 52, todo 0)
- [x] core: 상한(`MAX_ITEM_CIPHERTEXT`)을 넘는 항목은 올리기 전에 알아보고, `SyncEngine.push`가 그 항목만 남기고 다음 항목을 계속 올리며 오류 상태로 알림 — 완료 기준: core 테스트(MemoryBackend)로 먼저 실패 후 통과, 항목은 outbox에 남음 (완료: `SyncBackend.maxItemBytes` 선택 칸, Supabase만 2MiB(`MAX_ITEM_CIPHERTEXT`, 0006과 같은지 테스트), Drive·폴더는 한도 없음. push가 넘는 항목을 건너뛰고 `result.tooLarge`·status error. core 185)
- [x] 문서: CHANGELOG·ROADMAP·CLAUDE.md test:db 줄·SPEC(크기 한도) — 완료 기준: 실제와 같다 (완료: CHANGELOG·ROADMAP·CLAUDE.md test:db 줄·SPEC §3.3·DATA-MODEL)
- [범위 밖] (후보, 범위 밖이면 다음 목표로) `items_keys`·`devices`의 jsonb·text 칸 상한 — 이번 목표(items) 밖이라 EVAL의 다음에 할 것으로 넘김
반복 횟수(마지막 평가 이후): 5
리서치 반복 횟수(이번 목표): 1
연속 실패: 0
같은 목표 재평가 횟수: 0
알아 둘 것: 데이터 형식·암호화는 바꾸지 않는다(크기 검사만). 운영 DB 적용은 사람이 한다. 패딩은 `crypto/padding.ts`. 큰 항목 하나가 outbox를 막는 것은 SyncEngine.push 루프 때문.
CodeTour 승인 필요, main 금지, npm 배포·글은 사람. 15-4c·기기 이름 겹침·진짜 Supabase·Deno 실행은 INBOX 답 기다림.
