import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { ready } from '../../crypto/sodium';
import { LocalStore } from '../../store/LocalStore';
import { VaultSession } from '../../session/VaultSession';
import { fastKdfParams } from '../../test/params';
import { ConflictError } from '../SyncBackend';
import { FolderBackend } from '../folder/FolderBackend';
import type { EncryptedItem } from '../../model/types';
import { fakeDav, type DavPrefix } from './fakeDav';
import { WebDavFs } from './WebDavFs';

// 진짜 서버 대신 fakeDav(fetch 모양)로 요청 순서·헤더·응답 모양을 확인한다.
const URL_ = 'https://dav.example/remote.php/dav/files/u/keys-kept/';
const make = (prefix: DavPrefix = 'd', collection = true) => {
  const dav = fakeDav({ prefix, collection });
  const fs = new WebDavFs({ url: URL_, username: 'u', password: 'app-pass', fetch: dav.fetch as unknown as typeof fetch });
  return { dav, fs };
};
const item = (id: string, version: number, updatedAt: string): EncryptedItem => ({
  id, type: 'note', itemsKeyId: 'k', nonce: 'n', ciphertext: 'c', aad: { v: 1, id, type: 'note' }, version, updatedAt, deletedAt: null, deviceId: 'd',
});

describe('WebDavFs: WebDAV 폴더 하나를 FolderFs로', () => {
  it('쓰고, 읽고, 목록을 받고, 지운다', async () => {
    const { dav, fs } = make();
    await fs.write('a.enc', 'A');
    await fs.write('vault.json', '{"keys":[]}');
    expect(await fs.read('a.enc')).toBe('A');
    expect((await fs.list()).sort()).toEqual(['a.enc', 'vault.json']);
    await fs.remove('a.enc');
    expect(await fs.list()).toEqual(['vault.json']);
    expect([...dav.files.keys()]).toEqual(['vault.json']);
  });

  it('없는 파일은 null', async () => {
    const { fs } = make();
    expect(await fs.read('none.enc')).toBeNull();
  });

  for (const prefix of ['d', 'D', 'default', 'lp1'] as const) {
    it(`목록: multistatus 이름공간 모양이 달라도(${prefix}) 파일 이름만, 폴더 자신은 빼고`, async () => {
      const { dav, fs } = make(prefix);
      dav.files.set('x.enc', { text: '1', etag: '"1"' });
      dav.files.set('a b.enc', { text: '2', etag: '"2"' });
      expect((await fs.list()).sort()).toEqual(['a b.enc', 'x.enc']);
    });
  }

  it('폴더가 아직 없으면 목록은 비어 있고, 첫 쓰기에서 MKCOL로 만든다', async () => {
    const { dav, fs } = make('d', false);
    expect(await fs.list()).toEqual([]);
    await fs.write('a.enc', 'A');
    expect(dav.collection).toBe(true);
    expect(dav.requests.map((r) => r.method)).toEqual(['PROPFIND', 'PUT', 'MKCOL', 'PUT']);
    expect(dav.files.get('a.enc')?.text).toBe('A');
  });

  it('모든 요청에 기본 인증 헤더, PROPFIND는 Depth 1', async () => {
    const { dav, fs } = make();
    await fs.list();
    await fs.write('a.enc', 'A');
    await fs.read('a.enc');
    const expected = 'Basic ' + btoa('u:app-pass');
    expect(dav.requests.every((r) => r.headers.authorization === expected)).toBe(true);
    expect(dav.requests[0]?.headers.depth).toBe('1');
  });

  it('서버 오류는 던진다(조용히 빈 목록으로 바꾸지 않음)', async () => {
    const { fs } = make();
    const bad = new WebDavFs({ url: URL_, username: 'u', password: 'x', fetch: (async () => new Response(null, { status: 401 })) as unknown as typeof fetch });
    await expect(bad.list()).rejects.toThrow(/401/);
    void fs;
  });

  it('FolderBackend와 함께: 넣고, 바뀐 것만 시각순으로 받는다', async () => {
    const { fs } = make();
    const b = new FolderBackend({ fs });
    await b.put(item('a', 1, '2026-11-01T00:00:00.000Z'));
    await b.put(item('b', 1, '2026-11-03T00:00:00.000Z'));
    await b.put(item('c', 1, '2026-11-02T00:00:00.000Z'));
    expect((await b.list('2026-11-01T12:00:00.000Z')).map((i) => i.id)).toEqual(['c', 'b']);
    await b.delete('a', '2026-11-04T00:00:00.000Z');
    expect((await b.get('a'))?.deletedAt).toBe('2026-11-04T00:00:00.000Z');
  });
});

