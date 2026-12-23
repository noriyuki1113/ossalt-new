---
description: "Teableとは、PostgreSQLの上に作る、表計算のような画面のノーコードのデータベースです。Airtableの代わりに自分のサーバーで動かせます。できること、Airtableとの違い、注意点を解説します。"
updated: "2026-12-23"
at_a_glance:
  what: "表計算のような画面でデータベースを作るツールです。データはPostgreSQLに保存します。"
  good_for:
    - "Airtableのような表を、自分のサーバーに置きたい人"
    - "PostgreSQLのデータを、ほかの道具でも使いたいチーム"
    - "Excelの台帳を、複数人で使いたい会社"
  not_for:
    - "サーバーの管理をしたくない人"
    - "AIなどの機能を、すべて無料で使いたい人"
  check:
    - "無料の版（community）を、選んでいるか"
    - "必要な機能が、どの版に入るか"
    - "メモリ4GBのサーバーを、用意できるか"
verification:
  status: official
  checked_at: "2026-12-23"
  sources:
    - https://help.teable.ai/en/deploy/docker
    - https://teable.ai/pricing
    - https://github.com/teableio/teable/blob/HEAD/README.md
    - https://github.com/teableio/teable/blob/HEAD/LICENSE
  note: "公式のDocker導入、料金、README、LICENSEを照合した。料金は確認日の米ドルの表示。無料の版と有料の版の、機能の細かい差は確認できていない。実機では動かしていない"
---

Teable（ティーブル）は、**表計算のような画面で、データベースを作る**ノーコードのツールです。見た目は表ですが、中身はPostgreSQLに保存します。

### できること

- **表の編集**：セルの入力、数式、並べ替え、絞り込みを使えます。
- **見せ方の切り替え**：同じデータを、表以外の形でも見られます。
- **表のつながり**：顧客と注文のように、別の表と結びます。
- **集計**：合計や平均、グループごとの数を出せます。
- **取り込みと書き出し**：CSVとExcelのファイルを扱えます。

画面の日本語翻訳を確認できています。

### 必要な環境

0〜50人ほどで使う場合の、公式の目安です。

| 項目 | 目安 |
| --- | --- |
| CPU | 2コア以上 |
| メモリ | 4GB以上 |
| ディスク | 空き40GB以上 |
| 一緒に使うもの | PostgreSQL、Redis |

### 版を間違えない

Dockerのイメージは2種類あります。

- `teable-community`：AGPL-3.0の、無料の版です。
- `teable`：すべての機能が入った版です。有料の機能を使うには、契約が必要です。

**無料で使い続けたいなら、名前に `community` が付くほうを選びます。** AIやアプリ作成の機能は、もう一方の版が必要です。

### 始める手順

1. 専用のフォルダーに、公式の `docker-compose.yaml` と `.env` を置きます。
2. データベース、Redis、`SECRET_KEY` に、強い値を入れます。
3. `PUBLIC_ORIGIN` を、実際に開くアドレスにします。
4. 起動して、3000番のポートを開きます。
5. **最初に作った人が、管理者になります。** 外へ公開する前に登録を済ませます。

例の構成は、PostgreSQLのポートも外に向けて開きます。使わないなら、設定から外してください。

### Excelから移すとき

- 1つの列に、数字と文字を混ぜないようにします。
- 結合したセルは、先に分けます。
- 同じ会社名などの、書き方の違いをそろえます。
- 数百行で試し、日付と計算の結果を確かめます。

### バックアップと更新

PostgreSQL、添付ファイル、`.env` を控えます。更新は、新しいイメージを取り、起動し直します。当サイトの掲載データでは、公開された弱点の情報もあるため、更新を後回しにしないでください。

### クラウド版とAirtableとの違い

クラウドの無料プランは、1,000行までです。有料は、年払いで1人月13.33ドルからです（確認日の表示）。Airtableは、外部との連携や使い方の情報が豊富です。Teableは、データを自分のPostgreSQLに置けることが違いです。

- **今あるデータベースにつなぐ**：[NocoDB](/tools/nocodb/)があります（「[NocoDBとTeableの違い](/compare/nocodb-vs-teable/)」）。
- **業務の画面も作る**：[NocoBase](/tools/nocobase/)があります（「[NocoBaseとTeableの違い](/compare/nocobase-vs-teable/)」）。
- **手軽な表のデータベース**：[Baserow](/tools/baserow/)もあります。

AGPL-3.0の版を改変して、ほかの人にネットワークで使わせる場合は、ソースコードの公開が必要になることがあります。[Airtableの代替](/alternatives/airtable/)のページで、ほかの候補も比べられます。
