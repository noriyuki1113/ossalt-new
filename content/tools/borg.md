---
description: "BorgBackupとは、重なるデータを省いて、サーバーを小さく控えるオープンソースのソフトです。Backblazeの代わりの候補です。使えるOS、始め方、古い控えの消し方、鍵の残し方、Resticとの違いを解説します。"
updated: "2026-12-23"
at_a_glance:
  what: "LinuxやMacのファイルを、暗号化して小さく控える、命令で使うソフトです。"
  good_for:
    - "Linuxのサーバーを、SSHの先に控えたい人"
    - "命令と、自動の実行に慣れている人"
    - "似たデータを、長い期間残したい人"
  not_for:
    - "Windowsで使いたい人"
    - "画面で、全部を設定したい人"
  check:
    - "鍵とパスワードの両方を、別に残したか"
    - "保存先に、空きを残しているか"
    - "古い控えを消す決まりがあるか"
verification:
  status: official
  checked_at: "2026-12-23"
  sources:
    - https://borgbackup.readthedocs.io/en/stable/quickstart.html
    - https://borgbackup.readthedocs.io/en/stable/installation.html
    - https://github.com/borgbackup/borg
  note: "公式の1.4.5の始め方と導入の説明を照合した。開発中の2系は対象にしていない。実機では動かしていない"
---

BorgBackup（ボーグバックアップ）は、**同じデータを1回だけ残し、小さく控える**ソフトです。命令で使い、LinuxのサーバーやMacに向きます。毎日控えても、変わった部分だけが増えます。

### できること

- **重なりを省く**：同じ中身は、何日分あっても1つにまとめます。
- **圧縮**：残す前に、データを小さくします。
- **暗号化**：保存先に送る前に、手元で読めない形にします。
- **SSHで送る**：別のサーバーへ、安全に控えられます。
- **フォルダーのように見る**：控えをつないで、中を開けます。

### 使えるOS

| OS | 対応 |
| --- | --- |
| Linux | 使える。多くの配布版にパッケージがある |
| macOS | Homebrewなどで使える |
| FreeBSDなど | 使える |
| Windows | 正式な対応の説明はない。WSLやCygwinは実験的 |

Windowsの文書を控えるなら、[Duplicati](/tools/duplicati/)や[Kopia](/tools/kopia/)を選ぶほうが確実です。

### 始める手順（1.4系）

1. OSのパッケージから、BorgBackupを入れます。
2. 別のディスクかサーバーに、保存場所を作ります。
3. 次の命令で、控えの入れ物を作ります。

```bash
borg init --encryption=repokey /mnt/backup/borg
```

4. ファイルを控えます。

```bash
borg create --stats /mnt/backup/borg::{hostname}-{now} ~/Documents
```

5. `borg list /mnt/backup/borg` で、できたかを見ます。
6. 空のフォルダーに移り、`borg extract` で戻してみます。

`borg extract` は、**今いるフォルダーに書き出します。** 大事な元の場所で動かさないよう注意してください。

### 鍵とパスワードを残す

暗号化した控えを戻すには、鍵とパスワードの両方が必要です。`repokey` では鍵が保存先に入りますが、保存先が壊れた時のために、別にも書き出します。

```bash
borg key export /mnt/backup/borg borg-key.txt
```

このファイルは、パスワードとは別の、安全な場所に置いてください。

### 古い控えを消す

```bash
borg prune --list --glob-archives '{hostname}-*' \
  --keep-daily 7 --keep-weekly 4 --keep-monthly 12 /mnt/backup/borg
borg compact /mnt/backup/borg
```

`prune` は、いらない控えを決めて外します。**ディスクの空きを増やすには、そのあとの `compact` も必要です。** 初めての時は `--dry-run` を付け、何が消えるかを見てください。

### 空きをなくさない

BorgBackupは、消す作業にも少し空きが必要です。ディスクが完全にいっぱいになると、消して直すこともできなくなります。保存先には、いつも数GB以上を残し、空きが減ったら知らせるようにします。

### 別のサーバーに控える

SSHの先に控えるなら、送り先にもBorgBackupを入れるのがおすすめです。専用の利用者と鍵を作り、`borg serve --restrict-to-path` で触れるフォルダーを絞ります。サーバーが乗っ取られた時に、控えまで消されないよう、別の写しも持ちましょう。

### 自動にするとき

1. データベースを、先にファイルに書き出す。
2. `create`、`prune`、`compact` の順に動かす。
3. どれか1つでも失敗したら知らせる。
4. 週や月に1回、`borg check` で壊れていないかを見る。
5. 月に1回、ファイルを戻す。

### 更新の注意

1系と2系は、保存の形が違います。2系の説明や命令を、今の1.4系にそのまま使わないでください。大きな更新の前には、保存先の写しと鍵を用意します。

### ほかの候補

- **クラウドの保存先を、直接使う**：[Restic](/tools/restic/)があります（「[BorgBackupとResticの違い](/compare/borg-vs-restic/)」）。
- **画面で設定する**：[Duplicati](/tools/duplicati/)があります（「[BorgBackupとDuplicatiの違い](/compare/borg-vs-duplicati/)」）。

ライセンスはBSD-3-Clauseです。[Backblazeの代替](/alternatives/backblaze/)のページも参考にしてください。
