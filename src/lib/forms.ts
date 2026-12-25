/**
 * 導入・移行の相談フォームと、ニュースレター登録の設定・入力検証（純粋関数のみ）
 *
 * このサイトは静的に書き出す（next.config.mjs の output: "export"）ため、サーバーを持たない。
 * フォームの送信先は、ビルド時の環境変数で外から渡す（未設定なら、フォームへの導線を出さない）。
 *   - NEXT_PUBLIC_CONSULT_ENDPOINT    … 相談フォームの送信先URL（例：forms/ の Worker の /consult）
 *   - NEXT_PUBLIC_TURNSTILE_SITE_KEY  … Cloudflare Turnstile のサイトキー（公開値）。未設定ならウィジェットを出さない
 *   - NEXT_PUBLIC_NEWSLETTER_ENDPOINT … ニュースレター登録の送信先URL
 *   - NEXT_PUBLIC_NEWSLETTER_PROVIDER … 送信の形式（"json" または "form"。src/lib/newsletter.ts）
 *
 * 入力の検証は、ブラウザ（forms の表示）と Worker（forms/src/worker.mjs）で同じ規則を使う。
 * Worker 側は同じ規則を JavaScript で持つ（forms/src/validate.mjs）。片方を変えたらもう片方も変える
 * （forms/test/worker.test.mjs と src/lib/forms.test.ts が同じ例を確かめる）。
 *
 * node:test から直接読み込めるよう、import を持たない。
 */

function envUrl(v: string | undefined): string | null {
  const s = v?.trim();
  if (!s) return null;
  // https のURLだけを受け付ける（貼り付けの誤りで、相対パスや http に送らない）
  return /^https:\/\/[^\s]+$/.test(s) ? s : null;
}

function envText(v: string | undefined): string | null {
  const s = v?.trim();
  return s ? s : null;
}

/**
 * フォームの設定。process.env.NEXT_PUBLIC_... は、クライアント側にも埋め込まれるよう、そのまま書く
 * （site.ts の FEATURES と同じ理由。動的な参照は埋め込まれない）。
 */
export const FORMS = {
  consultEndpoint: envUrl(process.env.NEXT_PUBLIC_CONSULT_ENDPOINT),
  turnstileSiteKey: envText(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY),
  newsletterEndpoint: envUrl(process.env.NEXT_PUBLIC_NEWSLETTER_ENDPOINT),
  newsletterProvider: envText(process.env.NEXT_PUBLIC_NEWSLETTER_PROVIDER),
} as const;

/** 相談フォームを受け付けているか（送信先とスパム対策の両方がある）。画面とプライバシーポリシーの両方が、これで決まる */
export function consultOpen(c: Pick<typeof FORMS, "consultEndpoint" | "turnstileSiteKey">): boolean {
  return Boolean(c.consultEndpoint && c.turnstileSiteKey);
}

/** 相談フォームの項目 */
export type ConsultInput = {
  name: string;
  company: string;
  email: string;
  /** 検討中のSaaS／OSS */
  target: string;
  /** 利用する人数（選択肢の値） */
  teamSize: string;
  /** 相談内容 */
  message: string;
};

/** 人数の選択肢（値は Worker 側と共通） */
export const TEAM_SIZE_OPTIONS = [
  { value: "1", label: "自分だけ" },
  { value: "2-10", label: "2〜10人" },
  { value: "11-50", label: "11〜50人" },
  { value: "51-300", label: "51〜300人" },
  { value: "301+", label: "301人以上" },
  { value: "unknown", label: "未定・わからない" },
] as const;

export const CONSULT_LIMITS = {
  name: 100,
  company: 150,
  email: 254,
  target: 200,
  message: 4000,
} as const;

/** メールアドレスの簡易な形の確認（厳密な RFC の判定はしない。届くかどうかは返信で分かる） */
export function isEmailLike(s: string): boolean {
  return s.length <= CONSULT_LIMITS.email && /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[^\s@<>()",;:]+$/.test(s);
}

export type FieldErrors = Partial<Record<keyof ConsultInput, string>>;

/** 改行以外の制御文字を除き、前後の空白を落とす */
function clean(v: unknown, allowNewlines = false): string {
  if (typeof v !== "string") return "";
  const s = allowNewlines
    ? v.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, "")
    : v.replace(/[\u0000-\u001F\u007F]/g, " ");
  return s.trim();
}

/** 入力をそろえる（型の違う値・制御文字を落とす） */
export function normalizeConsult(raw: Record<string, unknown>): ConsultInput {
  return {
    name: clean(raw.name),
    company: clean(raw.company),
    email: clean(raw.email),
    target: clean(raw.target),
    teamSize: clean(raw.teamSize),
    message: clean(raw.message, true),
  };
}

/** 入力の検証。会社名は任意（個人の方からの相談もあるため）。それ以外は必須 */
export function validateConsult(input: ConsultInput): FieldErrors {
  const e: FieldErrors = {};
  if (!input.name) e.name = "お名前を入力してください。";
  else if (input.name.length > CONSULT_LIMITS.name) e.name = `お名前は${CONSULT_LIMITS.name}文字以内で入力してください。`;
  if (input.company.length > CONSULT_LIMITS.company) e.company = `会社名は${CONSULT_LIMITS.company}文字以内で入力してください。`;
  if (!input.email) e.email = "メールアドレスを入力してください。";
  else if (!isEmailLike(input.email)) e.email = "メールアドレスの形を確認してください。";
  if (!input.target) e.target = "検討中のSaaS・OSSを入力してください。";
  else if (input.target.length > CONSULT_LIMITS.target) e.target = `${CONSULT_LIMITS.target}文字以内で入力してください。`;
  if (!TEAM_SIZE_OPTIONS.some((o) => o.value === input.teamSize)) e.teamSize = "人数を選んでください。";
  if (!input.message) e.message = "相談内容を入力してください。";
  else if (input.message.length > CONSULT_LIMITS.message) e.message = `相談内容は${CONSULT_LIMITS.message}文字以内で入力してください。`;
  return e;
}

/** 相談ページへのリンク（どのページから来たかと、検討中のSaaS／OSSを引き継ぐ） */
export function consultHref(opts: { from: string; target?: string | null; teamSize?: string | null }): string {
  const q = new URLSearchParams({ from: opts.from });
  if (opts.target) q.set("target", opts.target);
  if (opts.teamSize) q.set("size", opts.teamSize);
  return `/consult/?${q.toString()}`;
}

/**
 * 診断の人数の回答（diagnosis-types.ts の TeamSize）を、フォームの選択肢に合わせる。
 * 「51人以上（large）」はフォームの2つの選択肢にまたがるため、決めつけずに空（利用者が選ぶ）にする。
 */
const FROM_DIAGNOSIS: Record<string, string> = { solo: "1", small: "2-10", medium: "11-50" };
export function teamSizeFromDiagnosis(v: string | null | undefined): string {
  return (v && FROM_DIAGNOSIS[v]) || "";
}

/** URLの size の値が選択肢にあるときだけ使う */
export function teamSizeFromQuery(v: string | null | undefined): string {
  return TEAM_SIZE_OPTIONS.some((o) => o.value === v) ? (v as string) : "";
}
