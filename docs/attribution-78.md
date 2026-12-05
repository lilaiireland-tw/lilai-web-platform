# #78 共用 Attribution／來源調查交接

更新：2026-12-05；沿用 PR #83、`feature/shared-attribution-78`。依 Alex 第二輪審核後的明確授權，本輪同步免費評估來源欄位的 Proxy／GAS 相容，移除清空來源的過渡邏輯；保留已完成的單一多選、告知、Cookie 與 WordPress 接入成果。**不修改業務核心、不部署、不開始 Signup D1／Attribution 後端工作（#79）**。先前「不改 GAS／延後來源保存」限制已被本輪授權取代。私人候選、SHA-256、最小差異及測試見 [GAS交付](attribution-78-gas.md)。

## 交付與啟用邊界

- 兩套既有表單共用 `src/lib/discovery.ts` 的題目、12 個代碼、標籤及互斥邏輯。Signup 兩個 serviceType 使用同一份 UI state；不新增表單。
- 移除獨立 Dcard 曝光題、state 及 UI 選項。新評估 v1 payload 固定 `dcardExposure:null`；Proxy 仍接受四個歷史合法值。未新增 Signup `dcard_exposure`，未刪歷史資料。
- `APPROVED_ATTRIBUTION_POLICY = null`、`ACTIVE_CONSENT_VERSION = "v1"`。v2 reader／writer 已備妥，**尚未啟用，也未取得新版用途同意**。純讀取不寫 cookie、不遷移歷史證據。核准後須明確切換版本及重新選擇，不能只改一個常數啟用。
- 評估第一／第五步告知品牌來源調查、客戶紀錄管理及相應授權下的網站來源／招生成效分析。Signup 使用 #78 指定新文案與可點擊 `/agreement/`。必要服務、contact、Email 行銷與 Cookie 各自獨立，拒絕不阻擋原服務／完整報告。
- Cookie UI 分別說明分析、廣告量測、個人化及待核准逐筆歸因用途，提供常駐「Cookie 設定」、拒絕、管理、撤回。Google reader／同步 head bootstrap 可讀 v1／v2，舊 v1 仍只用於既有目的。
- `startAttributionCapture()` 是 Next 元件與手動 entry 的同一生命週期。手動 bundle 包含同一 CookieConsent、consent.ts、attribution.ts，不另建追蹤系統、不加 Worker／套件／CI。

## 單一品牌來源契約

「你是透過哪些管道認識哩來愛爾蘭的？」（可複選、選填）。預設 `[]`；unknown 與其餘所有選項互斥。other 補充選填、最多 200 字；取消 other／選 unknown 清空；返回保留；不計分。答案不進評估 PDF、學生 Email 或一般 GA4／Ads。

| code | 顯示名稱 |
| --- | --- |
| instagram | Instagram（IG） |
| threads | Threads |
| facebook | Facebook（粉絲專頁／社團） |
| google_website | Google 搜尋／網站 |
| google_ads | Google 廣告 |
| dcard | Dcard（文章／心得分享） |
| line_community | LINE 社群 |
| youtube | YouTube |
| referral | 朋友、學長姐或熟人推薦 |
| accupass | Accupass／活動或說明會 |
| other | 其他 |
| unknown | 不確定／沒有印象 |

新契約為 `discoveryChannels: string[]`、`discoveryOther: string`。包含 dcard 即為 Dcard 自述來源，並非首次或唯一流量來源；取消雙題、四類曝光及交叉分析需求。

免費評估現在原樣提交整份多選，不清空、不截斷、不替換 unknown。前端與 Proxy 共用12碼；完整私人 GAS 的 ASSESSMENT_OPTIONS 同步相同12碼，assessmentInput() 原有驗證／正規化與 saveToSheet() JSON Array 保存保持不變，新版 v1 保留 dcardExposure:null；舊合法曝光四碼與歷史列相容。

**中間版本仍不可正式發布**：來源保存相容已完成本地驗證，但未部署或完成真實整合。Signup 多選仍只保留 UI state，discoverySource 留空，不將多選截斷或串接成單選，也不送尚不支援的新 key；完整 Signup D1 保存與 UTM／Click ID 等後端欄位仍交 #79。重整不保留選填 UI 答案。政策、Cookie新用途及正式接入發布門檻維持。

## 實際入口核對

2026-12-05 僅唯讀 GET HTML／初始同站 JS，沒有瀏覽器執行 Google 標籤或提交。

