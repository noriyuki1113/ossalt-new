/**
 * "n8n@2.43.7" のようなリリースタグを、Cloudflare のメール保護が
 * メールアドレスと誤認しないよう「@」の前後に分ける。
 * 表示側は2つの間に <wbr /> を挟む（見た目は変わらない）。
 */
export function splitReleaseTag(tag: string): [string, string] | null {
  const i = tag.indexOf("@");
  if (i < 0) return null;
  return [tag.slice(0, i + 1), tag.slice(i + 1)];
}
