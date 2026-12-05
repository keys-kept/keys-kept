// items_keys·devices 칸 상한: 로그인한 사용자가 이 표들로 저장 공간을 남용하지 못하게.
// 앱 값(VaultSession이 만드는 것): 감싼 키 72바이트, kdf JSON 약 81~88자, 사용자당 1행을 같은 id로 upsert.
// 상한: 키 바이트·kdf 텍스트 ≤ 1024, device name ≤ 200자, platform ≤ 50자. 사용자당 행 수는 걸지 않는다
// (BEFORE INSERT 트리거가 upsert에도 돌아 같은 id 다시 쓰기를 막음). 근거: .loop/research/2026-12-05-keys-devices-size.md
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { freshDb } from './pglite.mjs';

// 0007이 들어가기 전에는 실패하는 것이 맞다. 0007을 넣으면 todo를 지운다.
const TODO = { todo: '0007_keys_devices_size.sql 전' };

const K1 = '00000000-0000-0000-0000-0000000003a1';
const D1 = '00000000-0000-0000-0000-0000000003d1';
const KDF = { alg: 'argon2id', salt: '5jLIUY97lKg9krDdGThcUQ==', opslimit: 3, memlimit: 268435456 };

/** SupabaseBackend.putKeys처럼: 로그인한 사용자로 같은 id upsert. bytea는 16진. */
async function setup() {
  const ctx = await freshDb();
  const { as, A } = ctx;
  const putKey = ({ id = K1, bytes = 72, kdf = KDF } = {}) => {
    const hex = 'ab'.repeat(bytes);
    const k = JSON.stringify(kdf).replaceAll("'", "''");
    return as('authenticated', A, `insert into public.items_keys (id, user_id, wrapped_key, wrapped_key_recovery, kdf, kdf_recovery)
      values ('${id}', '${A}', decode('${hex}', 'hex'), decode('${hex}', 'hex'), '${k}', '${k}')
      on conflict (id) do update set wrapped_key = excluded.wrapped_key, kdf = excluded.kdf`);
  };
  const putDevice = ({ name = 'Windows PC', platform = 'web' } = {}) =>
    as('authenticated', A, `insert into public.devices (id, user_id, name, platform) values ('${D1}', '${A}', '${name}', '${platform}')`);
  return { ...ctx, putKey, putDevice };
}

test('앱이 만드는 키 행은 받고, 같은 id로 다시 써도(비밀번호 바꾸기) 받는다', async () => {
  const { putKey } = await setup();
  await putKey();
  await putKey();
});

test('감싼 키 1024바이트까지는 받는다', async () => {
  const { putKey } = await setup();
  await putKey({ bytes: 1024 });
});

test('감싼 키가 1024바이트를 넘으면 거절한다', TODO, async () => {
  const { putKey } = await setup();
  await assert.rejects(putKey({ bytes: 1025 }), /items_keys_wrapped_size/);
});

test('kdf JSON이 1024바이트를 넘으면 거절한다', TODO, async () => {
  const { putKey } = await setup();
  await assert.rejects(putKey({ kdf: { ...KDF, pad: 'x'.repeat(1024) } }), /items_keys_kdf_size/);
});

test('보통 기기 이름은 받는다', async () => {
  const { putDevice } = await setup();
  await putDevice({ name: '내 노트북 💻', platform: 'android' });
});

test('기기 이름 200자·platform 50자까지는 받는다', async () => {
  const { putDevice } = await setup();
  await putDevice({ name: 'x'.repeat(200), platform: 'x'.repeat(50) });
});

test('기기 이름 200자를 넘으면 거절한다', TODO, async () => {
  const { putDevice } = await setup();
  await assert.rejects(putDevice({ name: 'x'.repeat(201) }), /devices_name_size/);
});

test('platform 50자를 넘으면 거절한다', TODO, async () => {
  const { putDevice } = await setup();
  await assert.rejects(putDevice({ platform: 'x'.repeat(51) }), /devices_platform_size/);
});
