# PR #119：免費出發評估 Meta 廣告量測交付

本 PR 是獨立的 Meta 量測整合，基準 `2cb5ee5741456bf02b33f0e1cdfa00f9b1ee7440`。
PLAN／TALK／GO 已獨立獲准營運，不等待 Meta 啟用、送達或去重驗收；本 PR 不修改活動、Launch Gate 或人工交付流程。

## 最終 Cookie 文案

既有 Cookie Banner 的視覺、排版、桌面／平板／手機操作不變。主介面只有「拒絕非必要」「自訂設定」「接受全部」三個按鈕；自訂模式以「儲存我的選擇」取代「自訂設定」，仍只有網站分析、廣告量測、個人化廣告三個用途。成功儲存後 Banner 完全消失；儲存失敗保留必要錯誤提示。設定入口僅保留既有頁尾，不新增浮動按鈕、圖示、標籤或常駐元件。

不新增第四個按鈕、「維持原有設定」、Meta Checkbox、第二個 Banner、Meta 提醒視窗或額外增量授權提醒段落。Google Ads、Meta Pixel／CAPI 整合至既有廣告量測用途，由正常 Cookie 告知及隱私政策說明。

主告知：

> 經你同意後，我們會使用 Google 分析網站流量、使用者行為、行銷來源與表單漏斗；衡量廣告轉換，並將你主動提供的 Email／合格電話以雜湊方式交由 Google 進行轉換配對。另經個人化授權，可進行受眾、跨裝置分析、個人化廣告及再行銷。廣告量測包括 Google Ads、Meta Pixel 與 Meta Conversions API，用於轉換配對及廣告成效優化。Meta 僅在免費評估首次成功收件時接收完成事件、去重 Event ID、事件時間、固定來源頁面及 User-Agent；Pixel 連線亦會提供 IP 位址及瀏覽器／裝置技術資訊，可能依瀏覽器設定使用第三方識別資訊。我們不主動將表單答案、姓名、Email、電話、CRM Job ID 或網址參數傳送給 Meta。你可以接受全部、自訂或拒絕非必要用途，並隨時從頁尾「Cookie 設定」撤回。拒絕或撤回不影響報名、諮詢及完整免費評估報告，也不影響你的獨立 Email 行銷選擇。詳情請參閱隱私權政策。

三個用途：

> 網站分析：使用 Google Analytics 分析流量、瀏覽與互動、表單漏斗及行銷來源；保存 UTM、入口安全路徑與接觸歷史，與成功提交及內部服務紀錄關聯。

> 廣告量測：使用 Google Ads、Meta Pixel 及 Meta Conversions API 衡量轉換、進行轉換配對及廣告成效優化。Google 使用公開頁面、來源、瀏覽器與 Click ID（最長 90 天）衡量廣告；成功提交後，將你提供的 Email／合格電話透過 Google 官方 Enhanced Conversions／User-Provided Data 機制雜湊配對。若同時允許分析，也用於 Google Analytics 的轉換配對；不傳送問卷答案或完整 CRM。Meta 僅接收上述完成事件及技術資訊，不接收我們主動提供的聯絡資料。

> 個人化廣告：允許 Google 受眾分析、個人化廣告及再行銷；同時允許分析時，也支援 Google Signals 與跨裝置分析。這與獨立的 Email 行銷選擇分開。

既有 `ATTRIBUTION_NOTICE` 與「舊版同意不會自動延伸為新版用途授權」保留。Google Consent 保存失敗仍顯示「無法儲存 Cookie 偏好，當頁 Google 與 Meta 量測已停止。請允許本站儲存 Cookie 後重試，確保撤回或變更可在後續頁面生效。你的選擇尚未成功儲存。」

僅 Meta Notice 保存失敗時顯示「Google 偏好已儲存；Meta 新版確認尚未完成，Meta 量測保持停止。你的有效 Google 授權不受此錯誤影響，請允許本站儲存 Cookie 後重試。」此錯誤不發送 Google `CONSENT_STORAGE_ERROR_EVENT`。

增量確認僅沿用原 Banner，不另加提醒段落或操作流程。自訂設定不預勾新的廣告／個人化選擇；未作出新選擇前原 Google 偏好與歷史資料不變，Meta 關閉，不阻止瀏覽或服務。繼續瀏覽、關閉介面、預先勾選及僅發布新版政策均不構成新增 Meta 同意。

