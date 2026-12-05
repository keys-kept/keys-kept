import { beforeAll, it } from 'vitest';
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
  const [k] = await backend.getKeys();
  const b = (x: string) => Buffer.from(x, 'base64').length;
  const out = { rows: (await backend.getKeys()).length, wrappedKey: b(k!.wrappedKey), wrappedKeyRecovery: b(k!.wrappedKeyRecovery), kdfText: JSON.stringify(k!.kdf).length, kdfRecoveryText: JSON.stringify(k!.kdfRecovery).length, kdf: k!.kdf };
  (await import('node:fs')).writeFileSync('../../.loop/research/experiments/keys-devices/sizes.json', JSON.stringify(out, null, 1));
  await store.destroy();
});
