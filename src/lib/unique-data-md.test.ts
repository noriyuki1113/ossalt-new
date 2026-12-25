import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { japaneseMarkdown, timelineMarkdown, toolFindings } from "./unique-data-md.ts";
import type { HandsOnData } from "./ja-hands-on.ts";
import type { TimelineData } from "./oss-timeline.ts";

const base = "https://ossalt.jp";
const read = (f: string) => JSON.parse(fs.readFileSync(new URL(`../../data-source/${f}`, import.meta.url), "utf8"));
const handsOn = read("ja-hands-on.json") as HandsOnData;
const timeline = read("oss-timeline.json") as TimelineData;
const nameOf = (id: string) => id.toUpperCase();
const measured = { id: "n8n", name: "n8n", ja_ui: true, ja_coverage: { translated: 199, total: 200, main: "x", checked_at: "2026-12-22" } };
const unmeasured = { id: "z", name: "Z", ja_ui: true, ja_coverage: { reason: "no-source", checked_at: "2026-12-22" } };

test("日本語の実力：翻訳率・動かした結果・試し方の限界・出典のURLを載せる", () => {
  const md = japaneseMarkdown({ tools: [measured, unmeasured], handsOn, nameOf, base });
  assert.match(md, /https:\/\/ossalt\.jp\/japanese\//);
  assert.match(md, /\| \[n8n\]\(https:\/\/ossalt\.jp\/tools\/n8n\/\) \| 99% \| 199 \/ 200 \| 2026-12-22 \|/);
  assert.doesNotMatch(md, /\[Z\]/, "測れなかったものを、率の表に入れない");
  for (const i of handsOn.items) assert.ok(md.includes(`### ${nameOf(i.id)} ${i.version}`));
  assert.match(md, /本物のSafari/);
  assert.match(md, /「非対応」という意味ではありません/);
});

test("年表：全件を、確認できた細かさの日付と公式の出典つきで載せる", () => {
  const md = timelineMarkdown({ data: timeline, nameOf, base });
  assert.match(md, /https:\/\/ossalt\.jp\/timeline\//);
  for (const e of timeline.events) for (const s of e.sources) assert.ok(md.includes(s), s);
  assert.equal(md.match(/^- \*\*/gm)?.length, timeline.events.length);
  for (const u of timeline.undated) assert.ok(md.includes(u.text));
});

test("ツールごと：その製品の結果だけを出し、無ければ空", () => {
  const lines = toolFindings(measured, { handsOn, timeline, base });
  assert.ok(lines.some((l) => l.includes("翻訳率: 99%")));
  assert.ok(lines.some((l) => l.includes("バージョン 2.50.18")));
  assert.deepEqual(toolFindings(unmeasured, { handsOn, timeline, base }), []);
});
