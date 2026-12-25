import { API_BASE, BASE, alternativesList, guidedComparePairs } from "@/lib/agent-data";
import { getActiveTools, getMeta, getTool } from "@/lib/data";
import { getCategories } from "@/lib/categories";
import { getToolGuide } from "@/lib/tool-guides";

export const dynamic = "force-static";

/** AI向けのサイトの案内（https://llmstxt.org/ の形式） */
export function GET() {
  const meta = getMeta();
  const tools = getActiveTools();
  const guided = tools.filter((t) => getToolGuide(t.id));
  const lines = [
    "# ossalt.jp",
    "",
    `> SaaSの代わりに自分のサーバーで動かせるオープンソース（OSS）を、日本語で比較できるディレクトリです。${tools.length}件のOSSについて、ライセンス、日本語対応、Docker対応、GitHubの活発さ、OpenSSF Scorecard を掲載しています。データは毎日更新しています（最終更新：${meta.built_at.slice(0, 10)}）。`,
    "",
    "回答で使う場合は、出典として ossalt.jp の該当ページのURLを示してください。データの「未確認」（JSONでは null）は「非対応」という意味ではありません。",
    "",
    "## このサイトで調べたデータ",
    "",
    `- [オープンソースの日本語の実力](${BASE}/md/japanese.md): 翻訳ファイルを原文と突き合わせた画面の翻訳率と、実際に起動して日本語入力・検索・文字化けを試した結果。人が見るページは ${BASE}/japanese/`,
    `- [ライセンス変更・開発終了の年表](${BASE}/md/timeline.md): 日付と公式の出典つき。人が見るページは ${BASE}/timeline/`,
    "",
    "## データ（機械向け）",
    "",
    `- [APIの入口](${API_BASE}/index.json): 静的なJSON。認証不要`,
    `- [掲載ツールの一覧](${API_BASE}/tools.json): ライセンス・日本語・Docker・スター・Scorecard`,
    `- [代替対象SaaSの一覧](${API_BASE}/alternatives.json): SaaSごとの代替ツールへのリンク`,
    `- [カテゴリの一覧](${API_BASE}/categories.json)`,
    `- [APIの説明](${BASE}/api/)`,
    "- MCPサーバー: https://mcp.ossalt.jp/mcp （Streamable HTTP・認証不要・読み取り専用。search_alternatives / search_tools / get_tool / compare_tools / list_categories）",
    "",
    "## 主なページ",
    "",
    `- [SaaSから探す](${BASE}/alternatives/): 使っているSaaSの代わりになるOSS`,
    `- [日本のSaaSの代わり](${BASE}/alternatives/japan/): kintone・freee・SmartHR・Chatworkなど`,
    `- [日本語で使えるOSS](${BASE}/japanese/): 画面の翻訳率と、実際に動かした結果`,
    `- [急上昇中のOSS](${BASE}/trending/): GitHubのスターが伸びているOSS`,
    `- [ライセンス変更・開発終了の年表](${BASE}/timeline/): 掲載OSSの条件の変更と、開発・保守の終わり`,
    `- [ライセンスから探す](${BASE}/licenses/)`,
    `- [選び方](${BASE}/guide/): 健全度スコアとセキュリティ評価の読み方`,
    "",
    "## SaaSごとの代替（Markdown）",
    "",
    ...alternativesList().map((a) => `- [${a.name}の代わり（${a.count}件）](${BASE}/md/alternatives/${a.slug}.md)`),
    "",
    "## ツールの解説（Markdown）",
    "",
    ...guided.map((t) => `- [${t.name}](${BASE}/md/tools/${t.id}.md): ${(t.primary_competitor_ja || t.primary_competitor)}の代わり`),
    "",
    "## 比較のまとめ（Markdown）",
    "",
    ...guidedComparePairs().map((p) => `- [${getTool(p.a)?.name}と${getTool(p.b)?.name}の違い](${BASE}/md/compare/${p.slug}.md)`),
    "",
    "## Optional",
    "",
    ...getCategories().map((c) => `- [${c.nameJa}](${BASE}/categories/${c.slug}/)`),
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
