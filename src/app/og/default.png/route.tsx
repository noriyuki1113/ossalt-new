import { ImageResponse } from "next/og";
import { ogFonts } from "@/lib/og-font";
import { TOOL_OG_SIZE } from "@/lib/tool-og";

export const dynamic = "force-static";

const EYEBROW = "オープンソース代替ソフト事典";
const LINE1 = "そのSaaS、";
const LINE2A = "自分のサーバで";
const LINE2B = "動かせる。";
const LEDE1 = "月額を払い続ける代わりに、自前で運用するという選択。";
const LEDE2 = "ライセンス・セキュリティ・導入のしやすさで横並びに比較できます。";

/**
 * サイト共通の共有用画像（/og/default.png、1200×630）。ビルド時に1回だけ作る静的なPNG。
 * 以前は手で作った画像を置いていたが、「そのSaaS、」だけ別の書体になっていたため、
 * ツールページの画像と同じ書体（Zen Kaku Gothic New）とデザインで作り直す。URLは変えない。
 */
export async function GET() {
  const bold = ogFonts(EYEBROW + LINE1 + LINE2A + LINE2B + "ossalt.jp", 700);
  const regular = ogFonts(LEDE1 + LEDE2, 400);
  const navy = "#1f3a6e";
  const red = "#d9472b";
  const ink = "#16191d";
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#eef0ea", borderTop: `8px solid ${navy}`, borderLeft: `8px solid ${red}`, padding: "60px 80px 44px", fontFamily: bold.family, color: ink }}>
        <div style={{ display: "flex", fontSize: 26, fontWeight: 700, color: red }}>{EYEBROW}</div>
        <div style={{ display: "flex", marginTop: 26, fontSize: 84, fontWeight: 700, lineHeight: 1.15 }}>{LINE1}</div>
        <div style={{ display: "flex", marginTop: 14, fontSize: 84, fontWeight: 700, lineHeight: 1.15 }}>
          <span style={{ color: navy }}>{LINE2A}</span>
          <span style={{ background: "linear-gradient(transparent 62%, #fbe3dc 62%)" }}>{LINE2B}</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", marginTop: 30, fontFamily: regular.family, fontSize: 26, fontWeight: 400, lineHeight: 1.6, color: "#4a525c" }}>
          <span>{LEDE1}</span>
          <span>{LEDE2}</span>
        </div>
        <div style={{ display: "flex", marginTop: "auto", justifyContent: "flex-end", alignItems: "baseline" }}>
          <div style={{ display: "flex", alignItems: "baseline", fontSize: 40, fontWeight: 700, color: navy }}>
            <span>ossalt</span><span style={{ fontSize: 24, fontWeight: 700, color: "#6b7280" }}>.jp</span>
          </div>
        </div>
      </div>
    ),
    { ...TOOL_OG_SIZE, fonts: [...bold.fonts, ...regular.fonts] }
  );
}
