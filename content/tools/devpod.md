---
description: "DevPodとは、同じ開発環境を、手元のパソコンやクラウドに作れるオープンソースです。GitHub Codespacesの代わりになります。始め方、費用の注意、更新が止まりぎみな点、code-serverとの違いを解説します。"
updated: "2026-12-23"
at_a_glance:
  what: "設定ファイルをもとに、同じ開発環境を手元やクラウドに作るツールです。"
  good_for:
    - "devcontainer.jsonを、すでに使っている開発者"
    - "手元とクラウドを、使い分けたい人"
    - "専用のサーバーを、立てたくないチーム"
  not_for:
    - "活発に更新されるツールを、選びたい会社"
    - "管理者が、全員の環境をまとめて管理したい組織"
  check:
    - "最近の更新と、残っている不具合"
    - "使わないクラウドの環境を、止めているか"
    - "devcontainer.jsonが、ほかのツールでも動くか"
verification:
  status: official
  checked_at: "2026-12-23"
  sources:
    - https://github.com/loft-sh/devpod
    - https://devpod.sh/docs/getting-started/install
    - https://github.com/loft-sh/devpod/releases
  note: "リポジトリ、公式の導入の説明、公開された版の一覧を照合した。開発の終了を告げる公式の文は見つからなかったが、掲載データの最後の更新は2025年11月14日。実機では動かしていない"
---

DevPod（デブポッド）は、**同じ開発環境を、好きな場所に作る**ツールです。`devcontainer.json` という設定ファイルを読み、必要な言語や道具が入った環境を用意します。専用のサーバーはいりません。自分のパソコンに入れて使います。

> **先に確認したいこと**：当サイトのデータでは、最後の更新は2025年11月14日で、1年以上たっています。新しくチームの標準にする場合は、慎重に考えてください。終了を告げる公式の文は、確認できていません。

### できること

- **環境の再現**：設定ファイルから、同じ環境を何度でも作れます。
- **場所の選択**：手元のDocker、別のサーバー、Kubernetes、クラウドを選べます。
- **使い慣れたエディター**：VS CodeやJetBrainsの製品とつながります。
- **SSHでの接続**：そのほかのエディターからも使えます。
- **画面とコマンド**：デスクトップのアプリと、コマンドの両方があります。

### GitHub Codespacesとの違い

| 比べる点 | DevPod | GitHub Codespaces |
| --- | --- | --- |
| 動かす場所 | 自分で選ぶ | GitHubのクラウド |
| 設定ファイル | `devcontainer.json` | `devcontainer.json` |
| 費用 | ソフトは無料。クラウドの代金は別 | 使った分の料金 |
| 管理 | 自分で行う | GitHubに任せる |

設定ファイルの形が同じなので、試したあとに元へ戻すこともできます。

### 始める手順

1. 手元に、Dockerを用意します。
2. 公式のページから、Windows、macOS、Linux用のアプリを入れます。
3. 動かす場所（プロバイダー）に、まず手元のDockerを選びます。
4. 小さなリポジトリを指定し、環境を作ります。
5. エディターを開き、テストが動くかを確かめます。
6. 問題がなければ、クラウドの場所を試します。

公開された版の一覧には、アルファ版が多く並んでいます。入れるときは、試験用の版でないかを確かめてください。

### お金とデータの注意

- クラウドに作った環境は、使わない間も代金がかかることがあります。
- 予算の通知を設定し、止まったかをクラウドの画面でも確かめます。
- 環境を消す前に、書いたコードをGitへ送ります。
- パスワードや鍵を、`devcontainer.json` に書かないようにします。

### 更新が止まったときの備え

設定を、標準の `devcontainer.json` の範囲に収めておきます。そうすれば、VS CodeのDev ContainersやCodespacesへ移りやすくなります。DevPodだけの設定は、手順書に残しましょう。

### ほかの候補

- **ブラウザでVS Codeを使う**：[code-server](/tools/coder/)があります（「[code-serverとDevPodの違い](/compare/coder-vs-devpod/)」）。
- **同じくブラウザで使う**：[OpenVSCode Server](/tools/openvscode/)があります（「[DevPodとOpenVSCode Serverの違い](/compare/devpod-vs-openvscode/)」）。

ライセンスはMPL-2.0です。[GitHub Codespacesの代替](/alternatives/github-codespaces/)のページで、ほかの候補も比べられます。
