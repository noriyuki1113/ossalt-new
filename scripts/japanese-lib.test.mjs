import { test } from "node:test";
import assert from "node:assert/strict";
import { detectJapanese, sanitizeJaEvidence, JA_DETECTOR_VERSION } from "./japanese-lib.mjs";

test("画面の翻訳ファイルを見つけ、根拠のパスを返す", () => {
  assert.equal(detectJapanese({ paths: ["src/locales/ja.json", "src/locales/en.json"] }).ui, "src/locales/ja.json");
  assert.equal(detectJapanese({ paths: ["app/res/values-ja/strings.xml"] }).ui, "app/res/values-ja/strings.xml");
  assert.equal(detectJapanese({ paths: ["src/main/resources/Messages_ja.properties"] }).ui, "src/main/resources/Messages_ja.properties");
  assert.equal(detectJapanese({ paths: ["locale/ja/LC_MESSAGES/django.po"] }).ui, "locale/ja/LC_MESSAGES/django.po");
  assert.equal(detectJapanese({ paths: ["public/language/ja/aria.json"] }).ui, "public/language/ja/aria.json");
  assert.equal(detectJapanese({ paths: ["program/localization/ja_JP/labels.inc"] }).ui, "program/localization/ja_JP/labels.inc");
  assert.equal(detectJapanese({ paths: ["packages/i18n/src/locales/ja.i18n.json"] }).ui, "packages/i18n/src/locales/ja.i18n.json");
  assert.equal(detectJapanese({ paths: ["frontend/translations/jpn_JP.po"] }).ui, "frontend/translations/jpn_JP.po");
});

test("候補が複数あるときは、本体の翻訳フォルダの浅いものを根拠にする（メール文面・プラグインは後回し）", () => {
  const paths = [
    "packages/pieces/community/x/src/i18n/ja.json",
    "packages/web/public/locales/ja/translation.json",
    "packages/emails/src/locales/ja-JP.po",
  ];
  assert.equal(detectJapanese({ paths }).ui, "packages/web/public/locales/ja/translation.json");
  assert.equal(detectJapanese({ paths }).uiFiles, 3);
  assert.equal(
    detectJapanese({ paths: ["packages/twenty-emails/src/locales/ja-JP.po", "packages/twenty-front/src/locales/ja-JP.po"] }).ui,
    "packages/twenty-front/src/locales/ja-JP.po",
  );
  // 翻訳フォルダの中の説明用 HTML は根拠にしない
  assert.equal(
    detectJapanese({ paths: ["language/ja_JP/about.html", "language/ja_JP/common.lang.php"] }).ui,
    "language/ja_JP/common.lang.php",
  );
  // 言語名の一覧より、画面の文言を選ぶ
  assert.equal(
    detectJapanese({ paths: ["public/intl/language/ja-JP.json", "public/intl/messages/ja-JP.json"] }).ui,
    "public/intl/messages/ja-JP.json",
  );
});

test("同梱した外部ライブラリの翻訳だけでは、日本語の画面ありにしない", () => {
  const vendored = [
    "Assets/TinyMCE/langs/ja.js",
    "public/ckeditor/lang/ja.js",
    "public/lb-faveo/plugins/moment-develop/locale/ja.js",
    "mobile/lib/moment/locale/ja.js",
    "public/js/flatpickr/l10n/ja.js",
    "server/web/component/datepicker/flatpickr-locale_ja.js",
    "static/bootstrap-fileinput/js/locales/ja.js",
    "assets/js/locales/bootstrap-datepicker.ja.js",
    "plugins/jqueryui/js/i18n/datepicker-ja.js",
    "public/novnc/app/locale/ja.json",
    "js/tiny_mce/langs/ja.js",
    "lib/web/hugerte/plugins/help/js/i18n/keynav/ja.js",
    "mkdocs/contrib/search/lunr-language/lunr.ja.js",
    "themes/default/js/plugins/colorbox/i18n/jquery.colorbox-ja.js",
    "localization/CLDR/core/common/main/ja_JP.xml",
  ];
  for (const p of vendored) assert.equal(detectJapanese({ paths: [p] }).ui, null, p);
});

test("「JP」が国（日本）を指すファイル・国名の一覧・テスト用の例は数えない", () => {
  for (const p of [
    "frontend/src/charts/GeoMap/assets/subdivisions/JP.json",
    "recipes/models/LiquidAI/LFM2.5-1.2B-JP.yaml",
    "Zend/Validate/Hostname/Jp.php",
    "app/code/Paypal/etc/adminhtml/rules/payment_jp.xml",
    "public/intl/country/ja-JP.json",
    "i18n/glossary/ja.json",
    "assets/testing-example/client/locales/ja-JP.ts",
    "tests/fixtures/locales/ja.json",
    "helpers/country-list/ja/country.php",
  ]) {
    assert.equal(detectJapanese({ paths: [p] }).ui, null, p);
  }
});

test("日本語のドキュメント：日本語版 README・docs/ja・README の中のリンク", () => {
  assert.equal(detectJapanese({ paths: ["README.ja.md", "README.md"] }).docs, "README.ja.md");
  assert.equal(detectJapanese({ paths: ["docs/ja/index.md"] }).docs, "docs/ja/index.md");
  assert.equal(detectJapanese({ paths: ["i18n/README.jp.md"] }).docs, "i18n/README.jp.md");
  assert.equal(detectJapanese({ readme: "[English](README.md) | [日本語](docs/README-ja.md)" }).docs, "README");
  assert.equal(detectJapanese({ readme: "Just English." }).docs, null);
  // 翻訳フォルダの中の翻訳者向けメモは、ドキュメントではない
  assert.equal(detectJapanese({ paths: ["public/language/ja/_DO_NOT_EDIT_FILES_HERE.md"] }).docs, null);
});

test("サイトに出す根拠：新しい判定方法で調べたものだけ、値と食い違わないものだけ", () => {
  const t = { ja_ui: true, ja_docs: "official", ja_ui_file: "locales/ja.json", ja_docs_file: "README", ja_detector: JA_DETECTOR_VERSION };
  assert.deepEqual(sanitizeJaEvidence(t), { ui: "locales/ja.json", docs: "README" });
  assert.equal(sanitizeJaEvidence({ ...t, ja_detector: undefined }), null);
  assert.deepEqual(sanitizeJaEvidence({ ...t, ja_ui: null }), { ui: null, docs: "README" });
  assert.equal(sanitizeJaEvidence({ ...t, ja_ui: null, ja_docs: null }), null);
  // 不正なパス
  assert.equal(sanitizeJaEvidence({ ...t, ja_docs: null, ja_ui_file: "../etc/passwd" }), null);
  assert.equal(sanitizeJaEvidence({ ...t, ja_docs: null, ja_ui_file: "/abs/ja.json" }), null);
});
