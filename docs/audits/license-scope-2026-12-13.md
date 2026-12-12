# ライセンス適用範囲の監査（2026-12-13 JST）

## Bugsinkの訂正

[公式LICENSEの確認時点](https://github.com/bugsink/bugsink/blob/1ea365e146f5ade1aa84171533056328a7547e75/LICENSE)と[公式比較](https://www.bugsink.com/sentry-vs-bugsink/)を照合した。本体は PolyForm Shield License 1.0.0。BSD-3-Clauseは `sentry/` 内のコードに限る（他の除外部分も公式LICENSEに記載）。ソース公開型とOSI承認を区別する。旧表記は自動取得スクリプトに残っていた誤った手動既定値にも由来する。

## 横断監査

公開用399件・原本406件を全件突合し、共通IDのライセンス値が異なる14件を特定。適切な手動補正も含むため、14件を誤りとは数えない。別担当が優先候補を公式原文で確認した。全399件の上流ファイルを個別に再監査したわけではない。

|別途修正・確認|一次資料と結果|
|---|---|
|NetBird|[LICENSE](https://github.com/netbirdio/netbird/blob/main/LICENSE)：BSD-3-Clauseのみの表示は範囲不足。management、signal、relay、combinedはAGPLv3。両方ともOSI承認ライセンスだが範囲を分けて表示する。|
|Cal.com / Cal.diy|[公式発表](https://cal.com/blog/cal-diy-open-source-to-closed-source)：MITはコミュニティ版のCal.diy。サイトの名称とリンク先が異なるため、ライセンス値だけを変えず製品を特定する。|
|PostHog・Baserow・Rocket.Chat・Strapi|[PostHog](https://github.com/PostHog/posthog/blob/master/LICENSE)、[Baserow](https://github.com/baserow/baserow/blob/develop/LICENSE)、[Rocket.Chat](https://github.com/RocketChat/Rocket.Chat/blob/develop/LICENSE)、[Strapi](https://github.com/strapi/strapi/blob/develop/LICENSE)：MITが適用されるコア／Community版と別条件の構成要素を分けて記録する。|
|FFmpeg|[公式ライセンス解説](https://ffmpeg.org/legal.html)：LGPL 2.1以降が基本で、一部オプションを有効にしたビルドではGPLが適用される。|

緊急PRはBugsinkと共通の再発防止に限定し、上記他製品は一律に変更しない。次はNetBird、Cal.com / Cal.diyを優先する。

## 自動更新

日次のGitHub統計更新はカタログのライセンス値に触れない。新規候補のGitHub SPDXはルートファイルと照合できた場合でも候補用の参考値。本採用には公式原文URL・確認日つきの手動判断が必要。SPDX一致だけで、別ディレクトリ、ビルドや版ごとの条件まで確認できたとは扱わない。
