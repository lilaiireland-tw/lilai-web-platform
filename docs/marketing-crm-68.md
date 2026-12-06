# #68 行銷來源、授權及招生分析操作手冊

本票從已合併 PR #86 的 develop `1f31d2e620e3bbe19bfe6273385febbaff18f451` 開發。依 #68／#79／#80 最新營運定案及本次工作指示，使用既有匯出、本地計算及人工進度紀錄。程式沒有網路、寄信、資料庫寫入或部署能力，不需要改 GAS、Tracker、API、Notion 同步或正式工作表。

## 1. 系統與資料盤點

| 現有資料 | 已確認的欄位與用途 | 實際限制 |
| --- | --- | --- |
| 免費評估「填表資料」Sheet | submissionId、receivedAt、Email、來源問卷、attributionHistory、兩種獨立授權及撤回欄 | 依名稱讀欄。歷史「時間」須有格式／時區證據才轉 UTC；無法確認日期仍可獨立匯出，不猜月份 |
| Signup D1 `applications` | reference_code／id、created_at、service_type、email、三種歸因、discovery_channels_json、crm_status | 兩種 service_type 共用既有表。agreements_json 是申請條款，沒有獨立 contact／Email marketing 授權，不能轉為 granted |
| Signup Admin API | `GET /api/admin/applications?limit=100&offset=0`，可用 q／status／serviceType；單筆 `/api/admin/applications/<內部UUID>` | 既有受限權限，清單回傳 applications、total、pagination。跨表分析須取得未套日期／狀態／Email 篩選的完整可用分頁 |
| Signup Notion | 自動建立 Name、Submission ID、Service Type、Email、Phone、Submitted At 六個 Properties，頁面本文顯示非原始來源摘要 | 沒有同步可篩選的獨立授權或完整漏斗日期。既有 page 不回補。不由本文推定正式 Database 還有哪些人工欄位 |
| D1 CRM Status | new、contacted、qualified、quoted、deposit_pending、enrolled、closed_lost | 只有目前狀態與 updated_at，沒有歷史階段事件表。updated_at 不能充當聯繫／付訂／成交日期 |
| Sheet 人工欄 | Lead Quality、Follow-up 建議、跟進日期、used_discount、discount_outcome、final_outcome | 分數、聯繫建議與折扣不等於回覆、付款或成交。未取得實際填值語意證據，保留原欄，不自動映射 |
| 既有 #63 授權／退訂 | 原列狀態、contactWithdrawnAt、marketingUnsubscribedAt、行銷授權紀錄與既有發送前 gate | 任一歷史撤回優先。外部人工名單／sender 的 suppression 仍須人工盤點。不能用報表代替退訂系統 |
| 支出與決策週期 | 可人工沿用現有服務／帳務紀錄、廣告費用匯出 | Repository 沒有真實花費、付款歷史或完整業務日期；報表不提供虛構值 |

程式依據：`worker/signup/shared/types.ts`、`repositories/application-repository.ts`、`routes/admin-applications.ts`、`queue/notion.ts`、`scripts/gas/assessment-compat.js`。契約依據：[來源交接](submission-attribution-79.md)、[Google 量測交接](google-basic-consent-80.md)、[授權與退訂](free-assessment-63-consent.md)。這是原碼盤點，沒有讀取正式客戶資料或宣稱正式環境已安裝新版。

GAS 保護核對：`backups/issue80-gas/GAS.issue80.latest-candidate.gs.txt` = **197223 bytes**，SHA-256 **b05778b018ded1dbb0f5fb3c4802c33fb0d20e62d18303f6ecc66608248e13be**。檔案、封存與 `backups/` ignore 均保留，本票不修改它。

## 2. Arsha 每次如何操作

首次先以合成資料演練，從 repository 根目錄執行：

```powershell
npx.cmd tsx tests/marketing-report/fixtures.ts backups/issue68-demo-input.json
npx.cmd tsx scripts/marketing-report.ts backups/issue68-demo-input.json backups/issue68-demo-report
npx.cmd tsx --test tests/marketing-report/report.test.ts
```

輸入與輸出名稱必須尚未存在。重跑時換一個日期／批次名稱，不覆蓋舊快照。以上只使用 `example.test` 假資料，**不是正式核准、正式 suppression 或真實成本證據**。

正式流程由 Alex 於 #67 核准後，由有既有權限的人員操作；本票只提供下列方法：

