# 리서치: WebDAV 화면 연결을 막는 CORS·CSP를 어떻게 풀까 (2026-12-05 14:48 확인)

## 1. 질문
1. 배포 빌드의 `<meta>` CSP를 실행 중에 넓혀(사용자가 고른 WebDAV 주소를 더해) 쓸 수 있는가?
2. 쓸 수 있는 선택지는 무엇이고, 안마다 무엇을 막고 무엇을 여는가?
3. 비슷한 앱(KeeWeb, remotely-save, Buttercup)은 이 문제를 어떻게 풀었나?
4. "이 작업이 필요 없다"는 근거: 이미 있는 폴더 저장소 + Nextcloud 데스크톱 앱으로 충분한가?

## 2. 질문별 답
1. **못 한다.** 실험(§5)에서 `connect-src 'self'` meta가 있는 페이지가 (a) 더 넓은 meta를 하나 더 넣어도, (b) 기존 meta의 content를 바꿔도, (c) meta를 지워도 다른 주소로의 fetch는 모두 CSP 위반으로 막혔다(Chrome 158.0.8127.108). CSP는 여러 개면 모두 적용돼 좁아지기만 한다(csper.io 글, CSP3 초안의 "CSP list"). 그러므로 사용자가 고른 주소를 허용하려면 **빌드 때 정하거나**, **처음부터 넓게** 열어야 한다. — 확신 **높음**(직접 실행 + 명세 초안).
2. 네 안:
   - A. 빌드 때 주소 넣기(`VITE_WEBDAV_ORIGINS`, 지금 `supabaseOrigins`와 같은 방식, vite.config.ts 18~25줄): 막는 것 그대로, 여는 것은 그 빌드가 적은 주소뿐. 직접 빌드하는 사람만 쓸 수 있다. Dify `NEXT_PUBLIC_CSP_WHITELIST`, NNS dapp build.csp.mjs가 같은 방식(검색 결과). — 확신 **중간**.
   - B. `connect-src https:`로 넓히기(KeeWeb 방식): 아무 https 주소로든 fetch 가능 → 악성 스크립트가 복호화된 키를 아무 서버로 보낼 수 있게 된다. SECURITY.md의 CSP 목적 (2)를 버리는 것. Human Security의 "허용된 제3자로 유출" 사례, SensePost 2023이 좁은 허용 목록도 새는데 넓게 열면 더하다는 근거. — 확신 **높음**(KeeWeb index.html 원문 + MDN connect-src 범위).
   - C. Tauri 앱에서만(http 플러그인): 요청을 Rust 쪽이 해서 CORS를 받지 않지만, 허용 주소는 capabilities 파일에 **정적으로** 적고 기본은 아무 곳도 허용 안 함(공식 문서, 2026-11-25 수정). 실행 중 범위 바꾸기는 문서에 없음. 이 저장소에는 아직 Tauri 앱이 없다(`apps/`에 web만). — 확신 **중간**(문서는 높음, 실행 중 범위는 확인 못 함).
   - D. 웹에서는 직접 연결하지 않고, Nextcloud 같은 서버의 **데스크톱 동기화 앱이 맞추는 폴더**를 기존 폴더 저장소(`FolderBackend`, 설정 화면 `folderDesc` 문구)로 고르게 안내: 보안 통제 변화 없음, CORS 없음. Nextcloud 공식 문서도 컴퓨터 동기화는 공식 클라이언트를 권하고 WebDAV는 대안으로 둔다. 한계: 휴대폰 브라우저에는 폴더 고르기가 없음. — 확신 **높음**(저장소 코드 + Nextcloud 사용자 문서).
3. KeeWeb은 `connect-src 'self' ws: https:`(B안)로 열고 서버에 CORS를 켜라고 안내. Buttercup은 "CORS가 모든 출처를 허용해야" 웹에서 WebDAV가 된다고 적었고 2025-06-26 저장소를 보관(프로젝트 종료). remotely-save는 Obsidian 앱 안에서 돌아 옛 Obsidian만 CORS 설정이 필요하다고 적음(앱이 브라우저 제약 밖). — 확신 **중간**.
4. 반은 맞다: PC에서는 D안으로 오늘 바로 된다(새 코드 없음). 그러나 ROADMAP 11-2는 "WebDAV 화면 연결"을 따로 적고 있으니, 이번 목표는 "무엇을 고르고 왜"를 문서로 남기는 것으로 의미가 있다(구현을 하지 않는 결정도 결정). — 확신 **중간**.

