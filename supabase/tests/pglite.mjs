// 테스트용 Postgres: PGlite(WASM) 위에 Supabase가 기본으로 깔아 두는 것만 흉내 내고 마이그레이션을 올린다.
// - 역할 anon·authenticated·service_role, auth.users, auth.uid()(Supabase와 같은 정의), supabase_realtime 발행
// - 0003_backups_bucket.sql은 storage 스키마가 필요해 여기서는 올리지 않는다(진짜 Supabase에서 확인할 일).
// 근거와 한계: .loop/research/2026-12-05-supabase-rls.md
import { PGlite } from '@electric-sql/pglite';
import { readFileSync, readdirSync } from 'node:fs';

const DIR = new URL('../migrations/', import.meta.url);
const NEEDS_STORAGE = new Set(['0003_backups_bucket.sql']);
export const MIGRATIONS = readdirSync(DIR).filter((f) => f.endsWith('.sql') && !NEEDS_STORAGE.has(f)).sort();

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
