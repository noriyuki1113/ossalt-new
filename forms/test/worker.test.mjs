/**
 * フォームの受け口（forms/src/worker.mjs）のテスト。
 * 実行: npm test（または node --test forms/test/*.test.mjs）
 */
import test from "node:test";
import assert from "node:assert/strict";
import { consultMail, handle, verifyTurnstile } from "../src/worker.mjs";
import { consultErrors, normalizeConsult } from "../src/validate.mjs";

const VALID = {
  name: "山田 太郎",
  company: "",
  email: "taro@example.com",
  target: "Notion → AppFlowy",
  teamSize: "11-50",
  message: "移行の手順を相談したいです。\n2行目",
};

function makeEnv() {
  const sent = [];
  return {
    sent,
    env: {
      ALLOWED_ORIGINS: "https://ossalt.jp",
      TURNSTILE_SECRET_KEY: "secret",
      NOTIFY_TO: "owner@example.com",
      NOTIFY_FROM: "forms@ossalt.jp",
      EMAIL: { send: async (m) => { sent.push(m); return { messageId: "x" }; } },
    },
  };
}

const okFetch = async () => new Response(JSON.stringify({ success: true }));
const ngFetch = async () => new Response(JSON.stringify({ success: false }));

function req(path, body, { origin = "https://ossalt.jp", method = "POST" } = {}) {
  return new Request(`https://forms.ossalt.jp${path}`, {
    method,
    headers: { "Content-Type": "application/json", ...(origin ? { Origin: origin } : {}) },
    ...(method === "POST" ? { body: JSON.stringify(body) } : {}),
  });
}

test("validate: 正しい入力は問題なし。会社名は任意", () => {
  assert.deepEqual(consultErrors(normalizeConsult(VALID)), []);
});

test("validate: 必須の欠け・メールの形・人数の値を指摘する", () => {
  const e = consultErrors(normalizeConsult({ ...VALID, name: " ", email: "taro@", teamSize: "999", message: "" }));
  assert.deepEqual(e.sort(), ["email", "message", "name", "teamSize"]);
});

test("validate: 件名に使う1行の項目から改行を除く", () => {
  const n = normalizeConsult({ ...VALID, target: "Notion\r\nBcc: x@example.com" });
  assert.ok(!/[\r\n]/.test(n.target));
  assert.ok(!/[\r\n]/.test(consultMail(n, "/tools/x/").subject));
});

test("verifyTurnstile: シークレットかトークンが無ければ通さない", async () => {
  assert.equal(await verifyTurnstile("tok", "", "", okFetch), false);
  assert.equal(await verifyTurnstile("", "secret", "", okFetch), false);
  assert.equal(await verifyTurnstile("tok", "secret", "", okFetch), true);
  assert.equal(await verifyTurnstile("tok", "secret", "", ngFetch), false);
  assert.equal(await verifyTurnstile("tok", "secret", "", async () => { throw new Error("net"); }), false);
});

test("consult: 正しい送信で運営者にメールを送り、返信先を相談者にする", async () => {
  const { env, sent } = makeEnv();
  const res = await handle(req("/consult", { ...VALID, turnstileToken: "t", from: "diagnosis" }), env, { fetch: okFetch });
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("Access-Control-Allow-Origin"), "https://ossalt.jp");
  assert.equal(sent.length, 1);
  assert.equal(sent[0].to, "owner@example.com");
  assert.equal(sent[0].replyTo, "taro@example.com");
  assert.match(sent[0].text, /会社名：（未記入）/);
  assert.match(sent[0].text, /11〜50人/);
});

test("consult: Turnstile に失敗したら送らない", async () => {
  const { env, sent } = makeEnv();
  const res = await handle(req("/consult", { ...VALID, turnstileToken: "t" }), env, { fetch: ngFetch });
  assert.equal(res.status, 400);
  assert.equal(sent.length, 0);
});

test("consult: 許可していない Origin・Origin なしは拒否する", async () => {
  const { env, sent } = makeEnv();
  assert.equal((await handle(req("/consult", VALID, { origin: "https://evil.example" }), env, { fetch: okFetch })).status, 403);
  assert.equal((await handle(req("/consult", VALID, { origin: null }), env, { fetch: okFetch })).status, 403);
  assert.equal(sent.length, 0);
});

test("consult: ハニーポットが埋まっていたら、成功を装って送らない", async () => {
  const { env, sent } = makeEnv();
  const res = await handle(req("/consult", { ...VALID, website: "http://spam", turnstileToken: "t" }), env, { fetch: okFetch });
  assert.equal(res.status, 200);
  assert.equal(sent.length, 0);
});

test("consult: 入力に問題があれば 422 と項目名を返す", async () => {
  const { env, sent } = makeEnv();
  const res = await handle(req("/consult", { ...VALID, email: "bad", turnstileToken: "t" }), env, { fetch: okFetch });
  assert.equal(res.status, 422);
  assert.deepEqual((await res.json()).fields, ["email"]);
  assert.equal(sent.length, 0);
});

test("consult: メールの設定が無ければ 502（成功と言わない）", async () => {
  const { env } = makeEnv();
  delete env.NOTIFY_TO;
  const res = await handle(req("/consult", { ...VALID, turnstileToken: "t" }), env, { fetch: okFetch });
  assert.equal(res.status, 502);
});

test("newsletter: メールの形を確かめて、運営者に知らせる", async () => {
  const { env, sent } = makeEnv();
  assert.equal((await handle(req("/newsletter", { email: "x", turnstileToken: "t" }), env, { fetch: okFetch })).status, 422);
  const res = await handle(req("/newsletter", { email: "reader@example.com", turnstileToken: "t" }), env, { fetch: okFetch });
  assert.equal(res.status, 200);
  assert.equal(sent.length, 1);
  assert.match(sent[0].text, /reader@example\.com/);
});

test("その他のパス・メソッド", async () => {
  const { env } = makeEnv();
  assert.equal((await handle(req("/other", {}), env)).status, 404);
  assert.equal((await handle(req("/consult", null, { method: "GET" }), env)).status, 405);
  assert.equal((await handle(req("/consult", null, { method: "OPTIONS" }), env)).status, 204);
});
