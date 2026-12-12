/**
 * 相談フォーム・ニュースレター登録の入力検証（Worker 側）。
 *
 * 規則は src/lib/forms.ts（ブラウザ側）と同じ。片方を変えたら、もう片方も変える
 * （forms/test/worker.test.mjs と src/lib/forms.test.ts が同じ例を確かめる）。
 */

export const TEAM_SIZE_VALUES = ["1", "2-10", "11-50", "51-300", "301+", "unknown"];

export const LIMITS = { name: 100, company: 150, email: 254, target: 200, message: 4000 };

export function isEmailLike(s) {
  return typeof s === "string" && s.length <= LIMITS.email && /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[^\s@<>()",;:]+$/.test(s);
}

function clean(v, allowNewlines = false) {
  if (typeof v !== "string") return "";
  const s = allowNewlines
    ? v.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, "")
    : v.replace(/[\u0000-\u001F\u007F]/g, " ");
  return s.trim();
}

export function normalizeConsult(raw) {
  const r = raw && typeof raw === "object" ? raw : {};
  return {
    name: clean(r.name),
    company: clean(r.company),
    email: clean(r.email),
    target: clean(r.target),
    teamSize: clean(r.teamSize),
    message: clean(r.message, true),
  };
}

/** 問題のある項目の名前の一覧（空なら問題なし）。文言はブラウザ側で出すので、ここでは項目名だけ返す */
export function consultErrors(input) {
  const e = [];
  if (!input.name || input.name.length > LIMITS.name) e.push("name");
  if (input.company.length > LIMITS.company) e.push("company");
  if (!isEmailLike(input.email)) e.push("email");
  if (!input.target || input.target.length > LIMITS.target) e.push("target");
  if (!TEAM_SIZE_VALUES.includes(input.teamSize)) e.push("teamSize");
  if (!input.message || input.message.length > LIMITS.message) e.push("message");
  return e;
}
