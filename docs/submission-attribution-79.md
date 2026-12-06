# #79／PR85：V2.1、180 天與三種歸因交接

> **Current #67 GAS handoff (PR #86, commit 6b027af):** `backups/issue80-gas/GAS.issue80.latest-candidate.gs.txt`; SHA-256 `b05778b018ded1dbb0f5fb3c4802c33fb0d20e62d18303f6ecc66608248e13be`; **197,223 bytes**. This exact local candidate passed the complete private GAS regression **40/40** (no skips). Its #79 original backup, helper-only diff, and manifest remain under ignored `backups/issue80-gas/`. Use this candidate for #67; older paths and test counts below are historical. No deployment or online Apps Script change.


本輪以 PR85 `00e0ece842aea7d112579d81349e84e9862e9e63` 及其完整私人 GAS 為基準，在原 PR85 更新，不另開 PR、不合併。#61／#78／#79／#80／#68／#69／#84／#67 的 2026-12-05 最新定案優先；本文件取代上一輪「單快照／政策待定」交接。

已核准且確定的設定：Cookie v2／180 天（15552000 秒）、每筆 browser touch／180 天（15552000000 ms）、每筆原始 Click ID／90 天；First Touch、Last Tagged Touch、Touchpoint History 同時保存。free-assessment.v1 wire 不變，privacyNoticeVersion=`agreement-reference.v2.1`，consentTextVersion=`free-assessment-consent.v2`。未成交相關資料首次相關收件起 12 曆月、不滑動延長；#69 負責可操作的人工保存／權利 SOP，不在本票自動清除正式資料。

只沿用 `/consult` 及 `/language-school-signup/`（direct_application／consultation），既有 API、D1、三個 jobs、Notion／Email。沒有新增表單、Worker、DB 或 CRM。正式統一發布順序：#79 → #80 → #68 → #69 → #84 → #67 → 人工核准 develop → main。

## 同一份歷史契約

保留 storage key `lilai_attribution_v1`；新值的 envelope version 是 `attribution.v2`。每筆是可觀測標記進站，並非完整曝光、跨網站／跨裝置行為。touch_id 是這次觀測的隨機識別，僅供跨提交快照去重，不是裝置／學生身份。所有值仍是 client observation，不冒稱 Google 驗證。

```json
{
  "version": "attribution.v2",
  "truncated": false,
  "consent": {"version":"v2","policyVersion":"agreement-reference.v2.1","analytics":true,"advertising":true},
  "touches": [
    {"touch_id":"synthetic_first","utm_source":"google","utm_campaign":"25plus8","landing_path":"/ireland-25-plus-8","source_captured_at":"2026-09-01T10:00:00.000Z","gclid":null,"click_signals":["gclid"]},
    {"touch_id":"synthetic_last","utm_source":"line","landing_path":"/consult","source_captured_at":"2026-12-04T10:00:00.000Z","click_signals":[]}
  ]
}
```

示例省略其他 nullable 欄；清理後的每筆固定含 UTM 五欄、gclid／gbraid／wbraid、landing_path、source_captured_at、touch_id、click_signals。click_signals 僅為 `gclid`／`gbraid`／`wbraid` 類型，不含原始 ID 或其雜湊；合法廣告摘要可在 raw ID 到期後留到該 touch 的 180 天。上例 9 月 raw ID 在 12 月已過 90 天，仍保留合法摘要。

