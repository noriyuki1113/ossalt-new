---
description: "Googleスプレッドシートの代わりに使えるオープンソースの表計算。UniverとEtherCalcの役割の違いと、本格的な表計算を共同編集したい場合の候補を解説します。"
updated: "2026-12-22"
intro: "Googleスプレッドシートの代替は、表計算を複数人で編集する場を自前で持ちたい場合の選択肢です。このページの2件は性格が大きく異なるので、目的に合わせて選びましょう。Excelのような本格的な表計算を共同編集したいなら、オフィスソフトの候補も検討してください。"
picks:
  - tool: ethercalc
    fit: "軽く動く表計算を、ブラウザで複数人が同時に編集したい"
  - tool: univer
    fit: "自社のWebアプリに、表計算の機能を組み込みたい"
---

## 選び方

- **手軽な共同編集**：EtherCalcは、動作の軽い共同編集の表計算です。簡単な集計表や一覧表に向いています。
- **組み込み用**：Univerは、表計算・文書・スライドの機能をWebアプリに埋め込むための基盤で、開発者向けです。
- **本格的な表計算**：Excelファイルを共同編集したいなら、[Microsoft 365の代替](/alternatives/microsoft-365/)で紹介しているONLYOFFICEやCollabora Onlineが向いています。データベースのように使っているなら、[Airtableの代替](/alternatives/airtable/)のGristなども候補です。
- **ライセンス**：UniverはApache-2.0、EtherCalcはファイルごとに違います（CPAL 1.0・Artistic License 2.0・CC0など）。

## 移行するときの注意

- スプレッドシートはExcel形式で書き出せます。Google独自の関数（外部のデータを取り込む関数など）やApps Scriptは、移行先では動きません。
- 共有の設定は移らないため、移行先で誰が編集できるかを決め直しましょう。
