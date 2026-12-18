#!/usr/bin/env node
/**
 * GitHub REST API で data-source/tools.json の「未取得」項目を補完する。
 *
 * 補完する項目:
 *   contributors / watchers / last_commit / created_at / language /
 *   stars_num / forks_num / github_archived / github_owner_type / topics /
 *   scorecard_score / scorecard_date / scorecard_checks /
 *   security_md / dependabot_configured / latest_release_at /
 *   releases_12mo / advisories_count / docker_available / ja_docs / ja_ui /
 *   activity（直近90日のPR・Issueの動き） / quickstart（すぐ試せる：Compose・Helm・READMEの起動手順）
 *
 * セキュリティ関連の項目（2026-09-25追加）:
 *   - scorecard_*: OpenSSF Scorecard（api.securityscorecards.dev）。
 *     未収録リポジトリは404を返し続けることを実測で確認済み（タスク0）。
 *     404は「未収録」であり取得失敗ではないため、他の項目と同様に
 *     null（取得できず）として扱い、既存の値を消さない。
 *   - security_md / dependabot_configured: GitHub contents APIで
 *     SECURITY.md / .github/dependabot.yml の有無を確認。
 *     200→true、404→false、それ以外（403・5xx・タイムアウト等）→null。
 *     「無い」と「確認できなかった」を混同しない（false と null を分ける）。
 *   - latest_release_at / releases_12mo: releases API。取得できなければ両方null。
 *     リリースが無いプロジェクトは latest_release_at:null / releases_12mo:0。
 *   - advisories_count: security-advisories API。書き込み権限が無くても
 *     公開済みアドバイザリは閲覧できることを実測で確認済み。
 *
 * 使い方:
 *   GITHUB_TOKEN=ghp_xxx node scripts/fetch-github-api.mjs
 *   任意フラグ:
 *     --limit 20        先頭20件だけ取得（動作確認用）
 *     --only n8n,penpot 指定IDだけ取得
 *     --dry-run         結果を表示するだけで tools.json を書かない
 *     --shards 3 / FETCH_SHARDS=3  日付ベースで対象を1/3に絞る（後述）
 *
 * トークンなしでも動くが、GitHubは未認証だと毎時60リクエストのため
 * 336件（×2リクエスト）を処理しきれない。GitHub Actions では
 * Secrets の GITHUB_TOKEN（1リポジトリあたり1時間1,000リクエスト）が
 * 自動で入るため、そのまま実行できる。
 *
 * セキュリティ関連項目の追加後は1ツールあたり約6リクエストかかり、
 * 384件では約2,304リクエストとなって既定のGITHUB_TOKENの上限
 * （1,000/時間）を超える。上限緩和には2通りある:
 *   - Personal Access Token（上限5,000/時間、スコープ無しでよい）を
 *     Secrets に DATA_FETCH_TOKEN として登録する（GitHubはGITHUB_で
 *     始まるシークレット名を作れないため、この名前にしてはいけない）
 *   - PATが無い場合は --shards / FETCH_SHARDS で日付ベースに対象を
 *     分割し、1回の実行あたりのリクエスト数を上限内に収める
 *     （「1時間あたり」の上限は日をまたがないと回避できないため、
 *     同じ実行内で分割しても意味が無い）
 */

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { detectQuickstart } from "./quickstart-lib.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TOOLS_PATH = path.join(ROOT, "data-source", "tools.json");

const TOKEN =
  process.env.GITHUB_TOKEN || process.env.DATA_FETCH_TOKEN || process.env.GH_TOKEN || "";
const CONCURRENCY = Number(process.env.FETCH_CONCURRENCY || 4);

const argv = process.argv.slice(2);
const flag = (name, fallback = null) => {
  const i = argv.indexOf(name);
  return i === -1 ? fallback : argv[i + 1] ?? true;
};
const LIMIT = Number(flag("--limit", 0)) || 0;
const ONLY = flag("--only", null);
const DRY_RUN = argv.includes("--dry-run");
const SHARDS = Math.max(1, Number(process.env.FETCH_SHARDS || flag("--shards", 0)) || 1);

// ライセンスは編集データ。GitHub SPDX や過去の推測値は自動更新に使わない。
// data-source/overrides.json の確認済み値は build-data で最優先して適用する。

const HEADERS = {
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28",
  "User-Agent": "ossalt.jp-data-pipeline",
  ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
};

