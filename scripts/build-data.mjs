#!/usr/bin/env node
/**
 * サイト用データの生成
 *
 *   data-source/tools.json   … パイプラインの出力（正規化済みツールデータ）
 *   data-source/github.json  … （任意）GitHubメタデータの追加分
 *   ↓
 *   public/data/tools.json / categories.json / meta.json / quick-start.json
 *
 * 使い方:
 *   node scripts/build-data.mjs
 *
 * データを増やすときは data-source/tools.json に行を足して再実行するだけでよい。
 */

import fs from "node:fs";
import path from "node:path";
import { loadOverrides, sanitizeArchiveReason, sanitizeDevelopmentMove, sanitizeOfficialEvidence, sanitizeSourceMirror, MIRROR_UNRELIABLE_FIELDS } from "./overrides.mjs";
import { appendHistory, jstDate, pruneHistory, starGain } from "./star-history-lib.mjs";
import { sanitizeQuickstart } from "./quickstart-lib.mjs";
import { sanitizeJaEvidence } from "./japanese-lib.mjs";

const ROOT = process.cwd();
const SRC = path.join(ROOT, "data-source");
const OUT = path.join(ROOT, "public", "data");

/** ツールID → カテゴリslug */
const CATEGORY_OF = {
  "note-docs": ["appflowy", "affine", "outline", "docmost"],
  communication: ["mattermost", "rocket-chat"],
  project: ["plane", "taiga", "vikunja"],
  database: ["nocodb", "baserow", "nocobase"],
  cms: ["ghost", "directus"],
  analytics: ["umami", "plausible", "matomo", "posthog"],
  observability: ["grafana", "glitchtip"],
  security: ["keycloak", "vaultwarden"],
  devtools: ["gitea", "coolify", "supabase", "hoppscotch"],
  automation: ["n8n", "activepieces"],
  files: ["nextcloud", "immich"],
  design: ["excalidraw", "penpot"],
  nocode: ["budibase", "metabase"],
  marketing: ["formbricks", "listmonk"],
  support: ["chatwoot"],
  scheduling: ["cal-com"],
  crm: ["twenty"],
  documents: ["stirling-pdf"],
};

const CATEGORY_META = {
  "note-docs": ["ノート・ドキュメント", "社内Wikiやドキュメント共有を自前で運用するためのツール。"],
  communication: ["チャット・コミュニケーション", "SlackやTeamsの代わりに、社内チャットを自社サーバで動かす。"],
  project: ["プロジェクト管理", "タスク管理・課題管理を自前で。日本のチームの運用にも合わせやすい。"],
  database: ["データベース・表作成", "Airtableのような表形式のデータ管理を、社内に置く。"],
  cms: ["CMS・コンテンツ管理", "コーポレートサイトやブログの裏側を自前で持つ。"],
  analytics: ["アクセス解析・プロダクト分析", "Cookieに依存せず、計測データを自社に留める。"],
  observability: ["監視・エラー追跡", "障害の検知と原因追跡を、外部サービスに依存せず行う。"],
  security: ["認証・パスワード管理", "ID基盤とパスワード保管庫。ここは自前運用の効果が大きい領域。"],
  devtools: ["開発・デプロイ基盤", "Gitホスティング、デプロイ、バックエンド。開発の土台を自前で。"],
  automation: ["業務自動化", "Zapier的な連携を、実行回数を気にせず使う。"],
  files: ["ファイル管理・写真", "クラウドストレージと写真のバックアップを、自分のディスクに。"],
  design: ["デザイン・図解", "ホワイトボードとデザインツール。共同編集を自前で。"],
  nocode: ["ローコード・BI", "社内ツールとダッシュボードを、少ない工数で内製する。"],
  marketing: ["マーケティング・フォーム", "アンケート、メール配信、流入計測まわり。"],
  support: ["カスタマーサポート", "問い合わせ対応を、外部SaaSに預けず運用する。"],
  scheduling: ["予約・スケジュール", "面談予約の受付を自前で。ドメインも自分のものにできる。"],
  crm: ["CRM・営業", "顧客情報は最も外に出したくないデータ。自前運用の価値が大きい。"],
  documents: ["PDF・文書処理", "PDFの結合・変換・編集を、外部サービスに送らずに処理する。"],
  office: ["オフィス・グループウェア", "文書作成や統合業務の基盤を自前で持つ。既存のSaaSと併用もしやすい。"],
  email: ["メール", "メールサーバと配信を自前で運用する。ドメインと送信履歴を自分で管理できる。"],
  hr: ["人事・勤怠・採用", "従業員情報、勤怠、採用の管理を社内に置く。"],
  accounting: ["会計・請求書・経費", "請求書の発行や入出金の管理を、外部サービスに預けずに行う。"],
  legal: ["電子契約・法務", "契約の締結と書類の保管を自前で運用する。"],
  backup: ["バックアップ", "世代管理と復元を自分でコントロールする。"],
  ai: ["AI・LLM基盤", "生成AIを自前のサーバで動かす。入力内容を外部に送らずに使える。"],
  video: ["ビデオ会議・配信", "会議と配信の基盤を自前で持つ。参加者数の課金から離れられる。"],
  ecommerce: ["EC・決済", "自社サイトでの販売と決済を、手数料に縛られずに構築する。"],
  translation: ["翻訳", "機密文書を外部APIへ送らずに翻訳する。"],
  seo: ["SEO・サイト分析", "検索順位の記録やサイトの監査を、自前の環境で回数を気にせず行う。"],
};

