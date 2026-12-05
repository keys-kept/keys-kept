# 리서치: backup-mail Edge Function 굳히기 (2026-12-05)

## 1. 질문
1. 받는 주소를 폼의 `to`로 받는 것이 왜 문제이고, 공식 예제는 받는 주소를 어디서 가져오는가?
2. 로그인한 사용자의 메일은 함수 안에서 어떻게 얻는 것이 지금 권장인가? 지금 코드(`getUser`)를 바꿔야 하는가?
3. Resend는 제목·HTML·첨부 이름을 따로 검사하거나 이스케이프해 주는가? 첨부 크기 한도는 어떻게 재는가?
4. 사용자가 정한 파일 이름을 메일 HTML·제목에 넣으면 알려진 실패 사례가 있는가?
5. 검사 부분을 Deno 없이 이 저장소의 Node로 테스트할 수 있는가?

## 2. 질문별 답
1. 폼의 `to`를 믿으면 로그인한 아무 사용자가 우리 발신 주소(SPF·DKIM 통과)로 아무에게나 메일을 보낼 수 있다(열린 중계). 공식 "Sending Emails" 예제는 받는 주소를 요청에서 읽지 않고 코드에 고정하고, Supabase 인증 메일 훅 예제는 `to: [user.email]`(사용자 자신)이다. SPEC §5의 "받을 메일" 설정은 계정 메일로만 한정해 읽는다(아래 6). — 높음(공식 문서 2곳 + 코드 확인)
2. 지금 안내서는 `npm:@supabase/server@1`의 `withSupabase({auth:'user'})`로 `ctx.userClaims.email`을 쓰고, `verify_jwt = true`가 기본이며 폐기되지 않았다. 지금 코드의 `auth.getUser()`는 인증 서버에 물어 사용자를 가져오는 방식으로 여전히 동작한다(안내서의 다른 쪽 경로). 인증 방식은 바꾸지 않는다(루프 절대 규칙 4) — 이미 받은 `user.email`을 받는 주소로 쓰기만 한다. — 높음(공식 문서), 다만 `getUser`의 최신 권장 여부는 중간
3. Resend 문서는 `subject`·`html`·첨부 `filename`에 이스케이프나 제한을 적지 않는다(설명만 있음). 그래서 이스케이프는 우리가 해야 한다. 첨부 한도는 **Base64 인코딩 뒤 이메일당 40MB**다. 지금 코드는 원본 크기 `file.size <= 40MB`로 비교해서 30MB~40MB 파일은 Base64 뒤 40MB를 넘어 Resend가 거절한다(직접 계산 5번). **새 결함.** — 높음(공식 문서 + 직접 계산)
4. 있다. pretalx(GHSA-jm8c-9f3j-4378)·pretix(CVE-2025-13742)는 사용자 입력을 이스케이프 없이 메일 템플릿에 넣어, 정식 발신 주소로 피싱 링크가 나갔다. Twilio·TrustedSec 글도 "메일에 넣는 사용자 입력은 HTML 인코딩, 검사만 믿지 말 것"을 권한다. 지금 코드는 `file.name`을 HTML과 제목에 그대로 넣는다. — 중간(독립 출처 여럿, 본문은 검색 요약까지 읽음)
5. 된다. Node v24.11.0이 타입 주석 있는 `.ts`를 `.mjs` 테스트에서 그대로 불러왔다(직접 실행). Deno도 `./x.ts`처럼 확장자를 붙인 상대 경로를 쓰므로 같은 파일을 함수에서 불러올 수 있다. 단 `enum`·`namespace`처럼 타입 제거로 안 되는 문법은 쓰지 않는다. — 높음(직접 실행), Deno 쪽은 직접 확인 못 함(Deno 없음)

## 3. 출처
| 종류 | 제목 | 주소 | 날짜 | 확인한 것 |
|---|---|---|---|---|
| 공식 문서 | Resend: Send Email | https://resend.com/docs/api-reference/emails/send-email.md | 날짜 표시 없음(2026-12-05 읽음) | `to` 최대 50, 첨부 "max 40MB per email, after Base64 encoding", subject/html/filename에 이스케이프 언급 없음 |
| 공식 문서 | Resend: 보낼 수 없는 첨부 형식 | https://resend.com/docs/knowledge-base/what-attachment-types-are-not-supported.md | 날짜 표시 없음 | 실행 파일 확장자 차단 목록, `.age`는 없음 |
| 공식 문서 | Supabase: Securing Edge Functions | https://supabase.com/docs/guides/functions/auth.md | 날짜 표시 없음 | `withSupabase`·`ctx.userClaims`(id·email·role), `verify_jwt = true` 기본, 관리자 클라이언트는 호출자 id로 걸러야 함 |
| 공식 문서 | Supabase: Sending Emails (Resend 예제) | https://supabase.com/docs/guides/functions/examples/send-emails.md | 날짜 표시 없음 | 받는 주소를 요청에서 읽지 않고 고정 |
| 공식 문서 | Supabase: Custom Auth Emails with React Email and Resend | https://supabase.com/docs/guides/functions/examples/auth-send-email-hook-react-email-resend | 검색 요약만 | `to: [user.email]` |
| 보안 권고 | pretalx GHSA-jm8c-9f3j-4378 | https://advisories.gitlab.com/pypi/pretalx/GHSA-jm8c-9f3j-4378/ | 검색 요약만 | 이스케이프 안 한 사용자 입력 → 정식 발신 주소로 피싱 |
| 보안 권고 | CVE-2025-13742 (pretix) | https://nvd.nist.gov/vuln/detail/cve-2025-13742 | 검색 요약만 | 같은 종류 |
| 블로그(회사) | Twilio: Don't let your users get pwned via email HTML injection | https://www.twilio.com/en-us/blog/dont-get-pwned-via-email-html-injection | 검색 요약만 | 사용자 입력은 HTML 인코딩, 검사만 믿지 말 것 |
| 블로그(회사) | TrustedSec: Crafting emails with HTML injection | https://trustedsec.com/blog/crafting-emails-with-html-injection | 검색 요약만 | 사용자 입력 제목도 위험 |
| 저장소 안 | `supabase/functions/backup-mail/index.ts`, `docs/SPEC.md` §4·§5, `supabase/config.toml` | — | 9c9bf87에서 처음 들어온 뒤 바뀐 적 없음 | 폼 `to` 사용, 원본 크기 비교, `file.name` 그대로 HTML·제목·경로에. `verify_jwt = true`. 앱에서 부르는 곳 없음 |

