// 테스트용 Postgres: PGlite(WASM) 위에 Supabase가 기본으로 깔아 두는 것만 흉내 내고 마이그레이션을 올린다.
// - 역할 anon·authenticated·service_role, auth.users, auth.uid()(Supabase와 같은 정의), supabase_realtime 발행
// - storage 스키마(0003 backups 버킷용): 표·foldername·RLS만, supabase/storage 원본 마이그레이션 정의대로
// 근거와 한계: .loop/research/2026-12-05-supabase-rls.md, 2026-12-05-storage-policy.md
import { PGlite } from '@electric-sql/pglite';
import { readFileSync, readdirSync } from 'node:fs';

const DIR = new URL('../migrations/', import.meta.url);
export const MIGRATIONS = readdirSync(DIR).filter((f) => f.endsWith('.sql')).sort();

const SUPABASE_BASE = `
  create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
  create schema auth; create table auth.users (id uuid primary key);
  create function auth.uid() returns uuid language sql stable as $$
    select coalesce(nullif(current_setting('request.jwt.claim.sub', true), ''),
                    (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub'))::uuid $$;
  grant usage on schema auth to anon, authenticated;
  create publication supabase_realtime;
  -- Supabase는 public의 새 표·함수에 anon·authenticated·service_role 권한을 기본으로 준다.
  -- 그래서 함수에서 "revoke … from public"만으로는 anon이 막히지 않는다(근거 .loop/research/2026-12-05-function-grants.md).
  grant usage on schema public to anon, authenticated, service_role;
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  alter default privileges in schema public grant all on functions to anon, authenticated, service_role;

  -- Storage: supabase/storage migrations/tenant/0002-storage-schema.sql(Apache-2.0)의 표 열, foldername, RLS.
  -- 그 파일은 첫 마이그레이션이라 지금 운영 스키마와 열이 다를 수 있다. 정책 시험에 필요한 만큼만.
  create schema storage;
  create table storage.buckets (id text primary key, name text not null, owner uuid, public boolean default false,
    created_at timestamptz default now(), updated_at timestamptz default now());
  create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets(id),
    name text, owner uuid, created_at timestamptz default now(), updated_at timestamptz default now(),
    last_accessed_at timestamptz default now(), metadata jsonb);
  alter table storage.objects enable row level security;
  create function storage.foldername(name text) returns text[] language plpgsql as $f$
  declare _parts text[];
  begin
    select string_to_array(name, '/') into _parts;
    return _parts[1:array_length(_parts, 1) - 1];
  end $f$;
  grant usage on schema storage to anon, authenticated, service_role;
  grant all on storage.objects to anon, authenticated, service_role;
  grant select on storage.buckets to anon, authenticated, service_role;
`;

export const A = '00000000-0000-0000-0000-00000000000a';
export const B = '00000000-0000-0000-0000-00000000000b';

/** 새 DB: 바탕 + 마이그레이션 + 사용자 A·B. `as(role, sub, sql)`은 트랜잭션 안에서 그 사용자로 돌리고 되돌린다. */
export async function freshDb() {
  const db = new PGlite();
  await db.exec(SUPABASE_BASE);
  for (const f of MIGRATIONS) await db.exec(readFileSync(new URL(f, DIR), 'utf8'));
  await db.exec(`insert into auth.users values ('${A}'), ('${B}')`);
  const as = async (role, sub, sql) => {
    await db.exec('begin');
    try {
      await db.exec(`set local role ${role}`);
      if (sub) await db.exec(`set local request.jwt.claims = '${JSON.stringify({ sub })}'`);
      return (await db.query(sql)).rows;
    } finally {
      await db.exec('rollback');
    }
  };
  return { db, as, A, B };
}
