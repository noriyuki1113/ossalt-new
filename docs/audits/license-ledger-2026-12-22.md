# 全掲載製品のライセンス点検（2026-12-22）

掲載中の表記を、各製品の公式リポジトリにあるライセンス文書と照合した一覧。**この点検では、サイトの表記を変更していない。** 訂正は、この一覧をもとに別に提案する。

## 結果

|状態|掲載中（391件）|開発終了（8件）|
|---|---|---|
|問題なし（機械判定で一致）|259|6|
|問題なし（反応の理由を確認）|82|0|
|要確認：訂正候補|32|1|
|要確認：補足候補|17|1|
|取得できず|1|0|

- **訂正候補**：掲載の表記だけを読むと、別の条件の部分を見落とすか、主なライセンスを取り違えるもの。
- **補足候補**：主なライセンスの表記は合っているが、例外・追加条項・もう一つの選択肢があるもの。範囲が読み取れないものも含む。

全件は [CSV](license-ledger-2026-12-22.csv)。公式URLは、GitHub上のものは確認した時点の版に固定している。

## 訂正候補

|製品|掲載中の表記|公式文書の内容|根拠|
|---|---|---|---|
|Stirling PDF|MIT|app/proprietary/、app/saas/、engine/ などは別ライセンス。|[公式](https://github.com/Stirling-Tools/Stirling-PDF/blob/cb1274f4d695757bcf6731028892b96ac2b9271b/LICENSE)|
|Flowise（開発終了）|Apache-2.0|packages/server/src/enterprise と、著作権表示のある一部のファイルは商用ライセンス。|[公式](https://github.com/FlowiseAI/Flowise/blob/9291856d1ea4a4ceea9f8fef8ce14f4f6c81e8eb/LICENSE.md)|
|Strapi|MIT（ee/ 配下は別ライセンス）|ee/ の外にも有料版の条件のフォルダーがある（packages/core/content-releases、content-manager の history と preview）。掲載中の注記は ee/ だけに触れている。|[公式](https://github.com/strapi/strapi/blob/15cf6daf166463b0b59692b249c02fde0bb02326/packages/core/content-releases/LICENSE)|
|Twenty|AGPL-3.0|「@license Enterprise」と書かれたファイルは商用ライセンス。一部のパッケージは MIT。|[公式](https://github.com/twentyhq/twenty/blob/bdd91980d7be148fc10faf2cb890acc44b510180/LICENSE)|
|Joplin|AGPL-3.0|個別の LICENSE があるフォルダーはその条件に従う。packages/server は個人利用向けの独自ライセンス。|[公式](https://github.com/laurent22/joplin/blob/a6bffeb7ef7a95ea4cf8d8d9da3ae50127c7fd0e/LICENSE)|
|Chatwoot|MIT|enterprise/ は別ライセンス。|[公式](https://github.com/chatwoot/chatwoot/blob/d372548ec7fdbe71ca9a31fa50513a2578a28e39/LICENSE)|
|Medusa|MIT|rbac・auth-oidc・audit の各パッケージは有料版の別ライセンス。|[公式](https://github.com/medusajs/medusa/blob/4b13a9a84234a5995aa40be01ff5a32838d98f43/LICENSE)|
|Langfuse|MIT|ee/、web/src/ee/、worker/src/ee/ などは別ライセンス。|[公式](https://github.com/langfuse/langfuse/blob/fec0ce92d0755e1f82bed898e7ad9d2c354b48b0/LICENSE)|
|Infisical|MIT|ee/ という名前のフォルダーは別ライセンス。|[公式](https://github.com/Infisical/infisical/blob/076869083be693d6bfa24e249424a16f025c557e/LICENSE)|
|SigNoz|MIT|ee/ と cmd/enterprise/ は別ライセンス。|[公式](https://github.com/SigNoz/signoz/blob/adf07e04330990fafc92d5607d95a7384bcb983b/LICENSE)|
|Activepieces|MIT|packages/ee/ と packages/server/api/src/app/ee は別ライセンス。|[公式](https://github.com/activepieces/activepieces/blob/c2a3d38e941483bbf8c26681023165d977f9ca06/LICENSE)|
|NetBird|BSD-3-Clause / AGPL-3.0（構成要素により異なる）|proxy/ と tools/idp-migrate/ にも AGPL-3.0 の文書がある。掲載中の注記は、公式LICENSEの記載どおり4つのフォルダーだけを挙げている。|[公式](https://github.com/netbirdio/netbird/blob/4b02070256465cc34cdab89110b7d15a34794be9/proxy/LICENSE)|
|Plausible|AGPL-3.0|extra/ は利用を許諾していない。それ以外は AGPL-3.0。|[公式](https://github.com/plausible/analytics/blob/5fbe5520760acdf55271966f6a91176897879fdc/extra/COPYING.txt)|
|Budibase|BUSL 1.1|全体は GPLv3 で、BUSL は有料機能（packages/pro）。掲載は BUSL 1.1 だけ。|[公式](https://github.com/Budibase/budibase/blob/f5fa8845b1c9796eafa3e65e2a7ecb552a8bf0a5/LICENSE)|
|Authentik|MIT|authentik/enterprise/ は別ライセンス。website/ は CC BY-SA 4.0。|[公式](https://github.com/goauthentik/authentik/blob/23810d7548c5a3ee7b11d6064a929c2dd8b961ca/LICENSE)|
|Docmost|AGPL-3.0（ee 配下は別ライセンス）|packages/base-formula も有料版のライセンス。掲載中の注記とREADMEの一覧には入っていない。|[公式](https://github.com/docmost/docmost/blob/b0185ffecb9af59892fe617c32def3530f1a9d8b/packages/base-formula/LICENSE)|
|Documenso|AGPL-3.0|packages/ee は商用ライセンス。|[公式](https://github.com/documenso/documenso/blob/9ffe6f6dddc080e511b3dfac22e9de7f7d1f28b5/packages/ee/LICENSE)|
|Windmill|AGPL-3.0|有料版の機能は独自の商用ライセンス。APIクライアントなどは Apache-2.0。配布イメージのCommunity Editionには非公開の機能も含まれる。|[公式](https://github.com/windmill-labs/windmill/blob/dd4337e84394f3b81f2ad564f77cc2d00df3ca52/LICENSE)|
|Coder|AGPL-3.0|enterprise/ は別ライセンス。|[公式](https://github.com/coder/coder/blob/2b8a27d31251cee741d3ae19016f623b072f6906/LICENSE.enterprise)|
|Weaviate|BSD-3-Clause|wl/ は別ライセンス。|[公式](https://github.com/weaviate/weaviate/blob/9ad68ee6cb8a7f37a6ab2237bcbb8d6b76feee39/LICENSE)|
|Casdoor|Apache-2.0|ee/ と web/src/ee/ は別ライセンス。|[公式](https://github.com/casdoor/casdoor/blob/ae1ebd0fc913d8781e8c246ed70dd6710798266e/README.md)|
|Stalwart|AGPL-3.0|AGPL-3.0 と独自の Stalwart Enterprise License の二本立て。どちらかはファイルごとに表示。|[公式](https://github.com/stalwartlabs/stalwart/blob/afc56f6ed00d7cf58a03fff6d44afeff26f24ce4/README.md)|
|Formbricks|AGPL-3.0|apps/web/modules/ee は別ライセンス。一部のパッケージは別条件。|[公式](https://github.com/formbricks/formbricks/blob/dc08b93aa1309060457694d4632e39aa0c61fbd3/LICENSE)|
|Duplicati|MIT|proprietary/ は別ライセンス。|[公式](https://github.com/duplicati/duplicati/blob/c57c6320e712d3bf9d3fd2b830387e24a91aca4f/LICENSE)|
|OneDev|MIT|有料版の部品（EE module）は商用ライセンス。|[公式](https://github.com/theonedev/onedev/blob/63a129e6d42d9a8b704b0ef91b955848622bfbc0/server-product/system/license.txt)|
|SuperTokens|Apache-2.0|ee/ は別ライセンス。|[公式](https://github.com/supertokens/supertokens-core/blob/2a9528e899f18057aaa3fe45502542a17645509b/LICENSE.md)|
|Automatisch|AGPL-3.0|名前に「.ee.」を含むファイルは有料版のライセンス。|[公式](https://github.com/automatisch/automatisch/blob/41f3c56a163103cae761bb44f03638cb84e859ee/LICENSE)|
|OpenReplay|AGPL-3.0|ee/ は別ライセンス。tracker/tracker-reactnative は Elastic License 2.0。|[公式](https://github.com/openreplay/openreplay/blob/7149e3b604dde55b27a28f0df4b797aa724c33fe/LICENSE)|
|draw.io|Apache-2.0|ソースコードは Apache-2.0。アイコンや図形の素材は別の条件（Atlassian製品向けの利用を制限）。|[公式](https://github.com/jgraph/drawio/blob/1c1cfd357f2c81d99dd441adeea50528736f7525/README.md)|
|LibreOffice|GPL-3.0|公式サイトは MPL 2.0 で提供すると説明。掲載は GPL-3.0。|[公式](https://www.libreoffice.org/licenses/)|
|Plasmic|MIT|MIT のほかに、platform 用の AGPL-3.0 の文書がある。掲載は MIT だけ。|[公式](https://github.com/plasmicapp/plasmic/blob/595917ff483c0c8523863b6e656d1dbdc7f7cf56/LICENSE.platform.md)|
|Lightdash|MIT|packages/backend/src/ee は別ライセンス。|[公式](https://github.com/lightdash/lightdash/blob/9aa6abcb2972cc00f21cc0bd9209a80723a0b5a1/LICENSE)|
|Ethercalc|MIT|部品ごとに条件が違い、CPAL と Artistic License 2.0 などが混在。掲載は MIT だけ。packages/ 以下の新しいコードの条件は未確認。|[公式](https://github.com/audreyt/ethercalc/blob/4186222cb52cac6ca48cf7eb3ffb1d99cd2ff9db/LICENSE.txt)|

## 補足候補

|製品|掲載中の表記|公式文書の内容|根拠|
|---|---|---|---|
|Grafana|AGPL-3.0|基本は AGPL-3.0。一部のフォルダーは Apache-2.0。|[公式](https://github.com/grafana/grafana/blob/7eebc8724258823de6726fc8b64567ebb24e7a68/LICENSING.md)|
|Mattermost|MIT / AGPL-3.0 / Apache-2.0（構成要素により異なる）|server/enterprise は独自の Source Available License。掲載中の注記では触れていない。|[公式](https://github.com/mattermost/mattermost/blob/909513e958230e26a2f5652025b686dbfca6e036/server/enterprise/LICENSE)|
|Ntfy|Apache-2.0|Apache-2.0 と GPL-2.0 の二本立て。|[公式](https://github.com/binwiederhier/ntfy/blob/dff1696f265ebb70c1762a64efa2327994f36ba0/README.md)|
|Magento|OSL-3.0|OSL-3.0 か、商用版のライセンスのどちらか。|[公式](https://github.com/magento/magento2/blob/8a698c4f04050078bc73ee03877dc550e8522191/COPYING.txt)|
|OpenObserve|AGPL-3.0|オープンソース版は AGPL-3.0。有料版（Enterprise Edition）は商用ライセンス。|[公式](https://github.com/openobserve/openobserve/blob/a8dac596482cbf3c7896cd8cd5d2136c28b37a49/README.md)|
|Audacity|GPL-3.0|全体は GPL-3.0。多くのファイルは GPL-2.0 以降でも使える。|[公式](https://github.com/audacity/audacity/blob/9b40c5fb8c9c2a1186446fb3731b71bce175c017/LICENSE.txt)|
|Teable|AGPL-3.0|アプリ本体は AGPL-3.0、packages/ は MIT。ブランド素材の変更や削除を禁じる追加条項がある。|[公式](https://github.com/teableio/teable/blob/b51c9ef9fcd6a5a179ff3d1dd3f51ff29ac0b4cb/LICENSE)|
|DocuSeal|AGPL-3.0|AGPL-3.0 に、画面の「DocuSeal」表記を残す追加条項が付く。|[公式](https://github.com/docusealco/docuseal/blob/9147d81883d646429e0f069a3d31e0cda8a376c5/LICENSE_ADDITIONAL_TERMS)|
|Cryptomator|GPL-3.0|GPL-3.0 と商用ライセンスの二本立て。|[公式](https://github.com/cryptomator/cryptomator/blob/9d2c7786cc2b5bf3ec411e51d9de18a9dee33375/README.md)|
|Zitadel|AGPL-3.0|基本は AGPL-3.0。一部のフォルダーは Apache-2.0 と MIT。|[公式](https://github.com/zitadel/zitadel/blob/7e1cc7df936fdd626aecc8c16ab95abbc32027f5/LICENSING.md)|
|La Suite Docs|MIT|本体は MIT。共同編集サーバー（src/yhub-server）は、AGPL-3.0 の部品と組み合わせて動くため AGPL-3.0 の条件がかかる。|[公式](https://github.com/suitenumerique/docs/blob/2f11e887679c330d09a327f9655ec64197459b01/src/yhub-server/LICENSE)|
|Leantime|AGPL-3.0|AGPL-3.0。app/Plugins には別ライセンスの追加機能が入ることがある。|[公式](https://github.com/Leantime/leantime/blob/e999add417387a9aec079681008a8cf7d4694079/README.md)|
|Vendure|GPL-3.0|GPL-3.0 と商用ライセンスのどちらかを選べる。|[公式](https://github.com/vendurehq/vendure/blob/bfed96e5792970ae38cf9a253c08a18fdc70ec40/LICENSE.md)|
|MeshCentral|Apache-2.0|本体は Apache-2.0。rdp/ に GPL-3.0 の文書がある。影響の範囲は未確認。|[公式](https://github.com/Ylianst/MeshCentral/blob/bb753606212a61514746eefad15e2b11db4cfd98/rdp/LICENSE)|
|OpenSign|AGPL-3.0|apps/OpenSignServer/cloud/customRoute は別の条件と書かれているが、その条件の文書は見つからなかった。|[公式](https://github.com/OpenSignLabs/OpenSign/blob/e0b8490506baa5b8a7c7a30a85e7dbd790e5e3be/LICENSE)|
|Synapse|AGPL-3.0|AGPL-3.0 と商用ライセンスのどちらかを選べる。|[公式](https://github.com/element-hq/synapse/blob/2c2045facfb70de89bbaf98ab8d7f46bd4e6151a/README.rst)|
|Revolt|AGPL-3.0|基本は AGPL-3.0。個別の LICENSE がある部品はその条件に従う。|[公式](https://github.com/stoatchat/stoatchat/blob/442669ac82d2e661c1c19611c4441575836be29b/LICENSE)|
|Peppermint（開発終了）|AGPL-3.0|AGPL-3.0 と「Commercial License」の両方の記述があり、どこまでが商用か公式の文面からは読み取れない。|[公式](https://github.com/Peppermint-Lab/Peppermint/blob/ba6e2179f9409db76abeb9a3007a262160e24628/license)|

## 取得できず

- Tryton（掲載：GPL-3.0）：ルートにライセンス文書が見つからない。[公式リポジトリ](https://github.com/tryton/tryton/tree/c9ff6da1a08f39fa2e0c36790ae197fc2071c36e)

## 確認の方法と限界

- 各リポジトリの既定ブランチから、ルートのライセンス文書・下位フォルダーのライセンス文書・READMEのライセンス欄を機械で集め、掲載の表記と比べた。機械が反応した製品だけ、その理由をAI（Claude）が公式文書を読んで判断した。
- 「機械判定で一致」は、ライセンスの種類が合うという意味で、範囲や版ごとの条件まで保証しない。別リポジトリの有料版、ソースコード中の表示、配布物だけの条件は対象外。
- 「反応の理由を確認」は、公式文書の冒頭とREADMEのライセンス欄を見て、本体の条件が掲載と合うと判断したもの。フォルダー名だけに反応した製品は、中のファイルまでは読んでいない。
- 要確認は、該当部分の文面を読んで判断した。いずれも法的な確認ではない。
- 訂正候補と補足候補の引用は、集めた原文に実在することを作成時に照合している。公式サイトを根拠にした LibreOffice だけは、公式ページを直接読んで確認した。
- 判断の記録は [findings.json](license-ledger-2026-12-22.findings.json)。再実行は `scripts/license-ledger.mjs`（手動のみ）。