const idToCategory = new Map();
for (const [cat, ids] of Object.entries(CATEGORY_OF)) {
  for (const id of ids) idToCategory.set(id, cat);
}

function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return fallback;
  }
}

function pick(obj, keys) {
  for (const k of keys) {
    if (obj[k] != null) return obj[k];
  }
  return null;
}

const rawAll = readJson(path.join(SRC, "tools.json"), null);
if (!Array.isArray(rawAll) || rawAll.length === 0) {
  console.error("data-source/tools.json が見つからないか空です。");
  process.exit(1);
}

// data-source/overrides.json を適用する（除外・項目の上書き）。
// exclude のidは public/data/tools.json に出力しない。
// これは data-source/tools.json 側の削除・修正を補う安全網であり、
// add-tools.mjs も同じファイルを参照して再追加を防ぐ。
const overrides = loadOverrides();
if (overrides.exclude.size > 0) {
  console.log(`overrides.json により除外: ${[...overrides.exclude].join(", ")}`);
}
const raw = rawAll.filter((t) => !overrides.exclude.has(String(t.id ?? t.slug)));
for (const t of raw) {
  const patch = overrides.patch[String(t.id ?? t.slug)];
  if (patch) Object.assign(t, patch);
  // overrides.json で license を直したものは、出典を「手動」にする
  if (patch && "license" in patch) t.license_source = "manual";
}

// GitHubの追加メタデータ（contributors / watchers など）を任意でマージ
const gh = readJson(path.join(SRC, "github.json"), {});
let ghList = [];
if (Array.isArray(gh)) ghList = gh;
else if (Array.isArray(gh.tools)) ghList = gh.tools;
else if (gh && typeof gh === "object") {
  // リポジトリ名などをキーにしたオブジェクト形式にも対応
  ghList = Object.entries(gh).map(([key, v]) =>
    v && typeof v === "object" ? { _key: key, ...v } : { _key: key }
  );
}
const ghById = new Map();
for (const g of ghList) {
  for (const key of [g.id, g.slug, g.repo, g._github_repo, g._key, g.name]) {
    if (key) ghById.set(String(key), g);
  }
}

