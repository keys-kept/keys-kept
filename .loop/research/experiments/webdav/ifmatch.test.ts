// fakeDav에서 두 기기가 같은 ETag로 If-Match PUT을 하면 둘째가 412를 받는가, If-None-Match:*는 있는 파일을 막는가
import { expect, it } from 'vitest';
import { fakeDav } from '../../../../packages/core/src/sync/webdav/fakeDav';
const U = 'https://dav.example/remote.php/dav/files/u/keys-kept/a.enc';
it('If-Match 경쟁', async () => {
  const dav = fakeDav();
  const put = (h: Record<string, string>, b: string) => dav.fetch(U, { method: 'PUT', headers: h, body: b });
  const first = await put({}, 'v1');
  const tag = first.headers.get('etag')!;
  const a = await put({ 'If-Match': tag }, 'devA');
  const b = await put({ 'If-Match': tag }, 'devB');
  const c = await put({ 'If-None-Match': '*' }, 'new');
  const out = { first: first.status, tag, a: a.status, b: b.status, createWhenExists: c.status, kept: dav.files.get('a.enc')!.text };
  console.log(JSON.stringify(out));
  expect([a.status, b.status]).toEqual([204, 412]);
});
