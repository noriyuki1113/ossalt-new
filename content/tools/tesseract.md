---
description: "Tesseractとは、画像やスキャンした書類から文字を読み取る（OCR）、定番のオープンソースのエンジンです。日本語で使うときの設定、精度を上げるコツ、PaddleOCRとの違いと、手書きに弱い点を解説します。"
updated: "2026-12-22"
at_a_glance:
  what: "画像の文字を読み取る、定番のOCRエンジンです。日本語の横書きと縦書きのデータがあります。画面は付いていません。"
  good_for:
    - "印刷された書類のスキャンを、文字にしたい人"
    - "軽いOCRを、自分のプログラムに組み込みたい開発者"
    - "書類を外部に送らずに処理したい人"
  not_for:
    - "画面の操作だけで済ませたい人"
    - "手書きの書類が中心の人"
    - "表の形を保ったまま取り出したい人"
  check:
    - "日本語の学習データを入れたか"
    - "スキャンの解像度が300dpi以上あるか"
    - "誤りを人が確認する工程を用意したか"
verification:
  status: official
  checked_at: "2026-12-22"
  sources:
    - https://github.com/tesseract-ocr/tesseract
    - https://github.com/tesseract-ocr/tessdoc/blob/main/Installation.md
    - https://github.com/tesseract-ocr/tessdoc/blob/main/Data-Files.md
    - https://github.com/tesseract-ocr/tessdoc/blob/main/ImproveQuality.md
  note: "公式のREADMEと、導入・学習データ・精度の改善の文書を照合した。日本語の精度は確かめていない。手書きとPaddleOCRとの比較は編集上の判断。実機では動かしていない"
---

Tesseract（テッセラクト）は、画像の中の文字を読み取るOCRエンジンです。長く使われてきた定番で、ほかの多くのソフトの内部でも使われています。日本語を含む100以上の言語に対応しています。

### できること

- **画像から文字を取り出す**：PNG、JPEG、TIFFなどを読み取ります。
- **検索できるPDFを作る**：画像に、見えない文字を重ねたPDFを作れます。
- **位置の情報を出す**：文字がどこにあるかを、表の形式などで出力できます。
- **プログラムに組み込む**：いろいろな言語から使えます。

コマンドで使うもので、**画面は付いていません**。PDFのファイルをそのまま読み込む機能もないので、PDFには[OCRmyPDF](/tools/ocrmypdf/)を使うのが手軽です。

### 日本語で使うときの設定

エンジンのほかに、言語ごとの学習データが必要です。

| 書類 | 学習データ |
| --- | --- |
| 横書きの日本語 | `jpn` |
| 縦書きの日本語 | `jpn_vert` |
| 日本語と英語が混ざる | `jpn+eng` のように並べて指定 |

UbuntuやDebianでは、次のように入れて使います。

```
sudo apt install tesseract-ocr tesseract-ocr-jpn
tesseract scan.png result -l jpn
```

結果は `result.txt` に保存されます。文字化けや、英数字ばかりの結果になるときは、言語の指定を忘れていないか確認してください。

Windows用のインストーラーと、macOSのHomebrewでの手順も、公式の文書にあります。

### 学習データは3種類

| 種類 | 特徴 |
| --- | --- |
| tessdata_fast | 速さと精度のつり合いがよい。普段使い向け |
| tessdata_best | 精度を優先。処理は遅い |
| tessdata | 古い方式のエンジンも使いたいとき |

まずfastで試し、誤りが多ければbestを試します。

### 精度を上げるコツ

設定を変えるより、**画像を整えるほうが効果があります**。

- 解像度を300dpi以上にする
- 傾きを直し、文字の行を水平にする
- 影や汚れを減らし、濃い文字と明るい背景にする
- スキャンで付いた黒い縁を切り取る
- 文字のまわりに、少し余白を残す

それでも合わないときは、ページの配置の指定（`--psm`）を変えます。1行だけの画像なら7、ひとかたまりの文章なら6が目安です。

### 苦手なもの

- 手書きの文字
- 複雑な表や、段組みの多い紙面
- 看板など、写真の中の文字
- 飾りの多い書体

金額、日付、名前などは誤ると困る項目です。必ず人が元の画像と照らし合わせます。

### PaddleOCRとの違い

[PaddleOCR](/tools/paddleocr/)は、写真の文字や表の多い書類に向きますが、準備に手間がかかります。Tesseractは、きれいな印刷物を軽い環境で処理したいときに向いています。詳しくは「[PaddleOCRとTesseractの違い](/compare/paddleocr-vs-tesseract/)」をご覧ください。

書類の保管と検索が目的なら、OCRを内蔵した[Paperless-ngx](/tools/paperless-ngx/)が便利です。ライセンスはApache-2.0です。
