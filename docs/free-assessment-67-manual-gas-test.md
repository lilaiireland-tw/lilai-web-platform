# #67：沿用現有 Google 資源的手動 GAS Full Test

本輪沿用現有 Google 資源，不再要求獨立隔離資源。**2026-12-04：Alex 已回報單筆真實 Full Test 通過人工驗收；本輪不重跑、不部署。#67 網站真實整合尚未完成。詳見 [最新驗收紀錄](free-assessment-67-local-acceptance.md)。下文操作步驟僅保留歷史追溯，並非再次執行指示。**

## 交付與基準

完整覆蓋檔（本機 ignored 私人檔）：`backups/issue67-gas/GAS.issue67.manual-full-test.gs.txt`。

- 直接以 `backups/issue63-gas/GAS.issue63.gs.txt` 為基礎，只替換 `testFullAssessmentE2E()`、`inspectLatestAssessmentE2E()` 與相鄰測試說明。其他程式宣告均與 PR76 候選一致，沒有再改業務核心。
- 原始 `backups/issue62-gas/GAS.original.gs.txt`、PR75 `backups/issue62-gas/GAS.modified.gs.txt`、PR76 `backups/issue63-gas/GAS.issue63.gs.txt` 均保留未覆寫。
- **不要使用** `backups/issue67-gas/GAS.issue67.staging.gs.txt`；該檔為舊隔離方案、含 placeholder，不是本次交付。
- 原始 SHA-256：`b206bc35d5fb450128c0a89efd5aed20027a24c60759a066ff1d9ef2eba25d61`。
- PR76 SHA-256：`30e81ec4e0be21b591d641453c947d8f77c42d7b97b166ad83ee78074c8b2a37`。
- 本次完整檔 SHA-256：`6ada3fa0f67df9435ed590c6f3998a716d6b39d9e82c5d754e196c08ceb19117`。

2026-12-03 準備期間（歷史紀錄）：已閱讀本機保存的 #67、PR76 本文及空 review-comments 快照，並核對本機合併提交 `dc2e43a`。首次 `gh issue view 67`／`gh pr view 76 --comments` 因網路限制失敗；包含 fetch 的後續指令遭自動審核拒絕，未執行。不再取得遠端狀態、不建立或推送 PR，遵守本輪禁止遠端操作的指示。

## 1. 原資源逐項比較

比較原始 GAS → PR76 → 本次完整檔，以下常數實際值完全相同；精確值留在私人 GAS 及 `backups/issue67-gas/manual-resource-verification.json`，不提交公開文件：

| 項目 | 結果 |
| --- | --- |
| `SPREADSHEET_ID` | 三份相同；仍開啟同一 Spreadsheet |
| `TEMPLATE_ID` | 三份相同；仍複製同一 Slides Template，不修改模板本體 |
| `OUTPUT_FOLDER_ID` | 三份相同；Slides 副本及 PDF 仍輸出原資料夾 |
| `TEAM_EMAIL` | 三份相同：`lilaiireland@gmail.com`；原團隊通知仍寄此信箱 |
| Calendar | 沒有固定 Calendar ID；均使用執行帳號的 `CalendarApp.getDefaultCalendar()`，沒有改用其他 Calendar |
| `RESOURCE_LINK`、`EMAIL_CONTACT`、`INSTAGRAM_CONTACT` | 均與原始相同 |
| Queue／greeting 設定 | `報告佇列` 名稱、worker/greeting handler、Property key/prefix、30 秒喚醒、3 次重試、10 分鐘 stale、60 秒 Cache、2.5 分鐘／3 jobs batch 不變 |
| 時區／Google 服務 | `Asia/Taipei`、下一個台灣 18:11、Spreadsheet/Drive/Slides/Mail/Calendar 服務沿用。Manifest、Scopes、進階 Slides API 設定不在這份 `.gs` 中，須現場核對 |

原始頂層常數中，僅 `BOOKING_LINK`、`STAGE_INFO`、`FRONTEND_STAGE_INFO` 已在先前審核版本改變；本次全部沿用 PR76。`BOOKING_LINK` 由 `https://lilaiireland.com/language-school-signup` 改為 `https://line.me/R/ti/p/@138pukoz`，不是 Google 資源替換。Calendar 呼叫位置由原始 3 處變成 PR76 的 4 處（Hot／一般跟進分別檢查 gate），每處仍取 default Calendar，本次未改。

**相同程式選取方式不等於已核對線上資源**：使用原專案及原執行帳號，確認手動執行者、既有 Trigger 建立者及 Web App 執行身分；不同帳號的 default Calendar 可能不同。本輪未讀取 Google runtime。

