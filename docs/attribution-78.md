# #78 共用 Attribution 與既有表單交接

基準：2026-12-04 同步 `origin/develop`，`6c5a37765a846f65f3be9d9f62b2f652c98d9a32`。
GitHub 確認 PR #77 於 04:17:14 UTC 合併（`c26e78e`），PR #82 於 13:37:05 UTC 合併（`6c5a377`），base 均為 develop。
已完整讀取最新 #78–#81 及本系列 #61–#69 本文；#78 無留言。只執行 #78，不執行 #79/#80/#68/#69。

## 交付與啟用邊界

- 共用 `attribution.ts`：allowlist、整組覆蓋、固定到期、授權分流、快照及既有 Signup 欄位映射。
- `AttributionCapture`：在 shared root layout 的 Suspense 內處理 React 路由、query 變更、pageshow、consent-change、跨分頁 storage 通知。只在瀏覽器執行，不改 metadata、SEO、redirect 或 route ownership。
- 兩表單送件時呼叫同一 snapshot 方法；免費評估保留同次提交 snapshot 與原 submissionId，來源不進評估／報告。Signup 保留現有 API、Idempotency-Key/reference code、serviceType 及 conversion labels。
- **`APPROVED_ATTRIBUTION_POLICY = null`**。未核准前無新增擷取、持久保存或來源傳送；舊 `v1.*` 同意不推定新目的。既有 Cookie UI／Google Consent Mode 行為與事件不改；沒有 runtime env 開關可提早啟用。
- 免費評估新來源欄位、Signup `gbraid/wbraid/source_captured_at/dcardExposure` 尚未進 live payload。測試中的候選資料是 fixture，不能視為後端保存完成。
- Signup 移除原本無授權直接讀當頁 query 的行為，送件以共用快照覆寫原有 UTM/GCLID/landingPageUrl 欄位。目前均為空字串。這是新增目的停用期間的刻意變更，不能單獨發布此中間版本。
- Signup 補 Dcard 自述選項與獨立選填曝光題，使用與免費評估相同的四代碼，未答 null、`no_recall` 為明確作答。現階段曝光答案只在 UI state，待 #79 保存；自述 discoverySource 沿既有 payload。服務條件、驗證／必填、價格／優惠不變。

## 實際入口與路由盤點

| 路徑／跳轉 | repository 證據與結果 |
| --- | --- |
| `/ireland-25-plus-8` | App Router 靜態頁，共用 layout；現行 CTA `/consult`、頁內錨點不附帶新 UTM，來源依共用 store 保留 |
| `/consult` | 五步免費評估；`/consult/` 既有 308 至 slashless，保留 query |
| `/language-school-signup/` | 此 repo 的同一 React 表單；`intent=consultation` 或服務選擇區別兩種 intent。`/language-school-signup` 既有 308 保留 query 至帶 slash URL |
| Top Strip／Header／Footer | 沿既有共用導覽；#82 的常態 Top Strip `/consult` 保留；不向內部連結散佈來源 query |
| 正式 routing policy | `cloudflare/production-routing-policy.ts`：首頁／consult／25+8／events 屬 platform，Signup 家族仍屬既有 Signup Worker；其他路徑及 WP query endpoints 屬 WordPress。`production-router.ts` 保留原 Request/query/cookies |
| WP 與 React fallback | 本機 Next `[...slug]` 以共用 shell 呈現 WP 內容時有 capture；正式由 WP origin 回 HTML 的頁面不會執行 Next layout。不能把本機 WP fallback PASS 當正式 WP capture 已接入 |

正式 WP 程式／頁首注入與獨立 Signup 部署檔不在本票修改。**同網域既有來源穿越未接入的 WP 頁可保留；新標記首次降落未接入的 WP 頁則無法擷取**，不能藉 referrer 推測或把到達表單的 pathname 冒充入口。上線前需 Alex 協調實際 WP／獨立 Signup 共用 adapter 與相同版本 consent；本票提供可重用邏輯及跨文件 fixture，不自行修改 WP、Worker 路由或部署。正式 redirect 是否移除參數仍待受控驗證。

## 來源資料契約

`AttributionSnapshot.data` 是兩表單相同的 `Attribution | null`。null 表示未確認來源（無標記／未授權／到期／無法儲存），不推定 direct、google、Dcard；不新增識別性 status。物件缺項明確 null，不混合活動。

