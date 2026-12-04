# 리서치: 사고 체크리스트 마크다운 내보내기 (계획 16-2)

조사일 2026-12-05. 바깥 출처 조사는 하위 에이전트가 했고(직접 연 페이지만 적음), 저장소 조사와 직접 실험은 이 루프가 했다.

## 1. 질문
1. 키가 샌 뒤 공식 가이드는 "교체" 말고 무엇을 하라고 하나 (체크리스트에 넣을 항목)
2. 비슷한 일을 하는 저장소는 체크리스트·안내를 어떻게 만드나, 가져다 쓸 수 있나
3. 사람들이 실제로 유출 뒤 무엇을 빠뜨리나 (논문·커뮤니티)
4. 이미 개인용으로 기기·사고별 교체 체크리스트를 만드는 도구가 있나 (반례)
5. 키 이름·프로젝트 이름(사용자가 정한 글자)을 마크다운에 넣을 때 링크·HTML·제목이 생기지 않게 하려면
6. 값이 없는 이름 목록 파일도 민감한가

## 2. 질문별 답
1. **폐기 → 새 키 발급 → 쓰는 곳 전부 갱신(재배포 포함) → 옛 키가 정말 안 되는지 확인 → 그 기간의 제공자 로그 확인 → 기록.** 순서는 갈린다: GitHub·OWASP는 먼저 폐기, Google Cloud·Vercel은 무중단을 위해 새 키 배포 뒤 폐기. 환경변수는 새 배포에만 반영된다(Vercel). 확신 **높음** (공식 문서 4곳 일치: OWASP, GitHub Docs, Google Cloud, Vercel).
2. how-to-rotate(AGPL-3.0, 호환)는 모든 서비스 안내를 "새 키 발급 → 유출 키 교체 → 유출 키 폐기" 3칸으로 쓴다. gitleaks 보고서는 기본으로 **실제 값**을 넣고 사용자가 가리기를 기본으로 해 달라고 요청 중(#2296). ggshield 안내는 2~3줄. 코드는 가져오지 않는다(우리는 짧은 고정 문구면 된다). 확신 **높음**(API 수치) / 교훈은 **중간**.
3. 유출 뒤 폐기는 늦거나 안 된다: 공개 GitHub에서 2주 안에 지운 것은 19%(Meli 2019, 전문), 업체 조사로 31일 뒤 74%가 여전히 유효(Truffle 2024, 업체 블로그). 실제 사고에서 엉뚱한 토큰을 지우고 대시보드만 보고 끝났다고 판단한 사례 1건(Cline 2026-02), 키를 바꿨는데 배포가 옛 값을 계속 쓴 사례 1건(Vercel 커뮤니티 2025-11). 확신 **중간**("폐기가 늦다"는 독립 출처 여럿) / 빠뜨리는 항목은 **낮음**(사례 1건씩).
4. **찾지 못함**: 가장 가까운 것은 1Password Developer Watchtower(기기별 평문 `.env` 목록, 관리자 보고서. 교체 안내·링크·내보내기는 페이지에 없음), Doppler(접근 로그, 팀용), GitGuardian(조직용 사고 흐름). 검색어 5개는 아래 4절. 확신 **중간**.
5. **ASCII 구두점 전부 앞에 `\`, 줄바꿈은 공백으로.** CommonMark 0.31.2 §2.4가 모든 ASCII 구두점의 백슬래시 이스케이프를 보장한다. raw HTML은 통과되므로(§6.6) `<`도 반드시 이스케이프. 코드 스팬 안에서는 이스케이프가 안 먹으므로 사용자 글자를 백틱에 넣는 방식과 섞지 않는다. 직접 실행으로 GFM 맨 URL 자동 링크까지 막히는 것을 확인했다(5절). 확신 **높음**.
6. 이름도 정보다: Vault 공식 문서가 "목록의 키 이름은 정책으로 걸러지지 않으니 이름에 민감한 정보를 넣지 말라"고 한다. 파일 머리에 "어떤 서비스·프로젝트를 쓰는지 드러난다, 올리거나 공유하지 말 것"을 적는다. 확신 **낮음~중간**(공식 근거 1곳).

## 3. 출처 표
| 종류 | 제목 | 주소 | 날짜 | 확인한 것 |
|---|---|---|---|---|
| 저장소 | ledger.ts `compromisedBy`, detect.ts `rotateUrl`, KeyViews.tsx `IncidentView`, util.ts `downloadBytes`, obsidianExport.ts | (저장소) | 2026-12-05 HEAD 4d5402f | 계산·링크·내려받기는 이미 있음. 옵시디언 내보내기도 값을 빼는 원칙(`secret: true`만). 체크리스트 내보내기 시도·되돌림 흔적 없음(git log) |
| 공식 | OWASP Secrets Management Cheat Sheet | https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html | 날짜 없음 | §9.2 폐기→교체→삭제→기록, §2.4 재시작 필요 |
| 공식 | GitHub Docs: Remediating a leaked secret | https://docs.github.com/en/code-security/tutorials/remediate-leaked-secrets/remediating-a-leaked-secret | 날짜 없음 | 폐기가 가장 중요, 쓰는 곳 갱신, 감사 로그 |
| 공식 | Google Cloud: Handling compromised credentials | https://docs.cloud.google.com/docs/security/compromised-credentials | 날짜 없음 | 새 키 배포 → 옛 키 비활성화 후 확인 → 삭제 |
| 공식 | Vercel: Rotating environment variables | https://vercel.com/docs/environment-variables/rotating-secrets | 2026-07-15 | 새 배포에만 반영, 옛 배포가 옛 키를 씀 |
| 공식 | CommonMark spec 0.31.2 | https://spec.commonmark.org/0.31.2/ | 2024-01-28 | §2.4, §2.5, §4.2, §4.3, §6.5, §6.6 |
| 공식 | GFM spec 0.29-gfm | https://github.github.com/gfm/ | 2019-04-06 | §6.9 확장 자동 링크, §6.11 tagfilter |
| 공식 | HashiCorp Vault Policies | https://developer.hashicorp.com/vault/docs/concepts/policies | 날짜 없음 | 키 이름은 목록에서 걸러지지 않음 |
| 깃허브 | trufflesecurity/how-to-rotate | https://github.com/trufflesecurity/how-to-rotate | 마지막 커밋 2026-10-27, 릴리스 없음, AGPL-3.0, ★89 | `content/docs/tutorials/<provider>.md` 3단계 형식. 외부 PR 2년째 미처리(#29~31) |
| 깃허브 | GitGuardian/ggshield | https://github.com/GitGuardian/ggshield | 2026-12-04, v1.57.0(2026-11-24), MIT, ★2,030 | `remediation_steps*.in` 짧은 안내. #1394 암호문 오탐 |
| 깃허브 | gitleaks/gitleaks | https://github.com/gitleaks/gitleaks | 2026-10-23, v8.30.1(2026-03-21), MIT, ★31,549 | `report/finding.go`에 값 필드, #2296 가리기 기본값 요청 |
| 깃허브 | streaak/keyhacks | https://github.com/streaak/keyhacks | 2026-08-07, 라이선스 없음(아이디어만), ★6,407 | 키가 살아 있는지 확인하는 법 모음 → "옛 키가 안 되는지 확인" 항목의 근거 |
| 논문 | How Bad Can It Git? (NDSS) | https://www.ndss-symposium.org/ndss-paper/how-bad-can-it-git-characterizing-secret-leakage-in-public-github-repositories/ | 2019 | 전문. 81%는 2주 뒤에도 안 지움. 한계: 유효성 미검증, GitHub만 |
| 논문 | Pushed by Accident (preprint) | https://arxiv.org/abs/2211.06213 | v3 2026-06-19 | 초록만 읽음. 109명 설문, 30.3% 유출 경험, 위험 판단이 어렵다 |
| 논문 | The File That Contained the Keys Has Been Removed (IEEE S&P) | https://repository.tudelft.nl/record/uuid:c54c9272-7220-448c-a7b8-f82124fea579 | 2025 | 초록만 읽음. 215건 중 95건 해결 |
| 논문 | Keys on Doormats (CCS '26, preprint) | https://arxiv.org/abs/2603.12498 | v3 2026-09-14 | 초록만 읽음. 1,748개 키, 몇 달~몇 년 노출 |
| 논문 | Mind your key (preprint) | https://arxiv.org/abs/2606.12212 | 2026-06 | 초록만 읽음. 3개월 뒤 72%가 여전히 악용 가능 |
| 커뮤니티 | Cline post-mortem | https://cline.bot/blog/post-mortem-unauthorized-cline-cli-npm | 2026-02-24 | 사례 1건: 엉뚱한 토큰 폐기, 대시보드를 믿음 |
| 커뮤니티 | Vercel Community 글 | https://community.vercel.com/t/bug-api-key-migration-issue/28071 | 2025-11-19 | 사례 1건: 재배포해도 옛 값 |
| 커뮤니티 | HN 댓글 | https://news.ycombinator.com/item?id=47268166 | 2026-03-05 | 농담 1건. 근거로 쓰지 않음 |
| 반례 | 1Password Developer Watchtower | https://1password.com/features/developer-watchtower | 날짜 없음 | 기기별 평문 비밀 목록. 교체 체크리스트 없음 |
| 반례 | Doppler Breach remediation | https://www.doppler.com/solutions/use-cases/breach-remediation | 날짜 없음 | 접근 로그, 팀용 |
| 반례 | GitGuardian remediation overview | https://docs.gitguardian.com/public-monitoring/remediate/remediation-overview | 2026-02-22 | 조직용 흐름 |

## 4. 반례 검사
- 이미 해 주는 도구: **찾지 못함** (검색어: `1Password Watchtower developer API keys SSH keys rotate checklist compromised device` / `GitGuardian remediation guidelines per detector "how to remediate" leaked secret checklist` / `Infisical OR Doppler "secret rotation" incident response which secrets were accessed audit log compromised machine token`). 1Password Developer Watchtower가 가장 가깝지만 관리자·조직용이고 교체 안내가 없다.
- 더 단순한 방법: 사용자가 사고 모드 화면을 보며 손으로 옮겨 적거나 인쇄할 수 있다. 하지만 화면은 잠그면 사라지고(잠금 시 메모리 비움), 사고 중에는 다른 기기에서 이 목록을 봐야 하는 경우가 많다(털린 노트북에서 앱을 열기 꺼려짐). 파일은 남는다. → 작업은 유지.
- 실패 사례: 체크리스트 자체가 아니라 "대시보드만 보고 다 했다고 판단"(Cline)과 "재배포 누락"(Vercel)이 실패 원인이었다. → 항목에 "옛 키로 실제로 시험" "재배포"를 넣는다.

## 5. 직접 확인한 것
- `.loop/research/experiments/md-escape.mjs`, 결과 `md-escape.result.txt` (commonmark 0.31.2, micromark 4.0.3 + micromark-extension-gfm 3.0.0, 2026-12-05):
  - 대조군(이스케이프 없음, GFM): 16개 입력 중 11개가 실제 태그(링크·그림·HTML·제목·목록·강조·코드·자동 링크)를 만든다.
  - "ASCII 구두점 전부 `\` + 줄바꿈 → 공백": CommonMark·GFM 둘 다 16개 모두 태그를 만들지 않는다. GFM 맨 URL(`www.evil.example`, `https://evil.example/x`)도 링크가 되지 않는다(하위 에이전트가 못 한 확인).
- 직접 확인 못 함: 실제 github.com 렌더링(로그인·업로드가 필요하고 저장소 밖 게시라 하지 않음).

## 6. 계획에서 바뀌는 것
- 키마다 한 줄이 아니라 하위 단계 3~4개: 새 키 발급 → 쓰는 곳 갱신·재배포 → 옛 키 폐기 → 옛 키로 실제 시험(대시보드만 믿지 않기). 서비스 재발급 링크는 우리 고정 목록(detect.ts)에서만 나오므로 그대로 쓴다.
- 파일 머리: 무엇을 기준으로 뽑았는지, "적어 둔 것만 안다" 한계, "이 파일은 어떤 서비스·프로젝트를 쓰는지 드러낸다", 공통 단계(악용 흔적이 보이면 먼저 폐기, 제공자 로그 확인).
- "모름"(쓰이는 곳을 안 적은 키)도 파일에 따로 싣는다: 화면과 같은 원칙("모른다를 안전하다로 넘기지 않는다").
- 사용자 글자 이스케이프 함수는 core에 두고 테스트에 대조군 입력을 그대로 쓴다.

## 7. 확인 못 한 것
- AWS re:Post 문서 2개(403), AWS 보안 블로그 본문.
- 논문 2~5의 전문과 저자가 밝힌 한계(초록만 읽음). Pushed by Accident의 학회 게재 여부.
- Bitwarden Secrets Manager, Infisical 문서(열지 않음). Stack Overflow(검색 안 함).
- 개인 개발자가 "CI·다른 기기·셸 기록을 빠뜨렸다"고 쓴 최근 글(찾지 못함).
