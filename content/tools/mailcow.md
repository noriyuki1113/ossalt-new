---
description: "mailcowとは、メールサーバー、Webメール、迷惑メール対策をまとめた、オープンソースのメール一式です。必要なサーバー、始め方、最初のパスワード、バックアップ、Docker Mailserverとの違いを解説します。"
updated: "2026-12-23"
at_a_glance:
  what: "メールの送受信、Webメール、迷惑メール対策を、管理画面つきで動かす一式です。"
  good_for:
    - "画面で、メールアドレスを管理したい人"
    - "複数のドメインを、まとめて扱いたい組織"
    - "VPSとDNSの管理に、慣れている人"
  not_for:
    - "メモリの小さいVPSしか、使えない人"
    - "NASに入れて、手軽に使いたい人"
  check:
    - "メモリは6GB以上あるか"
    - "最初の管理者のパスワードを、変えたか"
    - "25番ポートと逆引きを、設定できるか"
verification:
  status: official
  checked_at: "2026-12-23"
  sources:
    - https://docs.mailcow.email/getstarted/prerequisite-system/
    - https://docs.mailcow.email/getstarted/install/
    - https://docs.mailcow.email/backup_restore/b_n_r-backup/
    - https://github.com/mailcow/mailcow-dockerized
  note: "公式の必要な環境、導入、バックアップの説明を照合した。主なメールサービスへの届きやすさは確認していない。実機では動かしていない"
---

mailcow（メールカウ）は、**独自ドメインのメールに必要なものを、まとめて動かす**一式です。送受信、Webメール、迷惑メールの判定、管理画面がそろっています。Dockerで動き、画面からメールアドレスを増やせます。

### できること

- **メールアドレスの管理**：ドメイン、利用者、容量を画面で決めます。
- **Webメール**：ブラウザで、メールを読み書きできます。
- **迷惑メールの対策**：判定の強さや、許す相手を決められます。
- **ウイルスの検査**：添付ファイルを調べられます。
- **2要素認証**：管理画面のログインを守れます。

画面の日本語翻訳と、Dockerでの導入方法を確認できています。

### 必要なサーバー

| 項目 | 公式の最小 |
| --- | --- |
| CPU | 1GHz（x86_64かARM64） |
| メモリ | 6GBと、スワップ1GB |
| ディスク | 20GB（メールの分は別） |
| OS | Debian 11〜13、Ubuntu 22.04以上など |

5〜10人で使うなら、8GBのメモリがすすめられています。SynologyやQNAPのNAS、LXC、OpenVZは対象外です。

### 先に確認すること

- VPSの会社が、25番ポートの送信を許しているか。
- IPアドレスの逆引きを、自分で設定できるか。
- 25、80、443、465、587、993番などを、ほかのソフトが使っていないか。
- サーバーの時計が、合っているか。

**この4つがそろわないと、メールの送受信や2要素認証がうまく動きません。**

### 始める手順

1. 新しいDockerとDocker Composeを入れます。
2. rootになり、`umask 0022` を設定して `/opt` へ移ります。
3. 公式の `mailcow-dockerized` を取得します。
4. `./generate_config.sh` を実行し、メールサーバーの名前を答えます。
5. `docker compose pull` と `docker compose up -d` を実行します。
6. `https://サーバー名/admin` を開きます。
7. `admin` と `moohoo` でログインし、**すぐにパスワードを変えます。**
8. DNSにMX、SPF、DKIM、DMARCを登録し、GmailやOutlookと送受信します。

### メモリを減らしたいとき

`mailcow.conf` で `SKIP_CLAMD=y` にすると、ウイルスの検査を止められます。`SKIP_FTS=y` では、本文の検索を止められます。安全や便利さも減るので、理由を記録しておきましょう。

### バックアップと更新

公式の `backup_and_restore.sh` で、メール、暗号の鍵、データベースなどを控えられます。最初は `all` を選ぶと、漏れを防げます。

- 控えは、別のサーバーにも置きます。
- 作られたフォルダーの名前は、変えません。
- 半年に1回は、別のサーバーで戻す練習をします。

ファイアウォールのufwなどは、Dockerの通信に効かない場合があります。公式の案内にある `DOCKER-USER` の設定を使ってください。

### ほかの候補

- **設定ファイルで軽く管理する**：[Docker Mailserver](/tools/docker-mailserver/)があります（「[Docker Mailserverとmailcowの違い](/compare/docker-mailserver-vs-mailcow/)」）。
- **1つのソフトで動かす**：[Stalwart](/tools/stalwart/)があります。
- **手間を減らす**：GmailやMicrosoft 365を続けるほうが確実です。

ライセンスはGPL-3.0です。[Gmailの代替](/alternatives/gmail/)のページで、ほかの候補も比べられます。