function sanitizeLicenseEvidence(raw) {
  if (typeof raw?.source_url !== "string" || typeof raw?.checked_at !== "string") return null;
  try {
    const url = new URL(raw.source_url);
    if (url.protocol !== "https:" || url.username || url.password) return null;
    const day = raw.checked_at;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || new Date(day).toISOString().slice(0, 10) !== day) return null;
    return { source_url: url.href, checked_at: day };
  } catch {
    return null;
  }
}

/** fetch-github-api.mjs が書いた activity を、数値の形がそろっているときだけ通す（それ以外は未取得の null） */
function sanitizeActivity(a) {
  if (!a || typeof a !== "object") return null;
  const nums = ["prs_90d", "prs_merged_90d", "issues_90d", "issues_90d_responded"];
  if (!nums.every((k) => Number.isInteger(a[k]) && a[k] >= 0)) return null;
  if (a.prs_merged_90d > a.prs_90d || a.issues_90d_responded > a.issues_90d) return null;
  if (typeof a.checked_at !== "string") return null;
  return {
    prs_90d: a.prs_90d,
    prs_merged_90d: a.prs_merged_90d,
    issues_90d: a.issues_90d,
    issues_90d_responded: a.issues_90d_responded,
    has_issues: typeof a.has_issues === "boolean" ? a.has_issues : null,
    capped: a.capped === true,
    checked_at: a.checked_at,
  };
}

/** 画面の日本語の翻訳率（scripts/measure-ja-coverage.mjs）。測れなかったものは理由だけを出す */
const jaCoverage = readJson(path.join(ROOT, "data-source", "ja-coverage.json"), {});
function sanitizeJaCoverage(c) {
  if (!c || !/^\d{4}-\d{2}-\d{2}$/.test(c.checked_at ?? "")) return null;
  if (c.status === "measured" && Number.isInteger(c.translated) && Number.isInteger(c.total) && c.translated >= 0 && c.translated <= c.total && c.total > 0)
    return { translated: c.translated, total: c.total, main: String(c.main ?? ""), checked_at: c.checked_at };
  return typeof c.reason === "string" ? { reason: c.reason, checked_at: c.checked_at } : null;
}

