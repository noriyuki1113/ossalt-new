import test from "node:test";
import assert from "node:assert/strict";
import { CATEGORIES } from "./categories.ts";
import { CATEGORY_ICONS } from "./category-icons.ts";

test("収録があるカテゴリには、それぞれ別のアイコンがある", () => {
  assert.ok(CATEGORIES.length > 0);
  assert.deepEqual(CATEGORIES.filter((c) => !CATEGORY_ICONS[c.slug]).map((c) => c.slug), []);
  const used = CATEGORIES.map((c) => CATEGORY_ICONS[c.slug]);
  assert.equal(new Set(used).size, used.length);
});
