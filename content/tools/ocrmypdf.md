---
description: "OCRmyPDFとは、スキャンした画像だけのPDFに文字のデータを付けて、検索やコピーができるPDFに変換する、オープンソースのコマンドのツールです。できること、Paperless-ngxとの違い、日本語の書類で使うときの注意点を解説します。"
updated: "2026-12-22"
at_a_glance:
  what: "スキャンしたPDFに文字のデータを重ね、検索やコピーができるようにするコマンドのツールです。"
  good_for:
    - "紙をスキャンしたPDFを、文字で探せるようにしたい人"
    - "たくさんのPDFを、まとめて自動で処理したい人"
    - "書類を外へ送らず、手元で処理したい組織"
  not_for:
    - "手書きの文字を読み取りたい人"
    - "コマンドを使わず、画面だけで操作したい人"
  check:
    - "日本語のデータを入れ、言語を指定したか"
    - "元のPDFを、残してあるか"
    - "信頼できないPDFを、処理しないか"
verification:
  status: official
  checked_at: "2026-12-22"
  sources:
    - https://github.com/ocrmypdf/OCRmyPDF
    - https://ocrmypdf.readthedocs.io/en/latest/languages.html
    - https://ocrmypdf.readthedocs.io/en/latest/introduction.html
  note: "公式のREADMEと、紹介、言語の追加の文書を照合した。日本語のデータの名前（jpnとjpn_vert）はTesseractのもの。日本語の認識の精度は測っていない。実機では動かしていない"
---

OCRmyPDF（オーシーアール・マイ・ピーディーエフ）は、**スキャンしたPDFを、文字で検索やコピーができるPDFに変える**ツールです。見た目はそのままに、読み取った結果を「透明な文字」として重ねます。手元のパソコンだけで処理できます。

### できること

- **文字の追加**：画像だけのページに、検索できる文字を付けます。
- **画像の補正**：傾きやページの向きを直し、汚れを減らします。
- **長期保存の形式**：標準では、PDF/Aという保存向けの形式で書き出します。
- **軽量化**：画像を整理し、ファイルを小さくできます。
- **まとめて処理**：コマンドなので、多くのファイルにも使えます。

### 日本語の書類で使う準備

文字の読み取りには[Tesseract](/tools/tesseract/)を使います。**言語を指定しないと、英語として読むため、日本語はうまく読めません。**

| 環境 | 言語のデータの入れ方 |
| --- | --- |
| Ubuntu・Debian | `tesseract-ocr-` で始まるパッケージ |
| Fedora | `tesseract-langpack-` で始まるパッケージ |
| Mac | Homebrewで、言語をまとめて入れる |
| Windows | 言語のファイルを、Tesseractのフォルダーに置く |

日本語の横書きは `jpn`、縦書きは `jpn_vert` です。英語も混ざる書類では、つなげて指定します。

```
ocrmypdf -l jpn+eng 元の書類.pdf 検索できる書類.pdf
```

### 始める手順

1. 鮮明な横書きの書類を、1つ選びます。
2. 別の名前で書き出し、社名や日付で検索します。
3. 数字、表、小さな文字を見比べます。
4. 薄い書類や傾いた書類でも試し、補正の設定を決めます。
5. 結果に納得してから、フォルダーごとの処理に広げます。

元のファイルは、上書きせずに残してください。

### 苦手なこと

- 手書きの文字は、対象ではありません。
- 段組みや複雑な表では、文字の順番が乱れることがあります。
- 検索の結果に出ないからといって、書類にないとは言い切れません。
- 出どころの分からないPDFを、安全に扱うための道具ではありません。外部から受け取るなら、隔離した環境で処理します。
- 付属のWebの画面はお試し用です。インターネットに公開しないでください。

### ほかのツールとの違い

- **[Paperless-ngx](/tools/paperless-ngx/)**：書類を取り込み、分類して探す管理の仕組みです。文字の読み取りに、OCRmyPDFを使っています。
- **[Stirling-PDF](/tools/stirling-pdf/)**：ブラウザの画面で、結合や分割なども行えます。

比較は「[OCRmyPDFとPaperless-ngxの違い](/compare/ocrmypdf-vs-paperless-ngx/)」「[OCRmyPDFとStirling-PDFの違い](/compare/ocrmypdf-vs-stirling-pdf/)」、ほかの候補は[Adobe Acrobatの代替](/alternatives/adobe-acrobat/)のページにあります。

ライセンスはMPL-2.0です。組み合わせて使うGhostscriptはAGPLなので、製品に組み込む場合は、それぞれの条件を確認してください。