const now = Date.now();
const tools = raw.map((t) => {
  const id = String(t.id ?? t.slug);
  const extra = ghById.get(id) ?? {};
  // GitHub がミラーのツール（記録がそろっているときだけ）。ミラーの設定・履歴から取れる値は、実際の開発の状況を表さないため、未確認（null）にする
  const mirror = sanitizeSourceMirror(t.source_mirror);
  if (mirror) {
    t = { ...t };
    for (const f of MIRROR_UNRELIABLE_FIELDS) t[f] = null;
  }
  const jaUiEvidence = sanitizeOfficialEvidence(t.ja_ui_evidence);
  const dockerEvidence = sanitizeOfficialEvidence(t.docker_evidence);
  const licenseEvidence = t.license_source === "manual" ? sanitizeLicenseEvidence(t.license_evidence) : null;
  const lastCommit = pick(t, ["last_commit", "lastCommit"]) ?? null;
  const freshness =
    extra.freshness_days ??
    (lastCommit
      ? Math.max(0, Math.floor((now - new Date(lastCommit).getTime()) / 86400000))
      : null);

  return {
    id,
    name: t.name ?? id,
    url: t.url ?? "",
    github_url: t.github_url ?? "",
    description_ja: t.description_ja ?? null,
    description_en: t.description_en ?? null,
    category: t.category ?? idToCategory.get(id) ?? "other",
    primary_competitor: t.primary_competitor ?? "",
    primary_competitor_ja: t.primary_competitor_ja ?? null,
    stars_num: pick(t, ["stars_num"]) ?? pick(extra, ["stars_num", "stars"]),
    forks_num: pick(t, ["forks_num"]) ?? pick(extra, ["forks_num", "forks"]),
    contributors_num: mirror?.hide_contributors
      ? null
      : pick(t, ["contributors_num", "contributors"]) ??
        pick(extra, ["contributors_num", "contributors"]),
    watchers_num:
      pick(t, ["watchers_num", "watchers"]) ??
      pick(extra, ["watchers_num", "watchers"]),
    language: t.language ?? null,
    license: t.license ?? null,
    license_source: t.license_source ?? null,
    ...(t.license_note ? { license_note: t.license_note } : {}),
    ...(licenseEvidence ? { license_evidence: licenseEvidence } : {}),
    ...(mirror ? { source_mirror: mirror } : {}),
    // 公式が出している保守停止などの警告（overrides.json の patch で手動設定。出典URLと確認日つき）
    // 開発場所の移転（公式の発表・移転先つき。overrides.json の patch で手動設定。そろっていなければ出さない）
    ...(sanitizeDevelopmentMove(t.development_move) ? { development_move: sanitizeDevelopmentMove(t.development_move) } : {}),
    // アーカイブの理由（公式の記載の要約・出典・確認日つき。overrides.json の patch で手動設定。そろっていなければ出さない）
    ...(t.github_archived === true && sanitizeArchiveReason(t.archive_reason) ? { archive_reason: sanitizeArchiveReason(t.archive_reason) } : {}),
    ...(t.maintenance_notice?.text && t.maintenance_notice?.source_url
      ? { maintenance_notice: t.maintenance_notice }
      : {}),
    last_commit: lastCommit,
    created_at: t.created_at ?? null,
    freshness_days: freshness,
    scorecard_score: pick(t, ["scorecard_score"]) ?? null,
    scorecard_date: t.scorecard_date ?? null,
    scorecard_checks: t.scorecard_checks ?? null,
    security_md: t.security_md ?? null,
    dependabot_configured: t.dependabot_configured ?? null,
    latest_release_at: t.latest_release_at ?? null,
    // GitHub からこのツールの値を最後に取得した日時（/changes/ で、値の新しさを判断するために使う）
    github_checked_at: t.github_checked_at ?? null,
    releases_12mo: t.releases_12mo ?? null,
    advisories_count: t.advisories_count ?? null,
    // 直近90日のPR・Issueの動き（メンテナンス状況に使う）。形のそろったものだけ出す
    activity: sanitizeActivity(t.activity),
    // 自動判定（fetch-github-api.mjs）済みならその値。未判定のものは旧データの手入力値のうち
    // true だけを残す（旧データの false には、公式にDocker配布しているツールが含まれていたため出さない）
    // 自動判定で見つからなくても、公式の案内を確認した根拠（overrides.json の docker_evidence）があれば true にする
    ...(dockerEvidence ? { docker_evidence: dockerEvidence } : {}),
    docker_available: dockerEvidence ? true : t.docker_checked_at ? t.docker_available ?? null : t.docker_available === true ? true : null,
    github_archived: Boolean(t.github_archived),
    github_owner_type: t.github_owner_type === "User" || t.github_owner_type === "Organization" ? t.github_owner_type : null,
    health_score: pick(t, ["health_score"]) ?? null,
    topics: Array.isArray(t.topics) ? t.topics : [],
    languages: Array.isArray(t.languages) ? t.languages : [],
    // 自動判定（fetch-github-api.mjs）済みならその値。未判定のものは旧データのうち
    // "official"（日本語版を実際に確認済み）だけを残す。旧データの "none"（英語のみ）は
    // README だけを見て決めたもので断定が強すぎるため出さない（未確認にする）
    ja_docs: t.ja_checked_at ? t.ja_docs ?? null : t.ja_docs === "official" ? "official" : null,
    ...(jaUiEvidence ? { ja_ui_evidence: jaUiEvidence } : {}),
    ja_ui: jaUiEvidence ? true : t.ja_checked_at ? t.ja_ui ?? null : null,
    ...((jaUiEvidence || (t.ja_checked_at && t.ja_ui === true)) && sanitizeJaCoverage(jaCoverage[id]) ? { ja_coverage: sanitizeJaCoverage(jaCoverage[id]) } : {}),
    // 日本語対応の根拠（どのファイルで判定したか）。新しい判定方法で調べ直したツールだけ
    ja_evidence: sanitizeJaEvidence(t),
    // すぐ試せる（fetch-github-api.mjs の自動判定）。一覧でも使うため、方法の種類だけをここに入れる。
    // README から抜き出した起動手順などの詳細は quick-start.json（ツールページだけが読む）に分ける
    quick_start: sanitizeQuickstart(t.quickstart, t.quickstart_checked_at)?.methods ?? null,
    aliases: Array.isArray(t.aliases) ? t.aliases : [],
    also_competitors: [],
  };
});

