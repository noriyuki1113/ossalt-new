/**
 * 「SaaSの代替」ページ（/alternatives/<slug>/）を検索エンジンの登録対象から外す（noindex）かどうかの判定（サーバー専用）
 *
 * 対象は data-source/noindex-alternatives.json のリストに載っていて、かつ候補（掲載中のOSS）が
 * 1件以下のページだけ。候補が2件以上になると、自動で index に戻る（比較として成り立つため）。
 * ページ自体と内部リンクは残す。サイトマップ（src/app/sitemap.ts）からは外す。
 * ツールの noindex（src/lib/search-index.ts）と同じ考え方。
 */
import fs from "node:fs";
import path from "node:path";

let cache: Set<string> | null = null;

/** noindex の候補（data-source/noindex-alternatives.json の ids）。ファイルが無い・壊れている場合は空（＝どのページも noindex にしない） */
export function noindexAlternativeIds(): Set<string> {
  if (cache) return cache;
  try {
    const raw = JSON.parse(fs.readFileSync(path.join(process.cwd(), "data-source", "noindex-alternatives.json"), "utf8"));
    cache = new Set(Array.isArray(raw?.ids) ? raw.ids.filter((x: unknown): x is string => typeof x === "string") : []);
  } catch {
    cache = new Set();
  }
  return cache;
}

/** 判定の本体（テスト用に、リストと候補の件数を引数で受ける） */
export function decideAlternativeNoindex(slug: string, candidates: ReadonlySet<string>, candidateCount: number): boolean {
  return candidates.has(slug) && candidateCount <= 1;
}

/** この「SaaSの代替」ページを noindex にするか（candidateCount は getCompetitor(slug).tools.length） */
export function isAlternativeNoindex(slug: string, candidateCount: number): boolean {
  return decideAlternativeNoindex(slug, noindexAlternativeIds(), candidateCount);
}
