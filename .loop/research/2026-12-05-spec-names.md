# 리서치: 저장소 구현 이름이 SPEC에 없으면 실패하는 테스트 + 날짜 바로잡음 (2026-12-05 14:21 확인)

## 1. 질문
1. core 테스트에서 저장소 밖 문서(docs/SPEC.md)를 읽는 방법이 이미 있나? 버전은?
2. 무엇을 "저장소 구현 이름"으로 볼까(타입, 테스트용 클래스 포함 여부)?
3. 지금 SPEC과 대조하면 무엇이 빠져 있나?
4. 날짜 바로잡음 메모에 필요한 사실은 이미 확인됐나?

## 2. 질문별 답
1. 있다. `SupabaseBackend.test.ts` 143줄이 `readFileSync(new URL('../../../../../supabase/migrations/0006_item_size.sql', import.meta.url))`로 저장소 밖 파일을 읽고, `supabase/tests/migrations.test.mjs` 27줄이 같은 방식으로 ROADMAP을 읽어 검사한다(이번 목표와 같은 종류). vitest 5.1.0(`npx vitest --version`), 설정 `environment: 'node'`. — 확신 **높음**(저장소, 직접 실행).
2. `import * as core from './index'`의 **런타임** 키 중 `/(Backend|Fs)$/`를 고르면 클래스만 남고 타입(`SyncBackend`, `FolderFs`)은 빠진다: 결과 6개 `DriveBackend, FolderBackend, MemoryBackend, MemoryFolderFs, SupabaseBackend, WebDavFs`. index.ts를 정규식으로 읽는 names.mjs보다 단순하고 `export *`·별칭에도 맞다. `Memory*`는 테스트용(파일 주석: "메모리 안의 폴더. 테스트용")이라 빼되, `MemoryBackend`는 SPEC 3.4가 이미 적으므로 빼도 손해 없음. — 확신 **높음**(직접 실행).
3. 실험 결과 SPEC에 **없는** 것: `DriveBackend`, `SupabaseBackend`(SPEC은 "Google Drive", "Supabase"라고만 씀), `MemoryFolderFs`(테스트용, 제외). 즉 테스트를 지금 넣으면 실제로 2개에서 실패한다 → "실패하는 테스트 → 고치기" 순서가 억지가 아니라 진짜로 생긴다. 고칠 곳: SPEC 3.2·3.3 첫 줄에 구현 이름. — 확신 **높음**(직접 실행).
4. 된다: `.loop/research/2026-12-05-loop-dates.md`와 `experiments/dates/misdated-result.txt`(LOG 56~118 미래 시각, 109~118·DECISIONS 163·165·eval 2개의 2026-12-06, 실제 커밋 2026-12-05 09:2x~10:15). 이번에 다시 조사할 것 없음. — 확신 **높음**.

## 3. 출처
| 종류 | 제목 | 주소 | 날짜 | 무엇을 확인했나 |
|---|---|---|---|---|
| 저장소 안 | SupabaseBackend.test.ts, supabase/tests/migrations.test.mjs, packages/core/vitest.config.ts, src/index.ts, FolderBackend.ts | — | HEAD 91aef4f | 밖 파일 읽기 관례, 같은 종류 검사, 테스트 환경, export |
| 저장소 안 | 지난 리서치 2026-12-05-webdav-docs.md, -loop-dates.md | .loop/research/ | 2026-12-05 | TypeDoc 반례, 식별자 검사 사례, 날짜 사실 |
| 공식 문서 | Vitest config: silent | https://main.vitest.dev/config/silent | 날짜 확인 못 함(main 문서) | 통과한 테스트의 console 출력이 안 보일 수 있음(`passed-only`) — 실험에서 console.log가 안 보여 throw로 결과를 꺼냄 |
| 공식 문서 | Vitest config: onConsoleLog | https://vitest.dev/config/onconsolelog | 날짜 확인 못 함 | 로그 거르기 훅 |
| 깃허브 | vitest-dev/vitest #5754 | https://redirect.github.com/vitest-dev/vitest/issues/5754 | 날짜 확인 못 함 | 콘솔 출력 관련 이슈(제목만 검색 결과) |
| 깃허브 | Blender check_docs_code_layout.py | https://sources.debian.org/src/blender/4.3.2%2Bdfsg-2/tools/check_docs/check_docs_code_layout.py | 4.3.2 | 소스와 문서를 대조하는 직접 만든 검사(지난 리서치) |
| 깃허브 | sysinfo tests/code_checkers/docs.rs | https://docs.rs/crate/sysinfo/0.27.7/source/tests/code_checkers/docs.rs | 0.27.7 | 테스트로 문서 내용을 검사(검색 요약) |
| 깃허브 | koda-core capabilities_test.rs | https://docs.rs/crate/koda-core/0.2.0/source/tests/capabilities_test.rs | 0.2.0 | 기능이 capabilities.md에 없으면 실패하는 테스트(검색 요약) |
| 커뮤니티 | Answer Overflow: Why am I not seeing my console.log | https://answeroverflow.com/m/1221836072464679064 | 날짜 확인 못 함 | reporter·병렬 설정으로 로그가 안 보인 사례 1건 |

- 논문: 해당 없음.
- 깃허브 3개(Blender, sysinfo, koda-core)의 스타·마지막 커밋은 **확인 못 함**(검색 요약만). 코드를 가져오지 않으므로 라이선스 영향 없음.

## 4. 반례 검사
- 이미 해 주는 도구: TypeDoc(지난 리서치) — API 문서를 만들 뿐 SPEC 서술에 이름이 있는지는 검사하지 않음.
- 더 단순한 방법: `.loop`의 names.mjs를 그대로 두기 → 루프 밖 사람은 돌리지 않으므로 다음 변경 때 알려 주지 못함. `pnpm -r test`에 들어가야 의미가 있다.
- 실패 사례/필요 없다는 근거: 문서 검사가 이름 바꾸기를 귀찮게 할 수 있음(지난 migration-docs 평가의 반례와 같음) → 이름이 "있는지"만 보는 가장 약한 검사로 줄인다. 필요 없다는 근거는 찾지 못함 (검색어: "keep markdown docs in sync with code test check identifiers exist", "typedoc generate documentation from TSDoc comments monorepo", "vitest 5 console.log not shown in test output passed tests silent option").

## 5. 직접 확인
- `experiments/spec-names/runtime.test.ts` → `runtime-result.txt`: 런타임 export 6개, SPEC에 없는 것 `DriveBackend`·`SupabaseBackend`·`MemoryFolderFs`. (console.log는 출력되지 않아 결과를 throw 메시지로 꺼냄 — Vitest silent 설정 문서 참고.)

## 6. 계획에서 바뀌는 것
- 작업 2를 "실패하는 테스트(2개 이름 누락으로 실제 실패) → SPEC 3.2·3.3 첫 줄에 `DriveBackend`·`SupabaseBackend` 적기 → 통과"로 구체화. 이름 하나 일부러 빼기 확인은 이것으로 대신한다(진짜 실패가 있으므로).
- 검사 대상: 런타임 export 중 `/(Backend|Fs)$/`, `Memory`로 시작하는 테스트용은 제외.

## 7. 확인 못 한 것
- Vitest 5.1.0에서 console.log가 안 보인 정확한 이유(설정 파일엔 silent 없음; reporter 기본값 때문으로 추정, 직접 확인 못 함). 테스트에는 영향 없음.
