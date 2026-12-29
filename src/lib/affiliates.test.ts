/**
 * アフィリエイトのリンク設定（src/lib/affiliates.ts）のテスト。
 * 実行: npm test
 */
import test from "node:test";
import assert from "node:assert/strict";
import { AD_NOTICE, AFFILIATE_REL, AFFILIATE_VPS, getAffiliateHref } from "./affiliates.ts";

test("広告リンクの rel に sponsored と nofollow が入っている", () => {
  const rel = AFFILIATE_REL.split(/\s+/);
  assert.ok(rel.includes("sponsored"));
  assert.ok(rel.includes("nofollow"));
  assert.ok(rel.includes("noopener"));
});

test("広告の表記がある", () => {
  assert.equal(AD_NOTICE, "広告を含みます");
});

test("リンク先は https。アフィリエイトURLが空なら公式URLに戻る", () => {
  for (const v of AFFILIATE_VPS) {
    assert.match(getAffiliateHref(v), /^https:\/\//);
    assert.equal(getAffiliateHref({ ...v, affiliateUrl: " " }), v.officialUrl);
  }
});

test("新規の申し込みを停止している会社には、確認日と公式の案内がある", () => {
  for (const v of AFFILIATE_VPS) {
    if (!v.signupPaused) continue;
    assert.match(v.signupPaused.note, /停止中/);
    assert.match(v.signupPaused.checkedAt, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(v.signupPaused.source, /^https:\/\//);
    assert.equal(v.ctaLabel, "公式サイトで受付状況を見る");
  }
});
