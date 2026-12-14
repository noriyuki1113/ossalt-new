---
description: "Logtoとは、自分のアプリやSaaSにログインの仕組みを組み込むための、OIDCとOAuth 2.1に対応した認証基盤です。Auth0の代わりに自分のサーバーで動かせます。できること、Auth0との違い、OSS版の始め方と注意点を解説します。"
updated: "2026-12-14"
at_a_glance:
  what: "Logtoは、アプリにログイン画面・ソーシャルログイン・多要素認証・権限管理を組み込む認証基盤です。OSS版を自分のサーバーで動かすか、公式のクラウドを使えます。"
  good_for:
    - "自分のWebアプリやSaaSに、ログインと権限管理を自分のサーバーで組み込みたい開発者"
    - "Auth0のような認証の仕組みを、OIDCやOAuth 2.1の標準に沿って使いたい人"
  not_for:
    - "コードを書かずに、既存のSaaSへの社員のログインだけをまとめたい人（Logtoは、自分で作るアプリにSDKなどで組み込む前提です）"
    - "認証基盤のサーバーとデータベースを、自分で運用・更新できない人"
  check:
    - "OSS版で、管理者を何人置く必要があるか（初期状態では複数の管理者を設定できません）"
    - "サーバーの目安（公式ドキュメントでは2 vCPU・メモリ8GiB・ディスク256GiB）を用意できるか"
    - "使いたい言語やフレームワークのSDKがあるか"
verification:
  status: official
  checked_at: "2026-12-14"
  sources:
    - https://raw.githubusercontent.com/logto-io/logto/master/README.md
    - https://raw.githubusercontent.com/logto-io/logto/master/LICENSE
    - https://docs.logto.io/logto-oss/get-started-with-oss
  note: "公式GitHubのREADME（機能、対応する標準、SDKの数、始め方、ライセンス）、LICENSE（MPL-2.0の本文）、公式ドキュメントのOSS版の始め方（サーバーの目安、ポート、Docker Composeを本番に使わない注意、管理者の人数）と、この解説の記述を照合した。開発の状況・日本語の画面・Dockerはこのサイトの掲載データによる。実機では動かしていない"
---

Logto（ログト）は、自分が作るWebアプリやSaaSに、ログインの仕組みを組み込むための認証基盤です。公式GitHubのREADMEでは、OIDCとOAuth 2.1、SAMLに対応し、マルチテナント、企業向けのSSO、ロールに基づく権限管理（RBAC）を備えると説明されています。ライセンスはMPL-2.0です。

### できること

- **ログインの画面と流れ**：会員登録、ログイン、ソーシャルログイン、多要素認証（MFA）、SSOの画面と流れがあらかじめ用意されています。画面は自分で調整できます。
- **組織とマルチテナント**：組織ごとの権限、メンバーの招待など、SaaSでよく使う仕組みがあります。
- **SDK**：READMEでは、React、Next.js、Vue、Flutter、Go、Pythonなど30以上のフレームワーク向けのSDKが案内されています。
- **外部のIDとの連携**：Google、Facebook、Azure AD、Oktaなどと連携できます。
- **AIエージェント向けの構成**：READMEでは、Model Context Protocol（MCP）やエージェントを使う構成にも対応すると説明されています。
- 管理画面の日本語翻訳と、Dockerでの導入方法を確認できています。

### Auth0との違い

Auth0は、認証の仕組みをクラウドのサービスとして提供します。Logtoは、**OSS版を自分のサーバーで動かし、利用者のデータを自分のデータベースに置ける**のが違いです。公式のクラウド（Logto Cloud）もあり、運用を任せることもできます。

同じ認証基盤の候補には、[Keycloak](/tools/keycloak/)や[ZITADEL](/tools/zitadel/)、[authentik](/tools/authentik/)があります（「[KeycloakとLogtoの違い](/compare/keycloak-vs-logto/)」「[LogtoとZITADELの違い](/compare/logto-vs-zitadel/)」）。

### 始め方の目安

READMEでは、手元で試す方法として、公式の `docker-compose.yml` を使う方法と、Node.jsとPostgreSQLで動かす方法が案内されています。公式ドキュメントのOSS版の始め方では、認証の本体がポート3001、管理画面がポート3002で動きます。

### 注意点

- **試す用のDocker Composeは、本番に使いません。** 公式ドキュメントでは、付属のデータベースが起動のたびに作り直され、データが消えるため、本番に使わないよう注意しています。本番では、データベース（PostgreSQL）を別に用意し、接続先を設定します。
- **サーバーにはある程度の余裕が要ります。** 公式ドキュメントでは、最低の目安を2 vCPU、メモリ8GiB、ディスク256GiBとしています。
- **OSS版は、初期状態では管理者を複数人にできません。** 公式ドキュメントでは、セルフホスト向けのライセンスを入れるとメンバーを招待できると案内されています。Logto Cloudにはチームで管理する機能があります。
- **開発は続いています。** 当サイトの掲載データ（2026年12月14日確認）では、最新のリリースは2026年12月7日、直近12か月のリリースは15件です。公開された脆弱性の情報（セキュリティアドバイザリ）は36件あります。認証は攻撃されやすい部分なので、更新は必ず追ってください。

[Auth0の代替](/alternatives/auth0/)のページで、ほかの候補も比べられます。
