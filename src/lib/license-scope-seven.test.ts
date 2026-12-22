/**
 * ライセンスの適用範囲の訂正（2026-12-22、公式のLICENSEで確認した7製品）。
 * 一部のディレクトリだけ別条件の製品を、全体がMIT・BSDであるように見せないためのデータの検査。
 */
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { classifyLicense, licenseDisplay, licenseGroupOf } from "./compare.ts";
import type { Tool } from "./tools.ts";

const ROOT = process.cwd();
const tools: Tool[] = JSON.parse(fs.readFileSync(path.join(ROOT, "public/data/tools.json"), "utf8"));
const byId = (id: string): Tool => {
  const t = tools.find((x) => x.id === id);
  assert.ok(t, `${id} が掲載データにある`);
  return t;
};

/** 確認したリポジトリと、注意の文に必ず含める範囲 */
const REVIEWED: Record<string, { repo: string; note: RegExp[] }> = {
  netbird: { repo: "netbirdio/netbird", note: [/management\//, /signal\//, /relay\//, /combined\//, /AGPL/] },
  "cal-com": { repo: "calcom/cal.diy", note: [/Cal\.diy/, /非公開/] },
  posthog: { repo: "PostHog/posthog", note: [/ee\//, /本番/] },
  baserow: { repo: "baserow/baserow", note: [/premium\//, /enterprise\//, /本番/] },
  "rocket-chat": { repo: "RocketChat/Rocket.Chat", note: [/ee\//, /本番/] },
  strapi: { repo: "strapi/strapi", note: [/ee\//, /Enterprise Edition/] },
  ffmpeg: { repo: "FFmpeg/FFmpeg", note: [/LGPL/, /--enable-gpl/] },
};

for (const [id, want] of Object.entries(REVIEWED)) {
  test(`${id}：公式LICENSEの出典（コミット固定）・確認日・適用範囲の注意がある`, () => {
    const t = byId(id);
    assert.equal(t.license_source, "manual");
    assert.match(t.license_evidence?.source_url ?? "", new RegExp(`^https://github\\.com/${want.repo.replaceAll(".", "\\.")}/blob/[0-9a-f]{40}/LICENSE(\\.md)?$`));
    assert.match(t.license_evidence?.checked_at ?? "", /^\d{4}-\d{2}-\d{2}$/);
    for (const re of want.note) assert.match(t.license_note ?? "", re);
  });
}

test("一部が別条件の5製品（NetBirdを含む）を、単一の許容型として分類しない", () => {
  for (const id of ["posthog", "baserow", "rocket-chat", "strapi"]) {
    const { license } = byId(id);
    assert.equal(classifyLicense(license), "partial", id);
    assert.equal(licenseGroupOf(license), "mixed", id);
    assert.equal(licenseDisplay(license), "MIT中心／一部別条件", id);
  }
  assert.equal(classifyLicense(byId("netbird").license), "partial");
  assert.match(byId("netbird").license ?? "", /BSD-3-Clause.*AGPL-3\.0/);
});

test("Cal.diy は全体がMIT、FFmpeg の基本はLGPLのまま", () => {
  assert.equal(byId("cal-com").license, "MIT");
  assert.equal(byId("ffmpeg").license, "LGPL-2.1");
});

test("手書きの解説が、別条件の部分に触れずに「MITです」「BSDです」と言い切らない", () => {
  const files = ["alternatives", "compare", "tools"].flatMap((d) =>
    fs.readdirSync(path.join(ROOT, "content", d)).filter((f) => f.endsWith(".md")).map((f) => path.join("content", d, f)));
  const bad: string[] = [];
  for (const f of files) {
    for (const line of fs.readFileSync(path.join(ROOT, f), "utf8").split("\n")) {
      if (/(PostHog|Baserow|Rocket\.Chat|Strapi)[はが]MIT(?!（|中心)/.test(line) || /NetBirdはBSD-3-Clause(?!（|とAGPL)|どちらもBSD-3-Clauseです（NetBird/.test(line)) bad.push(`${f}: ${line.slice(0, 80)}`);
    }
  }
  assert.deepEqual(bad, []);
});

const readContent = (p: string) => fs.readFileSync(path.join(ROOT, "content", p), "utf8");

test("Mattermost のライセンスを、解説で Apache-2.0 だけと書かない", () => {
  for (const f of ["alternatives/slack.md", "alternatives/chatwork.md", "compare/mattermost-vs-zulip.md"]) {
    const text = readContent(f);
    assert.doesNotMatch(text, /MattermostとZulipはApache-2\.0|どちらもApache-2\.0/, f);
    assert.match(text, /Mattermost[^。\n]*配布[^。\n]*MIT/, f);
  }
});

test("Cal.com（Cal.diy）の紹介で、除かれたリマインダーを備えた機能として書かない", () => {
  assert.doesNotMatch(byId("cal-com").description_ja ?? "", /リマインダー/);
  assert.doesNotMatch(readContent("alternatives/calendly.md"), /カレンダー連携・リマインダーを使いたい|リマインダーを備え/);
  assert.doesNotMatch(readContent("tools/cal-com.md"), /\*\*リマインダーと通知\*\*|^- \*\*チームでの利用\*\*/m);
});
