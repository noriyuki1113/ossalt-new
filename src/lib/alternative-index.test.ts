import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { decideAlternativeNoindex, isAlternativeNoindex, noindexAlternativeIds } from "./alternative-index.ts";
import { slugifyCompetitor } from "./tools.ts";

type T = { id: string; github_archived?: boolean; primary_competitor?: string; primary_competitor_ja?: string; also_competitors?: string[] };
const tools: T[] = (() => {
  const d = JSON.parse(fs.readFileSync(path.join(process.cwd(), "public", "data", "tools.json"), "utf8"));
  return Array.isArray(d) ? d : d.tools;
})();

/** src/lib/data.ts の getCompetitors() と同じ数え方（掲載中のツールだけ、主な代替対象＋編集部の指定） */
const candidateCounts = (() => {
  const m = new Map<string, Set<string>>();
  const add = (name: string | undefined, id: string) => {
    if (!name) return;
    const slug = slugifyCompetitor(name);
    if (!slug) return;
    if (!m.has(slug)) m.set(slug, new Set());
    m.get(slug)!.add(id);
  };
  for (const t of tools) {
    if (t.github_archived) continue;
    add(t.primary_competitor, t.id);
    for (const n of t.also_competitors ?? []) add(n, t.id);
  }
  return new Map([...m].map(([k, v]) => [k, v.size]));
})();

test("判定：リストにあり候補が1件以下のページだけ noindex。候補が2件以上になると index に戻る", () => {
  const list = new Set(["a"]);
  assert.equal(decideAlternativeNoindex("a", list, 1), true);
  assert.equal(decideAlternativeNoindex("a", list, 0), true);
  assert.equal(decideAlternativeNoindex("a", list, 2), false, "候補が増えたら index に戻る");
  assert.equal(decideAlternativeNoindex("b", list, 1), false, "リストに無いページは、候補が1件でも index のまま");
  assert.equal(decideAlternativeNoindex("a", new Set(), 1), false, "リストが空なら、どのページも noindex にしない");
});

test("リストのスラッグは、すべて実在する代替ページ", () => {
  const unknown = [...noindexAlternativeIds()].filter((s) => !candidateCounts.has(s));
  assert.deepEqual(unknown, []);
  assert.ok(noindexAlternativeIds().size > 0);
});

test("リストの外のページは、候補が1件でも index のまま（需要のあるページを残す）", () => {
  const list = noindexAlternativeIds();
  for (const [slug, n] of candidateCounts) {
    if (list.has(slug)) continue;
    assert.equal(isAlternativeNoindex(slug, n), false, slug);
  }
  // 代表例：検索に出ていた主要なページ
  for (const slug of ["notion", "github", "slack", "pagerduty"]) {
    assert.ok(candidateCounts.has(slug), slug);
    assert.equal(isAlternativeNoindex(slug, candidateCounts.get(slug)!), false, slug);
  }
});

test("noindex にするページは、全体の代替ページの一部にとどまる（一括で外していない）", () => {
  const off = [...candidateCounts].filter(([s, n]) => isAlternativeNoindex(s, n)).length;
  assert.ok(off > 0);
  assert.ok(off <= Math.floor(candidateCounts.size / 4), `${off} / ${candidateCounts.size}`);
});