## 2. Schema 與自動建立清單

**不需手動新增任何 Sheet 欄位。** `saveToSheet()` 按第一列欄名比對，僅將缺少欄位追加於 `getLastColumn()` 之後；既有欄位不刪除、不重排。新資料使用 `appendRow()`，不清空或覆寫既有客戶列。若缺少舊版標準欄位，也會追加缺少的舊欄，不會只限於新增 16 欄。

原標準 40 欄齊全時，新增以下 16 欄（已存在的跳過）：

```text
contractVersion
submissionId
receivedAt
contactConsent
marketingConsent
privacyNoticeVersion
consentTextVersion
consentSource
consentTimestamp
discoveryChannels
discoveryOther
dcardExposure
contactConsentState
marketingConsentState
contactWithdrawnAt
marketingUnsubscribedAt
```

容量不足時先計算 `requiredWidth`，呼叫 `insertColumnsAfter(getMaxColumns(), 差額)`，再寫入新 header；本機測試以真實欄數上限的 stub 確認呼叫順序與 +16 欄。若 Google 試算表總 cell 限額、保護範圍或權限阻擋，服務仍可能拋錯；不宣稱能繞過限制，不會改成清資料。覆蓋前確認 header 名稱完整且唯一，不合併儲存格，避免重複欄名或錯字造成錯誤對應。

人工管理欄與既有公式儲存格不會被 migration 寫入。新列的 `used_discount`、`discount_outcome`、`final_outcome` 及其他自訂人工欄為空白；**不會複製逐列公式到新列**。ARRAYFORMULA／跨列公式的展開、保護範圍及總列數須現場檢查，不能以本機 stub 保證實際運作。既有 frozen header 設為第一列，是原有行為。

歷史列新增的證據欄保持空白，不回填、也不推定同意。缺證據在授權 gate 視為 unknown／不允許；不代表每個歷史儲存格會被實際填入字串 `unknown`。新版保存的 legacy payload 則明確寫入兩個 State=`unknown`；本次 v1 false/false 測試為 `declined`，false 不會被轉成 unknown。

| 工作表 | 建立方式／欄位 |
| --- | --- |
| `填表資料` | 不存在時由 `saveToSheet()` 自動建立，寫入原 40 欄及新增 16 欄；已存在則僅追加缺欄及新列 |
| `報告佇列` | 不存在時自動建立；八欄原順序完全不變：`Job ID`、`建立時間`、`狀態`、`嘗試次數`、`Data JSON`、`PDF URL`、`錯誤訊息`、`更新時間`。既有表不自動修復錯誤 header，先人工核對 |
| `準確度回饋` | 僅 feedback 流程需要時自動建立；本次 Full Test 不發送 feedback。八欄：時間、姓名、暱稱、Email、出發階段、Lead Quality、回饋結果、需要立即聯繫 |
| `行銷授權紀錄` | 僅 ledger append 時自動建立；六欄固定順序：`email, submissionId, action, recordedAt, evidenceRef, operator`。本次 false/false 測試不建立、不新增 grant，也不要求手動建表。若既有，須保持 header 正確；人工重新訂閱 helper 仍停用 |

## 3. Script Properties

| Property | 手動／自動及用途 |
| --- | --- |
| `CONSULT_GAS_CREDENTIAL` | **手動**；至少 32 字元的現有 server credential。存在就保留，不在本輪任意輪替。只有不存在才由你設定；同步發布時必須與同來源代理設定一致。helper 從 Properties 讀取，經 `_serverCredential` 傳給 doPost；doPost 刪除此欄，不寫入 Sheet／Queue／Logger |
| `CONSULT_E2E_TEST_EMAIL` | **手動新增**；填你控制、明確指定的測試收件信箱，不得用客戶信箱；沒有預設值。它控制學生報告信。團隊通知仍使用既有 `TEAM_EMAIL`，兩者可以相同。程式能檢查格式，無法辨識信箱是否屬於客戶，需由你確認 |
| `CONSULT_APPROVED_POLICY_VERSION` | **人工營運核准後設定**為 `agreement-reference.v1`。不是本次 false/false 報告測試的必要設定；未設定仍能交付報告且不主動聯繫。不應為了測試冒充政策已核准；既有值保持不變。未來授權 true 的整合驗收須正式核准此版本 |
| `LAST_E2E_ASSESSMENT_SUBMISSION_ID` | **測試自動建立**；在 doPost 前保存合法 UUID v4，避免 ACK 中斷後盲重送。成功、失敗都保留 |
| `LAST_E2E_ASSESSMENT_JOB_ID` | **測試 ACK 成功後自動建立**；供 inspector 查詢。若舊 Full Test 已留下此 key，先確認原測試已完成並保存證據，再由你清掉舊測試標記，才能執行新版 |
| `queue_worker_scheduled_at`、`queue_worker_trigger_uid` | **既有程式自動管理**；不可手動偽造、清掉或重設以強行重跑 |
| `greeting_trigger_<dueAt>_<jobId>` | **既有排程自動管理**；相容舊 `greeting_` prefix。false/false 短期方案不會建立此項；不刪除舊任務以讓測試通過 |

