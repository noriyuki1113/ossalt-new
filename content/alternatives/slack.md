---
description: "Slackの代わりに自社サーバーで動かせるオープンソースのチャット。Mattermost・Rocket.Chat・Zulip・Matrix（Synapse/Element）を、操作感とライセンスの違いから比較します。"
updated: "2026-12-30"
intro: "Slackの代替は、社内チャットを自社サーバーで運用したい、メッセージの保存期間や監査の要件を自分で決めたい、という場合の選択肢です。操作感がSlackに近いものから、会話の整理の仕方がまったく異なるものまであります。"
conclusion:
  - "Slackに近い操作のまま移りたいなら、Mattermostから試すのがおすすめです。無料の版は2種類あり、Entryで見られる履歴は合計10,000件までです。"
  - "会話が流れて追えないことに困っているなら、Zulipが候補です。スマートフォンへの通知が無料なのは10人までです。"
  - "社内のチャットと、Webサイトの問い合わせ窓口をまとめたいなら、Rocket.Chatが候補です。無料のStarterは登録50人までです。"
  - "ほかの組織のサーバーともつなぎたいなら、SynapseとElementの組み合わせです。用意するものは、ほかより多くなります。"
  - "チャットが止まったときに対応する人を決められないなら、Slackを続けるほうが安全です。"
picks:
  - tool: mattermost
    fit: "Slackに近い操作感のまま、監査・コンプライアンスの要件にも対応したい"
  - tool: rocket-chat
    fit: "社内チャットに加えて、Webサイトの問い合わせ窓口（ライブチャット）もまとめたい"
  - tool: zulip
    fit: "話題ごとのスレッドで、非同期の議論を流さずに残したい"
  - tool: synapse
    fit: "複数の組織のサーバー同士をつなぐ（Matrix）構成にしたい"
---

## 選び方

- **操作感を変えたくない**：MattermostとRocket.Chatは「チャンネル＋スレッド」というSlackと同じ形です。移行時に使い方を覚え直す負担が小さくなります。
- **会話の流れ方を変えたい**：Zulipはすべての投稿が「トピック」に属するため、後から話題を追いやすい設計です。慣れるまで少し時間がかかります。
- **Matrixを選ぶ場合**：Synapseがサーバー、Elementが利用者の画面（クライアント）で、2つを組み合わせて使います。組織をまたいだ連携ができる反面、構成要素が増えます。
- **ライセンス**：Mattermostは、同社が配布する版がMIT（ソースから自分でビルドする場合はAGPL-3.0か商用ライセンス、一部の設定ファイルなどはApache-2.0）、ZulipはApache-2.0、Rocket.ChatはMIT中心（一部は別ライセンス）、ElementとSynapseはAGPL-3.0です（サイトのデータ時点）。

## 向く人・向かない人

| 候補 | 向く人 | 向かない人 |
| --- | --- | --- |
| [Mattermost](/tools/mattermost/) | Slackに近い画面で、覚え直しを減らしたい | シングルサインオンと長い履歴の両方を、無料で使いたい |
| [Zulip](/tools/zulip/) | 後から話題ごとに読み返したい、時差のあるチーム | 件名を付ける使い方に、全員が慣れるのが難しい |
| [Rocket.Chat](/tools/rocket-chat/) | 社内と社外の窓口を1つにまとめたい | 51人以上で、社内のアカウント連携も無料で使いたい |
| [Synapse](/tools/synapse/)と[Element](/tools/element/) | 組織をまたいで、別々のサーバーをつなぎたい | サーバーと画面を、まとめて簡単に入れたい |

2つに絞れたら、「[MattermostとRocket.Chatの違い](/compare/mattermost-vs-rocket-chat/)」「[MattermostとZulipの違い](/compare/mattermost-vs-zulip/)」「[Rocket.ChatとZulipの違い](/compare/rocket-chat-vs-zulip/)」で詳しく比べられます。

## 無料で使える範囲と、必要なサーバー

2026年12月に公式の資料で確認した内容です。

| 候補 | 自分のサーバーで無料で使うときの上限 | 公式の目安（小さな規模） |
| --- | --- | --- |
| Mattermost Team Edition | 250人未満の小さなチーム向け。シングルサインオンは使えない | 1〜1,000人で1 vCPU、メモリ2GB |
| Mattermost Entry | 50人未満向け。見られる履歴は全チャンネルの合計で10,000件まで | 同上 |
| Rocket.Chat Starter | 登録50人まで | 本体が2コア・4GB、MongoDBが2コア・4GB |
| Rocket.Chat Community | 同時の接続100人まで。社内のアカウント連携（LDAP・SAML）は使えない | 公式の値は未確認 |
| Zulip | 人数の上限の記載は見当たらない。スマートフォンへの通知は10人まで無料 | 100人未満で1 CPU、メモリ2GBとスワップ2GB |
| Synapse | 人数の上限の記載は見当たらない | 大きな公開の部屋に入るなら、空きメモリ1GB以上 |