| 入口 | 證據、涵蓋及剩餘工作 |
| --- | --- |
| `/ireland-25-plus-8`、`/consult` | 正式 HTML 200、Next chunks；本 repo App Router 共用 layout 有 capture。PR 尚未部署，不能宣稱正式已執行本候選 |
| `/language-school-signup/` | 正式 HTML 200，載入 `/language-school-signup/_next/static/chunks/vinext-SFGYC5lf.js` 等獨立 vinext 資產；初始 scripts 未見共用 storage／consent marker。不是本 repo Next build |
| 獨立 Signup source | `lilaiireland-tw/language-school-signup-page` main `8b47338f89834805d2197f1cf3607c49f10b6c71`，package=`site-creator-vinext-starter`、build=`vinext build`。`app/layout.tsx` 直接安裝 Google tag，沒有共用 capture／CookieConsent；不能用本 repo Signup mock 代表它已接入 |
| WordPress 文章／其他 landing | routing policy 保留 WP ownership；WP origin HTML 不執行 Next layout。首次帶標記降落此處需手動安裝 entry。Next fallback 測試不能證明正式 WP 已接入 |
| CTA／redirect | 保留既有導覽、query、slash、ownership；未新增追蹤 query、路由、Worker 或正式設定 |

可安裝程式及步驟見 [WordPress／獨立 Signup 接入操作](attribution-78-entry-integration.md)。本輪不跨 repo 編輯／部署獨立 Signup；需 Alex 在其既有入口手動接入並核對 Google tags。正式 WP→評估／Signup 仍是 #67 待辦。

## Attribution 契約與保存

最近一次有效標記進站整組覆蓋；無標記站內導航不覆蓋；缺項 null、不混合新舊 Click ID。無來源／未授權／到期／儲存失效皆為 null，不推造 direct、google、Dcard。僅接受營運控制的非個資活動碼；語法驗證無法辨識被誤填的英數個資，#80 須核對標記。

| 欄位 | 格式／權限 | #79 映射 |
| --- | --- | --- |
| utm_source/medium/campaign/content/term | 英數開頭，其餘英數 `_ . -`，≤100 字；analytics | consult 預計 camelCase；Signup 既有 utmSource/Medium/Campaign/Content/Term |
| gclid/gbraid/wbraid | 同安全字元，≤256 字；advertising | Signup 既有 gclid，其餘待後端 |
| landing_path | 僅 pathname ≤200 字，小寫英數 `_ - /`；敏感路徑略過；analytics | Signup 既有 landingPageUrl 以 canonical origin＋path 相容，不附 query |
| source_captured_at | 原 capture UTC ISO，非接收／提交時間；analytics | 新欄待 #79 |

不複製任意 URL、query、referrer、自由文字、個資、credential 或 token。重複 query key 忽略該欄。history handled marker 防止 refresh/back／撤回後重授權重播舊 query；不修改 URL。相同已處理 history entry 的 replaceState 不視為新進站。

| 名稱 | 位置／用途 | 實際期限及狀態 |
| --- | --- | --- |
| `lilai_consent_v1` | 同 host、Path=/、Secure、SameSite=Lax cookie；三類偏好；無提交 ID／個資 | 180 天（15552000 秒），明確儲存選擇時重設。名稱不換；active `v1.abc`，候選 `v2.abc` reader/writer 已支援；政策版本及新期限待核准 |
| `lilai_attribution_v1` | 同 origin localStorage；`{version,capturedAt,data}`，不跨子網域／裝置 | **正式停用，無已核准期限**；測試採 90 天建議值。核准後固定非滑動期限，存取／同步清除到期或撤回欄位；無背景 timer，閒置時不保證即時物理刪除 |
| `history.state.lilaiAttributionHandled` | boolean 防舊 query 重播，無來源／ID | 該 history entry 生命週期，瀏覽器可能復原 session；無自訂長期保存 |
| 待重試來源 snapshot | 記憶體；原提交 ID／合法來源維持，撤回剔除相應欄位 | 元件／頁面生命週期及原 capture 固定到期；不以新 ID 盲重試 |
| Google 端 cookies／事件 | 既有 Ads／GA4，獨立於本站 store | 實際 cookie 名稱、GA4/Ads 保存設定／第三方及跨境由 Alex 核實，不能以本站180天或建議90天代替 |

撤回清除相關 store 與待送 snapshot；重新同意不恢復舊值。歷史後端紀錄依適用依據處理，不能聲稱瀏覽器刪除等於後端全刪。未成交評估首填起12曆月與 cookie 期限是不同規則。

## 待 Alex 核准／#67 真實驗收

1. `/agreement/` V2.1 實際文案、生效日、版本證據、逐筆來源／服務紀錄關聯目的、第三方／跨境、期限及權利，由 Alex 手動更新 WordPress。
2. Cookie 新用途文案、v2 value、重新取得同意及全入口 reader/writer 切換；不自動推定舊 consent，不批次改寫 GAS／歷史同意證據。
3. 瀏覽器 retention（90天僅建議）、cookie 180天是否沿用、GA4／Ads 真實設定及處理依據。不要將所有內部分析都當契約必要。
4. WP／獨立 Signup 安裝版本／hash、CMP／Google tags 相容、HTTPS 同 host cookie、首次帶 UTM WP landing→評估／Signup 兩 intent，redirect、返回、重整、撤回及重授權。mock 不等於正式接入。
5. 375／768／1024／1440px overflow、focus-visible、鍵盤／螢幕閱讀器、console／hydration、Safari／LINE 實機。#79 完成 Signup／Attribution 保存後，再按 #67 核准流程驗真實名單及 PDF／Email／授權不回歸。

