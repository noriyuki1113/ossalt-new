---
description: "OpenSearchとは、大量のデータを速く探せる、オープンソースの検索エンジンです。Elasticsearchから分かれて作られました。必要な設定、Dockerでの始め方、パスワードの決まり、MeilisearchやElasticsearchとの選び方を解説します。"
updated: "2026-12-23"
at_a_glance:
  what: "大量の文章やログを、速く検索して集計するためのサーバーです。"
  good_for:
    - "Apache-2.0の検索エンジンを使いたい会社"
    - "ログを集めて、調べたいチーム"
    - "文章と数字を、一緒に探したい開発者"
  not_for:
    - "小さなサイトに、検索の窓だけを付けたい人"
    - "メモリの少ないサーバーを使う人"
  check:
    - "メモリが4GB以上あるか"
    - "9200番のポートを、外に出していないか"
    - "日本語の文章で、正しく見つかるか"
verification:
  status: official
  checked_at: "2026-12-23"
  sources:
    - https://github.com/opensearch-project/OpenSearch
    - https://github.com/opensearch-project/documentation-website/blob/main/_install-and-configure/install-opensearch/docker.md
  note: "公式のリポジトリと、Docker導入の文書を照合した。日本語の検索の部品は、名前と動作を確認していない。実機では動かしていない"
---

OpenSearch（オープンサーチ）は、**大量の文章、商品、ログなどを速く探すためのサーバー**です。Elasticsearchの、Apache-2.0だった時のコードを含んで作られています。検索だけでなく、数を集計してグラフにすることもできます。

### できること

- **全文検索**：文章の中の言葉から、近いものを探します。
- **ログの調査**：多くのサーバーの記録を、1つの場所で調べます。
- **集計**：日ごとの件数や、多い順の表を作ります。
- **意味の検索**：文章を数字の並びに変え、似た内容を探せます。
- **画面**：OpenSearch Dashboardsを足すと、グラフと検索の画面を使えます。

Dockerでの導入方法を確認できています。

### 必要な設定

| 項目 | 公式の説明 |
| --- | --- |
| Docker Desktopのメモリ | 4GB以上 |
| `vm.max_map_count` | 262144以上 |
| 9200番 | データを読み書きするAPI |
| 9600番 | 動作を調べるための入口 |
| 5601番 | Dashboardsの画面 |

`vm.max_map_count` は、コンテナの中ではなく、動かすパソコンやサーバーの側で変えます。これを忘れると起動に失敗しやすくなります。

### 試す手順（Docker）

1. Linuxでは `/etc/sysctl.conf` に `vm.max_map_count=262144` を書き、`sudo sysctl -p` で反映します。
2. 長くて複雑なパスワードを用意します。
3. 次の命令で、1台だけの試験用の環境を動かします。

```bash
docker run -d -p 127.0.0.1:9200:9200 \
  -e "discovery.type=single-node" \
  -e "OPENSEARCH_INITIAL_ADMIN_PASSWORD=長い新しいパスワード" \
  opensearchproject/opensearch:latest
```

4. 小さなデータを10件入れ、言葉で探します。

2.12から、最初のパスワードを自分で決める必要があります。**弱いパスワードだと、OpenSearchは起動しません。**

### 本番の前に変えること

- 最初から入っている証明書と利用者は、見本です。自分のものに替えます。
- 見本の設定にある `DISABLE_SECURITY_PLUGIN=true` は、試験だけに使います。
- 9200番は、アプリのサーバーからだけ届くようにします。
- 1台が止まっても困るなら、複数のサーバーで動かします。

### 日本語で使うとき

日本語は、言葉の間に空白がありません。そのままでは、期待どおりに見つからないことがあります。日本語を言葉に分ける部品と設定を調べ、自社の商品名や略した言葉を20個ほど試してから決めましょう。

### Elasticsearchとの選び方

| 大事なこと | 考え方 |
| --- | --- |
| ライセンスを単純にしたい | OpenSearchはApache-2.0 |
| 今のElasticの機能を使っている | そのまま移れるとは限らない |
| AWSで管理を任せたい | 対応するサービスを比べる |

2つは別々に開発が進んでいます。アプリの部品も、OpenSearch用のものを選んでください。

### バックアップと更新

動いている間のフォルダーを写すだけでは、正しく戻せないことがあります。「スナップショット」の機能を使い、別の場所に残します。`docker compose down -v` は、**データも消す命令**なので注意してください。大きな更新の前に、写しの環境で索引を読めるか確かめます。

### ほかの候補

- **サイトや商品の検索を、簡単に作る**：[Meilisearch](/tools/meilisearch/)や[Typesense](/tools/typesense/)があります。
- **元のElasticの製品を使う**：公式のElasticsearchを選びます。
- **ログの調査が中心**：[OpenObserve](/tools/openobserve/)があります。

ライセンスはApache-2.0です。[Elasticsearchの代替](/alternatives/elasticsearch/)のページも参考にしてください。
