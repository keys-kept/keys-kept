# 리서치: 문서에 WebDavFs와 한계 적기 (2026-12-05 13:39 확인)

## 1. 질문
1. 저장소 문서 중 어디가 동기화 백엔드를 나열하고, WebDavFs·FolderFs를 빠뜨린 곳은 어디인가?
2. 한계로 적어야 할 사실(서버 CORS, CSP connect-src, 조건부 쓰기의 범위)은 지금도 맞는가?
3. 비슷한 앱은 WebDAV의 한계(CORS·서버 차이)를 사용자 문서에 어떻게 적는가?
4. 문서가 코드 이름과 어긋나지 않게 하는 더 단순한 방법(자동 생성·검사)이 있는가?

## 2. 질문별 답
1. 백엔드를 나열하는 곳은 SyncBackend.ts 5줄 주석(Memory·Drive·Folder·Supabase), CLAUDE.md 규칙 4, ROADMAP 11-1/11-2, DATA-MODEL 20줄(폴더 파일 배치), STRATEGY 계획 11, SPEC §3(Drive 3.2·Supabase 3.3만, 폴더 소절 없음). 실험(names.mjs) 결과 `WebDavFs`·`FolderFs`·`MemoryFolderFs`는 export되지만 문서 6곳 어디에도 없다. SPEC은 `DriveBackend`·`FolderBackend` 이름도 쓰지 않고 말로 적는다. — 확신 **높음**(직접 실행).
2. CSP connect-src는 `'self'`, googleapis, accounts.google.com, Supabase 주소뿐(apps/web/vite.config.ts 25줄)이라 사용자가 고른 WebDAV 주소는 막힌다. Nextcloud는 기본 CORS가 없고 #3131이 아직 열려 있으며 우회는 WebAppPassword 앱. 조건부 쓰기는 WebDavFs만 하고(readTagged·writeIf), 로컬 폴더(File System Access)와 약한 ETag는 조건 없이 쓴다(코드·테스트 확인). — 확신 **높음**(코드와 테스트) / CORS는 **중간**(Nextcloud 이슈와 remotely-save 문서가 같은 말).
3. remotely-save README는 "서버가 CORS를 허용해야 하고 NextCloud·OwnCloud·rclone serve webdav는 기본으로 허용 안 함"을 따로 문서로 둔다. Joplin 공식 도움말은 "알려진 동작 서비스 목록"을 두고, 포럼 관리자는 "표준과 다른 구현이 많아 모든 WebDAV를 지원할 수 없다"고 적는다. 둘 다 한계를 사용자 문서에 분명히 적는 쪽. — 확신 **중간**.
4. TypeDoc은 TSDoc 주석에서 API 문서를 만들지만 이 저장소의 SPEC·ROADMAP은 한국어 서술·진행 상태라 대신할 수 없고, 새 개발 의존성이 생긴다. 식별자가 문서에 있는지 검사하는 작은 스크립트/테스트를 직접 두는 사례가 여러 개 있다(Blender check_docs, Rust 프로젝트의 capabilities 테스트). 이 저장소는 이미 같은 방식(migrations.test.mjs가 ROADMAP에 파일 이름이 있는지 검사)을 쓴다. — 확신 **중간**.

