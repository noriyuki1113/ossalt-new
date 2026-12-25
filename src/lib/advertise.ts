/**
 * 広告の案内ページ（/advertise/）で使う、問い合わせメールの下書きと、公開する実績の数値
 */

export const INQUIRY_SUBJECT = "スポンサー掲載について";

/** 問い合わせメールの記入欄。メールアプリが開かない人のために、ページにも同じ項目を表示する */
export const INQUIRY_FIELDS = [
  "会社名",
  "ご担当者名",
  "掲載したいサービス（名前とURL）",
  "希望のページ（例：Slackの代替ページ）",
  "希望の時期",
  "ご質問など",
] as const;

/** 件名と記入欄が入った mailto のURL（改行は RFC 6068 に従い CRLF） */
export function inquiryMailto(mail: string): string {
  const body = ["ossalt.jp のスポンサー掲載について問い合わせます。", "", ...INQUIRY_FIELDS.map((f) => `■ ${f}：\r\n`)].join("\r\n");
  return `mailto:${mail}?subject=${encodeURIComponent(INQUIRY_SUBJECT)}&body=${encodeURIComponent(body)}`;
}

/**
 * AIの回答での引用の回数（サイト全体の合計）。出典：Bing Webmaster Tools「AI Performance」の Citations。
 * 訪問数でも、スポンサー枠の表示回数でもない。更新するときは、期間と回数を必ず一緒に直す。
 */
export const AI_CITATIONS = {
  from: "2026-11-26",
  to: "2026-12-23",
  count: 1333,
} as const;
