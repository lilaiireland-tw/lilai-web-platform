# #79 逐筆來源保存與發布交接

本票承接 develop `f30f8b3fcf19daad550de3d18e12354a84072633`（PR #83）。僅現有 `/consult` 及 `/language-school-signup/`；Signup 的 `direct_application`、`consultation` 沿用同一表單、API、applications、Queue、Notion／Email。沒有新增入口、平台或資料庫。

發布順序：#78 → #79 → #80 → #68 → #69 → #84 → #67 → 人工核准 develop → main／統一正式發布。各票獨立 PR 回 develop。本票不部署、不執行遠端 migration、不改 Wrangler、發布 gate 或 baseline。

## 資料契約

| 共用語意 | 免費評估／Sheet | Signup／既有 D1 |
| --- | --- | --- |
| submission_id | submissionId（原 UUID）；ACK 同 ID／jobId | reference_code（原 ST 編號）；內部 id／Idempotency-Key 不變 |
| submitted_at | receivedAt，GAS 接收時 UTC；不信任 browser submittedAt | created_at，Backend 接收時 UTC |
| form_type | formType = free_assessment，由代理／GAS 固定 | 原 service_type = direct_application 或 consultation |
| UTM 五欄 | utmSource/Medium/Campaign/Content/Term | 原 utm_source/medium/campaign/content/term |
| click IDs | gclid／gbraid／wbraid | 原 gclid；新增 gbraid／wbraid |
| landing_path | landingPath，僅安全 pathname | 原 landing_page_url，以 `https://lilaiireland.com` + 安全 pathname 保存，不存 query/hash |
| source_captured_at | sourceCapturedAt | 新增 source_captured_at |
| 來源狀態 | attributionStatus | 新增 attribution_status |
| 自述來源 | 原 discoveryChannels JSON Array／discoveryOther | 新增 discovery_channels_json JSON Array／discovery_other；原 discovery_source 保留 |

新增 Sheet 欄共 12 個：formType、utmSource、utmMedium、utmCampaign、utmContent、utmTerm、gclid、gbraid、wbraid、landingPath、sourceCapturedAt、attributionStatus。依名稱找欄，缺欄僅追加，欄數不足先安全擴充；不移動既有欄位／人工公式，不回填歷史。

UTM 限 100 字、click ID 限 256 字，僅英數及 `_.-`；pathname 限 200 字，排除 API、退訂、feedback、token、登入及結帳等敏感路徑。UTC 必須是精確 ISO 格式，不接受未來／過期時間。追蹤無效值丟棄，不阻擋必要服務；不保存任意 URL、query、referrer 或憑證。

`captured` 表示至少有一個合法且獲許可的 tag／click ID；`unconfirmed` 表示獲許可但來源缺失／無效；`not_authorized` 表示當前無該目的授權。歷史欄位 null／空白表示未知，不能推定為 direct。analytics 管 UTM／入口／擷取時間，advertising 管 click IDs；僅 advertising 時入口／擷取時間仍為空，瀏覽器以原 capturedAt 管理快照到期。

**新 attribution 政策仍未核准**：`APPROVED_ATTRIBUTION_POLICY = null`、active consent v1 保留；v1 不授權新目的。收到 v2 cookie 或 client 自稱同意也不能越過政策 gate。獲核准後必須用同一政策版本／期限更新共用 schema；本票不自行啟用。測試的 v2／一天期限僅 fixture，不能視為營運核准。

代理及 Signup Backend 均按收到的 cookie／版本重新驗證。local bridge／既有 staging bridge 僅轉交經 parser 驗證及重新編碼的 `lilai_consent_v1`，其他 cookie／Authorization 不轉交；路由、目標服務不變。GAS doPost 先驗證原 server credential，再允許代理認證的來源資料；credential 及認證旗標不進 Sheet／Queue。

自述來源與流量來源分開保存，Dcard 名單直接查多選包含 `dcard`。新表單未答是 `[]`，明確不確定是 `["unknown"]`；歷史缺值 null。12 碼／unknown 互斥／other ≤ 200 字沿用 #83。免費評估保留 `dcardExposure:null` 及舊合法值，Signup 不新增 dcard_exposure。來源不參與 scoring、PDF、學生信、跟進或行銷授權 gate。

## 私人 GAS 交付

完整 GAS、完整 diff、測試 log、manifest／hash 僅在本機 ignored `backups/issue79-gas/`：

| 檔案 | bytes | SHA-256 |
| --- | --- | --- |
| GAS.PR83.original.gs.txt | 187431 | `4bbf805485902ac1905ddc9487224cc91efcb7c449c259200368ab73d64a977b` |
| GAS.issue79.attribution-candidate.gs.txt | 189548 | `4d8bc054b2ef21070f588e4912d4bd31e6859deeebed5f1e9ee287cae2e57d14` |

