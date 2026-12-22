/**
 * オープンデータ（CC BY 4.0）の組み立て（純粋関数のみ）
 *
 *   /api/v1/open-data/tools.json       … 全ツール（JSON）
 *   /api/v1/open-data/tools.csv        … 全ツール（CSV）
 *   /api/v1/open-data/categories.json  … カテゴリ
 *   /api/v1/open-data/README.md        … カテゴリ別の一覧（公開リポジトリの README になる）
 *
 * 公開リポジトリ（OPEN_DATA_REPO）は、これらのファイルを毎日取り込むだけで、中身はここで決める。
 *
 * 方針：
 * - 載せるのは、サイトが自分で書いた・集めた項目だけ。各プロジェクトがGitHubに書いた英語の説明
 *   （description_en）、編集部の解説・比較の記事、内部の並び替え用の数値（health_score）は載せない。
 * - 値が取得できていない・確認できていない項目は null（CSVでは空欄）。「非対応」という意味にしない。
 *
 * node:test から直接読み込めるよう、純粋関数のファイル以外のimportを持たない。
 */
import type { Tool } from "./tools.ts";
import { toolRecord } from "./agent-format.ts";
import { buildMaintenance, type MaintenanceBand } from "./maintenance.ts";
import type { QuickStartMethod } from "./quick-start.ts";
import { jaEvidenceLinks } from "./ja-evidence.ts";

export const OPEN_DATA_REPO = "https://github.com/noriyuki1113/awesome-oss-alternatives-ja";

export const OPEN_DATA_LICENSE = {
  id: "CC-BY-4.0",
  name: "クリエイティブ・コモンズ 表示 4.0 国際（CC BY 4.0）",
  url: "https://creativecommons.org/licenses/by/4.0/deed.ja",
} as const;

export const OPEN_DATA_ATTRIBUTION = "出典: ossalt.jp（https://ossalt.jp/）";

export type OpenCategoryInput = { slug: string; nameJa: string; ledeJa: string };

export type OpenTool = {
  id: string;
  name: string;
  description_ja: string | null;
  category: string;
  category_ja: string | null;
  /** 代わりになるSaaS（先頭が主な代替対象） */
  alternative_to: string[];
  official_url: string | null;
  github_url: string;
  /** ossalt.jp のツールページ（出典として示すURL） */
  ossalt_url: string;
  license: string | null;
  license_class: string;
  /** true = OSI承認、false = 非承認（ソース公開型）、null = 未確認・構成により異なる */
  license_osi_approved: boolean | null;
  /** true = 画面の日本語翻訳を確認できた。null = 未確認 */
  ja_ui: true | null;
  /** "official" / "community" = 日本語のドキュメントを確認できた。null = 未確認 */
  ja_docs: "official" | "community" | null;
  /** 日本語対応の根拠：判定に使った GitHub のファイル（翻訳ファイル・日本語版ドキュメント）。null = 根拠を記録する前の判定、または未確認 */
  ja_evidence: { ui: string | null; docs: string | null } | null;
  /** true = Dockerでの導入方法を確認できた。null = 未確認 */
  docker: true | null;
  /**
   * すぐ試せる方法："compose"（利用者向けの Docker Compose ファイル、または README の Compose 手順）、
   * "docker-run"（README の docker run 手順）、"helm"（Helm チャート）。リポジトリと README から自動で判定。null = 未確認・見つからない
   */
  quick_start: QuickStartMethod[] | null;
  stars: number | null;
  last_commit: string | null;
  releases_last_12_months: number | null;
  contributors: number | null;
  /** OpenSSF Scorecard（0〜10）。null = 未評価 */
  scorecard: number | null;
  /** メンテナンス状況（0〜100）。点数が出ないときは score・band が null で、label に理由（集計中など） */
  maintenance: { score: number | null; band: MaintenanceBand | null; label: string };
};

export type OpenEnvelope = {
  name: string;
  license: typeof OPEN_DATA_LICENSE;
  attribution: string;
  homepage: string;
  repository: string;
  null_means: string;
  disclaimer: string;
  updated_at: string;
};

const nn = <T>(v: T | null | undefined): T | null => (v === undefined ? null : v);

function openJaEvidence(t: Tool): OpenTool["ja_evidence"] {
  const l = jaEvidenceLinks(t);
  return l.ui || l.docs ? { ui: l.ui?.href ?? null, docs: l.docs?.href ?? null } : null;
}

