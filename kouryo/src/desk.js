import { parseFrontMatter, toZenn, toQiita, inspect } from './convert.js';

const MIN = 60e3, HOUR = 60 * MIN;
export const GAP = 24 * HOUR;          // 1サイトにつき1日1本
const LATE = 6 * HOUR;                 // これより遅れたら出さずに止める
const SITES = ['zenn', 'qiita'];
const LABEL = { zenn: 'Zenn', qiita: 'Qiita' };
class Stop extends Error {}            // やり直しても直らない失敗
class Retry extends Error { constructor(m, wait) { super(m); this.wait = wait; } }
const json = (d, status = 200) => Response.json(d, { status, headers: { 'cache-control': 'no-store' } });
const b64 = s => { let o = ''; for (const c of new TextEncoder().encode(s)) o += String.fromCharCode(c); return btoa(o); };
const unb64 = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), c => c.charCodeAt(0)));

export class Desk {
  constructor(ctx, env) {
    this.ctx = ctx; this.env = env;
    this.now = () => Date.now();
    this.http = (u, o = {}) => fetch(u, { signal: AbortSignal.timeout(20000), ...o });
    this.q = (s, ...p) => ctx.storage.sql.exec(s, ...p).toArray();
    this.q(`CREATE TABLE IF NOT EXISTS articles(id TEXT PRIMARY KEY, slug TEXT UNIQUE, title TEXT, emoji TEXT, type TEXT, tags TEXT, body TEXT, crosslink INTEGER, ok INTEGER, updated INTEGER)`);
    this.q(`CREATE TABLE IF NOT EXISTS jobs(article TEXT, site TEXT, due INTEGER, trial INTEGER, status TEXT, tries INTEGER DEFAULT 0, error TEXT, remote TEXT, url TEXT, public_at INTEGER, started INTEGER, sent INTEGER, PRIMARY KEY(article, site))`);
    this.q(`CREATE TABLE IF NOT EXISTS kv(k TEXT PRIMARY KEY, v TEXT)`);
  }
  kv(k) { return this.q('SELECT v FROM kv WHERE k=?', k)[0]?.v; }
  setKv(k, v) { this.q('INSERT INTO kv VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v', k, String(v)); }
  ready(site) { return site === 'qiita' ? !!this.env.QIITA_TOKEN : !!(this.env.GITHUB_TOKEN && this.env.GITHUB_REPO && this.env.ZENN_USER); }

  article(id) {
    const a = this.q('SELECT * FROM articles WHERE id=?', id)[0];
    return a && { ...a, tags: JSON.parse(a.tags) };
  }
  view(a) {
    const jobs = Object.fromEntries(this.q('SELECT * FROM jobs WHERE article=?', a.id).map(j => [j.site, { ...j, stale: !!j.sent && j.sent < a.updated }]));
    return { ...a, jobs, checks: inspect(a), qiitaBody: toQiita(a.body).body };
  }
  set(j, f) {
    const k = Object.keys(f);
    this.q(`UPDATE jobs SET ${k.map(x => x + '=?').join()} WHERE article=? AND site=?`, ...k.map(x => f[x]), j.article, j.site);
    Object.assign(j, f);
  }
  async arm() {
    const d = this.q(`SELECT MIN(due) d FROM jobs WHERE status IN ('waiting','running','unsure','pushed')`)[0].d;
    if (d == null) await this.ctx.storage.deleteAlarm(); else await this.ctx.storage.setAlarm(Math.max(d, this.now() + 1000));
  }

  freeSlot(site, at, except) {
    const used = this.q(`SELECT COALESCE(public_at, due) t FROM jobs WHERE site=? AND article<>? AND (public_at IS NOT NULL OR (trial=0 AND status IN ('waiting','running','unsure')))`, site, except).map(r => r.t).sort((a, b) => a - b);
    let t = at;
    for (const u of used) if (Math.abs(t - u) < GAP) t = u + GAP + 10 * MIN;
    return t;
  }

