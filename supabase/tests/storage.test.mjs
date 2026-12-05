// 0003 "own backups": 사용자는 backups 버킷의 자기 폴더(`<user_id>/…`)만 넣고·읽고·고치고·지운다.
// storage 스키마는 pglite.mjs의 흉내(supabase/storage 원본 정의). 근거: .loop/research/2026-12-05-storage-policy.md
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { freshDb } from './pglite.mjs';

const RLS = /row-level security/;

/** backups에 A·B 파일 하나씩, 다른 버킷 하나. 넣는 것은 관리자(RLS 밖)로 한다. */
async function seeded() {
  const ctx = await freshDb();
  const { db, A, B } = ctx;
  await db.exec(`
    insert into storage.buckets (id, name) values ('other', 'other');
    insert into storage.objects (bucket_id, name) values
      ('backups', '${A}/a.age'), ('backups', '${B}/b.age'), ('other', '${A}/o.age');`);
  return ctx;
}

const insert = (as, role, sub, bucket, name) =>
  as(role, sub, `insert into storage.objects (bucket_id, name) values ('${bucket}', '${name}') returning name`);

test('A는 backups의 자기 폴더에 넣을 수 있다', async () => {
  const { as, A } = await seeded();
  const rows = await insert(as, 'authenticated', A, 'backups', `${A}/vault-2026-12-05.age`);
  assert.deepEqual(rows, [{ name: `${A}/vault-2026-12-05.age` }]);
});

for (const [what, bucket, name] of [
  ['B의 폴더', 'backups', (A, B) => `${B}/x.age`],
  ['다른 버킷', 'other', (A) => `${A}/x.age`],
  ['폴더 없는 이름', 'backups', (A) => `${A}`],
  ['A가 두 번째 폴더', 'backups', (A) => `x/${A}/y.age`],
  ['앞에 빈 폴더(/로 시작)', 'backups', (A) => `/${A}/y.age`],
]) {
  test(`A는 ${what}에 넣을 수 없다`, async () => {
    const { as, A, B } = await seeded();
    await assert.rejects(insert(as, 'authenticated', A, bucket, name(A, B)), RLS);
  });
}

test('A/../B/… 이름은 A의 것으로 남고 B에게 보이지 않는다', async () => {
  // 객체 이름은 경로가 아니라 문자열 키다. 첫 폴더가 A라 A에게 허용되지만 B의 폴더로 들어가지 않는다.
  const { db, as, A, B } = await seeded();
  const name = `${A}/../${B}/y.age`;
  await db.exec(`insert into storage.objects (bucket_id, name) values ('backups', '${name}')`);
  const bSees = (await as('authenticated', B, 'select name from storage.objects')).map((r) => r.name);
  assert.deepEqual(bSees, [`${B}/b.age`]);
});

test('anon은 넣을 수 없다', async () => {
  const { as, A } = await seeded();
  await assert.rejects(insert(as, 'anon', null, 'backups', `${A}/x.age`), RLS);
});

test('각자 backups의 자기 파일만 보고, anon은 아무것도 못 본다', async () => {
  const { as, A, B } = await seeded();
  const names = async (role, sub) => (await as(role, sub, 'select name from storage.objects order by name')).map((r) => r.name);
  assert.deepEqual(await names('authenticated', A), [`${A}/a.age`]);
  assert.deepEqual(await names('authenticated', B), [`${B}/b.age`]);
  assert.deepEqual(await names('anon', null), []);
});

test('B는 A의 파일을 지우거나 고칠 수 없다', async () => {
  const { db, as, A, B } = await seeded();
  assert.deepEqual(await as('authenticated', B, `delete from storage.objects where name = '${A}/a.age' returning name`), []);
  assert.deepEqual(await as('authenticated', B, `update storage.objects set metadata = '{}' where name = '${A}/a.age' returning name`), []);
  const left = (await db.query(`select metadata from storage.objects where name = '${A}/a.age'`)).rows;
  assert.deepEqual(left, [{ metadata: null }]);
});

test('A는 자기 파일을 지울 수 있지만 B의 폴더로 옮길 수는 없다', async () => {
  const { as, A, B } = await seeded();
  assert.deepEqual(await as('authenticated', A, `delete from storage.objects where name = '${A}/a.age' returning name`), [{ name: `${A}/a.age` }]);
  await assert.rejects(as('authenticated', A, `update storage.objects set name = '${B}/a.age' where name = '${A}/a.age'`), RLS);
});