1. 在受限本機 `backups/` 建立本次批次目錄，保存來源擷取時間、操作者與受限證據位置。沿用現有存取權限，不把資料放共享公開目錄。
2. 下載既有 Sheet「填表資料」CSV，保持原始檔與欄名完整。不要先以 Excel 另存而讓 Email／ID／日期被自動轉型，不修改原表。原有可匯出格式若是 JSON，也能用 `assessmentRows`。
3. 透過現有受限管理通道讀 D1 Admin API。Authorization 只放 header，不放 URL、指令歷史、工單或 config。此工具不接收 token，也不負責遠端下載。分頁 offset 依 0、100、200…取得，保存每頁原始回應 JSON，直到 applications 累計數等於 total。工具另以內部 UUID 與 reference_code 分別檢查唯一性，任一重複就停止，不以重複列湊足 total；重新取得全套分頁，不只刪重複列。offset 分頁仍沒有交易快照保證，需核對擷取期間與實際遺漏。
4. **分析輸入要保留完整可用歷史**，包括區間外提交及舊撤回。報表再套日期、來源或表單篩選。只匯出本月會把舊客誤判新客，也可能漏掉 suppression。超出可保存範圍的資料依 #69 管理，最小抑制證據另外核對。
5. 從合成輸入複製結構至新的私有 config，移除假資料。用 `assessmentCsvPath` 取代 `assessmentRows`，用 `signupPagePaths` 取代 `signupPages`；檔案路徑以 config 所在目錄為基準。同一來源不能同時使用兩種輸入方式。
6. 設定期間、原始政策核准證據、最新 suppression，以及確實有資料的人工進度與成本。尚未完成 suppression 核對時填 `complete:false`，仍能分析，但不輸出聯繫／行銷候選名單。沒有費用就用 `costs:[]`，沒有人工進度就用 `operations:[]`。
7. 執行 `npx.cmd tsx scripts/marketing-report.ts backups/<批次>/config.json backups/<批次>/report`。失敗不修改來源、不覆寫既有結果；修正輸入後換新的輸出目錄。工具僅輸出成功／失敗訊息，不印 Email、憑證或原始資料。
8. 看 `report.json` 的 summary：核對 submissions、identifiedCustomers、unlinkedCustomers、各 formType、undatedInventory、無可觀測來源、truncated、歷史未知、touch 衝突、授權狀態及資料範圍。有未知日期時，另存 config 改 `query.cohort:"undated"`，指定新的輸出目錄；相同 11 份 CSV 會成為獨立歷史名單，不混入月份報表。數字不合先查來源與缺資料，不能將空白補 0。
9. 需要新的來源／日期篩選時，另存 config、改 query 後重跑；不修改來源資料。同一批次可同時產生 First／Last／History 的不同視角。
10. 匯出名單只是當次受限人工審核候選。實際主動聯繫／行銷前仍用原 submissionId 與 Email 走既有 #63 最新 gate 及外部 suppression 核對。來源、Hot/Warm/Nurture 或進度不能給予聯繫／行銷權限；本工具不寄信、不產生退訂連結或恢復訂閱。

檔案型 config 範例（日期是演練範圍，正式使用請替換；預設不提供授權證據或 suppression 完成聲明）：

```json
{
  "assessmentCsvPath": "assessment.csv",
  "signupPagePaths": ["signup-0.json", "signup-100.json"],
  "approvedPolicies": [],
  "identityLinks": [],
  "operations": [],
  "costs": [],
  "suppression": {
    "complete": false,
    "checkedAt": "2026-12-06T00:00:00.000Z",
    "evidenceRef": "",
    "contactEmails": [],
    "marketingEmails": []
  },
  "query": {
    "from": "2026-10-01T00:00:00.000Z",
    "until": "2026-11-01T00:00:00.000Z",
    "asOf": "2026-12-06T00:00:00.000Z",
    "cohort": "first_submission"
  }
}
```

`signupPagePaths` 必須列全部頁面，不能僅列示例兩頁。沒有可用的該來源可用空陣列，但報表只代表實際輸入範圍，不可稱為全站總數。

## 3. 欄位對照與最低人工輸入

### 原始匯出

