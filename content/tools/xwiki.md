---
description: "XWikiとは、Confluenceの代わりに使える、自分のサーバーで動かす企業向けのWikiです。ページの作成に加えて、決まった項目を持つデータや、コードを書かずに作る小さなアプリも扱えます。できること、Confluenceとの違い、導入の方法と注意点を解説します。"
updated: "2026-12-14"
at_a_glance:
  what: "XWikiは、社内の文書やナレッジをまとめる、自分のサーバーで動かすWikiです。決まった項目を持つデータや、コードを書かずに作る小さなアプリも扱えます。"
  good_for:
    - "Confluenceのような社内Wikiを、自分のサーバーで無料で運用したい組織"
    - "文書だけでなく、項目のそろった一覧やフォームもWikiの中で管理したい人"
  not_for:
    - "数人で手軽にメモを共有したいだけの人（Javaで動く大きめのシステムです）"
    - "セキュリティの更新を、こまめに当てられない人"
  check:
    - "導入の方法（Docker、Debianのパッケージ、WARファイル）のどれを使うか"
    - "Confluenceから移行するか（公式ストアの移行ツールは有償です）"
    - "使うJavaとデータベースが、公式に対応している版か"
verification:
  status: official
  checked_at: "2026-12-14"
  sources:
    - https://raw.githubusercontent.com/xwiki/xwiki-platform/master/README.md
    - https://www.xwiki.org/xwiki/bin/view/Download/
    - https://www.xwiki.org/xwiki/bin/view/documentation/xs/admin/installation/methods/
    - https://www.xwiki.org/xwiki/bin/view/documentation/xs/admin/installation/prerequisites/
    - https://xwiki.com/en/comparisons/alternative-to-confluence
    - https://store.xwiki.com/xwiki/bin/view/Extension/ConfluenceMigratorPro/
  note: "公式GitHubのREADME（アプリの土台にもなるWikiであること）、公式サイトのダウンロード（版の種類と勧め方）、導入の方法（試す用と本番用の区別）、前提条件（JavaとデータベースとJDKが不要なこと）、開発元（XWiki SAS）のConfluenceとの比較（ライセンス、構造化データ、App Within Minutes、有償の支援）、公式ストアのConfluence Migrator Pro（有償、試用の制限）と、この解説の記述を照合した。開発の状況・日本語の画面はこのサイトの掲載データによる。実機では動かしていない"
---

XWiki（エックスウィキ）は、社内の文書やナレッジをまとめるための、自分のサーバーで動かすWikiです。公式GitHubのREADMEでは、その上でアプリを動かす土台にもなる、汎用のWikiのプラットフォームと説明されています。ライセンスはLGPL-2.1で、開発元のXWiki SASが有償の支援やクラウドも提供しています。

### できること

- **Wikiのページ**：ページを作り、階層で整理して、組織の中で共有します。
- **構造化データ**：開発元の説明では、ページに決まった項目（フォームのような形）を持たせ、内容をそろえて管理できます。
- **コードを書かないアプリ作り**：App Within Minutesという機能で、プログラミングをしなくても、一覧と入力フォームを持つ小さなアプリを作れると説明されています。
- **細かい権限の設定**：開発元の比較表では、細かい権限の管理が標準の機能として挙げられています。
- 画面の日本語翻訳を確認できています。

### Confluenceとの違い

Confluenceは、Atlassianの有償の社内Wikiです。XWikiは、**自分のサーバーで無料で使い続けられ、データを自分の手元に置ける**のが違いです。開発元のConfluenceとの比較では、自分のサーバーに置く版は期間の制限なく無料とされています。

ただし、Confluenceからの移行ツール（Confluence Migrator Pro）は、公式ストアでは有償の「Confluence Migration Toolkit」の一部として案内されており、試用版では移行できるページの数に制限があります。

同じConfluenceの代わりとして、[BookStack](/tools/bookstack/)、[Wiki.js](/tools/wikijs/)、[Outline](/tools/outline/)、[Docmost](/tools/docmost/)も候補です。

### 始め方の目安

公式ドキュメントの導入方法では、試すだけなら、Wiki・データベース・軽いJavaのサーバーをひとまとめにしたデモ版（Standalone）か、Dockerが案内されています。本番では、Docker、Debianのパッケージ、WARファイル（Tomcatなどに自分で配置）から選びます。WARファイルの方法は、データベースの設定も自分で行うため、技術的な知識が必要です。

公式サイトのダウンロードでは、本番の運用に最も安定した長期サポート（LTS）版が勧められています。2026年12月14日時点では、LTS版が17.10.15、新しく本番に入れる場合に勧められている中間のLTS版が18.4.9です。

### 注意点

- **Javaで動きます。** 公式の前提条件では、対応する版のJava（JRE）と、対応するデータベースを使うよう案内されています。メモリなどは、公式の規模の目安のページで確認します。
- **脆弱性の情報が多く、更新は欠かせません。** 当サイトの掲載データ（2026年12月13日確認）では、公開された脆弱性の情報（セキュリティアドバイザリ）は246件あります。直近12か月のリリースは55件、最新のリリースは2026年12月3日です。LTS版を使い、修正版が出たら早めに当てる運用が必要です。
- **大きめのシステムです。** 数人のメモの共有だけなら、より軽いWikiのほうが扱いやすいことがあります。

[Confluenceの代替](/alternatives/confluence/)のページで、ほかの候補も比べられます。
