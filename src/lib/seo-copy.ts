/**
 * 検索結果に出るタイトル・説明文の組み立て（純粋関数のみ）
 *
 * 日本語の検索で使われやすい言い方（「〇〇 代替」「〇〇 代わり」「〇〇 オープンソース」
 * 「〇〇とは」）に合わせつつ、掲載データだけから文章を作る。
 * 「無料」など、ツールによって成り立たない言い切りは使わない。
 *
 * node:test から直接読み込めるよう、純粋関数（compare.ts）以外のimportを持たない。
 */
import type { Tool } from "./tools.ts";
import { licenseGroupOf } from "./compare.ts";

/** OSI承認でない「ソース公開型」のライセンスか（サイトのライセンス分類と同じ判定）。「オープンソース」と呼ばないために使う */
export function isSourceAvailable(license: string | null | undefined): boolean {
  return licenseGroupOf(license ?? null) === "source-available";
}

type SeoTool = Pick<
  Tool,
  "name" | "description_ja" | "license" | "license_evidence" | "ja_ui" | "ja_docs" | "docker_available" | "primary_competitor" | "primary_competitor_ja"
>;

function hasJa(t: Pick<Tool, "ja_ui" | "ja_docs">): boolean {
  return t.ja_ui === true || t.ja_docs === "official" || t.ja_docs === "community";
}

/** 「A、B、Cなど」の形に並べる（最大n件） */
function listNames(names: string[], n = 3): string {
  const picked = names.slice(0, n);
  if (picked.length === 0) return "";
  return picked.join("・") + (names.length > n ? "など" : "");
}

/**
 * 文章を max 文字以内に収める。句点（。）で切れるところがあればそこで切り、
 * なければ末尾を「…」にする。
 */
export function clampText(text: string, max: number): string {
  const s = text.trim();
  if (s.length <= max) return s;
  const cut = s.slice(0, max);
  const lastStop = cut.lastIndexOf("。");
  if (lastStop >= max * 0.5) return cut.slice(0, lastStop + 1);
  return cut.slice(0, max - 1) + "…";
}

/* ------------------------------------------------------------------ *
 * /alternatives/[slug]/
 * ------------------------------------------------------------------ */

/**
 * 代替ページのtitle。全ページで「〇〇代替N選｜…【YYYY年】」の形にそろえる（2026-12 オーナーの指示）。
 * 年は、ビルド時のデータの日付（meta.built_at）の年を渡す。データは毎日更新・再ビルドされるため、年は自動で変わる。
 * 候補のライセンスによって「オープンソース」と言い切れない場合は、言い切らない（OSI承認でないものを混ぜない）。
 */
export function alternativeTitle(competitor: string, tools: Pick<Tool, "name" | "license">[], year: number): string {
  const n = tools.length;
  const groups = tools.map((t) => licenseGroupOf(t.license ?? null));
  const allOsi = groups.every((g) => g === "osi");
  const hasSourceAvailable = groups.includes("source-available");
  let tail: string;
  if (n === 1) {
    const kind = allOsi ? "オープンソース" : hasSourceAvailable ? "ソース公開型" : "代替候補";
    tail = `${kind}「${tools[0].name}」の特徴と使い方の目安`;
  } else if (allOsi) {
    tail = "自前で動かせるオープンソースを比較";
  } else if (hasSourceAvailable) {
    tail = "オープンソースとソース公開型を比較";
  } else {
    tail = "自前で動かせる代替ソフトを比較";
  }
  return `${competitor}代替${n}選｜${tail}【${year}年】`;
}

/** 手書きの解説のtitle（{n}＝候補数、{year}＝年）を埋める */
export function fillAlternativeTitle(template: string, n: number, year: number): string {
  return template.replaceAll("{n}", String(n)).replaceAll("{year}", String(year));
}

/** 手書きの解説のtitleが、そろえた形（〇〇代替{n}選｜…【{year}年】）になっているか */
export function isUnifiedAlternativeTitle(template: string): boolean {
  return /^[^｜]+代替\{n\}選｜[^｜]+【\{year\}年】$/.test(template);
}

