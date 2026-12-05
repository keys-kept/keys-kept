// put_item(p jsonb): SyncBackend.put 계약을 서버에서 지키는지.
// - 서버에 더 높은 version이 있으면 쓰지 않고 그 행을 conflict로 돌려준다. 같거나 높은 version은 받는다.
// - 남의 항목·남의 user_id·로그인 안 한 호출은 오류로 끝난다(조용히 성공하지 않는다).
// 근거: .loop/research/2026-12-05-supabase-rls.md
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { freshDb } from './pglite.mjs';

const KA = '00000000-0000-0000-0000-0000000000a1';
const KB = '00000000-0000-0000-0000-0000000000b1';
/** XChaCha20 nonce는 24바이트(0006 items_nonce_size). */
const NONCE = '\\x' + '00'.repeat(24);
const ITEM = '00000000-0000-0000-0000-0000000000a2';

async function setup() {
  const ctx = await freshDb();
  const { db, A, B } = ctx;
  await db.exec(`insert into public.items_keys (id, user_id, wrapped_key, wrapped_key_recovery, kdf, kdf_recovery)
    values ('${KA}', '${A}', '\\x00', '\\x00', '{}', '{}'), ('${KB}', '${B}', '\\x00', '\\x00', '{}', '{}')`);
  /** 클라이언트(SupabaseBackend)가 보내는 모양: bytea는 "\x…" 16진 문자열. */
  const put = (sub, { id = ITEM, user_id = sub, key = sub === B ? KB : KA, version, ciphertext = '0102', deleted_at = '' }) =>
    ctx.as('authenticated', sub, `select public.put_item('${JSON.stringify({
      id, user_id, type: 'note', items_key_id: key, nonce: NONCE, ciphertext: `\\x${ciphertext}`,
      aad: { v: 1, id, type: 'note' }, version, updated_at: '2026-12-05T00:00:00Z', deleted_at,
    })}'::jsonb) as r`).then((rows) => rows[0].r);
  const row = async () => (await db.query(`select version, encode(ciphertext, 'hex') as c, deleted_at from public.items where id = '${ITEM}'`)).rows[0];
  // as()는 끝나면 되돌리므로, 쌓아 둘 상태는 관리자로 넣는다.
  const seed = (version, ciphertext = 'aa') => db.exec(`insert into public.items (id, user_id, items_key_id, nonce, ciphertext, aad, version)
    values ('${ITEM}', '${A}', '${KA}', decode(repeat('00', 24), 'hex'), '\\x${ciphertext}', '{}', ${version})`);
  return { ...ctx, put, row, seed };
}

test('새 항목은 받는다', async () => {
  const { put, A } = await setup();
  assert.deepEqual(await put(A, { version: 1 }), { ok: true });
});

test('더 높은 version은 받는다', async () => {
  const { db, put, seed, row, A } = await setup();
  await seed(5);
  // as()는 되돌리므로 결과 행은 같은 트랜잭션 안에서 본다
  await db.exec('begin');
  await db.exec(`set local role authenticated; set local request.jwt.claims = '{"sub":"${A}"}'`);
  await db.query(`select public.put_item('${JSON.stringify({ id: ITEM, user_id: A, type: 'note', items_key_id: KA, nonce: NONCE, ciphertext: '\\xbb', aad: {}, version: 6, updated_at: '2026-12-05T00:00:00Z' })}'::jsonb)`);
  const after = await row();
  await db.exec('rollback');
  assert.equal(after.version, 6);
  assert.equal(after.c, 'bb');
  assert.deepEqual(await put(A, { version: 6 }), { ok: true });
});

test('같은 version은 받는다(계약: 더 높은 것이 있을 때만 충돌)', async () => {
  const { put, seed, A } = await setup();
  await seed(5);
  assert.deepEqual(await put(A, { version: 5 }), { ok: true });
});

test('낮은 version은 쓰지 않고 서버의 행을 conflict로 돌려준다', async () => {
  const { put, seed, row, A } = await setup();
  await seed(5, 'aa');
  const r = await put(A, { version: 3, ciphertext: 'ff' });
  assert.equal(r.conflict.version, 5);
  assert.equal(r.conflict.id, ITEM);
  assert.deepEqual(await row(), { version: 5, c: 'aa', deleted_at: null });
});

test('삭제는 deleted_at을 남기는 tombstone이다', async () => {
  const { put, A } = await setup();
  assert.deepEqual(await put(A, { version: 2, deleted_at: '2026-12-05T01:00:00Z' }), { ok: true });
});

test('B가 A의 항목 id로 쓰면 오류이고 A의 행은 그대로다', async () => {
  const { put, seed, row, B } = await setup();
  await seed(5, 'aa');
  await assert.rejects(put(B, { version: 9, ciphertext: 'ff' }), /row-level security/);
  assert.deepEqual(await row(), { version: 5, c: 'aa', deleted_at: null });
});

test('user_id가 로그인한 사용자와 다르면 오류', async () => {
  const { put, A, B } = await setup();
  await assert.rejects(put(B, { user_id: A, key: KA, version: 1 }), /user_id mismatch/);
});

test('로그인 안 한 호출(anon)은 아무것도 쓰지 못한다', async () => {
  const { as, A } = await setup();
  const p = JSON.stringify({ id: ITEM, user_id: A, type: 'note', items_key_id: KA, nonce: NONCE, ciphertext: '\\x00', aad: {}, version: 1, updated_at: '2026-12-05T00:00:00Z' });
  await assert.rejects(as('anon', null, `select public.put_item('${p}'::jsonb)`));
});
