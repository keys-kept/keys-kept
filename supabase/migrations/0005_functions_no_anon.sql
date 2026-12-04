-- put_item·delete_my_account는 로그인한 사용자만 부른다.
-- 0001·0002는 "revoke all ... from public"만 했는데, Supabase는 public 스키마의 새 함수에
-- anon·authenticated·service_role 실행 권한을 따로 준다. 그래서 로그인 안 한 사용자(anon)도 부를 수 있었다.
-- 지금은 auth.uid()가 null이라 아무것도 지우거나 쓰지 못하지만, 그것은 권한이 아니라 우연이다.
-- 근거: Supabase "How can I revoke execution of a Postgres function?"(2026-11-04 수정), .loop/research/2026-12-05-function-grants.md
-- 테스트: supabase/tests/functions.test.mjs (pnpm test:db)
revoke execute on function public.put_item(jsonb) from anon;
revoke execute on function public.delete_my_account() from anon;
