import Link from "next/link";
import { AnalyticsSettingsLink } from "@/components/analytics-consent";
import { FEATURES, FEED_PATH, NAV, SITE, t, X_URL } from "@/lib/site";

/**
 * サイトのロゴマーク。SaaSの選択肢の中からオープンソースの代替を1つ選ぶ、という
 * 意味を4つの点で表している（右下の朱色が「選んだ答え」）。favicon等と共通の意匠。
 */
function LogoMark() {
  return (
    <svg className="brand__logo" viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="10" cy="10" r="7" fill="#fff" />
      <circle cx="30" cy="10" r="7" fill="#fff" />
      <circle cx="10" cy="30" r="7" fill="#fff" />
      <circle cx="30" cy="30" r="7" fill="#ff5b3a" />
    </svg>
  );
}

/**
 * どのページからでもツールを探せる検索。JavaScriptなしで /tools/?q= へ移動する。
 * 専用の検索があるトップとツール一覧では出さない。
 */
function HeaderSearch() {
  return (
    <form className="head-search" action="/tools/" method="get" role="search" aria-label="サイト内のOSSを検索">
      <input type="text" name="q" aria-label="OSS・SaaSの名前" placeholder="OSS・SaaSの名前" maxLength={100} autoComplete="off" enterKeyHint="search" required />
      <button type="submit">検索</button>
    </form>
  );
}

export function SiteHeader({ current, search = true }: { current?: string; search?: boolean }) {
  return (
    <header className="site-head">
      <div className="wrap site-head__inner">
        <Link className="brand" href="/">
          <LogoMark />
          <span className="brand__mark">ossalt</span>
          <span className="brand__sub">.jp</span>
        </Link>
        <nav className="nav" aria-label="メインナビゲーション">
          {[...NAV, ...(FEATURES.forYou ? [{ href: "/for-you/", label: "For You" }] : [])].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={
                // "/" を現在地として渡すと全項目が前方一致してしまうため除外する
                current && current !== "/" && item.href.startsWith(current)
                  ? "page"
                  : undefined
              }
            >
              {item.label}
            </Link>
          ))}
        </nav>
        {search && <HeaderSearch />}
      </div>
    </header>
  );
}

export function SiteFooter({ meta }: { meta?: { built_at: string; tool_count: number } }) {
  const updated = meta?.built_at
    ? new Intl.DateTimeFormat("ja-JP", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        timeZone: "Asia/Tokyo",
      }).format(new Date(meta.built_at))
    : null;

  return (
    <footer className="site-foot">
      <div className="wrap">
        <div className="foot-grid">
          <div className="foot-col">
            <h3>探す</h3>
            <ul>
              <li>
                <Link href="/tools/">ツール一覧</Link>
              </li>
              <li>
                <Link href="/categories/">カテゴリ</Link>
              </li>
              <li>
                <Link href="/alternatives/">SaaSから探す</Link>
              </li>
              <li>
                <Link href="/compare/">2つずつ比較</Link>
              </li>
              <li>
                <Link href="/licenses/">ライセンスから探す</Link>
              </li>
              <li>
                <Link href="/japanese/">日本語対応のOSS</Link>
              </li>
              <li>
                <Link href="/rankings/">OSSランキング</Link>
              </li>
              <li>
                <Link href="/trending/">急上昇中のOSS</Link>
              </li>
              <li>
                <Link href="/changes/">OSSの変化レポート</Link>
              </li>
              <li>
                <Link href="/timeline/">ライセンス変更・終了の年表</Link>
              </li>
              <li>
                <Link href="/api/">データAPI</Link>
              </li>
              <li>
                <Link href="/diagnosis/">OSS診断</Link>
              </li>
              <li>
                <Link href="/cost-lab/">Cost Lab（費用の比較）</Link>
              </li>
            </ul>
          </div>
          <div className="foot-col">
            <h3>読む</h3>
            <ul>
              <li>
                <Link href="/guide/">選び方</Link>
              </li>
              <li>
                <Link href="/about/">このサイトについて</Link>
              </li>
              <li>
                <Link href="/editorial/">編集方針</Link>
              </li>
              <li>
                <Link href="/feed/">RSS</Link>
              </li>
            </ul>
          </div>
          <div className="foot-col">
            <h3>更新を受け取る</h3>
            <ul>
              <li>
                <a href={X_URL} target="_blank" rel="noreferrer noopener">X（{SITE.twitter}）</a>
              </li>
              <li>
                <a href={FEED_PATH}>RSSフィード（feed.xml）</a>
              </li>
            </ul>
          </div>
          <div className="foot-col">
            <h3>運営</h3>
            <ul>
              <li>
                <Link href="/submit/">掲載リクエスト</Link>
              </li>
              <li>
                <Link href="/badge/">掲載バッジ</Link>
              </li>
              <li>
                <Link href="/advertise/" data-umami-event="advertise_entry" data-umami-event-from="footer">
                  広告・スポンサー
                </Link>
              </li>
              <li>
                <Link href="/contact/">お問い合わせ</Link>
              </li>
              <li>
                <Link href="/terms/">{t("footer.terms")}</Link>
              </li>
              <li>
                <Link href="/disclaimer/">{t("footer.disclaimerPage")}</Link>
              </li>
              <li>
                <Link href="/privacy/">プライバシーポリシー</Link>
                <AnalyticsSettingsLink />
              </li>
            </ul>
          </div>
        </div>
        {/* 全ページ共通の文なので、検索結果の説明文には使わせない（ページごとの本文を使ってもらう） */}
        <div className="foot-note" data-nosnippet="">
          <p>
            {SITE.name} — {SITE.footerTagline}
          </p>
          <p>{SITE.footerDescription}</p>
          <p>
            {t("footer.dataNote")}
            {updated ? `（データ更新: ${updated}${meta ? ` / ${meta.tool_count}件` : ""}）` : ""}
          </p>
          <p>{t("footer.disclaimer")}</p>
          <p>{t("footer.logoNotice")}</p>
          {SITE.operatorName && (
            <p className="site-foot__operator">
              {t("footer.operator")}：{SITE.operatorName}
            </p>
          )}
          <p>© {new Date().getFullYear()} {SITE.name}</p>
        </div>
      </div>
    </footer>
  );
}

/** 構造化データ。未評価のスコアは出力しない（推測値を出さない方針） */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export function Breadcrumbs({
  items,
}: {
  items: Array<{ href?: string; label: string }>;
}) {
  // 検索結果にパンくずを表示してもらうための構造化データ（BreadcrumbList）
  const base = SITE.url.replace(/\/$/, "");
  return (
    <>
      <nav className="crumbs" aria-label="パンくず">
        {items.map((it, i) => (
          <span key={`${it.label}-${i}`} style={{ display: "contents" }}>
            {i > 0 && <span aria-hidden="true">/</span>}
            {it.href ? <Link href={it.href}>{it.label}</Link> : <span>{it.label}</span>}
          </span>
        ))}
      </nav>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: items.map((it, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: it.label,
            ...(it.href ? { item: `${base}${it.href}` } : {}),
          })),
        }}
      />
    </>
  );
}
