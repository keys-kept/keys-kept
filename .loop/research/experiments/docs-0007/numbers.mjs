// 0007 SQL의 상한 숫자를 뽑아, 각 문서가 0007과 그 숫자를 적는지 본다.
import { readFileSync } from 'node:fs';
const sql = readFileSync('supabase/migrations/0007_keys_devices_size.sql', 'utf8');
const nums = [...new Set([...sql.matchAll(/<=\s*(\d+)/g)].map((m) => m[1]))];
const docs = ['docs/DATA-MODEL.md', 'docs/ROADMAP.md', 'CHANGELOG.md', 'CLAUDE.md'];
const out = { nums, docs: {} };
for (const d of docs) {
  const t = readFileSync(d, 'utf8');
  out.docs[d] = { names0007: t.includes('0007'), numbers: Object.fromEntries(nums.map((n) => [n, t.includes(n)])) };
}
console.log(JSON.stringify(out, null, 2));