| 正規化欄位 | Sheet header | D1／Admin JSON | 處理 |
| --- | --- | --- | --- |
| key／id | submissionId | reference_code，缺少時使用原 id | 加 assessment:／signup: namespace；同一 ID 完全相同列去重，不同內容直接停止，先人工核對 |
| formType | 固定 free_assessment | service_type | 只接受三種類型；未知類型停止 |
| submittedAt／dateProvenance | receivedAt，必要時具證據的「時間」 | created_at | 原生 UTC 優先；歷史轉換方法見下文。unknown 保留獨立歷史名單，不從自由文字／updated_at 猜日期 |
| email／customer | Email | email | trim＋lowercase 精確比對，不去掉 +tag、不合併 Gmail dots，不用姓名、電話、touch_id 或模糊匹配 |
| first／last／touches | attributionHistory | attribution_history_json | 沿用 attribution.v2、consent、touch_id、UTC、UTM 五欄、安全入口、click_signals、truncated；不輸出任何 raw Click ID |
| legacyLast | utmSource／Medium／Campaign／Content／Term、landingPath、sourceCapturedAt | utm_source／medium／campaign／content／term、landing_page_url、source_captured_at | provenance=legacy_scalar，可獨立查詢與統計。安全本站 HTTPS URL 只取 pathname，丟棄 query／fragment／credentials；不虛構 touch_id 或 First／History，不混入新版接觸次數 |
| attributionStatus | attributionStatus | attribution_status | captured／unconfirmed／not_authorized，歷史空值 unknown |
| discovery／discoveryKind | discoveryChannels JSON，歷史 discoverySource 若存在 | discovery_channels_json，歷史 discovery_source | 新多選優先；舊資料接受共用 12 碼／完整 label，另依 f30f8b3 之前 Signup 原選項精確映射 Google 搜尋、Instagram、朋友推薦完整文案、說明會，標記 legacy；其他保留 legacy_unmapped。不推算 dcardExposure |
| contact／marketing | contactConsent／marketingConsent、對應 State、撤回時間 | 無獨立欄位 | D1 保持 unknown，不把申請條款、必要服務或 Cookie 當行銷同意 |
| 原始授權證據 | contractVersion、consentSource、privacyNoticeVersion、consentTextVersion、consentTimestamp、receivedAt | 不從 agreements_json 轉換 | 僅內部計算，輸出不複製原始整列 |
| status／statusAt | 本票不猜人工 outcome | crm_status／updated_at | updated_at 僅協助排列目前狀態快照，不是業務事件日期 |

CSV 只將 contactConsent／marketingConsent 的 `TRUE/FALSE`（不分大小寫）轉為 boolean，其餘保持原始文字與空白，不猜日期或數字。手動 JSON 的授權值必須是 boolean，不接受字串 `"true"`。legacy Sheet 列沒有 submissionId 時，可在本地準備副本增加 `importId`，值用原始匯出批次＋原列號，跨重跑保持一致；只作該筆紀錄查核，不回寫正式表、不當作可信同意 ID。沒有可信原 ID 就不能成為授權候選。

### 歷史「時間」欄的證據與轉換

唯讀核對封存 GAS：`saveToSheet` 將 `data.submittedAt` 寫入「時間」；`prepareAssessmentData` 使用 `new Date().toLocaleString('zh-TW', { timeZone:'Asia/Taipei' })`。`docs/free-assessment-61-contract.md` 亦記錄既有 Asia/Taipei 填表日期基準。這證明該版本的產生方式，**不證明每一批歷史資料都來自同一版本／格式，亦未讀正式表**。

工具依以下順序選擇日期：

1. 有效 receivedAt／created_at 原生 UTC 優先。
2. Sheet「時間」若本身是精確帶 Z 的 ISO UTC，可直接保留；dateProvenance=legacy_time_utc。
3. 只有操作者已核實該批資料確實由上述 GAS 格式產生，才在 config 加入下列設定，接受嚴格 `yyyy/M/d 上午h:mm:ss` 或 `yyyy/M/d 下午h:mm:ss`。以 Asia/Taipei 驗證每個年月日時分秒，正確處理上午／下午 12 點並檢查無效日期；遇到歷史時區不吻合則不轉換。dateProvenance=legacy_time_Asia/Taipei。
4. 其餘都是 unknown，包括沒有時區證據、模糊日月、24 小時字串、缺時間、任意 Date.parse 能解析的文字。使用 undated 模式保留資料，不補午夜或月份。

```json
"legacyAssessmentTime": {
  "format": "zh-TW-h12",
  "timeZone": "Asia/Taipei",
  "evidenceRef": "受限的原碼版本與本批匯出格式核對紀錄"
}
```

例如經核實的 `2026/10/10 上午8:00:00` → `2026-10-10T00:00:00.000Z`。單憑 `10/12/26 8:00` 無法知道格式與時區，保持 unknown。任何轉換只影響報表日期，不改原 receivedAt，不補 consentTimestamp、不恢復授權。若同客有任一未知日期列，實際首填仍無法確定；即使有其他已知日期，也不將該客放進首填 cohort。

`query.cohort:"undated"` 只選未知提交日期列，以既有 Email／學生 ID 去重並保留自述來源、legacy UTM 與有效授權／撤回狀態。from／until 為維持 config 格式仍必填，但不套用於未知提交日期；asOf 仍控制可用的服務紀錄。已知里程碑日期可另存，但首填未知時週期一律 null，成本指標不計算。summary.undatedInventory 是全輸入的未知日期盤點，不受當次查詢條件影響。

### config 人工資料（不增加正式 Properties）