/** github_url から owner / repo を取り出す。 */
function parseRepo(url) {
  if (!url) return null;
  const m = String(url).match(
    /^https?:\/\/(?:www\.)?github\.com\/([^/\s]+)\/([^/?#\s]+)/i
  );
  if (!m) return null;
  const owner = m[1];
  const repo = m[2].replace(/\.git$/i, "");
  if (!owner || !repo) return null;
  return { owner, repo, slug: `${owner}/${repo}` };
}

/** 最後の応答で分かった、残りのリクエスト数（x-ratelimit-remaining）。まだ分からなければ null */
let rateRemaining = null;

/** レート制限に当たったらリセット時刻まで待って1回だけ再試行する。 */
/**
 * fetch() 自体にタイムアウトが無いと、接続が応答を返さないケースで
 * await が永遠に返らず、リトライにすら入れずプロセス全体が止まる
 * （実際に、並列数を落とした再実行や、呼び出し数を大幅に減らした
 * 軽量版スクリプトでも、6時間以上応答が返らない事態が発生して判明した。
 * レート制限のリトライ待ち（最大2分）を何度重ねても説明がつかない
 * 長さだったため、レート制限ではなくこれが原因だったと判断している）。
 * 各試行に15秒のタイムアウトを設ける。
 */
async function ghFetch(url) {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 15000);
    let res;
    try {
      res = await fetch(url, { headers: HEADERS, signal: ctl.signal });
    } catch {
      res = null;
    } finally {
      clearTimeout(timer);
    }
    if (!res) {
      if (attempt < 2) {
        await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
        continue;
      }
      return null;
    }
    const remaining = Number(res.headers.get("x-ratelimit-remaining"));
    if (res.headers.get("x-ratelimit-remaining") != null && Number.isFinite(remaining)) rateRemaining = remaining;
    if (res.status === 200) return res;
    if (res.status === 404) return res;
    if (res.status === 403 || res.status === 429) {
      // レート制限中にリクエストを続けると統合がBANされる可能性があるため、
      // 1回だけ短く待ち（x-ratelimit-resetは最大1時間先のこともあり
      // それだけ待つのは非現実的）、解決しなければそのツールを諦めて
      // 次へ進む。値は前回のまま保持する（呼び出し側でnullを既存値に
      // 上書きしない扱いになっている）。
      if (attempt === 0) {
        console.warn(`  [rate-limit] ${res.status} — 60秒待機して再試行`);
        await new Promise((r) => setTimeout(r, 60000));
        continue;
      }
      return null;
    }
    if (attempt < 2) {
      await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
      continue;
    }
    return res;
  }
  return null;
}

/** Link ヘッダの rel="last" から総件数を得る（contributors の件数取得に使う）。 */
function totalFromLink(linkHeader) {
  if (!linkHeader) return null;
  const m = linkHeader.match(/[?&]page=(\d+)[^>]*>;\s*rel="last"/);
  return m ? Number(m[1]) : null;
}

/**
 * OpenSSF Scorecard REST API（api.securityscorecards.dev）。
 * 404は「そのリポジトリがScorecardの公開データセットに無い」ことを示す正常応答であり、
 * 一時的な失敗（5xx・レート制限・タイムアウト）とは区別する
 * （2026-09-25、実際にAPIを叩いて確認済み。既知のリポジトリでは200＋正しいスコアが
 * 返り、未収録のリポジトリでは一貫して404が返る）。
 * 404とネットワーク/5xxエラーのどちらも、呼び出し側では null 3項目として扱う
 * （「未取得」と「データセットに無い」を画面上で区別する情報が無いため。
 * 取得日 scorecard_date が付くので、古いデータかどうかは読者が判断できる）。
 */
async function fetchScorecard(owner, repo) {
  const url = `https://api.securityscorecards.dev/projects/github.com/${owner}/${repo}`;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    let res;
    try {
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), 10000);
      res = await fetch(url, { headers: { Accept: "application/json" }, signal: ctl.signal });
      clearTimeout(timer);
    } catch {
      res = null;
    }
    if (!res) {
      if (attempt < 2) {
        await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
        continue;
      }
      return { score: null, date: null, checks: null };
    }
    if (res.status === 404) return { score: null, date: null, checks: null };
    if (res.status === 429 || res.status >= 500) {
      if (attempt < 2) {
        await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
        continue;
      }
      return { score: null, date: null, checks: null };
    }
    if (!res.ok) return { score: null, date: null, checks: null };
    const body = await res.json().catch(() => null);
    if (!body || typeof body.score !== "number") return { score: null, date: null, checks: null };
    const checks =
      Array.isArray(body.checks) && body.checks.length
        ? Object.fromEntries(body.checks.map((c) => [c.name, c.score]))
        : null;
    return { score: body.score, date: body.date ?? null, checks };
  }
  return { score: null, date: null, checks: null };
}

