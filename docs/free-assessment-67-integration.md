# Issue #67：Staging 真實整合驗收與隔離操作手冊

> 2026-12-07 最終交接改以 [需求矩陣](release-67-final-acceptance.md)、[發布／回復操作卡](release-67-runbook.md)及[人工矩陣](release-67-manual-acceptance.md)為入口。下文保留歷史證據；最新決策不要求重建整套Google資源，沿用現有資源的受控測試仍須Alex另批。本輪僅本地準備、未授權部署或真收件。

> **Current #67 GAS handoff (PR #86, commit 6b027af):** `backups/issue80-gas/GAS.issue80.latest-candidate.gs.txt`; SHA-256 `b05778b018ded1dbb0f5fb3c4802c33fb0d20e62d18303f6ecc66608248e13be`; **197,223 bytes**. This exact local candidate passed the complete private GAS regression **40/40** (no skips). Its #79 original backup, helper-only diff, and manifest remain under ignored `backups/issue80-gas/`. Use this candidate for #67; older paths and test counts below are historical. No deployment or online Apps Script change.


**2026-12-05 #78 補充（優先於下文舊來源題規格）**：來源調查改單一12碼多選，取消獨立 Dcard 題；新 v1 dcardExposure:null、歷史四碼保留。本輪依最新授權同步評估Proxy／GAS12碼來源相容；Signup D1與Attribution保存仍交#79。新私人候選／hash見 [GAS交付](attribution-78-gas.md)，#79須承接此候選，不能退回PR77。中間版不發布。#67 正式驗收須新增 [WP／獨立 Signup 實際安裝與跨頁清單](attribution-78-entry-integration.md)，含版本／hash、首次 UTM WP landing→兩表單及兩 intent、HTTPS 同 host cookie、v1 不授權新增用途、拒絕／撤回／到期／重授權。mock 不代表正式安裝成功。政策 V2.1／v2 及期限未核准前保持追蹤停用。


> **2026-12-04 最新驗收與順序（優先於下文歷史方案）**：Alex 已確認新版 GAS 的單筆真實環境 Full Test 通過人工驗收：Google Sheets Schema、歷史資料、Queue、PDF、Email 及雙授權皆否的限制。這是 GAS 單筆驗收，**不是網站 → Proxy → 真實 GAS 整合 PASS**。目前不部署新版 GAS 或網站，不重跑已通過真實測試，不建立隔離 Google 資源。完整本地盤點、候選封存、剩餘功能與最終整合矩陣見 [前端最終盤點與本地驗收](free-assessment-67-local-acceptance.md)。

> 本文件下文 Phase A/B/C、隔離資源建立、placeholder staging candidate、未執行 Google 測試及「等待 Phase C 才開 PR」均為 **2026-12-03 歷史紀錄**，不再是當前工作前提。沿用的需求矩陣與風險仍保留，但狀態以最新驗收文件為準。後續先完成 #67 本地盤點，再分票完成 #68、#69 開發，最後由 Alex 統一安排部署與尚缺的真實整合驗收；本票不提前實作 #68/#69。

## 1. 範圍、基準與狀態

2026-12-03 Phase A 本地準備。**未部署、未執行 Google 測試、未驗收正式環境。**

| 階段 | 範圍 | 本次狀態 |
| --- | --- | --- |
| Phase A | remote／快照核對、外部依賴、私人 staging candidate、本地回歸、B 手冊、C 矩陣 | 完成本文件及本地交付，測試結果見第 7 節 |
| Phase B | Alex 建立／交付隔離 Google 資源、設定測試專案與既有 Worker | **未開始；等 Alex 資源及明確測試部署授權** |
| Phase C | 已隔離部署的真實 Browser → Google E2E、證據及人工驗收 | **NOT RUN**；等 B 簽核與另外確認執行範圍 |