| 欄位 | 型別與操作方法 |
| --- | --- |
| approvedPolicies[] | `{privacyNoticeVersion,consentTextVersion,evidenceRef}`。只列原版本確實核准的受限證據，支援 v1／v1 與 v2.1／v2 兩組；空陣列不給授權。新政策核准不能自動核准舊版本 |
| identityLinks[] | `{email,studentId,evidenceRef}`。僅在既有學生 ID 與多個 Email 關係已人工核實時填寫。同一 Email 對到不同學生 ID 會停止。不同 Email 預設分開，touch_id 從不用來識別客戶 |
| operations[].submissionKey | 精確對應輸出的 key，例如 `signup:ST-…`。每筆提交最多一筆人工摘要，更新該摘要而非疊加重複列 |
| observedAt／evidenceRef | 此次人工確認的 UTC 與受限服務紀錄索引，不能放客戶自由文字或憑證。observedAt 晚於 asOf 的人工記錄不使用 |
| currentStatus | 選填，沿用七個現有 CRM Status，不自建另一套狀態系統 |
| stages | contacted／replied／qualified／consultation_booked／deposit_paid／won 各可填 `{reached:true或false,at:可選UTC}`；缺欄是未知。提交日期已知時事件不得早於提交，事件不得晚於 observedAt；提交日期未知仍可保存具證據的事件日期，但不計首填週期 |
| consultedAt | 選填的實際諮詢完成 UTC，須有原服務紀錄，與預約日期分開；缺少時實際諮詢週期未知 |
| suppression.complete | 只有原 Sheet 全部撤回列、行銷 ledger 最新 withdraw、已知外部 sender／人工退訂與聯繫撤回都核對完才 true；查詢錯誤、資料缺漏或未盤點用 false |
| suppression.checkedAt／evidenceRef | 核對快照時間必須與 query.asOf 相同才能輸出候選；需有證據索引。這是人工聲明，不是程式代查正式 suppression 的證明 |
| contactEmails／marketingEmails | 分目的的已撤回 Email。既有原列撤回也會自行抑制，不能因較新 grant 解除。這份最小副本仍依 #69 控管 |
| costs[] | `{from,until,channel,campaign,currency,adSpend,otherAcquisitionCost,evidenceRef}`。同渠道／campaign 一筆同幣別彙總，不重複放月總計與相同明細；campaign=null 代表渠道全體。期間與 query 不同時仍保留費用列供查閱，但成本率一律 null，標 incomparable_cost_period；禁止猜匯率、缺值填 null，確認真實零才填 0 |

最低維護方式：Arsha 沿用現有 CRM／服務紀錄，只有缺少的業務里程碑才在本地 config 維護摘要；成本每報告區間人工填一筆已對帳金額。Alex 核對 qualified 的既有業務定義，以及是否採「已取得聯繫並確認語校或 25+8 需求」；未確認前不可將該名稱直接宣稱為已核准的有效詢問標準。不要用 LINE click 代替 contacted，或用預約代替實際諮詢完成。

目前狀態的自動映射只用：contacted → contacted=true；qualified → qualified=true；enrolled → won=true。其餘階段不反推。deposit_pending 不等於已付訂，quoted 不等於已預約，closed_lost 也不證明從未聯繫。原匯出沒有實際諮詢日期時，只有具證據的 operations.consultedAt 才能補充，否則實際諮詢週期標示資料不足，不以預約日期替代。若 D1 缺 updated_at，statusAt 使用本次 asOf 作為快照觀測時間，不能充當任何業務事件日期；晚於 asOf 的狀態快照不使用。

## 4. 篩選與輸出

query 的所有時間用 ISO UTC，`from` 含起點、`until` 不含終點，且 until ≤ asOf。臺灣整月須先換算 UTC 邊界，不直接用 UTC 月份冒充臺灣月份。營運進度觀測至 asOf；授權永遠是這次資料快照的目前狀態，不提供歷史日期回溯授權。

| query 欄位 | 用法 |
| --- | --- |
| cohort=first_submission | 本期首次提交的客戶群，檢視其至 asOf 的後續提交與進度。若同客有缺日期列，無法確定首填，本模式排除該客，避免假新客 |
| cohort=submissions | 期間內提交，包含舊客再次提交。客戶首填／近期日期仍查完整輸入；任一日期缺失時 firstSubmittedAt／lastSubmittedAt 留 null，另提供 firstKnown／lastKnown 與 incomplete 標記 |
| cohort=undated | 獨立查閱未知提交日期列，不使用 from／until 分派月份，不進首填 cohort／成本／不可靠週期；沿用相同 11 份 CSV，以新的輸出目錄與月份報表分開 |
| formTypes | 三個碼任意組合；省略代表合併分析 |
| mode | first／last／assisted／history；指定來源條件時按每筆提交的該模型篩選。省略為 history。`legacy` 只選 legacy scalar，沿用相同 touch 五欄／入口／channel 條件，不假裝有 First／History |
| touch | utm_source／medium／campaign／content／term、landing_path、channel 的完全相同比對，可組合，不跨 touch 拼接欄位 |
| touchFrom／touchUntil | 接觸日期半開區間，與提交 cohort 日期分開 |
| discovery | 12 碼之一；`dcard` 找所有勾選客戶對應提交，與實際 UTM 分開 |
| contact／marketing | granted／declined／unknown／withdrawn，依完整客戶歷史及 suppression 計算後才篩選 |
| attributionStatus／currentStatus | 來源授權狀態、既有 CRM 目前狀態；目前狀態依最新有日期狀態快照，不以來源問卷、分數或來源排序 |

