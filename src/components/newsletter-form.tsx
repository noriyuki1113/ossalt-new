"use client";

/**
 * ニュースレター（変化レポート）の購読フォーム。送信処理は src/lib/newsletter.ts（差し替え可能）。
 * 送信先か送り方が未設定のときは何も出さない。メールアドレスは計測に送らない。
 */
import Link from "next/link";
import { useState } from "react";
import { Turnstile } from "@/components/turnstile";
import { trackEvent } from "@/lib/analytics";
import { FORMS, isEmailLike } from "@/lib/forms";
import { needsTurnstile, resolveProvider, subscribe } from "@/lib/newsletter";

type Status = "idle" | "sending" | "done" | "accepted" | "invalid" | "error";

export function NewsletterForm({ from }: { from: string }) {
  const provider = resolveProvider(FORMS.newsletterProvider);
  const endpoint = FORMS.newsletterEndpoint;
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [resetKey, setResetKey] = useState(0);
  const [status, setStatus] = useState<Status>("idle");

  if (!provider || !endpoint) return null;
  const turnstile = needsTurnstile(provider);
  if (turnstile && !FORMS.turnstileSiteKey) return null;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const v = email.trim();
    if (!isEmailLike(v)) {
      setStatus("invalid");
      return;
    }
    if (turnstile && !token) return;
    setStatus("sending");
    const r = await subscribe(provider!, endpoint!, { email: v, from, turnstileToken: token });
    if (r.ok) {
      setStatus(r.confirmed ? "done" : "accepted");
      trackEvent("newsletter_submit", { from });
      return;
    }
    setStatus(r.reason === "invalid" ? "invalid" : "error");
    if (turnstile) {
      setToken("");
      setResetKey((k) => k + 1);
    }
  }

  return (
    <section className="newsletter panel mt2" aria-labelledby="newsletter-h">
      <div className="panel__body">
        <h2 id="newsletter-h" className="h3" style={{ marginTop: 0 }}>変化レポートをメールで受け取る</h2>
        <p className="muted" style={{ fontSize: "0.875rem" }}>
          {"Star数の増減・更新状況・リリースなど、このページの主な変化をメールでお知らせします（配信の頻度は決まりしだいお知らせします）。いつでも停止できます。"}
        </p>
        {status === "done" || status === "accepted" ? (
          <p className="notice notice--info" role="status">
            {status === "done"
              ? "お申し込みを受け付けました。配信の準備ができしだい、ご登録のアドレスにお送りします。"
              : "お申し込みを送信しました。確認のメールが届いた場合は、その案内に沿って登録を完了してください。"}
          </p>
        ) : (
          <form className="newsletter__form" onSubmit={onSubmit} noValidate>
            <label className="sr-only" htmlFor="newsletter-email">メールアドレス</label>
            <input
              id="newsletter-email"
              className="input"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="メールアドレス"
              maxLength={254}
              value={email}
              aria-invalid={status === "invalid" ? true : undefined}
              onChange={(e) => setEmail(e.target.value)}
            />
            <button type="submit" className="btn btn--primary" disabled={status === "sending" || (turnstile && !token)}>
              {status === "sending" ? "送信しています…" : "購読する"}
            </button>
            {turnstile && FORMS.turnstileSiteKey && <Turnstile siteKey={FORMS.turnstileSiteKey} onToken={setToken} resetKey={resetKey} />}
          </form>
        )}
        {status === "invalid" && <p className="consult__error" role="alert">メールアドレスの形を確認してください。</p>}
        {status === "error" && <p className="consult__error" role="alert">送信できませんでした。時間をおいてもう一度お試しください。</p>}
        <p className="muted" style={{ fontSize: "0.75rem", marginBottom: 0 }}>
          {"メールアドレスの扱いは"}
          <Link href="/privacy/#forms">プライバシーポリシー</Link>
          {"をご覧ください。"}
        </p>
      </div>
    </section>
  );
}
