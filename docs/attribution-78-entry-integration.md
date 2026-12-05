# WordPress／獨立 Signup：Alex 手動接入

本候選**未上傳、未部署、未修改正式 WordPress／routing／Worker**。新增逐筆來源功能在原始碼停用；政策、版本、期限及 #79/#80 門檻見 [#78 交接](attribution-78.md)。不能先安裝中間版本就宣稱已可正式追蹤。

## 本地產生同一份 JS／CSS

```powershell
npm ci
npx tsx scripts/build-attribution-entry.ts
Get-FileHash .next/attribution-entry/attribution-entry.js -Algorithm SHA256
Get-FileHash .next/attribution-entry/attribution-entry.css -Algorithm SHA256
```

輸出在 ignored `.next/attribution-entry/`，無部署動作。使用已安裝 esbuild（tsx 依賴），不新增套件。JS 直接 bundle 此 repo attribution.ts、consent.ts、CookieConsent.tsx 和 React；CSS 使用同一 module 與 canonical tokens。不是複製手寫 tracker。更新須重新 build 並核對 commit／兩個 hash，WP、Signup、Next 不得使用不同契約。

## WordPress（先受控測試，由 Alex 操作）

1. 備份現有 snippet／主題、列出 CMP、GTM／Google tags、YouTube 等第三方及順序；先在可受控驗證的既有環境測試，不另建 Worker。
2. 核准後透過**既有 WordPress 靜態資產機制**放入兩個產物，記錄實際 URL、commit／hash／時間。此 repo 不猜資產 URL、不加 route。下方 APPROVED_*_ASSET_URL 須換成實際核准 URL。
3. 頁首在任何 Google tag／GTM 前設定 denied defaults。與 tag owner 合併，只留一個 default／config 管理者，不能在已送事件後才補 default。候選不載入額外 Google tag。

```html
<script>
window.dataLayer = window.dataLayer || [];
window.gtag = window.gtag || function(){window.dataLayer.push(arguments);};
window.gtag('consent', 'default', {
  analytics_storage: 'denied', ad_storage: 'denied',
  ad_user_data: 'denied', ad_personalization: 'denied', wait_for_update: 500
});
</script>
<link rel="stylesheet" href="APPROVED_CSS_ASSET_URL">
```

4. body 結束前載入一次（type=module 不阻塞解析）。若既有 CMP，協調使用同一份偏好 UI／版本，避免雙 banner／競爭寫 cookie；舊 CMP 同意不可自動翻成新增用途同意。

```html
<script type="module" src="APPROVED_JS_ASSET_URL"></script>
```

程式掛載 #lilai-shared-consent 與同一 CookieConsent，呼叫 startAttributionCapture()；容器已存在則不重複安裝。已有 gtag 時用共用 reader／toGoogleConsent 同步原本用途，不建立新 tag/config。純安裝不遷移 v1 或產生 v2 同意。設定按鈕常駐；政策連結也可呼叫 `window.dispatchEvent(new Event('lilai:consent-open'))` 開啟相同設定。

5. CSP／快取按既有環境核對，不降低防護；清除舊資產快取、確認只有一份程式。頂層 landing、文章、分類及其他既有 WP 到達頁都須涵蓋首次帶 UTM。HTTPS／host 必須與表單一致；不同 origin 的 localStorage 不互通。

## 獨立 Signup 既有 build 接點

正式 `/language-school-signup/` 屬另一 repo `lilaiireland-tw/language-school-signup-page` 的 vinext build，不使用此 repo Root Layout。已核對 main `8b47338f89834805d2197f1cf3607c49f10b6c71` 的 app/layout.tsx／package；本輪未在該 repo 開 PR、修改或部署。

由 Alex／該 repo 維護者在**既有 app/layout.tsx** 引入上述相同 JS/CSS（或將相同共用 source 帶入既有 build），不要只抄 tracker 演算法。該 layout 現有 head 直接載 Google tag；須把 denied defaults 排在其前，既有 js/config 與 conversion labels 保留且不重複新增。頁尾使用相同 entry，現有 form／API／Worker／D1 照舊。

尚需 #79 的送件接點：獨立 Signup 不可繼續把當頁 query 無條件放入 payload。該 build 須使用同一 getAttributionTracker().snapshot()／legacySignupAttribution()，並同步新陣列保存及撤回處理；不能將本 repo React 表單 PASS 推論為另一 build 已修改。這是現有入口的人工交接缺口，不能在本 PR 假稱已完成正式接入。

## 核准後驗收與回復

- #67 留存 WP／Signup 安裝版本、hash、script network／console；確認 v1 不取得新增授權、v2 要重新選擇、不強制／不綁 Email opt-in。
- 首次帶合成 UTM／Click ID 的 WP 文章→站內其他頁→評估／Signup 兩 intent：原 landing／時間保留，新活動整組覆蓋，重整／返回不重播。
- 拒絕、只分析、只廣告、兩者同意、撤回、到期、blocked storage；撤回清 store／快照、重授權不復活舊來源。Google defaults 在 tag 前，舊 tag 不旁路 Cookie 設定。
- 手機／桌面／Safari／LINE、focus-visible／鍵盤、overlay／overflow、無 console/hydration errors。成功表單只用已核准隔離資料與端點，**不提交正式客戶資料、不發真實轉換**。
- 撤下候選時回復已備份 snippet，保留 denied defaults／原安全措施，不自動恢復未授權追蹤；不改寫 cookie／後端同意證據。

本地 mock 已測 WP 首次到達與跨文件，以及真實 bundle 的共用 Cookie UI；它們不能證明正式人工步驟成功。正式安裝及驗收狀態由 Alex 在 #67 更新。