/**
 * GitHub contents API でファイルの有無を確認する。
 * 200なら存在（true）、404なら不在（false）、それ以外（403・5xx・タイムアウト等）は
 * 「確認できなかった」ため null にする。false にしない
 * （「無い」と「取得できなかった」を混同すると、実際にはあるかもしれないファイルを
 * 誤って「無い」と断定することになるため）。
 */
async function checkFileExists(base, filePath) {
  const res = await ghFetch(`${base}/contents/${filePath}`);
  if (!res) return null;
  if (res.status === 200) return true;
  if (res.status === 404) return false;
  return null;
}

/**
 * Docker対応の自動判定（2026-09-26追加）。
 *
 * 次のどれかが見つかれば true（対応）:
 *   1) リポジトリ直下の Dockerfile / Compose ファイル、または
 *      docker/・deploy/・.devops/ など配布用と分かるフォルダの中のもの（深さ4階層まで）。
 *      テスト・例示・開発環境用のフォルダや、名前が *.dev.yml などのファイルは数えない。
 *      ビルド補助用のDockerfile（例: libs/zstd/native/zstd.Dockerfile）を
 *      「対応」と誤判定しないよう、直下以外はフォルダ名で絞る
 *   2) README 中の `docker run` / `docker compose` / `docker-compose` / `docker pull`
 *      や、ghcr.io・Docker Hub のイメージへの言及
 * どれも見つからなければ null（未確認）にする。false（非対応）にはしない。
 * 公式イメージを別リポジトリで配布しているプロジェクト（例: Odoo）があり、
 * 「このリポジトリに痕跡が無い」ことは「Dockerで動かせない」ことの
 * 証明にならないため。旧データの docker_available は手入力で、公式に
 * Docker配布しているツールまで false になっていた（Dify・Jellyfin 等）。
 *
 * ファイル一覧は git trees API（recursive）で1リクエストで取る。
 * 巨大なリポジトリでは一覧が途中で切れる（truncated）が、見つかった範囲で判定し、
 * 見つからなければ README に進むだけなので問題ない。
 *
 * 判定は頻繁に変わらないため、前回の判定から DOCKER_RECHECK_DAYS 日以内なら
 * 取り直さない（APIの上限を節約する）。
 *
 * 戻り値: { value: true|null, checked: boolean }。
 * API呼び出しが失敗した場合は checked:false とし、既存の判定を変えない。
 */
const DOCKER_RECHECK_DAYS = 30;
const REPO_SIGNAL_KEYS = new Set(["docker_available", "ja_docs", "ja_ui", "quickstart"]);
/**
 * 「すぐ試せる」（quickstart）を追加した直後は、Docker・日本語の判定がまだ新しいツールでも、
 * まだ quickstart を調べていなければ取り直す（2リクエスト）。その日の上限を食い尽くさないよう、
 * 残りのリクエスト数がこれを下回ったら、その日は取り直さず次の担当日に回す
 */
const QUICKSTART_BACKFILL_MIN_REMAINING = 300;
const DOCKER_FILE_RE = /^(dockerfile(\..+)?|.+\.dockerfile|(docker-)?compose(\.[\w-]+)?\.ya?ml)$/i;
// テスト・例示・CI・開発環境用のDockerfileは「利用者向けの配布」ではないので除外する
const DOCKER_EXCLUDE_DIR_RE =
  /^(tests?|testing|e2e|examples?|samples?|fixtures?|\.github|\.devcontainer|\.codesandbox|\.gitpod|\.circleci|\.gitlab|dev|dev-tools|qa|vendor|third[_-]?party|node_modules)$/i;
// 開発・テスト・CI用と名前で分かるファイル（例: docker-compose.dev.yml、Dockerfile.test）も除外する
const DOCKER_EXCLUDE_FILE_RE = /[._-](dev|develop|development|test|tests|testing|ci|e2e|local)([._-]|$)/i;
const DOCKER_MAX_DEPTH = 4;
const DOCKER_DIST_DIR_RE = /docker|container|deploy|devops|release|self-?host|hosting|install/i;
const DOCKER_README_RE =
  /\bdocker(?:-compose\b|\s+compose\b|\s+run\b|\s+pull\b)|\bghcr\.io\/|hub\.docker\.com\/r\//i;

/**
 * 判定本体（ネットワークに依存しない。テストしやすいよう分けている）。
 * paths: リポジトリ内のファイルパスの一覧 / readme: README の本文
 */
