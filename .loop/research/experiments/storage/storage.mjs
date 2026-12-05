// 실험: supabase/storage 0002-storage-schema.sql(Apache-2.0)의 표·foldername 정의를 최소로 흉내 내고
// 0003 "own backups" 정책이 A·B·anon에게 기대대로 도는지, 경로 장난은 어떻게 되는지 본다.
import { freshDb, A, B } from '../../../../supabase/tests/pglite.mjs';
import { readFileSync } from 'node:fs';
const { db, as } = await freshDb();
await db.exec(`
  create schema storage;
  create table storage.buckets (id text primary key, name text not null, owner uuid, public boolean default false,
    created_at timestamptz default now(), updated_at timestamptz default now());
  create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets(id),
    name text, owner uuid, created_at timestamptz default now(), updated_at timestamptz default now(),
    last_accessed_at timestamptz default now(), metadata jsonb);
  alter table storage.objects enable row level security;
  create or replace function storage.foldername(name text) returns text[] language plpgsql as $f$
  declare _parts text[]; begin select string_to_array(name, '/') into _parts; return _parts[1:array_length(_parts,1)-1]; end $f$;
  grant usage on schema storage to anon, authenticated;
  grant all on storage.objects to anon, authenticated;
  grant select on storage.buckets to anon, authenticated;
  insert into storage.buckets (id, name) values ('other', 'other');
`);
await db.exec(readFileSync(new URL('../../../../supabase/migrations/0003_backups_bucket.sql', import.meta.url), 'utf8'));
console.log('buckets', (await db.query('select id, public from storage.buckets order by id')).rows);
const ins = (role, sub, bucket, name) => as(role, sub, `insert into storage.objects (bucket_id, name) values ('${bucket}', '${name}') returning name`).then((r) => 'ok ' + r[0].name, (e) => 'ERR ' + e.message.slice(0, 50));
for (const [who, role, sub, bucket, name] of [
  ['A own', 'authenticated', A, 'backups', `${A}/vault-2026-12-05.age`],
  ['A in B', 'authenticated', A, 'backups', `${B}/x.age`],
  ['A other bucket', 'authenticated', A, 'other', `${A}/x.age`],
  ['A root file', 'authenticated', A, 'backups', `${A}`],
  ['A nested 2nd', 'authenticated', A, 'backups', `x/${A}/y.age`],
  ['A dotdot', 'authenticated', A, 'backups', `${A}/../${B}/y.age`],
  ['anon', 'anon', null, 'backups', `${A}/x.age`],
]) console.log(who.padEnd(15), await ins(role, sub, bucket, name));
await db.exec(`insert into storage.objects (bucket_id, name) values ('backups', '${A}/a.age'), ('backups', '${B}/b.age')`);
console.log('A sees', (await as('authenticated', A, 'select name from storage.objects')).map((r) => r.name));
console.log('B deletes A', await as('authenticated', B, `delete from storage.objects where name = '${A}/a.age' returning name`));
console.log('anon sees', await as('anon', null, 'select name from storage.objects'));
