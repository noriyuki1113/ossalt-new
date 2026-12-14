---
description: "Apache Guacamoleとは、ブラウザだけで、社内のパソコンやサーバーにRDP・VNC・SSHで接続できるリモートデスクトップのゲートウェイです。TeamViewerの代わりに自分のサーバーで動かせます。できること、TeamViewerとの違い、Dockerでの始め方と注意点を解説します。"
updated: "2026-12-14"
at_a_glance:
  what: "Apache Guacamoleは、ブラウザから、RDP・VNC・SSHなどでパソコンやサーバーに接続するためのゲートウェイです。接続する側に専用のソフトは要りません。"
  good_for:
    - "社内のWindowsやLinuxの端末・サーバーに、ブラウザから接続できる入口を自分で用意したい人"
    - "接続先や使える人を、管理画面でまとめて管理したい人"
  not_for:
    - "相手のパソコンにすぐ入って手助けしたい人（接続先はRDPやVNCなどで、あらかじめ接続できるようにしておく必要があります）"
    - "認証や公開の設定を自分で安全に行えない人（社内への入口になるため、守りが重要です）"
  check:
    - "接続先のパソコンやサーバーで、RDP・VNC・SSHのどれを使えるようにするか"
    - "ログインの管理に、データベース（MySQL・PostgreSQLなど）かLDAPを用意できるか"
    - "多要素認証やSSOを組み合わせるか"
verification:
  status: official
  checked_at: "2026-12-14"
  sources:
    - https://raw.githubusercontent.com/apache/guacamole-server/main/README
    - https://guacamole.apache.org/doc/gug/
    - https://guacamole.apache.org/doc/gug/introduction.html
    - https://guacamole.apache.org/doc/gug/guacamole-docker.html
    - https://guacamole.apache.org/doc/1.6.0/gug/postgresql-auth.html
  note: "公式GitHub（guacamole-server）のREADME（guacdの役割）、公式マニュアルv1.6.0の目次（認証、多要素認証、SSO、セキュリティ、録画の再生）、はじめに（ブラウザだけで使えること）、Dockerでの導入（2つのイメージ、対応するプロトコル、認証の仕組みとデータベースの初期化、URL）、PostgreSQLでの設定（初期の管理者とパスワードの変更）と、この解説の記述を照合した。ライセンスはこのサイトの掲載データによる。実機では動かしていない"
---

Apache Guacamole（グアカモーレ）は、ブラウザから、パソコンやサーバーの画面に接続するためのゲートウェイです。公式マニュアルでは、HTML5のWebアプリとして動き、接続する側は新しいブラウザがあればよく、専用のソフトを入れなくてよいと説明されています。Apacheソフトウェア財団のプロジェクトで、ライセンスはApache-2.0です。

### できること

- **ブラウザで遠隔操作**：Guacamoleのサーバーが、RDPやVNCなどの通信をブラウザで扱える形に変えて中継します。公式のDockerイメージは、VNC、RDP、SSH、telnet、Kubernetesに対応しています。
- **接続先と利用者の管理**：管理画面で、接続先、利用者、使える接続を管理します。
- **ログインの仕組み**：利用者の管理には、データベース（MySQL・MariaDB、PostgreSQL、SQL Server）やLDAP（Active Directory）を使えます。公式マニュアルには、TOTPなどの多要素認証や、OpenID Connect・SAMLなどのSSOの章もあります。
- **操作の録画**：公式マニュアルには、接続中の操作の記録を再生する機能の章があります。

### TeamViewerとの違い

TeamViewerは、相手のパソコンにソフトを入れて、インターネット越しに遠隔操作するサービスです。Guacamoleは、**自分のサーバーに置く「入口」**です。接続先のパソコンやサーバーでは、RDPやVNC、SSHをあらかじめ使えるようにしておき、Guacamoleのサーバーからそこへ接続します。社内の端末やサーバーに、決まった人がブラウザから入る使い方に向いています。

相手の画面を見ながら手助けするような使い方なら、[RustDesk](/tools/rustdesk/)や[MeshCentral](/tools/meshcentral/)も候補です。

### 始め方の目安

公式マニュアル（v1.6.0）のDockerでの導入では、通信を中継する `guacamole/guacd` と、Webアプリの `guacamole/guacamole` の2つのイメージを使います。あわせてログインの管理の仕組みが必要で、MySQLやPostgreSQLを使う場合は、公式のSQLのスクリプトでデータベースを自分で初期化します。起動すると、標準では `http://ホスト名:8080/guacamole/` で画面を開けます。

### 注意点

- **初期の管理者のパスワードは、すぐに変えます。** 公式マニュアルでは、付属のSQLのスクリプトで作られる初期の利用者は「guacadmin」（パスワードも同じ）で、動作を確かめたらすぐにパスワードを変えるよう案内されています。
- **社内への入口になるため、守りを固めます。** 公式マニュアルには、通信の暗号化（SSL）や、総当たりの攻撃を止める設定を扱うセキュリティの章があります。インターネットに公開する場合は、多要素認証も検討してください。

[TeamViewerの代替](/alternatives/teamviewer/)のページで、ほかの候補も比べられます。
