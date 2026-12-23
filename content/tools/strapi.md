---
description: "Strapiとは、記事や商品などのデータを管理する画面を自動で作り、APIとして提供できる、オープンソースのヘッドレスCMSです。できること、DirectusやPayloadとの違い、向いている使い方と、有料機能の注意を解説します。"
updated: "2026-12-22"
at_a_glance:
  what: "記事や商品などの管理画面とAPIを、まとめて作れるCMSです。サイトの見た目は、別に開発します。"
  good_for:
    - "記事を、WebサイトとアプリなどにAPIで配信したいチーム"
    - "表示は開発者、更新は編集者と、分担したい組織"
    - "データの構造を、画面で決めたい人"
  not_for:
    - "開発者がいない組織"
    - "ブログを、すぐに公開したい人"
  check:
    - "必要な機能が、無料の版に入っているか"
    - "使うデータベースが、対応の一覧にあるか"
    - "秘密の鍵を、控えてあるか"
verification:
  status: official
  checked_at: "2026-12-22"
  sources:
    - https://github.com/strapi/strapi
    - https://docs.strapi.io/cms/deployment
    - https://docs.strapi.io/cms/installation/cli
    - https://strapi.io/pricing-cms
    - https://github.com/strapi/strapi/blob/develop/LICENSE
  note: "公式のREADME、導入と公開の手順、自分で動かす場合の料金、LICENSEを照合した。料金は確認日の米ドルの表示。実機では動かしていない"
---

Strapi（ストラピ）は、**記事や商品などの管理画面と、データを取り出すAPIをまとめて作れる**ヘッドレスCMSです。「ヘッドレス」とは、サイトの見た目を持たないという意味です。見た目は、ReactやNext.jsなどで別に作ります。画面の日本語翻訳もあります。

### できること

- **管理画面の自動作成**：「記事には題名と本文と画像がある」と決めると、入力の画面ができます。
- **APIの提供**：REST APIやGraphQLで、データを取り出せます。
- **役割と権限**：誰がどのデータを編集できるかを分けられます。無料の版でも、役割の数に制限はありません。
- **画像などの管理**：ファイルを登録し、記事で使えます。

### 必要な環境

| 項目 | 公式の案内 |
| --- | --- |
| サーバー | 最小で1コア・2GB・8GB、推奨は2コア・4GB・32GB以上 |
| Node.js | 22・24・26の長期サポート版 |
| データベース | PostgreSQL、MySQL、MariaDB、SQLite |

MongoDBには対応していません。Amazon Auroraなど、一部のクラウドのデータベースも対象外とされています。

### 始める手順

1. `npx create-strapi@latest` で、プロジェクトを作ります。
2. `npm run develop` で動かし、管理者を登録します。
3. 記事の型を1つ作り、試しの記事を入れて、APIで取り出します。
4. 本番では、管理画面を組み立ててから `npm run start` で動かします。

**記事の型は、本番の画面では変えられません。** 手元で変えて、コードとして本番へ反映します。編集者にも、項目の追加には開発者の作業が必要だと伝えておきましょう。

### バックアップと更新

データベース、登録したファイル、プロジェクトのコード、環境変数を控えます。`APP_KEYS` や `JWT_SECRET` などの秘密の値を作り直すと、ログインやAPIの鍵が無効になります。更新は、写しの環境で試してから行ってください。

### 無料の版と有料の版

自分で動かす場合の区分です。

- **Community**：無料です。基本の機能と、役割ごとの権限を使えます。
- **Growth**：月45ドルで3人分です。まとめて公開する機能、公開前の表示、14日分の履歴などが加わります。
- **Enterprise**：承認の流れ、監査の記録、シングルサインオンなどが加わります。

`ee/` 配下と、`packages/core/content-releases`・`packages/core/review-workflows` などは、MITとは別のライセンスです。それ以外のCommunity EditionはMITです（[公式のLICENSE](https://github.com/strapi/strapi/blob/develop/LICENSE)）。

### DirectusやPayloadとの違い

- **[Directus](/tools/directus/)**：すでにあるデータベースに、管理画面を載せたい場合に向きます。
- **[Payload](/tools/payload/)**：構造をコードで書きたい開発者に向きます。
- **[Ghost](/tools/ghost/)**：ブログやニュースレターを、見た目も含めて始めたい場合に向きます。

詳しくは「[DirectusとStrapiの違い](/compare/directus-vs-strapi/)」と、[Contentfulの代替](/alternatives/contentful/)のページを参照してください。
