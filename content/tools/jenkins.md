---
description: "Jenkinsとは、ビルド・テスト・デプロイを自動化する、歴史の長いオープンソースのCI/CDのサーバーです。プラグインでほとんどの流れを自動化できます。できること、CircleCIや新しいCIとの違い、運用の注意点を解説します。"
updated: "2026-12-23"
at_a_glance:
  what: "ビルド、テスト、デプロイを自動で動かす、歴史の長いCI/CDのサーバーです。プラグインで広げます。"
  good_for:
    - "社内の特別な環境に合わせて、自動化を組みたい組織"
    - "今あるJenkinsを、安全に使い続けたい人"
    - "サーバーを管理する担当者がいるチーム"
  not_for:
    - "サーバーを持たずに、すぐCIを使いたい人"
    - "プラグインの更新を、続けられない組織"
  check:
    - "Javaの版が、21以上か"
    - "ビルドを、本体とは別のサーバーで動かせるか"
    - "使うプラグインの数と、更新の状況"
verification:
  status: official
  checked_at: "2026-12-23"
  sources:
    - https://www.jenkins.io/doc/book/installing/docker/
    - https://www.jenkins.io/doc/book/platform-information/support-policy-java/
    - https://www.jenkins.io/doc/book/system-administration/backing-up/
    - https://www.jenkins.io/doc/book/scaling/hardware-recommendations/
  note: "公式の導入、Javaの対応、バックアップ、構成の説明を照合した。プラグインごとの動作は確認していない。実機では動かしていない"
---

Jenkins（ジェンキンス）は、コードの変更をきっかけに、**ビルド、テスト、デプロイを自動で動かす**CI/CDのサーバーです。長く使われてきた定番で、多くの道具とつなげます。

### できること

- **パイプライン**：作業の流れを、Jenkinsfileというファイルに書いて管理します。
- **プラグイン**：Git、Docker、Kubernetes、通知などの機能を足せます。
- **処理の分担**：ビルドを、複数のサーバー（エージェント）に分けます。
- **社内の環境への対応**：古い仕組みや、外につながらない環境にも合わせやすい作りです。

画面の日本語翻訳を確認できています。

### 必要な環境

| 項目 | 最小 | 小さなチームの目安 |
| --- | --- | --- |
| メモリ | 256MB | 4GB以上 |
| ディスク | 1GB（Dockerは10GB） | 50GB以上 |
| Java | 21以上 | 21または25 |

**Java 17は、もう対応していません。** 古いJenkinsを更新するときは、先にJavaの版を確かめてください。

### 始める手順

1. 公式の手順で、LTS（長く保守される版）をDockerなどで起動します。
2. `http://localhost:8080` を開き、ログに出た最初のパスワードを入れます。
3. すすめられたプラグインを入れます。
4. 管理者を作ります。
5. 小さなプロジェクトで、Jenkinsfileを1つ動かします。

### 運用で大切なこと

- **本体でビルドしない**：公式は、本体の負荷が上がって止まるおそれがあるため、別のエージェントで動かすようすすめています。
- **プラグインを増やしすぎない**：更新で組み合わせが崩れることがあります。
- **管理画面を外へ出さない**：多くの認証情報を預かるため、狙われやすい場所です。
- **設定をコードで残す**：JCasCという仕組みを使うと、作り直しが楽になります。

### バックアップ

`JENKINS_HOME` の設定、ジョブ、プラグインを控えます。`workspace` や `cache` は、省けます。

**`master.key` は、ほかのバックアップと分けて、安全な場所に保管します。** これは、保存した認証情報を読むための鍵です。一緒に置くと、バックアップが漏れたときに中身を読まれます。別のフォルダーとポートで起動し、戻せるかも確かめてください。

### CircleCIなどとの違い

CircleCIやGitHub Actionsは、サービスとして用意されています。Jenkinsは自由に作れる代わりに、サーバーと更新の管理が自分の仕事です。

- **より軽いCI**：[Woodpecker](/tools/woodpecker/)があります。
- **Kubernetesへの反映**：[Argo CD](/tools/argo-cd/)があります（「[Argo CDとJenkinsの違い](/compare/argo-cd-vs-jenkins/)」）。

ライセンスはMITです。[CircleCIの代替](/alternatives/circleci/)のページで、ほかの候補も比べられます。
