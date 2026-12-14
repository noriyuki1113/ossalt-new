#!/usr/bin/env node
/**
 * 比較ページの台帳（data-source/compare-published.json）を更新する。
 * 今作る比較ページを台帳に加え、作れなくなった組を data-source/redirects.json の転送に加える
 * （また作れるようになった組の転送は外す）。転送を変えたときは make-redirects.mjs で
 * public/ の転送ページ・_redirects・Bulk Redirects の CSV を作り直す。
 *
 *   node scripts/record-compare-pages.mjs          # 更新する
 *   node scripts/record-compare-pages.mjs --check  # 変更が要るなら終了コード1（書き込まない）
 *
 * 毎日のデータ更新（.github/workflows/update-data.yml）とツールの追加（add-tools.yml）で、
 * build-data.mjs のあとに実行する。仕組みは scripts/compare-published-lib.mjs。
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { planComparePages } from "./compare-published-lib.mjs";

const ROOT = process.cwd();
const check = process.argv.includes("--check");
const readJson = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8"));

const LEDGER = "data-source/compare-published.json";
const REDIRECTS = "data-source/redirects.json";
const tools = readJson("public/data/tools.json");
const ledger = fs.existsSync(path.join(ROOT, LEDGER)) ? readJson(LEDGER) : { slugs: [] };
const redirectsFile = readJson(REDIRECTS);
const guides = fs
  .readdirSync(path.join(ROOT, "content", "compare"))
  .filter((f) => f.endsWith(".md"))
  .map((f) => f.replace(/\.md$/, ""));

const plan = planComparePages({ tools, published: ledger.slugs ?? [], guides, redirects: redirectsFile.redirects });
const added = plan.published.filter((s) => !(ledger.slugs ?? []).includes(s));
const redirectChanges = Object.keys(plan.addRedirects).length + plan.removeRedirects.length;

console.log(`比較ページ：生成 ${plan.generated.length}件／台帳 ${plan.published.length}件（新規 ${added.length}件）`);
for (const [from, to] of Object.entries(plan.addRedirects)) console.log(`転送を追加：${from} → ${to}`);
for (const from of plan.removeRedirects) console.log(`転送を外す（ページをまた作る）：${from}`);

if (check) {
  if (added.length || redirectChanges) {
    console.error("台帳か転送の更新が必要です。node scripts/record-compare-pages.mjs を実行してください。");
    process.exit(1);
  }
  process.exit(0);
}

if (added.length || !fs.existsSync(path.join(ROOT, LEDGER))) {
  const out = {
    _comment:
      "一度公開した比較ページ（/compare/<slug>/）の台帳。追記だけで、消さない。両方のツールが掲載中なら上位N件から外れてもページを作り続け、作れなくなった組は redirects.json で転送する。更新は scripts/record-compare-pages.mjs。",
    slugs: plan.published,
  };
  fs.writeFileSync(path.join(ROOT, LEDGER), JSON.stringify(out, null, 2) + "\n");
}

if (redirectChanges) {
  const next = { ...redirectsFile.redirects, ...plan.addRedirects };
  for (const from of plan.removeRedirects) {
    delete next[from];
    // make-redirects.mjs は古い転送ページを消さないので、ここで消す（ページと重ならないように）
    fs.rmSync(path.join(ROOT, "public", from), { recursive: true, force: true });
  }
  fs.writeFileSync(path.join(ROOT, REDIRECTS), JSON.stringify({ ...redirectsFile, redirects: next }, null, 2) + "\n");
  execFileSync(process.execPath, [path.join(ROOT, "scripts", "make-redirects.mjs")], { cwd: ROOT, stdio: "inherit" });
}