export function alternativeDescription(competitor: string, tools: SeoTool[]): string {
  const n = tools.length;
  // OSI承認でない候補（ソース公開型・ライセンス未確認など）を含むときは「オープンソース」と言い切らない
  const kind = tools.every((t) => licenseGroupOf(t.license ?? null) === "osi") ? "オープンソース" : "代替候補";
  const ja = tools.filter(hasJa).length;
  const docker = tools.filter((t) => t.docker_available === true).length;
  const names = listNames(tools.map((t) => t.name));
  const facts: string[] = [];
  if (ja > 0) facts.push(`日本語対応${ja}件`);
  if (docker > 0) facts.push(`Docker対応${docker}件`);
  const factText = facts.length ? `（${facts.join("・")}）` : "";
  return (
    `${competitor}の代わりに自前のサーバーで動かせる${kind}${n}件${factText}を比較。` +
    `${names}を、ライセンス・更新状況・セキュリティ評価・日本語対応で見比べられます。`
  );
}

/* ------------------------------------------------------------------ *
 * /categories/[slug]/
 * ------------------------------------------------------------------ */

/** カテゴリ内で代替対象として多いSaaS名（件数の多い順） */
export function topCompetitors(tools: SeoTool[], n = 3): string[] {
  const counts = new Map<string, number>();
  for (const t of tools) {
    const name = t.primary_competitor_ja || t.primary_competitor;
    if (!name) continue;
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, n)
    .map(([name]) => name);
}

/** ソース公開型を含む一覧全体を「オープンソース」と呼ばない。 */
export function categoryToolKind(tools: Array<Pick<SeoTool, "license" | "license_evidence">>): string {
  return tools.some((t) => t.license_evidence && isSourceAvailable(t.license)) ? "自前運用ツール" : "オープンソース";
}

export function categoryTitle(nameJa: string, tools: SeoTool[]): string {
  const comps = topCompetitors(tools, 2);
  const tail = comps.length ? `｜${comps.join("・")}の代替を比較` : "｜SaaSの代替を比較";
  return `${nameJa}の${categoryToolKind(tools)}${tools.length}選${tail}`;
}

export function categoryDescription(nameJa: string, lede: string, tools: SeoTool[]): string {
  const comps = topCompetitors(tools, 3);
  const ja = tools.filter(hasJa).length;
  const compText = comps.length ? `${listNames(comps)}の代わりになる` : "SaaSの代わりになる";
  const jaText = ja > 0 ? `日本語対応は${ja}件。` : "";
  return clampText(
    `${lede}${compText}${nameJa}の${categoryToolKind(tools)}${tools.length}件を、ライセンス・更新状況・日本語対応で比較できます。${jaText}`,
    160,
  );
}

/* ------------------------------------------------------------------ *
 * /tools/[slug]/
 * ------------------------------------------------------------------ */

export function toolTitle(tool: SeoTool): string {
  const competitor = tool.primary_competitor_ja || tool.primary_competitor;
  // ソース公開型（OSI承認でない）のライセンスは「オープンソース」と呼ばない
  if (isSourceAvailable(tool.license)) return `${tool.name}とは？${competitor}の代替（ソース公開型）｜特徴・ライセンス・日本語対応`;
  return `${tool.name}とは？${competitor}の代替オープンソース｜特徴・ライセンス・日本語対応`;
}

export function toolDescription(tool: SeoTool): string {
  const competitor = tool.primary_competitor_ja || tool.primary_competitor;
  const lead = tool.description_ja
    ? clampText(tool.description_ja, 80)
    : isSourceAvailable(tool.license)
      ? `${tool.name}は${competitor}の代替候補になる、ソース公開型のソフトウェアです。`
      : `${tool.name}は${competitor}の代替候補になるオープンソースです。`;
  const facts: string[] = [];
  if (tool.license) facts.push(`ライセンスは${tool.license}`);
  if (tool.ja_ui === true) facts.push("画面の日本語翻訳あり");
  else if (tool.ja_docs === "official" || tool.ja_docs === "community") facts.push("日本語ドキュメントあり");
  if (tool.docker_available === true) facts.push("Dockerで導入可");
  const factText = facts.length ? `${facts.join("、")}。` : "";
  return clampText(`${lead}${factText}${competitor}の他の代替候補とも比較できます。`, 160);
}