  async fetch(req) {
    const { pathname } = new URL(req.url);
    const [, , root, id, sub, site] = pathname.split('/');
    const m = req.method;
    const data = m === 'GET' || m === 'DELETE' ? {} : await req.json();
    if (root === 'login-gate') {        // 合言葉の総当たりを止める
      const k = `miss:${Math.floor(this.now() / HOUR)}`;
      const n = Number(this.kv(k) ?? 0);
      if (data.miss) { this.q(`DELETE FROM kv WHERE k LIKE 'miss:%' AND k<>?`, k); this.setKv(k, n + 1); }
      return json({ locked: n >= 10 });
    }
    if (root === 'articles' && !id && m === 'GET')
      return json({
        ready: { zenn: this.ready('zenn'), qiita: this.ready('qiita') },
        articles: this.q('SELECT * FROM articles ORDER BY updated DESC').map(a => { const { body, qiitaBody, ...v } = this.view({ ...a, tags: JSON.parse(a.tags) }); return v; }),
      });
    if (root === 'articles' && !id && m === 'POST') {
      const a = { id: crypto.randomUUID(), slug: crypto.randomUUID().replace(/-/g, '').slice(0, 14), title: '', emoji: '📝', type: 'tech', tags: [], body: '', crosslink: 0 };
      this.q('INSERT INTO articles VALUES(?,?,?,?,?,?,?,?,0,?)', a.id, a.slug, a.title, a.emoji, a.type, '[]', a.body, 0, this.now());
      return json(this.view(this.article(a.id)));
    }
    if (root === 'test' && m === 'POST') return json(await this.testConnections());
    const a = root === 'articles' && id ? this.article(id) : null;
    if (!a) return json({ error: '見つかりません' }, 404);
    if (!sub && m === 'GET') return json(this.view(a));
    if (!sub && m === 'PUT') return this.save(a, data);
    if (!sub && m === 'DELETE') {
      if (this.q(`SELECT 1 FROM jobs WHERE article=? AND status IN ('running','unsure')`, id).length) return json({ error: '送っている途中なので消せません' }, 409);
      this.q('DELETE FROM jobs WHERE article=?', id); this.q('DELETE FROM articles WHERE id=?', id);
      await this.arm(); return json({ ok: true });
    }
    if (sub === 'ok' && m === 'POST') {
      if (data.updated !== a.updated) return json({ error: '別の画面で直されています。開き直してください' }, 409);
      this.q('UPDATE articles SET ok=1 WHERE id=?', id);
      return json(this.view(this.article(id)));
    }
    if (sub === 'jobs' && SITES.includes(site)) {
      const j = this.q('SELECT * FROM jobs WHERE article=? AND site=?', id, site)[0];
      if (j && ['running', 'unsure'].includes(j.status)) return json({ error: '送っている途中です。少し待ってください' }, 409);
      if (m === 'DELETE') {
        if (j?.remote) this.set(j, site === 'zenn' && j.public_at ? { status: 'pushed', tries: 0, due: this.now(), error: null } : { status: 'done', error: null }); else this.q('DELETE FROM jobs WHERE article=? AND site=?', id, site);
        await this.arm(); return json(this.view(a));
      }
      if (m === 'PUT') return this.book(a, site, j, data);
    }
    return json({ error: '見つかりません' }, 404);
  }

