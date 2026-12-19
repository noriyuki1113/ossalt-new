import test from "node:test";
import assert from "node:assert/strict";
import { logoOwner } from "./tool-logo-owner.ts";

test("組織のオーナーはロゴを出す", () => {
  assert.equal(logoOwner("https://github.com/n8n-io/n8n", "Organization"), "n8n-io");
});
test("個人アカウントでも、製品ロゴと確認済みの RustDesk は出す", () => {
  assert.equal(logoOwner("https://github.com/rustdesk/rustdesk", "User"), "rustdesk");
});
test("個人アカウントは頭文字にする（顔写真を避ける）", () => {
  assert.equal(logoOwner("https://github.com/juanfont/headscale", "User"), null);
});
test("顔写真と確認済みの持ち主は、種類が未取得でも頭文字にする", () => {
  assert.equal(logoOwner("https://github.com/abhinavxd/libredesk", null), null);
});
test("種類が未取得なら、確認済み以外はロゴを出す", () => {
  assert.equal(logoOwner("https://github.com/foo/bar", null), "foo");
});
test("GitHub以外・URLなしは null", () => {
  assert.equal(logoOwner(null, null), null);
});