例如：「Dcard 自述但實際 Google First」使用 `discovery:"dcard", mode:"first", touch:{utm_source:"google"}`。查所有 Dcard 自述客戶可直接開 `dcard.csv`。跨表單的自述與流量交叉比較可用同一 customer 連接 dcard.csv 與 touches.csv；不要要求同一提交同時回答來源題。

歷史 UTM 查詢範例：`mode:"legacy", touch:{utm_source:"google",utm_medium:"cpc",utm_campaign:"舊活動碼"}`；有 UTC 提交日期時可搭配月份，日期未知時搭配 `cohort:"undated"`。legacy source_captured_at 未知時，不符合 touchFrom／touchUntil，不能拿提交日期冒充接觸日期。landing_page_url 只接受安全 pathname 或 `https://lilaiireland.com`／`https://www.lilaiireland.com` 公開路徑；拒絕私人網域、帳密、非 HTTPS 與敏感路徑。

| 輸出 | 粒度／操作 |
| --- | --- |
| report.json | 完整可用非原始來源歷史、提交、客戶、狀態、統計與候選。只輸出 allowlist；不複製姓名、電話、LINE、問卷自由文字、raw Click ID、token、cookie 或 credential |
| submissions.csv | 一筆提交一列。first_*／last_* 展開五種 UTM、入口、UTC、渠道；touches JSON 保留該次快照，legacyLast_* 另列 |
| customers.csv | 一個可信關聯群一列；全歷史首填／最近提交、目前進度、授權、首末來源、多選、自述、truncated、衝突、stages_*_reached／at、stageDays_*；另列 acquisition_*、完整 lifecycle_touches／milestones_* 與 legacySources |
| touches.csv | 同 customer＋touch_id 一列；五種 UTM、入口、日期、渠道、關聯 submissionKeys，可篩選、樞紐統計。matchesQuery 標明符合來源條件的接觸，但保留該群其餘歷史供查閱 |
| channels.csv | attribution.v2 列為接觸次數、接觸人數、first／last／assisted 客戶數；legacy_scalar 列另計提交數／客戶數，touches／first／last／assisted 都留 null，不混算。JSON 分開 summary.channels 與 summary.legacyChannels |
| discovery.csv／overlap.csv | 各自述渠道提交數／人數／有效答題者比例，以及兩兩重疊人數。超過兩渠道的任意重疊由 customers.csv discovery JSON 或 config 篩選查閱 |
| dcard.csv | 任一提交勾選 dcard 的客戶與實際渠道交叉，含可確定的歷史單選 legacy；actualChannels 與 legacyChannels 分開，異常混選仍保留 Dcard 名單並標記 invalid |
| funnel.csv | 階段已知達成人數、未知人數、分母、可計算轉換率與週期 known／missing／平均／中位數 |
| costs.csv | 同一筆真實成本分取得名單時的 First／Last 兩模型計算 CPL／CPQL／CAC；明列 cohortFrom／Until、costFrom／Until、outcomeThrough、事件欄、模型、歸因截止點與每項資料不足狀態 |
| contactCandidates.csv／marketingCandidates.csv | 最小 `{email,submissionId}`，按 Email 去重；未完成完整 suppression 核對則空。只作受限審核，不可直接寄送 |

所有 CSV 使用 UTF-8 BOM、正確引號跳脫、危險公式起始字元加文字前綴。JSON 的 null 及 CSV 空白代表未知／不適用／無法計算，不能改為 0。CSV 是每次執行的快照，重新整理必須重跑工具。

## 5. 統計公式與分母

