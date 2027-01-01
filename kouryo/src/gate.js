// 入口。ログインの確認だけをして、残りは Desk に渡す
const YEAR = 365 * 86400;
const enc = new TextEncoder();
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
async function sign(key, text) {
  const k = await crypto.subtle.importKey('raw', enc.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', k, enc.encode(text)));
}
const equal = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return !d; };
const H = { 'x-frame-options': 'DENY', 'referrer-policy': 'no-referrer', 'x-content-type-options': 'nosniff', 'x-robots-tag': 'noindex', 'cache-control': 'no-store',
  'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'" };
const err = (error, status) => Response.json({ error }, { status, headers: H });

export async function handle(req, env, page) {
  const url = new URL(req.url), key = env.LOGIN_KEY ?? '';
  if (url.pathname === '/') return new Response(page, { headers: { ...H, 'content-type': 'text/html; charset=utf-8' } });
  if (!url.pathname.startsWith('/api/')) return err('見つかりません', 404);
  if (key.length < 16) return err('合言葉（LOGIN_KEY、16文字以上）をCloudflareで登録してください', 503);
  const change = req.method !== 'GET';
  if (change && req.headers.get('origin') !== url.origin) return err('この画面以外からは操作できません', 403);
  const desk = env.DESK.get(env.DESK.idFromName('main'));
  const gate = miss => desk.fetch(new Request(`${url.origin}/api/login-gate`, { method: 'POST', body: JSON.stringify({ miss }) })).then(r => r.json());

  if (url.pathname === '/api/login' && req.method === 'POST') {
    if ((await gate(false)).locked) return err('間違いが続いたため、1時間ほど止めています', 429);
    const { pass } = await req.json().catch(() => ({}));
    if (!equal(await sign(key, 'p' + String(pass ?? '')), await sign(key, 'p' + key))) { await gate(true); return err('合言葉が違います', 401); }
    const exp = Math.floor(Date.now() / 1000) + YEAR;
    return Response.json({ ok: true }, { headers: { ...H, 'set-cookie': `k=${exp}.${await sign(key, 'c' + exp)}; Max-Age=${YEAR}; Path=/; HttpOnly; Secure; SameSite=Strict` } });
  }
  const [exp, sig] = (req.headers.get('cookie')?.match(/(?:^|;\s*)k=([^;]+)/)?.[1] ?? '').split('.');
  if (!sig || Number(exp) < Date.now() / 1000 || !equal(sig, await sign(key, 'c' + exp))) return err('ログインしてください', 401);
  if (url.pathname.startsWith('/api/login')) return err('見つかりません', 404);
  return desk.fetch(req);
}
