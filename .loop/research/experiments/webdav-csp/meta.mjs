// 실험: 배포 빌드처럼 <meta> CSP가 connect-src를 막고 있을 때, 페이지 스크립트가 나중에
// (1) 더 넓은 <meta> CSP를 하나 더 넣거나 (2) 기존 <meta>의 content를 바꾸면 다른 주소로 fetch가 되는가?
// 된다면 "사용자가 고른 WebDAV 주소를 실행 중에 허용"이 가능하다. 안 되면 빌드 때 정하거나 넓게 열어야 한다.
// 실행: node .loop/research/experiments/webdav-csp/meta.mjs  (apps/web의 Playwright와 설치된 Chrome 사용)
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';

const require = createRequire(new URL('../../../../apps/web/package.json', import.meta.url));
const { chromium } = require('@playwright/test');

const listen = (handler) =>
  new Promise((res) => {
    const s = createServer(handler).listen(0, '127.0.0.1', () => res(s));
  });

// 바깥 서버(WebDAV 서버 흉내): CORS는 열어 둔다 → 막힌다면 CSP 때문
const target = await listen((req, res) => {
  res.writeHead(200, { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'text/plain' });
  res.end('ok');
});
const T = `http://127.0.0.1:${target.address().port}`;

const page = (mode) => `<!doctype html><html><head><meta charset="UTF-8" />
<meta id="csp" http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; connect-src 'self'" />
</head><body><script>
  const mode = ${JSON.stringify(mode)};
  if (mode === 'add-meta') {
    const m = document.createElement('meta');
    m.httpEquiv = 'Content-Security-Policy';
    m.content = "connect-src 'self' ${T}";
    document.head.appendChild(m);
  } else if (mode === 'edit-meta') {
    document.getElementById('csp').content = "default-src 'none'; script-src 'unsafe-inline'; connect-src 'self' ${T}";
  } else if (mode === 'remove-meta') {
    document.getElementById('csp').remove();
  }
  fetch('${T}/x').then(r => r.text()).then(t => { window.result = 'fetched:' + t; }, e => { window.result = 'blocked:' + e.name; });
</script></body></html>`;

const app = await listen((req, res) => {
  const mode = new URL(req.url, 'http://x').searchParams.get('mode') ?? 'none';
  res.writeHead(200, { 'Content-Type': 'text/html' });
  res.end(page(mode));
});
const A = `http://127.0.0.1:${app.address().port}`;

const browser = await chromium.launch({ channel: 'chrome' });
const out = { date: new Date().toISOString(), chrome: browser.version(), results: {} };
for (const mode of ['none', 'add-meta', 'edit-meta', 'remove-meta']) {
  const p = await browser.newPage();
  const violations = [];
  p.on('console', (m) => m.type() === 'error' && violations.push(m.text().slice(0, 120)));
  await p.goto(`${A}/?mode=${mode}`);
  await p.waitForFunction(() => window.result, null, { timeout: 5000 });
  out.results[mode] = { result: await p.evaluate(() => window.result), consoleErrors: violations };
  await p.close();
}
await browser.close();
target.close();
app.close();
writeFileSync(new URL('./meta-result.json', import.meta.url), JSON.stringify(out, null, 2) + '\n');
console.log(JSON.stringify(out, null, 2));
