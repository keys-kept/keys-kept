import { describe, expect, it } from 'vitest';
import { FolderBackend } from '../folder/FolderBackend';
import type { EncryptedItem } from '../../model/types';
import { fakeDav, type DavPrefix } from './fakeDav';
import { WebDavFs } from './WebDavFs';

// 구현 전이라 it.fails: 지금은 실패해야 통과한다. 다음 작업(구현)에서 it으로 바꾼다.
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
  it.fails('쓰고, 읽고, 목록을 받고, 지운다', async () => {
    const { dav, fs } = make();
    await fs.write('a.enc', 'A');
    await fs.write('vault.json', '{"keys":[]}');
    expect(await fs.read('a.enc')).toBe('A');
    expect((await fs.list()).sort()).toEqual(['a.enc', 'vault.json']);
    await fs.remove('a.enc');
    expect(await fs.list()).toEqual(['vault.json']);
    expect([...dav.files.keys()]).toEqual(['vault.json']);
  });

  it.fails('없는 파일은 null', async () => {
    const { fs } = make();
    expect(await fs.read('none.enc')).toBeNull();
  });

  for (const prefix of ['d', 'D', 'default', 'lp1'] as const) {
    it.fails(`목록: multistatus 이름공간 모양이 달라도(${prefix}) 파일 이름만, 폴더 자신은 빼고`, async () => {
      const { dav, fs } = make(prefix);
      dav.files.set('x.enc', { text: '1', etag: '"1"' });
      dav.files.set('a b.enc', { text: '2', etag: '"2"' });
      expect((await fs.list()).sort()).toEqual(['a b.enc', 'x.enc']);
    });
  }

  it.fails('폴더가 아직 없으면 목록은 비어 있고, 첫 쓰기에서 MKCOL로 만든다', async () => {
    const { dav, fs } = make('d', false);
    expect(await fs.list()).toEqual([]);
    await fs.write('a.enc', 'A');
    expect(dav.collection).toBe(true);
    expect(dav.requests.map((r) => r.method)).toEqual(['PROPFIND', 'PUT', 'MKCOL', 'PUT']);
    expect(dav.files.get('a.enc')?.text).toBe('A');
  });

  it.fails('모든 요청에 기본 인증 헤더, PROPFIND는 Depth 1', async () => {
    const { dav, fs } = make();
    await fs.list();
    await fs.write('a.enc', 'A');
    await fs.read('a.enc');
    const expected = 'Basic ' + btoa('u:app-pass');
    expect(dav.requests.every((r) => r.headers.authorization === expected)).toBe(true);
    expect(dav.requests[0]?.headers.depth).toBe('1');
  });

  it.fails('서버 오류는 던진다(조용히 빈 목록으로 바꾸지 않음)', async () => {
    const { fs } = make();
    const bad = new WebDavFs({ url: URL_, username: 'u', password: 'x', fetch: (async () => new Response(null, { status: 401 })) as unknown as typeof fetch });
    await expect(bad.list()).rejects.toThrow(/401/);
    void fs;
  });

  it.fails('FolderBackend와 함께: 넣고, 바뀐 것만 시각순으로 받는다', async () => {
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
