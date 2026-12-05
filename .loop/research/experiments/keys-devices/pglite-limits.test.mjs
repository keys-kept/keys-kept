// 실험: items_keys·devices에 check 제약과 사용자당 행 수 트리거를 걸면 앱 값은 통과하고 남용은 막히는가.
// 실행: node --test .loop/research/experiments/keys-devices/pglite-limits.test.mjs (저장소 루트에서)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { freshDb } from '../../../../supabase/tests/pglite.mjs';
const out = {};
const SQL = `
alter table public.items_keys
  add constraint items_keys_wrapped_size check (octet_length(wrapped_key) <= 1024 and octet_length(wrapped_key_recovery) <= 1024),
  add constraint items_keys_kdf_size check (octet_length(kdf::text) <= 1024 and octet_length(kdf_recovery::text) <= 1024);
alter table public.devices
  add constraint devices_name_size check (char_length(name) <= 100 and char_length(platform) <= 50);
create function public.limit_rows() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.items_keys where user_id = new.user_id) >= 16 then
    raise exception 'too many items_keys' using errcode = 'check_violation';
  end if;
  return new;
end $$;
create trigger items_keys_limit before insert on public.items_keys for each row execute function public.limit_rows();`;
const kdf = '{"alg":"argon2id","salt":"5jLIUY97lKg9krDdGThcUQ==","opslimit":3,"memlimit":268435456}';
const id = (n) => `00000000-0000-0000-0000-0000000002${String(n).padStart(2, '0')}`;
test('experiment', async () => {
  const { db, A } = await freshDb();
  await db.exec(SQL);
  const ins = (n, bytes = 72, k = kdf) => db.exec(`insert into public.items_keys (id, user_id, wrapped_key, wrapped_key_recovery, kdf, kdf_recovery)
    values ('${id(n)}', '${A}', decode('${'ab'.repeat(bytes)}','hex'), decode('${'ab'.repeat(bytes)}','hex'), '${k}', '${k}')
    on conflict (id) do update set kdf = excluded.kdf`);
  const tryIt = async (name, f) => { try { await f(); out[name] = 'ok'; } catch (e) { out[name] = 'rejected: ' + e.message; } };
  await tryIt('app value (72B, real kdf)', () => ins(1));
  await tryIt('upsert same id again', () => ins(1));
  await tryIt('wrapped 1025B', () => ins(2, 1025));
  await tryIt('kdf 2KB', () => ins(3, 72, JSON.stringify({ pad: 'x'.repeat(2000) })));
  for (let n = 4; n < 30; n++) await tryIt(`row ${n}`, () => ins(n));
  await tryIt('upsert existing id at cap', () => ins(1));
  out.rowsAfter = (await db.query(`select count(*)::int c from public.items_keys where user_id='${A}'`)).rows[0].c;
  await tryIt('device normal', () => db.exec(`insert into public.devices (id, user_id, name, platform) values ('${id(90)}','${A}','Windows PC','web')`));
  await tryIt('device name 10k', () => db.exec(`insert into public.devices (id, user_id, name, platform) values ('${id(91)}','${A}','${'x'.repeat(10000)}','web')`));
  writeFileSync(new URL('./pglite-result.json', import.meta.url), JSON.stringify(out, null, 1));
  assert.ok(true);
});
