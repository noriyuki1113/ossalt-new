---
description: "MkDocsとは、Markdownで書いた文書から、プロジェクトのドキュメントのサイトを作る、静的サイトジェネレーターです。できること、GitBookとの違い、向く人と注意点を、公式READMEをもとに整理します。"
updated: "2026-12-23"
at_a_glance:
  what: "Markdownで書いた文書から、説明書のようなWebサイトを作るツールです。今後の保守に注意が必要です。"
  good_for:
    - "今あるMkDocsのサイトを、保守している人"
    - "Pythonの環境で、小さな文書サイトを作る人"
    - "文書を、Gitで管理したいチーム"
  not_for:
    - "新しく作り、長く使い続けたい人"
    - "ブラウザで、複数人が直接編集したい組織"
  check:
    - "MkDocs 1.xの保守の状況"
    - "使うテーマとプラグインの、今後の方針"
    - "ほかの道具へ移す場合の手間"
verification:
  status: official
  checked_at: "2026-12-23"
  sources:
    - https://www.mkdocs.org/getting-started/
    - https://squidfunk.github.io/mkdocs-material/blog/2026/02/18/mkdocs-2.0
    - https://github.com/mkdocs/mkdocs/blob/HEAD/README.md
    - https://github.com/mkdocs/mkdocs/blob/HEAD/LICENSE
  note: "公式の始め方、README、LICENSEと、主要なテーマ「Material for MkDocs」の開発元の告知を照合した。保守の状況は、テーマの開発元の説明による。実機では動かしていない"
---

MkDocs（エムケードックス）は、**Markdownで書いた文書から、説明書のようなWebサイトを作る**ツールです。文書と、1つの設定ファイルだけで始められます。

### 最初に知っておくこと

**新しく始める場合は、今後の保守をよく確かめてください。** よく使われるテーマ「Material for MkDocs」の開発元は、次のように説明しています。

- MkDocs 1.xは保守されておらず、2026年10月に、外からの報告や修正の受付も閉じられた。
- 開発中のMkDocs 2.0は作り直しで、プラグインの仕組みがなく、今の設定から移す方法もない。
- テーマ自体も、大事な修正だけを2027年5月5日まで続ける。

当サイトの掲載データでも、本体の最後の更新は2025年10月、最後のリリースは2024年8月です。

### できること

- **文書のサイト作成**：Markdownを、目次のあるページにします。
- **すぐに確認**：書き直すと、手元の画面が自動で変わります。
- **見た目と機能の追加**：テーマとプラグインを使えます。
- **どこでも公開**：できたファイルは、普通のWebサーバーに置けます。

### 始める手順

1. `pip install mkdocs` で入れます。
2. `mkdocs new my-project` で、ひな型を作ります。
3. フォルダーに移り、`mkdocs serve` を実行します。
4. `http://127.0.0.1:8000/` で確認します。
5. `mkdocs build` でサイトを作り、`site` フォルダーの中身を公開します。

### 今使っている人がすること

| すること | 理由 |
| --- | --- |
| 本体と部品の版を固定する | 急に作れなくなるのを防ぐ |
| 2.0へ自動で上がらないようにする | 今の設定が使えない |
| 使っているプラグインを書き出す | 移行の手間が分かる |
| 文書を標準のMarkdownに近づける | ほかの道具へ移しやすい |

できあがるのは静的なファイルなので、公開中のサイトがすぐ止まるわけではありません。落ち着いて移行先を選べます。バックアップは、文書と設定ファイルをGitに入れておけば足ります。

### ほかの候補

- **機能の多い文書サイト**：[Docusaurus](/tools/docusaurus/)があります（「[DocusaurusとMkDocsの違い](/compare/docusaurus-vs-mkdocs/)」）。
- **軽くて速いサイト**：[VitePress](/tools/vitepress/)があります（「[MkDocsとVitePressの違い](/compare/mkdocs-vs-vitepress/)」）。
- **ブラウザで編集する**：[BookStack](/tools/bookstack/)や[Outline](/tools/outline/)が合います。
- **Material for MkDocsの後継**：同じ開発元が、Zensicalを作っています。

GitBookは、画面で編集して公開できるサービスです。MkDocsは、ファイルを書いて、公開先を自分で用意します。

ライセンスはBSD-2-Clauseです。[GitBookの代替](/alternatives/gitbook/)のページで、ほかの候補も比べられます。