PR77 accepted、#62 原始／先前快照及 PR83 候選保留原檔，不覆蓋。最小修改只有公開 assessment helper 的 assessmentInput／credential／新增來源驗證，以及 saveToSheet values 新增 12 欄。完整腳本的 helper 以外只有這 12 欄差異；測試固定 PR83 hash 並逐字比對。Queue、Retry、Fallback、Checkpoint、Cache TTL、Lock、PDF／算法及排程函式未改。

執行完整私人回歸（Google API 全為記憶體 stub，缺檔直接 fail）：

```powershell
$env:GAS_ORIGINAL_PATH=(Resolve-Path backups/issue62-gas/GAS.original.gs.txt).Path
$env:GAS_BEFORE_PATH=(Resolve-Path backups/issue62-gas/GAS.before-round3.gs.txt).Path
$env:GAS_ACCEPTED_PATH=(Resolve-Path backups/issue67-gas/GAS.issue67.accepted-candidate.gs.txt).Path
$env:GAS_DISCOVERY_PATH=(Resolve-Path backups/issue78-gas/GAS.issue78.discovery-candidate.gs.txt).Path
$env:GAS_MODIFIED_PATH=(Resolve-Path backups/issue79-gas/GAS.issue79.attribution-candidate.gs.txt).Path
node --import tsx --test tests/consult-proxy/*.test.ts tests/consult-proxy/*.test.mjs tests/attribution/*.test.ts
```

## Arsha 查詢／匯出

免費評估：在既有「填表資料」Sheet 以 Email／姓名／submissionId 篩選；每筆保留收到時間、來源及表單類型。discoveryChannels 是 JSON Array，可用試算表文字篩選 `"dcard"`；不可用 utm_source 取代自述答案。舊 dcardExposure 原值保留。使用 Sheet 既有下載功能匯出，新增自由文字沿用 assessmentCell 的公式防護。

Signup：沿用已授權的內部 D1／管理 API，姓名、Email、ST 學生編號可查多筆，不以 Email 覆寫。同一 Email 的免費評估與 Signup 由內部人工關聯，兩邊 ID 保持獨立。

- 既有 `GET /api/admin/applications?q=<姓名或Email或ST編號>&limit=100&offset=0`：使用現有受限管理通道／ADMIN_API_TOKEN，回傳 applications 全欄 JSON。增加 offset 逐頁保存回應，即可匯出逐筆名單；不要把 token 放進 URL、公開前端或文件。
- 既有 `GET /api/admin/applications/<內部UUID>`：檢視單筆。API 同步回傳多選 JSON、other、來源狀態及所有 attribution 欄。完整 JSON 是優先匯出格式；若操作人員另轉 CSV，對所有自由文字以文字型別／公式跳脫處理，不直接交給 Excel 執行。
- D1 受限 SQL 可用以下參數化查詢；`?1` 綁定查詢者提供的 Email／姓名／ST 編號，不在本票執行正式查詢。

```sql
SELECT reference_code, created_at, service_type, chinese_name, email,
       discovery_source, discovery_channels_json, discovery_other,
       attribution_status, utm_source, utm_medium, utm_campaign, utm_content,
       utm_term, gclid, gbraid, wbraid, landing_page_url, source_captured_at
FROM applications
WHERE email = ?1 OR chinese_name = ?1 OR reference_code = ?1
ORDER BY created_at DESC;
```

Dcard 多選名單：`WHERE EXISTS (SELECT 1 FROM json_each(applications.discovery_channels_json) WHERE value = 'dcard')`。歷史 discovery_source 另列原值，不能擅自推填成新多選。

內部 Email 及新建 Notion page body 顯示完整多選名稱、other、收件 ID／UTC／類型及實際來源；不新增／猜測 Notion database properties，維持既有六欄 mapping。既有 Notion page idempotent 查得後仍直接返回，不回補歷史 page；D1 是完整逐筆資料來源。學生信 mapper 及模板不加入來源。真實 Notion 權限／欄型及顯示由 #67 人工核對。

## #84 migration／回復交接

SQL：`migrations/signup/0003_add_submission_attribution.sql`（Git UTF-8／LF 665 bytes；SHA-256 `843b16f5e5cfd0052ee54f034122ef2ca04748e5c4b25825abd60323e2148bea`；與 production lib.mjs 的 CRLF→LF 正規化一致）。只對現有 applications 新增 6 個 nullable 欄：discovery_channels_json、discovery_other、gbraid、wbraid、source_captured_at、attribution_status。JSON Array／狀態有 CHECK；沒有 UPDATE、DROP、改名、歷史資料推填或新增 DB。

