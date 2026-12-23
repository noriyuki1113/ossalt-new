---
description: "Dokkuとは、Herokuのように、git pushでアプリを公開できる仕組みを、自分のサーバーに作れるオープンソースの小さなPaaSです。できること、CapRover・Coolifyとの違い、使うときの注意点を解説します。"
updated: "2026-12-23"
at_a_glance:
  what: "git pushでアプリを公開できる仕組みを、自分のサーバーに作るソフトです。画面ではなく、コマンドで操作します。"
  good_for:
    - "Herokuの使い方のまま、自分のサーバーへ移りたい人"
    - "小さなサーバーで、いくつかのアプリを動かしたい開発者"
    - "コマンドでの操作に、慣れている人"
  not_for:
    - "Webの管理画面で、すべてを操作したい人"
    - "サーバーの管理を、任せたい組織"
  check:
    - "OSが、対応の版に入っているか"
    - "データベースを、別の場所へ保存しているか"
    - "アプリごとのドメインを、用意したか"
verification:
  status: official
  checked_at: "2026-12-23"
  sources:
    - https://github.com/dokku/dokku
    - https://dokku.com/docs/getting-started/installation/
    - https://dokku.com/docs/advanced-usage/backup-recovery/
    - https://github.com/dokku/dokku-postgres
  note: "公式のREADME、導入、バックアップの文書を照合した。CapRoverやCoolifyとの使い分けは編集上の判断。実機では動かしていない"
---

Dokku（ドック）は、**`git push` でアプリを公開できる**仕組みを、自分のサーバーに作るソフトです。Herokuとよく似た使い方で、小さなサーバー1台から始められます。

### できること

- **アプリの公開**：コードを送ると、組み立てから起動まで進みます。
- **Herokuに近い作り方**：buildpackやDockerfileを使えます。
- **データベース**：PostgreSQL、MySQL、Redisなどを、プラグインで足せます。
- **HTTPS**：Let's Encryptのプラグインで、証明書を用意できます。

### 必要な環境

| 項目 | 公式の案内 |
| --- | --- |
| OS | Ubuntu 22.04・24.04・26.04、Debian 12・13 |
| CPU | 一般的な64ビット、ARMの64ビット |
| メモリ | 1GB以上（足りなければスワップを足す） |
| ドメイン | なくても試せるが、用意するのがおすすめ |

複数台のKubernetes（K3s）で動かす場合は、1台ごとに2GBが必要です。1GBはDokkuの目安なので、アプリとデータベースの分を足してください。

### 始める手順

1. 新しいサーバーを用意し、版を指定して公式のスクリプトを動かします。公式の目安は5〜10分です。
2. 自分のSSHの公開鍵を登録します。
3. ドメインを決め、サーバーへ向けます。
4. アプリの入れ物を作り、`git push` で送ります。
5. データベースとHTTPSを足し、登録や保存を試します。

ほかのソフトが動いているサーバーに入れると、設定がぶつかることがあります。専用のサーバーから始めるのが安全です。

### バックアップと更新

Dokku 0.39以降では、`dokku backup:export` で、アプリの設定とデータベースなどをまとめて書き出せます。利用者が上げたファイルも残すには、`--include-storage` を付けます。

**書き出したファイルには、パスワードなどが暗号化されずに入ります。** 保存先と、見られる人を絞ってください。PostgreSQLだけなら、`dokku postgres:export` も使えます。

コードはGitに残っていても、データベースは戻りません。別のサーバーで、一度戻してみましょう。

### Herokuから移るとき

- 使っているアドオンを書き出し、代わりのプラグインを探します。
- 環境変数を移し、古い鍵は作り直します。
- データベースを写し、件数を比べます。
- ドメインを切り替える前に、仮の住所で動かします。

監視、障害の対応、OSの更新は、自分たちの仕事になります。

### 画面で操作したい場合

[CapRover](/tools/caprover/)、[Coolify](/tools/coolify/)、[Dokploy](/tools/dokploy/)には、Webの管理画面があります。Dokkuは、コマンドと設定で手順を残したい人に向いています。

比較は「[CapRoverとDokkuの違い](/compare/caprover-vs-dokku/)」、ほかの候補は[Herokuの代替](/alternatives/heroku/)のページにあります。ライセンスはMITです。
