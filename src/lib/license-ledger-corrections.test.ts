/** ライセンス点検の台帳（docs/audits/license-ledger-2026-12-22.md）で「訂正候補」とした製品の、訂正後の検査 */
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { classifyLicense, licenseGroupOf } from "./compare.ts";
import type { Tool } from "./tools.ts";

const ROOT = process.cwd();
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), "utf8");
const tools: Tool[] = JSON.parse(read("public/data/tools.json"));
const patch: Record<string, Partial<Tool>> = JSON.parse(read("data-source/overrides.json")).patch;
const ids = Object.keys(JSON.parse(read("docs/audits/license-ledger-2026-12-22.findings.json")).correct);

test("訂正候補の全製品に、注意・公式の出典・確認日があり、原本と公開データが一致する", () => {
  assert.ok(ids.length > 0);
  for (const id of ids) {
    const t = tools.find((x) => x.id === id);
    assert.ok(t, id);
    assert.equal(t.license_source, "manual", id);
    assert.ok((t.license_note ?? "").length > 40, id);
    assert.match(t.license_evidence?.source_url ?? "", /^https:\/\/(github\.com\/[^/]+\/[^/]+\/blob\/[0-9a-f]{40}\/|www\.libreoffice\.org\/)/, id);
    assert.ok((t.license_evidence?.checked_at ?? "") >= "2026-12-22", id);
    for (const k of ["license", "license_note", "license_evidence"] as const) assert.deepEqual(t[k], patch[id]?.[k], `${id}.${k}`);
  }
});

test("一部が別条件の製品を、単一のライセンスとして分類しない（LibreOfficeだけは全体がMPL-2.0）", () => {
  for (const id of ids) {
    const license = tools.find((x) => x.id === id)?.license;
    if (id === "libreoffice") assert.equal(license, "MPL-2.0");
    else assert.equal(classifyLicense(license), "partial", `${id}: ${license}`);
    if (id !== "libreoffice") assert.equal(licenseGroupOf(license), "mixed", id);
  }
});

test("手書きの解説が、訂正した製品を「MITです」のように単一のライセンスで言い切らない", () => {
  const SINGLE = "(?:MIT|Apache-2\\.0|BSD-3-Clause|AGPL-3\\.0|GPL-3\\.0|BUSL 1\\.1)";
  const names = ["LibreOffice", "EtherCalc", "Budibase", "Plasmic", "Stirling[ -]PDF", "Chatwoot", "Medusa", "Langfuse", "Infisical", "SigNoz", "Activepieces", "Authentik", "Duplicati", "Lightdash", "OneDev", "Casdoor", "SuperTokens", "Weaviate", "Twenty", "Joplin", "Documenso", "Windmill", "Coder", "Formbricks", "Automatisch", "OpenReplay", "Stalwart", "Plausible", "Docmost"];
  // 「AとBはMIT」「A・BはMIT」のように並べた書き方も対象にする
  const re = new RegExp(`(?:${names.join("|")})(?:(?:と|・)[^はが、。（]+)*[はが]${SINGLE}(?!中心|が中心|（|と|で、[^。]*別)`);
  const bad: string[] = [];
  for (const d of ["alternatives", "compare", "tools", "blog", "categories"]) {
    for (const f of fs.readdirSync(path.join(ROOT, "content", d)).filter((x) => x.endsWith(".md"))) {
      for (const line of read(`content/${d}/${f}`).split("\n")) {
        const m = re.exec(line);
        if (m) bad.push(`${d}/${f}: ${m[0]}`);
      }
    }
  }
  assert.deepEqual(bad, []);
});

test("訂正した製品の解説ページが、自分のライセンスを「MITです」のように言い切らない", () => {
  const re = /ライセンス(?:は|\*\*：)(?:、当サイトのデータでは)?(?:MIT|Apache-2\.0|BSD-3-Clause|AGPL-3\.0|GPL-3\.0|BUSL 1\.1)です(?!（[^）]*別のライセンス|が、全部では)/; // 例外を書き添えた文は正しいので除く
  const bad = ids.filter((id) => id !== "libreoffice" && fs.existsSync(path.join(ROOT, `content/tools/${id}.md`)) && re.test(read(`content/tools/${id}.md`)));
  assert.deepEqual(bad, []);
});
