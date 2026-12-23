---
description: "Rancher Desktopとは、パソコンでコンテナとKubernetesを動かせる、無料でオープンソースのアプリです。Docker Desktopの代わりになります。必要な環境、始め方、移るときの注意、Podmanとの違いを解説します。"
updated: "2026-12-23"
at_a_glance:
  what: "Windows、macOS、Linuxで、コンテナとKubernetesを動かすためのアプリです。"
  good_for:
    - "Docker Desktopの費用を、見直したい会社"
    - "手元で、Kubernetesも試したい開発者"
    - "WindowsとMacが、混ざっているチーム"
  not_for:
    - "メモリの少ないパソコンを使う人"
    - "Docker Desktopだけの機能を、使っている人"
  check:
    - "メモリは、8GB以上あるか"
    - "今のコンテナのデータを、控えたか"
    - "会社の通信の制限で、止まらないか"
verification:
  status: official
  checked_at: "2026-12-23"
  sources:
    - https://docs.rancherdesktop.io/getting-started/installation/
    - https://docs.rancherdesktop.io/ui/preferences/container-engine/general/
    - https://github.com/rancher-sandbox/rancher-desktop
  note: "公式の導入の説明とリポジトリを照合した。Docker Desktopだけの拡張機能との互換性は確認していない。実機では動かしていない"
---

Rancher Desktop（ランチャーデスクトップ）は、**自分のパソコンで、コンテナとKubernetesを動かす**アプリです。コンテナは、アプリと必要な部品をひとまとめにして動かす仕組みです。Docker Desktopの代わりに、会社でも無料で使えます。

### できること

- **コンテナの利用**：イメージを作り、コンテナを動かせます。
- **Kubernetes**：軽いK3sを、手元で試せます。
- **2つの道具**：`docker` と `nerdctl` の命令が付いています。
- **版の選択**：Kubernetesの版を選び、本番に近い環境で試せます。
- **画面での管理**：メモリやCPUの量、イメージを画面で扱えます。

画面の日本語翻訳を確認できています。

### 必要なパソコン

| OS | 条件 |
| --- | --- |
| Windows | Windows 11。Homeでも可。WSLが必要 |
| macOS | 13以上。Apple SiliconかIntel |
| Linux | x86_64。`/dev/kvm` を使えること |
| 共通のおすすめ | メモリ8GB、CPU 4コア |

インターネットの接続も必要です。会社の通信に制限がある場合は、GitHubなど、公式が挙げている接続先を許可してもらいます。

### 始める手順

1. 今使っているコンテナと、大事なデータを控えます。
2. Windowsでは、先にWSLを入れます。
3. GitHubの公式の配布から、OSに合うものを入れます。
4. 今までの `docker` の命令を使うなら、設定でコンテナのエンジンを `dockerd (moby)` にします。
5. Kubernetesを使わないなら、切っておきます。メモリの節約になります。
6. `docker run hello-world` で動くかを見ます。
7. 普段のプロジェクトを1つ動かします。

### 2つのエンジンの選び方

| エンジン | 使う命令 | 向く人 |
| --- | --- | --- |
| dockerd（moby） | `docker` | Docker Desktopから移る人 |
| containerd | `nerdctl` | Kubernetesに近い形で試したい人 |

迷ったら、mobyから始めると手順を変えずにすみます。切り替えると、もう一方のエンジンで作ったイメージは使えなくなります。

### Docker Desktopから移るとき

- **アプリを入れても、今のデータが自動で移るとは考えないでください。**
- データベースなどの保存場所は、先に書き出します。
- イメージは、作り直すか、レジストリから取り直します。
- 2つのアプリを同時に動かすと、ポートや設定がぶつかることがあります。
- Docker Desktopの拡張機能や、会社の管理の機能を使っていないかを調べます。

チームで移るなら、1人が1週間使い、困った点を手順書に書いてから広げましょう。

### 更新と控え

更新の前に、コンテナの中の大事なデータを外へ出します。Dockerfile、Composeのファイル、Kubernetesの設定はGitに入れておきます。そうすれば、環境が壊れても作り直せます。

### ほかの候補

- **常に動く部品を、減らしたい**：[Podman](/tools/podman/)があります（「[PodmanとRancher Desktopの違い](/compare/podman-vs-rancher-desktop/)」）。
- **サーバーのコンテナを、画面で管理したい**：[Portainer](/tools/portainer/)があります（「[PortainerとRancher Desktopの違い](/compare/portainer-vs-rancher-desktop/)」）。

ライセンスはApache-2.0です。中で動かすイメージには、それぞれ別のライセンスがあります。[Docker Desktopの代替](/alternatives/docker-desktop/)のページで、ほかの候補も比べられます。
