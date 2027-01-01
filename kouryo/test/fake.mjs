// 本物の代わりをする、データベース・Qiita・GitHub・Zenn
import { DatabaseSync } from 'node:sqlite';
import { Desk } from '../src/desk.js';
export function world(env = {}) {
  const db = new DatabaseSync(':memory:');
  const w = { t: Date.parse('2027-01-02T00:00:00Z'), alarm: null, qiita: [], files: {}, log: [], fail: null, zennUp: true, repoPrivate: true };
  const ctx = { storage: { sql: { exec: (s, ...p) => { const st = db.prepare(s); const r = /^\s*SELECT/i.test(s) ? st.all(...p).map(x => ({ ...x })) : (st.run(...p), []); return { toArray: () => r }; } }, setAlarm: async t => { w.alarm = t; }, deleteAlarm: async () => { w.alarm = null; } } };
  w.env = { QIITA_TOKEN: 'q', GITHUB_TOKEN: 'g', GITHUB_REPO: 'me/zenn', ZENN_USER: 'me', ...env };
  w.desk = new Desk(ctx, w.env);
  w.desk.now = () => w.t;
  w.desk.http = async (u, o = {}) => {
    const m = o.method ?? 'GET'; w.log.push(`${m} ${u}`);
    const f = w.fail?.(m, u); if (f instanceof Response) return f; if (f === 'down') throw new Error('down');
    const ok = (d, s = 200) => Response.json(d, { status: s });
    if (u.includes('/authenticated_user/items')) return ok(w.qiita);
    if (u.endsWith('/authenticated_user')) return ok({ id: 'me' });
    if (u.includes('qiita.com/api/v2/items')) {
      const b = JSON.parse(o.body);
      if (m === 'POST') { const it = { ...b, id: 'q' + (w.qiita.length + 1), created_at: new Date(w.t).toISOString() }; it.url = 'https://qiita.com/me/items/' + it.id; w.qiita.push(it); if (f === 'lost') throw new Error('lost'); return ok(it, 201); }
      const it = w.qiita.find(x => u.endsWith('/' + x.id)); return it ? ok(Object.assign(it, b)) : ok({}, 404);
    }
    if (u.includes('/contents/')) {
      const p = u.split('/contents/')[1].split('?')[0];
      if (m === 'GET') return w.files[p] ? ok(w.files[p]) : ok({}, 404);
      const b = JSON.parse(o.body); if (w.files[p] && w.files[p].sha !== b.sha) return ok({}, 409);
      w.files[p] = { content: b.content, sha: 's' + w.log.length }; return ok({}, 201);
    }
    if (u.startsWith('https://api.github.com')) return ok({ full_name: 'me/zenn', private: w.repoPrivate, permissions: { push: true } });
    if (u.startsWith('https://zenn.dev')) return new Response('', { status: w.zennUp ? 200 : 404 });
    throw new Error('想定外 ' + u);
  };
  w.api = async (path, method = 'GET', body) => { const r = await w.desk.fetch(new Request('https://x/api/' + path, { method, body: body && JSON.stringify(body) })); return { s: r.status, ...(await r.json()) }; };
  w.to = async t => { while (w.alarm != null && w.alarm <= t) { w.t = Math.max(w.t, w.alarm); w.alarm = null; await w.desk.alarm(); } w.t = t; };
  w.write = async (title = '記事', extra = {}) => { const a = await w.api('articles', 'POST', {}); const b = await w.api('articles/' + a.id, 'PUT', { updated: a.updated, title, tags: ['Node.js'], body: '本文', ...extra }); return w.api(`articles/${a.id}/ok`, 'POST', { updated: b.updated }); };
  w.text = p => Buffer.from(w.files[p].content, 'base64').toString();
  return w;
}
