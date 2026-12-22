---
description: "Trivyとは、コンテナのイメージ、ソースコードの依存関係、インフラの設定ファイルなどの脆弱性や問題を検査できる、オープンソースのスキャナーです。できること、Snykとの違い、CIでの使い方と注意点を解説します。"
updated: "2026-12-22"
at_a_glance:
  what: "コンテナ、ライブラリ、設定ファイルの危険を探す検査ツールです。1つのコマンドで、手元でもCIでも使えます。"
  good_for:
    - "公開の前に、既知の脆弱性を見つけたい開発チーム"
    - "コンテナと設定ファイルを、同じ道具で調べたい人"
    - "検査を、CIに組み込みたい人"
  not_for:
    - "見つかった問題を、一覧の画面で管理したい組織"
    - "まだ知られていない弱点まで、調べたい人"
  check:
    - "2026年3月の事件で、影響を受けた版ではないか"
    - "問題があったとき、CIが止まる設定にしたか"
    - "GitHub Actionsを、固定の番号で指定したか"
verification:
  status: official
  checked_at: "2026-12-22"
  sources:
    - https://github.com/aquasecurity/trivy
    - https://trivy.dev/docs/latest/guide/target/container_image/
    - https://trivy.dev/docs/latest/configuration/filtering/
    - https://trivy.dev/docs/latest/configuration/others/
    - https://github.com/aquasecurity/trivy/security/advisories/GHSA-69fq-xp46-6x23
  note: "公式のREADME、検査の対象、絞り込み、終了コードの文書と、2026年3月の事件の公式の報告を照合した。検出の正確さは、ほかの製品と比べていない。実機では動かしていない"
---

Trivy（トリビー）は、ソフトウェアに含まれる**既知の脆弱性や、危ない設定を探す**検査ツールです。コンテナ、ライブラリ、インフラの設定を、1つのコマンドで調べられます。

### 調べられるもの

| 対象 | 見つけるもの |
| --- | --- |
| コンテナのイメージ | OSの部品やライブラリの脆弱性 |
| ソースコードのフォルダー | 使っているライブラリの脆弱性 |
| DockerfileやTerraformなど | 危ない設定 |
| ファイルの中 | 書き込まれたパスワードやAPIキー |

使っている部品の一覧（SBOM）も作れます。イメージの検査では、脆弱性と秘密の情報が最初から対象です。設定やライセンスも見るには、`--scanners` で指定します。

### 始める手順

1. 公式の手順で入れ、版の番号を確かめます。
2. `trivy image イメージ名` で、普段使うものを調べます。
3. `--severity HIGH,CRITICAL` で、重いものに絞ります。
4. `--ignore-unfixed` で、直す方法があるものから見ます。
5. 直す担当者と期限を決めます。

### CIでの使い方

**標準のままでは、問題が見つかってもCIは止まりません。** 止めるには、`--exit-code 1` を付けます。はじめは `CRITICAL` だけで止め、直せるようになったら広げると、開発が滞りにくくなります。

すぐに直せないものは、`.trivyignore` に書いて外せます。期限も付けられるので、理由と一緒に残してください。

サポートの終わったOSでは、情報がなく「0件」に見えることがあります。`--exit-on-eol 1` を使うと、そうした検査を失敗にできます。

### 2026年3月の事件

Trivyの配布の仕組みが攻撃され、悪意のある版が一時的に公開されました。CIの秘密の情報を盗むものでした。公式の報告による影響の範囲は、次のとおりです。

- Trivy本体の0.69.4
- Docker Hubのイメージの0.69.5と0.69.6
- GitHub Actionsのtrivy-actionとsetup-trivyの、一部の版

その時期に使っていた場合は、[公式の報告](https://github.com/aquasecurity/trivy/security/advisories/GHSA-69fq-xp46-6x23)で日時を照らし、**CIから見えた秘密の情報を、すべて作り直してください。** 今後の対策として、GitHub Actionsは版の名前ではなく、コミットの番号で固定します。

### 注意点

- 見つかるのは、知られている脆弱性です。0件でも、安全の保証にはなりません。
- 脆弱性の情報は、新しいものを使ってください。

### ほかのツールとの違い

Snykは、検査に加えて、修正の提案や管理の画面をサービスとして提供します。Trivyは検査が中心です。結果をまとめるなら、[DefectDojo](/tools/defectdojo/)や[Dependency-Track](/tools/dependency-track/)と組み合わせます。

比較は「[GrypeとTrivyの違い](/compare/grype-vs-trivy/)」、ほかの候補は[Snykの代替](/alternatives/snyk/)のページを参照してください。ライセンスはApache-2.0です。
