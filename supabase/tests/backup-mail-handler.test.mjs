// backup-mail 요청 처리(handler.ts)를 가짜 Supabase·Resend로 돌린다. Deno·네트워크 없이 Node 24에서.
// 근거: .loop/research/2026-12-05-backup-mail.md
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handle } from '../functions/backup-mail/handler.ts';

const AGE = 'age-encryption.org/v1\n';
const MB = 1024 * 1024;

/** 가짜 의존성. 보낸 메일·올린 파일을 기록한다. */
function fakes({ user = { id: 'u1', email: 'me@example.com' } } = {}) {
  const sent = [];
  const uploaded = [];
  return {
    sent, uploaded,
    deps: {
      getUser: async (auth) => (auth === 'Bearer ok' ? user : null),
      upload: async (path) => { uploaded.push(path); return null; },
      signUrl: async (path) => `https://storage.example/${path}?token=t`,
      sendMail: async (mail) => { sent.push(mail); return { ok: true, text: '' }; },
      hasMailKey: true,
      from: 'Vault <backup@example.com>',
      now: () => 1700000000000,
    },
  };
}

function post({ name = 'vault-2026-12-05.age', body = AGE + 'x', to, size } = {}) {
  const form = new FormData();
  const bytes = size ? new Uint8Array(size) : new TextEncoder().encode(body);
  if (size) bytes.set(new TextEncoder().encode(AGE));
  form.set('file', new File([bytes], name));
  if (to !== undefined) form.set('to', to);
  return new Request('https://fn.example/backup-mail', { method: 'POST', headers: { authorization: 'Bearer ok' }, body: form });
}

test('본인 메일로 첨부해서 보낸다', async () => {
  const f = fakes();
  const res = await handle(post(), f.deps);
  assert.equal(res.status, 200);
  assert.equal(f.sent.length, 1);
  assert.equal(f.sent[0].to, 'me@example.com');
  assert.equal(f.sent[0].attachments.length, 1);
});

test('다른 주소로 보내 달라고 하면 400이고 아무것도 보내지 않는다', async () => {
  const f = fakes();
  const res = await handle(post({ to: 'victim@example.org' }), f.deps);
  assert.equal(res.status, 400);
  assert.equal(f.sent.length, 0);
});

test('로그인하지 않았으면 401', async () => {
  const f = fakes();
  const req = new Request('https://fn.example/backup-mail', { method: 'POST', headers: { authorization: 'Bearer bad' }, body: new FormData() });
  assert.equal((await handle(req, f.deps)).status, 401);
});

test('앱이 만들지 않는 파일 이름은 400 (HTML·경로에 들어가지 않는다)', async () => {
  for (const name of ['<a href="https://evil">x</a>.age', '../x.age', 'x.txt']) {
    const f = fakes();
    const res = await handle(post({ name }), f.deps);
    assert.equal(res.status, 400, name);
    assert.equal(f.sent.length + f.uploaded.length, 0, name);
  }
});

test('age 파일이 아니면 400', async () => {
  const f = fakes();
  assert.equal((await handle(post({ body: 'plain text' }), f.deps)).status, 400);
  assert.equal(f.sent.length, 0);
});

test('원본 30MB를 넘으면 첨부 대신 본인 폴더에 올리고 링크를 보낸다', async () => {
  const f = fakes();
  const res = await handle(post({ size: 30 * MB + 1 }), f.deps);
  assert.equal(res.status, 200);
  assert.equal(f.sent[0].attachments.length, 0);
  assert.equal(f.uploaded.length, 1);
  assert.ok(f.uploaded[0].startsWith('u1/'), f.uploaded[0]);
  assert.match(f.sent[0].html, /https:\/\/storage\.example\/u1\//);
});

test('메일 키가 없으면 500', async () => {
  const f = fakes();
  f.deps.hasMailKey = false;
  assert.equal((await handle(post(), f.deps)).status, 500);
});
