---
description: "Plankaとは、Trelloに近い操作感で使える、自分のサーバーで動かすカンバン方式のタスク管理ツールです。複数人の操作がリアルタイムで反映されます。できること、Trelloとの違い、独自ライセンス（PLANKA Community License）の注意点を解説します。"
updated: "2026-12-11"
at_a_glance:
  what: "Plankaは、ボード・リスト・カードでタスクを管理する、セルフホスト型のカンバンです。無料で自分のサーバーで動かせるCommunity版と、有償のPro版があります。"
  good_for:
    - "Trelloのようなカンバンを、自分の組織の中だけで、自分のサーバーで使いたい人"
    - "画面が日本語で、Dockerで導入できるカンバンを探している人"
  not_for:
    - "取引先や顧客にもアカウントを渡して、同じボードで作業したい人（無料のライセンスでは認められていません）"
    - "Plankaを使ったサービスを、ほかの人や会社に有料で提供したい人（別の商用の契約が要ります）"
    - "サーバーの更新やバックアップを自分で行えない人"
  check:
    - "使う人が自分の組織の中だけか、社外の人も含むか"
    - "スマートフォン対応、カレンダー表示、SSOが要るか（READMEの比較表ではPro版の機能です）"
    - "ライセンスはPLANKA Community Licenseです（一般的なOSSライセンスではありません）"
verification:
  status: official
  checked_at: "2026-12-11"
  sources:
    - https://raw.githubusercontent.com/plankanban/planka/master/README.md
    - https://raw.githubusercontent.com/plankanban/planka/master/LICENSE.md
    - "https://raw.githubusercontent.com/plankanban/planka/master/LICENSES/PLANKA%20License%20Guide%20EN.md"
    - https://raw.githubusercontent.com/plankanban/planka/master/docker-compose.yml
    - https://docs.planka.cloud/docs/installation/docker/production-version/
  note: "公式GitHubのREADME（機能、Community版とPro版の比較表、Pro版への移行）、LICENSE.md（PLANKA Community License本文の許可・禁止の範囲）、ライセンスガイド（OSIの定義との関係、社外の人へのアカウント提供の例、ホスト型のプラン）、docker-compose.yml（SECRET_KEYの注意書き）、公式ドキュメントのDocker本番向けの手順（始め方）と、この解説の記述を照合した。開発の状況と日本語の画面・Dockerはこのサイトの掲載データによる。実機では動かしていない"
---

Planka（プランカ）は、ボード・リスト・カードでタスクを管理する、カンバン方式のツールです。Trelloに近い操作感で、自分のサーバーに入れて使います。公式GitHubのREADMEでは、無料で自分のサーバーで動かせるCommunity版と、有償のPro版が案内されています。この解説は、おもにCommunity版について書いています。

### できること

- **カンバンのボード**：プロジェクト、ボード、リスト、カードを作り、ドラッグ＆ドロップで動かします。
- **リアルタイムの反映**：公式の説明では、ほかの人の操作が、画面を再読み込みしなくても反映されます。
- **カードの中身**：Markdownの説明、添付ファイル、コメント、カスタムフィールド、期日、ストップウォッチがあります。
- **通知と連携**：公式の説明では、100以上の通知先に対応しています。WebhookとREST API、2要素認証もあります。
- 画面の日本語翻訳と、Dockerでの導入方法を確認できています。

### Trelloとの違い

Trelloは、アカウントを作ればすぐ使えるホスト型のサービスです。Plankaは、**データを自分のサーバーとデータベースに置ける**のが一番の違いです。その代わり、サーバーの用意や更新、バックアップは自分で行います。

READMEの比較表では、スマートフォンやタブレットへの対応、カレンダーやタイムラインの表示、テンプレート、SSO、PDFでの書き出しは、Pro版の機能です。同じTrelloの代わりとして、[Wekan](/tools/wekan/)や[Kanboard](/tools/kanboard/)も候補です（「[PlankaとWekanの違い](/compare/planka-vs-wekan/)」）。

### 始め方の目安

公式ドキュメントのDocker（本番向け）の手順では、公式の `docker-compose.yml` を取得し、`SECRET_KEY` と `BASE_URL` を設定します。管理者のユーザーをコマンドで作り、`docker compose up -d` で起動します。`docker-compose.yml` には、`SECRET_KEY` を例の値のままにすると、誰でもどのアカウントのトークンも作れてしまうという注意書きがあります。必ず自分で作った値に変えてください。

### 注意点

- **ライセンスは、一般的なOSSライセンスではありません。** PLANKA Community Licenseです。ソースコードは公開されていますが、公式のライセンスガイドも、OSI（オープンソースの定義を定める団体）の定義には合わないと説明しています。
- **無料で使えるのは、おもに自分たちの中での利用です。** ライセンス本文では、個人・趣味・教育の目的、自分の組織の中での利用、友人や家族などの範囲の私的なホスティングなどが認められています。
- **社外の人に使わせるときは注意が必要です。** 商用の利益のために、第三者向けのホスト型サービスとして運用することや、仕事で第三者とアカウントを共有することは禁じられています。公式ガイドの例では、取引先に社内のボードのログインを渡すことも認められていません。こうした使い方には、有償のライセンスか、公式のホスト型のプランが必要です。迷う場合は公式のライセンスガイドで確認してください。
- **Pro版への切り替えは一方向です。** READMEでは、Pro版からCommunity版には戻せないため、先にバックアップを取るよう案内されています。
- **開発は続いています。** 当サイトの掲載データ（2026年12月10日確認）では、最新のリリースは2026年11月5日、直近12か月のリリースは19件です。公開された脆弱性の情報（セキュリティアドバイザリ）は4件あり、更新は追い続ける必要があります。
- サーバーを自分で運用したくない場合や、社外の人と同じボードを使いたい場合は、Trelloなどのサービスのままのほうが手軽です。

[Trelloの代替](/alternatives/trello/)のページで、ほかの候補も比べられます。
