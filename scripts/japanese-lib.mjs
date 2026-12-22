/**
 * 日本語対応の自動判定（2026-09-26追加、2026-12-19に根拠ファイルの記録と誤検出の除外を追加）。
 * ネットワークに依存しない部分だけを置く。fetch-github-api.mjs（毎日のデータ取得）と
 * build-data.mjs（サイト用データの生成）の両方から使う。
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
 *
 * 根拠（どのファイルで判定したか）も返し、ツールページで読者が確かめられるようにする。
 * 候補が複数あるときは、本体の画面の翻訳らしいもの（locales/ などの中、浅い階層）を選ぶ。
 *
 * 2026-12-19 の見直し（収録406件のファイル一覧で確認）で分かった誤検出と、その対策：
 *   - 同梱した外部ライブラリの翻訳（TinyMCE・CKEditor・moment・flatpickr・日付選択 等）だけで
 *     「日本語の画面あり」になっていた → それらのフォルダ・ファイル名を数えない
 *   - 「JP」が国（日本）を指すファイル（地図データ JP.json、モデル名 …-JP.yaml、
 *     payment_jp.xml 等）を翻訳と見なしていた → 「jp」だけのファイル名は、翻訳用フォルダの中のときだけ数える
 *   - 国名の一覧・用語集・テスト用の例は画面の翻訳ではない → 数えない
 */

export const JA_DETECTOR_VERSION = 2;

const JA_SEG = "(ja|jp|ja[-_]jp)";
const JA_README_RE = new RegExp(`^readme[._-]${JA_SEG}\\.(md|markdown|rst|txt|adoc)$`, "i");
const JA_DIR_RE = new RegExp(`^(values-)?${JA_SEG}$`, "i");
const JA_EXT = "((?:i18n\\.)?json|ya?ml|po|mo|properties|xlf|xliff|arb|ts|js|mjs|resx|toml|ftl|ini|php|strings|xml|lang)";
const JA_FILE_RE = new RegExp(`(^|[._-])${JA_SEG}\\.${JA_EXT}$`, "i");
// 「ja」を含むファイル名（「jp」だけのものは国を指すことがあるため区別する）
const JA_LANG_FILE_RE = new RegExp(`(^|[._-])ja([-_]jp)?\\.${JA_EXT}$`, "i");
const JA_DOC_DIR_RE = /^(docs?|documentation|website|site|guide|manual|docusaurus-plugin-content-docs)$/i;
const JA_UI_DIR_RE = /^(locales?|i18n|l10n|lang|langs|language|languages|translations?|messages|res|intl|po|localization|localizations)$/i;
// 画面の翻訳ファイルとして数える拡張子（フォルダ名で判定するときも、説明用の HTML や画像は数えない）
const JA_UI_EXT_RE = new RegExp(`\\.(${JA_EXT.slice(1, -1)}|inc)$`, "i");
// テスト・例・依存ライブラリをそのまま同梱したもの（日付ライブラリの ja.js 等）は数えない
const JA_EXCLUDE_DIR_RE =
  /^(pdfjs[\w-]*|node_modules|vendor|vendors|third[_-]?party|external|deps|tests?|testing|testing[-_]examples?|__tests__|e2e|fixtures?|examples?|samples?|demos?|bower_components|tinymce|ckeditor\d*|moment[\w-]*|flatpickr|bootstrap-datepicker|bootstrap-fileinput|datepicker|daterangepicker|jqueryui|jquery[\w.-]*|novnc|colorbox|select2|fullcalendar|codemirror|summernote|plupload|lunr-language|timeago|chosen|editor\.ckeditor|tiny[_-]?mce|cldr|yiiwheels|hugerte|redactor)$/i;
const JA_EXCLUDE_FILE_RE =
  /^(bootstrap-datepicker|datepicker|daterangepicker|flatpickr-locale|jquery\.[\w-]+|lunr|moment|select2|timeago|summernote|plupload)[._-]/i;
// 画面の翻訳ではないもの（国名・地域名の一覧、用語集）
const JA_NOT_UI_DIR_RE = /^(country|countries|subdivisions|regions|timezones?|currenc(y|ies)|glossary)$/i;
// 根拠に選ぶときに後回しにするもの（メール文面・プラグイン・開発用）。数えはする
const JA_SECONDARY_RE =
  /(^|[\/._-])(e-?mails?|mail|plugins?|plugin-[\w-]+|pieces|extensions?|addons?|skills|install|installer|install-dev|migrations?)([\/._-]|$)|(^|\/)languages?\/[^/]+$/i;

const README_LINK = "README";

export const JA_LINK_RE =
  /\[\s*(日本語|Japanese)\s*\]\([^)]+\)|<a [^>]*>\s*(日本語|Japanese)\s*<\/a>|readme[._-](ja|jp|ja[-_]jp)\.md/i;

