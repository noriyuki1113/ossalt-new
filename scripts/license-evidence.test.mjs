import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, copyFileSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { assessGitHubLicense, getReviewedLicense } from "./license-evidence.mjs";
import { createGitHubClient, fetchRepoFacts } from "./discovery/github.mjs";

const licenseFile = (body, spdx = "MIT", path = "LICENSE") => ({
  size: Buffer.byteLength(body), content: Buffer.from(body).toString("base64"),
  license: { spdx_id: spdx }, path, encoding: "base64",
});

test("GitHub's BSD signal is rejected for a mixed root LICENSE", () => {
  const body = "BSD 3-Clause License\n\nSome files retain these terms.\n\nAll other code uses the PolyForm Shield License 1.0.0.";
  assert.deepEqual(assessGitHubLicense("BSD-3-Clause", licenseFile(body, "BSD-3-Clause")), {
    spdx: null, scope: "mixed-or-restricted",
  });
  for (const ambiguous of [
    "MIT License\n\nGNU GENERAL PUBLIC LICENSE\nVersion 3",
    "MIT License\n\nSPDX-License-Identifier: MIT AND GPL-3.0-only",
    "MIT License\n\nThe contents of the enterprise directories are covered by separate licenses.",
  ]) {
    assert.equal(assessGitHubLicense("MIT", licenseFile(ambiguous)).spdx, null);
  }
});

test("missing, mismatched, partial, non-root or binary evidence stays unconfirmed", () => {
  const good = licenseFile("MIT License\nTest fixture.");
  assert.deepEqual(assessGitHubLicense("MIT", good), { spdx: "MIT", scope: "root-hint-only" });
  for (const ambiguous of [
    null, { ...good, path: "vendor/LICENSE" }, { ...good, path: "LICENSE-THIRD-PARTY" },
    { ...good, size: good.size + 1 }, { ...good, license: { spdx_id: "BSD-3-Clause" } },
    { ...good, encoding: "none" }, licenseFile("MIT License\u0000"),
  ]) {
    assert.equal(assessGitHubLicense("MIT", ambiguous).spdx, null);
  }
  assert.equal(assessGitHubLicense("NOASSERTION", good).spdx, null);
});

test("editorial verification requires a value, an HTTPS source, and a real check date", () => {
  const evidence = { source_url: "https://github.com/owner/repo/blob/main/LICENSE", checked_at: "2026-12-12" };
  const review = { license: "PolyForm Shield License 1.0.0", license_note: "Scope reviewed", license_evidence: evidence };
  assert.deepEqual(getReviewedLicense(review, "2026-12-12"), { ...review, license_source: "manual" });
  for (const invalid of [
    { license: "MIT" }, { ...review, license: "NOASSERTION" },
    { ...review, license_evidence: { ...evidence, source_url: "http://example.net/LICENSE" } },
    { ...review, license_evidence: { ...evidence, checked_at: "2026-02-30" } },
    { ...review, license_evidence: { ...evidence, checked_at: "2026-12-13" } },
  ]) assert.equal(getReviewedLicense(invalid, "2026-12-12"), null);
});

test("discovery records SPDX as raw evidence but does not emit it as license for mixed content", async () => {
  const calls = [];
  const client = createGitHubClient({
    fetchImpl: async (url) => {
      calls.push(url);
      if (url.endsWith("/license")) {
        return Response.json(licenseFile("BSD 3-Clause License\nPolyForm Shield License 1.0.0", "BSD-3-Clause"));
      }
      if (url.endsWith("/releases/latest")) return new Response(null, { status: 404 });
      return Response.json({ full_name: "o/r", license: { spdx_id: "BSD-3-Clause" } });
    },
  });
  const result = await fetchRepoFacts(client, "o/r");
  assert.equal(result.facts.license_spdx, null);
  assert.equal(result.facts.license_raw, "BSD-3-Clause");
  assert.equal(result.facts.license_scope, "mixed-or-restricted");
  assert.equal(result.facts.license_source_url, "https://api.github.com/repos/o/r/license");
  assert.equal(calls.length, 3);
});

test("add-tools refuses SPDX-only candidates and a subsequent refresh cannot replace reviewed or unknown values", () => {
  const root = mkdtempSync(join(tmpdir(), "ossalt-license-test-"));
  try {
    for (const directory of ["scripts/candidates", "data-source", "public/data"]) mkdirSync(join(root, directory), { recursive: true });
    for (const file of ["add-tools.mjs", "add-tools-gates.mjs", "overrides.mjs", "license-evidence.mjs", "fetch-github-api.mjs", "quickstart-lib.mjs", "japanese-lib.mjs"]) {
      copyFileSync(new URL(`./${file}`, import.meta.url), join(root, "scripts", file));
    }
    const put = (p, data) => writeFileSync(join(root, p), JSON.stringify(data));
    put("public/data/categories.json", [{ slug: "dev" }]);
    put("data-source/tools.json", [
      { id: "known", github_url: "https://github.com/o/known", license: "AGPL-3.0", license_source: "github" },
      { id: "unknown", github_url: "https://github.com/o/unknown", license: null },
    ]);
    const review = { license: "PolyForm Shield License 1.0.0", license_note: "Restricted competition", license_evidence: {
      source_url: "https://github.com/o/reviewed/blob/main/LICENSE", checked_at: "2026-01-01",
    } };
    put("data-source/overrides.json", { patch: { reviewed: review } });
    writeFileSync(join(root, "scripts/candidates/pending.txt"), [
      "Review|reviewed|Sentry|o/reviewed|https://example.net|dev|【注意】競合制限あり",
      "Unchecked|unchecked|Sentry|o/unchecked|https://example.net|dev|GitHub only",
    ].join("\n"));
    const stub = `globalThis.fetch = async (url, opts) => {
      if (opts?.method === "HEAD") return new Response(null, { status: 200 });
      if (/^https:\\/\\/api\\.github\\.com\\/repos\\/o\\/[^/]+$/.test(url)) return Response.json({
        license: { spdx_id: "BSD-3-Clause" }, stargazers_count: 2000, archived: false,
      });
      return new Response(null, { status: 404 });
    }`;
    const run = (file) => {
      const r = spawnSync(process.execPath, ["--import", "data:text/javascript," + encodeURIComponent(stub), "scripts/" + file], {
        cwd: root, encoding: "utf8", env: { ...process.env, ADD_TOOLS_REQUIRE_GATES: "1", GITHUB_OUTPUT: "" }, timeout: 10000,
      });
      assert.equal(r.status, 0, r.stderr || String(r.error));
    };
    run("add-tools.mjs");
    const pending = JSON.parse(readFileSync(join(root, "scripts/candidates/pending.result.json"), "utf8"));
    assert.deepEqual(pending.added.map((x) => x.id), ["reviewed"]);
    assert.equal(pending.rejected.length, 1);
    assert.match(pending.rejected[0].reason, /ライセンス審査待ち/);
    run("fetch-github-api.mjs");
    const data = JSON.parse(readFileSync(join(root, "data-source/tools.json"), "utf8"));
    assert.equal(data.length, 3);
    assert.equal(data.find((o) => o.id === "known").license, "AGPL-3.0");
    assert.equal(data.find((o) => o.id === "unknown").license, null);
    const fixed = data.find((o) => o.id === "reviewed");
    assert.equal(fixed.license, review.license);
    assert.equal(fixed.license_source, "manual");
    assert.equal(fixed.license_note, review.license_note);
    assert.deepEqual(fixed.license_evidence, review.license_evidence);
    assert.equal(fixed.stars_num, 2000);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