沒有新的 Calendar ID、Folder ID、Template ID 或測試模式 Property；不需要 Worker/D1 或另一套 Google 資源。Web App URL、代理 secrets 及退訂 token key 不在本次手動 Full Test 設定範圍，不需為此新增或改動。

## 4. 覆蓋前檢查與舊任務影響

以下須在**儲存新版程式前**完成；helper 的 preflight 只能防止測試自行提交，不能阻止既有 Trigger 在儲存後先執行。

1. 從線上編輯器完整備份目前所有 `.gs`／manifest、部署版本與 URL、Script Properties、所有擁有者的 Trigger 設定及執行身分，保存在私人位置。Repository 原始檔不能代替「目前線上原碼」備份；本輪沒有證據確認二者完全相同。
2. 檢查 `報告佇列` 的 `QUEUED`、`RETRY`、`PROCESSING`，以及 `ERROR` 尚未人工處置的項目。記下 job/submission、attempts、更新時間、PDF URL 及 `_stepState`，確認 Executions 中沒有仍在執行的 PDF／寄信／Queue 任務。`PROCESSING` 超過 10 分鐘會由原核心恢復重試；不要手改狀態或清 checkpoint。
3. 盤點 `greeting_`／`greeting_trigger_` Properties、dueAt、attempts 及 `run25plus8Greeting` Trigger；有待處理項目時先由你決定如何結案。測試 helper 遇任何此 prefix 均中止，不自行刪除、不幫舊客戶補授權。
4. 確認現有 `runAssessmentQueueWorker`、每小時 `fallbackAssessmentQueue`、`run25plus8Greeting` 與其他人工/舊 handler 的 Trigger 清單。核心 handler、Property 與 Queue 格式保留相容，無需全刪全建；本輪不執行 repair、fallback 或重建 Trigger。多帳號建立的 Trigger 不能只看一個帳號就宣稱已全數盤點。
5. 選擇沒有舊 pending／執行中任務、也沒有新客戶進件的維護時段。若無法取得此時段或有無法判斷的舊任務，先不要覆蓋。預檢不能提供全域隔離保證；背景 Worker 仍會依原順序處理其他新進工作。

相對原始 GAS，以下是已審核版本的**既有行為改變**，本次不重構：

- 舊 Queue Data JSON 仍可被原 worker／retry/checkpoint 讀取，**不會重新經過 prepare 自動補齊新版資料**。缺少 submissionId／v1／授權證據時，Hot、一般跟進、25+8 alert/greeting/calendar 均 gate=false。必要報告及團隊通知仍可能執行。
- 舊 `greeting_` payload 可被讀取，但缺證據的到期任務可能因 send helper 直接返回而被 runner 視為完成、刪除 Property；不會等同保留到未來再寄。不要在未盤點下覆蓋。
- 新版 `sendEmailToUser` 驗證 PDF MIME、非空、預期檔名及單檔 ANYONE_WITH_LINK/VIEW。舊 Queue 若已 checkpoint 私密／錯名／無效 PDF，可能從原先可寄變成 RETRY／ERROR；不自動放寬驗證或修改舊檔權限。已 `userEmailSent=true` 不會重寄補件。
- 現有 checkpoint 保留；已建立的舊 Calendar／已寄出的信不會因新版 gate 自動撤銷。`calendarCreated=true` 僅表示流程走過，包含 gate 阻擋而未建立事件的情形。
- 新 doPost 所有入口都要求 credential；有 credential 的 legacy 表單仍支援且未知授權 fail closed，沒有 credential 的舊直接 POST 將 Unauthorized。feedback 另要求 job/submission correlation 與 proof。不能單獨更新正式 `/exec` 讓舊前端／代理失去相容；本次只在編輯器執行，不更新 deployment。
- 有效 contact=true 跟進採台灣週一至週五的 1–2 個工作天規則，Hot 不再無條件立即聯繫；false/unknown 不建跟進。既有排程失敗直寄、10 分鐘 retry 等路徑也會讀 gate。重新訂閱 helper 仍拒絕，歷史 suppression 不清除。

