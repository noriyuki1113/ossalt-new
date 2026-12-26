---
description: "Actual Budgetとは、収入を項目ごとに先に割り振る「予算」の考え方で家計を管理できる、オープンソースの家計簿のアプリです。データを手元に置けます。できること、マネーフォワードとの違い、使うときの注意点を解説します。"
updated: "2026-12-26"
at_a_glance:
  what: "Actual Budgetは、収入を用途別の予算に割り振る、オープンソースの家計簿アプリです。データは手元に置けます。"
  good_for:
    - "使った金額の記録に加え、使う前の予算配分を管理したい人"
    - "明細ファイルの取り込みやバックアップを自分で確認できる人"
  not_for:
    - "日本の銀行やカードとの自動連携を、確認せずに前提にしたい人"
    - "日本語の画面が必須の人（日本語で表示できるかは未確認です）"
  check:
    - "自分の金融機関に対応する銀行連携があるか"
    - "明細の列・日付・入出金・重複の扱い"
    - "予算のエクスポートと復元、暗号化の対象範囲"
verification:
  status: official
  checked_at: "2026-12-26"
  sources:
    - https://github.com/actualbudget/actual/blob/f2cc89778255755faaa8c7b239e20a47640543b5/README.md
    - https://github.com/actualbudget/actual/blob/f2cc89778255755faaa8c7b239e20a47640543b5/LICENSE.txt
    - https://github.com/actualbudget/actual/blob/f2cc89778255755faaa8c7b239e20a47640543b5/packages/docs/docs/advanced/bank-sync.md
    - https://github.com/actualbudget/actual/blob/f2cc89778255755faaa8c7b239e20a47640543b5/packages/docs/docs/transactions/importing.md
    - https://github.com/actualbudget/actual/blob/f2cc89778255755faaa8c7b239e20a47640543b5/packages/docs/docs/backup-restore/backup.md
    - https://github.com/actualbudget/actual/blob/f2cc89778255755faaa8c7b239e20a47640543b5/packages/docs/docs/backup-restore/restore.md
    - https://github.com/actualbudget/actual/blob/f2cc89778255755faaa8c7b239e20a47640543b5/packages/docs/docs/getting-started/sync.md
    - https://actualbudget.org/docs/install/
    - https://actualbudget.org/docs/settings/
    - https://actualbudget.org/docs/contributing/i18n/
    - https://actualbudget.org/docs/releases/
  note: "導入の方法、設定、翻訳の方針、更新の記録は2026-12-26に照合。銀行連携・取り込み・バックアップ・同期・ライセンスは2026-11-01に照合した内容。日本語の表示と、実機の導入・同期・復元や性能は未検証。"
---

Actual Budget（アクチュアル・バジェット）は、**オープンソースの家計簿アプリの名前**です。収入を、食費や家賃などの項目に先に割り振って、使いすぎを防ぐ考え方（封筒式の予算）で作られています。データを手元に置く作り（ローカルファースト）です。速度は当サイトで実測していません。

### できること

- **予算の割り振り**：毎月の収入を、項目ごとに割り振ります。使った分が引かれ、残りがひと目で分かります。
- **口座の管理**：銀行の口座やカードごとに、入出金を記録できます。
- **明細の取り込み**：CSVなどの明細のファイルを取り込めます。取り込むときのルール（自動の分類）も作れます。
- **レポート**：支出の内訳や、純資産の推移をグラフで確認できます。
- **複数の端末で使う**：同期用のサーバーを自分で動かすと、パソコンやスマホのブラウザから同じデータを使えます。

### 始め方は2通り

| 使い方 | 用意するもの | できないこと |
| --- | --- | --- |
| パソコン1台で使う | Windows・Mac・Linuxのアプリ | 端末どうしの同期、銀行連携、スマホでの利用 |
| 複数の端末やスマホで使う | 同期用のサーバー（Dockerなど） | なし（サーバーの管理が必要） |

まず1台で試すなら、次の順が簡単です。

1. 公式の案内から、パソコン用のアプリを入れます。
2. 口座を1つ作り、今の残高を入れます。
3. 食費、家賃などの項目を作り、今ある残高を割り振ります。
4. 1か月ほど記録し、続けられそうなら同期用のサーバーを考えます。

### 日本円と日本語で使うとき

