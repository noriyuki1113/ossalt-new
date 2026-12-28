---
description: "Infisicalとは、APIキーやパスワードなどの秘密の情報を、チームで安全に管理して、アプリやCIに配れるオープンソースの基盤です。できること、HashiCorp Vault・SOPSとの違い、注意点を解説します。"
updated: "2026-12-28"
at_a_glance:
  what: "APIキーやパスワードなどの秘密の情報を1か所で管理し、アプリやCIへ安全に配る基盤です。"
  good_for:
    - "「.env」をチャットで送る運用を、やめたいチーム"
    - "開発、検証、本番で、秘密の情報を分けたい組織"
    - "アプリやCIへ、自動で渡したい開発者"
  not_for:
    - "1人で、数個の設定だけを管理する人"
    - "止まったときに対応する人を、置けない組織"
  check:
    - "`ENCRYPTION_KEY` を、別の場所に控えたか"
    - "必要な機能に、契約が要らないか"
    - "止まったときの手順を、決めたか"
verification:
  status: official
  checked_at: "2026-12-22"
  sources:
    - https://github.com/Infisical/infisical
    - https://infisical.com/docs/self-hosting/overview
    - https://infisical.com/docs/self-hosting/configuration/requirements
    - https://infisical.com/docs/self-hosting/guides/production-hardening
    - https://infisical.com/docs/self-hosting/guides/upgrading-infisical
    - https://infisical.com/pricing
  note: "公式のREADME、導入、必要な環境、安全の設定、更新の文書と、料金の案内を照合した。自分で動かす場合の有料版の金額と、無料の範囲の一覧は、公開の資料では確認できていない。実機では動かしていない"
---

Infisical（インフィジカル）は、**APIキーやデータベースのパスワードを、1か所で管理する**基盤です。「.envファイルをチャットで送る」といった危ない運用をやめ、必要な人とアプリにだけ渡せます。

### できること

- **環境ごとの管理**：開発、検証、本番で、値を分けます。
- **アプリへの配布**：コマンド、SDK、Kubernetes、各種のCIへ渡せます。
- **履歴と権限**：変更を記録し、見られる人を分けます。
- **漏えいの検出**：コードに書き込まれた秘密の情報を探します。

### 必要な環境

| 部品 | 公式の目安 |
| --- | --- |
| 本体 | 1台あたり2〜4コア、4〜8GB |
| PostgreSQL | 14以上（16が最もよく試されている） |
| Redis | 6.2以上（データを残す設定にする） |

小さく試すなら、Docker Composeが手軽です。本番向けには、Kubernetes用のHelmや、Linuxのパッケージもあります。

### 始める手順

1. 公式の手順で、`ENCRYPTION_KEY` などを作ります。例の値を、そのまま使わないでください。
2. HTTPSで開けるようにし、管理者を作ります。
3. 試しのプロジェクトに、本物ではない値を入れます。
4. アプリを1つだけつなぎ、値を変えて反映されるかを見ます。
5. 見られないはずの人で開き、権限を確かめます。

移したあとは、チャットやGitに残った古い値を、新しいものへ作り直してください。消すだけでは、すでに見た人が使えます。

### バックアップと更新

PostgreSQLを保存し、暗号化して別の場所に置きます。**`ENCRYPTION_KEY` をなくすと、データベースが残っていても中身を取り出せません。** 鍵は、データベースとは別の場所に控えます。

更新の前には、公式の更新の道具で注意点を見ます。データの形は、起動のときに自動で直されます。古い版へ戻すには、保存したデータベースを使います。

Infisicalが止まると、アプリが秘密の情報を受け取れなくなることがあります。起動中のアプリがどうなるかも、試してください。

### 無料の範囲

`ee/` 配下を除く部分はMITです。シングルサインオンなどの一部の機能は、契約が必要です。個人の非商用なら、10件までの利用者や機械で使える、無料の「homelab」のライセンスも案内されています。会社で使う場合の金額は、公式への問い合わせになります。

### VaultやSOPSとの違い

- **HashiCorp Vault**：多機能な定番です。今はBUSLというライセンスで、一般的なオープンソースではありません。運用には、専門の知識が要ります。
- **[SOPS](/tools/sops/)**：サーバーを増やさず、暗号化した設定ファイルをGitで管理します。少人数なら、こちらで足りることがあります。

比較は「[InfisicalとSOPSの違い](/compare/infisical-vs-sops/)」、ほかの候補は[HashiCorp Vaultの代替](/alternatives/hashicorp-vault/)のページを参照してください。
