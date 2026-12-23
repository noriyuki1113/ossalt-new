---
description: "Tektonとは、Kubernetesの上で、テストから公開までの自動の流れを作るための部品です。TaskとPipelineの考え方、必要な環境、始め方、Jenkins・Argo CDとの違い、鍵を守る方法を解説します。"
updated: "2026-12-23"
at_a_glance:
  what: "Kubernetesの上で、テストや公開の自動の流れを作る部品です。"
  good_for:
    - "Kubernetesを、すでに動かしている会社"
    - "チームで同じ作業の部品を、使い回したい人"
    - "自分たち用のCI/CDの土台を作るチーム"
  not_for:
    - "Kubernetesを使っていない人"
    - "設定を書かず、画面だけで始めたい人"
  check:
    - "Kubernetes 1.28以上か"
    - "cluster-adminの権限があるか"
    - "作業に渡す鍵を、小さくできるか"
verification:
  status: official
  checked_at: "2026-12-23"
  sources:
    - https://tekton.dev/docs/installation/pipelines/
  note: "公式のPipelinesの導入の説明を照合した。画面（Dashboard）と、きっかけの部品（Triggers）の詳しい手順は確認していない。実機では動かしていない"
---

Tekton（テクトン）は、**Kubernetesの上で、テスト、組み立て、公開を自動で進めるための部品**です。すぐ使える完成したサービスではありません。自分たちに合う流れを、部品から作ります。

### 覚える言葉は5つ

| 言葉 | 意味 | 例 |
| --- | --- | --- |
| Step | 1つの作業 | テストのコマンドを動かす |
| Task | 作業のまとまり | 取ってきて、テストする |
| Pipeline | Taskの流れ | テスト、組み立て、公開 |
| TaskRun | Taskを1回動かすこと | 今日の1回目 |
| PipelineRun | 流れを1回動かすこと | 変更ごとの1回 |

Taskは、Kubernetesの中でPodとして動きます。終わればPodも役目を終えるので、いつも待っている専用のサーバーを減らせます。

### 向いているか

すでにKubernetesがあり、設定のファイルに慣れているなら候補です。テストを1つ自動にしたいだけなら、使っているGitのサービスに付いた機能のほうが早く終わります。TektonのためだけにKubernetesを始めるのは、おすすめしません。

### 必要なもの

- Kubernetes 1.28以上。
- 手元の `kubectl`。
- クラスターを管理する強い権限（cluster-admin）。
- 組み立てたイメージを置く場所。

### 始める手順

1. 練習用のクラスターを用意します。
2. 公式ページにある、正式版の `release.yaml` を `kubectl apply` で入れます。
3. `kubectl get pods --namespace tekton-pipelines --watch` で、全部が `1/1` になるのを待ちます。
4. 「こんにちは」と出すだけのTaskを作ります。
5. TaskRunで動かし、記録を見ます。
6. テストのTaskを作り、わざと失敗させます。
7. 2つのTaskをPipelineでつなぎます。

Nightlyという毎晩の版もありますが、仕事では使いません。**入れる版の番号を決め、ファイルを残しておく**と、同じ状態を作り直せます。GKE AutopilotやOpenShiftでは追加の設定が必要なので、公式の説明の該当する所を読んでください。

### 後から足す部品

上の手順で入るのは、流れを動かす本体です。Gitの変更をきっかけに動かす部品（Triggers）や、画面で見る部品（Dashboard）は別です。最初から全部を入れず、手で動く流れができてから足しましょう。画面を入れたら、ログインなしで外へ公開しないでください。

### 鍵を守る

自動の流れは、公開する力を持つので、ねらわれやすい場所です。

1. テストの作業には、公開の鍵を渡しません。
2. 作業ごとに、使うアカウントを分けます。
3. 外の人が送った変更は、鍵なしで動かします。
4. ほかの人が作ったTaskは、中のコマンドとイメージを読みます。
5. 記録に、パスワードが出ていないかを見ます。

### よく止まる所

| 様子 | 見る所 |
| --- | --- |
| ずっと待っている | CPUとメモリの空き、保存場所 |
| イメージを取れない | 名前、置き場所の鍵 |
| 次のTaskでファイルがない | 受け渡しの場所（Workspace） |
| 権限がないと出る | 作業用のアカウント |

古いTaskRunとPodが増え続けることもあります。何日残すかを決め、記録は別の場所へ送りましょう。

### 控えと更新

TaskとPipelineの設定は、Gitに置きます。クラスターの中だけで直さないようにします。更新の前に、変更点と、必要なKubernetesの版を読みます。練習のクラスターで、いつもの流れが最後まで通るかを試してください。

### 費用とライセンス

Apache-2.0で無料です。動かした分のサーバー代と、流れを世話する人の時間がかかります。

### ほかの候補

長く使われ、画面と部品が多いのは[Jenkins](/tools/jenkins/)です。[Argo CD](/tools/argo-cd/)は、Gitに書いた状態にKubernetesを合わせる道具で、Tektonと一緒に使えます。違いは[JenkinsとTektonの比較](/compare/jenkins-vs-tekton/)、[Argo CDとTektonの比較](/compare/argo-cd-vs-tekton/)、[CircleCIの代わりになるOSS](/alternatives/circleci/)で見られます。
