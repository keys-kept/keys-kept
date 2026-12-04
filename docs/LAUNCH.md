# 알릴 글 초안

올리는 것은 사람이 한다(계정이 필요하고, 댓글에 답해야 한다). 올리기 전에 확인할 것:
- [ ] `npm view keys-kept version`이 나온다 (npm 배포)
- [ ] 웹 데모 링크가 열린다 (GitHub Pages)
- [x] 저장소 이름을 `keys-kept`로 바꿨다 (2026-11-26, 주소 반영함)
- [x] README 첫 화면에 사고 모드 그림(라이트·다크)이 GitHub에서 보인다 (2026-12-05, loop 브랜치에서 확인. main에 들어간 뒤 다시 본다)
- [ ] r/selfhosted 규칙을 직접 읽는다. 3개월 안 된 프로젝트는 주간 "New Project Megathread"에만, AI 관여 공개가 필요하다는 요약이 있다(원문 확인 못 함, `.loop/research/2026-12-05-incident-readme.md`)

원칙: 얼굴은 사고 모드("털렸을 때 뭘 바꿔야 하는지"), MCP는 들어오는 입구(`docs/STRATEGY.md` 계획 16). 한계(적어 둔 곳만 안다, 외부 보안 검토 없음, MCP가 막지 못하는 것)를 먼저 말한다. "모든 키를 찾아 준다"처럼 읽히는 말은 쓰지 않는다. Show HN은 가입 없이 써 볼 수 있어야 한다(웹 데모 링크를 앞에). 보안 도구는 과장하면 그 지점부터 공격받는다. 하루에 한 곳씩, 댓글에 바로 답할 수 있는 날에 올린다.

---

## 1. Show HN (news.ycombinator.com/submit)

**Title** (80자 이내)
```
Show HN: Keys Kept – after a laptop or key leak, know which keys to rotate
```

**Text**
```
When a laptop gets malware or a key lands in a public repo, the hard part is not rotating one key. It is working out which keys were on that machine, where else each one is used, and remembering to redeploy everything that uses it. I never had that written down anywhere.

Keys Kept is a local-first key ledger (web app, PWA) built around that moment. Pick the device, service or project that leaked, and incident mode lists the keys to rotate, where each is used, and a link to the provider's rotation page. Each key gets four steps: new key, update every place and redeploy, revoke the old one, then make a real request with the old key to confirm it is rejected. The checklist downloads as Markdown without any key values, so you can work through it from another device.

It only knows what is recorded. It does not scan your machine. To keep the record from going stale, importing a .env or writing key files to a linked code folder adds the current device automatically. Keys with no recorded place are listed as "unknown" instead of being skipped.

Other parts:
- Keys are encrypted on the device (libsodium, Argon2id; no custom crypto) and sync as ciphertext to your own Google Drive or a folder. Backups and key files are standard age files.
- It recognises pasted keys (provider, live vs test) and flags secrets under browser-exposed names like NEXT_PUBLIC_.
- keys-kept, an MIT npm package with an MCP server, lets Claude Code and other AI tools run commands with keys injected by name. Values never enter the conversation, and printed values come back as [NAME hidden].

Limits: no external security review yet. Incident mode is only as good as the record. Output masking matches exact strings only, and a command you allow can still send a value somewhere. SECURITY.md has the threat model.

Try it in the browser, no signup (data stays in your browser): https://keys-kept.github.io/keys-kept/
Repo: https://github.com/keys-kept/keys-kept

I'd like to hear how you handled the last leak you had, and what this would have missed.
```

---

## 2. Reddit

### r/ClaudeAI (또는 r/vibecoding, r/cursor)
**Title**
```
I stopped pasting API keys into Claude Code: an MCP server that gives it key names, not values
```
**Body**
```
Every time Claude Code needed a Stripe or OpenAI key, I pasted it into the chat. That puts the key in the transcript, and sometimes it ended up in a file.

So I built keys-kept (MIT): an MCP server + Claude Code plugin.
- list_keys: Claude sees names only
- run_with_keys: runs `npm test` etc. with the keys injected; any value in the output is replaced by [NAME hidden]
- request_key: when a key is missing, it tells you to add it in the app, not in chat
- .vault.yml picks the environment per git branch and can turn AI access off for a project

/plugin marketplace add keys-kept/keys-kept
/plugin install keys-kept@keys-kept

The keys live in an encrypted, local-first ledger app (AGPL). Its main job is the bad day: pick the laptop or service that leaked and it lists the keys to rotate and where each is used. Writing key files for a project records this machine automatically, so the list stays current. It only knows what is recorded; it does not scan your disk.

Not externally audited yet, and it can't stop a command you approve from sending a value somewhere. Feedback welcome, especially on what would make you trust it.

Repo: https://github.com/keys-kept/keys-kept
```

