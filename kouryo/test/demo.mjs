// 手元で画面を試す（ZennとQiitaは代役。本物には送らない）
import http from 'node:http'; import fs from 'node:fs';
import { handle } from '../src/gate.js'; import { world } from './fake.mjs';
const w = world(); w.desk.now = () => Date.now();
const env = { LOGIN_KEY: 'demo-demo-demo-demo', DESK: { idFromName: x => x, get: () => ({ fetch: r => w.desk.fetch(r) }) } };
setInterval(async () => { if (w.alarm != null && w.alarm <= Date.now()) { w.alarm = null; w.t = Date.now(); await w.desk.alarm(); } }, 500);
http.createServer(async (q, s) => {
  const ch = []; for await (const c of q) ch.push(c);
  const r = await handle(new Request('http://localhost:8788' + q.url, { method: q.method, headers: q.headers, body: ch.length ? Buffer.concat(ch) : undefined }), env, fs.readFileSync(new URL('../src/page.html', import.meta.url), 'utf8'));
  s.writeHead(r.status, Object.fromEntries(r.headers)); s.end(Buffer.from(await r.arrayBuffer()));
}).listen(8788, () => console.log('http://localhost:8788  合言葉: demo-demo-demo-demo'));
