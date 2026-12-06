# #68 本地驗證紀錄

日期：2026-12-06。僅合成資料，沒有正式客戶資料、網路量測、寄信、服務寫入、部署或遠端 migration。

| 命令／核對 | 結果 |
| --- | --- |
| `npx.cmd tsx --test tests/marketing-report/report.test.ts` | **21 passed、0 failed、0 skipped**。含原 15 組回歸及本輪歷史日期／legacy UTM／取得名單來源／跨月成交／重複分頁測試 |
| `npx.cmd tsc --noEmit --incremental false` | PASS；沿用 repository 既有依賴與 TypeScript 設定 |
| `npx.cmd tsx tests/marketing-report/fixtures.ts backups/issue68-review-input.json` | PASS；在 ignored 目錄產生可重現的純合成資料，保留上一輪 demo |
| `npx.cmd tsx scripts/marketing-report.ts backups/issue68-review-input.json backups/issue68-review-report` | PASS；產出 report.json 及 11 份 CSV，來源檔不變，無網路或發送；測試另實際產生 undated 模式 11 份 CSV |
| `git diff --check`／`git diff --cached --check` | PASS；提交前核對 |
| 私人 GAS 大小／SHA-256／ignore | **197223 bytes**，**b05778b018ded1dbb0f5fb3c4802c33fb0d20e62d18303f6ecc66608248e13be**；未修改，`backups/` 仍 ignored，沒有追蹤私人檔案 |

測試覆蓋：

- 三種收件、同人多次提交、同 ID 原樣重匯／衝突停止、可信 Email／學生 ID 關聯、不同 Email aliases 不誤合併。
- 多渠道 First／Last／assisted／History、同 customer＋touch_id 跨表快照去重、不同內容衝突標示、來源五欄／入口／接觸日期／表單／授權／狀態篩選。
- Dcard 多選與實際流量交叉、全 12 碼、重疊與有效答題者分母、未答／unknown／invalid、歷史單選及 scalar 相容；Dcard 異常混選仍進名單，其他有效回答仍參與統計。
- 未授權、過期／缺時間歷史、截斷、保留提交時合法歷史，不將 browser 滾動期限當後端自動清除。
- 首填 cohort 與提交期間、未知日期不猜首填、後續進度至 asOf、已知及未知階段率、實際諮詢／付訂／成交週期、成本／幣別／分母／不可比分群／零值及未知分離。
- 獨立聯繫與行銷證據、舊政策合法證據、歷史 unknown、較新 decline、跨表／日期外／未來記錄中的 withdrawal、外部 suppression、未完整核對或時間不一致不出候選、匿名重填不復活退訂。
- 最小候選按 Email 重新確認原始 grant，不將申請條款或人工 importId 當授權；輸出不含 raw Click ID、姓名、問卷／secret／token。
- CSV 中文、多行、JSON 引號、空白、ID 前導零、嚴格 boolean、錯誤 quoting／欄數／重複 header、公式文字防護；JSON／CSV allowlist 與檔案輸入、輸出限制。

本輪審核補強（相對 `3945dd0`）：

- 唯讀核對封存 GAS 的「時間」欄與 `zh-TW`／`Asia/Taipei` 產生方式，僅接受帶 Z 的 UTC，或具批次格式證據的嚴格上午／下午格式；測試無效日期、12 點、模糊／24 小時字串、原生 receivedAt 優先，轉換不修補授權證據。
- 缺日期歷史列使用 undated 獨立模式，保留去重、自述 Dcard、legacy UTM、unknown／withdrawn 與已知里程碑日期，週期及成本維持 null；不把資料塞進任意月份或首填 cohort。
- legacy UTM 來源／媒介／活動及安全入口篩選；歷史 scalar 獨立 provenance／統計，不造 touch_id／First／History、不混新版次數；URL query／fragment／私人主機／帳密／敏感路徑不輸出。
- 初次填表後新增接觸，不改寫 acquisition First／Last 或 CPL；完整 lifecycle 與 qualified／consultation／deposit／won 事件來源仍可查。
- 10 月取得名單、11 月成交案例明列 cohort／cost period／事件欄／asOf／模型；缺 qualified／won 日期則 CPQL／CAC 為 null，成本期間不符則保留金額與不可比狀態、比率為 null；實際 0 支出仍為 0。
- Admin 重複頁面即使累計列數等於 total 仍拒絕，UUID 相同但 reference 不同、reference 相同但 UUID 不同均拒絕；正常分頁完整匯入通過。offset 仍沒有交易快照保證，保留人工核對要求。

已知沒有執行的檢查：本票只新增本地工具、測試及文件，沒有前端／服務端收件／shared styles／依賴變更，因此未重跑 npm ci、Next build、shared-layout、design-system 或瀏覽器頁面回歸。`npm run lint` 仍是既有無效 `next lint`，未修正或執行。不新增 CI gate；上述新模型測試由明列的本地命令執行。

未執行 Google Sheets／Excel 原生 UI 匯入、正式 Notion Views、真實 API／Sheet／GAS／suppression 匯出、Ads／GA4 後台或正式部署驗收。這些操作與權限／日期／業務語意核對列在 [操作手冊](marketing-crm-68.md) 的人工清單，交 #67；#69 處理保存與權利管理，#84 維持既有發布相容。沒有真實歷史資料的指標仍是資料不足，不以合成結果宣稱正式成效。
