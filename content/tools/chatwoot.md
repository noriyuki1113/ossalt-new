---
description: "Chatwootとは、Webサイトのチャット、メール、SNSなどからの問い合わせを1つの画面で対応できる、IntercomやZendeskの代わりになるオープンソースのカスタマーサポートツールです。できること、導入の目安を解説します。"
updated: "2026-12-22"
at_a_glance:
  what: "Webサイトのチャットやメールなど、複数の窓口への問い合わせを、1つの画面でチーム対応するツールです。"
  good_for:
    - "問い合わせの窓口が複数あり、対応の漏れや重複を減らしたい会社"
    - "自社のWebサイトに、チャットの窓を置きたい会社"
    - "LinuxとDockerを扱える担当者がいる会社"
  not_for:
    - "問い合わせがメールだけで、件数も少ない会社"
    - "サーバーを管理する担当者がいない会社"
    - "有料版の機能を、無料で使いたい会社"
  check:
    - "使いたい窓口（SNSやメッセージアプリ）に対応しているか"
    - "4コア・メモリ4GB以上のサーバーを用意できるか"
    - "使いたい機能が、無料のCommunity Editionにあるか"
verification:
  status: official
  checked_at: "2026-12-22"
  sources:
    - https://github.com/chatwoot/chatwoot
    - https://github.com/chatwoot/chatwoot/blob/develop/LICENSE
    - https://github.com/chatwoot/chatwoot/blob/develop/enterprise/LICENSE
    - https://github.com/chatwoot/docs/blob/main/self-hosted/deployment/requirements.mdx
    - https://github.com/chatwoot/docs/blob/main/self-hosted/deployment/docker.mdx
    - https://github.com/chatwoot/docs/blob/main/self-hosted/faq.mdx
  note: "公式のREADME・ライセンスと、必要な環境・Docker・よくある質問の文書を照合した。バックアップの対象は、公式の構成（PostgreSQLと添付ファイルの保存先）から整理したもので、公式のバックアップ手順ではない。向き不向きは編集上の判断。実機では動かしていない"
---

Chatwoot（チャットウート）は、お客様からの問い合わせを、窓口の種類に関係なく1つの画面で対応するツールです。公式は、Intercom・Zendesk・Salesforce Service Cloudの代わりと説明しています。画面の日本語翻訳もあります。

### できること

- **窓口をまとめる**：Webサイトのチャット、メール、SNSなどの問い合わせを、同じ受信箱で扱えます。
- **分担する**：担当者の自動割り当て、チーム、ラベルで、だれが対応しているかが分かります。
- **早く返す**：定型文、キーボードでの操作、営業時間外の自動返信を設定できます。
- **お客様の情報**：過去のやりとり、メモ、独自の項目を、連絡先ごとに残せます。
- **振り返る**：会話・担当者・窓口ごとの集計と、満足度の調査があります。
- **連携**：Slack、Shopify、Google翻訳などとつなげます。

### 必要な環境

| 項目 | 公式の要件 |
| --- | --- |
| CPU | 4コア以上を推奨（1日10,000件の会話まで） |
| メモリ | 4GB以上が必須（同上）。更新時に備えて1GB以上のスワップも用意 |
| データベース | PostgreSQLだけに対応。5〜10GB以上の空き |
| そのほか | Redis 7.0以降を推奨 |
| OS | 公式に対応するのはUbuntu 20.04。Windowsでは仮想マシンを使う |

1日20,000件までなら、8コア・メモリ8GBが目安です。小さなチームでも、軽いツール用の最小のサーバーでは足りません。

### 始め方

公式の手順は、Docker Composeを使います。

1. 設定ファイル（`.env`）と `docker-compose.yaml` を取得する
2. データベースとRedisのパスワードを変える
3. データベースを準備するコマンドを実行する
4. 起動して、Nginxなどを前に置き、HTTPSで公開する

初期設定では、サーバーの外から直接は開けません。公開には、独自ドメインとNginxなどの設定が必要です。

### 更新とバックアップ

Dockerのイメージを新しくしたら、データベースを準備するコマンドをもう一度実行します。更新の前に、PostgreSQLのデータと、添付ファイルの保存先を複製しておきましょう。添付ファイルは、S3互換の外部ストレージにも置けます。

### 無料と有料の違い

- **Community Edition**：MITライセンスです。社内で使うことも、改変して使うこともできます。
- **Enterprise Edition**：本番で使うには、利用者の数に合った有料の契約が必要です。ソースコードでは `enterprise/` フォルダーの中が対象です。

画面のロゴなどを自社のものに変える機能は、Enterprise Editionの有料プランで提供されています。Community Editionでは、ソースコードを直して変えることになります。

### 日本の会社で使うときに確かめること

- **窓口**：国内でよく使われるサービスとつなげるかは、公式の対応一覧で確認してください。
- **翻訳**：翻訳は有志が参加するCrowdinで管理されています。英語のまま残る画面がないか、試用で確かめると安心です。
- **個人情報**：問い合わせには氏名や連絡先が含まれます。閲覧できる人と保存期間を決めておきましょう。

### 向いていない場合

メールの問い合わせが中心なら、[Zammad](/tools/zammad/)や[FreeScout](/tools/freescout/)も比べてください。サーバーの管理を避けたい場合は、公式のクラウド版か、ほかのSaaSが向いています。

ほかの候補は、[Intercomの代替](/alternatives/intercom/)と[Zendeskの代替](/alternatives/zendesk/)で比べられます。
