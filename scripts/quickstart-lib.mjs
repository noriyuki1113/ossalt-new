/**
 * 「すぐ試せる」の判定（2026-12-18追加）。ネットワークに依存しない部分だけを置く。
 *
 * リポジトリのファイル一覧と README から、次の3つを調べる。
 *   1) compose: 利用者向けの Docker Compose の設定ファイル（直下、または docker/・deploy/ など配布用のフォルダ）
 *   2) helm:    Helm チャート（charts/・helm/・deploy/ などの下の Chart.yaml があるフォルダ）
 *   3) steps:   README のコードブロックのうち、`docker compose up`・`docker run`・`helm install` を含むもの。
 *               README の文字列をそのまま抜き出す（OSSALT がコマンドを作ったり補ったりしない）。
 *
 * 起動手順として出すのは 3) だけ。1)・2) は「設定ファイルがある」という事実（ファイルへのリンク）として出す。
 * 推測のコマンド（例：Compose ファイルがあるから `docker compose up` で動くはず）は作らない。
 * 開発用・テスト用と分かるもの（見出しが「Development」「ソースからビルド」など、`docker build` を含む、
 * `-f docker-compose.dev.yml` を指定している）は数えない。
 *
 * fetch-github-api.mjs（毎日のデータ取得）と build-data.mjs（サイト用データの生成）の両方から使う。
 */

const EXCLUDE_DIR_RE =
  /^(tests?|testing|e2e|examples?|samples?|fixtures?|\.github|\.devcontainer|\.codesandbox|\.gitpod|\.circleci|\.gitlab|dev|dev-tools|qa|vendor|third[_-]?party|node_modules|docs?)$/i;
const EXCLUDE_FILE_RE = /[._-](dev|develop|development|test|tests|testing|ci|e2e|local|debug)([._-]|$)/i;
const COMPOSE_FILE_RE = /^(docker-)?compose(\.[\w-]+)?\.ya?ml$/i;
const COMPOSE_DIR_RE = /docker|container|deploy|devops|release|self-?host|hosting|install|compose/i;
const COMPOSE_MAX_DEPTH = 3;
const HELM_DIR_RE = /^(charts?|helm|helm-charts?|deploy(ments?)?|kubernetes|k8s|install(ation)?)$/i;
const HELM_MAX_DEPTH = 5;

export const QUICKSTART_KINDS = ["compose", "docker-run", "helm"];
export const QUICKSTART_MAX_LINES = 25;
export const QUICKSTART_MAX_LINE_LENGTH = 400;

/** 利用者向けの Compose ファイル（浅いもの・別名の付かないものを優先）。無ければ null */
export function findComposeFile(paths = []) {
  const hits = paths.filter((p) => {
    const parts = p.split("/");
    const name = parts[parts.length - 1];
    if (parts.length > COMPOSE_MAX_DEPTH) return false;
    if (!COMPOSE_FILE_RE.test(name) || EXCLUDE_FILE_RE.test(name)) return false;
    const dirs = parts.slice(0, -1);
    if (dirs.some((d) => EXCLUDE_DIR_RE.test(d))) return false;
    return dirs.length === 0 || dirs.some((d) => COMPOSE_DIR_RE.test(d));
  });
  if (!hits.length) return null;
  const variant = (p) => (/^(docker-)?compose\.ya?ml$/i.test(p.split("/").pop()) ? 0 : 1);
  hits.sort((a, b) => a.split("/").length - b.split("/").length || variant(a) - variant(b) || a.localeCompare(b));
  return hits[0];
}

/** Helm チャートのフォルダ（Chart.yaml のあるフォルダ。いちばん浅いもの）。無ければ null */
export function findHelmChart(paths = []) {
  const hits = paths.filter((p) => {
    const parts = p.split("/");
    if (parts[parts.length - 1] !== "Chart.yaml" || parts.length > HELM_MAX_DEPTH) return false;
    const dirs = parts.slice(0, -1);
    if (dirs.length === 0) return true; // リポジトリ自体がチャート
    if (dirs.some((d) => EXCLUDE_DIR_RE.test(d))) return false;
    // サブチャート（charts/x/charts/y）は親を代表にする
    return dirs.some((d) => HELM_DIR_RE.test(d));
  });
  if (!hits.length) return null;
  hits.sort((a, b) => a.split("/").length - b.split("/").length || a.localeCompare(b));
  const dir = hits[0].split("/").slice(0, -1).join("/");
  return dir || ".";
}

