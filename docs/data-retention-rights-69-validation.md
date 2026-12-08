# #69 合成演練與驗證紀錄

日期：2026-12-06。只有本地 `.test` 合成客戶及既有 #68 fixture；沒有客戶資料、網路提交、寄信、正式寫入、清理、設定或部署。操作型項目是**桌上演練**，與程式斷言分開，不能當成 Google／GAS／法律驗收。

## 可重現的非破壞性斷言

`tests/data-management/retention.test.ts` 直接使用 [#68 fixture](../tests/marketing-report/fixtures.ts)，手工寫明清除後每個 fake snapshot 的值；只在記憶體比對，沒有通用刪除／清理函式、CLI、服務、排程或 CI gate。

| 命令／檢查 | 結果 |
| --- | --- |
| `npx.cmd tsx --test tests/data-management/retention.test.ts tests/marketing-report/report.test.ts` | **26 passed、0 failed、0 skipped**（#69 新增 5＋#68 既有 21） |
| `npx.cmd tsc --noEmit --incremental false` | PASS；沒有新增依賴／runtime 邏輯 |
| `git diff --check`／staged diff／文件連結 | PASS；檔案範圍與相對連結逐項核對 |
| 私人候選 bytes／SHA／ignore | 197223 bytes；`b05778b018ded1dbb0f5fb3c4802c33fb0d20e62d18303f6ecc66608248e13be`；唯讀未改，backups 保持 ignored |

五項斷言範圍：

1. 收件 UTC 轉 Asia/Taipei 後，12 曆月含 2024-02-29→2025-02-28、2025-01-31→2026-01-31、跨年 2026-01-01→2027-01-01；2023-03-01 加 365 天不等於 2024-03-01，避免錯用固定天數。
2. 2026-10-01T00:00Z raw → 2026-12-30T00:00Z，到期前 1ms／相等時邊界；10-21 的新 touch 自己到 2027-01-19，不用 10-30 後續提交延長舊 touch。
3. 同一客戶跨免費評估與直接報名的 raw gclid／gbraid／wbraid，scalar、三份 history 快照與 legacy scalar，全部手動準備 raw-free after 值；保留 click_signals、touch_id、UTC、UTM、consent／truncated。增加一筆 **ads-only** touch，raw 清後仍是 google_ads_signal，並非未知或遺失。before 輸入不變、after 不含合成 raw 值，**完整 buildReport(before) 與 buildReport(after) 深度相等**：所有 First／Last／History／跨表去重、自述／Dcard、acquisition／lifecycle、漏斗／成本／授權／候選／legacy 均包含在比對中。原 7 次提交仍是 7；新加的一筆廣告訊號只算一 touch。
4. 模糊歷史「01/02/25」不補 UTC、首填或月份；undated 還可查舊 UTM／Dcard，行銷 unknown。
5. 舊快照 Alpha 原 grant 可出候選；恢復時套用**目前** contact／marketing suppression 後，兩類候選均排除 Alpha，多筆重新提交仍 withdrawn；suppression 未完成時不產行銷候選。這只驗證 #68 離線報表，**不證明刪掉 GAS 原列後的 gate／舊 link 相容**，那仍是手冊明列阻擋項。

原 #68 21 項亦涵蓋三收件、不同客戶不誤合併、完整分頁／重複頁拒絕、全部 11 CSV 及 JSON、資料不足指標、不外洩 raw／憑證、退訂保護。沒有改 #68 模型／CLI／格式。

## 人工到期模板桌上演練

下表相當於 RetentionReview 的已填合成範例，所有日期／角色為演練；不是正式客戶或實際核准。date_review／blocked 亦是正確結果，不能為結案填 completed。

| caseRef／關聯 | 來源／到期／分類 | 逐步結果及應填台帳 |
| --- | --- | --- |
| SYN-R01，leap@example.test，FA-L1 | 2024-02-28T16:00Z＝台灣 02-29；未成交 | retentionDueOn=2025-02-28；當日00:00台灣起檢查（UTC前日16:00）。核對原證據後 proposed/delete；不是03-01或今天重起 |
| SYN-R02，month@example.test，FA-M1 | 2025-01-30T16:00Z＝01-31；未成交 | due=2026-01-31；保留原日而非推到02月。跨年案例2025-12-31T16:00Z對2027-01-01 |
| SYN-R03，alpha@example.test，FA-A1／ST-A／ST-C | 免費評估2025-01-31、直接報名03-15、consultation12-01；同 Email 已核實 | 仍以01-31起算至2026-01-31，三個提交全列；同名另一 beta 不併入。多 touch raw 明細分列，不能以最近表單延長 |
| SYN-R04，student@example.test，ST-S | 與R03同起算但有正式學生／契約證據 SYN-CONTRACT | formal_service／contract_finance 分列 exception，寫必要子集、依據及待核實期限／複核日；其他問卷仍按原期審核，不把 enrolled 變永久整包保存 |
| SYN-R05，legacy@example.test，import-L | 「01/02/25」、無原始 UTC／時區證據 | firstReceivedAt／retentionDueOn空白，date_review；可用 #68 undated 保留 legacy UTM、自述Dcard及授權unknown。向 owner 查原信，不能填今天 |
| SYN-R06，queue@example.test，FA-Q／JOB-Q | 2026-12-30 raw到期，但 Queue 原第8列 PROCESSING；第9列 RETRY | blocked_active_work，保持原列、Data JSON、checkpoint、attempts 全部不變；先停非必要利用並升級 Alex／owner，在到期前安排安全處置。不能刪第8列造成第9列位移或盲重跑 |
| SYN-R07，unsubscribe@example.test，FA-U | 已退訂，問卷12月到期 | retain 最小原ID／Email／withdrawn／首次時間／必要原授權證據及ledger，提清問卷欄差異；未驗原gate／舊link相容填 blocked_compatibility，不用離線CSV取代原列，也不永久保留整包 |
| SYN-R08，copy@example.test，touch-T | 捕獲10-01，12-29匯出舊copy，12-30到90日 | copy仍12-30到期，scalar／JSON／Queue／input／舊貼值副本全部列 StoreActions；任何不可變備份／log未清記partly_completed／owner／下一步，不能因複製重起 |
| SYN-R09，restore@example.test，FA-OLD | 舊備份grant；最新台帳已有退訂／更正／刪除 | 先隔離禁止送信／sync，疊加最新處置與抑制並排除過期raw，再核對gate；缺最新抑制即blocked，不整包覆回正式表 |

StoreActions 填法示例：SYN-A08／SYN-R08／Sheet owner／受限原列參照／FA-A1＋touch-T／scalar.gclid及attributionHistory.touches[0].gclid／capturedAt=2026-10-01T00:00Z／rawDueAt=2026-12-30T00:00Z／found／verified_inactive待證／clear_raw_only／approvalRef空白／actionAt空白／status=proposed。第二筆指向同 touch 的 Queue 副本，若 active，status=blocked；不能把第一筆通過擴張成全部完成。

## 權利請求模板桌上演練

以 2026-12-06T09:00Z 為假收件時間；回覆／操作證據只列應有欄，沒有寄出訊息、查客戶或修改資料。法域未核實時，originalDueAt 分列可能期限、internalTargetAt 採較早值並交 Alex 核定，不在演練填成正式法律判斷。

| requestRef／合成請求 | 演練操作／台帳結果 |
| --- | --- |
| SYN-DS01／alpha@example.test 查詢複本 | 已知信箱回覆確認＋原往來核對；登 verified，按 Email→FA／ST→job→PDF／Email／CRM→#68檔逐store搜尋。其他客戶、token／credential遮蔽後交第二人核對。若第三方未查記not_checked，不結全部完成；權利複本僅本人與必要說明 |
| SYN-DS02／month@example.test 更正 Email | 先核實新值／本人，記前後證據與受影響收件者；不把原 grant 轉給新 Email，不改原 consentTimestamp。Notion舊page需人工核對；active Queue 先blocked，通知相關人停止爭議利用，不直接改Data JSON |
| SYN-DS03／unsubscribe@example.test 撤回 | 先停人工主動聯繫；contact與marketing分別記purpose／首次時間／現行gate結果。Cookie用途另用偏好UI，不把Email退訂當Cookie撤回。GET preview不算完成，ACK未確認記processing；不啟用resubscribe |
| SYN-DS04／student@example.test 刪除 | 身份核實、所有store查找，必要契約子集另列依據／期限，非必要內容提刪。Queue PROCESSING及舊link相容未驗時blocked，回覆實際部分範圍／理由／進度。PDF僅個別另審，已寄附件不能承諾遠端全刪；保留最小抑制供restore |
| SYN-DS05／代理人要求可攜／反對 | 代理權待核先不交資料；爭議行銷先停。Alex核GDPR等適用性及可攜條件，記evidenceRef／期限／必要補件，不能用「其他權利」無限擱置 |

逐案填 RightsRequests receivedAt／ownerAndBackup、originalDueAt及法源、identityMethodEvidenceRef、StoreActions found／not_found／not_checked／blocked、exceptionsAndResiduals、recipientNotificationRefs、suppressionAndRestoreCheckRef、repliedAt。身份證件不放台帳；若延期須原期限內有理由與通知。結案回覆需寫仍保留／無法控制的副本及適用申訴管道，不能用一個「done」取代。

## 最終核對與限制

未重跑 npm ci、Next build、shared-layout／design-system、瀏覽器頁面回歸：沒有 runtime、UI、依賴、配置或路由變更。既有 next lint 無效，未執行／修復。未做正式／隔離 Google 原生 UI 清理、GAS 最小原列處置相容、真實權利收信、第三方刪除或法律核定；這些仍依手冊交 Alex／#67，不能把桌上演練標成真實執行。
