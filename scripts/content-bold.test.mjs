import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

/** 太字の範囲が「）」「」」などの記号で終わり、すぐ後に文字が続くと、Markdownの決まりで太字にならず「**」がそのまま表示される */
function brokenBold(line) {
  const parts = line.replace(/`[^`]*`/g, "x").split("**");
  const out = [];
  for (let i = 1; i < parts.length - 1; i += 2) {
    const inner = parts[i], before = parts[i - 1].slice(-1), after = parts[i + 1].slice(0, 1);
    const word = /[\p{L}\p{N}]/u;
    if ((/\p{P}$/u.test(inner) && word.test(after)) || (/^\p{P}/u.test(inner) && word.test(before))) out.push(inner);
  }
  return out;
}

test("太字の記号（**）がそのまま表示される書き方を見つける", () => {
  assert.deepEqual(brokenBold("中心は**部品（SDK）**です"), ["部品（SDK）"]);
  assert.deepEqual(brokenBold("中心は**部品**（SDK）です。**終わり。** 次の文"), []);
});

test("解説に、太字の記号（**）がそのまま表示される書き方がない", () => {
  const bad = [];
  for (const f of fs.readdirSync("content", { recursive: true })) {
    if (!String(f).endsWith(".md")) continue;
    for (const line of fs.readFileSync(path.join("content", String(f)), "utf8").split("\n"))
      for (const x of brokenBold(line)) bad.push(`${f}: ${x}`);
  }
  assert.deepEqual(bad, []);
});