- 깃허브 비슷한 저장소 3개: **확인 못 함(부분)** — GitHub API 무인증 한도가 이번 세션에서 소진돼 스타 수·마지막 커밋·이슈를 읽을 수 없었다. 공식 예제 코드(Supabase 문서의 Resend 예제)와 보안 권고 2건(pretalx, pretix 저장소의 권고)만 근거로 씀.
- 논문: 해당 없음(제품 API 사용법과 입력 처리 문제).
- 커뮤니티: Railway 포럼의 "Resend 413" 글(사례 1건, 원인은 앱 서버의 본문 크기 한도로 보이며 Resend 한도와 무관) — 근거로 쓰지 않음. 최근 6개월 안의 관련 글은 찾지 못함 (검색어: "Resend 413 attachment base64 40MB", "supabase edge function resend attachment", "email relay user-supplied recipient").

## 4. 반례 검사
- 이미 해 주는 도구: Resend가 이스케이프해 주는가 → 문서에 없음. `@supabase/server`의 `withSupabase`는 호출자 확인만 하고 받는 주소·HTML은 다루지 않음.
- 더 단순한 방법: 폼에서 `to`를 아예 빼고 `user.email`만 쓰기 → 이것이 계획 그대로(가장 단순). HTML 대신 텍스트 메일(`text`)만 보내 이스케이프를 없애는 방법도 있으나, 40MB 초과 시 링크를 넣어야 해 HTML을 유지하고 이스케이프로 간다. 파일 이름은 앱이 `vault-YYYY-MM-DD.age`로 만들므로 허용 문자를 좁히는 검사(영문·숫자·`.`·`_`·`-`)가 이스케이프보다 강하다 → 둘 다 한다(검사 + 이스케이프, Twilio 권고대로 검사만 믿지 않음).
- 안 해도 되는 사례: 함수가 아직 배포되지 않고 앱도 부르지 않는다. 그러나 배포하는 순간 열린 중계가 되므로 배포 전에 고치는 것이 맞다. 찾지 못함 (검색어: "transactional email arbitrary recipient safe", "resend user supplied to field", "supabase edge function email recipient from body").

## 5. 직접 확인 (`.loop/research/experiments/backup-mail/`)
| 확인 | 결과 |
|---|---|
| Node v24.11.0에서 `.mjs`가 타입 주석 있는 `mod.ts`를 불러옴 | 됨 |
| 원본 40MB의 Base64 크기 | 53.3MB → Resend 한도(40MB) 넘음 |
| 원본 한도 `floor(40MB/4)*3` = 30.00MB의 Base64 크기 | 40.00MB, 실제 `Buffer.toString('base64')` 길이도 40MB 이하 |
| `escapeHtml('<a href="https://evil">x</a>.age')` | `&lt;a href=&quot;https://evil&quot;&gt;x&lt;/a&gt;.age` |

## 6. 계획에서 바뀌는 것
- 작업 1에 **첨부 한도를 Base64 기준으로**(원본 30MB) 고치는 것을 더한다. 넘으면 지금처럼 Storage 링크로.
- 받는 주소는 `user.email` 하나로 고정한다. 폼에 `to`가 있고 그것이 `user.email`과 다르면 400. SPEC §5 "받을 메일"은 "로그인한 계정 메일(바꿀 수 없음)"로 한 줄 고친다(작업 4 문서에 포함).
- 파일 이름은 `^[A-Za-z0-9._-]{1,100}\.age$`만 받고(400), HTML에 넣을 때는 그래도 이스케이프한다. Storage 경로·제목도 검사 통과한 이름만.
- 테스트는 `supabase/tests/backup-mail.test.mjs`에 두어 `pnpm test:db`(glob)로 같이 돈다 → 작업 3은 파일 위치만으로 끝남.

## 7. 확인 못 한 것
- Deno에서의 실제 실행(설치 안 됨), Resend 실발송(유료·계정 필요, 루프 금지 5). GitHub 비교 저장소의 스타·이슈(API 한도). 커뮤니티 글 본문.
