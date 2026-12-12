/**
 * サイト全体の設定と表示文言（日本語ファースト）
 *
 * 文言はすべてここに集約する。英語版を出すときは MESSAGES.en を埋めて
 * `locale` を切り替えるだけで済むようにしている。
 */

/**
 * 環境変数の読み取り。GitHub の Variables に値を貼り付けたときに末尾の改行や空白が
 * 入ることがあり（実際に URL へ改行が混入した）、そのまま使うと canonical・sitemap・
 * 構造化データの URL が壊れるため、前後の空白を除き、空なら null にする。
 */
function env(name: string): string | null {
  const v = process.env[name]?.trim();
  return v ? v : null;
}

export const SITE = {
  name: "ossalt.jp",
  nameJa: "オルタナ",
  tagline: "SaaSの代わりに、自前で動かす",
  // フッターだけの文言。tagline は <title>・OGP・フィードに使われているため、ここでは変えない
  // （検索結果の表示に影響する title / meta description は、今回は変更しない方針）。
  footerTagline: "SaaSの代わりになるOSSを、比較して選ぶ。",
  footerDescription: "オープンソースのソフトウェアを、機能・ライセンス・更新状況などから比較できる情報サイト。",
  description:
    "日本のチームのための、オープンソース代替ソフトウェア事典。SaaSの月額をやめて自分のサーバで動かすための、ライセンス・セキュリティ・導入難易度をまとめて比較できます。",
  url: (env("NEXT_PUBLIC_SITE_URL") ?? "https://ossalt.jp").replace(/\/+$/, ""),
  locale: "ja_JP",
  lang: "ja",
  twitter: "@ossalt_jp",
  // データの更新元（GitHub Actions が書き換える）
  dataUpdatedAt: null as string | null,
  // お問い合わせ先。未設定でもビルドは通り、画面にはプレースホルダを出さず
  // 未設定なら該当行を表示しない（値は運営者が環境変数で設定する）。
  // GitHub Issuesが使えない人（アカウントが無い、制限がかかっている等）のための
  // 連絡手段を必ず残すため、環境変数が未設定でも既定値を持たせる
  // （contact@ossalt.jpはサイト内の複数箇所で既に公開している連絡先）。
  contactEmail: env("NEXT_PUBLIC_CONTACT_EMAIL") ?? "contact@ossalt.jp",
  contactUrl: env("NEXT_PUBLIC_CONTACT_URL"),
  // 運営者名・プライバシーポリシーの制定日。同様に未設定でもプレースホルダは出さない。
  operatorName: env("NEXT_PUBLIC_OPERATOR_NAME"),
  privacyEffectiveDate: env("NEXT_PUBLIC_PRIVACY_EFFECTIVE_DATE"),
} as const;

// アクセス解析（Umami Cloud）。このIDは公開値（全ページのHTMLに出力される）で、
// 秘匿情報ではない。既定値として持たせているのは、環境変数の設定漏れによって
// 計測が無言で止まる事故を避けるため（「計測できていないことに気づかない」を防ぐ）。
const UMAMI_DEFAULT_SITE_ID = "e1003fc4-1a2c-404c-abb9-ac669e5e8e94";

/**
 * 環境変数 NEXT_PUBLIC_UMAMI_SITE_ID で上書き・無効化できる。
 * "off" を渡すと計測そのものを無効化する（script タグを出力しない）。
 */
export const UMAMI_SITE_ID: string | null = (() => {
  const raw = env("NEXT_PUBLIC_UMAMI_SITE_ID");
  if (raw === "off") return null;
  return raw && raw.length > 0 ? raw : UMAMI_DEFAULT_SITE_ID;
})();

export const UMAMI_SCRIPT_URL = "https://cloud.umami.is/script.js";

/**
 * 機能フラグ（ビルド時に決まる公開値）。
 * forYou: OSSALT For You（/for-you/）を公開扱いにする。"1" のときだけ、ナビ・各ページからの導線・
 *   サイトマップに載せ、検索エンジンにも登録する。未設定ならページ自体は開けるが、導線は出さず noindex。
 */
export const FEATURES = {
  // クライアント側でも値が埋め込まれるよう、process.env.NEXT_PUBLIC_... をそのまま書く（env() の動的な参照は埋め込まれない）
  forYou: process.env.NEXT_PUBLIC_FEATURE_FOR_YOU?.trim() === "1",
} as const;

/** サイト内ナビゲーション */
export const NAV = [
  { href: "/tools/", label: "ツール一覧" },
  { href: "/rankings/", label: "ランキング" },
  { href: "/changes/", label: "変化レポート" },
  { href: "/categories/", label: "カテゴリ" },
  { href: "/alternatives/", label: "SaaSから探す" },
  { href: "/guide/", label: "選び方" },
  { href: "/blog/", label: "ブログ" },
] as const;