export function detectDocker({ paths = [], readme = "" }) {
  const hits = paths.filter((p) => {
    const parts = p.split("/");
    const name = parts[parts.length - 1];
    if (parts.length > DOCKER_MAX_DEPTH) return false;
    if (!DOCKER_FILE_RE.test(name) || DOCKER_EXCLUDE_FILE_RE.test(name)) return false;
    const dirs = parts.slice(0, -1);
    if (dirs.some((d) => DOCKER_EXCLUDE_DIR_RE.test(d))) return false;
    return dirs.length === 0 || dirs.some((d) => DOCKER_DIST_DIR_RE.test(d));
  });
  if (hits.length) {
    // 浅い階層のもの（直下の Dockerfile など）を代表として返す（ログ用）
    hits.sort((a, b) => a.split("/").length - b.split("/").length);
    return { kind: "file", path: hits[0] };
  }
  if (readme && DOCKER_README_RE.test(readme)) return { kind: "readme" };
  return null;
}

/**
 * 日本語対応の自動判定（2026-09-26追加）。Docker判定と同じファイル一覧・README を使う。
 *
 *   ja_docs = "official": 日本語の README / ドキュメントがリポジトリ内にある
 *     - README.ja.md・README_JP.md など日本語版 README
 *     - docs/ja/・i18n/ja/docusaurus-plugin-content-docs/ など、ドキュメント用フォルダ内の日本語版
 *     - メインの README に日本語版への言語切り替えリンクがある
 *   ja_ui = true: 画面の日本語翻訳ファイルがある
 *     - locales/ja.json・i18n/ja/…・values-ja/strings.xml・messages_ja.properties など
 *
 * 見つからなければどちらも null（未確認）。「英語のみ」「日本語非対応」とは断定しない。
 * 公式サイト側だけに日本語版がある、翻訳を別リポジトリ（Crowdin 等）で管理している、
 * といったケースがあるため。「翻訳ファイルがある」は「全画面が翻訳済み」を意味しないので、
 * 表示では「日本語の翻訳あり」と書き、「完全対応」とは書かない。
 */
const JA_SEG = "(ja|jp|ja[-_]jp)";
const JA_README_RE = new RegExp(`^readme[._-]${JA_SEG}\\.(md|markdown|rst|txt|adoc)$`, "i");
const JA_DIR_RE = new RegExp(`^(values-)?${JA_SEG}$`, "i");
const JA_FILE_RE = new RegExp(
  `(^|[._-])${JA_SEG}\\.(json|ya?ml|po|mo|properties|xlf|xliff|arb|ts|js|mjs|resx|toml|ftl|ini|php|strings|xml|lang)$`,
  "i"
);
const JA_DOC_DIR_RE = /^(docs?|documentation|website|site|guide|manual|docusaurus-plugin-content-docs)$/i;
const JA_UI_DIR_RE = /^(locales?|i18n|l10n|lang|langs|languages|translations?|messages|res|intl|po)$/i;
// 依存ライブラリをそのまま同梱したもの（日付ライブラリの ja.js 等）は数えない
const JA_EXCLUDE_DIR_RE = /^(pdfjs[\w-]*|node_modules|vendor|third[_-]?party|external|deps|tests?|e2e|fixtures?|examples?)$/i;
const JA_LINK_RE =
  /\[\s*(日本語|Japanese)\s*\]\([^)]+\)|<a [^>]*>\s*(日本語|Japanese)\s*<\/a>|readme[._-](ja|jp|ja[-_]jp)\.md/i;

export function detectJapanese({ paths = [], readme = "" }) {
  let docs = null;
  let ui = null;
  for (const p of paths) {
    const parts = p.split("/");
    const name = parts[parts.length - 1];
    const dirs = parts.slice(0, -1);
    if (dirs.some((d) => JA_EXCLUDE_DIR_RE.test(d))) continue;

    if (!docs && JA_README_RE.test(name)) docs = p;
    const jaDirIdx = dirs.findIndex((d) => JA_DIR_RE.test(d));
    const isJaFile = JA_FILE_RE.test(name);
    if (jaDirIdx === -1 && !isJaFile) continue;

    // 日本語のフォルダ・ファイルが、ドキュメント用か画面用かを、上位のフォルダ名で見分ける
    const above = jaDirIdx === -1 ? dirs : dirs.slice(0, jaDirIdx);
    const isDoc = above.some((d) => JA_DOC_DIR_RE.test(d)) || /\.(md|mdx|rst|adoc)$/i.test(name);
    if (isDoc) {
      if (!docs && /\.(md|mdx|rst|adoc|html?|txt)$/i.test(name)) docs = p;
    } else if (!ui && (above.some((d) => JA_UI_DIR_RE.test(d)) || /^values-/i.test(dirs[jaDirIdx] ?? "") || isJaFile)) {
      ui = p;
    }
    if (docs && ui) break;
  }
  if (!docs && readme && JA_LINK_RE.test(readme)) docs = "README内の日本語版リンク";
  return { docs, ui };
}