| 欄位 | 格式與權限 | #79 相容映射 |
| --- | --- | --- |
| `utm_source/medium/campaign/content/term` | ASCII 活動代碼，英數開頭，其餘英數、`_ . -`，最多 100 字；analytics | consult 預計 camelCase；Signup 既有 `utmSource/Medium/Campaign/Content/Term` |
| `gclid/gbraid/wbraid` | 同上安全字元，最多 256 字；advertising | GCLID 沿現有欄位，其餘待後端票 |
| `landing_path` | 僅 pathname，最多 200 字，小寫英數／`_ - /`；拒絕 unsubscribe/token/feedback/API/WP admin/login/account/checkout 等敏感路徑；analytics | consult `landingPath`；Signup 既有 `landingPageUrl` 以 canonical public origin + pathname 相容現有 URL 驗證，不加 query |
| `source_captured_at` | 原始 capture UTC ISO 8601，非提交／接收時間；analytics | consult `sourceCapturedAt`；Signup 缺欄待 #79 |

僅接受營運控制的非個資活動代碼；自由文字、Email、完整 URL、query/referrer、credential/proof/token 均不複製。重複同名參數忽略該欄；過長／非法欄略過。此為保守語法驗證，無法判斷英數活動代碼是否被人工誤填個資；Ads 標記設定仍須 #80 人工核對。非 ASCII／含空格的現有 campaign 名稱需改用安全代碼，不能靜默宣稱全數可追蹤。

至少一個有效 allowlist 標記才構成新來源，整組取代舊資料；新來源只有未授權欄位時亦不保留舊 click ID。無標記不覆蓋。history.state 的 `lilaiAttributionHandled: true` 只記入口已處理，無來源值，防止 refresh/back／撤回後重授權重播舊 query；不修改 URL。相同已處理 history entry 的 replaceState 不視為新進站。

`localStorage.lilai_attribution_v1` 僅限同 origin（scheme/host/port），不跨子網域、不跨裝置。envelope：`{ version, capturedAt, data }`；capturedAt 為非滑動到期的內部毫秒值，廣告單獨授權亦需要此值執行到期，但不因此傳送 analytics 時間／入口。沒有 session、User ID、fingerprint 或 referrer。存取失敗 fail closed，不影響表單。讀取／導航／pageshow／consent-change／storage 通知時刪除到期或失效資料；無背景 timer，閒置關閉瀏覽器時不保證立刻物理刪除，下一次存取清理且不會提交過期值。

新版本須使用**同一個** `lilai_consent_v1` cookie 的明確新 value 版本，與核准 policy 的 consentVersion 精確相符，不能把它設定成 `v1`。目前沒有核准版本或 UI 文案，故不改 cookie writer／既有 cookie 180 天期限、不重新提示、不聲稱已取得新目的同意。測試值 `fixture_v2` 與 90 天只存在於測試中。撤回清除相應欄位，已建立的 retry snapshot 在同意同步時即清除相應欄位，重授權不恢復舊值；分析／廣告分別到期及撤回，聯繫／Email 行銷授權獨立。

## 新欄位 fixture（不送既有後端）

```json
{
  "submission_id": "synthetic-id",
  "form_type": "direct_application",
  "attribution": {
    "utm_source": "google", "utm_medium": "cpc", "utm_campaign": "25plus8",
    "utm_content": null, "utm_term": null,
    "gclid": "synthetic_click", "gbraid": null, "wbraid": null,
    "landing_path": "/ireland-25-plus-8", "source_captured_at": "2026-12-04T15:00:00.000Z"
  },
  "discoverySource": "Dcard",
  "dcardExposure": "yes"
}
```

此為共用邏輯契約，非聲稱後端已接受的新 wire schema。免費評估維持既有 `submissionId`／`discoveryChannels`，Signup 使用既有 reference_code／serviceType；不新增同義 ID、提交時間或新表單。Dcard yes 與實際 google/cpc 可同時保存於候選 fixture，不強迫一致，不送一般 GA4/Ads。

## 待 Alex 核准／確認

1. `/agreement/` V2.1 的實際文字、生效日期與版本證據，新增逐筆來源及後續服務進度關聯目的、Google 第三方、儲存名稱／期限／撤回說明。
2. Cookie 新目的文案、value 版本及重新取得同意流程；既有 Google consent reader/writer 同步相容新版本，不能僅修改本模組常數啟用。
3. 瀏覽器保存期限（90 天尚未核准），GA4/Ads 真實保存設定獨立核實；不與首填 12 個曆月的內部資料期限混用。
4. WP origin／獨立 Signup adapter 實際接入、同 host consent 互通、HTTPS 與 redirect 不丟參數的受控證據。

## #79 後端交接（本票不實作）

- 先保留 PR77 accepted-candidate/hash，核對 frontend → proxy allowlist → GAS 最小相容；本票沒有修改 GAS、proxy、D1、Queue 或 retry。
- 按上表映射欄位；後端可信接收 UTC／form_type、ID 以既有欄位為準；cookie/version 在 server 驗證，不能相信 client 聲稱授權。
- UTM/Click ID/時間/路徑重新驗證；來源錯誤安全忽略，不阻擋必要服務；Sheet 防公式注入／name-based header append，保留歷史及人工欄。
- Signup 僅 additive nullable/default-safe 缺欄，核對 D1／Notion 實際 property、匯出及未知狀態；`dcardExposure` null 與 no_recall 不混淆。
- 後端可接受後再將新增欄位從 fixture 接入兩表單。相同提交保留原來源／ID；撤回剔除相應值。Signup 目前 helper 每次呼叫產生新的 Idempotency-Key 是既有行為，本票未重構；#79 核對失敗重試與新提交的實際 identity，不能宣稱已保證跨 retry/reload exactly-once。
- 來源不進 scoring/PDF/學生信，不作 Google User ID；#80 才改事件。透過內部 Email/學生編號關聯不同提交，保留每筆來源，不回填舊名單。

## 本地測試與剩餘 QA

測試結果在本 PR Tests executed 記錄；所有來源為合成資料。核心測試使用明確 fixture policy；瀏覽器 adapter 測試提供同 origin 合成 HTML 來模擬 WP／React 文件，不假稱正式 WP 接入。現有真實 React 表單則以停用政策驗證相容與不收未授權值。

| 命令／檢查 | 結果 |
| --- | --- |
| `npm.cmd ci` | 632 packages；未改 dependencies／lockfile。PowerShell 停用 npm.ps1，使用等價 `.cmd` |
| `npx.cmd tsc --noEmit --incremental false` | PASS |
| `npx.cmd tsx scripts/check-shared-layout.ts`、`scripts/check-design-system.ts` | PASS |
| `node --import tsx --test tests/attribution/attribution.test.ts tests/consult-proxy/proxy.test.ts` | 22 passed，0 failed（14 attribution＋8 proxy） |
| `check:consult`、`check:consent`、`scripts/check-consult-analytics.ts` | PASS |
| `npm.cmd run check:signup` | 10 unit passed；375/768/1440px 兩種 serviceType、Dcard state／返回／focus／overflow、拒絕新目的仍成功；6 筆本地 fixture applications，原 ST reference codes／18 個本地 fixture jobs，外部 provider 均 stub |
| `npx.cmd playwright test --config=playwright.precutover.config.ts --project=chromium attribution.spec.ts consult.spec.ts` | 61 passed，0 failed；既有 59 consult＋2 adapter，約 8.4 分鐘 |
| `npx.cmd playwright test --config=playwright.precutover.config.ts attribution.spec.ts` | 最終 6 passed，0 failed；Chromium／Firefox／WebKit × 375/1440px，核准用途僅限合成 adapter fixture |
| `npx.cmd playwright test --config=playwright.consult-analytics.config.ts` | 4 passed，0 failed；production-build loopback，Google／GAS 請求全部攔截 |
| `check:production-routing`、`check:production-router`、`scripts/check-production-route-safety.ts` | PASS；無遠端 Cloudflare 操作 |
| `SIGNUP_LOCAL_PREVIEW=1 npm.cmd run check:seo-url-consistency`（PowerShell 以 env 設定） | PASS；使用既有獨立 dist 目錄避免與 precutover dev server 鎖衝突，無 routing 設定修改 |
| `npm.cmd run build` | PASS，19/19 pages，使用既有 production-platform vars 的本機 build |
| `git diff --check` | PASS |

首次既有 Signup 檢查因仍預期「未授權直接讀 UTM」而失敗，已改為本票的停用／授權契約後重跑通過。首次 adapter 嘗試 mock 308 時，Playwright 未重新攔截 redirect 後 document，故中止該次執行；adapter 改為直接測最終文件，真實 Next 308/query preservation 由 check:signup 驗證。未放寬安全或連正式站。GAS snapshot suites `gas-local.test.ts`／`gas-regression.test.ts` 因缺明確的 `GAS_ORIGINAL_PATH/GAS_MODIFIED_PATH` 初始化失敗，未執行，沒有改 GAS 或以其他腳本冒充；獨立 proxy 8 tests 已通過。`next lint` 仍為既有無效 script，未執行或修改。

Firefox 初次在 sandbox `newPage` 崩潰；核准環境重跑桌面通過、手機在空白頁 `setViewportSize` 逾時。改用建立 context 前的標準 viewport fixture 後，三引擎六例全部通過，沒有略過 assertions。SEO 首次也遇到共用 Next dev 鎖，改用上述既有獨立 dist 重跑通過。375/1440px Signup 曝光題截圖已目視核對；自動 focus／overflow／console 檢查通過，仍不代表實機輔助工具驗收。

仍需人工：375/768/1024/1440px 真正頁面長內容／overflow、focus-visible／鍵盤／螢幕閱讀器、console/hydration、Safari/LINE 實機；正式 WP → React → 兩表單、兩個 intent、HTTPS cookie、重整／返回／redirect；核准後授權矩陣與逐筆後端保存。新增曝光題暫不持久保存，來源仍停用；**中間版本不可正式發布**。沒有部署、實際 Google 事件、GAS／正式 DB／真實客戶寫入或 Ads 設定變更。