- First = touches[0]；Last Tagged = touches 最後一筆；History = 全部留下的有效 touches，按擷取 UTC 排序。First／Last 不另存 raw ID 副本。
- 既有 scalar UTM／Click ID／入口／擷取時間一律是 **同一筆 Last Tagged Touch 的投影**，缺欄不從其他 touch 補值。無標記回訪不補造 direct、不新增或覆蓋來源；一般回訪、續同意、提交、新 touch 都不延長舊 touch。
- 同渠道不同活動或不同真實標記進站保留為不同 touch；重整／返回／同一 navigation 重複 hook 由既有 history.state handled marker 避免重播。操作在 JS 尚未執行前就離開，不可當作已觀測成功。
- 每筆 UTC 必須是精確 `YYYY-MM-DDTHH:mm:ss.sssZ`，在過去且未滿 180 天；**缺少、null、空字串、非法、未來或過期時間整筆剔除**。僅廣告也必須有時間。重複 touch_id 去重；UTM／Click ID／path 非法值剔除，不阻擋必要服務。
- analytics 才保留 UTM／安全 pathname；advertising 才保留原始 click／非原始廣告訊號；任一有效目的都保留必要 UTC。原始 ID 滿 90 天即不再讀出／送出；每次存取清除過期值，沒有關閉瀏覽器後持續執行的背景程式。#69 盤點後端／既有短期 Queue／匯出等副本，不能把 browser TTL 當作後端清除證據。
- 撤回依目的清 store 與所有待重試快照；沒有合法訊號就移除 touch 並重算 first／last。重新授權不復活已清除資料。同一 submission 重試只可刪除原快照中的不允許／過期值，不換入後來新 touch；首次成功資料不由重試覆寫。
- 原 v2 單快照僅在其原 UTC 與當前 v2 授權合法時遷為一筆；舊 v1 不取得新目的、不得遷入。歷史收件 null 不回填。

限制：最多 32 筆、完整 envelope UTF-8 ≤12 KiB。超量保留最早及最近，優先刪最舊的中間 touch，`truncated=true`；原 first 過期後，改以仍在保留窗口的最早一筆為 first，不補造已截斷的缺口。request 仍是 32 KiB，sender 連同合法表單欄位／Turnstile／envelope 計算 UTF-8 預算並保留 1 KiB 餘裕。必要時再減少中間 tracking；極端連兩端都放不下時移除可選 tracking 並標記截斷，必要填答不丟失。不是無限全量歷史。

共用純邏輯在 `attribution-history.ts`，同一來源轉譯成公開 `scripts/gas/attribution-history.js`；Node／browser／GAS 共用格式、時間、欄位和容量規則。不是三套獨立算法。

## 收件與證據

| 語意 | 免費評估／Sheet | Signup／D1 |
| --- | --- | --- |
| submission／UTC／類型 | submissionId、receivedAt（GAS UTC）、formType=free_assessment；ACK jobId 不變 | 原 reference_code／id、created_at（Backend UTC）、service_type |
| Last Tagged scalars | 原新增 utmSource/Medium/Campaign/Content/Term、gclid／gbraid／wbraid、landingPath、sourceCapturedAt | 原 utm_source/medium/campaign/content/term、gclid／gbraid／wbraid、landing_page_url／source_captured_at |
| 三種歸因 | **新增 attributionHistory JSON 單格** | **0004 新增 attribution_history_json nullable JSON** |
| 狀態 | attributionStatus | attribution_status |
| 自述來源 | discoveryChannels JSON Array／discoveryOther；舊 dcardExposure 保留，新提交 null | discovery_channels_json／discovery_other；原 discovery_source 保留，不新增 dcard_exposure |

History 的 consent 由接收 server 依當前 cookie／版本及 release marker 重建，忽略 body 聲稱權限；只存最小有效授權狀態，不存 cookie 原值、PII 或 token，與 receivedAt／created_at 關聯。version=null／v1 不代表新目的同意。`captured`=有合法有效 touch，`unconfirmed`=有相應授權但來源未知／無效，`not_authorized`=當前不允許；歷史 null 仍是未知。

GAS 驗證既有 server credential 後才接受 proxy 的 sanitized history，再執行相同格式／UTC／大小／目的過濾；未認證資料不能注入。Sheet 欄位依名稱追加，歷史欄位／人工公式／順序不改，欄數不足安全擴充，assessmentCell 公式防護保留。來源不參與 scoring、PDF、學生信、跟進或行銷 gate。

