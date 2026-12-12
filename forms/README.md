# ossalt-forms（フォームの受け口）

ossalt.jp は静的なサイト（GitHub Pages）なので、フォームの送信はこの Cloudflare Worker で受けます。
データは保存せず、運営者にメールで知らせるだけです。

| パス | 内容 |
|---|---|
| `POST /consult` | 導入・移行の相談（名前・会社名・メール・検討中のSaaS／OSS・人数・相談内容） |
| `POST /newsletter` | ニュースレター登録の申し込み（配信サービスが決まるまでの仮の受け口） |

どちらも、Cloudflare Turnstile の検証と、人に見えない入力欄（ハニーポット）で、ボットの送信を防ぎます。
許可した Origin（`ALLOWED_ORIGINS`）以外からの送信は受け付けません。

## 公開の手順（運営者が手で行う）

1. Cloudflare のダッシュボードで、ossalt.jp の **Email Routing** を有効にし、通知を受けるアドレスを
   **Destination addresses** に追加して確認する（確認済みの宛先への送信は、どのプランでも無料）。
2. **Turnstile** でウィジェットを作り、ホスト名に `ossalt.jp` を入れる。サイトキーとシークレットキーを控える。
3. シークレットを入れる：
   ```sh
   cd forms
   npx wrangler@4 secret put TURNSTILE_SECRET_KEY
   npx wrangler@4 secret put NOTIFY_TO
   ```
4. 公開する：`npx wrangler@4 deploy`（`forms.ossalt.jp` に公開される）
5. GitHub の Variables（Settings → Secrets and variables → Actions → Variables）に入れて、サイトを再ビルドする：
   - `NEXT_PUBLIC_CONSULT_ENDPOINT` = `https://forms.ossalt.jp/consult`
   - `NEXT_PUBLIC_NEWSLETTER_ENDPOINT` = `https://forms.ossalt.jp/newsletter`
   - `NEXT_PUBLIC_NEWSLETTER_PROVIDER` = `json`
   - `NEXT_PUBLIC_TURNSTILE_SITE_KEY` = （2. のサイトキー。公開値）

Variables が未設定のあいだは、サイトに相談ボタンと購読フォームは出ません。

## テスト

`npm test`（リポジトリの直下）に含まれます。`node --test forms/test/*.test.mjs` で単独でも動きます。