## 3. 출처
| 종류 | 제목 | 주소 | 날짜 | 무엇을 확인했나 |
|---|---|---|---|---|
| 저장소 안 | SyncBackend.ts, index.ts, vite.config.ts, SPEC/ROADMAP/DATA-MODEL/STRATEGY/CLAUDE.md, WebDavFs.test.ts | — | HEAD 65296df (2026-12-05) | 나열 위치, export, CSP 목록, 테스트 이름 15개 |
| 저장소 안 | 지난 리서치 2026-12-05-webdav.md·-webdav-ifmatch.md | .loop/research/ | 2026-12-05 | Nextcloud 문서(마지막 수정 2026-09-27), RFC 4918/9110, 이전 출처 표 |
| 공식 문서 | Nextcloud Developer Manual: WebDAV (index) | https://docs.nextcloud.com/server/stable/developer_manual/client_apis/WebDAV/index.html | 검색 요약: 현재 35판, stable 34 | 기본 CORS 설정이 문서에 없음(검색 요약만) |
| 공식 문서 | Joplin 도움말: WebDAV 동기화 | https://joplinapp.org/help/apps/sync/webdav | 날짜 확인 못 함 | 알려진 동작 서비스 목록을 둔다(검색 요약) |
| 깃허브 | remotely-save/remotely-save README (CORS 절) | https://www.github.com/remotely-save/remotely-save | 날짜 확인 못 함 | CORS 필요 조건, Nextcloud·OwnCloud·rclone 기본 불허(검색 요약, 미러 문서 포함) |
| 깃허브 | nextcloud/server #3131 | https://github.com/nextcloud/server/issues/3131 | 2017-01 열림, 2026-10 댓글(지난 리서치) | 아직 열림 |
| 깃허브 | digital-blueprint/webapppassword (Nextcloud 앱) | https://apps.nextcloud.com/apps/webapppassword | 날짜 확인 못 함 | WebDAV CORS 헤더를 넣는 우회 앱 |
| 깃허브 | laurent22/joplin #7661 | https://github.com/laurent22/joplin/issues/7661 | 날짜 확인 못 함 | 호환 안 되는 WebDAV 제공자를 막는 오류 문구 |
| 커뮤니티 | Joplin 포럼: Error Synchro Joplin on Android / Linux | https://discourse.joplinapp.org/t/error-synchro-joplin-on-android-linux/49753 | 날짜 확인 못 함 | 관리자: 모든 WebDAV 제공자를 지원할 수 없음(사례 1건) |
| 커뮤니티 | Nextcloud 포럼: preflight에 Access-Control-Allow-Origin 없음 | https://help.nextcloud.com/t/response-to-preflight-request-doesnt-pass-access-control-check-no-access-control-allow-origin-header-is-present-on-the-requested-resource/203860 | 지난 리서치에서 확인 | WebAppPassword로도 안 됐다는 사례 1건 |
| 공식 문서 | TypeDoc (npm 0.28.12) | https://npmjs.com/package/typedoc | 검색 요약 | packages 전략으로 모노레포 API 문서 생성 |
| 커뮤니티 | Blender check_docs_code_layout.py | https://sources.debian.org/src/blender/4.3.2%2Bdfsg-2/tools/check_docs/check_docs_code_layout.py | 4.3.2 | 소스 경로와 문서를 대조하는 직접 만든 검사 |

- 논문: 해당 없음(문서 작업).
- 깃허브 3개 이상의 스타·마지막 커밋 날짜: 이번엔 검색 요약만 봐서 **확인 못 함**(지난 리서치와 같은 이유: `gh` 없음, API 한도). 코드는 가져오지 않으므로 라이선스 영향 없음.

## 4. 반례 검사
- 이미 해 주는 도구: TypeDoc(TSDoc → API 문서). 그러나 SPEC의 동작 설명·ROADMAP 상태는 만들지 못하고 새 의존성이 필요해 쓰지 않음.
- 더 단순한 방법: WebDavFs.ts 머리 주석에 이미 요청 종류·CORS가 적혀 있으니 문서는 그 파일을 가리키기만 하면 된다 → 채택: SPEC은 짧게 적고 자세한 것은 파일 경로로 넘긴다.
- 이 작업 없이도 잘 되는 사례/실패 사례: 문서 없이 한계를 숨긴 WebDAV 앱이 사용자 혼란을 겪은 글(Joplin 포럼의 "주소가 틀림", "IIS MIME") 정도. "문서가 없어도 문제없었다"는 사례는 찾지 못함 (검색어: "webdav sync limitations documentation", "keep markdown docs in sync with code test check identifiers exist", "typedoc generate documentation from TSDoc comments monorepo").

## 5. 직접 확인
- `experiments/webdav-docs/names.mjs` → `names-result.json`: 8개 이름 모두 export됨. `WebDavFs`·`FolderFs`·`MemoryFolderFs`는 문서 0곳. `DriveBackend`는 ROADMAP·SyncBackend.ts만. VERIFY에서 다시 돌려 WebDavFs가 SPEC·ROADMAP·SyncBackend.ts·DATA-MODEL에 나오는지 본다.
- 테스트 이름 15개를 확인해 SPEC에 적을 동작(MKCOL, Depth 1, 동시 쓰기 ConflictError, If-None-Match/If-Match, 약한 ETag, 평문 없음)마다 근거 테스트가 있음.

## 6. 계획에서 바뀌는 것
- 작업 하나 추가: DATA-MODEL 20줄(폴더 파일 배치)에 "WebDAV(`WebDavFs`)도 같은 배치"를 적는다 — 저장소 형식을 설명하는 곳이 거기라서.
- SPEC 소절은 짧게(동작 4~5줄) 쓰고 자세한 것은 `packages/core/src/sync/webdav/WebDavFs.ts`로 넘긴다(반례 2).
- STRATEGY 계획 11의 "SyncBackend 구현만 추가하면 된다"는 그대로 둔다: WebDAV는 FolderBackend(SyncBackend 구현) 위에 FolderFs로 붙었으므로 틀린 말은 아니고, 방향 문서는 건드리지 않는다.

## 7. 확인 못 한 것
- 비교 저장소들의 스타 수·마지막 커밋 날짜(페이지를 직접 열지 않음).
- remotely-save CORS 문서의 원문 날짜(미러·요약으로만 봄).
- WebAppPassword가 최신 Nextcloud에서 되는지(사례 엇갈림, 직접 확인 못 함).
