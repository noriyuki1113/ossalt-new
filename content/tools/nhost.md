---
description: "Nhostとは、PostgreSQLとGraphQL（Hasura）を軸にしたオープンソースのバックエンド基盤です。認証、ストレージ、サーバーレス関数まで一式が揃います。できること、Firebaseとの違い、導入の目安と、セルフホストや無料枠などの注意点を解説します。"
updated: "2026-12-04"
at_a_glance:
  what: "Nhostは、PostgreSQLとGraphQLを軸にしたオープンソースのバックエンド基盤です。認証・ストレージ・関数まで一式が揃い、公式クラウドでも自分のサーバーでも使えます。"
  good_for:
    - "データはSQL（PostgreSQL）で持ちたいが、認証やファイル保存まで毎回自作したくない人"
    - "バックエンドの中身が公開されていて、クラウドからセルフホストへ移す道も残したい人"
  not_for:
    - "データベースの設計やGraphQLに触れずにアプリを作りたい人（先にPostgreSQLとGraphQLの基本が要ります）"
    - "日本語の画面や日本語ドキュメントが必須の人（いずれも未確認です）"
  check:
    - "自分のデータの持ち方が、NoSQLではなくSQL（PostgreSQL）のテーブル設計で合うか"
    - "使うのが公式クラウドか、セルフホストか（本番でのサポートの有無が変わります）"
    - "ライセンスはMITです"
verification:
  status: official
  checked_at: "2026-12-04"
  sources:
    - https://github.com/nhost/nhost/blob/HEAD/README.md
    - https://github.com/nhost/nhost/blob/HEAD/LICENSE
    - https://nhost.io/
    - https://nhost.io/pricing
    - https://docs.nhost.io/getting-started
    - https://docs.nhost.io/getting-started/local-development/cli
    - https://docs.nhost.io/platform/self-hosting
    - https://docs.nhost.io/platform/self-hosting/community
  note: "公式GitHubのREADME・LICENSE、公式サイト（トップと料金ページ）、公式ドキュメント（概要、CLIクイックスタート、セルフホスト）と、この解説の機能・導入の方法・料金・ライセンスの記述を照合した。実機では動かしていない"
---

Nhost（エヌホスト）は、**オープンソースのFirebase代替**を名乗るバックエンド基盤です。公式GitHubのREADMEでは、重視するものとして「オープンソース、GraphQL、SQL、開発体験」を挙げています。データベースはPostgreSQL、その上にHasuraがGraphQL APIを出す構成が軸です。CLIをはじめ、おもにGoで作られています。

### できること

- **データベースとGraphQL API**：土台はPostgreSQL（SQLのデータベース）です。その上にHasuraが即時のGraphQL APIを用意し、データの変化をリアルタイムに受け取る購読（サブスクリプション）、イベントトリガー、ロールに基づく認可が使えます。
- **認証**：ユーザーの登録・ログイン・管理が一式あります。公式料金ページでは、メールとパスワード、マジックリンク、SNSなどのOAuth、WebAuthn、2要素認証が挙げられ、ユーザー数は無制限とされています。
- **ストレージ**：ファイルのアップロードとダウンロード、CDNでの配信、ファイルごとの権限設定があります。
- **サーバーレス関数**：Node.js（JavaScriptとTypeScript）でバックエンド側の処理を書けます。
- **ローカル開発**：専用のCLIで、データベースのマイグレーションとHasuraのメタデータを管理しながら、Nhost一式を自分のPCで動かせます。
- **フロントエンドを選ばない**：公式ドキュメントにはReact、Next.js、Vue、Svelte、React Nativeなどのクイックスタートがあります。
- Dockerでの導入方法を確認できています。

### Firebaseとの違い

Firebaseは、Googleが運用するホスト型のサービスで、データの置き場はFirestoreなどのNoSQLが中心です。Nhostは、**データの中心がSQLのPostgreSQLで、APIはGraphQL**という組み立てが正反対に近い位置にあります。テーブルを設計してSQLの考え方でデータを扱える代わりに、NoSQL前提で作った既存アプリのデータの持ち方は、そのまま移すのではなく作り直しになります。もう1つの違いは中身の公開です。FirebaseはGoogleのサービスとして使うものですが、Nhostはコードが公開されたオープンソースで、公式クラウドに任せる使い方と、自分のサーバーで一式を動かす使い方が選べます。

### 始め方の目安

公式GitHubのREADMEでは、始め方が3つ案内されています。

1つ目は**公式クラウド**です。Nhostのダッシュボード（app.nhost.io）にサインインしてアプリを作れば終わりです。公式料金ページでは、無料のStarter（プロジェクト1つまで、データベース1GB）があり、Proは月25ドルからです。

2つ目は**CLIでのローカル開発**です。CLIを入れて、プロジェクトを作り、起動します。

```
brew install nhost/tap/nhost
nhost login
nhost init
nhost up
```

`nhost up` でDockerを使って一式がローカルで起動し、各サービスのURLが表示されます。ログイン（`nhost login`）は、クラウドの設定を取り込む場合などに使うもので、ローカルだけで開発するなら省略できます。npmなどで入れる方法（`npm install -g @nhost/cli`）も公式ドキュメントにあります。

3つ目は**セルフホスト**です。GitHubに置かれたDocker Composeの例を使って、Nhost一式を自分のサーバーで動かします。

### 注意点

- **セルフホストの公式の例は「実演目的のリファレンス実装」と位置づけられています。** 公式ドキュメントのCommunity Editionの説明では、GitHubのDocker Compose例は demonstration purposes（実演目的）の参考実装で、支援はDiscordやGitHubのコミュニティが窓口です。本番で使う場合は、構成の検討と運用の責任は自分側にあります。公式の支援が要る場合は、有償のサポート付きセルフホストなどの選択肢が公式ドキュメントに案内されています。
- **CLIはWindowsではそのまま使えません。** 公式ドキュメントでは、Windowsネイティブは未対応で、WSL2が必要とされています。
- **クラウドの無料枠には制限があります。** 公式料金ページでは、Starterはプロジェクト1つまでで、1週間の無活動でプロジェクトが一時停止します。本番用途ではPro（月25ドルから）以上が前提になります。
- **開発は活発です。** このサイトの掲載データ（2026年11月26日確認）では、最新のリリースは2026年11月23日で、直近12か月のリリースは187件です。
- 日本語の画面と日本語ドキュメントは未確認です。必須の場合は、導入前に公式の情報で確認してください。
- ライセンスはMITです。公式GitHubのLICENSEファイルで確認できています。

[Firebaseの代替](/alternatives/firebase/)のページで、ほかの候補も比べられます。
