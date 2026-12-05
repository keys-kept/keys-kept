// FolderBackend의 put은 "읽고 → 버전 비교 → 쓰기"라 두 기기가 동시에 쓰면 둘 다 통과하는가?
import { expect, it } from 'vitest';
import { FolderBackend, MemoryFolderFs } from '../../../../packages/core/src/sync/folder/FolderBackend';
import type { EncryptedItem } from '../../../../packages/core/src/model/types';
const item = (v: number, dev: string): EncryptedItem => ({ id: 'a', type: 'note', itemsKeyId: 'k', nonce: 'n', ciphertext: dev, aad: { v: 1, id: 'a', type: 'note' }, version: v, updatedAt: '2026-12-05T00:00:00.000Z', deletedAt: null, deviceId: dev });
it('동시 put 두 개', async () => {
  const fs = new MemoryFolderFs();
  const slow = { ...fs, list: () => fs.list(), remove: (n: string) => fs.remove(n), write: (n: string, t: string) => fs.write(n, t), read: async (n: string) => { const r = await fs.read(n); await new Promise((s) => setTimeout(s, 10)); return r; } };
  const A = new FolderBackend({ fs: slow }); const B = new FolderBackend({ fs: slow });
  await A.put(item(1, 'base'));
  const res = await Promise.allSettled([A.put(item(2, 'devA')), B.put(item(2, 'devB'))]);
  const winner = JSON.parse(fs.files.get('a.enc')!).ciphertext;
  console.log(JSON.stringify({ results: res.map((r) => r.status), winner }));
  expect(res.every((r) => r.status === 'fulfilled')).toBe(true); // 둘 다 성공 = 진 쪽은 아무 오류도 못 받음
});
