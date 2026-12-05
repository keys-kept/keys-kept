import { MAX_ATTACH_RAW, escapeHtml } from './mod.ts';
const b64len = (n) => Math.ceil(n / 3) * 4;
const MB = 1024 * 1024;
console.log('node', process.version);
console.log('raw 40MB -> base64', (b64len(40 * MB) / MB).toFixed(1), 'MB (Resend 한도 40MB 넘음)');
console.log('MAX_ATTACH_RAW', (MAX_ATTACH_RAW / MB).toFixed(2), 'MB -> base64', (b64len(MAX_ATTACH_RAW) / MB).toFixed(2), 'MB');
console.log(escapeHtml('<a href="https://evil">x</a>.age'));
console.log('실제 base64', Buffer.alloc(MAX_ATTACH_RAW).toString('base64').length <= 40 * MB);
