# 사람에게 남기는 메모

## 2026-12-04 · 문서 오류 PR이 열려 있지 않음
- 내용: docs/fix-release-status 브랜치(커밋 933ef99: CHANGELOG 0.1.1 주소, ROADMAP 15-4b, LAUNCH 체크리스트)를 푸시해 뒀다. gh CLI가 없어 PR은 못 열었다. https://github.com/keys-kept/keys-kept/pull/new/docs/fix-release-status
- 루프는 main에 머지하지 않는다(규칙 1). 이 브랜치와 loop/2026-12-04는 둘 다 main에서 나왔고 같은 줄을 고치지 않는다.
- 답:

## 2026-12-04 · 기기 이름이 겹칠 수 있음
- 내용: 자동 기록(16-1)은 기기 이름을 쓴다. 기본 이름은 "이 PC (Windows)"처럼 OS만 들어가서, 윈도우 PC가 둘이면 사고 모드에서 한 기기로 묶인다. 설정 > 동기화 > 기기 이름에서 바꿀 수 있다.
- 루프의 판단: 지금은 고치지 않는다(계획 밖). 연결 탭에 "이 기기 이름: …(설정에서 바꾸기)"를 보이는 것을 작업 목록 끝 후보로만 적어 둔다.
- 답:

## 2026-12-05 · 15-4c 파일 비밀번호를 OS 키체인에 둘지
- 하려던 것: `keys-kept`(run·mcp·scan)가 `.env.age` 비밀번호를 `VAULT_ENV_PASSPHRASE` 환경변수 대신 OS 키체인(Windows 자격 증명 관리자, macOS 키체인, libsecret)에서 꺼내게 하기. ROADMAP 15-4c.
- 왜 멈췄나: 비밀값을 어디에 두고 어떻게 꺼내는지 바꾸는 일이라 루프의 절대 규칙 4("인증·암호화 방식 변경")에 걸릴 수 있다. CLAUDE.md 규칙 3도 PC에서는 root key를 메모리에만 두라고 한다(이 비밀번호는 root key가 아니지만 같은 성격).
- 준비해 둔 것: 없음(리서치 전). 하라고 하면 네이티브 의존성 없이 OS 명령(`security`, `secret-tool`, PowerShell `CredentialManager`)으로 가능한지부터 조사한다.
- 답:

## 2026-12-05 · 진짜 Supabase에서 마이그레이션 확인
- 하려던 것: `supabase start` → `supabase db reset`으로 0001~0005를 로컬 컨테이너에 적용하고 0003(backups 버킷 storage 정책)까지 확인.
- 왜 멈췄나: 이 기기에서 Docker 엔진이 뜨지 않았다(금지 사항 아님, 환경 문제). 대신 PGlite로 0001~0005를 `pnpm test:db`로 테스트했다(RLS·`put_item`·함수 권한·0003 storage 정책은 storage 스키마를 최소로 흉내 내서). 그 과정에서 `my_usage` 뷰 결함(0004)과 anon 함수 실행(0005)을 고쳤다. 진짜 Supabase에서 볼 것: 운영 storage 스키마에서 0003이 같게 도는지, Storage API가 `..` 들어간 이름을 어떻게 다루는지.
- 준비해 둔 것: Docker Desktop을 켠 뒤 `npx -y supabase@3.5.0 start` → `npx supabase db reset`. 원격 프로젝트(`supabase link`·`db push`)에는 적용하지 않는다. 운영에 0004·0005를 적용하는 것은 사람이 한다.
- 답:

## 2026-12-05 · backup-mail 함수를 Deno에서 한 번 돌려 보기
- 하려던 것: 고친 `supabase/functions/backup-mail/index.ts`(진짜 Supabase·Resend 연결 부분)를 실제 Deno에서 실행해 본인 메일로 한 통 보내 보기.
- 왜 멈췄나: 이 기기에 Deno·Docker가 없고, 실발송은 Resend 계정과 키가 필요하다(루프 절대 규칙 4·5: 비밀값, 계정). 요청 처리(`handler.ts`)는 Node에서 가짜 의존성으로 7개 테스트가 통과한다.
- 준비해 둔 것: Docker를 켠 뒤 `npx -y supabase@3.5.0 start` → `supabase/functions/.env`에 `RESEND_API_KEY`(사람이 넣음, 커밋 금지) → `npx supabase functions serve backup-mail` → 로그인 토큰으로 `vault-YYYY-MM-DD.age` 파일을 POST. 다른 `to`를 주면 400이 나와야 한다.
- 답:

## 2026-12-05 · WebDAV 주소를 빌드할 때 CSP에 넣는 안(A안) 승인
- 하려던 것: 직접 빌드하는 사람이 `apps/web/.env`에 `VITE_WEBDAV_ORIGINS=https://cloud.example.com`처럼 적으면, 그 주소를 배포 빌드 CSP `connect-src`에 더하고 설정 > 동기화에 WebDAV(주소·사용자·앱 비밀번호)를 보이게 하기. 지금 Supabase 주소를 넣는 방식(`apps/web/vite.config.ts`의 `supabaseOrigins`)과 같다. 변수가 없으면 CSP와 화면은 지금과 똑같다.
- 왜 멈췄나: CSP 허용 목록을 늘리는 일은 보안 통제를 바꾸는 것이라 루프가 혼자 하지 않는다. 또 WebDAV 앱 비밀번호를 기기에 어떻게 둘지(지금 규칙상 `sealLocal`로 itemsKey에 잠그는 것이 맞아 보임)를 정해야 해서 절대 규칙 4("인증 방식 변경")에 닿을 수 있다.
- 준비해 둔 것: 네 안의 비교와 고른 이유 `docs/SECURITY.md` "WebDAV 화면 연결: CORS와 CSP", 근거 `.loop/research/2026-12-05-webdav-csp.md`(meta CSP는 앱이 도는 중에 넓힐 수 없음을 Chrome 실험으로 확인). 지금은 D안(서버의 데스크톱 동기화 앱이 맞추는 폴더를 로컬 폴더 저장소로)을 SPEC §3.2.1·ROADMAP 11-2에 적어 두었다. `connect-src https:`로 넓히는 B안은 하지 않는다.
- 승인하면 할 작업: (1) vite.config.ts에 `VITE_WEBDAV_ORIGINS`(쉼표로 여러 개, https만) 읽기 + csp-check에 그 주소만 열리는지 검사 (2) 앱 비밀번호를 `sealLocal`로 잠가 저장 (3) 설정 > 동기화에 WebDAV 선택(변수가 있을 때만), i18n ko·en (4) e2e 1개(가짜 WebDAV 서버). 서버 CORS는 사용자가 연다(Nextcloud는 WebAppPassword 앱 또는 프록시)는 안내 문구 포함.
- 답:
