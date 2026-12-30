import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader, JsonLd } from "@/components/site-chrome";
import { CategoryTiles } from "@/components/category-tiles";
import { HouseAd } from "@/components/house-ad";
import { HomeRankings, type HomeRow } from "@/components/home-rankings";
import { OssFinder } from "@/components/oss-finder";
import { CONSENT_SLOT_ID } from "@/lib/posthog/consent";
import { ToolCard } from "@/components/tool-views";
import type { SaasEntry } from "@/components/saas-search";
import { getActiveTools, getCompetitors, getMeta, getTool, getTools } from "@/lib/data";
import { TOOL_DIAGNOSIS } from "@/lib/diagnosis-data";
import { SAAS_IDS, SAAS_LABELS } from "@/lib/diagnosis-types";
import { buildGrowth, buildPopularity, buildRecommended } from "@/lib/rankings";
import { CATEGORIES } from "@/lib/categories";
import { SITE, X_URL, t } from "@/lib/site";
import { formatCompactJa, formatDate, hasJapanese, slugifyCompetitor } from "@/lib/tools";
import { SAAS_READINGS } from "@/lib/saas-readings";
import { buildFinder, maintainedFirst } from "@/lib/finder";
import { licenseGroupOf } from "@/lib/compare";
import { activityDateJst } from "@/lib/watch-changes";
import { buildOwnReport, signed } from "@/lib/own-changes";
import { KIND_LABELS, eventAnchor, fullDateLabel, latestEvents, type TimelineData } from "@/lib/oss-timeline";
import timelineData from "../../data-source/oss-timeline.json";

