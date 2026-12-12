"use client";

/**
 * 導入・移行の相談フォーム。送信先は NEXT_PUBLIC_CONSULT_ENDPOINT（src/lib/forms.ts）。
 * 入力した内容は計測（Umami・PostHog）に送らない。送るのは「送信できた」という事実と、どのページから来たかだけ。
 */
import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Turnstile } from "@/components/turnstile";
import { trackEvent } from "@/lib/analytics";
import {
  CONSULT_LIMITS,
  FORMS,
  TEAM_SIZE_OPTIONS,
  normalizeConsult,
  teamSizeFromQuery,
  validateConsult,
  type ConsultInput,
  type FieldErrors,
} from "@/lib/forms";

type Status = "idle" | "sending" | "done" | "error";

export function ConsultForm({ contactEmail }: { contactEmail: string }) {
  return (
    <Suspense fallback={null}>
      <ConsultFormInner contactEmail={contactEmail} />
    </Suspense>
  );
}

/** どのページから来たか（計測と、運営者への通知に使う）。決まった形の値だけを通す */
function cleanFrom(v: string | null): string {
  return v && /^[a-z0-9_-]{1,40}$/.test(v) ? v : "direct";
}

function ConsultFormInner({ contactEmail }: { contactEmail: string }) {
  const sp = useSearchParams();
  const from = cleanFrom(sp.get("from"));
  const [form, setForm] = useState<ConsultInput>(() => ({
    name: "",
    company: "",
    email: "",
    target: (sp.get("target") ?? "").slice(0, CONSULT_LIMITS.target),
    teamSize: teamSizeFromQuery(sp.get("size")),
    message: "",
  }));
  const [website, setWebsite] = useState(""); // ハニーポット（人には見えない）
  const [agree, setAgree] = useState(false);
  const [token, setToken] = useState("");
  const [resetKey, setResetKey] = useState(0);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>("idle");

  const endpoint = FORMS.consultEndpoint;
  const siteKey = FORMS.turnstileSiteKey;

  if (!endpoint || !siteKey) {
    // 送信先かスパム対策が未設定なら、フォームを出さない（送れないフォームは出さない）
    return (
      <div className="notice notice--info">
        {"現在、このページのフォームは受け付けていません。導入・移行のご相談は、"}
        <Link href="/contact/">お問い合わせ</Link>
        {"（"}
        <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
        {"）からご連絡ください。"}
      </div>
    );
  }

  if (status === "done") {
    return (
      <div className="notice notice--info" role="status">
        <strong>送信しました。</strong>
        <br />
        {"内容を確認のうえ、ご入力のメールアドレスにご連絡します。数日たっても返信がない場合は、お手数ですが "}
        <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
        {" までご連絡ください。"}
      </div>
    );
  }

  const set = (k: keyof ConsultInput, v: string) => setForm((f) => ({ ...f, [k]: v }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const input = normalizeConsult(form);
    const errs = validateConsult(input);
    setErrors(errs);
    if (Object.keys(errs).length > 0 || !agree || !token || !endpoint) return;
    setStatus("sending");
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...input, website, from, turnstileToken: token }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus("done");
      trackEvent("consult_submit", { from });
    } catch {
      setStatus("error");
      // トークンは1回しか使えないので、ウィジェットを作り直す
      setToken("");
      setResetKey((k) => k + 1);
    }
  }

  const field = (k: keyof ConsultInput, label: string, required: boolean, input: React.ReactNode) => (
    <div className="consult__row">
      <label className="consult__label" htmlFor={`consult-${k}`}>
        {label}
        <span className={required ? "consult__req" : "consult__opt"}>{required ? "必須" : "任意"}</span>
      </label>
      {input}
      {errors[k] && (
        <p className="consult__error" id={`consult-${k}-error`}>
          {errors[k]}
        </p>
      )}
    </div>
  );

  const common = (k: keyof ConsultInput) => ({
    id: `consult-${k}`,
    name: k,
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": errors[k] ? `consult-${k}-error` : undefined,
  });

  return (
    <form className="consult" onSubmit={onSubmit} noValidate>
      {field("name", "お名前", true,
        <input {...common("name")} className="input" autoComplete="name" maxLength={CONSULT_LIMITS.name} value={form.name} onChange={(e) => set("name", e.target.value)} />)}
      {field("company", "会社名・団体名", false,
        <input {...common("company")} className="input" autoComplete="organization" maxLength={CONSULT_LIMITS.company} value={form.company} onChange={(e) => set("company", e.target.value)} />)}
      {field("email", "メールアドレス", true,
        <input {...common("email")} className="input" type="email" autoComplete="email" inputMode="email" maxLength={CONSULT_LIMITS.email} value={form.email} onChange={(e) => set("email", e.target.value)} />)}
      {field("target", "検討中のSaaS・OSS", true,
        <input {...common("target")} className="input" placeholder="例：Notion から AppFlowy へ" maxLength={CONSULT_LIMITS.target} value={form.target} onChange={(e) => set("target", e.target.value)} />)}
      {field("teamSize", "使う人数", true,
        <select {...common("teamSize")} className="select" value={form.teamSize} onChange={(e) => set("teamSize", e.target.value)}>
          <option value="">選んでください</option>
          {TEAM_SIZE_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>)}
      {field("message", "相談内容", true,
        <textarea {...common("message")} className="input" rows={7} maxLength={CONSULT_LIMITS.message} placeholder="例：今の使い方、移したいデータ、サーバーの有無、時期など" value={form.message} onChange={(e) => set("message", e.target.value)} />)}

      {/* ハニーポット：画面にも読み上げにも出さない。ボットが埋めたら、受け口は何もしない */}
      <div className="consult__hp" aria-hidden="true">
        <label htmlFor="consult-website">website</label>
        <input id="consult-website" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>

      <div className="consult__row">
        <label className="consult__check">
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
          <span>
            <Link href="/privacy/" target="_blank">プライバシーポリシー</Link>
            {"（相談フォームの個人情報の扱い）に同意します"}
          </span>
        </label>
      </div>

      <Turnstile siteKey={siteKey} onToken={setToken} resetKey={resetKey} />

      {status === "error" && (
        <p className="consult__error" role="alert">
          {"送信できませんでした。時間をおいてもう一度お試しいただくか、"}
          <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
          {" までご連絡ください。"}
        </p>
      )}

      <button type="submit" className="btn btn--primary" disabled={status === "sending" || !agree || !token}>
        {status === "sending" ? "送信しています…" : "相談を送信する"}
      </button>
      {(!agree || !token) && (
        <p className="muted" style={{ fontSize: "0.8125rem" }}>
          {"プライバシーポリシーへの同意と、ボット対策の確認（自動で終わることがあります）のあとで送信できます。"}
        </p>
      )}
    </form>
  );
}
