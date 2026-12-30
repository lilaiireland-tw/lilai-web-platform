# Issue #139：全站共用 Meta Pixel `PageView` 追蹤（Next.js、WordPress 與 Consent v3 升級）

本文件記錄 Issue #139（P1）的架構邊界、**目前設計阻礙與待決策方案**、Consent／Release Gate 基礎設施，以及供營運團隊審閱之 WordPress `/agreement/` 隱私權政策最小更新草稿。

> **重要狀態聲明**：
> 1. 本 PR **尚未啟用任何主頁面第三方 `fbevents.js` 載入，亦未新增任何全域 CSP 疊加**（`META_PAGEVIEW_TRANSPORT_APPROVED = false` 且 `NEXT_PUBLIC_META_ASSESSMENT_RELEASE` 預設 `disabled`）。
> 2. 既有 `assessment_completed` Browser 沙盒（`/assets/meta-assessment-pixel.html`）、CAPI payload、去重、Google／GA4／Ads、CRM／GAS 與 SEO／routing 皆維持原狀（P0 不在本票範圍）。
> 3. 以下隱私權政策文字為**草稿**，**尚未取得法律核准、亦尚未發布至正式 WordPress `/agreement/`**。

---

## 1. 獨立審核確認之隔離與廠商限制（待 Alex 拍板後才可接線傳輸）

