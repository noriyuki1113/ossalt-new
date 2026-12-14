/**
 * 比較ページ（/compare/<a>-vs-<b>/）の台帳（純粋関数のみ）
 *
 * 比較ページは「同じ代替対象の、健全度の上位N件どうし」から作る。健全度は毎日の
 * データ更新で変わるため、上位N件が入れ替わると、昨日まであったページが今日は無くなる
 * （404になる）。Search Console の「見つかりませんでした（404）」の検証が通らない原因の1つ。
 *
 * そこで、一度公開した組を data-source/compare-published.json に残し、
 *   - 両方のツールが掲載中で、同じ代替対象のままなら、上位N件から外れてもページを作り続ける
 *     （src/lib/data.ts の getPublishedComparePairs。一覧・文中リンクには出さない）
 *   - 掲載終了・アーカイブなどで作れなくなった組は、代替ページへ転送する（redirects.json）
 * の2つで、公開したURLを404にしない。
 */
import { buildComparePairs, COMPARE_TOP_N } from "../src/lib/compare.ts";
import { slugifyCompetitor } from "../src/lib/tools.ts";

/** "a-vs-b" を [a, b] に分ける。idに "-vs-" を含む場合に備え、今あるidで分けられる位置を優先する */
export function splitCompareSlug(slug, ids = new Set()) {
  let at = slug.indexOf("-vs-");
  const first = at;
  while (at !== -1) {
    const a = slug.slice(0, at);
    const b = slug.slice(at + 4);
    if (ids.has(a) && ids.has(b)) return [a, b];
    at = slug.indexOf("-vs-", at + 1);
  }
  return first === -1 ? [slug, ""] : [slug.slice(0, first), slug.slice(first + 4)];
}

/** 作れなくなった比較ページの転送先：掲載中のツールの代替ページ → 残っているツールのページ → 比較の一覧 */
export function compareRedirectTarget(slug, byId) {
  const [a, b] = splitCompareSlug(slug, new Set(byId.keys()));
  const tools = [byId.get(a), byId.get(b)].filter(Boolean);
  const active = tools.find((t) => !t.github_archived && t.primary_competitor && slugifyCompetitor(t.primary_competitor));
  if (active) return `/alternatives/${slugifyCompetitor(active.primary_competitor)}/`;
  if (tools[0]) return `/tools/${tools[0].id}/`;
  return "/compare/";
}

/**
 * 台帳の更新内容を計算する。
 *   tools：public/data/tools.json（アーカイブ済みを含む全件）
 *   published：台帳の slug の配列
 *   guides：手書きの解説がある組の slug（content/compare/*.md）
 *   redirects：data-source/redirects.json の redirects
 * 返り値：
 *   generated：ページを作る組（昇順）
 *   published：更新後の台帳（昇順・重複なし）
 *   addRedirects：作れなくなり、まだ転送が無い組の転送
 *   removeRedirects：また作れるようになった組の転送（外す。転送ページとページが重なるため）
 */
export function planComparePages({ tools, published, guides, redirects, topN = COMPARE_TOP_N }) {
  const active = tools.filter((t) => !t.github_archived);
  const keep = new Set([...guides, ...published]);
  const generated = buildComparePairs(active, topN, keep).map((p) => p.slug);
  const generatedSet = new Set(generated);
  const nextPublished = [...new Set([...published, ...generated])].sort();
  const byId = new Map(tools.map((t) => [t.id, t]));
  const addRedirects = {};
  for (const slug of nextPublished) {
    const from = `/compare/${slug}/`;
    if (generatedSet.has(slug) || redirects[from]) continue;
    addRedirects[from] = compareRedirectTarget(slug, byId);
  }
  const removeRedirects = Object.keys(redirects)
    .filter((from) => from.startsWith("/compare/") && generatedSet.has(from.slice("/compare/".length, -1)))
    .sort();
  return { generated, published: nextPublished, addRedirects, removeRedirects };
}
