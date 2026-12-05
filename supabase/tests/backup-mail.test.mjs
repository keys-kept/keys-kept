// backup-mail 함수의 입력 검사: 받는 주소는 로그인한 본인 메일만, 파일 이름은 앱이 만드는 모양만,
// 메일 HTML에 넣는 값은 이스케이프, 첨부는 Base64 뒤 40MB(Resend 한도) 안에서만.
// 근거: .loop/research/2026-12-05-backup-mail.md. Deno 없이 Node 24의 .ts 실행으로 돈다.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { recipient, isBackupFileName, escapeHtml, fitsAttachment, MAX_ATTACH_BYTES } from '../functions/backup-mail/check.ts';

test('받는 주소: 비어 있거나 본인 메일이면 본인 메일, 다른 주소면 null', () => {
  assert.equal(recipient('me@example.com', null), 'me@example.com');
  assert.equal(recipient('me@example.com', ''), 'me@example.com');
  assert.equal(recipient('me@example.com', ' Me@Example.com '), 'me@example.com');
  assert.equal(recipient('me@example.com', 'other@example.com'), null);
  assert.equal(recipient('me@example.com', 'me@example.com, other@example.com'), null);
});

test('파일 이름: 앱이 만드는 vault-YYYY-MM-DD.age 같은 이름만', () => {
  for (const ok of ['vault-2026-12-05.age', 'vault_2026.12.05.age', 'a.age']) assert.equal(isBackupFileName(ok), true, ok);
  for (const bad of [
    'vault.txt', '.age', 'x.age.exe', '../x.age', 'a/b.age', 'a\\b.age',
    '<b>x</b>.age', 'x".age', 'a b.age', 'é.age', `${'a'.repeat(101)}.age`,
  ]) assert.equal(isBackupFileName(bad), false, bad);
});

test('HTML 이스케이프: & < > " \' 다섯 글자', () => {
  assert.equal(escapeHtml(`<a href="x">'&'</a>`), '&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;');
  assert.equal(escapeHtml('vault-2026-12-05.age'), 'vault-2026-12-05.age');
});

test('첨부 한도: Base64 뒤 40MB가 되는 원본 30MB까지만 첨부', () => {
  const MB = 1024 * 1024;
  assert.equal(MAX_ATTACH_BYTES, 30 * MB);
  assert.ok(Math.ceil(MAX_ATTACH_BYTES / 3) * 4 <= 40 * MB);
  assert.equal(fitsAttachment(30 * MB), true);
  assert.equal(fitsAttachment(30 * MB + 1), false);
  assert.equal(fitsAttachment(35 * MB), false); // 지금 코드는 40MB까지 첨부하려다 Resend에서 거절된다
});