export function openToolRecord(t: Tool, opts: { base: string; categoryName: string | null }): OpenTool {
  const r = toolRecord(t, opts);
  const m = buildMaintenance(t);
  return {
    id: r.id,
    name: r.name,
    description_ja: r.description_ja,
    category: r.category.slug,
    category_ja: r.category.name_ja,
    alternative_to: r.alternative_to,
    official_url: r.official_url,
    github_url: r.github_url,
    ossalt_url: r.page_url,
    license: r.license,
    license_class: r.license_class,
    license_osi_approved: r.license_osi_approved,
    ja_ui: r.ja_ui,
    ja_docs: r.ja_docs,
    ja_evidence: openJaEvidence(t),
    docker: r.docker,
    quick_start: t.quick_start?.length ? [...t.quick_start] : null,
    stars: r.stars,
    last_commit: r.last_commit,
    releases_last_12_months: r.releases_last_12_months,
    contributors: nn(t.contributors_num),
    scorecard: r.scorecard?.score ?? null,
    maintenance:
      m.status === "scored"
        ? { score: m.score, band: m.band, label: m.bandLabel }
        : { score: null, band: null, label: m.label },
  };
}

export function openEnvelope(opts: { base: string; builtAt: string }): OpenEnvelope {
  return {
    name: "ossalt.jp オープンデータ：SaaSの代わりになるオープンソース",
    license: OPEN_DATA_LICENSE,
    attribution: `このデータを使うときは「${OPEN_DATA_ATTRIBUTION}」のように出典を示してください。`,
    homepage: `${opts.base}/`,
    repository: OPEN_DATA_REPO,
    null_means: "null は「取得できていない・確認できていない」という意味です。「非対応」「無い」という意味ではありません。",
    disclaimer:
      "GitHubの公開データとリポジトリの自動調査に基づく参考情報で、正確さは保証しません。各ソフトウェアのライセンスは、このデータのライセンスとは別です。導入前に各プロジェクトの公式情報を確認してください。",
    updated_at: opts.builtAt,
  };
}

/** 一覧の並び：スターの多い順（同数・未取得は名前順） */
export function sortOpenTools(list: OpenTool[]): OpenTool[] {
  return [...list].sort((a, b) => (b.stars ?? -1) - (a.stars ?? -1) || a.name.localeCompare(b.name, "en"));
}

// ---- CSV -------------------------------------------------------------------

export const CSV_COLUMNS = [
  "id",
  "name",
  "description_ja",
  "category",
  "category_ja",
  "alternative_to",
  "official_url",
  "github_url",
  "ossalt_url",
  "license",
  "license_class",
  "license_osi_approved",
  "ja_ui",
  "ja_docs",
  "docker",
  "quick_start",
  "stars",
  "last_commit",
  "releases_last_12_months",
  "contributors",
  "scorecard",
  "maintenance_score",
  "maintenance_label",
] as const;