/**
 * リポジトリのファイル一覧と README から、Docker対応・日本語対応・すぐ試せる（quickstart）をまとめて判定する。
 * どれも頻繁には変わらないため、前回から DOCKER_RECHECK_DAYS 日以内なら取り直さない。
 * 戻り値: { checked: boolean, docker: true|null, jaDocs: "official"|null, jaUi: true|null, quickstart }
 * API呼び出しが失敗した場合は checked:false とし、既存の判定を変えない。
 */
async function fetchRepoSignals(base, branch, tool) {
  const skip = { checked: false, docker: null, jaDocs: null, jaUi: null, quickstart: null };
  const fresh = (iso) => iso && Date.now() - Date.parse(iso) < DOCKER_RECHECK_DAYS * 86400000;
  if (fresh(tool.docker_checked_at) && fresh(tool.ja_checked_at)) {
    if (fresh(tool.quickstart_checked_at)) return skip;
    // quickstart だけが未取得（追加直後）。上限に余裕のあるときだけ取り直す
    if (rateRemaining != null && rateRemaining < QUICKSTART_BACKFILL_MIN_REMAINING) return skip;
  }

  const treeRes = await ghFetch(`${base}/git/trees/${encodeURIComponent(branch)}?recursive=1`);
  if (!treeRes || !treeRes.ok) return skip;
  const tree = await treeRes.json().catch(() => null);
  if (!Array.isArray(tree?.tree)) return skip;
  const paths = tree.tree.filter((e) => e.type === "blob").map((e) => e.path);

  let docker = detectDocker({ paths }) ? true : null;
  let ja = detectJapanese({ paths });

  // README は種類（.md / .rst / 拡張子なし）を問わず readme API で本文を取る。
  // すぐ試せる（README の起動手順）の判定に毎回使う
  let readme = "";
  let readmePath = null;
  const readmeRes = await ghFetch(`${base}/readme`);
  if (!readmeRes) return skip;
  if (readmeRes.status !== 404) {
    if (!readmeRes.ok) return skip;
    const body = await readmeRes.json().catch(() => null);
    readme = body?.content && body.encoding === "base64" ? Buffer.from(body.content, "base64").toString("utf8") : "";
    readmePath = typeof body?.path === "string" ? body.path : null;
  }
  // ファイルだけで決まらなかった項目は README も見る
  if (!docker && detectDocker({ readme })) docker = true;
  if (!ja.docs) ja = { ...ja, docs: detectJapanese({ readme }).docs };

  const qs = detectQuickstart({ paths, readme, readmePath });
  // Compose ファイルや README の起動手順があれば、Docker対応でもある
  if (!docker && (qs.compose || qs.steps?.kind === "compose" || qs.steps?.kind === "docker-run")) docker = true;
  const quickstart = qs.compose || qs.helm || qs.steps ? qs : null;
  return { checked: true, docker, jaDocs: ja.docs ? "official" : null, jaUi: ja.ui ? true : null, quickstart };
}

/**
 * 最新リリース日と直近12か月のリリース数。releases APIが失敗した場合は両方null。
 *
 * 実測で判明した問題（2026-09-25）: per_page=100の1ページだけでは、
 * リリース頻度が高いプロジェクト（n8n・ollama等）で直近12か月分が
 * 100件を超え、実際の件数より少なく出ていた（ちょうど100件で頭打ち）。
 * releasesは新しい順に返るため、ページの最後の項目が365日より古くなる
 * まで、または最終ページに達するまでページングして正確な件数を数える。
 * 万一の暴走防止に最大10ページ（1,000件）で打ち切る。
 */
async function fetchReleaseInfo(base) {
  const cutoff = Date.now() - 365 * 86400000;
  let latest = null;
  let releases12mo = 0;
  let sawAny = false;

  for (let page = 1; page <= 10; page += 1) {
    const res = await ghFetch(`${base}/releases?per_page=100&page=${page}`);
    if (!res || !res.ok) {
      if (page === 1) return { latest_release_at: null, releases_12mo: null };
      break; // 2ページ目以降の失敗は、そこまでに集計した件数を採用する
    }
    const list = await res.json().catch(() => null);
    if (!Array.isArray(list) || list.length === 0) break;
    sawAny = true;

    for (const r of list) {
      const d = r.published_at || r.created_at;
      if (!d) continue;
      if (!latest || d > latest) latest = d;
      if (new Date(d).getTime() >= cutoff) releases12mo += 1;
    }

    const oldestOnPage = list[list.length - 1];
    const oldestDate = oldestOnPage?.published_at || oldestOnPage?.created_at;
    if (oldestDate && new Date(oldestDate).getTime() < cutoff) break; // 12か月分は数え終えた
    if (list.length < 100) break; // 最終ページ
  }

  if (!sawAny) return { latest_release_at: null, releases_12mo: 0 };
  return { latest_release_at: latest, releases_12mo: releases12mo };
}

