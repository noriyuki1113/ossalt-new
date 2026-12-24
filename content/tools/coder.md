---
description: "code-serverとは、VS Codeをブラウザで使えるようにして、サーバー上の資源で開発できる、オープンソースのツールです。できること、GitHub Codespacesとの違い、必ず設定すべき認証とHTTPS、拡張機能の入手先に関する注意を解説します。"
updated: "2026-12-24"
at_a_glance:
  what: "VS Codeをサーバーで動かし、ブラウザから使うツールです。手元の機械が非力でも、サーバーの性能で開発できます。"
  good_for:
    - "手元の機械が非力でも、サーバーの性能で開発したい人"
    - "タブレットなど、別の端末からも同じ環境で作業したい人"
    - "コードを、自分のサーバーに置いたままにしたい人"
  not_for:
    - "認証やHTTPSの設定に、慣れていない人"
    - "複数人の環境を、1つの画面でまとめて配りたい組織"
  check:
    - "認証とHTTPSを、両方とも用意したか"
    - "使いたい拡張機能が、Open VSXにあるか"
    - "サーバーのOSが、対応の範囲に入っているか"
verification:
  status: official
  checked_at: "2026-12-22"
  sources:
    - https://github.com/coder/code-server
    - https://coder.com/docs/code-server/FAQ
    - https://coder.com/docs/code-server/guide
    - https://coder.com/docs/code-server/install
    - https://open-vsx.org/extension/MS-CEINTL/vscode-language-pack-ja
    - https://github.com/coder/code-server/issues/7518
  note: "公式のREADME、FAQ、導入と公開の手順を照合した。必要なメモリの目安は、公式の資料で確認できていない。日本語の言語パックで一部が英語のまま残ることは、公式リポジトリの不具合の報告で確認した（2026-12-24）。実機では動かしていない"
---

code-server（コード・サーバー）は、**VS Codeをサーバーで動かし、ブラウザから使えるようにする**ツールです。重い処理はサーバーが受け持つので、手元のパソコンが非力でも開発できます。どの端末から開いても、同じ環境の続きから作業できます。

### 導入の選び方

| 環境 | 方法 |
| --- | --- |
| Linux | 導入用のスクリプト、deb・rpmのパッケージ |
| Mac | Homebrew、導入用のスクリプト |
| コンテナ | Docker、Kubernetes用のHelm |
| Android | Termux |

Windows用の配布はありません。Linuxでは、glibc 2.28以降が必要です。

### 安全につなぐ手順

code-serverは、画面の中でコマンドを実行できます。公式は、**認証と暗号化の両方がないまま、インターネットに公開しない**よう強く注意しています。つなぎ方は、次の順で検討してください。

1. **SSHの転送**：公式が勧める方法です。サーバーの外には公開せず、自分のパソコンからだけ開けます。
2. **独自ドメインとHTTPS**：CaddyやNGINXを前に置き、Let's Encryptの証明書を使います。SSHを使えないタブレットでは、こちらが向いています。
3. **外部のログインの仕組み**：oauth2-proxyなどを前に置き、社内のアカウントで守ります。

最初はパスワードでのログインが有効です。設定は `~/.config/code-server/config.yaml` にあります。

### 拡張機能と日本語化

拡張機能は、Microsoftの公式の場所ではなく、**Open VSX**から入れます。ここにない拡張機能もあるので、普段使うものを先に検索してください。配布元がVSIXのファイルを公開していれば、それを入れる方法もあります。

Open VSXには、VS Code用の日本語の言語パックがあります。code-serverの開発元も、言語パックが動くように手を加えていると説明しています。ただし、日本語を入れても「Commit」のボタンなど**一部の文字が英語のまま残る**という報告があり、開発元も不具合と認めています（[公式リポジトリの報告](https://github.com/coder/code-server/issues/7518)）。言語パックを入れなくても、ログインの画面には日本語の訳があります。

### バックアップと更新

拡張機能とデータは `~/.local/share/code-server` に入ります。設定ファイルと、書いているコードのフォルダーも合わせて控えてください。コードは、こまめにGitへ送るのが確実です。

### 複数人で使う場合

公式のFAQは、1人に1台ずつ仮想マシンを分ける形を勧めています。1つのcode-serverを、全員で共有する使い方は避けてください。

### ほかのツールとの違い

- **GitHub Codespaces**：GitHubが運営し、リポジトリごとに環境を用意します。code-serverは、用意も管理も自分で行う代わりに、コードを自分のサーバーに置けます。
- **[DevPod](/tools/devpod/)**：環境を自動で用意したい場合の候補です。
- **OpenVSCode Server**：VS Codeを、そのままブラウザで使うことに絞っています。

比較は「[code-serverとOpenVSCode Serverの違い](/compare/coder-vs-openvscode/)」と「[code-serverとDevPodの違い](/compare/coder-vs-devpod/)」、ほかの候補は[GitHub Codespacesの代替](/alternatives/github-codespaces/)のページを参照してください。ライセンスはMITです。
