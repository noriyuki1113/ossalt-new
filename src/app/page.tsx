import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader, JsonLd } from "@/components/site-chrome";
import { HouseAd } from "@/components/house-ad";
import { HomeRankings, type HomeRow } from "@/components/home-rankings";
import { ToolCard } from "@/components/tool-views";
import { PopularSaas, SaasSearch, type SaasEntry } from "@/components/saas-search";
import { getActiveTools, getCompetitors, getMeta, getTools } from "@/lib/data";
import { TOOL_DIAGNOSIS } from "@/lib/diagnosis-data";
import { SAAS_IDS, SAAS_LABELS } from "@/lib/diagnosis-types";
import { buildGrowth, buildPopularity, buildRecommended } from "@/lib/rankings";
import { CATEGORIES } from "@/lib/categories";
import { SITE, X_URL, t } from "@/lib/site";
import { formatCompactJa, formatDate, slugifyCompetitor } from "@/lib/tools";
import { activityDateJst } from "@/lib/watch-changes";
import { buildOwnReport, signed } from "@/lib/own-changes";

// title・description・OGP はレイアウトの既定値（トップ用）のまま。canonical だけをここで出す
// （alternates は丸ごと置き換わるため、RSS の案内もここで持つ）。
export const metadata: Metadata = {
  alternates: {
    canonical: "/",
    types: { "application/rss+xml": "/feed.xml" },
  },
};

// 運営の公式アカウント・公開リポジトリ（サイト内で案内しているものだけ。確認できないものは載せない）
const SAME_AS = [X_URL, "https://github.com/noriyuki1113/ossalt-new"];