  async save(a, d) {
    if (d.updated !== a.updated) return json({ error: '別の画面で直されています。開き直してください' }, 409);
    const fm = typeof d.body === 'string' ? parseFrontMatter(d.body) : null;
    const n = { ...a, ...Object.fromEntries(['slug', 'title', 'emoji', 'type', 'body'].filter(k => typeof d[k] === 'string').map(k => [k, d[k]])) };
    if (Array.isArray(d.tags)) n.tags = d.tags.map(String);
    if (fm) Object.assign(n, fm);
    n.type = n.type === 'idea' ? 'idea' : 'tech';
    n.tags = [...new Set(n.tags.map(t => t.trim().replace(/^#/, '')).filter(Boolean))];
    n.emoji ||= '📝'; n.crosslink = d.crosslink ? 1 : 0;
    if (n.body.length > 300000) return json({ error: '本文が長すぎます（30万字まで）' }, 400);
    if (n.slug !== a.slug) {
      if (this.q(`SELECT 1 FROM jobs WHERE article=? AND site='zenn' AND remote IS NOT NULL`, a.id).length) return json({ error: 'Zennに送った後は、URLの文字を変えられません' }, 400);
      if (this.q('SELECT 1 FROM articles WHERE slug=? AND id<>?', n.slug, a.id).length) return json({ error: '同じURLの記事があります' }, 400);
    }
    const same = ['slug', 'title', 'emoji', 'type', 'body', 'crosslink'].every(k => n[k] === a[k]) && JSON.stringify(n.tags) === JSON.stringify(a.tags);
    if (!same) this.q('UPDATE articles SET slug=?,title=?,emoji=?,type=?,tags=?,body=?,crosslink=?,ok=0,updated=? WHERE id=?',
      n.slug, n.title, n.emoji, n.type, JSON.stringify(n.tags), n.body, n.crosslink, Math.max(this.now(), a.updated + 1), a.id);
    return json(this.view(this.article(a.id)));
  }

  async book(a, site, j, d) {
    if (!this.ready(site)) return json({ error: `${LABEL[site]}がまだつながっていません` }, 400);
    const stops = inspect(a).filter(c => c.level === 'stop' && (c.site === site || c.site === 'both'));
    if (stops.length) return json({ error: stops[0].text }, 400);
    if (!a.ok) return json({ error: '先に「校了する」を押してください' }, 400);
    const trial = d.trial ? 1 : 0, now = this.now();
    if (trial && j?.public_at) return json({ error: '公開した記事は、非公開の試し送りに戻せません' }, 400);
    const due = d.at == null ? now : Number(d.at);
    if (!Number.isFinite(due) || due < now - 5 * MIN) return json({ error: '過去の日時です' }, 400);
    if (!trial && !j?.public_at) {
      const slot = this.freeSlot(site, due, a.id);
      if (slot !== due) return json({ error: `${LABEL[site]}に出すのは1日1本までです`, slot }, 409);
    }
    this.q(`INSERT INTO jobs(article,site,due,trial,status) VALUES(?,?,?,?,'waiting') ON CONFLICT(article,site) DO UPDATE SET due=excluded.due,trial=excluded.trial,status='waiting',tries=0,error=NULL`, a.id, site, due, trial);
    await this.arm();
    return json(this.view(a));
  }

  async alarm() {
    for (const j of this.q(`SELECT * FROM jobs WHERE status IN ('waiting','running','unsure','pushed') AND due<=? ORDER BY due LIMIT 4`, this.now())) {
      try { await this.run(j); } catch (e) {
        if (e instanceof Stop) this.set(j, { status: 'failed', error: e.message });
        else {
          const tries = j.tries + 1;
          // 送った後か分からない失敗は unsure にして、次回は必ず相手側を調べる
          const status = j.status === 'running' ? 'unsure' : j.status;
          if (tries >= 4) this.set(j, { status: 'failed', tries, error: `${e.message}。${status === 'unsure' ? LABEL[j.site] + 'に出ていないか見てから、やり直してください' : '時間をおいてやり直してください'}` });
          else this.set(j, { status, tries, error: e.message, due: this.now() + (e.wait ?? [5, 15, 60][tries - 1] * MIN) });
        }
      }
    }
    await this.arm();
  }

  async run(j) {
    const a = this.article(j.article), now = this.now();
    if (j.status === 'pushed') return this.confirmZenn(j);
    if (j.status === 'waiting') {
      if (!a.ok) return this.set(j, { status: 'held', error: '予約の後に直したため、校了し直すまで止めています' });
      if (!j.tries && now - j.due > LATE) return this.set(j, { status: 'held', error: '予定から6時間以上遅れたため、出さずに止めました' });
      const pause = Number(this.kv(`pause:${j.site}`) ?? 0);
      if (pause > now) return this.set(j, { status: 'held', error: `${LABEL[j.site]}に断られてから24時間は送りません` });
    }
    if (j.status === 'running') this.set(j, { status: 'unsure' });   // 前回、途中で落ちた
    if (!a.ok) return this.set(j, { status: 'held', error: `送れたか分からない間に直されたため、止めました。${LABEL[j.site]}に出ていないか見てから、校了し直してください` });
    return j.site === 'qiita' ? this.sendQiita(a, j) : this.sendZenn(a, j);
  }

  async call(site, url, o = {}, pass = []) {
    let r;
    const auth = site === 'qiita' ? this.env.QIITA_TOKEN : this.env.GITHUB_TOKEN;
    try {
      r = await this.http(url, { ...o, headers: { authorization: `Bearer ${auth}`, 'content-type': 'application/json', accept: 'application/json', 'user-agent': 'kouryo' } });
    } catch { throw new Retry('相手のサイトにつながりませんでした'); }
    if (r.ok || pass.includes(r.status)) return r;
    const who = site === 'qiita' ? 'Qiita' : 'GitHub';
    if (r.status === 401) throw new Stop(`${who}のトークンが無効です。作り直してください`);
    if (r.status === 429) throw new Retry(`${who}の回数制限にかかりました`, HOUR);
    if (r.status === 403) {
      if (site === 'qiita' && o.method) this.setKv('pause:qiita', this.now() + GAP);
      throw new Stop(`${who}に断られました（403）。権限か、アカウントの制限を確かめてください`);
    }
    if (r.status >= 500) throw new Retry(`${who}側の不具合です（${r.status}）`);
    throw new Stop(`${who}が受け付けませんでした（${r.status}）`);
  }

  async sendQiita(a, j) {
    const api = 'https://qiita.com/api/v2';
    let item;
    if (!j.remote && j.started) {
      const list = await (await this.call('qiita', `${api}/authenticated_user/items?per_page=30`)).json();
      item = list.find(x => x.title === a.title && Date.parse(x.created_at) >= j.started - MIN);
      // 予約し直した後は中身や公開範囲が変わっていることがあるので、見つけた記事を上書きする
      if (item && j.status === 'waiting') { this.set(j, { remote: item.id }); item = null; }
    }
    const sent = a.updated;
    let note = null;
    if (!item) {
      let body = toQiita(a.body).body;
      const z = this.q(`SELECT url FROM jobs WHERE article=? AND site='zenn' AND public_at IS NOT NULL AND status='done' AND error IS NULL`, a.id)[0];
      if (a.crosslink && z?.url) body += `\n---\n\nこの記事はZennにも載せています。\n\n${z.url}\n`;
      else if (a.crosslink && !j.trial) note = 'Zennの公開を確認できていないため、Zenn版へのリンクは付けていません';
      const payload = JSON.stringify({ title: a.title, body, tags: a.tags.map(name => ({ name, versions: [] })), private: !!j.trial });
      this.set(j, { status: 'running', started: this.now() });
      const r = await this.call('qiita', `${api}/items${j.remote ? '/' + j.remote : ''}`, { method: j.remote ? 'PATCH' : 'POST', body: payload }, [404]);
      if (r.status === 404) throw new Stop('Qiita側で記事が消えています');
      item = await r.json();
    }
    this.set(j, { status: 'done', error: note, remote: item.id, url: item.url, sent, public_at: j.public_at ?? (j.trial ? null : this.now()) });
  }

  async sendZenn(a, j) {
    const branch = this.env.GITHUB_BRANCH || 'main', path = `articles/${a.slug}.md`;
    const url = `https://api.github.com/repos/${this.env.GITHUB_REPO}/contents/${path}`;
    const text = toZenn(a, !j.trial);
    if (j.trial) {
      const repo = await (await this.call('zenn', `https://api.github.com/repos/${this.env.GITHUB_REPO}`)).json();
      if (repo.private !== true) throw new Stop('GitHubのリポジトリが公開なので、試し送りをすると誰でも原稿を読めます。リポジトリを非公開に変えてから、やり直してください');
    }
    const cur = await this.call('zenn', `${url}?ref=${encodeURIComponent(branch)}`, {}, [404]);
    const old = cur.status === 404 ? null : await cur.json();
    const same = old && unb64(old.content) === text;
    if (old && !same && !j.remote) throw new Stop('GitHubに同じURLの別の記事があります。上書きせずに止めました');
    if (!same) {
      this.set(j, { status: 'running', started: this.now() });
      await this.call('zenn', url, { method: 'PUT', body: JSON.stringify({ message: `${old ? '更新' : '追加'}: ${a.title}`, content: b64(text), branch, ...(old && { sha: old.sha }) }) });
    }
    this.set(j, {
      remote: path, sent: a.updated, error: null, tries: 0,
      public_at: j.public_at ?? (j.trial ? null : this.now()),
      url: j.trial ? null : `https://zenn.dev/${this.env.ZENN_USER}/articles/${a.slug}`,
      ...(j.trial ? { status: 'done' } : { status: 'pushed', due: this.now() + 3 * MIN }),
    });
  }

  // GitHubに置いても、Zennの上限や確認待ちで公開されないことがある
  async confirmZenn(j) {
    let code = 0;
    try { code = (await this.http(j.url, { headers: { 'user-agent': 'kouryo' } })).status; } catch { code = 0; }   // つながらない時は、公開されたか分からない扱い
    if (code === 200) return this.set(j, { status: 'done', error: null });
    const tries = j.tries + 1;
    if (tries < 3) return this.set(j, { tries, due: this.now() + [0, 15, 60][tries] * MIN });
    this.set(j, code === 404
      ? { status: 'failed', error: 'GitHubには置けましたが、Zennで公開されていません。Zennのデプロイ履歴に「確認して公開する」が出ていたら押し、その後に下の「もう一度確かめる」を押してください' }
      : { status: 'done', error: 'Zennで公開されたかは確かめられませんでした' });
  }

  async testConnections() {
    const out = {};
    for (const [site, url] of [['qiita', 'https://qiita.com/api/v2/authenticated_user'], ['zenn', `https://api.github.com/repos/${this.env.GITHUB_REPO}`]]) {
      if (!this.ready(site)) { out[site] = { ok: false, text: '設定が足りません' }; continue; }
      try {
        const d = await (await this.call(site, url)).json();
        out[site] = site === 'qiita' ? { ok: true, text: `@${d.id} につながりました` }
          : d.permissions?.push === false ? { ok: false, text: 'GitHubに書き込む権限がありません' }
          : d.private !== true ? { ok: false, text: 'GitHubのリポジトリが公開です。原稿を誰でも読めるので、非公開に変えてください' } : { ok: true, text: `${d.full_name} につながりました` };
      } catch (e) { out[site] = { ok: false, text: e.message }; }
    }
    return out;
  }
}
