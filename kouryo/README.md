# 校了（仮）

Zennの書き方で1本書くと、Qiita用に変換し、決めた日時に両方へ出す自分用アプリ。Cloudflare Workersで動く。データベースは Durable Object で、D1とCronは使わない。

ossalt.jp のサイトとは別のアプリで、サイトのビルドには入らない。**このリポジトリは公開なので、原稿・トークン・合言葉は置かない。**

## 決まりごと

- 「校了する」を押した原稿だけを送る。押した後に直すと、予約は止まる
- 1サイトにつき1日1本まで
- 予定から6時間以上遅れたら送らない
- Qiitaに403で断られたら、24時間は送らない
- 本文にAPIキーらしい文字があると予約できない

- Zennの公開は、記事ページが開けたときだけ「公開済み」にする
- リポジトリが公開設定なら、Zennの試し送りをしない

## 準備（iPhoneのブラウザだけでできる）

トークンと合言葉は、Cloudflareの画面にだけ入れる。チャットやこのリポジトリには書かない。

1. **記事を置くリポジトリ**：GitHubで新しく作る。**必ず非公開（Private）にする**。公開だと、試し送りの原稿を誰でも読める。`ossalt-new` は公開なので使わない。READMEを付けて作り、`main` ブランチがある状態にする
2. **Zenn**：ダッシュボードの「GitHubからのデプロイ」で、1のリポジトリだけを選んでつなぐ。同期するブランチが `main` か確かめる
3. **GitHubのトークン**：Fine-grained tokenを作る。対象は1のリポジトリだけ、権限は Contents の Read and write だけ。期限が切れたら作り直す
4. **Qiitaのトークン**：設定 → アプリケーションで個人用アクセストークンを作る。権限は `read_qiita` と `write_qiita`
5. **Cloudflareで公開**：Workers & Pages → Create application → GitHub → `ossalt-new` を選ぶ。名前は `kouryo`、Path（ルートの場所）は `kouryo`、Build commandは空、Deploy commandは `npx wrangler deploy` にして、Deployを押す。できたら Settings → Builds の Build watch paths を `kouryo/*` にする（サイトの毎日の更新で、公開し直しが動かないように）
6. **Cloudflareに登録**：できたWorkerの Settings → Variables and Secrets → Add で次を入れ、Deployを押す

| 名前 | 種類 | 中身 |
|---|---|---|
| `LOGIN_KEY` | Secret | 自分で決めた合言葉（16文字以上。使い回さない） |
| `QIITA_TOKEN` | Secret | 4のトークン |
| `GITHUB_TOKEN` | Secret | 3のトークン |
| `GITHUB_REPO` | Text | `ユーザー名/1のリポジトリ名` |
| `ZENN_USER` | Text | `zenn.dev/` の後ろの名前 |

同期するブランチが `main` でないときだけ、`GITHUB_BRANCH`（Text）も足す。

7. アプリを開いて合言葉を入れ、「つながりを確かめる」を押す。次に、1本を「非公開で試す」で送る

5の後は、既定ブランチの `kouryo/` に変更が入ると公開し直される。登録した値は消えない（`keep_vars`）。

## Zennで「公開されていません」と出たら

Zennは2026年12月から自動投稿を検知していて、GitHubから送った新しい記事を保留することがある（[お知らせ](https://info.zenn.dev/2026-12-09-auto-post-detection)）。Zennのデプロイ履歴で「確認して公開する」を押し、アプリに戻って「もう一度確かめる」を押す。予約した時刻に必ず公開されるとは限らない。

## 限界

- 画像の送信は未対応。画像はURLで貼る
- 失敗の通知は未対応。一覧で確かめる
- Zennが404以外のエラーを返したときは、公開されたか分からないので「公開は未確認」と出す

## 試す

`kouryo/` の中で、`npm test` でテスト。`npm run demo` で、代役のZennとQiitaを使って画面を試せる（Node.js 22.13以上）。
