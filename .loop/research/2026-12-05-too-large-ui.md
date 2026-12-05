# 리서치: 크기 때문에 못 올린 항목을 화면에 알리기 (2026-12-05)
오늘 날짜: 2026-12-05 (시스템 `date` 확인).

## 1. 질문
1. 지금 앱은 크기 초과 항목이 있을 때 무엇을 보여 주는가? 항목 하나를 여는 기능, 항목 단위로 문제를 보여 주는 기존 모양이 있는가?
2. 오류 문구는 무엇을 담아야 하는가(공식 지침)?
3. 다른 동기화 앱은 "이 항목은 너무 커서 동기화 못 함"을 어떻게 알리고, 사용자는 무엇에 불만인가?
4. 상태에 항목 id를 실어도 제로-널리지 규칙에 걸리지 않는가? 제목은 어디서 얻는가?
5. 더 단순한 방법(예: 편집기에서 저장 자체를 막기)으로 같은 결과를 얻을 수 있는가?

## 2. 질문별 답
1. 오류는 하나의 모양뿐: `StatusBadge.tsx`의 `error` 분기가 `ko.sync.stoppedWhy.error`("저장소에 닿지 못했습니다.") + `safe(0)` + "재시도" 단추. 좁은 화면은 `ko.sync.error`("동기화 오류 (재시도)"), title에 원문 메시지. 크기 초과는 재시도해도 풀리지 않으므로 안내가 틀렸다. 항목 열기는 store의 `select(id)`가 있다. 항목 단위 표시는 충돌 사본 꼬리표(`ProjectViews.tsx` `conflictFlag`)가 유일. DESIGN.md: 오류는 "무엇이 왜 틀렸고 어떻게 고치는지" 한 줄. — 높음(코드 읽음 + 직접 실행, §5)
2. NN/g 지침(2023-05-14): 사람이 읽는 말, 문제를 간결하고 정확하게, **고칠 방법을 제시**, 사용자 탓하지 않기, 입력 보존, 고치는 수고 줄이기. 평가 기준표는 "사용자가 고치기에 충분한 해결책"을 요구. → 문구에 "몇 개가 왜(2MiB 넘음)", "내용은 이 기기에 남아 있음", "줄이면 다시 올라감", 그리고 그 항목으로 바로 가는 단추. — 높음(공식 지침, 본문 읽음)
3. Joplin: 배너 "Some items cannot be synchronised. View them now" → 목록 창(항목은 이 기기에 남고 업로드 안 됨, "Retry all"). 250MB 넘는 노트 하나가 목록에 뜬 사례가 있다(사례 1건). Obsidian Sync: 크기 한도를 넘는 파일은 **아무 표시 없이 건너뜀** — 2024-01 포럼 글에 2025-07 답글도 "앱이 여전히 충분히 알려 주지 않는다", 기능 요청 "크기 때문에 건너뛴 파일을 로그에" 있음. 공식 메시지 목록에도 크기 항목이 없음. Bitwarden: 한도 초과 오류가 **어느 항목인지 말하지 않아** 사용자가 awk로 긴 줄을 찾음(포럼). → 항목을 이름으로 짚어 주고 그리로 보내야 한다. — 중간(독립 출처 셋이 같은 방향, 공식 문서는 Obsidian 메시지 목록뿐)
4. 항목 id는 이미 서버에 가는 평문 메타(UUID)이고, 이번 변경은 서버로 가는 바이트가 아니라 이 기기 안의 상태(SyncStatus)다. 제목은 잠금 해제된 세션의 평문 목록(`notes`)에서 id로 찾는다(잠겨 있으면 개수만). 절대 규칙 2와 충돌 없음. — 높음(코드 읽음)
5. 편집기에서 저장을 막는 방법은 백엔드 한도를 편집기가 알아야 하고, Drive·폴더 사용자는 한도가 없어 막으면 안 된다. 또 이미 저장된 큰 항목(Pro 전환 전 Drive에서 만든 것)은 못 잡는다. 동기화 쪽 알림이 반드시 필요하고, 편집기 경고는 그 뒤 선택 사항. — 중간(코드 읽음 + 추론)

