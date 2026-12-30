import type { Metadata } from "next";
import { ToolLogo } from "@/components/tool-logo";
import { ForYouLink } from "@/components/for-you-link";
import Link from "next/link";
import { Ja } from "@/components/ja";
import { notFound } from "next/navigation";
import { Breadcrumbs, JsonLd, SiteFooter, SiteHeader } from "@/components/site-chrome";
import { TrackView } from "@/components/track-view";
import { HouseAd } from "@/components/house-ad";
import { SponsorSlot } from "@/components/sponsor-slot";
import { VpsRecommendation } from "@/components/vps-recommendation";
import { vpsLedeFor, vpsPlacementForTools } from "@/lib/affiliate-context";
import { getAlternativeGuide } from "@/lib/alternative-guides";
import { licenseGroupOf } from "@/lib/compare";
import { RELATION_DESCRIPTIONS, RELATION_LABELS, getRelations } from "@/lib/alternative-relations";
import { AlternativeDecisionPanel } from "@/components/alternative-decision";
import { buildAlternativeDecision } from "@/lib/alternative-decision";
import { TOOL_DIAGNOSIS } from "@/lib/diagnosis-data";
import { getStanding } from "@/lib/ranking-positions";
import { getCompetitor, getIndexedComparePairs, getCompetitors, getMeta, getTool } from "@/lib/data";
import { SITE, t } from "@/lib/site";
import { pageMeta } from "@/lib/seo";
import { ALT_OG_SIZE, alternativeOgPath } from "@/lib/alternative-og";
import { alternativeDescription, alternativeTitle, clampText, fillAlternativeTitle } from "@/lib/seo-copy";
import { buildAlternativeFaq, faqPageJsonLd } from "@/lib/alternative-faq";
import { JAPAN_SAAS_GROUPS } from "@/lib/japan-saas";
import { formatDate } from "@/lib/tools";
import { isAlternativeNoindex } from "@/lib/alternative-index";

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return getCompetitors().map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const c = getCompetitor(slug);
  if (!c) return { title: t("detail.notFound") };
  const guide = getAlternativeGuide(slug);
  // 年はデータの日付から（毎日の再ビルドで自動で変わる）
  const year = new Date(getMeta().built_at).getFullYear();
  return pageMeta({
    title: guide?.title ? fillAlternativeTitle(guide.title, c.tools.length, year) : alternativeTitle(c.name, c.tools, year),
    description: guide?.description || alternativeDescription(c.name, c.tools),
    path: `/alternatives/${c.slug}/`,
    type: "article",
    markdown: `/md/alternatives/${c.slug}.md`,
    // SaaSごとの共有用画像（src/app/og/alternatives/[slug]/image.png。ビルド時に作る）
    image: { src: alternativeOgPath(c.slug), ...ALT_OG_SIZE },
    // 候補が1件しかなく検索の需要もないページは noindex, follow（src/lib/alternative-index.ts）
    noindex: isAlternativeNoindex(c.slug, c.tools.length),
  });
}

