# Issue #139：全站共用 Meta CAPI `PageView` 追蹤（方案 C：Next.js、WordPress 與 Consent v3 升級）

本文件記錄 Alex 核准之 **方案 C（全站公開頁面 Consent-gated Server-Side Meta CAPI `PageView`）** 的架構邊界、安全與防濫用檢核、誠實限制揭露，以及供營運團隊審閱之 WordPress `/agreement/` 隱私權政策最小更新草稿。

> **重要狀態聲明**：
> 1. 本 PR 採向後相容 release gate（`NEXT_PUBLIC_META_ASSESSMENT_RELEASE` 預設 `disabled`；現行 `assessment.v1` 維持既有 `notice.v2` 與純 `assessment_completed` 行為不變；`PageView` 僅於明確核准並啟用 `pageview.v1` 後生效）。
> 2. **零全站主頁 `fbevents.js`、零 Browser `PageView`、零新增全域 CSP 疊加**；既有 `assessment_completed` Browser 沙盒（`/assets/meta-assessment-pixel.html`）、CAPI payload、去重、Google／GA4／Ads、CRM／GAS 與原路由／SEO 維持不變（P0 不在本票範圍）。
> 3. 以下隱私權政策文字為**草稿**，**尚未取得法律核准、亦尚未發布至正式 WordPress `/agreement/`**。
> 4. **LPV 驗收限制聲明**：Server-only CAPI `PageView` 能否完整反映在 Meta Ads Manager Landing Page Views 指標，須於核准上線後以真實 Meta Test Events 與 Ads Manager LPV 報表實測核對；不得將合成測試或 CAPI `events_received: 1` 視為 LPV 已驗證。

---

## 1. 方案 C 架構與安全邊界

1. **全站唯一 Owner（Next.js / Signup / WordPress 共用）**：
   - `src/lib/analytics/meta-pageview.ts`（`startMetaPageViewMeasurement`）由共用 `CookieConsent.tsx` 統一啟動，自動涵蓋 Next.js App Router（首頁、活動頁、`/ireland-25-plus-8`、`/december-departure-2026/`、`/consult`、`/language-school-signup/` 及未來新增公開頁）與 WordPress 共用資產（`src/integrations/attribution-entry.tsx`）。
   - 具 `window.__lilaiMetaPageViewStarted` document 生命週期單例鎖與 WordPress 外部 `connect.facebook.net`／`window.fbq` 衝突防護；主頁面完全不載入 `fbevents.js`，不接觸表單 DOM 或 Google `window.dataLayer`，亦不與既有 Google withdrawal CSP 互相干擾。
2. **Client → 同源 Platform Endpoint（`POST /api/meta/pageview`）**：
   - 僅於正式站 `lilaiireland.com`、`pageview.v1` release、有效 `advertising` 同意且持有 `meta-assessment.notice.v3` 下，對已驗證公開頁產生獨立 `crypto.randomUUID()` `eventId`（絕不使用 assessment submission UUID）與清理後 `pageLocation`，以同源 `fetch("/api/meta/pageview", { method: "POST", credentials: "same-origin", cache: "no-store", keepalive: true })` 送出僅含 `{ eventId, pageLocation }` 的最小 JSON（附 `X-Meta-PageView-Request: 1` 與 `X-Meta-Assessment-Notice: meta-assessment.notice.v3`）。
   - 依 canonical `pageLocation` 去重：React re-render、hydration、Strict Mode、同頁重開 Cookie 設定、頁內 `#anchor` 皆不重送；未同意／拒絕前不補送歷史，首次同意只量測當前頁；SPA 切換、Back/Forward、bfcache `pageshow.persisted` 與真正 reload 各產生新的 View ID。
   - Next.js 首次載入與 SPA 導覽由 Meta 保留 Google 清理前的網址判斷。當次導覽帶權杖或敏感參數時，排除標記隨該瀏覽歷史項目保存，返回或前進到已清理的網址仍不量測。標記只含清理後的路徑。WordPress 公開頁的未知參數只從 Meta payload 移除，原有功能網址保持原樣。
   - 有效 `notice.v2` 繼續授權既有 `assessment_completed` 識別碼生命週期。`PageView` 由 `notice.v3` 獨立授權。
   - `syncMetaIdentifiers()` 拋錯時立即 `forgetMetaLanding()` + `suspendMetaAssessmentMeasurement()` + `teardown()`（即時 fail-closed，不重送）。不自動 retry，任何網路或端點失敗皆靜默吞下、絕不影響瀏覽或表單送出。