function csvCell(v: unknown): string {
  if (v === null || v === undefined) return "";
  const s = String(v);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** CSV（UTF-8・BOMなし・改行LF）。alternative_to・quick_start は「|」区切り。null は空欄 */
export function openCsv(list: OpenTool[]): string {
  const rows = list.map((t) => {
    const row: Record<(typeof CSV_COLUMNS)[number], unknown> = {
      ...t,
      alternative_to: t.alternative_to.join("|"),
      quick_start: t.quick_start?.join("|") ?? null,
      maintenance_score: t.maintenance.score,
      maintenance_label: t.maintenance.label,
    } as Record<(typeof CSV_COLUMNS)[number], unknown>;
    return CSV_COLUMNS.map((c) => csvCell(row[c])).join(",");
  });
  return [CSV_COLUMNS.join(","), ...rows].join("\n") + "\n";
}

// ---- README（カテゴリ別の一覧） -----------------------------------------------

/** Markdownの記号として解釈されないようにする（リンク・強調・表・HTML） */
export function mdText(s: string): string {
  return s.replace(/[\\`*_[\]<>|]/g, (c) => `\\${c}`).replace(/\s+/g, " ").trim();
}

const fmtNum = (n: number) => n.toLocaleString("en-US");

export function readmeLine(t: OpenTool): string {
  const parts: string[] = [];
  if (t.description_ja) parts.push(mdText(t.description_ja));
  const alt = t.alternative_to.slice(0, 3).map(mdText).join("・");
  const meta = [
    alt ? `${alt}の代わり` : null,
    t.license ? mdText(t.license) + (t.license_osi_approved === false ? "（ソース公開型）" : "") : "ライセンス未取得",
    t.stars != null ? `★${fmtNum(t.stars)}` : null,
    t.ja_ui ? "日本語の画面あり" : null,
  ].filter(Boolean);
  return `- [${mdText(t.name)}](${t.github_url}) — ${parts.join(" ")} ${meta.join("／")}／[詳細](${t.ossalt_url})`.replace(
    / {2,}/g,
    " ",
  );
}

export function openReadme(
  list: OpenTool[],
  categories: OpenCategoryInput[],
  opts: { base: string; builtAt: string },
): string {
  const date = opts.builtAt.slice(0, 10);
  const groups = categories
    .map((c) => ({ slug: c.slug, name: c.nameJa, lede: c.ledeJa, tools: sortOpenTools(list.filter((t) => t.category === c.slug)) }))
    .filter((g) => g.tools.length > 0);
  const known = new Set(categories.map((c) => c.slug));
  const rest = sortOpenTools(list.filter((t) => !known.has(t.category)));
  if (rest.length) groups.push({ slug: "other", name: "その他", lede: "", tools: rest });

  const out: string[] = [
    "# SaaSの代わりになるオープンソース（日本語）",
    "",
    `有料のSaaSの代わりに、自分のサーバーで動かせるオープンソースのソフトウェアを、カテゴリ別にまとめた一覧です。[ossalt.jp](${opts.base}/) の掲載データ（${list.length}件・${groups.length}カテゴリ）から、毎日自動で作っています。`,
    "",
    "- 各カテゴリの中は、GitHubのスターが多い順です。★ はスター数です。",
    "- 「ソース公開型」は、ソースコードは公開されていても、OSIが承認したオープンソースのライセンスではないものです。",
    "- 「詳細」は ossalt.jp のページで、日本語対応・Docker・メンテナンス状況・セキュリティ評価などを確認できます。",
    "",
    `最終更新：${date}`,
    "",
    "## データ",
    "",
    "| ファイル | 内容 |",
    "| --- | --- |",
    "| [data/tools.json](data/tools.json) | 全ツール（JSON） |",
    "| [data/tools.csv](data/tools.csv) | 全ツール（CSV・UTF-8。代替対象と quick_start は「\\|」区切り） |",
    "| [data/categories.json](data/categories.json) | カテゴリ |",
    "",
    "主な項目：`description_ja`（日本語の説明）、`alternative_to`（代わりになるSaaS）、`license` と `license_osi_approved`（OSI承認なら true、ソース公開型なら false）、`ja_ui`（画面の日本語翻訳）、`ja_docs`（日本語のドキュメント）、`ja_evidence`（日本語対応の根拠にした GitHub のファイルか、公式の案内）、`docker`（Dockerでの導入）、`quick_start`（すぐ試せる方法：`compose`・`docker-run`・`helm`。リポジトリと README から自動で判定）、`stars`、`last_commit`、`scorecard`（OpenSSF Scorecard、0〜10）、`maintenance`（メンテナンス状況、0〜100）、`ossalt_url`（ossalt.jp のページ）。",
    "",
    "`null`（CSVでは空欄）は「確認できていない」という意味で、「非対応」という意味ではありません。メンテナンス状況は、点数が出ないときに `label` で理由（集計中・アーカイブ済みなど）を示します。",
    "",
    "## 目次",
    "",
    ...groups.map((g) => `- [${mdText(g.name)}](#${g.slug})（${g.tools.length}）`),
    "",
  ];
  for (const g of groups) {
    out.push(`<a id="${g.slug}"></a>`, "", `## ${mdText(g.name)}`, "");
    if (g.lede) out.push(mdText(g.lede), "");
    out.push(...g.tools.map(readmeLine), "");
  }
  out.push(
    "## ライセンス",
    "",
    `この一覧（README.md）と data/ のファイルは、[${OPEN_DATA_LICENSE.name}](${OPEN_DATA_LICENSE.url}) で公開しています（[LICENSE](LICENSE)）。出典を示せば、商用を含めて自由に使えます。出典は「${OPEN_DATA_ATTRIBUTION}」のように示してください。`,
    "",
    "- 更新用のスクリプト（.github/ 以下）は MIT ライセンスです（[LICENSE-CODE](LICENSE-CODE)）。",
    "- 各ソフトウェアの名前・ロゴは、それぞれのプロジェクトのものです。各ソフトウェアのライセンスは、このデータのライセンスとは別で、一覧の表示のとおりです。",
    "- GitHubの公開データとリポジトリの自動調査に基づく参考情報で、正確さは保証しません。導入前に、各プロジェクトの公式情報を確認してください。",
    "",
    "## 誤りの報告・掲載の提案",
    "",
    `このリポジトリのファイルは ossalt.jp から毎日自動で作り直すため、直接の変更（Pull Request）は次の更新で上書きされます。誤りの報告や掲載の提案は、このリポジトリの Issue か、ossalt.jp の[お問い合わせ](${opts.base}/contact/)・[掲載依頼](${opts.base}/submit/)からお願いします。`,
    "",
  );
  return out.join("\n");
}
