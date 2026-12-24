/**
 * サイトマップの lastmod（src/lib/sitemap-dates.ts）のテスト。
 * 実行: npm test
 */
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { latestDate } from "./sitemap-dates.ts";

test("いちばん新しい日付を選ぶ。空・不正な値は無視する", () => {
  assert.equal(latestDate(["2026-10-01", null, "", "bad", "2026-12-08", undefined])?.toISOString(), "2026-12-08T00:00:00.000Z");
});

test("日付が1つも無ければ付けない（undefined）", () => {
  assert.equal(latestDate([null, undefined, ""]), undefined);
  assert.equal(latestDate([]), undefined);
});

test("データの取得日より新しい日付は、取得日に切り詰める", () => {
  assert.equal(latestDate(["2027-01-01"], "2026-12-12T09:00:00Z")?.toISOString(), "2026-12-12T09:00:00.000Z");
  assert.equal(latestDate(["2026-12-01"], "2026-12-12T09:00:00Z")?.toISOString(), "2026-12-01T00:00:00.000Z");
});

test("sitemap.ts は、毎日のデータ更新で動く last_commit を lastmod に使わない（解説の更新日だけを使う）", () => {
  const src = fs.readFileSync("src/app/sitemap.ts", "utf8").replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");
  assert.doesNotMatch(src, /last_commit/);
  for (const guide of ["getToolGuide", "getCategoryGuide", "getCompareGuide", "getAlternativeGuide"]) {
    assert.match(src, new RegExp(`latestDate\\(\\[${guide}\\([^)]*\\)\\?\\.updated\\], builtAt\\)`), guide);
  }
});
