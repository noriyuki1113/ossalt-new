---
description: "Karakeepとは、リンク・メモ・画像・PDFをまとめて保存する、自分のサーバーで動かせるブックマーク管理アプリです。Pocketの代わりになります。できること、Shioriとの違い、AIの機能の注意点とライセンスを解説します。"
updated: "2026-12-23"
at_a_glance:
  what: "リンク、メモ、画像、PDFをまとめて保存し、あとで探せるアプリです。AIにタグ付けを任せることもできます。"
  good_for:
    - "Pocketの代わりに、保存先を自分で持ちたい人"
    - "記事だけでなく、画像やPDFもまとめたい人"
    - "ページが消えても、内容を残したい人"
  not_for:
    - "サーバーを用意せず、無料で使いたい人"
    - "保存と閲覧だけの、最も軽い道具がほしい人"
  check:
    - "AIに送る内容を、確かめたか"
    - "保存先のデータを、控えているか"
    - "使う版を、固定したか"
verification:
  status: official
  checked_at: "2026-12-23"
  sources:
    - https://github.com/karakeep-app/karakeep
    - https://docs.karakeep.com/installation/docker/
    - https://docs.karakeep.com/configuration/different-ai-providers/
    - https://docs.karakeep.com/using-karakeep/import/
  note: "公式のREADME、Dockerでの導入、AIの設定、取り込みの文書を照合した。必要なメモリの量は、公式の資料で確認できていない。実機では動かしていない"
---

Karakeep（カラキープ）は、**気になったページ、メモ、画像、PDFを1か所に保存する**アプリです。「あとで読む」ためのPocketの代わりとして、自分のサーバーで動かせます。以前はHoarderという名前でした。画面の日本語翻訳もあります。

### できること

- **まとめて保存**：リンクを入れると、題名、説明、画像を自動で取り込みます。
- **全文の検索**：保存したページの本文から探せます。
- **ページの控え**：元のページが消えても、内容を見返せるように残せます。
- **AIでの整理**：タグ付けや要約を任せられます。
- **共同のリスト**：ほかの人と、集めたものを共有できます。

Chrome、Firefox、Safariの拡張機能と、iOS、Androidのアプリがあります。

### 始める手順

Dockerを使います。

1. 公式の `docker-compose.yml` を取得します。
2. `.env` に、`NEXTAUTH_SECRET` と `MEILI_MASTER_KEY` を書きます。どちらも、長いでたらめな文字にします。
3. `NEXTAUTH_URL` に、開く住所を入れます。
4. `docker compose up -d` で起動し、ポート3000を開きます。
5. ブラウザの拡張機能から、ページを3つほど保存して探します。

外出先でも使うなら、HTTPSを用意します。自分だけで使う場合は、VPNの中に置く方法もあります。

### AIの設定を選ぶ

| 方法 | 内容の行き先 | 費用 |
| --- | --- | --- |
| 使わない | 外へ送らない | なし |
| OpenAIなど | 外部のサービス | 使った量に応じる |
| Ollama | 自分の機械 | 動かす機械の用意 |

**AIは、使わなくても保存と検索はできます。** 仕事の資料や個人のメモを入れるなら、まずAIなしで始め、送ってよいものを決めてから有効にしてください。手元のAIは、機械の性能によって時間がかかります。

### Pocketなどからの移行

ChromeとFirefoxのブックマーク、PocketのCSV、OmnivoreのJSONなどを取り込めます。一度に全部を入れず、少ない件数で、題名やタグの残り方を見ましょう。すでに消えたページの本文は、取り込んでも戻りません。

### バックアップと更新

データを入れたDockerのボリュームと、`.env` を控えます。`KARAKEEP_VERSION` に版の番号を指定しておくと、意図しない更新を防げます。更新の前には、変更の案内を読みます。検索に使うMeilisearchの版を変えるときは、別の作業が必要です。

### Shioriとの違い

[Shiori](/tools/shiori/)は、ページの保存と閲覧に絞った、軽いツールです。画像やPDF、AI、スマートフォンのアプリまで使いたいならKarakeepが向いています。比較は「[KarakeepとShioriの違い](/compare/karakeep-vs-shiori/)」を参照してください。

自分で動かすのが難しければ、公式の有料のクラウド版もあります。ほかの候補は[Pocketの代替](/alternatives/pocket/)のページで見られます。

ライセンスはAGPL-3.0です。改変して、ネットワーク越しに提供する場合は、ソースコードの公開の条件を確認してください。