/**
 * 公開されているセキュリティアドバイザリの件数。
 * このエンドポイントは対象リポジトリへの書き込み権限が無くても、公開済み
 * アドバイザリは200で返ってくることを実際に確認済み（2026-09-25）。
 *
 * 実測で判明した問題（2回）:
 *   1) per_page=100の1ページだけだと、100件を超えるプロジェクト
 *      （gitea・n8n等）でちょうど100件に頭打ちしていた。
 *   2) その修正として contributors と同じ「per_page=1でLinkヘッダの
 *      rel="last"から総件数を得る」方式に切り替えたところ、この
 *      エンドポイントはLinkヘッダのページ番号形式が異なるらしく
 *      totalFromLink が一致せず、全件が0/1に化けた（実測で確認、
 *      224件あった advisories_count>0 が全件 1 になっていた）。
 * そのため releases と同じ「per_page=100で実際にページングして
 * 配列の件数を数える」方式に統一する。最大10ページ（1,000件）で打ち切る。
 */
/** Link ヘッダの rel="next" のURLをそのまま返す（無ければnull）。 */
function nextUrlFromLink(linkHeader) {
  if (!linkHeader) return null;
  const m = linkHeader.match(/<([^>]+)>;\s*rel="next"/);
  return m ? m[1] : null;
}

/**
 * security-advisories は ?page=N を渡しても同じ1ページ目が返り続けた
 * （実測: 7件で「ちょうど1000」＝1ページ目を10回数えた形跡になった）。
 * page=N を自分で組み立てるのではなく、Linkヘッダのrel="next"が
 * 示すURLをそのまま辿る（ページネーション方式をこちらで仮定しない）。
 * 同じURLが繰り返し返る異常も検知して打ち切る。
 */
async function fetchAdvisoriesCount(base) {
  let total = 0;
  let sawAny = false;
  let url = `${base}/security-advisories?per_page=100`;
  const seen = new Set();

  for (let i = 0; i < 20 && url && !seen.has(url); i += 1) {
    seen.add(url);
    const res = await ghFetch(url);
    if (!res || !res.ok) return sawAny ? total : null;
    const list = await res.json().catch(() => null);
    if (!Array.isArray(list) || list.length === 0) break;
    sawAny = true;
    total += list.length;
    url = nextUrlFromLink(res.headers.get("link"));
  }

  return sawAny ? total : 0;
}

/**
 * 直近90日のPR・Issueの動き（2026-12-17追加。メンテナンス状況 src/lib/maintenance.ts に使う）。
 *
 * issues API（state=all・作成日の新しい順・100件）を1リクエストだけ取る。この一覧にはPRも含まれ、
 * PRには pull_request.merged_at が付くので、PRのマージ件数とIssueの反応を同じ1回で数えられる。
 * - ボット（Dependabot・Renovate など。user.type が Bot、またはログイン名が [bot] で終わる）は数えない
 * - Issueの「反応あり」は、コメントが1件以上ある、または閉じられている（解決・却下を含む）もの
 * - 100件すべてが90日以内なら capped:true（件数は「以上」。数の多いプロジェクトでは満点の基準を超えている）
 *
 * 頻繁には変わらないため、前回から ACTIVITY_RECHECK_DAYS 日以内なら取り直さない（APIの上限を節約する）。
 * 1ツールあたりの追加は、7日に1回・1リクエストだけ。
 */
const ACTIVITY_RECHECK_DAYS = 7;
const ACTIVITY_WINDOW_DAYS = 90;
const ACTIVITY_SAMPLE = 100;

const isBot = (user) => user?.type === "Bot" || /\[bot\]$/i.test(user?.login ?? "");

/** 判定本体（ネットワークに依存しない。テストしやすいよう分けている） */
export function summarizeActivity(items, { now = Date.now(), hasIssues = null } = {}) {
  const cutoff = now - ACTIVITY_WINDOW_DAYS * 86400000;
  const list = Array.isArray(items) ? items : [];
  const recent = list.filter((it) => it?.created_at && Date.parse(it.created_at) >= cutoff);
  const humans = recent.filter((it) => !isBot(it.user));
  const prs = humans.filter((it) => it.pull_request);
  const issues = humans.filter((it) => !it.pull_request);
  return {
    prs_90d: prs.length,
    prs_merged_90d: prs.filter((it) => it.pull_request?.merged_at).length,
    issues_90d: issues.length,
    issues_90d_responded: issues.filter((it) => (it.comments ?? 0) > 0 || it.state === "closed").length,
    has_issues: typeof hasIssues === "boolean" ? hasIssues : null,
    capped: list.length >= ACTIVITY_SAMPLE && recent.length === list.length,
    checked_at: new Date(now).toISOString(),
  };
}

