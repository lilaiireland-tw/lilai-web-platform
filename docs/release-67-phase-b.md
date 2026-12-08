# #67 Phase B：正式盤點與逐步發布準備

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

## 2026-12-08 已批准執行結果：最終 Baseline 證據

本節為最新實際結果，優先於下方保留的 12/07 歷史提案及 NOT QUERIED 狀態。Alex 已分別批准 D1 備份／migration、Router upload、Router activation 及本次 baseline PR；未批准 Platform／Signup 發布或 main 合併。#67 保持 open。

### Router activation 與正式環境

| 項目 | 實際證據（UTC） |
| --- | --- |
| Router source | 獨立固定 `9c1b6662a15b3c359139cdde809cd61f06c8c792`；不依賴最終 main SHA |
| Config SHA-256 | `f5f3719c502ade24adf05ab04e0a94b842122a49e0898870919d3f71ef57c4cb`（已審核 Windows checkout bytes） |
| Bundle SHA-256 | `c48e51a40641a763384d2f16cf81a0676dc8bc627ee58c83a7b6407c96bcbf1a`；Wrangler 4.171.0 實際 upload 輸出與先前 dry-run 相同 |
| 舊版／Router 回滾目標 | `88455f24-219b-4ecb-add5-17c5e029a92d`；activation 前後 GET version 均可取得，未執行 rollback |
| 單次 upload | 新 version `22fff086-afaa-47f7-96d3-159477c41fc5`，created_on `2026-12-08T00:41:17.15464Z` |
| Version annotation | `git:9c1b6662a15b3c359139cdde809cd61f06c8c792;issue:67;role:router`；GET 核對 PASS |
| Activation | deployment `519d225b-093f-482a-a709-24843615654b`，created_on `2026-12-08T01:06:17.371374Z`；message `issue67-approved-router-activation` |
| Active 核對 | `2026-12-08T01:06:45.905Z`：指定新 Router 單一 version、100% |
| Runtime／binding | `2026-10-07`、`nodejs_compat`、standard；唯一 `PLATFORM → lilai-web-platform-production`（production），與舊版相同 |
| Platform active | `81dfa3b4-c739-4f1c-ae87-9d11c547dc2c`，100%，未發布 |
| Signup active | `02a78b7f-f5fc-4e9c-b006-bd09b66172fc`，100%，未發布；仍無 PLATFORM binding，符合 first-cutover 前提 |

Alex 已人工取得並審核舊 live bundle：缺少三條 Consult API 規則，其餘 routing／WordPress fallback／dispatch／PLATFORM binding 與舊 repository 邏輯一致；接受歷史 live commit SHA 無法追認的剩餘風險。不將 `legacy_commit` 當作該 Router 來源，也未另行下載 live 原碼。

Activation 前後：既有四條 Routes、Router binding／runtime、三 Worker active versions（僅 Router 按批准改變）、Cron、Queue／DLQ 設定、exposure 及空 custom domains 均核對無漂移。Signup DB／queue producer／十個 secret binding 名稱與 type、rate limit 76082801/30/60、Cron `*/10 * * * *` 保持既有盤點值；Platform ASSETS binding 保留。Queue consumer 仍為 Signup、batch 5／wait 5000ms／retries 5／delay 60，DLQ 無 producer／consumer。`versions deploy` 正常同步 config 的非版本設定（logpush false、observability enabled／head sampling 1）；沒有執行 triggers deploy、Routes／DNS／Secrets 修改。

純 GET 前後比對於 `2026-12-08T01:06:51.481Z` PASS：首頁 `/`、`/consult`、`/language-school-signup/`、公開文章 `/dublin-airport-guide/`、`/cart/`、`/wp-json/`、`/robots.txt`、`/sitemap_index.xml` 全部 HTTP 200；空購物車 `/checkout/` 仍 302 至 `/cart/` 後 200。五個代表性靜態資產（Platform JS/CSS、Signup JS/CSS、WordPress CSS）均 200 且非 HTML；前後 status／content-type／redirect／final path 相同。未執行頁面 JS、提交表單、建立訂單或觸發 Email。Queue／DLQ 於 `01:06:52.245Z`／`01:06:53.038Z` backlog count／bytes 均 0。

### 已完成的 D1 驗收（本輪未重新操作）

Identity：`lilai-applications-production`／`d7b4209c-fce2-4f0d-9b18-3f19c183b430`／binding DB；account 沿用 baseline，與實際 Signup binding 一致。

| ID | 真實 migration history | applied_at（UTC） |
| --- | --- | --- |
| 1 | `0001_create_application_tables.sql` | `2026-08-24 18:20:26` |
| 2 | `0002_add_application_reference_codes.sql` | `2026-08-27 07:36:50` |
| 3 | `0003_add_submission_attribution.sql` | `2026-12-07 23:32:02` |
| 4 | `0004_add_attribution_history.sql` | `2026-12-07 23:32:02` |

四檔 LF migration hashes 已與 [validation 清冊](release-67-validation.md) 比對並固定於 [baseline](../cloudflare/production-baseline.json)，未改 SQL／舊 history。備份 93,209 bytes，SHA-256 `389c47251284d81e9c294d6252900ec176e280376a66fe51decfa9cb1436d7c1`；受限本地完整還原、integrity_check=ok、FK=0，未上傳備份／客戶資料。

正式唯讀最終驗收 `2026-12-07T23:41:00.090Z`：quick_check=ok、foreign_key_check=0；17 個可查 schema objects 的完整 DDL／CHECK／defaults／trigger／columns／indexes（含 autoindex、sort／collation）／FK 與既有本地預期結構相同。`_cf_KV` 僅列 metadata，不查保留表內容。完整 sqlite_master JSON SHA-256 `6f8a800eaad196490161b90924144d3e5b5f266a2d8e65a365d95bf676e197dc`。

新增七欄 `discovery_channels_json`、`discovery_other`、`gbraid`、`wbraid`、`source_captured_at`、`attribution_status`、`attribution_history_json` 均 TEXT／nullable／無 default。以備份既有 ID 做聚合核對：33 筆歷史 applications 全在、七欄全 NULL、33 個唯一 reference／無 NULL、next_value 34；99 筆歷史 jobs 全在且分類未變（internal_email dead_letter 4／succeeded 29，student_email dead_letter 4／succeeded 29，notion_sync succeeded 33），新 applications／jobs 均 0。未重送或刪除 dead_letter。這是 membership／schema／聚合完整性驗證，不宣稱逐欄客戶內容比對。

