---
description: "CrowdSecとは、ログやHTTPのリクエストから攻撃を見つけて、攻撃元のIPを遮断するオープンソースのセキュリティエンジンです。利用者どうしで攻撃元の情報を共有するブロックリストが特徴です。できること、Cloudflareとの違い、始め方の目安と、データの共有などの注意点を解説します。"
updated: "2026-12-11"
at_a_glance:
  what: "CrowdSecは、ログやHTTPのリクエストを分析して攻撃を見つけ、攻撃元のIPを遮断するオープンソースのセキュリティエンジンです。侵入検知・防御（IDS/IPS）とWAFを1つにまとめ、利用者で共有するブロックリストも使えます。"
  good_for:
    - "自分のLinuxサーバーへの総当たりのログインや、Webへの不審なアクセスを自動で止めたい人"
    - "fail2banのような遮断を、複数のサーバーやリバースプロキシでまとめて行いたい人"
  not_for:
    - "CDN（配信の高速化やキャッシュ）やDNSまで1つのサービスで済ませたい人（公式の説明にあるのは、検知と遮断です）"
    - "攻撃の情報をCrowdSecの中央のサーバーへ送りたくない人（送らない設定もありますが、無料のブロックリストの内容が変わります）"
  check:
    - "遮断を行う「Remediation Component」を、どこ（ファイアウォール、Nginx、Traefikなど）に入れるか"
    - "攻撃の情報（攻撃元のIPなど）を中央のサーバーへ送ることに、社内の方針として問題がないか"
    - "ライセンスはMITです"
verification:
  status: official
  checked_at: "2026-12-11"
  sources:
    - https://raw.githubusercontent.com/crowdsecurity/crowdsec/master/README.md
    - https://raw.githubusercontent.com/crowdsecurity/crowdsec/master/LICENSE
    - https://docs.crowdsec.net/docs/next/central_api/community_blocklist
    - https://docs.crowdsec.net/docs/next/central_api/intro
    - https://docs.crowdsec.net/u/bouncers/intro
    - https://docs.crowdsec.net/u/getting_started/intro
    - https://docs.crowdsec.net/u/getting_started/installation/linux/
  note: "公式GitHubのREADME・LICENSEと、機能・fail2banやWAFとの関係・ライセンスの記述を照合した。公式ドキュメント（Community Blocklist、Central API、Remediation Components、Getting Started、Linuxの導入）と、ブロックリストの条件・送られる情報・遮断の部品・対応環境・導入の手順を照合した。開発の状況はこのサイトの掲載データにもとづく。実機では動かしていない"
---

CrowdSec（クラウドセック）は、**サーバーへの攻撃を見つけて、攻撃元のIPを遮断する**ためのオープンソースのソフトです。公式GitHubのREADMEでは、侵入検知・防御（IDS/IPS）、WAF（Webアプリへの攻撃を防ぐ仕組み）、ボットの検知を1つにまとめたものと説明されています。利用者どうしで攻撃元の情報を持ち寄る仕組みが特徴です。

### できること

- **ログからの検知**：ログを読み、総当たりのログインやポートスキャンなどを見つけます。検知のルール（シナリオ）は最初から入っていて、公式のHubから追加もできます。
- **WAF**：AppSecという部品が、Webへのリクエストを調べます。READMEでは、Corazaをもとにしたもので、ModSecurityの形式のルールやOWASP Core Rule Setをそのまま読み込めると説明されています。
- **ボットへの対策**：怪しいリクエストに、JavaScriptで計算させる確認を返せます。公式の説明では、Googlebotのような確認済みのクローラーは通します。
- **検知と遮断を分けられる**：あるサーバーでログを分析し、別の場所（ファイアウォール、リバースプロキシ、CDN）で遮断できます。
- **Community Blocklist**：ほかの利用者が報告した攻撃元のIPを、前もって遮断できます。
- Dockerでの導入方法を確認できています。

### Cloudflareとの違い

Cloudflareは、クラウドで提供されるサービスです。CrowdSecは、**自分のサーバーの中で動かす検知と遮断の仕組み**です。公式の説明にあるのは、攻撃の検知、IPの遮断、WAF、ボットへの対策です。CDN（コンテンツの配信の高速化やキャッシュ）やDNSといった機能は、READMEには挙がっていません。そのため、代わりにできるのは、Cloudflareの機能のうち攻撃を見つけて止める部分です。配信の高速化などは、CrowdSecでは置き換えられません。

両方を組み合わせる使い方もあります。公式ドキュメントには、CrowdSecの判断をCloudflareのファイアウォールに送る部品（crowdsec-cloudflare-bouncer）が載っています。[Suricata](/tools/suricata/)とは、「[CrowdSecとSuricataの違い](/compare/crowdsec-vs-suricata/)」で比べています。

### 始め方の目安

公式ドキュメントでは、Linux、Windows、macOS、Docker、Kubernetesなどに対応しています。DebianやUbuntuでは、公式のリポジトリを追加してから、本体と遮断の部品をパッケージで入れます。

大事なのは遮断の部品です。公式ドキュメントでは、**CrowdSec本体だけでは何も遮断しない**と書かれています。実際に止めるのは「Remediation Component」（ドキュメントやコマンドではbouncerとも呼ばれます）で、ファイアウォール、Nginx、[Traefik](/tools/traefik/)、HAProxyなど、遮断したい場所に合わせて選びます。

### 注意点

- **攻撃の情報を中央のサーバーへ送ります。** 公式ドキュメントでは、警告が出ると、止める設定をしない限り、シナリオの名前とハッシュ、時刻、マシンのID、攻撃元のIP（わかる場合は位置の情報も）がCrowdSecの中央のAPIへ送られます。社内の方針で外部への送信に制限がある場合は、先に確認してください。
- **無料のブロックリストは、情報を送ることが条件です。** 公式ドキュメントでは、公式のシナリオを改変せずに使い、定期的に報告している無料の利用者が、通常のCommunity Blocklistを受け取れます。報告していない場合は、件数が少ないLite版になります。報告しなくても大きなリストを使えるのは、有料の利用者です。READMEでは、管理画面（Console）にも有料の機能があると案内されています。
- **SaaSのほうがよい場合もあります。** 配信の高速化やDNSまで1つのサービスで済ませたい場合や、サーバーの運用や検知のルールの調整に手をかけられない場合は、Cloudflareのようなサービスのほうが向いています。
- **開発は活発です。** このサイトの掲載データ（2026年12月9日確認）では、最新のリリースは2026年12月7日で、直近12か月のリリースは17件です。
- 日本語の画面と日本語ドキュメントは未確認です。必須の場合は、導入前に公式の情報で確認してください。
- ライセンスはMITです。公式GitHubのLICENSEファイルで確認できています。READMEによると、Hubの検知のルールもMITライセンスです。

[Cloudflareの代替](/alternatives/cloudflare/)のページで、ほかの候補も比べられます。
