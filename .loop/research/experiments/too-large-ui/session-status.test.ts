// 실험: 크기 초과 항목이 있을 때 세션이 내보내는 상태. 돌리기: packages/core/src/ 에 복사 후 vitest run (결과는 result.json)
import { beforeAll, expect, it } from 'vitest';
import { ready } from './crypto/sodium';
import { LocalStore } from './store/LocalStore';
import { MemoryBackend } from './sync/MemoryBackend';
import { VaultSession } from './session/VaultSession';
import { fastKdfParams } from './test/params';
beforeAll(ready);
it('exp', async () => {
  const backend = new MemoryBackend();
  const store = new LocalStore(`x-${Math.random()}`);
  const s = new VaultSession({ store, backend, deviceId: 'pc', deviceName: 'PC', kdfParams: fastKdfParams });
  await s.setup('pw');
  await s.sync();
  backend.maxItemBytes = 2000;
  const small = await s.save({ title: '작은 키', body: 'x' });
  const big = await s.save({ title: '큰 메모', body: 'y'.repeat(5000) });
  const r = await s.sync();
  (await import('node:fs')).writeFileSync('../../.loop/research/experiments/too-large-ui/result.json', JSON.stringify({ tooLarge: r.tooLarge, bigId: big.id === r.tooLarge[0], status: s.status, outbox: (await store.outbox()).length, serverHasSmall: !!(await backend.get(small.id)) }));
  await store.destroy();
  expect(1).toBe(1);
});
