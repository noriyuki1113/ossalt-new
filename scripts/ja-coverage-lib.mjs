/**
 * 画面の日本語の翻訳率（ネットワークに依存しない部分）。
 *
 * リポジトリの翻訳ファイルを読み、英語の原文1つずつについて、日本語の訳が入っているかを数える。
 *   翻訳率 = 日本語の訳が入っている文の数 ÷ 英語の原文の数
 *
 * 数え方：
 * - 訳に日本語の文字（ひらがな・カタカナ・漢字）が入っているものだけを「訳あり」とする。
 *   英語のままの文・空の文・訳が無い文は「訳なし」。製品名など訳す必要のない語も「訳なし」になるため、
 *   実際の印象より少し低く出ることがある（どのツールも同じ数え方）
 * - 翻訳者の確認待ち（gettext の fuzzy、Qt の unfinished、XLIFF の needs-translation 等）は「訳なし」
 * - 英字2文字以上の語を含まない原文（記号・数字・変数だけ）は数えない
 * - 英語だけにある単数形（_one など）は、日本語に無くて当然なので数えない
 * - 英語の原文と突き合わせられないときは、率を出さず「未計測」とし、理由を残す（推測で埋めない）
 *
 * 取得したファイルは文字として読むだけで、実行しない（JavaScript・PHP も自前で字句を読む）。
 */
import yaml from "js-yaml";
import { listJapaneseUiFiles } from "./japanese-lib.mjs";

export const COVERAGE_VERSION = 1;
/** これより原文が少ないものは、画面全体の翻訳とは言えないため率を出さない */
export const MIN_STRINGS = 200;
/** 1ツールで読む翻訳ファイルの上限 */
export const MAX_FILES = 600;

export const UNMEASURED_REASONS = {
  "no-ja-file": "日本語の翻訳ファイルが見つからない",
  "no-source": "突き合わせる英語の原文が見つからない",
  "ambiguous": "どの翻訳ファイルが今の画面のものか、判断できない",
  "unsupported": "翻訳ファイルの形式に対応していない",
  "too-few": "翻訳ファイルの文が少なく、画面全体の翻訳か判断できない",
  "partial": "日本語の翻訳ファイルが、画面の一部の分しか見つからない",
  "too-large": "リポジトリが大きく、ファイルの一覧をすべて取得できない",
  "fetch-failed": "翻訳ファイルを取得できなかった",
};

const JA_CHARS = /[\u3041-\u309f\u30a1-\u30fa\u30fc-\u30ff\u3400-\u9fff]/;
export const hasJapaneseText = (s) => typeof s === "string" && JA_CHARS.test(s);

/** 変数・タグ・URLを除いても、英字の語が残る文か */
export function isTranslatable(s) {
  if (typeof s !== "string") return false;
  const text = s
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/\$?\{\{?[^{}]*\}\}?|%\(\w+\)[sd]|%\d*\$?[sdif@]|&\w+;|:\w+(?=\W|$)/g, " ");
  return /[A-Za-z]{2}/.test(text);
}

/* ---------------------------------------------------------------- *
 * ファイルの組み合わせ
 * ---------------------------------------------------------------- */

const JA_TOKEN = /(^|[._-])(ja[-_]jp|ja|jp|jpn[-_]jp)(?=$|[._-])/i;
const EN_TOKENS = ["en", "en-US", "en_US", "en-us", "en_us", "en-GB", "en_GB", "en-gb", "en_gb", "en_EN", "eng"];
const EN_TOKEN = /(^|[._-])(en[-_](us|gb|en)|en)(?=$|[._-])/i;
/** 自分の中に原文と訳の両方を持つ形式 */
const SELF_CONTAINED = /\.(po|xlf|xliff)$/i;

export function isSelfContained(path, content = "") {
  return SELF_CONTAINED.test(path) || (/\.ts$/i.test(path) && /<TS[\s>]/.test(content.slice(0, 2000)));
}

