/**
 * VPSアフィリエイトリンク設定
 *
 * 方針: 日本向けサイトのため、日本のアフィリエイト（A8.net等）に対応した
 * 国内VPSのみを掲載する。海外事業者は報酬の受け取りが現金/クレジットいずれでも
 * 国内ASPを経由できないため、対象外とする。
 *
 * affiliateUrl が空の場合は officialUrl にフォールバックする（=未提携でもリンクは壊れない）。
 * affiliateUrl・trackingImageUrl は実際に成果報酬を計測している値なので、
 * 1文字も変えずに転記すること。
 *
 * 配列順は「公開されている最低月額の安い順」（下記、2026-12-29確認）。報酬額で並べ替えてはならない
 * （プライバシーポリシー第4節の約束:「紹介料の有無や金額によって変わることはありません」）。
 *
 * 2026-10-18 に運営者が確認し、2026-12-29 に公式ページで見直した「最低月額換算」の安い順:
 *   1. ConoHa VPS        326円/月（512MB、36か月契約の月額換算。月払いは460円）
 *   2. KAGOYA CLOUD VPS  506円/月（1GB、年額6,072円の月額換算。月払いは550円が上限）
 *   3. さくらのVPS        590円/月（512MB、年払いの月額換算。月払いは643円・最低3か月）
 *   4. Xserver VPS      1,265円/月（2GB、36か月契約の月額換算。月払いは1,980円）
 * 新規の申し込みを停止している会社は signupPaused に書く。再開したら消すこと（並び順は変えない）。
 * 料金が改定されたら、ここを更新して並べ替えること（報酬額では並べない）。
 */

export interface AffiliateVps {
  /** 国内VPSのみ。id は affiliate-track.ts の Umami イベントにそのまま渡る */
  id: "sakura" | "kagoya" | "xserver" | "conoha";
  name: string;
  officialUrl: string;
  affiliateUrl: string; // 空文字の場合は officialUrl を使用（=未提携）
  trackingImageUrl?: string; // A8.net等の1x1計測img
  description: string;
  recommendedFor: string;
  ctaLabel: string;
  /** 新規の申し込みを停止しているときだけ書く。公式の案内で確認した内容・日付・URL */
  signupPaused?: { note: string; checkedAt: string; source: string };
}

/**
 * 国内VPS 4社。すべてA8.net経由のアフィリエイトプログラムを持つ。
 *
 * | id       | 事業者        | ASP      | 成果報酬の目安（公式ページ・2026-09-26確認）        |
 * |----------|---------------|----------|----------------------------------------------------|
 * | conoha   | ConoHa VPS    | A8.net   | 1,000円 〜 最大53,900円（プラン・期間別）            |
 * | kagoya   | KAGOYA CLOUD  | A8.net   | 提携済み                                            |
 * | sakura   | さくらのVPS   | A8.net   | 提携済み                                            |
 * | xserver  | Xserver VPS   | A8.net   | 提携済み                                            |
 *
 * 出典:
 * - https://www.sakura.ad.jp/function/affiliate/
 * - https://www.kagoya.jp/partner/affili/
 * - https://vps.conoha.jp/affiliate/
 */
export const AFFILIATE_VPS: AffiliateVps[] = [
  {
    id: "conoha",
    name: "ConoHa VPS",
    officialUrl: "https://www.conoha.jp/vps/",
    affiliateUrl: "https://px.a8.net/svt/ejp?a8mat=4B3HQJ+LFMK2+50+4YQYYA",
    trackingImageUrl: "https://www17.a8.net/0.gif?a8mat=4B3HQJ+LFMK2+50+4YQYYA",
    description: "国内データセンター・時間課金。管理画面が分かりやすい。",
    recommendedFor: "国内サービスで安心して始めたい人",
    ctaLabel: "公式サイトで受付状況を見る",
    signupPaused: { note: "新規の申し込みを停止中（再開は未定）", checkedAt: "2026-12-29", source: "https://www.conoha.jp/news/?ap=2015055013" },
  },
  {
    id: "kagoya",
    name: "KAGOYA CLOUD VPS",
    officialUrl: "https://www.kagoya.jp/vps/",
    affiliateUrl: "https://px.a8.net/svt/ejp?a8mat=4BCKBS+7JHOMQ+7YE+NXMIQ",
    trackingImageUrl: "https://www16.a8.net/0.gif?a8mat=4BCKBS+7JHOMQ+7YE+NXMIQ",
    description: "完全定額制で追加料金なし。国内データセンター・日本語サポート。",
    recommendedFor: "費用を固定したい人・国産VPSを試したい人",
    ctaLabel: "公式サイトで詳細を見る",
  },
  {
    id: "sakura",
    name: "さくらのVPS",
    officialUrl: "https://vps.sakura.ad.jp/",
    affiliateUrl: "https://px.a8.net/svt/ejp?a8mat=4BCKBS+6W9S1E+D8Y+C9YHU",
    trackingImageUrl: "https://www16.a8.net/0.gif?a8mat=4BCKBS+6W9S1E+D8Y+C9YHU",
    description: "root権限つきで自由度が高く、国内でも運用実績が長い。",
    recommendedFor: "はじめてroot権限のサーバーを触る人",
    ctaLabel: "公式サイトで詳細を見る",
  },
  {
    id: "xserver",
    name: "Xserver VPS",
    officialUrl: "https://vps.xserver.ne.jp/",
    affiliateUrl: "https://px.a8.net/svt/ejp?a8mat=4B3HQJ+2LH2R6+CO4+25ES2Q",
    trackingImageUrl: "https://www19.a8.net/0.gif?a8mat=4B3HQJ+2LH2R6+CO4+25ES2Q",
    description: "国内サポート・日本語管理画面。テンプレートからの導入も簡単。",
    recommendedFor: "日本語サポート重視の初心者",
    ctaLabel: "公式サイトで受付状況を見る",
    signupPaused: { note: "新規の申し込みを停止中（2027年3月1日に再開の予定）", checkedAt: "2026-12-29", source: "https://vps.xserver.ne.jp/support/news_detail.php?view_id=20287" },
  },
];

/** 実際に使うリンクURLを取得（affiliateUrlがあればそちら、なければofficial） */
export function getAffiliateHref(v: AffiliateVps): string {
  return v.affiliateUrl.trim() ? v.affiliateUrl : v.officialUrl;
}

/** id から計測ピクセルURLを取得 */
export function getTrackingImageUrl(id: AffiliateVps["id"]): string | undefined {
  return AFFILIATE_VPS.find((v) => v.id === id)?.trackingImageUrl;
}

/**
 * 外部アフィリエイトリンクに付与する rel 属性。
 * sponsored（Googleの有料リンクの指針）に加え、nofollow も付ける（sponsored を解釈しない検索エンジン向け。
 * Googleは複数の値の併記を認めている）。
 */
export const AFFILIATE_REL = "sponsored nofollow noopener noreferrer";

/** 広告の枠に必ず添える短い表記（見出しの近くに出す） */
export const AD_NOTICE = "広告を含みます";
