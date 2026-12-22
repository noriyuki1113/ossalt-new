import { test } from "node:test";
import assert from "node:assert/strict";
import { assess, buildLedger, detectLicenses, licenseSection, pickLicenseFiles, toCsv, toMarkdown } from "./license-ledger-lib.mjs";

const MIT = "MIT License\n\nPermission is hereby granted, free of charge, to any person\nobtaining a copy of this software";
const AGPL = "GNU AFFERO GENERAL PUBLIC LICENSE\nVersion 3, 19 November 2007\n";
const found = (over = {}) => ({ repo: "o/r", sha: "abc", root: ["LICENSE"], nestedOwn: [], eeDirs: [], eeFiles: 0, readme: "README.md", readmeText: "", text: { LICENSE: MIT }, ...over });
const status = (license, over) => assess({ license }, found(over)).status;

test("標準の文面だけなら一致、種類が違えば要確認", () => {
  assert.deepEqual(detectLicenses(MIT), ["MIT"]);
  assert.equal(status("MIT"), "match");
  assert.equal(status("Apache-2.0"), "review");
});
test("場所で条件を分ける記述・下位の厳しい条件・有料版らしい名前を見落とさない", () => {
  assert.equal(status("MIT", { text: { LICENSE: `Portions of this software are licensed as follows:\n${MIT}` } }), "review");
  const nested = (t) => ({ nestedOwn: ["x/LICENSE"], text: { LICENSE: MIT, "x/LICENSE": t } });
  assert.equal(status("MIT", nested("may only be used in production, if you have agreed")), "review");
  assert.equal(status("MIT", nested(AGPL)), "review");
  assert.equal(status("MIT", nested(MIT)), "match");
  assert.equal(status("MIT", { eeDirs: ["ee"] }), "review");
  assert.equal(status("MIT", { eeFiles: 3 }), "review");
});
test("ライセンス文書が無い・取得に失敗したものは、一致にしない", () => {
  assert.equal(status("MIT", { root: [], text: {} }), "unavailable");
  assert.equal(status("MIT", { text: { LICENSE: null } }), "unavailable");
  assert.equal(status("MIT", { error: "timeout" }), "unavailable");
});
test("READMEはライセンスの見出しの中だけを読む", () => {
  assert.equal(licenseSection("# A\nx\n## License\nMIT\n## Next\nEnterprise").trim(), "MIT");
});
test("ライセンス文書とコードを見分ける", () => {
  const p = pickLicenseFiles(["MIT-LICENSE", "license-check.js", "ee/LICENSE", "ee/a.ts", "vendor/x/LICENSE", "src/b.ee.ts", "README.md"]);
  assert.deepEqual([p.root, p.nestedOwn, p.eeDirs, p.eeFiles, p.readme], [["MIT-LICENSE"], ["ee/LICENSE"], ["ee"], 1, "README.md"]);
});

const item = (over, license = "MIT") => {
  const f = found(over);
  return { tool: { id: "a", name: "A, Inc", license }, found: f, machine: assess({ license }, f) };
};
const none = { correct: {}, supplement: {}, cleared: {} };
test("判断漏れ・原文に無い引用・不明なID・重複は失敗にする", () => {
  assert.throws(() => buildLedger([item({ eeDirs: ["ee"] })], none), /判断が書かれていない/);
  const correct = (quote, id = "a") => ({ ...none, correct: { [id]: { note: "n", file: "LICENSE", quote } } });
  assert.throws(() => buildLedger([item()], correct("存在しない文")), /原文に見つからない/);
  assert.throws(() => buildLedger([item()], correct("")), /引用がない/);
  assert.throws(() => buildLedger([item()], correct("MIT License", "zzz")), /無いID/);
  assert.throws(() => buildLedger([item()], { ...correct("MIT License"), cleared: { folder_name_only: ["a"] } }), /重複/);
  // 改行の違いは無視し、版を固定したURLを付ける
  const [row] = buildLedger([item()], correct("to any person obtaining a copy"));
  assert.equal(row.status, "要確認");
  assert.equal(row.source, "https://github.com/o/r/blob/abc/LICENSE");
  assert.match(toCsv([row], "2026-01-01"), /"A, Inc"/);
  assert.match(toMarkdown([row], "2026-01-01"), /要確認：訂正候補\|1\|0/);
});
