// 실험: Supabase처럼 public 함수에 anon 실행 권한을 기본으로 주면, 0001·0002의 `revoke all ... from public`
// 뒤에도 anon이 put_item·delete_my_account를 부를 수 있는가. 그리고 함수별 revoke 뒤에는?
import { freshDb } from '../../../../supabase/tests/pglite.mjs';
const { db, as } = await freshDb();
const can = async () => (await db.query(`select
  has_function_privilege('anon', 'public.put_item(jsonb)', 'execute') as anon_put,
  has_function_privilege('anon', 'public.delete_my_account()', 'execute') as anon_del,
  has_function_privilege('authenticated', 'public.put_item(jsonb)', 'execute') as auth_put,
  has_function_privilege('authenticated', 'public.delete_my_account()', 'execute') as auth_del`)).rows[0];
console.log('before', await can());
console.log('anon calls delete_my_account', await as('anon', null, 'select public.delete_my_account()').then(() => 'ran', (e) => 'ERR ' + e.message));
await db.exec(`revoke execute on function public.put_item(jsonb) from anon;
  revoke execute on function public.delete_my_account() from anon;`);
console.log('after', await can());
console.log('anon calls delete_my_account', await as('anon', null, 'select public.delete_my_account()').then(() => 'ran', (e) => 'ERR ' + e.message));
