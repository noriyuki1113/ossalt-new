---
description: "Terraformの代わりに使えるオープンソースのIaC。OpenTofuとPulumiの違い、OpenTofuへ移る手順、そのままでは動かないことがある部分、戻し方を解説します。"
updated: "2026-12-26"
intro: "Terraformは2023年にライセンスがBUSL 1.1へ変わり、一般的なオープンソースではなくなりました。その影響を避けるため、インフラをコードで管理する道具を乗り換える検討が行われています。"
picks:
  - tool: opentofu
    fit: "Terraformの書き方のまま、オープンソースのツールに乗り換えたい"
  - tool: pulumi
    fit: "TypeScriptやPythonなど、一般的なプログラミング言語でインフラを書きたい"
---

## 選び方

| | OpenTofu | Pulumi |
| --- | --- | --- |
| 書き方 | Terraformと同じHCL | TypeScript、Python、Go、C#、Javaなど（YAMLとHCLも可） |
| 今あるTerraformのコード | 多くはそのまま使える | 変換か書き直しが必要 |
| コマンド | `terraform` を `tofu` に替える | `pulumi` |
| 状態（ステート）の保存先 | 手元のファイルや、S3などのリモート | 標準はPulumi Cloud。S3などや手元も選べる |
| ライセンス | MPL-2.0 | Apache-2.0 |

- **今のコードを生かすなら**[OpenTofu](/tools/opentofu/)です。Terraformから分かれたツールで、公式は「ほとんどのコードは変更なしで動く」と説明しています。
- **ふだんのプログラミング言語で書きたいなら**[Pulumi](/tools/pulumi/)です。詳しくは「[OpenTofuとPulumiの違い](/compare/opentofu-vs-pulumi/)」をご覧ください。

## OpenTofuへ移る手順

1. **控える**：状態のファイル（`terraform.tfstate` など）とコードを保存します。リモートに置いている場合は、保存先の方法で控えます。
2. **差がないことを確かめる**：`terraform plan` が「変更なし」になるまで直します。
3. **入れる**：OpenTofuを入れ、`tofu --version` で確かめます。
4. **準備する**：同じフォルダーで `tofu init` を実行します。
5. **比べる**：`tofu plan` でも「変更なし」になるかを見ます。違いが出たら、反映せずに原因を調べます。
6. **反映する**：`tofu apply` を実行します。インフラに変更がなくても、状態のファイルの形が新しくなることがあります。
7. **小さく試す**：影響の少ない変更を1つだけ行います。

**戻すとき**は、OpenTofuの利用を止め、状態が変わっていれば控えから戻します。そのあと `terraform init` と `terraform plan` で、想定外の変更がないかを確かめます。

## そのままでは動かないことがある部分

次は、公式の「Terraform 1.9からの移行の案内」（OpenTofu 1.9.0向け）にある例です。**ほかの版では内容が変わります。** 今のTerraformの版に合う案内を見てください。

| 部分 | 必要な対応 |
| --- | --- |
| `encode_tfvars`、`decode_tfvars`、`encode_expr` の関数 | 使えないため、書き直す |
| S3の保存先の `skip_s3_checksum` | 設定を消す |
| `removed` ブロックの中の `lifecycle` | 消す。`destroy = true` の場合は、`removed` ごと消す |
| ほかの変数を参照する、入力の検証 | 組み立て直す |
| 登録されていないプロバイダーやモジュール | OpenTofuの登録先（レジストリ）にあるかを、先に調べる |

## 移行するときの注意

- **複数の構成がつながっている場合**：`terraform_remote_state` でほかの状態を読んでいるなら、順番が大切です。公式は、どこからも読まれていない構成から移し、読まれる側を最後にするよう案内しています。
- **同じ状態を、2つのツールから更新しない**：CIと、チーム全員の手元を同じ時期に切り替えましょう。
- **移行が終わるまで、OpenTofuだけの機能を使わない**：Terraformから状態を読めなくなるおそれがあります。
- **Pulumiへ移る場合**：Terraformの設定を変換する機能があります。対応する範囲は公式で確認してください。

## Terraformのままのほうがよい場合

- 自社のインフラを管理するために使っていて、BUSL 1.1の条件に問題がないと確認できている。
- HCP Terraformなど、HashiCorpのサービスの機能に頼っている。
- 使っているプロバイダーやモジュールが、OpenTofuで動くか確かめられていない。

ライセンスの判断に迷う場合は、原文と、社内の法務の担当者に確認してください。

## 出典と確認の範囲

2026年12月26日に、OpenTofu公式の[移行の案内](https://opentofu.org/docs/intro/migration/)、[移行の手順](https://opentofu.org/docs/intro/migration/migration-guide/)、[Terraform 1.9からの移行](https://opentofu.org/docs/v1.9/intro/migration/terraform-1.9/)、[つながった構成の移行](https://opentofu.org/docs/intro/migration/multiple-configurations/)を確認しました。Pulumiの説明は、2026年12月23日に公式の資料で確認した内容です。「Terraformのままのほうがよい場合」は当サイトの整理です。実際の移行は試していません。