3. **同源路由與伺服器端請求檢核**
   - `cloudflare/production-routing-policy.ts` 僅將精確路徑 `/api/meta/pageview` 註冊至 `"platform"`（`/api/meta/pageview/`、`/api/meta/*` 仍維持原 fallback）。
   - `src/lib/analytics/meta-pageview-server.ts` 與 `src/app/api/meta/pageview/route.ts` 於伺服器端重新驗證：
     - `POST` method、正式 origin `https://lilaiireland.com`、`Origin` 與 `Sec-Fetch-Site`（僅允許 `same-origin` 或未提供，拒絕 `cross-site`）、`Content-Type: application/json`、`X-Meta-PageView-Request: 1`、`X-Meta-Assessment-Notice: meta-assessment.notice.v3`、2 KB body 上限。
     - 伺服器端重新核對 `META_PAGEVIEW_RELEASE && isProductionDeployment()`、server-only `META_ASSESSMENT_ACCESS_TOKEN`、有效 `v3` Cookie 授權（`readMetaPageViewConsent`）。
     - Body 只接受 `eventId`（合法 UUID）與 `pageLocation`。網址必須完全符合前後端共用的 Meta 規則，只保留 `https://lilaiireland.com` 的公開路徑、有效 WordPress `p`／`page_id`、預定義語校報名 `intent`，以及受控 Meta 來源搭配 `paid_social` 與既有 15–20 位數 Campaign／Ad／Ad Set ID。網址憑證及帶權杖的頁面一律排除。搜尋文字、自由文字 UTM、Google Click ID／linker／debug 參數、原始 `fbclid` 及片段均不傳送。
     - 沿用既有 `CF-Connecting-IP` 驗證（拒絕保留 IPv4、Worker IPv6、帶 `CF-Worker` header、不回退 `X-Forwarded-For`）、`User-Agent`（<= 512 字元）與有效 90 天 `_fbp`/`_fbc`。
   - 透過 Next.js `after()` 非同步呼叫官方 Meta Graph API `POST https://graph.facebook.com/v25.0/1479187930273929/events`（3.5 秒逾時、`redirect: "manual"`），payload 僅含 `event_name: "PageView"`、`event_id`、`event_time`、`action_source: "website"`、`event_source_url` 與 `user_data: { client_user_agent, client_ip_address, fbp?, fbc? }`；安全日誌僅記錄 HTTP 狀態與錯誤碼，不記錄 payload、Cookie、IP、UA 或 token。
   - 排程接受後回 `202`。排程拋錯時回 `503`，前端不重送。
4. **誠實架構限制（無多餘基礎設施）**：
   - 依 #139 規範不新增 Worker、DB、Queue、Cron 或分散式限流服務：`after()` 屬 best-effort 非同步執行，**無永久伺服器端防重資料庫，亦無必達保證或自動重試**。
   - 同源 `Origin`、`Sec-Fetch-Site`、自訂 header 和瀏覽器寫入的 `v3` Cookie 用於瀏覽器 CSRF 與同意檢查。直接發出 HTTP 請求的程式可自行構造這些值，端點沒有服務端身分驗證，仍有廣告事件污染與 Worker 成本風險。上線前由 Alex 檢查現有 Cloudflare WAF／Rate Limiting，並核准必要防護。

---

## 2. WordPress `/agreement/` 隱私權政策最小更新草稿（待 Alex 審閱與發布，尚未上線）

