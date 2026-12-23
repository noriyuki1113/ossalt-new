---
description: "LibreTranslateとは、自分のサーバーで動かせる、オープンソースの機械翻訳です。DeepLのAPIの代わりに検討できます。始め方、主な設定、費用、翻訳の質の注意点、Argos Translateとの違いを解説します。"
updated: "2026-12-23"
at_a_glance:
  what: "文章を外部の翻訳サービスに送らず、自分のサーバーで翻訳するためのツールとAPIです。"
  good_for:
    - "社外に出せない文章を、大まかに訳したい会社"
    - "自作のアプリに、翻訳を組み込みたい開発者"
    - "使った文字数で、費用が増えるのを避けたい人"
  not_for:
    - "そのまま公開できる、自然な日本語訳が必要な人"
    - "法律や医療など、間違いが許されない文章"
  check:
    - "自社の文章で、訳の質を試したか"
    - "外から使う場合に、回数を制限したか"
    - "使う言語だけを読み込んでいるか"
verification:
  status: official
  checked_at: "2026-12-23"
  sources:
    - https://docs.libretranslate.com/
    - https://docs.libretranslate.com/guides/installation/
    - https://portal.libretranslate.com/
    - https://github.com/LibreTranslate/LibreTranslate
  note: "公式の導入と設定の説明、APIの料金、リポジトリを照合した。料金は確認日の表示。日本語の訳の質と、必要なメモリの量は確認していない。実機では動かしていない"
---

LibreTranslate（リブレトランスレート）は、**自分のサーバーで動かす機械翻訳**です。文章をDeepLやGoogleに送らずに訳せます。画面から使うほか、APIで自作のアプリにもつなげます。翻訳の中身には、オープンソースのArgos Translateを使っています。

### できること

- **文章の翻訳**：ブラウザの画面に貼り付けて訳します。
- **APIでの翻訳**：社内のツールやWebサイトから呼び出せます。
- **言語を絞る**：必要な言語だけを読み込み、起動を短くできます。
- **利用の制限**：1分あたりの回数や、1回の文字数を決められます。
- **GPUの利用**：NVIDIAのGPUを使う構成も用意されています。

画面の日本語翻訳と、Dockerでの導入方法を確認できています。

### 始める手順

手元で試すなら、Python 3.8以上で次のように進めます。

1. `pip install libretranslate` を実行します。
2. `libretranslate --load-only en,ja` で、英語と日本語だけを読み込みます。
3. `http://localhost:5000` を開きます。
4. 普段の仕事の文章を、10件ほど訳して比べます。

最初は、言語のデータを取り込むため時間がかかります。続けて使う場合は、公式がDockerかGunicornでの起動をすすめています。メモリが増え続けるのを避けるためです。

### 主な設定

| 設定 | 役割 |
| --- | --- |
| `--load-only` | 使う言語だけを読み込む |
| `--char-limit` | 1回に送れる文字数を決める |
| `--req-limit` | 1分あたりの回数を決める |
| `--api-keys` | 利用者ごとの鍵を使う |
| `--update-models` | 起動のときに、言語のデータを新しくする |

文字数と回数は、標準では制限がありません。社外からも使えるようにするなら、必ず設定してください。`--req-limit 0` と `--api-keys` を組み合わせると、鍵のない利用を断れます。

### 費用

自分で動かす場合、ソフトは無料です。公式のAPIを借りる場合は、月29ドルと月58ドルのプランがあります。どちらも1回2,000文字までです（確認日の表示）。

### 翻訳の質を確かめる

- 固有名詞、数字、否定の文が、正しく訳されるかを見ます。
- 長い文と、短い文の両方を試します。
- 公開する文章は、人が必ず読み直します。

自然な日本語を最優先するなら、DeepLなどの有料サービスとも、同じ文章で比べてください。

### Argos Translateとの違い

[Argos Translate](/tools/argos-translate/)は、翻訳の中心の部品です。LibreTranslateは、それに画面とAPIを付けたものです。詳しくは「[Argos TranslateとLibreTranslateの違い](/compare/argos-translate-vs-libretranslate/)」で比べています。Webサイトやアプリの訳をチームで管理したいなら、[Weblate](/tools/weblate/)が合います。

### 注意点

- 控えるものは、起動の設定と、APIの鍵のデータです。言語のデータは、取り直せます。
- ライセンスはAGPL-3.0です。改造したものを、ネットワーク越しに使わせる場合は、ソースコードの公開の条件を確認してください。
- LibreTranslateの名前やロゴには、別に商標の決まりがあります。

[DeepLの代替](/alternatives/deepl/)のページで、ほかの候補も比べられます。
