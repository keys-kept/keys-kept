// 함수 실행 권한: put_item·delete_my_account는 로그인한 사용자(authenticated)만 부른다.
// Supabase는 public 함수에 anon 실행 권한을 기본으로 주므로 함수마다 anon에서 따로 회수해야 한다.
// 근거: .loop/research/2026-12-05-function-grants.md
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { freshDb } from './pglite.mjs';

const FUNCS = ['public.put_item(jsonb)', 'public.delete_my_account()'];
const canRun = async (db, role, fn) => (await db.query(`select has_function_privilege('${role}', '${fn}', 'execute') as ok`)).rows[0].ok;

for (const fn of FUNCS) {
  test(`${fn}: 로그인한 사용자는 부를 수 있다`, async () => {
    const { db } = await freshDb();
    assert.equal(await canRun(db, 'authenticated', fn), true);
  });

  test(`${fn}: 로그인 안 한 사용자(anon)는 부를 수 없다`, async () => {
    const { db, as } = await freshDb();
    assert.equal(await canRun(db, 'anon', fn), false);
    await assert.rejects(as('anon', null, fn === FUNCS[0] ? `select ${fn.replace('(jsonb)', "('{}'::jsonb)")}` : `select ${fn}`), /permission denied/);
  });
}

// delete_my_account: 부른 사람의 데이터만 지운다(auth.users 삭제 → cascade). 다른 사용자의 것은 그대로.
const KA = '00000000-0000-0000-0000-0000000000a1';
const KB = '00000000-0000-0000-0000-0000000000b1';
async function withData() {
  const ctx = await freshDb();
  const { db, A, B } = ctx;
  await db.exec(`
    insert into public.items_keys (id, user_id, wrapped_key, wrapped_key_recovery, kdf, kdf_recovery)
      values ('${KA}', '${A}', decode('00', 'hex'), decode('00', 'hex'), '{}', '{}'), ('${KB}', '${B}', decode('00', 'hex'), decode('00', 'hex'), '{}', '{}');
    insert into public.items (id, user_id, items_key_id, nonce, ciphertext, aad) values
      (gen_random_uuid(), '${A}', '${KA}', decode(repeat('00', 24), 'hex'), decode('01', 'hex'), '{}'), (gen_random_uuid(), '${A}', '${KA}', decode(repeat('00', 24), 'hex'), decode('02', 'hex'), '{}'),
      (gen_random_uuid(), '${B}', '${KB}', decode(repeat('00', 24), 'hex'), decode('03', 'hex'), '{}');
    insert into public.devices (id, user_id, name, platform) values (gen_random_uuid(), '${A}', 'a', 'web'), (gen_random_uuid(), '${B}', 'b', 'web');`);
  /** 사용자별 행 수 (관리자로 셈). */
  const counts = async (user) => {
    const n = async (t) => (await db.query(`select count(*)::int as n from ${t} where ${t === 'auth.users' ? 'id' : 'user_id'} = '${user}'`)).rows[0].n;
    return { users: await n('auth.users'), items_keys: await n('public.items_keys'), items: await n('public.items'), devices: await n('public.devices') };
  };
  return { ...ctx, counts };
}

test('delete_my_account: A가 부르면 A의 계정·열쇠·항목·기기가 모두 지워지고 B의 것은 그대로다', async () => {
  const { db, A, B, counts } = await withData();
  await db.exec('begin');
  await db.exec(`set local role authenticated; set local request.jwt.claims = '{"sub":"${A}"}'`);
  await db.query('select public.delete_my_account()');
  await db.exec('reset role');
  const a = await counts(A);
  const b = await counts(B);
  await db.exec('rollback');
  assert.deepEqual(a, { users: 0, items_keys: 0, items: 0, devices: 0 });
  assert.deepEqual(b, { users: 1, items_keys: 1, items: 1, devices: 1 });
});

test('delete_my_account: anon 호출은 거절되고 아무것도 지워지지 않는다', async () => {
  const { as, A, B, counts } = await withData();
  await assert.rejects(as('anon', null, 'select public.delete_my_account()'), /permission denied/);
  assert.deepEqual(await counts(A), { users: 1, items_keys: 1, items: 2, devices: 1 });
  assert.deepEqual(await counts(B), { users: 1, items_keys: 1, items: 1, devices: 1 });
});
