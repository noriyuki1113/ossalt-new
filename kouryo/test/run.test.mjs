import test from 'node:test'; import A from 'node:assert/strict';
import { toQiita, toZenn, parseFrontMatter, inspect, zennTopic } from '../src/convert.js';
import { handle } from '../src/gate.js'; import { world } from './fake.mjs';
const H = 3600e3, job = async (w, a, s) => (await w.api('articles/' + a.id)).jobs[s];
const art = o => ({ title: 't', tags: ['a'], body: 'b', slug: 'abcdefghijkl', ...o });

test('Zenn記法をQiita記法に直す', () => {
  const r = toQiita(':::message alert\n注意\n:::\n\n::::details 中身 <x>\n:::message\n内\n:::\n::::\n\n```diff js:a.js\n+ a\n```\n\n![図](https://x/y.png =250x)\n\n$$\na\n$$\n\n@[card](https://e.com)').body;
  for (const s of [':::note alert\n注意\n:::', '<summary>中身 &lt;x&gt;</summary>\n\n:::note info\n内\n:::\n\n</details>', '```diff_js:a.js', '<img src="https://x/y.png" alt="図" width="250">', '```math\na\n```', '\nhttps://e.com']) A.ok(r.includes(s), s + '\n---\n' + r);
});
test('コードの中は変えない', () => { const s = '````md\n:::message\n```\n$$\n@[card](https://a)\n````\n`^[x]`\n'; A.equal(toQiita(s).body, s); });
test('Zennファイルの読み書き', () => {
  const z = toZenn({ title: 'a "b" # c', emoji: '📝', type: 'idea', tags: ['C++', 'Node.js', '個人開発'], body: 'x' }, true);
  A.match(z, /topics: \["cpp","nodejs","個人開発"\]\npublished: true/);
  const p = parseFrontMatter(z); A.equal(p.title, 'a "b" # c'); A.equal(p.type, 'idea'); A.equal(p.body, 'x\n'); A.equal(p.tags.length, 3);
  A.deepEqual(parseFrontMatter('---\ntitle: あ\ntopics:\n  - x\n  - "y"\n---\nb').tags, ['x', 'y']);
});
test('秘密の文字・長い題・画像を止める', () => {
  const has = (o, re) => A.ok(inspect(art(o)).some(c => c.level === 'stop' && re.test(c.text)), String(re));
  has({ body: 'ghp_' + 'a'.repeat(36) }, /GitHub/); has({ title: 'あ'.repeat(71) }, /71字/); has({ body: '![](/images/a.png)' }, /images/); has({ body: '```js\na' }, /閉じて/); has({ tags: [] }, /タグ/);
  A.equal(inspect(art()).length, 0); A.equal(zennTopic('Next.js'), 'nextjs');
});
test('校了しないと予約できない。予約して時間に出る', async () => {
  const w = world(), n = await w.api('articles', 'POST', {});
  const s = await w.api('articles/' + n.id, 'PUT', { updated: n.updated, title: '題', tags: ['a'], body: 'x' });
  A.equal((await w.api(`articles/${n.id}/jobs/qiita`, 'PUT', { at: w.t + H })).s, 400);
  await w.api(`articles/${n.id}/ok`, 'POST', { updated: s.updated });
  await w.api(`articles/${n.id}/jobs/qiita`, 'PUT', { at: w.t + H }); await w.api(`articles/${n.id}/jobs/zenn`, 'PUT', { at: w.t + H });
  await w.to(w.t + H - 1); A.equal(w.qiita.length, 0);
  await w.to(w.t + H); A.equal(w.qiita.length, 1); A.equal(w.qiita[0].private, false);
  A.match(w.text(`articles/${n.slug}.md`), /published: true/); A.equal((await job(w, n, 'zenn')).status, 'done'); A.equal(w.alarm, null);
});
test('予約後に直したら止まる', async () => {
  const w = world(), a = await w.write(); await w.api(`articles/${a.id}/jobs/qiita`, 'PUT', { at: w.t + H });
  await w.api('articles/' + a.id, 'PUT', { updated: a.updated, body: '直し' }); await w.to(w.t + 2 * H);
  A.equal((await job(w, a, 'qiita')).status, 'held'); A.equal(w.qiita.length, 0);
});
test('返事が途切れても二重に出さない', async () => {
  const w = world(), a = await w.write(); w.fail = m => m === 'POST' ? 'lost' : null;
  await w.api(`articles/${a.id}/jobs/qiita`, 'PUT', {}); await w.to(w.t + H);
  A.equal(w.qiita.length, 1); A.equal((await job(w, a, 'qiita')).status, 'done');
});
test('途中で落ちても二重に出さない', async () => {
  const w = world(), a = await w.write(); await w.api(`articles/${a.id}/jobs/qiita`, 'PUT', {});
  w.desk.q(`UPDATE jobs SET status='running', started=?`, w.t); w.qiita.push({ id: 'q1', title: '記事', url: 'u', created_at: new Date(w.t).toISOString() });
  await w.to(w.t + H); A.equal(w.qiita.length, 1); A.equal((await job(w, a, 'qiita')).remote, 'q1');
});
test('つながらない時は4回で止まる', async () => {
  const w = world(), a = await w.write(); w.fail = () => 'down'; await w.api(`articles/${a.id}/jobs/qiita`, 'PUT', {}); await w.to(w.t + 9 * H);
  A.equal((await job(w, a, 'qiita')).status, 'failed'); A.equal(w.log.filter(x => x.startsWith('POST')).length, 1);
});
test('403で24時間休む', async () => {
  const w = world(), a = await w.write(), b = await w.write('別'); w.fail = m => m === 'POST' ? new Response('', { status: 403 }) : null;
  await w.api(`articles/${a.id}/jobs/qiita`, 'PUT', {}); await w.to(w.t + H); w.fail = null;
  await w.api(`articles/${b.id}/jobs/qiita`, 'PUT', {}); await w.to(w.t + H); A.equal((await job(w, b, 'qiita')).status, 'held'); A.equal(w.qiita.length, 0);
});
test('1日1本。空きを案内する', async () => {
  const w = world(), a = await w.write(), b = await w.write('別'); await w.api(`articles/${a.id}/jobs/zenn`, 'PUT', { at: w.t + H });
  const r = await w.api(`articles/${b.id}/jobs/zenn`, 'PUT', { at: w.t + 2 * H }); A.equal(r.s, 409);
  A.equal((await w.api(`articles/${b.id}/jobs/zenn`, 'PUT', { at: r.slot })).s, 200); A.ok(r.slot >= w.t + 25 * H);
});
test('試し送り→公開→直し', async () => {
  const w = world(), a = await w.write(); const put = (s, d) => w.api(`articles/${a.id}/jobs/${s}`, 'PUT', d);
  await put('qiita', { trial: true }); await put('zenn', { trial: true }); await w.to(w.t + H);
  A.equal(w.qiita[0].private, true); A.match(w.text(`articles/${a.slug}.md`), /published: false/);
  await put('qiita', {}); await put('zenn', {}); await w.to(w.t + H); A.equal(w.qiita.length, 1); A.equal(w.qiita[0].private, false); A.match(w.text(`articles/${a.slug}.md`), /published: true/);
  A.equal((await put('qiita', { trial: true })).s, 400);
  const s = await w.api('articles/' + a.id, 'PUT', { updated: a.updated, body: '直し', crosslink: true }); await w.api(`articles/${a.id}/ok`, 'POST', { updated: s.updated });
  A.equal((await job(w, a, 'qiita')).stale, true); await put('qiita', {}); await w.to(w.t + H);
  A.match(w.qiita[0].body, /直し[\s\S]*zenn\.dev\/me/); A.equal((await job(w, a, 'qiita')).stale, false);
});
test('Zennで公開されなければ知らせる。他の記事は上書きしない', async () => {
  const w = world(), a = await w.write(); w.zennUp = false; await w.api(`articles/${a.id}/jobs/zenn`, 'PUT', {}); await w.to(w.t + 3 * H);
  A.match((await job(w, a, 'zenn')).error, /デプロイ/);
  const v = world(), b = await v.write(); v.files[`articles/${b.slug}.md`] = { content: Buffer.from('元').toString('base64'), sha: 'z' };
  await v.api(`articles/${b.id}/jobs/zenn`, 'PUT', {}); await v.to(v.t + H); A.equal(v.text(`articles/${b.slug}.md`), '元'); A.equal((await job(v, b, 'zenn')).status, 'failed');
});
test('6時間以上遅れたら出さない', async () => {
  const w = world(), a = await w.write(); await w.api(`articles/${a.id}/jobs/qiita`, 'PUT', { at: w.t + H }); w.t += 8 * H; await w.desk.alarm(); A.equal(w.qiita.length, 0);
});
test('ログインと入口', async () => {
  const w = world(), env = { LOGIN_KEY: 'k'.repeat(16), DESK: { idFromName: x => x, get: () => ({ fetch: r => w.desk.fetch(r) }) } };
  const go = (p, o = {}) => handle(new Request('https://x' + p, o), env, 'page'), post = (p, b, h = {}) => go(p, { method: 'POST', body: JSON.stringify(b), headers: { origin: 'https://x', ...h } });
  A.equal((await go('/')).status, 200); A.equal((await go('/api/articles')).status, 401); A.equal((await post('/api/login', { pass: 'k'.repeat(16) }, { origin: 'https://evil' })).status, 403);
  const ok = await post('/api/login', { pass: 'k'.repeat(16) }), cookie = ok.headers.get('set-cookie').split(';')[0];
  A.equal((await go('/api/articles', { headers: { cookie } })).status, 200); A.equal((await go('/api/articles', { headers: { cookie: cookie + 'x' } })).status, 401);
  A.equal((await post('/api/login-gate', { miss: true })).status, 401);
  for (let i = 0; i < 10; i++) await post('/api/login', { pass: 'x' }); A.equal((await post('/api/login', { pass: 'k'.repeat(16) })).status, 429);
  A.equal((await handle(new Request('https://x/api/articles'), { ...env, LOGIN_KEY: '' }, '')).status, 503);
});
test('Zennで未公開のまま送り直しても、取り消しても「公開済み」にしない', async () => {
  const w = world(), a = await w.write(), put = () => w.api(`articles/${a.id}/jobs/zenn`, 'PUT', {}); w.zennUp = false;
  await put(); await w.to(w.t + 3 * H); A.equal((await job(w, a, 'zenn')).status, 'failed');
  await put(); await w.to(w.t + 3 * H); A.equal((await job(w, a, 'zenn')).status, 'failed');
  await put(); await w.api(`articles/${a.id}/jobs/zenn`, 'DELETE'); A.notEqual((await job(w, a, 'zenn')).status, 'done');
  await w.to(w.t + 3 * H); A.equal((await job(w, a, 'zenn')).status, 'failed');
  w.zennUp = true; await put(); await w.to(w.t + H); const j = await job(w, a, 'zenn'); A.equal(j.status, 'done'); A.equal(j.error, null);
});
test('公開リポジトリには、Zennの試し送りをしない', async () => {
  const w = world(), a = await w.write(); w.repoPrivate = false;
  await w.api(`articles/${a.id}/jobs/zenn`, 'PUT', { trial: true }); await w.to(w.t + H);
  const j = await job(w, a, 'zenn'); A.equal(j.status, 'failed'); A.match(j.error, /非公開/); A.deepEqual(w.files, {});
  A.equal((await w.api('test', 'POST', {})).zenn.ok, false);
});
test('送れたか不明の間に直した原稿は、校了し直すまで出さない。出すときも二重にしない', async () => {
  const w = world(), a = await w.write(), put = d => w.api(`articles/${a.id}/jobs/qiita`, 'PUT', d);
  w.fail = m => m === 'POST' ? 'down' : null; await put({}); await w.to(w.t + 2e3); A.equal((await job(w, a, 'qiita')).status, 'unsure'); w.fail = null;
  const s = await w.api('articles/' + a.id, 'PUT', { updated: a.updated, body: '未校了' });
  await w.to(w.t + H); A.equal((await job(w, a, 'qiita')).status, 'held'); A.equal(w.qiita.length, 0);
  // 実は送れていた場合
  w.qiita.push({ id: 'q1', title: '記事', url: 'u', private: true, body: '本文', created_at: new Date(w.t).toISOString() });
  await w.api(`articles/${a.id}/ok`, 'POST', { updated: s.updated }); await put({}); await w.to(w.t + H);
  A.equal(w.qiita.length, 1); A.match(w.qiita[0].body, /未校了/); A.equal(w.qiita[0].private, false); A.equal((await job(w, a, 'qiita')).status, 'done');
});
test('Zenn版へのリンクを付けられなかったら知らせ、後から付けられる', async () => {
  const w = world(), a = await w.write('記事', { crosslink: true }); const put = s => w.api(`articles/${a.id}/jobs/${s}`, 'PUT', {});
  await put('qiita'); await w.to(w.t + H); A.match((await job(w, a, 'qiita')).error, /リンク/); A.doesNotMatch(w.qiita[0].body, /zenn\.dev/);
  await put('zenn'); await w.to(w.t + H); await put('qiita'); await w.to(w.t + H);
  A.equal((await job(w, a, 'qiita')).error, null); A.match(w.qiita[0].body, /zenn\.dev\/me/);
});
