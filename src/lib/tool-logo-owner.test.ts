import test from "node:test";
import assert from "node:assert/strict";
import { logoOwner } from "./tool-logo-owner.ts";

test("組織のオーナーはロゴを出す", () => {
  assert.equal(logoOwner("https://github.com/n8n-io/n8n"), "n8n-io");
});
test("個人アカウントも顔写真のままロゴを出す", () => {
  assert.equal(logoOwner("https://github.com/rustdesk/rustdesk"), "rustdesk");
  assert.equal(logoOwner("https://github.com/abhinavxd/libredesk"), "abhinavxd");
});
test("GitHub以外・URLなしは null", () => {
  assert.equal(logoOwner(null), null);
  assert.equal(logoOwner("https://example.com/a/b"), null);
});