Script Editor 儲存會影響使用最新程式的安裝型 Trigger 及 HEAD 測試入口；即使沒有部署，也不能當成與正式作業完全隔離。版本化 `/exec` 部署通常仍指向舊版本，須人工確認目前 deployment 類型與版本。不要點選「更新部署」或呼叫舊的 `testRun`、`testPdfOnlyV57`、`testQueueRetryAndIdempotency`：這些測試不在本輪安全調整範圍。

## 5. 手動執行步驟

1. 完成前節盤點及私人線上備份。在 Script Properties 保留／設定 `CONSULT_GAS_CREDENTIAL`，新增 `CONSULT_E2E_TEST_EMAIL` 為你指定的信箱。政策版本依實際核准狀態保留；**不用手動新增 Sheet 欄位**。確認團隊通知仍寄 `lilaiireland@gmail.com`。
2. 用 `backups/issue67-gas/GAS.issue67.manual-full-test.gs.txt` 全文取代現有完整 GAS 主程式；避免保留另一份同名函式／const 造成重複宣告。保留原 manifest／已啟用 Slides 服務，使用原帳號與現有 Google 資源。僅儲存，**不更新 Web App deployment**。
3. 在 GAS 編輯器選擇並手動執行 **`testFullAssessmentE2E()` 一次**。如需服務授權，確認是原帳號及原資源。此筆使用 UUID v4、`free-assessment.v1`、TEST 姓名／暱稱、Dcard＋other 來源、false/false，lifeChange/webinar 空白。先走真正 doPost → Sheet → Queue，再由原背景 worker 產 PDF／寄學生信及團隊通知。helper 不直接呼叫 worker、不手動重跑同一 Queue。
4. 成功 ACK 後等待原 `runAssessmentQueueWorker`，通常喚醒設定 30 秒，實際時間由 Google 決定。執行 **`inspectLatestAssessmentE2E()`**；此函式可重複讀取，不寄信、不改 Queue、不排程。若建立 Trigger 失敗，原 hourly fallback 仍可能接手；查看 Executions／Queue，**不要為了等待而重按 Full Test**。
5. 期望 inspector 的 `status=COMPLETED`、`schemaValid=true`、`pdfValid=true`、`noContactEffects=true`、`automatedChecksPassed=true`，兩個 email checkpoint 為 true。Sheet 應只有一筆對應 TEST、兩個 boolean false、兩 State=`declined`、接收／授權時間相同、版本與來源正確；Queue 同 job 僅一列，PDF URL 對應此 TEST 名稱。`calendarStepCompleted=true` 不能當成有建立 Calendar。
6. 人工開啟該 PDF URL，確認在原 Output Folder、檔名含 `TEST-<shortId>`、可閱讀、無未替換 placeholder、stage／Fit Check／雙航線及重播 CTA 正確，lifeChange/webinar 未填不杜撰、來源與授權不出現在報告。確認單檔持鏈可無登入閱讀、不可編輯；不公開整個 Folder／Template。檢查指定學生信箱及原團隊信箱（含垃圾信）均收到正確 TEST 信，學生附件／下載連結可用；Calendar 無此 TEST 跟進事件，沒有 greeting 排程。保存 job/submission、執行結果、PDF 及收件證據，不保存 credential 到 Logger／截圖。

若 ACK 失敗但已有部分寫入，submission marker 仍保留，inspector 可在 job marker 缺失時按 submission 找 Queue。沒有唯一 Queue、資料錯誤或 Drive 權限錯誤會中止讀取；請人工核對，不盲送第二筆、不改 checkpoint、不直接再次執行 worker。原核心寄信與 checkpoint 非原子性仍存在，不能保證逾時／部分失敗絕不重寄；本次測試標記防止操作人反覆提交，不宣稱修復 exactly-once。

## 6. 測試後安全恢復

