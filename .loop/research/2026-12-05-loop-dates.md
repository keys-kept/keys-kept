# 리서치: ROADMAP·DATA-MODEL에 WebDAV + 날짜 틀린 루프 기록 바로잡기 (2026-12-05 14:00 확인)

## 1. 질문
1. 날짜·시각이 틀린 루프 기록은 정확히 어디까지이고, 실제 시각은 무엇인가?
2. 과거 기록을 고쳐 쓸까, 덧붙여 바로잡을까? 일반적인 관행은?
3. ROADMAP에서 "일부만 끝난" 항목은 어떤 모양으로 적는가(저장소 관례)?
4. DATA-MODEL 20줄에 무엇을 더하면 WebDAV와 맞는가?

## 2. 질문별 답
1. 실험(misdated.sh): LOG **56~118줄(63줄)**의 시각이 지금(2026-12-05 14:00)보다 뒤다 — 2026-12-05 14:15부터 2026-12-06 01:55까지. 그 줄들을 넣은 커밋의 실제 시각은 2026-12-05 09:2x~10:15(+0900)이다(예: 0efdfc8 10:14:31, a0c9ece 10:06:11). 즉 실행마다 시각을 실제 `date`가 아니라 앞 줄 +10~15분으로 적었다. 119줄부터는 실제 시각(10:22~). 날짜 자체가 틀린 것은 2026-12-06이 들어간 LOG 109~118줄, DECISIONS 163·165줄(203줄은 그 파일 이름을 말하는 줄), eval 파일 2개(`2026-12-06-too-large-ui.md`·`-1.md`, 실제 커밋 2026-12-05 10:06·10:14). — 확신 **높음**(직접 실행, git log).
2. 원래 기록은 그대로 두고 뒤에 바로잡음 항목을 덧붙이는 것이 여러 분야의 공통 관행: 연구 기록(ALCOA+, 원래 기재가 보이게 한 줄 긋고 이유·날짜), 회계·이벤트 소싱(지우지 않고 수정 항목을 추가), 감사 기록 API(원래 순번을 가리키는 수정 항목). 이 저장소의 커밋 시각이 진짜 기록이므로 메모는 "LOG 시각은 추정, 실제는 git log"라고 가리키면 된다. — 확신 **중간**(독립 출처 여러 곳, 대부분 업계 글).
3. ROADMAP은 항목 아래 두 칸 들여쓴 `  - [x]`/`  - [ ]` 하위 줄을 쓴다(18줄 `  - [x] GitHub Actions 비밀값으로 올리기…`, 11-1 위 `  - 남은 것:`). 11-2는 `  - [x] WebDAV core…` + `  - [ ] 화면 연결…` + S3 그대로로 적는다. — 확신 **높음**(저장소).
4. DATA-MODEL 20줄은 `FolderBackend`의 파일(`<id>.enc`, `vault.json`)을 적는다. WebDavFs는 같은 FolderBackend를 쓰므로 "WebDAV(`WebDavFs`)도 같은 파일·같은 배치"를 덧붙이면 된다(WebDavFs.test.ts의 FolderBackend 통합 테스트가 `.enc` 경로로 PUT함을 확인). — 확신 **높음**(코드·테스트).

