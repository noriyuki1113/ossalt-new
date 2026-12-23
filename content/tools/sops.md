---
description: "SOPSとは、YAML・JSON・ENVなどのファイルを暗号化したまま編集できる、秘密情報の管理ツールです。できること、HashiCorp Vaultとの違い、向く人と注意点を、公式READMEをもとに整理します。"
updated: "2026-12-23"
at_a_glance:
  what: "設定ファイルの中の、パスワードなどの値だけを暗号化し、Gitで管理できるようにするツールです。"
  good_for:
    - "秘密の値を、設定ファイルと一緒にGitで管理したい人"
    - "サーバーを増やさずに、秘密を守りたいチーム"
    - "クラウドの鍵管理や、ageを使える人"
  not_for:
    - "秘密を配るサーバーや、期限つきの発行が必要な組織"
    - "鍵の管理を、決められないチーム"
  check:
    - "復号する鍵を、2か所以上に控えたか"
    - "抜けた人の鍵を、外す手順があるか"
    - "暗号化前のファイルが、Gitに残っていないか"
verification:
  status: official
  checked_at: "2026-12-23"
  sources:
    - https://getsops.io/docs/
    - https://getsops.io/docs/usage/identities/age/
    - https://getsops.io/docs/usage/common-operations/
    - https://getsops.io/docs/usage/key-management/
    - https://github.com/getsops/sops/blob/HEAD/LICENSE
  note: "公式の概要、ageの使い方、基本の操作、鍵の管理の説明とLICENSEを照合した。各クラウドの鍵での動作は確認していない。実機では動かしていない"
---

SOPS（ソップス）は、**設定ファイルの中の、秘密の値を暗号化する**ツールです。YAMLやJSONでは、項目の名前は読めるまま、値だけを隠せます。何が変わったかをGitで追いながら、パスワードを守れます。

### できること

- **いろいろな形式**：YAML、JSON、ENV、INI、普通のファイルを扱えます。
- **そのまま編集**：開くと元に戻り、保存すると暗号化されます。
- **複数の鍵**：チームの人ごとに、別の鍵で開けるようにできます。
- **クラウドの鍵**：AWS、Google Cloud、Azureなどの鍵管理を使えます。

### 鍵の選び方

| 鍵 | 向いている場合 |
| --- | --- |
| age | 個人や小さなチーム。準備が簡単 |
| クラウドのKMS | 権限と利用の記録を、クラウドで管理したい |
| PGP | すでにチームで使っている |

### 始める手順（ageの場合）

1. SOPSとageを入れます。
2. `age-keygen` で鍵を作ります。`age1` で始まるほうが、人に渡せる公開鍵です。
3. 秘密の鍵を、決められた場所の `keys.txt` に置きます。Linuxでは `~/.config/sops/age/keys.txt` です。
4. 次のように暗号化します。

```
sops encrypt --age <公開鍵> secret.yaml > secret.enc.yaml
```

5. `sops edit secret.enc.yaml` で開き、直せるかを確かめます。

毎回鍵を書かずに済むよう、`.sops.yaml` に決まりを書いておくと便利です。

### 人が抜けたとき

`.sops.yaml` から鍵を外し、`sops updatekeys` でファイルに反映します。**ただし、それだけでは足りません。**

- `sops rotate` で、中身を守る鍵も作り直します。
- 抜けた人が見られたパスワードは、元のサービスで変えます。
- 古い版はGitの履歴に残るので、以前の鍵で読まれることを前提にします。

### よくある失敗

- **暗号化前のファイルを、Gitに入れる**：`.gitignore` と、送る前の自動の確認で防ぎます。
- **鍵を1台だけに置く**：なくすと、だれも開けなくなります。別の鍵も登録し、安全な場所に控えます。
- **戻したファイルを置き忘れる**：作業のあとに消します。
- **項目の名前に秘密を書く**：名前は隠れません。

### HashiCorp Vaultとの違い

Vaultは、秘密を保管し、アプリに配るサーバーです。期限つきのパスワードを作ることもできます。SOPSは、ファイルを守る道具で、サーバーはいりません。

- **画面で管理し、アプリへ配りたい**：[Infisical](/tools/infisical/)があります（「[InfisicalとSOPSの違い](/compare/infisical-vs-sops/)」）。
- **個人やチームのパスワード**：[Vaultwarden](/tools/vaultwarden/)のほうが合います。

### 開発とライセンス

2015年にMozillaで始まり、2023年にCNCFへ移りました。今は、別のメンテナーのグループが開発しています。ライセンスはMPL-2.0で、無料です。

[HashiCorp Vaultの代替](/alternatives/hashicorp-vault/)のページで、ほかの候補も比べられます。
