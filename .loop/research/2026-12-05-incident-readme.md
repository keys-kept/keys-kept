# 리서치: README와 알릴 글을 사고 모드 중심으로 (계획 16-3) — 2026-12-05

밖의 출처는 조사 에이전트가 2026-12-05에 읽은 것이다. "초록만"·"검색 요약만"으로 표시된 것은 본문을 읽지 않았다.

## 1. 질문
1. 비슷한 보안·비밀값 도구의 README 첫 화면은 무엇을 먼저 보여 주나 (문제, 그림, 설치 명령의 자리)
2. GitHub README에서 그림을 라이트·다크 둘 다 제대로 보이게 하는 공식 방법은
3. 알릴 곳(Show HN, Reddit)의 규칙은 무엇을 요구하고 무엇을 막나
4. 키가 새거나 노트북이 털린 뒤 개발자가 실제로 어디서 막히나 (README 첫 문단의 근거)
5. "털린 곳 기준 바꿀 키 목록"을 이미 주된 기능으로 내세운 도구가 있나 (반례)
6. 그림을 다시 만들 수 있게(스크립트로) 찍을 수 있나, 무엇을 고쳐야 하나

## 2. 질문별 답
1. **문제 한 줄 + 바로 쓸 명령 또는 실제 화면**이 공통. dotenvx는 첫 화면에 `npm install`과 3줄 예시, Infisical은 `<picture>` 로고와 화면 캡처, sops는 GIF, fnox는 명령 하나와 실제 설정. trufflehog은 영업 블록이 설치를 밀어낸다(반면교사). — 근거: 저장소 7곳 README와 GitHub API(아래 표). 확신 **높음**(직접 열람).
2. **상대 경로 + `<picture>`와 `<source media="(prefers-color-scheme: dark)">`, `<img>` 대체.** `#gh-dark-mode-only` 조각은 폐기 예정으로 문서에서 사라졌다. — GitHub Docs "Basic writing and formatting syntax"(소스 2026-07-08 변경), GitHub changelog 2022-08-15, GitHub Blog 2025-04-18, 2024-06 보관본. 확신 **높음**.
3. **Show HN**: 직접 만든 것, 가입 없이 써 볼 수 있어야 하고(웹 데모가 맞음), 랜딩 페이지·가입 페이지는 안 됨, 작은 기능 갱신은 안 됨, 지인에게 추천 부탁 금지. **r/selfhosted**: 3개월 안 된 프로젝트는 주간 "New Project Megathread"에, AI 관여 공개 — 미러 요약만, 확인 못 함. **r/programming**: 확인 못 함. — Show HN 확신 **높음**, Reddit **낮음**.
4. **바꿨는데 재배포를 못 하거나 잊어 옛 키가 계속 쓰임**, **악용은 나중에 청구서로 알게 됨**, **오래된 .env가 수년 뒤에도 살아 있음**, **"털렸는데 어떤 키가 있었는지 모름"**. — HN Railway "Security Disclosure"(2026-10-21) 댓글 여럿, HN 사례 2건(2026-10-30, 2026-08-19, 각각 사례 1건). 지난 리서치(2026-12-05 체크리스트)의 결론("재배포"와 "대시보드만 믿기")과 같다. 확신 **중간**(한 스레드에 몰림, Reddit 없음).
5. **있다, 다만 회사용·스캔 방식.** GitGuardian Developer Endpoint Protection(2026-07-30)이 "털린 노트북에 뭐가 있었나"를 기기를 스캔해 답한다. StepSecurity Dev Machine Guard(2026-08-25)는 자격증명 위치 목록. 1Password Developer Watchtower(2026-11-05)는 .env를 찾아 가져오기까지, 바꿀 목록은 아님. **1인 개발자용·적어 둔 기록 기반·오픈소스는 찾지 못함** (검색어: "which secrets to rotate after laptop compromised", "GitGuardian blast radius remediation", "1Password Watchtower developer API keys rotate", "open source CLI rotation checklist per machine"). 확신 **중간**.
6. **된다.** e2e 도우미로 금고를 만들고 가짜 키를 넣어 사고 모드를 찍으면 라이트·다크 각 약 46KB PNG(1280×720). 고칠 것: 넣기 토스트가 그림에 남음, 오른쪽 절반이 빈 칸, 기기 이름이 OS에 따라 "이 PC (Windows)"로 바뀜, 화면이 한국어(영어 README에는 영어 화면이 맞음). — 직접 실행, 확신 **높음**.

