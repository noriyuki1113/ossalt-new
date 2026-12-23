---
description: "Collabora Onlineとは、LibreOfficeをもとにした、ブラウザで文書を編集できるソフトです。Microsoft 365の代わりになります。無料のCODEと有料版の違い、始め方、日本語での注意、ONLYOFFICEとの違いを解説します。"
updated: "2026-12-23"
at_a_glance:
  what: "Nextcloudなどの中で、文書や表をブラウザで一緒に編集するソフトです。"
  good_for:
    - "Nextcloudで、文書を直したい人"
    - "ODFの形式を、大切にする組織"
    - "家や小さなチームで、試したい人"
  not_for:
    - "無料版を、大きな会社の本番で使いたい人"
    - "Excelの画面と、同じ操作を求める人"
  check:
    - "無料のCODEか、支援のある版か"
    - "日本語の文字が、正しく出るか"
    - "つなぐ相手のアドレスを、絞ったか"
verification:
  status: official
  checked_at: "2026-12-23"
  sources:
    - https://www.collaboraoffice.com/code/
    - https://www.collaboraoffice.com/docs/sdk/docs/installation/CODE_Docker_image.html
    - https://github.com/CollaboraOnline/online
  note: "公式のCODEの説明とDockerの文書を照合した（文書は長いため途中まで）。日本語のフォントの入れ方と、有料版の料金は確認していない。実機では動かしていない"
---

Collabora Online（コラボラオンライン）は、**LibreOfficeをもとに、ブラウザで文書や表を一緒に編集できる**ソフトです。Nextcloudなどの中に組み込んで使います。Microsoft 365のブラウザ版の代わりの候補です。最近の公式サイトでは「Collabora Office for Web」という名前も使われています。

### 先に知っておくこと

- これだけでは、**ファイルを置く場所や、利用者の管理はありません。** [Nextcloud](/tools/nextcloud/)や[Seafile](/tools/seafile/)などとつなぎます。
- 無料で試せる版は「CODE」という開発版です。会社向けの安定した版とは別です。

### CODEと、支援のある版

| 項目 | CODE（無料） | 支援のある版（有料） |
| --- | --- | --- |
| 向く使い方 | 試験、家、小さなチーム | 会社や学校の本番 |
| 新しい機能 | 早く入る | 試したあとに入る |
| 安定 | 変わりやすい | 長く保守される |
| 困った時 | 利用者の掲示板 | 公式の支援 |

**公式は、CODEを本番の環境にはすすめていません。** 仕事が止まると困るなら、有料版の見積もりを取りましょう。

### できること

- 文書、表、発表の資料を、何人かで直せます。
- 変更の記録とコメントを使えます。
- ODFと、Microsoft Officeの形式を開けます。
- LibreOfficeをもとにしているので、同じ形式の文書を扱いやすいです。

Dockerでの導入方法を確認できています。画面の日本語表示は、当サイトのデータでは確認できていません。

### Dockerで試す手順

1. Nextcloudなどを、HTTPSで正しく開けるようにします。
2. 文書用に、別のドメインを1つ用意します。
3. 次の命令の値を、自分のものに変えます。

```bash
docker run -d --name collabora --restart always \
  -p 127.0.0.1:9980:9980 \
  -e "aliasgroup1=https://cloud.example.com:443" \
  -e "server_name=office.example.com" \
  -e "username=admin" -e "password=長い新しいパスワード" \
  collabora/code
```

4. リバースプロキシで、`office.example.com` を9980番につなぎます。
5. WebSocketの通信も通します。
6. Nextcloudに、連携のアプリとアドレスを設定します。
7. 2人で同じ文書を開き、保存を試します。

`aliasgroup1` には、つないでよい相手だけを書きます。何でもよい形（`https://.*`）にすると、**知らない人のサーバーからも使われるおそれ**があります。

### 日本語で確かめること

- 「□」にならず、文字が出るか。
- WordやExcelと、改行の場所が大きく違わないか。
- 日本語を入力した時、文字が2回入らないか。
- PDFにしても、同じ形か。

文字が正しく出ないなら、日本語のフォントを足す必要があります。標準の辞書に日本語は入っていません。新しいDockerのイメージは、中に命令を打つ画面（シェル）がないため、古い説明の手順が使えないことがあります。

### つながらないとき

1. ブラウザから `https://office.example.com` を開けるか。
2. Nextcloudのサーバーからも、同じアドレスを開けるか。
3. Collaboraから、Nextcloudを開けるか。
4. 証明書が、両方で正しいか。
5. `aliasgroup1` のアドレスが、1文字も違わないか。

「文書を開けない」だけで、フォントを疑う必要はありません。まず、サーバーどうしの通信を見ます。

### 控えと更新

文書はNextcloudなどに保存されるので、そちらを控えます。Collaboraでは、設定と、足したフォントを残します。CODEは約1か月ごとに新しくなるので、更新の前に、大事な文書の写しで試してください。

### LibreOfficeやONLYOFFICEとの選び方

- **1人で、パソコンで使う**：[LibreOffice](/tools/libreoffice/)で十分です（「[2つの違い](/compare/collabora-online-vs-libreoffice/)」）。
- **WordやExcelの形式を、よく使う**：[ONLYOFFICE](/tools/onlyoffice/)も試します（「[2つの違い](/compare/collabora-online-vs-onlyoffice/)」）。
- **ODFが中心**：Collabora Onlineが候補です。

ライセンスはMPL-2.0です。[Microsoft 365の代替](/alternatives/microsoft-365/)のページで、ほかの候補も比べられます。
