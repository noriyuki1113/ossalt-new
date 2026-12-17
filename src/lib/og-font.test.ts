import { test } from "node:test";
import assert from "node:assert/strict";
import { parseFontsourceCss, parseUnicodeRange, subsetsFor, ogFonts } from "./og-font.ts";
import { alternativeOgPath, alternativeOgText } from "./alternative-og.ts";

test("unicode-range を範囲の配列にする", () => {
  assert.deepEqual(parseUnicodeRange("U+0000-00ff,U+3000, U+4e??"), [[0, 255], [0x3000, 0x3000], [0x4e00, 0x4eff]]);
});

test("fontsource のCSSから woff と範囲を取り出し、必要な分だけ選ぶ", () => {
  const css = `@font-face { src: url(./files/a-1-700-normal.woff2) format('woff2'), url(./files/a-1-700-normal.woff) format('woff'); unicode-range: U+0041-005a; }
@font-face { src: url(./files/a-2-700-normal.woff2) format('woff2'), url(./files/a-2-700-normal.woff) format('woff'); unicode-range: U+3042; }`;
  const subsets = parseFontsourceCss(css);
  assert.deepEqual(subsets.map((s) => s.file), ["a-1-700-normal.woff", "a-2-700-normal.woff"]);
  assert.deepEqual(subsetsFor("AB", subsets).map((s) => s.file), ["a-1-700-normal.woff"]);
  assert.deepEqual(subsetsFor("Aあ", subsets).map((s) => s.file), ["a-1-700-normal.woff", "a-2-700-normal.woff"]);
});

test("画像の文字に必要なフォントを、依存のパッケージから読み込める（日本語を含む）", () => {
  const { fonts, family } = ogFonts("Notionの代わりになるOSS 候補12件", 700);
  assert.ok(fonts.length >= 2);
  assert.ok(fonts.every((f) => f.data.length > 1000 && f.weight === 700));
  assert.equal(family, fonts.map((f) => f.name).join(", "));
  assert.equal(new Set(fonts.map((f) => f.name)).size, fonts.length);
});

test("代替ページの画像の文言は、件数と健全度の上位3件から作る", () => {
  const o = alternativeOgText("Notion", ["AFFiNE", "AppFlowy", "Outline", "Docmost"]);
  assert.equal(o.count, "4");
  assert.equal(o.top, "健全度の上位：AFFiNE・AppFlowy・Outline ほか");
  assert.equal(alternativeOgText("X", ["A"]).top, "健全度の上位：A");
  assert.equal(alternativeOgPath("notion"), "/og/alternatives/notion/image.png");
});

test("ツールページの画像の文言は、掲載データだけから作る", async () => {
  const { toolOgText, toolOgPath } = await import("./tool-og.ts");
  const o = toolOgText({ name: "n8n", category: "自動化", competitor: "Zapier", license: "Sustainable Use License", stars: 214081, docker: true, archived: false });
  assert.equal(o.eyebrow, "オープンソース｜自動化");
  assert.equal(o.subtitle, "Zapierの代わりになるOSS");
  assert.deepEqual(o.facts, ["ライセンス Sustainable Use License", "GitHubスター 21.4万", "Docker対応"]);
  assert.equal(o.warning, "");
  assert.equal(toolOgPath("n8n"), "/og/tools/n8n/image.png");
  // 補足つきのライセンスは識別子だけ、長いものは省略。代わりのSaaSが無いときは副題を出さない
  const p = toolOgText({ name: "X", category: null, competitor: null, license: "AGPL-3.0（ee/ 配下は別ライセンス）", stars: null, docker: false, archived: true });
  assert.equal(p.eyebrow, "オープンソースのツール");
  assert.equal(p.subtitle, "");
  assert.deepEqual(p.facts, ["ライセンス AGPL-3.0"]);
  assert.equal(p.warning, "開発停止（アーカイブ済み）");
  const long = toolOgText({ name: "Y", category: null, competitor: null, license: "A".repeat(40), stars: 0, docker: false, archived: false });
  assert.equal(Array.from(long.facts[0]).length, "ライセンス ".length + 26);
  assert.ok(long.facts[0].endsWith("…"));
});
