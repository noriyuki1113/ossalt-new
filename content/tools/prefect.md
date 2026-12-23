---
description: "Prefectとは、Pythonでデータ処理の流れ（パイプライン）を組み、スケジュールや再試行つきで動かせる、ワークフロー管理のフレームワークです。できること、導入の流れ、向く人と注意点を、公式READMEをもとに整理します。"
updated: "2026-12-23"
at_a_glance:
  what: "Pythonの処理に、定期実行、やり直し、記録を加えて、実行の状況を画面で見られるツールです。"
  good_for:
    - "Pythonのデータ処理を、決まった時間に動かしたい人"
    - "失敗したときのやり直しを、自動にしたいチーム"
    - "今あるスクリプトを、少しずつ移したい人"
  not_for:
    - "Pythonを書かない人"
    - "サービス同士を、画面だけでつなぎたい人"
  check:
    - "Pythonの版が、3.11以上か"
    - "サーバーに、ログインの設定をしたか"
    - "本番で、PostgreSQLを使うか"
verification:
  status: official
  checked_at: "2026-12-23"
  sources:
    - https://github.com/PrefectHQ/prefect/blob/HEAD/README.md
    - https://docs.prefect.io/v3/how-to-guides/self-hosted/server-cli
    - https://www.prefect.io/docs/v3/advanced/security-settings
    - https://www.prefect.io/docs/v3/advanced/self-hosted
    - https://www.prefect.io/pricing
  note: "公式のREADME、自前運用、安全の設定、料金を照合した。料金は確認日の米ドルの表示。大きな処理での性能は確認していない。実機では動かしていない"
---

Prefect（プリフェクト）は、**Pythonの処理に、定期実行、やり直し、記録を加える**ツールです。データの取り込みや集計など、毎日動かす処理の管理に向いています。

### できること

- **定期実行**：時刻や間隔を決めて、処理を動かします。
- **やり直し**：失敗した部分を、決めた回数だけ自動で試します。
- **記録**：いつ動き、どこで失敗したかを画面で見られます。
- **結果の再利用**：同じ計算をくり返さないようにします。
- **きっかけで実行**：ある処理が終わったら、次を動かせます。

### 書き方

ふだんの関数に、`@flow` と `@task` を付けます。

```python
from prefect import flow, task

@task(retries=3)
def get_data():
    return [1, 2, 3]

@flow
def daily():
    print(sum(get_data()))

daily()
```

専用の書き方を大きく覚え直さず、今のスクリプトを少しずつ移せるのが利点です。

### 始める手順

1. Python 3.11以上を用意し、`pip install -U prefect` で入れます。
2. `prefect server start` で、画面とAPIを起動します。
3. `http://127.0.0.1:4200` を開きます。
4. 上の例を動かし、記録が出るかを確かめます。
5. うまくいったら、定期実行を設定します。

別のコンピューターから使うときは、`PREFECT_API_URL` でサーバーの場所を指定します。

### 自分で動かすときの構成

| 規模 | 保存先 |
| --- | --- |
| 1人、試用 | SQLite（標準） |
| 会社の本番 | PostgreSQL |
| サーバーを複数並べる | PostgreSQL 14.9以上とRedis |

**サーバーを外から使えるようにするなら、先にログインの設定をしてください。** 公式には、合言葉を決めるBasic認証があります。CSRFという攻撃への対策も標準ではオフで、公式は本番で有効にするようすすめています。HTTPSの入口も、前に置きます。

バックアップでは、データベースと、処理のコードを控えます。コードはGitで管理し、版を上げる前に、同じ処理が動くかを試します。

### 無料の版とクラウド版

本体はApache-2.0で、自分で動かせば無料です。Prefect Cloudの無料プランは、2人、登録できる処理5つまでです。有料は月100ドルからで、SAMLなどのログインや、細かい権限は、上位のプランの範囲です（確認日の表示）。

### ほかの候補

- **実績と部品の多さ**：[Airflow](/tools/airflow/)があります。
- **データの流れを中心に管理**：[Dagster](/tools/dagster/)があります。
- **YAMLと画面で組む**：[Kestra](/tools/kestra/)があります。
- **アプリ同士をつなぐ**：[n8n](/tools/n8n/)のほうが合います。

[Zapierの代替](/alternatives/zapier/)のページにも載せていますが、Prefectはプログラムを書く人のための道具です。