前次遠端 integrity_check 收到 HTTP 400／7500；原腳本未保存完整 error message，無法追認 SQLITE_AUTH。依 [官方支援清單](https://developers.cloudflare.com/d1/sql-api/sql-statements/#pragma-quick_check) 改用 quick_check 後 PASS，未重試不支援的 PRAGMA；本地 integrity_check PASS 保留。

### 發布邊界

本次只更新固定 baseline、此既有證據文件與受影響測試；發布器／workflow／安全斷言不變。仍使用 **first-cutover**，不建立／偽造 production-verified predecessor。最終 main 必須包含人工審核合併的本 PR 並通過同 SHA CI；之後另批 Production Deploy，重新捕捉「舊 Platform＋舊 Signup＋新 Router＋四檔 migrations」的 before。發布失敗使用該新 run 的 before，不能沿用舊兩檔 history／舊 Router artifact。

Router 已增加三條 Consult API 分流，但現行舊 Platform 尚無新 API；本次沒有以 API 404 推論分流結果。完整 API／真實前後端／瀏覽器與 Google 驗收留待協調發布；GAS Web App 由 Alex 在切換窗口操作。Cloudflare Assets Upload **10013 仍未證明修復**。未修改 GAS／D1／Secrets、部署 Platform／Signup、合併 develop／main 或關閉 #67。

## 12/07 歷史提案（以下狀態以最新證據節為準）

日期：2026-12-07。基準為 PR90 合入後 `origin/develop` **13faf6bf4c835048db78f99ed86d1fff876ed4e2**；`origin/main` **32e962917a20145d63dc4cf07edbc572f7d2a33d**。這是操作提案，不是正式環境 PASS。只查 GitHub、本機與已存在的部署證據；未呼叫 Cloudflare、GAS、WP、Google 正式服務，未存線上 Head，未部署／migration／restore。#67 保持 open。

本文件將 [final acceptance](release-67-final-acceptance.md)、[validation](release-67-validation.md)、[runbook](release-67-runbook.md)、[人工矩陣](release-67-manual-acceptance.md)、[#84](production-infrastructure-84.md) 具體化。**後續執行以本文件的單一順序為準**；原 R／M／B 編號及驗收要求保留。舊 runbook S09–S10 並非本輪改 Head／secret 的授權。

## 1. 已查證與尚未查證

| 證據 | 本輪核對結果 | 能證明的範圍 |
| --- | --- | --- |
| [PR90](https://github.com/lilaiireland-tw/lilai-web-platform/pull/90)，head `857dbc02c86b1e9e22c73c6938e9e81562fcde53` | 人工於 2026-12-07T11:01:21Z merge；merge SHA 如上；reviews／review comments API 空 | 程式審核通過依 Alex 回報；不虛構 GitHub approval |
| PR90 head 三組 CI | [staging verify](https://github.com/lilaiireland-tw/lilai-web-platform/actions/runs/47803902243) SUCCESS、[Production validation](https://github.com/lilaiireland-tw/lilai-web-platform/actions/runs/47803902595) SUCCESS、[Signup local verification](https://github.com/lilaiireland-tw/lilai-web-platform/actions/runs/47803902327) SUCCESS；staging deploy SKIPPED | 三組驗證全 PASS，沒有 staging 發布 |
| merge SHA `13faf6b…` 三組 CI | [staging](https://github.com/lilaiireland-tw/lilai-web-platform/actions/runs/47805890256)、[Production validation](https://github.com/lilaiireland-tw/lilai-web-platform/actions/runs/47805890265)、[Signup local verification](https://github.com/lilaiireland-tw/lilai-web-platform/actions/runs/47805890109) 均 completed／SUCCESS | 合併後 develop 三組亦全 PASS；不取代正式部署驗證 |
| [既有 47526664534 的 production-evidence/before.json](https://github.com/lilaiireland-tw/lilai-web-platform/actions/runs/47526664534) | 本輪只下載到受限 Temp；capturedAt **2026-12-05T13:46:46.166Z**，status `verified-before`，legacy true，commit null，executionCommit `32e9629…` | 這是當時實值，不是 12/07 active；executionCommit 是執行發布器的原碼，**不是 Router 來源 commit** |
| 該 artifact 的三版本／history | Platform `81dfa3b4-c739-4f1c-ae87-9d11c547dc2c`；Signup `02a78b7f-f5fc-4e9c-b006-bd09b66172fc`；Router `88455f24-219b-4ecb-add5-17c5e029a92d`；migration 0001／0002 與 baseline 相同 | 與 11/23 baseline 相符；當前是否漂移待批准唯讀查詢 |
| [44405840222](https://github.com/lilaiireland-tw/lilai-web-platform/actions/runs/44405840222) | e3c58f9… 的成功 job 是 `deploy-platform`，命令明確 `--confirm-platform-only-deploy` | 不是 Router 部署來源證據；不得把這次成功 SHA 套到 Router |
| Git 歷史 Router config | `662adf95b3fd96014b0af5be7276589c3b2e4518` 刪除 Router `routes: []`，保留 Dashboard Routes；同時停用 CLI 發布 Router | config 沿用，不補 routes、不改 Dashboard ownership；仍缺 Router 原始部署者／完整 SHA／部署時間證據 |
| main→develop Router 四個檔案差異 | config、wrapper、dispatch 未變；policy 僅增加 `isConsultApiPath` import 及其判斷；引入於 `e6240b2` | 三個精確 API 加入 PLATFORM，優先於 WP query fallback；main 不具此規則；不能據此宣稱 live Router 一定舊版 |
| GitHub `production-verified` artifact 清單 | 本輪 API 回傳空清單 | 沒有取得可供 `release` 使用的 verified predecessor；不能用舊 before.json 假造 verified |

Router 來源追查下一步：Alex 批准後取得當下 deployment→version detail 的 created_on、source、author／annotations、Dashboard Deployments／Builds 的來源連結；如 annotation 只有短 SHA，需用完整 repo／commit 與既有部署紀錄交叉核對。如無 metadata，另批把**該 version 的實際 bundle**存入受限本機作程式比對；不將 bundle／sourcemap／私人原碼貼 PR。找不到就記「來源未知」，停止發布，不由 baseline 的 legacy_commit 推測 Router commit。

## 2. 遠端唯讀檢查卡（全部尚未執行）

以下為 **Alex 自行逐條執行，或逐項批准後由 Codex 執行**。第一次只批准 inventory，不連帶批准 upload、activation、secret、migration、備份匯出或真提交。工具固定本專案 Wrangler **4.171.0**，Node ≥22.12；不使用全域新版，不執行 login／POST 試寫權。不要整段自動串跑。

先在 repo 根做本機檢查：

```powershell
node node_modules/wrangler/bin/wrangler.js --version
git rev-parse origin/develop origin/main
$b67 = Get-Content -Raw cloudflare/production-baseline.json | ConvertFrom-Json
$account67 = $b67.account_id
$zone67 = $b67.zone_id
$db67 = $b67.database_id
$env:WRANGLER_SEND_METRICS = 'false'
$env:WRANGLER_WRITE_LOGS = 'false'
```

Token 僅由操作者現有受保護終端環境提供 `CLOUDFLARE_API_TOKEN`；不在指令字串輸入、不 echo、不開 transcript/debug、不貼回 ChatGPT/GitHub。下列 helper **定義本身不連線**，之後每次呼叫才是遠端 GET；只回傳 result，失敗只報 HTTP status，不印 headers／body。結果留受限紀錄，不直接上傳。

```powershell
function Read-Cf67([string]$Path) {
  if (-not $env:CLOUDFLARE_API_TOKEN) { throw 'Use an existing protected token environment' }
  try {
    $r67 = Invoke-RestMethod -Method Get -Uri "https://api.cloudflare.com/client/v4/$Path" -Headers @{ Authorization = "Bearer $env:CLOUDFLARE_API_TOKEN" } -ErrorAction Stop
  } catch { throw "Cloudflare read failed; HTTP $([int]$_.Exception.Response.StatusCode)" }
  if (-not $r67.success) { throw 'Cloudflare read unsuccessful; stop' }
  return $r67.result
}
```

### Active versions／Bindings／Cron／Queue／Routes

每條部署查詢須有最新 deployment、**單一 version 100%**。空值／split／身份不明立即停，不取 versions list 的最新 upload 代替 active。

```powershell
$platformDeploy67 = Read-Cf67 "accounts/$account67/workers/scripts/lilai-web-platform-production/deployments"
$platformDeploy67.deployments[0] | Select-Object id,created_on,versions
$signupDeploy67 = Read-Cf67 "accounts/$account67/workers/scripts/site-creator-vinext-starter/deployments"
$signupDeploy67.deployments[0] | Select-Object id,created_on,versions
$routerDeploy67 = Read-Cf67 "accounts/$account67/workers/scripts/lilai-web-platform-router/deployments"
$routerDeploy67.deployments[0] | Select-Object id,created_on,versions
```

人工確認上述單一100%後，才取各 version detail（不是 activation）：

```powershell
$platform67 = Read-Cf67 "accounts/$account67/workers/scripts/lilai-web-platform-production/versions/$($platformDeploy67.deployments[0].versions[0].version_id)"
$signup67 = Read-Cf67 "accounts/$account67/workers/scripts/site-creator-vinext-starter/versions/$($signupDeploy67.deployments[0].versions[0].version_id)"
$router67 = Read-Cf67 "accounts/$account67/workers/scripts/lilai-web-platform-router/versions/$($routerDeploy67.deployments[0].versions[0].version_id)"
$platform67 | Select-Object id,metadata,annotations
$signup67 | Select-Object id,metadata,annotations
$router67 | Select-Object id,metadata,annotations
$platform67.resources.bindings | Select-Object name,type,service,environment,id,queue_name,namespace_id,simple
$signup67.resources.bindings | Select-Object name,type,service,environment,id,queue_name,namespace_id,simple
$router67.resources.bindings | Select-Object name,type,service,environment,id,queue_name,namespace_id,simple
Read-Cf67 "accounts/$account67/workers/scripts/lilai-web-platform-production/schedules"
Read-Cf67 "accounts/$account67/workers/scripts/site-creator-vinext-starter/schedules"
Read-Cf67 "accounts/$account67/workers/scripts/lilai-web-platform-router/schedules"
Read-Cf67 "accounts/$account67/workers/scripts/lilai-web-platform-production/subdomain"
Read-Cf67 "accounts/$account67/workers/scripts/site-creator-vinext-starter/subdomain"
Read-Cf67 "accounts/$account67/workers/scripts/lilai-web-platform-router/subdomain"
Read-Cf67 "zones/$zone67/workers/routes"
Read-Cf67 "accounts/$account67/workers/domains"
Read-Cf67 "accounts/$account67/queues/83621ba473bb43409984bd627e8c0453"
Read-Cf67 "accounts/$account67/queues/d15f435bf7c1472bad5446c836b74c88"
```

預期與 `production-baseline.json`／`signup-backend/wrangler.jsonc` 比對：Router PLATFORM→既有 Platform；Platform ASSETS；舊 Signup 尚無 PLATFORM（first-cutover 前提），DB UUID／queue producer／rate limit 76082801/30/60／十個既有 secret **名稱與type**正確。Cron 僅 Signup `*/10 * * * *`；Queue consumer Signup、batch5/wait5000ms/retries5/delay60、既有 DLQ；DLQ 無 producer／consumer。Routes 四條及 public exposure 沿用 baseline，無三 Worker 的 custom domain。新候選 Signup 才增加 PLATFORM 與 `ATTRIBUTION_RELEASE`；不能提前把 config 內容當實際值。

Queue 積壓／消費錯誤／DLQ 計數：Cloudflare Dashboard → Queues → 各既有 queue → Metrics／Consumers；記 UTC、可見計數及觀察區間，不 consume／pull／purge/retry。D1 jobs 狀態用下節聚合。這些讀數不是原子快照，變動期間不能聲稱已靜止。

### D1 identity／完整 schema／真 history

```powershell
Read-Cf67 "accounts/$account67/d1/database/$db67"
node node_modules/wrangler/bin/wrangler.js d1 info lilai-applications-production --config cloudflare/signup-backend/wrangler.jsonc --env production --json
node node_modules/wrangler/bin/wrangler.js d1 migrations list DB --config cloudflare/signup-backend/wrangler.jsonc --env production --remote
node node_modules/wrangler/bin/wrangler.js d1 execute DB --config cloudflare/signup-backend/wrangler.jsonc --env production --remote --command "SELECT id,name,applied_at FROM d1_migrations ORDER BY id"
node node_modules/wrangler/bin/wrangler.js d1 execute DB --config cloudflare/signup-backend/wrangler.jsonc --env production --remote --command "SELECT type,name,tbl_name,sql FROM sqlite_master ORDER BY type,name"
node node_modules/wrangler/bin/wrangler.js d1 execute DB --config cloudflare/signup-backend/wrangler.jsonc --env production --remote --command "PRAGMA table_xinfo(applications)"
node node_modules/wrangler/bin/wrangler.js d1 execute DB --config cloudflare/signup-backend/wrangler.jsonc --env production --remote --command "PRAGMA table_xinfo(integration_jobs)"
node node_modules/wrangler/bin/wrangler.js d1 execute DB --config cloudflare/signup-backend/wrangler.jsonc --env production --remote --command "PRAGMA table_xinfo(application_reference_sequence)"
node node_modules/wrangler/bin/wrangler.js d1 execute DB --config cloudflare/signup-backend/wrangler.jsonc --env production --remote --command "PRAGMA index_list(applications)"
node node_modules/wrangler/bin/wrangler.js d1 execute DB --config cloudflare/signup-backend/wrangler.jsonc --env production --remote --command "PRAGMA index_list(integration_jobs)"
node node_modules/wrangler/bin/wrangler.js d1 execute DB --config cloudflare/signup-backend/wrangler.jsonc --env production --remote --command "PRAGMA foreign_key_list(integration_jobs)"
node node_modules/wrangler/bin/wrangler.js d1 execute DB --config cloudflare/signup-backend/wrangler.jsonc --env production --remote --command "PRAGMA foreign_key_list(applications)"
node node_modules/wrangler/bin/wrangler.js d1 execute DB --config cloudflare/signup-backend/wrangler.jsonc --env production --remote --command "PRAGMA foreign_key_check"
node node_modules/wrangler/bin/wrangler.js d1 execute DB --config cloudflare/signup-backend/wrangler.jsonc --env production --remote --command "SELECT status,job_type,COUNT(*) AS count FROM integration_jobs GROUP BY status,job_type ORDER BY status,job_type"
node node_modules/wrangler/bin/wrangler.js d1 execute DB --config cloudflare/signup-backend/wrangler.jsonc --env production --remote --command "SELECT COUNT(*) AS application_count FROM applications"
node node_modules/wrangler/bin/wrangler.js d1 execute DB --config cloudflare/signup-backend/wrangler.jsonc --env production --remote --command "SELECT singleton,next_value FROM application_reference_sequence"
```

上述 `d1 execute` 的傳輸會使用 query API（可能 HTTP POST），**此卡 SQL 僅 SELECT／唯讀 PRAGMA**，不代表一般 `d1 execute` 都唯讀。不可替換為任意 SQL。不要使用 get/create Sheet 或 Queue helper 來讀 GAS：那些函式可能建立 Sheet／排程。

Identity 必須為 baseline 的 account、DB name／UUID，並與**實際 active Signup 的 DB binding**相同。History 舊值為 0001：2026-08-24 18:20:26、0002：2026-08-27 07:36:50；0003/0004 當下是否已套用未知，migration list 不取代真 history。完整 sqlite_master 包含 CHECK、defaults、unique autoindex、reference sequence 表及 `applications_assign_reference_code` trigger，不能只查兩張表的欄位。逐條比對 repository 0001–0004 的 DDL；再對 index_list 回傳的**每個** index（含 sqlite_autoindex）執行：

```powershell
# 用實際回傳且人工核實的 index 名稱替換；此例是既有具名 index。
node node_modules/wrangler/bin/wrangler.js d1 execute DB --config cloudflare/signup-backend/wrangler.jsonc --env production --remote --command "PRAGMA index_xinfo(applications_reference_code_idx)"
```

確認 applications 五個具名 indexes（created_at/email/crm_status/service_type/reference_code），jobs 兩個具名 indexes及 unique(application_id,job_type)，FK application_id→applications.id ON DELETE CASCADE，foreign_key_check 無列。對 sqlite_master 回傳的其餘每個table（含 d1_migrations、application_reference_sequence 與系統表）也逐一以同一唯讀 `table_xinfo`／`index_list`／`foreign_key_list` 命令替換表名查核，對所有回傳index執行 `index_xinfo`，不漏autoindex／新物件。新增／缺失物件、CHECK、sort/collation、history 時間差異都須記 drift，不自動修復。不要 SELECT 客戶內容。

### Token 及差異證據

```powershell
Read-Cf67 "accounts/$account67/tokens/verify" | Select-Object id,status,not_before,expires_on
```

此為現有發布器使用的 account token verify 路徑。若實際為 user token 且該路徑不適用，先由 owner 核實 token 類型，再另批 `Read-Cf67 'user/tokens/verify'`；不要反覆試不同認證。`active`／GET 成功不證明寫權。由 owner 在 Cloudflare → Manage Account → Account API Tokens（或 My Profile → API Tokens，依 token 類型）核對 **實際 Actions production Environment 所用 token**的 policy：目標 account／zone、Workers Scripts Write/Edit、現有 inventory 所需 read、D1、Queues、Routes read、有效期/not-before/IP 條件與 runner 出口。只記 scope／resource／期限結論，不複製 token；不加 DNS／Routes write／Admin 來試錯。GitHub 無法讀回 secret 值，不能靠名稱斷言是同一 token。

私人差異表逐欄記 `歷史 11/23 → 12/05 artifact → 當下UTC → 候選預期 → 允許差異／批准人`：三版本及來源、Routes、domains、exposure、bindings（隱去 text/json）、Queue ID與設定／積壓、Cron、DB身份、history、完整DDL/hash、必要 secret 名稱。當下欄一律留 NOT QUERIED，直到以上結果返回。**不要把線上值動態寫成新 expected baseline**。

遠端修改（本輪禁止）：`versions upload`、`versions secret *`、`versions deploy`、`wrangler deploy`（無 dry-run）、`secret put/bulk/delete`、Dashboard Save/Deploy、migration apply、任何資料寫入／restore、Queue pull/ack/purge、trigger／property／Head／WP／Google 設定變更。D1 export／Time Travel info 雖不改業務資料，會處理正式資料／復原資訊，留獨立備份批准；本輪也未執行。

## 3. Router 最小版本發布與 baseline 銜接提案

僅在 live 證據確認缺 consult 規則、完整來源可追溯且 Alex **另批 Router upload／activation／驗證／rollback**後使用。目標仍是 `lilai-web-platform-router`，同一 config `cloudflare/production-router.jsonc`，main `production-router-worker.ts`、compatibility_date 2026-10-07、nodejs_compat、workers.dev/previews false、唯一 PLATFORM binding及 observability 都保持；沒有 Routes key，Dashboard routes 不變。先對當下 active resources 逐欄比對 config；若 bindings 不同先停，不以 upload 覆寫未知差異。

1. Router source 使用**獨立審核的固定候選 SHA**，不依賴尚待 baseline evidence PR 才能產生的最終 main SHA。本次待審候選固定為 `9c1b6662a15b3c359139cdde809cd61f06c8c792`；從該精確 commit 做本地四項 check 及 dry-run，經獨立 Router source／bundle 審核及操作批准後才能 upload。若其 source 比歷史 live 更新，審**完整 bundle 差異**，不能只審 main→develop 的三行變更。記 config／bundle SHA-256、Wrangler、固定 source SHA、舊version／deployment及可用性，停用其他部署操作者，確認無 Production Deploy/Rollback 正在跑。人工 Router 操作不受既有 Actions concurrency lock 自動保護。後續 baseline evidence PR 記錄此 Router source SHA；Platform／Signup 仍由人工合併後的最終 main SHA、同 SHA CI 與原發布 gate 決定，不要求兩者 SHA 相同。
2. 先 upload，取得唯一 version UUID；GET version detail 核對 source message／metadata／bindings／runtime。此時 active 仍是舊版，**不可跳過驗證直接 activation**。只有驗證通過才100% activation；不使用會 reconcile Routes 的 deploy、不改 DNS／Routes／Bindings、不新增 Worker。

```powershell
# 本機；本輪已執行 dry-run，正式候選變更後只重做此受影響範圍。
$routerSource67 = '9c1b6662a15b3c359139cdde809cd61f06c8c792'
git switch --detach $routerSource67
if ((git rev-parse HEAD).Trim() -ne $routerSource67) { throw 'Router source SHA mismatch; stop' }
node node_modules/wrangler/bin/wrangler.js deploy --dry-run --config cloudflare/production-router.jsonc --outdir C:/Users/USER/AppData/Local/Temp/issue67-phase-b-router-dryrun
# 下列均為遠端修改提案；替換已批准 SHA／version 後逐條另批，不在本輪執行。
node node_modules/wrangler/bin/wrangler.js versions upload --config cloudflare/production-router.jsonc --keep-vars --message "git:$routerSource67;issue:67;role:router"
# 在此停止，GET version detail，核對 uploaded UUID／message／所有 resources 後才能下一步。
node node_modules/wrangler/bin/wrangler.js versions deploy '<verified-uploaded-version>@100%' --config cloudflare/production-router.jsonc --message "issue67-approved-router-activation"
```

3. 重新 GET active、Routes／bindings／Cron／exposure及 Platform／Signup active，應只有 Router version改變。先保留舊版可啟用紀錄。與現行 Platform 相容才允許提早啟用 Router；如果 Platform 尚無新 API，不能把 Router 規則啟用當表單服務可用，待協調窗口才啟用／測試。失敗時另批對**已記錄舊 Router UUID**執行同一 `versions deploy '<old-version>@100%'`，再比對 active／routes／smoke；不回 DB、不改其他兩 Worker。
4. 獨立最小 **baseline evidence PR**：只有取得真值後更新 `versions[router]` 及 audited_at，附旧→新 version、UTC、source/config/bundle hash、唯一100%、原 binding／Routes不變及回復證據；保留原 Platform／Backend version與 legacy_commit，除非另外證據／批准要求更新。D1若已另批套用，合併同一輪真 history/applied_at/完整四檔 LF hash；不要先填時間。經 develop 審核、人工合 main及同SHA CI後才能 first-cutover。Router activation與此PR/CI的先後間隔內**禁止 dispatch**，不能靠改 mode避開gate。
5. 本案尚無 verified predecessor，選 **first-cutover**：新 before.json 會捕捉「舊 Platform＋舊 Signup＋新 Router」，rollback target=before 因此仍保留新 Router，與發布器相容；成功 verified.json同樣記新 Router，下一次 release可精確比較。首切失敗用**此次新 run**的before，不使用12/05舊Router紀錄。
6. 如果唯讀盤點發現已有可用 verified pair，不能在它之外偷偷換 Router：`lastVerified→samePair`會擋 release，rollback也會擋Router drift。baseline PR單獨更新不足以解決。最小做法是先按已批准舊record恢復相符Router，沿原成對rollback／release；如要保留新Router則停，另審**一次 baseline recovery**證據及其來源／相容／回復步驟。不得改寫歷史 artifact、偽造新 production-verified、移除斷言或讓 gate接受任意當下version。本輪不改發布器／新增workflow。D1 history更新後，舊兩檔history的rollback artifact也可能不再通過 assertMigrations；必須使用 migration後新捕捉且已核可的before，不以刪migration解鎖。

### 真 Router 路由驗證（需另批，非本輪已驗）

先做無副作用的實際域名測試，每條用 `curl.exe -sS -i --max-time 30`，不跟跨域redirect，不帶真token／cookie：

```powershell
curl.exe -sS -i --max-time 30 -X POST 'https://lilaiireland.com/api/consult/submissions' -H 'Content-Type: application/json' --data '{}'
curl.exe -sS -i --max-time 30 -X POST 'https://lilaiireland.com/api/consult/accuracy-feedback' -H 'Content-Type: application/json' --data '{}'
curl.exe -sS -i --max-time 30 'https://lilaiireland.com/api/consult/unsubscribe'
```

前兩者無 Origin，應由新版 Proxy **403 JSON `origin_rejected`**，在 endpoint／GAS egress 前拒絕；unsubscribe 配置齊備時無token為 **400「退訂連結無效」**HTML、無GAS呼叫；503表示secret未配好，不算PASS。方法差異／WP HTML／redirect／404均停止。再對三路徑加合成 `?s=phase-b-router`重做，仍同結果（consult allowlist先於WP query判斷）；`/api/consult/submissions/child`／其他未allowlist API 應維持WP ownership。HTTP結果仍須結合當下Router version／service binding及現有observability的去識別route evidence，不能僅以200宣稱到正確Worker。

回歸：`/`、`/consult`與slash、`/events-sitemap.xml`及該build的JS/CSS；WP `/wp-json/`、`/robots.txt`、`/sitemap_index.xml`、`/cart/`、`/checkout/`與已核實公開文章／分類，對照操作前status／Location／canonical／Set-Cookie，不能用虛構文章URL。**不打add-to-cart／payment／checkout POST**。Signup驗 `/language-school-signup`、`/language-school-signup/`、bare `?utm_source=phase-b`（同源slash redirect保留query）、實際JS/CSS及turnstile-config GET；缺Turnstile的`applications {}`應403 `turnstile_failed`，需另批此拒絕測試；舊owner與新owner分開記。正常Consult ACK／feedback／unsubscribe實際寫入及Signup兩intent留M01/M03/M04的受控TEST批准，不用上述拒絕測試替代。

## 4. GAS 與舊免費評估：可做與不能保證的停收

本機 `GAS.gs.txt` 是**未證實與當下線上相同的舊副本**：167721 bytes、SHA256 `b206bc35d5fb450128c0a89efd5aed20027a24c60759a066ff1d9ef2eba25d61`。其 doPost直接JSON→feedback／greeting／收件，無現候選credential gate。最終私人候選197223 bytes、SHA256 `b05778b018ded1dbb0f5fb3c4802c33fb0d20e62d18303f6ecc66608248e13be`（本輪重核，不改封存）。這兩份都不能代替當下線上專案匯出。沒有讀取任何線上 Head／trigger／properties；下述現況仍待Alex核實。

依現有原碼：enqueue寫Sheet後自動ensure worker，即使排程失敗也由fallback接手；fallback可復原卡住工作；greeting以 `greeting_trigger_`／舊 `greeting_` properties保存dueAt/attempts，可能自行補建trigger，排程建立失敗還可能直接寄信。**不執行 ensure／fallback／queue worker／greeting／Full Test 當作唯讀盤點。**最終候選有授權／credential防線，沒有全域maintenance toggle；拿掉policy只會阻部分非必要用途，並不停止必要報告或全部排程。

Alex唯讀介面卡：Apps Script → Deploy → Manage deployments記每個Web App的deployment ID、version、access/execute-as與舊exec是否仍可收件；Project history／現有原碼檢視核對Head全專案、manifest/scopes/libraries/timezone；Project Settings→Script Properties只核對key與受限配對紀錄（介面可能顯示值，不截秘密）；Triggers由**每個建立者帳號**核對handler／類型／排程／owner；Executions核對正在執行、開始/結束/失敗。一個帳號看到的trigger清單不保證包含所有owner。Sheet僅讀現有Queue／學生列與_stepState，不呼叫會建立資料表的helper。

| 類別 | 切換前處置及判定 | 不得做／限制 |
| --- | --- | --- |
| 尚未送出的舊表單，包括已開tab／快取／舊直送WP | 先盤點真實served HTML/JS版本及endpoint、所有入口；公告截止／維護與重開新版方式，新開頁停止進入舊表單；保留未送答案由使用者處理 | 只換新頁、清CDN快取或封exec不能控制已開tab；舊no-cors fetch可能將HTTP拒絕當resolve成功；不能承諾完全停收且沒有假成功 |
| 已提交、ACK不明 | 逐筆用既有submissionId／jobId（舊表若無則受限核對原收件時間與Sheet/Queue/provider）對帳，標accepted/unknown；保留原執行及步驟證據；必要服務由營運接管 | 不要求客戶再按送出，不用新UUID重送；短TTL去重不是持久exactly-once。表單「成功」畫面不等於伺服器ACK |
| Pending／QUEUED／Processing | 列job狀態、attempts、checkpoint/_stepState、最後更新與預期副作用；優先讓既有安全工作自然完成，再觀察無執行／無待重試；未知卡住逐筆決策 | 不清Queue／Cache、重設attempts／Checkpoint、改status使其重跑；不手動啟動fallback來湊排空 |
| 固定時間trigger | 各owner記真實執行頻率／下一可能時段／時間誤差；只在安全空檔且無執行時安排短窗口。時間trigger跑Head，Web App版本化不能保護它 | Apps Script無可假定的通用pause-all；不刪trigger。若無法避開下一次執行，窗口不成立；不能只rollback Web App |
| 一次性greeting／queue worker排程 | 對應trigger與properties/dueAt，允許既有安全排程自然完成；greeting原碼以台灣18:11目標／retry補排程，實際當日due需查真值 | 不刪／重建one-off、不改dueAt／properties；無法確認尚未寄出就不補寄。需保留每個owner的可見性限制 |
| Completed／已寄／已建PDF或Calendar | 保存完成證據與當前授權／抑制；既有副作用視為不可重送，rollback只回程式與配置 | 不重放完成job、不以重送取得測試PASS、不恢復舊副本復活退訂／過期raw或已刪資料 |

**供Alex選擇的最小方案及限制（尚未選定，不自動執行）：**

| 選項 | 需要的操作／批准 | 風險／能否作為完整停收證據 |
| --- | --- | --- |
| A：營運soft-close＋自然排空（最少變更） | 另批既有WP入口維護／公告／必要服務接管；不碰GAS核心／triggers；觀察Queue與greeting排空、所有owner無running、避開固定trigger，才排短窗口 | 舊已開tab與直送exec仍可能收件；無法保證零新提交。若要求嚴格停收，**不可單獨選A放行**；仍需決定如何處理未知ACK及殘留舊頁 |
| B：另批撤銷／封鎖舊Web App存取，配合新入口維護 | 先盤點全部deployment／權限／可逆恢復方法與影響，再由Alex選擇具體現有控制；本輪未確認可用機制，不提供假WAF開關 | 能阻寫入不代表舊no-cors不假成功；不會停止Head triggers／Queue。必須營運通知／對帳／接管，並明確接受殘留舊tab風險，否則不放行 |
| C：需要完整停收與可見失敗 | 另案審最小前端ACK／舊入口維護及必要的伺服器維護機制；先確認能否覆蓋已開tab，並另批Head/部署/trigger協調操作 | 超出本輪「不改核心、不存Head」範圍，沒有既有toggle可直接使用；新前端也無法追改已開舊JS，不能承諾絕對阻止其假成功 |

**當前停止點：沒有已證實能完整停收的現有方案。**先由Alex決定可接受的營運風險／選項，或延後切換；不能以B單純封Endpoint宣布安全。本輪不要求刪trigger或重構Queue來解除停止點。實際未來更新候選時另批停收、Head＋versioned Web App＋Properties一致切換及安全rollback；必須有完整線上備份與差異，不直接套本機單檔。此未來批准前，禁止修改或儲存線上Head。

## 5. 正式設定與 candidate secrets 配對

| 設定／具體位置 | 正確目標與核對 | 批准／回復 |
| --- | --- | --- |
| GitHub Repo → Settings → Secrets and variables → Actions → Variables | `NEXT_PUBLIC_ATTRIBUTION_RELEASE=agreement-reference.v2.1`。validation job未掛Environment，必須repo層；Settings→Environments→production同名值若存在須一致。`CLOUDFLARE_ACCOUNT_ID`需對準baseline，deploy job有效值逐項核實 | 另批variable修改；記前值及有效層。marker進bundle，改Dashboard runtime不能補救已建舊build |
| GitHub Settings → Environments → production | Required Reviewers、main-only branch policy；現有 `CLOUDFLARE_API_TOKEN` secret是部署認證，並非Consult runtime secret | 只核對scope/存在；不得印secret或在PR放值。不得以repo同名secret存在代替Environment來源驗證 |
| GAS → Project Settings → Script Properties | `CONSULT_GAS_CREDENTIAL`至少32字元，與Platform同值；`CONSULT_APPROVED_POLICY_VERSION=agreement-reference.v2.1`；舊v1只在可追溯批准時設 `CONSULT_LEGACY_APPROVED_POLICY_VERSION=agreement-reference.v1`及 `CONSULT_LEGACY_POLICY_EVIDENCE`（受限證據代碼） | 另批properties；只保存配對結論及證據參照。不要把unsubscribe secret設進GAS。`CONSULT_E2E_TEST_EMAIL`僅另批測試用，仍有團隊信等副作用 |
| 既有Platform runtime 三個必要secret | `CONSULT_GAS_ENDPOINT`為已核實versioned Web App HTTPS /exec（非/dev）；`CONSULT_GAS_CREDENTIAL`與GAS一致；`CONSULT_UNSUBSCRIBE_SECRET`獨立32-byte/64hex，保留既有退訂link相容 | 不設Router、不放NEXT_PUBLIC/build vars。存在不等於配對正確；真ACK與退訂需另批TEST驗證。未有舊link相容方案不輪替unsubscribe key |
| WordPress後台 → Pages → 既有 /agreement/ → revision／editor | 依[精確V2.1稿](privacy-v2.1-release-copy.md)填實際控制者／生效日／權利窗口／第三方與跨境／處理依據，180天touch/90天raw/首次收件12曆月 | Alex另批發布與核對公開正文，保留revision/hash；不編造日期，不把草案當上線證據 |
| WP既有snippet／資產管理位置 | 先核實實際plugin/theme/snippet名稱，依[entry手冊](attribution-78-entry-integration.md)安裝**同次Platform build** production-results的JS/CSS/HTML/manifest；CSS head，module JS body end一次；同源 `/assets/google-measurement.html`、單一CMP／Google sender | 真正介面名稱目前未取得，列阻礙，不杜撰plugin。另批安裝、停舊tag與快取；served bytes/hash/release須一致；回已審安全bundle |
| GA4 → Admin → Data collection and modification → Data retention（介面名稱可能依語系不同） | 14個月、Reset user data on new activity關閉；既有stream `G-06M3GS0WS0`、Basic Mode／無旁路、自動事件／PII過濾、測試data filter先驗證 | Alex另批設定與必要觀測，保留前後證據；不以本地abort當Google已收到 |
| Google Ads → Goals → Conversions → 各既有action → Settings | 每個支援90天的click-through window／既有labels、native vs GA4 import與Primary/Secondary/account/campaign/custom goals去重；Settings→Account settings→Auto-tagging；核對實際廣告最終URL／tracking template | Alex另批；view/engaged-view不改成90天，180天內部歷史不等於Google窗口。不送污染真帳戶的測試conversion；事件/labels沿runbook對照卡 |

### 三個 secrets 不得用額外即時部署偷偷補入

已查 Wrangler 4.171.0 help／安裝原碼及[官方 secrets文件](https://developers.cloudflare.com/workers/configuration/secrets/)：一般 `secret put/bulk/delete`或Dashboard **Deploy**會建立並啟用新version；`versions secret`只建新version，但也不是原version原地更新。`versions upload --secrets-file <private.json>`可把三個secret直接放到同一份程式candidate；其他secret保留，`--keep-vars`只處理vars，不能保證新三key存在／同值。

**已確認現有發布缺口**：`release.mjs deploy()`目前只有 `versions upload --keep-vars --message`，未傳secrets-file，也未核對Platform這三個secret binding。若線上已具三key且配對正確，可沿原候選繼承，但仍須核對**uploaded version**（非Worker Settings）的三個唯一 `secret_text` binding及受限pairing evidence後才activation；不能靠secret list猜測。若缺key／需換值，現有workflow不能直接做到「新code＋三secret同一candidate、先驗後啟用」。

優先提案：另審**最小發布器修補**，只在既有 production Environment安全提供三值→runner臨時0600 JSON（不以shell拼接、不echo、不得upload artifact）→現有Platform那一次 `versions upload`加 `--secrets-file`→沿用該唯一UUID與原commit/run驗證，於原activation前核對三個唯一secret_text名稱→finally刪暫存檔。只補該發布參數／原候選驗證與針對性測試，不改Router架構、不新增Worker／CI gate、不另外activation secrets版。GitHub三個Environment Secret名稱可沿runtime同名；由Alex從既有秘密管理來源直接輸入，不經對話／PR。**本輪僅交提案，未改workflow或發布器；缺key時此項是執行前停止點，不能原樣dispatch。**

備選（需Alex接受較長準備與baseline變更）：用 `versions secret bulk <private.json>`先建**現行舊程式＋新secret**的version，核對所複製原碼／三key與舊runtime相容，另批activation。此為真實Platform版本變更；隨即重讀active／smoke，保留原版與原secret配對，獨立baseline evidence PR更新Platform version（不虛構source commit），人工develop→main／CI後才first-cutover。這條路不減少批准／風險，且需確認API當下版本來源，不能把bulk產物當新code候選。若已有verified pair，額外secret activation亦觸發samePair漂移，按Router相同規則先停止另審恢復，不能只改baseline騙過release。

一旦原碼／secret／GAS改變，回滾選擇的是完整version資源與對應Web App／Head／Properties，不只是程式SHA；保留秘密本身在受保護管理系統，公開只記key、pairing結果、version與UTC。已寄出退訂連結的key相容是必要條件，無法滿足則停。

## 6. 單一發布順序（操作者、停止與回復）

以下所有正式讀寫均需Alex另批；文件PR合併不算正式操作批准。A階段可先完成以縮短窗口；B的schema／Router動作可排獨立較早窗口，但影響／相容性及其後baseline PR/CI必須預留時間。不能在維護中才第一次發現要等待人工merge。GAS與secret必要步驟待第4/5節停止點解決後才排日期。

| 序／執行者 | 前條件 → 具體操作 | 預期／驗證 | 停止／回復 | 額外批准 |
| --- | --- | --- | --- | --- |
| A1 Codex／Alex | PR90已人工merge → 本機／GitHub盤點、審本PR；固定develop與三CI證據 | 原碼與正式實值分開；保留#67 open | CI或source不符即停；不發布 | 本輪已授權GitHub／本機 |
| A2 Alex；或逐條授權Codex | 審第2節命令 → 查三active/來源、完整D1/Queue/Cron/Routes/Token及差異 | 每項UTC/結果/來源可追溯；更新私人清冊 | drift/split/未知source/權限即停，維持服務 | **唯讀獨立批准** |
| A3 Alex／Arsha | A2與真GAS owner可見性 → 第4節線上唯讀、舊前端/exec入口、未知ACK/Queue/greeting與completed清單；決定A/B/C及必要服務接管 | 明確風險決策與可用安全窗口，不假設pause toggle | 無可接受停收方案、owner不可見就不排切換；不刪trigger | **唯讀及營運方案分別批准** |
| A4 Alex | 核實V2.1/Google/WP介面、測試流量排除、marker及秘密來源；先備妥草稿／資產安裝計畫／回復紀錄 | 既定政策與實際設定有逐項簽核；entry等同build才正式安裝 | 真實內容/介面/secret pairing缺失即停 | 各設定變更另批；本輪不改 |
| A5 Codex提案／Alex審 | 第5節缺key時先審最小發布器修補，或選備選secret版本方案；明定版本/rollback | 有可審且能在原candidate帶入秘密的操作，非依賴額外secret put | 未交付/審核不能dispatch；不先操作Dashboard | **另案實作與正式秘密操作各自批准** |
| B1 Alex／授權操作者 | A2/3、舊新writer/Queue相容及獨立schema窗口 → 依原runbook S07先受限備份/export/hash/Time Travel及本地恢復可讀性；精確pending確認後才另批0003+0004 | 真history/applied_at、DDL/CHECK/index/FK與七nullable欄證據；保護新收件/抑制台帳 | 不符或部分成功停，讀現況；保留additive schema，restore另批，不回寫history | **備份／migration分開批准** |
| B2 Alex／授權操作者 | Router仍缺規則且相鄰Platform可相容 → 第3節同config本地dry-run、upload→GET驗version→另批activation→路由拒絕測試與WP/Signup回歸 | 僅既有Router新version，DNS/Routes/Bindings不變 | 任一差異/測試失敗停，另批回舊Router並驗證；不重試10013 | **Router upload、activation、真路由測試／rollback批准** |
| B3 Codex起PR／Alex人工merge | B1/B2（及選用secret備選）真證據已齊 → 最小baseline evidence PR，固定其實值/history/hash；develop→main由人工處理，等同SHA CI | first-cutover exact baseline可匹配；舊evidence原封保存，新rollback依新before | 有verified pair／source不明／baseline未審／schema drift則停 | baseline PR審核及人工merge；不自行merge |
| C1 Alex主控／Arsha接管 | A3方案已批准、A4/A5/B3完成、所有回復版可用、最晚go/no-go時間與操作者齊 → 依批准方案進維護、對帳未ACK、自然排空／確認無running及不跨下一trigger；停止並行部署 | 清冊可判定每個任務，completed不重送 | 無法靜止／殘留舊頁風險未接受即取消；保留服務接管與證據 | **維護窗口及所選停收方式批准** |
| C2 Alex | C1成立、全線上GAS備份/安全rollback核對完成 → 才另批Head全專案候選、Properties及同源versioned Web App一致切換 | Head/Deployment/credential/policy同一審核版；時間trigger不混Head | 舊執行仍在、全專案差異未知即停；只在批准安全狀態協調回復，不能只回Web App | **Head／部署／Properties各自明確批准；本輪禁止** |
| C3 Alex reviewer／授權操作者 | 精確main包含B3與必要發布修補、main push CI/Required Reviewers PASS、GAS就緒且仍維護 → 一次first-cutover；Validate→Preflight→保存新before→Platform同candidate含secret upload/GET驗證→activation→Binding Probe→Signup帶marker upload/GET驗證→activation→Verify | 原paired流程與真版本紀錄；Router在preflight/verify間不變；Signup marker唯一plain_text v2.1 | 10013/任一步fail立即停，不盲重dispatch；未activate維持原版；部分activate另批本run before成對rollback | **Production Deploy獨立批准＋reviewer** |
| C4 Alex | C3同build manifest/hash → 原WP機制安裝entry三資產、同步單CMP/sender與核准快取；實際V2.1公開生效及Google設定核對 | served bytes、frame同源、Basic denied先行、無重複sender | hash/政策/旁路錯停新用途；回已審安全WP revision/資產；不擴量測 | **WP／Google變更各自批准** |
| C5 Alex／Arsha，Codex僅授權範圍 | C3/C4 verified且仍維護、TEST收件/副作用/Google排除已批准 → M01–M10只補未驗必要案例，含Router真API/兩Signup intent/ACK/四opt-in/退訂/模板/providers | ID/UTC逐筆對帳；既有PR77人工PASS不重跑不外推；Google未真送則明記NOT RUN | 未知ACK/重寄/污染/權限錯即停，不補寄湊PASS；套原A01–A06異常卡 | **真收件／Google觀測獨立批准** |
| C6 Alex最後放行／Arsha監看 | 必要M項簽核、版本/資料/secret/GAS/WP相容/rollback齊 → 恢復批准入口及既有排程運作、觀察原Queue/Cron/DLQ | 分記正式上線及真實驗收；安全抑制不復活；#67由人後續決定 | 仍有B blocker/超時即維持維護/接管或另批協調rollback；Worker rollback不回D1 | **最後公開放行批准，不因PR合併自動授權** |

若無法讓B1/B2在獨立窗口相容完成，不將其硬插C3中間；先取消窗口，按真依賴重排。Router更新後不能在baseline尚未審核時dispatch；GAS不安全時不能為了縮短窗口讓新前端先接舊無gate endpoint。

## 7. 本輪驗證及交付限制

- Wrangler本機 **4.171.0**；原Router config的 `deploy --dry-run` PASS：2.63 KiB／gzip1.00 KiB，唯一 `PLATFORM → lilai-web-platform-production`，明確 `--dry-run: exiting now`；無upload／activation。先前sandbox兩次因輸出／bundle暫存路徑權限失敗，已以同一local-only命令在受允許執行模式通過，非Cloudflare故障。
- `npm.cmd run check:production-routing`、`check:production-router`、`check:production-route-safety`、`check:production-release-strategy`：**四項PASS**，均本機assert／無Cloudflare呼叫。沒有新增測試、CI gate或業務功能。
- `git diff --check`與本文件相對Markdown連結檢查結果見本PR。未重跑npm ci／全套business／browser／build；沿用PR90三組CI，文件變更不重驗已接受業務功能。既有lint腳本失效未處理。
- 所有正式active／完整schema／GAS Head/部署/trigger清冊／WP/Google當下設定仍待第2/4/5節批准與證據；拒絕測試及M矩陣未執行。**10013沒有解除證據**。本文的最小Router／secret／baseline方案須先逐項批准，不能視為可直接無條件執行的完整發布腳本。
