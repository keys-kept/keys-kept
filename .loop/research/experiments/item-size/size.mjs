// 실험: 패딩 뒤 크기, 그리고 PGlite에서 bytea 크기 check가 put_item·직접 insert를 막는지.
import { freshDb } from '../../../../supabase/tests/pglite.mjs';
const paddedLength = (len) => { if (len <= 256) return 256; const e = 31 - Math.clz32(len); const s = 32 - Math.clz32(e); const step = 2 ** (e - s); return Math.ceil(len / step) * step; };
const BS = String.fromCharCode(92);
const KiB = 1024, MiB = 1024 * KiB;
for (const n of [100, 5 * KiB, 100 * KiB, 1 * MiB - 100, 1 * MiB, 1 * MiB + 1]) console.log('plain', n, '-> padded', paddedLength(n), '(+16 tag)');
const { db, as, A } = await freshDb();
const KA = '00000000-0000-0000-0000-0000000000a1';
await db.exec(`insert into public.items_keys (id, user_id, wrapped_key, wrapped_key_recovery, kdf, kdf_recovery) values ('${KA}','${A}', decode('00','hex'), decode('00','hex'), '{}','{}')`);
const LIMIT = 2 * MiB;
await db.exec(`alter table public.items add constraint items_ciphertext_size check (octet_length(ciphertext) <= ${LIMIT})`);
const put = (n, id) => as('authenticated', A, `select public.put_item('${JSON.stringify({ id, user_id: A, items_key_id: KA, type: 'note', nonce: BS + 'x00', ciphertext: BS + 'x' + 'ab'.repeat(n), aad: {}, version: 1, updated_at: new Date().toISOString(), device_id: A })}'::jsonb) as r`).then((r) => 'ok ' + JSON.stringify(r[0].r), (e) => 'ERR ' + e.message.slice(0, 90));
console.log('put LIMIT     ', await put(LIMIT, '00000000-0000-0000-0000-000000000001'));
console.log('put LIMIT + 1 ', await put(LIMIT + 1, '00000000-0000-0000-0000-000000000002'));
