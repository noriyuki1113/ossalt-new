import fs from "node:fs";
import path from "node:path";
import {
  hasJapanese,
  slugifyCompetitor,
  type CompetitorGroup,
  type DataMeta,
  type Tool,
} from "./tools";
import type { Requirement } from "./requirements";
import type { Sponsor } from "./sponsors";
import { buildComparePairs, classifyLicense, COMPARE_TOP_N, type ComparePair, type LicenseClass } from "./compare";
import { listCompareGuideSlugs } from "./compare-guides";
import type { QuickStart } from "./quick-start";

/**
 * JSONデータの読み込み（サーバー専用）
 *
 * public/data/*.json をビルド時に読む。DBもAPIも不要。
 */

const DATA_DIR = path.join(process.cwd(), "public", "data");

function readJson<T>(file: string, fallback: T): T {
  try {
    return JSON.parse(fs.readFileSync(path.join(DATA_DIR, file), "utf8")) as T;
  } catch {
    return fallback;
  }
}

export function getTools(): Tool[] {
  return readJson<Tool[]>("tools.json", []);
}

/**
 * 一覧・カテゴリ・比較・代替候補など「掲載中のツールとして並べる」場面で使う。
 * アーカイブ済み（開発停止）のツールはここから除外する。
 *
 * 除外しても詳細ページ（/tools/<id>/）自体は getTools() 経由で生成され続けるため、
 * 検索流入や既存リンクは維持しつつ、一覧・比較には出てこないようにする
 * （「もう使えない」ことをリンク先のページで案内するのが目的）。
 */
export function getActiveTools(): Tool[] {
  return getTools().filter((t) => !t.github_archived);
}

/**
 * 為替レート（円換算表示用）。data-source/fx.json が無ければ null。
 * レート値は絶対にここでハードコードしない。
 */
export function getFx(): { usd_jpy: number; as_of: string } | null {
  return readJson<{ usd_jpy: number; as_of: string } | null>("fx.json", null);
}

export function getMeta(): DataMeta {
  return readJson<DataMeta>("meta.json", {
    built_at: new Date().toISOString(),
    tool_count: 0,
    scored_count: 0,
    unrated_count: 0,
  });
}

export function getTool(id: string): Tool | undefined {
  return getTools().find((t) => t.id === id);
}

/**
 * すぐ試せる方法と README の起動手順（public/data/quick-start.json）。無ければ null。
 * 手順は README の文字列をそのまま抜き出したもの（scripts/quickstart-lib.mjs）。
 */
export function getQuickStart(id: string): QuickStart | null {
  const all = readJson<Record<string, QuickStart>>("quick-start.json", {});
  const q = all[id];
  return q && Array.isArray(q.methods) && q.methods.length ? q : null;
}

export function getCompetitors(): CompetitorGroup[] {
  const map = new Map<string, CompetitorGroup>();
  const addTo = (name: string, displayName: string, t: Tool) => {
    const slug = slugifyCompetitor(name);
    if (!slug) return;
    let g = map.get(slug);
    if (!g) {
      g = { slug, name: displayName, tools: [] };
      map.set(slug, g);
    }
    if (!g.tools.includes(t)) g.tools.push(t);
  };
  for (const t of getActiveTools()) {
    addTo(t.primary_competitor, t.primary_competitor_ja || t.primary_competitor, t);
    // 主な代替対象のほかに、編集部が指定したSaaS（国内SaaSなど）
    for (const name of t.also_competitors ?? []) addTo(name, name, t);
  }
  for (const g of map.values()) {
    g.tools.sort((a, b) => (b.health_score ?? 0) - (a.health_score ?? 0));
  }
  return [...map.values()].sort((a, b) => b.tools.length - a.tools.length);
}

export function getCompetitor(slug: string): CompetitorGroup | undefined {
  return getCompetitors().find((c) => c.slug === slug);
}

