---
description: "GitBookの代わりに使えるオープンソースのドキュメントサイト作成ツール。Docusaurus・VitePress・MkDocsを、機能と更新状況、移行の注意点から比較します。"
updated: "2026-12-23"
intro: "GitBookの代替は、製品マニュアルや技術文書のサイトを、自分で管理する仕組みで公開したい場合の選択肢です。候補はいずれも、Markdownで書いた文書から静的なWebサイトを作るツールです。GitBookのような画面上の編集機能はなく、Gitで文書を管理する運用が前提になります。"
picks:
  - tool: docusaurus
    fit: "製品のバージョンごとに文書を分けて公開したい"
  - tool: vitepress
    fit: "表示が速く、検索も付いた文書サイトを手軽に作りたい"
  - tool: mkdocs
    fit: "設定ファイルとMarkdownだけで、軽い文書サイトを作りたい"
---

## 選び方

- **バージョン管理**：Docusaurusは、製品のバージョンごとに文書を切り替えて公開する機能を持っています。
- **手軽さと速さ**：VitePressは表示が速く、検索の機能も内蔵しています。MkDocsは設定がシンプルで、Pythonの環境で使います。
- **更新状況**：MkDocsは、更新の間隔が空いています。テーマ「Material for MkDocs」の開発元は、MkDocs 1.xは保守されておらず、開発中の2.0では今の設定やプラグインを使えないと説明しています。新しく始めるなら、DocusaurusかVitePressを先に検討しましょう。
- **書く人は誰か**：エンジニア以外が文書を書く場合、Markdownとの付き合い方が課題になります。画面で編集したいなら、社内Wikiの候補（[Confluenceの代替](/alternatives/confluence/)）も検討しましょう。
- **ライセンス**：DocusaurusとVitePressはMIT、MkDocsはBSD-2-Clauseです。

## 移行するときの注意

- GitBookには、GitHubなどと同期して文書をMarkdownで持ち出す機能があります（対応範囲は公式で確認してください）。
- 作ったサイトは静的なファイルなので、公開先は自由に選べます。文書のURLが変わる場合は、旧URLからの転送を設定しましょう。
- GitBook独自の書式（タブやヒント表示など）は、移行先の書き方に置き換える必要があります。
