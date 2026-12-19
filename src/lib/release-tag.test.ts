import test from "node:test";
import assert from "node:assert/strict";
import { splitReleaseTag } from "./release-tag.ts";

test("@ を含むタグは @ の直後で分ける", () => {
  assert.deepEqual(splitReleaseTag("n8n@2.43.7"), ["n8n@", "2.43.7"]);
});
test("連結すると元のタグに戻る", () => {
  const p = splitReleaseTag("@scope/pkg@1.2.3")!;
  assert.equal(p.join(""), "@scope/pkg@1.2.3");
});
test("@ がないタグは null", () => {
  assert.equal(splitReleaseTag("v1.0.0"), null);
});