export const MESSAGES = {
  ja: {
    "nav.tools": "ツール一覧",
    "nav.categories": "カテゴリ",
    "nav.alternatives": "SaaSから探す",
    "nav.guide": "選び方",

    "home.eyebrow": "オープンソース代替ソフト事典",
    "home.h1a": "そのSaaS、",
    "home.h1b": "自分のサーバで動かせる。",
    "home.lede":
      "月額を払い続ける代わりに、自前で運用するという選択。{n}件のオープンソースソフトを、ライセンス・セキュリティ・導入のしやすさで横並びに比較できます。",
    "home.cta.browse": "ツールを探す",
    "home.cta.guide": "選び方を見る",

    "stats.tools": "収録ツール",
    "stats.categories": "カテゴリ",
    "stats.alternatives": "代替対象SaaS",
    "stats.scored": "セキュリティ評価済み",

    "search.placeholder": "ツール名・代替したいSaaSで検索（例: Notion, Slack, n8n）",
    "search.label": "検索",
    "search.empty": "条件に合うツールが見つかりませんでした。",
    "search.emptyHint": "検索語を短くするか、カテゴリの絞り込みを解除してみてください。",
    "search.count": "{n}件",
    "search.clear": "条件を解除",

    "filter.category": "カテゴリ",
    "filter.all": "すべて",
    "filter.license": "ライセンス",
    "filter.selfhost": "Docker対応",
    "filter.japanese": "日本語の画面・資料あり",
    "filter.sort": "並び順",
    "sort.health": "健全度が高い順",
    "sort.stars": "スターが多い順",
    "sort.recent": "最近更新された順",
    "sort.name": "名前順",

    "card.alternativeTo": "代替対象",
    "card.selfhostable": "Docker対応",
    "card.selfhostUnknown": "未確認",
    "card.viewDetail": "詳細を見る",

    "metric.stars": "スター",
    "metric.forks": "フォーク",
    "metric.contributors": "コントリビュータ",
    "metric.watchers": "ウォッチャー",
    "metric.freshness": "更新の新しさ",
    "metric.license": "ライセンス",
    "metric.language": "主な言語",
    "metric.lastCommit": "最終コミット",
    "metric.created": "公開開始",
    "metric.health": "健全度",
    "metric.security": "セキュリティ",
    "metric.docker": "Docker対応",
    "metric.jaDocs": "日本語ドキュメント",
    "metric.jaUi": "画面の日本語化",

    "health.title": "健全度スコア",
    "health.explain":
      "スター・フォーク・コントリビュータ・ウォッチャー・更新の新しさの5項目から算出した、プロジェクトの勢いの目安です。上から5つの目盛りが、その5項目を表します。",
    "health.term.stars": "スター × 0.25",
    "health.term.forks": "フォーク × 0.5",
    "health.term.contributors": "コントリビュータ × 0.5",
    "health.term.watchers": "ウォッチャー × 0.25",
    "health.term.freshness": "更新の新しさ（最大−45）",
    "health.archived": "このリポジトリはGitHubでアーカイブされています（読み取り専用。理由は、ページ上部の案内を参照）",
    "health.formulaNote":
      "スターなどの数値はGitHubの公開情報、更新日は最終コミット日をもとにしています。減点は最終コミットから90日で頭打ち（最大 −45点）になります。数値が大きいほど活発ですが、規模の大きいプロジェクトほど有利になる指標です。",

    "security.rated": "OpenSSF Scorecard {score} / 10",
    "security.unrated": "未評価",
    "security.unratedReason":
      "OSSALTは、このリポジトリの OpenSSF Scorecard の結果を取得できていません（未評価）。",
    "security.unratedWhy":
      "OSSALTは、OpenSSF が公開している Scorecard の結果（api.securityscorecards.dev）を、毎日のデータ更新で取得しています。公開されている結果は、OpenSSF が採点したリポジトリの分だけで、すべてのリポジトリが含まれるわけではありません。このリポジトリは、その公開結果が見つからなかったか、取得に失敗したため、未評価としています。",
    "security.unratedSelfCheck":
      "Scorecard は、公式のツール（github.com/ossf/scorecard）で、誰でもリポジトリを指定して実行できます。",
    "security.coverageTitle": "OSSALT全体の評価状況",
    "security.unratedCaution":
      "スコアが無いことを「安全」とも「危険」とも判断していません。導入を検討する際は、下の報告窓口やリリースの状況もあわせてご確認ください。",
    "security.mirrorReason":
      "GitHubのリポジトリがミラーのため、ミラーの設定を採点した Scorecard の点数は採用していません（対象外）。開発の場の状況は、公式の案内で確認してください。",
    "security.what":
      "OpenSSF Scorecard は、オープンソースプロジェクトのセキュリティ対策を第三者が機械的に採点する仕組みです。0〜10で、7.5以上が「良好」の目安です。",
    "security.checks": "主なチェック項目",
    "security.scanDate": "{date} 時点",
    "security.signals": "確認できた項目",
    "security.githubChecked": "GitHubの情報の確認日：{date}",
    "security.securityMd": "脆弱性の報告窓口（SECURITY.md）",
    "security.dependabot": "依存関係の自動更新（Dependabot）",
    "security.releases": "直近のリリース",
    "security.advisories": "既知の脆弱性（公開アドバイザリ）",
    "security.securityMdMissing": "SECURITY.mdは見つかりませんでした（他の窓口があるかは未確認）",
    "security.securityMdScope":
      "OSSALTが確認しているのは、リポジトリに SECURITY.md があるかどうかだけです。見つからなくても、READMEや公式サイトに報告の方法が書かれている場合があります。",
    "security.reportTitle": "脆弱性の報告窓口",
    "security.otherTitle": "そのほかの確認項目",
    "security.archivedWarning": "リポジトリがアーカイブされています。脆弱性が見つかっても修正されません。",
    "security.staleWarning": "最終コミットから{days}日経過しています（1年以上）。脆弱性の修正が行われない可能性があります。",

    "detail.overview": "概要",
    "detail.spec": "スペック",
    "detail.sameCategory": "同じカテゴリのツール",
    "detail.alternativesTo": "{competitor} の代替候補",
    "detail.official": "公式サイト",
    "detail.github": "GitHubリポジトリ",
    "detail.compare": "他の候補と比較する",
    "detail.notFound": "ツールが見つかりません",

    "alt.title": "SaaSから探す",
    "alt.lede":
      "使っている（あるいは検討している）SaaSを選ぶと、そのオープンソース代替候補を一覧できます。",
    "alt.h1": "{competitor} のオープンソース代替",
    "alt.ledeOne":
      "{competitor} の代わりに自前で動かせるオープンソースソフトは{n}件あります。",
    "alt.compareNote":
      "乗り換えを検討するときは、機能の一致度より「移行コスト」と「運用コスト」で見るほうが失敗しにくいです。下の表でライセンスとDocker対応を確認してください。",
    "alt.none": "このSaaSの代替候補はまだ登録されていません。",

    "cat.title": "カテゴリから探す",
    "cat.lede": "用途から探したいときはこちら。",
    "cat.h1": "{category} のオープンソース代替",
    "cat.count": "{n}件",
    "cat.empty": "このカテゴリにはまだツールがありません。",

    "guide.title": "自前で動かすソフトの選び方",
    "guide.lede":
      "オープンソースなら何でも安全、ということはありません。乗り換えで後悔しないための確認項目をまとめました。",

    "blog.title": "ブログ",
    "blog.lede": "セルフホストへの乗り換えを検討するときに役立つ、比較・実践情報をまとめています。",
    "blog.empty": "まだ記事がありません。",
    "blog.relatedTools": "関連ツール",
    "blog.published": "公開日",
    "blog.updatedNote": "更新日",

    "footer.dataNote":
      "掲載データはGitHubの公開情報とOpenSSF Scorecardから自動取得しています。",
    "footer.disclaimer":
      "各ツールのライセンス・提供条件は変更されることがあります。導入前に必ず公式サイトで最新の条件をご確認ください。",
    "footer.logoNotice":
      "掲載しているロゴマークはGitHub公開のプロフィール画像を表示しており、各ロゴの商標権はそれぞれの権利者に帰属します。",
    "footer.operator": "運営",
    "footer.terms": "利用規約",
    "footer.disclaimerPage": "免責事項",

    "contact.title": "お問い合わせ",
    "contact.lede":
      "掲載情報の訂正、ツールの追加リクエスト、広告・スポンサーに関するお問い合わせなどはこちらから。",

    "about.title": "このサイトについて",
    "privacy.title": "プライバシーポリシー",

    "common.updated": "最終更新",
    "common.backHome": "トップへ戻る",
    "common.required": "必須",
    "common.source": "出典",
    "common.readMore": "続きを読む",
  },
  en: {
    // 英語版を出すときはここを埋める（現状は日本語のみ表示）
  },
} as const;

export type Locale = keyof typeof MESSAGES;
export const DEFAULT_LOCALE: Locale = "ja";

/** 文言の取得。未定義ならキーをそのまま返す（開発時に気づけるように） */
export function t(
  key: keyof (typeof MESSAGES)["ja"],
  vars?: Record<string, string | number>,
  locale: Locale = DEFAULT_LOCALE
): string {
  const dict = MESSAGES[locale] as Record<string, string | undefined>;
  const fallback = MESSAGES.ja as Record<string, string>;
  let s = dict[key] ?? fallback[key] ?? String(key);
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      s = s.replaceAll(`{${k}}`, String(v));
    }
  }
  return s;
}

/** 公式のX（旧Twitter）のアカウントのURL（SITE.twitter から作る） */
export const X_URL = `https://x.com/${SITE.twitter.replace(/^@/, "")}`;
/** RSSフィードのパス（src/app/feed.xml/route.ts） */
export const FEED_PATH = "/feed.xml";
