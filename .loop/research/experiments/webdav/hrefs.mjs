// PROPFIND 207 응답에서 href를 접두사와 상관없이 뽑을 수 있는가 (Node에는 DOMParser가 없다)
const samples = {
  nextcloud_d: `<?xml version="1.0"?><d:multistatus xmlns:d="DAV:" xmlns:oc="http://owncloud.org/ns"><d:response><d:href>/remote.php/dav/files/u/vault/</d:href><d:propstat><d:prop><d:resourcetype><d:collection/></d:resourcetype></d:prop></d:propstat></d:response><d:response><d:href>/remote.php/dav/files/u/vault/a%20b.enc</d:href><d:propstat><d:prop><d:getetag>"e1"</d:getetag><d:resourcetype/></d:prop></d:propstat></d:response></d:multistatus>`,
  rfc_D: `<D:multistatus xmlns:D="DAV:"><D:response><D:href>http://www.example.com/vault/</D:href></D:response><D:response><D:href>http://www.example.com/vault/x.enc</D:href></D:response></D:multistatus>`,
  default_ns: `<multistatus xmlns="DAV:"><response><href>/dav/vault/</href></response><response><href>/dav/vault/vault.json</href></response></multistatus>`,
  apache_lp1: `<D:multistatus xmlns:D="DAV:" xmlns:ns0="DAV:"><D:response xmlns:lp1="DAV:"><D:href>/dav/vault/k.enc</D:href><D:propstat><D:prop><lp1:getetag>"2a-5f"</lp1:getetag></D:prop></D:propstat></D:response></D:multistatus>`,
};
const hrefRe = /<(?:[A-Za-z_][\w.-]*:)?href(?:\s[^>]*)?>([^<]*)<\/(?:[A-Za-z_][\w.-]*:)?href>/g;
const names = (xml) => [...xml.matchAll(hrefRe)].map((m) => decodeURIComponent(new URL(m[1].trim(), 'http://x').pathname)).filter((p) => !p.endsWith('/')).map((p) => p.slice(p.lastIndexOf('/') + 1));
const out = { DOMParser: typeof globalThis.DOMParser };
for (const [k, v] of Object.entries(samples)) out[k] = names(v);
console.log(JSON.stringify(out, null, 1));