原始 Click ID 的受限權威資料在 Sheet／D1 與原有不可避免短期處理流程；本票不新增 raw ID 到 Email／Notion／報告。內部通知／Notion page body 顯示 First／Last 非原始摘要、歷史筆數／truncated／申請編號與查詢方式；六個既有 Notion properties 不改，既有 page 找到後仍直接返回，不回補歷史 page。

## 確定設定與受控啟用

政策參數已核准，不再等待選天數、歸因模型、版本或 Basic／Advanced。`APPROVED_ATTRIBUTION_POLICY` 是確定的 v2／180 天物件，`ACTIVE_CONSENT_VERSION=v2`，Cookie Max-Age=15552000、host-only／Path=/／Secure／SameSite=Lax。啟用依下列**固定 marker 與明確設定**，不需上線後改原始碼：

1. #67 取得實際公開 `/agreement/` V2.1 正文、生效日、第三方／處理依據／跨境證據及核准紀錄，並確認 #80 Basic Mode／#84／migration 就緒。未取得時不部署中間版；本票沒有設定任何正式 marker。
2. 在已核准的 Next／OpenNext build 環境及 WP bundle build 設 `NEXT_PUBLIC_ATTRIBUTION_RELEASE=agreement-reference.v2.1`；錯值或缺值不擷取。`scripts/cloudflare-production.ts` 已沿用 process environment；#84 核對既有正式 workflow 對這個 build 變數的傳遞及最終產物，不新增 gate／繞過保護。
3. 既有 Signup Worker 配置 runtime binding `ATTRIBUTION_RELEASE=agreement-reference.v2.1`（由 #67／#84 核准後透過既有受限環境設定／secret 機制處理，不能放 request body）。缺值／錯值仍可收件，但剔除追蹤。此設定不是新 Worker 或資料庫，沒有在本票遠端設定。
4. GAS `CONSULT_APPROVED_POLICY_VERSION=agreement-reference.v2.1`，credential／endpoint 維持受限機制。舊 `agreement-reference.v1` 只有在其原 approved property 有效，或升級後另存 `CONSULT_LEGACY_APPROVED_POLICY_VERSION=agreement-reference.v1` **及** `CONSULT_LEGACY_POLICY_EVIDENCE=<受限且可追溯的審核紀錄代碼>` 時，依原範圍兼容。不能只設新 property 就假定舊 reference 已核准；沒有可核實舊證據就不啟用舊跟進／行銷。歷史欄位及退訂不改寫。
5. #67 依最終 GAS／bundle hash、HTTPS cookie、WP／真正 Signup owner、Google Basic Mode、四 opt-in 及拒絕仍可正常收件驗收，再經人工核准統一發布。rollback 移除／停用 marker 與回復成對 Worker／GAS 候選，不恢復已撤回／已清除來源。

Cookie UI、兩張表單與共用 entry 已同步 180 天／First／Last／History／90 天 raw ID 說明。Google tag、Basic Consent Mode、GA4／Ads 成功事件仍由 **#80** 實作，本票沒有提前修改它們。公開政策更新文字與事實核對見 [V2.1 操作稿](privacy-v2.1-release-copy.md)。

## 私人 GAS 與公開 bundle

完整原檔／新候選／SHA／最小完整 diff／log／manifest 在 ignored `backups/issue79-round2/`；PR77、PR83、原 PR85 完整檔均保留，不上傳完整 GAS 或資源 ID：

