// 항목 크기 상한: 서버는 암호문 2MiB, nonce 24B(XChaCha20), aad 1KiB까지만 받는다.
// 한 사용자가 행 하나로 저장 공간을 남용하지 못하게. 근거: .loop/research/2026-12-05-item-size.md
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { freshDb } from './pglite.mjs';

const KA = '00000000-0000-0000-0000-0000000000a1';
const MiB = 1024 * 1024;
const LIMIT = 2 * MiB;
const NONCE = '00'.repeat(24);
// 0006이 들어가기 전에는 실패하는 것이 맞다. 0006을 넣으면 todo를 지운다.
const TODO = { todo: '0006_item_size.sql 전' };

async function setup() {
  const ctx = await freshDb();
  const { db, A } = ctx;
  await db.exec(`insert into public.items_keys (id, user_id, wrapped_key, wrapped_key_recovery, kdf, kdf_recovery)
    values ('${KA}', '${A}', decode('00', 'hex'), decode('00', 'hex'), '{}', '{}')`);
  /** 클라이언트(SupabaseBackend)가 보내는 모양: bytea는 "\x…" 16진 문자열. */
  const put = ({ id, bytes = 2, nonce = NONCE, aad = { v: 1, id, type: 'note' } }) =>
    ctx.as('authenticated', A, `select public.put_item('${JSON.stringify({
      id, user_id: A, type: 'note', items_key_id: KA, nonce: `\\x${nonce}`, ciphertext: `\\x${'ab'.repeat(bytes)}`,
      aad, version: 1, updated_at: '2026-12-05T00:00:00Z', deleted_at: '',
    })}'::jsonb) as r`).then((rows) => rows[0].r);
  return { ...ctx, put };
}

const id = (n) => `00000000-0000-0000-0000-0000000001${String(n).padStart(2, '0')}`;

test('암호문 2MiB까지는 받는다', async () => {
  const { put } = await setup();
  assert.deepEqual(await put({ id: id(1), bytes: LIMIT }), { ok: true });
});

test('암호문 2MiB를 넘으면 put_item이 거절한다', TODO, async () => {
  const { put } = await setup();
  await assert.rejects(put({ id: id(2), bytes: LIMIT + 1 }), /items_ciphertext_size/);
});

test('RPC를 거치지 않은 insert도 같은 상한에 걸린다', TODO, async () => {
  const { db, A } = await setup();
  await assert.rejects(db.exec(`insert into public.items (id, user_id, items_key_id, nonce, ciphertext, aad, version)
    values ('${id(3)}', '${A}', '${KA}', decode('${NONCE}', 'hex'), decode(repeat('ab', ${LIMIT + 1}), 'hex'), '{}', 1)`), /items_ciphertext_size/);
});

test('nonce는 24바이트만 받는다', TODO, async () => {
  const { put } = await setup();
  assert.deepEqual(await put({ id: id(4) }), { ok: true });
  await assert.rejects(put({ id: id(5), nonce: '00'.repeat(23) }), /items_nonce_size/);
  await assert.rejects(put({ id: id(6), nonce: '00'.repeat(25) }), /items_nonce_size/);
});

test('aad는 1KiB까지만 받는다', TODO, async () => {
  const { put } = await setup();
  await assert.rejects(put({ id: id(7), aad: { v: 1, pad: 'x'.repeat(1024) } }), /items_aad_size/);
});
