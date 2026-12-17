import { ImageResponse } from "next/og";
import { getTool, getTools } from "@/lib/data";
import { getCategory } from "@/lib/categories";
import { toolOgText, TOOL_OG_SIZE } from "@/lib/tool-og";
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
  const navy = "#1f3a6e";
  const red = "#d9472b";
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#eef0ea", borderTop: `8px solid ${navy}`, borderLeft: `8px solid ${red}`, padding: "64px 80px 52px", fontFamily: family, color: "#16191d" }}>
        <div style={{ display: "flex", fontSize: 30, fontWeight: 700, color: red }}>{o.eyebrow}</div>
        <div style={{ display: "flex", flexWrap: "wrap", marginTop: 24, fontSize: o.titleSize, fontWeight: 700, lineHeight: 1.1, color: navy }}>{o.name}</div>
        {o.subtitle && (
          <div style={{ display: "flex", flexWrap: "wrap", marginTop: 18, fontSize: 44, fontWeight: 700 }}>{o.subtitle}</div>
        )}
        {o.facts.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", marginTop: 30 }}>
            {o.facts.map((f) => (
              <div key={f} style={{ display: "flex", fontSize: 28, fontWeight: 700, color: "#4a525c", background: "#ffffff", border: "2px solid #d5d9d0", borderRadius: 10, padding: "8px 18px", marginRight: 16, marginBottom: 12 }}>{f}</div>
            ))}
          </div>
        )}
        <div style={{ display: "flex", marginTop: "auto", justifyContent: o.warning ? "space-between" : "flex-end", alignItems: "baseline" }}>
          {o.warning && <div style={{ display: "flex", fontSize: 30, fontWeight: 700, color: red }}>{o.warning}</div>}
          <div style={{ display: "flex", alignItems: "baseline", fontSize: 40, fontWeight: 700, color: navy }}>
            <span>ossalt</span><span style={{ fontSize: 24, fontWeight: 700, color: "#6b7280" }}>.jp</span>
          </div>
        </div>
      </div>
    ),
    { ...TOOL_OG_SIZE, fonts }
  );
}
