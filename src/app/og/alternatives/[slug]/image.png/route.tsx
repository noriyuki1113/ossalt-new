import { ImageResponse } from "next/og";
import { getCompetitor, getCompetitors } from "@/lib/data";
import { alternativeOgText, ALT_OG_SIZE } from "@/lib/alternative-og";
import { OG_COLORS, OgFrame, shelfPicksFor } from "@/components/og-frame";
import { ogFonts } from "@/lib/og-font";

export const dynamic = "force-static";

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return getCompetitors().map((c) => ({ slug: c.slug }));
}

/**
 * 代替ページ（/alternatives/<slug>/）の共有用画像（1200×630）。ビルド時に1回だけ作る静的なPNG。
 * SaaSの名前・候補の件数・健全度の上位の候補を入れる（すべて掲載データから。手で書いた文言は入れない）。
 */
export async function GET(_req: Request, { params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const c = getCompetitor(slug);
  if (!c) return new Response("Not found", { status: 404 });
  const o = alternativeOgText(c.name, c.tools.map((t) => t.name));
  const { fonts, family } = ogFonts(o.allText, 700);
  return new ImageResponse(
    (
      <OgFrame family={family} label={o.eyebrow} picks={shelfPicksFor(slug)}>
        <div style={{ display: "flex", flexDirection: "column", marginTop: 38, lineHeight: 1.15 }}>
          <span style={{ fontSize: o.titleSize + 16 }}>{o.saas}</span>
          <span style={{ fontSize: 48, marginTop: 8 }}>の代わりになるOSS</span>
        </div>
        <div style={{ display: "flex", alignItems: "baseline", marginTop: 14, fontSize: 32 }}>
          <span>候補</span>
          <span style={{ fontSize: 56, margin: "0 8px" }}>{o.count}</span>
          <span>件を比較</span>
        </div>
        {o.top && (
          <div style={{ display: "flex", flexWrap: "wrap", marginTop: 6, fontSize: 26, color: OG_COLORS.sub }}>{o.top}</div>
        )}
      </OgFrame>
    ),
    { ...ALT_OG_SIZE, fonts }
  );
}