// 1行がそのコマンドで始まるか（行頭の「$ 」「sudo 」は許す）
const PREFIX = String.raw`^\s*(?:\$\s+)?(?:sudo\s+)?`;
const LINE_RE = {
  compose: new RegExp(`${PREFIX}docker(?:-compose|\\s+compose)\\b.*\\bup\\b`, "i"),
  "docker-run": new RegExp(`${PREFIX}docker\\s+(?:container\\s+)?run\\b`, "i"),
  helm: new RegExp(`${PREFIX}helm\\s+(?:install|upgrade\\s+(?:--install|-i)\\b)`, "i"),
};
// 手元でビルドするもの・パイプでスクリプトを実行するものは「すぐ試せる」の手順にしない
const REJECT_LINE_RE = /^\s*(?:\$\s+)?(?:sudo\s+)?docker\s+(?:image\s+)?build(?:x)?\b|\|\s*(?:sudo\s+)?(?:ba|z)?sh\b|\biex\b|Invoke-Expression/i;
// 見出しで、開発・テスト用や、初めて起動するとき以外（更新・移行・バックアップなど）の手順と分かるもの
const NOT_START_HEADING_RE =
  /develop|contribut|from source|\bbuild(?:ing)?\b|testing|\btests?\b|debug|dev ?container|local setup|updat|upgrad|migrat|backup|restor|uninstall|開発|ビルド|貢献|テスト|更新|アップデート|アップグレード|移行|バックアップ/i;
// 文字の向きを変える制御文字（表示とコピーした内容を食い違わせられる）と、改行・タブ以外の制御文字
const UNSAFE_CHARS_RE = /[\u0000-\u0008\u000B-\u001F\u007F\u200E\u200F\u202A-\u202E\u2066-\u2069]/;

