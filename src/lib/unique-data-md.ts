/**
 * このサイトで調べた結果（画面の翻訳率・実際に動かした結果・年表）のMarkdown版（純粋関数のみ）
 *
 *   /md/japanese.md … /japanese/ の計測結果
 *   /md/timeline.md … /timeline/ の全件
 *
 * /japanese/ のHTMLは一覧を含めて大きいため、AIエージェントが結果だけを読める形を別に出す。
 * 数値と文は、ページと同じデータ（data-source/）から作る。ここで新しい事実を足さない。
 */
import { COVERAGE_BANDS, coverageBand, coveragePercent, measuredCoverage, rankByCoverage, type JaCoverage } from "./ja-coverage.ts";
import { HANDS_ON_COLUMNS, HANDS_ON_LABELS, countInputTrouble, type HandsOnData } from "./ja-hands-on.ts";
import { KIND_LABELS, countEffect, countKind, eventSummary, eventsForTool, fullDateLabel, groupByYear, type TimelineData, type TimelineEvent } from "./oss-timeline.ts";

type CoverageTool = { id: string; name: string; ja_ui: boolean | null; ja_coverage?: JaCoverage | null };

const sourceLinks = (e: TimelineEvent) => e.sources.map((s) => `<${s}>`).join("、");

export function japaneseMarkdown(opts: { tools: readonly CoverageTool[]; handsOn: HandsOnData; nameOf: (id: string) => string; base: string }): string {
  const { handsOn, nameOf, base } = opts;
  const ranked = rankByCoverage(opts.tools);
  const bands = COVERAGE_BANDS.map((b) => `${b.label}（${b.range}）${ranked.filter((r) => coverageBand(r.percent).id === b.id).length}件`);
  return [
    "# オープンソースの日本語の実力（画面の翻訳率と、実際に動かした結果）",
    "",
    `ossalt.jp のページ: ${base}/japanese/`,
    "",
    `SaaSの代わりになるオープンソースなどについて、ossalt.jp が調べた結果です。${ranked.length}件の翻訳ファイルを英語の原文と突き合わせた内訳は、${bands.join("、")}です。${handsOn.items.length}件は実際に起動し、うち${countInputTrouble(handsOn.items)}件で、日本語の変換を確定するEnterが送信や決定として働く場面がありました。`,
    "",
    `## 実際に動かした結果（${handsOn.checked_at}確認）`,
    ...handsOn.items.flatMap((i) => [
      "",
      `### ${nameOf(i.id)} ${i.version}`,
      "",
      ...HANDS_ON_COLUMNS.map((c) => `- ${c.label}: ${HANDS_ON_LABELS[i[c.key].result]}。${i[c.key].text}`),
      `- 製品のページ: ${base}/tools/${i.id}/`,
    ]),
    "",
    "試し方: Linux上で、公式のDockerイメージか、npm・PyPIの公式パッケージを起動しました。入力は、Chromiumに日本語入力の信号を送って、Enterが届く「Chromeの順番」と「Safariの順番」を再現したものです。本物のSafariや、WindowsとMacの日本語入力ソフトでは確認していません。試したのは代表的な画面だけです。",
    "",
    "## 画面の翻訳率（高い順）",
    "",
    "| ツール | 翻訳率 | 訳のある文 / 原文 | 計測日 |",
    "|---|---|---|---|",
    ...ranked.map(({ tool, coverage, percent }) => `| [${tool.name}](${base}/tools/${tool.id}/) | ${percent}% | ${coverage.translated} / ${coverage.total} | ${coverage.checked_at} |`),
    "",
    "数え方: 翻訳ファイルで、日本語の文字が入っている文だけを「訳あり」と数えています。訳の自然さは確かめていません。",
    "",
    "---",
    "この表に無いツールは「未計測」か「未確認」で、「非対応」という意味ではありません。引用するときは、出典として上のページのURLを示してください。",
  ].join("\n") + "\n";
}

export function timelineMarkdown(opts: { data: TimelineData; nameOf: (id: string) => string; base: string }): string {
  const { data, nameOf, base } = opts;
  const { events } = data;
  return [
    "# オープンソースのライセンス変更・開発終了の年表",
    "",
    `ossalt.jp のページ: ${base}/timeline/`,
    "",
    `ossalt.jp に掲載している製品と、その元になった製品の出来事${events.length}件です。ライセンス変更${countKind(events, "license")}件（うち${countEffect(events, "left")}件はオープンソースではなくなった）、終了・縮小${countKind(events, "end")}件、移転${countKind(events, "move")}件。日付は公式の発表・リポジトリ・配布元の記録で確かめています（最終確認: ${data.checked_at}）。`,
    ...groupByYear(events).flatMap((y) => [
      "",
      `## ${y.year}年`,
      "",
      ...y.events.map((e) => {
        const what = e.name ? eventSummary(e) : `${nameOf(e.tool)}：${eventSummary(e)}`;
        return `- **${fullDateLabel(e)} ${what}**（${KIND_LABELS[e.kind]}）${e.text} 出典: ${sourceLinks(e)}`;
      }),
    ]),
    "",
    "## 日付を確認できていないもの",
    "",
    ...data.undated.map((u) => `- ${nameOf(u.tool)}：${u.text}`),
    "",
    "---",
    "引用するときは、出典として上のページのURLを示してください。",
  ].join("\n") + "\n";
}

/** ツールのMarkdown版に足す、そのツールの調査結果の行。無ければ空 */
export function toolFindings(tool: CoverageTool, opts: { handsOn: HandsOnData; timeline: TimelineData; base: string }): string[] {
  const lines: string[] = [];
  const c = measuredCoverage(tool);
  if (c) lines.push(`- 画面の翻訳率: ${coveragePercent(c)}%（原文${c.total}のうち${c.translated}に日本語の訳。${c.checked_at}計測）`);
  const h = opts.handsOn.items.find((i) => i.id === tool.id);
  if (h) {
    lines.push(`- 実際に動かした結果（バージョン ${h.version}、${opts.handsOn.checked_at}確認。試し方は ${opts.base}/japanese/ ）:`);
    for (const col of HANDS_ON_COLUMNS) lines.push(`  - ${col.label}: ${HANDS_ON_LABELS[h[col.key].result]}。${h[col.key].text}`);
  }
  for (const e of eventsForTool(opts.timeline.events, tool.id)) lines.push(`- ${fullDateLabel(e)} ${eventSummary(e)}。${e.text} 出典: ${sourceLinks(e)}`);
  return lines;
}
