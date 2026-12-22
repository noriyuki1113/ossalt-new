---
description: "Docusaurusとは、MarkdownからドキュメントやマニュアルのWebサイトを作れる、Meta製のオープンソースのツールです。できること、VitePressやMkDocsとの違い、無料で公開する方法と、検索の準備を解説します。"
updated: "2026-12-22"
at_a_glance:
  what: "Markdownの文章から、製品の説明書やマニュアルのサイトを作れるツールです。無料の公開先に置けます。"
  good_for:
    - "文書をGitで管理したい開発チーム"
    - "日本語と英語など、複数の言語で公開したい人"
    - "製品の版ごとに、説明書を分けたい人"
  not_for:
    - "ブラウザの画面で、文章を書いて公開したい人"
    - "Node.jsを使える人がいないチーム"
    - "社内だけで、人ごとに見える範囲を変えたい会社"
  check:
    - "文章を書く人が、GitとMarkdownを使えるか"
    - "サイト内の検索を、どの方法で用意するか"
    - "版ごとの文書が、本当に必要か"
verification:
  status: official
  checked_at: "2026-12-22"
  sources:
    - https://github.com/facebook/docusaurus
    - https://github.com/facebook/docusaurus/blob/main/website/docs/installation.mdx
    - https://github.com/facebook/docusaurus/blob/main/website/docs/search.mdx
    - https://github.com/facebook/docusaurus/blob/main/website/docs/i18n/i18n-introduction.mdx
    - https://github.com/facebook/docusaurus/blob/main/website/docs/guides/docs/versioning.mdx
  note: "公式のREADMEと、導入・検索・多言語・版の管理の文書を照合した。必要なNode.jsの版は、確認時点の開発中の文書による。ほかのツールとの使い分けは編集上の判断。実機では動かしていない"
---

Docusaurus（ドキュサウルス）は、Markdownで書いた文章から、説明書やマニュアルのWebサイトを作るツールです。Metaが開発し、多くのオープンソースの公式文書に使われています。

### できること

- **Markdownで書く**：文章のファイルを置くと、目次や前後のページへのリンクがついたサイトになります。
- **部品を埋め込む**：MDXという書き方で、文章の中に動く部品を置けます。
- **複数の言語**：言語ごとのページを作り、切り替えられます。
- **版の管理**：製品の版ごとに、説明書を残せます。
- **ブログ**：お知らせや更新の記録を、同じサイトに載せられます。

「次へ」などの標準の文言には、日本語の翻訳が用意されています。**本文が自動で翻訳されるわけではありません。**

### 必要なものと始め方

必要なのはNode.jsです。公式の最新の文書では、26.15.1以上とされています。必要な版は更新で変わるので、始める前に確認してください。

```
npm init docusaurus@latest
```

質問に答えると、見本のサイトができます。`docs` フォルダーの中のファイルを書き換えていくのが、最初の一歩です。

日本語だけのサイトにするなら、設定ファイルの言語を `ja` に変えます。最初に決めておくと、あとの手戻りが減ります。

### 無料で公開する方法

できあがるのは、HTMLなどのファイルです。データベースや、常に動くサーバーは必要ありません。

1. 文章をGitHubに置く
2. 変更のたびに、自動でサイトを作る設定をする
3. GitHub Pages、Netlify、Vercelなどに置く

無料の範囲と、会社での利用の条件は、公開先ごとに違います。

### 検索の準備

**検索の機能は、最初からは動きません。** 次のどれかを選びます。

| 方法 | 向いている場合 |
| --- | --- |
| Algolia DocSearch（公式が対応） | 公開された技術文書。条件に合えば無料 |
| Typesense DocSearch | 検索のサーバーを自分で持ちたい |
| サイト内だけで動く検索 | 小さなサイト、社内向けのサイト |

2つ目と3つ目は、有志が保守しています。日本語は単語の区切りが難しいので、**よく使う言葉で見つかるか**を、選ぶ前に試してください。

### 版の管理は、必要になってから

公式も、多くの場合は版の管理が不要だと説明しています。文書のファイルが増え、サイトを作る時間も延びるためです。古い版を使い続ける利用者が多く、説明の違いが大きい製品だけで使います。

### 社内のマニュアルに使えるか

使えますが、人ごとに見える範囲を変える機能は、標準ではありません。公開先の側で、アクセスを制限します。

GitやMarkdownに慣れていない人が書くなら、画面で編集できる[Outline](/tools/outline/)や[BookStack](/tools/bookstack/)のほうが続けやすいでしょう。

### VitePressやMkDocsとの違い

| ツール | 使う技術 | 特徴 |
| --- | --- | --- |
| Docusaurus | Node.js、React | 版の管理、多言語、ブログがそろう |
| [VitePress](/tools/vitepress/) | Node.js、Vue | 軽く、設定が少ない |
| [MkDocs](/tools/mkdocs/) | Python | 設定が簡単で、Pythonの開発者になじむ |

「[DocusaurusとVitePressの違い](/compare/docusaurus-vs-vitepress/)」と「[DocusaurusとMkDocsの違い](/compare/docusaurus-vs-mkdocs/)」もご覧ください。ほかの候補は[GitBookの代替](/alternatives/gitbook/)で比べられます。ライセンスはMITです。
