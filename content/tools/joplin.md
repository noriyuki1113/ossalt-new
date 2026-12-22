---
description: "Joplinとは、Markdownで書けて、端末間で同期できる、Evernoteの代わりになるオープンソースのメモアプリです。できること、同期先の選び方、暗号化を自分で有効にする必要がある点を解説します。"
updated: "2026-12-22"
at_a_glance:
  what: "Markdownで書けるメモアプリです。同期先を自分で選べ、保存する内容を端末側で暗号化できます。"
  good_for:
    - "Evernoteから、メモを取り込みたい人"
    - "パソコンとスマートフォンで、同じメモを使いたい人"
    - "同期先を自分で選び、内容を暗号化したい人"
  not_for:
    - "複数人で、同じメモを同時に編集したいチーム"
    - "メモを、普通のファイルのまま同期したい人"
  check:
    - "暗号化を、1台目だけで有効にしたか"
    - "マスターパスワードを控えたか"
    - "同期先とは別に、JEXで書き出したか"
verification:
  status: official
  checked_at: "2026-12-22"
  sources:
    - https://github.com/laurent22/joplin
    - https://joplinapp.org/help/
    - https://joplinapp.org/help/faq/
    - https://github.com/laurent22/joplin/blob/dev/LICENSE
    - https://github.com/laurent22/joplin/blob/dev/packages/server/LICENSE.md
  note: "公式のREADME、ヘルプ、FAQ、LICENSEを照合した。同期の速さや、日本語の検索の質は確認していない。実機では動かしていない"
---

Joplin（ジョプリン）は、**メモをMarkdownで書き、端末の間で同期する**アプリです。Windows、macOS、Linux、iOS、Androidで使えます。Evernoteの代わりに選ばれていて、画面の日本語翻訳もあります。

### できること

- **執筆と整理**：見出しや画像を使って書き、ノートブックとタグで分けます。
- **Evernoteからの取り込み**：書式、画像などの添付、日時や場所の情報も取り込めます。
- **Webクリッパー**：FirefoxとChromeの拡張機能で、ページを保存できます。
- **暗号化**：同期先へ送る前に、端末側で内容を暗号化できます。

### 同期先の選び方

| 重視すること | 候補 |
| --- | --- |
| 手軽さ | Dropbox、OneDrive、公式のJoplin Cloud |
| 自分での管理 | [Nextcloud](/tools/nextcloud/)、WebDAV、S3互換の保存先 |
| 専用のサーバー | Joplin Server（個人の非商用が条件） |

WebDAVには、うまく動かないサービスもあります。公式のFAQで確かめてください。スマートフォンでは、アプリを閉じている間の同期は行われません。

### 暗号化を始める順番

**暗号化は、自分で有効にする必要があります。** 複数の端末で同時に始めると、鍵がいくつもできてしまいます。

1. 全部の端末を同期し、JEX形式で書き出して控えます。
2. 1台目で暗号化を有効にします。公式は、パソコンから始めるよう勧めています。
3. 同期が終わるまで待ちます。
4. ほかの端末を、1台ずつ同期してパスワードを入れます。

マスターパスワードは、忘れると復元できません。端末とは別の場所に控えてください。

### バックアップの注意

同期は、バックアップの代わりになりません。消したメモは、ほかの端末からも消えます。定期的に、JEX形式で書き出しましょう。

同期先のフォルダーは、アプリが使うデータベースのようなものです。中のファイルを、手で編集しないでください。**同期先を空の場所に変えると、端末のメモが消えることがあります。** 変更の前にも、必ず書き出してください。

### 仕事で使う場合

アプリの多くはAGPL-3.0です。一方、同期用のJoplin Serverは「個人利用ライセンス」で、書面の許可がなければ、個人の非商用の目的に限られます。会社で使うなら、別の同期先を選ぶか、開発元に確認してください。

共同で文書を作るなら、[Outline](/tools/outline/)や[BookStack](/tools/bookstack/)が向いています。比較は「[JoplinとNotesnookの違い](/compare/joplin-vs-notesnook/)」、ほかの候補は[Evernoteの代替](/alternatives/evernote/)のページを参照してください。