/**
 * スター数の履歴（data-source/star-history.json）に今日の値を足し、直近30日の増加を付ける。
 * 履歴が30日に満たない間は、記録のある期間での増加になる（days に実際の日数が入る）。
 * 「急上昇中のOSS」（/trending/）とツールページで使う。
 */
{
  const histPath = path.join(ROOT, "data-source", "star-history.json");
  const history = readJson(histPath, {});
  // 日本時間の日付で記録する
  const today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  appendHistory(history, tools, today);
  pruneHistory(history, today);
  const checkedAt = new Map(raw.map((t) => [String(t.id ?? t.slug), t.github_checked_at]));
  for (const t of tools) {
    // 期間の終わりは、現在のスター数を実際に取得した日（取得は数日おきのため、ビルド日にすると期間を長く数えてしまう）
    const observed = jstDate(checkedAt.get(t.id));
    const end = observed && observed <= today ? observed : today;
    const g = starGain(history[t.id], t.stars_num, end, 30);
    // 期間が短すぎる（3日未満）ものは、ばらつきが大きいため出さない
    t.star_gain = g && g.days >= 3 ? g : null;
    // 直近7日間：7日以上前の実測の記録があるものだけ。記録の間隔が空きすぎたもの（10日超）は出さない。
    // 期間を短くした代用や、1日あたりへの換算（推計）はしない
    const w = starGain(history[t.id], t.stars_num, end, 7, { strict: true, maxDays: 10 });
    t.star_gain_7d = w;
  }
  // 1ツール1行で書く（毎日の差分を読みやすくするため）
  const lines = Object.keys(history)
    .sort()
    .map((id) => `${JSON.stringify(id)}:${JSON.stringify(history[id])}`);
  fs.writeFileSync(histPath, `{\n${lines.join(",\n")}\n}\n`);
}

/**
 * プレビュー画像（scripts/fetch-previews.mjs が取得）。画像のファイルが実際にある場合だけ付ける
 */
{
  const previews = readJson(path.join(ROOT, "data-source", "previews.json"), {});
  const { previewBlock } = loadOverrides();
  for (const t of tools) {
    const p = previews[t.id];
    t.preview =
      p?.file && !previewBlock.has(t.id) && fs.existsSync(path.join(ROOT, "public", p.file))
        ? { src: p.file, source: p.source, width: p.width, height: p.height }
        : null;
  }
}

/**
 * 主な代替対象とは別に、編集部が指定した「ほかにも代わりになるSaaS」を付ける
 * （data-source/extra-alternatives.json）。国内SaaSの代替ページを作るため。
 */
{
  const extraPath = path.join(ROOT, "data-source", "extra-alternatives.json");
  const extra = readJson(extraPath, { alternatives: {} }).alternatives ?? {};
  const byId = new Map(tools.map((t) => [t.id, t]));
  for (const [saas, ids] of Object.entries(extra)) {
    for (const id of ids) {
      const t = byId.get(id);
      if (!t) {
        console.warn(`⚠️ extra-alternatives.json: 「${saas}」のid "${id}" が掲載ツールにありません`);
        continue;
      }
      if (t.primary_competitor === saas || t.primary_competitor_ja === saas) continue;
      if (!t.also_competitors.includes(saas)) t.also_competitors.push(saas);
    }
  }
}