- **日本円**：2026年12月の版（26.12.0）で、円のように小数のない通貨の金額が、違う桁で表示・保存される不具合が直りました。**通貨を円にして前の版から使っている人は、予算、ルール、予定に入れた金額の入れ直しが必要**と案内されています。始めるなら26.12.0以降にしてください。
- **日本語の画面**：表示する言語は設定で選べます。ただし、アプリに入るのは半分以上が訳された言語だけです。日本語が選べるかは確認できていません。

### マネーフォワードとの違い

乗り換えを考えるときは、日本の金融機関との連携を先に確認してください。Actualの公式の銀行連携資料にある対象地域は、欧州・北米・ニュージーランド・ブラジルで、日本向けの案内は確認できませんでした。**日本の銀行との自動連携を前提にせず**、明細ファイルの取り込みや手入力で運用できるかを確かめます。銀行連携を使う場合は同期サーバーと外部の連携サービスの認証情報が必要です。

口座ごとの記録や分析を細かくしたいなら、[Firefly III](/tools/firefly-iii/)も候補です（「[Actual BudgetとFirefly IIIの違い](/compare/actual-vs-firefly-iii/)」）。

### 明細の取り込みで確認したいこと

公式資料ではCSV・QIF・OFX・QFX・CAMTの取り込みを案内しています。CSVでは、日付や金額の列、日付形式、区切り文字、入金と出金が別の列かどうかを設定できます。自分の金融機関が出すファイルを、少数の明細で試してください。

重複を避ける仕組みもありますが、取り込み前後の件数と残高を照合することを勧めます。公式資料では、OFX/QFXの取引IDに加え、日付・金額・支払先を使った照合を説明しています。どのファイルでも完全に重複を防げるという保証ではありません。

### バックアップと暗号化の範囲

公式のバックアップ手順は、設定のデータ欄から **Export data** でファイルを書き出す方法です。復元はファイルの選択画面の **Import file** からActual形式の書き出しを取り込みます。導入時に少量のデータで書き出しと再取り込みを試し、同期先とは別にもコピーを保管することを勧めます。

端末間の予算データには、任意でエンドツーエンド暗号化を設定できます。ただし、公式資料では**端末内のデータは暗号化されず、銀行連携のトークンもこの暗号化の対象外**とされています。端末の保護とサーバー管理者のアクセス範囲も確認してください。

### 注意点

- 自動の連携の手軽さを重視するなら、マネーフォワードのままのほうが楽です。
- 同期用のサーバーを使う場合は、データのバックアップを取ってください。
- ライセンスはMITです。

[マネーフォワードの代替](/alternatives/moneyforward/)のページで、ほかの候補も比べられます。

### 出典と確認の範囲

2026年11月1日に、[公式README](https://github.com/actualbudget/actual/blob/f2cc89778255755faaa8c7b239e20a47640543b5/README.md)、[ライセンス](https://github.com/actualbudget/actual/blob/f2cc89778255755faaa8c7b239e20a47640543b5/LICENSE.txt)、[銀行連携の説明](https://github.com/actualbudget/actual/blob/f2cc89778255755faaa8c7b239e20a47640543b5/packages/docs/docs/advanced/bank-sync.md)、[明細取り込みの説明](https://github.com/actualbudget/actual/blob/f2cc89778255755faaa8c7b239e20a47640543b5/packages/docs/docs/transactions/importing.md)、[バックアップの説明](https://github.com/actualbudget/actual/blob/f2cc89778255755faaa8c7b239e20a47640543b5/packages/docs/docs/backup-restore/backup.md)、[復元の説明](https://github.com/actualbudget/actual/blob/f2cc89778255755faaa8c7b239e20a47640543b5/packages/docs/docs/backup-restore/restore.md)、[同期と暗号化の説明](https://github.com/actualbudget/actual/blob/f2cc89778255755faaa8c7b239e20a47640543b5/packages/docs/docs/getting-started/sync.md)を確認しました。2026年12月26日に、[導入の方法](https://actualbudget.org/docs/install/)、[設定](https://actualbudget.org/docs/settings/)、[翻訳の方針](https://actualbudget.org/docs/contributing/i18n/)、[更新の記録](https://actualbudget.org/docs/releases/)を追加で確認しました。始める順番と導入前の確認手順は、資料を踏まえた当サイトの提案です。実機での導入・同期・復元や、速度・容量削減の実測は行っていません。
