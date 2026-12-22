import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { UNMEASURED_LABELS, coverageBand, coveragePercent, jaUiTag, measuredCoverage, rankByCoverage } from "./ja-coverage.ts";
import { UNMEASURED_REASONS } from "../../scripts/ja-coverage-lib.mjs";

const cov = (translated: number, total: number) => ({ translated, total, main: "locales/ja.json", checked_at: "2026-12-22" });

test("1文でも訳が欠けていれば 100% と出さない", () => {
  assert.equal(coveragePercent(cov(999, 1000)), 99);
  assert.equal(coveragePercent(cov(1000, 1000)), 100);
});

test("区分の境目", () => {
  assert.equal(coverageBand(95).id, "high");
  assert.equal(coverageBand(94).id, "mid");
  assert.equal(coverageBand(70).id, "mid");
  assert.equal(coverageBand(69).id, "low");
  assert.equal(coverageBand(0).id, "low");
});

test("測れなかったもの・日本語の画面が未確認のものは、率を出さない", () => {
  assert.equal(measuredCoverage({ ja_ui: true, ja_coverage: { reason: "no-source", checked_at: "2026-12-22" } }), null);
  assert.equal(measuredCoverage({ ja_ui: null, ja_coverage: cov(1, 2) }), null);
  assert.equal(jaUiTag({ ja_ui: true, ja_coverage: null }), "日本語の画面あり");
  assert.equal(jaUiTag({ ja_ui: true, ja_coverage: cov(23, 100) }), "日本語の画面 23%");
});

test("率の高い順に並べ、測れなかったものは入れない", () => {
  const t = (id: string, c: ReturnType<typeof cov> | null) => ({ id, ja_ui: true, ja_coverage: c });
  const r = rankByCoverage([t("a", cov(50, 100)), t("b", null), t("c", cov(990, 1000)), t("d", cov(99, 100))]);
  assert.deepEqual(r.map((x) => x.tool.id), ["c", "d", "a"]);
});

test("測れなかった理由の区分は、計測の側とそろっている", () => {
  assert.deepEqual(UNMEASURED_LABELS, UNMEASURED_REASONS);
});

test("公開データの翻訳率は、数がそろっている", () => {
  const tools = JSON.parse(fs.readFileSync(new URL("../../public/data/tools.json", import.meta.url), "utf8"));
  const list = (Array.isArray(tools) ? tools : tools.tools).filter((t: { ja_coverage?: unknown }) => t.ja_coverage);
  assert.ok(list.length > 100, `翻訳率の記録が ${list.length}件しかない`);
  for (const { id, ja_ui, ja_coverage: c } of list) {
    assert.equal(ja_ui, true, id);
    assert.match(c.checked_at, /^\d{4}-\d{2}-\d{2}$/, id);
    if ("reason" in c) assert.ok(UNMEASURED_LABELS[c.reason], id);
    else assert.ok(Number.isInteger(c.translated) && c.translated >= 0 && c.translated <= c.total && c.total >= 200 && c.main, id);
  }
});
