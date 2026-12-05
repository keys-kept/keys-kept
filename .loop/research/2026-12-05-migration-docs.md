# 리서치: 0007을 문서에 반영하고 마이그레이션이 문서에서 빠지면 테스트가 잡게 (2026-12-05)
오늘 날짜: 2026-12-05 10:29 (시스템 `date`). Node v24.11.0.

## 1. 질문
1. 저장소에 문서와 코드가 같은지 검사하는 테스트가 이미 있는가? 마이그레이션 문서가 뒤처진 흔적이 있는가?
2. 지금 어느 문서가 마이그레이션을 이름으로 적고 있는가? 검사는 어느 문서를 기준으로 해야 하는가?
3. 이 저장소의 Node(24) `node:test`로 이 검사를 쓰는 데 걸리는 점(todo 동작)은?
4. 다른 프로젝트는 문서-코드 일치를 어떻게 자동으로 지키고, 그 방식의 약점은?

## 2. 질문별 답
1. 같은 모양이 하나 있다: `SupabaseBackend.test.ts`가 `0006_item_size.sql`을 읽어 `MAX_ITEM_CIPHERTEXT` 값이 들어 있는지 본다(코드-SQL 일치). 문서를 읽는 테스트는 없다. 뒤처진 흔적: 마이그레이션마다 문서 커밋을 따로 챙겼다(e14ba70, 24a01a1, c568b3f), 지난 평가(11/14)는 0007이 문서에 없어 문서 1점. 반대 흔적: 2b5999d가 README의 낡은 테스트 개수를 지우고 ROADMAP 링크로 바꿈 — 숫자를 여러 문서에 복사하면 낡는다. — 높음(코드·git log)
2. 실험(§5): **모든 마이그레이션(0001~0006)을 파일 이름으로 적는 문서는 ROADMAP 하나**. CLAUDE.md는 0003·0006만 번호로, DATA-MODEL은 0001·0006, CHANGELOG는 0004~0006. → 검사 기준은 ROADMAP 하나. CLAUDE.md에 전부 적게 강제하면 명령 설명 줄이 길어지고 2b5999d의 교훈(복사본은 낡음)과 어긋난다. — 높음(직접 실행)
3. Node 공식 문서(v24.10.0 API, "TODO tests"): todo 테스트는 **실행되지만 실패로 치지 않는다**. `{ todo: '…' }`로 표시. skip과 같이 쓰면 todo는 무시된다. 지난 0006·0007 작업과 같은 방식으로 쓸 수 있다(TAP에서 `not ok … # TODO`로 실패 확인). — 높음(공식 문서 + 이전 직접 실행)
4. fastlane(2016-11-01 블로그): 문서 마크다운을 훑어 문자열·정규식으로 검사(파일 이름, 제목, 이미지 경로, 예제 코드의 액션·매개변수 이름). archidoc-engine: 기대 문서를 만들어 파일과 비교. Sourcegraph: 시작은 링크 검사기. 약점: 검사는 "문서가 바뀌었다"만 알고 "맞게 바뀌었다"는 모른다(검색 요약), Write the Docs 발표: 너무 정밀하면 깨지기 쉽고 너무 느슨하면 못 잡는다. → 이름이 있는지만 보는 느슨한 검사 + 값은 사람이 맞춤. — 중간(독립 출처 여럿, 블로그는 오래됨)

