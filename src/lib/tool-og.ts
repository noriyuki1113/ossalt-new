/**
 * ツールページの共有用画像（OG）に入れる文言。掲載データ（名前・カテゴリ・代わりになるSaaS・ライセンス・スター数・Docker対応）だけから作る。
 * 以前は公式サイトやGitHubの共有用画像（public/previews/）を使っていたが、中身と合わない画像や画像の無いツールがあったため、
 * 代替ページ（src/lib/alternative-og.ts）と同じデザインで、すべてのツールにサイト独自の画像を作る。
 */
import { licenseIdentifier } from "./compare.ts";
import { formatCompactJa } from "./tools.ts";

export const TOOL_OG_SIZE = { width: 1200, height: 630 } as const;

/** 共有用画像の、サイト内のパス */
export function toolOgPath(id: string): string {
  return `/og/tools/${id}/image.png`;
}

export type ToolOgInput = {
  name: string;
  /** カテゴリの日本語名（無ければ null） */
  category: string | null;
  /** 代わりになるSaaSの名前（無ければ null） */
  competitor: string | null;
  license: string | null;
  stars: number | null;
  docker: boolean;
  archived: boolean;
};

const LICENSE_MAX = 26;

export function toolOgText(t: ToolOgInput) {
  const eyebrow = t.category ? `オープンソース｜${t.category}` : "オープンソースのツール";
  const subtitle = t.competitor ? `${t.competitor}の代わりになるOSS` : "";
  // ツールの名前が長いときは、見出しの文字を小さくする
  const len = Array.from(t.name).length;
  const titleSize = len <= 10 ? 108 : len <= 16 ? 88 : len <= 24 ? 70 : 56;

  const facts: string[] = [];
  const id = licenseIdentifier(t.license);
  if (id) {
    const chars = Array.from(id);
    facts.push(`ライセンス ${chars.length > LICENSE_MAX ? chars.slice(0, LICENSE_MAX - 1).join("") + "…" : id}`);
  }
  if (t.stars != null && t.stars > 0) facts.push(`GitHubスター ${formatCompactJa(t.stars)}`);
  if (t.docker) facts.push("Docker対応");
  const warning = t.archived ? "開発停止（アーカイブ済み）" : "";

  return {
    eyebrow, name: t.name, subtitle, facts, warning, titleSize,
    /** フォントの読み込みに使う、画像の中のすべての文字 */
    allText: [eyebrow, t.name, subtitle, ...facts, warning, "ossalt", ".jp"].join(""),
  };
}
