// backup-mail 입력 검사. Deno(함수)와 Node 24(테스트, 타입 제거 실행)가 같이 쓰므로
// 외부 import·enum·namespace 없이 순수 함수만 둔다. 근거: .loop/research/2026-12-05-backup-mail.md

/** Resend 첨부 한도는 Base64 인코딩 뒤 이메일당 40MB. Base64는 3바이트를 4글자로 늘리므로 원본은 30MB까지. */
export const MAX_ATTACH_BYTES = Math.floor((40 * 1024 * 1024) / 4) * 3;

/** 첨부로 보낼 수 있는 크기인가. 넘으면 Storage 서명 URL로 보낸다. */
export function fitsAttachment(size: number): boolean {
  return size <= MAX_ATTACH_BYTES;
}

/**
 * 받는 주소는 로그인한 본인 메일 하나뿐이다(남에게 보내면 우리 발신 주소가 스팸·피싱 중계가 된다).
 * 요청이 주소를 비우면 본인 메일, 본인 메일과 같으면(대소문자·앞뒤 공백 무시) 본인 메일, 그 밖은 null.
 */
export function recipient(userEmail: string, requested: string | null): string | null {
  const want = (requested ?? '').trim();
  if (want === '' || want.toLowerCase() === userEmail.toLowerCase()) return userEmail;
  return null;
}

/** 앱이 만드는 `vault-YYYY-MM-DD.age` 같은 이름만: 영문·숫자·`.`·`_`·`-`, 확장자 앞 1~100자. */
export function isBackupFileName(name: string): boolean {
  return /^[A-Za-z0-9._-]{1,100}\.age$/.test(name) && !name.startsWith('.');
}

/** 메일 HTML에 넣는 값은 검사를 통과했더라도 이스케이프한다. */
export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c);
}
