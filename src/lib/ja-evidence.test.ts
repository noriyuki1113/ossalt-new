import { test } from "node:test";
import assert from "node:assert/strict";
import { jaEvidenceLinks, shortPath } from "./ja-evidence.ts";

const base = { github_url: "https://github.com/foo/bar", ja_ui: true, ja_docs: "official" as const };

test("根拠のファイルを GitHub のファイルへのリンクにする", () => {
  const r = jaEvidenceLinks({ ...base, ja_evidence: { ui: "web/src/locales/ja.json", docs: "README.ja.md" } });
  assert.deepEqual(r.ui, {
    href: "https://github.com/foo/bar/blob/HEAD/web/src/locales/ja.json",
    label: "web/src/locales/ja.json",
    full: "web/src/locales/ja.json",
  });
  assert.equal(r.docs?.href, "https://github.com/foo/bar/blob/HEAD/README.ja.md");
});

test("README の中のリンクで判定したときは README を指す", () => {
  const r = jaEvidenceLinks({ ...base, ja_ui: null, ja_evidence: { ui: null, docs: "README" } });
  assert.equal(r.ui, null);
  assert.equal(r.docs?.href, "https://github.com/foo/bar#readme");
  assert.equal(r.docs?.label, "README の日本語版へのリンク");
});

test("根拠が無い（調べ直す前）・判定が未確認のときは出さない", () => {
  assert.deepEqual(jaEvidenceLinks({ ...base, ja_evidence: null }), { ui: null, docs: null });
  assert.deepEqual(jaEvidenceLinks({ ...base, ja_evidence: undefined }), { ui: null, docs: null });
  // 判定が未確認なのに根拠だけ残っている、といった食い違いでは出さない
  const r = jaEvidenceLinks({ ...base, ja_ui: null, ja_docs: null, ja_evidence: { ui: "locales/ja.json", docs: "README.ja.md" } });
  assert.deepEqual(r, { ui: null, docs: null });
  // GitHub 以外のリポジトリ
  assert.deepEqual(
    jaEvidenceLinks({ ...base, github_url: "https://gitlab.com/foo/bar", ja_evidence: { ui: "ja.json", docs: null } }),
    { ui: null, docs: null },
  );
});

test("長いパスは末尾だけを見せる", () => {
  assert.equal(shortPath("locales/ja.json"), "locales/ja.json");
  const long = "packages/app/client/very/deep/folder/structure/src/i18n/locales/ja-JP.json";
  assert.equal(shortPath(long), "…/i18n/locales/ja-JP.json");
});

test("公式の案内で確認したものは、GitHubのファイルではなく公式のページを根拠に出す", () => {
  const url = "https://nodered.org/blog/2019/09/30/version-1-0-released";
  const base = { github_url: "https://github.com/node-red/node-red", ja_docs: null, ja_evidence: null, ja_ui_evidence: { source_url: url, checked_at: "2026-12-22" } };
  assert.equal(jaEvidenceLinks({ ...base, ja_ui: true }).ui?.href, url);
  assert.equal(jaEvidenceLinks({ ...base, ja_ui: null }).ui, null);
});
