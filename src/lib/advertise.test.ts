import { test } from "node:test";
import assert from "node:assert/strict";
import { AI_CITATIONS, INQUIRY_FIELDS, INQUIRY_SUBJECT, inquiryMailto } from "./advertise.ts";

test("問い合わせの mailto に、件名とすべての記入欄が改行つきで入る", () => {
  const url = new URL(inquiryMailto("ads@example.com"));
  assert.equal(url.protocol, "mailto:");
  assert.equal(url.pathname, "ads@example.com");
  assert.equal(url.searchParams.get("subject"), INQUIRY_SUBJECT);
  const lines = (url.searchParams.get("body") ?? "").split("\r\n");
  for (const f of INQUIRY_FIELDS) assert.ok(lines.includes(`■ ${f}：`), f);
});

test("引用の回数は、28日間の期間とセットで持つ", () => {
  const days = (Date.parse(AI_CITATIONS.to) - Date.parse(AI_CITATIONS.from)) / 86400000 + 1;
  assert.equal(days, 28);
  assert.ok(Number.isInteger(AI_CITATIONS.count) && AI_CITATIONS.count > 0);
});