## 3. 출처 표
| 종류 | 제목 | 주소 | 날짜 | 확인한 것 |
|---|---|---|---|---|
| 저장소 | gitleaks/gitleaks | https://github.com/gitleaks/gitleaks | 마지막 커밋 2026-10-23, 릴리스 v8.30.1 2026-03-21, MIT, ★31.5k | 첫 화면: 상태 경고 + 실제 CLI 출력. 배울 점: 상태를 먼저 밝힌다. 보안 패치만 하는 상태 |
| 저장소 | trufflesecurity/trufflehog | https://github.com/trufflesecurity/trufflehog | 2026-12-04, v3.100.1 2026-11-23, AGPL-3.0, ★29.9k | 문제 한 줄 태그라인, 영업 블록이 설치를 밀어냄 |
| 저장소 | dotenvx/dotenvx | https://github.com/dotenvx/dotenvx | 2026-12-04, v2.38.2 2026-10-20, BSD-3, ★5.9k | 설치 명령과 최소 예시가 첫 화면 |
| 저장소 | Infisical/infisical | https://github.com/Infisical/infisical | 2026-12-04, v0.167.22 2026-12-04, MIT 배지, ★31.2k | `<picture>` 라이트·다크, 글보다 화면 먼저 |
| 저장소 | getsops/sops | https://github.com/getsops/sops | 2026-11-30, v3.13.3 2026-07-23, MPL-2.0, ★24.0k | 두 문장 정의 + GIF |
| 저장소 | jdx/fnox | https://github.com/jdx/fnox | 2026-12-04, v1.51.0 2026-12-02, MIT, ★2.45k | 명령 하나 + 실제 설정, 그림 없음 |
| 저장소 | forest6511/secretctl | https://github.com/forest6511/secretctl | 2026-01-22, v0.8.8, Apache-2.0, ★12 | "Stop pasting API keys into AI chat" 문제 먼저. 견인 적음 |
| 공식 문서 | Basic writing and formatting syntax | https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax | 소스 2026-07-08 | 상대 경로, `<picture>` 지원 |
| 공식 문서 | About READMEs | https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes | 날짜 없음 | 상대 링크 해석 |
| 공식 변경 기록 | Theme context for images GA | https://github.blog/changelog/2022-08-15-specify-theme-context-for-images-in-markdown-ga/ | 2022-08-15 | `<picture>` 방식 |
| 공식 블로그 | Images for dark/light mode | https://github.blog/developer-skills/github/how-to-make-your-images-in-markdown-on-github-adjust-for-dark-mode-and-light-mode/ | 2025-04-18 | 마크업 |
| 공식 규칙 | Show HN | https://news.ycombinator.com/showhn.html | 날짜 없음 | 전체 |
| 커뮤니티 | HN Railway "Security Disclosure" | https://news.ycombinator.com/item?id=50188228 | 2026-10-21 | 댓글 약 20개 |
| 커뮤니티 | HN 댓글 50299110, 49354881 | https://news.ycombinator.com/item?id=50299110 | 2026-10-30 / 2026-08-19 | 각 사례 1건 |
| 커뮤니티 | GeekNews 27026 | https://news.hada.io/topic?id=27026 | 2026-02-26 | 폐기하면 고객이 깨질까 걱정. 6개월 밖 |
| 업체 | GitGuardian blast radius | https://blog.gitguardian.com/blast-radius-laptop-compromise | 2026-07-30 | 회사용 기기 스캔 |
| 업체 | StepSecurity Dev Machine Guard | https://www.stepsecurity.io/blog/dev-machine-guard-now-inventories-where-developer-credentials-live | 2026-08-25 | 위치 목록, 값 저장 안 함 |
| 업체 | 1Password developer guide | https://1password.com/blog/developer-guide-to-exposed-credentials | 2026-11-05 | .env 찾아 가져오기 |
| 블로그 | GitHub secret protection | https://github.blog/ai-and-ml/github-copilot/secret-protection-must-scale-with-software/ | 2026-10-07 | 수동 폐기 평균 약 40일 주장(방법 미공개) |
| 논문 | How Bad Can It Git? (NDSS 2019) | https://www.ndss-symposium.org/ndss-paper/how-bad-can-it-git-characterizing-secret-leakage-in-public-github-repositories/ | 2019 | 초록만. 공개 저장소 10만+ 곳에서 유출, 키 형식 11종 한정 |
| 논문 | Pushed by Accident (USENIX Sec 2023) | https://arxiv.org/abs/2211.06213 | 2022 사전공개 | 초록만. 개발자 109명 설문+14명 인터뷰, 30.3% 유출 경험, 대응·위험 판단이 어려움. 자기 보고·작은 표본 |
| 논문 | It Should Be Easy but… (CCS 2025) | https://arxiv.org/abs/2509.09036 | 2025-09-10 | 초록만. 21명 실험, 문서가 부족하면 정리 실패. 표본이 좁다고 밝힘 |
| 논문 | Credentials leaked by LLM agent skills (ASE 2026) | https://arxiv.org/abs/2604.03070 | 2026-04-03 | 초록만. 스킬 17,022개 중 520개, 지워도 포크 50+곳에 남음 |
| 논문 | Mind your key (사전 공개본) | https://arxiv.org/abs/2606.12212 | 2026-06-10 | 초록만. iOS 앱 444개 중 282개 LLM 키 노출, 3개월 뒤 28%만 고침 |
| 규칙 | r/selfhosted, r/programming | reddit.com/r/selfhosted/wiki/rules 등 | — | 확인 못 함(자동 요청 차단) |

