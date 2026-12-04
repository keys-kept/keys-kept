// 실험: Supabase 마이그레이션을 PGlite(WASM Postgres)에 auth 흉내와 함께 올려 RLS가 도는지 본다.
// auth.uid()는 Supabase와 같은 정의(request.jwt.claim.sub 또는 request.jwt.claims->>'sub')로 흉내 낸다.
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
const mig = (n) => readFileSync(new URL(`../../../../supabase/migrations/${n}`, import.meta.url), 'utf8');
const db = new PGlite();
console.log((await db.query('select version()')).rows[0].version.slice(0, 40));
await db.exec(`
  create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
  create schema auth; create table auth.users (id uuid primary key);
  create function auth.uid() returns uuid language sql stable as $$
    select coalesce(nullif(current_setting('request.jwt.claim.sub', true), ''),
                    (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub'))::uuid $$;
  grant usage on schema auth to anon, authenticated;
  create publication supabase_realtime;
  grant usage on schema public to anon, authenticated;
  alter default privileges in schema public grant all on tables to anon, authenticated;
  alter default privileges in schema public grant all on functions to anon, authenticated;
`);
await db.exec(mig('0001_init.sql'));
await db.exec(mig('0002_put_item.sql'));
const A = '00000000-0000-0000-0000-00000000000a', B = '00000000-0000-0000-0000-00000000000b', K = '00000000-0000-0000-0000-0000000000a1';
await db.exec(`insert into auth.users values ('${A}'),('${B}');
  insert into public.items_keys values ('${K}','${A}',decode('00','hex'),decode('00','hex'),'{}','{}',1,now());
  insert into public.items (id,user_id,items_key_id,nonce,ciphertext,aad) values ('00000000-0000-0000-0000-0000000000a2','${A}','${K}',decode('00','hex'),decode('0102','hex'),'{}');`);
const as = async (role, sub, sql) => {
  await db.exec('begin'); await db.exec(`set local role ${role}`);
  if (sub) await db.exec(`set local request.jwt.claims = '{"sub":"${sub}"}'`);
  try { return (await db.query(sql)).rows; } catch (e) { return 'ERR ' + e.message; } finally { await db.exec('rollback'); }
};
console.log('A items', (await as('authenticated', A, 'select id from public.items')).length);
console.log('B items', (await as('authenticated', B, 'select id from public.items')).length);
console.log('anon items', await as('anon', null, 'select id from public.items'));
console.log('B my_usage', await as('authenticated', B, 'select user_id, item_count from public.my_usage'));
console.log('anon my_usage', await as('anon', null, 'select user_id, item_count from public.my_usage'));
// 고친 뒤: 뷰를 부르는 사람 권한으로(security_invoker) 돌게 한다
await db.exec('alter view public.my_usage set (security_invoker = on)');
console.log('fixed B my_usage', await as('authenticated', B, 'select user_id, item_count from public.my_usage'));
console.log('fixed A my_usage', await as('authenticated', A, 'select user_id, item_count from public.my_usage'));
console.log('fixed anon my_usage', await as('anon', null, 'select user_id, item_count from public.my_usage'));
// put_item: 남의 항목 id로 쓰면?
const put = (sub, id, v) => as("authenticated", sub, "select public.put_item('" + JSON.stringify({id,user_id:sub,type:"note",items_key_id:K,nonce:"\\x00",ciphertext:"\\x00",aad:{},version:v,updated_at:"2026-12-05T00:00:00Z"}) + "'::jsonb) as r");
console.log('B overwrites A item', await put(B, '00000000-0000-0000-0000-0000000000a2', 9));
console.log('A same version', await put(A, '00000000-0000-0000-0000-0000000000a2', 1));
console.log('A lower version after 5', (await (async()=>{ await db.exec(`update public.items set version=5`); return put(A, '00000000-0000-0000-0000-0000000000a2', 3); })()));