相容矩陣（僅本地 Miniflare／D1／stub 證據）：

| Backend | 舊 0001+0002 schema | additive 0001+0002+0003 schema |
| --- | --- | --- |
| PR83 完整舊 Backend | 原收件／Queue 正常 | 舊收件仍正常，新增欄為 null；舊 Queue 可消費舊／新提交 |
| 本票新 Backend | 寫入會 fail，不得提前發布 | 舊 payload／新多選／兩種 intent／原三個 jobs 正常；新 Queue 可消費歷史／新提交 |

完整舊 Backend 取自上述 develop SHA，在 Temp 私人快照以相同 local fixture 驗證；記錄在 `backups/issue79-gas/old-backend-tests.log`。公開 migration test 另驗證舊欄位 writer、歷史所有欄位不變、新 Backend 在舊 schema 拒絕、套用後的新舊 payload／Queue、重複套用 SQL 拒絕。

**發布 gate 保持原樣且目前刻意拒絕本候選 migration**。production tests 使用已核准 baseline fixture，另外斷言現有 SQL hashes 對 assertMigrations 會 fail；沒有假造已套用 history 或 applied_at。#84 必須完成下列獨立核准程序後，#67 才可統一整合驗收：

1. 人工核對現有 D1 identity、0001／0002 真正 history／hash、當時 active Worker 版本，先做受限備份並驗證可讀與回復程序；不沿用歷史時間戳充當新證據。
2. 以實際最終 SQL/hash 核對舊／新 Backend、未完成 Queue 與 rollback 的 additive 相容性。把 schema 變更與 Worker 發布分別審核；不能直接跑既有 release 期望自動 migration。
3. 人工授權後在獨立受控程序套用 migration；確認 6 欄、舊資料、實際 migration history 及系統產生的 applied_at。若失敗／部分完成，停止發布，先比較實際欄位與 history；不得盲重跑、刪 history 或手填時間。
4. #84 依真實已核對證據處理精確 gate／baseline 相容，保留 drift 拒絕；重新 Preflight／本地與 CI。#67 統一確認 GAS credential／endpoint／hash、WP／Signup 真入口、migration 與切流順序，再經人工核准正式發布。
5. Worker rollback 可以回舊 Backend並繼續使用 additive schema，**不能回復 schema**；保留新增欄及歷史，不直接 DROP。若需資料庫還原，須另行人工核准、停止寫入並核對備份後產生的新資料，避免覆蓋客戶提交。

## 限制與待驗收

本地驗證：npm ci（632 packages，lockfile 未改）、Next／Signup TypeScript、shared-layout、design-system、check:consult、check:consent、check-consult-analytics、production-vars build（19/19 pages）、git diff --check 均 PASS。GAS／attribution 68 passed、0 failed、0 skipped；Signup Backend 28 passed；Signup frontend 10 passed；signup-staging 9 passed；production release tests 8 passed。所有 provider 寫入均由 stub 攔截。

Signup Chromium 375／768／1440px：兩 intent、完整來源 payload、取消／確認改答、未改答沿用 ID、雙擊防護、成功後新提交、local API→Worker→D1（6 applications／18 jobs）、overflow／鍵盤／console 檢查 PASS。測試截圖在 ignored `.next/signup-qa-artifacts/`。正式 browser／endpoint QA 不包含在此本地證據。

免費評估 Chromium `consult.spec.ts`：59 passed／0 failed，涵蓋 375／768／1024／1440px、四 opt-in、來源題、結果與失敗／重試；正式 GAS endpoint 為空且所有提交均 mock。lint 保留專案已知 `next lint` 無效限制，未執行／修復。

同次填答重試保留 ID／原來源快照；撤回或到期只移除未允許欄位，不換來源。Signup 持久 idempotency 沿用；已存的首次成功提交不因後續重試被覆寫。修改未確認填答須確認後換 ID，成功後下一次提交是新 ID。

GAS 保留原 60 秒 completed／20 秒 in-flight Cache，不宣稱跨 TTL／重整／部分寫入／ACK 遺失 exactly-once；發生時需依 Email、submissionId、jobId 人工核對。未建立持久冪等架構。

真正 Google／Notion／Email、PDF 轉換、現有授權與退訂、WP landing／獨立 Signup 入口、Cookie v2 核准／期限與政策，以及 Safari／LINE 內建瀏覽器均留 #67。375／768／1024／1440px 的 overflow、focus-visible、console／hydration、來源多選、失敗重試與更改填答確認需人工最終 QA。PR77 人工 PASS 不外推到本 GAS 候選；本地／CI PASS 不代表已正式部署或 Cloudflare 10013 已解除。
