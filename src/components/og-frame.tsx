import type { ReactNode } from "react";
import { getActiveTools, getCompetitors } from "@/lib/data";
import { CATEGORIES } from "@/lib/categories";
import { buildFinder } from "@/lib/finder";
import { ogShelfSvg, svgDataUri } from "@/lib/og-shelf";

/** 共有用画像の色（トップと同じ。朱は「答え」だけに使う） */
export const OG_COLORS = { ai: "#1a2a9c", white: "#ffffff", sub: "#dbe1ff", answer: "#ff5b3a", ink: "#0c1338" } as const;

const SHELF_H = 150;
const LOGO = svgDataUri(
  `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><g fill="#fff"><circle cx="10" cy="10" r="7"/><circle cx="30" cy="10" r="7"/><circle cx="10" cy="30" r="7"/></g><circle cx="30" cy="30" r="7" fill="${OG_COLORS.answer}"/></svg>`,
);

// 画像は数百枚あるので、棚の並びは1回だけ計算する
let finder: ReturnType<typeof buildFinder> | null = null;
const getFinder = () => (finder ??= buildFinder(getActiveTools(), CATEGORIES, getCompetitors()));

/** 代替ページの画像で朱色にする本（そのSaaSの代わりになるOSS） */
export function shelfPicksFor(saasSlug: string): number[] {
  return getFinder().groups[saasSlug] ?? [];
}

/** ツールページの画像で朱色にする本。一覧に出していない（アーカイブ済みの）ツールは無し */
export function shelfPickOf(toolId: string): number[] {
  const i = getFinder().tools.findIndex((t) => t.id === toolId);
  return i < 0 ? [] : [i];
}

/** 共有用画像（1200×630）の共通の枠：群青の面、ロゴ、下に全掲載OSSの棚 */
export function OgFrame({ family, label, picks, children }: { family: string; label: string; picks: number[]; children: ReactNode }) {
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", position: "relative", background: OG_COLORS.ai, padding: "48px 72px 0", fontFamily: family, fontWeight: 700, color: OG_COLORS.white }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", fontSize: 40 }}>
          <img src={LOGO} width={44} height={44} style={{ marginRight: 14 }} />
          <span>ossalt</span><span style={{ fontSize: 26, color: OG_COLORS.sub, marginTop: 10 }}>.jp</span>
        </div>
        <div style={{ display: "flex", fontSize: 26, color: OG_COLORS.sub }}>{label}</div>
      </div>
      {children}
      <img
        src={svgDataUri(ogShelfSvg(getFinder().tools, picks, 1200, SHELF_H))}
        width={1200}
        height={SHELF_H}
        style={{ position: "absolute", left: 0, bottom: 0 }}
      />
    </div>
  );
}
