// Supabase 마이그레이션이 Supabase와 같은 바탕(역할·auth.uid()·realtime 발행) 위에서 오류 없이 적용되는지.
// 진짜 Supabase(Docker) 대신 PGlite를 쓴다. 근거: .loop/research/2026-12-05-supabase-rls.md
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { freshDb, MIGRATIONS } from './pglite.mjs';

test('마이그레이션 전부가 Supabase 흉내 위에 적용된다', async () => {
  const { db } = await freshDb();
  assert.deepEqual(MIGRATIONS, ['0001_init.sql', '0002_put_item.sql', '0003_backups_bucket.sql', '0004_my_usage_invoker.sql', '0005_functions_no_anon.sql', '0006_item_size.sql', '0007_keys_devices_size.sql']);
  const tables = (await db.query(`select table_name from information_schema.tables where table_schema = 'public' order by 1`)).rows.map((r) => r.table_name);
  const buckets = (await db.query(`select id, public from storage.buckets`)).rows;
  assert.deepEqual(buckets, [{ id: 'backups', public: false }]);
  for (const t of ['devices', 'items', 'items_keys', 'my_usage']) assert.ok(tables.includes(t), t);
});

test('as()는 고른 사용자로 auth.uid()를 돌려주고 끝나면 되돌린다', async () => {
  const { as, A } = await freshDb();
  assert.deepEqual(await as('authenticated', A, 'select auth.uid() as u'), [{ u: A }]);
  assert.deepEqual(await as('anon', null, 'select auth.uid() as u'), [{ u: null }]);
  assert.deepEqual(await as('anon', null, 'select current_user as r'), [{ r: 'anon' }]);
});
