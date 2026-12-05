// Edge Function: 클라이언트가 만든 age 백업 파일을 로그인한 사용자 본인 메일로 보낸다 (SPEC §4, Pro).
// 서버는 age 파일을 열 수 없다. 원본 30MB 초과면(Resend 한도는 Base64 뒤 40MB) Storage에 올리고 7일 서명 URL을 메일에 넣는다.
// 요청 처리와 검사는 handler.ts·check.ts에 있고 Node에서 테스트한다. 여기서는 진짜 Supabase·Resend만 잇는다.
//
// 배포: supabase functions deploy backup-mail
// 비밀: supabase secrets set RESEND_API_KEY=... BACKUP_FROM="Vault <backup@yourdomain>"
import { createClient } from 'npm:@supabase/supabase-js@2';
import { handle } from './handler.ts';

const BUCKET = 'backups';

Deno.serve(async (req) => {
  const url = Deno.env.get('SUPABASE_URL')!;
  const resendKey = Deno.env.get('RESEND_API_KEY');
  const service = () => createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  return handle(req, {
    getUser: async (authorization) => {
      const supabase = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { authorization } } });
      const { data, error } = await supabase.auth.getUser();
      return error || !data.user?.email ? null : { id: data.user.id, email: data.user.email };
    },
    upload: async (path, file) => {
      const { error } = await service().storage.from(BUCKET).upload(path, file, { contentType: 'application/octet-stream' });
      return error ? error.message : null;
    },
    signUrl: async (path, ttl) => {
      const { data, error } = await service().storage.from(BUCKET).createSignedUrl(path, ttl);
      return error || !data ? null : data.signedUrl;
    },
    sendMail: async (mail) => {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { authorization: `Bearer ${resendKey}`, 'content-type': 'application/json' },
        body: JSON.stringify(mail),
      });
      return { ok: res.ok, text: res.ok ? '' : await res.text() };
    },
    hasMailKey: Boolean(resendKey),
    from: Deno.env.get('BACKUP_FROM') ?? 'Vault <onboarding@resend.dev>',
    now: () => Date.now(),
  });
});
