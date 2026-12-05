# 평가(반복 3회): WebDAV 화면 연결을 막는 CORS·CSP를 어떻게 풀지 정하고 승인 묻기 (2026-12-05)
커밋 abec3f0(PLAN) ~ VERIFY(이 평가와 같은 커밋). 구현 커밋 3개: a1c5d31 SECURITY.md 절, bf5b0f7 SPEC·ROADMAP 한 줄, d2ac779 INBOX 승인 요청.

| 항목 | 점수 | 근거 |
|---|---|---|
| 목표 달성 | 2 | 완료 기준 모두 충족: SECURITY.md에 4안 표(막는 것·여는 것·판단)와 출처, SPEC §3.2.1과 ROADMAP 11-2가 같은 말로 고른 안(지금 D, A는 승인 뒤)을 적고 SECURITY.md 절 이름을 가리킴, INBOX에 날짜·내용·"답:" 칸이 있는 항목. `git diff abec3f0..HEAD`에 vite.config.ts 없음(CSP 값 그대로) |
| 검증을 직접 했는가 | 2 | VERIFY 3번 모두 test(core 202+1 skip, web 36, env 36)·test:db 61(ROADMAP 검사 포함)·lint·typecheck·build를 직접 돌림. 핵심 근거(meta CSP는 실행 중 못 넓힘)는 Chrome 158 실험으로 직접 확인 |
| 범위를 지켰는가 | 2 | 문서 15줄과 INBOX 항목뿐. 보안 통제(CSP)는 바꾸지 않고 승인을 물음 |
| 단순한가 | 2 | 새 코드·새 의존성 없음. 기존 폴더 저장소로 오늘 되는 길(D)을 고름 |
| 문서가 코드와 맞는가 | 2 | SECURITY.md의 "Supabase 주소를 넣는 지금 방식"은 vite.config.ts `supabaseOrigins`와 같음, `FolderBackend`·`WebDavFs`·실험 파일 경로 모두 존재(ls). specNames·ROADMAP 검사 통과 |
| 커밋 단위로 되돌릴 수 있는가 | 2 | 작업마다 커밋 하나, 문서끼리만 서로 가리킴 |
| 리서치 근거 반영 | 2 | 리서치 §2-1 실험 결과, §2-2 네 안과 판단, §6 "지금 D + A는 승인 뒤, B 버림, C 나중"을 그대로 문서와 INBOX에 옮김 |
| **합계** | **14/14** | 0점 없음, 10 이상 → 목표 닫음 |

남은 한계: 사용자에게 보이는 변화는 아직 없다(D안은 기존 기능을 쓰는 안내뿐이고, 앱 화면에 그 안내는 없다). Firefox·Safari의 meta CSP 동작과 Tauri http 플러그인의 실행 중 범위 변경은 확인하지 못했다.

## 요약
WebDAV 저장소를 화면에 붙이지 못하던 이유(서버 CORS, 배포 빌드 CSP)를 실제로 풀 방법을 정했다. Chrome 실험으로 meta CSP는 앱이 도는 중에 넓힐 수 없음을 확인해 "사용자가 고른 주소를 그때 허용"하는 길을 지웠고, 남은 네 안을 SECURITY.md에서 비교했다. 지금은 서버의 데스크톱 동기화 앱이 맞추는 폴더를 이미 있는 폴더 저장소로 쓰게 하고(CSP 그대로), 빌드할 때 주소를 넣는 안은 보안 통제를 늘리는 일이라 INBOX로 승인을 물었다. KeeWeb처럼 `connect-src https:`로 넓히는 안은 유출 방어를 버리므로 하지 않기로 했다.

## 다음에 할 것
1. INBOX "A안 승인"에 답이 오면 그 항목의 작업 4개(VITE_WEBDAV_ORIGINS, 앱 비밀번호 sealLocal, 설정 화면, e2e)
2. 설정 > 동기화 > 폴더 설명에 "Nextcloud 같은 서버의 동기화 앱 폴더도 된다"를 한 마디 더하기(D안을 화면에서 보이게, i18n ko·en)
3. 크기 초과 안내 e2e 테스트(좁은 화면 포함)
