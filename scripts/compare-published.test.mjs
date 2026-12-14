import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { compareRedirectTarget, planComparePages, splitCompareSlug } from "./compare-published-lib.mjs";

const tool = (id, competitor, health, archived = false) => ({ id, primary_competitor: competitor, health_score: health, github_archived: archived });

test("比較ページの台帳：上位N件から外れた組も、一度公開していれば残す（毎日の順位の入れ替わりで404にしない）", () => {
  const day1 = [tool("a", "X", 100), tool("b", "X", 90), tool("c", "X", 80), tool("d", "X", 70)];
  const first = planComparePages({ tools: day1, published: [], guides: [], redirects: {} });
  assert.deepEqual(first.generated, ["a-vs-b", "a-vs-c", "b-vs-c"]);
  // 翌日、d の健全度が上がって c が上位3件から外れる
  const day2 = [tool("a", "X", 100), tool("b", "X", 90), tool("c", "X", 60), tool("d", "X", 95)];
  const second = planComparePages({ tools: day2, published: first.published, guides: [], redirects: {} });
  for (const slug of first.generated) assert.ok(second.generated.includes(slug), `${slug} が消えた`);
  assert.ok(second.generated.includes("a-vs-d"), "新しく上位に入った組も作る");
  assert.ok(second.published.includes("a-vs-d"), "新しい組は台帳に加える");
  assert.deepEqual(second.addRedirects, {});
});

test("比較ページの台帳：掲載を終えた・アーカイブしたツールの組は、代替ページへ転送する", () => {
  const tools = [tool("a", "Intercom", 100), tool("b", "Intercom", 90), tool("c", "Intercom", 80, true)];
  const plan = planComparePages({ tools, published: ["a-vs-b", "a-vs-gone", "a-vs-c"], guides: [], redirects: {} });
  assert.deepEqual(plan.generated, ["a-vs-b"]);
  assert.deepEqual(plan.addRedirects, {
    "/compare/a-vs-c/": "/alternatives/intercom/",
    "/compare/a-vs-gone/": "/alternatives/intercom/",
  });
});

test("比較ページの台帳：すでに転送がある組には足さず、また作れるようになった組の転送は外す", () => {
  const tools = [tool("a", "X", 100), tool("b", "X", 90)];
  const plan = planComparePages({
    tools,
    published: ["a-vs-b", "a-vs-old"],
    guides: [],
    redirects: { "/compare/a-vs-old/": "/tools/a/", "/compare/a-vs-b/": "/alternatives/x/", "/compare/saas-vs-saas/": "/alternatives/x/" },
  });
  assert.deepEqual(plan.addRedirects, {});
  assert.deepEqual(plan.removeRedirects, ["/compare/a-vs-b/"]);
});

test("比較ページの台帳：slugの分解と転送先", () => {
  const ids = new Set(["whisper", "whisper-cpp", "faster-whisper"]);
  assert.deepEqual(splitCompareSlug("faster-whisper-vs-whisper-cpp", ids), ["faster-whisper", "whisper-cpp"]);
  assert.deepEqual(splitCompareSlug("x-vs-y", ids), ["x", "y"]);
  const byId = new Map([["kimai", tool("kimai", "King of Time", 50)], ["traggo", tool("traggo", "King of Time", 40, true)]]);
  assert.equal(compareRedirectTarget("kimai-vs-traggo", byId), "/alternatives/king-of-time/");
  assert.equal(compareRedirectTarget("traggo-vs-zzz", byId), "/tools/traggo/");
  assert.equal(compareRedirectTarget("yyy-vs-zzz", byId), "/compare/");
});

test("今のデータ：生成する比較ページはすべて台帳にあり、台帳の組はすべて生成か転送のどちらか", () => {
  const read = (p) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), "utf8"));
  const tools = read("../public/data/tools.json");
  const { slugs } = read("../data-source/compare-published.json");
  const { redirects } = read("../data-source/redirects.json");
  const guides = fs.readdirSync(new URL("../content/compare/", import.meta.url)).filter((f) => f.endsWith(".md")).map((f) => f.replace(/\.md$/, ""));
  const plan = planComparePages({ tools, published: slugs, guides, redirects });
  assert.deepEqual(plan.published, [...slugs].sort(), "台帳に無い比較ページがあります。node scripts/record-compare-pages.mjs を実行してください");
  assert.deepEqual(plan.addRedirects, {}, "生成も転送もされない比較ページがあります。node scripts/record-compare-pages.mjs を実行してください");
  assert.deepEqual(plan.removeRedirects, [], "生成する比較ページと同じURLの転送があります。node scripts/record-compare-pages.mjs を実行してください");
});
