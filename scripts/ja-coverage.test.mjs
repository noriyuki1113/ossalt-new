import { test } from "node:test";
import assert from "node:assert/strict";
import { countPair, countUnits, findSource, isTranslatable, measure, parseBilingual, parseLiterals, parseMessages, planPairs, unpairedSources } from "./ja-coverage-lib.mjs";
import { listJapaneseUiFiles } from "./japanese-lib.mjs";

const pair = (path, en, ja) => countPair(parseMessages(path, en), parseMessages(path, ja));

test("日本語の文字が入った訳だけを数える（英語のまま・空・欠けは訳なし）", () => {
  const en = JSON.stringify({ a: "Save", b: { c: "Delete file", d: "Open" }, e: "Close" });
  const ja = JSON.stringify({ a: "保存", b: { c: "Delete file", d: "" } });
  assert.deepEqual(pair("x.json", en, ja), { total: 4, translated: 1 });
});

test("変数・記号・URLだけの原文は数えない", () => {
  for (const s of ["{{count}}", "%s", "—", "https://example.com/docs", "<b></b>", "123", ":name"]) assert.equal(isTranslatable(s), false, s);
  for (const s of ["Save", "{{count}} files", "<b>Open</b>"]) assert.equal(isTranslatable(s), true, s);
});

test("日本語に無くて当然の単数形は、訳なしに数えない", () => {
  const en = JSON.stringify({ n_one: "{{count}} item", n_other: "{{count}} items", m: { one: "a day", other: "days" }, one: "One" });
  const ja = JSON.stringify({ n_other: "{{count}}件", m: { other: "日" } });
  assert.deepEqual(pair("x.json", en, ja), { total: 3, translated: 2 });
});

test("英語の原文のファイルを見つける", () => {
  const find = (ja, ...paths) => findSource(ja, new Set(paths));
  assert.equal(find("src/locales/ja-JP.json", "src/locales/en-US.json"), "src/locales/en-US.json");
  assert.equal(find("lang/ja/auth.php", "lang/en/auth.php"), "lang/en/auth.php");
  assert.equal(find("config/locales/client.ja.yml", "config/locales/client.en.yml"), "config/locales/client.en.yml");
  assert.equal(find("res/Messages_ja.properties", "res/Messages.properties"), "res/Messages.properties");
  assert.equal(find("app/res/values-ja/strings.xml", "app/res/values/strings.xml"), "app/res/values/strings.xml");
  assert.equal(find("assets/translations/ja.json", "assets/translations/main.json"), "assets/translations/main.json");
  assert.equal(find("src/locales/ja.json", "src/locales/fr.json"), null);
});

test("日本語のフォルダにまだ無い英語のファイルも、訳なしとして数える", () => {
  const paths = ["l/en/a.json", "l/en/b.json", "l/ja/a.json", "l/en/readme.md"];
  assert.deepEqual(planPairs(["l/ja/a.json"], paths), [{ ja: "l/ja/a.json", en: "l/en/a.json" }, { ja: null, en: "l/en/b.json" }]);
});

test("JavaScript・PHP を実行せずに読む", () => {
  const ts = `// it's a comment\nexport const ja = { a: "保存", 'b-c': { d: \`閉じる\`, "e": 'x' + "y" }, list: ["一", "二"] } as const;`;
  assert.deepEqual([...parseLiterals(ts).values()], ["保存", "閉じる", "xy", "一", "二"]);
  const php = `<?php\nreturn ['save' => 'Save', 'n' => array('x' => 'It\\'s'),];`;
  assert.deepEqual([...parseLiterals(php).values()], ["Save", "It's"]);
  const lang = `<?php\n$lang['Hello'] = 'Hello';\n$lang['Bye'] = "Good bye";`;
  assert.deepEqual([...parseLiterals(lang).values()], ["Hello", "Good bye"]);
  assert.deepEqual(pair("x.php", lang, lang.replace("'Hello';", "'こんにちは';")), { total: 2, translated: 1 });
});

test("YAML・properties・ini・toml・Fluent・XML を読む", () => {
  assert.deepEqual(countPair(parseMessages("en.yml", "en:\n  a:\n    b: Save"), parseMessages("ja.yml", "ja:\n  a:\n    b: 保存")), { total: 1, translated: 1 });
  assert.deepEqual(pair("m.properties", "# c\na.b=Save it\nc : Open\\\n  now", "a.b=\\u4fdd\\u5b58\n"), { total: 2, translated: 1 });
  assert.deepEqual(pair("m.ini", '[s]\na = "Save"\nb=Open', '[s]\na = "保存"\n'), { total: 2, translated: 1 });
  assert.deepEqual(pair("m.toml", '[s]\nother = "Save"', '[s]\nother = "保存"'), { total: 1, translated: 1 });
  assert.deepEqual(pair("m.ftl", "a = Save\nb =\n  Long text\n  .title = Tip", "a = 保存\nb =\n  長い文\n  .title = Tip"), { total: 3, translated: 2 });
  assert.deepEqual(pair("strings.xml", '<string name="a">Save</string><string name="b" translatable="false">Foo</string>', '<string name="a">保存</string>'), { total: 1, translated: 1 });
  assert.deepEqual(pair("a.resx", '<data name="a" xml:space="preserve"><value>Save</value></data>', '<data name="a"><value>保存</value></data>'), { total: 1, translated: 1 });
});

