import { jaUiTag } from "./ja-coverage.ts";
import { licenseGroupOf } from "./compare.ts";
import { formatCompactJa, formatRelativeDays, hasJapanese, isUnmaintained, licenseLabel, type Tool } from "./tools.ts";

/** トップの検索と棚に渡す、1ツール分の軽いデータ */
export type FinderTool = {
  id: string;
  name: string;
  /** GitHubの「持ち主/リポジトリ」（HTMLを軽くするため、共通の前半は省く） */
  gh: string;
  stars: string;
  /** 棚での高さ（%）。スター数の対数 */
  h: number;
  /** カテゴリの並び順（濃淡の切り替えに使う） */
  cat: number;
  facts: string[];
};

const MIN_H = 8;

/** スター数の対数を、棚の高さ（MIN_H〜100%）に直す。スター不明は最も低い高さにする */
export function bookHeight(stars: number | null | undefined, max: number): number {
  if (!stars || stars < 1 || max <= 1) return MIN_H;
  const ratio = Math.log10(stars) / Math.log10(max);
  // 100未満はまれなので、100〜最大の範囲を棚の高さいっぱいに使う
  const floor = 2 / Math.log10(max);
  const scaled = floor < 1 ? (ratio - floor) / (1 - floor) : ratio;
  return Math.round(Math.max(MIN_H, Math.min(100, MIN_H + scaled * (100 - MIN_H))));
}

/** OSI承認以外のライセンスは、名前ではなく種類を出す（オープンソースと誤解させない） */
export function licenseFact(license: string | null): string {
  const group = licenseGroupOf(license);
  if (group === "source-available") return "ソース公開型";
  if (group === "mixed") return "ライセンス混在";
  if (group === "unknown") return "ライセンス未確認";
  return licenseLabel(license).replace(/（.*$/, "");
}

/** 確認できていることだけを並べる。未確認の項目は出さない */
export function finderFacts(tool: Tool): string[] {
  return [
    // 欄の幅で切れても必ず見えるよう、保守停止は先頭に置く
    ...(isUnmaintained(tool) ? ["保守停止の告知あり"] : []),
    licenseFact(tool.license),
    ...(hasJapanese(tool) ? [tool.ja_ui === true ? jaUiTag(tool) : "日本語の資料あり"] : []),
    ...(tool.freshness_days != null ? [`更新 ${formatRelativeDays(tool.freshness_days)}`] : []),
  ];
}

/** 公式が保守停止を告知しているものを後ろに回す（ほかの順は変えない。件数は代替ページと同じに保つ） */
export function maintainedFirst(tools: Tool[]): Tool[] {
  return [...tools.filter((t) => !isUnmaintained(t)), ...tools.filter(isUnmaintained)];
}

/** カテゴリの並び順で全ツールを並べる。カテゴリの中はスターの多い順 */
export function buildFinder(
  tools: Tool[],
  categories: Array<{ slug: string; nameJa: string }>,
  competitors: Array<{ slug: string; tools: Tool[] }>,
): { tools: FinderTool[]; groups: Record<string, number[]> } {
  const max = Math.max(1, ...tools.map((t) => t.stars_num ?? 0));
  const order = new Map(categories.map((c, i) => [c.slug, i]));
  const rank = (t: Tool) => order.get(t.category ?? "") ?? categories.length;
  const sorted = [...tools].sort((a, b) => rank(a) - rank(b) || (b.stars_num ?? 0) - (a.stars_num ?? 0));
  const index = new Map(sorted.map((t, i) => [t.id, i]));
  return {
    tools: sorted.map((t) => ({
      id: t.id,
      name: t.name,
      gh: (t.github_url ?? "").replace("https://github.com/", ""),
      stars: formatCompactJa(t.stars_num),
      h: bookHeight(t.stars_num, max),
      cat: rank(t),
      facts: finderFacts(t),
    })),
    groups: Object.fromEntries(
      competitors.map((c) => [c.slug, maintainedFirst(c.tools).map((t) => index.get(t.id)).filter((i): i is number => i !== undefined)]),
    ),
  };
}
