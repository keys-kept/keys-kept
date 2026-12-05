import type { FolderFs, WriteCondition } from '../folder/FolderBackend';

/**
 * WebDAV 폴더 하나를 FolderFs로 쓴다 (docs/STRATEGY.md 계획 11). `new FolderBackend({ fs: new WebDavFs(...) })`.
 * 파일 배치·버전 비교·tombstone은 FolderBackend가 하고, 여기서는 요청 네 가지만 한다:
 * 목록 PROPFIND(Depth 1), 읽기 GET, 쓰기 PUT(폴더가 없어 409면 MKCOL 뒤 한 번 더), 지우기 DELETE.
 * 오가는 내용은 FolderBackend가 넘기는 암호문 JSON뿐이다.
 *
 * XML 파서를 쓰지 않는다: Node에는 DOMParser가 없고 필요한 것은 href(파일 이름)뿐이라,
 * 서버마다 다른 이름공간 접두사(d:, D:, 기본, lp1:)에 상관없이 href만 정규식으로 뽑는다(.loop/research/2026-12-05-webdav.md).
 * 브라우저에서 직접 쓰려면 서버가 CORS를 허용해야 한다(Nextcloud 기본은 허용 안 함).
 */
export interface WebDavFsOptions {
  /** 폴더 주소. 예: https://cloud.example/remote.php/dav/files/<user>/keys-kept/ */
  url: string;
  username: string;
  /** 앱 비밀번호. 이 객체 안에만 두고 저장·로그하지 않는다 */
  password: string;
  fetch?: typeof fetch;
}

const HREF = /<(?:[A-Za-z_][\w.-]*:)?href(?:\s[^>]*)?>([^<]*)<\/(?:[A-Za-z_][\w.-]*:)?href>/g;
const PROPFIND_BODY = '<?xml version="1.0" encoding="utf-8"?><d:propfind xmlns:d="DAV:"><d:prop><d:resourcetype/></d:prop></d:propfind>';

export class WebDavFs implements FolderFs {
  private readonly base: URL;
  private readonly auth: string;
  private readonly fetchFn: typeof fetch;

  constructor(opts: WebDavFsOptions) {
    this.base = new URL(opts.url.endsWith('/') ? opts.url : `${opts.url}/`);
    this.auth = `Basic ${utf8Base64(`${opts.username}:${opts.password}`)}`;
    this.fetchFn = opts.fetch ?? ((...a: Parameters<typeof fetch>) => fetch(...a));
  }

  async list(): Promise<string[]> {
    const res = await this.request('PROPFIND', this.base.href, { Depth: '1', 'Content-Type': 'application/xml; charset=utf-8' }, PROPFIND_BODY);
    if (res.status === 404) return [];
    if (res.status !== 207 && !res.ok) throw new Error(`WebDAV PROPFIND ${res.status}`);
    const xml = await res.text();
    const names: string[] = [];
    for (const m of xml.matchAll(HREF)) {
      const raw = m[1]?.trim();
      if (!raw) continue;
      const path = new URL(raw.replace(/&amp;/g, '&'), this.base).pathname;
      if (!path.startsWith(this.base.pathname) || path.endsWith('/')) continue;
      const rest = path.slice(this.base.pathname.length);
      if (rest === '' || rest.includes('/')) continue; // 하위 폴더 안의 것은 우리 파일이 아니다
      names.push(decodeURIComponent(rest));
    }
    return names;
  }

  async read(name: string): Promise<string | null> {
    const res = await this.request('GET', this.fileUrl(name));
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`WebDAV GET ${res.status}`);
    return res.text();
  }

  /** GET과 강한 ETag. 약한 ETag(W/)는 If-Match에서 절대 맞지 않으므로(RFC 9110 13.1.1) 없는 것으로 본다 */
  async readTagged(name: string): Promise<{ text: string | null; tag: string | null }> {
    const res = await this.request('GET', this.fileUrl(name));
    if (res.status === 404) return { text: null, tag: null };
    if (!res.ok) throw new Error(`WebDAV GET ${res.status}`);
    const etag = res.headers.get('etag');
    return { text: await res.text(), tag: etag && !etag.startsWith('W/') ? etag : null };
  }

  async write(name: string, text: string): Promise<void> {
    const res = await this.put(name, text, {});
    if (!res.ok) throw new Error(`WebDAV PUT ${res.status}`);
  }

  /** 조건부 PUT. 412(다른 기기가 먼저 씀)면 false */
  async writeIf(name: string, text: string, cond: WriteCondition): Promise<boolean> {
    const res = await this.put(name, text, 'etag' in cond ? { 'If-Match': cond.etag } : { 'If-None-Match': '*' });
    if (res.status === 412) return false;
    if (!res.ok) throw new Error(`WebDAV PUT ${res.status}`);
    return true;
  }

  private async put(name: string, text: string, extra: Record<string, string>): Promise<Response> {
    const put = () => this.request('PUT', this.fileUrl(name), { 'Content-Type': 'application/octet-stream', ...extra }, text);
    let res = await put();
    if (res.status === 409) {
      // 폴더가 아직 없다(RFC 4918: 부모 컬렉션이 없으면 409). 만들고 한 번 더.
      const mk = await this.request('MKCOL', this.base.href);
      if (!mk.ok && mk.status !== 405) throw new Error(`WebDAV MKCOL ${mk.status}`);
      res = await put();
    }
    return res;
  }

  async remove(name: string): Promise<void> {
    const res = await this.request('DELETE', this.fileUrl(name));
    if (!res.ok && res.status !== 404) throw new Error(`WebDAV DELETE ${res.status}`);
  }

  private fileUrl(name: string): string {
    return new URL(encodeURIComponent(name), this.base).href;
  }

  private request(method: string, url: string, headers: Record<string, string> = {}, body?: string): Promise<Response> {
    return this.fetchFn(url, { method, headers: { Authorization: this.auth, ...headers }, body: body ?? null });
  }
}

function utf8Base64(s: string): string {
  let bin = '';
  for (const b of new TextEncoder().encode(s)) bin += String.fromCharCode(b);
  return btoa(bin);
}