**スマートフォンに通知が届かないと、チャットは使われなくなります。** 無料の範囲で全員に届くかを、最初に試してください。

## 運用の手間と費用

自分で動かすと、月額の代わりに「サーバー代」と「人の時間」がかかります。

**年間の費用 ＝ サーバー代 × 12 ＋ 有料ライセンス ＋（毎月の作業時間 × 12 ＋ 最初の移行の時間）× 1時間あたりの人件費**

この額を、今のSlackの年間の支払いと比べます。[Cost Lab](/cost-lab/?saas=slack)に自社の数字を入れると、並べて試算できます。

毎月の作業は、更新、バックアップ、見守り、利用者の追加と停止です。チャットは止まると全員に影響するので、次の3つも先に決めておきましょう。

- **止まったときの連絡先**：チャットが使えない間、何で連絡するか（メール、電話など）。
- **夜や休日の対応**：誰が、どこまで対応するか。翌朝まで待つと決めるのも1つの方法です。
- **戻す手順**：バックアップから戻すのに、どれくらい時間がかかるか。一度試して測ります。

## 移行するときの注意

移せる範囲は、Slackの契約プランで大きく変わります。

| Slackのプラン | 書き出せる会話 |
| --- | --- |
| Free・Pro | 公開チャンネルだけ。Freeのファイルのリンクは直近90日分 |
| Business+ | 申請すると、非公開チャンネルとダイレクトメッセージも書き出せる |
| Enterprise | 非公開チャンネルとダイレクトメッセージも書き出せる |

Free・Pro・Business+で書き出されるのは、**ファイルそのものではなく、ファイルへのリンク**です。Slackを解約する前に、必要なファイルを移せたか確かめてください。

Mattermost・Rocket.Chat・Zulipには、Slackの書き出しデータを取り込む機能があります。

- **Mattermost**：チャンネル、会話、スレッド、リアクション、添付ファイルを移せます。ボット、Webhook、ワークフロー、カスタム絵文字の画像、canvasは移りません。
- **Zulip**：会話、添付ファイル、リアクション、利用者、チャンネル、カスタム絵文字を移せます。Slackのスレッドはトピックになります。メッセージの編集の履歴は移りません。
- **Rocket.Chat**：取り込みの細かい範囲は、当サイトでは確認できていません。

### 移行チェックリスト

1. **Slackのプランを確かめる**：非公開の会話まで移せるかが、ここで決まります。
2. **連携を一覧にする**：通知のボット、承認の流れ、Webhookを書き出し、移行先で作り直すものを選びます。
3. **社外の相手を確かめる**：Slackコネクトでつながっている取引先との連絡方法を決めます。
4. **数人で1〜2週間使う**：スマートフォンの通知、日本語の検索、ファイルの共有を試します。
5. **書き出しと取り込みを練習する**：本番と同じデータで一度試し、かかる時間を測ります。
6. **バックアップから戻す練習をする**：本番で使い始める前に、一度は戻してみます。
7. **日を決めて全員で切り替える**：Slackは一定期間だけ閲覧用に残します。

## Slackのままのほうがよい場合

- **社外の人とのやりとりが多い**：取引先や外部のコミュニティとSlackでつながっている場合、自社だけ別のチャットに移ると、かえって連絡が分散します。
- **アプリ連携に頼っている**：通知や承認の流れをSlackのアプリで組んでいる場合、移行先に同じ連携があるかを一つずつ確かめる必要があります。
- **24時間止められない**：社内の連絡手段が止まると業務全体に響きます。障害時に対応できる体制がないうちは、SaaSのまま使うほうが安全です。

## 出典と確認の範囲

2026年12月に、公式の資料で確認しました。

- Slack：[データの書き出し](https://slack.com/help/articles/201658943-Export-your-workspace-data)
- Mattermost：[版の違い](https://docs.mattermost.com/product-overview/editions-and-offerings)、[必要な環境](https://docs.mattermost.com/deployment-guide/software-hardware-requirements)、[Slackからの移行](https://docs.mattermost.com/administration-guide/onboard/migrate-from-slack)
- Rocket.Chat：[プラン](https://docs.rocket.chat/docs/our-plans)、[必要な環境](https://docs.rocket.chat/docs/system-requirements)
- Zulip：[必要な環境](https://github.com/zulip/zulip/blob/main/docs/production/requirements.md)、[Slackからの取り込み](https://zulip.com/help/import-from-slack)
- Synapse：[インストールの案内](https://element-hq.github.io/synapse/latest/setup/installation.html)

「向く人・向かない人」とおすすめの順番は、これらをもとにした当サイトの判断です。実機での導入や、Slackからの移行は試していません。