## 3. 출처
| 종류 | 제목 | 주소 | 날짜 | 확인한 것 |
|---|---|---|---|---|
| 저장소 안 | `supabase/tests/migrations.test.mjs`(파일 목록 검사), `SupabaseBackend.test.ts`(0006 값 검사), git log e14ba70·24a01a1·c568b3f·2b5999d | — | HEAD ad74034 | 기존 일치 검사, 문서가 뒤처진 흔적, 복사본을 없앤 흔적 |
| 공식 문서 | Node.js v24.10.0 Test runner, "TODO tests" | https://r2.nodejs.org/api/test.html | v24.10.0 | todo는 실행·실패 안 침, skip과 같이 쓰면 todo 무시 |
| 공식 문서 | Node.js Test runner(최신) | https://nodejs.org/api/test.html | 최신(v26 대) | `expectFailure`·재실행 동작은 새 버전에만 → 쓰지 않음 |
| 깃허브 | fastlane/fastlane | https://github.com/fastlane/fastlane | 2026-12-05 읽음 | 스타 42.6k, MIT. 마지막 커밋·릴리스 날짜 **확인 못 함**(페이지에 안 보임, API 한도). 문서 검사는 아래 블로그 |
| 깃허브 | doc-detective/doc-detective | https://github.com/doc-detective/doc-detective | 2026-12-05 읽음 | 스타 140, AGPL-3.0. 문서 절차를 제품에 실제로 돌려 봄. 마지막 커밋·릴리스 **확인 못 함** |
| 깃허브 | lycheeverse/lychee | https://github.com/lycheeverse/lychee | 2026-12-05 읽음 | 스타 4.2k, Apache-2.0·MIT. 링크 검사기. 마지막 커밋·릴리스 **확인 못 함** |
| 커뮤니티 | Felix Krause, Writing automated tests for your documentation | https://krausefx.com/blog/writing-automated-tests-for-your-documentation | 2016-11-01 | `Dir["docs/**/*.md"]` 훑기 + 문자열 검사(오래된 글이지만 방식은 지금도 단순 문자열 검사라 유효) |
| 커뮤니티 | Write the Docs: Testing your documentation / 2017 발표 | https://writethedocs-www.readthedocs.io/guide/tools/testing/ | 2017 발표 | 정밀도 균형(너무 정밀하면 깨짐) |
| 커뮤니티 | Sourcegraph, Documentation as code | https://sourcegraph.com/blog/documentation-as-code | 검색 요약 | 링크 검사부터 |
| 커뮤니티 | HN item 2631458(테스트를 문서로) | https://news.ycombinator.com/item?id=2631458 | 2011 | 직접 관련 아님, 오래됨 → 근거로 쓰지 않음 |

- 논문: 해당 없음(저장소 안 문서 일치 검사).
- 코드는 가져오지 않는다(아이디어만: 문서 파일을 읽어 이름이 있는지).

## 4. 반례 검사
- 이미 해 주는 도구: lychee·markdown 링크 검사기는 링크만 본다, docdrift류는 AI로 비교(새 의존성·결정적이지 않음). 우리 필요(파일 이름이 ROADMAP에 있는가)는 `readFileSync` + `includes` 몇 줄이면 된다.
- 더 단순한 방법: 검사 없이 사람이 챙기기 → 0006·0007에서 이미 두 번 빠짐(지난 평가 근거). 문서에 목록을 아예 안 두기 → ROADMAP 6단계 줄이 "무엇이 테스트됐나"를 적는 자리라 지울 수 없다.
- 실패 사례: 문서 검사가 너무 정밀해 귀찮아진 사례(Write the Docs 발표의 일반론). 그래서 값·문장이 아니라 파일 이름만 본다. 찾지 못함 — "마이그레이션 목록 문서 검사가 해롭다"는 구체 사례 (검색어: "test that fails when documentation is out of date with code docs drift CI check", "tests that check documentation content brittle annoying hacker news", "Node.js 24 test runner todo option").

## 5. 직접 확인 (`.loop/research/experiments/migration-docs/`)
| 확인 | 결과 |
|---|---|
| `mentions.mjs`: 마이그레이션마다 ROADMAP·CLAUDE.md·DATA-MODEL·CHANGELOG·SECURITY·SPEC에 이름/번호가 나오는지 | 0001~0006은 모두 ROADMAP에 이름으로 있음. CLAUDE.md는 0003·0006 번호만. 0007은 어디에도 없음(`mentions.json`) |

## 6. 계획에서 바뀌는 것
- 작업 1의 검사는 **ROADMAP만** 본다(파일 이름 전체). CLAUDE.md는 검사하지 않는다: 모든 파일을 거기 적게 하면 복사본이 늘어 2b5999d의 교훈과 어긋난다. CLAUDE.md test:db 줄에는 0007 상한을 사람 손으로 한 마디 더한다(작업 2 그대로).
- 검사 위치: `migrations.test.mjs`(이미 마이그레이션 목록을 다루는 곳). 새 의존성 없음.

## 7. 확인 못 한 것
- 세 저장소의 마지막 커밋·릴리스 날짜(페이지에 안 보이고 GitHub API 한도). Node v24.11 문서 자체(v24.10.0 문서로 대신, todo 동작은 v18부터 같음).
