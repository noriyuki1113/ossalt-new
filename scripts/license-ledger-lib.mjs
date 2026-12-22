/**
 * 全掲載製品のライセンス点検の判定部分（docs/audits/ の台帳用）。副作用なし。
 * 機械判定は候補の洗い出しだけに使う。「一致」は、範囲や版ごとの条件まで保証するものではない。
 */
const has = (re) => (s) => re.test(s);
/** 全文が付いている標準のライセンス（見出しと、その本文に固有の一文で見分ける） */
const FULL_TEXT = [
  ["AGPL-3.0", has(/^[\s#*=]*GNU AFFERO GENERAL PUBLIC LICENSE\b/im)],
  ["LGPL-3.0", (s) => /^[\s#*=]*GNU LESSER GENERAL PUBLIC LICENSE\b/im.test(s) && /Version 3, 29 June 2007/i.test(s)],
  ["LGPL-2.1", (s) => /^[\s#*=]*GNU LESSER GENERAL PUBLIC LICENSE\b/im.test(s) && /Version 2\.1, February 1999/i.test(s)],
  ["GPL-3.0", (s) => /^[\s#*=]*GNU GENERAL PUBLIC LICENSE\b/im.test(s) && /Version 3, 29 June 2007/i.test(s)],
  ["GPL-2.0", (s) => /^[\s#*=]*(?:THE )?GNU GENERAL PUBLIC LICENSE\b/im.test(s) && /Version 2, June 1991/i.test(s)],
  ["MPL-2.0", has(/Mozilla Public License,? Version 2\.0/i)],
  ["Apache-2.0", (s) => /Apache License/i.test(s) && /Version 2\.0/i.test(s)],
  ["MIT", has(/Permission is hereby granted,?\s+free\s+of\s+charge,?\s+to\s+any\s+person\s+obtaining\s+a\s+copy/i)],
  ["BSD-3-Clause", (s) => /Redistribution\s+and\s+use\s+in\s+source\s+and\s+binary\s+forms/i.test(s) && /Neither the names?|may not be used to endorse|endorse or promote products/i.test(s)],
  ["BSD-2-Clause", (s) => /Redistribution\s+and\s+use\s+in\s+source\s+and\s+binary\s+forms/i.test(s) && !/Neither the names?|endorse or promote products/i.test(s)],
  ["ISC", has(/Permission to use, copy, modify,? and\/?(?:or)? distribute this software for any purpose/i)],
  ["PostgreSQL", has(/Permission\s+to\s+use,\s+copy,\s+modify,\s+and\s+distribute\s+this\s+software\s+and\s+its\s+documentation\s+for\s+any\s+purpose/i)],
  ["OSL-3.0", has(/Open Software License/i)],
  ["Zlib", has(/This software is provided 'as-is', without any express or implied\s+warranty/i)],
  ["EUPL", has(/European Union Public Licen[cs]e/i)],
];
/** 条件つき・独自の条件を示す語 */
const RESTRICTED = [
  ["BUSL", /Business Source License/i],
  ["Elastic License", /Elastic License/i],
  ["SSPL", /Server Side Public License/i],
  ["FSL", /Functional Source License|\bFSL-1\.\d/i],
  ["Sustainable Use License", /Sustainable Use License/i],
  ["PolyForm", /PolyForm/i],
  ["Commons Clause", /Commons Clause/i],
  ["利用目的の制限", /Personal Use Licen[cs]e|Source[- ]Available Licen[cs]e|non-?commercial (?:use|purposes?) only|no rights to use, distribute|only\s+be\s*used\s+in\s+production|is proprietary software/i],
  ["Enterprise/Commercial", /\b(?:Enterprise (?:Edition )?Licen[cs]e|Commercial Licen[cs]e|Enterprise Edition|valid (?:\S+ ){0,4}subscription)\b/i],
];
/** ルートのLICENSEが、場所や部分によって条件を分けていることを示す語 */
const SCOPE = /\b(?:portions of this software|parts of (?:this|the) (?:software|repository|project)|resides? under|(?:all )?content(?: that)? resid|different licen[cs]es?\b(?! terms and conditions for use, reproduction)|separate(?:ly)? licen[cs]|dual[- ]licen[cs]|with the exception of|except (?:for|as|where)[^.]{0,80}(?:director|folder|licen[cs]ed)|unless otherwise (?:noted|specified)|(?:directory|directories|folders?)[^.]{0,60}(?:is|are) licen[cs]ed|additional (?:terms|conditions) (?:apply|under)|modified version of (?:the )?Apache|following additional conditions)\b/i;

export function detectLicenses(text) {
  if (typeof text !== "string" || !text.trim()) return [];
  return FULL_TEXT.filter(([, f]) => f(text)).map(([id]) => id);
}
export function detectRestrictions(text) {
  return typeof text === "string" ? RESTRICTED.filter(([, re]) => re.test(text)).map(([id]) => id) : [];
}
/** GPL系・Apache等の標準本文に含まれる語で誤反応しないよう、標準の長い本文は除いて調べる */
export function preamble(text) {
  if (typeof text !== "string") return "";
  const body = /GNU (?:AFFERO |LESSER )?GENERAL PUBLIC LICENSE\s+Version \d|Apache License\s+Version 2\.0,|Mozilla Public License,? Version 2\.0\s*\n[=\s]*1\. Definitions|Open Software License/i.exec(text);
  return body ? text.slice(0, body.index) : text;
}
export function hasScopeMarker(text) {
  return SCOPE.test(preamble(text));
}

/** 条件の強さ（許容型 0 ＜ 弱いコピーレフト 1 ＜ GPL 2 ＜ AGPL 3） */
export function strength(id) {
  if (/^(?:AGPL|OSL)/.test(id)) return 3;
  if (/^(?:GPL|EUPL)/.test(id)) return 2;
  return /^(?:LGPL|MPL)/.test(id) ? 1 : 0;
}

/** READMEの「License」見出しから次の見出しまで */
export function licenseSection(readme) {
  if (typeof readme !== "string") return "";
  const lines = readme.split(/\r?\n/);
  const isHead = (l, next) => /^\s*(?:#{1,6}\s|<h[1-6])/i.test(l) || /^\s*[=\-~]{3,}\s*$/.test(next ?? "");
  const start = lines.findIndex((l, i) => isHead(l, lines[i + 1]) && /licen[cs]|copyright|legal/i.test(l));
  if (start < 0) return "";
  let end = start + 2;
  while (end < lines.length && !isHead(lines[end], lines[end + 1])) end += 1;
  return lines.slice(start + 1, Math.min(end, start + 60)).join("\n");
}

/** 掲載の表記が、注記のない単一の標準ライセンスか */
export const isPlainIdentifier = (license) => FULL_TEXT.some(([id]) => id === license);

/**
 * @param {{license: string|null, note?: string|null}} listed 掲載中の表記
 * @param {{error?: string, root: string[], text: Record<string,string|null>, nestedOwn: string[], eeDirs: string[]}} found 公式リポジトリで見つけたもの
 * @returns {{status: "match"|"review"|"unavailable", reasons: string[], detected: string[]}}
 */
export function assess(listed, found) {
  if (found.error) return { status: "unavailable", reasons: ["リポジトリを取得できない"], detected: [] };
  const rootTexts = found.root.map((f) => [f, found.text[f]]).filter(([, t]) => typeof t === "string" && t.trim());
  if (rootTexts.length === 0) return { status: "unavailable", reasons: ["ルートにライセンス文書が見つからない"], detected: [] };
  const detected = [...new Set(rootTexts.flatMap(([, t]) => detectLicenses(t)))];
  const reasons = [];
  if (!isPlainIdentifier(listed.license)) reasons.push("掲載の表記が、注記つき・独自のライセンス");
  else if (detected.length === 0) reasons.push("標準のライセンス文と認識できない");
  else if (!detected.includes(listed.license)) reasons.push(`掲載と公式文書が違う（公式：${detected.join("・")}）`);
  else if (detected.some((d) => d !== listed.license && strength(d) !== 0 && !(listed.license === "LGPL-3.0" && d === "GPL-3.0"))) reasons.push(`複数のライセンス文がある（${detected.join("・")}）`);
  if (rootTexts.some(([, t]) => hasScopeMarker(t))) reasons.push("部分によって条件を分ける記述がある");
  const limits = [...new Set(rootTexts.flatMap(([, t]) => detectRestrictions(preamble(t))))];
  if (limits.length) reasons.push(`条件つきライセンスの語がある（${limits.join("・")}）`);
  const rootRank = Math.max(...detected.map(strength), 0);
  const nested = found.nestedOwn.filter((f) => {
    const t = found.text[f];
    if (typeof t !== "string") return false;
    // 同梱の部品の許容型ライセンスは、利用条件を強めないので対象にしない
    return detectRestrictions(preamble(t)).length > 0 || Math.max(...detectLicenses(t).map(strength), 0) > rootRank;
  });
  if (nested.length) reasons.push(`より厳しい条件のライセンス文書が下位にある（${nested.slice(0, 3).join("、")}${nested.length > 3 ? ` ほか${nested.length - 3}件` : ""}）`);
  const readme = licenseSection(found.readmeText);
  const readmeLimits = detectRestrictions(readme);
  if (readmeLimits.length || hasScopeMarker(readme)) reasons.push(`READMEのライセンス欄に、条件や範囲の記述がある${readmeLimits.length ? `（${readmeLimits.join("・")}）` : ""}`);
  if (found.eeDirs.length) reasons.push(`有料版らしい名前のフォルダーがある（${found.eeDirs.slice(0, 3).join("、")}${found.eeDirs.length > 3 ? ` ほか${found.eeDirs.length - 3}件` : ""}）`);
  if (found.eeFiles > 0) reasons.push(`有料版らしい名前（.ee.）のファイルが${found.eeFiles}件ある`);
  return { status: reasons.length ? "review" : "match", reasons, detected };
}

const LICENSE_NAME = /licen[cs](e|ing)|^copying|^copyright/i;
const NOT_LICENSE = /\.(ts|tsx|js|mjs|cjs|jsx|py|go|rb|json|ya?ml|png|svg|toml|sh|xml|properties|header|tpl|cfg)$|header|template|third.?party|^\.|3rd|checker/i;
const NESTED_CODE = /\.(ts|tsx|js|jsx|py|go|rb|php|java|kt|rs|vue|svelte|json|ya?ml|png|svg|snap|css|scss|cs|cpp|h|html|sql|mdx|po|ex|exs|swift)$/i;
const VENDOR = /(^|\/)(node_modules|vendor|vendors|third[-_]?party|3rdparty|external|externals|deps|extern|contrib|fixtures?|testdata|tests?|examples?|assets|fonts?|static|public|libs?|locales?)\//i;
const EDITION_DIR = /^(.*?(?:^|\/)\(?(?:ee|enterprise|pro|premium|commercial|proprietary|_ee|enterprise-edition|cloud-ee)\)?)\//i;

/** ファイル一覧から、読むべきライセンス文書と、有料版らしい名前の場所を選ぶ */
export function pickLicenseFiles(files) {
  const nested = files.filter((f) => f.includes("/") && /^(un)?licen[cs]e|^copying/i.test(f.split("/").at(-1)) && !NESTED_CODE.test(f));
  return {
    root: files.filter((f) => !f.includes("/") && LICENSE_NAME.test(f) && !NOT_LICENSE.test(f)),
    nestedOwn: nested.filter((f) => !VENDOR.test(f) && !/^licen[cs]es?\//i.test(f)),
    eeDirs: [...new Set(files.flatMap((f) => {
      const m = EDITION_DIR.exec(f);
      return m && !VENDOR.test(`${m[1]}/`) ? [m[1]] : [];
    }))].slice(0, 25),
    eeFiles: files.filter((f) => /\.ee\.[a-z]+$/i.test(f)).length,
    readme: files.filter((f) => /^(?:\.github\/|docs\/)?readme(\.(md|rst|txt|adoc|org|markdown))?$/i.test(f)).sort((a, b) => a.length - b.length)[0] ?? null,
  };
}

const CLEARED = {
  folder_name_only: "フォルダー名だけの反応。ルートのLICENSEとREADMEのライセンス欄に、別条件の記載は見つからない",
  third_party_or_standard_text: "同梱部品の条件、または標準の文面への反応。本体の条件は掲載と合う",
  existing_note_agrees: "掲載中の独自名・注記は、公式文書の冒頭とREADMEのライセンス欄に合う",
};
export const STATUS = { ok: "問題なし", review: "要確認", none: "取得できず" };
const squash = (s) => String(s ?? "").replace(/\s+/g, " ");

/** 機械判定と目視の判断を合わせる。判断漏れ・原文に無い引用・不明なIDは失敗にする */
export function buildLedger(items, findings) {
  const judged = new Map();
  const add = (id, value) => {
    if (judged.has(id)) throw new Error(`${id}: 判断が重複している`);
    judged.set(id, value);
  };
  for (const [id, f] of Object.entries(findings.correct)) add(id, { ...f, kind: "訂正候補" });
  for (const [id, f] of Object.entries(findings.supplement)) add(id, { ...f, kind: "補足候補" });
  for (const [reason, ids] of Object.entries(findings.cleared)) {
    if (!CLEARED[reason]) throw new Error(`不明な分類: ${reason}`);
    for (const id of ids) add(id, { note: CLEARED[reason], kind: "" });
  }
  const rows = items.map(({ tool, found, machine }) => {
    const judge = judged.get(tool.id);
    judged.delete(tool.id);
    const blob = (f) => `https://github.com/${found.repo}/blob/${found.sha}/${f.split("/").map(encodeURIComponent).join("/")}`;
    const home = found.repo && found.sha ? (found.root[0] ? blob(found.root[0]) : `https://github.com/${found.repo}/tree/${found.sha}`) : tool.github_url;
    const row = { id: tool.id, name: tool.name, license: tool.license ?? "", archived: Boolean(tool.github_archived), detected: machine.detected.join("・"), machine: machine.reasons.join("／") };
    if (judge?.kind) {
      if (!judge.quote) throw new Error(`${tool.id}: 公式の引用がない`);
      if (!judge.url) {
        const source = judge.file === found.readme ? found.readmeText : found.text[judge.file];
        if (!squash(source).includes(squash(judge.quote))) throw new Error(`${tool.id}: 引用が ${judge.file} の原文に見つからない`);
      }
      return { ...row, status: STATUS.review, kind: judge.kind, basis: "公式の文面を確認", note: judge.note, quote: judge.quote, source: judge.url ?? blob(judge.file) };
    }
    if (judge) return { ...row, status: STATUS.ok, kind: "", basis: "反応の理由を確認", note: judge.note, quote: "", source: home };
    if (machine.status === "review") throw new Error(`${tool.id}: 機械判定が要確認なのに、判断が書かれていない`);
    if (machine.status === "unavailable") return { ...row, status: STATUS.none, kind: "", basis: "機械判定", note: machine.reasons.join("／"), quote: "", source: home };
    return { ...row, status: STATUS.ok, kind: "", basis: "機械判定", note: "掲載の表記と、公式のライセンス文書の種類が一致", quote: "", source: home };
  });
  if (judged.size) throw new Error(`掲載データに無いID: ${[...judged.keys()].join(", ")}`);
  return rows;
}

export function toCsv(rows, date) {
  const cell = (v) => {
    const s = String(v);
    return /[",\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
  };
  const head = ["id", "製品名", "掲載中の表記", "状態", "区分", "確認方法", "説明", "公式文書から検出した種類", "機械判定の理由", "公式の引用", "公式URL", "確認日", "開発終了"];
  const body = rows.map((r) => [r.id, r.name, r.license, r.status, r.kind, r.basis, r.note, r.detected, r.machine, r.quote, r.source, date, r.archived ? "はい" : ""]);
  return `${[head, ...body].map((line) => line.map(cell).join(",")).join("\n")}\n`;
}

export function toMarkdown(rows, date) {
  const live = rows.filter((r) => !r.archived);
  const old = rows.filter((r) => r.archived);
  const n = (list, f) => list.filter(f).length;
  const esc = (s) => String(s).replaceAll("|", "\\|");
  const counts = [
    ["問題なし（機械判定で一致）", (r) => r.status === STATUS.ok && r.basis === "機械判定"],
    ["問題なし（反応の理由を確認）", (r) => r.status === STATUS.ok && r.basis !== "機械判定"],
    ["要確認：訂正候補", (r) => r.kind === "訂正候補"],
    ["要確認：補足候補", (r) => r.kind === "補足候補"],
    ["取得できず", (r) => r.status === STATUS.none],
  ];
  const table = (kind) => ["|製品|掲載中の表記|公式文書の内容|根拠|", "|---|---|---|---|",
    ...rows.filter((r) => r.kind === kind).map((r) => `|${esc(r.name)}${r.archived ? "（開発終了）" : ""}|${esc(r.license)}|${esc(r.note)}|[公式](${r.source})|`)].join("\n");
  const none = rows.filter((r) => r.status === STATUS.none).map((r) => `- ${r.name}（掲載：${r.license}）：${r.note}。[公式リポジトリ](${r.source})`).join("\n");
  return `# 全掲載製品のライセンス点検（${date}）

掲載中の表記を、各製品の公式リポジトリにあるライセンス文書と照合した一覧。**この点検では、サイトの表記を変更していない。** 訂正は、この一覧をもとに別に提案する。

## 結果

|状態|掲載中（${live.length}件）|開発終了（${old.length}件）|
|---|---|---|
${counts.map(([label, f]) => `|${label}|${n(live, f)}|${n(old, f)}|`).join("\n")}

- **訂正候補**：掲載の表記だけを読むと、別の条件の部分を見落とすか、主なライセンスを取り違えるもの。
- **補足候補**：主なライセンスの表記は合っているが、例外・追加条項・もう一つの選択肢があるもの。範囲が読み取れないものも含む。

全件は [CSV](license-ledger-${date}.csv)。公式URLは、GitHub上のものは確認した時点の版に固定している。

## 訂正候補

${table("訂正候補")}

## 補足候補

${table("補足候補")}

## 取得できず

${none || "なし"}

## 確認の方法と限界

- 各リポジトリの既定ブランチから、ルートのライセンス文書・下位フォルダーのライセンス文書・READMEのライセンス欄を機械で集め、掲載の表記と比べた。機械が反応した製品だけ、その理由をAI（Claude）が公式文書を読んで判断した。
- 「機械判定で一致」は、ライセンスの種類が合うという意味で、範囲や版ごとの条件まで保証しない。別リポジトリの有料版、ソースコード中の表示、配布物だけの条件は対象外。
- 「反応の理由を確認」は、公式文書の冒頭とREADMEのライセンス欄を見て、本体の条件が掲載と合うと判断したもの。フォルダー名だけに反応した製品は、中のファイルまでは読んでいない。
- 要確認は、該当部分の文面を読んで判断した。いずれも法的な確認ではない。
- 訂正候補と補足候補の引用は、集めた原文に実在することを作成時に照合している。公式サイトを根拠にした LibreOffice だけは、公式ページを直接読んで確認した。
- 判断の記録は [findings.json](license-ledger-${date}.findings.json)。再実行は \`scripts/license-ledger.mjs\`（手動のみ）。
`;
}
