---
description: "Wiki.jsとは、Markdownで書けて、細かい権限設定ができる、Confluenceの代わりになるオープンソースの社内Wikiです。できること、BookStackとの違い、導入の目安を解説します。"
updated: "2026-12-22"
at_a_glance:
  what: "Markdownでも、見たままの画面でも書ける社内Wikiです。ページの場所ごとに細かい権限を決められます。"
  good_for:
    - "Markdownで社内の文書を書きたいチーム"
    - "ページの場所ごとに、見られる人を細かく分けたい組織"
    - "文書を、Gitのリポジトリにも残したいチーム"
  not_for:
    - "決まった階層で、迷わず整理したい会社"
    - "既存のドメインのサブフォルダーに置きたい人（公式に対応していません）"
  check:
    - "2.x系と3.x系のどちらで始めるか"
    - "専用のドメインかサブドメインを用意できるか"
    - "日本語の画面と検索が、自社の使い方で足りるか"
verification:
  status: official
  checked_at: "2026-12-22"
  sources:
    - https://github.com/requarks/wiki
    - https://github.com/requarks/wiki-docs/blob/master/install/requirements.md
    - https://github.com/requarks/wiki-docs/blob/master/install/upgrade.md
    - https://github.com/requarks/wiki-docs/blob/master/install/transfer.md
    - https://github.com/requarks/wiki-docs/blob/master/groups.md
    - https://github.com/requarks/wiki-docs/blob/master/editors.md
    - https://github.com/requarks/wiki-docs/blob/master/storage/git.md
    - https://github.com/requarks/wiki-docs/blob/master/locales.md
  note: "公式のREADMEと、2.x系の文書（必要な環境・更新・移行・権限・編集画面・Git・言語）を照合した。ログインの連携（Google・LDAP・SAMLなど）は今回照合していない。日本語の画面と日本語の検索は未確認。3.x系の要件は確認していない。実機では動かしていない"
---

Wiki.js（ウィキ・ジェイエス）は、社内の手順書やナレッジを書きためるためのWikiです。書き方を選べることと、ページの場所ごとに権限を決められることが特徴です。

### できること

- **書き方を選べる**：Markdown、見たままの形で書く画面、AsciiDoc、HTML。ページごとに後から変えられますが、書式の一部が失われる場合があります。
- **細かい権限**：グループごとに、できる操作と、対象になるページの場所を組み合わせて決めます。許可していない操作は、初期状態では禁止です。
- **Gitへの保存**：ページの内容を、専用のGitのリポジトリと同期できます。
- **ログインの連携**：社内の認証の仕組みとつなげます。
- **検索**：データベースの検索のほか、Elasticsearchなどの外部の検索も選べます。

### 2.x系と3.x系

公式の文書は、**2.x系と3.x系で分かれています**。このページの要件と手順は、2.x系のものです。始める前に、公式サイトでそれぞれの状態を確認してください。

データベースの選び方は、将来の移行に関わります。2.x系はMySQL、MariaDB、SQL Server、SQLiteでも動きますが、次の大きな版ではPostgreSQLだけになります。新しく始めるなら、PostgreSQLを選びましょう。

### 必要な環境（2.x系）

| 項目 | 公式の要件 |
| --- | --- |
| CPU | 1コアで動く。2コア以上を推奨 |
| メモリ | Linuxで1GB以上 |
| ディスク | 1GB以上を推奨。画像や動画を置くなら追加 |
| データベース | PostgreSQL 9.5以降を強く推奨 |
| Node.js | 22または24（Dockerなら不要） |
| ドメイン | 専用のドメインかサブドメイン |

`example.com/wiki` のような、サブフォルダーへの設置はできません。

### 始め方

公式のDockerイメージを、PostgreSQLと組み合わせて動かすのが分かりやすい方法です。Linux、macOS、Windowsに直接入れることもできます。

### 日本語で使うとき

最初の画面は英語です。ほかの言語は、管理画面の「Locales」から有志の翻訳をダウンロードして切り替えます。**日本語の翻訳がどこまで進んでいるかは、当サイトでは確認できていません。** 日本語の検索も、試用の段階で確かめてください。

### バックアップと更新

- 更新の前に、データベースを保存します。更新でデータベースの構造が変わると、**前の版には戻せません**。
- Docker Composeなら、新しいイメージを取得して作り直します。
- 別のサーバーへ移す公式の手順は、PostgreSQLを前提にしています。違う種類のデータベースへ、そのまま変換することはできません。

Gitへの同期は、本文を別の場所に残すのに役立ちます。ただし、利用者や権限の設定はデータベースにあるため、データベースの保存の代わりにはなりません。

### BookStackとの違い

[BookStack](/tools/bookstack/)は「棚・本・章・ページ」の決まった階層で整理します。Wiki.jsは、ページの場所を自分たちで設計します。**書く人が迷わないことを優先するならBookStack、構成と権限を作り込みたいならWiki.js**が選びやすいでしょう。

ライセンスはAGPL-3.0です。「[BookStackとWiki.jsの違い](/compare/bookstack-vs-wikijs/)」「[OutlineとWiki.jsの違い](/compare/outline-vs-wikijs/)」と、[Confluenceの代替](/alternatives/confluence/)もご覧ください。
