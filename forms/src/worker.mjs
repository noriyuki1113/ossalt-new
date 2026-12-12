/**
 * ossalt.jp のフォームの受け口（Cloudflare Workers）
 *
 *   POST /consult     … 導入・移行の相談。Turnstile を検証し、運営者にメールで知らせる
 *   POST /newsletter  … ニュースレターの登録の申し込み。Turnstile を検証し、運営者にメールで知らせる
 *                       （配信サービスが決まるまでの仮の受け口。サービスが決まったら、
 *                        サイト側の NEXT_PUBLIC_NEWSLETTER_ENDPOINT をそのサービスに向け替えればよい）
 *
 * 送信したデータは、この Worker には保存しない（メールで運営者に届けるだけ）。
 * メールは Cloudflare Email Service の send_email バインディング（env.EMAIL.send）で送る。
 * 送り先を「確認済みの宛先アドレス」（Email Routing の Destination addresses）にすると、
 * どのプランでも無料で、送信の上限にも数えられない（2026-12 時点の公式ドキュメント）。
 *
 * 設定（wrangler.toml の [vars] と、wrangler secret put で入れるシークレット）は README.md を参照。
 * 宛先のメールアドレスは公開リポジトリに書かないため、シークレット（NOTIFY_TO）で渡す。
 */
import { consultErrors, isEmailLike, normalizeConsult } from "./validate.mjs";

const SITEVERIFY = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const MAX_BODY = 16 * 1024;

function allowedOrigins(env) {
  return String(env?.ALLOWED_ORIGINS || "https://ossalt.jp")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function corsHeaders(request, env) {
  const origin = request.headers.get("Origin");
  const ok = origin && allowedOrigins(env).includes(origin);
  return {
    ...(ok ? { "Access-Control-Allow-Origin": origin } : {}),
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    Vary: "Origin",
  };
}

function json(request, env, data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...corsHeaders(request, env) },
  });
}

/** Turnstile のトークンを検証する（https://developers.cloudflare.com/turnstile/get-started/server-side-validation/） */
export async function verifyTurnstile(token, secret, ip, fetchImpl = fetch) {
  if (!secret || typeof token !== "string" || !token || token.length > 2048) return false;
  const body = new FormData();
  body.append("secret", secret);
  body.append("response", token);
  if (ip) body.append("remoteip", ip);
  try {
    const res = await fetchImpl(SITEVERIFY, { method: "POST", body });
    const out = await res.json();
    return out?.success === true;
  } catch {
    return false;
  }
}

async function readJson(request) {
  const len = Number(request.headers.get("Content-Length") || "0");
  if (len > MAX_BODY) return null;
  const text = await request.text();
  if (text.length > MAX_BODY) return null;
  try {
    const v = JSON.parse(text);
    return v && typeof v === "object" && !Array.isArray(v) ? v : null;
  } catch {
    return null;
  }
}

const TEAM_LABELS = { "1": "自分だけ", "2-10": "2〜10人", "11-50": "11〜50人", "51-300": "51〜300人", "301+": "301人以上", unknown: "未定・わからない" };

export function consultMail(input, from) {
  const lines = [
    "ossalt.jp の相談フォームから送信がありました。",
    "",
    `お名前：${input.name}`,
    `会社名：${input.company || "（未記入）"}`,
    `メール：${input.email}`,
    `検討中のSaaS／OSS：${input.target}`,
    `人数：${TEAM_LABELS[input.teamSize] ?? input.teamSize}`,
    `送信元のページ：${from || "（不明）"}`,
    "",
    "相談内容：",
    input.message,
  ];
  return {
    // 件名に改行が入らないよう、clean 済みの1行の値だけを使う
    subject: `【ossalt.jp 相談】${input.target.slice(0, 60)}（${input.name.slice(0, 30)}）`,
    text: lines.join("\n"),
  };
}

async function sendMail(env, { subject, text, replyTo }) {
  if (!env?.EMAIL || !env.NOTIFY_TO || !env.NOTIFY_FROM) throw new Error("mail_not_configured");
  await env.EMAIL.send({
    from: { email: env.NOTIFY_FROM, name: "ossalt.jp フォーム" },
    to: env.NOTIFY_TO,
    ...(replyTo ? { replyTo } : {}),
    subject,
    text,
  });
}

export async function handle(request, env, deps = {}) {
  const fetchImpl = deps.fetch ?? fetch;
  const url = new URL(request.url);
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders(request, env) });
  if (url.pathname !== "/consult" && url.pathname !== "/newsletter") return json(request, env, { ok: false, error: "not_found" }, 404);
  if (request.method !== "POST") return json(request, env, { ok: false, error: "method_not_allowed" }, 405);

  // 許可したサイトのページからの送信だけを受け付ける（ブラウザは Origin を必ず付ける）
  const origin = request.headers.get("Origin");
  if (!origin || !allowedOrigins(env).includes(origin)) return json(request, env, { ok: false, error: "forbidden_origin" }, 403);
  if (!(request.headers.get("Content-Type") || "").includes("application/json")) return json(request, env, { ok: false, error: "bad_content_type" }, 415);

  const body = await readJson(request);
  if (!body) return json(request, env, { ok: false, error: "bad_request" }, 400);

  // 人には見えない入力欄（ボットが埋めやすい）。埋まっていたら、成功を装って何もしない
  if (typeof body.website === "string" && body.website.trim() !== "") return json(request, env, { ok: true });

  const ip = request.headers.get("CF-Connecting-IP") || "";
  const human = await verifyTurnstile(body.turnstileToken, env?.TURNSTILE_SECRET_KEY, ip, fetchImpl);
  if (!human) return json(request, env, { ok: false, error: "turnstile_failed" }, 400);

  try {
    if (url.pathname === "/consult") {
      const input = normalizeConsult(body);
      const fields = consultErrors(input);
      if (fields.length) return json(request, env, { ok: false, error: "invalid", fields }, 422);
      const from = typeof body.from === "string" ? body.from.replace(/[^\w\-/.]/g, "").slice(0, 80) : "";
      await sendMail(env, { ...consultMail(input, from), replyTo: input.email });
      return json(request, env, { ok: true });
    }
    const email = typeof body.email === "string" ? body.email.trim() : "";
    if (!isEmailLike(email)) return json(request, env, { ok: false, error: "invalid", fields: ["email"] }, 422);
    await sendMail(env, {
      subject: "【ossalt.jp】ニュースレター登録の申し込み",
      text: `ニュースレター（変化レポート）の登録の申し込みがありました。\n\nメール：${email}\n\n配信サービスへの登録は、運営者が手で行ってください。`,
    });
    return json(request, env, { ok: true });
  } catch {
    return json(request, env, { ok: false, error: "send_failed" }, 502);
  }
}

export default {
  fetch(request, env) {
    return handle(request, env);
  },
};
