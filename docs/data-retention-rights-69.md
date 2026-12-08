# #69：人工保存與個資權利操作手冊

> Issue #106 candidate supersedes the iframe runtime and its HTML asset contract.
> Use [the #106 architecture, blockers and acceptance runbook](google-tag-106.md).
> Current shared-entry builds contain JS/CSS/manifest only; old frame hashes below
> are historical rollback evidence, not required new-build assets. No release is
> approved until the #106 privacy and real Google acceptance gates pass.

盤點：2026-12-06，基準 origin/develop `211d0e7`（PR #87 已合併，head `1360656`）。依 [#69 最新定案](https://github.com/lilaiireland-tw/lilai-web-platform/issues/69)；歷史文件衝突時採最新 Issue。本文是待 Alex 審核的操作交付，沒有執行正式清理、設定 Google／WordPress 或證明法律合規。

Arsha 從第 3 節的到期清單開始；收到個資請求直接依第 6 節。Alex 審核分類、例外、正式操作與公開文字；各 Google／CRM／D1 owner 負責其儲存點的實際處置。角色安排與例行週期是提案，Alex 核定實際人員、代理人及權限後才能啟用。

相關契約：[評估 #61](free-assessment-61-contract.md)、[授權／退訂 #63](free-assessment-63-consent.md)、[歸因 #79](submission-attribution-79.md)、[Google #80](google-basic-consent-80.md)、[報表 #68](marketing-crm-68.md)、[政策操作稿](privacy-v2.1-release-copy.md)。

## 1. 儲存點與證據清單

「原」=原始個資；「衍」=仍可識別的衍生資料；「服」=需個別證明必要性的正式服務資料；「抑」=最小授權／撤回／抑制證據。類型可並存，不能因一項例外保留整份問卷。以下是原碼／本機封存證據，**不是正式資源的內容、權限或數量盤點結果**。受限資源連結、ID、帳戶、所在地、存取者與核對日期只填私人清單，不貼 PR。

| 儲存點／類別 | 已核實的資料與來源定位 | 人工查找／處置範圍；提議 owner |
| --- | --- | --- |
| Google Sheets「填表資料」／原、衍、抑 | 私人候選 `saveToSheet`；姓名、Email、IG／LINE、問卷、規則結果／航線 JSON、跟進／人工 outcome；submissionId、receivedAt、獨立授權與撤回、來源 scalar／attributionHistory／多選 | 按 Email＋submissionId 找全部相關列，含歷史無 ID 列、公式引用及版本紀錄；Arsha＋Sheet owner |
| 「報告佇列」／原、衍 | `getJobQueueSheet`／`enqueueAssessmentJob`／`saveJobCheckpoint`；八欄為 Job ID、建立時間、狀態、嘗試次數、Data JSON、PDF URL、錯誤訊息、更新時間。Data JSON 複製收件，內有 `_stepState`／PDF URL／寄送與 Calendar checkpoint | jobId、Data JSON.submissionId／email 關聯；**不能以更新時間起算保存，也不能移動任何 Queue 列**；GAS owner |
| 「準確度回饋」／原、衍 | `doPost` 查原提交後 `handleAccuracyFeedback`，保存原 identity、結果／回饋，可能有後續 Calendar | 原 Email／姓名與可靠提交對照；無法唯一對應時人工核實，不用同名猜；Arsha＋GAS owner |
| Script Properties／原、衍、機密設定 | `schedule25plus8Greeting`／`run25plus8Greeting`，`greeting_trigger_` 及歷史 `greeting_`。payload 有 dueAt、attempts、submissionId、contractVersion、contactConsent、姓名／暱稱／Email／IG／LINE／timeline／barriers。另有 Queue worker／E2E 標記與政策／credential | 只記 property 名稱類型及受限證據，不匯出整包 secrets。greeting 非任意可刪暫存；與 trigger／執行中工作逐筆核對；GAS owner |
| Cache／Lock／Executions／原、衍、技術資料 | `doPost` ScriptCache completed 60 秒／in-flight 20 秒；既有 console／Logger 有 Email、jobId、PDF link、錯誤及部分規則結果 | 快取不是持久刪除或冪等證據；核對 Apps Script Executions／Cloud Logging 實際權限、保留與匯出。沒有核實日誌期限，不承諾已清除；GAS／帳戶 owner |
| Drive PDF、Slides、垃圾桶／衍、可能服 | `createPdfReport` 個人 PDF `ANYONE_WITH_LINK / VIEW`；暫存 Slides 的 finally 會 setTrashed，**不是永久刪除**。失敗殘留／測試 PDF 亦需查 | 從 Queue PDF URL、報告信／檔名及建立時間核對精確檔案，含 trash、同步下載及版本；不以姓名批次刪檔。模板非客戶報告不刪；Drive owner |
| Calendar／原、衍 | 一般／Hot、25+8、回饋跟進；default Calendar，描述／提醒可能含 identity、計畫及跟進指示 | 查 Email／已核實姓名＋日期＋提交對照、事件／提醒／邀請副本；先通知顧問停止非必要聯繫，個別取消另審；Calendar owner |
| 客戶／團隊 Email／原、衍、服 | MailApp 必要報告、附件／連結、內部通知及 greeting；Signup `gmail/send.ts` 使用現有 Gmail provider | 寄件匣、團隊信箱、封存／垃圾桶、轉寄、下載附件及 provider records，逐信核對。收件者已取得副本無法保證遠端刪除；信箱 owner |
| D1 applications／原、衍、可能服 | `migrations/signup/0001..0004`、repository；三 intent 中 direct_application／consultation 兩類在此。聯絡、需求／notes、agreements_json／version／consented_at、created_at、CRM／ISIC／指派、UTM／raw IDs／landing_page_url／source_captured_at／attribution_history_json、自述來源 | 既有受限 Admin 查 Email／ST，逐筆用內部 UUID 核對；updated_at 不是收件或成交日期。無 expiry/delete Admin 功能可據本票直接使用，正式 D1 寫入另提精確操作審核；D1 owner |
| D1 integration_jobs／衍、原可能在錯誤內 | application_id 關聯，student_email／internal_email／notion_sync；狀態、attempts、last_error、retry／完成時間、provider_message_id、notion_page_id。FK ON DELETE CASCADE | **刪 application 會連帶刪 jobs**；pending／processing／failed（可重試）／未查明 dead_letter 均不能清。Queue 訊息與 provider 狀態一起核對；D1／Queue owner |
| Cloudflare 既有 Queue／logs／平台暫存／衍 | `worker/signup/queue/consumer.ts` 訊息傳 applicationId，再讀 D1 jobs／application；平台 proxy 回應 no-store；worker logger、provider error 及管理查詢可留紀錄 | 盤點 pending、retry、dead-letter、Observability／平台 logs 及人工下載；實際保留／可刪能力待 owner 核實，沒有新增 raw payload 儲存服務；Cloudflare owner |
| Notion CRM／原、衍、可能服 | `worker/signup/queue/notion.ts` 六 properties：Name、Submission ID、Service Type、Email、Phone、Submitted At；page body 來源／UTM／非原始 First／Last 摘要及自述。已找到 page 直接返回，不回補 | 查 ST 與舊 UUID＋Email，含 page blocks、人工 notes、附件、trash／版本、匯出。現行 mapping 不新傳 raw Click ID，但不能證明舊人工副本不存在；CRM owner |
| 瀏覽器 Cookie／原、衍、必要功能 | `consent.ts`：`lilai_consent_v1` **v2 value**，host-only、Path=/、Secure、SameSite=Lax。`proxy.ts`：`consult_feedback_<submissionId>` HttpOnly、Path=/api/consult、SameSite=Strict、30 天 proof | Cookie UI 可撤相應用途；feedback 是必要能力 cookie，不是行銷同意，JS 不能讀／保證清 HttpOnly。瀏覽器本人可在網站資料設定刪除（會失去能力）；#67 核對實際主機與 cookie inventory |
| localStorage／記憶體 snapshot／衍 | `attribution.ts`：`lilai_attribution_v1` envelope attribution.v2；tracker 與兩表單 React ref 保存待提交／重試 snapshot，非另一個持久 key；history.state.lilaiAttributionHandled 是 navigation guard | 相應撤回清 store／snapshot，不重授權復活；逐筆 TTL 在程式存取時清，關閉瀏覽器後無背景清理。不能從營運端遠端清所有裝置；網站 owner／本人 |
| sessionStorage／Google runtime／衍 | `language-school-signup/analytics.ts`：`google-ads:<serviceType>:<ST>`=`sent`，session marker；記憶體事件 guard／frame queue。`google-measurement.ts` 撤回移除 frame 與可控 `_ga*`、`_gid`、`_gat*` 或 `_gcl_*`、`_gac_*` | session marker 只防重不補送；非 raw history。第三方實際 Cookie、domain／path／expiry 由 #67 瀏覽器量測，不能用此萬用匹配當完整 cookie 清單 |
| GA4／Ads／衍、第三方 | #80：相應同意下成功 submission_id／transaction_id，不作 User ID，安全 context；無 Enhanced Conversions／跨裝置 tracker | 實際 property／action／帳戶、設定、可用使用者刪除或資料刪除工具、處理結果另由 owner 核對。內部 UUID 不等於 Google 可用刪除鍵，Ads 報表不能逐筆查 transaction ID；Google owner |
| #63／#68 本地檔／原、衍、抑 | `create-unsubscribe-links.ts` 名單／bearer URL；`marketing-report.ts` input／config／identityLinks／operations／suppression、Admin pages／Sheet CSV、report.json 及 **11 份 CSV**（含候選、Dcard、歷史 undated）；核准證據參照／成本 | 全部仍可能識別個人，含 customer／Email／submission；無 raw 輸出不等於匿名。查本機 backups、統計工作表、分享／聊天／Email／USB／同步磁碟與其他人工副本；檔案持有人 |
| 備份／人工紀錄／服、抑、原衍 | 本地私人 GAS 原檔／diff／manifest（機密設定，不預設含客戶列）、資料備份、權利請求／到期台帳、身份核對及 Calendar 人工清單 | 分清原碼備份與客戶備份；本票**保留封存 GAS 原檔**、不覆寫。客戶備份有獨立到期／例外／恢復限制；盤點自動版本、回收桶、紙本與外部 EDM（尚未識別，不等於不存在）；Alex＋各持有人 |

私人候選唯讀核對：`backups/issue80-gas/GAS.issue80.latest-candidate.gs.txt`，**197223 bytes**，SHA-256 `b05778b018ded1dbb0f5fb3c4802c33fb0d20e62d18303f6ecc66608248e13be`。只引用函式／欄名，不提交全文、敏感 diff、資源 ID、客戶名單。時間觸發器使用 Head，不能開線上編輯器儲存、改 code／trigger／Properties 或執行測試函式來「盤點」。

## 2. 保存期限矩陣

| 分類 | 核准期限／起算 | 到期或撤回的人工決策 |
| --- | --- | --- |
| Cookie v2 偏好 | 180 天，15552000 秒 | 既有程式／瀏覽器到期；舊 v1 不自動升級。不要藉 SOP 改參數 |
| browser touch | 每 touch captured UTC 起 180×24 小時，獨立到期 | 存取時既有清理；一般回訪／重授權／新 touch 不重置 |
| raw gclid／gbraid／wbraid | 各自原始 captured UTC 起最長 90×24 小時；任何副本不重新起算 | 逐欄清 raw；保留相應合法非原始摘要至其本身期限；未知時間人工核對，非無限期保留理由 |
| 未成交三種收件與相關 UTM／History／回饋／服務／衍生副本 | 同一已核實客戶**首次相關後端收件起 12 曆月**，不滑動 | 關聯全部提交，採最早可靠收件；後來跨表填寫、撤回、重試、重新匯出均不延長。到期刪除或充分匿名化；按例外另分必要子集 |
| 正式學生／契約／財務／法定／爭議 | 按具體目的、依據及必要期間**另行核定** | 記文件類別、條文／契約、起算、明確期限／複核日及審核人；enrolled 或付款標籤不是永久保留整份問卷的依據。未核實不編造法定年限 |
| 最小 consent／withdrawal／suppression 證據 | 防止再聯繫、證明原處理的必要期間，Alex／法律核定；有複核日 | 僅 Email（現行 gate 要求的可比對形式）、原 submissionId／原證據必要欄、purpose／版本／state／首次撤回時間／證據參照；不保留問卷、raw ID 或完整 token 充當抑制 |
| 匯出／候選／權利身份核對副本／操作備份 | 不比來源期限長；完成本次核對／處置後即複核必要性 | 建議候選使用前重建、工作副本完成即清；法定或復原必要子集另分類，沒有另加永久備份或 12 月新起點 |
| 真正匿名彙總 | 可長期 | 去除 Email、各 ID／link、精確時間／小樣本可識別組合、自由文字與重識別對照，評估其他資料連結後仍不可識別。只有 channels.csv 也不自動算匿名 |
| GA4 event／user-level | 14 個月，關閉新活動 reset | owner 實際核對；不表示所有 aggregate 報表都受同一期限 |
| Ads click-through conversion | 既有 action 支援的 90 天窗口 | 這是轉換窗口，不是 Ads 所有伺服器資料保存期限，亦非內部 180 天模型 |

手工計算：保留原始 UTC 與證據；收件轉 Asia/Taipei 看曆日，往後 12 個曆月，同日不存在時取該月最後一天。操作清單以到期日 **00:00 Asia/Taipei** 作當日開始檢查界線（內部採較早界線，不宣稱法定算法）；例如 2024-02-29 收件 → 2025-02-28，2025-01-31 → 2026-01-31。不是加 365 天、12×30 天或月底一律加一年。raw 則保留精確 UTC，加 7776000000 ms，到相等時即到期，不能取最新副本時間。

`receivedAt`／D1 `created_at` 優先；歷史「時間」源碼是 zh-TW／Asia/Taipei，只有批次原碼與格式證據明確才沿用 #68 嚴格轉換。日期未知／模糊／同客任一可能較早列無日期，firstReceivedAt 與 retentionDueOn 留空，標 date_review；保留獨立 undated 可查名單，不塞月份、首填 cohort 或週期。人工查原信／服務紀錄，不能設今天或從最近提交倒推。不能證明同人時分開處理，不用同名、touch_id 或模糊 Email 合併。

## 3. 台帳啟用與例行檢查

使用 [人工模板](templates/data-management-69.md) 的三張表。先在受限本地副本填寫；Alex 若核准才在既有受限管理檔插入獨立工作表 **RetentionReview、RightsRequests、StoreActions**，不改「填表資料」／Queue／Notion schema。每表首列用模板原名、日期用文字 ISO、凍結首列／篩選；不設腳本、公式自動刪除或排程。權限分開，只有被指派的人看個別案件，公共報表只給不可識別彙總。

1. Alex 填各 store owner、實際受限位置／存取者／副本、權利信箱可收信證據。Arsha 建客戶關聯清單：trim＋lowercase Email；其他 Email／學生 ID 僅用人工核實 evidenceRef。保留各 submission namespace／ID，不合併不同客戶。#68 可協助查閱，不把其客戶數當完整資產清單。
2. 對每個客戶＋保存類別登一列 RetentionReview；每個 store／檔案／欄位操作登一列 StoreActions。多 touch raw 日期不壓成一個最新日：主表填**最早尚未處理的到期點**，明細按 captured UTC＋touch_id＋副本定位列出。未知獨立排前。
3. 建議 Arsha **每週一**查未來 30 天／已到期／未知／active hold；每日處理退訂與權利請求，**每工作日檢查當日 raw 到期**，提前安排核准。每月 Alex 複核未成交、例外與備份；每季盤點副本／人員／第三方變更。例行檢查不延長任何到期日；週期與代理人交 Alex 確認，無每日人力時須提前清 raw，不能等月底超過 90 天。
4. Arsha 提處置草案、數量、到期依據、最小保留子集、active jobs、風險／回復；Alex 審核，store owner 執行，另一人核對。沒有核准記 proposed／blocked，不填 completed。
5. 每次處置後登精確欄位／物件數、操作者／UTC、核准參照、驗證結果／受限證據、殘留與 nextReviewAt。清單本身也是個資，禁止貼 GitHub；未知／失敗跟進至負責人，不能以全表數量相符當逐筆完成。

## 4. 正式人工操作前的安全檢查與回復

本 PR **沒有授權任何正式寫入／刪除**。以下是交 Alex 核准個別精確操作的作業要求，不是可直接執行的批次命令。

- [ ] 核對人、所有提交／store、副本、期限、例外、最新 suppression／權利請求；限定單一 case／欄位／物件，不用模糊姓名整批處理。
- [ ] 保存必要的受限、可讀取回復副本與原 schema／版本／列位置對照；登備份 owner、ACL、短期到期／例外，不覆蓋原封存候選。備份不是延長 raw 90 天許可：可先用脫 raw 的可回復副本；若不可變快照含到期 raw，隔離禁止一般存取／恢復，立刻升級 Alex 決定可行處置，不能宣稱已全清。
- [ ] **PROCESSING／QUEUED／RETRY、未查明 ERROR、未完成 greeting、D1 pending／processing／failed／dead_letter、可重送訊息或 Executions 未結束：整個相關案件保持 blocked_active_work。** 請 owner 以現有授權 gate 停止非必要聯繫並查明工作，不直接刪 task、改 status、清 checkpoint 或移除觸發器。active hold 是風險阻擋，不是合法延長；若將逾期／權利期限立即交 Alex 調整服務與處置安排。
- [ ] 即使目標 Queue 已 COMPLETED，仍不得排序、插列、刪列、移動／整表覆寫：其他執行可能握有 row index。不得重置 attempts／Job ID／狀態／時間／`_stepState`／PDF checkpoint。只有 owner 證明無相關在途工作、重試／重放及並發寫入風險，取得精確前後值核准後，才可對**原列原格**做最小內容處置；無法取得安全窗口則停，不用「複製 Sheet 換名字」取代。
- [ ] D1 無通用安全刪除 Admin 路徑；不要 DELETE application 觸發 FK cascade，也不在此提供 SQL 寫入。owner 先列 jobs／provider／Notion 對照及擬用既有維護方法，經另行核准。清 Notion 先確認 sync 不會重建；未能證明停止來源重建則保持待處理。
- [ ] 授權／退訂先保護：確認 #63 全歷史 gate 與外部 suppression，再清問卷。不能刪原 withdrawn 列、原 ID 及 ledger，然後只留一份未被現行 gate 讀取的離線 CSV；見第 7 節阻擋規則。
- [ ] 逐筆 Drive／Calendar／Email：核實精確物件，先停非必要利用，批准後才個別撤鏈／移除／清 trash。不能整個資料夾／Calendar／信箱清空；不改 PDF 生成／分享預設或模板。

驗證失敗即停後續項，記狀態與殘留，不盲重試、不重跑 GAS helper 或寄信。回復亦需核准：在隔離副本對照原 row、Job ID、checkpoint、處置後新資料；先疊加最新 withdrawal／suppression／刪除與更正台帳，再剔除過期 raw 與不再可用資料，確認現行 gate 後才恢復必要子集。不能整張舊表／整個 DB 覆蓋正式新資料、恢復 withdrawn=granted 或重播已完成任務；無可安全回復方案就阻擋處置。原始備份保留於受限封存，依其分類／期限管理，不能把「保留備份」解釋為永久保留客戶資料。

到期客戶資料的具體處置提案：先將法定／正式服務必要子集與第 7 節 gate 證據分開列明；Sheet 原列其餘姓名／暱稱／社群帳號／問卷／結果 JSON／來源及跟進內容，按 header 列出清內容的前後規格，不刪列或破壞公式。回饋表與已終止工作快照逐項去除可識別內容，不把全包 JSON 直接改成 `{}`（可能破壞 checkpoint／結構）。Notion 核對 properties **及 blocks**，Email 核對正文及附件；Drive 暫存 Slides 移到 trash 不代表完成清除。既有版本紀錄、垃圾桶、provider／備份未能實際移除時記殘留與到期處置，不宣稱不可逆全刪。沒有安全的原格／原結構最小改法，就保持 blocked 並由 owner 提出可審核方法，不用改 GAS 或手刪 Queue 解決。

選擇匿名化時，在受限本地副本先產出必要聚合，移除所有可識別欄與對照／私人連結，合併或抑制稀少群組及精確日期後由第二人評估連結重識別風險；再按核准清理原始／衍生及工作副本。仍留 customer ID、touch_id 或 identityLinks 的統計只能算假名化，繼續受期限管理。匿名化是這次人工審核的結果，不是把 Email 欄刪掉即可勾選。

## 5. 原始 Click ID 人工清除規格

1. 用受限明細列 scalar 與每個 history touch 的原始 `source_captured_at`。Sheet 為 gclid／gbraid／wbraid、sourceCapturedAt、attributionHistory.touches；D1 是同名 raw scalar、source_captured_at、attribution_history_json.touches。Last scalar 要對回該 last touch，跨快照同 touch_id 仍用原 captured UTC；不能以提交或匯出時間加 90 天。若舊 raw 無可信日期，登 date_review，優先人工查證／較早清除 raw，**保留合法 UTM，不假造日期**。
2. 按第 4 節核對並批准後，在本地受限工作副本用文字／JSON 編輯器逐欄編修，另一人比較：nullable raw JSON 值設 null；既有非 nullable D1 TEXT 欄擬用空字串（正式寫入仍另審）。Sheet scalar 清內容但保留 header／列；不要全域尋找取代 ID 字串或把整個 JSON 清空。**保留** envelope version、consent 原證據、truncated、touch_id、UTC、五 UTM、入口安全 pathname、既有 click_signals，及非 raw 業務／checkpoint 欄。
3. ads-only touch 即使三 raw 全 null，既有 `click_signals:["gclid"]` 仍可分類 google_ads_signal，不能刪 touch。新 v2 正常契約已有此摘要；若遇缺摘要的合法舊 v2，只在有效原 raw／相應授權可核實時，提出保留其訊號**類型**的最小前後值供 owner 審核，不增加身份、改 consent、造 touch_id。legacy scalar UTM 保持 legacy，不回填 First／History。無任何來源證據仍 unknown，不補 Direct。
4. 同時列出 Queue Data JSON（含同一份 history／scalar）、錯誤／執行 logs、Script Properties 舊副本、Notion／Email 舊人工貼值、PDF／Slides 非預期值、Admin 匯出／config 原始 input、備份／版本／垃圾桶等所有已發現副本。現行 greeting payload／新 Notion／Email 摘要不新增 raw；仍要核對舊內容。raw URL query／舊 landing_page_url 如曾保存 Click ID，人工去除 raw query 並保留可信安全 pathname（#68 已相容），不要重寫不相關服務連結或 token。
5. 工作副本先跑 #68 同一 config／asOf 報表，比較提交／去重、各渠道 first／last／history／assisted、legacy、自述／Dcard、acquisition／lifecycle、成本與授權候選。raw-only touch 不應消失。手動檢索三個 key 的非空值與原 raw 測試值，核對所有明細。不得用 browser `cleanAttributionHistory(..., today)` 重寫後端整包歷史，那會另刪 180 天 touch，改變已合法收件統計。
6. 通過合成／隔離驗證、Alex 另行核准與 store 安全窗口後才可逐項正式操作。沒有可安全處理的 Queue／不可變備份／第三方 log 工具時，記 unresolved、隔離與下一步 owner／期限；不能勾「全部清除」。完成後更新最早待處理 raw 到期點，不重新起算剩下 touch。

非原始來源仍依客戶 12 曆月／合法例外管理，沒有因 raw 已清而永久保留。#68 原 11 CSV 與完整 JSON 保持不變，測試見 [合成演練](data-retention-rights-69-validation.md)。

## 6. 權利請求 SOP

### 受理、身份與期限

受理採現有政策權利信箱及客戶原 Email／LINE 管道，不新增登入或驗證服務。公開頁目前信箱被防爬遮罩，**未獨立確認可收信地址**；Alex 於發布前核實該信箱、收件分派、代理人及測試收信證據，不能拿 TEAM_EMAIL 當已證實法律窗口。Arsha 登記 RightsRequests，Alex 為提議決策負責人。

收件當日保存 receivedAt、原請求摘要／範圍、管道、owner；建議 2 工作天內確認受理（內部目標，非延後法定起算）。先停止爭議行銷／主動聯繫。用原已知信箱回覆確認、可信原往來／服務編號及最少必要資訊；Email 或 submissionId 單獨不是身份證明。不預設索取身分證／護照，不索取密碼／退訂 token。合理疑慮才補必要資訊，代理人另核適當授權；只記方法／結果／證據參照，不把整份證件放台帳。無法核實不交付資料或毀損他人紀錄，記待核實並持續回覆期限追蹤。

適用法律須由 Alex／適格法律人依控制者設立地、服務及處理活動確認，不能因客戶填愛爾蘭就自行認定。官方依據核對日 2026-12-06：

| 條件／來源 | 期限與分派方式 |
| --- | --- |
| 台灣個資法適用時，[第 10／11／13 條](https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=I0050021) | 查詢／閱覽／複本：15 日內准駁，必要延長最多 15 日；更正／停止／刪除：30 日內准駁，必要延長最多 30 日；延長原因書面通知。官方頁有部分修法未生效提示，發布前核實當時有效版本與適用條文，不把新增未生效條款當已施行 |
| GDPR 適用時，[Art.3、12、15–22](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng) | 不無故拖延，原則收件起 1 個月內回應；必要依複雜／件數延長最多另 2 個月，原 1 個月內通知及說明。拒絕亦說明原因／申訴與救濟；合理身份疑慮才補必要資訊 |

台帳逐一記各適用期限及來源、extensionNoticeAt／dueAt，曆月不是 30 天。混合請求分開追蹤；適用性未確認先交 Alex 並按**較早可能期限**排內部完成日，不能空等法律核對或一律套最長延期。無人核准不得收費／拒絕／暫停時鐘；身份確認是否影響時限須按適用規則另核實，不預設重置收到日。直接行銷拒絕先停止，不等刪除審查完結。

### 跨儲存點查找與處理

1. 建 verified Email／學生 ID／submissionId／ST／jobId 對照；原名僅輔助定位。依第 1 節**逐個 store**登 StoreActions：found／not_found／not_checked／blocked，附查詢時間與範圍，not_checked 不等於無資料。既有 Admin 分頁 total／offset＋不同 UUID／reference 去重，重複頁不能湊總數；期間有新收件時核對完整性，必要縮小範圍重查，查詢 token 只用既有受限 Authorization。
2. **查詢／複本**：限本人資料及依法應說明的目的、來源、接收者、保存、權利。由第二人遮去其他客戶／團隊不必要資訊、credential、feedback proof／bearer token／內部私人資源位置。受控交付至核實管道，必要時分離檔案與密碼；不給整張 Sheet／全部 Admin dump／整個 CRM 權限，不將個資附 GitHub。記交付範圍與確認，不留額外無期限副本。
3. **更正**：記原值證據參照、核實新值、受影響下游／既有收件者。精確逐物件人工更新方案另審，不能直接改 Queue snapshot／原 consent boolean、版本或時間來「修好」授權。Email 更正不能將舊信箱 grant 轉給新信箱；先抑制爭議利用，明確保留更正關聯及最新 suppression，按適用要求通知接收者。現行 Notion sync 不回補舊 page，需 owner 個別核對。
4. **撤回／反對**：分 contact、Email marketing、analytics、advertising、personalization，不互相推定。沿用 #63 已有受保護入口及人工流程，公開 GET 不代表退訂完成、需明確 POST／成功 ACK；本票不新增或重做退訂。拒絕新活動／重新填表不能解除歷史撤回。Cookie 本人透過偏好設定撤對應用途，已保存 server／Google 資料另核依據，不能只清 browser 就宣稱權利完成。
5. **刪除／限制**：先記停止利用、未完成任務與必要保留例外，Alex 核准各 store 精確處置；套第 4 節，不清 active Queue／Jobs、不刪 suppression。正式學生僅保留具體必要資料，其他過量子集仍處理。限制處理先用現有人工受限清單／權限及通知 owner 防止操作，不能假稱已有系統 restriction flag。
6. **其他適用權利**：若 GDPR 適用，資料可攜依 Art.20 條件（同意或契約且自動處理等）核實範圍，以既有 JSON／CSV 提供適用資料；反對／限制、人工檢視評估、主管機關申訴交 Alex 分派。不是所有資料都可攜、刪除亦有例外。法源範圍與實際回覆由法律核對，不宣稱已核准正當利益或系統構成 Art.22 重大自動決策。
7. 核對所有 StoreActions、接收者通知、備份隔離／未解項；Alex 審核回覆。用原管道告知完成範圍、保留的最小類別／理由／期限、無法處理項及適用申訴／救濟；不把 partly_completed 寫全部刪除。記 repliedAt／closedAt／nextReviewAt，不為結案要求重新行銷 opt-in。

最小回覆骨架（填受限案件事實）：「已收到您於〔日期〕提出的〔範圍〕，由〔已核實窗口〕處理。我們已〔具體處置〕；〔資料類別〕因〔已審核理由與期限〕暫留並限制用途。〔副本／第三方處理〕仍有〔限制／進度〕，預計〔回覆日期〕補充。您可透過〔已確認窗口〕聯繫；如適用，可依〔核實的申訴／救濟管道〕處理。」

## 7. 退訂後刪除、備份與交付限制

現行 GAS gate 依唯一原 submission、Email、原版本／時間、withdrawn 欄及 ledger 查核；**ledger 或 #68 suppression.json 並非可替代原列的通用 tombstone store**。全刪原 withdrawn 列可能令舊 link 查不到，也可能使重填失去全歷史抑制。因此先保留原 ID／Email／各 purpose 的必要證據與第一次撤回狀態、既有 ledger，提出「原列只保留 gate 必需欄，清非必要問卷」的精確欄位差異，在隔離副本驗證原 gate／舊 link／重填／ledger 失敗仍抑制，再交 Alex 個案核准。未證明相容就阻擋原列身份／授權證據清除，記具體殘留與解決期限；不是永久保存整份問卷、也不在本票改 GAS 解決。必要法律例外須另有依據與複核日。

受限最小抑制清單至少是可對比的 Email、purpose、withdrawn、首次撤回 UTC（未知就保持未知且抑制）、submissionId／evidenceRef、owner／reviewAt。Email hash 也不是匿名，現有 gate 不讀自製 hash，不能自行替換。contact 與 marketing 分開；抑制未完成核對的舊匯出一律不可使用。#68 的候選檔仍要完整 suppression、同 asOf 核對、寄送當下現行 gate；無 sender 能執行 gate 就不寄。

恢復演練順序：禁止舊副本送信／同步 → 在隔離副本讀最新抑制、刪除／更正處置台帳 → 比對舊 grant，覆蓋為最新抑制（不是改原歷史證據）並排除已刪／過期 raw → 逐 Email 核對 #63 與外部 sender → Alex 批准才恢復必要資料。任一缺失不得把 suppression.complete 設 true；恢復舊 config／identityLinks 或新 grant 都不能解除撤回。原抑制證據未恢復時禁止整批重新匯出／寄送／同步。

PDF 維持既有單檔持鏈可讀、Email 附件及下載；核對到期／個別請求時由 Drive owner 提精確檔案處置，經批准才取消該檔連結或刪檔／處理 trash。不變更整個 folder／模板權限，不新增下載驗證。可通知已知受控團隊副本／第三方配合處理並記回覆；不能遠端刪除客戶已下載、收信、轉傳或截圖的所有副本。轉寄造成的未知持鏈者也無法由報表完整列出，回覆需說明此限制。

## 8. 發布前核對與後續交接

- [ ] Alex 確認保存／權利 owner、代理、每日 raw 檢查與每週／月／季提案，批准三模板的受限位置／權限，填每個真實 store／人工副本與核對證據（公開不放 ID）。
- [ ] controller／實際權利信箱／適用法域與條文有效性、各目的處理依據、正式服務／財務／最小證據期限及例外，法律人核實。公開頁名稱只當公開聲明，不能取代登記／契約及收信證據。
- [ ] Google／Cloudflare／Notion／Email 等實際合約、角色（processor 或獨立 controller）、子處理者／地區、跨境依據／保障及可用刪除工具逐項記錄；不能用品牌 logo 或一份通用 SCC 宣稱全部傳輸已核實。
- [ ] Alex 依 [政策更新稿](privacy-v2.1-release-copy.md) 替換指定段落，核對公開 V2.1／生效日／WP revision 與 hash、實際 Cookie／Storage 清單／期限及 PDF 分享告知，不發布未填實際事實的文字。
- [ ] #67：Arsha 在隔離副本演練到期清單、四類權利、未知歷史、raw 清除前後報表、原列最小抑制／舊退訂 link／重填／restore／active Queue 停止條件，驗證真實 ACL／trash／備份與本人交付管道。#80 GA4 14 月 reset off、Ads 各 action 支援 90 天及 Basic Mode 的設定前後證據仍待 owner 人工操作；不是本 PR 已完成。
- [ ] #84：只承接既有 #79 0003＋0004 schema／hash／舊新 owner、備份與回復相容；本票無 migration、Wrangler、deployment 或 gate 變更。發布／恢復備份前套用最新 suppression／權利處置，不能隨 DB rollback 回到舊授權。
- [ ] #67 統一正式驗收與人工發布核准後才可使用正式流程；個別資料清理另核准，PR 合併不等於刪除授權。

已知限制：沒有讀取任何正式客戶資料／正式帳戶設定、沒有完成法律主體或第三方契約查核；原碼不能證明線上 owner／部署一致。現有非交易性 gate／副作用、Cache TTL／ACK／跨 reload 防重限制保留。不新增自動刪除、服務、平台、排程、遠端讀取／同步或 CI gate，不能把人工台帳當成已自動落實所有權利。
