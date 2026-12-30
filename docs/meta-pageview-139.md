# Issue #139：全站共用 Meta Pixel `PageView` 追蹤（Next.js、WordPress 與 Consent v3 升級）

本文件記錄 Issue #139（P1）的架構邊界、安全風險揭露、Consent／Release Gate 設計，以及供營運團隊審閱之 WordPress `/agreement/` 隱私權政策最小更新草稿。

> **重要狀態聲明**：本 PR 採向後相容 release gate（`NEXT_PUBLIC_META_ASSESSMENT_RELEASE` 預設 `disabled`；現行 `assessment.v1` 維持既有評估完成量測不變；新版 `PageView` 僅於明確啟用 `pageview.v1` 後才生效）。以下隱私權政策文字為**草稿**，**尚未取得法律核准、亦尚未發布至正式 WordPress `/agreement/`**；正式啟用 `pageview.v1` 前，須由 Alex 完成審閱與政策發布，並確認 Next.js、Signup 與 WordPress 共用 tracking bundle 同步就緒。

---

## 1. 隔離架構評估與官方方案風險揭露

- **為何既有 `assessment_completed` 沙盒 iframe（`/assets/meta-assessment-pixel.html`）無法直接提供全站 `PageView` 真實著陸頁 context**：
  - 既有沙盒 iframe 採用 `sandbox="allow-scripts"`（刻意不加 `allow-same-origin`）與 `referrerpolicy="no-referrer"`，呈現 opaque origin（`null`）。
  - 在該隔離下，Meta SDK 無法讀取 `window.top.location.href`（只能回報固定 iframe URL `/assets/meta-assessment-pixel.html`）且無法讀取第一方 `lilaiireland.com` `_fbp`／`_fbc` Cookie；若為通過而放寬既有沙盒（加入 `allow-same-origin`）或弱化既有 CSP，將同時違反 Issue #139 硬性限制且實質上不提供 DOM 隔離。
  - 因此本 PR **完全不修改 `/assets/meta-assessment-pixel.html`、既有 `assessment_completed` Browser/CAPI payload、去重 ID 或 P0 範圍**。
