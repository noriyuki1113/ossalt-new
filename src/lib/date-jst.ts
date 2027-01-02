/** 日時を日本時間の「YYYY/MM/DD HH:mm」で表す。読めない値は「未確認」（ブラウザでも使えるよう、fs を使うモジュールから分けている） */
export function activityDateJst(input: string): string {
  const date = new Date(input);
  return Number.isFinite(date.getTime())
    ? new Intl.DateTimeFormat("ja-JP", {
        timeZone: "Asia/Tokyo", year: "numeric", month: "2-digit", day: "2-digit",
        hour: "2-digit", minute: "2-digit",
      }).format(date)
    : "未確認";
}

/** 日時の、日本時間での年と月。サーバー（UTC）の時計のままだと、元日の朝のビルドで前の年になるため。読めない値は null */
export function yearMonthJst(input: string | number | Date): { year: number; month: number } | null {
  const date = new Date(input);
  if (!Number.isFinite(date.getTime())) return null;
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Tokyo", year: "numeric", month: "numeric" }).formatToParts(date);
  const num = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return { year: num("year"), month: num("month") };
}