| 指標 | 精確定義 |
| --- | --- |
| 提交數 | 通過 query 的獨立 namespace＋submission ID 數。同 ID 同內容重複匯入不增計，內容衝突停止，不宣稱 GAS 跨 TTL exactly-once |
| 客戶群數 customers | 通過 query 的不同可信 Email／已核實學生 ID 群，加上無法關聯的獨立紀錄。identifiedCustomers 是可識別去重群，unlinkedCustomers 另列；後者不能宣稱精確人數。不同表單的人數合計可能大於合併人數 |
| 首次接觸 | 該客戶全部輸入快照中，仍可取得的最早合法可觀測 touch UTC。這不是實際首次品牌曝光；有截斷或缺失就不能聲稱完整 |
| First／Last | 每提交各自按 #79 快照排序。渠道報表另以**選中提交的 touch 聯集**，每客按 touch_id 去重後取最早／最近；兩種粒度不能相加或混用 |
| Acquisition First／Last | 只用首次提交時間那次收件快照的合法 touches，且 captured_at ≤ 首次提交。後續提交新增／改動來源不會改寫取得名單歸因；首填日期未知或原快照無可用 history 時留 null，不用 scalar 假造 First |
| Lifecycle 與成交歸因 | 保留該客戶全部可用快照的去重聯集（至 asOf）；qualified、consultation、deposit_paid、won 依可靠事件時間分別取事件前 First／Last，存 lifecycle.milestones。日期未知則來源端點留 null；這個事後歷程視角與 acquisition 明確分開 |
| 渠道 | 精確 utm_source；無 UTM source 但有合法 click_signals 用 google_ads_signal（只表示客戶端廣告訊號，不是 Google 驗證），其餘 unknown。自然搜尋／referral 若沒有進入 #79 history 就未知，不從 #80 Google page context 或來源問卷反推，不補 Direct |
| 輔助來源 | 去重聯集除最後一 touch 以外的渠道，一客同渠道只計一次；同一渠道同時作 last 與 assisted 可以並存。各渠道輔助人數合計可超總客戶數，比例可超 100%，無因果宣稱 |
| 接觸次數／人數 | 每渠道 distinct(customer,touch_id)／distinct(customer)。同渠道真實不同進站保留；同 touch 跨表快照不重計。相同 ID 出現不同已允許欄位時不拼接，使用較新收件的完整摘要，touchConflictIds 列出並交人工核查 |
| 多選有效答題者 | 在選中提交中至少有一筆有效回答選一個非 unknown 共用碼的去重客戶，異常回答不計比例，但同客其他有效回答仍使用。validDiscovery 另列有效聯集，原 discovery 保留可識別選項供 Dcard 名單。未答／unknown／legacy_unmapped／invalid 分開，不把未答當否 |
| 自述比例 | 選該渠道的有效答題客戶 ÷ 有效答題客戶。每客同渠道一次，多選合計可超 100%。unknown 的比例不用此分母，留 null，另報人數；提交數另列 |
| 多選重疊 | 同一客戶跨選中提交的渠道聯集。兩兩同選人數列 overlap，三渠道以上查看完整 discovery。歷史可確定單選加 legacy；不從曝光題補造 Dcard |
| 收件人數 | 本 cohort 客戶群數；標出 identified／unlinked。已聯繫、已回覆、有效詢問、已預約、已付訂、已成交只按明確證據 true 計達成人數，不假定跳過階段必達成 |
| 各階段轉換率 | 已達該階段客戶 ÷ cohort 客戶；任何該階段 unknown 時 rate=null，同時保留 reached、unknown 與 denominator。unknown=0 且分母>0 才能顯示確定 0% |
| 前階段轉換率 | 同時達前階段與本階段人數 ÷ 已知達前階段人數。該分母中的本階段仍有未知時留 null；避免跳階造成 >100% |
| 決策天數 | (事件 UTC−首次提交 UTC) ÷ 86400000；接觸至填表用最早可觀測 touch 至首次提交。無可靠時間、時間順序不明時 null。每指標列 known／missing 與平均／中位數，只統計已知日期，不把未結案當流失或 0 天 |
| 實際諮詢週期 | 全客戶可靠 consultedAt 最早值減首次提交，輸出 submissionToConsultationDays 與 summary.submissionToConsultation；預約週期另在 funnel 中，不互相替代 |
| CPL／CPQL | 區間 adSpend ÷ 該 acquisition 模型、渠道／活動的首填 cohort leads／qualified。CPQL 須全部 qualification 狀態已知，且每位已 qualified 客戶有可靠 qualified.at，觀測至 asOf；任何必要事件日期未知時 null。分母 0 或支出未知亦為 null |
| CAC | (adSpend＋otherAcquisitionCost) ÷ 該 acquisition 模型渠道／活動的同一首填 cohort、至 asOf 已成交客戶；全部 won 狀態須已知，且已成交者必須有可靠 won.at。缺事件日期／其他成本留 null。這是「取得名單期間支出」的 cohort CAC，不能宣稱包含未提供的後續 lifecycle 成本 |
| 成本時間／模型 | 費用期間須等於首填 cohort 期間才可比；qualified／won 可跨月，只計至 asOf 的可靠事件。CPL、CPQL、CAC 一律採取得名單快照的 First／Last，後續來源供 lifecycle 分析，不回寫費用模型。不當作因果增量、當月成交率或當期已實現損益；近期 cohort 需考慮成熟度 |