## 3. 출처
| 종류 | 제목 | 주소 | 날짜 | 확인한 것 |
|---|---|---|---|---|
| 저장소 안 | `StatusBadge.tsx`, `i18n/ko.ts` sync, `app/store.ts`(`select`), `ProjectViews.tsx`, `docs/DESIGN.md`, `SyncEngine.ts`(tooLarge) | — | HEAD dad91bf | 지금 error 안내, 항목 열기, 오류 문구 규칙 |
| 공식 지침 | NN/g Error-Message Guidelines | https://www.nngroup.com/articles/error-message-guidelines/ | 2023-05-14 | 12개 지침 제목, 해결책 제시·입력 보존 |
| 공식 문서 | Obsidian Help: Status icon and messages | https://obsidian.md/help/sync/messages | 날짜 표시 없음 | 크기 때문에 건너뛴 파일 메시지 없음("목록은 전부가 아님") |
| 커뮤니티 | Obsidian 포럼: Missing feedback for users on non-synced files | https://forum.obsidian.md/t/missing-feedback-for-users-on-non-synced-files-more-info-on-website-required/74177 | 2024-01-03, 답글 2025-07-29 | 크기 초과 파일을 알림 없이 건너뜀, 여전히 피드백 부족 |
| 커뮤니티 | Joplin 포럼: "Some items cannot be synchronised. View them now" | https://discourse.joplinapp.org/t/joplin-server-sync-issue-some-items-cannot-be-synchronised-view-them-now/47846 | 2025-11-13 | 배너 → 목록 창 → Retry all (원인은 네트워크) |
| 커뮤니티 | Joplin 포럼 검색 요약(250MB 노트가 목록에 뜬 사례, "항목은 이 기기에 남고 올라가지 않음") | https://discourse.joplinapp.org/t/whats-going-on-here-some-items-cannot-be-synchronized-view-them-now/26523 외 | 검색 요약만 | 항목 단위 목록 모양 |
| 커뮤니티 | Bitwarden 포럼: Notes 10000 character max / GPG keys import | https://community.bitwarden.com/t/cannot-import-gpg-keys-due-to-maximum-encrypted-value-length-for-notes/49210 | 검색 요약만 | 어느 항목인지 안 알려 줘 사용자가 직접 찾음 |
| 깃허브 | laurent22/joplin | https://github.com/laurent22/joplin | 페이지 읽음(2026-12-05) | 스타 약 57.5k. 라이선스·마지막 커밋·릴리스·구현 파일 경로는 **확인 못 함**(GitHub API 한도 소진, `gh` 없음) |

- 깃허브 3개 이상: **부분** — joplin 하나만 페이지로 확인, bitwarden/clients #1618은 지난 리서치(2026-12-05-item-size)에서 검색 요약으로만. standardnotes/app·obsidian-releases는 API 한도로 **확인 못 함**. 코드는 가져오지 않는다(아이디어만).
- 논문: 해당 없음(오류 문구 UI 문제. 기준은 NN/g 지침으로 충분).
- 커뮤니티: 위 3곳. 최근 6개월 글은 Joplin(2025-11) 하나.

## 4. 반례 검사
- 이미 해 주는 것: 지금 화면은 오류를 알리기는 한다(뱃지·멈춤 카드). 그러나 원인이 틀리고 재시도가 무의미 → 고칠 필요가 있음.
- 더 단순한 방법: (a) `ko.sync.stoppedWhy.error` 문구만 바꾸기 → 네트워크 오류까지 크기 문구가 되어 틀린다. (b) 편집기에서 막기 → §2-5대로 부족. 상태에 id 목록을 싣는 것이 가장 작은 정확한 방법.
- 안 해도 되는 사례: 2MiB(평문 약 1.8MiB)를 넘는 키 항목은 드물다. Obsidian은 알리지 않고도 운영하지만 2년째 불만이 이어진다. 찾지 못함 — "이 알림이 불필요하다"는 글 (검색어: "obsidian sync skipped files no notification fine", "joplin cannot be synchronised banner annoying", "bitwarden note too long error which item").

## 5. 직접 확인 (`.loop/research/experiments/too-large-ui/`)
| 확인 | 결과 |
|---|---|
| `MemoryBackend.maxItemBytes = 2000`, 작은 항목 + 본문 5000자 항목 저장 후 `session.sync()` | `tooLarge`에 큰 항목 id 1개, 작은 항목은 서버에 있음, outbox 1 |
| 그때 `session.status` | `{"state":"error","message":"item too large: <uuid>"}` — id가 문자열 안에만 있어 화면이 쓸 수 없고, 뱃지는 "저장소에 닿지 못했습니다 · 재시도"를 그린다(코드 경로) |

## 6. 계획에서 바뀌는 것
- 작업 1: `SyncStatus`의 error에 `tooLarge?: string[]`(id)를 싣는다(문자열 파싱 금지). 세션의 `status`도 그대로 전달.
- 작업 3: 뱃지는 크기 초과면 "재시도" 대신 첫 항목 **열기**(`select(id)`) 단추. 문구에 개수·한도·"이 기기에 남아 있음"·"줄이면 다시 올라감"(NN/g: 해결책·입력 보존). 잠금 상태 등 제목을 못 찾으면 개수만.
- 편집기 경고는 하지 않는다(범위 밖, 다음 후보).

## 7. 확인 못 한 것
- Joplin 구현 파일 경로·라이선스·마지막 커밋(GitHub API 한도). Standard Notes의 해당 동작(검색에 안 나옴). Bitwarden 포럼 본문(검색 요약만).
