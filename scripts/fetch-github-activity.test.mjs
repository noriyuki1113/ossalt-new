import { test } from "node:test";
import assert from "node:assert/strict";
import { summarizeActivity } from "./fetch-github-api.mjs";

const now = Date.parse("2026-12-17T00:00:00Z");
const daysAgo = (d) => new Date(now - d * 86400000).toISOString();
const user = { login: "alice", type: "User" };
const bot = { login: "dependabot[bot]", type: "Bot" };

test("直近90日のPR・マージ・Issue・反応を数え、ボットと90日より前は数えない", () => {
  const items = [
    { created_at: daysAgo(1), user, pull_request: { merged_at: daysAgo(0) } },
    { created_at: daysAgo(2), user, pull_request: { merged_at: null } },
    { created_at: daysAgo(3), user: bot, pull_request: { merged_at: daysAgo(2) } },
    { created_at: daysAgo(4), user, comments: 2, state: "open" },
    { created_at: daysAgo(5), user, comments: 0, state: "closed" },
    { created_at: daysAgo(6), user, comments: 0, state: "open" },
    { created_at: daysAgo(7), user: { login: "renovate[bot]", type: "User" }, comments: 0, state: "open" },
    { created_at: daysAgo(120), user, comments: 5, state: "closed" },
  ];
  const a = summarizeActivity(items, { now, hasIssues: true });
  assert.deepEqual(
    { ...a, checked_at: undefined },
    { prs_90d: 2, prs_merged_90d: 1, issues_90d: 3, issues_90d_responded: 2, has_issues: true, capped: false, checked_at: undefined }
  );
  assert.equal(a.checked_at, "2026-12-17T00:00:00.000Z");
});

test("100件すべてが90日以内なら capped（件数は下限）", () => {
  const items = Array.from({ length: 100 }, (_, i) => ({ created_at: daysAgo(i % 30), user, comments: 1, state: "open" }));
  assert.equal(summarizeActivity(items, { now }).capped, true);
  assert.equal(summarizeActivity(items.slice(0, 99), { now }).capped, false);
});

test("空・壊れた入力でも0件として返し、has_issues は真偽値のときだけ使う", () => {
  const a = summarizeActivity(null, { now, hasIssues: undefined });
  assert.equal(a.prs_90d, 0);
  assert.equal(a.issues_90d, 0);
  assert.equal(a.has_issues, null);
});
