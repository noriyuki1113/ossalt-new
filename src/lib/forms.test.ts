/**
 * 相談フォームの入力検証・リンクのテスト（Worker 側の forms/src/validate.mjs と同じ規則か確かめる）。
 * 実行: npm test
 */
import test from "node:test";
import assert from "node:assert/strict";
import { CONSULT_LIMITS, TEAM_SIZE_OPTIONS, consultHref, normalizeConsult, teamSizeFromDiagnosis, teamSizeFromQuery, validateConsult } from "./forms.ts";
// Worker 側（.mjs。tsconfig の allowJs で型が推論される）の規則がそろっているかを確かめるために読む
import { LIMITS, TEAM_SIZE_VALUES, consultErrors } from "../../forms/src/validate.mjs";

const VALID = { name: "山田", company: "", email: "a@example.com", target: "Notion", teamSize: "2-10", message: "相談" };

test("validateConsult: 正しい入力は問題なし（会社名は任意）", () => {
  assert.deepEqual(validateConsult(normalizeConsult(VALID)), {});
});

test("validateConsult: 欠け・形の誤りを、項目ごとに日本語で返す", () => {
  const e = validateConsult(normalizeConsult({ ...VALID, name: "", email: "a@b", teamSize: "x", message: "  " }));
  assert.deepEqual(Object.keys(e).sort(), ["email", "message", "name", "teamSize"]);
  assert.match(e.email ?? "", /メールアドレス/);
});

test("ブラウザ側と Worker 側で、選択肢・上限・判定が同じ", () => {
  assert.deepEqual(TEAM_SIZE_OPTIONS.map((o) => o.value), TEAM_SIZE_VALUES);
  assert.deepEqual({ ...CONSULT_LIMITS }, LIMITS);
  const cases = [VALID, { ...VALID, email: "bad" }, { ...VALID, name: "x".repeat(101) }, { ...VALID, company: "c".repeat(151) }, { ...VALID, teamSize: "" }];
  for (const c of cases) {
    assert.deepEqual(Object.keys(validateConsult(normalizeConsult(c))).sort(), [...consultErrors(normalizeConsult(c))].sort());
  }
});

test("consultHref: どこから来たかと検討中のものを引き継ぐ", () => {
  assert.equal(consultHref({ from: "tool", target: "n8n（Zapierの代替）" }), "/consult/?from=tool&target=n8n%EF%BC%88Zapier%E3%81%AE%E4%BB%A3%E6%9B%BF%EF%BC%89");
  assert.equal(consultHref({ from: "diagnosis" }), "/consult/?from=diagnosis");
});

test("人数: 診断の回答を決めつけずに対応させる", () => {
  assert.equal(teamSizeFromDiagnosis("small"), "2-10");
  assert.equal(teamSizeFromDiagnosis("large"), "");
  assert.equal(teamSizeFromQuery("11-50"), "11-50");
  assert.equal(teamSizeFromQuery("evil"), "");
});
