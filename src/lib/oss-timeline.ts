/**
 * ライセンス変更・開発終了の年表（/timeline/）。データは data-source/oss-timeline.json。
 * 日付は公式の発表・リポジトリ・配布元の記録で確認できた細かさ（年・月・日）で持ち、推測で日を補わない。
 */
export type TimelineKind = "license" | "end" | "move";
export type TimelinePrecision = "year" | "month" | "day";

/** ライセンス変更が、オープンソース（OSI承認のライセンス）かどうかに与えた影響 */
export type LicenseEffect = "left" | "source" | "stay" | "back" | "partial";

type Base = {
  /** 掲載製品の id。name があるとき（Terraform など）は、関係する掲載製品 */
  tool: string;
  /** 掲載製品と名前が違うときの、出来事の対象の名前 */
  name?: string;
  date: string;
  precision: TimelinePrecision;
  text: string;
  sources: string[];
  checked_at: string;
};
export type LicenseEvent = Base & { kind: "license"; effect: LicenseEffect; from: string | null; to: string };
export type StatusEvent = Base & { kind: "end" | "move"; title: string };
export type TimelineEvent = LicenseEvent | StatusEvent;
export type TimelineData = { checked_at: string; events: TimelineEvent[]; undated: { tool: string; text: string }[] };

export const KIND_LABELS: Record<TimelineKind, string> = {
  license: "ライセンス変更",
  end: "終了・縮小",
  move: "移転",
};

export const EFFECT_LABELS: Record<LicenseEffect, string> = {
  left: "オープンソースではなくなった",
  source: "以前からソース公開型",
  stay: "オープンソースのまま",
  back: "条件がゆるくなった",
  partial: "一部だけ・要確認",
};

const DATE_PATTERNS: Record<TimelinePrecision, RegExp> = {
  year: /^\d{4}$/,
  month: /^\d{4}-(0[1-9]|1[0-2])$/,
  day: /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/,
};

export function isValidDate(date: string, precision: TimelinePrecision): boolean {
  return DATE_PATTERNS[precision].test(date);
}

/** 年の見出しの下に出す日付。確認できた細かさまでしか書かない */
export function dateLabel(e: Pick<TimelineEvent, "date" | "precision">): string {
  const [, m, d] = e.date.split("-");
  if (e.precision === "year") return "月日は未確認";
  return e.precision === "month" ? `${Number(m)}月` : `${Number(m)}月${Number(d)}日`;
}

/** 新しい年から順に、年ごとにまとめる。月日の分からないものは、その年の最後に置く */
export function groupByYear(events: TimelineEvent[]): { year: string; events: TimelineEvent[] }[] {
  const years = new Map<string, TimelineEvent[]>();
  for (const e of [...events].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))) {
    const y = e.date.slice(0, 4);
    years.set(y, [...(years.get(y) ?? []), e]);
  }
  return [...years].map(([year, list]) => ({ year, events: list }));
}

export function countKind(events: TimelineEvent[], kind: TimelineKind): number {
  return events.filter((e) => e.kind === kind).length;
}

export function countEffect(events: TimelineEvent[], effect: LicenseEffect): number {
  return events.filter((e) => e.kind === "license" && e.effect === effect).length;
}
