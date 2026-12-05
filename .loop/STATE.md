목표: 크기 한도 때문에 동기화하지 못한 항목이 있으면, 화면이 "저장소에 닿지 못했습니다·재시도" 대신 몇 개가 왜 못 올라갔는지와 할 수 있는 일을 알려 준다.
완료 기준: core가 크기 초과 항목 id를 동기화 상태로 내보내고(core 테스트), 화면 문구는 i18n ko/en에 있고, 상태 뱃지가 그 문구를 고르는 로직이 web 단위 테스트로 고정되며, 다른 오류(네트워크 등)의 안내는 그대로. 문서(SPEC §3.3·CHANGELOG)가 같다.
다음 단계: VERIFY
작업 목록:
- [x] core: `SyncStatus`의 error에 크기 초과 항목 id 목록(선택 칸 `tooLarge?: string[]`, 문자열 파싱 금지)을 싣고 세션 status도 그대로 전달 — 완료 기준: core 테스트(SyncEngine)가 먼저 실패 후 통과, 다른 error는 그 칸 없음 (완료: `SyncStatus` error에 `tooLarge?: string[]`, 엔진 단위 테스트와 두 기기 세션 테스트, core 186)
- [x] 문구: ko/en에 "너무 커서 동기화하지 못한 항목 N개(한도 2MiB). 내용을 줄이면 다시 올라갑니다" 류 — 완료 기준: 두 파일 같은 모양, 타입 검사 통과 (완료: ko/en sync.tooLargeShort·tooLargeWhy(n, title)·tooLargeFix·openToShorten. ko만 넣었을 때 en 타입 검사 실패 확인)
- [x] web: 상태 뱃지가 크기 초과면 그 문구를 쓰고 "재시도" 대신 첫 항목 열기(`select(id)`), 문구에 개수·한도·이 기기에 남음·줄이면 다시 올라감, 제목을 못 찾으면 개수만, 그 선택은 순수 함수로 — 완료 기준: web 단위 테스트 먼저 실패 후 통과 (완료: `app/syncNotice.ts` tooLargeNotice + 테스트 4개, StatusBadge error 분기에서 사용, 열기는 그 프로젝트 키 탭에서 select. web 36)
- [x] 화면 확인: 개발 서버에서 크기 초과 상태를 만들어 뱃지 문구 확인(스크린샷) — 완료 기준: VERIFY에서 직접 봄, 못 보면 이유 (완료 2026-12-06 VERIFY: 개발 서버, 진짜 동기화 경로로 크기 초과 → 멈춤 카드에 제목·이유·고칠 방법·"열어서 줄이기", 누르면 shop 키 탭에서 그 항목 열림, 줄이고 sync하면 synced. 콘솔 오류 없음. 모바일 compact 단추는 못 봄)
- [x] 문서: SPEC §3.3·CHANGELOG — 완료 기준: 실제와 같다 (완료: SPEC §3.3 크기 상한 줄에 tooLarge·화면 안내·열어서 줄이기, CHANGELOG App Unreleased)
반복 횟수(마지막 평가 이후): 3
리서치 반복 횟수(이번 목표): 1
연속 실패: 0
같은 목표 재평가 횟수: 1
알아 둘 것: 지금 error 분기는 `StatusBadge.tsx`의 `stopped(ko.sync.stoppedWhy.error, ...)`. 세션은 `VaultSession.status`(statusOverride 또는 engine.status). web 테스트는 순수 함수만(app/*.test.ts).
CodeTour 승인 필요, main 금지, npm 배포·글은 사람. 15-4c·기기 이름 겹침·진짜 Supabase·Deno 실행은 INBOX 답 기다림.
데이터 형식·암호화는 바꾸지 않는다(상태 타입만 넓힌다).
