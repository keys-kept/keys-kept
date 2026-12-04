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

  test(`${fn}: 로그인 안 한 사용자(anon)는 부를 수 없다`, { todo: '0005에서 anon 실행 권한 회수' }, async () => {
    const { db, as } = await freshDb();
    assert.equal(await canRun(db, 'anon', fn), false);
    await assert.rejects(as('anon', null, fn === FUNCS[0] ? `select ${fn.replace('(jsonb)', "('{}'::jsonb)")}` : `select ${fn}`), /permission denied/);
  });
}