- **採行之最小官方支援方案（對齊 [Meta Pixel Get Started](https://developers.facebook.com/docs/meta-pixel/get-started/) 與既有 Google 主頁模式 `google-measurement.ts`）**：
  - 於獨立模組 `src/lib/analytics/meta-pageview.ts` 實作全站單一 owner `startMetaPageViewMeasurement(productionDeployment)`，掛載於共用 `CookieConsent`（同時覆蓋 Next.js App Router 與 WordPress `src/integrations/attribution-entry.tsx`）。
  - 僅在正式站 `lilaiireland.com`、`NEXT_PUBLIC_META_ASSESSMENT_RELEASE === "pageview.v1"`、有效 `advertising` 同意且持有新版告知收據 `meta-assessment.notice.v3` 後，才在主頁面載入官方 `https://connect.facebook.net/en_US/fbevents.js`。
  - **風險控管與緩解**：
    1. **停用自動蒐集與自動事件**：初始化前設定 `fbq.disablePushState = true`、`fbq("set", "autoConfig", false, "1479187930273929")`、呼叫 `fbq("init", "1479187930273929")` 不傳任何 `userData`，且僅發送 `fbq("trackSingle", "1479187930273929", "PageView")`。
    2. **安全公開頁面 context 與 URL／Referrer 清理**：重用 `google-measurement.ts` 之 `safeDocumentReferrer`、`googlePageContext`、`preparedGoogleUrl` 與 `prepareGoogleUrl`；先以 `captureMetaLanding()` 暫存合法 `fbclid` 並由網址剝除，再確保 90 天固定期限 `_fbp`／`_fbc` 就緒；Next.js 公開頁於載入前清理未知／敏感 query 與未驗證 fragment（不因單一未知 query 丟失流量），WordPress 端不改寫功能性 URL 並排除 WooCommerce、後台、API、登入／帳戶、購物車、結帳、付款、退訂、預覽與帶 token 頁面。
    3. **SPA 導覽去重與競態防護**：依清理後 canonical `page_location` 去重（同頁 re-render、Strict Mode、Cookie 設定重開、頁內 `#anchor` 皆不重送；未同意前瀏覽不補送，首次同意只量測當前頁；bfcache `pageshow.persisted` 與 SPA 路由切換各計 1 筆）。若 `fbevents.js` 尚未載入完成即切入不可量測路由，自動清除佇列中待發 `PageView`。
    4. **撤回與載入失敗阻斷**：撤回廣告同意或儲存失敗時，立即執行 `fbq("consent", "revoke")`、清空 `fbq.queue`、清除 `lilai_meta_assessment`／`_fbp`／`_fbc`（跨分頁同步）並注入 `data-meta-withdrawal` CSP 阻斷 `facebook.com`／`facebook.net`，同時保留仍有效授權的 Google Analytics、Turnstile、CMS 圖片與 YouTube。
    5. **殘餘主頁第三方腳本信任邊界**：主頁面載入 `fbevents.js` 與既有主頁 `gtag.js` 具相同第三方腳本信任邊界（包含無法撤回已送出至 Meta 的歷史網路請求）。本變更預設關閉（`disabled`），待 ChatGPT 獨立 Code Review 與 Alex 核准後才可評估啟用。

---

## 2. WordPress `/agreement/` 隱私權政策最小更新草稿（待 Alex 審閱與發布，尚未上線）

> **草稿提示**：以下條文僅為對現有 WordPress `/agreement/`「廣告量測與 Meta 資料處理」段落的**最小更新草稿**，尚未獲法律核准或正式發布；實際上線前請由 Alex 審閱並手動更新至 WordPress `/agreement/`（參考 [Meta Pixel Get Started](https://developers.facebook.com/docs/meta-pixel/get-started/) 與 [Ireland DPC Cookies Guidance](https://www.dataprotection.ie/en/dpc-guidance/guidance-cookies-and-other-tracking-technologies)）。

> **廣告量測與 Meta 資料處理（草稿）**
>
> 本站在您明確同意「廣告量測」、確認包含全站公開頁面瀏覽之新版 Cookie 告知（`meta-assessment.notice.v3`），且正式啟用本項量測後，使用 Google Ads、Meta Pixel 與 Meta Conversions API 衡量廣告成效、進行廣告點擊與公開著陸頁瀏覽（Landing Page View）歸因、轉換配對及廣告成效優化。「網站分析」及「個人化廣告」仍是獨立用途；同意廣告量測不會自動開啟個人化廣告或再行銷受眾。必要服務及您另行選擇的 Email 行銷不以廣告量測同意為條件。
>
> Meta 的資料接收者為 Meta 平台（Meta Platforms Ireland Limited／Meta Platforms, Inc.，具體角色與適用條款依您所在地及 Meta 服務條款而定）及其依政策參與處理的服務提供者。本站僅向既有 Meta 資料集（`1479187930273929`）傳送以下兩類事件，不新增 PageView 伺服器端 Conversions API、`ViewContent`、`Lead`、其他表單或按鈕點擊事件，亦不建立再行銷受眾：
>
> 1. **公開頁面瀏覽事件（瀏覽器端 `PageView`）**：於 `lilaiireland.com` 可量測之公開頁面（含官網首頁、活動與專案介紹頁、WordPress 公開頁面／文章／分類與列表頁、免費出發評估頁及語校報名公開頁），在取得有效同意後於主頁面載入 Meta 官方 Pixel SDK（停用自動設定 `autoConfig`、Automatic Advanced Matching 及未受控自動事件），傳送標準 `PageView` 事件、去除原始 `fbclid` 與未知／敏感查詢參數及未驗證片段後之安全公開頁面網址、符合安全規則的來源網址（referrer）、公開頁面標題、第一方識別碼 `_fbp`／`_fbc`（若存在且未逾 90 天），以及瀏覽器直接連線所揭露之 IP 位址、User-Agent、瀏覽器／作業系統與裝置技術資訊及事件時間（並可能依瀏覽器設定涉及第三方識別資訊）。後台、API、登入／會員帳戶、購物車、結帳、付款、退訂、預覽或帶私密權杖之頁面不進行量測。
> 2. **免費出發評估首次成功完成事件（`assessment_completed`）**：維持既有瀏覽器端沙盒 Pixel 與伺服器端 Conversions API，於免費評估首次有效收件時傳送事件名稱、提交 UUID 去重 Event ID、事件時間、`website` 來源類型、固定評估頁網址 `https://lilaiireland.com/consult`、User-Agent、訪客連線 IP 位址及有效之第一方 `_fbp`／`_fbc`。
>
> **明確不主動提供的資料**：本站不主動將您的姓名、Email、電話（含雜湊值）、LINE／IG 帳號、問卷答案、自由填寫文字、CRM Job ID、表單欄位內容、原始 `fbclid` 或任意未知／敏感網址參數傳送給 Meta。
>
> **保存期限與跨境處理**：本站管理的 Meta 第一方識別碼（`_fbp`、`_fbc`）自建立起固定最長保存 90 天，一般瀏覽或同意續期不會重設或延長期限（僅新的真實廣告點擊於有效同意下可更新 `_fbc`），並可於本站 WordPress、免費評估及語校報名公開頁間沿用。本站 Cookie 偏好、新版告知確認及合法來源接觸歷史最長保存 180 天；既有 Google Client ID 與 90 天 Google Click ID 規則不變。上述為本站保存期限，不代表第三方於同日刪除；第三方保存與跨境處理（含歐洲經濟區相關保障機制）請參閱 [Meta 隱私政策](https://www.facebook.com/privacy/policy/)、[Meta Cookie 政策](https://www.facebook.com/privacy/policies/cookies/) 及 [Meta 歐盟資料傳輸附加條款](https://www.facebook.com/legal/EU_data_transfer_addendum)。
>
> **拒絕與隨時撤回**：未選擇、僅同意網站分析、拒絕非必要 Cookie、僅持有舊版告知同意（`meta-assessment.notice.v2`）或瀏覽器無法儲存偏好時，本站不會載入 `PageView` Pixel 或送出 `PageView`（亦不以 CAPI 或無 Cookie 請求繞過）。您可隨時透過頁尾「Cookie 設定」撤回廣告量測；撤回後本站停止新的 Meta 傳輸、撤回當頁 SDK 同意並阻斷後續連線、清除本站管理的 `lilai_meta_assessment`、`_fbp` 與 `_fbc`（跨分頁同步）。已送至 Meta 的資料不會因修改本站 Cookie 自動刪除，您可依 Meta 政策行使相關權利；拒絕或撤回不影響免費評估報告、諮詢、報名服務及您的獨立 Email 行銷選擇。

---

## 3. 發布、回滾與人工驗收清單（核准後執行）

- **發布順序**：
  1. GitHub Actions CI 通過 → ChatGPT 獨立 Code Review → Alex 核准合併 `develop` → Staging 驗證。
  2. Alex 審閱並正式發布 WordPress `/agreement/` 新版隱私權政策。
  3. 同步確認受保護 `production` 環境變數 `NEXT_PUBLIC_META_ASSESSMENT_RELEASE=pageview.v1` 與 `META_ASSESSMENT_ACCESS_TOKEN` Secret 就緒，執行 `main` Production Deploy（確保 Next.js、Signup 與 WordPress 共用 `/assets/tracking/attribution-entry.js` 為同一 build 與同一 release marker）。
- **回滾注意事項**：
  - **相容回滾（`pageview.v1` → `assessment.v1` 或 `disabled`）**：立即停用全站 `PageView`，不影響 Google v3、CRM v2、`_ga`、180 天歸因歷史與既有 `assessment_completed`。
  - **不相容回滾（退回不具新版撤回觀測之舊版 bundle）**：須沿用 `docs/meta-assessment-119.md` SOP，停用 Meta 並於重新啟用前遞增 Meta Notice 版號（如 `v3` → `v4`），防止未觀測撤回窗口造成授權復活。
- **核准後最小人工驗收項目（目前不發真實轉換）**：
  - 未同意／僅分析（`100`）／拒絕（`000`）／舊版 `notice.v2`／撤回後：0 筆 Meta `PageView`，無 `connect.facebook.net` 或 `facebook.com/tr` 請求。
  - 新版 `notice.v3` 同意後：公開 Next 首頁、活動頁（含 `/ireland-25-plus-8`）、WordPress 公開文章頁、`/consult`、`/language-school-signup/` 各載入 1 筆 `PageView`；Next SPA 切換與 Back/Forward 各計 1 筆；reload 計新 1 筆；重開 Cookie 設定儲存／頁內 `#anchor` 跳轉不重送。
  - 檢查 Meta Test Events／Pixel Helper／Network payload：`dl` 為清理後真實公開頁面 URL（非 `/assets/meta-assessment-pixel.html`），無原始 `fbclid`、無敏感參數、無聯絡個資與表單欄位；`autoConfig` 關閉。
  - 確認既有 GA4 `page_view`、Google Ads、`assessment_completed` ACK／Browser／CAPI 配對與 WordPress 共用 bundle 皆維持正常。
