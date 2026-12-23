---
description: "linkdingとは、タグですばやく探せる、軽いブックマーク管理ソフトです。Dockerでの始め方、最初のアカウントの作り方、ページを残す版の選び方、控えの取り方、ShioriやKarakeepとの違いを解説します。"
updated: "2026-12-23"
at_a_glance:
  what: "タグを付けて、すばやく探せる軽いブックマーク管理ソフトです。"
  good_for:
    - "たくさんのリンクを、タグで探したい人"
    - "複数の端末で、同じブックマークを使う人"
    - "画面の軽さを大事にする人"
  not_for:
    - "画像をきれいに並べて見たい人"
    - "日本語の画面が必ず必要な人"
  check:
    - "データのフォルダーを、外に残したか"
    - "標準の版か、plusの版かを決めたか"
    - "共有の範囲を確かめたか"
verification:
  status: official
  checked_at: "2026-12-23"
  sources:
    - https://github.com/sissbruecker/linkding
    - https://linkding.link/installation/
    - https://linkding.link/backups/
  note: "公式のリポジトリ、導入、控えの説明を照合した。有志のスマホアプリは確認していない。実機では動かしていない"
---

linkding（リンクディング）は、**リンクを速く残し、速く探すこと**に力を入れたブックマーク管理ソフトです。飾りの少ない一覧で、題名、説明、タグを見やすく出します。

### できること

- 足した時に、題名、説明、絵を自動で入れる。
- タグを付け、まとめて直す。
- 「後で読む」の印と、メモを付ける。
- ほかの人や、ログインしていない人に見せる。
- ページの写しを、手元かInternet Archiveに残す。
- ブラウザのブックマークを取り込む、出す。
- FirefoxとChromeの拡張機能から足す。
- スマホの画面に、アプリのように置く。
- ほかのソフトから、APIで使う。

Dockerでの導入方法を確認できています。画面の日本語は確認できていません。日本語の題名、メモ、タグは、試しに数件入れて探せるかを見てください。

### 版の選び方

| イメージ | 違い | 向いている人 |
| --- | --- | --- |
| `latest` | 基本の機能 | 普通はこちら |
| `latest-plus` | ページをHTMLで残せる | 消えそうな資料を残す人 |
| `latest-alpine` など | 小さいが試験中 | 事情が分かる人 |

plusの版は、中にChromiumというブラウザが入ります。イメージがとても大きく、メモリとディスクも多く使います。最初は `latest` で十分です。

### 始める手順（Docker）

1. データを残すフォルダーを決めます。
2. 次の形で動かします。フォルダーは、`/` から始まる場所を書きます。

`docker run --name linkding -p 9090:9090 -v /srv/linkding:/etc/linkding/data -d sissbruecker/linkding:latest`

3. 最初の管理者を作ります。名前とメールは自分のものに変えます。

`docker exec -it linkding python manage.py createsuperuser --username=joe --email=joe@example.com`

4. `http://localhost:9090` を開き、入ります。
5. ブラウザの拡張機能を入れ、アドレスと鍵を設定します。
6. 1つ足し、別の端末から見えるかを試します。

### 外から使う時に止まったら

リバースプロキシを通すと、ログインの時に「CSRF」という断りが出ることがあります。Nginxは、元のアドレスの名前を伝える設定が必要です。

- `proxy_set_header Host $host;`
- `proxy_set_header X-Forwarded-Proto $scheme;`

それでもだめなら、`LD_CSRF_TRUSTED_ORIGINS` に自分のアドレスを書きます。Caddyは、普通は追加の設定がいりません。

### 共有の前に

自分だけのリンク、ほかの利用者に見せるリンク、だれでも見られるリンクの違いを確かめます。会社の中のアドレスや、鍵の入ったリンクを、公開にしないでください。**ログインしていないブラウザで開く**と、外から見える範囲が分かります。

### タグのこつ

- 1つのリンクに、2つか3つまで。
- 「仕事」と「しごと」のような書き方の違いをなくす。
- 使わなくなったタグは、まとめて直す機能でそろえる。

### 控え

公式がすすめるのは、全部をまとめる `full_backup` です。

1. `docker exec -it linkding python manage.py full_backup /etc/linkding/data/backup.zip`
2. `docker cp linkding:/etc/linkding/data/backup.zip backup.zip`

できたファイルを、別の機械へ移します。前からある `backup` というデータベースだけの方法は、なくなる予定とされています。更新の前にも、必ず控えます。

### 費用とライセンス

MITライセンスで無料です。小さなサーバーの費用だけで動かせます。

### ほかの候補

日本語の画面がほしいなら[Shiori](/tools/shiori/)、画像やAIの分類なら[Karakeep](/tools/karakeep/)が候補です。[linkdingとShioriの比較](/compare/linkding-vs-shiori/)、[Karakeepとlinkdingの比較](/compare/karakeep-vs-linkding/)、[Pocketの代わりになるOSS](/alternatives/pocket/)で比べられます。
