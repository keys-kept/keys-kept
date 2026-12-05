// backup-mail 요청 처리. Supabase·Resend는 index.ts가 넣어 주는 함수(Deps)로만 쓴다.
// 그래서 Deno 없이 Node 24에서 가짜 의존성으로 테스트한다(supabase/tests/backup-mail-handler.test.mjs).
// 근거: .loop/research/2026-12-05-backup-mail.md
import { recipient, isBackupFileName, escapeHtml, fitsAttachment } from './check.ts';

export interface Mail {
  from: string;
  to: string;
  subject: string;
  html: string;
  attachments: { filename: string; content: string }[];
}

export interface Deps {
  /** Authorization 헤더로 로그인한 사용자. 아니면 null. */
  getUser(authorization: string): Promise<{ id: string; email: string } | null>;
  /** backups 버킷에 올린다. 실패하면 오류 문구. */
  upload(path: string, file: File): Promise<string | null>;
  /** 서명 URL. 실패하면 null. */
  signUrl(path: string, ttlSeconds: number): Promise<string | null>;
  sendMail(mail: Mail): Promise<{ ok: boolean; text: string }>;
  hasMailKey: boolean;
  from: string;
  now(): number;
}

const SIGNED_URL_TTL = 7 * 24 * 60 * 60;
const AGE_HEADER = 'age-encryption.org/v1';

export async function handle(req: Request, d: Deps): Promise<Response> {
  if (req.method !== 'POST') return new Response('method not allowed', { status: 405 });
  const user = await d.getUser(req.headers.get('authorization') ?? '');
  if (!user?.email) return new Response('unauthorized', { status: 401 });

  const form = await req.formData();
  // 받는 주소는 본인 메일뿐. 폼의 to는 비우거나 본인 메일이어야 한다(남에게 보내는 중계가 되지 않게).
  const requested = form.get('to');
  const to = recipient(user.email, typeof requested === 'string' ? requested : null);
  if (!to) return new Response('backups are sent only to your own email', { status: 400 });

  const file = form.get('file');
  if (!(file instanceof File) || !isBackupFileName(file.name)) return new Response('file (vault-….age) required', { status: 400 });
  // age 헤더 검사: 평문이 실수로 올라오는 것을 막는다.
  const head = new TextDecoder().decode(new Uint8Array(await file.slice(0, AGE_HEADER.length).arrayBuffer()));
  if (head !== AGE_HEADER) return new Response('not an age file', { status: 400 });
  if (!d.hasMailKey) return new Response('RESEND_API_KEY not set', { status: 500 });

  const name = escapeHtml(file.name);
  let html = `<p>Vault 백업 파일 <b>${name}</b> (${(file.size / 1024 / 1024).toFixed(1)} MB)입니다.</p>
<p>앱이 없어도 <code>age -d ${name}</code> 으로 풀 수 있습니다. 백업 비밀번호는 메일에 없습니다.</p>`;
  const attachments: Mail['attachments'] = [];

  if (fitsAttachment(file.size)) {
    attachments.push({ filename: file.name, content: base64(new Uint8Array(await file.arrayBuffer())) });
  } else {
    // Resend 한도는 Base64 뒤 40MB. 넘으면 본인 폴더(0003 정책과 같은 `<user_id>/…`)에 올리고 링크를 보낸다.
    const path = `${user.id}/${d.now()}-${file.name}`;
    const upErr = await d.upload(path, file);
    if (upErr) return new Response(`storage: ${upErr}`, { status: 500 });
    const url = await d.signUrl(path, SIGNED_URL_TTL);
    if (!url) return new Response('sign url failed', { status: 500 });
    html += `<p>파일이 커서 첨부 대신 7일간 유효한 링크를 보냅니다: <a href="${escapeHtml(url)}">${name}</a></p>`;
  }

  const res = await d.sendMail({ from: d.from, to, subject: `[Vault] 백업 ${file.name}`, html, attachments });
  if (!res.ok) return new Response(`resend: ${res.text}`, { status: 502 });
  return Response.json({ ok: true, attached: attachments.length > 0 });
}

function base64(bytes: Uint8Array): string {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