1. 先保存 inspector 與人工證據。確認該 TEST Queue 已 COMPLETED，沒有 RETRY／PROCESSING／未處置 ERROR、測試 greeting、仍在執行的 Trigger。未完成時先停下人工處置；不要切回舊程式讓它接續重寄或建立未授權 Calendar。
2. 在維護時段，將步驟 4.1 保存的**當時線上原碼**恢復編輯器（所有實際改過的程式檔）。不要自動用 repository original 取代未知的線上版本；只有確認當時線上就是該 original，才可用該備份。保留 Web App deployment 的原版本／URL，不發布新候選。若曾意外更新 deployment，先人工核對版本與 endpoint，不能只靠貼回編輯器恢復服務。
3. Script Properties 保留原值與 Queue/checkpoint；新增測試信箱及兩個 LAST_E2E 標記可先保留供查詢。只有在所有測試工作已結案、證據已保存且確定要開始另一筆測試時，才手動移除兩個 `LAST_E2E_ASSESSMENT_*` 測試標記。本輪不要重測，不輪替 credential、不還原整包舊 Properties 以免蓋掉期間的新狀態。
4. **不要回滾整張 Sheet、刪新增 16 欄、刪 suppression／ledger 或重設 Queue。**保留 TEST 列、完成的 Queue、PDF 作為驗收證據；若日後依營運政策清理，僅以本次 job/submission／PDF ID 精確辨識 TEST，不以「最新一筆」或日期批次刪除。新欄相容原始 header mapping，但舊版程式不實施新版授權 gate；不要讓本輪資料被舊版跟進流程重新消費。
5. 核對原 Trigger／執行帳號及部署版本已回到記錄狀態，等待前端、代理與 GAS 正式同步發布的另一次核准。手動測試成功不構成正式發布授權。

## 7. 2026-12-03 本機驗證及保留驗收（歷史）

- 原始與 PR76 SHA-256 符合 PR76 交付記錄；所有 Google 資源常數相同；候選通過語法解析，除兩個測試函式外所有程式宣告相同。
- PR76 原測試：**41 passed、0 failed、0 skipped**。
- 本次候選：新增 5 項手動測試／安全檢查及原 40 項行為測試，共 **45 passed、0 failed、0 skipped**。原 `#63 uses the exact PR75 baseline, candidate helper and no changed core function` 是要求「整段連舊測試函式也完全不變」的基準限定 assertion，因此只在未修改 PR76 上執行；候選命令明確排除此項，改由新增測試驗證僅兩個測試函式改變。沒有修改舊測試以迎合新版檔案。
- 新增測試涵蓋 UUID／完整 payload、真正 doPost/Sheet/Queue/Email/gate（Google stub）、inspector、重按不新增、缺 credential／信箱／pending Queue／greeting 無寫入、ACK 中斷不盲重送、欄數不足先擴充 +16、歷史資料／人工欄／公式／Queue 不變、legacy unknown。不執行真實 Google 服務，PDF 生成以既有 harness stub 代替，不能視為 PDF 整合 PASS。
- 執行紀錄與重現測試在私人 `backups/issue67-gas/manual-{baseline,candidate}-tests.log`、`manual-full-test.test.ts`。相關環境變數參照既有測試規則；候選命令另使用 `--test-skip-pattern='^#63 uses the exact PR75 baseline, candidate helper and no changed core function$'`。
- 僅 GAS 測試 helper／操作文件改動，沒有前端修改，未重新跑 npm ci、build、browser 或失效的 `next lint`。本機 diff whitespace check 另行確認，不宣稱 Google runtime、真實公式、PDF、信箱、Calendar 或 Trigger 已驗收。

此筆成功只代表手動新版 GAS 單筆必要報告流程通過；以下 **#67 尚未完成**，保留原整合驗收矩陣，不因改用現有 Google 資源而移除：

- 前端 → 同網域 API → 真正 GAS 的四組 opt-in、來源題各種回答／未回答／Dcard 跨題／其他文字、lifeChange 空白、返回及手機 UI。
- ACK 錯誤、逾時、重複點擊、Cache 防重及單次 analytics success，來源／授權不影響計分、不送 PII 到 GA4/Ads。
- Hot/Warm/Nurture、25+8／非25+8、feedback、retry、歷史 unknown、舊 greeting、撤回與退訂、行銷名單 suppression，所有實際信件／Calendar 副作用及兩個工作天規則。
- 各 stage 與實際 Slides 固定 CTA、HTML／純文字／PDF、一致報告交付與分享權限；指定測試信箱真實收件。
- 政策核准／保存 12 個月人工 SOP、退訂實際生效及外部發送限制、舊 payload／入口相容、secrets/endpoint 同步切換及回復。
- `/consult`、canonical、funnel、其他網站及 signup 不回歸，desktop/mobile 375/768/1024/1440、overflow、focus-visible、console/hydration 與實機 Safari／LINE Browser。

不再要求新建 Spreadsheet、Slides、Folder、Calendar 或 GAS 專案；不新增 Worker／D1、不部署、不遠端測試。上述單筆測試已由 Alex 完成人工驗收，不再次執行。後續依最新本地驗收文件完成開發，再統一安排部署及缺少的前後端整合；#67 不關閉。
