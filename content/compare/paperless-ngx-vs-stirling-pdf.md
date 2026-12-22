---
description: "Paperless-ngxとStirling-PDFの違いを比べます。名前は似た分野に見えますが、Paperless-ngxは書類を保管して探せるようにする「書類の管理」、Stirling-PDFはPDFを結合・分割・変換する「PDFの加工」の道具で、役割がはっきり違います。"
updated: "2026-12-22"
---

**結論：紙の書類やPDFをため込んで、あとから文字で検索できるように保管したいならPaperless-ngx、PDFの結合・分割・圧縮・変換などの作業をブラウザで済ませたいならStirling-PDFです。目的が違うので、両方を使うこともよくあります。**

- **Paperless-ngxを選ぶ場合**：スキャンした書類やPDFを取り込むと、文字を認識（OCR）して全文で検索できるようにし、タグや取引先、書類の種類で整理します。請求書や契約書を、紙で探す手間を減らせます。
- **Stirling-PDFを選ぶ場合**：PDFのページの並べ替え、結合、分割、圧縮、画像やWordとの変換、OCRなど、Adobe Acrobatでよく使う加工の機能を、ブラウザの画面から使えます。ファイルを外部のサービスに送らずに処理できるのが利点です。

**共通の点**：どちらも、画面の日本語翻訳とDockerでの導入方法を確認できています。日本語の書類の文字の認識は、OCRの設定（言語のデータ）によって精度が変わるため、実際の書類で試してください。ライセンスはPaperless-ngxがGPL-3.0、Stirling-PDFがMIT中心です（`app/proprietary/` などの一部は別のライセンス）。

詳しくは[Paperless-ngxとは](/tools/paperless-ngx/)、[Stirling-PDFとは](/tools/stirling-pdf/)、[Adobe Acrobatの代替](/alternatives/adobe-acrobat/)のページを参照してください。
