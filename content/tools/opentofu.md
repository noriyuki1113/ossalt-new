---
description: "OpenTofuとは、Terraformから分かれて生まれた、インフラをコードで管理するオープンソースのツールです。Terraformと同じ書き方で使えます。できること、Terraform・Pulumiとの違い、移行の注意点を解説します。"
updated: "2026-12-23"
at_a_glance:
  what: "クラウドのサーバーなどを、コードで管理するツールです。Terraformに近い書き方を、続けて使えます。"
  good_for:
    - "今あるTerraformのコードを、生かしたいチーム"
    - "オープンソースのライセンスを、重視する組織"
    - "クラウドの設定を、確認してから反映したい人"
  not_for:
    - "画面の操作だけで、クラウドを管理したい人"
    - "普段のプログラミング言語で、書きたい開発者"
  check:
    - "移る前のplanが「変更なし」か"
    - "状態のファイルを、控えたか"
    - "暗号化の鍵を、別の場所にも置いたか"
verification:
  status: official
  checked_at: "2026-12-23"
  sources:
    - https://github.com/opentofu/opentofu
    - https://opentofu.org/docs/intro/migration/
    - https://opentofu.org/docs/v1.9/intro/migration/terraform-1.9/
    - https://opentofu.org/docs/language/state/encryption/
  note: "公式のREADME、移行、状態の暗号化の文書を照合した。移行の細かな違いは、Terraform 1.9からの案内で確認した。それより新しい版の違いは、公式の案内で確認が必要。実機では動かしていない"
---

OpenTofu（オープントーフ）は、サーバーやネットワークなどのインフラを、**設定のコードで管理する**ツールです。2023年にTerraformのライセンスが変わったことをきっかけに、分かれて作られました。Linux Foundationのもとで開発されています。

### できること

- **コードでの管理**：AWS、Google Cloud、Azureなどの構成を、HCLという書き方で残します。
- **変更の確認**：反映の前に、何が作られ、変わり、消えるかを見られます。
- **部品の利用**：多くのプロバイダーやモジュールを使えます。
- **状態の暗号化**：今の構成を記録したファイルを、暗号化できます。

コマンドは `terraform` の代わりに `tofu` です。

### 新しく始める手順

1. 公式の手順で入れ、試し用のクラウドのアカウントを用意します。
2. 小さなものを1つだけ、コードに書きます。
3. `tofu init` で準備し、`tofu plan` で変更を見ます。
4. 内容に納得してから、`tofu apply` で反映します。
5. 使い終わったら消し、費用が続かないことを確かめます。

**`plan` に「削除」や「作り直し」があれば、反映の前に理由を調べてください。** データベースなどでは、中のデータを失うことがあります。

### Terraformから移る手順

| 順番 | 行うこと |
| --- | --- |
| 1 | コードと状態のファイルを控える |
| 2 | Terraformのplanが「変更なし」になるのを確かめる |
| 3 | OpenTofuを入れ、`tofu init` を行う |
| 4 | `tofu plan` でも「変更なし」になるかを見る |
| 5 | 影響の小さな変更で試す |

2つは別々に開発が進んでいるため、使えない関数や、書き方の違う部分があります。今のTerraformの版に合う、公式の案内を選んでください。案内によっては、決まった版のOpenTofuへ一度移ってから、最新の版に上げます。

同じ状態のファイルを、TerraformとOpenTofuの両方から更新する運用は避けましょう。CIや、チーム全員の手元も、同じ時期に切り替えます。

### 状態のファイルを守る

状態のファイルには、パスワードなどが入ることがあります。

- Gitには入れず、読める人を絞った保存先に置きます。
- 同時に2人が反映しないよう、ロックの仕組みを使います。
- 暗号化する前に、元のファイルと鍵の両方を控えます。

**暗号化の鍵をなくすと、状態のファイルを読めなくなります。** 鍵は、状態とは別の場所で管理してください。

### TerraformやPulumiとの違い

Terraformの今のライセンスはBUSLで、一般的なオープンソースのライセンスではありません。OpenTofuはMPL-2.0です。[Pulumi](/tools/pulumi/)は、TypeScriptやPythonなどでインフラを書きます。

比較は「[OpenTofuとPulumiの違い](/compare/opentofu-vs-pulumi/)」、ほかの候補は[Terraformの代替](/alternatives/terraform/)のページを参照してください。
