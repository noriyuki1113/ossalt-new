---
description: "Podmanとは、Dockerとほぼ同じ使い方で、コンテナを動かせるオープンソースのツールです。常駐するサービスなし、管理者の権限なしでも動きます。できること、Docker Desktopとの違い、移るときの注意点を解説します。"
updated: "2026-12-22"
at_a_glance:
  what: "Dockerとほぼ同じコマンドで、コンテナを動かすツールです。常に動くサービスも、管理者の権限も要りません。"
  good_for:
    - "Docker Desktopの費用や条件を、見直したい会社"
    - "一般の利用者の権限で、コンテナを動かしたい人"
    - "Linuxのサーバーで、systemdと組み合わせたい管理者"
  not_for:
    - "Docker専用の道具に、深く頼っているチーム"
    - "今の構成を、試す時間を取れない人"
  check:
    - "普段のComposeのファイルが、そのまま動くか"
    - "1024番より小さいポートを使うか"
    - "WindowsやMacで、仮想環境を動かせるか"
verification:
  status: official
  checked_at: "2026-12-22"
  sources:
    - https://github.com/podman-container-tools/podman
    - https://podman.io/docs/installation
    - https://docs.podman.io/en/latest/markdown/podman-compose.1.html
    - https://docs.podman.io/en/latest/markdown/podman-auto-update.1.html
    - https://podman-desktop.io/docs/migrating-from-docker/managing-docker-compatibility
    - https://github.com/containers/podman/blob/main/rootless.md
  note: "公式のREADME、導入、Compose、自動更新、権限なしで動かす場合の制限と、Podman Desktopの文書を照合した。Docker Desktopの料金の条件は、Dockerの公式で確認が必要。実機では動かしていない"
---

Podman（ポッドマン）は、**コンテナを作って動かす**ツールです。`docker` を `podman` に置き換えるだけで、多くの操作ができます。Docker Desktopの代わりとして選ばれています。

### Dockerとの大きな違い

- **常駐するサービスがない**：裏で動き続けるデーモンを必要としません。
- **管理者の権限が要らない**：一般の利用者の権限で動かせます。コンテナが乗っ取られたときの影響を、抑えやすい作りです。
- **Pod**：関係するコンテナをまとめられます。Kubernetes用の設定も作れます。

### 導入の方法

| 環境 | 方法 |
| --- | --- |
| Linux | 各ディストリビューションのパッケージ |
| Mac | 公式のインストーラー（Homebrewは勧められていない） |
| Windows | WSL 2の上で動かす |
| 画面で使う | Podman Desktop |

MacとWindowsでは、小さなLinuxの仮想環境を使います。最初に `podman machine init`、次に `podman machine start` を実行します。

### Composeのファイルを使うには

`podman compose` は、外部の道具を呼び出す入口です。docker-composeか、podman-composeを別に入れます。両方あれば、docker-composeが先に使われます。

**今のファイルが、すべてそのまま動くとは限りません。** ネットワークやフォルダーの権限で差が出ます。

### 移る手順

1. 今のコンテナと、ボリュームのデータを控えます。
2. Dockerを残したまま、試し用の機械にPodmanを入れます。
3. よく使うイメージを作り、起動と停止を試します。
4. Composeのファイルを1つずつ動かします。
5. 開発の道具やCIが、つながるかを確かめます。

Dockerのソケットを使う道具には、`DOCKER_HOST` の設定が必要な場合があります。

### 権限なしで動かすときの制限

- 80番や443番など、1024番より小さいポートは、追加の設定が必要です。
- ホームのフォルダーがNFS上にあると、動きません。
- コンテナから見た接続元のIPアドレスが、変わることがあります。

### サーバーでの運用

Linuxでは、Quadletという設定ファイルで、コンテナをsystemdのサービスにできます。`podman auto-update` は、新しいイメージを取り込み、サービスを動かし直します。失敗したときは、標準で前のイメージへ戻します。

ただし、データの形までは戻りません。データベースなどは、自動に任せず、保存してから更新してください。

### Docker Desktopやほかの候補

Docker Desktopは、一定の規模以上の企業で有料の契約が必要です。条件は、Dockerの公式で確認してください。PodmanはApache-2.0で、費用なしに使えます。

複数のコンテナを画面で管理するなら、[Portainer](/tools/portainer/)もあります（「[PodmanとPortainerの違い](/compare/podman-vs-portainer/)」）。ほかの候補は[Docker Desktopの代替](/alternatives/docker-desktop/)のページで比べられます。