/** 根拠の候補を並べる順（小さいほど良い）。本体の翻訳フォルダの中・浅い階層を優先する */
function rank(p, inUiDir) {
  return (inUiDir ? 0 : 1000) + (JA_SECONDARY_RE.test(p) ? 500 : 0) + p.split("/").length * 10;
}

function pickBest(list) {
  if (!list.length) return null;
  return list.slice().sort((a, b) => a.score - b.score || a.path.localeCompare(b.path))[0].path;
}

/**
 * ファイル一覧（と README 本文）から判定する。
 * 戻り値: { docs: パス|"README"|null, ui: パス|null, uiFiles: 数 }
 *   docs が "README" のときは、メインの README の中の日本語版リンクで判定した
 *   uiFiles は数えた翻訳ファイルの数（目安。表示はしない）
 */
export function detectJapanese({ paths = [], readme = "" }) {
  const { docs, ui } = collectJapaneseFiles(paths);
  let docsPath = pickBest(docs);
  if (!docsPath && readme && JA_LINK_RE.test(readme)) docsPath = README_LINK;
  return { docs: docsPath, ui: pickBest(ui), uiFiles: ui.length };
}

/**
 * 画面の日本語の翻訳ファイルの一覧（翻訳率の計測 scripts/ja-coverage-lib.mjs で使う）。
 * メール文面・プラグインなど（根拠に選ぶときに後回しにするもの）は、ほかに本体の翻訳があれば除く
 */
export function listJapaneseUiFiles(paths) {
  const all = collectJapaneseFiles(paths).ui.map((u) => u.path);
  const primary = all.filter((p) => !JA_SECONDARY_RE.test(p));
  return primary.length ? primary : all;
}

function collectJapaneseFiles(paths) {
  const docs = [];
  const ui = [];
  for (const p of paths) {
    const parts = p.split("/");
    const name = parts[parts.length - 1];
    const dirs = parts.slice(0, -1);
    if (dirs.some((d) => JA_EXCLUDE_DIR_RE.test(d)) || JA_EXCLUDE_FILE_RE.test(name)) continue;

    if (JA_README_RE.test(name)) {
      docs.push({ path: p, score: parts.length });
      continue;
    }
    const jaDirIdx = dirs.findIndex((d) => JA_DIR_RE.test(d));
    const isJaFile = JA_FILE_RE.test(name);
    if (jaDirIdx === -1 && !isJaFile) continue;

    // 日本語のフォルダ・ファイルが、ドキュメント用か画面用かを、上位のフォルダ名で見分ける
    const above = jaDirIdx === -1 ? dirs : dirs.slice(0, jaDirIdx);
    const inUiDir = above.some((d) => JA_UI_DIR_RE.test(d)) || /^values-/i.test(dirs[jaDirIdx] ?? "");
    // 翻訳用のフォルダの中の .md（翻訳者向けのメモ等）は、ドキュメントとして数えない
    const isDoc =
      above.some((d) => JA_DOC_DIR_RE.test(d)) || (/\.(md|mdx|rst|adoc)$/i.test(name) && !inUiDir);
    if (isDoc) {
      if (/\.(md|mdx|rst|adoc|html?|txt)$/i.test(name)) docs.push({ path: p, score: 100 + parts.length });
      continue;
    }
    if (dirs.some((d) => JA_NOT_UI_DIR_RE.test(d))) continue;
    // 「jp」だけのファイル名（JP.json・payment_jp.xml 等）は国を指すことがあるため、翻訳用フォルダの中だけ数える
    if (!JA_UI_EXT_RE.test(name)) continue;
    // 日本語のフォルダ（ja/ 等）は、翻訳用のフォルダの中にあるときだけ数える（ファイル名に ja が付くものは場所を問わない）
    if (!inUiDir && !isJaFile) continue;
    // 「jp」だけのファイル名（JP.json・payment_jp.xml 等）は国を指すことがあるため、翻訳用のフォルダの中だけ数える
    const langNamed = jaDirIdx !== -1 || JA_LANG_FILE_RE.test(name);
    if (!inUiDir && !langNamed) continue;
    ui.push({ path: p, score: rank(p, inUiDir) + (langNamed ? 0 : 200) });
  }
  return { docs, ui };
}

/**
 * 保存されたデータから、サイトに出す根拠を作る（build-data.mjs）。判定方法が古い（根拠が無い）ときは null。
 * ui・docs はリポジトリ内のパス。docs が "README" のときは、メインの README の中の日本語版リンクで判定した
 */
export function sanitizeJaEvidence(tool) {
  if (!tool || tool.ja_detector !== JA_DETECTOR_VERSION) return null;
  const clean = (v) =>
    typeof v === "string" && v.length <= 300 && !v.startsWith("/") && !v.split("/").some((s) => !s || s === "..") ? v : null;
  const ui = tool.ja_ui === true ? clean(tool.ja_ui_file) : null;
  const docs = tool.ja_docs === "official" ? clean(tool.ja_docs_file) : null;
  return ui || docs ? { ui, docs } : null;
}
