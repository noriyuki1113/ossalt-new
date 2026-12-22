---
description: "BookStackとは、「本・章・ページ」の階層でマニュアルや手順書を整理できる、オープンソースの社内Wikiです。できること、向いている使い方、Wiki.jsとの違い、導入の目安を解説します。"
updated: "2026-12-22"
at_a_glance:
  what: "「棚・本・章・ページ」の階層で、マニュアルや手順書を整理できる社内Wikiです。画面の日本語翻訳もあります。"
  good_for:
    - "業務のマニュアルを、部署ごとに整理して置きたい会社"
    - "エンジニアでない人にも、迷わず書いてもらいたい会社"
    - "LinuxサーバーでPHPとMySQLを扱える担当者がいる会社"
  not_for:
    - "共用のレンタルサーバーで動かしたい人（公式に対応していません）"
    - "決まった階層ではなく、自由な構成で書きたい人"
    - "データベースのように表で情報を管理したい人"
  check:
    - "棚・本・章・ページの階層が、自社の資料に合うか"
    - "VPSなど、コマンドを実行できるサーバーを用意できるか"
    - "データベースと添付ファイルの両方を、バックアップできるか"
verification:
  status: official
  checked_at: "2026-12-22"
  sources:
    - https://github.com/BookStackApp/BookStack
    - https://www.bookstackapp.com/docs/admin/installation/
    - https://www.bookstackapp.com/docs/admin/backup-restore
    - https://www.bookstackapp.com/docs/admin/updates
    - https://www.bookstackapp.com/docs/user/content-overview/
    - https://www.bookstackapp.com/docs/user/roles-and-permissions
  note: "公式のREADMEと、インストール・バックアップ・更新の文書を照合した。内容の構成・編集画面・権限・検索・ログイン連携の記述は、2026-11-11に公式の文書と照合したもの。向き不向きは編集上の判断。実機では動かしていない"
---

BookStack（ブックスタック）は、社内の手順書やマニュアルを作るためのWikiです。情報を、本のような決まった階層で整理するのが特徴です。画面の日本語翻訳もあります。

### 情報の整理のしかた

| 階層 | 使い方の例 |
| --- | --- |
| 棚 | 総務部、営業部など、部署ごとのまとまり |
| 本 | 入社手続き、経費精算など、業務ごとのマニュアル |
| 章 | 申請する人向け、承認する人向けなど |
| ページ | 1つの手順 |

公式は、使う人に求めるのは基本的な文書作成の技能だけ、という考え方で作っています。自由な構成ができない代わりに、置き場所で迷いにくくなります。

### できること

- **2つの編集画面**：見たままの形で書く画面と、Markdownで書く画面。
- **権限**：役割ごとに、見られる本や編集できるページを決められます。
- **検索と履歴**：本文を検索でき、変更の履歴から前の版に戻せます。
- **ログインの連携**：OpenID Connect、SAML 2.0、LDAPに対応しています。

公式のデモサイト（demo.bookstackapp.com）で、入れる前に画面を試せます。

### 必要な環境

| 項目 | 公式の要件 |
| --- | --- |
| PHP | 8.1以降と、指定の拡張機能 |
| データベース | MySQL 5.7以降、またはMariaDB 10.2以降 |
| そのほか | Git、Composer 2.2以降、PHPが動くWebサーバー |

**共用のレンタルサーバーには、公式には対応していません。** WordPressが動くサーバーでも、BookStackが動くとは限らないので注意してください。メモリの最小の値は、この文書には書かれていません。

### 導入の選び方

- **Ubuntuのスクリプト**：公式が、Ubuntuの版ごとの導入用スクリプトを用意しています。新しいサーバーに入れる場合の近道です。
- **Docker**：コミュニティが提供するイメージが案内されています。BookStackの開発元が作ったものではない点を理解して選びます。
- **手作業**：PHPやLaravelの経験があると進めやすい、と案内されています。

### バックアップ

データベースとファイルの、**両方**が必要です。

- データベース：`mysqldump` で書き出す
- ファイル：`.env`（設定）、`public/uploads`（画像）、`storage/uploads`（添付ファイル）、`themes`（見た目の変更）

別の機器にも複製し、一度は戻す練習をしておくと安心です。

### 更新

標準の手順では、3つのコマンドで本体・部品・データベースを順に更新します。更新の前にバックアップを取り、版ごとの注意を確認します。必要なPHPの版が上がることもあります。

### 開発の場所

BookStackの開発は、GitHubからCodebergに移っています。不具合の報告や最新のソースコードは、Codeberg側を見てください。

### 向いていない場合

- ページの構成を自由に作りたい：[Wiki.js](/tools/wikijs/)や[Outline](/tools/outline/)も候補です。
- 独自の用途に大きく作り変えたい：公式は、本来の用途から離れた拡張のための土台としては設計していない、と説明しています。

ライセンスはMITです。「[BookStackとWiki.jsの違い](/compare/bookstack-vs-wikijs/)」「[BookStackとOutlineの違い](/compare/bookstack-vs-outline/)」と、[Confluenceの代替](/alternatives/confluence/)もご覧ください。
