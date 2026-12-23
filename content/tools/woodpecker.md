---
description: "Woodpecker CIとは、コードの試験や公開を自動で行える、軽いオープンソースのツールです。CircleCIの代わりになります。始め方、最初の設定ファイル、秘密の値の守り方、GitHub以外との使い方、Jenkinsとの違いを解説します。"
updated: "2026-12-23"
at_a_glance:
  what: "Gitに送ったコードの試験や公開を、コンテナの中で自動で行うツールです。"
  good_for:
    - "GiteaやForgejoと一緒に、軽く使いたい人"
    - "試験の手順を、ファイルで残したい開発者"
    - "自分のサーバーで、CIを動かしたいチーム"
  not_for:
    - "WindowsやMacの試験が、中心のチーム"
    - "サーバーの管理をしたくない人"
  check:
    - "知らない人の変更が、自動で動かないか"
    - "データベースのフォルダーを残したか"
    - "Dockerソケットを渡す意味を、理解したか"
verification:
  status: official
  checked_at: "2026-12-23"
  sources:
    - https://woodpecker-ci.org/docs/administration/installation/docker-compose
    - https://woodpecker-ci.org/docs/intro
    - https://github.com/woodpecker-ci/woodpecker
  note: "公式の概要とDocker Composeの導入を照合した。GitHub以外の個別の設定は確認していない。実機では動かしていない"
---

Woodpecker CI（ウッドペッカー シーアイ）は、**コードを送るたびに、試験や公開を自動で行う**ツールです。この仕組みを「CI/CD」と呼びます。それぞれの作業をコンテナの中で動かすので、必要な道具をサーバーに入れずに済みます。CircleCIの代わりの候補です。

### できること

- コードを送るたびに、試験する
- 問題がなければ、アプリを組み立てる
- 版の番号を付けた時に、公開する
- 決まった時間に、作業を動かす
- 結果を、GitHubなどの画面に返す

公式は、Raspberry Piでも動くほど軽いと説明しています。日本語の翻訳ファイルはありますが、当サイトの計測では訳は1割未満で、画面はほとんど英語です。Dockerでの導入方法を確認できています。

### 2つの部分

| 部分 | 仕事 |
| --- | --- |
| server | 画面を出し、作業の順番を管理する |
| agent | 実際に試験や組み立てを行う |

小さく始めるなら、同じサーバーに両方置けます。作業が増えたら、agentを別のサーバーに足します。

### 始める手順（Docker Compose）

1. GitHubなどで、ログイン用の「OAuthアプリ」を作ります。
2. 公式の3系の例を、`compose.yaml` に写します。
3. 次の値を決めます。

| 設定 | 入れるもの |
| --- | --- |
| `WOODPECKER_HOST` | 外から開くアドレス。最後に `/` を付けない |
| `WOODPECKER_ADMIN` | 管理者にする、Gitの利用者名 |
| `WOODPECKER_AGENT_SECRET` | serverとagentで同じ、長い秘密の値 |

4. 秘密の値は `openssl rand -hex 32` で作れます。
5. 起動し、HTTPSで画面を開きます。
6. 試験用のリポジトリを1つ有効にします。

公式の例では `WOODPECKER_OPEN` が有効です。**外から開ける場所で使うなら、知らない人が登録できないかを必ず確かめてください。**

### 最初の設定ファイル

リポジトリの一番上に `.woodpecker.yaml` を作ります。

```yaml
when:
  - event: [push, pull_request]

steps:
  - name: test
    image: node:22
    commands:
      - npm ci
      - npm test
```

これは、Node.jsのアプリの例です。まず試験だけを動かし、安定してから公開の作業を足します。

### 安全のために守ること

agentには、普通、Dockerを動かす強い力（Dockerソケット）を渡します。作業の中身によっては、サーバー全体に影響が出ます。

1. 大事なサービスとは、別のサーバーに置きます。
2. 知らない人からの変更は、見てから動かします。
3. 公開用の鍵を、すべての試験に渡しません。
4. 鍵は設定のファイルに書かず、「シークレット」に入れます。
5. 使うイメージの版を決めます。
6. 使っていない鍵を消します。

### 遅い、失敗するとき

- agentが、serverにつながっているかを見ます。
- `WOODPECKER_AGENT_SECRET` が同じかを見ます。
- ディスクが、古いイメージでいっぱいでないかを見ます。
- 失敗した作業と同じイメージを、手元で動かします。
- 設定だけなら `woodpecker-cli exec` で試せます。

失敗した試験を、理由を見ずに何度もやり直すのは避けましょう。

### バックアップと更新

標準では、`/var/lib/woodpecker` にSQLiteのデータベースが入ります。利用者、リポジトリ、秘密の値の情報があるので、必ず控えてください。agentの設定も残します。更新では、serverとagentを同じ版にそろえ、試験用の作業を1つ動かして確かめます。

### ほかの候補

- **多くの追加の部品と、細かい設定**：[Jenkins](/tools/jenkins/)があります。
- **Kubernetesへの公開が中心**：[Argo CD](/tools/argo-cd/)があります。
- **Gitの管理とCIを、1つにする**：[Gitea](/tools/gitea/)の中の機能も比べられます。

ライセンスはApache-2.0です。[CircleCIの代替](/alternatives/circleci/)のページで、ほかの候補も比べられます。
