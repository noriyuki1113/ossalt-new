---
description: "HeadscaleとNetBirdの違いを比べます。どちらもTailscaleの代わりに、WireGuardを使った社内ネットワークを自分のサーバーで管理できるオープンソースですが、Headscaleは公式のTailscaleのアプリを使い、NetBirdは独自のアプリと管理画面一式を持ちます。"
updated: "2026-12-22"
---

**結論：使い慣れたTailscaleのアプリをそのまま使い、接続を管理するサーバーだけを自前にしたいならHeadscale、管理画面やアクセスの制御まで含めて、一式を自分のサーバーで運用したいならNetBirdです。**

- **Headscaleを選ぶ場合**：Tailscaleの、接続を管理するサーバー（コントロールサーバー）の部分を、自分で動かすものです。各端末には、公式のTailscaleのアプリを入れて、接続先をHeadscaleに向けます。設定は主に設定ファイルとコマンドで行い、公式の管理画面はありません。
- **NetBirdを選ぶ場合**：端末用のアプリ、管理サーバー、Webの管理画面までを、まとめて提供しています。端末やユーザーごとに、どこにつないでよいかを画面で設定できます。画面の日本語翻訳も確認できています。

**注意点**：Headscaleは、Tailscaleの公式のプロジェクトではありません。Tailscaleのアプリの更新によって、使える機能に差が出る場合があります。NetBirdは部品が多い分、構築の手順が長くなります。

**ライセンス**：HeadscaleはBSD-3-Clauseです。NetBirdは部分ごとに違い、管理サービス・シグナル・中継など（management・signal・relay・combinedのディレクトリ）がAGPL-3.0、それ以外がBSD-3-Clauseです。`proxy/` と `tools/idp-migrate/` にもAGPL-3.0の文書があります。

詳しくは[Headscaleとは](/tools/headscale/)、[Tailscaleの代替](/alternatives/tailscale/)のページを参照してください。
