# #67 前端最終盤點與本地驗收

> 2026-12-07 最終候選請先讀 [#67 最終需求矩陣](release-67-final-acceptance.md)、[本輪測試／Hash](release-67-validation.md)、[發布回復手冊](release-67-runbook.md)及[人工驗收](release-67-manual-acceptance.md)。下文為歷史證據，舊兩題來源／候選／待選政策／資源方案不覆蓋最新營運定案。

> **Current #67 GAS handoff (PR #86, commit 6b027af):** `backups/issue80-gas/GAS.issue80.latest-candidate.gs.txt`; SHA-256 `b05778b018ded1dbb0f5fb3c4802c33fb0d20e62d18303f6ecc66608248e13be`; **197,223 bytes**. This exact local candidate passed the complete private GAS regression **40/40** (no skips). Its #79 original backup, helper-only diff, and manifest remain under ignored `backups/issue80-gas/`. Use this candidate for #67; older paths and test counts below are historical. No deployment or online Apps Script change.


更新：原驗收紀錄為2026-12-04；2026-12-05 來源問卷及接入需求以 [#78 最新交接](attribution-78.md) 為準。以下既有測試數字保留為歷史證據，不代表本輪重跑或正式接入。

## 驗收邊界及基準

- **人工 PASS（Alex 本次回報）**：新版 GAS 單筆真實環境 Full Test；Google Sheets Schema、歷史資料、Queue、PDF、Email 及雙授權皆否的限制。直接引用此驗收，不要求重跑，不外推為四組授權或全部 stage 真實 PASS。
- **NOT RUN**：網站 → Proxy → 真實 GAS endpoint 完整整合。當前不部署新版 GAS 或網站，不建立隔離 Google 資源、不執行真實寫入、不寄信。單筆 GAS PASS 與本地 PASS 均不能取代此項。
- 最新遠端 develop：`dc2e43a620a235e70c5cd6386cfb5e2f565dcc1c`。沿用既有 `feature/free-assessment-67-integration`，起始 HEAD `1a1308bd2917dd935020efc84c96e3c7d37b41dc`（其上只有 #67 文件準備）。
- 已重讀 #61–#69 本文及留言、PR #72–#76 本文及 review comments；五 PR 均已合併 develop，review comments 均空。
- 需求來源：[共同契約](free-assessment-61-contract.md)、[Issue #61](https://github.com/lilaiireland-tw/lilai-web-platform/issues/61)、#62–#69 與最新核准補充決策。Alex 已於 2026-12-04 確認沒有另一份獨立原始需求書；以上即為本次需求核對基準，不再列缺少原稿的限制或 blocker。

**2026-12-05 PR #83 最後修正**：評估來源12碼已同步Proxy與完整私人GAS；新候選及SHA-256見 [本輪GAS交付](attribution-78-gas.md)。下列PR77封存原檔與歷史驗收不變；#79必須承接新候選，勿回退而遺失來源修改。未部署，真實Google整合狀態未變。

## 完整 GAS 候選封存

完整腳本含私人資源設定，只放既有 ignored 目錄，不公開上傳、不 force-add。

| 檔案 | bytes | SHA-256 |
| --- | ---: | --- |
| `backups/issue67-gas/GAS.issue67.manual-full-test.gs.txt`（原交付未改） | 187399 | `6ada3fa0f67df9435ed590c6f3998a716d6b39d9e82c5d754e196c08ceb19117` |
| `backups/issue67-gas/GAS.issue67.accepted-candidate.gs.txt`（完整封存副本） | 187399 | `6ada3fa0f67df9435ed590c6f3998a716d6b39d9e82c5d754e196c08ceb19117` |

同目錄有 `GAS.issue67.accepted-candidate.sha256`、`accepted-candidate-manifest.json`，記錄人工驗收來源、範圍及未部署狀態。original、PR75、PR76 備份保持原樣。這是最後交付的本地候選；本輪沒有 Google 編輯器匯出或 manifest／部署版本證據，不能以本地 hash 宣稱已逐 byte 比對線上完整專案。實際執行時間、job/submission、PDF／收件證據保留在 Alex 受限紀錄，不杜撰或公開。

可重核：`Get-FileHash backups/issue67-gas/GAS.issue67.accepted-candidate.gs.txt -Algorithm SHA256`。舊 `GAS.issue67.staging.gs.txt` 含 placeholder，已停用，不得混用。

## 已合併功能對照

「符合」指程式、契約及本地證據，MERGED 不代表正式驗收。

| 票／PR | 需求與實際程式 | 本地判定／剩餘範圍 |
| --- | --- | --- |
| #65 / #72 | `ConsultationPage.tsx`、`consult-content.ts`：五步保留；姓名／暱稱／Email 必填；IG／LINE、lifeChange／webinar／兩題來源選填；兩個 checkbox 預設 false；第一／第五步告知及 agreement URL；other 200 字、unknown 互斥、取消清空、返回保留；Q2 獨立、未答 null | 符合可取得規格；捕獲 false／空值／版本／UUID，來源及同意不計分。政策實讀、螢幕閱讀器及實機待人工 |
| #66 / #73 | `assessment.ts`、StageCta、FAQ／benefits：四 stage × 一般／25+8 × 四 opt-in 完整免費結果；全員手動回信／LINE 索取重播及觀看後免費諮詢；contact 才條件承諾 1–2 工作天，marketing 才 Email 通知；feedback 不新增 urgent 授權 | 前端符合；未恢復付費 CTA 或自動影片。實際 Slides 固定 CTA、所有 stage PDF／HTML／純文字及真實帳號待整合；單筆 PDF 不代表全部模板 |
| #64 / #74 | `request.ts`、`ack.ts`、`submission.ts`、`proxy.ts`、Route Handlers：同網域 POST、server-only 固定 endpoint／credential、body／ACK 大小、15 秒 timeout、安全 ContentService GET redirect；有效 job ACK 才結果及單次 success／Ads；雙擊防護、不自動重寄；重試保留 ID／payload、改答明確確認新 ID；feedback cookie／HMAC 後由 #62 補齊 | 本地符合，含 malformed／HTML／error／缺 jobId／IN_FLIGHT／mismatch／timeout 與精確 routing。真實 runtime secrets、Secure cookie／HTTPS、Google redirect 與耗時待驗 |
| #62 / #75 | `scripts/gas/assessment-compat.js`、完整私人候選：新舊 payload、boolean／來源／版本／UTC 證據、name-based append／防公式注入／歷史欄保留；必要報告不受 opt-in 限制；contact gate 涵蓋 Hot／25+8／Calendar／feedback／排程及實際寄送；server credential 防繞過、必要文案、有效 PDF／附件 fallback | 可取得規格有實作及 stub 回歸；單筆 Schema／歷史／Queue／PDF／Email／false-false 人工 PASS。保留 Queue／Retry／Fallback／Checkpoint／Cache／Lock／算法，不再改核心。其餘真實組合及完整線上專案對照待驗 |
| #63 / #76 | `unsubscribe-token.ts`、`unsubscribe.ts`、Route Handler、離線 link 工具、GAS gate：AES-GCM opaque marketing-only token，GET 不寫入、明確 native POST／Origin／512-byte／ACK，失敗不假成功；同 Email 歷史 suppression、最新名單／用途獨立、人工 contact 撤回 SOP | 退訂／抑制本地符合；真實信箱 link → endpoint → Sheet → 再匯出／發送前排除未測。**重新訂閱 helper 已停用**，可信恢復資格未交付；沒有 EDM／one-click sender 整合，不得宣稱已可群發 |

#62 已完成的舊 URL 活躍 CTA／sitemap 清理維持不變，唯一表單 `/consult`、既有 `/consult/` 308、canonical `https://lilaiireland.com/consult`；不修改 WP／WooCommerce／Signup／Cloudflare routing。舊文件「no-cors」「尚無 credential」「#63 未實作」是當時狀態，以本表及現行程式為準。

## 本輪本地驗收

| 檢查 | 結果 |
| --- | --- |
| `npm.cmd ci --no-audit --no-fund` | PASS；632 packages，dependency／lockfile 未改；既有 deprecated／allow-scripts 警告保留 |
| `npx.cmd tsc --noEmit --incremental false` | PASS（修正私人測試 stub 型別後） |
| `npx.cmd tsx scripts/check-shared-layout.ts` | PASS；shared shell／本地 rewrite fixtures |
| `npx.cmd tsx scripts/check-design-system.ts` | PASS；977 Han 字型 coverage／UI primitives |
| `npm.cmd run check:consult`、`npx.cmd tsx scripts/check-consult-analytics.ts` | PASS；評估／提交／GA4／Ads assertions |
| `node --import tsx --test tests/consult-proxy/*.test.ts tests/consult-proxy/*.test.mjs` | **41 passed、0 failed、0 skipped**；Proxy／credential／既有 workerd routing fixture／GAS stub regression／退訂及名單 |
| Chromium `consult.spec.ts` | **59 個不同案例通過**：既有完整矩陣 49/49（7.2m），新增 768／1024px 定向 10/10（1.7m）；四 stage × 兩方案 × 四 opt-in CTA、四寬度來源與空值／返回／重試／feedback／focus／console／overflow |
| Firefox／WebKit 代表性表單流程 | **14 passed、0 failed、0 skipped**（2.3m），Firefox／WebKit 各 7：必填／返回／FAQ、成功／失敗提交、無驗證流量、無效 ACK／重試同 ID、feedback、unknown 與獨立 Dcard；不是兩引擎全部 59 組 CTA 矩陣 |
| 三引擎 `playwright.consult-unsubscribe.config.ts` | **21 passed、0 failed、0 skipped**（12.4s）；原有 9 項 + 四寬度 × 三引擎 12 項：native 無 JS 確認／錯誤／成功、鍵盤按鈕、overflow、Origin／Referer／重複／外站拒絕 |
| `playwright.consult-analytics.config.ts` | **4 passed、0 failed、0 skipped**（10.5s）；production-build 本機 fixture，UTM／consent／單次 success／Ads／無 PII／無效 ACK／API fail closed |
| `check-production-routing.ts`、`check-production-route-safety.ts`、`check-production-router.ts` | PASS；沿用既有路由與 ownership checks |
| 既有 production-platform vars 的 `npm.cmd run build` | PASS；19/19 pages，未封裝／部署 Worker |
| `npx.cmd tsx scripts/check-seo-url-consistency.ts` | PASS；canonical 200、slash／query redirect、robots、WP／Platform sitemap 本地 fixture |
| `git diff --check` | PASS |

已人工檢視本次 768／1024px 第五步截圖與 375px 退訂確認頁截圖，未見文字遮擋或橫向溢出。未冒稱已檢視其他截圖或完成實機驗收。WebKit 截圖 helper 會注入遭既有嚴格 CSP 拒絕的樣式；該引擎測試不截圖，保留原 CSP 及 console／pageerror assertions，不為測試放寬安全設定。

本輪新增的測試只擴充既有本地 suites，沒有加 CI/CD gate。`npm run lint` 仍使用 Next 16 移除的 next lint，未執行／未修；未修改 Signup 或跑無關完整回歸。

所有瀏覽器上游為 mock／loopback，Google service 為 in-memory stub；真實 GAS endpoint 未設定。外部圖片／服務以 fixture 取代，本地視覺不代表真實圖片或政策可達性。受限 logs 在 `backups/issue67-gas/local-final-*.log`；瀏覽器截圖／報告在 ignored `artifacts/`，不公開上傳。

Historical PR77/PR76 test command follows for audit only. For the current private GAS regression, use the #86 candidate and `GAS_MODIFIED_PATH` in [the #79 handoff](submission-attribution-79.md); do not use the older path below.

```powershell
$env:GAS_ORIGINAL_PATH=(Resolve-Path backups/issue62-gas/GAS.original.gs.txt).Path
$env:GAS_BEFORE_PATH=(Resolve-Path backups/issue62-gas/GAS.before-round3.gs.txt).Path
$env:GAS_PR75_PATH=(Resolve-Path backups/issue62-gas/GAS.modified.gs.txt).Path
$env:GAS_MODIFIED_PATH=(Resolve-Path backups/issue63-gas/GAS.issue63.gs.txt).Path
node --import tsx --test tests/consult-proxy/*.test.ts tests/consult-proxy/*.test.mjs
npx.cmd playwright test --config playwright.consult-unsubscribe.config.ts
npx.cmd playwright test --config playwright.precutover.config.ts tests/precutover/consult.spec.ts --project chromium
```

Analytics 瀏覽器測試須先用 `cloudflare/production-platform.jsonc` 的既有 vars 本機 build，保持 `CONSULT_GAS_ENDPOINT` 空白，再執行 `npx.cmd playwright test --config playwright.consult-analytics.config.ts`。這不是 Cloudflare build/deploy。

首次失敗與處理：Proxy 誤用 original 作比較快照，換成既有 `GAS.before-round3.gs.txt`（hash `81a4cf67…ca7922e`）後通過；TypeScript 掃到 ignored 私人測試的 stub 參數型別錯誤，僅修正該私人 `.test.ts`（不是 GAS），後續通過。Firefox 沙箱開頁崩潰／執行中 resize 逾時，改啟動時 viewport，沙箱外跑相同純本地三引擎。退訂失敗頁刻意回 HTTP 502，Firefox 另報既有 CSP 阻擋內建 favicon；僅排除此兩項預期 console 訊息，pageerror 必須為空。

WebKit 成功頁返回連結未在預設 Tab 或 Alt+Tab 取得焦點；沒有把此項改成 PASS 或修改原生產品頁繞過。新測試驗證三引擎的確認按鈕 Tab／focus-visible／Enter、三狀態可讀與無 overflow，成功頁返回 href 正確；成功頁返回連結的實機鍵盤導覽仍列人工待驗。

## 尚未完成／需求差異與人工驗收

| 類別 | 剩餘事項 | 責任／處置 |
| --- | --- | --- |
| 政策與版本 | 2026-12-03 V2.0 快照：12 個月仍有最後互動起算語意、缺明確單 PDF 持鏈分享／轉傳風險、未明列 Slides／Calendar、未核准生效日及 `agreement-reference.v1` 對照 | Alex 核對當前 WP 及必要補充、保留新舊 revision／快照／核准者；未新讀取就不宣稱已修。細節見舊整合手冊第 6 節；不由本票改 WP |
| 重新訂閱 | helper 一律拒絕，匿名重填不恢復歷史退訂；尚無可信且防競態恢復流程 | 保持 suppression；列已知限制，若確定需恢復另票設計，不在 #67 修改 GAS 核心 |
| 行銷 sender／外部 suppression | 單檔及 repo 未識別 EDM sender／CRM 同步；每封行銷信退訂連結、發送前最新 gate／外部名單不能以 CSV 證明 | Alex 盤點渠道及操作者；沒有 sender 就不建平台、不寄行銷；one-click 若渠道要求在採用前核對 |
| 基本人工營運 | 首填起算 12 個曆月、例外與最小 suppression；撤回後既有 Calendar／人工清單停止聯繫；權利請求核身／窗口／處理紀錄 | #69 完成 SOP／責任人及演練；不刪正式資料，不因重試延長保存，不刪 suppression 使退訂復活 |
| 人工 UI | 真實照片／長內容／sticky shell、全五步四寬度觸控／IME、錯誤與焦點外觀、螢幕閱讀器群組與錯誤宣告、Safari／LINE 實機；LINE 帳號／回信入口及政策桌面手機 | Alex／Arsha；本地 Chromium 與退訂三引擎不等於實機驗收。WebKit 成功頁返回連結鍵盤焦點保留待驗 |
| 真實模板／報告 | 單筆已驗收；其他 stage／25+8、四 opt-in 的 Slides 固定 CTA、Fit Check／雙航線／敏感資料最小化、HTML／純文字與附件 fallback 缺完整證據 | 最終整合按缺口補驗，不重跑已接受的同一筆 Full Test |
| 部署完整性 | 完整 Apps Script／manifest／scopes／libraries／owner／triggers 與最後候選對照、現有舊入口、runtime secrets／獨立 unsubscribe key、日誌不含個資／token／credential | 最終切換前部署負責人核對；本輪不讀 secrets、不部署、不停用線上入口 |
| 已知可靠性限制 | completed Cache 60 秒／IN_FLIGHT 20 秒之外可能重複；Sheet／Queue 部分寫入、寄送與 checkpoint 中斷、gate 到副作用非原子性、初次 ACK／cookie 遺失後 dedup 不補 feedback 能力 | 已有技術債；不承諾 exactly-once，不重構、不新增故障注入或 CI gate |

本次未發現需改 GAS 業務核心的可重現問題；證據缺口不等於已證明有產品缺陷。#68／#69 功能未由本票實作。

## 最終真實 endpoint 整合矩陣（現在不執行）

| 待驗範圍 | 最終需要的證據 |
| --- | --- |
| Browser → Proxy → GAS | 受控新案例四組 opt-in、來源各空／各回答／Dcard 跨題／other、lifeChange／webinar 空；正確 Sheet state／UTC 版本／ACK／Queue 關聯。已通過單筆 GAS 只引用既有證據 |
| ACK／錯誤及分析 | 真實 ContentService redirect、15 秒限制、失敗／timeout 不假成功、不自動重寄、雙擊／人工重試及單次 GA4 success／Ads；不新增後端可靠性全面測試 |
| 授權副作用 | Hot／Warm／Nurture、一般／25+8、feedback、withdraw、legacy unknown、舊 greeting／retry／fallback 最新 gate；同意 contact 的週五案例按台灣週一／二及 18:11，不改排程 |
| 退訂完整鏈 | 真實信箱 link preview／GET 不寫入、確認 POST 真 ACK、重複／失敗與首次時間；Sheet、再匯出及實際發送前排除；contact 獨立不受 marketing token 變動 |
| 報告交付 | 尚缺 stage／模板／HTML／純文字／附件 fallback；正確 PDF 單檔匿名可讀不可編輯、Folder／Template 不公開、無來源／授權或敏感原文；不重驗已接受的同一筆 |
| 部署路由與回復 | 既有 HTTPS host／精確 API ownership／Secure feedback cookie／runtime secrets，關閉可繞過舊入口；有 gate 的相容回復版本、必要時停收件、不盲重放、不回退無授權舊版 |
| 真實 Analytics | 正式設定的 consent／UTM／GA4 後台／Ads 單次轉換，無 PII／自由文字／來源授權值外洩；本地 dataLayer 不代替遠端收集驗收 |

## #68、#69 後續順序及依賴

依 Alex 最新指示，#67 分成「本地開發盤點」與「最終真實整合」兩段，取代原票要求 #67 全完才開始 P1 的舊順序。這只是排程，不宣稱 #67 已完成或放寬發布條件。

1. **先完成本次 #67 本地盤點**：固定合併契約、封存候選、補必要前端驗收並 review。#67 仍 open，使用 `Part of #67`。
2. **獨立 #68 開發 PR**：基於 #62／#63／#65 欄位及有效 gate，先用合成資料設計既有 Sheet 的多選分母、單一多選來源／未答及包含 dcard 的自述來源名單（取消獨立四類曝光／雙題交叉分析）、true／false／unknown／withdrawn Views、操作說明；維持既有 GA4 Funnel 定義。不新增 CRM／Worker／DB、不動 GAS、不擅自寫正式 Sheet。真正改版後完成率等正式資料，不編造比較。
3. **獨立 #69 開發 PR**：完成原票基本人工保存／權利 SOP、責任人、資料位置、dry-run 清單及演練；首填起 12 個曆月、例外／suppression 分開、active Queue row 不搬動、PDF／信件副本限制、舊退訂連結相容。原票明確不寫自動刪除 GAS，故不擴大成進階自動化。#69 不技術依賴 #68 報表，但沿用其欄位／名單定義，建議 #68 後實作；兩者開發都不依賴先部署新版。
4. **全部開發完成、政策及人工流程就緒後，交 Alex 統一排程部署與 #67 真實整合**：只執行尚缺矩陣；安全切換／回復先可審核，另獲部署及真實寫入測試授權。正式開放前完成缺口、Alex／Arsha 驗收。不新增 staging，不自行啟動 pipeline／merge develop／推 main。

#68／#69 不在本票提前修改；P1 身分不新增 release gate。Alex 選擇等待全部開發完成是本次發布安排，基本告知／授權／退訂／保存義務仍須就緒。