經逐項核對官方 [Meta Pixel Get Started](https://developers.facebook.com/docs/meta-pixel/get-started/) 與本專案既有安全邊界，**目前不存在同時滿足「嚴格 DOM／JS／Cookie 隔離」、「真實公開 landing URL + 第一方 `_fbp`/`_fbc`」、「不新增 PageView CAPI」且「不與既有 Google 撤回 CSP 衝突」的官方 Browser 方案**。具體阻礙如下：

1. **主頁載入 `fbevents.js` 的隱私與隔離邊界（Finding 1）**：
   - 即使設定 `autoConfig=false`、`disablePushState=true` 且不傳 `userData`，主頁執行的第三方 `fbevents.js` 仍與 `/consult`、`/language-school-signup/` 表單 DOM 及 Google `window.dataLayer`（其既有成功事件可含 `user_data`）位於同一 JS context，且在 SPA 切換至不可量測路由後仍存活於該 document。
   - 既有 `/assets/meta-assessment-pixel.html` 採 `sandbox="allow-scripts"`（無 `allow-same-origin`）與 `no-referrer`，呈 opaque origin，無法讀取真實公開 landing URL 或第一方 `_fbp`/`_fbc`；依 #139 規範不得放寬該沙盒或 CSP。
2. **與既有 Google 撤回 CSP 的交互阻礙（Finding 2）**：
   - 既有 `src/lib/analytics/google-measurement.ts` 之 `stopGoogleNetwork()` 會在任一 Google 目的降權時（例如使用者從 `analytics + advertising` 改為「僅保留 `advertising`」）對整份 document 注入不含 `facebook.com`/`facebook.net` 的 `<meta http-equiv="Content-Security-Policy">`；由於瀏覽器多份 CSP 採交集疊加，該 CSP 會直接阻斷仍獲授權的主頁 Meta 連線。
   - 反之，若 Meta 撤回或 ad blocker 觸發 `loader.onerror` 時對整份 document 疊加另一份全域 CSP allowlist，也可能誤傷合法 Google 或站內其他功能。因此本 PR **已移除全域 `data-meta-withdrawal` CSP 疊加，且不重構 Google**。
3. **非同步 `fbevents.js` 佇列與路由 context 綁定限制（Finding 3）**：
   - 官方 `fbq("trackSingle", datasetId, "PageView")` 不提供覆寫 `dl`/`rl` 的官方參數；`fbevents.js` 係在非同步載入完成 flush `fbq.queue` 時讀取當下 `window.location.href`。若使用者在 SDK 尚未載入完成前由 A 頁切換至 B 頁，兩筆佇列會在 B 頁被執行，導致將 A 冒充為 B；且不可透過改寫可能含功能性 token 的 URL 來當作排除。
   - 本 PR 的 `src/lib/analytics/meta-pageview.ts` 已改為先產生不可變的安全 `MetaPageViewContext`（`pageLocation`、`pageReferrer`、`pageTitle`），遇敏感／token query 直接原樣排除（不呼叫 `replaceState` 改寫），並在 `syncMetaIdentifiers()` 拋錯時立即 `forgetMetaLanding()` + `suspendMetaAssessmentMeasurement()` + 停止當頁量測（fail-closed，Finding 4）。
4. **第一方 `_fbp`/`_fbc` 90 天固定期限與主頁 SDK 寫入風險（Finding 4）**：
   - 若將 `fbevents.js` 放入主頁，其對 `document.cookie` 具寫入權限，可能覆寫或延長本站原管理的 90 天固定期限 `_fbp`/`_fbc`；在未確認隔離傳輸方案前，不以文案宣稱可完全控制第三方 SDK Cookie 寫入行為。

### 待 Alex 決策之三個具體選項

在取得明確決策前，`META_PAGEVIEW_TRANSPORT_APPROVED` 維持 `false`（零主頁 SDK 載入、零全域 CSP 疊加）：

| 選項 | 做法摘要 | 優點 | 明確風險與前置條件 |
| --- | --- | --- | --- |
| **選項 A：核准全站主頁 `fbevents.js`（與現有 `gtag.js` 相同信任邊界）** | 明確核准在所有公開頁（含 `/consult`、`/language-school-signup/`）主頁載入官方 `fbevents.js`（`autoConfig=false`、`disablePushState=true`、單筆 pending 丟棄 stale queue），並另核准微調 Google `stopGoogleNetwork()` 使僅撤回 analytics 時不阻斷合法 Meta。 | 完整涵蓋全站公開頁 LPV 與官方 Meta Pixel 行為。 | 須由 Alex 明確書面接受主頁第三方 SDK 之 DOM/`dataLayer`/`document.cookie` 信任邊界（包含 `_fbp`/`_fbc` 可能被 SDK 重寫之限制）及微調 Google CSP 範圍。 |
| **選項 B：僅於非表單公開頁載入主頁 `fbevents.js`（排除 `/consult` 與 `/language-school-signup/`）** | 僅在首頁、活動頁（含 `/ireland-25-plus-8`、`/december-departure-2026/`）、WordPress 公開文章頁載入主頁 `fbevents.js`；`/consult` 與 `/language-school-signup/` 完全不載入主頁 Meta SDK。 | 保護表單填寫頁與 `user_data` `dataLayer` 不暴露於 Meta SDK；仍可覆蓋絕大多數廣告著陸頁 LPV。 | `/consult` 與 `/language-school-signup/` 不會有 Meta `PageView`；仍須核准非表單頁之主頁 SDK 信任邊界、Cookie 限制與 Google `110 -> 010` CSP 處理方式。 |
| **選項 C：改採 Server-Side CAPI `PageView`（須另行核准擴大範圍）** | 主頁完全不載入 `fbevents.js`，改由本站同源安全邊界將清理後 `MetaPageViewContext` 與 `_fbp`/`_fbc` 經伺服器端 CAPI 送出 `PageView`。 | 100% DOM／JS／`dataLayer` 隔離、零全域 CSP 衝突、精準綁定每頁安全 URL/referrer、完全掌控 90 天 `_fbp`/`_fbc`。 | 目前 #139 A.2 明文禁止新增 PageView CAPI；須由 Alex 明確修訂範圍並評估伺服器端流量與去重設計。 |

---

## 2. 本 PR 已交付之向後相容基礎設施（預設 `disabled`）

- **Release Gate 與 Consent Notice v3**：沿用 `NEXT_PUBLIC_META_ASSESSMENT_RELEASE`（`disabled` 預設全關、`assessment.v1` 保留既有 `notice.v2` 行為、`pageview.v1` 要求 `meta-assessment.notice.v3` 並於升級期間保留既有 90 天 `_fbp`/`_fbc` 與 `_ga`/180 天歸因歷史）。
- **唯一 Owner 與安全 Context 解析**：`src/lib/analytics/meta-pageview.ts` 提供單例 `startMetaPageViewMeasurement` 與 `resolveMetaPageViewContext`，覆蓋 Next.js 與 WordPress 共用 `CookieConsent`，具 WP 外部 `connect.facebook.net` 衝突防護、敏感／token URL 原樣排除、SPA/bfcache 去重與 `syncMetaIdentifiers()` 即時 fail-closed。
- **CAPI 與 Secret 相容**：`meta-assessment-server.ts`、`request.ts` 與 `platform-secrets.mjs` 支援 `pageview.v1`/`notice.v3` 與現行 `assessment_completed` 無縫相容（不改 payload）。

---

## 3. WordPress `/agreement/` 隱私權政策最小更新草稿（待 Alex 審閱與發布，尚未上線）

> **草稿提示**：以下條文僅為對現有 WordPress `/agreement/`「廣告量測與 Meta 資料處理」段落的**最小更新草稿**，尚未獲法律核准或正式發布；實際上線前請由 Alex 依最終核定之傳輸選項（A／B／C）審閱修訂並手動更新至 WordPress `/agreement/`（參考 [Meta Pixel Get Started](https://developers.facebook.com/docs/meta-pixel/get-started/) 與 [Ireland DPC Cookies Guidance](https://www.dataprotection.ie/en/dpc-guidance/guidance-cookies-and-other-tracking-technologies)）。

> **廣告量測與 Meta 資料處理（草稿）**
>
> 本站在您明確同意「廣告量測」、確認包含全站公開頁面瀏覽之新版 Cookie 告知（`meta-assessment.notice.v3`），且正式啟用本項量測後，使用 Google Ads、Meta Pixel 與 Meta Conversions API 衡量廣告成效、進行廣告點擊與公開著陸頁瀏覽（Landing Page View）歸因、轉換配對及廣告成效優化。「網站分析」及「個人化廣告」仍是獨立用途；同意廣告量測不會自動開啟個人化廣告或再行銷受眾。必要服務及您另行選擇的 Email 行銷不以廣告量測同意為條件。
>
> Meta 的資料接收者為 Meta 平台（Meta Platforms Ireland Limited／Meta Platforms, Inc.，具體角色與適用條款依您所在地及 Meta 服務條款而定）及其依政策參與處理的服務提供者。本站僅向既有 Meta 資料集（`1479187930273929`）傳送以下兩類事件，不新增 `ViewContent`、`Lead`、其他表單或按鈕點擊事件，亦不建立再行銷受眾：
>
> 1. **公開頁面瀏覽事件（`PageView`）**：於 `lilaiireland.com` 經核准且可量測之公開頁面，在取得有效同意後向 Meta 傳送標準 `PageView` 事件、去除原始 `fbclid` 與未知／敏感查詢參數及未驗證片段後之安全公開頁面網址、符合安全規則的來源網址（referrer）、公開頁面標題、第一方識別碼 `_fbp`／`_fbc`（若存在且未逾 90 天），以及連線所揭露之 IP 位址、User-Agent、瀏覽器／作業系統與裝置技術資訊及事件時間（並可能依瀏覽器設定涉及第三方識別資訊）。後台、API、登入／會員帳戶、購物車、結帳、付款、退訂、預覽或帶私密權杖之頁面不進行量測。
> 2. **免費出發評估首次成功完成事件（`assessment_completed`）**：維持既有瀏覽器端沙盒 Pixel 與伺服器端 Conversions API，於免費評估首次有效收件時傳送事件名稱、提交 UUID 去重 Event ID、事件時間、`website` 來源類型、固定評估頁網址 `https://lilaiireland.com/consult`、User-Agent、訪客連線 IP 位址及有效之第一方 `_fbp`／`_fbc`。
>
> **明確不主動提供的資料**：本站不主動將您的姓名、Email、電話（含雜湊值）、LINE／IG 帳號、問卷答案、自由填寫文字、CRM Job ID、表單欄位內容、原始 `fbclid` 或任意未知／敏感網址參數傳送給 Meta。
>
> **保存期限與跨境處理**：本站管理的 Meta 第一方識別碼（`_fbp`、`_fbc`）自建立起目標最長保存 90 天，一般瀏覽或同意續期不主動延長期限（僅新的真實廣告點擊於有效同意下可更新 `_fbc`），並可於本站 WordPress、免費評估及語校報名公開頁間沿用。本站 Cookie 偏好、新版告知確認及合法來源接觸歷史最長保存 180 天；既有 Google Client ID 與 90 天 Google Click ID 規則不變。上述為本站保存期限，不代表第三方於同日刪除；第三方保存與跨境處理（含歐洲經濟區相關保障機制）請參閱 [Meta 隱私政策](https://www.facebook.com/privacy/policy/)、[Meta Cookie 政策](https://www.facebook.com/privacy/policies/cookies/) 及 [Meta 歐盟資料傳輸附加條款](https://www.facebook.com/legal/EU_data_transfer_addendum)。
>
> **拒絕與隨時撤回**：未選擇、僅同意網站分析、拒絕非必要 Cookie、僅持有舊版告知同意（`meta-assessment.notice.v2`）或瀏覽器無法儲存偏好時，本站不會送出 `PageView`（亦不以 CAPI 或無 Cookie 請求繞過）。您可隨時透過頁尾「Cookie 設定」撤回廣告量測；撤回後本站停止新的 Meta 傳輸並清除本站管理的 `lilai_meta_assessment`、`_fbp` 與 `_fbc`（跨分頁同步）。已送至 Meta 的資料不會因修改本站 Cookie 自動刪除，您可依 Meta 政策行使相關權利；拒絕或撤回不影響免費評估報告、諮詢、報名服務及您的獨立 Email 行銷選擇。

---

## 4. 發布、回滾與核准後人工驗收清單

- **前置關卡**：本 PR 維持 Draft，須先由 Alex 拍板第 1 節傳輸選項（A／B／C），完成對應實作與獨立 Code Review，並發布 WordPress `/agreement/` 新版政策後，才可於受保護 `Production Deploy` 啟用 `pageview.v1`。
- **回滾注意事項**：
  - **相容回滾（`pageview.v1` → `assessment.v1` 或 `disabled`）**：立即停用 `PageView`，不影響 Google v3、CRM v2、`_ga`、180 天歸因歷史與既有 `assessment_completed`。
  - **不相容回滾**：沿用 `docs/meta-assessment-119.md` SOP，停用 Meta 並於重新啟用前遞增 Meta Notice 版號（`v3` → `v4`）。
- **核准並接線傳輸後之最小人工驗收清單（目前未執行、不發真實轉換）**：
  - 未同意／僅分析（`100`）／拒絕（`000`）／舊版 `notice.v2`／撤回後／儲存失敗：0 筆 Meta `PageView`。
  - 新版 `notice.v3` 同意後：依核定範圍於公開頁載入各 1 筆 `PageView`；驗證 SPA 切換、Back/Forward、reload、跨頁計數與同頁重開設定不重送。
  - Meta Test Events／Pixel Helper／Network payload 實測：`dl` 為清理後真實公開頁面 URL（非 `/assets/meta-assessment-pixel.html`）、無原始 `fbclid`、無敏感參數、無個資與表單欄位，且確認 Google `110 -> 010` 降權與 ad blocker 情境皆無互相干擾。
