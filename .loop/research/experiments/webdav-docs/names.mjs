// 문서에 적힌 백틱 이름이 core의 export와 맞는지, 이름마다 어느 문서가 말하는지 센다.
import { readFileSync } from 'node:fs';
const index = readFileSync('packages/core/src/index.ts', 'utf8');
const exported = new Set([...index.matchAll(/export (?:type )?\{([^}]*)\}/g)].flatMap((m) => m[1].split(',').map((s) => s.replace(/type /, '').trim().split(/\s+as\s+/).pop())).filter(Boolean));
const docs = ['docs/SPEC.md', 'docs/ROADMAP.md', 'docs/DATA-MODEL.md', 'docs/STRATEGY.md', 'CLAUDE.md', 'packages/core/src/sync/SyncBackend.ts'];
const names = ['SyncBackend', 'MemoryBackend', 'DriveBackend', 'FolderBackend', 'SupabaseBackend', 'WebDavFs', 'FolderFs', 'MemoryFolderFs'];
const out = {};
for (const n of names) out[n] = { exported: exported.has(n), mentionedIn: docs.filter((d) => readFileSync(d, 'utf8').includes(n)) };
console.log(JSON.stringify(out, null, 1));