/** 戻り値: 取得できたら activity、取り直さない・失敗したら null（既存の値を変えない） */
async function fetchActivity(base, tool, repo) {
  const last = tool.activity?.checked_at;
  if (last && Date.now() - Date.parse(last) < ACTIVITY_RECHECK_DAYS * 86400000) return null;
  const res = await ghFetch(`${base}/issues?state=all&sort=created&direction=desc&per_page=${ACTIVITY_SAMPLE}`);
  if (!res || !res.ok) return null;
  const items = await res.json().catch(() => null);
  if (!Array.isArray(items)) return null;
  return summarizeActivity(items, { hasIssues: repo.has_issues });
}

async function fetchOne(slug, tool) {
  const base = `https://api.github.com/repos/${slug}`;
  const repoRes = await ghFetch(base);

  if (!repoRes) return { ok: false, reason: "network" };
  if (repoRes.status === 404) return { ok: false, reason: "404 リポジトリが存在しない" };
  if (repoRes.status === 451) return { ok: false, reason: "451 法的制限で取得不可" };
  if (!repoRes.ok) return { ok: false, reason: `HTTP ${repoRes.status}` };

  const repo = await repoRes.json();

  // contributors: per_page=1 で1件だけ取り、Link の last から総数を得る（1リクエストで済む）
  let contributors = null;
  const contribRes = await ghFetch(`${base}/contributors?per_page=1&anon=1`);
  if (contribRes && contribRes.ok) {
    contributors = totalFromLink(contribRes.headers.get("link"));
    if (contributors == null) {
      const list = await contribRes.json().catch(() => null);
      if (Array.isArray(list)) contributors = list.length || null;
    }
  }

  // セキュリティ関連シグナル（タスク1）。既存の repo/contributors 取得とは
  // 独立しており、どれか1つが失敗しても他の項目・他のツールには影響しない。
  const [scorecard, securityMd, dependabotConfigured, releaseInfo, advisoriesCount, signals, activity] = await Promise.all([
    fetchScorecard(...slug.split("/")),
    checkFileExists(base, "SECURITY.md"),
    checkFileExists(base, ".github/dependabot.yml"),
    fetchReleaseInfo(base),
    fetchAdvisoriesCount(base),
    repo.default_branch ? fetchRepoSignals(base, repo.default_branch, tool) : { checked: false },
    fetchActivity(base, tool, repo),
  ]);

  return {
    ok: true,
    data: {
      stars_num: typeof repo.stargazers_count === "number" ? repo.stargazers_count : null,
      forks_num: typeof repo.forks_count === "number" ? repo.forks_count : null,
      // API の subscribers_count が「ウォッチしている人数」。watchers_count はスター数と同義なので使わない。
      watchers: typeof repo.subscribers_count === "number" ? repo.subscribers_count : null,
      contributors,
      last_commit: repo.pushed_at || null,
      created_at: repo.created_at || null,
      language: repo.language || null,
      github_archived: repo.archived === true,
      // 持ち主が個人（User）か組織（Organization）か。個人のアバターは顔写真のことが多く、
      // ロゴとして出さない（src/components/tool-logo.tsx）
      github_owner_type: repo.owner?.type === "User" || repo.owner?.type === "Organization" ? repo.owner.type : null,
      ...(Array.isArray(repo.topics) && repo.topics.length ? { topics: repo.topics } : {}),
      scorecard_score: scorecard.score,
      scorecard_date: scorecard.date,
      scorecard_checks: scorecard.checks,
      security_md: securityMd,
      dependabot_configured: dependabotConfigured,
      latest_release_at: releaseInfo.latest_release_at,
      releases_12mo: releaseInfo.releases_12mo,
      advisories_count: advisoriesCount,
      // 判定できたときだけ入れる（null＝未確認も上書きする。下の書き込み処理を参照）
      ...(signals.checked
        ? {
            docker_available: signals.docker,
            docker_checked_at: new Date().toISOString(),
            ja_docs: signals.jaDocs,
            ja_ui: signals.jaUi,
            ja_checked_at: new Date().toISOString(),
            quickstart: signals.quickstart,
            quickstart_checked_at: new Date().toISOString(),
          }
        : {}),
      // 取得できたときだけ入れる（7日以内に取得済み・失敗のときは前回の値のまま）
      ...(activity ? { activity } : {}),
      github_checked_at: new Date().toISOString(),
    },
  };
}

