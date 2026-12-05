-- items_keys·devices 칸 크기 상한. 0006이 items를 막은 뒤 남은 구멍: 이 표들도 RLS "for all"로 열려 있어
-- 로그인한 사용자가 칸 하나에 아무 크기의 값을 넣을 수 있었다. 표 제약이라 모든 쓰기 경로에 걸린다.
-- - 감싼 키 1024바이트: 앱은 72바이트(nonce 24 + 키 32 + 태그 16)
-- - kdf JSON 텍스트 1024바이트: 앱은 {alg, salt, opslimit, memlimit} 약 81~88자
-- - 기기 이름 200자, platform 50자: 앱은 아직 devices를 쓰지 않지만 긴 모델명·이모지 여유
-- 사용자당 행 수는 걸지 않는다: BEFORE INSERT 트리거는 upsert에도 돌아 같은 id 다시 쓰기(비밀번호 바꾸기)까지 막는다.
-- 근거: .loop/research/2026-12-05-keys-devices-size.md
-- 운영 DB에 이미 상한을 넘는 행이 있으면 이 마이그레이션은 실패한다(check는 기존 행도 검사). Pro는 아직 배포 전이다.
alter table public.items_keys
  add constraint items_keys_wrapped_size check (octet_length(wrapped_key) <= 1024 and octet_length(wrapped_key_recovery) <= 1024),
  add constraint items_keys_kdf_size check (octet_length(kdf::text) <= 1024 and octet_length(kdf_recovery::text) <= 1024);
alter table public.devices
  add constraint devices_name_size check (char_length(name) <= 200),
  add constraint devices_platform_size check (char_length(platform) <= 50);