/**
 * 代替対象SaaS名の表記ゆれの正規化（2026-09-30 修正指示書タスク4）。
 * 大文字小文字だけが違う名前を同一のSaaSとして数えられるよう、正式表記にそろえる。
 * ここに無い表記ゆれが残っていないかは、正規化後に検査して警告する。
 */
const COMPETITOR_CANONICAL = { hubspot: "HubSpot", sendgrid: "SendGrid" };
// 画面には primary_competitor_ja があればそちらを表示するため、両方の欄を正規化する
// （primary_competitor だけを直すと、表示用の欄に古い表記が残る）。
const COMPETITOR_FIELDS = ["primary_competitor", "primary_competitor_ja"];
for (const t of tools) {
  for (const f of COMPETITOR_FIELDS) {
    const key = (t[f] ?? "").trim().toLowerCase();
    if (key && COMPETITOR_CANONICAL[key]) t[f] = COMPETITOR_CANONICAL[key];
  }
}
{
  const seenByKey = new Map();
  for (const t of tools) {
    for (const f of COMPETITOR_FIELDS) {
      const key = (t[f] ?? "").trim().toLowerCase();
      if (!key) continue;
      if (!seenByKey.has(key)) seenByKey.set(key, new Set());
      seenByKey.get(key).add(t[f]);
    }
  }
  for (const [key, names] of seenByKey) {
    if (names.size > 1) {
      console.warn(`⚠️ 代替対象SaaS名の表記ゆれが残っています: ${[...names].join(" / ")}（正規化マップに追加してください）`);
    }
  }
}

// 健全度スコアが無い場合は式から再計算する。
// ただし式はスター・フォーク・コントリビュータ・ウォッチャーの4項目を前提とするため、
// いずれかが未取得のときは再計算しない（一部だけの値を合計として出さない）。
for (const t of tools) {
  const complete =
    t.stars_num != null &&
    t.forks_num != null &&
    t.contributors_num != null &&
    t.watchers_num != null;
  if (t.health_score == null && complete) {
    t.health_score =
      t.stars_num * 0.25 +
      (t.forks_num ?? 0) * 0.5 +
      (t.contributors_num ?? 0) * 0.5 +
      (t.watchers_num ?? 0) * 0.25 -
      Math.min(t.freshness_days ?? 90, 90) * 0.5;
  }
}

tools.sort((a, b) => (b.health_score ?? -1) - (a.health_score ?? -1));

// トップ・フッター・一覧・SaaS一覧・ガイド・Aboutの件数表示をすべて一致させるため、
// meta・categories・件数系の指標はアーカイブ済み（開発終了）を除いた「掲載中」から
// 算出する（2026-09-30 修正指示書タスク4）。アーカイブ済みの件数は別途 archived_count
// として持たせる。詳細ページ自体（/tools/<id>/）は getTools() 経由のままなので、
// アーカイブ済みでも既存リンク・検索流入は維持される。
const active = tools.filter((t) => !t.github_archived);
const archivedCount = tools.length - active.length;

const counts = {};
for (const t of active) counts[t.category] = (counts[t.category] ?? 0) + 1;

const categories = Object.entries(CATEGORY_META).map(([slug, [nameJa, ledeJa]]) => ({
  slug,
  nameJa,
  ledeJa,
  count: counts[slug] ?? 0,
}));

const scored = active.filter((t) => t.scorecard_score != null).length;

/**
 * 健全度スコアの分布（パーセンタイル）。
 * /guide/ の「健全度スコアの読み方」節が、この値を使って目安を表示する。
 * ツールが増減すれば自動で動くよう、固定値をどこにも書かない。
 *
 * パーセンタイルは「最近隣（nearest-rank）法」で求める。
 * 昇順ソート済み配列の index = ceil(p/100 * n) - 1（0始まりに補正）。
 */