export default async function AlternativeDetailPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const c = getCompetitor(slug);
  if (!c) notFound();
  const meta = getMeta();
  const guide = getAlternativeGuide(slug);
  // 「ソース公開型」やライセンス不明の候補を、OSI承認のOSS件数に混ぜない。
  const licenseCounts = c.tools.reduce(
    (counts, tool) => {
      counts[licenseGroupOf(tool.license)] += 1;
      return counts;
    },
    { osi: 0, "source-available": 0, mixed: 0, unknown: 0 },
  );
  const hasNonOsi = licenseCounts.osi !== c.tools.length;
  const licenseSummary = [
    licenseCounts.osi > 0 ? `OSI承認のOSS ${licenseCounts.osi}件` : null,
    licenseCounts["source-available"] > 0 ? `ソース公開型 ${licenseCounts["source-available"]}件` : null,
    licenseCounts.mixed > 0 ? `複数・混在ライセンス ${licenseCounts.mixed}件` : null,
    licenseCounts.unknown > 0 ? `ライセンス未確認 ${licenseCounts.unknown}件` : null,
  ].filter(Boolean).join("、");
  const toolIds = new Set(c.tools.map((tl) => tl.id));
  // 解説のある（index の）比較だけ
  const comparePairs = getIndexedComparePairs().filter((p) => toolIds.has(p.a) && toolIds.has(p.b));
  const faq = buildAlternativeFaq(c.name, c.tools);
  // 画面のFAQと同じ内容の構造化データ（質問が無ければ出さない）
  const faqLd = faqPageJsonLd(faq);
  const relations = getRelations(slug);
  const classified = c.tools.filter((tl) => relations[tl.id]);
  // 国内VPSの紹介枠：候補のうち1件でもサーバーで動かすものがあれば出す（特定の候補は名指ししない）
  const vps = vpsPlacementForTools(c.tools);
  const decision = buildAlternativeDecision(slug, c.name, c.tools, Object.values(TOOL_DIAGNOSIS), (id) => getStanding(id));
  // 手書きの解説に、移行の注意・「のままのほうがよい場合」の見出しがあれば、要約からそこへ飛べるようにする
  let guideHtml = guide?.contentHtml ?? "";
  const hasMigration = /<h2>移行するときの注意<\/h2>/.test(guideHtml);
  const hasStay = /<h2>[^<]*のままの(ほう|方)がよい場合<\/h2>/.test(guideHtml);
  const hasOperation = /<h2>運用の手間と費用<\/h2>/.test(guideHtml);
  guideHtml = guideHtml
    .replace(/<h2>(運用の手間と費用)<\/h2>/, '<h2 id="operation">$1</h2>')
    .replace(/<h2>(移行するときの注意)<\/h2>/, '<h2 id="migration">$1</h2>')
    .replace(/<h2>([^<]*のままの(?:ほう|方)がよい場合)<\/h2>/, '<h2 id="stay">$1</h2>');

  return (
    <>
      <SiteHeader current="/alternatives" />
      <main className="wrap page">
        <Breadcrumbs
          items={[
            { href: "/", label: "トップ" },
            { href: "/alternatives/", label: "SaaSから探す" },
            { label: c.name },
          ]}
        />
        <TrackView event="saas_alternative_viewed" props={{ slug: c.slug, candidate_count: c.tools.length }} dedupeKey={c.slug} />
        <h1 className="h2">{c.name} の<span className="nb">{hasNonOsi ? "代替候補を比較" : "オープンソース代替"}</span></h1>
        <p className="lede">
          <Ja>{hasNonOsi
            ? `${c.name} の代替候補${c.tools.length}件を比較します（${licenseSummary}）。各ツールのライセンスと導入条件を確認してください。`
            : `${c.name} の代わりに自前で動かせるオープンソースソフトは${c.tools.length}件あります。`}</Ja>
        </p>
        {guide && guide.conclusion.length > 0 && (
          <section className="alt-verdict" aria-labelledby="verdict">
            <h2 id="verdict" className="alt-verdict__title">{`${guide.updated.slice(0, 4)}年${Number(guide.updated.slice(5, 7))}月時点の結論`}</h2>
            <ul className="alt-verdict__list">
              {guide.conclusion.map((line) => <li key={line}><Ja>{line}</Ja></li>)}
            </ul>
          </section>
        )}
        {guide && guide.picks.length > 0 && (
          <section className="alt-picks" aria-label={`${c.name}の代替の主な候補`}>
            <h2 className="alt-picks__title">主な候補（用途別）</h2>
            <ul className="alt-picks__list">
              {guide.picks.map((p) => (
                <li key={p.tool}>
                  <span className="alt-picks__head">
                    <ToolLogo githubUrl={getTool(p.tool)?.github_url ?? null} ownerType={getTool(p.tool)?.github_owner_type} name={getTool(p.tool)?.name ?? p.tool} size={28} />
                    <Link href={`/tools/${p.tool}/`} className="alt-picks__name">{getTool(p.tool)?.name ?? p.tool}</Link>
                    {relations[p.tool] && (
                      <a href="#relations" className={`rel-badge rel-badge--${relations[p.tool].relation}`}>{RELATION_LABELS[relations[p.tool].relation]}</a>
                    )}
                  </span>
                  <span className="alt-picks__fit">{p.fit}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
        {guide?.intro && <p>{guide.intro}</p>}

        <nav className="alt-jump" aria-label="このページの内容">
          {decision.rows.length > 0 && <a href="#choose">結局どれを選ぶ？</a>}
          {classified.length > 0 && <a href="#relations">代替の種類</a>}
          <a href="#all-candidates">全候補の比較表</a>
          {hasOperation && <a href="#operation">運用の手間と費用</a>}
          {hasMigration && <a href="#migration">移行の注意</a>}
          {comparePairs.length > 0 && <a href="#pairs">2つずつ比べる</a>}
          <Link href={`/cost-lab/?saas=${c.slug}`}>費用を試算</Link>
        </nav>

        <AlternativeDecisionPanel
          saasName={c.name}
          slug={c.slug}
          decision={decision}
          picks={(guide?.picks ?? []).map((p) => ({ ...p, name: getTool(p.tool)?.name ?? p.tool }))}
          hasMigration={hasMigration}
          hasStay={hasStay}
          asOf={formatDate(meta.stars_as_of ?? meta.built_at)}
          afterTable={
            <>
              <ForYouLink query={{ saas: c.slug }}>{`条件を指定して、${c.name}の代替を理由つきで並べ替える（OSSALT For You）`}</ForYouLink>
              <SponsorSlot placement="alternative" slug={c.slug} />
            </>
          }
        />

        <div className="notice notice--info mt2">
          <strong>乗り換えの判断について</strong>
          <br />
          {t("alt.compareNote")}
          <br />
          <Link href={`/cost-lab/?saas=${c.slug}`} data-umami-event="cost_lab_entry" data-umami-event-from="alternative">
            {c.name}を使い続ける場合との費用を、Cost Labで比べる
          </Link>
        </div>

        {classified.length > 0 && (
          <section id="relations" className="section rel" aria-labelledby="relations-h">
            <h2 id="relations-h" className="h3">{`${c.name}の代替の種類（確認できたもの）`}</h2>
            <p className="muted" style={{ fontSize: "0.8125rem" }}>
              {`「代替」は、同じ用途に使える候補という意味で、${c.name}をそのまま置き換えられるとは限りません。次の4つに分けて、OSSALTの掲載済みの解説と照らして確認できたものだけ示しています。分類のないツールは、まだ確認できていません（直接代替という意味ではありません）。`}
            </p>
            <ul className="rel__legend">
              {(Object.keys(RELATION_LABELS) as Array<keyof typeof RELATION_LABELS>).map((k) => (
                <li key={k}><span className={`rel-badge rel-badge--${k}`}>{RELATION_LABELS[k]}</span>{RELATION_DESCRIPTIONS[k]}</li>
              ))}
            </ul>
            <ul className="rel__list">
              {classified.map((tl) => {
                const r = relations[tl.id];
                return (
                  <li key={tl.id}>
                    <span className="rel__head">
                      <Link href={`/tools/${tl.id}/`}>{tl.name}</Link>
                      <span className={`rel-badge rel-badge--${r.relation}`}>{RELATION_LABELS[r.relation]}</span>
                    </span>
                    <span className="rel__note">{r.note}</span>
                    {r.with && r.with.length > 0 && (
                      <span className="rel__with">
                        {"組み合わせ先："}
                        {r.with.map((id, i) => (
                          <span key={id}>{i > 0 && "、"}<Link href={`/tools/${id}/`}>{getTool(id)?.name ?? id}</Link></span>
                        ))}
                      </span>
                    )}
                    <span className="rel__src">{`根拠：${r.source}（${r.checked_at}照合）`}</span>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {vps.show && (
          <VpsRecommendation
            path={`/alternatives/${c.slug}/`}
            placement="alternative"
            variant={vps.variant}
            title={`${c.name}の代替を自分のサーバーで動かすには`}
            lede={vpsLedeFor(vps.variant)}
          />
        )}
        <HouseAd placement={`alternative_${c.slug}`} />

        {guide && (
          <section className="section">
            <div className="prose" dangerouslySetInnerHTML={{ __html: guideHtml }} />
            {guide.updated && (
              <p className="muted" style={{ fontSize: "0.75rem" }}>
                {`最終更新：${formatDate(guide.updated)}。機能・ライセンス・提供条件は変わることがあるため、導入前に各ツールの公式情報をご確認ください。`}
              </p>
            )}
          </section>
        )}

        {faq.length > 0 && (
          <section className="section">
            <h2 className="h3"><Ja>{`${c.name}の代替についてよくある質問`}</Ja></h2>
            <p className="muted" style={{ fontSize: "0.8125rem" }}>
              {"回答は掲載データ（GitHubの公開情報）から自動でまとめています。"}
            </p>
            <dl className="faq">
              {faq.map((f) => (
                <div key={f.q}>
                  <dt>{f.q}</dt>
                  <dd>{f.a}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        {comparePairs.length > 0 && (
          <section id="pairs" className="section">
            <h2 className="h3">2つずつ比べる</h2>
            <ul>
              {comparePairs.map((p) => (
                <li key={p.slug}>
                  <Link href={`/compare/${p.slug}/`}>
                    {`${getTool(p.a)?.name ?? p.a} と ${getTool(p.b)?.name ?? p.b} の違い`}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="section">
          <h2 className="h3">この候補の詳細</h2>
          <ul>
            {c.tools.map((tool) => (
              <li key={tool.id} style={{ marginBottom: "0.5rem" }}>
                <Link href={`/tools/${tool.id}/`}>{tool.name}</Link>
                <br />
                <span className="muted" style={{ fontSize: "0.8125rem" }}>
                  {tool.description_ja ? clampText(tool.description_ja, 80) : ""}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="section">
          <h2 className="h3">ほかのSaaSの代替を探す</h2>
          <p>
            <Link href="/alternatives/">代替対象SaaSの一覧へ</Link>
          </p>
          {JAPAN_SAAS_GROUPS.some((g) => g.slugs.includes(c.slug)) && (
            <p>
              <Link href="/alternatives/japan/">日本のSaaSの代わりになるオープンソースのまとめ</Link>
            </p>
          )}
        </section>
      </main>
      <SiteFooter meta={meta} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: hasNonOsi ? `${c.name} の代替候補` : `${c.name} のオープンソース代替`,
          numberOfItems: c.tools.length,
          inLanguage: "ja",
          isPartOf: { "@type": "WebSite", name: SITE.name, url: SITE.url },
          // 比較一覧（全候補の比較表）と同じ順・同じツール
          url: `${SITE.url}/alternatives/${c.slug}/`,
          itemListElement: c.tools.map((tool, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: tool.name,
            url: `${SITE.url}/tools/${tool.id}/`,
          })),
        }}
      />
      {faqLd && <JsonLd data={faqLd} />}
    </>
  );
}
