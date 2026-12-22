/** ok…問題なし / caution…条件つき / bad…困る動きがある / none…試していない */
export type HandsOnResult = "ok" | "caution" | "bad" | "none";
export type HandsOnCell = { result: HandsOnResult; text: string };
export type HandsOnItem = { id: string; version: string; input: HandsOnCell; search: HandsOnCell; files: HandsOnCell };

export const HANDS_ON_LABELS: Record<HandsOnResult, string> = {
  ok: "問題なし",
  caution: "注意",
  bad: "困る",
  none: "未確認",
};

export const HANDS_ON_COLUMNS = [
  { key: "input", label: "入力（変換の確定）" },
  { key: "search", label: "検索" },
  { key: "files", label: "ファイルの文字化け" },
] as const;

export type HandsOnData = { checked_at: string; items: HandsOnItem[] };

/** 入力で問題（注意・困る）があった件数。本文の件数は必ずここから出す */
export function countInputTrouble(items: HandsOnItem[]): number {
  return items.filter((i) => i.input.result === "bad" || i.input.result === "caution").length;
}
