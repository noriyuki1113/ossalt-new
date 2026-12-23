---
description: "Firefly IIIとは、口座ごとの入出金を記録し、予算や自動の分類ルールでお金の流れを把握できる、自分のサーバーで動かす家計管理ツールです。できること、マネーフォワードとの違い、使うときの注意点を解説します。"
updated: "2026-12-23"
at_a_glance:
  what: "口座ごとの収入、支出、移動を記録し、予算と合わせてお金の流れを見る家計管理ツールです。"
  good_for:
    - "お金の記録を、自分のサーバーに置きたい人"
    - "口座の間の移動まで、正確に記録したい人"
    - "CSVで明細を取り込む手間を、受け入れられる人"
  not_for:
    - "日本の銀行やカードと、自動でつなぎたい人"
    - "スマホのアプリだけで、すぐ始めたい人"
  check:
    - "銀行の明細を、CSVで書き出せるか"
    - "くり返しの取引を動かす、cronを設定したか"
    - "APP_KEYとデータベースを、控えたか"
verification:
  status: official
  checked_at: "2026-12-23"
  sources:
    - https://docs.firefly-iii.org/how-to/firefly-iii/installation/docker/
    - https://docs.firefly-iii.org/how-to/firefly-iii/advanced/backup/
    - https://docs.firefly-iii.org/how-to/firefly-iii/advanced/cron/
    - https://docs.firefly-iii.org/tutorials/data-importer/csv/
    - https://docs.firefly-iii.org/tutorials/data-importer/eb/
    - https://github.com/firefly-iii/firefly-iii/blob/HEAD/LICENSE
  note: "公式のDocker、バックアップ、cron、取り込みの説明とLICENSEを照合した。日本の銀行の明細での取り込みは確認していない。実機では動かしていない"
---

Firefly III（ファイアフライ・スリー）は、**口座ごとにお金の出入りを記録し、流れを見る**家計管理ツールです。自分のサーバーで動かし、記録を外のサービスに預けずに使えます。

### できること

- **取引の記録**：収入、支出、口座の間の移動を分けて残します。
- **予算**：食費などの上限を決め、使った額と比べます。
- **整理**：カテゴリとタグを付けられます。
- **自動の分類**：「店の名前にこの言葉があれば食費」といった規則を作れます。
- **くり返し**：家賃など、決まった取引を自動で作ります。
- **グラフ**：使い道や、残高の変化を見られます。

画面の日本語翻訳を確認できています。

### 始める手順

Docker Composeを使う方法が、手軽です。

1. 公式の `docker-compose.yml`、`.env`、`.db.env` を同じ場所に保存します。
2. **最初に起動する前に**、2つのファイルのデータベースのパスワードを、同じ値に変えます。
3. `APP_KEY` を、32文字の不規則な英数字にします。
4. 公式の手順で起動し、`http://localhost` を開きます。
5. 1つの口座と、数件の取引で試します。

くり返しの取引や予算を自動で動かすには、毎日の定期実行（cron）が必要です。公式のComposeには、そのためのコンテナも入っています。

### 明細を取り込む

取り込みには、別の道具の「**Data Importer**」を使います。

| 方法 | 日本での見通し |
| --- | --- |
| CSV | 銀行やカードから書き出せれば試せる |
| 銀行との自動の接続（Enable Banking） | ヨーロッパの29か国が対象 |
| 手で入力 | いつでも使える |

CSVは、列の意味を自分で指定します。最初の数行の説明を消し、文字化けや日付の形も確かめてください。同じ明細を2回取り込まないよう、少ない件数から試します。

### バックアップ

次の3つをそろえます。

- データベース
- 添付ファイル（uploadの保存場所）
- `.env`、特に `APP_KEY`

画面の書き出し機能は、バックアップの代わりにはならないと、公式が説明しています。別の場所に戻して、残高が合うかを確かめてください。

### マネーフォワードとの違い

マネーフォワードは、日本の銀行やカードとつなぎ、明細を自動で集められます。Firefly IIIは、自分で記録を管理する道具です。自動の連携が大切なら、マネーフォワードのほうが楽です。

予算の割り振りが中心なら、[Actual Budget](/tools/actual/)も候補です（「[Actual BudgetとFirefly IIIの違い](/compare/actual-vs-firefly-iii/)」）。

### 注意点

- お金の記録なので、外へ公開するならHTTPSと強いパスワードを使います。
- 投資の成績を細かく見る用途には、[Ghostfolio](/tools/ghostfolio/)のほうが合います。
- ライセンスはAGPL-3.0で、無料で使えます。

[マネーフォワードの代替](/alternatives/moneyforward/)のページで、ほかの候補も比べられます。