/**
 * 「A vs B」比較ページの組み合わせ（掲載中のツールのみ）。
 * 各SaaSの代替のうち健全度の上位 COMPARE_TOP_N 件どうしを組む（src/lib/compare.ts）。
 */
export function getComparePairs(): ComparePair[] {
  return buildComparePairs(getActiveTools(), COMPARE_TOP_N, listCompareGuideSlugs());
}

/**
 * 比較ページとして生成する組（/compare/<slug>/ のページを作る組）。
 * getComparePairs() に加えて、一度公開した組（data-source/compare-published.json の台帳）を、
 * 上位N件から外れても残す。健全度は毎日変わり、上位N件の入れ替わりでページが出たり消えたり
 * （404に）していたため。台帳から残した組は、一覧・文中リンクには出さない（URLを残すだけ。
 * 解説が無ければ noindex のまま）。台帳の更新は scripts/record-compare-pages.mjs。
 */
export function getPublishedComparePairs(): ComparePair[] {
  const keep = new Set([...listCompareGuideSlugs(), ...readComparePublished()]);
  return buildComparePairs(getActiveTools(), COMPARE_TOP_N, keep);
}

function readComparePublished(): string[] {
  try {
    const raw = JSON.parse(fs.readFileSync(path.join(process.cwd(), "data-source", "compare-published.json"), "utf8"));
    return Array.isArray(raw?.slugs) ? raw.slugs.filter((s: unknown): s is string => typeof s === "string") : [];
  } catch {
    return [];
  }
}

/** 指定したツールが含まれる比較ページ */
export function getComparePairsForTool(toolId: string): ComparePair[] {
  return getComparePairs().filter((p) => p.a === toolId || p.b === toolId);
}

/**
 * 手書きの解説がある比較ページだけ（検索の登録対象。解説のない組は noindex）。
 * 詳細・カテゴリ・代替・比較ページの文中の「比較」リンクはこちらを使い、noindex のページへ
 * 内部リンクを集めない（ページ自体は残し、一覧 /compare/ からは辿れる）。
 */
export function getIndexedComparePairs(): ComparePair[] {
  const guided = listCompareGuideSlugs();
  return getComparePairs().filter((p) => guided.has(p.slug));
}

/** 指定したツールが含まれる、解説のある比較ページ */
export function getIndexedComparePairsForTool(toolId: string): ComparePair[] {
  return getIndexedComparePairs().filter((p) => p.a === toolId || p.b === toolId);
}

/** ライセンスの分類ごとの掲載中ツール（健全度順） */
export function getToolsByLicenseClass(cls: LicenseClass): Tool[] {
  return getActiveTools().filter((t) => classifyLicense(t.license) === cls);
}

/** 画面の翻訳か日本語のドキュメントがある掲載中ツール（健全度順） */
export function getJapaneseTools(): Tool[] {
  return getActiveTools().filter(hasJapanese);
}

/**
 * スポンサー枠の掲載（data-source/sponsors.json）。契約が0件なら空配列。
 * 検査（src/lib/sponsors.ts）に通らない掲載は、表示の段階で除かれる。
 */
export function getSponsors(): Sponsor[] {
  try {
    const raw = JSON.parse(
      fs.readFileSync(path.join(process.cwd(), "data-source", "sponsors.json"), "utf8"),
    ) as { sponsors?: Sponsor[] };
    return raw.sponsors ?? [];
  } catch {
    return [];
  }
}

/**
 * セルフホストの必要スペックの目安（data-source/requirements.json）。公式の資料に数値があるツールだけ。
 */
export function getRequirement(id: string): Requirement | null {
  try {
    const raw = JSON.parse(
      fs.readFileSync(path.join(process.cwd(), "data-source", "requirements.json"), "utf8"),
    ) as { requirements?: Record<string, Requirement> };
    return raw.requirements?.[id] ?? null;
  } catch {
    return null;
  }
}
