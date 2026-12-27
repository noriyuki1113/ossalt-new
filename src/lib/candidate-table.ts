/**
 * 「SaaSの代替」ページの候補の比較表の、並べ替えと絞り込み（純粋関数）。
 * 未確認・未取得の値は「0」や「無い」とみなさず、並べ替えでは最後に置き、絞り込みでは「確認できたもの」だけを残す。
 */
import type { DecisionRow } from "./alternative-decision.ts";

export const CANDIDATE_SORTS = [
  { id: "default", label: "健全度が高い順" },
  { id: "maintenance", label: "メンテナンスの点数が高い順" },
  { id: "stars", label: "スターが多い順" },
  { id: "recent", label: "更新が新しい順" },
  { id: "security", label: "Scorecardが高い順" },
] as const;
export type CandidateSort = (typeof CANDIDATE_SORTS)[number]["id"];

export const CANDIDATE_FILTERS = [
  { id: "ja", label: "日本語の画面あり" },
  { id: "osi", label: "OSI承認のOSSだけ" },
  { id: "docker", label: "Docker対応" },
  { id: "active", label: "メンテナンスが活発" },
] as const;
export type CandidateFilter = (typeof CANDIDATE_FILTERS)[number]["id"];

/** ブラウザに渡す、並べ替えと絞り込みに使う値だけ */
export type CandidateKeys = {
  id: string;
  maintenance: number | null;
  stars: number | null;
  /** 最終コミットからの日数（小さいほど新しい） */
  days: number | null;
  security: number | null;
  tags: CandidateFilter[];
};

export function candidateKeys(r: DecisionRow): CandidateKeys {
  const tags: CandidateFilter[] = [];
  if (r.tool.ja_ui === true) tags.push("ja");
  if (r.licenseGroup === "osi") tags.push("osi");
  if (r.tool.docker_available === true) tags.push("docker");
  if (r.maintenance.status === "scored" && r.maintenance.band === "active") tags.push("active");
  return {
    id: r.tool.id,
    maintenance: r.maintenance.score,
    stars: r.tool.stars_num ?? null,
    days: r.tool.freshness_days ?? null,
    security: r.tool.source_mirror ? null : r.tool.scorecard_score ?? null,
    tags,
  };
}

/** 候補が分かれる条件だけを出す（全件が当てはまる・1件も当てはまらない条件は、押しても役に立たない） */
export function usefulFilters(rows: CandidateKeys[]): Array<{ id: CandidateFilter; label: string; count: number }> {
  return CANDIDATE_FILTERS.map((f) => ({ ...f, count: rows.filter((r) => r.tags.includes(f.id)).length })).filter(
    (f) => f.count > 0 && f.count < rows.length,
  );
}

export function arrangeCandidates<T extends CandidateKeys>(rows: T[], sort: CandidateSort, filters: CandidateFilter[]): T[] {
  const kept = rows.filter((r) => filters.every((f) => r.tags.includes(f)));
  // 大きいほど上。値が無いものは最後。同点は元の順のまま（sort は安定）
  const value = (r: T): number | null =>
    sort === "maintenance" ? r.maintenance
    : sort === "stars" ? r.stars
    : sort === "recent" ? (r.days == null ? null : -r.days)
    : sort === "security" ? r.security
    : 0;
  return kept.sort((a, b) => {
    const x = value(a);
    const y = value(b);
    if (x == null || y == null) return x === y ? 0 : x == null ? 1 : -1;
    return y - x;
  });
}