test("確認待ちの訳（fuzzy・unfinished・needs-translation）は訳なし", () => {
  const po = 'msgid ""\nmsgstr "Language: ja"\n\nmsgid "Save"\nmsgstr "保存"\n\n#, fuzzy\nmsgid "Open"\nmsgstr "閉じる"\n\nmsgid "%d file"\nmsgid_plural "%d files"\nmsgstr[0] "%d件"\n\n#~ msgid "Old"\n#~ msgstr "古い"';
  assert.deepEqual(countUnits(parseBilingual("ja.po", po)), { total: 3, translated: 2 });
  const qt = '<TS><message><source>Save</source><translation>保存</translation></message><message><source>Open</source><translation type="unfinished">開く</translation></message><message><source>Old</source><translation type="vanished">古い</translation></message></TS>';
  assert.deepEqual(countUnits(parseBilingual("x_ja.ts", qt)), { total: 2, translated: 1 });
  const xlf = '<trans-unit id="a"><source>Save</source><target state="translated">保存</target></trans-unit><trans-unit id="b"><source>Open</source><target state="needs-translation">開く</target></trans-unit><trans-unit id="c"><source>Close</source></trans-unit>';
  assert.deepEqual(countUnits(parseBilingual("ja.xlf", xlf)), { total: 3, translated: 1 });
});

const many = (v) => JSON.stringify(Object.fromEntries(Array.from({ length: 260 }, (_, i) => [`k${i}`, v])));
const run = (files) =>
  measure({
    paths: Object.keys(files),
    jaFiles: listJapaneseUiFiles(Object.keys(files)),
    read: async (p) => files[p],
    sizes: new Map(Object.entries(files).map(([p, c]) => [p, c?.length ?? 0])),
  });

test("測れないときは率を出さず、理由を返す", async () => {
  assert.deepEqual(await run({ "locales/ja.json": many("保存") }), { status: "unmeasured", reason: "no-source" });
  assert.deepEqual(await run({ "locales/ja.json": '{"a":"保存"}', "locales/en.json": '{"a":"Save"}' }), { status: "unmeasured", reason: "too-few" });
  assert.deepEqual(await run({ "locales/ja.json": null, "locales/en.json": many("Save") }), { status: "unmeasured", reason: "fetch-failed" });
  assert.deepEqual(await run({ "src/a.js": "" }), { status: "unmeasured", reason: "no-ja-file" });
});

test("測れたときは、数と根拠のファイルを返す。メール文面・プラグインは本体があれば数えない", async () => {
  const r = await run({ "locales/ja.json": many("保存"), "locales/en.json": many("Save"), "emails/locales/ja.json": many("Save"), "emails/locales/en.json": many("Save") });
  assert.deepEqual(r, { status: "measured", total: 260, translated: 260, main: "locales/ja.json", files: 1 });
});

test("go-i18n の配列は、並び順でなく id で突き合わせる", () => {
  const en = JSON.stringify([{ id: "a", translation: "Save" }, { id: "b", translation: "Open" }]);
  const ja = JSON.stringify([{ id: "b", translation: "開く" }]);
  assert.deepEqual(pair("en.json", en, ja), { total: 2, translated: 1 });
});

test("日本語版の無い英語の翻訳ファイルのほうが大きいときは、一部だけの率を出さない", async () => {
  const small = { "widget/locales/ja.json": many("保存"), "widget/locales/en.json": many("Save") };
  assert.deepEqual(await run({ ...small, "app/locales/en.json": many("Save the document now") }), { status: "unmeasured", reason: "partial" });
  assert.equal((await run({ ...small, "app/locales/en.json": "{}" })).status, "measured");
});

test("文と翻訳者への説明の組は、文だけを数える", () => {
  const en = JSON.stringify({ a: { defaultMessage: "Save", description: "Button label" }, b: { message: "Open", description: "Menu" } });
  assert.deepEqual(pair("en.json", en, JSON.stringify({ a: "保存", b: { message: "開く" } })), { total: 2, translated: 2 });
});

test("型の注釈や import の数が違っても、同じキーになる", () => {
  const en = `import { x } from "x";\nconst enUS = { a: { b: "Save" } };\nexport default enUS;`;
  const ja = `import type enUS from "./en-US";\nimport { x, y } from "x";\nconst jaJP: typeof enUS = { a: { b: "保存" } };\nexport default jaJP;`;
  assert.deepEqual(pair("x.ts", en, ja), { total: 1, translated: 1 });
});

test("英語のフォルダの残りのファイルは、日本語のファイルが実際にあれば組にする。二重には数えない", () => {
  const paths = ["l/en_US/a.php", "l/en_US/plugin.php", "l/en_US/c.php", "l/en_GB/a.php", "l/ja_JP/a.php", "l/ja_JP/plugin.php"];
  assert.deepEqual(planPairs(["l/ja_JP/a.php"], paths), [
    { ja: "l/ja_JP/a.php", en: "l/en_US/a.php" },
    { ja: "l/ja_JP/plugin.php", en: "l/en_US/plugin.php" },
    { ja: null, en: "l/en_US/c.php" },
  ]);
  assert.deepEqual(planPairs(["l10n/ja.js", "l10n/ja.json"], ["l10n/ja.js", "l10n/ja.json", "l10n/en_GB.json", "l10n/en_GB.js"]), [{ ja: "l10n/ja.json", en: "l10n/en_GB.json" }]);
});

test("en-GB など英語の別の版は、日本語版の無いファイルに数えない", () => {
  const paths = ["l/en-US.json", "l/en-GB.json", "l/ja.json", "app/i18n/en.json"];
  assert.deepEqual(unpairedSources(paths, [{ ja: "l/ja.json", en: "l/en-US.json" }]), ["app/i18n/en.json"]);
  assert.deepEqual(unpairedSources(["l10n/ja.json", "l10n/ja.js", "l10n/en_GB.json", "l10n/en_GB.js"], [{ ja: "l10n/ja.json", en: "l10n/en_GB.json" }]), []);
});