## 3. 출처
| 종류 | 제목 | 주소 | 날짜 | 무엇을 확인했나 |
|---|---|---|---|---|
| 저장소 안 | .loop/LOG.md, DECISIONS.md, eval/, git log | — | HEAD 53453ed | 미래 시각 줄 63개, 실제 커밋 시각 |
| 저장소 안 | docs/ROADMAP.md 17~21줄, DATA-MODEL.md 20줄, WebDavFs.test.ts | — | HEAD 53453ed | 하위 줄 관례, 폴더 파일 배치 |
| 공식 문서 | University of Arizona, Correcting Errors in Source Documents | https://research.arizona.edu/sites/default/files/2026-06/Correcting-Errors-Source-Documents.pdf | 2026-06(주소의 날짜) | 원래 기재를 가리지 말고 한 줄 긋기, 이니셜·날짜·이유 (검색 요약) |
| 공식 문서 | MHRA Inspectorate blog: GMP data integrity part 2 | https://mhrainspectorate.blog.gov.uk/2015/07/14/good-manufacturing-practice-gmp-data-integrity-a-new-look-at-an-old-topic-part-2/ | 2015-07-14 | 감사 기록 없이 바뀌는 주석 도구의 위험 (검색 요약) |
| 커뮤니티 | Oskar Dudycz, Fixing bugs in event sourcing is hard | https://event-driven.io/en/fixing-bugs-in-event-sourcing-is-hard/ | 날짜 확인 못 함 | 지난 이벤트를 고치지 말고 바로잡는 이벤트를 덧붙임 (사례·의견) |
| 공식 문서 | IOTA Notarization: correct records | https://docs.iota.org/developer/iota-notarization/audit-trails/how-tos/correct-records | 날짜 확인 못 함 | 원래 순번을 가리키는 수정 기록 덧붙이기 |
| 깃허브 | dbmd-core log.rs (docs.rs 0.3.6) | https://docs.rs/dbmd-core/0.3.6/src/dbmd_core/log.rs.html | 0.3.6 | 고쳐 쓰기 API 없음, 바로잡음은 끝에, 시각 역행은 경고 |
| 깃허브 | sqz-engine correction_log.rs (0.5.0) | https://docs.rs/sqz-engine/0.5.0/src/sqz_engine/correction_log.rs.html | 0.5.0 | 수정 기록을 따로 두는 구현 (제목·경로만 확인) |
| 커뮤니티 | Kleppmann, DDIA (Goodreads 인용) | https://www.goodreads.com/notes/34626431-designing-data-intensive-applications/93149231-chena-lee/3389f4e4-ff76-4dfd-9681-c3eb58b26595 | 날짜 확인 못 함 | 반대 경우: 개인정보 삭제는 덧붙임으로 부족 — 여기는 해당 없음 |

- 논문: 해당 없음.
- 깃허브 3개: 고쳐 쓰지 않는 로그 구현(dbmd-core, sqz-engine, IOTA 문서). 스타·마지막 커밋 날짜는 **확인 못 함**(검색 요약만, `gh` 없음). 코드는 가져오지 않음.

## 4. 반례 검사
- 이미 해 주는 도구: git log가 실제 커밋 시각을 이미 갖고 있다 → 맞다. 그래서 새 도구를 만들지 않고 메모에서 git log를 가리킨다.
- 더 단순한 방법: eval 파일 2개를 `git mv`로 2026-12-05로 바꾸기 → 쓰지 않음: DECISIONS 203줄·LOG·지난 평가가 그 이름을 가리켜 링크가 끊기고, 원래 기록을 바꾸는 일이 된다.
- 이 방식 없이도 되는 사례/실패 사례: 개인정보처럼 지워야 하는 경우에는 덧붙임만으로 부족하다(Kleppmann) — 여기 기록에는 비밀값이 없어 해당 없음. 기록을 고쳐 써서 문제가 된 사례는 MHRA 글(감사 흔적 없는 수정). 덧붙임이 필요 없다는 근거는 찾지 못함 (검색어: "append-only log correction entry instead of editing past log entries best practice", "ALCOA+ data integrity correcting records original entry must remain visible", git log 직접 확인).

## 5. 직접 확인
- `experiments/dates/misdated.sh` → `misdated-result.txt`: 2026-12-06 줄(LOG 109~118, DECISIONS 163·165), eval 파일 2개의 실제 추가 커밋 시각(2026-12-05 10:06·10:14), 미래 시각 LOG 줄 56~118(63줄). BUILD 뒤 다시 돌려 원문 줄이 그대로인지 확인한다.

## 6. 계획에서 바뀌는 것
- 작업 3의 범위를 넓힌다: 날짜가 틀린 10줄만이 아니라 **시각이 실제보다 뒤인 LOG 56~118줄 전체**를 메모에 적는다. 앞으로는 매번 `date`로 시각을 찍는다(119줄부터 이미 그렇게 함).
- ROADMAP 11-2는 하위 줄 두 개(`[x]` core, `[ ]` 화면)로.

## 7. 확인 못 한 것
- 55줄 이전 LOG 시각이 실제와 몇 분 어긋나는지(미래가 아니라 판별이 어려움). 메모에 "56줄 이전도 추정일 수 있음, 실제는 git log"라고 적는다.
- 출처 대부분은 검색 요약만 읽음(원문 PDF를 열지 않음).
