---
description: "Jaegerとは、サービス間の処理の流れを追いかける、分散トレーシングのオープンソースです。できること、始め方、Datadogとの違い、向く人と注意点を、公式READMEをもとに整理します。"
updated: "2026-12-23"
at_a_glance:
  what: "複数のサービスにまたがる処理の流れを記録し、遅い場所や失敗した場所を探すツールです。"
  good_for:
    - "マイクロサービスの、遅い原因を調べたいチーム"
    - "OpenTelemetryで、記録を集めている人"
    - "記録の保存先を、自分で管理できる組織"
  not_for:
    - "ログや数値も、1つの画面で見たい人"
    - "1つのアプリだけを、簡単に見張りたい人"
  check:
    - "v2を使っているか"
    - "本番の保存先と、残す日数を決めたか"
    - "記録に、個人情報が入っていないか"
verification:
  status: official
  checked_at: "2026-12-23"
  sources:
    - https://www.jaegertracing.io/docs/latest/getting-started/
    - https://www.jaegertracing.io/docs/latest/storage/
    - https://www.jaegertracing.io/docs/latest/architecture/
    - https://github.com/jaegertracing/jaeger/issues/6321
    - https://github.com/jaegertracing/jaeger/blob/HEAD/LICENSE
  note: "公式の始め方、保存先、構成、v1終了の告知とLICENSEを照合した。必要な容量と性能は確認していない。実機では動かしていない"
---

Jaeger（イエーガー）は、**1つの操作が、どのサービスを通り、どこで時間を使ったかを見る**ツールです。この記録を「トレース」と呼びます。Uberが作り、今はCNCFのプロジェクトとして開発されています。

### できること

- **流れの表示**：サービスをまたぐ処理を、時間の順に並べます。
- **遅い場所の発見**：時間がかかった部分や、失敗した部分を探します。
- **つながりの確認**：どのサービスが、どれを呼んでいるかを見ます。
- **比較**：早いときと遅いときの違いを調べます。

### v2を選ぶ

**古いv1は、2025年12月31日で保守が終わりました。** 2026年からは、新しい版が出ていません。新しく始めるならv2を選び、v1を使っている場合は移行を計画してください。v2は、OpenTelemetryの仕組みを土台にしています。

### 始める手順

公式は、1つにまとまったDockerイメージを用意しています。使う版は、公式の始め方のページで確認します。

1. イメージを起動し、ポート16686、4317、4318を開けます。
2. `http://localhost:16686` で画面を開きます。
3. 公式の見本アプリ「HotROD」を動かします。
4. 画面でトレースを探し、時間のかかった部分を見ます。
5. 自分のアプリに、OpenTelemetryを入れて送ります。

**この構成は、記録をメモリに置きます。** 止めると消えるため、試用だけに使ってください。

### 本番の保存先

| 保存先 | 公式の位置づけ |
| --- | --- |
| OpenSearch、Elasticsearch | 主な選択肢 |
| Cassandra | 主な選択肢 |
| ClickHouse | 実験的 |

大きな本番では、公式はCassandraよりOpenSearchをすすめています。急に記録が増える環境では、間にKafkaを置き、取りこぼしを減らす構成もあります。

### 運用で決めること

- **残す日数**：公式は、2週間ほどの短い期間を例に挙げています。
- **記録する割合**：すべてを残すと、容量が増えます。
- **隠す情報**：URLや入力の内容に、個人情報が入らないようにします。
- **画面の保護**：外へ直接出さず、ログインのある入口を前に置きます。

### Datadogなどとの違い

Datadogは、数値、ログ、トレースをまとめて見られるサービスです。Jaegerは、トレースに絞った道具です。1つの画面でまとめたいなら、[SigNoz](/tools/signoz/)や[OpenObserve](/tools/openobserve/)が候補です。数値は、[Prometheus](/tools/prometheus/)と組み合わせられます。

ライセンスはApache-2.0です。[Datadogの代替](/alternatives/datadog/)のページで、ほかの候補も比べられます。
