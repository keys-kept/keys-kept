// 16-4 실험: 홈 폴더를 깊이 제한으로 걸으며 .env* 파일 이름만 센다. 파일 내용은 읽지 않는다.
import { opendir, stat } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';
const SKIP = new Set(['node_modules', '.git', 'AppData', 'Library', '.cache', '.npm', '.pnpm-store', '.cargo', '.rustup', 'Application Data']);
const maxDepth = Number(process.argv[2] ?? 4);
const t0 = performance.now();
let dirs = 0, envs = [], errors = {}, links = 0;
async function walk(dir, depth) {
  let d;
  try { d = await opendir(dir); } catch (e) { errors[e.code] = (errors[e.code] ?? 0) + 1; return; }
  dirs++;
  for await (const ent of d) {
    if (ent.isSymbolicLink()) { links++; continue; }
    if (ent.isDirectory()) { if (depth < maxDepth && !SKIP.has(ent.name)) await walk(join(dir, ent.name), depth + 1); }
    else if (ent.isFile() && /^\.env(\..+)?$/.test(ent.name) && !ent.name.endsWith('.age')) envs.push(join(dir, ent.name));
  }
}
await walk(homedir(), 0);
const hist = [join(homedir(), 'AppData/Roaming/Microsoft/Windows/PowerShell/PSReadLine/ConsoleHost_history.txt'), join(homedir(), '.bash_history'), join(homedir(), '.zsh_history')];
const histOk = await Promise.all(hist.map((p) => stat(p).then((s) => `${p.replace(homedir(), '~')} ${s.size}B`, () => `${p.replace(homedir(), '~')} 없음`)));
console.log({ maxDepth, ms: Math.round(performance.now() - t0), dirs, envFiles: envs.length, sampleNames: [...new Set(envs.map((p) => p.split(/[\/]/).pop()))], symlinksSkipped: links, errors });
console.log(histOk.join('\n'));
