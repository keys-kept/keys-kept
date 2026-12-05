// RLS: 사용자는 자기 행만 읽고·쓰고·지운다. 로그인 안 한 사용자(anon)는 아무것도 못 본다.
// 근거: .loop/research/2026-12-05-supabase-rls.md
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { freshDb } from './pglite.mjs';

const KA = '00000000-0000-0000-0000-0000000000a1';
const KB = '00000000-0000-0000-0000-0000000000b1';
const IA = '00000000-0000-0000-0000-0000000000a2';
const IB = '00000000-0000-0000-0000-0000000000b2';
const DA = '00000000-0000-0000-0000-0000000000a3';
const DB = '00000000-0000-0000-0000-0000000000b3';

/** A와 B가 각각 열쇠 1개·항목 1개·기기 1개를 가진 DB. 넣는 것은 관리자(RLS 밖)로 한다. */
async function seeded() {
  const ctx = await freshDb();
  const { db, A, B } = ctx;
  await db.exec(`
    insert into public.items_keys (id, user_id, wrapped_key, wrapped_key_recovery, kdf, kdf_recovery)
      values ('${KA}', '${A}', '\\x00', '\\x00', '{}', '{}'), ('${KB}', '${B}', '\\x00', '\\x00', '{}', '{}');
    insert into public.items (id, user_id, items_key_id, nonce, ciphertext, aad)
      values ('${IA}', '${A}', '${KA}', decode(repeat('00', 24), 'hex'), '\\x0102', '{}'), ('${IB}', '${B}', '${KB}', decode(repeat('00', 24), 'hex'), '\\x03', '{}');
    insert into public.devices (id, user_id, name, platform)
      values ('${DA}', '${A}', 'a', 'web'), ('${DB}', '${B}', 'b', 'web');`);
  return ctx;
}

const TABLES = [
  ['items_keys', KA, KB],
  ['items', IA, IB],
  ['devices', DA, DB],
];

for (const [table, ownA, ownB] of TABLES) {
  test(`${table}: 각자 자기 행만 보고, anon은 아무것도 못 본다`, async () => {
    const { as, A, B } = await seeded();
    const ids = (rows) => rows.map((r) => r.id);
    assert.deepEqual(ids(await as('authenticated', A, `select id from public.${table}`)), [ownA]);
    assert.deepEqual(ids(await as('authenticated', B, `select id from public.${table}`)), [ownB]);
    assert.deepEqual(await as('anon', null, `select id from public.${table}`), []);
  });

  test(`${table}: B는 A의 행을 고치거나 지우지 못한다`, async () => {
    const { db, as, B } = await seeded();
    const set = { items_keys: 'protocol = 2', items: 'version = 99', devices: `name = 'x'` }[table];
    assert.deepEqual(await as('authenticated', B, `update public.${table} set ${set} where id = '${ownA}' returning id`), []);
    assert.deepEqual(await as('authenticated', B, `delete from public.${table} where id = '${ownA}' returning id`), []);
    assert.equal((await db.query(`select count(*)::int as n from public.${table} where id = '${ownA}'`)).rows[0].n, 1);
  });
}

test('B는 A의 이름으로 행을 넣지 못하고, anon은 아무 행도 넣지 못한다', async () => {
  const { as, A, B } = await seeded();
  const insertDevice = (sub) => `insert into public.devices (id, user_id, name, platform) values (gen_random_uuid(), '${sub}', 'x', 'web')`;
  await assert.rejects(as('authenticated', B, insertDevice(A)), /row-level security/);
  await assert.rejects(as('anon', null, insertDevice(A)), /row-level security/);
  assert.deepEqual(await as('authenticated', B, `${insertDevice(B)} returning user_id`), [{ user_id: B }]);
});

test('B는 A의 항목을 A의 열쇠로 바꿔 달지 못한다(user_id를 자기 것으로 옮기기)', async () => {
  const { as, B } = await seeded();
  assert.deepEqual(await as('authenticated', B, `update public.items set user_id = '${B}' where id = '${IA}' returning id`), []);
});

test('my_usage: 남의 항목 수는 B에게도 anon에게도 보이지 않는다', async () => {
  const { as, A, B } = await seeded();
  assert.deepEqual(await as('authenticated', A, 'select user_id from public.my_usage'), [{ user_id: A }]);
  assert.deepEqual(await as('authenticated', B, 'select user_id from public.my_usage'), [{ user_id: B }]);
  assert.deepEqual(await as('anon', null, 'select user_id from public.my_usage'), []);
});