async function main() {
  const raw = JSON.parse(await readFile(TOOLS_PATH, "utf8"));
  const isWrapped = !Array.isArray(raw) && Array.isArray(raw.tools);
  const tools = isWrapped ? raw.tools : raw;

  let targets = tools.filter((t) => parseRepo(t.github_url));
  if (ONLY) {
    const ids = String(ONLY).split(",").map((s) => s.trim()).filter(Boolean);
    targets = targets.filter((t) => ids.includes(t.id));
  }

  if (SHARDS > 1) {
    // 「1時間あたり」のAPI上限を日をまたいで回避するため、担当分を日付で決める。
    // 同じ実行内で分割しても合計リクエスト数は変わらないため意味が無い。
    const now = new Date();
    const dayOfYear = Math.floor(
      (Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) -
        Date.UTC(now.getUTCFullYear(), 0, 0)) /
        86400000
    );
    const shardIndex = dayOfYear % SHARDS;
    // 一度も取得できていないツール（追加直後など）は、担当日を待たずに毎回取得する。
    // 件数はわずかなので、API上限への影響は小さい。
    const neverFetched = (t) => t.stars_num == null && t.last_commit == null;
    targets = targets.filter((t, i) => i % SHARDS === shardIndex || neverFetched(t));
    const extra = targets.filter(neverFetched).length;
    console.log(
      `シャード ${shardIndex + 1}/${SHARDS}（${targets.length}件を取得` +
        (extra ? `。うち未取得のツール: ${extra}件` : "") +
        "）"
    );
  }

  if (LIMIT) targets = targets.slice(0, LIMIT);

  if (!TOKEN) {
    console.warn(
      "⚠️  GITHUB_TOKEN が未設定です。未認証は毎時60リクエストのため、" +
        "対象が多いと途中でレート制限に達します。"
    );
  }
  console.log(`対象: ${targets.length}件 / 全体 ${tools.length}件（並列 ${CONCURRENCY}）`);

  const queue = [...targets];
  let done = 0;
  let updated = 0;
  const failed = [];

  async function worker() {
    while (queue.length) {
      const tool = queue.shift();
      const parsed = parseRepo(tool.github_url);
      const res = await fetchOne(parsed.slug, tool);
      done += 1;

      if (!res.ok) {
        failed.push({ id: tool.id, url: tool.github_url, reason: res.reason });
      } else {
        // API が null を返した項目は、既に入っている値を消さない。
        // 「未取得を補完する」スクリプトなので、取得できなかったことを理由に既知の値を捨てない。
        for (const [k, v] of Object.entries(res.data)) {
          // docker_available / ja_docs / ja_ui / quickstart の null は「判定した結果、痕跡が無かった（未確認）」
          // なので、旧データの値（誤った false や、README だけで決めた "none" を含む）を残さず上書きする。
          if (v === null && tool[k] != null && !REPO_SIGNAL_KEYS.has(k)) continue;
          tool[k] = v;
        }
        updated += 1;
      }
      if (done % 25 === 0 || done === targets.length) {
        console.log(`  ${done}/${targets.length} 件処理済み（成功 ${updated}）`);
      }
    }
  }

  await Promise.all(Array.from({ length: Math.max(1, CONCURRENCY) }, worker));

  // 健全度スコアは4項目すべて揃ったときだけ再計算する（一部だけの合計を出さない）
  const computed = tools.filter(
    (t) =>
      typeof t.stars_num === "number" &&
      typeof t.forks_num === "number" &&
      typeof t.contributors === "number" &&
      typeof t.watchers === "number"
  );
  for (const t of computed) {
    const days = t.last_commit
      ? Math.min(Math.max(0, Math.floor((Date.now() - new Date(t.last_commit)) / 86400000)), 90)
      : 0;
    t.health_score = Math.round(
      t.stars_num * 0.25 +
        t.forks_num * 0.5 +
        t.contributors * 0.5 +
        t.watchers * 0.25 -
        days * 0.5
    );
  }

  console.log(
    `\n完了: 成功 ${updated} / 失敗 ${failed.length} / 健全度スコア算出 ${computed.length}件`
  );
  if (failed.length) {
    console.log("取得できなかったもの:");
    for (const f of failed.slice(0, 20)) console.log(`  - ${f.id}: ${f.reason}`);
    if (failed.length > 20) console.log(`  …ほか ${failed.length - 20}件`);
  }

  if (DRY_RUN) {
    console.log("(--dry-run のため書き込みません)");
    return;
  }

  await writeFile(
    TOOLS_PATH,
    JSON.stringify(isWrapped ? { ...raw, tools } : tools, null, 2) + "\n"
  );
  console.log(`書き込み: ${path.relative(ROOT, TOOLS_PATH)}`);
}

// テストから detectDocker だけを読み込むときは実行しない
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main().catch((err) => {
  console.error("失敗:", err);
  process.exit(1);
});
