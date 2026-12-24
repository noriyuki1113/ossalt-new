/**
 * サイトマップの lastmod の日付を、掲載データから決める（純粋関数のみ）
 *
 * 方針（scripts/sitemap-check.mjs と同じ）：信頼できる日付があるものだけに付ける。日付が無ければ付けない
 * （ビルドした日を全ページに入れるような、内容の変化と関係のない日付は使わない）。
 *   - 手書きの解説の updated（解説を更新した日）
 * 掲載ツールの last_commit は使わない。毎日のデータ更新で動くため、本文が変わらないページまで
 * 「更新」に見え、lastmod が信用されにくくなる（検索エンジンは、正確でない lastmod を使わないことがある）。
 * 未来の日付（時計のずれ・データの誤り）は、データの取得日（meta.built_at）までに切り詰める。
 *
 * node:test から直接読み込めるよう、import を持たない。
 */

function parse(v: string | null | undefined): number | null {
  if (!v) return null;
  const t = Date.parse(v);
  return Number.isNaN(t) ? null : t;
}

/** 候補の日付のうち、いちばん新しいもの（無ければ undefined）。ceiling より新しいものは ceiling にする */
export function latestDate(dates: Array<string | null | undefined>, ceiling?: string | null): Date | undefined {
  let max: number | null = null;
  for (const d of dates) {
    const t = parse(d);
    if (t != null && (max == null || t > max)) max = t;
  }
  if (max == null) return undefined;
  const cap = parse(ceiling);
  return new Date(cap != null && max > cap ? cap : max);
}
