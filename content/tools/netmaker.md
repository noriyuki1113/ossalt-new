---
description: "Netmakerとは、WireGuardを使った仮想ネットワークを、自分のサーバーで作って管理できるオープンソースです。メッシュのVPNや拠点間の接続を作れます。できること、Tailscaleとの違い、始め方の目安と、Pro版とのライセンスの分かれ方などの注意点を解説します。"
updated: "2026-12-11"
at_a_glance:
  what: "Netmakerは、WireGuardで端末や拠点をつなぐ仮想ネットワークを、自分のサーバーで作って管理できるオープンソースです。公式のクラウド版もあります。"
  good_for:
    - "Tailscaleのような接続を、管理サーバーごと自分の環境で持ちたい人"
    - "拠点間の接続やリモートアクセスの入口を、管理画面つきで組み立てたい人"
  not_for:
    - "サーバーの用意や運用に時間をかけたくない人（SaaSのほうが楽です）"
    - "デスクトップアプリやスマホからの接続、管理者以外のユーザーを無料版で使いたい人（公式の説明ではPro向けの機能です）"
  check:
    - "使いたい機能が、無料のCommunity EditionとPro版のどちらにあるか"
    - "固定のグローバルIPを持つサーバーと、自分のドメインを用意できるか"
    - "ライセンスはApache-2.0ですが、pro/配下は本番利用に有償ライセンスが要る別のライセンスです"
verification:
  status: official
  checked_at: "2026-12-11"
  sources:
    - https://raw.githubusercontent.com/gravitl/netmaker/master/README.md
    - https://raw.githubusercontent.com/gravitl/netmaker/master/LICENSE.md
    - https://raw.githubusercontent.com/gravitl/netmaker/master/pro/PRO_LICENSE
    - https://docs.netmaker.io/docs/server-installation/quick-install
    - https://docs.netmaker.io/docs/server-installation/netmaker-professional-setup
    - https://learn.netmaker.io/
  note: "公式GitHubのREADMEと、機能・対応する環境・公式クラウド版・導入の手順の記述を照合した。LICENSE.mdとpro/PRO_LICENSEで、ライセンスの分かれ方と、pro/配下の本番利用の条件を確認した。公式ドキュメント（インストールとPro版の設定のページ。どちらも新しいドキュメントへ移行中との表示あり）で、サーバーの要件、Pro向けの機能、7日間の無料試用を確認した。learn.netmaker.ioはトップページのみ読んだ。Tailscale自身の公式ページは読んでいない。開発の状況と日本語の画面、Dockerは、このサイトの掲載データによる。実機では動かしていない"
---

Netmaker（ネットメーカー）は、離れたサーバーやパソコンをつないで1つの仮想ネットワークにする仕組みを、自分で作れるオープンソースです。WireGuard（通信を暗号化して端末どうしを結ぶVPNの方式）を使います。

### できること

- **いろいろな形のネットワーク**：公式のREADMEでは、メッシュのVPN、拠点間の接続、リモートアクセスの入口を作れるとしています。
- **管理の機能**：Webの管理画面、プライベートなDNS、アクセス制御のルール（ACL）があります。
- **対応する環境**：Linux、Docker、Mac、Windowsが挙げられています。
- Dockerでの導入方法を確認できています。画面の日本語翻訳は未確認です。

### Tailscaleとの違い

Tailscaleは、管理のサーバーを含めてサービスとして提供されます。Netmakerは、管理のサーバーと管理画面を自分で動かせます。公式のクラウド版もあります。端末に公式のTailscaleのアプリを使い続けたいなら、[Headscale](/tools/headscale/)が近い選択です（[HeadscaleとNetmakerの違い](/compare/headscale-vs-netmaker/)、[NetBirdとNetmakerの違い](/compare/netbird-vs-netmaker/)）。

### 始め方の目安

公式のREADMEでは、Ubuntu 24.04で固定のグローバルIPを持つサーバーを用意し、443番と51821番のポートを開けて、インストール用のスクリプトを実行します。公式ドキュメントでは、自分のドメインを使うことが強く勧められています。

### 注意点

- **ライセンスが2つに分かれます。** pro/配下以外はApache-2.0です。pro/配下は独自のEnterprise licenseで、本番で使うには有償のライセンスが要ります（開発やテストの目的なら不要です）。
- **一部の機能はPro版だけです。** 公式ドキュメントでは、管理者以外のユーザー、デスクトップアプリやスマホからの接続、監査ログ、IdPとの連携などがPro向けです。Pro版には7日間の無料試用があります。
- **公式ドキュメントは移行中です。** 最新の手順は、新しいドキュメント（learn.netmaker.io）で確認してください。
- VPNは社内ネットワークの入口です。更新や設定の見直しに手間をかけられないなら、SaaSのほうが楽です。
- **開発は続いています。** 掲載データ（2026年12月3日確認）では、最新のリリースは2026年11月17日、直近12か月のリリースは6件です。

[Tailscaleの代替](/alternatives/tailscale/)のページで、ほかの候補も比べられます。
