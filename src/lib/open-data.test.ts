import { test } from "node:test";
import assert from "node:assert/strict";
import { CSV_COLUMNS, mdText, openCsv, openReadme, openToolRecord, readmeLine } from "./open-data.ts";
import type { Tool } from "./tools.ts";

const base = "https://ossalt.jp";

const tool = {
  id: "x", name: "X", url: "https://x.dev", github_url: "https://github.com/a/x",
  description_ja: "ノートを書く, \"共有\"する。", description_en: "Upstream text written by the project",
  category: "note-docs", primary_competitor: "Notion", primary_competitor_ja: null,
  also_competitors: ["Evernote"], license: "BUSL 1.1", ja_ui: true, ja_docs: "none", docker_available: true,
  stars_num: 1200, last_commit: "2026-09-30T00:00:00Z", freshness_days: 2, github_archived: false,
  scorecard_score: 6.5, scorecard_date: "2026-11-30", releases_12mo: 4, latest_release_at: "2026-09-01T00:00:00Z",
  contributors_num: 12, health_score: 123.4, activity: null, quick_start: ["compose", "helm"],
} as unknown as Tool;

const r = openToolRecord(tool, { base, categoryName: "ノート・ドキュメント" });

test("サイト独自でない項目（英語の説明・内部の数値）は載せない", () => {
  const keys = Object.keys(r);
  assert.ok(!keys.includes("description_en"));
  assert.ok(!keys.includes("health_score"));
  assert.ok(!JSON.stringify(r).includes("Upstream text"));
});

test("項目の値：未確認は null、URL、メンテナンス状況", () => {
  assert.equal(r.ossalt_url, "https://ossalt.jp/tools/x/");
  assert.deepEqual(r.alternative_to, ["Notion", "Evernote"]);
  assert.equal(r.license_osi_approved, false);
  assert.equal(r.ja_ui, true);
  assert.equal(r.ja_docs, null);
  assert.equal(r.docker, true);
  assert.deepEqual(r.quick_start, ["compose", "helm"]);
  assert.equal(r.scorecard, 6.5);
  assert.equal(r.contributors, 12);
  assert.deepEqual(r.maintenance, { score: null, band: null, label: "集計中" });
});

test("CSV：見出し、引用符とカンマのエスケープ、null は空欄", () => {
  const csv = openCsv([r]);
  const [head, row] = csv.trimEnd().split("\n");
  assert.equal(head, CSV_COLUMNS.join(","));
  assert.ok(row.startsWith('x,X,"ノートを書く, ""共有""する。",note-docs,ノート・ドキュメント,Notion|Evernote,'));
  assert.ok(row.endsWith(",集計中"));
  assert.ok(row.includes(",true,compose|helm,1200,")); // docker, quick_start（「|」区切り）, stars
  assert.ok(row.includes(",,集計中")); // maintenance_score が空欄
  assert.ok(csv.endsWith("\n"));
});

test("README：Markdownの記号をエスケープ、ソース公開型の表示、カテゴリの見出しと目次", () => {
  assert.equal(mdText("a [b] *c* | <d>"), "a \\[b\\] \\*c\\* \\| \\<d\\>");
  const line = readmeLine(r);
  assert.ok(line.startsWith("- [X](https://github.com/a/x) — "));
  assert.ok(line.includes("BUSL 1.1（ソース公開型）"));
  assert.ok(line.includes("★1,200"));
  assert.ok(line.endsWith("[詳細](https://ossalt.jp/tools/x/)"));

  const other = { ...r, id: "y", name: "Y", category: "unknown-cat", stars: 5 };
  const md = openReadme([r, other], [{ slug: "note-docs", nameJa: "ノート・ドキュメント", ledeJa: "説明" }], {
    base,
    builtAt: "2026-12-18T00:00:00Z",
  });
  assert.ok(md.includes("- [ノート・ドキュメント](#note-docs)（1）"));
  assert.ok(md.includes('<a id="note-docs"></a>'));
  assert.ok(md.includes("## その他"));
  assert.ok(md.includes("最終更新：2026-12-18"));
  assert.ok(md.includes("CC BY 4.0"));
  assert.ok(md.includes("[LICENSE](LICENSE)"));
});

test("README：各カテゴリの中はスターの多い順", () => {
  const a = { ...r, id: "a", name: "A", stars: 10 };
  const b = { ...r, id: "b", name: "B", stars: 300 };
  const md = openReadme([a, b], [{ slug: "note-docs", nameJa: "ノート", ledeJa: "" }], { base, builtAt: "2026-12-18" });
  assert.ok(md.indexOf("[B](") < md.indexOf("[A]("));
});

test("すぐ試せる方法：未確認・空は null", () => {
  const none = openToolRecord({ ...tool, quick_start: null } as unknown as Tool, { base, categoryName: null });
  assert.equal(none.quick_start, null);
  const empty = openToolRecord({ ...tool, quick_start: [] } as unknown as Tool, { base, categoryName: null });
  assert.equal(empty.quick_start, null);
  const missing = openToolRecord({ ...tool, quick_start: undefined } as unknown as Tool, { base, categoryName: null });
  assert.equal(missing.quick_start, null);
  assert.ok(openCsv([none]).trimEnd().split("\n")[1].includes(",true,,1200,"));
});

test("日本語対応の根拠：調べ直した後だけ GitHub のファイルへのリンクを載せる（CSVには載せない）", () => {
  assert.equal(r.ja_evidence, null);
  const withEv = openToolRecord(
    { ...tool, ja_evidence: { ui: "web/locales/ja.json", docs: "README" } } as unknown as Tool,
    { base, categoryName: null },
  );
  // ja_docs が "none"（旧データ）なので、ドキュメントの根拠は出さない
  assert.deepEqual(withEv.ja_evidence, { ui: "https://github.com/a/x/blob/HEAD/web/locales/ja.json", docs: null });
  assert.ok(!CSV_COLUMNS.includes("ja_evidence" as never));
});
