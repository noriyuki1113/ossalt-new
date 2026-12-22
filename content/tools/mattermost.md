---
description: "Mattermostとは、Slackのようなビジネスチャットを自社のサーバーで運用できるオープンソースです。できること、Slack・Chatworkとの違い、無料で使える範囲と有料版の関係、導入の目安を解説します。"
updated: "2026-12-22"
at_a_glance:
  what: "Slackのようなビジネスチャットを、自社のサーバーで運用できるツールです。画面の日本語翻訳もあります。"
  good_for:
    - "メッセージの保存場所を、自分たちで決めたい組織"
    - "社外のクラウドサービスの利用に制限がある組織"
    - "社内の連絡が中心で、小さく始めたいチーム"
  not_for:
    - "社外の取引先とのやりとりが中心の人（相手と同じサービスのほうが便利なこともあります）"
    - "アップデート・バックアップ・障害対応の担当者を決められない組織"
    - "シングルサインオンや監査の機能を、無料で使いたい組織"
  check:
    - "Team EditionとEntryのどちらで始めるか"
    - "Entryでは、見られる履歴が全体で10,000件までで足りるか"
    - "ライセンスは、配布される版やソースコードの使い方によって条件が異なります。公式のLICENSE.txtを確認する"
verification:
  status: official
  checked_at: "2026-12-22"
  sources:
    - https://github.com/mattermost/mattermost
    - https://github.com/mattermost/mattermost/blob/master/LICENSE.txt
    - https://docs.mattermost.com/about/editions-and-offerings.html
    - https://github.com/mattermost/docs/blob/master/source/deployment-guide/software-hardware-requirements.rst
    - https://github.com/mattermost/docs/blob/master/source/deployment-guide/backup-disaster-recovery.rst
    - https://github.com/mattermost/docker
  note: "公式のREADMEと、エディション・必要な環境・バックアップの文書を照合した。LICENSE.txtとの照合は2026-11-11に行った。使い分けと運用の担当者についての記述は編集上の判断。実機では動かしていない"
---

Mattermost（マターモスト）は、Slackのようなビジネスチャットを、自社のサーバーで運用できるツールです。チャンネル、ダイレクトメッセージ、スレッドがあり、画面の日本語翻訳もあります。

### できること

- **会話**：部署やプロジェクトごとのチャンネルと、個人どうしのメッセージ。話題はスレッドで分けられます。
- **ファイル共有と検索**：ファイルを共有し、過去のメッセージを検索できます。
- **連携**：Webhookなどで、外部のツールからの通知を受け取れます。
- **アプリ**：ブラウザのほか、Windows・macOS・Linux・iOS・Android向けのアプリがあります。

### 無料で使える2つの版

無料で始める方法は2つあり、**できることと制限が違います**。

| | Team Edition | Entry |
| --- | --- | --- |
| 中身 | オープンソースの基本の版 | 有料版と同じ配布物を、無料で使う形 |
| 想定する規模 | 250人未満の小さなチームや個人 | 50人未満 |
| シングルサインオン | 使えない（公式の案内） | 有料版の機能を含む |
| 見られる履歴 | 件数の制限は書かれていない | **全チャンネルの合計で10,000件まで** |
| スマートフォンへの通知 | 制限は書かれていない | 月10,000件まで（今後の版で適用） |

Entryで上限を超えた古いメッセージは、消えるのではなく、表示と検索ができなくなります。長く記録を残したいなら、この違いを先に確認しましょう。

### 必要な環境

| 項目 | 公式の目安 |
| --- | --- |
| 1〜1,000人 | 1 vCPU、メモリ2GB |
| 1,000〜2,000人 | 2 vCPU、メモリ4GB |
| データベース | PostgreSQL 14以降（14自体のサポートは2026年11月に終了。新しく入れるなら、より新しい版） |

必要な量は使い方で大きく変わる、とも書かれています。新しく始めるなら、サポートが終わりに向かうMySQLではなくPostgreSQLを選びます。Dockerで動かすための公式の構成もあります。

### バックアップ

公式の手順で保存するのは、次の3つです。

1. データベース
2. `config` フォルダー（設定と、SAMLを使う場合の証明書）
3. 利用者がアップロードしたファイル（初期設定では `data` フォルダー）

データベースとファイルの内容がずれないよう、保存している間はMattermostを止めるよう案内されています。

### 有料版が必要になる場面

Active Directory・LDAP・SAMLなどでのログイン、社外の人を招くゲスト機能、多要素認証の必須化は、Professional以上です。メッセージの保存期間の設定、監査のためのデータの書き出し、複数台での運用は、Enterprise以上で案内されています。

### 向いていない場合

社外の取引先とのやりとりが中心なら、相手と同じサービスを使うほうが便利なこともあります。また、連絡の手段が止まると業務全体に響くため、更新と障害対応の担当者を決められない場合はSaaSが無難です。

### ライセンス

公式のLICENSE.txtでは、Mattermost社が配布するコンパイル版はMITライセンスです。ソースコードから自分でビルドする場合は、AGPL-3.0か商用ライセンスで、管理ツールと設定ファイルの一部はApache-2.0です。

[Slackの代替](/alternatives/slack/)と[Chatworkの代替](/alternatives/chatwork/)のほか、「[MattermostとRocket.Chatの違い](/compare/mattermost-vs-rocket-chat/)」「[MattermostとZulipの違い](/compare/mattermost-vs-zulip/)」で比べられます。
