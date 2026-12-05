/**
 * 테스트용 가짜 WebDAV 서버. fetch와 같은 모양의 함수 하나로, 폴더 하나(`root`) 안의 파일만 다룬다.
 * 진짜 서버를 띄우지 않고 WebDavFs가 보내는 요청(PROPFIND·GET·PUT·DELETE·MKCOL)과 ETag 조건을 확인하려고 둔다.
 * `prefix`로 multistatus 응답의 이름공간 모양을 바꿔 서버마다 다른 XML을 흉내 낸다.
 */
export type DavPrefix = 'd' | 'D' | 'default' | 'lp1';

export interface FakeDavRequest {
  method: string;
  path: string;
  headers: Record<string, string>;
  body: string;
}

export interface FakeDav {
  fetch: (input: string, init?: { method?: string; headers?: Record<string, string>; body?: string }) => Promise<Response>;
  /** 이름 → { 내용, ETag } */
  files: Map<string, { text: string; etag: string }>;
  requests: FakeDavRequest[];
  /** 폴더가 만들어졌는가 (처음에는 없음: 첫 PUT은 409, MKCOL 뒤에 됨) */
  collection: boolean;
  /** 테스트가 끼어들 곳: 응답하기 직전에 부른다(동시 쓰기 흉내) */
  beforeRespond?: ((req: FakeDavRequest) => Promise<void>) | undefined;
}

export function fakeDav(opts: { origin?: string; root?: string; prefix?: DavPrefix; collection?: boolean; weakEtags?: boolean } = {}): FakeDav {
  const origin = opts.origin ?? 'https://dav.example';
  const root = opts.root ?? '/remote.php/dav/files/u/keys-kept/';
  const prefix = opts.prefix ?? 'd';
  let etagSeq = 0;
  const dav: FakeDav = {
    files: new Map(),
    requests: [],
    collection: opts.collection ?? true,
    fetch: async (input, init = {}) => {
      const url = new URL(input);
      const req: FakeDavRequest = { method: (init.method ?? 'GET').toUpperCase(), path: url.pathname, headers: lower(init.headers ?? {}), body: init.body ?? '' };
      dav.requests.push(req);
      if (dav.beforeRespond) await dav.beforeRespond(req);
      if (url.origin !== origin) return new Response('wrong origin', { status: 404 });
      if (req.method === 'MKCOL' && req.path === root) {
        if (dav.collection) return new Response(null, { status: 405 });
        dav.collection = true;
        return new Response(null, { status: 201 });
      }
      if (req.method === 'PROPFIND' && req.path === root) {
        if (!dav.collection) return new Response(null, { status: 404 });
        const hrefs = [root, ...[...dav.files.keys()].map((n) => root + encodeURIComponent(n))];
        return new Response(multistatus(prefix, hrefs, origin), { status: 207, headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
      }
      if (!req.path.startsWith(root)) return new Response(null, { status: 404 });
      const name = decodeURIComponent(req.path.slice(root.length));
      const cur = dav.files.get(name);
      if (req.method === 'GET') {
        if (!cur) return new Response(null, { status: 404 });
        return new Response(cur.text, { status: 200, headers: { ETag: cur.etag } });
      }
      if (req.method === 'PUT') {
        if (!dav.collection) return new Response(null, { status: 409 });
        const ifMatch = req.headers['if-match'];
        const ifNone = req.headers['if-none-match'];
        // If-Match는 강한 비교(RFC 9110 13.1.1): 약한 ETag(W/)는 절대 맞지 않는다
        if (ifMatch !== undefined && (!cur || cur.etag.startsWith('W/') || cur.etag !== ifMatch)) return new Response(null, { status: 412 });
        if (ifNone === '*' && cur) return new Response(null, { status: 412 });
        const etag = `${opts.weakEtags ? "W/" : ""}"e${++etagSeq}"`;
        dav.files.set(name, { text: req.body, etag });
        return new Response(null, { status: cur ? 204 : 201, headers: { ETag: etag } });
      }
      if (req.method === 'DELETE') {
        if (!cur) return new Response(null, { status: 404 });
        dav.files.delete(name);
        return new Response(null, { status: 204 });
      }
      return new Response(null, { status: 405 });
    },
  };
  return dav;
}

function lower(h: Record<string, string>): Record<string, string> {
  return Object.fromEntries(Object.entries(h).map(([k, v]) => [k.toLowerCase(), v]));
}

/** 서버마다 다른 multistatus 모양. RFC 4918 예시(D:, 절대 URL), Nextcloud(d:), 기본 이름공간, Apache(lp1:) */
function multistatus(prefix: DavPrefix, hrefs: string[], origin: string): string {
  const res = (h: string) => {
    switch (prefix) {
      case 'd': return `<d:response><d:href>${h}</d:href><d:propstat><d:prop><d:resourcetype/></d:prop><d:status>HTTP/1.1 200 OK</d:status></d:propstat></d:response>`;
      case 'D': return `<D:response><D:href>${origin}${h}</D:href></D:response>`;
      case 'default': return `<response><href>${h}</href></response>`;
      case 'lp1': return `<D:response xmlns:lp1="DAV:"><D:href>${h}</D:href><D:propstat><D:prop><lp1:getetag>"x"</lp1:getetag></D:prop></D:propstat></D:response>`;
    }
  };
  const body = hrefs.map(res).join('');
  switch (prefix) {
    case 'd': return `<?xml version="1.0"?><d:multistatus xmlns:d="DAV:" xmlns:oc="http://owncloud.org/ns">${body}</d:multistatus>`;
    case 'D': return `<?xml version="1.0" encoding="utf-8" ?><D:multistatus xmlns:D="DAV:">${body}</D:multistatus>`;
    case 'default': return `<multistatus xmlns="DAV:">${body}</multistatus>`;
    case 'lp1': return `<D:multistatus xmlns:D="DAV:" xmlns:ns0="DAV:">${body}</D:multistatus>`;
  }
}
