# 리서치: WebDAV 동시 쓰기를 If-Match로 막기 (2026-12-05)
오늘 날짜: 2026-12-05 13:20 (시스템 `date`). 앞선 리서치 `2026-12-05-webdav.md`(질문 3, 실험 race.test.ts)를 잇는다.

## 1. 질문
1. If-Match·If-None-Match는 정확히 어떻게 비교하고, 약한 ETag(W/)는 어떻게 되는가?
2. 실제 서버(Nextcloud의 sabre/dav, 다른 서버)는 PUT의 If-Match를 지키는가? 안 지키거나 ETag를 안 주는 경우 어떻게 해야 하는가?
3. 조건부 쓰기가 412로 실패했을 때 앱은 무엇을 해야 하는가 — 저장소에 이미 그 경로가 있는가?
4. 비슷한 도구는 이 문제를 어떻게 다루는가?

## 2. 질문별 답
1. RFC 9110 §13.1.1: "An origin server MUST use the strong comparison function when comparing entity tags for If-Match" — 약한 ETag는 If-Match에서 절대 맞지 않는다(MDN도 같은 말). If-None-Match: `*`는 현재 표현이 있으면 거짓 → 새 파일 만들기를 "없을 때만"으로 할 수 있다(이 부분은 요약으로 읽음). → 앱은 **강한 ETag일 때만** If-Match를 보내고, W/로 시작하거나 ETag가 없으면 조건 없이 쓴다(지금 폴더 방식과 같은 보장). 파일이 없을 때는 If-None-Match: `*`. — 높음(RFC 원문 한 줄 + MDN)
2. sabre/dav: `Server.php`의 `invokeMethod()`가 모든 메서드 앞에서 `checkPreconditions`를 부르고, 실패하면 PreconditionFailed(412)(본문 일부는 요약). `CorePlugin::httpPut` 자체에는 If-Match 처리가 없다 — 공통 단계에서 한다. 반면 Go `x/net/webdav`의 PUT은 조건부 요청을 지원하지 않는다는 이슈(golang/go #44492), nginx는 gzip이 본문을 바꾸면 ETag를 지운다(trac #377), Apache·IIS는 PUT 응답에 새 ETag를 안 줄 수 있다(TiddlyWiki 그룹 글, 사례). Nextcloud 외부 저장소(WebDAV)에서 약한 ETag를 잘못 저장해 412·충돌 사본이 생기는 버그(#66473, 2026-11-07, 열림). → (a) PUT 응답의 ETag는 믿지 않고 다음 쓰기 전에 항상 GET으로 다시 받는다(FolderBackend는 이미 put마다 먼저 읽는다), (b) 강한 ETag가 없으면 조건 없이 쓴다, (c) If-Match를 무시하는 서버는 지금과 같은 보장(나빠지지 않음). — 중간(독립 출처 여러 곳, 일부 요약)
3. 있다. `SyncEngine`(SyncEngine.ts 188~197줄)은 `backend.put`이 `ConflictError`를 던지면 `resolve`로 LWW + 충돌 사본을 만든다(Supabase `put_item`의 원자적 version 비교와 같은 길). → FolderBackend.put이 412를 받으면 다시 읽어 `ConflictError(remote)`를 던지면 된다. 새 경로 불필요. — 높음(코드 읽음)
4. rclone WebDAV 백엔드(`backend/webdav/webdav.go`, MIT, 61.5k★)는 If-Match·ETag를 전혀 보내지 않는다(파일 전체에서 0건) — 단방향 복사 도구라 경쟁을 다루지 않음. sabre/dav(BSD-3-Clause, 1.7k★)는 서버 쪽에서 지킨다. Joplin은 WebDAV에서 잠금 파일(`locks/` MKCOL, 앞선 리서치의 커뮤니티 글)로 동기화 전체를 잠근다 — 무겁고, 잠금이 남는 문제가 있다. 우리는 항목 하나 단위 If-Match로 충분(항목마다 파일 하나). — 중간

## 3. 출처
| 종류 | 제목 | 주소 | 날짜 | 확인한 것 |
|---|---|---|---|---|
| 저장소 안 | `SyncEngine.ts` 188~197줄, `FolderBackend.put`, `fakeDav.ts` | — | HEAD c16ce1f | ConflictError → resolve, put마다 먼저 읽음, 가짜 서버의 If-Match·If-None-Match |
| 공식 문서 | RFC 9110 HTTP Semantics §8.8.3, §13.1.1, §13.1.2 | https://www.rfc-editor.org/rfc/rfc9110.html | 2022-06 | If-Match는 강한 비교(원문), If-None-Match * (요약) |
| 공식 문서 | MDN If-Match | https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/headers/if-Match | 검색 요약만 | W/는 If-Match에서 절대 안 맞음 |
| 깃허브 | sabre-io/dav `lib/DAV/Server.php`·`CorePlugin.php` | https://github.com/sabre-io/dav | 마지막 커밋 날짜 확인 못 함 | BSD-3-Clause, 1.7k★, checkPreconditions → 412 |
| 깃허브 | rclone `backend/webdav/webdav.go` | https://github.com/rclone/rclone | 마지막 커밋 날짜 확인 못 함 | MIT, 61.5k★, If-Match 안 씀 |
| 깃허브 | nextcloud/server #66473 (약한 ETag 남은 따옴표 → 412·충돌 사본) | https://github.com/nextcloud/server/issues | 2026-11-07 열림 | AGPL-3.0, 37.7k★. 약한 ETag를 If-Match에 쓰면 안 되는 실제 사례 |
| 커뮤니티 | golang/go #44492 x/net/webdav PUT 조건부 요청 미지원 | https://golang.org/issue/44492 | 검색 요약만 | If-Match를 무시하는 서버가 있음 |
| 커뮤니티 | nginx trac #377 gzip이 ETag 제거 | https://trac.nginx.org/nginx/ticket/377 | 13년 전 열림(검색 요약) | 프록시 뒤에서는 ETag가 사라질 수 있음 |
| 커뮤니티 | TiddlyWiki 그룹: WebDAV 412 / Apache etag | https://groups.google.com/g/Tiddlywiki/c/prw-Y_38C6M | 검색 요약만 | PUT 응답에 새 ETag 없음, gzip 접미사 ETag로 412(사례) |

- 논문: 해당 없음(HTTP 조건부 요청 표준 문제).
- 최근 6개월 글: Nextcloud #66473(2026-11) 하나. 나머지는 오래된 글이고 지금도 같은지 확인 못 함.

## 4. 반례 검사
- 이미 해 주는 것: 서버(sabre/dav)는 If-Match를 지키지만 **클라이언트가 보내야** 한다. 우리는 지금 안 보냄 → 필요.
- 더 단순한 방법: (a) WebDAV LOCK — 잠금이 남는 문제(Joplin locks/), 서버 지원 제각각. (b) 아무것도 안 하고 SyncEngine의 다음 pull에서 같은 version의 다른 내용을 감지 — 지금 엔진은 같은 version이면 같은 것으로 본다(덮인 쪽은 이미 synced로 dequeue됨) → 잃는다. If-Match가 가장 작다.
- 실패 사례: 약한 ETag(#66473), ETag 제거(nginx), If-Match 무시(x/net/webdav) — 모두 "강한 ETag일 때만 조건부, 아니면 지금처럼"으로 피한다. "If-Match 없이도 잘 돈다"는 사례: rclone(단방향이라 해당 없음). 찾지 못함 — 항목 단위 If-Match가 오히려 동기화를 깨뜨렸다는 사례 (검색어: "WebDAV server ignores If-Match header PUT weak ETag nginx gzip lost update", "If-Match webdav" in nextcloud/server issues, "joplin webdav sync problems etag conflict nextcloud 2025").

## 5. 직접 확인 (`.loop/research/experiments/webdav/`)
| 확인 | 결과 |
|---|---|
| `ifmatch.test.ts`: fakeDav에 v1을 쓰고 받은 ETag로 두 기기가 If-Match PUT, 그 뒤 If-None-Match: * | 첫 PUT 201 ETag "e1", devA 204, devB 412, 있는 파일에 If-None-Match:* 412, 남은 내용 devA (`ifmatch-result.txt`) |
| Node 24 `Response`에서 ETag 헤더 읽기 | `headers.get('etag')` → `"e1"`(따옴표 포함 그대로) |
| (앞선) `race.test.ts`: 조건 없는 FolderBackend 동시 put | 둘 다 성공, 한쪽 조용히 덮임 |

## 6. 계획에서 바뀌는 것
- 작업 1 세부: `FolderFs`에 선택 함수 `readTagged(name)` → `{ text, tag }`(text 없으면 null, tag는 **강한 ETag만**, W/·없음은 null)와 `writeIfMatch(name, text, cond)` → `cond`가 `{ etag }`면 If-Match, `{ absent: true }`면 If-None-Match: *, 412면 false. FolderBackend.put: readTagged가 있으면 그것으로 읽고, 원격이 없으면 absent, 강한 태그가 있으면 etag, 태그가 null이면 지금처럼 `write`. false면 다시 읽어 ConflictError(다시 읽은 것이 없으면 그냥 Error). 테스트에 약한 ETag·ETag 없음 경우(조건 없이 씀)도 넣는다. fakeDav에 `weakEtags` 선택(W/ 붙임, 강한 비교로 412)을 더한다.

## 7. 확인 못 한 것
- 진짜 Nextcloud·Apache에서 If-Match PUT의 412(서버 없음). sabre `checkPreconditions` 본문은 요약으로만. RFC의 412·If-None-Match 문장은 요약으로만.
