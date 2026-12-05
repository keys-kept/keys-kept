# 평가: backup-mail Edge Function 굳히기 (2026-12-05)
커밋 e7f3cc1(PLAN) ~ c83f75d(VERIFY), 구현 커밋 3개(1b7e563 검사 모듈, 63fa411 요청 처리 분리·적용, c5948d2 문서).

| 항목 | 점수 | 근거 |
|---|---|---|
| 목표 달성 | 2 | 완료 기준 전부: 받는 주소는 로그인한 본인 메일뿐(다른 `to`는 400, 아무것도 보내지 않음), 파일 이름은 `vault-….age` 모양만(HTML·제목·Storage 경로에 검사 통과한 것만), HTML 값은 이스케이프. 리서치에서 찾은 결함(Resend 한도는 Base64 뒤 40MB)도 원본 30MB 기준으로 고침. `pnpm test:db` 40→47 |
| 검증을 직접 했는가 | 1 | VERIFY 3번 모두 test·test:db·lint·typecheck·build를 직접 돌렸고, 저장소 검사 밖인 `check.ts`·`handler.ts`는 `tsc --strict`로 따로 검사. 폼 `to`를 다시 믿게 바꾸면 테스트 1개가 실패하는 것도 확인. 그러나 `index.ts`(진짜 Supabase·Resend 연결, `npm:` import)는 Deno가 없어 한 번도 실행하지 못했고 실발송도 안 함 → 1점 |
| 범위를 지켰는가 | 2 | 인증 방식(`getUser`, `verify_jwt`)은 그대로. 받을 주소를 다른 메일로 바꾸는 확인 흐름은 만들지 않고 SPEC을 "계정 메일로 고정"으로 고침. 앱 화면은 건드리지 않음 |
| 단순한가 | 2 | 검사는 순수 함수 4개(`check.ts`), 요청 처리는 의존성 5개를 받는 함수 하나(`handler.ts`). `index.ts`는 그 의존성을 잇기만 함. 새 의존성 없음 |
| 문서가 코드와 맞는가 | 2 | SPEC §4(본인 메일·파일 이름·원본 30MB)·§5(받을 메일 = 계정 메일), ROADMAP 6단계, CHANGELOG, CLAUDE.md test:db 줄이 코드와 같음. `index.ts` 머리 주석도 30MB로 고침 |
| 커밋 단위로 되돌릴 수 있는가 | 2 | 검사 모듈 → 요청 처리 적용 → 문서가 각각 커밋, 각 커밋 뒤 test:db 통과. 중간에 STATE.md가 깨진 커밋(e1306f5)은 바로 다음 커밋(9bb17d3)에서 고침 |
| 리서치 근거 반영 | 2 | 공식 예제(받는 주소를 요청에서 받지 않음, `to: [user.email]`), Resend 문서(Base64 뒤 40MB, 이스케이프 언급 없음), 보안 권고(pretalx·pretix, Twilio "검사만 믿지 말고 인코딩")가 각각 `recipient`, `MAX_ATTACH_BYTES`, `isBackupFileName`+`escapeHtml`로 들어감. Node 24 `.ts` 실행 실험이 테스트 방식이 됨 |
| **합계** | **13/14** | 목표 닫음(0점 없음, 10 이상) |

남은 한계: `index.ts`의 실제 동작(Deno, `@supabase/supabase-js`의 `getUser`·Storage 업로드, Resend 응답)은 확인하지 못했다. 리서치에서 GitHub 비교 저장소(API 한도)와 커뮤니티 글 본문은 읽지 못했다. 사용자 한 명이 여러 번 부르는 것(요청 횟수 제한)은 다루지 않았다.

## 요약
배포 전 Pro 백엔드의 `backup-mail` 함수는 받는 주소를 요청에서 받아, 로그인한 사용자 누구나 우리 발신 주소로 아무에게나 메일을 보낼 수 있었다. 파일 이름도 검사 없이 메일 HTML·제목·Storage 경로에 들어갔고, 첨부 한도를 원본 크기로 재서 30~40MB 백업은 Resend가 거절했을 것이다. 검사를 순수 함수로, 요청 처리를 의존성을 받는 함수로 떼어 Deno 없이 Node에서 가짜 Supabase·Resend로 테스트하게 했고, 받는 주소는 본인 메일로 고정, 파일 이름 검사와 이스케이프, Base64 기준 한도를 넣었다.

## 다음에 할 것
1. INBOX: Deno가 있는 곳에서 `supabase functions serve backup-mail`로 `index.ts`를 한 번 돌려 보기(실발송은 사람이, Resend 키는 사람이 넣음)
2. backup-mail 요청 횟수 제한(한 사용자가 짧은 시간에 여러 번 부르는 것) — 필요한지 리서치부터
3. 11-2 WebDAV·S3 백엔드 또는 INBOX 답을 받은 일(15-4c, 기기 이름 겹침)
