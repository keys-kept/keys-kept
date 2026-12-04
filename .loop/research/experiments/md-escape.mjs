// 실험 (2026-12-05): 사용자가 정한 글자(키 이름, 프로젝트 이름)를 마크다운에 넣을 때
// "ASCII 구두점 전부 앞에 \ 붙이기 + 줄바꿈을 공백으로"면 링크·그림·HTML·제목·목록이 생기지 않는가.
// CommonMark 참조 구현(commonmark 0.31.2)과 GitHub식 확장(micromark 4 + micromark-extension-gfm 3)으로 그려 본다.
import { Parser, HtmlRenderer } from 'commonmark';
import { micromark } from 'micromark';
import { gfm, gfmHtml } from 'micromark-extension-gfm';

const escapeMd = (s) => s.replace(/\r?\n|\r/g, ' ').replace(/[!-\/:-@\[-`{-~]/g, '\\$&');

const attacks = [
  '[click](https://evil.example)',
  '![x](https://evil.example/p.png)',
  '<img src=x onerror=alert(1)>',
  '<https://evil.example>',
  '# HEADING',
  '1. list',
  '- item',
  '*bold* _it_ ~~del~~',
  '`code`',
  'a\\b',
  '&amp; &#60;',
  'www.evil.example',
  'https://evil.example/x',
  'line1\n# line2',
  '| a | b |',
  'OPENAI_API_KEY',
];

const cm = (md) => new HtmlRenderer({ safe: false }).render(new Parser().parse(md)).trim();
const gh = (md) => micromark(md, { allowDangerousHtml: true, extensions: [gfm()], htmlExtensions: [gfmHtml()] }).trim();
// 진짜 태그만 본다. 글자로 바뀐 &lt;img ... onerror=&gt; 는 안전하다
const bad = /<(a|img|h\d|ol|ul|li|em|strong|del|code|table)\b|<\/?script/i;
const innerOf = (html) => html.replace(/^<ul>\s*<li>/, '').replace(/<\/li>\s*<\/ul>$/, '');

// 대조군: 이스케이프 없이 넣으면 실제로 태그가 생기는지 (실험이 의미 있는지 확인)
let controlHits = 0;
for (const a of attacks) if (bad.test(innerOf(gh(`- ${a.replace(/\n/g, ' ')} (shop · prod)`)))) controlHits++;
console.log(`control (no escaping, gfm): ${controlHits}/${attacks.length} inputs produce tags\n`);

let fails = 0;
for (const a of attacks) {
  const md = `- ${escapeMd(a)} (shop · prod)`;
  for (const [who, html] of Object.entries({ commonmark: cm(md), gfm: gh(md) })) {
    const inner = innerOf(html);
    const ok = !bad.test(inner);
    if (!ok) fails++;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${who.padEnd(10)} ${JSON.stringify(a).padEnd(34)} -> ${inner}`);
  }
}
console.log(fails ? `\n${fails} FAIL` : '\nall ok');
