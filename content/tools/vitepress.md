---
description: "VitePressとは、Markdownの文章から、表示の速い文書サイトを作るオープンソースです。GitBookの代わりになります。始め方、日本語の検索、公開の手順、DocusaurusやMkDocsとの違いを解説します。"
updated: "2026-12-23"
at_a_glance:
  what: "Markdownで書いた文章を、製品の説明書のようなWebサイトに変えるツールです。"
  good_for:
    - "文章をGitで管理したい開発チーム"
    - "Vueを使っている人"
    - "サーバーの管理を増やしたくない人"
  not_for:
    - "ブラウザの画面だけで、文章を書きたいチーム"
    - "版ごとの説明書を、標準の機能で分けたい製品"
  check:
    - "Node.js 22以上を使えるか"
    - "1.xと2.0のどちらを使うか"
    - "公開先のフォルダーに合わせて、baseを設定したか"
verification:
  status: official
  checked_at: "2026-12-23"
  sources:
    - https://vitepress.dev/guide/getting-started
    - https://vitepress.dev/reference/default-theme-search
    - https://vitepress.dev/guide/deploy
    - https://github.com/vuejs/vitepress
  note: "公式の始め方、検索、公開の説明を照合した。確認日の始め方は2.0のアルファ版を入れる命令になっている。実機では動かしていない"
---

VitePress（バイトプレス）は、**Markdownで書いた文章を、説明書のようなサイトに変える**ツールです。できあがるのは静的なファイルなので、データベースや専用のサーバーはいりません。GitBookの代わりに、文章をGitで管理したいチームに向きます。

### できること

- **文書サイトの作成**：左の目次、上のメニュー、前後のページへの移動がそろっています。
- **検索**：外部のサービスを使わずに、サイト内を検索できます。
- **Vueの部品**：文章の中に、動く部品を置けます。
- **多言語**：日本語と英語などで、ページを分けられます。
- **すぐに見える編集**：手元で書き換えると、画面に反映されます。

### 始める手順

1. Node.js 22以上を用意します。
2. フォルダーを作り、`npm add -D vitepress@next` を実行します。
3. `npx vitepress init` で、置き場所や名前を質問に沿って決めます。
4. `npm run docs:dev` を実行し、`http://localhost:5173` を開きます。
5. `index.md` を書き換え、画面が変わるかを確かめます。
6. `npm run docs:build` で、公開用のファイルを作ります。

**版に注意してください。** 確認日の公式の手順にある `@next` は、2.0のアルファ版を入れます。仕事のサイトで安定を優先するなら、1.x系も候補に入れ、使う版を固定しましょう。

### 日本語の検索

`themeConfig.search.provider` を `'local'` にすると、サイト内の検索が使えます。公式の説明では、日本語の文章は、ブラウザの機能で単語に分けて探します。古いブラウザでは、複数の言葉で見つからないことがあります。

検索の画面の文字は、`translations` の設定で日本語に変えられます。自社の製品名や略語で、見つかるかを試してください。

### 公開するとき

| 公開先 | 気をつけること |
| --- | --- |
| 独自ドメインの直下 | `base` は、そのままで使えます |
| GitHub Pagesの `/repo/` など | `base` を `/repo/` にします |
| CloudflareなどのCDN | HTMLを縮める「Auto Minify」を使わないようにします |

公開の前に、`npm run docs:preview` で最終の画面を確かめます。標準のアドレスは `http://localhost:4173` です。

### 控えと更新

文章と設定をGitに入れておけば、サイトは作り直せます。更新するときは別のブランチで版を上げ、ビルド、検索、見た目を確かめてから公開します。

### DocusaurusやMkDocsとの違い

- **[Docusaurus](/tools/docusaurus/)**：Reactで作られ、版ごとの文書やブログまでそろいます（「[DocusaurusとVitePressの違い](/compare/docusaurus-vs-vitepress/)」）。
- **[MkDocs](/tools/mkdocs/)**：Pythonで動きます（「[MkDocsとVitePressの違い](/compare/mkdocs-vs-vitepress/)」）。
- **ブラウザで共同編集したい場合**：[Outline](/tools/outline/)のような、社内Wikiが合います。

### 注意点

- 閲覧できる人を絞る機能は、VitePressだけでは足りません。社内向けなら、公開先の側で制限します。
- 文章を書く人にも、Gitの基本の操作が必要です。
- ライセンスはMITです。

[GitBookの代替](/alternatives/gitbook/)のページで、ほかの候補も比べられます。
