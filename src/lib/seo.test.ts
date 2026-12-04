import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizePagePath, pageMeta } from "./seo.ts";

const base = { title: "t", description: "d" };

test("normalizePagePath: trailingSlash: true と同じ形（先頭・末尾のスラッシュ）にそろえる", () => {
  assert.equal(normalizePagePath("/tools/n8n/"), "/tools/n8n/");
  assert.equal(normalizePagePath("/tools/n8n"), "/tools/n8n/");
  assert.equal(normalizePagePath("tools/n8n"), "/tools/n8n/");
  assert.equal(normalizePagePath("//tools//n8n//"), "/tools/n8n/");
  assert.equal(normalizePagePath(" /about "), "/about/");
  assert.equal(normalizePagePath("/"), "/");
  assert.equal(normalizePagePath(""), "/");
});

test("pageMeta: canonical と og:url は正規化したパス（末尾スラッシュあり）", () => {
  const m = pageMeta({ ...base, path: "/tools/n8n" });
  assert.equal(m.alternates?.canonical, "/tools/n8n/");
  assert.equal((m.openGraph as { url?: string }).url, "https://ossalt.jp/tools/n8n/");
  assert.equal(m.robots, undefined);
});

test("pageMeta: noindex のページは robots を noindex, follow にし、canonical は自分自身（e2e/noindex-thin-tools.spec.ts と同じ）", () => {
  const m = pageMeta({ ...base, path: "/tools/gimp/", noindex: true });
  assert.deepEqual(m.robots, { index: false, follow: true });
  assert.equal(m.alternates?.canonical, "/tools/gimp/");
});

test("pageMeta: トップ以外のページが canonical をトップ（/）にしない", () => {
  for (const p of ["/about/", "/tools/", "/compare/a-vs-b/"]) {
    assert.notEqual(pageMeta({ ...base, path: p }).alternates?.canonical, "/");
  }
});