function percentile(sortedAsc, p) {
  const n = sortedAsc.length;
  if (n === 0) return null;
  const idx = Math.min(n - 1, Math.max(0, Math.ceil((p / 100) * n) - 1));
  return sortedAsc[idx];
}

const healthScores = active
  .map((t) => t.health_score)
  .filter((v) => v != null)
  .sort((a, b) => a - b);

// 「更新の新しさ」の減点は最終コミットから90日で頭打ち（最大-45点）になる。
// 90日以内にコミットがある件数を出し、/guide/ でこの限界（91日でも2年放置でも
// 減点が同じ）を説明するときに使う。tool_countと同じ母集団（掲載中）で数える。
const within90dCount = active.filter(
  (t) => t.freshness_days != null && t.freshness_days <= 90
).length;

const health =
  healthScores.length > 0
    ? {
        count: healthScores.length,
        min: healthScores[0],
        p10: percentile(healthScores, 10),
        p25: percentile(healthScores, 25),
        p50: percentile(healthScores, 50),
        p75: percentile(healthScores, 75),
        p90: percentile(healthScores, 90),
        p95: percentile(healthScores, 95),
        max: healthScores[healthScores.length - 1],
        within_90d_count: within90dCount,
      }
    : null;

// スター数などを GitHub から最後に取得した日時（ビルドした日時ではない。ツールごとに数日おきの取得なので、最新のもの）
const starsAsOf = raw.map((t) => t.github_checked_at).filter(Boolean).sort().pop() ?? null;

const meta = {
  built_at: new Date().toISOString(),
  stars_as_of: starsAsOf,
  tool_count: active.length,
  scored_count: scored,
  unrated_count: active.length - scored,
  with_contributors: active.filter((t) => t.contributors_num != null).length,
  with_watchers: active.filter((t) => t.watchers_num != null).length,
  categories: categories.length,
  // /alternatives/ の件数と一致させるため、編集部が追加指定したSaaS（also_competitors）も数える。
  // 表記は小文字にそろえて数える（/alternatives/ はslugでまとめるため）
  competitors: new Set(
    active.flatMap((t) => [t.primary_competitor, ...t.also_competitors]).filter(Boolean).map((s) => s.toLowerCase())
  ).size,
  archived_count: archivedCount,
  health,
};

fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, "tools.json"), JSON.stringify(tools, null, 1));
fs.writeFileSync(path.join(OUT, "categories.json"), JSON.stringify(categories, null, 1));
fs.writeFileSync(path.join(OUT, "meta.json"), JSON.stringify(meta, null, 1));

// すぐ試せる：ツールページの「すぐ試すには」に出す詳細（README の起動手順・設定ファイルの場所）。
// 一覧の画面がブラウザで読む tools.json を重くしないよう、別のファイルにする
{
  const outIds = new Set(tools.map((t) => t.id));
  const qs = {};
  for (const t of raw) {
    const id = String(t.id ?? t.slug);
    if (!outIds.has(id)) continue;
    const q = sanitizeQuickstart(t.quickstart, t.quickstart_checked_at);
    if (q) qs[id] = q;
  }
  const sorted = Object.fromEntries(Object.keys(qs).sort().map((k) => [k, qs[k]]));
  fs.writeFileSync(path.join(OUT, "quick-start.json"), JSON.stringify(sorted, null, 1) + "\n");
}

// 為替レート（円換算表示用）。基準日つきでそのまま公開データに含める。
const fx = readJson(path.join(SRC, "fx.json"), null);
if (fx) fs.writeFileSync(path.join(OUT, "fx.json"), JSON.stringify(fx, null, 1));

console.log("書き出し完了:", OUT);
console.log(JSON.stringify(meta, null, 1));
const uncategorized = tools.filter((t) => t.category === "other").map((t) => t.id);
if (uncategorized.length) console.warn("カテゴリ未割当:", uncategorized.join(", "));
