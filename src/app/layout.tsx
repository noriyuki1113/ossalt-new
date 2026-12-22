import type { Metadata } from "next";
import type { CSSProperties, ReactNode } from "react";
import "./fonts.css";
import "./globals.css";
import "./ui-refresh.css";
import "./home.css";
import { AnalyticsConsent } from "@/components/analytics-consent";
import { SITE, UMAMI_SCRIPT_URL, UMAMI_SITE_ID } from "@/lib/site";

// 検索エンジンの所有権確認のメタタグ（任意）。Search Console は DNS TXT（ドメインプロパティ）を推奨し、
// Bing は Search Console からのインポートを推奨するため、通常は設定しない。設定したときだけタグを出す。
// 値は公開されるトークンで、秘密ではない（Googleが発行した実際の値だけを入れること）。
const googleVerification = (process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ?? "").trim();
const bingVerification = (process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION ?? "").trim();
const verification: Metadata["verification"] | undefined =
  googleVerification || bingVerification
    ? {
        ...(googleVerification ? { google: googleVerification } : {}),
        ...(bingVerification ? { other: { "msvalidate.01": bingVerification } } : {}),
      }
    : undefined;

// フォントは @fontsource（OFL-1.1）から同梱し、このサイト自身から配信する（ビルド時にも、閲覧者のブラウザにも、外部への接続がない）。
// @font-face は scripts/gen-fonts-css.mjs が src/app/fonts.css に生成する。font-display: optional：読み込みが間に合わなければ
// 代替フォントのままにして、表示のずれ（CLS）を出さない（#53の計測どおり）。

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  ...(verification ? { verification } : {}),
  title: {
    default: `${SITE.name} — ${SITE.tagline}`,
    template: `%s | ${SITE.name}`,
  },
  description: SITE.description,
  applicationName: SITE.name,
  keywords: [
    "オープンソース",
    "セルフホスト",
    "SaaS代替",
    "OSS",
    "自前運用",
    "比較",
  ],
  openGraph: {
    type: "website",
    locale: SITE.locale,
    siteName: SITE.name,
    title: `${SITE.name} — ${SITE.tagline}`,
    description: SITE.description,
    url: SITE.url,
    images: [
      {
        // 静的エクスポートのためSNS側が相対パスを解決できない。絶対URLで持つ。
        url: `${SITE.url}/og/default.png`,
        width: 1200,
        height: 630,
        alt: `${SITE.name} — ${SITE.tagline}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: SITE.twitter,
    images: [`${SITE.url}/og/default.png`],
  },
  // canonical はここでは決めない。ここに "/" を置くと、metadata を上書きしないページ
  // （404 の not-found.tsx など）がトップを正規URLとして出してしまう。トップの canonical は
  // src/app/page.tsx、その他のページは pageMeta()（src/lib/seo.ts）で、それぞれ自分自身を出す。
  alternates: {
    types: { "application/rss+xml": "/feed.xml" },
  },
  robots: { index: true, follow: true },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="ja"
      style={{
        "--font-body": '"Noto Sans JP", "Hiragino Kaku Gothic ProN", "Yu Gothic", system-ui, sans-serif',
        "--font-display": '"LINE Seed JP", "Hiragino Kaku Gothic StdN", "Yu Gothic", system-ui, sans-serif',
        "--font-mono": '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
      } as CSSProperties}
    >
      <head>
        <meta name="theme-color" content="#1a2a9c" />
      </head>
      <body>
        <a className="skip" href="#main">
          本文へスキップ
        </a>
        <div id="main">{children}</div>
        <AnalyticsConsent />
        {UMAMI_SITE_ID && (
          // data-exclude-search：URLの「?」以降を記録しない（Cost Labの共有URLに入る金額などを、計測に送らないため）
          <script defer src={UMAMI_SCRIPT_URL} data-website-id={UMAMI_SITE_ID} data-exclude-search="true" />
        )}
      </body>
    </html>
  );
}
