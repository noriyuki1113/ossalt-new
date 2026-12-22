/**
 * 画面の日本語の翻訳率（純粋関数のみ）。
 *
 * 計測は scripts/measure-ja-coverage.mjs（数え方は scripts/ja-coverage-lib.mjs）。
 * 測れなかったものは率を持たず、理由だけを持つ。0% や「非対応」としては扱わない。
 */
export type JaCoverage =
  | { translated: number; total: number; main: string; checked_at: string }
  | { reason: string; checked_at: string };

export type MeasuredCoverage = Extract<JaCoverage, { total: number }>;

type WithCoverage = { ja_ui: boolean | null; ja_coverage?: JaCoverage | null };

export function measuredCoverage(t: WithCoverage): MeasuredCoverage | null {
  const c = t.ja_coverage;
  return t.ja_ui === true && c && "total" in c && c.total > 0 ? c : null;
}

/** 整数の％。切り捨てなので、1文でも訳が欠けていれば 100 にならない */
export function coveragePercent(c: Pick<MeasuredCoverage, "translated" | "total">): number {
  return Math.floor((c.translated / c.total) * 100);
}

export type CoverageBand = "high" | "mid" | "low";

export const COVERAGE_BANDS: ReadonlyArray<{ id: CoverageBand; min: number; range: string; label: string }> = [
  { id: "high", min: 95, range: "95%以上", label: "ほぼ日本語" },
  { id: "mid", min: 70, range: "70〜94%", label: "一部が英語" },
  { id: "low", min: 0, range: "70%未満", label: "英語が多く残る" },
];

export function coverageBand(percent: number): (typeof COVERAGE_BANDS)[number] {
  return COVERAGE_BANDS.find((b) => percent >= b.min) ?? COVERAGE_BANDS[COVERAGE_BANDS.length - 1];
}

/** 測れなかった理由の文（scripts/ja-coverage-lib.mjs の UNMEASURED_REASONS と同じ区分） */
export const UNMEASURED_LABELS: Record<string, string> = {
  "no-ja-file": "日本語の翻訳ファイルが見つからない",
  "no-source": "突き合わせる英語の原文が見つからない",
  ambiguous: "どの翻訳ファイルが今の画面のものか、判断できない",
  unsupported: "翻訳ファイルの形式に対応していない",
  "too-few": "翻訳ファイルの文が少なく、画面全体の翻訳か判断できない",
  partial: "画面の翻訳の一部しか、突き合わせられない",
  "too-large": "リポジトリが大きく、ファイルの一覧をすべて取得できない",
  "fetch-failed": "翻訳ファイルを取得できなかった",
};

/** 率の高い順。同じ率なら、文の多いもの（画面の多いもの）を先にする */
export function rankByCoverage<T extends WithCoverage>(tools: readonly T[]): Array<{ tool: T; coverage: MeasuredCoverage; percent: number }> {
  return tools
    .flatMap((tool) => {
      const coverage = measuredCoverage(tool);
      return coverage ? [{ tool, coverage, percent: coveragePercent(coverage) }] : [];
    })
    .sort((a, b) => b.percent - a.percent || b.coverage.total - a.coverage.total);
}

/** 一覧の札の文 */
export function jaUiTag(t: WithCoverage): string {
  const c = measuredCoverage(t);
  return c ? `日本語の画面 ${coveragePercent(c)}%` : "日本語の画面あり";
}
