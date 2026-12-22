import test from "node:test";
import assert from "node:assert/strict";
import { bookHeight, buildFinder, licenseFact } from "./finder.ts";
import type { Tool } from "./tools.ts";

const tool = (o: Partial<Tool>) => ({ id: "a", name: "A", github_url: "https://github.com/a/a", category: "notes", stars_num: 1000, license: "MIT", ja_ui: null, ja_docs: null, freshness_days: 3, ...o }) as Tool;

test("棚の高さ：スターが多いほど高く、範囲を外れない。不明は最も低い", () => {
  assert.equal(bookHeight(400_000, 400_000), 100);
  assert.ok(bookHeight(10_000, 400_000) > bookHeight(1_000, 400_000));
  assert.equal(bookHeight(null, 400_000), bookHeight(0, 400_000));
  assert.ok(bookHeight(5, 400_000) >= 8);
  assert.ok(bookHeight(5, 5) <= 100);
});

test("ライセンス：OSI承認でないものを、ライセンス名だけでオープンソースのように見せない", () => {
  assert.equal(licenseFact("MIT"), "MIT");
  assert.equal(licenseFact("Any Source Available License"), "ソース公開型");
  assert.equal(licenseFact(null), "ライセンス未確認");
});

test("カテゴリ順に並べ、SaaSごとの添字は元の並び（健全度順）を保つ", () => {
  const a = tool({ id: "a", category: "chat", stars_num: 10 });
  const b = tool({ id: "b", category: "notes", stars_num: 5000 });
  const c = tool({ id: "c", category: "notes", stars_num: 9000 });
  const f = buildFinder([a, b, c], [{ slug: "notes", nameJa: "ノート" }, { slug: "chat", nameJa: "チャット" }], [{ slug: "notion", tools: [b, c] }]);
  assert.deepEqual(f.tools.map((t) => t.id), ["c", "b", "a"]);
  assert.deepEqual(f.groups.notion.map((i) => f.tools[i].id), ["b", "c"]);
});

test("未確認の日本語対応は書かない", () => {
  const f = buildFinder([tool({})], [], []);
  assert.deepEqual(f.tools[0].facts, ["MIT", "更新 3日前"]);
  assert.equal(f.tools[0].gh, "a/a");
});

test("保守停止を公式が告知しているものは、答えの最後に回して明示する。メンテナンスモードは回さない", () => {
  const notice = { text: "x", source_url: "https://example.com", checked_at: "2026-10-24" };
  const stopped = tool({ id: "stopped", stars_num: 9000, maintenance_notice: notice });
  const mode = tool({ id: "mode", stars_num: 500, maintenance_notice: { ...notice, kind: "maintenance-mode" } });
  const ok = tool({ id: "ok", stars_num: 100 });
  const f = buildFinder([stopped, mode, ok], [], [{ slug: "trello", tools: [stopped, mode, ok] }]);
  const picks = f.groups.trello.map((i) => f.tools[i]);
  assert.deepEqual(picks.map((t) => t.id), ["mode", "ok", "stopped"]);
  assert.equal(picks[2].facts[0], "保守停止の告知あり");
  assert.ok(!picks[0].facts.includes("保守停止の告知あり"));
});
