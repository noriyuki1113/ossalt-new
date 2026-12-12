/**
 * 「導入・移行の相談」への導線。送信先（NEXT_PUBLIC_CONSULT_ENDPOINT）と
 * スパム対策（NEXT_PUBLIC_TURNSTILE_SITE_KEY）の両方が設定されているときだけ出す（送れないフォームへ誘導しない）。
 *
 * 相談に応じるのは運営者で、実績・件数・料金は書かない（データにないため）。
 */
import Link from "next/link";
import { FORMS, consultHref } from "@/lib/forms";

export const CONSULT_ENABLED = Boolean(FORMS.consultEndpoint && FORMS.turnstileSiteKey);

export function ConsultCta({
  from,
  target,
  teamSize,
  title = "導入・移行の相談",
  lede = "どの候補が合うか、今のデータをどう移すかなど、導入や移行について運営者に相談できます。",
}: {
  /** 計測用の入口の名前（例："tool" / "diagnosis"） */
  from: string;
  /** フォームの「検討中のSaaS・OSS」に入れておく値 */
  target?: string | null;
  teamSize?: string | null;
  title?: string;
  lede?: string;
}) {
  if (!CONSULT_ENABLED) return null;
  return (
    <aside className="notice notice--info mt2 consult-cta" aria-label={title}>
      <strong>{title}</strong>
      <br />
      {lede}
      <br />
      <Link
        className="btn btn--sm mt1"
        href={consultHref({ from, target, teamSize })}
        data-umami-event="consult_entry"
        data-umami-event-from={from}
      >
        導入・移行の相談をする
      </Link>
    </aside>
  );
}