### r/selfhosted (앱 중심)
**Title**
```
Keys Kept: a local-first, encrypted key ledger that tells you which keys to rotate after a laptop or key leak
```
본문은 Show HN 글의 첫 세 단락과 "Limits" 단락을 쓴다. MCP는 한 줄로만. 올리기 전에 위 체크리스트의 r/selfhosted 규칙을 확인한다(새 프로젝트는 메가스레드일 수 있다).

---

## 3. GeekNews (news.hada.io/write)

**제목**
```
Keys Kept - 노트북이 털리거나 키가 샜을 때 바꿀 키를 알려 주는 키 장부
```
**본문**
```
노트북에 악성코드가 들거나 키가 공개 저장소에 올라갔을 때, 어려운 건 키 하나를 바꾸는 일이 아니었습니다. 그 기기에 어떤 키가 있었는지, 그 키가 또 어디에 쓰이는지, 바꾼 뒤 재배포까지 했는지를 알 수 없었습니다. 그걸 적어 두는 곳을 만들었습니다.

- 사고 모드: 털린 기기·서비스·프로젝트를 고르면 바꿀 키, 키마다 쓰이는 곳, 서비스별 재발급 페이지가 나옵니다. 키마다 새 키 → 쓰는 곳 갱신·재배포 → 옛 키 폐기 → 옛 키로 실제 요청을 보내 거부되는지 확인. 체크리스트는 키 값 없이 마크다운으로 내려받아 다른 기기에서 볼 수 있습니다.
- 기기를 뒤지지 않습니다. 적어 둔 곳만 압니다. 대신 .env를 넣거나 코드 폴더에 키 파일을 쓰면 이 기기를 자동으로 적고, 쓰이는 곳이 빈 키는 "모름"으로 따로 보여 줍니다.
- 기기에서 암호화하고(libsodium, Argon2id), 암호문만 내 Google Drive나 폴더로 동기화합니다. 백업과 키 파일은 표준 age 형식이라 이 프로젝트 없이 age -d로 열립니다.
- AI 코딩 도구용 MCP 서버(npm keys-kept, MIT): AI는 키 이름만 받고, 값은 명령을 실행할 때 환경변수로만 들어갑니다. 출력에 찍힌 값은 가립니다.

한계: 외부 보안 검토는 아직 받지 못했습니다. 사고 모드는 적어 둔 만큼만 압니다. 출력 가리기는 값과 똑같은 글자만 잡고, 허락한 명령이 값을 다른 곳으로 보내는 것은 막지 못합니다.

웹에서 가입 없이 써 보기: https://keys-kept.github.io/keys-kept/
저장소: https://github.com/keys-kept/keys-kept
```

---

## 4. 목록에 올리기

### awesome-mcp-servers (github.com/punkpeye/awesome-mcp-servers)
"Security" 분류에 한 줄 PR. 저장소의 CONTRIBUTING 형식(언어·범위 아이콘)을 먼저 확인하고 맞춘다.
```
- [keys-kept/keys-kept](https://github.com/keys-kept/keys-kept/tree/main/packages/env) 📇 🏠 - Lets AI coding tools use API keys from an encrypted local vault by name only; values are injected as env vars and masked in output.
```

### 공식 MCP 레지스트리
`docs/RELEASING.md`의 6단계 (`mcp-publisher publish`). npm 배포 뒤에.

---

## 올린 뒤
- 첫 두 시간은 댓글에 답한다. 보안 질문에는 SECURITY.md의 해당 줄을 링크한다.
- 나온 지적은 이슈로 만들고, 고친 것은 CHANGELOG에 적는다.
- 같은 글을 여러 곳에 같은 날 올리지 않는다.