/** 日本語のファイルに対応する、英語の原文のファイルを探す。無ければ null */
export function findSource(jaPath, pathSet) {
  const parts = jaPath.split("/");
  const at = parts.map((p, i) => (JA_TOKEN.test(p) && (i === parts.length - 1 || /^(values-)?(ja|jp|ja[-_]jp)$/i.test(p)) ? i : -1)).filter((i) => i >= 0);
  if (!at.length) return null;
  const swap = (fn) => parts.map((p, i) => (at.includes(i) ? fn(p, i === parts.length - 1) : p)).join("/");
  const candidates = EN_TOKENS.map((en) => swap((p) => p.replace(JA_TOKEN, (_, pre) => pre + en)));
  // 言語名の付かないファイルが原文のもの（messages.properties・values/strings.xml・main.json など）
  candidates.push(swap((p, isFile) => (isFile ? p.replace(/[._-](ja[-_]jp|ja)(?=\.)/i, "") : p.replace(/^values-.+$/i, "values"))));
  for (const base of ["main", "source", "default", "template"]) candidates.push(swap((p) => p.replace(JA_TOKEN, (_, pre) => pre + base)));
  // 翻訳だけを crowdin/ に分けているもの（config/locales/crowdin/ja.yml ↔ config/locales/en.yml）
  if (parts.includes("crowdin")) candidates.push(...candidates.map((c) => c.replace(/(^|\/)crowdin\//, "$1")));
  return candidates.find((c) => c !== jaPath && pathSet.has(c)) ?? null;
}

/**
 * 読むファイルの組を作る。フォルダごとに言語を分けているとき（locales/ja/common.json ↔ locales/en/common.json）は、
 * 英語のフォルダの残りのファイルも加える。日本語のファイルがまだ無ければ ja: null（すべて訳なし）とする。
 */
export function planPairs(jaFiles, paths) {
  const set = new Set(paths);
  // 同じ翻訳を .js と .json の両方で置いているもの（Nextcloud のアプリなど）は、.json だけを数える
  const files = jaFiles.filter((p) => !/\.mo$/i.test(p) && !(/\.js$/i.test(p) && jaFiles.includes(p.replace(/\.js$/i, ".json"))));
  const pairs = [];
  const enDirs = new Map();
  const add = (ja, en) => {
    if (pairs.some((p) => (ja && p.ja === ja) || (en && p.en === en))) return;
    pairs.push({ ja, en });
  };
  for (const ja of files) {
    const en = SELF_CONTAINED.test(ja) ? null : findSource(ja, set);
    add(ja, en);
    if (!en) continue;
    const a = ja.split("/");
    const b = en.split("/");
    const i = a.findIndex((p, k) => p !== b[k]);
    if (a.length === b.length && i < a.length - 1) {
      enDirs.set(b.slice(0, i + 1).join("/") + "/", { jaDir: a.slice(0, i + 1).join("/") + "/", ext: ja.slice(ja.lastIndexOf(".")).toLowerCase() });
    }
  }
  for (const p of enDirs.size ? paths : []) {
    for (const [dir, { jaDir, ext }] of enDirs) {
      if (!p.startsWith(dir) || !p.toLowerCase().endsWith(ext)) continue;
      const ja = jaDir + p.slice(dir.length).replace(EN_TOKEN, "$1ja");
      const same = jaDir + p.slice(dir.length);
      add(set.has(same) ? same : set.has(ja) ? ja : null, p);
      break;
    }
  }
  return pairs;
}

/**
 * 日本語版の無い、英語の翻訳ファイル。本体の画面の翻訳が別のファイル名・別の場所にあって
 * 見つけられていないこと（一部だけの率を、全体の率として出してしまうこと）に気づくために使う
 */
export function unpairedSources(paths, pairs) {
  // 言語の部分をそろえて比べる（en-US と突き合わせた文の en-GB 版などは、日本語版が無いものに数えない）
  const norm = (p) => p.split("/").map((x) => x.replace(EN_TOKEN, "$1ja")).join("/");
  const paired = new Set(pairs.flatMap((p) => (p.en ? [norm(p.en)] : [])));
  const swapped = new Map();
  for (const p of paths) {
    const ja = norm(p);
    if (ja !== p && !paired.has(ja) && !/emoji/i.test(p)) swapped.set(ja, p);
  }
  return listJapaneseUiFiles([...swapped.keys()])
    .map((j) => swapped.get(j))
    .filter((p) => /\.(json|ya?ml|ts|js|mjs|php|properties|ini|toml|ftl|resx|arb)$/i.test(p));
}

/* ---------------------------------------------------------------- *
 * 形式ごとの読み取り：キー → 文
 * ---------------------------------------------------------------- */

const SEP = "\u0001";

function flatten(value, prefix = "", out = new Map()) {
  // [{ id: "a.b", translation: "…" }] の形（go-i18n）は、並び順でなく id で突き合わせる
  if (Array.isArray(value) && value.length && value.every((v) => v && typeof v === "object" && typeof v.id === "string" && "translation" in v)) {
    for (const v of value) flatten(v.translation, prefix ? prefix + SEP + v.id : v.id, out);
    return out;
  }
  // { defaultMessage: "…", description: "…" }・{ message: "…", description: "…" } は、文と翻訳者への説明の組
  if (value && typeof value === "object") {
    if (typeof value.defaultMessage === "string") value = value.defaultMessage;
    else if (typeof value.message === "string" && Object.keys(value).every((k) => ["message", "description", "placeholders"].includes(k))) value = value.message;
  }
  if (typeof value === "string") out.set(prefix, value);
  else if (value && typeof value === "object") for (const [k, v] of Object.entries(value)) if (k !== "@metadata") flatten(v, prefix ? prefix + SEP + k : k, out);
  return out;
}

const unescapeC = (s) =>
  s.replace(/\\(u\{([0-9a-f]+)\}|u([0-9a-f]{4})|x([0-9a-f]{2})|[\s\S])/gi, (_, c, a, b, d) => {
    const hex = a ?? b ?? d;
    if (hex) return parseInt(hex, 16) <= 0x10ffff ? String.fromCodePoint(parseInt(hex, 16)) : "";
    return { n: "\n", t: "\t", r: "\r" }[c] ?? (c === "\n" ? "" : c);
  });

const unescapeXml = (s) =>
  s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(Math.min(parseInt(h, 16), 0x10ffff)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Math.min(Number(d), 0x10ffff)))
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");

/** JavaScript・TypeScript・PHP の、入れ子の連想配列（{ a: "…" }・['a' => '…']・$lang['a'] = '…'）を読む */
export function parseLiterals(src) {
  const tokens = [];
  const re = /\/\*[\s\S]*?\*\/|\/\/[^\n]*|#[^\n]*|"(?:[^"\\]|\\[\s\S])*"|'(?:[^'\\]|\\[\s\S])*'|`(?:[^`\\]|\\[\s\S])*`|=>|[$\w]+|[^\s]/g;
  for (const [t] of src.matchAll(re)) {
    if (/^(\/\*|\/\/|#)/.test(t)) continue;
    tokens.push(/^["'`]/.test(t) && t.length > 1 ? { s: unescapeC(t.slice(1, -1)) } : { p: t });
  }
  const out = new Map();
  const stack = [];
  let key = null;
  let assigned = null; // $lang['key'] = の key
  let index = 0;
  let last = null; // 直前に入れた文のキー（文字列の連結用）
  const pathOf = (k) => [...stack.map((f) => f.key), k].join(SEP);
  for (let i = 0; i < tokens.length; i += 1) {
    const t = tokens[i];
    const next = tokens[i + 1]?.p;
    if (t.p === "{" || t.p === "[" || t.p === "(") {
      // 一番外側は、前に import が何行あっても同じキーになるよう 0 にする
      stack.push({ key: key ?? assigned ?? (stack.length ? String(index) : "0"), index });
      key = null;
      assigned = null;
      index = 0;
      last = null;
    } else if (t.p === "}" || t.p === "]" || t.p === ")") {
      const f = stack.pop();
      index = (f?.index ?? 0) + 1;
      key = null;
      last = null;
      if (t.p === "]" && next === "=" && tokens[i - 1]?.s !== undefined) assigned = tokens[i - 1].s;
    } else if (t.p === "=") {
      // const ja: typeof en = {…} の型の部分は、キーではない
      key = null;
    } else if (t.p === "," || t.p === ";") {
      index += 1;
      key = null;
      last = null;
      if (t.p === ";") assigned = null;
    } else if ((next === ":" || next === "=>") && (t.s !== undefined || /^[$\w]+$/.test(t.p))) {
      key = t.s ?? t.p;
      i += 1;
      last = null;
    } else if (t.s !== undefined) {
      if (last !== null && (tokens[i - 1]?.p === "+" || tokens[i - 1]?.p === ".")) out.set(last, out.get(last) + t.s);
      else if ((stack.length || assigned !== null) && (next !== "]" || tokens[i + 2]?.p !== "=")) {
        last = pathOf(key ?? assigned ?? String(index));
        out.set(last, t.s);
      }
    }
  }
  return out;
}

function parseKeyValue(src, { comment, sep, unquote }) {
  const out = new Map();
  let section = "";
  const lines = src.replace(/\r/g, "").split("\n");
  for (let i = 0; i < lines.length; i += 1) {
    let line = lines[i];
    if (!line.trim() || comment.test(line.trim())) continue;
    const sec = /^\s*\[+([^\]]+)\]+\s*$/.exec(line);
    if (sec) {
      section = sec[1] + SEP;
      continue;
    }
    while (/(^|[^\\])(\\\\)*\\$/.test(line) && i + 1 < lines.length) line = line.slice(0, -1) + lines[(i += 1)].trimStart();
    const m = sep.exec(line);
    if (!m) continue;
    const k = line.slice(0, m.index).trim().replace(/^(["'])(.*)\1$/, "$2");
    let v = line.slice(m.index + m[0].length).trim();
    if (unquote) {
      const triple = /^("""|''')/.exec(v)?.[1];
      if (triple) {
        v = v.slice(3);
        while (!v.includes(triple) && i + 1 < lines.length) v += "\n" + lines[(i += 1)];
        v = v.split(triple)[0];
      } else v = v.replace(/^(["'])([\s\S]*)\1\s*(#.*)?$/, "$2");
    }
    if (k) out.set(section + k, unescapeC(v));
  }
  return out;
}

function parseFluent(src) {
  const out = new Map();
  let id = null;
  for (const line of src.replace(/\r/g, "").split("\n")) {
    if (/^#/.test(line)) continue;
    const m = /^(-?[a-zA-Z][\w-]*)\s*=\s*(.*)$/.exec(line);
    const attr = /^\s+\.([\w-]+)\s*=\s*(.*)$/.exec(line);
    if (m) out.set((id = m[1]), m[2]);
    else if (attr && id) out.set((id = `${id.split(SEP)[0]}${SEP}${attr[1]}`), attr[2]);
    else if (/^\s+\S/.test(line) && id) out.set(id, `${out.get(id)} ${line.trim()}`.trim());
    else if (line.trim()) id = null;
  }
  return out;
}

function parseXmlResource(src) {
  const out = new Map();
  const body = src.replace(/<!--[\s\S]*?-->/g, "");
  for (const m of body.matchAll(/<data\s+name="([^"]+)"[^>]*>[\s\S]*?<value>([\s\S]*?)<\/value>/g)) out.set(m[1], unescapeXml(m[2]));
  for (const m of body.matchAll(/<string\s+([^>]*)>([\s\S]*?)<\/string>/g)) {
    const name = /name="([^"]+)"/.exec(m[1])?.[1];
    if (name && !/translatable="false"/.test(m[1])) out.set(name, unescapeXml(m[2]));
  }
  return out;
}

/** 言語コードだけの一番外側（Rails の「ja:」など）を外す */
function stripLocaleRoot(obj) {
  const keys = obj && typeof obj === "object" ? Object.keys(obj) : [];
  return keys.length === 1 && /^(ja|jp|en|ja[-_]jp|en[-_](us|gb))$/i.test(keys[0]) && obj[keys[0]] && typeof obj[keys[0]] === "object" ? obj[keys[0]] : obj;
}

/** キー → 文 の Map。対応していない形式は null。壊れたファイルは例外 */
export function parseMessages(path, content) {
  const src = content.replace(/^\uFEFF/, "");
  const ext = path.slice(path.lastIndexOf(".") + 1).toLowerCase();
  switch (ext) {
    case "json":
      try {
        return flatten(stripLocaleRoot(JSON.parse(src)));
      } catch {
        return parseLiterals(src); // コメントや末尾のカンマがある JSON
      }
    case "yml":
    case "yaml":
      return flatten(stripLocaleRoot(yaml.safeLoad(src, { json: true })));
    case "js":
    case "mjs":
    case "ts":
    case "php":
    case "inc":
      return parseLiterals(src);
    case "properties":
      return parseKeyValue(src, { comment: /^[#!]/, sep: /(?<!\\)\s*[=:]\s*|(?<=\S)\s+(?=\S)/, unquote: false });
    case "ini":
    case "lang":
      return parseKeyValue(src, { comment: /^[;#]/, sep: /=/, unquote: true });
    case "toml":
      return parseKeyValue(src, { comment: /^#/, sep: /=/, unquote: true });
    case "ftl":
      return parseFluent(src);
    case "resx":
    case "xml":
      return parseXmlResource(src);
    case "arb":
      return new Map([...flatten(JSON.parse(src))].filter(([k]) => !k.startsWith("@")));
    default:
      return null;
  }
}

/** 原文と訳の両方を持つ形式を、{ source, target }（target は確認待ちなら空）の一覧にする */
export function parseBilingual(path, content) {
  const src = content.replace(/^\uFEFF/, "").replace(/\r/g, "");
  if (/\.po$/i.test(path)) {
    const units = [];
    for (const block of src.split(/\n\s*\n/)) {
      const lines = block.split("\n");
      if (lines.every((l) => l.startsWith("#") || !l.trim())) continue;
      const fuzzy = lines.some((l) => /^#,.*\bfuzzy\b/.test(l));
      const fields = {};
      let cur = null;
      for (const l of lines) {
        if (l.startsWith("#")) continue;
        const m = /^(msgctxt|msgid_plural|msgid|msgstr)(?:\[\d+\])?\s+"(.*)"\s*$/.exec(l);
        const c = /^\s*"(.*)"\s*$/.exec(l);
        if (m) fields[(cur = m[1])] = (fields[cur] ?? "") + unescapeC(m[2]);
        else if (c && cur) fields[cur] += unescapeC(c[1]);
      }
      // msgid がキー（英語の文でない）で運用しているものは、呼び出し側で source を見て除かれる
      if (fields.msgid) units.push({ source: fields.msgid, target: fuzzy ? "" : fields.msgstr ?? "" });
    }
    return units;
  }
  if (/\.(xlf|xliff)$/i.test(path)) {
    return [...src.matchAll(/<(trans-unit|segment)\b([^>]*)>([\s\S]*?)<\/\1>/g)]
      .filter((m) => !/translate="no"/.test(m[2]))
      .map((m) => {
        const t = /<target\b([^>]*)>([\s\S]*?)<\/target>/.exec(m[3]);
        const pending = t && /state="(needs-translation|new|initial)"/.test(t[1] + m[2]);
        return { source: unescapeXml(/<source\b[^>]*>([\s\S]*?)<\/source>/.exec(m[3])?.[1] ?? ""), target: t && !pending ? unescapeXml(t[2]) : "" };
      });
  }
  return [...src.matchAll(/<message\b[^>]*>([\s\S]*?)<\/message>/g)]
    .filter((m) => !/<translation[^>]*type="(vanished|obsolete)"/.test(m[1]))
    .map((m) => {
      const t = /<translation\b([^>]*)>([\s\S]*?)<\/translation>/.exec(m[1]);
      return {
        source: unescapeXml(/<source>([\s\S]*?)<\/source>/.exec(m[1])?.[1] ?? ""),
        target: t && !/type="unfinished"/.test(t[1]) ? unescapeXml(t[2]) : "",
      };
    });
}

/* ---------------------------------------------------------------- *
 * 数える
 * ---------------------------------------------------------------- */

/** 英語だけにある単数形・複数形のキー（日本語の other に当たるものが別にある）か */
function isPluralVariant(key, en) {
  const m = /^(.*?)([_.\u0001])(zero|one|two|few|many)$/i.exec(key);
  if (m) return en.has(`${m[1]}${m[2]}other`);
  // Nextcloud の複数形（"_%n file_::_%n files_": ["…", "…"]）。日本語は1つだけ
  if (/::_.*_\u00011$/.test(key)) return true;
  return /_plural$/.test(key) && en.has(key.replace(/_plural$/, ""));
}

export function countPair(en, ja) {
  let total = 0;
  let translated = 0;
  for (const [k, source] of en) {
    if (!isTranslatable(source)) continue;
    const target = ja?.get(k);
    if (target === undefined && isPluralVariant(k, en)) continue;
    total += 1;
    if (hasJapaneseText(target)) translated += 1;
  }
  return { total, translated };
}

export function countUnits(units) {
  let total = 0;
  let translated = 0;
  for (const u of units) {
    if (!isTranslatable(u.source)) continue;
    total += 1;
    if (hasJapaneseText(u.target)) translated += 1;
  }
  return { total, translated };
}

/**
 * 1ツール分を測る。read(path) はファイルの本文（文字列）を返し、取得できなければ null。
 * 戻り値: { status: "measured", total, translated, main, files } か { status: "unmeasured", reason }
 *   main は、文の数が最も多かった日本語のファイル（根拠としてリンクする）
 */
export async function measure({ paths, jaFiles, read, sizes, debug, sources = {} }) {
  if (!jaFiles.length) return { status: "unmeasured", reason: "no-ja-file" };
  const pairs = planPairs(jaFiles, paths).map((p) => (p.en ? p : { ...p, en: sources[p.ja] ?? null }));
  if (!pairs.length) return { status: "unmeasured", reason: "unsupported" };
  if (pairs.length > MAX_FILES) return { status: "unmeasured", reason: "too-large" };

  // 日本語版の無い英語のファイルのほうが大きいときは、測れているのは画面の一部
  if (sizes) {
    const bytes = (list) => list.reduce((n, p) => n + (sizes.get(p) ?? 0), 0);
    const unpaired = unpairedSources(paths, pairs);
    if (debug) debug.unpaired = unpaired.map((p) => [p, sizes.get(p)]).sort((a, b) => b[1] - a[1]).slice(0, 6);
    if (bytes(unpaired) > bytes(pairs.map((p) => p.en ?? p.ja))) {
      if (debug) debug.partial = true;
      else return { status: "unmeasured", reason: "partial" };
    }
  }

  let total = 0;
  let translated = 0;
  let files = 0;
  let main = null;
  let unsupported = 0;
  let noSource = 0;
  const parse = (p, c) => {
    try {
      return parseMessages(p, c);
    } catch {
      return null;
    }
  };
  for (const { ja, en } of pairs) {
    const jaText = ja ? await read(ja) : null;
    if (ja && jaText == null) return { status: "unmeasured", reason: "fetch-failed" };
    let c;
    if (ja && isSelfContained(ja, jaText)) c = countUnits(parseBilingual(ja, jaText));
    else if (!en) {
      noSource += 1;
      continue;
    } else {
      const enText = await read(en);
      if (enText == null) return { status: "unmeasured", reason: "fetch-failed" };
      const enMap = parse(en, enText);
      const jaMap = ja ? parse(ja, jaText) : null;
      if (!enMap || (ja && !jaMap)) {
        unsupported += 1;
        continue;
      }
      c = countPair(enMap, jaMap);
      if (debug) (debug.samples ??= []).push([ja, en, c.total, c.translated, [...enMap].filter(([k, v]) => isTranslatable(v) && !hasJapaneseText(jaMap?.get(k))).slice(0, 400).filter((_, i) => i % 40 === 0).slice(0, 5).map(([k, v]) => [k.slice(0, 60), v.slice(0, 60), jaMap?.get(k)?.slice(0, 60)])]);
    }
    total += c.total;
    translated += c.translated;
    files += 1;
    if (ja && c.total > (main?.total ?? 0)) main = { path: ja, total: c.total };
  }
  if (!main) return { status: "unmeasured", reason: noSource ? "no-source" : unsupported ? "unsupported" : "too-few" };
  if (total < MIN_STRINGS) return { status: "unmeasured", reason: "too-few" };
  // 一部のファイルだけ突き合わせられないときは、率が画面全体を表さない
  if (unsupported || noSource > files) return { status: "unmeasured", reason: unsupported ? "unsupported" : "no-source" };
  return { status: "measured", total, translated, main: main.path, files };
}
