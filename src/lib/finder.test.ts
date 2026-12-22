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
