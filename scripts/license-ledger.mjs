/**
 * 全掲載製品のライセンス点検。手動で実行する（定期実行しない・AIを使わない・掲載データを変更しない）。
 *   node scripts/license-ledger.mjs collect <作業フォルダー>          公式リポジトリのライセンス文書を集める
 *   node scripts/license-ledger.mjs write <作業フォルダー> <YYYY-MM-DD>  docs/audits/ に台帳を書き出す
 * 目視の判断は docs/audits/license-ledger-<日付>.findings.json に置く。引用が原文に無ければ失敗する。
 */
import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { pathToFileURL } from "node:url";
import { assess, buildLedger, pickLicenseFiles, toCsv, toMarkdown } from "./license-ledger-lib.mjs";

const run = promisify(execFile);
const ROOT = path.resolve(import.meta.dirname, "..");
const loadTools = () => JSON.parse(fs.readFileSync(path.join(ROOT, "public/data/tools.json"), "utf8"));
const git = (args) => run("git", args, { maxBuffer: 2 ** 29, timeout: 150_000, env: { ...process.env, GIT_TERMINAL_PROMPT: "0" } });

/** 取得できないときは例外にする。404だけは「無い」として null を返す */
async function raw(repo, sha, file) {
  const url = `https://raw.githubusercontent.com/${repo}/${sha}/${file.split("/").map(encodeURIComponent).join("/")}`;
  for (let i = 0; ; i += 1) {
    try {
      const { stdout } = await run("curl", ["-sS", "--max-time", "30", "-w", "\n%{http_code}", url], { maxBuffer: 2 ** 26 });
      const cut = stdout.lastIndexOf("\n");
      const code = stdout.slice(cut + 1);
      if (code === "200") return stdout.slice(0, cut);
      if (code === "404") return null;
      throw new Error(`HTTP ${code}: ${file}`);
    } catch (e) {
      if (i >= 2) throw e;
      await new Promise((r) => setTimeout(r, 2000 * (i + 1)));
    }
  }
}

async function collectOne(tool, dir) {
  const out = path.join(dir, "data", `${tool.id}.json`);
  if (fs.existsSync(out) && !JSON.parse(fs.readFileSync(out, "utf8")).error) return;
  const result = { id: tool.id };
  const clone = path.join(dir, "git", tool.id);
  try {
    const m = /^https:\/\/github\.com\/([\w.-]+\/[\w.-]+?)(?:\.git)?\/?$/.exec(tool.github_url ?? "");
    if (!m) throw new Error("GitHubのリポジトリURLではない");
    result.repo = m[1];
    fs.rmSync(clone, { recursive: true, force: true });
    await git(["clone", "-q", "--depth", "1", "--filter=blob:none", "--no-checkout", `https://github.com/${result.repo}`, clone]);
    result.sha = (await git(["-C", clone, "rev-parse", "HEAD"])).stdout.trim();
    const files = (await git(["-C", clone, "ls-tree", "-r", "--name-only", "-z", "HEAD"])).stdout.split("\0").filter(Boolean);
    Object.assign(result, pickLicenseFiles(files), { text: {} });
    const wanted = [...result.root, ...result.nestedOwn];
    await Promise.all(Array.from({ length: 4 }, async () => {
      while (wanted.length) {
        const f = wanted.shift();
        result.text[f] = (await raw(result.repo, result.sha, f))?.slice(0, 120_000) ?? null;
      }
    }));
    result.readmeText = result.readme ? (await raw(result.repo, result.sha, result.readme))?.slice(0, 300_000) ?? null : null;
  } catch (e) {
    result.error = String(e.stderr || e.message).slice(0, 300);
  }
  fs.rmSync(clone, { recursive: true, force: true });
  fs.writeFileSync(out, JSON.stringify(result));
}

async function collect(dir) {
  for (const d of ["data", "git"]) fs.mkdirSync(path.join(dir, d), { recursive: true });
  const queue = loadTools();
  await Promise.all(Array.from({ length: 8 }, async () => {
    while (queue.length) await collectOne(queue.shift(), dir);
  }));
}

function write(dir, date) {
  const base = path.join(ROOT, "docs/audits", `license-ledger-${date}`);
  const findings = JSON.parse(fs.readFileSync(`${base}.findings.json`, "utf8"));
  const items = loadTools().map((tool) => {
    const found = JSON.parse(fs.readFileSync(path.join(dir, "data", `${tool.id}.json`), "utf8"));
    return { tool, found, machine: assess({ license: tool.license }, found) };
  });
  const rows = buildLedger(items, findings);
  fs.writeFileSync(`${base}.csv`, toCsv(rows, date));
  fs.writeFileSync(`${base}.md`, toMarkdown(rows, date));
  const count = Object.groupBy(rows, (r) => r.status);
  for (const [k, v] of Object.entries(count)) console.log(k, v.length);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [, , command, dir, date] = process.argv;
  if (command === "collect" && dir) await collect(path.resolve(dir));
  else if (command === "write" && dir && /^\d{4}-\d{2}-\d{2}$/.test(date ?? "")) write(path.resolve(dir), date);
  else {
    console.error("使い方: license-ledger.mjs collect <作業フォルダー> | write <作業フォルダー> <YYYY-MM-DD>");
    process.exitCode = 1;
  }
}
