#!/usr/bin/env node
// vault-scan [--file .env.age] [파일…]
// vault-scan --home : 홈의 셸 기록·셸 시작 파일·.env*에 금고의 값이 평문으로 남았는지 (계획 16-4). 출력은 `파일:줄 이름`뿐.
// 커밋하려는 파일에 금고의 "실제 값"이 들어 있으면 이름과 위치를 알리고 1로 끝난다. 값은 찍지 않는다.
// 파일을 주지 않으면 git에 올린(staged) 파일을 본다. .git/hooks/pre-commit 에서 부르면 커밋을 막는다.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { relative, sep } from 'node:path';
import { readEnv } from '../src/index.mjs';
import { findLeaks, homeScanTargets, resolveEnvFile } from '../src/flow.mjs';

const all = process.argv.slice(2);
const home = all.includes('--home');
const argv = all.filter((a) => a !== '--home');
const at = argv.indexOf('--file');
const { file } = resolveEnvFile({ file: at >= 0 ? argv[at + 1] : undefined });
const given = at < 0 ? argv : argv.filter((a, i) => i !== at && i !== at + 1);
// 파일을 직접 줬으면 그 파일을, 아니면 git에 올린(staged) 내용을 본다.
// 올린 내용은 작업 폴더의 파일이 아니라 `git show :경로`로 읽는다: 올린 뒤에 파일을 고쳤어도 커밋될 것을 본다.
// `-z`로 받아야 한글 같은 파일 이름이 따옴표와 숫자로 바뀌지 않는다. 경로는 저장소 맨 위 기준이다.
let staged = null;
if (!home && given.length === 0) {
  try {
    staged = execFileSync('git', ['diff', '--cached', '--name-only', '-z', '--diff-filter=ACM'], { encoding: 'utf8' }).split('\0').filter(Boolean);
  } catch {
    console.error('scan: not a git repository. Pass the files to check.');
    process.exit(2);
  }
}
const files = staged ?? given;
const readTarget = (f) => (staged ? execFileSync('git', ['show', `:${f}`], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }) : readFileSync(f, 'utf8'));

let entries;
try {
  entries = await readEnv(file);
} catch (e) {
  console.error(`vault-scan: ${e instanceof Error ? e.message : e}`);
  process.exit(2);
}

let found = 0;
if (home) {
  const root = homedir();
  const { files: targets, skipped } = await homeScanTargets(root);
  let unreadable = skipped;
  let checked = 0;
  for (const { path } of targets) {
    let text;
    try {
      text = readFileSync(path, 'utf8');
    } catch {
      unreadable++; // 홈에서는 못 읽는 파일이 흔하다: 멈추지 않고 센다
      continue;
    }
    checked++;
    // 사람이 읽고 복사하는 경로라 OS와 무관하게 / 로 찍는다(PowerShell·cmd·Node 모두 / 경로를 받는다)
    const shown = ['~', ...relative(root, path).split(sep)].join('/');
    for (const leak of findLeaks(text, entries)) {
      found++;
      console.error(`${shown}:${leak.line}  ${leak.name}  (its value is on this line)`);
    }
  }
  // 무엇을 봤는지, 무엇은 못 찾는지 숨기지 않는다 ("모든 키를 찾는다"로 읽히지 않게)
  console.error(`scan: checked ${checked} file(s) on this machine: shell history, shell start files (.bashrc, .zshrc, .profile, .bash_profile) and .env* up to 3 folders deep under ~.`);
  console.error('scan: it looks for only values that are in the vault. Keys that are not in the vault, and files elsewhere, are not checked.');
  if (unreadable) console.error(`scan: skipped ${unreadable} file(s) or folder(s) that could not be read.`);
  if (found) {
    console.error(`
scan: ${found} place(s) on this machine hold a value from the vault in plain text. Remove the line (and rotate the key if the machine may be compromised).`);
    process.exit(1);
  }
  process.exit(0);
}
for (const f of files) {
  let text;
  try {
    text = readTarget(f);
  } catch (e) {
    // 못 읽은 파일을 "깨끗함"으로 넘기지 않는다
    console.error(`scan: could not read ${f}: ${e instanceof Error ? e.message.split('\n')[0] : e}`);
    process.exit(2);
  }
  for (const leak of findLeaks(text, entries)) {
    found++;
    console.error(`${f}:${leak.line}  ${leak.name}  (its value is on this line)`);
  }
}
if (found) {
  console.error(`\nscan: ${found} place(s) contain a value from the vault. Once committed, it stays in history. Remove the value and read it from an environment variable.`);
  process.exit(1);
}
