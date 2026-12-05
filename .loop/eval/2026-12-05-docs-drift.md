# 평가(반복 3회): 문서와 루프 기록이 실제와 어긋나면 알아채게 한다 (2026-12-05)
커밋 91aef4f(PLAN) ~ 7418a60(VERIFY). 구현 커밋 3개: 800c9d0 날짜 바로잡음 메모, 716b454 SPEC 이름 검사 테스트(+SPEC 두 줄), 1fff39e CLAUDE.md 한 마디.

| 항목 | 점수 | 근거 |
|---|---|---|
| 목표 달성 | 2 | 완료 기준을 모두 충족. 바로잡음 메모: `git diff --numstat 91aef4f..HEAD`에서 LOG +8/-0, DECISIONS +9/-0(원문 줄 그대로). 테스트: `specNames.test.ts`가 처음에 `[DriveBackend, SupabaseBackend]`로 실제 실패했고, SPEC 3.2·3.3에 "구현:" 줄을 넣은 뒤 통과(일부러 이름을 빼서 실패를 확인하는 절차를 진짜 실패가 대신함). CLAUDE.md 42줄에 한 마디. 새 의존성 없음 |
| 검증을 직접 했는가 | 2 | VERIFY 3번 모두 test(core 202+1 skip, web 36, env 36)·test:db 61·lint·typecheck·build를 직접 돌림. BUILD에서 misdated.sh를 다시 돌려 줄 번호를 대조하고, 테스트 경로를 ls로 확인 |
| 범위를 지켰는가 | 2 | 코드 쪽 변경은 테스트 파일 1개(18줄)뿐. 문서는 SPEC 2줄, CLAUDE.md 1줄. 과거 루프 기록은 한 줄도 고치지 않음 |
| 단순한가 | 2 | 런타임 export와 정규식 하나, `spec.includes`로 끝남. 기존 관례인 `new URL(..., import.meta.url)`(SupabaseBackend.test.ts)과 migrations.test.mjs의 ROADMAP 검사를 그대로 따름 |
| 문서가 코드와 맞는가 | 2 | 이제 테스트가 이를 지킨다: core가 내보내는 `…Backend`·`…Fs` 4개(Drive·Folder·Supabase·WebDavFs)가 모두 SPEC에 있다. CLAUDE.md의 경로는 실제 파일과 같다 |
| 커밋 단위로 되돌릴 수 있는가 | 2 | 작업마다 커밋 하나. 테스트와 SPEC 두 줄은 같은 커밋이라 따로 되돌려도 깨지지 않는다 |
| 리서치 근거 반영 | 2 | 리서치(2026-12-05-spec-names) §2-2의 "런타임 export, Memory* 제외", §2-3의 "지금 실제로 2개가 실패", §6의 "SPEC 3.2·3.3 첫 줄"을 그대로 구현. 날짜 메모는 loop-dates 리서치의 줄 번호를 그대로 씀 |
| **합계** | **14/14** | 0점 없음, 10 이상 → 목표 닫음 |

남은 한계: 이름 검사는 이름이 "있는지"만 본다. 문장이 맞는지는 여전히 사람이 읽어야 한다. 루프 기록의 시각이 틀리는 원인(시각을 `date` 없이 적은 것)은 STATE "알아 둘 것"의 규칙으로만 막고 있고, 자동 검사는 없다.

## 요약
WebDAV 문서를 세 목표에 걸쳐 손으로 맞춘 일에서 교훈을 얻어, 같은 어긋남을 사람 대신 테스트가 잡게 했다. 이제 core가 새 저장소 클래스를 내보내면서 SPEC에 적지 않으면 `pnpm -r test`가 실패한다. 테스트를 넣자마자 Drive·Supabase 구현 이름이 SPEC에 빠져 있던 것이 드러나 함께 고쳤다. 루프 기록에서 시각이 지어 적힌 줄들에는 원문을 건드리지 않고 끝에 바로잡음 메모를 붙여, 실제 시각은 git log에서 보라고 안내했다.

## 다음에 할 것
1. 크기 초과 안내 e2e 테스트(좁은 화면 포함): 테스트에서 백엔드 한도를 낮출 방법부터 찾기
2. WebDAV 화면 연결 설계: CORS가 막히는 서버를 어떻게 안내할지, CSP connect-src에 사용자 주소를 어떻게 허용할지(SECURITY.md와 함께)
3. LOG 시각 자동 검사: 새로 붙인 LOG 줄의 시각이 그 커밋 시각과 크게 다르면 알리는 작은 스크립트(.loop 안, 앱과 무관)
