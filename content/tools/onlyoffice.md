---
description: "ONLYOFFICEとは、WordやExcelの形式を、ブラウザで同時に編集できるオフィスソフトです。Microsoft 365の代わりになります。無料版の範囲、必要なサーバー、始め方、Nextcloudとのつなぎ方、LibreOfficeとの違いを解説します。"
updated: "2026-12-23"
at_a_glance:
  what: "文書、表、発表の資料を、ブラウザで何人かと同時に編集できるソフトです。"
  good_for:
    - "WordやExcelの形式を、よく使うチーム"
    - "Nextcloudなどの中で、文書を直したい人"
    - "20人くらいまでの、小さな組織"
  not_for:
    - "ファイルの置き場所まで、1つで済ませたい人"
    - "スマホのブラウザで、よく編集する会社"
  check:
    - "ファイルを置く、別のソフトがあるか"
    - "メモリ4GBとスワップ4GBを用意したか"
    - "JWTの秘密の値を、固定したか"
verification:
  status: official
  checked_at: "2026-12-23"
  sources:
    - https://github.com/ONLYOFFICE/DocumentServer
    - https://helpcenter.onlyoffice.com/docs/installation/docs-community-install-docker.aspx
  note: "公式のリポジトリと、Docker導入の説明を照合した。無料版の「20人まで」は公式の推奨。日本語の画面と縦書きは確認できていない。実機では動かしていない"
---

ONLYOFFICE Docs（オンリーオフィス ドックス）は、**文書、表、発表の資料を、ブラウザで同時に編集できる**ソフトです。Wordの `.docx`、Excelの `.xlsx`、PowerPointの `.pptx` を中心に使います。Microsoft 365のブラウザ版に近い使い方ができます。

### 先に知っておくこと

これは「編集する画面」のソフトです。**ファイルを置く場所、利用者の管理、共有の画面は、別のソフトが受け持ちます。** Nextcloud、ownCloud、Seafileなどとつないで使うのが基本です。

### できること

- **同時の編集**：何人かで、同じ文書を直せます。
- **変更の記録**：直した所を見て、受け入れるかを選べます。
- **コメント**：文章や表に、相談を残せます。
- **フォームとPDF**：入力できる書類を作れます。
- **AIの機能**：外のAIとつなぐ道具があります。使うなら、送る内容に注意します。

Dockerでの導入方法を確認できています。サーバー版の画面の日本語表示は、確認できていません。

### 無料版と有料版

| 項目 | Community（無料） | Enterprise、Developer（有料） |
| --- | --- | --- |
| ライセンス | AGPL-3.0 | 商用の契約 |
| 人数の目安 | 20人までを推奨 | 契約による |
| 複数台での構成 | なし | あり |
| 管理の画面 | なし | あり |
| スマホのブラウザでの編集 | なし | あり |

「20人」は公式のおすすめの目安です。会社の全員で使う前に、同時に開く人数を数えましょう。

### 必要なサーバー

- CPUは2コア、2GHz以上
- メモリは4GB以上
- スワップは4GB以上
- ディスクの空きは40GB以上
- 64ビット（amd64）のLinuxとDocker

Nextcloudなどを同じサーバーで動かすなら、その分も足してください。

### 始める手順

1. 文書を置くソフトを、先に動かします。
2. 長い秘密の値を1つ作ります。
3. 次の命令でONLYOFFICEを動かします。

```bash
docker run -d -p 80:80 --restart=always \
  -e JWT_SECRET=長い秘密の値 \
  onlyoffice/documentserver
```

4. 両方を、正しい証明書のHTTPSで開けるようにします。
5. Nextcloudなどに、連携のアプリを入れます。
6. アドレスと、同じ秘密の値を入れます。
7. 2人で同じ文書を開き、保存されるかを試します。

`JWT_SECRET` を決めないと、再起動のたびに値が変わり、つながらなくなることがあります。

### つながらないとき

- 秘密の値が、両方で同じかを見ます。
- 片方だけHTTPになっていないかを見ます。
- サーバーどうしが、相手のアドレスを開けるかを確かめます。
- 自分で作った証明書を使っていないかを見ます。

利用者のブラウザだけでなく、**2つのサーバーの間の通信**も必要です。

### 控えと更新

完成した文書は、Nextcloudなどの側に保存されます。まず、そちらを控えます。ONLYOFFICEは、設定、証明書、足したフォントを残します。更新は、だれも編集していない時間に行ってください。

### ほかの候補

- **1人で、パソコンで使う**：[LibreOffice](/tools/libreoffice/)があります（「[LibreOfficeとONLYOFFICEの違い](/compare/libreoffice-vs-onlyoffice/)」）。
- **ODFの形式を、中心に使う**：[Collabora Online](/tools/collabora-online/)があります（「[Collabora OnlineとONLYOFFICEの違い](/compare/collabora-online-vs-onlyoffice/)」）。

[Microsoft 365の代替](/alternatives/microsoft-365/)のページで、ほかの候補も比べられます。