> **草稿提示**：以下條文僅為對現有 WordPress `/agreement/`「廣告量測與 Meta 資料處理」段落的**最小更新草稿**，尚未獲法律核准或正式發布；實際上線前請由 Alex 審閱並手動更新至 WordPress `/agreement/`（參考 [Meta Conversions API](https://developers.facebook.com/docs/marketing-api/conversions-api/) 與 [Ireland DPC Cookies Guidance](https://www.dataprotection.ie/en/dpc-guidance/guidance-cookies-and-other-tracking-technologies)）。

> **廣告量測與 Meta 資料處理（草稿）**
>
> 本站在您明確同意「廣告量測」、確認包含全站公開頁面瀏覽之新版 Cookie 告知（`meta-assessment.notice.v3`），且正式啟用本項量測後，使用 Google Ads、Meta Pixel 與 Meta Conversions API 衡量廣告成效、進行廣告點擊與公開頁面瀏覽歸因、轉換配對及廣告成效優化。「網站分析」及「個人化廣告」仍是獨立用途；同意廣告量測不會自動開啟個人化廣告或再行銷受眾。必要服務及您另行選擇的 Email 行銷不以廣告量測同意為條件。
>
> Meta 的資料接收者為 Meta 平台（Meta Platforms Ireland Limited／Meta Platforms, Inc.，具體角色與適用條款依您所在地及 Meta 服務條款而定）及其依政策參與處理的服務提供者。本站不在全站公開頁面載入 Meta 瀏覽器端 Pixel SDK，僅向既有 Meta 資料集（`1479187930273929`）傳送以下兩類事件，不新增 `ViewContent`、`Lead`、其他表單或按鈕點擊事件，亦不建立再行銷受眾：
>
> 1. **公開頁面瀏覽事件（伺服器端 Conversions API `PageView`）**：於 `lilaiireland.com` 可量測之公開頁面（含官網首頁、活動與專案介紹頁、WordPress 公開頁面／文章／分類與列表頁、免費出發評估頁及語校報名公開頁），在取得有效同意後，由本站伺服器經 Meta Conversions API 傳送標準 `PageView` 事件、每次頁訪獨立產生的事件 ID、事件時間、`website` 來源類型、去除原始 `fbclid` 與未知／敏感查詢參數及片段後之安全公開頁面網址，以及瀏覽器 User-Agent、訪客連線 IP 位址與有效之第一方識別碼 `_fbp`／`_fbc`（若存在且未逾 90 天）。後台、API、登入／會員帳戶、購物車、結帳、付款、退訂、預覽或帶私密權杖之頁面不進行量測。
> 2. **免費出發評估首次成功完成事件（`assessment_completed`）**：維持既有於免費出發評估首次有效收件時觸發之獨立沙盒 iframe Pixel 與伺服器端 Conversions API，傳送事件名稱、提交 UUID 去重 Event ID、事件時間、`website` 來源類型、固定評估頁網址 `https://lilaiireland.com/consult`、User-Agent、訪客連線 IP 位址及有效之第一方 `_fbp`／`_fbc`（沙盒 Pixel 連線亦會向 Meta 揭露連線 IP、裝置／瀏覽器技術資訊及依瀏覽器設定可能涉及之第三方識別資訊）。
>
> **明確不主動提供的資料**：本站不主動將您的姓名、Email、電話（含雜湊值）、LINE／IG 帳號、問卷答案、自由填寫文字、CRM Job ID、表單欄位內容、原始 `fbclid`、完整來源網址（referrer）或任意未知／敏感網址參數傳送給 Meta。
>
> **保存期限與跨境處理**：本站管理的 Meta 第一方識別碼（`_fbp`、`_fbc`）自建立起固定最長保存 90 天，一般瀏覽或同意續期不會重設或延長期限（僅新的真實廣告點擊於有效同意下可更新 `_fbc`），並可於本站 WordPress、免費評估及語校報名公開頁間沿用。本站 Cookie 偏好、新版告知確認及合法來源接觸歷史最長保存 180 天；既有 Google Client ID 與 90 天 Google Click ID 規則不變。上述為本站保存期限，不代表第三方於同日刪除；第三方保存與跨境處理（含歐洲經濟區相關保障機制）請參閱 [Meta 隱私政策](https://www.facebook.com/privacy/policy/)、[Meta Cookie 政策](https://www.facebook.com/privacy/policies/cookies/) 及 [Meta 歐盟資料傳輸附加條款](https://www.facebook.com/legal/EU_data_transfer_addendum)。
>
> **拒絕與隨時撤回**：未選擇、僅同意網站分析、拒絕非必要 Cookie、僅持有舊版告知同意（`meta-assessment.notice.v2`）或瀏覽器無法儲存偏好時，本站不會透過伺服器端 Conversions API 或任何方式繞過拒絕送出 `PageView`。您可隨時透過頁尾「Cookie 設定」撤回廣告量測；撤回後本站立即停止新的 Meta 傳輸並清除本站管理的 `lilai_meta_assessment`、`_fbp` 與 `_fbc`（跨分頁同步）。已送至 Meta 的資料不會因修改本站 Cookie 自動刪除，您可依 Meta 政策行使相關權利；拒絕或撤回不影響免費評估報告、諮詢、報名服務及您的獨立 Email 行銷選擇。

---

## 3. 發布、回滾與核准後人工驗收清單

- **發布前置條件**：GitHub Actions CI 全綠 → ChatGPT 獨立 Code Review → Alex 核准合併 `develop` → 審閱並正式發布 WordPress `/agreement/` 新版隱私權政策，確認既有 Cloudflare WAF／Rate Limiting 並核准必要防護 → 確認 Next.js、Signup、WordPress 共用 `/assets/tracking/attribution-entry.js` 同 build 與 `NEXT_PUBLIC_META_ASSESSMENT_RELEASE=pageview.v1` + `META_ASSESSMENT_ACCESS_TOKEN` 就緒，並經受保護 `Production Deploy` 同步部署 Router（因新增 `/api/meta/pageview` 精確 route ownership）與 Platform。
- **回滾注意事項**：
  - **相容回滾（`pageview.v1` → `assessment.v1` 或 `disabled`）**：立即停用全站 `PageView`（前端不發請求、伺服器端 `/api/meta/pageview` 回傳 `204` 不呼叫 Meta），不影響 Google v3、CRM v2、`_ga`、180 天歸因歷史與既有 `assessment_completed`。
  - **不相容回滾**：沿用 `docs/meta-assessment-119.md` SOP，停用 Meta 並於重新啟用前遞增 Meta Notice 版號（`v3` → `v4`）。
- **核准後最小人工驗收清單（目前未執行、不發真實事件）**：
  - 未同意／僅分析（`100`）／拒絕（`000`）／舊版 `notice.v2`／撤回後／儲存失敗：瀏覽器不送 `/api/meta/pageview`，直接呼叫端點亦回 `403` 且零 Meta CAPI 呼叫。
  - 新版 `notice.v3` 同意後：公開 Next 首頁、活動頁（含 `/ireland-25-plus-8`）、WordPress 公開文章頁、`/consult`、`/language-school-signup/` 各送 1 筆 `POST /api/meta/pageview`（回 `202`）；SPA 切換、Back/Forward、reload、跨頁各具獨立 UUID；同頁重開設定／`#anchor` 不重送；整站無 `connect.facebook.net` 載入、無全域 Meta CSP 疊加。
  - Meta Events Manager／Test Events 去識別化收件驗證：`event_name: "PageView"`、`event_source_url` 為清理後真實公開頁 URL（非 `/assets/meta-assessment-pixel.html`）、無敏感參數或聯絡個資；另核對實際 Ads Manager LPV 報表表現（不以 CAPI receipt 預先宣稱 LPV 已等價）。
  - 既有 GA4 `page_view`、Google Ads、`assessment_completed` ACK／Browser／CAPI 配對與 WordPress 共用 bundle 維持正常。
