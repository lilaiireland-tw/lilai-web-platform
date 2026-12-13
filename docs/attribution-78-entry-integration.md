# WordPress／Signup：統一發布接入

> #120 新版 Cloudflare-hosted 接線與完整 WPCode HTML 見 [WordPress Unified Tracking Runbook](wordpress-unified-tracking-120.md)。本 PR 實作將同 build JS／CSS 納入 Platform assets，取代下方歷史的手動 WordPress 資產上傳方式；尚未正式部署或安裝。Next／Signup 維持原生 React，Meta disabled。舊 frame 與舊版本操作不能作為本次安裝指令。

> Latest #106 operating decision: Google scope v3 requires renewed consent and
> reviewed `NEXT_PUBLIC_GOOGLE_CONSENT_RELEASE=google.v3` in addition to the
> unchanged CRM v2.1 marker. See [the policy/migration review packet](google-consent-v3-review.md).
> Earlier v2/iframe/off-by-default feature instructions below are historical and
> do not authorize the expanded Google purposes. Do not deploy from them alone.

> Issue #106 candidate supersedes the iframe runtime and its HTML asset contract.
> Use [the #106 architecture, blockers and acceptance runbook](google-tag-106.md).
> Current shared-entry builds contain JS/CSS/manifest only; old frame hashes below
> are historical rollback evidence, not required new-build assets. No release is
> approved until the #106 privacy and real Google acceptance gates pass.

本候選未上傳、未部署、未修改正式 WordPress／routing／Worker。已核准參數固定為 Cookie v2／180 天、browser touch 180 天、raw Click ID 90 天及 First／Last Tagged／History。完整契約、受控啟用 marker、GAS／bundle hash、migration 交接見 [#79](submission-attribution-79.md)。政策選項不再待定；實際公開政策、處理依據、第三方與發布授權證據仍須 #67 留存。

## 本地產生同一份 JS／CSS

```powershell
npm ci
# 僅產生最終啟用候選，不表示已取得正式發布證據或部署授權。
$env:NEXT_PUBLIC_ATTRIBUTION_RELEASE='agreement-reference.v2.1'
$env:NEXT_PUBLIC_GA4_MEASUREMENT_ID='G-06M3GS0WS0'
npx tsx scripts/build-attribution-entry.ts
Get-FileHash .next/attribution-entry/attribution-entry.js -Algorithm SHA256
Get-FileHash .next/attribution-entry/attribution-entry.css -Algorithm SHA256
```

輸出在 ignored `.next/attribution-entry/`，含 JS／CSS／`google-measurement.html` 及 manifest。缺少／錯誤 marker 的產物不擷取來源，不需上線後改 source。既有 esbuild（tsx 依賴）直接 bundle 同一 attribution.ts、consent.ts、CookieConsent.tsx 和 React；CSS 使用同一 module 與 canonical tokens。不新增套件、不手抄算法。#80 最終候選的三個 hash 記於 [Basic Mode runbook](google-basic-consent-80.md)；WP／Signup／Next 不得混用不同契約。

## WordPress（#67 核准後，由 Alex 操作）

1. 備份現有 snippet／主題、列出 CMP、GTM／Google tags、YouTube 等第三方及載入順序。在既有受控環境驗證，不另建 Worker。
2. 透過既有 WordPress 靜態資產機制放入最終 JS／CSS，記錄真實 URL、commit／hash／時間。此 repo 不猜正式資產 URL、不加 route。
3. #80 的 **Google Basic Consent Mode** 候選由共用 entry 管理：default denied 在所有 Google tag 前；未授權不得載入相應 tag／送量測請求；撤回停止相應量測。不得保留獨立的 Google／GTM sender。詳見 [Basic Mode runbook](google-basic-consent-80.md)。同時把生成的 `google-measurement.html` 透過現有靜態資產機制提供於同源 `/assets/google-measurement.html`，其內容須與 manifest hash 相符，不得 redirect 到 CMS HTML／登入頁。Next 已包含同一 public 檔；WP 的實際 routing owner／CSP／資產發布由 #67 核對，#80 不修改 routing。缺檔／錯版時 fail closed，不得另加無條件 tag 補救。
4. head 使用核准 CSS 的 stylesheet，body 結束前以 type=module 載入核准 JS，一次即可。若已有 CMP，協調單一偏好 UI／版本／cookie writer，避免雙 banner；舊 CMP 同意不可翻成新用途同意。
5. 確認 CSP／快取沿用既有保護，清除舊資產快取、只載一份程式。頂層 landing、文章、分類及其他 WP 到達頁均須涵蓋。HTTPS／host 與表單一致；不同 origin 的 localStorage 不互通。

entry 掛載 #lilai-shared-consent 與同一 CookieConsent 並呼叫 startAttributionCapture()，已有容器不重複安裝。純安裝不遷移 v1 或產生 v2 同意；有效偏好存在或成功儲存後，整個浮動 UI（含 positioner）不渲染。重新開啟時讀取現有偏好。頁尾設定入口呼叫 `window.dispatchEvent(new Event('lilai:consent-open'))`，不另寫 cookie。Google tag/config 由 #80 同一 owner 管理：相應 v2 授權後才載入；不得保留獨立 Google／GTM sender。

### #96 頁尾入口（與 #67 同次上線操作）

Next 與整合 Signup 使用共用 Footer 的「Cookie 設定」按鈕；只在同意 runtime 啟用的 production layout 顯示。WordPress 必須在既有頁尾政策區、隱私權政策旁安裝非浮動入口，覆蓋所有載入 entry 的模板。由網站維護者編輯真實頁尾，不猜 live selector、不由本 PR 修改正式 WordPress：

```html
<button type="button" onclick="window.dispatchEvent(new Event('lilai:consent-open'))">Cookie 設定</button>
```

沿用頁尾字型／顏色與既有 focus-visible 樣式，保留原生按鈕的 Tab、Enter／Space 操作；不可設成 fixed／sticky 或移除鍵盤外框。開啟後焦點進入共用面板，儲存成功後回到入口。不要另裝 CMP、cookie writer 或 Google sender。儲存若被瀏覽器阻擋，面板會留下並提示未成功儲存。

此入口與本次修改產生的 JS／CSS／google-measurement.html／manifest 必須在 #67 使用**實際發布的同一 build**一起交接、記錄 hash 並清快取。不要沿用 #80 舊候選 hash、混用資產或為本修補先部署第二份 WP entry。新版 entry 移除浮動入口，**未確認新頁尾入口可用不得切換資產**，避免既有用戶失去管理／撤回入口。發布前在 WP landing／文章／分類，以及 Next／Signup，以 1440px、390px 驗證三種儲存、刷新／跨頁／回訪無浮動 UI、頁尾鍵盤重開／讀取／撤回、無 overflow 與 console／hydration 問題；#67 真實環境驗收仍獨立保留。

## 最終 Signup 與舊 build 的界線

最終依既定整合計畫由本平台 `/language-school-signup/` 使用共用 Root Layout、相同 tracker 與兩 intent 送件接點，不再要求舊獨立 repo 先發中間版本。新 API／原 D1 Backend 一起承接，0003＋0004／runtime marker 按 #84／#67 受控處理；不在本票部署或改正式設定。

前輪核對的獨立 vinext repo `lilaiireland-tw/language-school-signup-page` main `8b47338f89834805d2197f1cf3607c49f10b6c71` 仍是相容測試的來源基準，並非已接入新 tracker。#79 已對它的真實 API／repository／Queue 做本地升級相容驗證，不代表已驗明當前線上版本。#67 必須核對最終 routing owner、實際 JS／CSS 及 Backend 身份；若仍看到舊 vinext 資產，停止發布核對，不能以本平台 mock PASS 代替。

## 統一驗收與回復

- 留存 WP／Signup 安裝版本、hash、script network／console；確認 v1 不取得新增授權、v2 必須明確選擇、不強制／不綁 Email opt-in。
- 用合成資料觀測 Google→Dcard→Instagram→LINE→無標記回訪，再提交評估／Signup 兩 intent：First／Last／History 及原 UTC 均保留；不同活動各自成筆，scalars 僅投影 Last，重整／返回不重播。
- 測拒絕、僅分析、僅廣告、兩者同意、撤回、180／90 天到期、blocked storage；清除／撤回不復活舊來源，同 submission 重試只可刪除失效值，不換入後來的新 touch。
- 核對 Google Basic Mode 與既有 tag 無旁路、手機／桌面／Safari／LINE、focus-visible／鍵盤／overlay／overflow、無 console/hydration errors。成功表單只用已核准的隔離端點與合成資料，不提交正式客戶資料、不發真實轉換。
- 回復先停用 release marker、回復成對的既有 Worker／GAS／snippet 備份，保留 denied defaults／原安全措施，不恢復未授權追蹤；不改寫 cookie／後端同意證據、不回退 additive schema。DB 回復需另核准並處理備份後新資料。

本地 mock 可驗證跨文件、真實 bundle 的共用 UI 與兩套表單；不能證明以上正式步驟成功。#67 更新實際證據後，再經人工核准統一合併 main 並發布；不自行發布任何中間版本。
