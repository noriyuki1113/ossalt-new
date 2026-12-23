---
description: "Appwriteとは、データベース・認証・ファイル保存・サーバー側の関数などを、まとまったAPIと管理画面で使える、オープンソースのバックエンド基盤です。Firebaseとの違い、Supabaseとの違い、自前で動かす構成と注意点を解説します。"
updated: "2026-12-22"
at_a_glance:
  what: "アプリに必要な認証、データベース、ファイルの保存、関数を、1つのAPIと管理画面で使える基盤です。"
  good_for:
    - "WebやスマートフォンのアプリをまとまったAPIで作りたい開発者"
    - "認証やファイル保存を、一から作りたくないチーム"
    - "利用者のデータを、自分のサーバーに置きたい組織"
  not_for:
    - "1つの実行ファイルだけで、軽く動かしたい人"
    - "SQLを中心に、データを扱いたいチーム"
  check:
    - "4GB以上のメモリを用意できるか"
    - "`.env` の暗号化の鍵を、控えたか"
    - "更新を、版を飛ばさずに行えるか"
verification:
  status: official
  checked_at: "2026-12-22"
  sources:
    - https://github.com/appwrite/appwrite
    - https://appwrite.io/docs/advanced/self-hosting/installation
    - https://appwrite.io/docs/advanced/self-hosting/production/backups
    - https://appwrite.io/docs/advanced/self-hosting/production/updates
  note: "公式のREADMEと、導入、バックアップ、更新の文書を照合した。必要な資源は最小の値で、利用者数ごとの目安は確認できていない。実機では動かしていない"
---

Appwrite（アップライト）は、Webアプリやスマートフォンアプリの裏側に必要な機能を、**1つのAPIと管理画面にまとめた**基盤です。Firebaseの代わりとして使われます。画面の日本語翻訳もあります。

### できること

- **認証**：メールアドレスや、外部のアカウントでのログインを付けられます。
- **データベース**：データを保存し、誰が読み書きできるかを決められます。
- **ファイルの保存**：画像などを預かり、権限を管理できます。
- **関数**：サーバー側の処理を、いくつかの言語で書いて動かせます。
- **SDK**：Web、Flutter、Androidなど、多くの開発環境に対応します。

### 必要な環境

| 項目 | 公式の案内 |
| --- | --- |
| CPU | 2コア以上 |
| メモリ | 4GB以上と、2GBのスワップ |
| 道具 | Docker Compose v2 |
| データベース | PostgreSQL（標準）、MariaDB、MongoDB |

Kubernetes用のHelmも用意されています。

### 始める手順

1. 公式のコマンドで、導入の画面を開きます。入口はポート20080です。
2. ドメインやデータベースを選びます。
3. 表示された秘密の鍵を保存します。**あとから、もう一度表示されることはありません。**
4. 小さなアプリを1つつなぎ、登録、ログイン、保存、削除を試します。
5. 別の利用者でログインし、他人のデータが見えないかを確かめます。

自分で動かす版では、組織は1つです。

### バックアップと更新

次の3つを、まとめて保存します。

- **データベース**：選んだ種類に合う道具で書き出し、新しい環境へ戻します。
- **ファイルなどのボリューム**：Appwriteを止めてから写します。
- **`.env`**：`_APP_OPENSSL_KEY_V1` がないと、暗号化したデータを読めません。

更新では、版の番号を指定します。小さな版の更新を除き、途中の版を順に通り、`migrate` でデータの形を直します。古い版から上げるときは追加の作業もあるので、写しの環境で試してください。

### SupabaseやPocketBaseとの違い

- **[Supabase](/tools/supabase/)**：PostgreSQLを直接使えます。SQLに慣れたチームに向きます。
- **[PocketBase](/tools/pocketbase/)**：小さなアプリを、1つのファイルで軽く動かせます。保守の状況は、PocketBaseのページで確認してください。
- **Firebase**：サーバーの管理が要りません。運用の担当者がいなければ、こちらやAppwriteの公式クラウドも候補です。

比較は「[AppwriteとSupabaseの違い](/compare/appwrite-vs-supabase/)」「[AppwriteとPocketBaseの違い](/compare/appwrite-vs-pocketbase/)」、ほかの候補は[Firebaseの代替](/alternatives/firebase/)のページにあります。ライセンスはBSD-3-Clauseです。