只要額外限制表單／來源／授權／狀態、使用 undated／submissions／legacy 模式等，成本分子通常無法同樣切割，成本率強制留 null 並標 `filtered_scope_not_comparable`；成本期與首填 cohort 期不同標 `incomparable_cost_period`。先用無額外篩選的首填 cohort 報表評估成本；渠道／活動由成本項本身篩選。不同幣別、不同期間不相加。沒有 costs 時明確 `insufficient_data`。

每筆成本列明：`cohort`／`requiredCohort`、`cohortFrom`／`cohortUntil`、`costFrom`／`costUntil`、`outcomeThrough`、`model`、`attributionCutoff=first_submission_snapshot`、`costBasis=acquisition_period_spend_for_acquired_cohort`。CPQL 的事件為 qualified.at，CAC 為 won.at；cpqlStatus／cacStatus 會區分 missing_cost、insufficient_stage_data、insufficient_event_dates、no_denominator 與不可比狀態。`unattributedCohortCustomers` 列出缺取得名單來源的人數；可計算數值僅代表可歸因客戶，不能宣稱完整渠道覆蓋。歷史 scalar 不進新版 First／Last 成本分母。

例如：10 月首次填表、Google→Dcard；10 月下旬再接觸 Instagram，11 月成交。CPL First 固定 Google、Last 固定 Dcard，11 月成交的 lifecycle Last 可是 Instagram。10 月取得名單支出除以該 10 月 cohort 至 asOf 的已成交者，是明示的跨月 cohort CAC；不能把 11 月所有成交者（含其他月份取得的名單）當分母。11 月成本與 10 月取得名單 cohort 不可比就留 null，不能湊一個 CAC。

內部 browser 每 touch 的 180 天驗證在**當時提交時間**執行，既有合法封存不因今天已超 180 天就自動從分析刪掉，後端期限與權利處理依 #69。原始 Click ID 不輸出，Google Ads 官方支援的 90 天窗口獨立核實，這份報表不計算或宣稱官方歸因。GA4 14 個月設定亦不代表 CRM 保存期限。

## 6. 授權與名單安全

granted 必須有原 boolean true、granted state、free-assessment.v1、正確 source、已核准版本配對、有效精確 UTC consentTimestamp=receivedAt 且不晚於 asOf。可追溯 v1 授權按原證據兼容；沒有證據就 unknown。declined 是有證據的 false＋declined；withdrawn 包括任一歷史原列撤回或外部 suppression，優先於任何較新 grant。未知 Signup／歷史紀錄不會創建或撤回原本已有證據的獨立偏好，較新有證據的 decline 則優先於舊 grant。

本次 contact 與未來 Email marketing 各自計算，contact 候選仍指向原本有 contact 授權的那次免費評估，不能把它解釋為無限期聯繫所有服務的許可。相同學生多 Email 的關聯可用於統計，候選仍逐 Email 查該地址原始授權，不能轉移另一地址的 grant；任一已知撤回在合併群保守抑制候選，交人工核對範圍。

退訂／行銷 ledger／權利刪除後資料不完整、或外部 sender 尚未確認時，不得把缺資料當無 suppression。重跑候選、即時 gate、既有退訂入口三者仍由 #63 流程負責。本地 config 的證據欄不是重新同意功能，也不接受任意 manual grant。沒有可信原提交 ID 的 legacy 列不給候選。

所有輸出仍含內部 customer／Email／submission ID，**不是匿名公開報表**。不傳 GA4／Ads，不貼 GitHub，不以 Email 大量附件散布。工具只允許新目錄位於 ignored backups 內；ACL、受限目錄與保存／刪除依現行權限及 #69。UTF-8 CSV 的公式防護不能取代檔案權限。

## 7. 正式設定提案與人工驗收

本方案不需要新增 Notion Properties、GAS 或正式 Sheet 欄位。正式上線前先讓 Arsha 在本地演練。

若營運希望將 CSV 放回現有 Google Sheets，建議由 Alex 核准後人工匯入**獨立統計檔／新工作表**，不覆蓋「填表資料」、人工公式或歷史列。逐張採輸出檔 header 原名：Submissions、Customers、Touches、Channels、Discovery、Overlap、Funnel、Costs；Dcard 與兩份 Candidates 需更嚴格權限，可只留本機。使用「檔案→匯入→上傳→插入新工作表」，關閉自動將文字轉為數字／日期／公式的選項，凍結首列並建立篩選器；不共用整份原始來源與候選給只看聚合的人員。這是具體提案，**本票沒有建立任何正式工作表**。

