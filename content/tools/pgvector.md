---
description: "pgvectorとは、PostgreSQLにベクトルの類似検索を追加する、オープンソースの拡張機能です。できること、導入の流れ、Pineconeとの違い、向く人と注意点を、公式READMEをもとに整理します。"
updated: "2026-12-23"
at_a_glance:
  what: "PostgreSQLに、意味の近い文章や画像を探す機能を加える拡張です。普段のデータと一緒に扱えます。"
  good_for:
    - "すでにPostgreSQLを使っている開発者"
    - "権限や日付などの条件と、意味の検索を合わせたい人"
    - "データベースを、増やしたくないチーム"
  not_for:
    - "PostgreSQLを使わない人"
    - "とても大きなデータで、検索だけを強くしたい人"
  check:
    - "使うモデルの、ベクトルの次元の数"
    - "PostgreSQLの版が、13以上か"
    - "絞り込んだとき、結果の数が足りるか"
verification:
  status: official
  checked_at: "2026-12-23"
  sources:
    - https://github.com/pgvector/pgvector
    - https://github.com/pgvector/pgvector/blob/HEAD/LICENSE
  note: "公式のREADMEとLICENSEを照合した。検索の速さと正確さは、データで変わるため確認していない。実機では動かしていない"
---

pgvectorは、**PostgreSQLに、意味の近いものを探す機能を加える**拡張です。文章や画像を数字の並び（ベクトル）に変えて保存し、似ている順に取り出します。社内文書をAIで探す仕組み（RAG）で、よく使われます。

### できること

- **一緒に保存**：文章、作成者、日付、ベクトルを、同じ表に置けます。
- **条件つきの検索**：「自分の部署の文書だけ」といった条件を、SQLで足せます。
- **今の運用を使う**：権限やバックアップは、PostgreSQLの方法のままです。
- **多くの言語から利用**：PostgreSQLにつながる言語なら使えます。

文章をベクトルに変えるのは、別のAIモデルの仕事です。pgvectorだけではできません。

### 始める手順

PostgreSQL 13以上が必要です。試すなら、公式のDockerイメージ（`pgvector/pgvector`）が簡単です。クラウドのPostgreSQLでは、対応しているかを先に見ます。

```sql
CREATE EXTENSION vector;
CREATE TABLE items (id bigserial PRIMARY KEY, embedding vector(3));
INSERT INTO items (embedding) VALUES ('[1,2,3]'), ('[4,5,6]');
SELECT * FROM items ORDER BY embedding <=> '[3,1,2]' LIMIT 5;
```

`vector(3)` の数字は、使うモデルの次元に合わせます。`<=>` は、コサイン距離で比べる記号です。

### 索引の選び方

件数が少ないうちは、索引なしで正確に探せます。遅くなってから、次を試します。

| 索引 | よい点 | 注意点 |
| --- | --- | --- |
| HNSW | 速さと正確さのバランスがよい | 作る時間とメモリが多い |
| IVFFlat | 早く作れ、メモリが少ない | データを入れたあとに作る |

索引を使うと、すべてを調べないため、結果が少し変わります。正確な検索の結果と比べてから使ってください。

### つまずきやすい点

- **次元の上限**：`vector` 型の索引は、2,000次元までです。大きいモデルでは、4,000次元までの `halfvec` を使います。
- **結果が足りない**：索引で探したあとに絞り込むため、件数が減ることがあります。続けて探す設定（iterative scan）を使います。
- **索引を作るのが遅い**：`maintenance_work_mem` を、サーバーに合わせて増やします。
- **モデルの変更**：別のモデルのベクトルとは比べられません。すべて作り直します。

### 更新とバックアップ

ふだんのPostgreSQLの控えに、ベクトルも入ります。戻す先にも、pgvectorを入れておきます。更新では、新しい版を入れたあと、データベースごとに `ALTER EXTENSION vector UPDATE;` を実行します。

### ほかの候補

- **検索専用のサーバー**：[Qdrant](/tools/qdrant/)や[Weaviate](/tools/weaviate/)があります。
- **とても大きな規模**：[Milvus](/tools/milvus/)があります。
- **手元で手早く試す**：[Chroma](/tools/chroma/)があります。

Pineconeは、管理を任せられるサービスです。PostgreSQLをすでに使っているなら、まずpgvectorで足りるかを試すと、管理するものを増やさずに済みます。

ライセンスはPostgreSQLライセンスで、無料です。[Pineconeの代替](/alternatives/pinecone/)のページで、ほかの候補も比べられます。
