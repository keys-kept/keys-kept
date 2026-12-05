// 실험: index.ts를 실제로 불러와 런타임 export 중 /(Backend|Fs)$/ 이름을 모으고 SPEC.md와 대조한다.
// 타입(SyncBackend, FolderFs)은 런타임에 없으므로 클래스만 남는지 본다.
import { readFileSync } from 'node:fs';
import { it } from 'vitest';
import * as core from '../../../../packages/core/src/index';

it('runtime names', () => {
  const spec = readFileSync(new URL('../../../../docs/SPEC.md', import.meta.url), 'utf8');
  const names = Object.keys(core).filter((n) => /(Backend|Fs)$/.test(n)).sort();
  console.log(JSON.stringify(names.map((n) => ({ n, inSpec: spec.includes(n) }))));
});
