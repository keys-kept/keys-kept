-- my_usage 뷰를 부르는 사람 권한으로 돌게 한다.
-- 뷰는 기본으로 만든 사람(소유자) 권한으로 돌아 items의 RLS를 건너뛴다. 그래서 다른 사용자와
-- 로그인 안 한 사용자(anon)도 모든 사용자의 user_id·항목 수·용량을 볼 수 있었다.
-- security_invoker(PostgreSQL 15+)를 켜면 items의 "own items" 정책이 그대로 적용돼 자기 줄만 보인다.
-- 근거: Supabase 데이터베이스 린트 0010 security_definer_view, .loop/research/2026-12-05-supabase-rls.md
-- 테스트: supabase/tests/rls.test.mjs (pnpm test:db)
alter view public.my_usage set (security_invoker = on);