## 隱私權政策補充段落（待營運確認並發布至 WordPress `/agreement/`）

以下為本次範圍內的完整補充草稿，保留供營運團隊審查後更新 WordPress `/agreement/`；公開政策可由 V3.0 升級至 V3.1，不修改內部 CRM Consent、Google Consent 或 Attribution 資料契約版本。尚未發布或取得發布核准，不取代原有 Google、服務個資及 Email 行銷條款：

> **廣告量測與 Meta 資料處理**
>
> 本站在您同意「廣告量測」、確認包含 Meta 的新版 Cookie 告知，且正式啟用本項量測後，使用 Google Ads、Meta Pixel 與 Meta Conversions API 衡量廣告轉換，並依各平台實際資料處理方式進行轉換配對與廣告成效優化。「網站分析」及「個人化廣告」仍是獨立用途；廣告量測不會自動開啟個人化廣告。必要服務及您另行選擇的 Email 行銷不以廣告量測同意為條件。
>
> Meta 的資料接收者為 Meta 平台及其依政策參與處理的服務提供者；Meta Platforms Ireland Limited／Meta Platforms, Inc. 的具體角色及適用條款，依您的所在地與 Meta 服務條款而定。本站只量測首次有效完成免費出發評估的 `assessment_completed` 事件，不在本項功能新增全站 PageView、CTA 點擊轉換、其他表單轉換或再行銷受眾。
>
> 伺服器透過 Conversions API 傳送事件名稱、提交 UUID 作為去重 Event ID、事件時間、website 來源類型、固定評估頁面網址 `https://lilaiireland.com/consult`，以及瀏覽器 User-Agent。本站不在 CAPI 主動提供訪客 IP 位址、fbclid、fbc、fbp、表單答案、姓名、Email、電話、CRM Job ID 或任意網址參數。
>
> 瀏覽器端 Pixel 在獨立沙盒 iframe 中載入 Meta 官方 SDK，傳送相同事件與 Event ID；SDK 無權讀取父頁面的評估表單及本站 Cookie。瀏覽器與 Meta 的直接連線仍會揭露連線 IP 位址、瀏覽器／作業系統與裝置技術資訊、時間及 SDK 量測資訊；量測頁面為本站固定的 `/assets/meta-assessment-pixel.html`，不傳入父頁網址參數或 referrer。第三方識別資訊是否隨請求傳送，取決於瀏覽器及第三方 Cookie 限制；不能將此沙盒視為匿名化或保證 Meta 無法進行配對。實際 SDK 網路欄位與第三方識別資訊須於受控驗收確認。
>
> 本站 Cookie 偏好、新版告知確認及合法取得的來源接觸歷史保存最長 180 天；既有 Google Click ID 保存最長 90 天。這些是本站的保存期限，不代表 Meta 或 Google 的資料會於同日刪除。第三方保存期間依資料類別、用途、帳戶設定、法律義務及其政策而定，請參閱 [Meta 隱私政策](https://www.facebook.com/privacy/policy/)、[Meta Cookie 政策](https://www.facebook.com/privacy/policies/cookies/)及原有 Google 政策說明。
>
> 您可在 Cookie Banner 拒絕非必要用途，或隨時透過頁尾「Cookie 設定」撤回廣告量測。撤回後本站停止新的 Meta 事件；伺服器不會使用 CAPI 繞過拒絕或撤回。已送至第三方的資料不會因修改本站 Cookie 自動刪除，您可依其政策行使相關權利。若瀏覽器無法儲存 Google 偏好，本站會提示儲存失敗，當頁停止 Google 與 Meta 量測；若僅 Meta 新版確認無法儲存，只有 Meta 停止，原有效 Google 授權維持。請允許保存偏好後重試，讓撤回亦能在後續頁面生效。拒絕或撤回不影響完整評估結果、諮詢及報名服務。
>
> 使用 Meta 工具可能涉及於您所在國家／地區以外（包括美國及 Meta 營運地區）處理資料。適用的跨境處理依 Meta 隱私政策與相關服務條款進行；涉及歐洲經濟區等地區時，依適用情況採用相應的跨境保障機制，請參閱 [Meta 歐盟資料傳輸附加條款](https://www.facebook.com/legal/EU_data_transfer_addendum)。本站不因本次整合變更既有服務資料處理、Google Enhanced Conversions、Google Signals、User-Provided Data 或 Email 行銷授權。

## 授權行為

| 選擇 | GA4 | Google Ads | Meta | 個人化廣告 |
| --- | --- | --- | --- | --- |
| 接受全部 | 開 | 開 | 新告知＋Release 後開 | 開 |
| 僅網站分析 | 開 | 關 | 關 | 關 |
| 僅廣告量測 | 關 | 開 | 新告知＋Release 後開 | 關 |
| 拒絕非必要 | 關 | 關 | 關 | 關 |
| 撤回廣告量測 | 依分析選擇 | 關 | 關 | 關 |
| 舊版 Google 授權，未確認新版告知 | 依原選擇 | 依原選擇 | 關 | 依原選擇及依賴 |

Google 各項仍以原有 Google Release 與有效 v3 授權為前提。
CRM `lilai_consent_v1=v2.xxx`、Google `lilai_google_consent=v3.xxx` 及 Attribution `agreement-reference.v2.1` 均未遷移。
內部 `lilai_meta_assessment=meta-assessment.notice.v1.v2.xxx` 使用明確獨立的告知識別 `meta-assessment.notice.v1`，再附上現行三用途偏好；不是第四個用途，舊 `v1.1` 或先前未具獨立告知版號的 `v2.xxx` 都不生效。
正式 Meta Release 開啟後，只對有效同意廣告、但未有新版確認的既有使用者透過原 Banner 提供增量確認；原本拒絕廣告者不因 Meta 再次彈窗，直到正常到期或主動開啟設定。等待期間原 Google 範圍保持，Meta 關閉。Release 停用時不寫入可供啟用的新版證據；核准告知及政策發布前不得開啟 Release。
WordPress／Signup 共用 entry 使用同一 CookieConsent 元件與 Release build 設定；重新發布該共用 JS/CSS 是人工發布條件。本 PR 未更改 WordPress 線上安裝。
即使 WordPress 舊 entry 僅撤回 CRM v2 廣告位元，Browser／Server 重新讀取時亦拒絕 Meta，舊 Meta Cookie 不能單獨授權。
Google 儲存失敗與僅 Meta Notice 儲存失敗分開處理；後者不觸發 Google 停止、不清除 Google Cookie。失敗會鎖住當頁 Meta；評估請求缺少 `X-Meta-Assessment-Notice: meta-assessment.notice.v1` 時 CAPI 不執行，舊 Bundle 的 `v2` header 亦不接受。這是 Proxy 量測 header，不轉送 GAS。

本輪採 Backward-compatible Consent Upgrade，不做 Cookie／Attribution Reset。用途不變時跳過重寫有效 CRM／Google Consent；不修改 `_ga`／Google Client ID、Google 廣告 Cookie、`lilai_attribution_v1`、歷史 First／Last Touch、Click ID、提交或轉換識別碼。歷史 Touch 時間戳維持原值，180／90 天到期、撤回與無效資料的原處理仍適用。

新版共用元件在掛載、跨分頁通知、pageshow／focus 與短期輪詢時，將可觀測到的撤回、失效或用途不符 Meta Notice 刪除；之後舊 WordPress 僅重新授權相同 v2／v3 位元，不會重建已刪除的 Notice。關閉 Meta Release 不會重設 Google 或合法 Attribution。

## 已接受的發布與回滾 SOP

**已知技術限制：**若只執行不支援 Meta 的舊 Bundle／不相容 Rollback，在沒有任何新版程式觀測前先撤回廣告授權，再寫回完全相同的 v2／v3 Cookie，現有格式無法辨識中間撤回歷史。250ms 輪詢不能完全消除此限制。使用者已接受以發布／回滾管理處理；此限制不阻擋 Meta disabled 狀態合併 develop，但仍是正式 Meta 啟用的安全管理條件。

不新增 Consent Generation、撤回歷史資料庫、授權 API、Worker／Queue／Cron；不改 CRM／Google Consent 格式、Attribution 或 GAS。保留現有 Notice 驗證、撤回偵測、跨分頁同步與失效機制。

### 正常發布

官網由 GitHub Actions 統一發布最新版本，不長期維護多個正式版本。正式啟用 Meta 前，須確認 Next.js 正式站已使用新版授權元件、WordPress 共用 Cookie Bundle 已同步更新、Signup 使用相容共用元件，且所有實際授權寫入介面均與新版機制相容；須確認舊快取及既有分頁不會錯誤恢復已撤回的 Meta 授權。未確認前保持 `NEXT_PUBLIC_META_ASSESSMENT_RELEASE=disabled`。一般更新不需更改 Meta Notice Version，也不強制所有既有使用者重新同意。

### 相容版本 Rollback

回滾目標若支援相同 Meta Notice 及撤回機制，可在核對相容性後沿用既有有效授權。

### 不相容版本 Rollback

1. 確保 Meta Pixel 及 CAPI 停用。
2. 保留有效 Google／CRM 授權及合法歷史資料。
3. 恢復新版網站時，不直接沿用可能已失效的舊 Meta Notice。
4. 正式重新啟用 Meta 前，更新 Meta 專屬 Notice Version，例如 `meta-assessment.notice.v1` → `meta-assessment.notice.v2`。
5. 透過既有 Cookie Banner 取得必要的新版 Meta 授權。

不得因此變更 Google Consent Version、GA4 Client ID、CRM Consent 或 Attribution History。重新確認不延長歷史 Touch 的 180 天／Click ID 的 90 天期限，不回溯或重送既有轉換。本次僅記錄已核准 SOP，沒有變更現行 `meta-assessment.notice.v1` 或啟用 Meta。

## 事件、資料與相容性

- Dataset `1479187930273929`；唯一事件 `assessment_completed`。後端既有 ACK 驗證通過且未出現既有 `deduplicated` 標記，才呼叫量測。首次成功 ACK 回傳的 submission UUID 同時作 Browser `eventID` 及 CAPI `event_id`；Browser 當頁同 ID 只嘗試一次。實際去重結果以 Meta Events Manager 為準。
- Browser／Server 皆要求現行廣告授權、新版確認、正式 Release；Server 另要求前端確認 header、Token、正式站點與合格 User-Agent。失敗、無效及已識別重複 ACK 不量測；不新增資料庫永久防重，也不宣稱既有 GAS 去重期限以外能保證唯一收件。
- Pixel 維持 `allow-scripts` 沙盒，不加入 `allow-same-origin`；以 frame source、opaque origin `null` 及固定 parent origin 驗證訊息。CSP 限制官方 SDK 與量測 endpoint，SDK automatic config 關閉。撤回會移除尚存 iframe，並在 ready 訊息前重新核對 Cookie；跨頁變更另由短期輪詢處理，不能撤回已發出的請求。
- `/consult` 是現有 canonical；Next 原設定將 `/consult/` 永久導向無尾斜線。Pixel 同時接受兩個 pathname，query 不傳給 SDK。本 PR 不修改 redirect、canonical 或 Router。
- CAPI 維持 3.5 秒上限，`after()` 非同步執行，錯誤只記錄不含憑證或 visitor data 的訊息；量測排程或 Pixel DOM 錯誤不阻止既有 ACK 或完整結果。
- 本分支實際為 Next.js + `@opennextjs/cloudflare` 1.20.1，不是 Vinext。`cloudflare/production-platform-worker.ts` 將原 ctx 傳給 OpenNext handler；[Cloudflare 官方 OpenNext 支援表](https://developers.cloudflare.com/workers/framework-guides/web-apps/opennext/)列有 `next/after`。依 [Next.js after 文件](https://nextjs.org/docs/app/api-reference/functions/after)，背景執行是 best effort，不保證送達；實際候選 Worker 的回應後傳輸仍待受控驗收。
- GAS、Google Sheet、CRM、D1、Queue、Retry、Fallback、Checkpoint、Cache TTL、Email、PDF、評估計分及來源問卷未修改；GAS body 不增加 Meta 欄位。必要 Proxy 修改只消費既有 ACK，保留回饋 capability 與原成功判斷。
- Google 官方主頁 gtag.js、dataLayer、Consent Mode、`G-06M3GS0WS0`、`AW-17610996814`、conversion labels、page_view、表單漏斗、諮詢及直接報名轉換不變。Google 同意儲存仍採 v2／v3 投影，不增加 Meta 個人資料配對。
- 沿用 Attribution 通用 UTM；新增既有測試的 facebook／instagram／meta／fb／ig、paid_social、數字 Campaign／Ad／Ad Set ID 及活動→評估保留來源情境。First Touch、Last Tagged Touch、180 天歷史與 90 天 Click ID、驗證及去重不變。UTM 仍要求 analytics；未新增 fbclid／fbc／fbp 保存或傳入 GAS。

Ads Manager 由營運設定：

```text
utm_source={{site_source_name}}&utm_medium=paid_social&utm_campaign={{campaign.id}}&utm_content={{ad.id}}&utm_term={{adset.id}}
```

## CAPI 憑證注入

預設 `NEXT_PUBLIC_META_ASSESSMENT_RELEASE=disabled`；未設定亦停用。僅在正式核准後改用 `assessment.v1`。
受保護 `Production Deploy` 的 `production` environment、main-only、manual dispatch 及既有審核維持不變。
只有 Deploy Platform step 讀取 GitHub Actions Secret `META_ASSESSMENT_ACCESS_TOKEN`。
既有 `withPlatformSecrets` 在 Release 啟用時才要求、驗證並加入 Token 至 checkout／artifact 以外的暫存 JSON，再透過 Wrangler `versions upload --secrets-file` 注入；成功／失敗均清除暫存檔。
上傳後、啟用版本前核對 Token binding 為唯一 `secret_text`；錯誤只包含 Secret 名稱，缺少時不會假稱完成。未啟用不要求／注入 Token。執行環境意外缺少 Token 時記錄配置問題，評估仍成功且不發兩端事件。
Token 不加入 public env、bundle、HTML、回應、PR、artifact 或明文 log；沒有新增 Workflow、Worker 或依賴。
這是程式接線與合成測試，尚未實際注入正式 Secret，沒有取得正式部署證據。

## 測試與剩餘人工條件

依本次指示，未執行任何本地測試、Build、Lint、Typecheck、瀏覽器或額外 QA；不沿用舊 SHA 的通過紀錄宣稱本次已驗證。
更新既有 consent／Attribution／Proxy／Secret／upload fixture 測試，並在既有 Production validation workflow 執行 consent、Attribution 與 Proxy 隔離測試，所有外部呼叫皆為 mocks。本輪追加實際元件 handler 與量測 runtime 的隔離測試：有效 Google Client ID／廣告 Cookie 保留、拒絕者不彈窗、不預勾新增 Meta、disabled 不寫證據、Meta-only storage error 與 Google error 隔離、可觀測舊 WP 撤回後同位元重授不復活、同頁 page_view／UTM Touch／Google 及 Meta 轉換不重送，以及完整歷史及原 180／90 天到期時間不延長。這些測試尚未本地執行，不代表未觀測撤回窗口已解決。

最終收尾另補三個主要操作／自訂儲存成功後完全消失、disabled 不寫 Meta 證據、頁尾事件重開三用途並撤回，以及不含額外增量提醒的直接回歸。自動化驗證由 GitHub Actions 執行，ChatGPT 負責獨立 Code Review；本地不執行測試或額外 QA。

發布前仍須：GitHub Actions 通過、ChatGPT 獨立 Review、使用者核准合併 develop、Staging 驗收、營運核准並發布新版 Cookie／WordPress 政策與共用 entry、安全 Secret 注入及受控 Meta Test Events 安排；之後依原流程核准 develop→main、Main CI、Production Deploy 與正式驗收。

- 1440／768／390／375／320px：原 Banner 三勾選、按鈕、頁尾重開、個人化依賴、文字換行／overflow、focus-visible、console／hydration。
- Next／WordPress 雙向導航與跨分頁：舊 Google 同意不啟 Meta、新版確認、僅 analytics／僅 advertising、拒絕、撤回（含只改 CRM v2 的舊 WP）、Cookie blocked／拋錯及當頁停止、180 天到期。實際線上 WP 是否已使用相同 entry 尚未驗證。
- `/consult` 與 `/consult/` 的實際 redirect／canonical、沙盒 SDK 在支援瀏覽器（含 Safari／Firefox 第三方限制）載入、CSP／opaque origin／postMessage、實際 SDK 資料欄位及來源隔離；不可用時不得鬆綁沙盒或增加未核准資料來通過。
- 候選 Worker `after()` 在 HTTP ACK 後完成受控傳輸；API 拒絕／timeout／缺 Token 不影響服務。只含 User-Agent 的核准 CAPI 資料是否被 Meta 接受尚未確認；若不足，先回報，不自行新增 IP／聯絡資訊。
- 正式營運驗收：拒絕／失敗零事件、成功同 Event ID、Meta Events Manager 送達與去重、Google 原事件、GAS／Google Sheet 收件。未完成前不宣稱正式送達或去重成功。

Meta 驗收不影響 PLAN／TALK／GO 獨立營運。本次沒有合併、部署、設定 Secret、核准 Deployment、投放廣告或送真實轉換。
