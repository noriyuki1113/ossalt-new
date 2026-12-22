#!/usr/bin/env node
/**
 * 画面の日本語の翻訳率を測り、data-source/ja-coverage.json に書く（毎日のデータ更新で動く）。
 * 数え方は scripts/ja-coverage-lib.mjs。
 *
 *   node scripts/measure-ja-coverage.mjs [--only id,id] [--limit 60] [--all]
 *
 * 対象は、日本語の画面があると確認できていて、アーカイブされていないツール。
 * 翻訳率は急には変わらないため、前回から RECHECK_DAYS 日たったものだけを、1回に --limit 件まで測り直す。
 * GitHub API は1ツール1回（ファイルの一覧）。翻訳ファイルの本文は raw.githubusercontent.com から読む。
 * 取得に失敗したときは、前回の結果を残す。
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { COVERAGE_VERSION, measure } from "./ja-coverage-lib.mjs";
import { listJapaneseUiFiles } from "./japanese-lib.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "data-source", "ja-coverage.json");
const RECHECK_DAYS = 30;
const TOKEN = process.env.GITHUB_TOKEN || "";
/** 翻訳ファイルが、自動判定で除くフォルダ（node_modules など）の中にあるツール */
const SUBDIR = {
  "node-red": "packages/node_modules/@node-red/editor-client/",
  // リポジトリ全体では一覧が途中で切れるため、画面のフォルダだけを見る
  twenty: "packages/twenty-front/",
};
/** 画面の翻訳ではないファイル（ファイルの中身を確認したもの） */
const IGNORE = { "stirling-pdf": /\/heuristic\// };
/** 英語の原文が、離れたフォルダにあるもの */
const SOURCE = { navidrome: { "resources/i18n/ja.json": "ui/src/i18n/en.json" } };
/** 新旧の画面の翻訳が並んでいる・導入プログラムの移行用のデータしか無いなど、率を出すと誤解になるもの */
const AMBIGUOUS = new Set(["invokeai", "orangehrm"]);

const argv = process.argv.slice(2);
const flag = (n) => (argv.includes(n) ? argv[argv.indexOf(n) + 1] : null);
const only = flag("--only")?.split(",");
const all = argv.includes("--all");
const limit = all || only ? Infinity : Number(flag("--limit")) || 60;

async function get(url, headers = {}) {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": "ossalt.jp-data-pipeline", ...headers }, signal: AbortSignal.timeout(20000) });
      if (res.ok) return await res.text();
      if (res.status === 404) return null;
    } catch {
      // 接続の失敗は、下で待ってからやり直す
    }
    await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
  }
  return null;
}

const DEBUG = {};
async function measureTool(tool) {
  const slug = /^https:\/\/github\.com\/([^/]+\/[^/?#]+)/.exec(tool.github_url)?.[1].replace(/\.git$/, "");
  if (AMBIGUOUS.has(tool.id)) return { status: "unmeasured", reason: "ambiguous" };
  if (!slug) return { status: "unmeasured", reason: "no-ja-file" };
  const root = SUBDIR[tool.id] ?? "";
  const ref = encodeURIComponent(root ? `HEAD:${root.slice(0, -1)}` : "HEAD");
  const body = await get(`https://api.github.com/repos/${slug}/git/trees/${ref}?recursive=1`, {
    Accept: "application/vnd.github+json",
    ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
  });
  if (!body) return { status: "unmeasured", reason: "fetch-failed" };
  const tree = JSON.parse(body);
  if (tree.truncated) return { status: "unmeasured", reason: "too-large" };
  const blobs = tree.tree.filter((e) => e.type === "blob" && !IGNORE[tool.id]?.test(e.path));
  const paths = blobs.map((e) => e.path);
  const sizes = new Map(blobs.map((e) => [e.path, e.size ?? 0]));
  const read = (p) => get(`https://raw.githubusercontent.com/${slug}/HEAD/${(root + p).split("/").map(encodeURIComponent).join("/")}`);
  const debug = process.env.JA_DEBUG ? {} : undefined;
  const listed = new Set(listJapaneseUiFiles(paths));
  const r = await measure({ paths, jaFiles: listJapaneseUiFiles(paths), read, sizes, debug, sources: SOURCE[tool.id] });
  if (debug) { debug.ja = listJapaneseUiFiles(paths).length; debug.other = paths.filter((p) => /(^|[\/._-])ja([-_]jp)?([\/._-])/i.test(p) && !listed.has(p)).slice(0, 8); debug.samples = debug.samples?.sort((a, b) => b[2] - b[3] - a[2] + a[3]).slice(0, 4); DEBUG[tool.id] = { ...r, ...debug }; }
  return r.main ? { ...r, main: root + r.main } : r;
}

const raw = JSON.parse(fs.readFileSync(path.join(ROOT, "public", "data", "tools.json"), "utf8"));
const tools = Array.isArray(raw) ? raw : raw.tools;
const saved = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, "utf8")) : {};
const eligible = tools.filter((t) => t.ja_ui === true && !t.github_archived);
const isDue = (t) => {
  const s = saved[t.id];
  return !s || s.version !== COVERAGE_VERSION || s.reason === "fetch-failed" || Date.now() - Date.parse(s.checked_at) > RECHECK_DAYS * 86400e3;
};
const queue = eligible.filter((t) => (only ? only.includes(t.id) : all || isDue(t))).slice(0, limit);
console.log(`対象 ${eligible.length}件のうち ${queue.length}件を計測`);

async function worker() {
  for (let tool = queue.shift(); tool; tool = queue.shift()) {
    let r;
    try {
      r = await measureTool(tool);
    } catch (e) {
      console.warn(`  ${tool.id}: ${e.message}`);
      r = { status: "unmeasured", reason: "fetch-failed" };
    }
    if (r.reason === "fetch-failed" && saved[tool.id]?.status === "measured") continue;
    saved[tool.id] = { ...r, checked_at: new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10), version: COVERAGE_VERSION };
    console.log(`  ${tool.id}: ${r.status === "measured" ? `${((r.translated / r.total) * 100).toFixed(1)}%（${r.translated}/${r.total}） ${r.main}` : `未計測 ${r.reason}`}`);
  }
}
await Promise.all(Array.from({ length: 12 }, worker));

// 1ツール1行で書く（差分を読みやすくするため）。対象から外れたツールは消す
const keep = new Set(eligible.map((t) => t.id));
const lines = Object.keys(saved).filter((id) => keep.has(id)).sort().map((id) => `${JSON.stringify(id)}:${JSON.stringify(saved[id])}`);
fs.writeFileSync(OUT, `{\n${lines.join(",\n")}\n}\n`);
if (process.env.JA_DEBUG) fs.writeFileSync(process.env.JA_DEBUG, JSON.stringify(DEBUG));
