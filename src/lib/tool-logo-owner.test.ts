import test from "node:test";
import assert from "node:assert/strict";
import { logoOwner, logoSrc } from "./tool-logo-owner.ts";

test("組織のオーナーはGitHubのアバター", () => {
  assert.equal(logoSrc("https://github.com/n8n-io/n8n"), "https://github.com/n8n-io.png");
});
test("個人アカウントも顔写真のままアバターを出す", () => {
  assert.equal(logoSrc("https://github.com/rustdesk/rustdesk"), "https://github.com/rustdesk.png");
});
test("公式ロゴを登録したツールは公式ロゴのURL", () => {
  assert.equal(logoSrc("https://github.com/abhinavxd/libredesk"), "https://libredesk.io/android-chrome-512x512-v2.png");
  assert.equal(logoSrc("https://github.com/AbhinavXD/Libredesk/"), "https://libredesk.io/android-chrome-512x512-v2.png");
});
test("同じ持ち主の別リポジトリには公式ロゴを使わない", () => {
  assert.equal(logoSrc("https://github.com/abhinavxd/other"), "https://github.com/abhinavxd.png");
});
test("GitHub以外・URLなしは null", () => {
  assert.equal(logoSrc(null), null);
  assert.equal(logoSrc("https://example.com/a/b"), null);
  assert.equal(logoOwner(null), null);
});
