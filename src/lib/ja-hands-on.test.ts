import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { HANDS_ON_COLUMNS, HANDS_ON_LABELS, countInputTrouble, type HandsOnData } from "./ja-hands-on.ts";

const JA_HANDS_ON = JSON.parse(readFileSync("data-source/ja-hands-on.json", "utf8")) as HandsOnData;

test("日本語の動作テスト：掲載中のツールだけを、版と日付つきで載せる", () => {
  const data = JSON.parse(readFileSync("public/data/tools.json", "utf8"));
  const ids = new Set((Array.isArray(data) ? data : data.tools).map((t: { id: string }) => t.id));
  assert.match(JA_HANDS_ON.checked_at, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(new Set(JA_HANDS_ON.items.map((i) => i.id)).size, JA_HANDS_ON.items.length);
  for (const item of JA_HANDS_ON.items) {
    assert.ok(ids.has(item.id), `${item.id} は掲載していない`);
    assert.match(item.version, /^\d+(\.\d+)+$/);
    for (const c of HANDS_ON_COLUMNS) {
      assert.ok(item[c.key].result in HANDS_ON_LABELS, `${item.id} ${c.key}`);
      assert.ok(item[c.key].text.length > 0);
    }
  }
});

test("入力で問題があった件数は、注意と困るを数える", () => {
  const cell = (result: "ok" | "caution" | "bad" | "none") => ({ result, text: "x" });
  const item = (result: "ok" | "caution" | "bad" | "none") => ({ id: "a", version: "1.0", input: cell(result), search: cell("bad"), files: cell("bad") });
  assert.equal(countInputTrouble([item("ok"), item("caution"), item("bad"), item("none")]), 2);
});
