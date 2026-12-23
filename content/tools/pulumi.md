---
description: "Pulumiとは、TypeScript・Python・Goなどのふだんのプログラミング言語で、クラウドのインフラをコードで管理できるオープンソースのツールです。できること、Terraform・OpenTofuとの違い、注意点を解説します。"
updated: "2026-12-23"
at_a_glance:
  what: "クラウドのサーバーやネットワークを、TypeScriptやPythonなどの言語で書いて管理するツールです。"
  good_for:
    - "ふだんの言語で、インフラを管理したい開発者"
    - "条件分岐やテストを使って、定義を整理したいチーム"
    - "複数のクラウドを、同じ考え方で扱いたい人"
  not_for:
    - "今あるTerraformのコードを、そのまま使い続けたい人"
    - "コードを書く人が、チームにいない組織"
  check:
    - "状態（state）を、どこに保存するか"
    - "パスフレーズを、なくさない場所に置いたか"
    - "Pulumi Cloudの、無料の範囲で足りるか"
verification:
  status: official
  checked_at: "2026-12-23"
  sources:
    - https://www.pulumi.com/docs/iac/get-started/
    - https://www.pulumi.com/docs/iac/concepts/state-and-backends/
    - https://www.pulumi.com/pricing/
    - https://github.com/pulumi/pulumi/blob/HEAD/LICENSE
  note: "公式の始め方、状態の保存先、料金の説明とLICENSEを照合した。料金は確認日の米ドルの表示。各クラウドでの動作は確認していない。実機では動かしていない"
---

Pulumi（プルミ）は、クラウドのサーバーやネットワークを、**ふだんのプログラミング言語で書いて管理する**ツールです。画面で1つずつ作る代わりに、コードから同じ環境を何度でも作れます。

### できること

- **言語を選ぶ**：TypeScript、Python、Go、C#、Javaなどで書けます。YAMLとHCLも使えます。
- **変更の確認**：反映する前に、何が増えて何が消えるかを見られます。
- **部品にまとめる**：関数や型を使い、同じ構成をくり返し使えます。
- **テスト**：言語のテストの道具で、定義を確かめられます。
- **多くのクラウド**：AWS、Google Cloud、Azure、Kubernetesなどを扱えます。

### 状態の保存先を選ぶ

Pulumiは、作ったものの記録（状態）を保存します。最初に決めるのが大切です。

| 保存先 | 向いている場合 | 自分でする管理 |
| --- | --- | --- |
| Pulumi Cloud（標準） | 手軽に始めたい | 少ない |
| S3、Azure、Google Cloud、PostgreSQL | 自分で管理したい | 権限、暗号化、控え |
| 手元のファイル | 1人で試す | すべて |

Pulumi Cloudは、途中で通信が切れたときなどに、状態を戻しやすい作りです。自分で用意した保存先では、一部の失敗から戻せないことがあると、公式が説明しています。

### 始める手順

1. 公式の手順でPulumiを入れます。
2. `pulumi login` で保存先を選びます。手元だけで試すなら `pulumi login --local` です。
3. 空のフォルダーで `pulumi new` を実行し、ひな型を選びます。
4. `pulumi preview` で変更を確かめます。
5. `pulumi up` で反映し、終わったら `pulumi destroy` で消します。

クラウドの利用料は別にかかります。小さなものから試してください。

### 秘密の情報とバックアップ

- 秘密として指定した値は、状態の中でも暗号化されます。
- 自分の保存先では、標準でパスフレーズを使います。なくすと、値を読めなくなります。
- 状態を手で直す前に、`pulumi stack export --file backup.json` で控えます。
- 画面から直接変えた分は、`pulumi refresh` で確かめます。

### 無料の範囲と料金

道具そのものはApache-2.0で、無料です。Pulumi Cloudは、1人用の無料プランがあります。人数の制限がないEssentialsは月40ドル、Proは月400ドルからです。

### Terraform・OpenTofuとの違い

Terraformと[OpenTofu](/tools/opentofu/)は、主にHCLという専用の書き方を使います。今あるコードを生かすならOpenTofu、ふだんの言語で書きたいならPulumiが合います（「[OpenTofuとPulumiの違い](/compare/opentofu-vs-pulumi/)」）。自由に書ける分、チームで書き方をそろえてください。

[Terraformの代替](/alternatives/terraform/)のページで、ほかの候補も比べられます。