## 3. 출처
| 종류 | 제목 | 주소 | 날짜 | 무엇을 확인했나 |
|---|---|---|---|---|
| 저장소 안 | apps/web/vite.config.ts `csp()` | — | HEAD abec3f0 | meta CSP, connect-src 목록, supabaseOrigins를 빌드 때 넣는 방식 |
| 저장소 안 | apps/web/src/app/folderSync.ts, i18n `folderDesc` | — | HEAD abec3f0 | 폴더 저장소가 이미 화면에 있음, Dropbox·iCloud·Syncthing 안내 |
| 저장소 안 | 지난 리서치 2026-12-05-webdav.md·-webdav-docs.md | .loop/research/ | 2026-12-05 | Nextcloud #3131(CORS 없음, WebAppPassword 우회), remotely-save CORS 문서 |
| 공식 문서 | Tauri 2 HTTP Client | https://v2.tauri.app/plugin/http-client/ | 마지막 수정 2026-11-25 | capabilities의 정적 allow/deny, 기본은 허용 없음, 실행 중 범위 언급 없음 |
| 공식 문서 | W3C Content Security Policy Level 3 (초안) | https://www.w3.org/TR/CSP3/Overview.html | 2026-09-16 초안이 최신(검색 결과 목록) | 정책마다 source(header/meta), 여러 정책 = CSP list. 본문은 검색 요약만 |
| 공식 문서 | MDN connect-src | https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/connect-src | 날짜 확인 못 함 | fetch·XHR·WebSocket·EventSource·sendBeacon이 대상 |
| 공식 문서 | Nextcloud 사용자 문서: WebDAV로 접근 | https://docs.nextcloud.com/server/stable/user_manual/en/files/access_webdav.html | stable(날짜 확인 못 함) | 컴퓨터 동기화는 공식 클라이언트 권장, WebDAV는 대안 |
| 깃허브 | keeweb/keeweb app/index.html | https://raw.githubusercontent.com/keeweb/keeweb/master/app/index.html | master(2026-12-05 읽음) | `connect-src 'self' ws: https:` — 13.1k★, 라이선스 이름·마지막 커밋 날짜는 페이지에 안 보임(확인 못 함) |
| 깃허브 | remotely-save/remotely-save | https://github.com/remotely-save/remotely-save | 마지막 커밋 확인 못 함 | 8.4k★, "Source Available"(오픈소스 아님 → 코드 안 가져옴), 옛 Obsidian만 CORS 필요 |
| 깃허브 | buttercup/buttercup-desktop | https://github.com/buttercup/buttercup-desktop | 2025-06-26 보관 → **관리 안 됨** | 4.4k★, 웹 WebDAV는 CORS 전부 허용 필요 |
| 깃허브 | nextcloud/server #3131 | https://github.com/nextcloud/server/issues/3131 | 2017 열림, 아직 열림(지난 리서치) | "아무 Nextcloud에 CORS가 있다고 기댈 수 없다" |
| 커뮤니티 | Human Security: Google Analytics로 CSP 우회 유출 | https://www.humansecurity.com/tech-engineering-blog/exfiltrating-users-private-data-using-google-analytics-to-bypass-csp | 날짜 확인 못 함 | 허용된 제3자 주소로 비밀번호 유출(시연 1건) |
| 커뮤니티 | csper.io: multiple policies | https://csper.io/blog/multiple-policies | 날짜 확인 못 함 | 여러 정책은 모두 적용, meta는 읽힌 뒤부터 |
| 커뮤니티 | KeeWeb wiki: WebDAV Config (미러) | https://git.2li.ch/keeweb/keeweb/wiki/WebDAV-Config | 날짜 확인 못 함 | 서버에 CORS 켜기·프록시 안내 |
| 논문 | Van Acker·Hausknecht·Sabelfeld, "Data Exfiltration in the Face of CSP" | https://www.cse.chalmers.se/~andrei/asiaccs16.pdf | 2016, ASIACCS(기준 논문) | CSP가 있어도 prefetch로 샐 수 있음. **초록만 읽음**(검색 요약). 최근 2년 논문은 찾지 못함 |

- 커뮤니티: HN·Reddit·GeekNews 글은 이번 검색에서 나오지 않음(검색 결과가 회사 블로그·MDN 위주). 위 글들은 모두 "사례/설명 1건"으로만 씀.

## 4. 반례 검사
- 이미 해 주는 도구: Nextcloud 데스크톱 앱 + 기존 폴더 저장소(D안)가 PC에서는 같은 결과를 낸다 → 계획에 반영(고른 안).
- 더 단순한 방법: `connect-src https:`(KeeWeb) — 한 줄이지만 CSP의 유출 방어를 버림 → 버림.
- 이 방식 없이 잘 되는 사례 / 실패 사례: remotely-save는 앱 안(Obsidian)이라 CORS·CSP 문제가 없다(=Tauri C안과 같은 길). Buttercup은 웹 WebDAV를 지원했으나 프로젝트가 끝남(실패 원인이 WebDAV라는 근거는 없음). 웹 앱의 WebDAV 직접 연결이 사고로 이어졌다는 사례는 찾지 못함 (검색어: "reddit OR news.ycombinator CSP connect-src https: wildcard data exfiltration password manager web app", "Nextcloud desktop client sync folder instead of WebDAV direct web app CORS workaround 2026", "KeeWeb WebDAV CORS Nextcloud browser web app Content-Security-Policy connect-src").

## 5. 직접 확인
- `experiments/webdav-csp/meta.mjs` → `meta-result.json`: CORS를 연 로컬 서버로 fetch, meta CSP `connect-src 'self'`. 안 바꿈 / meta 더하기 / content 바꾸기 / meta 지우기 네 경우 모두 `blocked:TypeError`, 콘솔에 `violates ... "connect-src 'self'"`. Chrome 158.0.8127.108. → 실행 중 넓히기는 불가.

## 6. 계획에서 바뀌는 것
- 선택지는 4안(A 빌드 때 주소, B https: 넓히기, C Tauri만, D 동기화 앱 폴더). 고른 안: **지금은 D**(보안 통제 변화 없음, 오늘 PC에서 됨) + **A는 승인 뒤**(직접 빌드하는 사람용 선택 변수, CSP 목록에 주소를 더하는 일이라 INBOX에 묻는다). B는 버리고, C는 Tauri 앱이 생기면 다시 본다.
- 작업 1(SECURITY.md 표)에 실험 결과 한 줄을 넣는다.

## 7. 확인 못 한 것
- Tauri http 플러그인의 범위를 실행 중에 바꿀 수 있는지(문서에 없음, Rust 소스는 안 읽음).
- Firefox·Safari에서의 meta CSP 동작(실험은 Chrome만).
- KeeWeb·remotely-save·Buttercup의 라이선스 이름과 마지막 커밋 날짜(페이지에 안 보임). 코드를 가져오지 않으므로 영향 없음.
