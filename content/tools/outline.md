---
description: "Outlineとは、チームの手順書やナレッジを書きためる、Confluenceの代わりになる社内Wikiツールです。できること、自前で動かすときに必要な準備（ログインの仕組み）、ライセンス（BUSL 1.1）の注意点を解説します。"
updated: "2026-12-22"
at_a_glance:
  what: "チームの手順書やナレッジを書きためる、社内Wikiのツールです。Markdownで書け、複数人で同時に編集できます。"
  good_for:
    - "手順書や議事録を、複数人で同時に書きたいチーム"
    - "GoogleやMicrosoftなど、社内のアカウントでログインさせたい組織"
  not_for:
    - "社内に、連携できるログインの仕組みがない組織"
    - "OSI承認のオープンソースライセンスが条件の組織"
  check:
    - "ログインに使うサービス（最低1つは必要）"
    - "Confluenceから移すときの、取り込み機能のプラン"
    - "PostgreSQLとファイルの、両方のバックアップ"
verification:
  status: official
  checked_at: "2026-12-22"
  sources:
    - https://github.com/outline/outline/blob/HEAD/README.md
    - https://github.com/outline/outline/blob/HEAD/LICENSE
    - https://github.com/outline/outline/blob/HEAD/.env.sample
    - https://docs.getoutline.com/s/hosting/doc/requirements-ULdYnwi4wG
    - https://docs.getoutline.com/s/hosting/doc/docker-7pfeLP5a8t
    - https://docs.getoutline.com/s/hosting/doc/business-enterprise-rv0715NxO3
    - https://docs.getoutline.com/s/guide/doc/import-D2ZvLqz411
  note: "README、LICENSE、設定の見本、公式文書（必要な環境・Docker・有料版・取り込み）と照合した。実機では動かしていない"
---

Outline（アウトライン）は、チームの手順書、議事録、ナレッジなどを書きためる社内Wikiのツールです。Markdownで書けて、複数人で同時に編集できます。Confluenceの代わりとして使われていて、画面の日本語翻訳もあります。公式のクラウド版と、自社のサーバーで動かす方法があります。

### できること

- **文書の作成と共同編集**：見出しやリスト、表、画像などを使って文書を書き、複数人で同時に編集できます。
- **コレクションで整理**：文書を「コレクション」という単位でまとめ、部署やテーマごとに整理できます。文書の下に、さらに文書を置けます。
- **検索**：文書の中身まで検索できます。
- **連携**：Slackなどとつないで、文書を探したり、通知を受け取ったりできます。
- **取り込み**：ConfluenceとNotionの書き出しデータ、Word、Markdown、HTMLなどを取り込めます。

### Confluenceとの違い

- **書き心地**：Outlineは、文書を書くことに絞った、すっきりした画面です。Confluenceのような、多くの追加機能（アプリ）を組み合わせる使い方には向きません。
- **Jiraとの関係**：Jiraの課題と深く結びつけて使っているなら、Confluenceのままのほうが楽です。
- **データの置き場所**：Outlineは、自社のサーバーに置けます。その場合は、更新とバックアップが自分たちの仕事になります。

### 自前で動かす前に：ログインの仕組みが必要

ほかの社内Wikiと最も違うのが、この点です。公式の設定の見本には、**外部のログインの仕組みが最低1つは必要で、ないとログインの手段がなくなる**と書かれています。使えるのは、次のようなものです。

- Google
- Microsoft（Entra ID）
- Slack
- Discord
- OIDCに対応した認証の仕組み（[Keycloak](/tools/keycloak/)や[Authentik](/tools/authentik/)など）

「まずIDとパスワードだけで試したい」という場合は、[BookStack](/tools/bookstack/)のほうが始めやすいでしょう（[2つの違い](/compare/bookstack-vs-outline/)）。

### 必要な環境

| 項目 | 公式の条件 |
|---|---|
| OS | Linuxなど、Unix系のOS。Windows Serverでは動かない |
| データベース | PostgreSQL 14以降 |
| 一時的なデータの保存 | Redis 4以降 |
| メモリ | 最低512MB。人数に応じて1GB以上を推奨 |
| ドメイン | Outline専用のドメインか、サブドメイン |

画像や添付ファイルは、サーバーのディスクか、S3互換の保存先に置けます。公式は、Outlineがクラウド向けに設計されているため、本番で動かすには**運用の経験が必要**だと説明しています。

### 導入と更新

公式は、Docker Composeでの導入を案内しています。Outline・PostgreSQL・Redis・HTTPSの受付役の4つを動かします。

- **版を指定する**：意図しない更新を防ぐため、`latest` ではなく、版の番号を指定することが勧められています。
- **更新の前にバックアップ**：更新すると、データベースの形が自動で変わります。先に、データベースのバックアップを取ってください。
- **添付ファイルも忘れずに**：画像や添付ファイルは、データベースとは別の場所にあります。両方を残さないと、元には戻りません。

### Confluenceから移すとき

**自前で動かす場合、Confluenceの取り込み機能は、有料のBusiness・Enterpriseの機能として案内されています。** 無料の版で移す場合は、HTMLなどで書き出して取り込む方法になります。公式も、取り込みで完全に同じ見た目になるとは保証していません。表やマクロの多いページをいくつか選び、先に試してください。

SAMLでのログインや、監査の記録も、有料の版の機能です。

### 向いているチーム・向かないチーム

- **向いている**：GoogleやMicrosoftのアカウントを全員が持っている。手順書や議事録が中心。読みやすさと書きやすさを重視する。
- **向かない**：サーバーの運用に慣れた人がいない。Confluenceのアプリやマクロに頼っている。

### ライセンスの注意点

ライセンスはBUSL 1.1（Business Source License）で、OSI承認のオープンソースライセンスではありません。LICENSEの内容は、次のとおりです。

- **できること**：自社の業務での利用、改変。
- **できないこと**：社外の人が自分のチームや文書を作れるような、商用の文書サービスとして提供すること。
- **将来の変更**：それぞれの版は、一定の期間のあと、Apache-2.0に変わります（確認した版1.14.1では、2030年12月22日）。

[Confluenceの代替](/alternatives/confluence/)のページで、ライセンスの違いも含めて比べられます。[Wiki.jsとの違い](/compare/outline-vs-wikijs/)も参考になります。

### 出典と確認の範囲

2026年12月22日に、公式のREADME、LICENSE、設定の見本、文書（必要な環境・Docker・有料版・取り込み）を確認しました。Confluenceとの比較と「向いているチーム」は、当サイトの整理です。実機での導入や、データの移行は試していません。
