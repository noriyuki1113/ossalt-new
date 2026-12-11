---
description: "Flarumとは、PHPで作られた、軽くてシンプルなオープンソースのフォーラム（掲示板）のソフトです。拡張機能で機能を足していく作りです。できること、Circleとの違い、始め方の目安と、メールの設定やリアルタイム機能の条件などの注意点を解説します。"
updated: "2026-12-11"
at_a_glance:
  what: "Flarumは、自分のサイトに話し合いの場（フォーラム）を置くための、PHP製のオープンソースのソフトです。本体はシンプルにして、必要な機能を拡張機能で足していきます。"
  good_for:
    - "PHPが動くサーバーで、コミュニティの掲示板を自分で運営したい人"
    - "まずはシンプルに始めて、必要になった機能を拡張機能で足したい人"
  not_for:
    - "サーバーの管理やメールの設定をしたくない人"
    - "日本語の画面が必須で、自分で確かめる手間をかけられない人（当サイトでは未確認です）"
  check:
    - "サーバーがPHP 8.2以上（配布パッケージは8.3推奨）と、対応するデータベースを使えるか"
    - "リアルタイム更新が要るか（常に動く処理が必要で、多くの共用サーバーでは使えません）"
    - "ライセンスはMITです"
verification:
  status: official
  checked_at: "2026-12-11"
  sources:
    - https://raw.githubusercontent.com/flarum/framework/2.x/README.md
    - https://raw.githubusercontent.com/flarum/framework/2.x/LICENSE.md
    - https://raw.githubusercontent.com/flarum/flarum/2.x/README.md
    - https://raw.githubusercontent.com/flarum/flarum/2.x/composer.json
    - https://raw.githubusercontent.com/flarum/flarum/2.x/LICENSE
    - https://flarum.org/
    - https://docs.flarum.org/
    - https://docs.flarum.org/install
    - https://docs.flarum.org/extensions/
    - https://docs.flarum.org/languages/
    - https://docs.flarum.org/mail/
    - https://raw.githubusercontent.com/flarum/realtime/2.x/README.md
  note: "公式GitHub（framework・flarumリポジトリ）のREADME・LICENSE・composer.jsonと、公式サイトのトップ、公式ドキュメント（概要、インストール、拡張機能、言語、メール）、realtime拡張機能のREADMEを、この解説の機能・同梱の拡張機能・必要な環境・導入の方法・注意点・ライセンスの記述と照合した。開発の状況は当サイトの掲載データによる。実機では動かしていない"
---

Flarum（フララム）は、自分のサイトに話し合いの場を置くための、**フォーラム（掲示板）のソフト**です。公式のREADMEでは、シンプルさを重視した議論の場と紹介されています。サーバー側はPHP、画面はMithril（公式の説明では、軽くて速いJavaScriptの仕組み）で作られています。

### できること

- **話題ごとの議論**：話題を立てて返信し合えます。タグで話題を分けられます。
- **拡張機能で機能を足す作り**：公式の標準構成（composer.json）には、tags（タグ）、likes（いいね）、mentions（メンション）、flags（通報）、approval（投稿の承認）、lock（話題のロック）、markdown、messages、realtime（リアルタイム更新）などが含まれています。
- **軽い画面**：公式のREADMEでは、余計なものを省いた速くてシンプルな作りと説明されています。

### Circleとの違い

Circleは、コミュニティの場を外部のサービスに任せて使う形です。Flarumは、**フォーラムを自分のサーバーで動かし、データを自分で持つ**形です。その代わり、サーバーの用意や更新は自分で行います。ほかのフォーラムのソフトと比べるなら、[Discourseとの比較](/compare/discourse-vs-flarum/)や[NodeBBとの比較](/compare/flarum-vs-nodebb/)も参考になります。

### 始め方の目安

公式のインストールの手順では、ApacheかNginx、PHP 8.2以上（作成済みのアーカイブでは8.3が推奨）、データベース（MySQL、MariaDB、SQLite、PostgreSQLのいずれか）が必要です。Composerか、作成済みのアーカイブで設置し、ブラウザの画面の案内に沿って初期設定をします。

### 注意点

- **メールの設定は早めに済ませましょう。** 公式ドキュメントでは、設定が正しくないと、利用者の登録のときにエラーになると書かれています。
- **リアルタイム更新には条件があります。** 公式のrealtime拡張機能のREADMEでは、常に動く処理とキュー（順番待ちの仕組み）が必要で、多くの共用サーバーでは使えないと書かれています。
- **拡張機能の管理には注意が要ります。** 管理画面から入れる仕組みでは、管理者がどんなパッケージでも入れられるため、管理者全員を信頼できる場合だけ使うよう案内されています。
- **日本語の画面とDockerでの導入方法は未確認です。** 言語は、言語パックを拡張機能と同じ方法で入れます。
- サーバーの管理に手をかけられないなら、外部のサービスのほうが向いています。
- 開発は活発です。このサイトの掲載データ（2026年12月8日確認）では、最新のリリースは2026年12月4日で、直近12か月のリリースは28件です。
- ライセンスはMITです。公式GitHubのLICENSEファイルで確認できています。

[Circleの代替](/alternatives/circle/)のページで、ほかの候補も比べられます。
