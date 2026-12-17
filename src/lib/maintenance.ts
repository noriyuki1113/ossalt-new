/**
 * メンテナンス状況（0〜100点）— いまも手入れされているかを、GitHubの公開データだけで判定する（純粋関数）。
 *
 * 既存の「健全度スコア」（health_score）は、スター・フォークなど規模の大きいプロジェクトほど高く出る
 * 「勢い」の指標で、一覧の並び順に使っている。こちらは規模に関係なく「手入れの状態」を見る別の指標で、
 * health_score は変えない。
 *
 * 5項目（満点の合計100）：
 *   - 更新の新しさ 30点：最終コミット（push）からの日数
 *   - リリース     20点：直近12か月のリリース回数
 *   - PRの取り込み 20点：直近90日に作られたPRのうち、マージされた件数
 *   - Issueへの反応 20点：直近90日に作られたIssueのうち、返信か解決があった割合
 *   - 貢献者       10点：コントリビュータ数
 * ボット（Dependabot など）のPR・Issueは数えない。
 *
 * 方針
 * - 取得できていない項目・当てはまらない項目（GitHubのリリースを使っていない、Issueが少なすぎる等）は
 *   0点にせず、満点から外して、残りの項目で100点満点に換算する。外した項目は理由と一緒に表示する。
 * - 更新の新しさが分からないもの、使える項目が3つ未満のものは点数を出さない（判断材料が足りない）。
 * - PR・Issueの記録（activity）をまだ取得していないものは「集計中」とし、点数を出さない
 *   （更新日・リリース・貢献者だけでは、ほとんどが満点近くになり、差が出ないため）。
 * - アーカイブ済みは点数を出さず「アーカイブ済み」とする。GitHubがミラーのもの・GitHubの外へ開発が
 *   移ったものは、GitHubの数字が実際の開発を表さないため「対象外」とする。
 *
 * node:test から直接読み込めるよう、型以外の依存は純粋な関数だけにしている。
 */
import type { Tool } from "./tools.ts";

export type MaintenanceInput = Pick<
  Tool,
  | "github_url"
  | "github_archived"
  | "freshness_days"
  | "releases_12mo"
  | "latest_release_at"
  | "contributors_num"
  | "source_mirror"
  | "development_move"
  | "activity"
>;

export type MaintenancePartId = "freshness" | "releases" | "prs" | "issues" | "contributors";

export type MaintenancePart = {
  id: MaintenancePartId;
  label: string;
  max: number;
  /** 点数。満点から外した項目は null */
  points: number | null;
  /** 根拠（例：「最終コミット 3日前」）または外した理由 */
  basis: string;
};

export type MaintenanceBand = "active" | "steady" | "check" | "stale";

export type MaintenanceResult =
  | { status: "scored"; score: number; band: MaintenanceBand; bandLabel: string; parts: MaintenancePart[] }
  | { status: "archived" | "not_applicable" | "insufficient"; score: null; label: string; reason: string; parts: MaintenancePart[] };

export const MAINTENANCE_MAX = { freshness: 30, releases: 20, prs: 20, issues: 20, contributors: 10 } as const;

export const MAINTENANCE_LABELS: Record<MaintenancePartId, string> = {
  freshness: "更新の新しさ",
  releases: "リリース",
  prs: "PRの取り込み",
  issues: "Issueへの反応",
  contributors: "貢献者",
};

export const BAND_LABELS: Record<MaintenanceBand, string> = {
  active: "活発",
  steady: "安定",
  check: "要確認",
  stale: "停滞気味",
};

/** 点数 → 目安の区分。境目は説明に使うので、ここだけで決める */
export const BAND_THRESHOLDS = { active: 80, steady: 60, check: 40 } as const;

export function bandOf(score: number): MaintenanceBand {
  if (score >= BAND_THRESHOLDS.active) return "active";
  if (score >= BAND_THRESHOLDS.steady) return "steady";
  if (score >= BAND_THRESHOLDS.check) return "check";
  return "stale";
}

/** Issueの反応率を見るのに必要な、直近90日のIssueの最少件数 */
export const MIN_ISSUES = 3;
/** 点数を出すのに必要な、満点から外していない項目の最少数（更新の新しさを含む） */
export const MIN_PARTS = 3;

function freshnessPart(days: number | null): MaintenancePart {
  const base = { id: "freshness" as const, label: MAINTENANCE_LABELS.freshness, max: MAINTENANCE_MAX.freshness };
  if (days == null) return { ...base, points: null, basis: "最終コミットを取得できていない" };
  const points = days <= 30 ? 30 : days <= 90 ? 22 : days <= 180 ? 12 : days <= 365 ? 5 : 0;
  return { ...base, points, basis: days === 0 ? "最終コミット 今日" : `最終コミット ${days}日前` };
}

