/**
 * SaaS名のカタカナ・日本語の読み（検索の候補を出すためだけに使い、画面には出さない）。
 * キーは /alternatives/<slug>/ の slug。掲載が無くなった slug が残っていても害はない。
 */
export const SAAS_READINGS: Record<string, string[]> = {
  notion: ["ノーション"], slack: ["スラック"], chatwork: ["チャットワーク"], zapier: ["ザピアー", "ザピエル"],
  chatgpt: ["チャットGPT", "チャットジーピーティー"], "google-analytics": ["グーグルアナリティクス", "アナリティクス"],
  "google-photos": ["グーグルフォト"], "google-drive": ["グーグルドライブ"], "google-docs": ["グーグルドキュメント"],
  "google-calendar": ["グーグルカレンダー"], gmail: ["Gメール", "ジーメール"], dropbox: ["ドロップボックス"],
  shopify: ["ショッピファイ"], firebase: ["ファイアベース"], datadog: ["データドッグ"], figma: ["フィグマ"],
  "adobe-acrobat": ["アクロバット", "アドビ"], photoshop: ["フォトショップ"], salesforce: ["セールスフォース"],
  hubspot: ["ハブスポット"], tableau: ["タブロー"], miro: ["ミロ"], zoom: ["ズーム"], teamviewer: ["チームビューアー"],
  airtable: ["エアテーブル"], kintone: ["キントーン"], trello: ["トレロ"], asana: ["アサナ"], jira: ["ジラ"],
  confluence: ["コンフルエンス"], backlog: ["バックログ"], jooto: ["ジョートー"], wordpress: ["ワードプレス"],
  evernote: ["エバーノート"], obsidian: ["オブシディアン"], todoist: ["トゥドゥイスト"], discord: ["ディスコード"],
  "microsoft-teams": ["チームズ", "マイクロソフト"], "microsoft-365": ["オフィス", "マイクロソフト"], github: ["ギットハブ"],
  bitwarden: ["ビットウォーデン"], "1password": ["ワンパスワード"], stripe: ["ストライプ"], intercom: ["インターコム"],
  zendesk: ["ゼンデスク"], mailchimp: ["メールチンプ"], calendly: ["カレンドリー"], timerex: ["タイムレックス"],
  typeform: ["タイプフォーム"], formrun: ["フォームラン"], docusign: ["ドキュサイン"], cloudsign: ["クラウドサイン"],
  deepl: ["ディープエル"], freee: ["フリー"], misoca: ["ミソカ"], smarthr: ["スマートHR"], "king-of-time": ["キングオブタイム"],
  spotify: ["スポティファイ"], netflix: ["ネットフリックス"], youtube: ["ユーチューブ"], vimeo: ["ビメオ"],
  uipath: ["ユーアイパス"], cloudflare: ["クラウドフレア"], hotjar: ["ホットジャー"], pocket: ["ポケット"], peatix: ["ピーティックス"],
};
