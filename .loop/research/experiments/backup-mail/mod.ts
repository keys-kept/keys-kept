// Node 24가 타입 주석 있는 .ts를 Deno 없이 불러오는지 본다.
export const MAX_ATTACH_RAW: number = Math.floor((40 * 1024 * 1024) / 4) * 3;
export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}