## 4. 반례 검사
- **이미 같은 일을 하는 도구**: 회사용 스캔 도구(GitGuardian, StepSecurity)는 있다. 1인 개발자용·적어 둔 기록 기반은 찾지 못함(검색어 위 2-5). → README는 "스캔하지 않는다, 적어 둔 것(과 자동으로 적힌 것)만 안다"를 숨기지 않고 차이로 쓴다.
- **더 단순한 방법**: 지금 README에도 사고 모드 한 줄이 있다. 첫 문단만 바꾸는 것으로 충분할 수 있다 → 전면 재작성 대신 첫 화면(제목·첫 문단·그림)과 "Why" 순서만 바꾼다. 설치 명령은 그대로 둔다(dotenvx처럼 첫 화면에).
- **문제 먼저 README가 더 낫다는 근거**: 찾지 못함 (검색어: "README structure stars problem statement vs feature list", "A/B test problem-first headline vs feature list developer tools", "README images GIF effect stars"). 상관 연구만 있음(Liu 2022, JSS 2023, 검색 요약만). → 효과를 주장하지 않는다. 방향 문서(STRATEGY 16)의 결정을 따르는 것이지 근거로 증명된 것은 아님을 기록.

## 5. 직접 확인한 것
- `.loop/research/experiments/incident-shot.spec.ts`: e2e 도우미로 금고 생성 → 가짜 키 3개 넣기(이 기기 체크) → 사고 모드 → 첫 기기 선택 → 캡처. 2개 통과(11.8초), `experiments/shots/incident-{light,dark}.png` 각 약 46KB. 그림 확인: 토스트 남음, 오른쪽 빈 칸, 기기 이름 "이 PC (Windows)", 한국어.
- GitHub `<picture>` 렌더링은 푸시 후 github.com에서만 확인 가능 → 이번엔 직접 확인 못 함(loop 브랜치 푸시 후 VERIFY에서 브랜치 페이지로 확인).

## 6. 계획에서 바뀌는 것
- 데모 그림 작업: 스크립트는 `apps/web/scripts/`의 독립 스크립트가 아니라 **e2e 도우미를 쓰는 Playwright 파일**로(이미 동작 확인). 기기 이름을 고정값("MacBook")으로 바꾼 뒤 찍고, 토스트가 사라진 뒤, 목록 쪽만 잘라(clip) 찍는다. **영어 화면(README.md)과 한국어 화면(README.ko.md)** 각각 라이트·다크 → `<picture>`.
- README 작업: 전면 재작성이 아니라 첫 화면과 "Why" 순서. 설치 명령은 첫 화면에 남김. "스캔하지 않고 적어 둔 곳만 안다"를 첫 화면 가까이에.
- LAUNCH 작업: Show HN은 웹 데모로 가입 없이 써 볼 수 있음을 앞에. r/selfhosted는 메가스레드 규칙 가능성을 "올리기 전 확인할 것"에 적는다(확인 못 함).

## 7. 확인 못 한 것
- Reddit 두 곳의 규칙 원문(자동 요청 차단).
- 논문 본문(전부 초록만).
- `<picture>`가 이 저장소 README에서 실제로 바뀌는지(푸시 후 확인 예정).
- 문제 먼저 README의 효과(근거 찾지 못함).
