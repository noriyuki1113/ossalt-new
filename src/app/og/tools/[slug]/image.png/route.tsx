import { ImageResponse } from "next/og";
import { getTool, getTools } from "@/lib/data";
import { getCategory } from "@/lib/categories";
import { toolOgText, TOOL_OG_SIZE } from "@/lib/tool-og";
import { OG_COLORS, OgFrame, shelfPickOf } from "@/components/og-frame";
import { ogFonts } from "@/lib/og-font";

export const dynamic = "force-static";

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return getTools().map((tool) => ({ slug: tool.id }));
}

/**
 * ツールページ（/tools/<id>/）の共有用画像（1200×630）。ビルド時に1回だけ作る静的なPNG。
 * 代替ページの画像（src/app/og/alternatives/[slug]/image.png）と同じデザイン。文言はすべて掲載データから作る。
 */
export async function GET(_req: Request, { params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) return new Response("Not found", { status: 404 });
  const o = toolOgText({
    name: tool.name,
    category: getCategory(tool.category)?.nameJa ?? null,
    competitor: tool.primary_competitor_ja || tool.primary_competitor || null,
    license: tool.license,
    stars: tool.stars_num,
    docker: !!tool.docker_available,
    archived: !!tool.github_archived,
  });
  const { fonts, family } = ogFonts(o.allText, 700);
  return new ImageResponse(
    (
      <OgFrame family={family} label={o.eyebrow} picks={shelfPickOf(tool.id)}>
        <div style={{ display: "flex", flexWrap: "wrap", marginTop: 38, fontSize: o.titleSize, lineHeight: 1.12 }}>{o.name}</div>
        {o.subtitle && (
          <div style={{ display: "flex", flexWrap: "wrap", marginTop: 12, fontSize: 40, lineHeight: 1.3 }}>{o.subtitle}</div>
        )}
        <div style={{ display: "flex", flexWrap: "wrap", marginTop: 24 }}>
          {o.warning && (
            <div style={{ display: "flex", fontSize: 26, color: OG_COLORS.ink, background: "#ffd7cc", borderRadius: 10, padding: "8px 18px", marginRight: 14, marginBottom: 10 }}>{o.warning}</div>
          )}
          {o.facts.map((f) => (
            <div key={f} style={{ display: "flex", fontSize: 26, color: OG_COLORS.ai, background: OG_COLORS.white, borderRadius: 10, padding: "8px 18px", marginRight: 14, marginBottom: 10 }}>{f}</div>
          ))}
        </div>
      </OgFrame>
    ),
    { ...TOOL_OG_SIZE, fonts }
  );
}