Notion 現有六欄可以人工建立 Service Type、Submitted At、Submission ID Views，不能宣稱已有 marketing filter。授權／來源篩選採本地 CSV；不為方便 Views 新增同步或推定未知 Properties。未來如需正式 Properties，另提精確名稱、型別、維護人與同步方案審核。

- [ ] Alex 確認原始政策版本核准證據、既有 suppression／外部 sender 核對方式，以及有效詢問、已成交的業務定義。
- [ ] Arsha 核對真實 Sheet header、UTC 格式、歷史單選實際 label 與 importId 原始列追溯；未識別 label 保持 legacy_unmapped。
- [ ] 核對「時間」欄原碼版本與本批格式後才啟用 legacyAssessmentTime；無法確認者用 undated 獨立名單，確認不被月份／首填 cohort／週期誤用。
- [ ] 核對 D1 實際 owner／schema、新舊資料欄位可匯出、全分頁 total、重複／遺漏與擷取時點；不在本票遠端 migration。
- [ ] 使用既有內部 Email／學生 ID 人工核對一個跨三 intent 客戶、一個未知日期客戶及一個多 Email 客戶，確認沒有誤合併。
- [ ] 以受控測試確認歷史 withdrawal、較新 grant、ledger／外部 suppression／缺證據均不進有效候選；不能為測試寄正式信。
- [ ] 實際成本幣別／發票／期間與 cohort 一致，已知零與未知有區分；近期 cohort 不當作已結案。
- [ ] 如核准匯入統計工作表，檢查欄名、引號、多行、中文、ID 前導零、公式安全、null 空白、權限與刷新方式。尚未做 Google Sheets／Excel 原生 UI 驗收。
- [ ] 前端 UI 沒有變更，不需本票重跑桌機／手機 overflow／focus／hydration；#67 保留既有正式頁面與實機 QA。

## 8. 合成驗收與後續交接

`tests/marketing-report/fixtures.ts` 是可重現的假資料來源；`report.test.ts` 檢查三 intent、同人三次提交、同 ID 重匯、跨表同 touch 去重、First／Last／assisted、Dcard 自述與不同實際來源、未知／未授權／截斷、舊單選與 scalar、漏斗與週期、成本分母、分目的授權、撤回／退訂保護、verified identity、CSV／JSON 安全及輸出限制。測試不需要任何 secret 或正式服務。

合成資料的手算基準：7 次提交、4 個 Email 客戶群＋1 筆無法關聯，共 5 群；免費評估 5／直接報名 1／諮詢 1。Alpha 三次提交共 3 個 touches（Google、Dcard、Instagram 各一次），選中歷程 First Google、Last Instagram、assisted Google＋Dcard；取得名單 First Google、Last Dcard。legacy_campaign 另計 1 次提交／1 客戶，沒有 touch 次數。Dcard 自述 2 人，有效答題者 2 人；渠道重疊總和可超 100%。Alpha 首次接觸至首填 9 天，首填至實際諮詢 18 天、至付訂 22 天、至成交 31 天。Google Acquisition First 模型費用 100、其他招生成本 20，CPL=100、CPQL=100、cohort CAC=120；Google Acquisition Last 無可歸因客戶，成本率留 null。整體各階段 1 人已達、3 人未知，整體率留 null。這些金額僅用於測試公式。

實際執行結果及命令在 [本票驗證紀錄](marketing-crm-68-validation.md)。

| 後續票 | 交接內容 |
| --- | --- |
| #69 | 首次相關收件起 12 曆月、不滑動；raw ID 90 天、browser touch 180 天、後端／Queue／備份／匯出副本及權利處理；本工具不自動刪除。config、identityLinks、suppression、所有報表仍屬個資，人工保存 SOP 要涵蓋 |
| #84 | 本票無 migration、Worker、Wrangler、CI gate 或部署變更；沿用 #79 0003＋0004 相容與 PR #86 GAS／bundle hash。不要因報表需要放寬 gate |
| #67 | 核對真實原始來源、完整分頁／欄名、授權證據／有效詢問定義／完整 suppression、正式入口與 #79／#80 啟用；受控測試兩表單三 intent 的逐筆查閱與報表、Arsha 演練、資源權限與成本。正式設定、改 Google／Notion／Sheets、部署及 migration 均另經人工核准 |

已知限制：沒有完整舊業務時間／支出／成交證據就無法補算歷史；實際諮詢完成時間與既有五步 funnel 的改版前後 GA4 完成率不在這些 CRM 匯出中，須用既有相應授權的 GA4 報表由 Alex 比較，不能用收件數代替表單開始數。本工具不拉 Ads／GA4／Notion、不建立自動同步或新管理平台。讀取的是已匯出的合法觀測資料，拒絕、清 storage、跨裝置或截斷缺口無法重建。第一／最後來源與轉換週期均以明列的可用範圍解讀。
