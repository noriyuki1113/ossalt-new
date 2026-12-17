import { test } from "node:test";
import assert from "node:assert/strict";
import { bandOf, buildMaintenance, maintenanceShort, type MaintenanceInput } from "./maintenance.ts";

const activity = {
  prs_90d: 20,
  prs_merged_90d: 12,
  issues_90d: 10,
  issues_90d_responded: 9,
  has_issues: true,
  capped: false,
  checked_at: "2026-12-17T00:00:00Z",
};

const base: MaintenanceInput = {
  github_url: "https://github.com/acme/app",
  github_archived: false,
  freshness_days: 3,
  releases_12mo: 8,
  latest_release_at: "2026-12-01T00:00:00Z",
  contributors_num: 120,
  source_mirror: null,
  development_move: null,
  activity,
};

test("全項目が満点なら100点・活発", () => {
  const r = buildMaintenance(base);
  assert.equal(r.status, "scored");
  assert.equal(r.score, 100);
  assert.equal(maintenanceShort(r), "100 活発");
  assert.equal(r.parts.length, 5);
});

test("更新が1年以上止まり、PRもIssueも放置なら低い点数になる", () => {
  const r = buildMaintenance({
    ...base,
    freshness_days: 500,
    releases_12mo: 0,
    contributors_num: 2,
    activity: { ...activity, prs_90d: 4, prs_merged_90d: 0, issues_90d: 10, issues_90d_responded: 1 },
  });
  assert.equal(r.status, "scored");
  // 0 + 0 + 0 + 0 + 1 = 1 / 100
  assert.equal(r.score, 1);
  assert.equal(r.status === "scored" && r.bandLabel, "停滞気味");
});

test("PR・Issueの記録をまだ取得していないものは「集計中」で、点数を出さない", () => {
  const r = buildMaintenance({ ...base, activity: null });
  assert.equal(r.status, "insufficient");
  assert.equal(r.score, null);
  assert.equal(maintenanceShort(r), "集計中");
  assert.match(r.parts.find((p) => p.id === "prs")!.basis, /まだ取得していない/);
});

test("当てはまらない項目は0点にせず、満点から外して換算する", () => {
  // Issueが少ない → 更新30 + リリース20 + PR20 + 貢献者7 = 77/80 → 96
  const partial = buildMaintenance({ ...base, contributors_num: 20, activity: { ...activity, issues_90d: 1, issues_90d_responded: 0 } });
  assert.equal(partial.status, "scored");
  assert.equal(partial.score, 96);
  assert.equal(partial.parts.find((p) => p.id === "issues")!.points, null);
  // GitHubのリリースを使っていない（一度も無い）ものは外す。一度でもあれば0点にする
  const noRelease = buildMaintenance({ ...base, releases_12mo: 0, latest_release_at: null });
  assert.equal(noRelease.parts.find((p) => p.id === "releases")!.points, null);
  const oldRelease = buildMaintenance({ ...base, releases_12mo: 0, latest_release_at: "2024-01-01T00:00:00Z" });
  assert.equal(oldRelease.parts.find((p) => p.id === "releases")!.points, 0);
});

test("使える項目が3つ未満、または更新日が無いときは点数を出さない", () => {
  const few = buildMaintenance({
    ...base,
    releases_12mo: null,
    contributors_num: null,
    activity: { ...activity, prs_90d: 0, prs_merged_90d: 0, issues_90d: 0, issues_90d_responded: 0 },
  });
  // 使えるのは更新の新しさだけ
  assert.equal(few.status, "insufficient");
  assert.equal(few.score, null);
  const noFresh = buildMaintenance({ ...base, freshness_days: null });
  assert.equal(noFresh.status, "insufficient");
});

test("Issueが少なすぎる・Issueを使っていない・PRが無い場合は、その項目を外す", () => {
  const r = buildMaintenance({ ...base, activity: { ...activity, issues_90d: 2, issues_90d_responded: 0, prs_90d: 0, prs_merged_90d: 0 } });
  const issues = r.parts.find((p) => p.id === "issues")!;
  const prs = r.parts.find((p) => p.id === "prs")!;
  assert.equal(issues.points, null);
  assert.match(issues.basis, /2件と少ない/);
  assert.equal(prs.points, null);
  const off = buildMaintenance({ ...base, activity: { ...activity, has_issues: false } });
  assert.match(off.parts.find((p) => p.id === "issues")!.basis, /Issueを使っていない/);
});

test("Issueの反応率とPRのマージ件数で段階的に点が付く", () => {
  const r = buildMaintenance({ ...base, activity: { ...activity, issues_90d: 10, issues_90d_responded: 5, prs_90d: 5, prs_merged_90d: 3 } });
  assert.equal(r.parts.find((p) => p.id === "issues")!.points, 12);
  assert.equal(r.parts.find((p) => p.id === "prs")!.points, 14);
  assert.match(r.parts.find((p) => p.id === "issues")!.basis, /50%/);
});

test("100件の上限に達したときは件数に「以上」を付ける", () => {
  const r = buildMaintenance({ ...base, activity: { ...activity, capped: true } });
  assert.match(r.parts.find((p) => p.id === "prs")!.basis, /20件以上/);
});

test("アーカイブ済み・ミラー・GitHub以外・開発の移転は点数を出さない", () => {
  assert.equal(buildMaintenance({ ...base, github_archived: true }).status, "archived");
  assert.equal(maintenanceShort(buildMaintenance({ ...base, github_archived: true })), "アーカイブ済み");
  assert.equal(buildMaintenance({ ...base, github_url: "https://gitlab.com/acme/app" }).status, "not_applicable");
  assert.equal(buildMaintenance({ ...base, github_url: "" }).status, "not_applicable");
  assert.equal(
    buildMaintenance({ ...base, source_mirror: { primary_url: "https://codeberg.org/a/b", source_url: "https://x", checked_at: "2026-01-01" } }).status,
    "not_applicable"
  );
  assert.equal(
    buildMaintenance({
      ...base,
      development_move: { from_url: "a", to_url: "b", source_url: "c", announced_on: "2026-01-01", checked_at: "2026-01-02" },
    }).status,
    "not_applicable"
  );
});

test("区分の境目", () => {
  assert.equal(bandOf(80), "active");
  assert.equal(bandOf(79), "steady");
  assert.equal(bandOf(60), "steady");
  assert.equal(bandOf(59), "check");
  assert.equal(bandOf(40), "check");
  assert.equal(bandOf(39), "stale");
});
