import { ImageResponse } from "next/og";
import { ogFonts } from "@/lib/og-font";
import { TOOL_OG_SIZE } from "@/lib/tool-og";
import { OG_COLORS, OgFrame, shelfPicksFor } from "@/components/og-frame";

export const dynamic = "force-static";

const EYEBROW = "オープンソース代替ソフト事典";
const LINE1 = "そのSaaS、";
const LINE2A = "自分のサーバで";
const LINE2B = "動かせる。";
const LEDE1 = "月額を払い続ける代わりに、自前で運用するという選択。";
const LEDE2 = "ライセンス・セキュリティ・導入のしやすさで横並びに比較できます。";

/**
 * サイト共通の共有用画像（/og/default.png、1200×630）。ビルド時に1回だけ作る静的なPNG。
 * トップページと同じ書体・配色。棚では、トップの最初の答え（Notionの代わり）を朱色にする。
 */
export async function GET() {
  const bold = ogFonts(EYEBROW + LINE1 + LINE2A + LINE2B + "ossalt.jp", 700);
  const regular = ogFonts(LEDE1 + LEDE2, 400);
  return new ImageResponse(
    (
      <OgFrame family={bold.family} label={EYEBROW} picks={shelfPicksFor("notion")}>
        <div style={{ display: "flex", marginTop: 40, fontSize: 82, lineHeight: 1.22 }}>{LINE1}</div>
        <div style={{ display: "flex", fontSize: 82, lineHeight: 1.22 }}>{LINE2A + LINE2B}</div>
        <div style={{ display: "flex", flexDirection: "column", marginTop: 20, fontFamily: regular.family, fontSize: 26, fontWeight: 400, lineHeight: 1.55, color: OG_COLORS.sub }}>
          <span>{LEDE1}</span>
          <span>{LEDE2}</span>
        </div>
      </OgFrame>
    ),
    { ...TOOL_OG_SIZE, fonts: [...bold.fonts, ...regular.fonts] }
  );
}
