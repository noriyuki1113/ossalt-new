/**
 * 運営の表記と掲載データの、食い違いを防ぐテスト（2026-12-26 のサイト監査で見つかったもの）。
 * 実行: npm test
 */
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { newsletterOpen } from "./newsletter.ts";
import { consultOpen } from "./forms.ts";

const files = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? files(path.join(dir, e.name)) : /\.tsx?$/.test(e.name) && !e.name.includes(".test.") ? [path.join(dir, e.name)] : [],
  );

test("画面の文言に、旧サイト名（OSSアルタナティブ）が残っていない", () => {
  const hits = files("src").filter((f) => fs.readFileSync(f, "utf8").includes("OSSアルタナティブ"));
  assert.deepEqual(hits, []);
});

test("公式サイトのURLは、https か、未取得（空）のどちらか", () => {
  for (const file of ["data-source/tools.json", "public/data/tools.json"]) {
    const tools = JSON.parse(fs.readFileSync(file, "utf8")) as { id: string; url?: string | null }[];
    const bad = tools.filter((t) => t.url && !t.url.startsWith("https://")).map((t) => `${t.id}: ${t.url}`);
    assert.deepEqual(bad, [], file);
  }
});

test("相談フォームは、送信先とスパム対策の両方があるときだけ受け付ける", () => {
  const url = "https://example.com/consult";
  assert.equal(consultOpen({ consultEndpoint: null, turnstileSiteKey: null }), false);
  assert.equal(consultOpen({ consultEndpoint: url, turnstileSiteKey: null }), false);
  assert.equal(consultOpen({ consultEndpoint: null, turnstileSiteKey: "k" }), false);
  assert.equal(consultOpen({ consultEndpoint: url, turnstileSiteKey: "k" }), true);
});

test("ニュースレターは、送信先と送り方（json はスパム対策も）があるときだけ受け付ける", () => {
  const url = "https://example.com/newsletter";
  assert.equal(newsletterOpen({ newsletterEndpoint: null, newsletterProvider: "form", turnstileSiteKey: null }), false);
  assert.equal(newsletterOpen({ newsletterEndpoint: url, newsletterProvider: null, turnstileSiteKey: "k" }), false);
  assert.equal(newsletterOpen({ newsletterEndpoint: url, newsletterProvider: "json", turnstileSiteKey: null }), false);
  assert.equal(newsletterOpen({ newsletterEndpoint: url, newsletterProvider: "json", turnstileSiteKey: "k" }), true);
  assert.equal(newsletterOpen({ newsletterEndpoint: url, newsletterProvider: "form", turnstileSiteKey: null }), true);
});
