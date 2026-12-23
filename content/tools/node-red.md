---
description: "Node-REDとは、部品（ノード）を線でつないで、イベントで動く処理を組める、ローコードの開発ツールです。できること、始め方、向く人と注意点を、公式READMEをもとに整理します。"
updated: "2026-12-23"
at_a_glance:
  what: "部品（ノード）を画面でつないで、機器やサービスの連携を作る、ローコードの開発ツールです。"
  good_for:
    - "センサーや家電、社内の機器のデータをつなぎたい人"
    - "画面で流れを見ながら、連携を試したい人"
    - "少しのJavaScriptを書いて、細かく調整したい人"
  not_for:
    - "設定だけで終わる、完成したクラウドの連携がほしい人"
    - "ログインの設定をせずに、外へ公開したい人"
  check:
    - "編集画面に、パスワードを設定したか"
    - "Node.jsの版が、対応しているか"
    - "追加するノードの、提供元と更新の状況"
verification:
  status: official
  checked_at: "2026-12-23"
  sources:
    - https://nodered.org/docs/getting-started/local
    - https://nodered.org/docs/getting-started/docker
    - https://nodered.org/docs/user-guide/runtime/securing-node-red
    - https://nodered.org/docs/faq/node-versions
    - https://github.com/node-red/node-red/blob/HEAD/LICENSE
  note: "公式の導入、Docker、安全の設定、Node.jsの対応版の説明とLICENSEを照合した。追加ノードの品質は確認していない。実機では動かしていない"
---

Node-RED（ノードレッド）は、**部品（ノード）を線でつないで、データの流れを作る**ローコードの開発ツールです。「温度が上がったら通知する」「届いたデータを整えて保存する」といった処理を、ブラウザの画面で組めます。

### できること

- **流れ（フロー）の作成**：受け取る、変える、送るという部品を並べてつなぎます。
- **機器との連携**：MQTTやHTTPなどで、機器やサービスとやりとりできます。
- **細かい処理**：足りない部分は、JavaScriptで書けます。
- **部品の追加**：公式のライブラリ（flows.nodered.org）で、共有された部品やフローを探せます。

画面の日本語翻訳を確認できています。

### 必要な環境

| Node-REDの版 | 必要なNode.js |
| --- | --- |
| 5.x | 22以上 |
| 4.x | 18以上 |

公式が今すすめているのは、Node.js 24です。奇数の版は、十分に試されていないため避けるよう案内しています。

### 始める手順

Dockerなら、次の1行で試せます。

```
docker run -it -p 1880:1880 -v node_red_data:/data --name mynodered nodered/node-red
```

1. `http://localhost:1880` を開きます。
2. 時刻を送る部品と、結果を表示する部品をつなぎます。
3. 右上のデプロイを押し、動きを確かめます。

Node.jsに直接入れる場合は、`npm install -g node-red` を使います。

### 公開する前に必ずすること

**編集画面には、最初はパスワードがかかっていません。** 画面を開ける人は、だれでも処理を書き換えられます。

- `node-red admin hash-pw` で、パスワードを変換した文字列を作ります。
- 設定ファイルの `adminAuth` に、利用者とその文字列を書きます。
- 外から使うなら、HTTPSも設定します。
- `httpNodeAuth` は、作ったWebの受け口を守る設定です。編集画面は守りません。

### バックアップと更新

フローや設定は、Dockerでは `/data`、直接入れた場合は `~/.node-red` にあります。この場所を丸ごと控えます。Dockerの更新は、新しいイメージを取り、コンテナを作り直します。`/data` を外に出していないと、作ったフローが消えます。

### ほかの候補

- **クラウドのサービス同士をつなぐ**：[n8n](/tools/n8n/)や[Activepieces](/tools/activepieces/)のほうが、用途に合います。
- **データ処理を定期的に動かす**：[Kestra](/tools/kestra/)などがあります。

### 注意点

- 追加の部品は、多くの人が公開しています。提供元と、最近の更新を見てから入れてください。
- ライセンスはApache-2.0で、無料で使えます。
- [Zapierの代替](/alternatives/zapier/)のページで、ほかの候補も比べられます。