function headingText(raw) {
  return raw
    .replace(/<[^>]*>/g, "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[*_`~#]/g, "")
    .replace(/:[a-z0-9_+-]+:/gi, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
}

/** Markdown のコードブロックを、直前の見出しと一緒に取り出す */
export function markdownCodeBlocks(md = "") {
  const lines = String(md).replace(/\r\n?/g, "\n").split("\n");
  const blocks = [];
  let heading = "";
  let open = null; // { fence, indent, lang, heading, lines }
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (open) {
      const close = line.match(/^(\s*)(`{3,}|~{3,})\s*$/);
      if (close && close[2][0] === open.fence[0] && close[2].length >= open.fence.length) {
        blocks.push({ lang: open.lang, heading: open.heading, lines: open.lines });
        open = null;
      } else {
        // フェンスの字下げ（リストの中など）の分だけ、各行の先頭の空白を外す
        open.lines.push(line.replace(new RegExp(`^ {0,${open.indent}}`), ""));
      }
      continue;
    }
    const start = line.match(/^(\s*)(`{3,}|~{3,})\s*([\w+-]*)/);
    if (start) {
      open = { fence: start[2], indent: start[1].length, lang: start[3].toLowerCase(), heading, lines: [] };
      continue;
    }
    const atx = line.match(/^\s{0,3}#{1,6}\s+(.*?)\s*#*\s*$/);
    if (atx) {
      heading = headingText(atx[1]);
      continue;
    }
    const html = line.match(/^\s*<h[1-6][^>]*>(.*?)<\/h[1-6]>/i);
    if (html) {
      heading = headingText(html[1]);
      continue;
    }
    // Setext 見出し（次の行が === か ---）
    if (line.trim() && i + 1 < lines.length && /^\s{0,3}(=+|-{2,})\s*$/.test(lines[i + 1]) && !/^\s*[-*>|]/.test(line)) {
      heading = headingText(line);
      i += 1;
    }
  }
  return blocks;
}

function kindOf(lines) {
  for (const kind of QUICKSTART_KINDS) {
    if (lines.some((l) => LINE_RE[kind].test(l))) return kind;
  }
  return null;
}

function usable(block) {
  const lines = block.lines.map((l) => l.replace(/\s+$/, ""));
  while (lines.length && !lines[0].trim()) lines.shift();
  while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
  if (!lines.length || lines.length > QUICKSTART_MAX_LINES) return null;
  if (lines.some((l) => l.length > QUICKSTART_MAX_LINE_LENGTH || UNSAFE_CHARS_RE.test(l))) return null;
  if (lines.some((l) => REJECT_LINE_RE.test(l))) return null;
  // `-f docker-compose.dev.yml` のように、開発用の Compose ファイルを指定しているもの
  const composeFiles = lines.join(" ").match(/(?:-f|--file)\s+(\S+)/g) ?? [];
  if (composeFiles.some((f) => EXCLUDE_FILE_RE.test(f.split(/\s+/).pop().split("/").pop()))) return null;
  if (block.heading && NOT_START_HEADING_RE.test(block.heading)) return null;
  return lines;
}

/**
 * README から起動手順のコードブロックを1つ選ぶ。
 * Docker Compose → docker run → Helm の順に優先し、同じ種類では README の先に書かれているものを選ぶ。
 * 戻り値: { kind, code, heading } または null
 */
export function extractReadmeSteps(readme = "") {
  const found = {};
  for (const block of markdownCodeBlocks(readme)) {
    const lines = usable(block);
    if (!lines) continue;
    const kind = kindOf(lines);
    if (kind && !found[kind]) found[kind] = { kind, code: lines.join("\n"), heading: block.heading || null };
  }
  for (const kind of QUICKSTART_KINDS) if (found[kind]) return found[kind];
  return null;
}

/**
 * まとめて判定する。readmePath は README のリポジトリ内のパス（リンク用）。
 * 戻り値: { compose, helm, steps, readme_path }。何も見つからなければ各項目が null
 */
export function detectQuickstart({ paths = [], readme = "", readmePath = null } = {}) {
  const steps = readme ? extractReadmeSteps(readme) : null;
  return {
    compose: findComposeFile(paths),
    helm: findHelmChart(paths),
    steps,
    readme_path: steps && readmePath ? readmePath : null,
  };
}

const SAFE_PATH_RE = /^[\w.\-/@+]+$/;
const safePath = (p) => (typeof p === "string" && p.length <= 200 && SAFE_PATH_RE.test(p) && !p.split("/").includes("..") ? p : null);

/**
 * サイトに出す形に整える（build-data.mjs）。形のそろわないものは捨てる。
 * 「すぐ試せる」が1つも無ければ null。
 * methods: 見つかった方法（compose / docker-run / helm）。README の手順の種類と、設定ファイルの有無の両方から
 */
export function sanitizeQuickstart(q, checkedAt) {
  if (!q || typeof q !== "object") return null;
  const compose = safePath(q.compose);
  const helm = safePath(q.helm);
  let steps = null;
  const s = q.steps;
  if (
    s &&
    QUICKSTART_KINDS.includes(s.kind) &&
    typeof s.code === "string" &&
    s.code.trim() &&
    s.code.split("\n").length <= QUICKSTART_MAX_LINES &&
    !s.code.split("\n").some((l) => l.length > QUICKSTART_MAX_LINE_LENGTH || UNSAFE_CHARS_RE.test(l))
  ) {
    steps = {
      kind: s.kind,
      code: s.code,
      heading: typeof s.heading === "string" && s.heading.trim() ? s.heading.trim().slice(0, 80) : null,
      readme_path: safePath(q.readme_path) ?? "README.md",
    };
  }
  const methods = QUICKSTART_KINDS.filter(
    (k) => steps?.kind === k || (k === "compose" && compose) || (k === "helm" && helm),
  );
  if (!methods.length) return null;
  return {
    methods,
    compose_path: compose,
    helm_path: helm,
    steps,
    checked_at: typeof checkedAt === "string" ? checkedAt : null,
  };
}
