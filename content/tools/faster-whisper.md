---
description: "faster-whisperとは、OpenAIの文字起こしのモデルWhisperを、速く、少ないメモリで動かせるようにしたオープンソースです。できること、本家のWhisper・whisper.cppとの違い、使うときの注意点を解説します。"
updated: "2026-12-23"
at_a_glance:
  what: "Whisperの文字起こしを、速く、少ないメモリで動かすPythonの部品です。NVIDIAのGPUで特に力を発揮します。"
  good_for:
    - "Pythonで、文字起こしの処理を作りたい開発者"
    - "多くの録音を、まとめて処理したい人"
    - "音声を外へ送らず、手元で文字にしたい組織"
  not_for:
    - "完成した画面で、録音から共有まで行いたい人"
    - "誰が話したかを、この部品だけで分けたい人"
  check:
    - "CUDAの版が、合っているか"
    - "日本語の実際の録音で、試したか"
    - "無音の除去で、声まで消えていないか"
verification:
  status: official
  checked_at: "2026-12-23"
  sources:
    - https://github.com/SYSTRAN/faster-whisper
    - https://github.com/SYSTRAN/faster-whisper/blob/master/LICENSE
  note: "公式のREADMEとLICENSEを照合した。速さの数字はREADMEにある開発元の測定で、日本語の録音の結果ではない。日本語の精度は測っていない。実機では動かしていない"
---

faster-whisper（ファスター・ウィスパー）は、OpenAIの文字起こしのモデル「Whisper」を、**速く、少ないメモリで動かす**ためのPythonの部品です。CTranslate2という仕組みを使います。音声を外部へ送らずに処理できます。

### できること

- **文字起こし**：日本語を含む多くの言語に対応します。
- **時刻の付与**：文や単語ごとに、時刻を付けられます。
- **まとめて処理**：長い音声を区切り、並べて速く処理します。
- **無音の除去**：声のない部分を飛ばします。
- **モデルの圧縮**：精度を少し変える代わりに、メモリを減らせます。

### 速さの目安

公式が、13分の音声で測った結果です。

| 環境 | 方法 | 時間 | メモリ |
| --- | --- | --- | --- |
| GPU（RTX 3070 Ti） | 元のWhisper | 2分23秒 | 約4.7GB |
| 同じ | faster-whisper | 1分3秒 | 約4.5GB |
| 同じ | faster-whisper（まとめて処理） | 17秒 | 約6.1GB |

モデルはlarge-v2です。**日本語の録音や、別の機械で同じ速さになるとは限りません。** 当サイトで測った数字でもありません。

### 必要なもの

- Python 3.9以上
- NVIDIAのGPUを使うなら、CUDA 12用のcuBLASとcuDNN 9

FFmpegを別に入れる必要はありません。GPUがなくても動きます。その場合は、小さなモデルと `int8` の設定から試します。CUDAの古い版を使うときは、部品の版を合わせる必要があります。

### 始める手順

1. 新しいPythonの環境を作り、`pip install faster-whisper` で入れます。
2. 小さなモデルで、1分の音声を試します。
3. 言語に日本語を指定し、largeなどのモデルと比べます。
4. 人名、数字、社内の言葉の間違いを数えます。
5. 納得できたら、まとめて処理する設定を試します。

結果は少しずつ返ってきます。コードで最後まで読み出さないと、処理も終わりません。初めて作るときに、つまずきやすい点です。

### 使うときの注意

- 無音を飛ばす機能が、小さな声まで消すことがあります。
- 声がない部分に、話していない文章が出ることがあります。
- 議事録や字幕にする前に、必ず人が確かめます。
- 録音と文字の両方に、保存する期間と見られる人を決めます。

画面や話者の区別は付いていません。会議で誰が話したかも必要なら、faster-whisperを内部で使う[WhisperX](/tools/whisperx/)があります。

### ほかのWhisperとの違い

- **[Whisper](/tools/whisper/)**：OpenAIが公開した元の実装です（[比較](/compare/faster-whisper-vs-whisper/)）。
- **[whisper.cpp](/tools/whisper-cpp/)**：Macや、Pythonを使わない小さな機械に向きます（[比較](/compare/faster-whisper-vs-whisper-cpp/)）。
- **Notta**：録音、編集、共有の画面まで、すぐに使えます。

ほかの候補は[Nottaの代替](/alternatives/notta/)のページにあります。ライセンスはMITです。
