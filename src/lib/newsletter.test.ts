/**
 * ニュースレター登録の送信処理（src/lib/newsletter.ts）のテスト。
 * 実行: npm test
 */
import test from "node:test";
import assert from "node:assert/strict";
import { buildSubscribeRequest, needsTurnstile, resolveProvider, subscribe } from "./newsletter.ts";

const DATA = { email: "a@example.com", from: "changes", turnstileToken: "t" };

test("resolveProvider: 決まった名前だけを受け付ける", () => {
  assert.equal(resolveProvider("json"), "json");
  assert.equal(resolveProvider("form"), "form");
  assert.equal(resolveProvider("mailchimp"), null);
  assert.equal(resolveProvider(null), null);
});

test("json: JSON で送り、トークンを含める", () => {
  const r = buildSubscribeRequest("json", "https://x.example/newsletter", DATA);
  assert.equal(r.readable, true);
  assert.deepEqual(JSON.parse(String(r.init.body)), DATA);
  assert.equal(needsTurnstile("json"), true);
});

test("form: フォームの形で email だけを送る", () => {
  const r = buildSubscribeRequest("form", "https://x.example/sub", DATA);
  assert.equal(r.readable, false);
  assert.equal(r.init.body, "email=a%40example.com");
  assert.equal(needsTurnstile("form"), false);
});

test("subscribe: 応答に応じて結果を返す", async () => {
  const f = (status: number) => (async () => new Response("{}", { status })) as unknown as typeof fetch;
  assert.deepEqual(await subscribe("json", "https://x", DATA, f(200)), { ok: true, confirmed: true });
  assert.deepEqual(await subscribe("json", "https://x", DATA, f(422)), { ok: false, reason: "invalid" });
  assert.deepEqual(await subscribe("json", "https://x", DATA, f(500)), { ok: false, reason: "failed" });
  assert.deepEqual(await subscribe("form", "https://x", DATA, f(0 + 200)), { ok: true, confirmed: false });
  const boom = (async () => { throw new Error("net"); }) as unknown as typeof fetch;
  assert.deepEqual(await subscribe("json", "https://x", DATA, boom), { ok: false, reason: "failed" });
});