export default function HomePage() {
  const tools = getActiveTools();
  const meta = getMeta();
  const changes = buildOwnReport(getTools(), { starsAsOf: meta.stars_as_of ?? null });
  const asOf = formatDate(meta.stars_as_of ?? meta.built_at);

  // SaaS名から探す：このSaaS自身を指す名前（英語名・日本語名・指定した別名）だけを候補に使う。
  // 同じグループのツールが、別のSaaSの代替でもある場合に、その名前を拾わないようにする。
  const saasEntries: SaasEntry[] = getCompetitors().map((c) => {
    const names = new Set<string>();
    for (const tl of c.tools) {
      if (slugifyCompetitor(tl.primary_competitor) === c.slug) {
        names.add(tl.primary_competitor);
        if (tl.primary_competitor_ja) names.add(tl.primary_competitor_ja);
      }
      for (const n of tl.also_competitors ?? []) if (slugifyCompetitor(n) === c.slug) names.add(n);
    }
    names.delete(c.name);
    return { slug: c.slug, name: c.name, aliases: [...names], count: c.tools.length };
  });

  // トップのランキング（3種類。計算の根拠は /rankings/）
  const row = (t: (typeof tools)[number], headline: string, sub: string): HomeRow => ({
    id: t.id, name: t.name, headline, sub,
    meta: `${t.primary_competitor_ja || t.primary_competitor}の代替`,
  });
  const popularRows = buildPopularity(tools).rows.slice(0, 5)
    .map((r) => row(r.tool, `★${formatCompactJa(r.tool.stars_num)}`, `Fork ${formatCompactJa(r.tool.forks_num)}`));
  const growthRows = buildGrowth(tools).rows.slice(0, 5)
    .map((r) => row(r.tool, r.parts[0].value, `7日間（実測${r.window7.days}日）`));
  const rec = buildRecommended(tools, Object.values(TOOL_DIAGNOSIS));
  const recommendedGroups = SAAS_IDS.filter((s) => rec.bySaas[s]?.length).map((s) => ({
    saas: s,
    label: SAAS_LABELS[s],
    rows: rec.bySaas[s]!.slice(0, 3).map((r) => row(r.tool, `${r.score}点`, "100点満点")),
  }));
  // カードの指標は、選んだ理由そのもの（7日の純増）にする。Scorecard 未評価が並ぶと「評価済み」の数字と食い違って見えるため
  const trendingRows = buildGrowth(tools).rows.slice(0, 6);
  const categoriesWithCount = CATEGORIES.map((c) => ({
    ...c,
    count: tools.filter((tl) => tl.category === c.slug).length,
  })).filter((c) => c.count > 0);

  return (
    <>
      <SiteHeader current="/" />
      <main className="wrap home-page">
        <section className="hero">
          <p className="hero__eyebrow">Open Source Alternatives / for Japanese teams</p>
          <h1 className="hero__title">
            そのSaaS、
            <br />
            <span className="nb">
              <em>自分のサーバ</em>で
              <span className="hl">動かせる。</span>
            </span>
          </h1>
          <SaasSearch entries={saasEntries} />
          <PopularSaas entries={saasEntries} />
          <p className="hero__lede">
            {t("home.lede", { n: meta.tool_count })}{"料金だけでは判断できない、ライセンス・セキュリティ・更新の勢いまで並べて出します。"}</p>
          <div className="hero__actions">
            <Link className="btn" href="/tools/">
              {t("home.cta.browse")}
            </Link>
            <Link className="btn" href="/guide/">
              {t("home.cta.guide")}
            </Link>
          </div>
        </section>

        <section className="section section--first" aria-labelledby="home-cat-h">
          <div className="section__head">
            <h2 id="home-cat-h">用途から探す</h2>
            <Link className="more" href="/categories/">
              カテゴリ一覧 →
            </Link>
          </div>
          <ul className="cat-tiles">
            {categoriesWithCount.map((c) => (
              <li key={c.slug}>
                <Link className="cat-tile" href={`/categories/${c.slug}/`}>
                  <span>{c.nameJa}</span>
                  <span className="cat-tile__n">{c.count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="section" aria-labelledby="home-trend-h">
          <div className="section__head">
            <h2 id="home-trend-h">いま伸びているOSS</h2>
            <Link className="more" href="/rankings/">
              根拠を見る →
            </Link>
          </div>
          <div className="browse-grid">
            {trendingRows.map((r) => (
              <ToolCard
                key={r.tool.id}
                tool={r.tool}
                metric={{ label: `7日の★純増（実測${r.window7.days}日）`, value: `★ ${r.parts[0].value}` }}
              />
            ))}
          </div>
        </section>

        <div className="home-cards">
          <section className="panel" aria-labelledby="home-diag">
            <div className="panel__body">
              <div>
                <h2 id="home-diag" style={{ margin: "0 0 0.25rem", fontSize: "var(--step-1)" }}>
                  どのOSSを選べばいいか迷っていますか？
                </h2>
                <p className="muted" style={{ margin: 0, fontSize: "0.875rem" }}>
                  7つの質問（日本語・商用利用・予算も）に答えるだけで、条件に合うOSSと、向かない点を示します。約2分・登録不要。
                </p>
              </div>
              <div>
                <Link className="btn btn--primary" href="/diagnosis/">
                  OSS診断をはじめる →
                </Link>
              </div>
            </div>
          </section>
          <section className="panel" aria-labelledby="home-cost">
            <div className="panel__body">
              <div>
                <h2 id="home-cost" style={{ margin: "0 0 0.25rem", fontSize: "var(--step-1)" }}>
                  乗り換えると、いくら変わる？
                </h2>
                <p className="muted" style={{ margin: 0, fontSize: "0.875rem" }}>
                  人数・サーバー代・運用の手間から、SaaSとOSSの総費用を比べます。入力は端末の中だけで計算します。
                </p>
              </div>
              <div>
                <Link className="btn" href="/cost-lab/">
                  Cost Labで試算する →
                </Link>
              </div>
            </div>
          </section>
        </div>

        <div className="stats" style={{ marginTop: "2.5rem" }}>
          <div className="stat">
            <span className="stat__num">
              {meta.tool_count}
              <small>件</small>
            </span>
            <span className="stat__label">{t("stats.tools")}</span>
          </div>
          <div className="stat">
            <span className="stat__num">
              {meta.competitors ?? "—"}
              <small>SaaS</small>
            </span>
            <span className="stat__label">{t("stats.alternatives")}</span>
          </div>
          <div className="stat">
            <span className="stat__num">{meta.categories ?? categoriesWithCount.length}</span>
            <span className="stat__label">{t("stats.categories")}</span>
          </div>
          <div className="stat">
            <span className="stat__num">
              {meta.scored_count}
              <small>
                /{meta.tool_count}
              </small>
            </span>
            <span className="stat__label">{t("stats.scored")}</span>
          </div>
        </div>

        {changes.status !== "none" && (
          <section className="panel" aria-labelledby="watch-home-heading"
            style={{ marginTop: "1.4rem", borderTop: "3px solid var(--indigo)" }}>
            <div className="panel__body" style={{ display: "flex", gap: "1.2rem",
              alignItems: "center", flexWrap: "wrap", paddingTop: "1.2rem", paddingBottom: "1.2rem" }}>
              <div style={{ flex: "1 1 20rem" }}>
                <span className="mono" style={{ fontSize: ".72rem", color: "var(--shu)" }}>
                  OSSALT / OBSERVATION DESK
                </span>
                <h2 id="watch-home-heading" style={{ fontSize: "1.25rem", margin: ".35rem 0" }}>
                  {changes.status === "fresh" ? "OSSの変化レポート" : "OSSの変化レポート（データの更新が止まっています）"}
                </h2>
                <p className="muted" style={{ fontSize: ".85rem", margin: 0 }}>
                  {`${activityDateJst(changes.dataAsOf ?? "")}（JST）までにGitHubから取得した実測値です。`}
                  {changes.status === "fresh"
                    ? `${changes.star.comparable}件のOSSで7日間のStarの増減を比較できました。`
                      + (changes.notable.byGain[0] ? `最も増えたのは${changes.notable.byGain[0].tool.name}（${signed(changes.notable.byGain[0].w7.gain)}）です。` : "")
                    : "それ以降の変化は反映されていません。"}
                </p>
              </div>
              <Link className="btn" href="/changes/">OSSの変化レポートを見る →</Link>
            </div>
          </section>
        )}

        <section className="section" aria-labelledby="home-rank-h">
          <div className="section__head">
            <h2 id="home-rank-h">ランキングで見る</h2>
            <Link className="more" href="/tools/">
              全{meta.tool_count}件 →
            </Link>
          </div>
          <HomeRankings popular={popularRows} growth={growthRows} recommended={recommendedGroups} asOf={asOf} />
        </section>

        <HouseAd placement="home_bottom" />

        <section className="section">
          <div className="section__head">
            <h2>乗り換えを検討するときの注意</h2>
          </div>
          <div className="grid-2">
            <div className="notice notice--info">
              <strong>「オープンソースなら安全」ではありません。</strong>
              <br />{"第三者が機械的に採点した OpenSSF Scorecard を掲載し、結果を取得できていないものは「未評価」と明記しています。"}
              {"スコアが無いことを安全の証拠として扱わないでください。"}</div>
            <div className="notice">
              <strong>人気と、いま伸びていることは別です。</strong>
              <br />{"スターやフォークの数は規模の大きいプロジェクトほど有利になります。人気・急成長・おすすめは「ランキング」で分けて、計算の根拠つきで確認できます。更新が止まっていないか（最終コミット日）もあわせて確認してください。"}</div>
          </div>
        </section>
      </main>
      <SiteFooter meta={meta} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          "@id": `${SITE.url}/#website`,
          name: SITE.name,
          // 同じ綴りの別の言葉（植物のタンパク質「OsSalT」など）と区別するため、サイトの呼び名を並べる
          alternateName: ["OSSALT", SITE.nameJa, "オープンソース代替ソフトウェア事典"],
          url: `${SITE.url}/`,
          description: SITE.description,
          inLanguage: "ja",
          publisher: { "@id": `${SITE.url}/#organization` },
          potentialAction: {
            "@type": "SearchAction",
            target: `${SITE.url}/tools/?q={search_term_string}`,
            "query-input": "required name=search_term_string",
          },
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Organization",
          "@id": `${SITE.url}/#organization`,
          name: SITE.name,
          alternateName: ["OSSALT", SITE.nameJa],
          url: `${SITE.url}/`,
          logo: `${SITE.url}/icon-512.png`,
          description: SITE.footerDescription,
          sameAs: SAME_AS,
        }}
      />
    </>
  );
}