describe('WebDavFs + FolderBackend: 두 기기가 같은 항목을 동시에 쓸 때', () => {
  /** 두 기기의 GET이 둘 다 끝난 뒤에야 PUT이 가도록 GET 응답을 붙잡아 둔다(실험 race.test.ts와 같은 상황). */
  const holdGets = (dav: ReturnType<typeof fakeDav>, n: number) => {
    let waiting: (() => void)[] = [];
    dav.beforeRespond = async (req) => {
      if (req.method !== 'GET') return;
      await new Promise<void>((r) => {
        waiting.push(r);
        if (waiting.length === n) {
          waiting.forEach((w) => w());
          waiting = [];
          dav.beforeRespond = undefined;
        }
      });
    };
  };
  const twoDevices = (weakEtags = false) => {
    const dav = fakeDav({ weakEtags });
    const mk = () => new FolderBackend({ fs: new WebDavFs({ url: URL_, username: 'u', password: 'p', fetch: dav.fetch as unknown as typeof fetch }) });
    return { dav, A: mk(), B: mk() };
  };
  const withCipher = (it: EncryptedItem, c: string): EncryptedItem => ({ ...it, ciphertext: c });

  it('한쪽은 쓰이고 다른 쪽은 ConflictError(조용히 덮이지 않음)', async () => {
    const { dav, A, B } = twoDevices();
    await A.put(item('a', 1, '2026-11-01T00:00:00.000Z'));
    holdGets(dav, 2);
    const res = await Promise.allSettled([
      A.put(withCipher(item('a', 2, '2026-11-02T00:00:00.000Z'), 'devA')),
      B.put(withCipher(item('a', 2, '2026-11-02T00:00:01.000Z'), 'devB')),
    ]);
    const ok = res.filter((r) => r.status === 'fulfilled');
    const bad = res.filter((r): r is PromiseRejectedResult => r.status === 'rejected');
    expect(ok).toHaveLength(1);
    expect(bad).toHaveLength(1);
    expect(bad[0]?.reason).toBeInstanceOf(ConflictError);
    const kept = JSON.parse(dav.files.get('a.enc')!.text) as EncryptedItem;
    expect((bad[0]?.reason as ConflictError).remote.ciphertext).toBe(kept.ciphertext);
  });

  it('처음 만드는 파일은 If-None-Match: *, 있는 파일은 읽을 때 받은 ETag로 If-Match', async () => {
    const { dav, A } = twoDevices();
    await A.put(item('a', 1, '2026-11-01T00:00:00.000Z'));
    await A.put(item('a', 2, '2026-11-02T00:00:00.000Z'));
    const puts = dav.requests.filter((r) => r.method === 'PUT');
    expect(puts[0]?.headers['if-none-match']).toBe('*');
    expect(puts[1]?.headers['if-match']).toBe('"e1"');
  });

  it('서버가 약한 ETag만 주면 조건 없이 쓴다(W/로 If-Match를 보내면 늘 412가 되므로)', async () => {
    const { dav, A } = twoDevices(true);
    await A.put(item('a', 1, '2026-11-01T00:00:00.000Z'));
    await A.put(item('a', 2, '2026-11-02T00:00:00.000Z'));
    expect(JSON.parse(dav.files.get('a.enc')!.text).version).toBe(2);
    expect(dav.requests.filter((r) => r.method === 'PUT').every((r) => r.headers['if-match'] === undefined)).toBe(true);
  });
});

describe('WebDavFs: 서버로 가는 요청에 평문이 없다 (절대 규칙 2)', () => {
  beforeAll(ready);
  let storeA: LocalStore;
  let storeB: LocalStore;
  beforeEach(() => {
    storeA = new LocalStore(`wa-${Math.random()}`);
    storeB = new LocalStore(`wb-${Math.random()}`);
  });
  afterEach(async () => {
    await storeA.destroy();
    await storeB.destroy();
  });

  const PLAIN = ['WEBDAV_MARKER_KEY', 'webdav-secret-value-789', 'rotated-dav-value-012', 'dav-shop-folder', 'dav-memo-body'];
  /** 가짜 서버가 받은 모든 요청의 주소·헤더·본문에서 찾는다 */
  const leaks = (dav: ReturnType<typeof fakeDav>) => {
    const seen = dav.requests.map((r) => [r.method, r.path, JSON.stringify(r.headers), r.body].join(' ')).join('\n');
    return PLAIN.filter((p) => seen.includes(p) || seen.includes(encodeURIComponent(p)));
  };

  it('두 기기가 WebDAV로 키를 주고받아도 요청 어디에도 제목·값·폴더명이 없다', async () => {
    const dav = fakeDav({ collection: false });
    const fsFor = () => new WebDavFs({ url: URL_, username: 'u', password: 'app-pass', fetch: dav.fetch as unknown as typeof fetch });
    const A = new VaultSession({ store: storeA, backend: new FolderBackend({ fs: fsFor() }), deviceId: 'pc', kdfParams: fastKdfParams });
    const B = new VaultSession({ store: storeB, backend: new FolderBackend({ fs: fsFor() }), deviceId: 'laptop', kdfParams: fastKdfParams });
    await A.setup('pw');
    const k = await A.save({ title: 'WEBDAV_MARKER_KEY', folder: 'dav-shop-folder', body: 'dav-memo-body', secret: { value: 'webdav-secret-value-789', env: 'prod', usedIn: ['pc'] } });
    await A.sync();
    await B.unlock('pw');
    await B.sync();
    expect(B.get(k.id)?.secret?.value).toBe('webdav-secret-value-789');
    await B.save({ id: k.id, secret: { value: 'rotated-dav-value-012', env: 'prod', usedIn: ['pc', 'laptop'] } });
    await B.sync();
    await A.sync();
    expect(A.get(k.id)?.secret?.value).toBe('rotated-dav-value-012');

    expect(dav.requests.some((r) => r.method === 'PUT' && r.path.endsWith('.enc'))).toBe(true);
    expect(leaks(dav)).toEqual([]);
  });

  it('검사 자체가 잡는지: 평문을 그대로 PUT하면 찾아낸다', async () => {
    const dav = fakeDav();
    const fs = new WebDavFs({ url: URL_, username: 'u', password: 'app-pass', fetch: dav.fetch as unknown as typeof fetch });
    await fs.write('WEBDAV_MARKER_KEY.enc', '{"secret":"webdav-secret-value-789"}');
    expect(leaks(dav)).toEqual(['WEBDAV_MARKER_KEY', 'webdav-secret-value-789']);
  });
});
