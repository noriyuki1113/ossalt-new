/**
 * ニュースレター登録の送信処理（差し替え可能な薄い層）
 *
 * 配信サービスはまだ決めていない。サービスが決まったら、ここに「送り方」を1つ足し、
 * 環境変数 NEXT_PUBLIC_NEWSLETTER_PROVIDER をその名前にするだけで差し替えられるようにする。
 * 画面（src/components/newsletter-form.tsx）は、この subscribe() だけを呼ぶ。
 *
 *   json : 送信先に JSON（{ email, from, turnstileToken }）を POST し、2xx を成功とみなす。
 *          forms/ の Worker（/newsletter）はこの形を受ける。
 *   form : 送信先に、ふつうのフォームの形（email=...）で POST する。多くの配信サービスの
 *          埋め込みフォームの受け口はこの形。ブラウザの制約（CORS）で応答を読めないことが多いため、
 *          送れたら「受け付けた」と表示する（確認メールが届くかで分かる、と画面で案内する）。
 *
 * node:test から直接読み込めるよう、import を持たない。
 */

export type NewsletterProvider = "json" | "form";

export type SubscribeResult = { ok: true; confirmed: boolean } | { ok: false; reason: "invalid" | "failed" };

export type SubscribeRequest = {
  url: string;
  init: RequestInit;
  /** 応答の中身を読めるか（読めない場合は、送れた時点で受け付けたものとする） */
  readable: boolean;
};

export function resolveProvider(v: string | null | undefined): NewsletterProvider | null {
  return v === "json" || v === "form" ? v : null;
}

/** 送信のリクエストを組み立てる（純粋関数。テストで形を確かめる） */
export function buildSubscribeRequest(
  provider: NewsletterProvider,
  endpoint: string,
  data: { email: string; from: string; turnstileToken?: string },
): SubscribeRequest {
  if (provider === "json") {
    return {
      url: endpoint,
      readable: true,
      init: {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: data.email, from: data.from, turnstileToken: data.turnstileToken ?? "" }),
      },
    };
  }
  return {
    url: endpoint,
    readable: false,
    init: {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ email: data.email }).toString(),
    },
  };
}

/** 送り方が Turnstile のトークンを必要とするか（json は forms/ の Worker が検証する） */
export function needsTurnstile(provider: NewsletterProvider): boolean {
  return provider === "json";
}

/** ニュースレターの登録を受け付けているか（newsletter-form.tsx がフォームを出す条件と同じ） */
export function newsletterOpen(c: {
  newsletterEndpoint: string | null;
  newsletterProvider: string | null;
  turnstileSiteKey: string | null;
}): boolean {
  const provider = resolveProvider(c.newsletterProvider);
  if (!provider || !c.newsletterEndpoint) return false;
  return !needsTurnstile(provider) || Boolean(c.turnstileSiteKey);
}

export async function subscribe(
  provider: NewsletterProvider,
  endpoint: string,
  data: { email: string; from: string; turnstileToken?: string },
  fetchImpl: typeof fetch = fetch,
): Promise<SubscribeResult> {
  const req = buildSubscribeRequest(provider, endpoint, data);
  try {
    const res = await fetchImpl(req.url, req.init);
    if (!req.readable) return { ok: true, confirmed: false };
    if (res.status === 422) return { ok: false, reason: "invalid" };
    return res.ok ? { ok: true, confirmed: true } : { ok: false, reason: "failed" };
  } catch {
    return { ok: false, reason: "failed" };
  }
}
