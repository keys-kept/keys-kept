// 실험: 마이그레이션 파일마다 어느 문서에 파일 이름(또는 번호)이 나오는가. 저장소 루트에서 node로 실행.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
const files = readdirSync('supabase/migrations').filter((f) => f.endsWith('.sql')).sort();
const docs = ['docs/ROADMAP.md', 'CLAUDE.md', 'docs/DATA-MODEL.md', 'CHANGELOG.md', 'docs/SECURITY.md', 'docs/SPEC.md'];
const text = Object.fromEntries(docs.map((d) => [d, readFileSync(d, 'utf8')]));
const out = files.map((f) => ({ file: f, byName: docs.filter((d) => text[d].includes(f)), byNumber: docs.filter((d) => text[d].includes(f.slice(0, 4))) }));
writeFileSync(new URL('./mentions.json', import.meta.url), JSON.stringify(out, null, 1));
for (const o of out) console.log(o.file, '| name:', o.byName.join(',') || '-', '| number:', o.byNumber.join(',') || '-');
