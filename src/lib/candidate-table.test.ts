import { test } from "node:test";
import assert from "node:assert/strict";
import { arrangeCandidates, usefulFilters, type CandidateKeys } from "./candidate-table.ts";

const row = (id: string, o: Partial<CandidateKeys> = {}): CandidateKeys => ({
  id, maintenance: null, stars: null, days: null, security: null, tags: [], ...o,
});
const ids = (rows: CandidateKeys[]) => rows.map((r) => r.id).join("");

test("並べ替え：値の無いものは最後、同点は元の順、元の配列は変えない", () => {
  const rows = [row("a"), row("b", { stars: 5, days: 9 }), row("c", { stars: 0, days: 1 }), row("d", { stars: 5 })];
  assert.equal(ids(arrangeCandidates(rows, "default", [])), "abcd");
  assert.equal(ids(arrangeCandidates(rows, "stars", [])), "bdca", "0は「値なし」ではない");
  assert.equal(ids(arrangeCandidates(rows, "recent", [])), "cbad");
  assert.equal(ids(rows), "abcd");
});

test("絞り込み：選んだ条件をすべて満たすものだけ残す", () => {
  const rows = [row("a", { tags: ["ja", "osi"] }), row("b", { tags: ["ja"] }), row("c", { tags: ["osi"] })];
  assert.equal(ids(arrangeCandidates(rows, "default", ["ja"])), "ab");
  assert.equal(ids(arrangeCandidates(rows, "default", ["ja", "osi"])), "a");
});

test("条件のボタン：全件・0件の条件は出さない", () => {
  const rows = [row("a", { tags: ["docker", "ja"] }), row("b", { tags: ["docker"] })];
  assert.deepEqual(usefulFilters(rows).map((f) => [f.id, f.count]), [["ja", 1]]);
});
