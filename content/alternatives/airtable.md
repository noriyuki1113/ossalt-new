---
description: "Airtableの代わりに自前で動かせるオープンソースのデータベース。NocoDB・Baserow・Gristなどを、既存DBとの接続・計算式・ライセンスの違いから比較します。"
updated: "2026-12-22"
intro: "Airtableの代替は、表形式のデータベースを自社サーバーで扱いたい場合の選択肢です。レコード数や利用人数による制限・課金から離れられることも利点です。"
picks:
  - tool: nocodb
    fit: "既存のデータベース（PostgreSQLなど）を、Airtableのような画面で操作したい"
  - tool: baserow
    fit: "Airtableに近い操作感で、フォームや自動化もまとめて使いたい"
  - tool: grist
    fit: "表計算ソフトのように計算式を組み合わせて、データを加工したい"
  - tool: nocobase
    fit: "表の管理にとどまらず、社内の業務アプリを作りたい"
---

## 選び方

- **既存のデータベースがあるか**：NocoDBは既存のデータベースに接続し、その上に表の画面をかぶせられます。ゼロから始めるなら、BaserowやTeableも候補になります。
- **計算の使い方**：Gristは列に計算式を書く使い方が得意で、表計算ソフトから移る場合になじみやすい設計です。
- **ライセンス**：NocoDBは「Sustainable Use License」、NocoBaseは独自の「NocoBase License」で、どちらも一般的なオープンソースライセンスではありません（サイトのデータ時点）。BaserowはMIT中心（Premium・Enterpriseの部分は別ライセンス）、GristはApache-2.0、TeableはAGPL-3.0です。

## 移行するときの注意

- Airtableは表ごとにCSVで書き出せます。ただし表同士のリンク、添付ファイル、数式、自動化はCSVに含まれないか崩れるため、移行後に作り直す前提で計画しましょう。
- 複数の表がリンクしている場合は、先に表同士の関係を図にしておくと作り直しが速くなります。
- Airtableと連携している外部サービスがある場合は、新しいツールのAPIに接続し直す必要があります。


## Baserowの版と運用の確認

Baserowの基本部分はMITですが、Premium・Enterpriseには別のライセンスが適用されます。全機能を無料で使えるという意味ではありません。必要な機能と、更新・バックアップ・復旧を担当する人を確認しましょう。[Baserowの解説](/tools/baserow/)で公式出典と費用の考え方を整理しています。
