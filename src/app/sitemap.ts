import type { MetadataRoute } from "next";
import { getActiveTools, getComparePairs, getCompetitors } from "@/lib/data";
import { getBlogPosts } from "@/lib/blog";
import { CATEGORIES } from "@/lib/categories";
import { FEATURES, SITE } from "@/lib/site";
import { LICENSE_PAGES } from "@/lib/licenses";
import { getCompareGuide } from "@/lib/compare-guides";
import { isToolNoindex } from "@/lib/search-index";
import { isAlternativeNoindex } from "@/lib/alternative-index";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = SITE.url.replace(/\/$/, "");

  const staticPages = ["/", "/tools/", "/categories/", "/alternatives/", "/alternatives/japan/", "/compare/", "/licenses/", "/japanese/", "/trending/", "/rankings/", "/changes/", "/api/", "/guide/", "/diagnosis/", ...(FEATURES.forYou ? ["/for-you/"] : []), "/cost-lab/", "/blog/", "/about/", "/editorial/", "/contact/", "/submit/", "/badge/", "/advertise/", "/privacy/", "/terms/", "/disclaimer/"];

  return [
    ...staticPages.map((p) => ({
      url: `${base}${p}`,
      changeFrequency: "weekly" as const,
      priority: p === "/" ? 1 : p === "/blog/" ? 0.6 : 0.7,
    })),
    ...getBlogPosts().map((post) => ({
      url: `${base}/blog/${post.slug}/`,
      lastModified: post.updated ? new Date(post.updated) : post.date ? new Date(post.date) : undefined,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...CATEGORIES.map((c) => ({
      url: `${base}/categories/${c.slug}/`,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    // アーカイブ済み（開発終了）のツールは、ページ自体は残す（getTools()経由で生成
    // され続ける）が、サイトマップには載せない。検索エンジンに新規のインデックス登録を
    // 促すのは掲載中のツールだけでよいため（2026-09-30 修正指示書タスク4）。
    // 解説がなく検索の需要もないページ（noindex。src/lib/search-index.ts）も載せない。
    ...getActiveTools().filter((t) => !isToolNoindex(t.id)).map((t) => ({
      url: `${base}/tools/${t.id}/`,
      lastModified: t.last_commit ? new Date(t.last_commit) : undefined,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...LICENSE_PAGES.map((p) => ({
      url: `${base}/licenses/${p.slug}/`,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    // 手書きの解説がある組だけ（解説のない組は noindex。src/app/compare/[slug]/page.tsx）
    ...getComparePairs().filter((p) => getCompareGuide(p.slug)).map((p) => ({
      url: `${base}/compare/${p.slug}/`,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    // 候補が1件しかなく検索の需要もない代替ページ（noindex。src/lib/alternative-index.ts）は載せない
    ...getCompetitors().filter((c) => !isAlternativeNoindex(c.slug, c.tools.length)).map((c) => ({
      url: `${base}/alternatives/${c.slug}/`,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