// description・OGP はレイアウトの既定値（トップ用）のまま。title は、検索する人の言葉（オープンソース・OSS・比較）を
// 入れるためここで出す（既定値の tagline は、OGP・フィードと共通なので変えない）。canonical もここで出す
// （alternates は丸ごと置き換わるため、RSS の案内もここで持つ）。
export const metadata: Metadata = {
  title: { absolute: `SaaSの代わりになるオープンソース（OSS）を日本語で比較 | ${SITE.name}` },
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
  const competitors = getCompetitors();
  const saasEntries: SaasEntry[] = competitors.map((c) => {
    const names = new Set<string>();
    for (const tl of c.tools) {
      if (slugifyCompetitor(tl.primary_competitor) === c.slug) {
        names.add(tl.primary_competitor);
        if (tl.primary_competitor_ja) names.add(tl.primary_competitor_ja);
      }
      for (const n of tl.also_competitors ?? []) if (slugifyCompetitor(n) === c.slug) names.add(n);
    }
    for (const n of SAAS_READINGS[c.slug] ?? []) names.add(n);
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
  const categoriesWithCount = CATEGORIES.map((c) => {
    const inCategory = tools.filter((tl) => tl.category === c.slug);
    return {
      ...c,
      count: inCategory.length,
      examples: maintainedFirst(inCategory.sort((a, b) => (b.health_score ?? 0) - (a.health_score ?? 0))).slice(0, 3).map((tl) => tl.name),
    };
  }).filter((c) => c.count > 0);
  const finder = buildFinder(tools, categoriesWithCount, competitors);

  // 最近の変化：年表（/timeline/）の新しい3件
  const timeline = timelineData as TimelineData;
  const recentEvents = latestEvents(timeline.events, 3);

  // 全件について調べている項目と、確認できた件数（掲載データからその場で数える）
  const count = (f: (tl: (typeof tools)[number]) => boolean) => tools.filter(f).length;
  const checks = [
    { label: "ライセンス", what: "OSI承認のオープンソースか、利用条件つきのソース公開型かを分けています。", n: count((tl) => licenseGroupOf(tl.license) === "osi"), unit: "OSI承認", href: "/licenses/", link: "ライセンスから探す" },
    { label: "日本語", what: "日本語の画面か資料があるかを、リポジトリのファイルで確かめています。", n: count(hasJapanese), unit: "日本語あり", href: "/japanese/", link: "日本語対応のOSS" },
    { label: "Docker", what: "Dockerで動かせるかを調べています。自分のサーバーで試すまでの手間が変わります。", n: count((tl) => tl.docker_available === true), unit: "Docker対応", href: "/tools/", link: "ツール一覧で絞り込む" },
    { label: "更新", what: "最後のコミットがいつかを毎日取り直し、止まっているものが分かるようにしています。", n: count((tl) => tl.freshness_days != null && tl.freshness_days <= 90), unit: "90日以内に更新", href: "/changes/", link: "OSSの変化レポート" },
    { label: "セキュリティ", what: "第三者の採点（OpenSSF Scorecard）を載せ、無いものは「未評価」と書いています。", n: count((tl) => tl.scorecard_score != null), unit: "評価済み", href: "/editorial/", link: "調べ方と編集方針" },
  ];

  return (
    <>
      <SiteHeader current="/" search={false} />
      <main className="home-page">
        <OssFinder
          entries={saasEntries}
          tools={finder.tools}
          groups={finder.groups}
          categories={categoriesWithCount.map((c) => c.nameJa)}
          initial="notion"
          after={
            <p className="finder__links">
              <Link href="/tools/">{t("home.cta.browse")}</Link>
              <Link href="/guide/">{t("home.cta.guide")}</Link>
            </p>
          }
        >
          <h1 className="hero__title finder__title">
            <span className="finder__kw">
              <span className="nb">SaaSの代わりになる</span>
              <span className="nb">オープンソース（OSS）を比較</span>
            </span>
            そのSaaS、
            <br />
            <span className="nb">自分のサーバで</span>
            <span className="nb">動かせる。</span>
          </h1>
          <p className="finder__lede">{t("home.lede", { n: meta.tool_count })}</p>
        </OssFinder>
        <div id={CONSENT_SLOT_ID} />

        <div className="wrap">
        <section className="recent" aria-labelledby="home-recent-h">
          <div className="recent__head">
            <h2 id="home-recent-h">最近の変化</h2>
            <p>ライセンス変更や開発終了を、公式の発表で確かめて記録しています。</p>
            <Link className="more" href="/timeline/">{`年表で全${timeline.events.length}件を見る`}</Link>
          </div>
          <ul className="recent__list">
            {recentEvents.map((e) => (
              <li key={eventAnchor(e)}>
                <Link href={`/timeline/#${eventAnchor(e)}`}>
                  <span className="recent__meta"><time dateTime={e.date}>{fullDateLabel(e)}</time><span>{KIND_LABELS[e.kind]}</span></span>
                  <strong>{e.name ?? getTool(e.tool)?.name ?? e.tool}</strong>
                  <span className="recent__what">{e.kind === "license" ? `${e.from ? `${e.from} → ` : ""}${e.to}` : e.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="section" aria-labelledby="home-cat-h">
          <div className="section__head">
            <h2 id="home-cat-h">用途から探す</h2>
            <Link className="more" href="/categories/">カテゴリ一覧</Link>
          </div>
          <CategoryTiles
            items={[...categoriesWithCount]
              .sort((a, b) => b.count - a.count)
              .map(({ slug, nameJa, count, examples }) => ({ slug, nameJa, count, examples }))}
          />
        </section>

        <section className="section" aria-labelledby="home-check-h">
          <div className="section__head">
            <h2 id="home-check-h">選ぶ前に知りたいことを、全{tools.length}件で調べています</h2>
          </div>
          <ul className="checks">
            {checks.map((c) => (
              <li key={c.label} className="checks__row">
                <h3 className="checks__label">{c.label}</h3>
                <p className="checks__what">{c.what} <Link href={c.href}>{c.link}</Link></p>
                <p className="checks__n">
                  <strong>{c.n}</strong><span>{`／${tools.length}件 ${c.unit}`}</span>
                  <span className="checks__bar" aria-hidden="true"><span style={{ width: `${(c.n / tools.length) * 100}%` }} /></span>
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className="section" aria-labelledby="home-trend-h">
          <div className="section__head">
            <h2 id="home-trend-h">いま伸びているOSS</h2>
            <Link className="more" href="/rankings/">
              根拠を見る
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
          <section className="home-card home-card--main" aria-labelledby="home-diag">
            <h2 id="home-diag">どのOSSを選べばいいか迷っていますか？</h2>
            <p>7つの質問（日本語・商用利用・予算も）に答えるだけで、条件に合うOSSと、向かない点を示します。約2分・登録不要。</p>
            <Link className="btn btn--primary" href="/diagnosis/">OSS診断をはじめる</Link>
          </section>
          <section className="home-card" aria-labelledby="home-cost">
            <h2 id="home-cost">乗り換えると、いくら変わる？</h2>
            <p>人数・サーバー代・運用の手間から、SaaSとOSSの総費用を比べます。入力は端末の中だけで計算します。</p>
            <Link className="btn" href="/cost-lab/">Cost Labで試算する</Link>
          </section>
        </div>

        {changes.status !== "none" && (
          <section className="home-report" aria-labelledby="watch-home-heading">
            <div>
              <h2 id="watch-home-heading">
                {changes.status === "fresh" ? "OSSの変化レポート" : "OSSの変化レポート（データの更新が止まっています）"}
              </h2>
              <p>
                {`${activityDateJst(changes.dataAsOf ?? "")}（JST）までにGitHubから取得した実測値です。`}
                {changes.status === "fresh"
                  ? `${changes.star.comparable}件のOSSで7日間のStarの増減を比較できました。`
                    + (changes.notable.byGain[0] ? `最も増えたのは${changes.notable.byGain[0].tool.name}（${signed(changes.notable.byGain[0].w7.gain)}）です。` : "")
                  : "それ以降の変化は反映されていません。"}
              </p>
            </div>
            <Link className="btn" href="/changes/">OSSの変化レポートを見る</Link>
          </section>
        )}

        <section className="section" aria-labelledby="home-rank-h">
          <div className="section__head">
            <h2 id="home-rank-h">ランキングで見る</h2>
            <Link className="more" href="/tools/">
              全{meta.tool_count}件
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
        </div>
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
