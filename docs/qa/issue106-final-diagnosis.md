# 免費評估 GA4 success：最終診斷

基準為已審核 `fb21fa2d96c3e2e698d8f484b417089060177118`。官方 JS 沿用 21:26 UTC 下載的六個原樣檔案，[provenance](issue106-google-post-account-fixtures.json)；沒有換 Google IDs、events、labels 或改 runtime。所有外部 collection 都攔截中止，ACK 為本地 fixture。

## 結論與證據

原整合案例在同一頁連續模擬六種無效 ACK、每次雙擊，再第七次雙擊取得有效 ACK。除了 application events，Google Enhanced Measurement 每次雙擊還會產生兩個自動 `form_submit`。這些自動事件即使後續被其他 vendor 邏輯排除，仍先消耗官方 GA4 的事件限流額度。

以 Chrome DevTools Protocol 在原樣 vendor 的 `gU(a,c)` 限流判定後設斷點（未改 JS、沒有自製 sender），[記錄](issue106-ga4-quota-diagnostic.json) 顯示：最後一個自動 `form_submit` 的 `Bp=0.77`、`aborted=true`；接著 `consult_submit_success` 的 `Bp=0.825`、`aborted=true`。官方 fixture 的 limiter 為 burst 20、每秒補 5、每日 budget 5000；這是該版程式碼觀測，不宣稱 Google 永久 API 契約。失敗後再等 15 秒不會復活已 aborted 事件。

因此確有「測試所造事件洪水被 vendor 丟棄」，不是已送 request 被 URL parser 漏讀，也沒有證據支持正常有效 ACK flow 的 app 事件遺失。測試修復是隔離各 ACK outcome 的 document／vendor budget，保留每種無效 ACK 後同 payload／ID 重試、連點防護、ACK-only success、唯一 GA4／Ads、EC 與個資防護斷言。另新增正常有效 ACK 的獨立案例。沒有增加 timeout、放寬去重、改 Google 帳戶、關自動事件或重送 conversion。

| 分層 | 檢查與結果 |
| --- | --- |
| application dispatch | 原失敗案例仍在有效 ACK 後恰好一個 success command；submission_id 與 payload UUID 一致，Ads transaction_id 不變 |
| dataLayer | success 存在，無效 ACK 均沒有 success／Ads conversion；不是 app queue 當作送達 |
| vendor | debugger 明確讀到 success 的 rate abort；較少重試的控制案例通過。中途曾懷疑 batching，離頁偶爾通過，但不能穩定恢復；最終以 rate-abort 直接證據定因 |
| batching／parser | 失敗時 URL、POST body 與 CDP 都沒有 success transport；parser 原本有拼接 body，並非純 URL-only，但沒有可靠的事件界線。新 parser 合併 query 共用欄位與逐行 POST batch，逐事件核對 en／tid／submission_id，不把同 batch 另一事件 ID 當成功 |
| request transport | 原樣官方 runtime 使用 POST／keepalive，已觀察的 success 事件欄位在 URL，body 為空；新 parser 亦有 POST-only 與 CRLF batch unit fixture。route abort 與本地 204 控制均可重現，並非 Google 回應狀態或網路漏抓的唯一原因 |
| 頁面生命週期 | 原失敗時 document 可見、無導航；hidden／pagehide 控制無法復活 rate-aborted success。沒有為了過測試新增 lifecycle flush／dispatch |
| consent sync | v3.110 與 v2.110 持續一致、ga-disable=false、無 withdrawal CSP；未出現 consent 撤回造成的 drop |

測試沒有保證官方 vendor 在任意高頻互動、拒絕、封鎖器、離線或斷頁下 exactly once／100% 送達。若真實使用者也耗盡 Google 限流額度，事件仍可能被丟棄；本次不藉此新增 conversion 重送、關閉已接受的自動功能或重構 Tag 架構。原成功去重只代表一次 dispatch，不能改稱 Google 已收件。

## 驗收界線

有效 ACK 案例連續 10 次隔離測試，`--repeat-each=10 --retries=0`：10 passed／0 failed／0 skipped／0 flaky；不是失敗後重跑直到湊足十次。完整 ACK suite 由原 7 個擴為 13 個（新增有效 ACK 與六種獨立 invalid→valid outcome），全部通過；最終 build／Basic／ACK／units 數字見本輪 validation JSON。

本地通過只證明 fixture ACK → 官方 JS → 已攔截的 outgoing payload；不證明 Tag Assistant 正式連線、HTTP 成功或 GA4／Ads／EC 後台收件。上述正式三層驗收、WP runtime 全站盤點與政策中的合約／跨境事實仍需 Alex／owner，Issue 保持 OPEN。沒有送出正式轉換。
