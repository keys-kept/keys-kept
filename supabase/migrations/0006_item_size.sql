-- 항목 하나의 크기 상한. 지금까지는 한도가 없어 로그인한 사용자가 행 하나에 수백 MB를 넣을 수 있었다.
-- 표 제약이라 put_item RPC와 다른 모든 쓰기 경로에 똑같이 걸린다.
-- - 암호문 2MiB: 패딩 뒤 평문 약 1.8MiB까지. 긴 설정 파일·키 쌍·가져온 마크다운은 들어가고,
--   큰 파일은 첨부(Storage)의 몫이다. 근거: .loop/research/2026-12-05-item-size.md
-- - nonce 24바이트: XChaCha20-Poly1305 (packages/core/src/crypto/aead.ts NONCE_BYTES)
-- - aad 1KiB: 앱은 {v, id, type}만 넣는다
-- 운영 DB에 이미 상한을 넘는 행이 있으면 이 마이그레이션은 실패한다(check는 기존 행도 검사). Pro는 아직 배포 전이다.
alter table public.items
  add constraint items_ciphertext_size check (octet_length(ciphertext) <= 2097152),
  add constraint items_nonce_size check (octet_length(nonce) = 24),
  add constraint items_aad_size check (octet_length(aad::text) <= 1024);
