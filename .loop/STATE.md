목표: WebDAV를 화면에 연결하지 못하게 막는 두 가지(서버 CORS, 배포 빌드 CSP connect-src)를 어떻게 풀지 정해 문서에 적고, 보안 통제를 넓히는 부분은 INBOX로 승인을 묻는다.
완료 기준: docs/SECURITY.md에 선택지 표(최소 3안: 빌드할 때 주소 넣기 / connect-src 넓히기 / Tauri에서만 등)와 안마다 막는 것·여는 공격 한 줄, 출처 주소. 고른 안이 SPEC §3.2.1과 ROADMAP 11-2 하위 줄에 한 줄로 같은 말로 적힘. INBOX에 "무엇을 왜, 준비해 둔 것" 항목. 코드·CSP 실제 값 변화 없음(git diff에 vite.config.ts 없음). pnpm -r test·test:db 통과(specNames·ROADMAP 검사 포함).
다음 단계: VERIFY
작업 목록:
- [x] SECURITY.md에 "WebDAV 화면 연결: CORS와 CSP" 절 — 4안(A 빌드 때 주소 / B https: 넓히기 / C Tauri만 / D 동기화 앱 폴더), 안마다 막는 것·여는 공격·출처, 실험 결과(meta CSP는 실행 중 못 넓힘) 한 줄, 고른 안 = 지금 D + A는 승인 뒤 — 완료 기준: 표의 모든 칸이 리서치 출처와 맞음, 코드 변화 없음 → "CSP가 실제로 막는지 확인하는 법" 뒤 ### 절(13줄), 4안 표, git diff는 SECURITY.md뿐, 가리킨 경로 4개 ls 확인, core 202 통과
- [x] SPEC §3.2.1 "왜 아직 연결 안 함" 줄과 ROADMAP 11-2 "WebDAV 화면 연결" 하위 줄에 고른 안 한 줄 — 완료 기준: 두 문서의 문장이 SECURITY.md의 고른 안과 같은 말, test:db(ROADMAP 검사) 통과 → SPEC §3.2.1 끝에 한 줄, ROADMAP 11-2 하위 줄 뒷부분을 고른 안으로 바꿈, 둘 다 SECURITY.md 절 이름을 가리킴, test:db 61·core 202 통과
- [x] INBOX에 승인 요청 항목(무엇을 하려 하나, 왜, 준비해 둔 것 = 문서 위치, 승인 뒤 할 작업 목록) — 완료 기준: 날짜·내용·"답:" 칸이 있음 → INBOX 끝 "2026-12-05 · WebDAV 주소를 빌드할 때 CSP에 넣는 안(A안) 승인": 하려던 것·왜·준비해 둔 것·승인하면 할 작업 4개·답: 칸
반복 횟수(마지막 평가 이후): 2
리서치 반복 횟수(이번 목표): 1
연속 실패: 0
같은 목표 재평가 횟수: 0
알아 둘 것: 리서치 .loop/research/2026-12-05-webdav-csp.md(실험 experiments/webdav-csp/meta.mjs). 지금 CSP connect-src는 vite.config.ts 25줄(`'self'`, googleapis, accounts.google, 빌드 시 supabaseOrigins). WebDavFs는 packages/core/src/sync/webdav/(조건부 쓰기, 15 테스트). CSP 점검은 apps/web/scripts/csp-check.mjs. 설계만 하고 CSP 값은 바꾸지 않는다(보안 통제 변경은 승인 뒤).
CodeTour 승인 필요, main 금지, npm 배포·글은 사람. 15-4c·기기 이름 겹침·진짜 Supabase·Deno 실행은 INBOX 답 기다림. 데이터 형식·암호화는 바꾸지 않는다. LOG 시각은 매번 `date`. 반복 횟수는 VERIFY가 끝날 때만 센다.
