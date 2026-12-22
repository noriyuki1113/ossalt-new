---
description: "Authentikとは、社内のさまざまなシステムへのログインを1つにまとめる（シングルサインオン）、Oktaの代わりになるオープンソースの認証基盤です。できること、Keycloakとの違い、導入の注意点を解説します。"
updated: "2026-12-22"
at_a_glance:
  what: "社内のさまざまなシステムへのログインを、1つのアカウントにまとめる認証基盤です。画面の日本語翻訳もあります。"
  good_for:
    - "社内のツールが増え、アカウントの管理が負担になっている組織"
    - "ログイン機能のない社内アプリの前に、認証を付けたい人"
    - "DockerかKubernetesを扱える担当者がいる組織"
  not_for:
    - "連携したいシステムが1〜2個だけの人"
    - "認証の停止や更新に、すぐ対応できる担当者がいない組織"
    - "Microsoft Entra IDなどへの利用者の同期を、無料で使いたい組織（有料の機能です）"
  check:
    - "連携したいシステムが、SAMLやOpenID Connectに対応しているか"
    - "必要な機能が、無料版と有料版のどちらにあるか"
    - "認証基盤が止まったときに、管理者が入れる別の方法があるか"
verification:
  status: official
  checked_at: "2026-12-22"
  sources:
    - https://github.com/goauthentik/authentik
    - https://github.com/goauthentik/authentik/blob/main/LICENSE
    - https://github.com/goauthentik/authentik/blob/main/website/docs/install-config/install/docker-compose.mdx
    - https://github.com/goauthentik/authentik/blob/main/website/docs/install-config/upgrade.mdx
    - https://github.com/goauthentik/authentik/blob/main/website/docs/sys-mgmt/ops/backup-restore.mdx
    - https://github.com/goauthentik/authentik/blob/main/website/docs/enterprise/enterprise-features.mdx
    - https://github.com/goauthentik/authentik/blob/main/website/docs/add-secure-apps/providers/proxy/index.mdx
  note: "公式のREADME・ライセンスと、Dockerでの導入・更新・バックアップ・有料機能・プロキシの文書を照合した。Keycloakとの使い分け、導入の順番、向き不向きは編集上の判断。実機では動かしていない"
---

Authentik（オーセンティック）は、社内で使うシステムへのログインを、1つのアカウントにまとめる認証基盤です。一度のログインで複数のシステムを使えるようにする、シングルサインオン（SSO）を実現します。画面の日本語翻訳もあります。

### できること

- **ログインの連携**：SAML、OAuth2・OpenID Connect、LDAP、RADIUSなどの標準的な方式に対応しています。
- **ログイン機能のないアプリを守る**：標準の方式に対応していないWebアプリの前に置き、Authentikでのログインを必須にできます。
- **多要素認証**：パスワードに加えて、別の方法での確認を求められます。
- **流れの設計**：登録やログインの手順を、画面で組み立てられます。

### 必要な環境

| 項目 | 公式の要件（Docker Compose） |
| --- | --- |
| CPU | 2コア以上 |
| メモリ | 2GB以上 |
| 動かし方 | Docker Compose v2、またはPodman |
| データベース | PostgreSQL（公式の構成に含まれる） |

### 導入の選び方

- **Docker Compose**：試用と、小さな本番環境向けです。
- **Kubernetes（Helm）**：より大きな環境向けです。
- **AWS、DigitalOcean**：公式のテンプレートやアプリがあります。

Docker Composeの標準の構成は、連携用の部品を自動で管理するために、Dockerを操作する権限（Dockerソケット）をコンテナに渡します。公式も**安全上の危険を伴う**と説明しています。使わない場合は外し、必要な場合は間に入って制限する部品の利用を検討してください。

### 始める順番

1. 試用の環境で、重要でないシステムを1つだけつなぐ
2. 管理者が締め出されたときの入り方を決める
3. バックアップから戻せることを確かめる
4. 利用者の多いシステムを、1つずつ移す

最初から全部のシステムを移すと、設定を誤ったときにすべてのログインに影響します。

### バックアップと更新

利用者、設定、ログインの流れは、すべてPostgreSQLに入っています。**データベースを失うと復旧できません。** 画像などを置く `/data` と、使っている場合は `/certs`・`/custom-templates`・`/blueprints` も保存します。`.env` に作った秘密の鍵も、安全な場所に控えておきましょう。

更新には、次の決まりがあります。

- 前の版には戻せないので、先にデータベースを保存する
- 大きな版を飛ばさず、順番に上げる
- 連携用の部品（Outpost）も、同じ版にそろえる

### 無料版と有料版

基本のシングルサインオンは、オープンソース版で使えます。有料のEnterpriseには、次のような機能があります。

- Google WorkspaceやMicrosoft Entra IDへの、利用者の同期
- パスワードの使い回しの防止、失敗が続いたときのロック
- 変更前後の値が分かる監査の記録、CSVでの書き出し
- 端末の状態に応じたアクセスの制御

同じ配布物にライセンスキーを入れて有効にするため、後から切り替えられます。

### Keycloakとの違い

[Keycloak](/tools/keycloak/)も、同じ目的の認証基盤です。既存の社内システムとの連携の実績を重視するならKeycloak、ログイン機能のないアプリを守る仕組みもまとめて使いたいならAuthentikから試す、という選び方ができます。

### ライセンス

MITが中心で、`authentik/enterprise/` の中は別のライセンスです。

ほかの候補は、[Oktaの代替](/alternatives/okta/)と「[AutheliaとAuthentikの違い](/compare/authelia-vs-authentik/)」「[AuthentikとCasdoorの違い](/compare/authentik-vs-casdoor/)」で比べられます。
