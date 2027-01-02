import { test } from "node:test";
import assert from "node:assert/strict";
import { activityDateJst, yearMonthJst } from "./date-jst.ts";

test("yearMonthJst：日本時間で年と月を出す（元日の朝のビルドで前の年にならない）", () => {
  // 2026-12-31T22:58Z は日本時間で2027年1月1日 7:58
  assert.deepEqual(yearMonthJst("2026-12-31T22:58:30.000Z"), { year: 2027, month: 1 });
  assert.deepEqual(yearMonthJst("2026-12-31T14:59:59.000Z"), { year: 2026, month: 12 });
  assert.deepEqual(yearMonthJst("2026-06-30T15:00:00.000Z"), { year: 2026, month: 7 });
});

test("yearMonthJst：読めない値は null", () => {
  assert.equal(yearMonthJst("not a date"), null);
});

test("activityDateJst：日本時間で表す", () => {
  assert.equal(activityDateJst("2026-12-31T22:58:00.000Z"), "2027/01/01 07:58");
});
