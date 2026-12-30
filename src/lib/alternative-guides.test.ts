import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const front = (slug: string) => fs.readFileSync(`content/alternatives/${slug}.md`, "utf8").split("---")[1];

test("検索語に合わせたtitleを持つ代替ガイドは、「オープンソース」と{n}・{year}を含む", () => {
  for (const slug of ["notion", "github", "zendesk", "salesforce"]) {
    const m = front(slug).match(/^title:\s*"(.+)"$/m);
    assert.ok(m, `${slug} にtitleがある`);
    assert.match(m[1], /オープンソース/);
    assert.match(m[1], /\{n\}/);
    assert.match(m[1], /\{year\}/);
  }
});

test("titleの無いガイドは、自動生成のtitleを使う", () => {
  assert.doesNotMatch(front("jira"), /^title:/m);
});

test("結論を先頭に出すガイドは、時点・費用・移行の確認項目・出典までそろえる", () => {
  for (const slug of ["notion", "slack"]) {
    const text = fs.readFileSync(`content/alternatives/${slug}.md`, "utf8");
    assert.match(front(slug), /^conclusion:\n {2}- "/m, slug);
    assert.match(front(slug), /^updated: "\d{4}-\d{2}-\d{2}"$/m, slug);
    for (const h of ["## 向く人・向かない人", "## 運用の手間と費用", "## 移行するときの注意", "### 移行チェックリスト", "## 出典と確認の範囲"]) {
      assert.ok(text.includes(`\n${h}\n`), `${slug} に「${h}」がある`);
    }
    assert.match(text, /実機での導入や、[^。]*試していません/, slug);
  }
});