來源：最新 [Issue #61–#69](https://github.com/lilaiireland-tw/lilai-web-platform/issues/67)、PR #70–#76 本文／留言／review comments，及 [契約](free-assessment-61-contract.md)、[GAS](free-assessment-62-gas.md)、[授權與退訂](free-assessment-63-consent.md)、[ACK](free-assessment-64-ack.md)、[CTA](free-assessment-66-cta.md)。已逐票讀取；PR #70–76 均 MERGED 到 develop；review comments API 均空陣列。#62 有 #64 交接留言，其餘本次讀取的 issue 無留言。舊文件「尚未實作」是當時狀態，以最新 #67、PR76 及本文件為準。

- 已 fetch remote；`origin/develop` = `dc2e43a620a235e70c5cd6386cfb5e2f565dcc1c`。
- PR75 合併：`f68b8639685bff8cf976907df609bf3c7bf316f7`，2026-11-24 22:00:24 UTC。
- PR76 合併：`dc2e43a620a235e70c5cd6386cfb5e2f565dcc1c`，2026-12-03 20:05:01 UTC。
- 分支：`feature/free-assessment-67-integration`，直接從上述 remote develop 建立。
- 原有 `.gitignore`、`next-env.d.ts` 未提交修改保留；未 reset／stash／覆寫其他工作。
- 本次公開變更只有這份文件。私人資源／完整 GAS／差異／政策原檔與 logs 均在既有 ignored `backups/issue67-gas/`。Phase C 完成後才建立整張 #67 唯一 PR 回 develop，本次不開 PR、不啟動發布。

### 快照完整性

| 本地檔案 | bytes | SHA-256 |
| --- | ---: | --- |
| `backups/issue62-gas/GAS.original.gs.txt` | 167721 | `b206bc35d5fb450128c0a89efd5aed20027a24c60759a066ff1d9ef2eba25d61` |
| `backups/issue62-gas/GAS.modified.gs.txt`（PR75） | 179859 | `04aeef14fab2af70d521233a3c60b4c4b02d5243cc6cf47e39f8dddfb502a343` |
| `backups/issue63-gas/GAS.issue63.gs.txt`（PR76 基準） | 184436 | `30e81ec4e0be21b591d641453c947d8f77c42d7b97b166ad83ee78074c8b2a37` |
| `backups/issue67-gas/GAS.issue67.staging.gs.txt`（停用候選） | 185949 | `e372288ad807e0b2ba6e473431a941531b4bd94747f7425f96a8f10e826be0cb` |

前三份逐 byte hash 吻合且未覆寫。PR76 包含逐字相同的最新 `scripts/gas/assessment-compat.js`；helper marker 前與 PR75 相同。AST 比對 28 個保護函式與 original／PR76／staging 相同（僅正規化 CRLF 比較文字），含 Queue、Retry/Fallback、Checkpoint、Lock 所在流程、PDF 生成、評估算法、`getNext1811TaipeiMs`／`run25plus8Greeting`。41 項既有測試另核對重要常數／Cache 行為；completed 60 秒、IN_FLIGHT 20 秒、batch 2.5 分鐘／3 jobs、10 分鐘 greeting retry／最多三次、下一次台灣 18:11 保留。

`git ls-files backups` 及三份 snapshot 的 `git log --all -- <paths>` 無結果，既有 ignore 生效；本地可見 refs 未包含這三份完整 GAS。這不是對所有外部上傳渠道的鑑識保證。**未取得正式完整 Apps Script 專案／manifest／部署版本，不能宣稱單檔與正式部署完全一致。** 重新訂閱 helper 仍一律拒絕，#67 不恢復。

## 2. 外部依賴及實際呼叫盤點

行號均指未改的 PR76 `GAS.issue63.gs.txt`，不是 staging 加入 guard 後行號。已搜尋所有 Google service／HTTP 呼叫及測試入口；不能只替換設定區便視為隔離完成。

| 資源 | 原始程式位置 | 使用函式 | 副作用 | 隔離方式 | 是否需 Alex 手動提供 |
| --- | --- | --- | --- | --- | --- |
| Spreadsheet `SPREADSHEET_ID` | L50、213、913、2875、3936、4005、4019、4069 | getJobQueueSheet、handleAccuracyFeedback、saveToSheet、assessmentRecords、assessmentMarketingEvents／AppendMarketingEvent、assessmentOriginal | 讀問卷／授權，新增 tab／欄／列，撤回更新，Queue claim／checkpoint／error | 全新空資料測試 Sheet；保留 schema，不複製客戶 | 是：ID、owner、無資料 schema／公式 |
| Slides `TEMPLATE_ID` | L54、1585–1655 | createPdfReport → makeCopy／SlidesApp.openById／Slides.Presentations.batchUpdate | 複製模板到輸出 folder，修改副本、刪選分頁、替換 placeholder | 獨立模板副本；原模板僅 Alex 唯讀核對／複製，candidate 只填新 ID | 是：副本 ID、模板及 CTA 審核 |
| Drive `OUTPUT_FOLDER_ID` | L55、1586–1706、3604–3644 | createPdfReport、diagnoseLatestSlidesPdf、diagnoseFullPdfReport | 建 Slides／PDF；單 PDF ANYONE_WITH_LINK/VIEW；finally trash 暫存 Slides；診斷讀取／轉檔 | 獨立受限 folder，與正式 folder ID 不同 | 是：folder ID、權限證據 |
| PDF ID（動態 URL） | L3030–3076 | sendEmailToUser | getFileById、檔名／MIME／size／sharing／download 檢查、getAs、附件寄送 | 只用本次合成資料產生於測試 folder 的 URL；不可提供正式 PDF 做錯誤測試 | 是：B 後生成 |
| `TEAM_EMAIL`／必要團隊信 | L51、1913、3093 | sendTeam25plus8Alert、sendEmailToTeam | 真實寄信；25+8 alert 需有效 contact；必要收件通知不需 opt-in | 換成唯一隔離測試 inbox，四個 MailApp call site 全加 recipient guard | 是：受控 inbox |
| 使用者 `data.email` | L2244、3066 | send25plus8Greeting、sendEmailToUser | 必要報告／非必要 greeting 真實寄信 | 所有案例只使用同一 allowed inbox；同信箱去重／退訂案例依序安排，避免污染 | 是：同一受控 inbox |
| 寄件者、replyTo、固定聯絡信箱 | L58、1578、2233、2485、3018；全部四處 MailApp.sendEmail | MailApp 呼叫者／PDF／HTML CTA | 未顯式設 from／replyTo／cc／bcc；寄件預設依實際執行身分，固定 mailto 可引導回正式團隊 | 獨立測試執行帳號；九個 literal Email 全換測試 inbox；guard 拒絕 cc/bcc/replyTo/from | 是：執行帳號與實收 header 證據 |
| 預設 Calendar | L937、2266、3181、3221 | handleAccuracyFeedback、create25plus8CalendarEvent、createCalendarEvent（一般／Hot） | 建事件、描述含測試資料、email reminders；沒有列出客戶 guest | **四處全改 issue67Calendar → getCalendarById(明確測試 ID)**，不依賴 default | 是：Calendar ID、owner、timezone、ACL |
| Script Properties | L384–592、1974–2106、3425、3449、3951、3972、4030、4079、4085 | Queue trigger 管理、schedule／run25plus8Greeting、測試、consent／credential／proof | 保存 trigger uid/timestamp；greeting_trigger_／greeting_ 含資料、dueAt／attempts；刪除／retry；credentials | 新 Script Project 自有 properties；不複製正式 property dump／舊任務；僅合成 legacy property | 是：新專案，秘密自行填 |
| Properties key | L16–17、46、1949–1951、3425–3452、helper | 上列 | `queue_worker_scheduled_at`、`queue_worker_trigger_uid`、`greeting_trigger_`／`greeting_`、`LAST_E2E_ASSESSMENT_JOB_ID`、`CONSULT_GAS_CREDENTIAL`、`CONSULT_APPROVED_POLICY_VERSION` | key 可同名，存放專案必須不同；policy 未核准保持缺值 | 是：原完整專案其他 keys 尚待比對 |
| CacheService | L137–158、176 | doPost | ScriptCache dedup／IN_FLIGHT／completed／remove | 新專案天然分離，不改 TTL，不當持久去重 | 是：新專案 |
| LockService | L140、248、314、368、398、504、522、677、700、858、889、2024、2872 | doPost、enqueue／process／fallback／repair／cleanup／checkpoint、runGreeting、saveToSheet | wait／tryLock、共享 script lock；saveToSheet waitLock(30000) | 新專案 lock namespace；不改等待／持有／失敗語義 | 是：新專案 |
| Apps Script Triggers | L376–591、2003、2093–2109 | ensureAssessmentQueueWorker、repairAssessmentQueueWorkerOnce、cleanupIdleQueueWorkerTriggers、deleteProjectTriggerByUid、schedule／run25plus8Greeting | 建／刪 Queue 一次性 trigger、greeting 18:11／retry；既有 fallback 安裝狀態未知 | 新專案＋測試帳號建立；不得匯入正式 triggers 或先跑 repair／fallback | 是：原 trigger 清單與測試 owner |
| Web App deployment | doPost L84–201 | 主提交／feedback／direct greeting／withdraw | Sheet／Queue／後續寄信；所有 type 前 credential gate | 新專案新 `/exec`；server-only endpoint 只設既有 staging Platform | 是：deployment version、執行身分、權限、URL |
| Manifest／OAuth | 本地沒有 appsscript.json | 所有 Google services | 存取帳號授權範圍；manifest／library 可能有額外程式 | Alex 備份完整專案比對，測試自行授權；不要沿用正式 Cloud project credentials | 是：manifest、scopes、runtime、timezone、libraries |
| Advanced Slides service | L1645 `Slides.Presentations.batchUpdate` | createPdfReport | 真實 Slides API batch update 副本 | 新測試 Script Services 啟用 Google Slides API；核對 manifest `Slides` v1 | 是；僅 SlidesApp 不足 |
| libraries／其他 advanced services | 單檔未能證明 | 尚待完整專案 | 可能另有外部依賴 | 不猜不存在；未比對不得宣稱環境完整 | 是：名稱、版本、服務與 project 關聯 |
| 外部 HTTP／外部 AI | 全檔搜尋 UrlFetchApp／fetch／HTTP client | 未發現主動 HTTP 呼叫；generateAIAnalysis 為規則計算 | Google 內建服務呼叫仍有副作用；HTML 的 LINE／Instagram／網站／資源 URL 是使用者點擊 | 不新增 LLM／CRM；測試不點正式人工入口；完整專案另核對 | 是：其他專案／人工外掛／suppression 清單 |
| 固定外連 CTA | L52、59、2174、2232、2543–2556、2950、3017 | PDF／Email／資源 dictionary | 點擊後到既有 LINE／Instagram／公開內容，非自動 HTTP | 保留既有連結來源作核對，測試用人工檢閱；不向正式 LINE 發送訊息 | 是：Alex/Arsha 核對實際帳號與手動流程 |
| Cloudflare 三個 CONSULT secrets | wrangler.jsonc、staging-worker.ts、Next API、proxy.ts／unsubscribe.ts | 同網域三條精確 API → OpenNext handler → process.env | POST 隔離 GAS；退訂 GET 不打 GAS；15 秒 bounded transport | 既有 staging Worker 頂層環境專用值，非 Signup/backend/Router secret | 是：Alex 設定，不交對話 |
| logs／traces／匯出 | GAS console／Logger、wrangler observability、exportAssessmentMarketingList | doPost dedup log、PDF/greeting log、診斷／inspector／export | 可能含 Email、PDF bearer link、jobId、token query 等 | 合成資料，私人受限證據；核對遠端 logging 不收 body/query/secret；公開僅去識別摘要 | 是：存取及保存規則 |

### 現有測試函式的使用限制

| 函式 | 實際路徑與副作用 | Phase C 如何使用 |
| --- | --- | --- |
| `testRun` L3254 | prepare→saveToSheet→PDF→使用者／團隊信→Calendar；legacy 無授權應略過聯繫 | 隔離後才可選用必要服務 smoke；不是 v1 全流程證明 |
| `testPdfOnlyV57` L3275 | legacy prepare→createPdfReport，會建／分享 PDF、建／trash Slides；不直接寄信／寫問卷 | 只能在測試模板／folder 先做 PDF smoke |
| `testFullAssessmentE2E` L3338 | 真 doPost／Queue／triggers；僅檢查 TEAM_EMAIL，並將 jobId 寫 property | **原函式不能直接跑新版**：缺 `_serverCredential`，`E2E-TEST-<uuid>` 不符目前 UUID v4 validator。最小方案是 Browser 正常 v1 payload 經 staging Proxy，不擴改核心／不先修舊測試 |
| `inspectLatestAssessmentE2E` L3448 | 讀 property→getJobQueueSheet；後者缺 tab 會建立；印 PDF URL／狀態 | 不是純無副作用讀取；先確認 Queue tab 存在。Browser 案例依 ACK jobId 人工查 Queue，無需偽造 LAST property |
| `diagnoseLatestSlidesPdf` L3600 | 讀 output folder 最新 Slides／轉 PDF blob；不保存新 PDF，但耗用服務／會印 URL | 暫存 Slides 成功後已 trash，找不到屬可預期；不要拿正式 folder 補測 |
| `diagnoseFullPdfReport` L3663 | 合成 legacy 25+8→PDF，建／trash 檔案 | 選用；不能代替四 Stage／opt-in 交付驗收 |
| `testQueueRetryAndIdempotency` L3815 | append／flush Queue、實跑 process，可能寄團隊信／建 Calendar | **不執行**全面可靠性測試／故障注入；本票需求案例採少量受控既有 retry |
| `repairAssessmentQueueWorkerOnce`／fallback／Queue runner／greeting runner | 修改 Queue／Properties／triggers，可能立即處理待辦及寄信 | 不是診斷唯讀函式；先逐筆核對合成任務與副作用才可在 C 執行 |
| `exportAssessmentMarketingList`／withdraw／resubscribe | export 讀表；withdraw 寫 state／首次時間及必要 ledger；resubscribe 立即 throw | 僅隔離用；不可 Logger 印整個名單；resubscribe 預期拒絕，不修改 helper |

## 3. 私人 staging candidate 與隔離安全檢查

本地副本：`backups/issue67-gas/GAS.issue67.staging.gs.txt`；完整 diff：`GAS.issue67.private.diff`；安全自檢：`verify-candidate.mjs`／`candidate-validation.json`。原 PR76 未覆寫。**目前 `ISSUE67_ENABLED=false` 且全部設定是 `REPLACE_ISSUE67_*`，不得執行或部署。** 不把單檔代替完整專案備份。

相對 PR76 的完整設定／防護差異類型：

1. `SPREADSHEET_ID`、`TEMPLATE_ID`、`OUTPUT_FOLDER_ID` 改 placeholder。
2. 九個 literal Email（含 TEAM_EMAIL、EMAIL_CONTACT、報告 HTML mailto、舊測試地址）統一測試 inbox placeholder。Instagram／LINE／公開內容連結未更動；不要藉測試向正式帳號發訊息。
3. 四個 default Calendar call site（feedback、25+8、一般、Hot）改 `issue67Calendar()`；helper 僅 `CalendarApp.getCalendarById(ISSUE67_CALENDAR_ID)`，找不到即 throw，無 default fallback。
4. 四個 MailApp send call site 改 `issue67SendEmail(options)`；只允許精確一個測試 inbox，拒絕其他 to、cc、bcc、replyTo、from，再呼叫一次原 MailApp API。流程／附件／內文結構保留，只替換 literal Email。
5. 新增本地停用旗標、Script ID／effective-user Email guard、Calendar ID／allowed inbox；啟用後仍拒絕 placeholder／`.invalid`；資源常數初始化後檢查 resource placeholders。Script ID 或執行帳號不符就停止，避免誤貼正式專案。

變動函式精確清單：`buildUserEmailHtml`、`create25plus8CalendarEvent`、`createCalendarEvent`、`diagnoseFullPdfReport`、`handleAccuracyFeedback`、`send25plus8Greeting`、`sendEmailToTeam`、`sendEmailToUser`、`sendTeam25plus8Alert`、`testFullAssessmentE2E`、`testPdfOnlyV57`；僅以上替換，另加兩個 staging guard helpers／頂層 gate。28 個保護函式文字無差異；helper 逐字保留。自檢使用 VM stub，未呼叫 Google。

| 安全條件 | A 證據 | B 放行前必填／確認 |
| --- | --- | --- |
| 正式 Sheet／folder／template 不被 candidate 使用 | 原三個 ID 在 candidate 皆不存在；placeholder 停用 | Alex 私下比對新舊 ID 不同，測試帳號無正式寫權 |
| 不寄正式團隊／客戶 | 原 literal Emails 已替換，四個寄送點 guard；拒絕錯收件／cc 的 assert 通過 | 單一測試 inbox、執行帳號與實收 headers；所有合成 payload 同 inbox |
| 不用正式 Calendar | 零 default call、四處明確新 ID | Calendar ID、名稱、ACL、timezone、事件實際 calendarId |
| Trigger／Properties／Cache／Lock 分離 | 新 Script ID／identity gate；目前停用 | 新專案 ID，空 properties／triggers；不複製正式任務 |
| endpoint／Cloudflare secret 分離 | 未讀／設定任何遠端 secret，未向 GAS 發請求 | staging `/exec`、專用 credential／unsubscribe key、Worker 範圍確認 |
| policy fail closed／resubscribe 停用 | helper 保留；測試涵蓋 | policy 缺值起步，核准後才設對應；不解除 suppression |

guard 不能自行證明填入的 ID 是隔離資源，Alex 的資源 owner／ACL／新舊對照及授權仍是必要條件。若新增其他檔案有 MailApp／Calendar／HTTP 呼叫，先補盤點，不直接啟用。

## 4. Alex 的 Phase B 手動操作手冊

以下是**未執行的操作方案**。先提供資源／非秘密設定及明確授權，再逐節操作；A 結束不代表授權。使用獨立測試 Google 執行帳號，避免瀏覽器多帳號混用。不得直接覆寫目前正式 Apps Script，不擅自開新付費 Google Cloud project。

### B1：備份與唯讀來源對照（Alex）

1. 以目前正式專案 owner 打開 Apps Script，記錄「專案設定」Script ID／時區／runtime／關聯 Google Cloud project；於設定勾選在編輯器顯示 `appsscript.json`。
2. 將**所有** `.gs`、HTML、manifest 逐檔保存於受限私人備份，記檔名、擷取 UTC、SHA-256；原本已有受管控匯出方式可沿用，不要求新裝 clasp。不要將 Properties／OAuth token 印到 console 或傳對話。
3. 在 manifest／服務與 Libraries 面板記 scopes、`enabledAdvancedServices`、libraries ID／版本；核對是否有本地單檔外的觸發／HTTP／寄信程式。不得執行正式 test 函式來驗證。
4. 「部署→管理部署」逐一記部署 ID、版本、描述、執行身分、誰可存取、啟用狀態；將既有正式前端／WP 直送 endpoint 對回 deployment，僅放私人表。
5. Triggers 面板與各建立者的「我的觸發條件」記 handler、種類、頻率、owner、最近結果；不同帳號建立的 trigger 不能只看一個帳號就視為全部。唯讀盤點 Properties keys／舊 Queue／greeting 任務數，秘密另存受控管理處，不複製到測試。
6. 比對 PR76 完整 candidate 與正式全專案；若不同，列差異及影響交審，不把 PR76 單檔直接覆蓋正式版。

### B2：獨立 Google Sheets（Alex）

1. 新建空白 Spreadsheet，命名標示 `ISSUE67 TEST`，由測試帳號擁有；共用限 Alex／Arsha／測試執行身分。不要對原表按「建立副本」複製整份客戶資料，再刪資料也不算沒有複製。
2. Alex 先從原表唯讀記錄每個必要 tab 的欄名順序、欄寬、日期格式、驗證規則、隱藏欄、保護範圍、公式／命名範圍。僅將**沒有資料的 header 與必要格式／公式範本**放進新表；檢查公式無 `IMPORTRANGE`、外部連接或正式 Sheet ID。若公式引用客戶資料／其他 tabs，先做無資料 schema，再合成 fixture；不能直接複製含資料 tab。
3. 「填表資料」及「報告佇列」可由 `saveToSheet`／`getJobQueueSheet` 自動建立；但要驗證原欄順序／人工欄／公式，先建立「填表資料」並依核實 header 放置原欄與 `used_discount`／`discount_outcome`／`final_outcome`，不要重排。GAS appendRow 不會替未知人工欄自動複製公式；合成一列後核對 formula 範本如何延伸，未確認列 blocker。
4. Queue 缺 tab 時會自動建，八欄依序為 `Job ID, 建立時間, 狀態, 嘗試次數, Data JSON, PDF URL, 錯誤訊息, 更新時間`；若預建必須完全同序，不另插欄。處理中不可排序／移動 Queue rows。
5. 「準確度回饋」由 feedback 首次建立，八欄為 `時間, 姓名, 暱稱, Email, 出發階段, Lead Quality, 回饋結果, 需要立即聯繫`。其他實際公式依賴 tabs 需先由 Alex 提供無資料結構；本地單檔不知其存在，不能猜。
6. Spreadsheet URL `/spreadsheets/d/<ID>/edit` 中間即 ID，保存私人設定表；檔案→設定核對時區 Asia/Taipei 及地區／日期格式。
7. Phase C 第一次合成 v1 提交後，舊欄與公式無移動，缺少欄 append 到右邊。逐一比對以下 **16 欄**，不用手改 boolean 為字串：

   `contractVersion, submissionId, receivedAt, contactConsent, marketingConsent, privacyNoticeVersion, consentTextVersion, consentSource, consentTimestamp, discoveryChannels, discoveryOther, dcardExposure, contactConsentState, marketingConsentState, contactWithdrawnAt, marketingUnsubscribedAt`。

8. v1 false 為 boolean false；空來源 `[]` JSON、Other 空字串、Dcard 空白不同於 `no_recall`／unknown；UTC `receivedAt=consentTimestamp`；撤回只更新 state／首次撤回時間，原 boolean／版本／初次日期不變。legacy 缺同意空白／unknown，不能回填 granted。
9. 「行銷授權紀錄」**正常新表提交不會自動寫 grant**；缺 tab 時 read 回空，首次退訂一般先更新原列，沒有 latest grant 就不新增 ledger。只有既有 ledger 最新 grant 需追加 withdraw 時，append helper 才建 tab。不要為了「看到 tab」啟用 resubscribe 或手造真授權。C 若需歷史 grant fixture，僅在測試表放合成歷史資料，header 精確 `email,submissionId,action,recordedAt,evidenceRef,operator`，驗證損壞 fail closed 與歷史 suppression；不改正式表。

### B3：獨立 Slides 模板（Alex／Arsha）

1. Alex 以原模板檢閱權打開 Slides，檔案→建立副本→整份簡報；存到測試帳號的受限測試位置，不移動／修改原版，不複製含客戶內容的報告當模板。
2. URL `/presentation/d/<ID>/edit` 中間為新 Template ID。分享設定「限制」，僅測試執行身分／驗收者；確認沒有繼承公開資料夾權限。
3. Arsha 在副本逐頁盤點固定文字、speaker notes／master/layout／隱藏頁／群組形狀／超連結，記實際頁碼。**Page 10** 是已知固定 CTA 線索，其他頁碼需實際檢閱，A 未取得 Slides 不能宣稱已改。
4. 固定 CTA 統一為「可回信或 LINE 免費索取《歐洲漫遊錄》重播，由團隊手動開放；觀看後可預約免費一對一諮詢」。四 Stage 及 25+8 都保留。刪除固定無條件跟進、等聯繫才給影片、已停用付費 CTA。若要提 1–2 工作天，只用既有動態有效 contact 文案，不把固定文字寫給所有人；不加入影片 URL／自動權限。
5. 不改 `{{placeholder}}` 拼字／括號／大小寫、stage／route tags、頁面尺寸、母片、字體、群組與圖片；只改已確認固定文字。先保留副本前後截圖／文字清單；LINE／回信入口依既有已確認來源核對，不猜新連結。
6. C 生成每個 Stage／一般及 25+8 代表 PDF 後逐頁比對：無殘留 placeholder、文字不截斷、雙航線完整、lifeChange 空白不杜撰、來源／授權／非必要聯絡資料不出現在 PDF。生成流程只改 `makeCopy` 的副本，不寫入測試模板本身。

### B4：獨立 Drive 輸出資料夾（Alex）

1. 在測試帳號 Drive 建新的 `ISSUE67 PDF OUTPUT` folder，和 Slides 模板分開；分享設「限制」，確認父 folder／Shared Drive 沒有 anyone／公開網域繼承權限。
2. URL `/drive/folders/<ID>` 為 Folder ID，保存私人表；給測試執行帳號必要存取。不要移動正式 PDF 或將正式 folder ID 放 candidate。
3. C 新 PDF 生成後，僅該單檔應為 ANYONE_WITH_LINK／VIEW。分享 UI 確認「知道連結的任何人／檢視者」；無登入視窗開該檔，能讀、不能編輯，檔名／內容與該 case 一致；不要公開 bearer link 作證據。
4. 回到測試 folder 與模板，再確認都仍「限制」；無登入不可列 folder／開 template。附件與下載 link 另對回收件匣；暫存 Slides 應按 finally 進 trash，失敗也查殘留。測試證據私存，公開只記 case／hash／權限結果。

### B5：獨立 Calendar（Alex）

1. 測試帳號 Google Calendar→其他日曆旁 `+`→建立新日曆，命名 `ISSUE67 TEST FOLLOWUP`，時區選台北；不把正式團隊加入訪客／通知。
2. 日曆設定→整合日曆→複製 **Calendar ID**（不是公開 URL／iCal URL）；只放私人 candidate 的 `ISSUE67_CALENDAR_ID`。
3. ACL 不公開、只給測試執行身分及驗收者；該帳號的預設 Calendar 不作為測試目標。四個呼叫全用 `getCalendarById`，已沒有 default fallback。
4. 同時核對 Apps Script 專案時區及 Calendar 時區均 Asia/Taipei；截圖記值。C 實際事件詳情的日曆名稱／ID 對回測試 calendar；檢查一般、Hot、25+8、feedback 事件、提醒通知與日期；正式 Calendar 無本次 case 事件。
5. 首次聯繫下一個台灣工作天；週五→週一，第二工作天週二，不加國定假日。18:11 greeting 是獨立原排程，不代表真人已聯繫。

### B6：獨立 Apps Script 與授權（Alex）

1. B1 備份完成後，以測試帳號在 Apps Script 建**新獨立 Script Project**，不要用正式專案「新部署」冒充隔離。不擅自建立付費 Cloud project；Workspace 若要求管理者設定／API 啟用，停下交 Alex 確認。
2. 記新 Script ID／有效執行帳號。貼入私人 staging candidate **一次**；它已含 options/helper，勿再追加同名 `assessment-compat.js`。先維持停用。若完整原專案另有必要檔案，先檢閱／隔離所有服務呼叫再加入，不能盲貼。
3. 專案設定顯示 manifest：依已核實原專案保留 V8、必要 manifest 配置，測試時區 Asia/Taipei；服務 `+` 啟用 Google Slides API（識別符 `Slides`，v1）。`SlidesApp` 不等於 advanced `Slides.Presentations.batchUpdate`；若用標準 Cloud project，依管理者核准啟用對應 API。依 [Google advanced services](https://developers.google.com/apps-script/guides/services/advanced) 核對，不臆造 libraries。
4. 審查實際 scopes：Sheets、Drive（含副本／PDF分享／trash）、Presentations、Calendar、send_mail、script.scriptapp（trigger），以及 staging guard 所需有效使用者識別權限。以完整 manifest／自動偵測與授權畫面為準，不能宣稱已取得精確正式 scopes；異常額外 scopes 先查來源。參考 [Google scopes](https://developers.google.com/apps-script/concepts/scopes)。
5. 在本地 candidate 替換三個 resource ID、全部 `REPLACE_ISSUE67_MAILBOX@example.invalid`、`ISSUE67_ALLOWED_MAILBOX`、`ISSUE67_EXECUTOR`、`ISSUE67_SCRIPT_ID`、`ISSUE67_CALENDAR_ID`。重複 mailbox placeholder 全部換成同一專用 inbox，勿只換 TEAM_EMAIL。保留 guard；新 ID 私下與正式比對不同。
6. 先檢查零 `REPLACE_ISSUE67_`／`.invalid`、零 `getDefaultCalendar()`；完整 diff 只含第 3 節設定／防護。記新 candidate hash。所有隔離設定及明確授權具備後才將 `ISSUE67_ENABLED=true`，更新新專案；這是 Phase B 人工放行，A 不做。
7. 新專案「專案設定→指令碼屬性」僅設 `CONSULT_GAS_CREDENTIAL`，值為專用隨機至少 32 字元；與 staging Platform 完全相同，不能出現在程式碼／URL／log／對話。**不要設 `CONSULT_UNSUBSCRIBE_SECRET` 到 GAS。** policy 核對／核准前不設 `CONSULT_APPROVED_POLICY_VERSION`；設定存在不是核准證據。
8. 先用純設定／讀取測試資源的私人小函式完成必要 OAuth 授權（不呼叫 testRun／Queue／寄信）；授權畫面確認目前是測試帳號、專案名稱及必要 scopes。若 top-level identity guard 在尚未完成授權時拒絕，先核對帳號／授權，不刪 guard。可在同一新專案另放僅唯讀的 preflight 函式，逐項 read 新 Sheet／Calendar 名稱／模板 metadata；由 Alex 審查後授權，不能因此呼叫正式資源。
9. 新專案 Triggers 初始應空白。不要匯入正式 trigger IDs／properties／舊 Queue；C 首次 enqueue 自建 Queue worker，greeting 在有效 contact 下自建 18:11 trigger。fallback 的週期／建立者先對照原專案清單，未核實不臆建。Installable trigger 以建立者身分執行，參考 [Google triggers](https://developers.google.com/apps-script/guides/triggers/installable)；每個 trigger 的帳號需等於 guard 的測試執行身分。
10. 明確部署授權後，部署→新增部署→網頁應用程式：名稱標 TEST，執行身分為隔離測試帳號。Cloudflare server 不能登入 Google，若組織允許，存取選允許未登入呼叫的選項；公開入口仍由 credential 驗證，不能撤掉驗證。若組織政策禁止匿名 Web App，列 blocker，不能換正式帳號繞過。
11. 授權後記 deployment ID／version／執行身分／存取設定／UTC；保存 `/exec` URL（**不是 `/dev`**）到私人資源表，再由 Alex 設 Worker endpoint。只部署新測試專案，不操作正式部署。參考 [Google Web Apps](https://developers.google.com/apps-script/guides/web)。
12. Executions／Triggers 檢查新專案／建立者，記 run ID 與時間，不公開 Email／PDF URL／credential。暫停測試時只停新測試 triggers／撤下測試部署，保留證據；不可對正式 triggers 批次清理。

### B7：Cloudflare staging runtime 與命令（Alex；全部未執行）

實際依據：根 `wrangler.jsonc` 的 `name=lilai-web-platform-staging`、`main=cloudflare/staging-worker.ts`、`routes=[]`、`workers_dev=true`、`preview_urls=false`，**沒有 `env.staging`**。使用既有 `https://lilai-web-platform-staging.lilaiireland.workers.dev`；不新增 Worker／preview hostname。

`staging-worker.ts` 先處理既有 Signup 兩個 API，consult 三個精確 API 直接交 OpenNext handler，之後才 read-only guard。Consult 不走 `SIGNUP_BACKEND` service，不需新 Router。`CONSULT_*` 由 Next runtime `process.env` 讀取，nodejs_compat 已存在。

| 設定 | 實際 runtime／Worker／環境 | 來源／邊界 |
| --- | --- | --- |
| CONSULT_GAS_ENDPOINT | 既有 `lilai-web-platform-staging` 頂層 Worker runtime secret | 新隔離 GAS `/exec`；不是 build-time public var，不用 `--env staging` |
| CONSULT_GAS_CREDENTIAL | 同上；隔離 GAS Script Properties 同名 | 至少 32 隨機字元，兩端完全一致；非正式 credential |
| CONSULT_UNSUBSCRIBE_SECRET | 同上；受限本機產退訂 link 工具 process env 同值 | 獨立 32-byte 隨機 key／64 位 hex；不給 GAS、不共用 credential／正式 key |
| CONSULT_APPROVED_POLICY_VERSION | **僅隔離 GAS Script Properties** | 核准證據完成才設 `agreement-reference.v1`；不放 Worker 代替核准 |
| SITE_DEPLOYMENT_ENV／EVENT_DEPLOYMENT_ENV 等 | wrangler.jsonc 原 vars／既有 build pipeline | staging／preview，保留既有公開 canonical；不得套 production artifact 作 staging |

不把 CONSULT secrets 設到 production Platform、Production Router、Signup Worker 或 GitHub public vars。GitHub `staging` environment 的 `CLOUDFLARE_API_TOKEN` 是部署權限，不是 GAS credential；其權限由 Alex 限在既有帳號／Worker，勿回傳秘密。

Windows PowerShell（在 repo 根目錄；Git Bash 可用同樣 npx 命令，去除 `.cmd`）：

```powershell
# 本階段只供核對；設定與部署須 Alex 另行授權。
npx.cmd wrangler --version
npx.cmd wrangler secret put --help
npx.cmd wrangler versions secret put --help

# 下三行會立即更新部署版本！只在 B 明確授權、核對既有 Worker 後逐一執行。
# 每次於互動 prompt 安全貼入，不在命令列附 value。
npx.cmd wrangler secret put CONSULT_GAS_ENDPOINT --config wrangler.jsonc --name lilai-web-platform-staging
npx.cmd wrangler secret put CONSULT_GAS_CREDENTIAL --config wrangler.jsonc --name lilai-web-platform-staging
npx.cmd wrangler secret put CONSULT_UNSUBSCRIBE_SECRET --config wrangler.jsonc --name lilai-web-platform-staging
```

已用本地 `wrangler@4.148.0` help 核對上述 flags。`secret put` 會建 version 並立即部署；若要先保存未啟用版本，可改用同 flags 的 `wrangler versions secret put`，由 Alex 記錄 version 並另行核准 activation，不能把尚未啟用版本說成 runtime 已更新。見 [Cloudflare secrets](https://developers.cloudflare.com/workers/configuration/secrets/)。對既有仍可能連正式 Google 的 staging 程式，先停測試流量／核對 outbound；不要逐步切 secret 時讓不相容配置收件。缺任何 key 時應 503。

用受控 password manager 生成並保管 key；如需本機生成 32-byte key 並直接放剪貼簿（不輸出、不留 shell history 明文）：

```powershell
$key67 = New-Object byte[] 32
$rng67 = [Security.Cryptography.RandomNumberGenerator]::Create()
$rng67.GetBytes($key67)
Set-Clipboard -Value (($key67 | ForEach-Object { $_.ToString('x2') }) -join '')
$rng67.Dispose()
Remove-Variable key67, rng67
# 在秘密管理器保存後，用 Ctrl+V 貼入對應 secret prompt；不用在 chat 回報。
# credential 與 unsubscribe 各自重新生成一次，不能重用。
Set-Clipboard -Value ''
```

Git Bash 可先用 password manager 生成；Windows 的等價剪貼簿命令 `node -e 'process.stdout.write(require("node:crypto").randomBytes(32).toString("hex"))' | clip.exe`，同樣不把值顯示／貼對話。請勿在 PowerShell transcript／螢幕錄影中處理秘密。

Phase C 獲准且已有隔離 GAS 最小有效名單後，離線組退訂 link 的 PowerShell 操作如下；輸入值須與該 Worker 的 unsubscribe key 相同，不能用 GAS credential。`input.json` 只含合成測試名單的 email/submissionId，輸出檔必須尚不存在。這個工具不寄信、不讀 Google；不要把輸出 CSV/token 放公開證據。

```powershell
$secret67 = Read-Host '隔離用 CONSULT_UNSUBSCRIBE_SECRET（不顯示）' -AsSecureString
$env:CONSULT_UNSUBSCRIBE_SECRET = [Net.NetworkCredential]::new('', $secret67).Password
try {
  npx.cmd tsx scripts/create-unsubscribe-links.ts backups/issue67-gas/input.json backups/issue67-gas/new-output.csv staging
} finally {
  Remove-Item Env:CONSULT_UNSUBSCRIBE_SECRET
  Remove-Variable secret67
}
```

既有 `.github/workflows/staging.yml`：PR/develop verify；只有 develop 且 `CLOUDFLARE_STAGING_ENABLED=true` 才進 environment=staging deploy，須 Access confirmed。`scripts/cloudflare-staging.ts` 的 `cf:deploy` **先執行既有 Signup staging remote D1 migration／部署 private Signup，再部署 Platform**，不是只部署 consult。不得在 feature 分支偽造 GITHUB_REF 執行，也不使用 bootstrap-access（Worker 已存在）。本票不新增 CI gate／改 pipeline；Alex 必須先核對 dashboard 實際版本、Access、workflow gate、Signup staging 影響及允許的部署窗口，未取得授權不按 Run workflow、不推 develop 觸發部署。後續整張 #67 只有一 PR，Phase B 的測試程式部署方式與版本須 Alex 明確核准，不能默認提前合併半成品。

## 5. 所需資源與非秘密交接表

請 Alex 用**受限私人檔案／秘密管理器**交接，repo 僅記「已取得／核對時間」。資源 ID 不是密碼，但仍不得公開在工單／本文件。

| 項目 | 誰操作／交付 | 目前 |
| --- | --- | --- |
| 測試執行帳號、allowed inbox、Script ID | Alex B1/B6，記 owner／用途；只需非秘密識別資料 | 未取得 |
| 測試 Spreadsheet ID＋無客戶 schema／公式 | Alex B2，逐欄／tab 對照 | 未取得 |
| 測試 Slides Template ID＋固定 CTA 審核 | Alex／Arsha B3，前後頁面證據 | 未取得 |
| 測試 PDF Folder ID＋ACL | Alex B4，與模板分離 | 未取得 |
| 測試 Calendar ID＋timezone／ACL | Alex B5；驗證實際 getCalendarById | 未取得 |
| 完整正式專案唯讀備份／manifest／deployments／triggers | Alex B1；私人保存，確認 PR76 差異 | 未取得 |
| 測試 manifest／scopes／advanced Slides／libraries 清單 | Alex B6，按實際必要配置 | 未取得 |
| 測試 deployment version／`/exec` URL | Alex B6；只進私人設定與 runtime secret | 未取得 |
| GAS credential／unsubscribe key | Alex 直接設 B6/B7；只回報「已設／同值核對」，不交秘密 | 未設定、未讀遠端 |
| 政策修訂、版本／生效日／snapshot hash 與核准者 | Alex 第 6 節；不以 property 代證據 | 有 V2.0 快照，內容／版本對應未核准 |
| Cloudflare 既有 staging version／Access／workflow gate／部署範圍授權 | Alex B7；不新增 Worker／DB | 未讀遠端／未授權 |
| 外部 suppression／人工名單／實際 sender／CRM 有無 | Alex；目前單檔未見 EDM sender | 待外部核對；不建平台、不寄行銷 |

## 6. 公開政策、告知與 Slides 核對

2026-12-03 公開 [agreement](https://lilaiireland.com/agreement/) web 工具不可讀，但直接唯讀 HTTP **200** 取得 V2.0 HTML。私人 `agreement.html`／`agreement-text.txt` 保存完整快照；HTML hash `ccfaf3201457122c572e7558d6a513b0243ecd6f88e21c462cac9d701a53560c`，抽取文字 UTF-8 hash `b169de7a6dc868bef73fd2d169351b17bbfd70517a253e6718bb0b24f6273f3b`。HTML 經 PowerShell 解碼保存，不冒稱原始 wire bytes；動態網站整頁 hash 可能隨導覽改變，政策實際 revision／生效日仍需 Alex 確認並保留正文快照。未修改 WordPress。

| 需求 | 實讀 V2.0 結果 | 判定／處置 |
| --- | --- | --- |
| 免費評估目的／資料類別／服務依據 | 第 2–4 節有本次紀錄、個人化規則／報告／必要回覆、無正式申請自動授權 | 文字已涵蓋；實際適用依據／蒐集者事實由 Alex 核實 |
| 必要服務／獨立主動聯繫 | 第 6 節分開，未選擇不依 Lead 主動跟進 | 與第一／第五步方向一致 |
| Email 行銷 | 第 6 節自願、非必要、不同渠道不可互推 | UI 明確僅 Email；本流程不啟用其他渠道，仍須實際 sender gate |
| 退訂／撤回 | 第 6／11 節有免費撤回、停止後續用途、必要服務不受影響 | C 真 browser POST／寫入／後續排除未測；聯絡 Email 在靜態 HTML 被 Cloudflare 混淆為 protected，Alex 必須實際瀏覽器點擊／回信核對，不猜實際地址 |
| Google 服務 | 第 8 節列 Apps Script／Sheets／Drive／Gmail「等」 | **未明列 Slides／Calendar 及跟進事件用途**；建議補明，其他實際跨境／Notion 使用仍需事實核實 |
| PDF 分享 | 未見單檔持鏈可無登入讀取／轉傳風險說明 | **blocker：補已定案機制** |
| 未成交 12 個曆月 | 第 10.1 仍依服務完成／最後有效互動等判斷期限 | **blocker：與首次填表起算規格不符**，不能用最後互動延長 |
| 個資權利 | 第 11 節列閱覽／複製／更正／停止／刪除／撤回，身份核實及窗口 | 文字存在；實際窗口及人工履行能力待 Alex 確認 |
| 政策版本／日期 | 頁面寫 V2.0，未見明確生效日 | **blocker：尚無 V2.0 ↔ agreement-reference.v1 的核准 revision／生效日對照** |

最小建議補充（交 Alex 審核後自行更新 WordPress，並非法律核准或整份政策重寫）：

- 第 10.1 改為：「未成交的免費評估資料，自首次填表日（後端首次接收日期）起保存 12 個曆月；後續互動、寄信、重試或背景任務不重新起算。到期且無其他合法保存依據時，刪除或適當匿名化。正式服務、法定義務、必要同意證據及最小退訂抑制紀錄另依其目的與必要期限分類處理。」一般諮詢的其他規則若不同需清楚分開，不替營運擴定。
- 第 8 節補：「Google Slides 用於評估報告模板與產生 PDF；Google Calendar 用於具有有效本次主動聯繫授權者的跟進事件及提醒。」依完整專案事實確認。
- 報告交付補：「評估報告以 Email 附件及專屬 Google Drive PDF 連結交付。僅該單一 PDF 設為持連結可檢視、無須登入且不可編輯；連結被轉傳後，持有人亦可能閱讀。模板、資料夾及報告清單不公開。請妥善保管連結；報告納入資料保存及權利處理範圍。」
- 加實際版本／生效日，由 Alex 核准，不杜撰日期；保存新舊正文／WP revision／hash／核准者／時間，明確登記 `agreement-reference.v1` 對應哪一份已公布且核准的正文。

`src/components/consult/consult-content.ts` 是第一步 short／第五步 full、兩 checkbox labels/hints 與版本單一來源。已讀取文字：必要評估／結果／服務回覆；正式申請另告知；contact 只限本次個別聯繫；marketing 只 Email，取消不影響完整結果。皆連指定 `/agreement/`，無強制閱讀 checkbox。版本仍為 `agreement-reference.v1`／`free-assessment-consent.v1`，**不是 V2.0 已核准證據**。已保存私人 `consult-content.snapshot.ts`，SHA-256 `b1738eba0e6402dd2319993cce09827de18b60d12ed56195635997afa41c90a8`；Alex 對照核准時再記 commit 與實際政策正文 hash，未完成兩用途 fail closed。

Slides 實檔未取得，Page 10／其他固定 CTA、模板權限、四 Stage／25+8 PDF 均 **BLOCKED**；文字程式碼已檢閱不能當實際版面驗收。

基本人工保存／權利處理：Alex 指定負責人，以首次接收日＋12 個曆月作受限到期清單，每月人工核對未成交／正式服務／合法例外；涵蓋 Sheet、Queue JSON/checkpoint、Properties、PDF／trash Slides、Email、Calendar、匯出／備份。先核對 active Queue 不移列、不批刪；必要同意證據與最小 suppression 另分類，不能刪 withdrawn 後讓匿名重填復活。權利請求先透過已知管道作合理身份核實，記 requestRef／分派／適用處理期限／完成狀態，不將個資放 repo。這是上線前基本可操作方案，不提前實作 #69 自動化，也不在正式資料執行刪除。

## 7. 本地回歸與重現

Historical PR77/PR76 test command follows for audit only. For the current private GAS regression, use the #86 candidate and `GAS_MODIFIED_PATH` in [the #79 handoff](submission-attribution-79.md); do not use the older path below.

```powershell
$env:GAS_ORIGINAL_PATH = (Resolve-Path backups/issue62-gas/GAS.original.gs.txt).Path
$env:GAS_BEFORE_PATH = (Resolve-Path backups/issue62-gas/GAS.before-round3.gs.txt).Path
$env:GAS_PR75_PATH = (Resolve-Path backups/issue62-gas/GAS.modified.gs.txt).Path
$env:GAS_MODIFIED_PATH = (Resolve-Path backups/issue63-gas/GAS.issue63.gs.txt).Path
npm.cmd ci
node --import tsx --test tests/consult-proxy/*.test.ts tests/consult-proxy/*.test.mjs
npx.cmd playwright test --config playwright.consult-unsubscribe.config.ts
npx.cmd playwright test --config playwright.precutover.config.ts --project=chromium tests/precutover/consult.spec.ts
npx.cmd tsx scripts/check-shared-layout.ts
npx.cmd tsx scripts/check-design-system.ts
npm.cmd run check:consult
npx.cmd tsx scripts/check-consult-analytics.ts
npm.cmd run check:production-routing
npm.cmd run check:production-route-safety
npm.cmd run check:production-router
npm.cmd run signup:test
npm.cmd run check:signup-staging
npm.cmd run check:signup
npm.cmd run signup:typecheck
# dev server／型別產物檢查須依序結束，再跑 build／analytics／tsc。
$config67 = Get-Content -Raw cloudflare/production-platform.jsonc | ConvertFrom-Json
$config67.vars.psobject.Properties | ForEach-Object { [Environment]::SetEnvironmentVariable($_.Name, [string]$_.Value, 'Process') }
npm.cmd run build
npx.cmd playwright test --config playwright.consult-analytics.config.ts
npx.cmd tsc --noEmit --incremental false
git diff --check
```

結果與私人 logs：

| 檢查 | Phase A 結果 |
| --- | --- |
| npm ci | PASS，632 packages；未改依賴／lockfile；既有 deprecated／allow-scripts 提示未擴修 |
| GAS／Proxy | **41 PASS、0 FAIL、0 skipped**（1.42s） |
| 退訂 Chromium／Firefox／WebKit | 沙箱內 6 PASS／Firefox 3 Target crashed；沙箱外全套重跑 **9 PASS、0 FAIL、0 skipped**（4.8s） |
| staging candidate 私人自檢 | PASS：28 保護函式／最新 helper／語法／placeholder 停用／mail guard／零 default Calendar／原正式三個資源 ID 不存在 |
| Signup backend | **26 PASS、0 FAIL、0 skipped** |
| Consultation Playwright | **49 PASS、0 FAIL、0 skipped**（7.2m）；Chromium，既有四寬度／32 組結果矩陣／填答／retry／feedback fixtures |
| Shared layout／Design system | 各自 PASS；本地 WP fixture／977 Han 字型 coverage／共用 Button 檢查 |
| check:consult／check-consult-analytics.ts | 各自 PASS；計分、32 組 CTA／guard／UTM及分析參數邊界 |
| check:production-routing／check:production-route-safety／check:production-router | 三項各自 PASS；repository／mock runtime，非遠端 Dashboard 驗證 |
| check:signup-staging | **9 PASS、0 FAIL、0 skipped**；local simulated staging D1／Service Bindings／outbound fixtures |
| check:signup | **10 unit PASS、0 FAIL、0 skipped**；另 browser 375/768/1440 PASS，local D1 6 applications／18 jobs，外部 provider 全 mock |
| signup:typecheck | PASS；初次沙箱內 Wrangler log 檔 EPERM，沙箱外重跑 typegen＋worker tsc 通過，無部署 |
| Build | PASS，19/19 pages，既有 production-platform vars；本地 Next build，非 Cloudflare 打包／部署 |
| Analytics Playwright | **4 PASS、0 FAIL、0 skipped**（11.5s）；本地 production-build fixture，Google／GAS／廣告流量攔截 |
| TypeScript | `npx tsc --noEmit --incremental false` PASS，exit 0，於 Build 後執行 |
| diff／公開邊界 | `git diff --check` PASS；只納入本文件，私人 candidate／diff／證據均 ignored，三份原快照 hash 再核對不變 |

`npm run lint` 仍為 Next16 已移除的 `next lint`，未跑／未修。不新增測試 gate。真 Google／遠端 HTTPS／實機 Safari／LINE 不在本地 PASS 範圍。

## 8. Phase C 需求導向驗收矩陣（全部未執行）

### 執行規則與共同預期

先完成 B 資源簽核、明確 C 授權。每個 case 使用合成姓名／暱稱、唯一 UUID v4、受控 allowed inbox；不放真自由文字／客戶資料。使用者 Email 因 allowlist 共用，同信箱撤回會抑制後續匿名重填，所以**先做四組新授權／報告，再做撤回與歷史案例**；需要乾淨 fixture 時只另備測試資料集，由 Alex 明確確認後保存／還原測試副本，不能默默清 suppression。

每筆證據記 case ID、UTC／台灣時間、build commit／GAS version／candidate hash、瀏覽器／寬度、request 次數、耗時、ACK code／有效 jobId 對照、Sheet／Queue／檔案／收件／Calendar 證據、結果與操作者。原始 payload、Email、bearer link、token、secret、資源 ID 僅受限私人檔；公開只摘要／hash。不得貼未去識別 HAR／logs。

下表以「預期組」完整定義重複欄位；每個 case 的預期前端、GAS ACK、Sheet、Queue、PDF/Email、Calendar/Greeting 都由預期組加該列差異共同構成，執行紀錄必須逐欄展開／填實際值，不能僅打一個整體 PASS。

| 預期組 | 預期前端 | 預期 GAS ACK | 預期 Sheet | 預期 Queue | 預期 PDF／Email | 預期 Calendar／Greeting |
| --- | --- | --- | --- | --- | --- | --- |
| R（成功基本服務） | ACK 後完整結果、手動免費重播／看後免費諮詢；無自動影片；GA4/Ads 最多一次且無私資 | 2xx JSON status=ok、accepted=true、有效 UUID jobId；如含 submissionId 必匹配，對到實際保存 Queue row | 原順序／公式／人工欄保留；16 欄 evidence 正確、UTC 首次時間、來源不計分 | jobId 對應 Data JSON 的 submissionId；最終 COMPLETED、正確 checkpoints；未授權步驟略過，不反覆 retry | 四種 opt-in 等量完整、原算法／雙航線；正確收件／同筆 PDF／附件＋link／HTML/純文一致；無敏感自由文字或來源／授權；單檔持鏈唯讀 | 只有有效且未撤回 C 才有一般／Hot／25+8／feedback 跟進及 25+8 alert/greeting；其餘零非必要副作用；必要團隊信照常 |
| V（前端驗證） | 指定必填錯誤、可鍵盤定位，保留答案，零 submit success | 無請求／無 ACK | 無新增 | 無 job | 無 | 無 |
| E（未知／失敗） | 不顯成功、填答保留、說明未確認，不自動重送／不轉換 | HTTP error／錯誤 JSON／HTML／無 jobId IN_FLIGHT／timeout 皆不認成功 | **先查實際是否已有部分寫入**，不假設零 | 先查有無 job／checkpoint；未知不得盲重排 | 可能已送達，先對帳；無有效 PDF 不冒充交付 | 依最新 gate，錯誤不可授權；不因重試多做跟進 |
| W（撤回／退訂） | GET 純確認無寫；POST 真成功才顯成功，失敗可人工處理，無 GA／Ads | withdraw `status=ok` 才成功；非成功不得冒認 | 原 boolean／時間／版本不改，state withdrawn、第一次時間保留；ledger 按實際路徑 | 既有工作保留；未執行非必要聯繫略過，checkpoint 不重置 | 必要報告／服務正常；marketing 匯出排除，無實際行銷寄送 | marketing 撤回不自動取消 contact；contact 撤回抑制後續跟進／greeting，既有事件用人工清單停止 |
| O（唯讀觀察） | 只觀察／讀取，不送新表單 | 不適用，若對照既有 ACK 仍驗有效 jobId | 不改 | 不改／觀察既有 task | 不新寄；核對既有證據 | 不新建；核對既有證據 |

### 問卷／代表性成功路徑

Stage／Lead 以已存在評估選項組成並先本地 classify 驗算 fixture，不能硬塞 client Stage／Lead 欄當真值；GAS 需重算。四個代表樣本覆蓋四組 opt-in、四 Stage、Hot/Warm/Nurture、兩方案，其餘矩陣沿用這些 job 做檢查，不大量重複提交。

| Test ID | 測試前提／輸入 | 操作步驟 | 預期組與逐欄差異 | 驗收證據 | 狀態 |
| --- | --- | --- | --- | --- | --- |
| Q01 | 新資料、核准 policy；watch／Nurture／一般、C=false M=false；lifeChange/webinar/來源皆空 | 五步正常送一次，等待 job 完成 | R；`false,false,[],"",null` 正確保存；無跟進日期／Calendar／greeting；免費完整報告 | 前端／ACK／16 欄／Queue／全頁 PDF／兩種信體／零事件 | NOT RUN |
| Q02 | explore／Warm／25+8，C=true M=false | 同上；來源多選 Instagram＋Dcard＋Google 廣告（評估完整保存；正式驗收待核准） | R；自述多選與實際 UTM 分開保存；有效 C 才 25+8 Calendar／alert／18:11 greeting；marketing 排除 | 同 R＋Properties dueAt／trigger owner／實收 greeting | NOT RUN |
| Q03 | ready／Warm／一般，C=false M=true | discoveryChannels 含 dcard、dcardExposure:null，正常送一次 | R；Dcard 自述依陣列包含值，不代表首次流量；無 contact 副作用；只有效 Email 進 export | Sheet／report／Calendar 零事件／最小 export | NOT RUN |
| Q04 | action／Hot／25+8，C=true M=true | 正常送一次 | R；Hot 首次下一工作天非任意當日；一般／Hot／25+8 各 path 核對無未授權重複；export 去重 | ACK→job→PDF／mail→event 全鏈＋時間 | NOT RUN |
| Q05 | 無需提交；name／nickname／email 各留空及錯 Email | 逐項清空、Next／Submit，修正後返回 | V；三者必填，IG/LINE 非必填；不得新 job／信／Calendar | UI 錯誤／network 0／focus | NOT RUN |
| Q06 | 來源／返回 UI；單一多選 Unknown／Other≤200 字、12碼及未答；無 Q2 | 切 Unknown 排他、other 顯隱／取消清空；返回前一步再回來；以一筆代表 payload 提交 | R；明確 unknown 與 [] 不同；取消 Other 清空；答案保留；無獨立曝光題，歷史欄位保留 | 鍵盤／payload／Sheet，搭 Q01–04 不另多送 | NOT RUN |
| Q07 | 固定相同原評估輸入，改 consent／來源／Other | 本地比對計分，再對 Q01–04 後端重算及報告 | R；來源／授權零計分影響；lifeChange >20 字原加分仍保留，空白不杜撰 | algorithm baseline／ruleVersion／Fit Check／雙航線對照 | NOT RUN |
| Q08 | policy property 缺值／未核准；兩項 true | 隔離設定確認後送一筆，核對服務與副作用 | R；原 evidence 可 true/granted，但**有效 gate 均 false**；無 contact／export；必要 PDF／服務信正常 | property 缺值證據／gate／Queue／零事件 | NOT RUN |
| Q09 | legacy payload 缺新欄，受 credential 保護 | 受限隔離操作者經固定測試入口一次送合成 legacy，不放公開 API 不允許的 key | R；新 consent null/unknown，不推定授權；原服務正常 | sanitized payload schema／Sheet／Queue／mail | NOT RUN |

### ACK、錯誤及分析邊界

| Test ID | 測試前提／輸入 | 操作步驟 | 預期組與逐欄差異 | 驗收證據 | 狀態 |
| --- | --- | --- | --- | --- | --- |
| A01 | 任一 Q 成功 | devtools 檢查 Browser→同域 POST→隔離 GAS 執行／ContentService GET redirect | R；jobId 非只 regex 合格，必存在 Queue 且 submissionId 相符；ACK 非 PDF 完成宣告 | 私人 sanitized network／Google execution／row 對照 | NOT RUN |
| A02 | 單次操作員控制的 HTTP error／錯 JSON／HTML | 只對隔離 outbound fixture／測試部署拒絕路徑模擬，不改核心 handler；真 Google異常無法安全重現則 BLOCKED | E；每類單次，未知狀態先對帳；stub 結果另標 LOCAL，不當真 Google PASS | response code／UI／Sheet Queue 對帳／轉換 0 | NOT RUN |
| A03 | 合理單次 slow ACK >15s／IN_FLIGHT | 先用本地 bounded fixture 驗邊界；真隔離只觀測自然慢回／重複 window，無法安全產生就 BLOCKED | E；15s proxy 504、無 jobId 不成功；不刻意持正式 lock／不改 TTL | wall-time／abort／response／實際 job 寫入對照 | NOT RUN |
| A04 | 同內容 double click／原 payload 人工 retry | 快速雙擊一次；若未知先由操作者核 Sheet／Queue，再決定一次同 ID retry；Cache 內比對 | R/E；一次 browser request／轉換，completed Cache 同 job，IN_FLIGHT 無假成功；跨 TTL 不保證 exactly-once | request count／payload hash／IDs／Cache 時間／jobs | NOT RUN |
| A05 | lost initial ACK/cookie、修改內容後 retry | 已確認副作用後測原 dedup／feedback；改答取消／確認各一次 | E/R；dedup 不補 feedback cookie，缺 capability 403；改答明確確認才新 ID；不補造權限 | cookie flags／403／確認 UI／job 對照 | NOT RUN |
| A06 | Q01–04 同一成功瀏覽／cookie 同意 | 檢查一次 success／Ads 與允許參數，不向真廣告送測試轉換；staging guard 應停正式 tracking | R；Email、來源答案、自由文字、授權值、submissionId/jobId 均不得出現 | 攔截／sanitize analytics request；本地 4 項另列 | NOT RUN |

### 報告／服務交付

| Test ID | 測試前提／輸入 | 操作步驟 | 預期組與逐欄差異 | 驗收證據 | 狀態 |
| --- | --- | --- | --- | --- | --- |
| P01 | Q01–04 四份報告 | 逐頁讀 PDF、比模板／雙航線／原規則／CTA；HTML/plaintext 對讀 | R；四組完整度等量，無 placeholder／敏感原文／來源授權／非必要 Email/IG/LINE；空 lifeChange 不臆造 | 每頁截圖／PDF hash／兩種信體／收件 headers | NOT RUN |
| P02 | 每筆新 PDF | inbox 附件對回 PDF hash／case；無登入開該單檔；再查 folder/template ACL | R；正確收件、正確檔案、可讀不可編輯；folder/template 不公開 | 私人 link／分享截圖／無登入畫面／hash | NOT RUN |
| P03 | 合法測試 PDF 但附件轉換失敗 | 僅測試環境安全可控條件下驗；無可安全重現方式則 BLOCKED，保留 13 狀態本地測試證據 | R；有效 link-only 交付，HTML/plaintext 如實說無附件；Queue checkpoint 正確 | 真有效 PDF／失敗記錄／實收信體／Queue | NOT RUN |
| P04 | 無／不存在／trash／無效 PDF，僅測試檔 | 需求相關一次受控案例，不故障注入所有 Queue／不修改正式檔 | E；不寄假報告／不用 RESOURCE_LINK 冒充；原 retry/error，不能 COMPLETED 冒認交付 | Google execution／未寄信／Queue error；本地類型測試分開 | NOT RUN |

### 主動聯繫、撤回與排程

| Test ID | 測試前提／輸入 | 操作步驟 | 預期組與逐欄差異 | 驗收證據 | 狀態 |
| --- | --- | --- | --- | --- | --- |
| C01 | Q02／Q04 有效 C、Q01／03 無 C | 比對一般／Hot／25+8 Calendar、alert、greeting 與內部通知 | R；四個 Calendar call site 都在測試 Calendar；無 C 零跟進／alert/greeting，必要團隊通知保留 | event calendarId／描述／mail／Queue checkpoint | NOT RUN |
| C02 | 未執行的合成 greeting／Queue；contact withdrawal | 先記原始證據，以受限 `withdrawAssessmentConsent(id,'contact')` 撤回，再等原 runner | W；不改 marketing；執行當下 gate false，未執行聯繫略過，必要報告照常 | 首次撤回時間／runner／零新信事件／人工停止清單 | NOT RUN |
| C03 | 合成舊 `greeting_`／新 `greeting_trigger_`，legacy unknown／已撤回／missing ID | 僅新專案置合成 payload，執行一次既有 runner | W；無可追溯有效 C 不寄；保留原清理／retry 語義，不以 Email 推造 ID | 私人 property 前後／execution／零 mail／trigger | NOT RUN |
| C04 | 合成有效 C greeting；受控排程失敗／寄信失敗 | 只在既有隔離環境安全可觀察 fallback／10 分鐘 retry；不能安全重現則 BLOCKED | R/W；fallback／每次 retry 寄前再 gate；撤回即抑制；原最多三次、10 分鐘／18:11 不改 | dueAt／attempts／trigger／實收時間／gate 時點 | NOT RUN |
| C05 | Q 的真 ACK cookie；feedback「不太準」／偽造 urgent | Browser 正常 feedback；同 C true/false 各代表；direct greeting 缺credential／無關 ID 的拒絕 | R/W；feedback 保存但無新授權；缺 proof/credential 拒絕；無 C 不建事件，有 C 才跟進 | feedback row／403或上游拒絕／event／原資料對照 | NOT RUN |
| C06 | 台灣週五 fixture、同意仍有效 | 用既有日期 helper／事件及實際排程對照，兩個工作天逐一列日期 | O/R；第一週一、第二週二，Calendar 首次下一工作天；greeting 下一次台灣18:11（時間觸發非精準秒級保證） | timezone／日期計算／event／trigger execution | NOT RUN |

### 名單、退訂與歷史保護

| Test ID | 測試前提／輸入 | 操作步驟 | 預期組與逐欄差異 | 驗收證據 | 狀態 |
| --- | --- | --- | --- | --- | --- |
| M01 | Q01–04／legacy／false／unknown 合成記錄 | 受限執行 export；同 Email 大小寫／空白去重 | O；只有有效 M，一個 normalized Email；僅 email/submissionId，不含問卷 | 私人最小 export／筆數／gate 對照 | NOT RUN |
| M02 | 測試 export、獨立 key；無 EDM | 私人用 `create-unsubscribe-links.ts <input.json> <new-output.csv> staging` 組 link；可放測試 inbox 供開啟，不寄行銷；scanner/preview GET→真 browser click POST | W；GET 零 GAS／Sheet write；POST 更新；三引擎真 Origin、Referer 不帶 token；key 只在本機 process 及 Worker | inbox／native POST／GET write0／Sheet 首次時間 | NOT RUN |
| M03 | 已完成 M02 | 同 link 再 POST；重新 export；同 Email 匿名重填 true；合成歷史／延遲 grant | W/R；保留第一次時間、歷史 suppression 永遠優先、export 排除；報告照常、resubscribe throw | 原 evidence 未變／export0／新列 gate false／helper 拒絕 | NOT RUN |
| M04 | contact 與 marketing 各有獨立紀錄 | 先只退 marketing 查 C，再只撤 contact 查 M；必要時分離乾淨測試 fixture | W；用途獨立，不修改另一用途；無政策核准兩者 fail closed；服務不受影響 | 四 state／時間／Calendar／export 對照 | NOT RUN |
| M05 | 錯 key／無效 token／GAS或ledger失敗 | 非秘密受控錯誤，實際 browser POST 確認錯誤頁；不改 helper 解除 suppression | E/W；不假成功、不洩私資；ledger 失敗原列 suppression 仍保存；舊 link 仍可退訂 | UI／HTTP／row state／ledger／無外部 tracking | NOT RUN |

### 前端與既有網站

| Test ID | 測試前提／輸入 | 操作步驟 | 預期組與逐欄差異 | 驗收證據 | 狀態 |
| --- | --- | --- | --- | --- | --- |
| U01 | Chromium／Firefox／WebKit；375/768/1024/1440 | 每引擎每寬至少走五步／返回／鍵盤／focus／長錯誤；真提交僅選代表樣本，其餘不重寄 | V/R/E；可讀可操作、零橫溢、無 console/hydration errors、pending 防雙擊；真資料結果按 Q 斷言 | viewport／screenshots／console／Tab 記錄 | NOT RUN |
| U02 | 同引擎／四寬；退訂三種頁面 | GET 確認／成功／錯誤，無 JS 原生按鈕、focus-visible、螢幕閱讀器基本語意 | W/E；無 overflow／隱藏 token 泄漏／第三方資源；失敗不假成功 | 畫面／native keyboard／headers／console | NOT RUN |
| U03 | Alex 實機 Safari／LINE Browser | 開既有 staging／政策、填寫／返回／錯誤／結果／退訂；LINE/Email 人工入口由 Alex 核對 | R/W；不以 WebKit 代實機 PASS、不對正式 LINE 發測試訊息 | 裝置／OS／版本／操作紀錄 | NOT RUN |
| U04 | 既有 site／Signup routing／SEO | 本地 regression＋隔離 read-only smoke `/consult`、`/consult/` 308 query、canonical、相鄰 API／Signup／其他頁 | O；canonical `https://lilaiireland.com/consult`；funnel 定義保留，Signup 不走 consult；舊 free-departure 不新增遷移 | response／canonical／routing tests；正式 live 由另授權窗口 | NOT RUN |

PASS 需該 case 所有欄位有真證據；未執行是 NOT RUN；資源／政策／安全再現條件不足才 BLOCKED（記 owner／解除條件）；實際不符為 FAIL，提供影響及最小方案，不自行重構。A 的 stub 不填 C 的 PASS。

## 9. 真實隔離效能量測計畫

先取得一次正常／一次25+8及既有少量 batch，必要時各再一筆，禁止高流量壓測／刻意耗配額。規模由 Alex 提供**只有列數／欄數與分布的非秘密統計**，用合成資料建相同合理量級，不複製客戶。量測前記 quota／row count／column count／暖冷狀態／case／版本。

| Test ID／項目 | 方法／開始結束 | 預期／記錄／證據 | 狀態 |
| --- | --- | --- | --- |
| T01 Browser→有效 ACK | 單次 performance/network monotonic time；記 proxy 及 GAS 執行起訖 | 記 ms／jobId 實存／302/303成本；15 秒內有效 ACK 才成功；超時 E 不盲重送 | NOT RUN |
| T02 GAS doPost | Executions duration、STEP1／2／3 timestamps | prepare／Sheet／enqueue 分段；timeout 後繼續寫入也需對帳 | NOT RUN |
| T03 saveToSheet lock 等待／持有 | 優先既有 logs／Executions 可見證據；不足則只記總耗時，精確值 BLOCKED | 不能以 stub call counts 當 ms；若需最小測試 instrumentation，先提出插點 diff 交 Alex 核准，**不改 lock**／等待語義 | NOT RUN |
| T04 一般／25+8單 job | Queue claim→COMPLETED、Execution／checkpoint／mail timestamps | 每筆 wall-time／attempts／副作用，分開額外授權查詢；不改 retry | NOT RUN |
| T05 原 batch | 少量≤3 jobs 的既有 runner 行為，非高併發 | 2.5 分鐘 MAX_BATCH_RUN_MS／3 jobs 原邊界及實際執行結果，不把常數當達標證據 | NOT RUN |
| T06 PDF | 原 `[PDF PERF]` slide filtering／build requests／batch replacement／export／save／TOTAL | Google 真耗時，含既有 sleep(3000)，PDF／全頁完整性仍需驗 | NOT RUN |
| T07 授權查詢／marketing export | 在合成合理規模，受限操作者單次量測函式開始／結束，只記筆數／ms | export 逐筆全表查詢成本可能高；不 Logger 名單，不加索引／Cache 重構 | NOT RUN |
| T08 greeting | 原排程 dueAt→實際 execution／gate／MailApp 完成 | 台灣18:11、排程延遲、查詢／寄送時間及有效授權；10分鐘 retry 分記 | NOT RUN |

每項亦記前端／ACK／Sheet／Queue／PDF/mail／Calendar/greeting 結果：使用相應 Q／C job 的 R 預期，不為量測重寄。若超過15秒或現有 runner deadline，保存具體版本／規模／各分段證據，說明是哪個服務／查詢超時與最小修正候選，交審後再動；不自行增加 timeout、改 Queue 或放寬 gate。

## 10. 正式切換及回復方案（只寫方案，未啟動）

實際程式盤點：目前新版 Browser 呼叫同域 submissions／accuracy-feedback；unsubscribe 是確認 GET＋POST；production-routing-policy 透過現有 PLATFORM binding 擁有三條精確 consult API；其他 `/api`／WP／WooCommerce／Signup 保持原 ownership。根 staging config 不等於正式 Router Dashboard 實況。舊前端可能直送 GAS、WP 殘留可收件頁及已開分頁尚待 Alex 受限盤點；不新增舊 `/free-departure-assessment/` 遷移。

正式維持 `.github/workflows/production-deploy.yml` 的 main 手動 workflow_dispatch＋production environment、compatibility_approved、既有 Platform／Signup pair evidence；rollback workflow 以 before／verified run evidence 回復 Worker pair。它們不會回復 Google 資料／GAS／credentials；不改 main／CI/CD 架構、不在此票觸發。

Alex 同一窗口的未執行順序：

1. 完成 C／政策／Slides／退訂／效能／Alex-Arsha 簽核，才整張 #67 一 PR 回 develop 審核；正式發布另由 Alex 核准走既有 main 流程。事先記安全恢復版的 Platform/GAS 版本、endpoint／credential 配對及 Worker pair recovery evidence。
2. 私人清冊逐一列正式所有 Web App deployment、舊 Browser/WP endpoint、direct feedback/greeting、人工匯出／Calendar、尚未跑的 Queue／Properties／18:11 triggers；記已寄／未寄／unknown，**不盲重跑／不重置 checkpoint／Cache**。
3. 在窗口先暫停新提交入口／非必要聯繫，保留必要服務與未知 ACK 人工對帳；清冊處理所有可繞過的舊部署／舊頁直送。已開頁的舊表單應明確失敗引導重開，不能為相容而繼續接受無 credential 直送。
4. 新受保護 GAS 使用獨立新部署／已審核安全版本，正式資源設定僅由 Alex 套用；原 evidence 欄 append 不移欄、不覆寫既有公式／人工欄。先備份全專案／部署／schema／Properties，不先在舊仍服務直送的 deployment 啟用 credential 造成突然中斷；停收窗口內協調處理，不能讓無保護舊入口繼續繞過。
5. 在停止收件狀態切換正式 Platform 三 secrets（正式獨立值）與新 GAS properties／已核准 policy、既有精確 Router dispatch／binding；保持新前端與新 GAS 相容。缺 key fail closed；不用新前端先接舊 GAS。封存／停用所有無驗證舊 `/exec` 部署（含歷史版本可用 URL），只隱藏連結不算停用。
6. 以另外獲准的最少服務 smoke 核對部署配對、有效 ACK／權限及服務交付，再恢復新提交；舊任務依原授權證據 gate，unknown 不發非必要聯繫。逐一處理既有 Calendar／人工工作清單；新舊 frontend 都不得繞過同意限制。
7. 若切換失敗，先繼續停收新提交／停止非必要後續聯繫，保留已 ACK／可能已接收 jobs 並對帳。回復 **仍具 credential／contact/marketing gate／歷史 suppression 的已驗證版本**、相容 endpoint/key；不可直接公開原無驗證 GAS 備份，不用全表備份覆蓋新 evidence／withdrawal，也不重送未知表單。
8. 按既有 rollback workflow 恢復已核准 Worker pair 後，另核對 GAS／secret／外部 queue/greeting 兼容；rollback 不刪資料、不撤銷寄出的郵件／PDF，不恢復 resubscribe。沒有安全相容版本就保持停止收件，先提出最小修正審核；不是繼續用無保護舊系統。

## 11. Blockers 與階段放行

| Blocker | 影響 | owner／最小解除方式 |
| --- | --- | --- |
| 缺完整正式專案／manifest／owner／部署／trigger/schema 對照 | 無法證明本地單檔與正式一致，也未知額外服務 | Alex B1 私人備份與差異核對；不需全面後端重構 |
| 缺隔離帳號／Sheet／Slides／folder／Calendar／Script／exec | candidate 停用，無 Google 測試可執行 | Alex B2–B6，交非秘密設定；新 ID 不公開 |
| 政策保存期限衝突、PDF/Google細節及生效日／版本映射缺口 | 真授權／正式發布不能放行 | Alex 第6節改 WordPress並核准快照；不設定 policy property 代替審核 |
| Slides 模板／Page10／其他固定 CTA 未見 | 無法核對實際 PDF 排版／文案 | Alex/Arsha B3；只改測試副本，逐頁證據 |
| runtime secrets／Access／staging實際版本未核 | 尚不具備安全測試部署條件 | Alex B7，三 secret 直接設定；不回報值；明確授權部署範圍含既有流程附帶 Signup 影響 |
| 舊 E2E helper 與新 credential/UUID 不相容 | 不可直接用該函式冒稱新版 E2E | C 走正常 browser／proxy，既有 inspector 按實際 job 讀取；不擴改核心 |
| 外部 suppression／實際 EDM/CRM／人工名單未核 | 不能宣稱所有外部發送都被控制 | Alex 確認現況；無 sender 不建群發／不寄行銷，不提前 #68/69 |

**Phase A 可交付；目前尚不具備執行 Phase B 部署或 Phase C 的條件。** Alex 可以依手冊準備資源，但須先明確授權；政策未核准時可規劃 fail-closed 測試，不能把聯繫／行銷案例標 PASS。既有跨 Cache 重複、部分 Sheet／Queue 寫入、寄送與 checkpoint 中斷、gate 到 effect 非原子性仍是技術債，不要求全面故障注入／exactly-once。必要服務／授權繞過若真實失敗，提證據、影響範圍及最小修正交審。

## 12. Alex／Arsha 驗收清單與停止點

- [ ] Alex：B1 完整備份／正式差異／trigger與部署清冊，無秘密流入 repo。
- [ ] Alex：B2 無客戶資料 Sheet、原順序／公式／人工欄、16 新欄與三個自建 tabs／ledger 實際行為確認。
- [ ] Alex/Arsha：B3 副本 Template、全頁固定 CTA／placeholder／四 Stage/25+8；全員免費手動重播與看後免費諮詢，無自動權限。
- [ ] Alex：B4 folder/template 不公開、只新 PDF 持鏈唯讀、正確 inbox／附件／link。
- [ ] Alex：B5 四處實用測試 Calendar、ACL／台灣時區／週五工作天／18:11。
- [ ] Alex：B6 新 Script identity、manifest／Slides service／scopes、專用 properties／triggers／新 exec。
- [ ] Alex：B7 既有 Worker／頂層環境／Access／三 secret 隔離、staging deploy 附帶行為確認；未新增 Worker／DB／CI。
- [ ] Alex：第6節政策修訂／生效日／版本hash核准、權利窗口與基本人工保存SOP；policy未核准保持fail closed。
- [ ] Alex：明確測試部署授權及允許範圍、版本／窗口／owner；此勾選不能由 Codex 推定。
- [ ] Alex/Arsha：C 全矩陣與耗時實測，375/768/1024/1440及三引擎／實機Safari/LINE、focus/overflow/console/hydration、Email/LINE手動流程。
- [ ] Alex：最後正式切換／安全回復獨立批准，整張#67唯一PR回develop；不由Codex自行合併／發布。

**本次停止於 Phase A。本地測試不等於真 Google E2E PASS，正式環境未驗收。等待 Alex 提供隔離資源及明確測試部署授權，不自行開始 B／C／#68／#69。**
