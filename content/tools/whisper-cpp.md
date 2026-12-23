---
description: "whisper.cppとは、OpenAIの文字起こしのモデルWhisperを、C/C++で動くように作り直したオープンソースです。GPUがないパソコンやMacでも動かせます。できること、本家のWhisperとの違い、モデルの選び方の注意を解説します。"
updated: "2026-12-22"
at_a_glance:
  what: "Whisperの文字起こしを、GPUのないパソコンやMacでも動かせるようにしたツールです。音声を外へ送りません。"
  good_for:
    - "録音を外部へ送らず、手元で文字にしたい人"
    - "Macや小さな機械で、文字起こしを動かしたい人"
    - "自作のアプリに、文字起こしを組み込みたい開発者"
  not_for:
    - "コマンドを使わず、画面だけで操作したい人"
    - "誰が話したかを、正確に分けたい人"
  check:
    - "選んだモデルが、メモリに収まるか"
    - "実際の録音で、聞き間違いを数えたか"
    - "録音を、16ビットのWAVに変換したか"
verification:
  status: official
  checked_at: "2026-12-22"
  sources:
    - https://github.com/ggml-org/whisper.cpp
    - https://github.com/ggml-org/whisper.cpp/blob/master/LICENSE
  note: "公式のREADMEとLICENSEを照合した。モデルの大きさとメモリの量はREADMEの値。日本語の精度と処理の速さは、当サイトでは測っていない。実機では動かしていない"
---

whisper.cpp（ウィスパー・シープラスプラス）は、OpenAIの文字起こしのモデル「Whisper」を、**C/C++で軽く動かせるようにした**ものです。GPUのないパソコンや、Appleシリコンを積んだMacでも使えます。音声を外部のサービスへ送らずに、手元で文字にできます。

### できること

- **文字起こし**：日本語を含む多くの言語の音声を、文字にします。
- **字幕の作成**：SRTやVTTなど、時刻の付いた形式で書き出せます。
- **無音の部分の除去**：声のある部分だけを処理する機能があります。
- **組み込み**：ライブラリやHTTPのサーバーとして、ほかのアプリから使えます。

### モデルの選び方

| モデル | ファイル | 使うメモリの目安 |
| --- | --- | --- |
| tiny | 75MiB | 約273MB |
| base | 142MiB | 約388MB |
| small | 466MiB | 約852MB |
| medium | 1.5GiB | 約2.1GB |
| large | 2.9GiB | 約3.9GB |

大きいほど、一般に聞き間違いは減りますが、時間がかかります。日本語の会議なら、mediumやlargeから試し、遅ければ小さくするのが現実的です。モデルを圧縮する「量子化」で、必要な容量とメモリを減らす方法もあります。

### 始める手順

1. 公式の手順で組み立てるか、Dockerを用意します。
2. 使うモデルを取得します。
3. 録音をffmpegで、16ビットのWAVに変換します。付属のコマンドは、基本としてこの形式を読みます。
4. 言語に日本語を指定し、3分ほどの録音で試します。
5. 人名、数字、専門用語の間違いを確かめます。

NVIDIAのCUDA、AppleのMetal、Vulkanなどを使って、速くすることもできます。対応は組み立てのときに選びます。

### 注意点

- **話した人の区別は、標準の用途と考えないでください。** 話者の切り替わりを示す機能はありますが、実験的な扱いです。必要なら[WhisperX](/tools/whisperx/)を検討します。
- モデルの学習には使えません。認識だけを行う道具です。
- 録音していないことが、文章として出る場合もあります。議事録にする前に、音声と照らし合わせてください。

### Whisperやfaster-whisperとの違い

使うモデルの元は同じです。Pythonで開発や研究をするなら[Whisper](/tools/whisper/)、NVIDIAのGPUで多くの録音を処理するなら[faster-whisper](/tools/faster-whisper/)が候補です。パソコンやスマートフォン、小さな機械に組み込むなら、whisper.cppが向いています。

比較は「[Whisperとwhisper.cppの違い](/compare/whisper-vs-whisper-cpp/)」と「[faster-whisperとwhisper.cppの違い](/compare/faster-whisper-vs-whisper-cpp/)」、画面のあるサービスとの比較は[Nottaの代替](/alternatives/notta/)のページにあります。ライセンスはMITです。
