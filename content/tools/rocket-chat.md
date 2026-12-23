---
description: "Rocket.Chatとは、社内のチャットに加えて、Webサイトでの顧客とのチャット対応までまとめられる、Slackの代わりになるオープンソースのチャット基盤です。できること、Mattermostとの違い、導入の構成と注意点を解説します。"
updated: "2026-12-22"
at_a_glance:
  what: "社内のチャットと、Webサイトでの顧客対応をまとめる基盤です。無料の2つのプランで、制限が違います。"
  good_for:
    - "社内のチャットと、顧客の問い合わせをまとめたい組織"
    - "会話のデータを、自分のサーバーに置きたい会社"
    - "50人までで、社内のアカウントと連携したいチーム"
  not_for:
    - "サーバーとデータベースを、管理する人がいない組織"
    - "個別の見積もりなしに、大人数の有料機能を使いたい会社"
  check:
    - "StarterとCommunityの、どちらが合うか"
    - "50人を超えたときの予定を、決めたか"
    - "MongoDBのバックアップを、戻せるか"
verification:
  status: official
  checked_at: "2026-12-22"
  sources:
    - https://github.com/RocketChat/Rocket.Chat
    - https://docs.rocket.chat/docs/our-plans
    - https://docs.rocket.chat/docs/system-requirements
    - https://docs.rocket.chat/docs/deploy-with-docker-docker-compose
    - https://github.com/RocketChat/Rocket.Chat/blob/develop/LICENSE
  note: "公式のREADME、プラン、必要な環境、Dockerの手順、LICENSEを照合した。有料プランの金額は公開の資料で確認できていない。実機では動かしていない"
---

Rocket.Chat（ロケットチャット）は、**組織のチャットを、自分のサーバーで運用する**ための基盤です。社内のやりとりに加えて、Webサイトに置いたチャットの窓から、顧客の問い合わせも受けられます。画面の日本語翻訳もあります。

### できること

- **チャンネルと個別のメッセージ**：Slackのように、話題や相手ごとに話せます。
- **顧客対応**：Webサイトからの質問に、社内の担当者が答えます。
- **社外の人の招待**：ゲストとして、必要な会話に加わってもらえます。
- **連携とアプリ**：ほかのツールの通知を受けたり、機能を足したりできます。

### 無料の2つのプラン

ここが、導入の前にいちばん確かめたい点です。

| | Starter | Community |
| --- | --- | --- |
| 人数 | 登録は50人まで | 同時の接続は100人まで |
| スマートフォンへの通知 | 制限なし | 月1万件まで |
| LDAP・SAMLなどの連携 | あり | なし |
| 公式の個別サポート | なし | なし |

新しく入れると、Starterとして始まります。50人に達すると、新しい人を足せませんが、今の利用者とデータは使えます。**有料の契約が切れてCommunityになった場合は、すぐに読み取り専用になります。** 試用の終わりには注意してください。

大きな組織向けの有料プランは、個別の見積もりです。

### 必要な環境と始める手順

Starterの規模で、公式の目安は、本体が2コア・4GB・20GB、MongoDBが2コア・4GB・10GBです。Rocket.Chat 9では、MongoDB 8.0以上が必要です。

1. Docker Composeの公式のファイルを取得し、`.env` を作ります。
2. `ROOT_URL` に公開する住所を入れ、HTTPSを設定します。
3. `RELEASE` に、版の番号を指定します。`latest` は避けます。
4. 起動して管理者を作り、少人数で通知と検索を試します。

### バックアップと更新

`mongodump` でデータベースを保存し、`.env` も控えます。添付ファイルを別の保存先に置いたら、そこも忘れずに含めます。

サポートの期間は、通常の版が6か月、長期の版が12か月です。放置せず、更新の予定を入れてください。

### ほかの候補との違い

- **[Mattermost](/tools/mattermost/)**：開発チームなど、社内の会話が中心の場合に向きます。
- **[Zulip](/tools/zulip/)**：話題ごとに、会話を整理したい場合に向きます。

比較は「[MattermostとRocket.Chatの違い](/compare/mattermost-vs-rocket-chat/)」「[Rocket.ChatとZulipの違い](/compare/rocket-chat-vs-zulip/)」にあります。Slackのままがよい場合は、[Slackの代替](/alternatives/slack/)のページで整理しています。

ライセンスは、基本の部分がMITです。`ee/` と `apps/meteor/ee/` 配下は別のライセンスで、本番で使うには契約が必要です（[公式のLICENSE](https://github.com/RocketChat/Rocket.Chat/blob/develop/LICENSE)）。
