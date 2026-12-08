# PR #83：12碼來源調查 GAS 私人交付

2026-12-05 第二輪審核後修正。依 Alex 明確授權，本輪完成免費評估來源調查的最小 GAS／Proxy 相容；既有 Cookie、個資告知、WordPress 接入及表單業務成果保留。未部署、未呼叫 Google 寫入、不新增 Signup D1 欄位。完整 GAS 與私人 diff 僅存在 ignored backups，不上傳 GitHub。

## 私人檔案與基準

以下為本機相對路徑，不是 GitHub 檔案：

| 用途 | 本機檔案 | bytes／SHA-256 |
| --- | --- | --- |
| PR77 人工驗收原檔，未改 | backups/issue67-gas/GAS.issue67.accepted-candidate.gs.txt | 187399；`6ada3fa0f67df9435ed590c6f3998a716d6b39d9e82c5d754e196c08ceb19117` |
| 本輪原始備份，逐byte相同 | backups/issue78-gas/GAS.PR77.accepted-candidate.original.gs.txt | 187399；同上 |
| **本輪最新完整候選，#79基準** | **backups/issue78-gas/GAS.issue78.discovery-candidate.gs.txt** | **187431；`4bbf805485902ac1905ddc9487224cc91efcb7c449c259200368ab73d64a977b`** |

同目錄有兩份 `.gs.sha256`、candidate-manifest.json、GAS.issue78.private.diff 及 local-gas-tests.log。原始備份與候選均保留，不覆蓋PR77。發布前由 Alex 受限交付並比對完整專案／部署版本；本地hash不代表正式線上版本。

## 最小差異

完整GAS相較PR77只有第3773行 `ASSESSMENT_OPTIONS.discoveryChannels` 一個property變更，增加 google_ads／line_community 並對齊共用選項順序。該行其他選項／值未變。

```diff
- discoveryChannels: ["instagram", "threads", "google_website", "dcard", "facebook", "accupass", "referral", "youtube", "other", "unknown"]
+ discoveryChannels: ["instagram", "threads", "facebook", "google_website", "google_ads", "dcard", "line_community", "youtube", "referral", "accupass", "other", "unknown"]
```

上方為僅該property的去敏摘要，完整逐行diff保留在私人目錄。自動測試固定PR77原始hash，排除該property後比對**完整腳本逐字相同**：所有函式、Google IDs、Sheet欄位／順序及既有核心皆未改。

- 前端：刪除 legacyAssessmentDiscovery() 與舊十碼清空邏輯，完整送出 discoveryChannels、選other時trim後的discoveryOther、dcardExposure:null。
- Proxy：使用與UI同一份 DISCOVERY_CODES 12碼；重複／非法碼、mixed unknown、other限制保持。
- assessmentInput()：原本就依 ASSESSMENT_OPTIONS 驗證、固定順序正規化、unknown互斥、other≤200字／未選不得有文字；無須修改。
- saveToSheet()：原本就 JSON.stringify 陣列並由 assessmentCell 防公式注入；**未修改**。新版未答為[]，legacy未蒐集保持null／Sheet空白。
- public scripts/gas/assessment-compat.js **未修改**；測試確認完整候選內嵌的整份helper與public檔完全一致。保留v1必帶dcardExposure:null，以及舊合法 yes／maybe_dcard／maybe_other／no_recall。
- 評估算法、PDF、Queue、Retry、Fallback、Checkpoint、Cache、Lock、Email、排程、人工Full Test函式及授權程式全部原樣。

## 本地完整私人 GAS 測試

```powershell
$env:GAS_ORIGINAL_PATH=(Resolve-Path backups/issue62-gas/GAS.original.gs.txt).Path
$env:GAS_BEFORE_PATH=(Resolve-Path backups/issue62-gas/GAS.before-round3.gs.txt).Path
$env:GAS_ACCEPTED_PATH=(Resolve-Path backups/issue67-gas/GAS.issue67.accepted-candidate.gs.txt).Path
$env:GAS_MODIFIED_PATH=(Resolve-Path backups/issue78-gas/GAS.issue78.discovery-candidate.gs.txt).Path
node --import tsx --test tests/consult-proxy/*.test.ts tests/consult-proxy/*.test.mjs tests/attribution/*.test.ts
```

**64 passed、0 failed、0 skipped**。載入整份最新私人GAS進Node VM，Google服務全為in-memory stub，沒有把腳本放進Google runtime；不是只測前端或抽出的helper。

- 實際Proxy→完整GAS doPost→Sheet整合亦驗證兩組新來源，不靠模擬GAS回覆。
- 實際doPost→prepareAssessmentData→saveToSheet→enqueue：Instagram＋Dcard＋Google廣告、Google廣告＋LINE社群完整進Sheet JSON與Queue。
- 12碼逐一接受，11個非unknown可全選；[]未答、[unknown]獨立；GAS固定順序正規化，不丟任何選擇、不改成unknown。
- other空白／200字保存、201字拒絕、未選other不得有文字；重複／非法碼、mixed unknown、非陣列在任何寫入前拒絕；公式前綴文字被安全轉義。
- 新v1 null／歷史四碼、無contract舊payload相容；歷史自訂欄／曝光值／資料列及原Sheet／Queue欄位順序不變。
- 舊有完整回歸涵蓋四組opt-in／撤回、全stage／25+8評分、實際Queue處理／checkpoint、PDF可用性與附件fallback、Email輸出、credential／proof、退訂與名單gate、Cache與ACK、Worker routing。

PDF生成／Google API使用受控stub，沒有實際Slides轉PDF／寄信／Calendar；函式逐字不變與本地回歸不等同#67正式整合。本輪另跑 Chromium 的來源／unknown 定向5例（375／768／1024／1440px）全PASS，payload保留全部勾選與other；npm ci（632 packages）、TypeScript、shared-layout、design-system、check:consult及production-vars build（19/19 pages）全PASS，git diff --check PASS。Signup、Cookie、WordPress UI本輪未改，未重跑其前輪完整矩陣；仍保留前輪證據及人工驗收待辦。

原測試完整helper必須是檔案結尾的斷言，改為確認完整helper內嵌，因PR77已包含人工驗收函式；另加整份PR77基準差異斷言，避免放寬核心保護。舊options比較保留歷史dcardExposure enum，前端UI不再有該題。

## #79 必須從本候選接續

1. 以 `GAS.issue78.discovery-candidate.gs.txt`／上述新hash為輸入，不退回PR77，不重建GAS專案。先核對12碼與public helper，再新增Attribution後端欄位。
2. 來源JSON Array、other／null、歷史四碼及Sheet歷史資料／欄位順序保持。本輪評估來源相容已完成，不再延後或恢復清空邏輯。
3. #79仍負責Signup兩intent的多選D1保存／舊discoverySource相容、UTM／Click ID／入口／時間及可信同意版本保存；不新增Signup dcard_exposure。#80事件識別工作不提前實作。
4. 新用途追蹤仍停用；政策／期限／版本、WordPress及獨立Signup安裝、#67受控真實驗收及部署核准門檻保持。不得將此本地交付當成正式部署成功。