## #79 後端交接（本輪未實作）

- **必須承接本輪新候選** backups/issue78-gas/GAS.issue78.discovery-candidate.gs.txt，SHA-256 `4bbf805485902ac1905ddc9487224cc91efcb7c449c259200368ab73d64a977b`；不得回退 PR77 而遺失12碼更新。PR77 原檔／備份及其hash保留，完整候選不上傳GitHub。
- 本輪已完成前端12碼→Proxy→ASSESSMENT_OPTIONS 白名單一致，assessmentInput／public helper 原樣相容，來源以 JSON Array 保存、重複／非法碼拒絕、unknown互斥、other≤200字及防公式注入。不要重做或恢復 legacyAssessmentDiscovery 清空邏輯。
- 評估新 v1 保留 dcardExposure:null；歷史四碼、Sheet欄位／順序保持。不新增獨立曝光題或交叉分析。
- Signup 兩 intent 同步新陣列／other 保存及舊 discoverySource 相容；**不得新增 dcard_exposure**。核對 D1／Notion／匯出，保留歷史、不截斷成單選。UI 答案不代表已保存。
- 同一 attribution schema，可信核對 cookie/version／UTC／form_type、既有 submissionId 或 reference code；client 聲稱不代表已授權。Sheet name-based append、防注入，不動 Queue／Retry／Fallback／Checkpoint／Cache／Lock／算法／PDF／排程。
- 同次提交保留原 ID 及可合法來源；撤回不得重送不允許欄位。Signup 既有 helper 每次呼叫產生新的 Idempotency-Key，本輪不重構、不宣稱 exactly-once。
- Dcard 名單只依 discoveryChannels.includes("dcard")；與 UTM 分開，不回填舊名單。問卷答案、聯繫／行銷授權不送一般量測。
- #80 才處理 GA4 submission_id／Ads transaction_id，須相應新版同意。姓名／Email／電話／LINE／自由文字／Job ID／token 不進一般事件。

## 前輪本地測試與限制（保留歷史證據）

本輪新增的完整私人 GAS 相容／回歸與 payload 修正結果見 [本輪測試及私人候選](attribution-78-gas.md)；下表為前輪測試紀錄。

| 本輪檢查 | 結果 |
| --- | --- |
| npm ci | 632 packages；dependency／lockfile 未改 |
| TypeScript、shared layout、design system | PASS；字型覆蓋979個漢字 |
| attribution／discovery／consent／proxy 單元 | 26 passed、0 failed |
| check:consult、check:consent、check-consult-analytics | PASS |
| Chromium consult＋adapter | 63 passed、0 failed（59 consult＋4 adapter），四寬度及四組 opt-in |
| 最終 adapter 三引擎 × 375／1440px | 12 passed、0 failed（含真實共用 bundle Cookie UI） |
| check:signup | 10 unit PASS；375／768／1440px、兩 intent、返回／多選／清空／互斥／focus／overflow／重試；本地fixture 6 applications／18 jobs，原ST codes保持 |
| production-build analytics | 5 passed、0 failed；既有 funnel／無效ACK／v1-v2 head reader／未知版本／拒絕與撤回，全部Google／GAS攔截 |
| production routing／router | PASS；未改ownership／redirect |
| production-vars npm run build | PASS，19/19 pages；無部署 |
| git diff --check | PASS |

初次 TypeScript 在新增測試的 excess-property 型別錯誤已修正。Firefox 受限環境 newPage 崩潰，允許啟動環境重跑通過；WebKit 拒絕 HTTP Secure-cookie 寫入，改用全攔截 HTTPS localhost，未降低正式 Secure 設定。另一次重跑因 Next build 清掉 entry 測試資產失敗，已改為 suite 自動重建後三引擎12例全通過。375px Signup／評估來源題截圖已目視核對；不代表實機輔助工具驗收。

本地來源為合成資料，Google／GAS／外部 provider 均攔截或 stub；真實站僅唯讀入口盤點。涵蓋12碼、unknown、other 清空／200字、返回、兩 intent、來源選項、v1/v2 reader/writer、不自動遷移、拒絕／撤回、首次帶 UTM 的 WP 文件跨頁及到期。真實 WP／Signup 安裝及後端保存未驗收。前輪未重跑私人 GAS；本輪已對最新完整私人候選執行相容及回歸，詳見本輪交付文件。原 PR77 accepted-candidate 與hash保持原樣。

重現：`npm ci`、`npx tsc --noEmit --incremental false`、`node --import tsx --test tests/attribution/*.test.ts tests/consult-proxy/proxy.test.ts`、`npx tsx scripts/check-consent.ts`、`npx tsx scripts/build-attribution-entry.ts`（先產生本地 JS/CSS）、`npx playwright test --config=playwright.precutover.config.ts attribution.spec.ts consult.spec.ts`、`npm run check:signup`，加 shared-layout／design-system／build／diff 檢查。`next lint` 仍為既有無效 script，本輪未改。