function releasesPart(n: number | null, latest: string | null): MaintenancePart {
  const base = { id: "releases" as const, label: MAINTENANCE_LABELS.releases, max: MAINTENANCE_MAX.releases };
  if (n == null) return { ...base, points: null, basis: "リリースを取得できていない" };
  if (n === 0 && !latest) return { ...base, points: null, basis: "GitHubのリリース機能を使っていないため外した" };
  const points = n >= 6 ? 20 : n >= 3 ? 15 : n >= 1 ? 10 : 0;
  return { ...base, points, basis: `直近12か月のリリース ${n}回` };
}

function prsPart(a: Tool["activity"]): MaintenancePart {
  const base = { id: "prs" as const, label: MAINTENANCE_LABELS.prs, max: MAINTENANCE_MAX.prs };
  if (!a) return { ...base, points: null, basis: "PRの記録をまだ取得していない" };
  if (a.prs_90d === 0) return { ...base, points: null, basis: "直近90日にPRが無いため外した" };
  const m = a.prs_merged_90d;
  const points = m >= 10 ? 20 : m >= 3 ? 14 : m >= 1 ? 8 : 0;
  const more = a.capped ? "以上" : "";
  return { ...base, points, basis: `直近90日のPR ${a.prs_90d}件${more}のうち ${m}件をマージ` };
}

function issuesPart(a: Tool["activity"]): MaintenancePart {
  const base = { id: "issues" as const, label: MAINTENANCE_LABELS.issues, max: MAINTENANCE_MAX.issues };
  if (!a) return { ...base, points: null, basis: "Issueの記録をまだ取得していない" };
  if (a.has_issues === false) return { ...base, points: null, basis: "GitHubのIssueを使っていないため外した" };
  if (a.issues_90d < MIN_ISSUES) return { ...base, points: null, basis: `直近90日のIssueが${a.issues_90d}件と少ないため外した` };
  const rate = a.issues_90d_responded / a.issues_90d;
  const points = rate >= 0.8 ? 20 : rate >= 0.5 ? 12 : rate >= 0.2 ? 5 : 0;
  return {
    ...base,
    points,
    basis: `直近90日のIssue ${a.issues_90d}件のうち ${a.issues_90d_responded}件に返信か解決（${Math.round(rate * 100)}%）`,
  };
}

function contributorsPart(n: number | null): MaintenancePart {
  const base = { id: "contributors" as const, label: MAINTENANCE_LABELS.contributors, max: MAINTENANCE_MAX.contributors };
  if (n == null) return { ...base, points: null, basis: "コントリビュータ数を取得できていない" };
  const points = n >= 50 ? 10 : n >= 10 ? 7 : n >= 3 ? 4 : n >= 1 ? 1 : 0;
  return { ...base, points, basis: `コントリビュータ ${n.toLocaleString("ja-JP")}人` };
}

export function buildMaintenance(t: MaintenanceInput): MaintenanceResult {
  const isGithub = /^https?:\/\/(www\.)?github\.com\//i.test(t.github_url ?? "");
  if (!isGithub || t.source_mirror) {
    return {
      status: "not_applicable",
      score: null,
      label: "対象外",
      reason: !isGithub
        ? "GitHub以外で開発されているため、この指標の対象外です。"
        : "GitHubのリポジトリはミラーで、実際の開発の状況を表さないため対象外です。",
      parts: [],
    };
  }
  if (t.development_move) {
    return {
      status: "not_applicable",
      score: null,
      label: "対象外",
      reason: "開発がGitHubの外へ移ったため、GitHubの数字では判定しません。",
      parts: [],
    };
  }
  if (t.github_archived) {
    return {
      status: "archived",
      score: null,
      label: "アーカイブ済み",
      reason: "GitHubのリポジトリがアーカイブされ、更新が止まっています。",
      parts: [],
    };
  }

  const parts = [
    freshnessPart(t.freshness_days),
    releasesPart(t.releases_12mo, t.latest_release_at),
    prsPart(t.activity ?? null),
    issuesPart(t.activity ?? null),
    contributorsPart(t.contributors_num),
  ];
  if (!t.activity) {
    return {
      status: "insufficient",
      score: null,
      label: "集計中",
      reason: "PR・Issueの記録をまだ取得していません。毎日のデータ更新で順に取得します。",
      parts,
    };
  }
  const used = parts.filter((p) => p.points != null);
  if (parts[0].points == null || used.length < MIN_PARTS) {
    return {
      status: "insufficient",
      score: null,
      label: "判断材料が不足",
      reason: "使えるデータが足りないため、点数を出していません。",
      parts,
    };
  }
  const got = used.reduce((s, p) => s + (p.points as number), 0);
  const max = used.reduce((s, p) => s + p.max, 0);
  const score = Math.round((got / max) * 100);
  const band = bandOf(score);
  return { status: "scored", score, band, bandLabel: BAND_LABELS[band], parts };
}

/** 一覧・表に入れる短い表示（例：「82 活発」「アーカイブ済み」） */
export function maintenanceShort(r: MaintenanceResult): string {
  return r.status === "scored" ? `${r.score} ${r.bandLabel}` : r.label;
}
