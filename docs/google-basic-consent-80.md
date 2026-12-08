# #80：Google Basic Consent Mode 與逐筆成功量測

> Latest #106 operating decision: Google scope v3 requires renewed consent and
> reviewed `NEXT_PUBLIC_GOOGLE_CONSENT_RELEASE=google.v3` in addition to the
> unchanged CRM v2.1 marker. See [the policy/migration review packet](google-consent-v3-review.md).
> Earlier v2/iframe/off-by-default feature instructions below are historical and
> do not authorize the expanded Google purposes. Do not deploy from them alone.

> Issue #106 candidate supersedes the iframe runtime and its HTML asset contract.
> Use [the #106 architecture, blockers and acceptance runbook](google-tag-106.md).
> Current shared-entry builds contain JS/CSS/manifest only; old frame hashes below
> are historical rollback evidence, not required new-build assets. No release is
> approved until the #106 privacy and real Google acceptance gates pass.

> **Current #67 GAS handoff (PR #86, commit 6b027af):** `backups/issue80-gas/GAS.issue80.latest-candidate.gs.txt`; SHA-256 `b05778b018ded1dbb0f5fb3c4802c33fb0d20e62d18303f6ecc66608248e13be`; **197,223 bytes**. This exact local candidate passed the complete private GAS regression **40/40** (no skips). Its #79 original backup, helper-only diff, and manifest remain under ignored `backups/issue80-gas/`. Use this candidate for #67; older paths and test counts below are historical. No deployment or online Apps Script change.
> Final shared entry JS: 203499 bytes, SHA-256 `add01916ccf79fc580bd158f4371e8f8beb039499516cb2b3acc1691532615cc`; CSS: 4235 bytes, SHA-256 `5e9c19d3f29af7d20226bda2e06a45e0595153fbeb76e916a3dc955e8adf6008`. Original Google JS browser regression: **24/24**.

本候選從 PR #85 已合併的 `origin/develop`（`62953964c28f89952e85d93829dcb07f7ae5fdb3`）建立。沿用核准的 V2.1、Cookie v2／180 天及 #79 First／Last Tagged／History／raw Click ID 90 天契約；沒有修改 GAS、D1、Migration、Worker、CRM、Wrangler、CI 或正式環境。正式設定與統一驗收仍由 #84／#67 承接。

## 載入、授權及撤回

`GoogleAdsHead` 只建立本地 denied defaults，不載入 Google。React `CookieConsent` 與 WordPress 共用 entry 使用同一個 `google-measurement.ts` owner。必須同時符合正式部署／精確 production hostname、既有 V2.1 release marker、當前 Cookie v2 及相應用途；缺條件即不建立該目的 Google runtime，不暫存未授權事件供日後補送。

| Cookie | GA4 | Ads | ad_personalization |
| --- | --- | --- | --- |
| 未選／無效／舊 v1／v2.000 | 不載入、不送 | 不載入、不送 | denied |
| v2.100 | 分析 runtime | 不載入、不送 | denied |
| v2.010 | 不載入、不送 | 廣告 runtime | denied |
| v2.110 | 分析 runtime | 廣告 runtime | denied |
| v2.111 | 分析 runtime | 廣告 runtime | granted |
| v2.001 | 不載入、不送 | 不載入、不送 | denied（依賴廣告） |

兩個目的分別使用隱藏同源 frame 與自己的 dataLayer、default → update → config → loader。frame 的 CSP 只允許該目的 collection endpoints；廣告 frame 另停用 GA4 destination，防止既有 AW／GA4 連結造成未授權自動 pageview／cookieless ping。這是現有 Google 共享 destination 的隔離措施，不是新增追蹤服務。`allow_google_signals`、`allow_enhanced_conversions`、`allow_ad_personalization_signals` 皆 false；允許個人化只同步獨立 consent state，不因此新增再行銷或 Enhanced Conversions。

撤回同步移除對應 frame、其 listener／timer／待送 queue，並清除可控的 `_ga*`／`_gid`／`_gat*` 或 `_gcl_*`／`_gac_*` cookie（根路徑、host-only／apex domain）。不重新載入表單，不收回已送出的資料。#79 繼續清理對應來源與待提交快照。頁面生命週期的去重 guard 及 Signup 已送交易的 session marker 用於避免重複計算，不作來源歷史或事件補送；HttpOnly、其他 domain/path 及 Google 伺服器資料不可由此保證清除。其他分頁／外部 CMP 寫入及 cookie 到期以 visibility／每秒重新核對補足；本 UI 撤回與每次自訂事件都同步核對。

依 [Google Basic Consent Mode 定義](https://developers.google.com/tag-platform/security/concepts/consent-mode)，拒絕時不載入該目的 tag，而非僅把已載入的 tag 設 denied。WordPress 既有 GTM／Google snippet 若仍獨立載入，會繞過此 owner，必須在 #67 安裝時移除或停用。

## URL 與資料邊界

Google runtime 位於固定 `/assets/google-measurement.html`，不含表單 DOM，loader 與 collection 不送 HTTP Referer。page_title／page_location 僅用經安全檢查的公開 pathname。正常公開頁面及 WordPress 動態文章／分類可量測，無需逐篇維護白名單；退訂、登入、帳戶、付款、私人、API、feedback、token 路徑及疑似個資 slug 仍排除。未知、重複、畸形或敏感 query／fragment 只忽略該值，不停用公開頁面，也不改瀏覽器 URL、redirect、canonical 或 SEO。分析授權下，外部 HTTPS referrer 僅保留安全 origin；同站及疑似私人網域不作外部 referral，路徑、query、fragment、credential 不傳送。

分析 page_location 只含 origin＋安全 pathname；合理長度與內容的 UTM 五欄映射至 campaign_* settings，Click ID 不進分析 page_location。廣告只有授權後可把當前經驗證的 gclid／gbraid／wbraid／gad_source／gad_campaignid 加入該 runtime 的靜態 frame URL／page_location，供原生 conversion linker 使用；不轉送其他 query 或完整原始 URL。重複或無效的來源值只忽略該欄；#79 儲存契約仍僅含原三種 Click ID，不增加 GAS／D1 欄位。自動設定不讀內部完整 history。同源 iframe 與父頁仍可互相存取，故不能把它當成絕對隔離；#67 須核對實際 WP 模板、其他 Google sender、auto events 與網路封包，發現敏感 DOM 外傳時停用該頁量測並修正模板／sender。

任何一般事件不得包含姓名、Email（含自製 hash）、電話、LINE／IG、問卷答案、自由文字、授權值、Job ID、feedback proof、退訂 token、credential、完整 Touchpoint History。Signup 既有呼叫傳入的 UI 文案／答案／destination payload 在量測邊界被丟棄，只保留事件名稱與固定 form_id。假名化提交 ID 仍按個資管理，不設定 User ID，也不建立常態高基數 custom dimension。

## ACK、事件與去重

| 既有成功事件／類型 | GA4 submission_id | Ads transaction_id | 保留的 send_to |
| --- | --- | --- | --- |
| consult_submit_success／免費評估 | 原送件 UUID | 同一 UUID | AW-17610996814/Ynp6CPHkhe4cEM74yc1B |
| direct_application_submit／直接報名 | 後端 ST reference | direct_application:ST-… | AW-17610996814/MeKhCKz2-e0cEM74yc1B |
| consultation_request_submit／一對一選校諮詢 | 後端 ST reference | consultation:ST-… | AW-17610996814/b4bzCNrO-u0cEM74yc1B |

免費評估六個 funnel events 全保留；step_number 限 1–5。GA4 必須 analytics v2；Ads 必須 advertising v2。有效 ACK 前不成功，Signup 必須 HTTP 成功、`ok === true` 且 ST reference 合法；2xx `ok:false` 即使帶合法 ST、缺 ACK、timeout／validation error 均不送成功。評估沿用 mounted guard；Signup 沿用 intent＋reference 的 memory／session guard。重試使用原提交 UUID／Idempotency-Key；不同成功提交用不同 ID。reload 不從結果或 storage 重放成功；同一 Ads transaction ID 只協助**同一 conversion action** 去重，不替代 GAS 持久防重，也不能去重另一個被匯入的 primary action。[Google 交易 ID 說明](https://support.google.com/google-ads/answer/6386790)。

逐筆對帳：受限 Sheet submissionId／D1 reference_code → 同一 UTC 時窗的 GA4 DebugView／可用事件匯出 submission_id → 受控瀏覽器 collect payload 及 Ads `oid`／transaction_id。Ads 一般報表不提供逐筆 transaction ID，不假稱可以從報表辨識學生；不用 BigQuery、離線上傳、Enhanced Conversions 或新 CRM。LINE click 與收件成功分開。

## Alex 後台操作清單（未操作正式資源）

操作前記錄帳戶／property／stream／conversion action 名稱與 ID、UTC、操作者及截圖；敏感帳戶證據放受限紀錄，不貼公開 PR。每項保存前後值，錯誤診斷保存原文、時間及受影響 action，不能以本地 mock 當後台已修好。

1. GA4「管理 → 資料收集與修改／資料設定 → 資料保留」：event retention 設 **14 個月**、**關閉 Reset user data on new activity**，保存。核對實際 UI／權限／property 支援範圍；使用者重設與事件保存的適用範圍不同，不把 retention 設定說成涵蓋所有彙總報表。[官方資料保留說明](https://support.google.com/analytics/answer/7667196?hl=EN)。
2. Google Ads「目標 → 轉換 → 摘要 → 各既有 conversion action → 設定」：三個網站收件 action 分別核對 click-through window **90 天**（依來源支援；不可用時記錄實際範圍並交 Alex），不可把 view／engaged-view window 一律改 90 天。[官方 conversion windows](https://support.google.com/google-ads/answer/3123169?hl=en)。Google 窗口不代表 #79 的 180 天內部歷史。
3. 「管理／帳戶設定 → 自動標記」核對 Auto-tagging 已啟用；記錄設定前後證據。核對帳戶、活動、廣告群組、廣告、關鍵字層級 tracking template／final URL suffix／UTM，不讓 redirect 丟 gclid／gbraid／wbraid。不要把個資、表單值、Email 或 token 加入 UTM。原始 Click ID 不出現在分析事件 payload。
4. 三個網站原生 conversion 與 GA4 imports 逐一對照。同一業務成果只讓營運指定的一個 action 納入 Primary／出價，重複 import 改 Secondary 或排除在該 goal 的 Primary 範圍；先核對 account-default／campaign-specific／custom goals，不能只看一個 Primary 標籤。不可刪除歷史或隨意移除不同業務 intent。ID 去重不能解決 native＋import 各算一筆。
5. 25+8 廣告盤點：列出「評估活動／語校比較／25+8」、常態與黑五素材、關鍵字 final URL override、sitelink、tracking template 與 suffix。**僅對 25+8 相符素材**提出 final URL `https://lilaiireland.com/ireland-25-plus-8`。建議固定標記 `utm_source=google&utm_medium=cpc&utm_campaign=ireland_25_plus_8`，utm_content 使用核對過且無個資的素材代碼；這是待 Alex 套用的命名建議，未聲稱帳戶已有此值。語校比較廣告保留其匹配的到達頁，不能一律改網址。
6. 既有諮詢轉換異常：分別核對免費評估 label `Ynp6…` 與 Signup 一對一 label `b4bz…`，不可互換。確認正式 routing owner／production build marker／GA ID／V2.1 marker／新版靜態 frame 與 JS hash，並檢查 consent、CSP、tag 被阻擋、ACK 是否有效、label／destination 是否啟用、conversion window、重複 ID、最近活動時間／Diagnostics。拒絕時「無近期活動」不等同程式故障。Tag Assistant 及 Network 證據和後台診斷一起保存，不能只因 dataLayer 有事件就宣稱已收件。
7. Google tag 設定核對既有 connected destinations、增強型評估／自動表單／使用者提供資料收集及 Enhanced Conversions 狀態；本次程式不啟用 EC、再行銷或跨裝置追蹤。關閉不屬本輪目的的自動收集並記錄，不新增第二個 sender。只在 #67 人工核准的受控測試中開 DebugView／Tag Assistant，先設測試流量排除／非 Primary 測試安排；不能直接用正式廣告收件製造驗收轉換。

## 本地驗證與發布交接

`npm.cmd ci`；`npx.cmd tsc --noEmit --incremental false`；`check-consent.ts`；`check-consult-analytics.ts`；`check-consult.ts`；Signup／attribution unit tests；consult-proxy 完整私人 GAS 回歸；shared-layout／design-system；`npm.cmd run build`；`git diff --check`。精確結果記於 Draft PR，沒有執行已知無效的 next lint。

- `playwright.google-basic-consent.config.ts`：隔離目的矩陣、撤回 timer／queue、表單不丟失、敏感 URL、三 label、ID 去重與 reload；所有外部網路攔截。七項原樣 Google JS 測試須設定 `GOOGLE_TAG_FIXTURE_DIR`，否則明確 skip，不可算成已驗證。
- 唯讀下載官方 `gtag/js?id=G-06M3GS0WS0`、`gtag/js?id=AW-17610996814` 及 `gtag/destination?id=G-06M3GS0WS0&cx=c` 到該暫存資料夾，檔名依序 `ga.js`、`ads.js`、`ga-destination.js`。不修改下載的程式；僅在本機攔截供應 script，**所有 collect／conversion 一律 abort**。本次檢查分析／廣告／兩者、公開 WP 動態文章、25+8 跨頁、自然搜尋安全 referrer、混合敏感 query、三種 success ID／label、GA4 cid／sid 與 Ads gclaw；不是 Google 後台送達證據。GA4 可批次 POST，事件欄位也須檢查 body。
- `playwright.consult-analytics.config.ts`：production Next build、實際 React 表單、六事件／Step 2 流失、ACK／timeout／連點／原 ID 重試、兩種 Signup intent、ID／label、v1 不升級與撤回。主機名模擬 production，全部請求導向 loopback／mock，沒有正式提交。
- `scripts/check-signup.ts`：375／768／1440px、兩 intent、重試、跨頁 First／Last／History、真實本地 Worker／D1。僅本地資料，所有 provider mock。

WP 必須同時安裝新版 JS／CSS／`google-measurement.html`，核對固定 runtime 路徑確實由最終 routing owner 提供，不得落入 CMS fallback。詳見 [共用 entry 安裝](attribution-78-entry-integration.md)。#84 處理既有正式 build marker／Migration 發布相容性，沒有在 #80 修改其 gate。

#67 尚需：真實 WP snippet／GTM 無旁路、最終 Signup owner 與已部署資產 hash；Safari／LINE 實機及 375／768／1024／1440px overflow／focus-visible／overlay；console／hydration；實際 Google CSP／地區 endpoint 支援、ACK／redirect／reload 與後台設定前後證據。CSP 若遇到未核對的 Google 地區 endpoint 將停止該請求，不能為了「有轉換」放寬到任意 domain。GAS Cache TTL／ACK 遺失／跨 reload 防重限制保留，不宣稱 exactly-once 或完整 180 天 Google 歸因。

## 2026-12-05 本地候選證據

- TypeScript、三個 consent／consult self-check、shared-layout、design-system、production Next build 均 PASS。本地 production marker 僅供隔離瀏覽器回歸，未部署。
- Signup／attribution unit tests：34／34；完整私人 GAS consult-proxy 回歸：50／50，無 skip。
- production React browser：7／7（免費評估＋Signup 兩 intent，無正式網路）。Basic／WP bundle／原樣 Google JS browser：23／23，包含七項官方 JS／network 攔截測試，無 skip。
- Signup 真實本地 Worker／D1：375／768／1440px 六筆 applications、18 個既有 jobs，全數 PASS，provider 全為 mock。
- 官方 tag 的實際 GA4 請求可觀測跨頁相同 `cid`／`sid`、25+8 的 cs／cm／cn、三種成功 `ep.submission_id`（批次 POST 時在 body）、安全 `dl`，自然搜尋 `dr` 僅有 origin；Ads conversion 可觀測三個原 label、`oid` 與相應授權的 gclaw。未知／敏感 query 沒阻斷公開頁量測，敏感值未出現在 loader／collection；拒絕目的無 collection，撤回前後請求計數不增加。這些請求全部在本地攔截並 abort，未送達 Google。

共用 entry 最終候選（V2.1 marker＋現有 GA4 ID，本地生成，未上傳）：

| 檔案 | bytes | SHA-256 |
| --- | --- | --- |
| attribution-entry.js | 203434 | `bbd980720e4f205f2ed0daa4286b18c6d6525564f018092d640dcbdcd886968e` |
| attribution-entry.css | 4235 | `5e9c19d3f29af7d20226bda2e06a45e0595153fbeb76e916a3dc955e8adf6008` |
| google-measurement.html | 267 | `7c875a198c8c973007e17d39cb4ee6974f67be16666d0d68f42e0c440c844b1c` |

唯讀下載的官方程式只在本機暫存，未提交／修改：ga.js SHA `76cef6b6a3a67a576928f3edf5b02ac5196e91963235b851d18cd2359d66d95f`；ads.js SHA `da8cd0eaee7858534601bf1b06020cc5023978484cdea0275a2fbb68906ff817`；ga-destination.js SHA `15021c24c849639aade7d68b84e36d373e78e61a1d74d1404f1d3ef870e36d45`。Google 可更新程式與遠端設定，發布時仍須 #67 再驗。
