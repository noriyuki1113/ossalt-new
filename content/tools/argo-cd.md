---
description: "Argo CDとは、Gitに書いた状態をKubernetesへ反映し続ける、GitOps型のデプロイ（継続的デリバリ）ツールです。できること、CircleCIなどCIツールとの違い、向く人と導入前の確認点を、公式READMEをもとに整理します。"
updated: "2026-12-23"
at_a_glance:
  what: "Gitに書いた内容を、Kubernetesに反映し続けるデプロイのツールです。違いを画面で確かめられます。"
  good_for:
    - "Kubernetesの設定を、Gitで管理したいチーム"
    - "だれが何を変えたかを、あとから追いたい組織"
    - "複数のクラスターへ、同じ方法で反映したい人"
  not_for:
    - "Kubernetesを使っていない人"
    - "ビルドやテストも、1つの道具で済ませたい人"
  check:
    - "Kubernetesの版が、対応しているか"
    - "秘密の情報を、Gitにそのまま置いていないか"
    - "自動の削除と、自動の修復を使うか"
verification:
  status: official
  checked_at: "2026-12-23"
  sources:
    - https://argo-cd.readthedocs.io/en/stable/getting_started/
    - https://argo-cd.readthedocs.io/en/stable/operator-manual/installation/
    - https://argo-cd.readthedocs.io/en/stable/user-guide/auto_sync/
    - https://argo-cd.readthedocs.io/en/stable/operator-manual/secret-management/
    - https://github.com/argoproj/argo-cd/blob/HEAD/LICENSE
  note: "公式の始め方、導入の種類、自動同期、秘密情報の説明とLICENSEを照合した。大きな環境での性能は確認していない。実機では動かしていない"
---

Argo CD（アルゴシーディー）は、**Gitに書いた設定と、Kubernetesの今の状態を比べ、同じにそろえる**デプロイのツールです。このやり方は、GitOpsと呼ばれます。

### できること

- **違いの表示**：Gitの内容と、実際の状態のずれを画面で見られます。
- **反映**：ボタンまたは自動で、Gitの内容を反映します。
- **履歴**：いつ、どの変更を反映したかを追えます。
- **複数の環境**：1つの画面から、複数のクラスターを扱えます。

### 導入の種類

| 種類 | 内容 | 用途 |
| --- | --- | --- |
| 標準（install.yaml） | 画面とAPIつき | 試用 |
| HA | 部品を複数動かす | 本番 |
| Core | 画面とAPIなし | 1人の管理者向け |

**標準の構成は評価用で、公式は本番にHAをすすめています。** 対応するKubernetesの版は、Argo CDの版ごとに違います。3.6では、1.34から1.37が試験の対象です。

### 始める手順

1. `argocd` という名前空間を作り、公式のファイルを適用します。本番では版を固定します。
2. `kubectl port-forward svc/argocd-server -n argocd 8080:443` を実行します。
3. `argocd admin initial-password -n argocd` で、最初のパスワードを見ます。
4. ログインして、パスワードを変えます。
5. 最初のパスワードが入った `argocd-initial-admin-secret` を消します。
6. 試しのアプリを1つ登録し、手動で反映します。

### 自動の反映で決めること

自動の反映を有効にしても、次の2つは最初はオフです。

- **削除（prune）**：Gitから消したものを、クラスターからも消します。
- **修復（self-heal）**：直接変えられた設定を、Gitの内容に戻します。

いきなり両方を使わず、手動の反映に慣れてから有効にすると安全です。

### 秘密の情報とバックアップ

パスワードを、Gitにそのまま書かないでください。公式は、Argo CDの中で秘密を差し込むより、**クラスターの側で管理する方法**を強くすすめています。Sealed SecretsやExternal Secrets Operatorが例です。

アプリの設定はGitに残りますが、Argo CD自体の設定や接続先は別に控えます。クラスターを登録すると、標準では強い権限が渡るため、範囲も見直してください。

### CircleCIなどとの違い

Argo CDは、ビルドやテストをしません。CIの道具でイメージを作り、Gitの設定を変え、Argo CDが反映する、という分担になります。CIには[Woodpecker](/tools/woodpecker/)や[Jenkins](/tools/jenkins/)があります（「[Argo CDとJenkinsの違い](/compare/argo-cd-vs-jenkins/)」）。

ライセンスはApache-2.0です。[CircleCIの代替](/alternatives/circleci/)のページで、ほかの候補も比べられます。