| 私人檔 | bytes | SHA-256 |
| --- | --- | --- |
| GAS.PR85.original.gs.txt | 189548 | `4d8bc054b2ef21070f588e4912d4bd31e6859deeebed5f1e9ee287cae2e57d14` |
| GAS.issue79.multitouch-candidate.gs.txt | 197148 | `18a3616d4d02b7c71f5d324804a6ad5aa555c9040d94130ca0fdd8386deb9a6a` |
| `backups/issue80-gas/GAS.issue80.latest-candidate.gs.txt` (current #67 handoff) | 197223 | `b05778b018ded1dbb0f5fb3c4802c33fb0d20e62d18303f6ecc66608248e13be` |

完整 diff 僅：generated pure history helper、assessment helper 的輸入／政策 gate／來源處理、saveToSheet 多一個 JSON 欄、既有 Full Test mock 與 inspector 的版本相容。算法、PDF、Queue、Retry、Fallback、Checkpoint、Cache TTL、Lock、排程函式均逐字保留。scheduled greeting 原本只帶最小 identity，授權 helper 仍從唯一收件紀錄重新核對版本／證據及撤回，沒有改排程 payload 或架構。

完整私人回歸：

```powershell
$env:GAS_ORIGINAL_PATH=(Resolve-Path backups/issue62-gas/GAS.original.gs.txt).Path
$env:GAS_BEFORE_PATH=(Resolve-Path backups/issue62-gas/GAS.before-round3.gs.txt).Path
$env:GAS_ACCEPTED_PATH=(Resolve-Path backups/issue67-gas/GAS.issue67.accepted-candidate.gs.txt).Path
$env:GAS_PR85_PATH=(Resolve-Path backups/issue79-round2/GAS.PR85.original.gs.txt).Path
$env:GAS_MODIFIED_PATH=(Resolve-Path backups/issue80-gas/GAS.issue80.latest-candidate.gs.txt).Path
npx.cmd tsx --test tests/consult-proxy/gas-local.test.ts tests/consult-proxy/gas-regression.test.ts tests/consult-proxy/attribution-gas.test.ts tests/consult-proxy/discovery-gas.test.ts tests/consult-proxy/unsubscribe.test.ts
$env:NEXT_PUBLIC_ATTRIBUTION_RELEASE='agreement-reference.v2.1'
npx tsx scripts/build-attribution-entry.ts
```

最後一行只本地產生 `.next/attribution-entry/` 的同一 JS／CSS／manifest，不上傳。enabled bundle：JS 203499 bytes／SHA `add01916ccf79fc580bd158f4371e8f8beb039499516cb2b3acc1691532615cc`；CSS 4235 bytes／SHA `5e9c19d3f29af7d20226bda2e06a45e0595153fbeb76e916a3dc955e8adf6008`。#80 已完成 bundle/hash 重建；此檔仍非正式安裝證據。安裝步驟見 [WP／Signup 交接](attribution-78-entry-integration.md)。

## Arsha 查詢／匯出及 #68 契約

Sheet 依姓名／Email／submissionId 篩選；attributionHistory 是受限完整 JSON，可推導 first／last／assist。Signup 沿用受限管理通道的 `GET /api/admin/applications?q=<姓名或Email或ST>&limit=100&offset=0`，回傳完整欄位；增加 offset 逐頁保存 JSON。單筆沿用 `/api/admin/applications/<內部UUID>`，token 僅放 Authorization，不放 URL／公開前端。

```sql
SELECT reference_code, created_at, service_type, chinese_name, email,
       discovery_source, discovery_channels_json, discovery_other,
       attribution_status, utm_source, utm_medium, utm_campaign, utm_content,
       utm_term, gclid, gbraid, wbraid, landing_page_url, source_captured_at,
       attribution_history_json
FROM applications
WHERE email = ?1 OR chinese_name = ?1 OR reference_code = ?1
ORDER BY created_at DESC;
```

上述是參數化查詢範本，未在正式 D1 執行。完整 JSON 是優先匯出格式；若另轉 CSV，所有自由文字以文字型別／公式跳脫處理。Dcard 自述依 discoveryChannels／discovery_channels_json 包含 `dcard` 查，不用 UTM 代替；歷史單選另列，不推填新多選。

#68 用 touch_id 去重跨提交快照中的同一次接觸，以既有內部 Email／學生 ID 關聯不同收件，不覆寫 submission；first／last／assisted、提交數／學生數分開。truncated、歷史未知、未授權、超窗口都須顯示，不能補造最早曝光；輔助渠道合計可超 100%，不宣稱因果。raw ID 不進報表；Google 官方支援的 90 天轉換窗口與內部 180 天觀測歷史分開。統計介面與 SOP 不在本票提前實作。

## #84：0003＋0004／真實舊 Backend 相容

SQL hash 以 Git UTF-8／LF（與 production migrationHashes 的 CRLF→LF 一致）：

| SQL | bytes | SHA-256 |
| --- | --- | --- |
| 0003_add_submission_attribution.sql，保留原樣 | 665 | `843b16f5e5cfd0052ee54f034122ef2ca04748e5c4b25825abd60323e2148bea` |
| 0004_add_attribution_history.sql | 791 | `0a3bc35a15f52958e7ab1f447039dad1a635bdadaa5a21a60b301bf2bfb4f4da` |

0004 只新增 applications.attribution_history_json nullable，CHECK root object／version／touches array≤32／truncated bool／consent object／UTF-8 bytes≤12288。沒有 UPDATE／DROP／回填／新增 DB。舊 writer 不帶新欄，歷史仍 null；新 Backend 需 0003＋0004 才能收件。舊 Queue 可消費新列，新 Queue 可消費歷史列；Worker rollback 不會 rollback schema。

已唯讀取得真正舊 vinext repo `lilaiireland-tw/language-school-signup-page` main `8b47338f89834805d2197f1cf3607c49f10b6c71` 的完整 Backend／Queue／migration 來源，33 檔 manifest/hash 與本地證據在私人目錄。實測使用其原始 API／repository／Queue，只 stub 與本票無關的 SSR／image runtime及所有 provider：舊 schema 收件 → 0003＋0004 → 舊／新收件 → 舊 Queue 消費兩代，PASS。PR83 舊 Backend 證據保留；公開 migration test 驗證新 Backend 在舊／僅0003 schema 拒絕、兩檔套用後相容、歷史不變及非法結構拒絕。這是**該確切原碼的本地證據**，不是現在 active deployment 身份證據；#84／#67 發布前仍須核對真正線上版本／owner。

發布 lib.mjs、baseline、Wrangler、CI/CD 不改；production tests 明確驗證新 migration set 仍被既有 gate 拒絕。#84 必須：備份並驗證可讀／回復 → 核對 D1 identity、既有真實 history/hash、舊／新／rollback相容 → 另經人工授權受控套用 → 核對六個0003欄及0004 JSON欄、真實 applied_at／history → 審核精確 baseline/gate 相容、重新 Preflight／CI。不得偽造已套用或時間戳；失敗／部分完成立即停、先查實際欄位與 history，不能盲重跑／刪 history。保留 additive schema 做 Worker rollback；DB 還原另核准並處理備份後新資料，不直接 DROP 欄。

## 測試與剩餘驗收

本輪新增：多接觸／同渠道真實新進站、first 過期、180／90 天邊界、analytics-only／ads-only／both／拒絕／撤回／重授權、v1、無時間／null／空字串／未來／過期、UTF-8／32筆／12KiB／32KiB預算、惡意／公式、原快照重試、新舊 GAS policy 證據／四 opt-in／PDF／Email、D1 結構與舊 vinext 相容。Google 與 provider 全為 stub，沒有寫正式資料。

本地／CI PASS 與實際正式啟用分開記錄於 PR85。#67 統一核對實際公開政策／生效日／處理依據／第三方與跨境證據、正式 marker、真實 GAS endpoint／credential／hash、Google 設定／Basic Mode、WP bundle安裝、最終 Signup owner、Safari／LINE 實機與 375／768／1024／1440px overflow／focus-visible／console／hydration／拒絕及重試。

既有 GAS 60秒 completed／20秒 in-flight Cache 不改；跨 TTL、重整、部分寫入／ACK遺失不宣稱 exactly-once，依 Email、submissionId、jobId 人工核對。不能保證拒絕、跨裝置、清 storage、尚未執行 JS 或瀏覽器限制下完整追蹤。lint 是既有無效 next lint，未修復；不部署、不執行遠端 migration、不操作正式客戶資料。
