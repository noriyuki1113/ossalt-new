import { test } from "node:test";
import assert from "node:assert/strict";
import allTools from "../../public/data/tools.json" with { type: "json" };
import {
  alternativeDescription,
  alternativeTitle,
  fillAlternativeTitle,
  isUnifiedAlternativeTitle,
  categoryDescription,
  categoryTitle,
  clampText,
  toolDescription,
  toolTitle,
  isSourceAvailable,
  topCompetitors,
} from "./seo-copy.ts";

const base = {
  description_ja: null,
  license: null,
  ja_ui: null,
  ja_docs: null,
  docker_available: null,
  primary_competitor: "Notion",
  primary_competitor_ja: "Notion",
} as const;

const tools = [
  { ...base, name: "AppFlowy", ja_ui: true, docker_available: true, license: "AGPL-3.0" },
  { ...base, name: "AFFiNE", docker_available: true },
  { ...base, name: "Outline", primary_competitor: "Confluence", primary_competitor_ja: "Confluence" },
];

test("clampText: 句点で切れるところで切る", () => {
  assert.equal(clampText("短い文。", 10), "短い文。");
  assert.equal(clampText("一つ目の文です。二つ目の文はとても長いのでここで切れる", 14), "一つ目の文です。");
  assert.equal(clampText("句点のないとても長い文章です", 8), "句点のないとて…");
});

test("alternativeTitle: 「〇〇代替N選｜…【YYYY年】」の形で、件数と年を入れる", () => {
  const osi = tools.map((t) => ({ ...t, license: "MIT" }));
  assert.equal(alternativeTitle("Notion", osi, 2026), "Notion代替3選｜自前で動かせるオープンソースを比較【2026年】");
  assert.equal(alternativeTitle("Notion", osi, 2027), "Notion代替3選｜自前で動かせるオープンソースを比較【2027年】");
  assert.equal(alternativeTitle("Notion", [osi[0]], 2026), "Notion代替1選｜オープンソース「AppFlowy」の特徴と使い方の目安【2026年】");
  for (const t of [alternativeTitle("Notion", tools, 2026), alternativeTitle("Notion", [tools[0]], 2026)]) {
    assert.match(t, /^Notion代替\d+選｜[^｜]+【2026年】$/);
  }
});

test("alternativeTitle: OSI承認でない候補を含むときは「オープンソース」と言い切らない", () => {
  // ライセンス未確認（null）を含む
  assert.equal(alternativeTitle("Notion", tools, 2026), "Notion代替3選｜自前で動かせる代替ソフトを比較【2026年】");
  // ソース公開型を含む
  const sa = [{ ...tools[0], license: "MIT" }, { ...tools[1], license: "BUSL-1.1" }];
  assert.match(alternativeTitle("Notion", sa, 2026), /オープンソースとソース公開型を比較/);
  assert.doesNotMatch(alternativeTitle("Notion", [{ ...tools[1], license: null }], 2026), /オープンソース/);
});

test("手書きの解説のtitle: すべて「〇〇代替{n}選｜…【{year}年】」の形で、埋めると件数と年が入る", async () => {
  const fs = await import("node:fs");
  const dir = "content/alternatives";
  const titles = fs.readdirSync(dir).filter((f) => f.endsWith(".md"))
    .map((f) => (fs.readFileSync(`${dir}/${f}`, "utf8").split("---")[1] ?? "").match(/^title:\s*"(.*)"\s*$/m)?.[1])
    .filter((t): t is string => Boolean(t));
  assert.ok(titles.length > 0);
  // 例外：SEOの効果測定中（agency/LEDGER.md #2〜#4、約90日の確認 2027-01-26）のtitleは、測定を乱さないよう据え置く。
  // 確認が終わったら、この例外を外して「〇〇代替{n}選｜…」にそろえる。
  const MEASURING = new Set([
    "GitHubの代わりになるオープンソース{n}選｜自前で動かせるGitホスティング【{year}年】",
    "Zendeskの代わりになるオープンソース{n}選｜自前で動かせるヘルプデスク【{year}年】",
    "Salesforceの代わりになるオープンソース{n}選｜自前で動かせるCRM【{year}年】",
  ]);
  for (const t of titles) if (!MEASURING.has(t)) assert.ok(isUnifiedAlternativeTitle(t), t);
  assert.equal(fillAlternativeTitle("GitHub代替{n}選｜X【{year}年】", 7, 2026), "GitHub代替7選｜X【2026年】");
  assert.equal(isUnifiedAlternativeTitle("GitHubの代わりになるオープンソース{n}選｜X【{year}年】"), false);
});

test("alternativeDescription: データの件数だけを書く", () => {
  const d = alternativeDescription("Notion", tools);
  assert.match(d, /3件（日本語対応1件・Docker対応2件）/);
  assert.match(d, /AppFlowy・AFFiNE・Outline/);
  assert.doesNotMatch(d, /無料/);
});

test("alternativeDescription: 該当0件の項目は書かない", () => {
  const d = alternativeDescription("Notion", [tools[2]]);
  assert.doesNotMatch(d, /日本語対応\d|Docker対応/);
});

test("topCompetitors: 件数の多い順", () => {
  assert.deepEqual(topCompetitors(tools), ["Notion", "Confluence"]);
});

test("category: タイトルと説明文", () => {
  assert.equal(categoryTitle("ノート・ドキュメント", tools), "ノート・ドキュメントのオープンソース3選｜Notion・Confluenceの代替を比較");
  const d = categoryDescription("ノート・ドキュメント", "社内Wikiを自前で。", tools);
  assert.match(d, /^社内Wikiを自前で。Notion・Confluenceの代わりになる/);
  assert.ok(d.length <= 160);
});

test("ソース公開型（OSI承認でない）のライセンスは、titleと説明文で「オープンソース」と呼ばない", () => {
  const t = { ...tools[0], name: "n8n", license: "Sustainable Use License", primary_competitor: "Zapier", primary_competitor_ja: null, description_ja: null };
  assert.equal(toolTitle(t), "n8nとは？Zapierの代替（ソース公開型）｜特徴・ライセンス・日本語対応");
  assert.doesNotMatch(toolTitle(t), /オープンソース/);
  assert.match(toolDescription(t), /ソース公開型のソフトウェア/);
  assert.equal(isSourceAvailable("BUSL 1.1"), true);
  assert.equal(isSourceAvailable("MIT"), false);
});

test("toolTitle / toolDescription", () => {
  assert.equal(toolTitle(tools[0]), "AppFlowyとは？Notionの代替オープンソース｜特徴・ライセンス・日本語対応");
  const d = toolDescription({ ...tools[0], description_ja: "AIを備えたワークスペース。" });
  assert.equal(
    d,
    "AIを備えたワークスペース。ライセンスはAGPL-3.0、画面の日本語翻訳あり、Dockerで導入可。Notionの他の代替候補とも比較できます。",
  );
  // 未確認の項目は「なし」と書かない
  assert.doesNotMatch(toolDescription(tools[2]), /なし|非対応/);
});

test("clampText: 掲載の説明文を80字で切っても、語の途中で終わらない（句点か「…」で終わる）", () => {
  for (const t of allTools as Array<{ id: string; description_ja: string | null }>) {
    if (!t.description_ja || t.description_ja.trim().length <= 80) continue;
    const s = clampText(t.description_ja, 80);
    assert.ok(s.length <= 80, t.id);
    assert.match(s, /[。…]$/, t.id);
  }
});
